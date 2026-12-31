package don

import (
	"context"
	"errors"
	"fmt"
	"slices"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/sanxuat"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
)

// VDB-13, ADR-192: khách đặt trước tới nơi thì ngồi ăn. Đơn cũ sang cancelled ngoài mọi phiên, món chép nguyên sang một lượt quầy ở bàn.

type YeuCauVaoBan struct {
	SubmissionCode string `json:"submission_code"`
	DiningTableID  int64  `json:"dining_table_id"`
}

// errMeDoi: có mẻ thêm hay bớt việc của đơn trong lúc chờ khoá; mẻ phải khoá trước đơn nên chạy lại cả giao dịch.
var errMeDoi = errors.New("don: mẻ của đơn đổi trong lúc chờ khoá")

// ChuyenVaoBan được cả hoặc không. replay đúng khi cùng dấu đã chuyển chính đơn ấy vào chính bàn ấy.
// Khoá theo thứ tự chung của các cửa bếp: mẻ, phiên của bàn, đơn, việc.
func (s *Service) ChuyenVaoBan(ctx context.Context, nguoi, don int64, yc YeuCauVaoBan) (out DaTao, replay bool, err error) {
	if !submissionPattern.MatchString(yc.SubmissionCode) {
		return DaTao{}, false, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "submission_code"}
	}
	if yc.DiningTableID <= 0 {
		return DaTao{}, false, apierr.Error{Code: apierr.CodeInvalidRequest, Field: "dining_table_id"}
	}
	for range 8 {
		err = authz.Run(ctx, s.pool, nguoi, VaoBan, func(tx pgx.Tx) error {
			var err error
			out, replay, err = vaoBan(ctx, tx, don, yc)
			return err
		})
		if !canThuLai(err) && !errors.Is(err, errMeDoi) {
			break
		}
	}
	if err != nil {
		return DaTao{}, false, err
	}
	return out, replay, nil
}

func vaoBan(ctx context.Context, tx pgx.Tx, don int64, yc YeuCauVaoBan) (DaTao, bool, error) {
	repo := newRepository(tx)
	tuChoi := func(ma apierr.Code) (DaTao, bool, error) { return DaTao{}, false, apierr.Error{Code: ma} }
	if cu, co, err := repo.vaoBanLanCu(ctx, don, yc); err != nil || co {
		return cu, co, err
	}
	if co, err := repo.q.VaoBanCoDon(ctx, don); err != nil {
		return DaTao{}, false, err
	} else if !co {
		return tuChoi(apierr.CodeSalesOrderNotFound)
	}
	mes, err := sanxuat.KhoaMeCuaDon(ctx, tx, don)
	if err != nil {
		return DaTao{}, false, err
	}
	phien, trangThaiPhien, err := phienCuaBan(ctx, tx, yc.DiningTableID)
	if err != nil {
		return DaTao{}, false, err
	}
	goc, err := repo.q.VaoBanKhoaDon(ctx, don)
	if err != nil {
		return DaTao{}, false, err
	}
	// Lần bấm trùng dấu có thể vừa xong trong lúc chờ khoá đơn.
	if cu, co, err := repo.vaoBanLanCu(ctx, don, yc); err != nil || co {
		return cu, co, err
	}
	ngoaiBan := goc.ChannelCode == "delivery" || goc.ChannelCode == "pickup" || goc.ChannelCode == "phone_preorder"
	if !ngoaiBan || (goc.Status != "confirmed" && goc.Status != "in_progress") {
		return tuChoi(apierr.CodeOrderTransitionNotAllowed)
	}
	mesSau, err := sanxuat.MeCuaDon(ctx, tx, don)
	if err != nil {
		return DaTao{}, false, err
	}
	if !slices.Equal(mes, mesSau) {
		return DaTao{}, false, errMeDoi
	}
	if con, err := repo.q.VaoBanConTraTruoc(ctx, don); err != nil {
		return DaTao{}, false, err
	} else if con {
		return tuChoi(apierr.CodeOrderPrepaymentNotRefunded)
	}
	moi, err := repo.chepDonVaoBan(ctx, don, goc.SubmissionCode, phien, yc)
	if err != nil {
		return DaTao{}, false, err
	}
	// Dòng nối đứng trước lúc huỷ để trigger Cần gọi lại thấy (ADR-192 điểm 8).
	if err := repo.vaoBanThem(ctx, don, moi); err != nil {
		return DaTao{}, false, err
	}
	if trangThaiPhien != "serving" {
		if err := vongdoi.ChuyenPhien(ctx, tx, phien, "serving"); err != nil {
			return DaTao{}, false, err
		}
	}
	raHet := false
	if goc.Status == "confirmed" {
		err = sanxuat.NoDon(ctx, tx, moi)
	} else {
		raHet, err = sanxuat.NoDonTheo(ctx, tx, don, moi)
	}
	if err != nil {
		return DaTao{}, false, err
	}
	if err := repo.chepDauGap(ctx, don, moi); err != nil {
		return DaTao{}, false, err
	}
	if raHet {
		if err := vongdoi.ChuyenDon(ctx, tx, moi, "completed"); err != nil {
			return DaTao{}, false, err
		}
	}
	if err := vongdoi.ChuyenDon(ctx, tx, don, "cancelled"); err != nil {
		return DaTao{}, false, err
	}
	out, _, _, err := repo.docDon(ctx, yc.SubmissionCode)
	return out, false, err
}

// vaoBanLanCu: dấu này đã tạo đơn nào chưa. Đúng lần chuyển cũ thì trả nó; dấu của việc khác thì từ chối.
func (r repository) vaoBanLanCu(ctx context.Context, don int64, yc YeuCauVaoBan) (DaTao, bool, error) {
	cu, _, _, err := r.docDon(ctx, yc.SubmissionCode)
	if errors.Is(err, pgx.ErrNoRows) {
		return DaTao{}, false, nil
	}
	if err != nil {
		return DaTao{}, false, err
	}
	tu, err := r.q.VaoBanDocLanCu(ctx, cu.SalesOrderID)
	if err != nil && !errors.Is(err, pgx.ErrNoRows) {
		return DaTao{}, false, err
	}
	if err != nil || tu != don || cu.DiningTableID != yc.DiningTableID {
		return DaTao{}, false, apierr.Error{Code: apierr.CodeSubmissionCodeConflict}
	}
	return cu, true, nil
}

// chepDonVaoBan tạo đơn quầy ở bàn mang nguyên món, giá và mốc khoá giá của đơn gốc. Không gọi hàm giá: hàm ấy chỉ biết giá hôm nay (ADR-192 điểm 4).
func (r repository) chepDonVaoBan(ctx context.Context, don int64, dauGoc string, phien int64, yc YeuCauVaoBan) (int64, error) {
	anh, _, _, err := r.docDon(ctx, dauGoc)
	if err != nil {
		return 0, err
	}
	mocs, err := r.q.VaoBanMocGia(ctx, don)
	if err != nil {
		return 0, err
	}
	if len(mocs) != len(anh.Lines) {
		return 0, fmt.Errorf("don: đơn %d có %d dòng mà đọc ra %d mốc giá", don, len(anh.Lines), len(mocs))
	}
	moi, err := r.themDon(ctx, "staff_pos", "confirmed", phien, yc.DiningTableID, yc.SubmissionCode, nil, LienHe{})
	if err != nil {
		return 0, err
	}
	mangVe := false // khách ngồi ăn; muốn gói thì quầy đánh dấu sau (VDB-12)
	for i, d := range anh.Lines {
		if err := r.ghiDong(ctx, moi, d, &mangVe, mocs[i]); err != nil {
			return 0, err
		}
	}
	return moi, nil
}

// chepDauGap: dấu gấp đang sống đi theo với đúng mốc bấm cũ (ADR-192 điểm 6).
func (r repository) chepDauGap(ctx context.Context, don, moi int64) error {
	dau, err := r.q.DanhDauGapDocDau(ctx, don)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil
	}
	if err != nil {
		return err
	}
	_, err = r.danhDauGapThemDau(ctx, moi, dau.ReasonCode, dau.MarkedAt)
	return err
}
