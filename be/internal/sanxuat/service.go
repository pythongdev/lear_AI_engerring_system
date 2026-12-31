// Package sanxuat giữ các cửa sản xuất của quầy; trạm bếp chỉ đọc.
package sanxuat

import (
	"banhcuon/be/internal/platform/realtime"
	"context"
	"encoding/json"
	"errors"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var BamMe = authz.Door{Code: "sanxuat/bam_me", Need: authz.NeedCounterOrOwner} // T-515: chủ quán bấm mẻ không cần nhận ca
var LuiMe = authz.Door{Code: "sanxuat/lui_me", Need: authz.NeedCounterOrOwner} // T-525
var RaBan = authz.Door{Code: "sanxuat/ra_ban", Need: authz.NeedCounterOrOwner}
var Chuyen = authz.Door{Code: "sanxuat/chuyen", Need: authz.NeedCounterOrOwner}                // T-525
var GhiLamSai = authz.Door{Code: "sanxuat/ghi_lam_sai", Need: authz.NeedCounterOrOwner}        // T-525
var HuyGhiLamSai = authz.Door{Code: "sanxuat/huy_ghi_lam_sai", Need: authz.NeedCounterOrOwner} // T-525
var CuaNoDon = authz.Door{Code: "sanxuat/no_don", Need: authz.NeedCallingDoor}

type viec struct {
	ID           int64
	DonID        int64
	PhienID      *int64
	TrangThai    string
	TrangThaiDon string
	// Rỗng khi đơn không có phiên.
	TrangThaiPhien string
	LamSai         bool
}

type mucRa struct {
	StationCode      string  `json:"station_code"`
	MenuComponentID  *int64  `json:"menu_component_id"`
	FillingOptionIDs []int64 `json:"filling_option_ids"`
	Quantity         int64   `json:"quantity"`
	// Hợp đồng đòi cả hai trường (menu_component_id được null — nước chấm; filling_option_ids không null).
	// Thiếu trường không được đọc thành nước chấm (T-144, duyệt độc lập phần S-5).
	coThanhPhan, coNhan bool
}

func (m *mucRa) UnmarshalJSON(b []byte) error {
	type tho mucRa
	var raw map[string]json.RawMessage
	if err := json.Unmarshal(b, &raw); err != nil {
		return err
	}
	var x tho
	if err := json.Unmarshal(b, &x); err != nil {
		return err
	}
	*m = mucRa(x)
	_, m.coThanhPhan = raw["menu_component_id"]
	nhan, co := raw["filling_option_ids"]
	m.coNhan = co && string(nhan) != "null"
	return nil
}

type yeuCauRa struct {
	DiningTableID *int64  `json:"dining_table_id"`
	SalesOrderID  *int64  `json:"sales_order_id"`
	Items         []mucRa `json:"items"`
}

type capChuyen struct {
	From int64 `json:"from_station_job_id"`
	To   int64 `json:"to_station_job_id"`
}

type Service struct {
	pool   *pgxpool.Pool
	broker *realtime.Broker
}

func NewService(pool *pgxpool.Pool) *Service                  { return &Service{pool: pool} }
func (s *Service) WithRealtime(b *realtime.Broker) *Service   { s.broker = b; return s }
func (s *Service) Moc(ctx context.Context) (time.Time, error) { return postgres.ReadTime(ctx, s.pool) }

// Mọi cửa khoá phiên trước đơn, rồi các đơn vị theo id. Chủ của station_job
// không đổi; lần chuyển chỉ đổi chủ của production_batch_item.
func khoaTap(ctx context.Context, repo repository, ids []int64) ([]viec, error) {
	if err := repo.khoaPhienCuaViec(ctx, ids); err != nil {
		return nil, err
	}
	if err := repo.khoaDonCuaViec(ctx, ids); err != nil {
		return nil, err
	}
	out, err := repo.khoaViec(ctx, ids)
	if err != nil {
		return nil, err
	}
	seen := make(map[int64]bool)
	for _, id := range ids {
		seen[id] = true
	}
	if len(out) != len(seen) {
		return nil, apierr.Error{Code: apierr.CodeStationJobNotFound}
	}
	return out, nil
}

// NoDon chạy sau khi cửa gọi đã ghi đủ dòng và khoá phiên trước đơn.
func NoDon(ctx context.Context, tx pgx.Tx, id int64) error {
	if err := vongdoi.ChuyenDon(ctx, tx, id, "in_progress"); err != nil {
		return err
	}
	if err := vongdoi.KiemChuyenViec("", "pending"); err != nil {
		return err
	}
	repo := newRepository(tx)
	if err := repo.noThanhPhan(ctx, id); err != nil {
		return err
	}
	return repo.noNuocCham(ctx, id)
}

// KhoaMeCuaDon khoá các mẻ đang giữ thứ đã làm của đơn, trước phiên và đơn; MeCuaDon đọc lại tập ấy sau khi đã khoá đơn.
func KhoaMeCuaDon(ctx context.Context, tx pgx.Tx, don int64) ([]int64, error) {
	return newRepository(tx).khoaMeCuaDon(ctx, don)
}

func MeCuaDon(ctx context.Context, tx pgx.Tx, don int64) ([]int64, error) {
	return newRepository(tx).meCuaDon(ctx, don)
}

// NoDonTheo thay NoDon khi đơn moi chép từ đơn cu đang làm (VDB-13, ADR-192 điểm 5): moi nhận đúng tập việc của cu, thứ đã làm hay đã ra sang
// việc tương ứng bằng vết chuyển, mọi việc của cu về cancelled. Cửa gọi đã khoá mẻ, phiên, đơn và đã ghi dòng nối hai đơn. Trả true khi không còn gì phải ra.
func NoDonTheo(ctx context.Context, tx pgx.Tx, cu, moi int64) (bool, error) {
	if err := vongdoi.ChuyenDon(ctx, tx, moi, "in_progress"); err != nil {
		return false, err
	}
	repo := newRepository(tx)
	if err := repo.chepViec(ctx, cu, moi); err != nil {
		return false, err
	}
	caps, err := repo.capViec(ctx, cu, moi)
	if err != nil {
		return false, err
	}
	for _, cap := range caps {
		if cap.Status == "pending" {
			if err := vongdoi.ChuyenViec(ctx, tx, cap.Tu, "cancelled"); err != nil {
				return false, err
			}
			continue
		}
		vat, err := repo.khoaPhanSong(ctx, cap.Tu)
		if err != nil {
			return false, err
		}
		lan, err := repo.themChuyen(ctx, vat, cap.Tu, cap.Den)
		if err != nil {
			return false, err
		}
		if err := vongdoi.CoVet(ctx, tx, Chuyen.Code+": vào bàn", func() error {
			return repo.doiChu(ctx, vat, cap.Den)
		}); err != nil {
			return false, err
		}
		if err := vongdoi.NhaViecVaoBan(ctx, tx, cap.Tu, lan); err != nil {
			return false, err
		}
		if err := vongdoi.ChuyenViec(ctx, tx, cap.Den, "made"); err != nil {
			return false, err
		}
		if cap.Status == "served" {
			if err := vongdoi.ChuyenViec(ctx, tx, cap.Den, "served"); err != nil {
				return false, err
			}
		}
	}
	return repo.daRaHet(ctx, moi)
}

// DocGom đọc bảng nhu cầu (nguon nil, lọc theo trạm nếu có) hoặc ứng viên chuyển của nguon.
func (s *Service) DocGom(ctx context.Context, tram string, nguon *int64) (json.RawMessage, error) {
	var out json.RawMessage
	err := postgres.InTx(ctx, s.pool, func(tx pgx.Tx) error {
		co, hop, ketQua, err := newRepository(tx).gom(ctx, tram, nguon)
		if err != nil {
			return err
		}
		if nguon != nil {
			if !co {
				return apierr.Error{Code: apierr.CodeStationJobNotFound}
			}
			if !hop {
				return apierr.Error{Code: apierr.CodeTransferSourceNotAvailable}
			}
		}
		out = ketQua
		return nil
	})
	return out, err
}

func (s *Service) BamMe(ctx context.Context, nguoi int64, ids []int64) (id int64, moc json.RawMessage, err error) {
	err = authz.Run(ctx, s.pool, nguoi, BamMe, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		ds, err := khoaTap(ctx, repo, ids)
		if err != nil {
			return err
		}
		for _, v := range ds {
			if v.TrangThai != "pending" || v.TrangThaiDon == "cancelled" {
				return apierr.Error{Code: apierr.CodeStationJobTransitionNotAllowed}
			}
		}
		if id, moc, err = repo.themMe(ctx); err != nil {
			return err
		}
		if err := repo.themPhanMe(ctx, id, ids); err != nil {
			return err
		}
		for _, v := range ds {
			if err := vongdoi.ChuyenViec(ctx, tx, v.ID, "made"); err != nil {
				return err
			}
		}
		return nil
	})
	return id, moc, err
}

func (s *Service) LuiMe(ctx context.Context, nguoi int64, id int64) (ids []int64, moc json.RawMessage, err error) {
	ids = []int64{}
	err = authz.Run(ctx, s.pool, nguoi, LuiMe, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		daLui, err := repo.khoaMe(ctx, id)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return apierr.Error{Code: apierr.CodeProductionBatchNotFound}
			}
			return err
		}
		if daLui {
			return apierr.Error{Code: apierr.CodeProductionBatchAlreadyRolledBack}
		}
		if ids, err = repo.viecCuaMe(ctx, id); err != nil {
			return err
		}
		ds, err := khoaTap(ctx, repo, ids)
		if err != nil {
			return err
		}
		for _, v := range ds {
			if v.TrangThai == "discarded" {
				return apierr.Error{Code: apierr.CodeProductionBatchHasDiscardedJobs}
			}
			if v.TrangThai == "served" || v.TrangThai == "returned" {
				return apierr.Error{Code: apierr.CodeProductionBatchHasServedUnits}
			}
		}
		for _, v := range ds {
			if v.LamSai {
				return apierr.Error{Code: apierr.CodeStationJobHasWrongMakeNote}
			}
		}
		return vongdoi.CoVet(ctx, tx, LuiMe.Code, func() error {
			if moc, err = repo.luiMe(ctx, id); err != nil {
				return err
			}
			if err := repo.luiPhanMe(ctx, id); err != nil {
				return err
			}
			for _, v := range ds {
				if err := vongdoi.LuiViecCuaMe(ctx, tx, v.ID); err != nil {
					return err
				}
			}
			return nil
		})
	})
	return ids, moc, err
}

// donCuaPhan: các đơn Đang thực hiện của phần quầy chọn, đã khoá. Không suy ra phần từ mẻ hay từ món.
func donCuaPhan(ctx context.Context, repo repository, yc yeuCauRa) ([]int64, error) {
	var ids []int64
	if yc.DiningTableID != nil {
		co, err := repo.coBan(ctx, *yc.DiningTableID)
		if err != nil {
			return nil, err
		}
		if !co {
			return nil, apierr.Error{Code: apierr.CodeDiningTableNotFound}
		}
		if ids, err = repo.donDangLamCuaBan(ctx, *yc.DiningTableID); err != nil {
			return nil, err
		}
	} else {
		// Đơn không bàn, hoặc đúng một lượt của bàn (VDB-08, ADR-090 điểm 4 sửa đổi 2026-12-29): đơn nào cũng nhận, chỉ cần có thật.
		if _, err := repo.banCuaDon(ctx, *yc.SalesOrderID); errors.Is(err, pgx.ErrNoRows) {
			return nil, apierr.Error{Code: apierr.CodeSalesOrderNotFound}
		} else if err != nil {
			return nil, err
		}
		ids = []int64{*yc.SalesOrderID}
	}
	if err := repo.khoaPhienCuaDon(ctx, ids); err != nil {
		return nil, err
	}
	// đơn vừa rời Đang thực hiện trước lúc khoá thì không còn cái nào để bưng
	return repo.khoaDonDangLam(ctx, ids)
}

func (s *Service) RaBan(ctx context.Context, nguoi int64, yc yeuCauRa) (daRa, xong []int64, err error) {
	daRa, xong = []int64{}, []int64{}
	err = authz.Run(ctx, s.pool, nguoi, RaBan, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		dons, err := donCuaPhan(ctx, repo, yc)
		if err != nil {
			return err
		}
		for _, m := range yc.Items {
			ids, err := repo.chonDaLam(ctx, dons, m)
			if err != nil {
				return err
			}
			if int64(len(ids)) < m.Quantity {
				return apierr.Error{Code: apierr.CodeServedQuantityExceedsMade}
			}
			daRa = append(daRa, ids...)
		}
		ds, err := khoaTap(ctx, repo, daRa)
		if err != nil {
			return err
		}
		for _, v := range ds {
			// Đơn đã khoá trước khi chọn nên cái đã chọn còn ở made; kiểm lại sau khoá việc cho chắc.
			if v.TrangThai != "made" {
				return apierr.Error{Code: apierr.CodeServedQuantityExceedsMade}
			}
		}
		for _, v := range ds {
			if err := vongdoi.ChuyenViec(ctx, tx, v.ID, "served"); err != nil {
				return err
			}
		}
		daXet := make(map[int64]bool)
		for _, v := range ds {
			if v.PhienID == nil || daXet[v.DonID] {
				continue
			}
			daXet[v.DonID] = true
			het, err := repo.daRaHet(ctx, v.DonID)
			if err != nil {
				return err
			}
			if het {
				if err := vongdoi.ChuyenDon(ctx, tx, v.DonID, "completed"); err != nil {
					return err
				}
				xong = append(xong, v.DonID)
			}
		}
		return nil
	})
	return daRa, xong, err
}

// Chuyen: caps đã qua kiểm hình ở handler (mỗi cặp hai mã dương, ít nhất một cặp).
func (s *Service) Chuyen(ctx context.Context, nguoi int64, caps []capChuyen) ([]int64, error) {
	ids := make([]int64, 0, len(caps)*2)
	for _, cap := range caps {
		ids = append(ids, cap.From, cap.To)
	}
	out := []int64{}
	err := authz.Run(ctx, s.pool, nguoi, Chuyen, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		// Mẻ được khoá trước phiên/đơn/việc ở cả lùi và chuyển. Nhờ vậy chủ hiện tại
		// đọc sau khoá mẻ không đổi trong lúc lùi; không khoá vật trước rồi chờ việc.
		if err := repo.khoaMeNguon(ctx, ids); err != nil {
			return err
		}
		ds, err := khoaTap(ctx, repo, ids)
		if err != nil {
			return err
		}
		viecTheoID := make(map[int64]viec)
		for _, v := range ds {
			viecTheoID[v.ID] = v
		}
		for _, cap := range caps {
			nguon, dich := viecTheoID[cap.From], viecTheoID[cap.To]
			// ADR-090 điểm 3: chỉ cái đã làm xong rời qua đổi chủ. Nguồn là đơn huỷ, hoặc suất khách bớt khi phiên chưa đóng (ADR-191 điểm 4).
			cuaDonHuy := nguon.TrangThaiDon == "cancelled" && nguon.TrangThai == "made"
			suatBot := nguon.TrangThai == "discarded" && nguon.TrangThaiPhien != "" && nguon.TrangThaiPhien != "closed"
			if !cuaDonHuy && !suatBot {
				return apierr.Error{Code: apierr.CodeTransferSourceNotAvailable}
			}
			if nguon.LamSai {
				return apierr.Error{Code: apierr.CodeStationJobHasWrongMakeNote}
			}
			vat, err := repo.khoaPhanSong(ctx, nguon.ID)
			if err != nil {
				if errors.Is(err, pgx.ErrNoRows) {
					return apierr.Error{Code: apierr.CodeTransferSourceNotAvailable}
				}
				return err
			}
			if dich.ID == nguon.ID || dich.TrangThai != "pending" || dich.TrangThaiDon != "in_progress" {
				return apierr.Error{Code: apierr.CodeTransferTargetNotWaiting}
			}
			// Quầy chọn đích; chỉ đường đọc ứng viên so khoá gom (I-004 tầng 4).
			lan, err := repo.themChuyen(ctx, vat, nguon.ID, dich.ID)
			if err != nil {
				return err
			}
			if err := vongdoi.CoVet(ctx, tx, Chuyen.Code, func() error {
				return repo.doiChu(ctx, vat, dich.ID)
			}); err != nil {
				return err
			}
			if err := vongdoi.NhaNguonChuyen(ctx, tx, nguon.ID, lan); err != nil {
				return err
			}
			if err := vongdoi.ChuyenViec(ctx, tx, dich.ID, "made"); err != nil {
				return err
			}
			nguon.TrangThai = "pending"
			if suatBot {
				nguon.TrangThai = "cancelled"
			}
			dich.TrangThai = "made"
			viecTheoID[nguon.ID] = nguon
			viecTheoID[dich.ID] = dich
			out = append(out, lan)
		}
		return nil
	})
	return out, err
}

func (s *Service) GhiLamSai(ctx context.Context, nguoi int64, viecID int64, note *string) (id int64, err error) {
	err = authz.Run(ctx, s.pool, nguoi, GhiLamSai, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		ds, err := khoaTap(ctx, repo, []int64{viecID})
		if err != nil {
			return err
		}
		v := ds[0]
		if v.TrangThaiDon != "cancelled" || (v.TrangThai != "made" && v.TrangThai != "served") {
			return apierr.Error{Code: apierr.CodeWrongMakeNoteNotAllowed}
		}
		if v.LamSai {
			return apierr.Error{Code: apierr.CodeStationJobHasWrongMakeNote}
		}
		id, err = repo.themLamSai(ctx, viecID, v.DonID, note)
		return err
	})
	return id, err
}

func (s *Service) HuyGhiLamSai(ctx context.Context, nguoi int64, id int64) (moc json.RawMessage, err error) {
	err = authz.Run(ctx, s.pool, nguoi, HuyGhiLamSai, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		daHuy, err := repo.khoaGhiLamSai(ctx, id)
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				return apierr.Error{Code: apierr.CodeWrongMakeNoteNotFound}
			}
			return err
		}
		if daHuy {
			return apierr.Error{Code: apierr.CodeWrongMakeNoteAlreadyCancelled}
		}
		return vongdoi.CoVet(ctx, tx, HuyGhiLamSai.Code, func() error {
			moc, err = repo.huyLamSai(ctx, id)
			return err
		})
	})
	return moc, err
}

// ViecQuay chỉ đọc sau khi kiểm người đang đứng quầy hoặc chủ quán (T-217; T-515 mở cho chủ quán bấm mẻ).
func (s *Service) ViecQuay(ctx context.Context, personID int64) (json.RawMessage, error) {
	var out json.RawMessage
	err := authz.Read(ctx, s.pool, personID, authz.NeedCounterOrOwner, func(tx pgx.Tx) error {
		var err error
		out, err = newRepository(tx).viecQuay(ctx)
		return err
	})
	return out, err
}
