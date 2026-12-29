package nhanvien

import (
	"context"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
)

// Sổ ai làm được trạm nào, chủ quán tick (ADR-187 điểm 8, TKY-22). Một cửa cho cả tick lẫn bỏ tick; bỏ là ẩn có vết.
var DanhDauTram = authz.Door{Code: "nhanvien/danh_dau_tram", Need: authz.NeedOwner}

// CacTram là năm trạm của quán, theo thứ tự làm một đơn.
var CacTram = []string{"quay", "trang_banh", "gap_banh", "canh", "don_ban"}

type StaffStations struct {
	PersonID     int64    `json:"person_id"`
	DisplayName  string   `json:"display_name"`
	StationCodes []string `json:"station_codes"`
}

func (s *Service) DocTram(ctx context.Context, actor int64) (out []StaffStations, err error) {
	err = authz.Read(ctx, s.pool, actor, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		out, e = newRepository(tx).docTram(ctx, 0)
		return e
	})
	return
}

// GhiTram đặt dấu của một người ở một trạm. Khoá dòng người nên hai lần bấm cùng lúc vẫn chỉ còn một dấu; đặt đúng thứ đang có thì không ghi gì.
func (s *Service) GhiTram(ctx context.Context, actor, worker int64, tram string, lamDuoc bool) (out StaffStations, err error) {
	err = authz.Run(ctx, s.pool, actor, DanhDauTram, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khoaNhanVien(ctx, worker, "person_id"); e != nil {
			return e
		}
		var e error
		if lamDuoc {
			e = r.themTram(ctx, worker, tram)
		} else if e = r.khaiLyDoGhi(ctx, DanhDauTram.Code); e == nil {
			e = r.boTram(ctx, worker, tram)
		}
		if e != nil {
			return e
		}
		ds, e := r.docTram(ctx, worker)
		if e != nil {
			return e
		}
		if len(ds) != 1 {
			return apierr.Error{Code: apierr.CodePersonNotFound}
		}
		out = ds[0]
		return nil
	})
	return
}
