package giaoviec

import (
	"context"
	"encoding/json"
	"errors"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/giaoviec/internal/sqlcgen"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

func hanDB(t *time.Time) pgtype.Timestamptz {
	if t == nil {
		return pgtype.Timestamptz{}
	}
	return pgtype.Timestamptz{Time: *t, Valid: true}
}

func soDB(n *int64) pgtype.Int8 {
	if n == nil {
		return pgtype.Int8{}
	}
	return pgtype.Int8{Int64: *n, Valid: true}
}
func chuHay(t pgtype.Text) *string {
	if !t.Valid {
		return nil
	}
	return &t.String
}

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{sqlcgen.New(tx)} }
func (r repository) tao(ctx context.Context, p YeuCau) (int64, error) {
	return r.q.Tao(ctx, sqlcgen.TaoParams{Content: p.Content, AssigneePersonID: p.AssigneeID, DueAt: hanDB(p.DueAt), TrainingLessonID: soDB(p.BaiID)})
}
func (r repository) sua(ctx context.Context, id int64, p YeuCau) error {
	return r.q.Sua(ctx, sqlcgen.SuaParams{ID: id, Content: p.Content, AssigneePersonID: p.AssigneeID, Column4: hanDB(p.DueAt), TrainingLessonID: soDB(p.BaiID)})
}

// bai khoá bài sắp được trỏ tới để không ai ẩn nó giữa chừng; bài đã ẩn thì không chọn được.
func (r repository) bai(ctx context.Context, id *int64) error {
	if id == nil {
		return nil
	}
	an, e := r.q.KhoaBai(ctx, *id)
	if errors.Is(e, pgx.ErrNoRows) {
		return apierr.Error{Code: apierr.CodeTrainingLessonNotFound}
	}
	if e == nil && an.Valid {
		return apierr.Error{Code: apierr.CodeTrainingLessonHidden}
	}
	return e
}
func (r repository) an(ctx context.Context, id int64) error { return r.q.An(ctx, id) }
func (r repository) danhDau(ctx context.Context, id int64, mark string) error {
	return r.q.DanhDau(ctx, sqlcgen.DanhDauParams{AssignedTaskID: id, MarkCode: mark})
}
func (r repository) khoa(ctx context.Context, id int64) error {
	hidden, e := r.q.Khoa(ctx, id)
	if errors.Is(e, pgx.ErrNoRows) {
		return apierr.Error{Code: apierr.CodeAssignedTaskNotFound}
	}
	if e != nil {
		return e
	}
	if hidden.Valid {
		return apierr.Error{Code: apierr.CodeAssignedTaskHidden}
	}
	return nil
}

// Danh sách và chi tiết cùng dùng Doc; DocCuaToi cũng suy ra done từ sự kiện mới nhất.
func (r repository) doc(ctx context.Context, id, nhan int64, kemAn bool) ([]Viec, error) {
	rows, e := r.q.Doc(ctx, sqlcgen.DocParams{Column1: id, Column2: nhan, Column3: kemAn})
	if e != nil {
		return nil, e
	}
	out := make([]Viec, 0, len(rows))
	for _, v := range rows {
		x := Viec{ID: v.ID, Content: v.Content, AssigneeID: v.AssigneePersonID, AssigneeName: v.AssigneeName, PersonID: v.PersonID, PersonName: v.PersonName, CreatedAt: v.CreatedAt.Time, Done: v.Done, Marks: []Dau{}}
		if e = json.Unmarshal(v.Marks, &x.Marks); e != nil {
			return nil, e
		}
		if v.DueAt.Valid {
			x.DueAt = &v.DueAt.Time
		}
		if v.HiddenAt.Valid {
			x.HiddenAt = &v.HiddenAt.Time
		}
		if v.HiddenByPersonID.Valid {
			x.HiddenBy = &v.HiddenByPersonID.Int64
		}
		if v.HiddenByName.Valid {
			x.HiddenByName = &v.HiddenByName.String
		}
		if v.TrainingLessonID.Valid {
			x.Bai = &BaiTro{ID: v.TrainingLessonID.Int64, Name: v.TrainingLessonName.String, Hidden: v.TrainingLessonHiddenAt.Valid}
		}
		out = append(out, x)
	}
	return out, nil
}
func (r repository) docViec(ctx context.Context, id int64) (Viec, error) {
	rows, e := r.doc(ctx, id, 0, true)
	if e != nil {
		return Viec{}, e
	}
	if len(rows) == 0 {
		return Viec{}, apierr.Error{Code: apierr.CodeAssignedTaskNotFound}
	}
	return rows[0], nil
}

func (r repository) cuaToi(ctx context.Context, nguoi int64) ([]ViecCuaToi, error) {
	rows, e := r.q.DocCuaToi(ctx, nguoi)
	if e != nil {
		return nil, e
	}
	out := make([]ViecCuaToi, 0, len(rows))
	for _, v := range rows {
		x := ViecCuaToi{ID: v.ID, Content: v.Content, CreatedAt: v.CreatedAt.Time, AssignedByName: v.AssignedByName, Done: v.Done, Guides: []HuongDanChu{}}
		if v.DueAt.Valid {
			x.DueAt = &v.DueAt.Time
		}
		if e = json.Unmarshal(v.Guides, &x.Guides); e != nil {
			return nil, e
		}
		if v.TrainingLessonID.Valid {
			x.Bai = &BaiCuaViec{BaiTro: BaiTro{ID: v.TrainingLessonID.Int64, Name: v.LessonName.String, Hidden: v.LessonHiddenAt.Valid},
				Section: v.SectionCode.String, Steps: v.Steps.String, PassCriteria: v.PassCriteria.String, CommonMistakes: chuHay(v.CommonMistakes), YoutubeCode: chuHay(v.YoutubeCode)}
		}
		out = append(out, x)
	}
	return out, nil
}
