package don

import (
	"context"
	"errors"
	"fmt"
	"slices"
	"strings"
	"unicode/utf8"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
)

// VDB-12, ADR-191: bớt món là thêm dòng vào order_line_cut; dòng đơn và giá đã chụp đứng nguyên.

type DongBot struct {
	OrderLineID int64 `json:"order_line_id"`
	Quantity    int32 `json:"quantity"`
	// ExpectedQuantity là số suất còn lại người bấm đang thấy; máy khác đã đổi thì từ chối.
	ExpectedQuantity int32 `json:"expected_quantity"`
}

type YeuCauBot struct {
	SubmissionCode string    `json:"submission_code"`
	Reason         string    `json:"reason"`
	IncludesServed bool      `json:"includes_served"`
	Lines          []DongBot `json:"lines"`
}

type DongDaBot struct {
	OrderLineID    int64 `json:"order_line_id"`
	Quantity       int32 `json:"quantity"`
	ServedQuantity int32 `json:"served_quantity"`
}

type DaBot struct {
	TableSessionID int64       `json:"table_session_id"`
	Lines          []DongDaBot `json:"lines"`
}

type dongGocBot struct {
	id, don          int64
	daGoi, conLai    int32
	chiaDeu          bool
	bot, daRaTrongDo int32
}

type viecBot struct {
	id, dongGoc, thanhPhan, viTri, moiDong int64
	trangThai                              string
}

type thanhPhanDong struct{ dong, thanhPhan int64 }

const lyDoBotToiDa = 200

func kiemYeuCauBot(yc *YeuCauBot) error {
	sai := func(f string) error { return apierr.Error{Code: apierr.CodeInvalidRequest, Field: f} }
	if !submissionPattern.MatchString(yc.SubmissionCode) {
		return sai("submission_code")
	}
	yc.Reason = strings.TrimSpace(yc.Reason)
	if yc.Reason == "" || utf8.RuneCountInString(yc.Reason) > lyDoBotToiDa || strings.ContainsRune(yc.Reason, 0) {
		return sai("reason")
	}
	if len(yc.Lines) == 0 {
		return sai("lines")
	}
	thay := map[int64]bool{}
	for i, d := range yc.Lines {
		switch {
		case d.OrderLineID <= 0 || thay[d.OrderLineID]:
			return sai(fmt.Sprintf("lines[%d].order_line_id", i))
		case d.ExpectedQuantity <= 0:
			return sai(fmt.Sprintf("lines[%d].expected_quantity", i))
		case d.Quantity <= 0 || d.Quantity > d.ExpectedQuantity:
			return sai(fmt.Sprintf("lines[%d].quantity", i))
		}
		thay[d.OrderLineID] = true
	}
	return nil
}

// BotMonCuaBan bớt các suất đã chọn của một phiên, được cả hoặc không. replay đúng khi cùng dấu đã ghi cùng nội dung.
// Khoá theo thứ tự chung của mọi cửa: phiên, đơn theo id, việc theo id; nên bớt cùng lúc với bấm mẻ, đem ra hay đóng bàn thì một bên đợi bên kia.
func (s *Service) BotMonCuaBan(ctx context.Context, nguoi, phien int64, yc YeuCauBot) (out DaBot, replay bool, err error) {
	if err := kiemYeuCauBot(&yc); err != nil {
		return DaBot{}, false, err
	}
	err = authz.Run(ctx, s.pool, nguoi, BotMon, func(tx pgx.Tx) error {
		repo := newRepository(tx)
		out, replay = DaBot{TableSessionID: phien, Lines: []DongDaBot{}}, false
		status, err := repo.q.BotMonKhoaPhien(ctx, phien)
		if errors.Is(err, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeTableSessionNotFound}
		}
		if err != nil {
			return err
		}
		cu, lyDo, phienCu, err := repo.botMonLanCu(ctx, yc.SubmissionCode)
		if err != nil {
			return err
		}
		if len(cu) > 0 {
			if phienCu != phien || lyDo != yc.Reason || !cungPhanBot(cu, yc.Lines) {
				return apierr.Error{Code: apierr.CodeSubmissionCodeConflict}
			}
			out.Lines, replay = cu, true
			return nil
		}
		if status == "closed" {
			return apierr.Error{Code: apierr.CodeOrderLineNotEditable}
		}
		ids := make([]int64, len(yc.Lines))
		for i, d := range yc.Lines {
			ids[i] = d.OrderLineID
		}
		dons, err := repo.botMonKhoaDon(ctx, phien, ids)
		if err != nil {
			return err
		}
		dongs, err := repo.botMonDocDong(ctx, phien, ids)
		if err != nil {
			return err
		}
		if len(dongs) != len(ids) {
			return apierr.Error{Code: apierr.CodeOrderLineNotFound}
		}
		for _, d := range yc.Lines {
			g := dongs[d.OrderLineID]
			// Lượt chưa duyệt thì duyệt hay từ chối; đơn huỷ thì không còn gì để bớt (ADR-191 điểm 6).
			if st := dons[g.don]; st != "in_progress" && st != "completed" {
				return apierr.Error{Code: apierr.CodeOrderLineNotEditable}
			}
			if g.conLai != d.ExpectedQuantity {
				return apierr.Error{Code: apierr.CodeOrderLineQuantityChanged}
			}
			if !g.chiaDeu && d.Quantity != g.conLai {
				return apierr.Error{Code: apierr.CodeComboPortionsNotDivisible}
			}
			g.bot = d.Quantity
		}
		viecs, err := repo.botMonKhoaViec(ctx, ids)
		if err != nil {
			return err
		}
		nha, err := chonViecNha(dongs, viecs)
		if err != nil {
			return err
		}
		for _, d := range yc.Lines {
			g := dongs[d.OrderLineID]
			if g.daRaTrongDo > 0 && !yc.IncludesServed {
				return apierr.Error{Code: apierr.CodeOrderLineHasServedPortions}
			}
		}
		for _, d := range yc.Lines {
			g := dongs[d.OrderLineID]
			if err := repo.botMonThem(ctx, *g, yc); err != nil {
				return err
			}
			out.Lines = append(out.Lines, DongDaBot{OrderLineID: g.id, Quantity: g.bot, ServedQuantity: g.daRaTrongDo})
		}
		slices.SortFunc(out.Lines, func(a, b DongDaBot) int { return int(a.OrderLineID - b.OrderLineID) })
		if err := nhaViec(ctx, tx, nha); err != nil {
			return err
		}
		donIDs := make([]int64, 0, len(dons))
		for id := range dons {
			donIDs = append(donIDs, id)
		}
		slices.Sort(donIDs)
		for _, id := range donIDs {
			if err := repo.chotDonSauBot(ctx, tx, id, dons[id]); err != nil {
				return err
			}
		}
		return nil
	})
	if err != nil {
		return DaBot{}, false, err
	}
	return out, replay, nil
}

func cungPhanBot(cu []DongDaBot, yc []DongBot) bool {
	if len(cu) != len(yc) {
		return false
	}
	so := make(map[int64]int32, len(cu))
	for _, d := range cu {
		so[d.OrderLineID] = d.Quantity
	}
	for _, d := range yc {
		if so[d.OrderLineID] != d.Quantity {
			return false
		}
	}
	return true
}

// chonViecNha chọn, ở từng thành phần của dòng, các cái có tiến độ thấp nhất đủ cho số suất bớt, và ghi vào dòng số suất đã đem ra phải bỏ theo.
// Một cái có thể qua nhiều trạm: đã ra ở một trạm là đã ra.
func chonViecNha(dongs map[int64]*dongGocBot, viecs []viecBot) ([]viecBot, error) {
	theo := map[thanhPhanDong]map[int64][]viecBot{}
	thuTu := []thanhPhanDong{}
	for _, v := range viecs {
		k := thanhPhanDong{v.dongGoc, v.thanhPhan}
		if theo[k] == nil {
			theo[k] = map[int64][]viecBot{}
			thuTu = append(thuTu, k)
		}
		theo[k][v.viTri] = append(theo[k][v.viTri], v)
	}
	diem := func(vs []viecBot) (served, made int) {
		for _, v := range vs {
			switch v.trangThai {
			case "served":
				served++
			case "made":
				made++
			}
		}
		return
	}
	var nha []viecBot
	for _, k := range thuTu {
		g, cai := dongs[k.dong], theo[k]
		viTri := make([]int64, 0, len(cai))
		var moiDong int64
		for p, vs := range cai {
			viTri, moiDong = append(viTri, p), vs[0].moiDong
		}
		// Bớt hết thì nhả hết: dòng combo chọn khác nhau không chia đều được nhưng cả dòng thì không cần chia.
		can := int64(len(viTri))
		if g.bot < g.conLai {
			can = int64(g.bot) * moiDong / int64(g.daGoi)
		}
		if can > int64(len(viTri)) {
			return nil, fmt.Errorf("don: dòng %d thành phần %d còn %d cái, cần nhả %d", k.dong, k.thanhPhan, len(viTri), can)
		}
		slices.SortFunc(viTri, func(a, b int64) int {
			sa, ma := diem(cai[a])
			sb, mb := diem(cai[b])
			if sa != sb {
				return sa - sb
			}
			if ma != mb {
				return ma - mb
			}
			return int(b - a)
		})
		var daRa int64
		for _, p := range viTri[:can] {
			if s, _ := diem(cai[p]); s > 0 {
				daRa++
			}
			nha = append(nha, cai[p]...)
		}
		// Số suất chạm phần đã ra, làm tròn lên: chạm một cái của suất là suất ấy đã ra một phần.
		suat := (daRa*int64(g.daGoi) + moiDong - 1) / moiDong
		g.daRaTrongDo = max(g.daRaTrongDo, min(int32(suat), g.bot))
	}
	// Dòng không có việc trạm nào thì coi là đã ra (ADR-125 điểm b).
	for id, g := range dongs {
		if !slices.ContainsFunc(thuTu, func(k thanhPhanDong) bool { return k.dong == id }) {
			g.daRaTrongDo = g.bot
		}
	}
	slices.SortFunc(nha, func(a, b viecBot) int { return int(a.id - b.id) })
	return nha, nil
}

func nhaViec(ctx context.Context, tx pgx.Tx, viecs []viecBot) error {
	for _, v := range viecs {
		den := map[string]string{"pending": "cancelled", "made": "discarded", "served": "returned"}[v.trangThai]
		if err := vongdoi.ChuyenViec(ctx, tx, v.id, den); err != nil {
			return err
		}
	}
	return nil
}

// chotDonSauBot: hết suất thì đơn huỷ, nước chấm nhả theo; còn suất mà mọi việc còn lại đã ra thì đơn xong (ADR-191 điểm 7).
func (r repository) chotDonSauBot(ctx context.Context, tx pgx.Tx, don int64, status string) error {
	con, err := r.q.BotMonConLai(ctx, don)
	if err != nil {
		return err
	}
	if con.ConSuat {
		if status == "in_progress" && !con.ConViec {
			return vongdoi.ChuyenDon(ctx, tx, don, "completed")
		}
		return nil
	}
	rows, err := r.q.BotMonKhoaNuocCham(ctx, don)
	if err != nil {
		return err
	}
	cham := make([]viecBot, len(rows))
	for i, v := range rows {
		cham[i] = viecBot{id: v.ID, trangThai: v.Status}
	}
	if err := nhaViec(ctx, tx, cham); err != nil {
		return err
	}
	return vongdoi.ChuyenDon(ctx, tx, don, "cancelled")
}

type DongMangVe struct {
	OrderLineID int64 `json:"order_line_id"`
	IsTakeaway  bool  `json:"is_takeaway"`
}

// DoiMangVe đổi dấu gói mang về của một dòng gốc cùng mọi suất con. Đặt lại đúng giá trị đang có thì không ghi gì.
func (s *Service) DoiMangVe(ctx context.Context, nguoi, dong int64, mang bool) (DongMangVe, error) {
	out := DongMangVe{OrderLineID: dong, IsTakeaway: mang}
	err := authz.Run(ctx, s.pool, nguoi, MangVe, func(tx pgx.Tx) error {
		q := newRepository(tx).q
		d, err := q.MangVeDocDon(ctx, dong)
		if errors.Is(err, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeOrderLineNotFound}
		}
		if err != nil {
			return err
		}
		if d.Phien == 0 {
			return apierr.Error{Code: apierr.CodeOrderLineNotEditable}
		}
		phien, err := q.MangVeKhoaPhien(ctx, d.Phien)
		if err != nil {
			return err
		}
		don, err := q.MangVeKhoaDon(ctx, d.ID)
		if err != nil {
			return err
		}
		if phien == "closed" || (don != "in_progress" && don != "completed") {
			return apierr.Error{Code: apierr.CodeOrderLineNotEditable}
		}
		x, err := q.MangVeDocDong(ctx, dong)
		if err != nil {
			return err
		}
		if x.IsTakeaway == mang {
			return nil
		}
		if !x.ConChuaRa {
			return apierr.Error{Code: apierr.CodeOrderLineAllServed}
		}
		lyDo := MangVe.Code + ": thôi gói mang về"
		if mang {
			lyDo = MangVe.Code + ": gói mang về"
		}
		return vongdoi.CoVet(ctx, tx, lyDo, func() error { return newRepository(tx).doiMangVe(ctx, dong, mang) })
	})
	return out, err
}
