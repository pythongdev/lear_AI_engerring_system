package daotao

import (
	"context"
	"slices"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
)

// Lộ trình và trạng thái từng bài (DTN-02, ADR-189 điểm 4, 5, 6, 9; I-057). Mọi thứ ở đây suy lúc đọc, không cất.
var DaXem = authz.Door{Code: "daotao/da_xem", Need: authz.NeedPerson}
var ChonPhan = authz.Door{Code: "daotao/chon_phan", Need: authz.NeedOwner}

// phanCuaVai: phần học theo vai của tài khoản. Người đứng quầy không đi giao.
var phanCuaVai = map[string][]string{
	"quay":         {"quay"},
	"trang_banh":   {"trang_banh", "di_giao"},
	"gap_banh":     {"gap_banh", "di_giao"},
	"canh_don_ban": {"canh", "don_ban", "di_giao"},
}

const (
	lamDuoc = "passed"
	canKem  = "needs_coaching"
	choKem  = "viewed"
	chuaHoc = "not_started"
)

type PhanHoc struct {
	Section string `json:"section"`
	Added   bool   `json:"added"`
}

// LanGhi là lần ghi gần nhất, bản cho chủ quán và quầy.
type LanGhi struct {
	ID         int64     `json:"training_record_id"`
	Rating     string    `json:"rating"`
	Remark     *string   `json:"remark"`
	PersonName string    `json:"person_name"`
	CreatedAt  time.Time `json:"created_at"`
}

type TrangThaiBai struct {
	LessonID   int64      `json:"training_lesson_id"`
	Status     string     `json:"status"`
	LastRecord *LanGhi    `json:"last_record"`
	ViewedAt   *time.Time `json:"viewed_at"`
}

type TienDo struct {
	PersonID    int64          `json:"person_id"`
	DisplayName string         `json:"display_name"`
	Role        *string        `json:"role"`
	Sections    []PhanHoc      `json:"sections"`
	Lessons     []TrangThaiBai `json:"lessons"`
	PassedCount int64          `json:"passed_count"`
	LessonCount int64          `json:"lesson_count"`
	NextLesson  *int64         `json:"next_training_lesson_id"`
}

// LanGhiCuaToi là đúng thứ người học được đọc về một lần ghi (U-172).
type LanGhiCuaToi struct {
	Rating    string    `json:"rating"`
	Remark    *string   `json:"remark"`
	CreatedAt time.Time `json:"created_at"`
}

type BaiCuaToi struct {
	LessonID       int64         `json:"training_lesson_id"`
	Section        string        `json:"section"`
	Name           string        `json:"name"`
	Steps          string        `json:"steps"`
	PassCriteria   string        `json:"pass_criteria"`
	CommonMistakes *string       `json:"common_mistakes"`
	YoutubeCode    *string       `json:"youtube_code"`
	Status         string        `json:"status"`
	LastRecord     *LanGhiCuaToi `json:"last_record"`
	ViewedAt       *time.Time    `json:"viewed_at"`
}

type LoTrinhCuaToi struct {
	Sections    []PhanHoc   `json:"sections"`
	Lessons     []BaiCuaToi `json:"lessons"`
	PassedCount int64       `json:"passed_count"`
	LessonCount int64       `json:"lesson_count"`
	NextLesson  *int64      `json:"next_training_lesson_id"`
}

type nguoiHoc struct {
	ID       int64
	Ten, Vai string
}
type oBai struct{ Nguoi, Bai int64 }

// phanHoc: phần của vai trước, phần chủ quán chọn thêm sau, trả theo thứ tự bảy phần. Phần đã có theo vai thì không tính là thêm.
func phanHoc(vai string, chon []string) []PhanHoc {
	out := []PhanHoc{}
	for _, p := range cacPhan {
		theoVai := p == "chung" || slices.Contains(phanCuaVai[vai], p)
		if theoVai || slices.Contains(chon, p) {
			out = append(out, PhanHoc{p, !theoVai})
		}
	}
	return out
}

// trangThai: lần ghi còn tính gần nhất thắng; chưa ghi mà đã xem là chờ kèm. Đã xem không bao giờ thành làm được.
func trangThai(ghi *LanGhi, xem *time.Time) string {
	switch {
	case ghi != nil && ghi.Rating == "pass":
		return lamDuoc
	case ghi != nil:
		return canKem
	case xem != nil:
		return choKem
	}
	return chuaHoc
}

// dayTiep: chỗ đang vướng trước, rồi bài đã xem chờ kèm, rồi bài mới theo thứ tự.
func dayTiep(ds []TrangThaiBai) *int64 {
	for _, tt := range []string{canKem, choKem, chuaHoc} {
		for _, b := range ds {
			if b.Status == tt {
				return &b.LessonID
			}
		}
	}
	return nil
}

// tienDo đọc lộ trình của một người, hay mọi người khi id bằng 0, kèm các bài đang dùng.
func tienDo(ctx context.Context, r repository, id int64) ([]TienDo, []BaiHoc, error) {
	nguoi, err := r.nguoiHoc(ctx, id)
	if err != nil {
		return nil, nil, err
	}
	bai, err := r.docBai(ctx, 0, false)
	if err != nil {
		return nil, nil, err
	}
	chon, err := r.phanChon(ctx, id)
	if err != nil {
		return nil, nil, err
	}
	ghi, err := r.lanGhiCuoi(ctx, id)
	if err != nil {
		return nil, nil, err
	}
	xem, err := r.dauXem(ctx, id)
	if err != nil {
		return nil, nil, err
	}
	out := make([]TienDo, 0, len(nguoi))
	for _, n := range nguoi {
		t := TienDo{PersonID: n.ID, DisplayName: n.Ten, Sections: phanHoc(n.Vai, chon[n.ID]), Lessons: []TrangThaiBai{}}
		if n.Vai != "" {
			t.Role = &n.Vai
		}
		for _, b := range bai {
			if !slices.ContainsFunc(t.Sections, func(p PhanHoc) bool { return p.Section == b.Section }) {
				continue
			}
			o := oBai{n.ID, b.ID}
			x := TrangThaiBai{LessonID: b.ID, Status: trangThai(ghi[o], xem[o]), LastRecord: ghi[o], ViewedAt: xem[o]}
			if x.Status == lamDuoc {
				t.PassedCount++
			}
			t.Lessons = append(t.Lessons, x)
		}
		t.LessonCount, t.NextLesson = int64(len(t.Lessons)), dayTiep(t.Lessons)
		out = append(out, t)
	}
	return out, bai, nil
}

func tienDoMot(ctx context.Context, r repository, id int64) (TienDo, error) {
	ds, _, err := tienDo(ctx, r, id)
	if err != nil {
		return TienDo{}, err
	}
	if len(ds) == 0 {
		return TienDo{}, apierr.Error{Code: apierr.CodePersonNotFound}
	}
	return ds[0], nil
}

func loTrinhCuaToi(ctx context.Context, r repository, id int64) (LoTrinhCuaToi, error) {
	out := LoTrinhCuaToi{Sections: []PhanHoc{}, Lessons: []BaiCuaToi{}}
	ds, bai, err := tienDo(ctx, r, id)
	// Chủ quán không phải người học: lộ trình rỗng.
	if err != nil || len(ds) == 0 {
		return out, err
	}
	t := ds[0]
	out.Sections, out.PassedCount, out.LessonCount, out.NextLesson = t.Sections, t.PassedCount, t.LessonCount, t.NextLesson
	for _, x := range t.Lessons {
		b := bai[slices.IndexFunc(bai, func(b BaiHoc) bool { return b.ID == x.LessonID })]
		m := BaiCuaToi{LessonID: b.ID, Section: b.Section, Name: b.Name, Steps: b.Steps, PassCriteria: b.PassCriteria,
			CommonMistakes: b.CommonMistakes, YoutubeCode: b.YoutubeCode, Status: x.Status, ViewedAt: x.ViewedAt}
		if x.LastRecord != nil {
			m.LastRecord = &LanGhiCuaToi{x.LastRecord.Rating, x.LastRecord.Remark, x.LastRecord.CreatedAt}
		}
		out.Lessons = append(out.Lessons, m)
	}
	return out, nil
}

func (s *Service) DocTienDo(ctx context.Context, actor int64) (out []TienDo, err error) {
	err = authz.Read(ctx, s.pool, actor, authz.NeedCounterOrOwner, func(tx pgx.Tx) error {
		var e error
		out, _, e = tienDo(ctx, newRepository(tx), 0)
		return e
	})
	return
}

func (s *Service) CuaToi(ctx context.Context, actor int64) (out LoTrinhCuaToi, err error) {
	err = authz.Read(ctx, s.pool, actor, authz.NeedPerson, func(tx pgx.Tx) error {
		var e error
		out, e = loTrinhCuaToi(ctx, newRepository(tx), actor)
		return e
	})
	return
}

// DaXem: bài ngoài lộ trình, đã ẩn hay không có đều trả cùng một lời, để người làm không dò được kho bài.
func (s *Service) DaXem(ctx context.Context, actor, bai int64) (out LoTrinhCuaToi, err error) {
	err = authz.Run(ctx, s.pool, actor, DaXem, func(tx pgx.Tx) error {
		r := newRepository(tx)
		truoc, e := loTrinhCuaToi(ctx, r, actor)
		if e != nil {
			return e
		}
		if !slices.ContainsFunc(truoc.Lessons, func(b BaiCuaToi) bool { return b.LessonID == bai }) {
			return apierr.Error{Code: apierr.CodeTrainingLessonNotFound}
		}
		if e = r.daXem(ctx, bai); e != nil {
			return e
		}
		out, e = loTrinhCuaToi(ctx, r, actor)
		return e
	})
	return
}

func (s *Service) ChonPhan(ctx context.Context, actor, nguoi int64, phan string, chon bool) (out TienDo, err error) {
	err = authz.Run(ctx, s.pool, actor, ChonPhan, func(tx pgx.Tx) error {
		r := newRepository(tx)
		e := r.khoaNguoiHoc(ctx, nguoi, "person_id")
		if e != nil {
			return e
		}
		if chon {
			e = r.themPhan(ctx, nguoi, phan)
		} else {
			e = vongdoi.CoVet(ctx, tx, ChonPhan.Code, func() error { return r.boPhan(ctx, nguoi, phan) })
		}
		if e != nil {
			return e
		}
		out, e = tienDoMot(ctx, r, nguoi)
		return e
	})
	return
}

// DanhDauNhanh ghi làm được cho mọi bài chưa có lần ghi nào còn tính của một phần trong lộ trình; khoá dòng người nên gửi lại không ghi đôi.
// Câu ghi thuộc cửa daotao/ghi_nhan (QC-13: mỗi ô một cửa), nhưng lớp hẹp hơn: chỉ chủ quán (ADR-189 điểm 6).
func (s *Service) DanhDauNhanh(ctx context.Context, actor, nguoi int64, phan string) (out TienDo, err error) {
	cua := GhiNhan
	cua.Need = authz.NeedOwner
	err = authz.Run(ctx, s.pool, actor, cua, func(tx pgx.Tx) error {
		r := newRepository(tx)
		e := r.khoaNguoiHoc(ctx, nguoi, "person_id")
		if e != nil {
			return e
		}
		if out, e = tienDoMot(ctx, r, nguoi); e != nil {
			return e
		}
		if !slices.ContainsFunc(out.Sections, func(p PhanHoc) bool { return p.Section == phan }) {
			return saiO("section")
		}
		if e = r.danhDauNhanh(ctx, nguoi, phan); e != nil {
			return e
		}
		out, e = tienDoMot(ctx, r, nguoi)
		return e
	})
	return
}
