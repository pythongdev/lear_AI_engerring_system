// Package baihoc giữ sổ bài học của chủ quán: việc đem thử, thử từ ngày nào, đo bằng số nào (ADR-186 điểm 9, TKY-13). Ghi rồi không sửa, ẩn có vết.
// Kết quả trước và sau do gói tongket tính lúc đọc, từ đúng phép của các khối ở trang Tổng kết.
package baihoc

import (
	"context"
	"reflect"
	"regexp"
	"slices"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/tongket"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

var (
	Them = authz.Door{Code: "baihoc/them", Need: authz.NeedOwner}
	An   = authz.Door{Code: "baihoc/an", Need: authz.NeedOwner}
)

var (
	dauGui = regexp.MustCompile(`^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)
	cacDo  = []string{tongket.DoCho, tongket.DoBanDoi, tongket.DoTienBan, tongket.DoGiao, tongket.DoNguyen, tongket.DoMon, tongket.DoChuaXong}
	cacSua = []string{tongket.SuaCho, tongket.SuaGiaMua, tongket.SuaThieuTay, tongket.SuaMonXuong, tongket.SuaKet}
)

type ViecThu struct {
	ID          int64            `json:"improvement_trial_id"`
	Body        string           `json:"body"`
	StartDate   string           `json:"start_date"`
	MetricCode  string           `json:"metric_code"`
	MenuItemID  *int64           `json:"menu_item_id"`
	MenuComboID *int64           `json:"menu_combo_id"`
	DishName    *string          `json:"dish_name"`
	FixCode     *string          `json:"fix_code"`
	CreatedAt   time.Time        `json:"created_at"`
	Result      tongket.KetQuaDo `json:"result"`
}

// Luat để màn viết câu mà không giữ ngưỡng (ADR-186 điểm 7).
type Luat struct {
	WindowDays    int64 `json:"window_days"`
	MinimumDays   int64 `json:"minimum_days"`
	ChangePercent int64 `json:"change_percent"`
}

type SoBaiHoc struct {
	Rules  Luat      `json:"rules"`
	Trials []ViecThu `json:"trials"`
	ReadAt time.Time `json:"read_at"`
}

type YeuCau struct {
	Body           *string `json:"body"`
	MetricCode     *string `json:"metric_code"`
	MenuItemID     *int64  `json:"menu_item_id"`
	MenuComboID    *int64  `json:"menu_combo_id"`
	FixCode        *string `json:"fix_code"`
	SubmissionCode string  `json:"submission_code"`
}

type viecMoi struct {
	Body, MetricCode        string
	MenuItemID, MenuComboID *int64
	FixCode                 *string
	SubmissionCode          string
}

type Service struct{ pool *pgxpool.Pool }

func NewService(pool *pgxpool.Pool) *Service { return &Service{pool: pool} }

func invalid(field string) error { return apierr.Error{Code: apierr.CodeInvalidRequest, Field: field} }

var khongCo = apierr.Error{Code: apierr.CodeImprovementTrialNotFound}

func maViec(raw string) (int64, error) {
	id, err := strconv.ParseInt(raw, 10, 64)
	if err != nil || id < 1 {
		return 0, invalid("improvement_trial_id")
	}
	return id, nil
}

func (p YeuCau) kiem() (out viecMoi, err error) {
	if p.Body == nil || !utf8.ValidString(*p.Body) || strings.TrimSpace(*p.Body) == "" || utf8.RuneCountInString(*p.Body) > 500 {
		return out, invalid("body")
	}
	if p.MetricCode == nil || !slices.Contains(cacDo, *p.MetricCode) {
		return out, invalid("metric_code")
	}
	// Đo một món thì cần đúng một món hoặc một suất; số đo khác không mang món.
	doMon := *p.MetricCode == tongket.DoMon
	if p.MenuItemID != nil && (*p.MenuItemID < 1 || !doMon) || doMon && p.MenuItemID == nil && p.MenuComboID == nil {
		return out, invalid("menu_item_id")
	}
	if p.MenuComboID != nil && (*p.MenuComboID < 1 || !doMon || p.MenuItemID != nil) {
		return out, invalid("menu_combo_id")
	}
	if p.FixCode != nil && !slices.Contains(cacSua, *p.FixCode) {
		return out, invalid("fix_code")
	}
	if !dauGui.MatchString(p.SubmissionCode) {
		return out, invalid("submission_code")
	}
	return viecMoi{*p.Body, *p.MetricCode, p.MenuItemID, p.MenuComboID, p.FixCode, p.SubmissionCode}, nil
}

// docCoKetQua đọc việc rồi đo trong cùng giao dịch.
func docCoKetQua(ctx context.Context, tx pgx.Tx, id int64) (ds []ViecThu, moc time.Time, err error) {
	if ds, err = newRepository(tx).doc(ctx, id); err != nil {
		return nil, moc, err
	}
	if moc, err = ngayban.DongHo(ctx, tx); err != nil || len(ds) == 0 {
		return ds, moc, err
	}
	can := make([]tongket.CanDo, len(ds))
	for i, v := range ds {
		can[i] = tongket.CanDo{Start: v.StartDate, Metric: v.MetricCode, MenuItemID: v.MenuItemID, MenuComboID: v.MenuComboID}
	}
	kq, err := tongket.DocKetQua(ctx, tx, moc, can)
	if err != nil {
		return nil, moc, err
	}
	for i := range ds {
		ds[i].Result = kq[i]
	}
	return ds, moc, nil
}

func docMot(ctx context.Context, tx pgx.Tx, id int64) (ViecThu, error) {
	ds, _, err := docCoKetQua(ctx, tx, id)
	if err != nil {
		return ViecThu{}, err
	}
	if len(ds) == 0 {
		return ViecThu{}, khongCo
	}
	return ds[0], nil
}

func (s *Service) Doc(ctx context.Context, nguoi int64) (out SoBaiHoc, err error) {
	out.Rules = Luat{WindowDays: tongket.NgayMotBen, MinimumDays: tongket.NgayDuSo, ChangePercent: tongket.MocBaiHoc}
	err = authz.Read(ctx, s.pool, nguoi, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		out.Trials, out.ReadAt, e = docCoKetQua(ctx, tx, 0)
		return e
	})
	return out, err
}

// Them: hình → quyền → dấu lần gửi → ghi. Cùng dấu cùng nội dung trả việc cũ, khác nội dung thì từ chối (I-024 cùng khuôn).
func (s *Service) Them(ctx context.Context, nguoi int64, p YeuCau) (out ViecThu, guiLai bool, err error) {
	moi, err := p.kiem()
	if err != nil {
		return out, false, err
	}
	err = authz.Run(ctx, s.pool, nguoi, Them, func(tx pgx.Tx) error {
		r := newRepository(tx)
		n, e := r.them(ctx, moi)
		if e != nil {
			return e
		}
		id, cu, e := r.theoDau(ctx, moi.SubmissionCode)
		if e != nil {
			return e
		}
		guiLai = n == 0
		if guiLai && !reflect.DeepEqual(cu, moi) {
			return apierr.Error{Code: apierr.CodeSubmissionCodeConflict}
		}
		out, e = docMot(ctx, tx, id)
		return e
	})
	return out, guiLai, err
}

func (s *Service) An(ctx context.Context, nguoi, id int64) (out ViecThu, err error) {
	err = authz.Run(ctx, s.pool, nguoi, An, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if e := r.khaiLyDo(ctx, An.Code); e != nil {
			return e
		}
		n, e := r.an(ctx, id)
		if e != nil {
			return e
		}
		if n == 0 {
			return khongCo
		}
		out, e = docMot(ctx, tx, id)
		return e
	})
	return out, err
}
