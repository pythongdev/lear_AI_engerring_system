package daotao

import (
	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/daotao/internal/sqlcgen"
	"context"
	"errors"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"time"
)

type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository { return repository{sqlcgen.New(tx)} }
func text(p *string) pgtype.Text {
	if p == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *p, Valid: true}
}
func textPtr(p pgtype.Text) *string {
	if !p.Valid {
		return nil
	}
	return &p.String
}
func missing(e error, code apierr.Code) error {
	if errors.Is(e, pgx.ErrNoRows) {
		return apierr.Error{Code: code}
	}
	return e
}
func locked(e error, hidden pgtype.Timestamptz, absent, gone apierr.Code) error {
	if e != nil {
		return missing(e, absent)
	}
	if hidden.Valid {
		return apierr.Error{Code: gone}
	}
	return nil
}
func (r repository) khoaViec(ctx context.Context, id int64) error {
	h, e := r.q.KhoaViec(ctx, id)
	return locked(e, h, apierr.CodeAssignedTaskNotFound, apierr.CodeAssignedTaskHidden)
}
func (r repository) timViec(ctx context.Context, id int64) error {
	_, e := r.q.TimViec(ctx, id)
	return missing(e, apierr.CodeAssignedTaskNotFound)
}
func (r repository) khoaHuongDan(ctx context.Context, id int64, sua bool) error {
	h, e := r.q.KhoaHuongDan(ctx, id)
	if e = locked(e, h.HiddenAt, apierr.CodeAssignedTaskGuideNotFound, apierr.CodeAssignedTaskGuideHidden); e != nil {
		return e
	}
	if sua && h.GuideKindCode != "text" {
		return apierr.Error{Code: apierr.CodeAssignedTaskGuideNotText}
	}
	return nil
}

// khoaGhiNhan trả ghi nhận ấy có gắn bài không.
func (r repository) khoaGhiNhan(ctx context.Context, id int64) (bool, error) {
	h, e := r.q.KhoaGhiNhan(ctx, id)
	return h.TrainingLessonID.Valid, locked(e, h.HiddenAt, apierr.CodeTrainingRecordNotFound, apierr.CodeTrainingRecordHidden)
}
func (r repository) gan(ctx context.Context, task int64, kind string, body, key *string) (int64, error) {
	return r.q.GanHuongDan(ctx, sqlcgen.GanHuongDanParams{AssignedTaskID: task, GuideKindCode: kind, Body: text(body), FileCode: text(key)})
}
func (r repository) suaHuongDan(ctx context.Context, id int64, body string) error {
	return r.q.SuaHuongDan(ctx, sqlcgen.SuaHuongDanParams{ID: id, Body: text(&body)})
}
func (r repository) anHuongDan(ctx context.Context, id int64) error { return r.q.AnHuongDan(ctx, id) }
func (r repository) ghi(ctx context.Context, p YeuCau) (int64, error) {
	return r.q.GhiNhan(ctx, sqlcgen.GhiNhanParams{TraineePersonID: p.TraineeID, Remark: text(p.Remark), RatingCode: text(p.Rating), TrainingLessonID: so(p.LessonID), SubmissionCode: text(p.Dau)})
}
func (r repository) suaGhiNhan(ctx context.Context, id int64, p YeuCau) error {
	return r.q.SuaGhiNhan(ctx, sqlcgen.SuaGhiNhanParams{ID: id, Remark: text(p.Remark), RatingCode: text(p.Rating)})
}
func (r repository) anGhiNhan(ctx context.Context, id int64) error { return r.q.AnGhiNhan(ctx, id) }
func (r repository) docHuongDan(ctx context.Context, id, task int64, hidden bool) ([]HuongDan, error) {
	rows, e := r.q.DocHuongDan(ctx, sqlcgen.DocHuongDanParams{Column1: id, Column2: task, Column3: hidden})
	if e != nil {
		return nil, e
	}
	out := make([]HuongDan, 0, len(rows))
	for _, v := range rows {
		x := HuongDan{ID: v.ID, TaskID: v.AssignedTaskID, Kind: v.GuideKindCode, Body: textPtr(v.Body), FileCode: textPtr(v.FileCode), PersonID: v.PersonID, PersonName: v.PersonName, CreatedAt: v.CreatedAt.Time, HiddenByName: textPtr(v.HiddenByName)}
		if v.HiddenAt.Valid {
			x.HiddenAt = &v.HiddenAt.Time
		}
		if v.HiddenByPersonID.Valid {
			x.HiddenBy = &v.HiddenByPersonID.Int64
		}
		out = append(out, x)
	}
	return out, nil
}
func (r repository) huongDan(ctx context.Context, id int64) (HuongDan, error) {
	rows, e := r.docHuongDan(ctx, id, 0, true)
	if e != nil {
		return HuongDan{}, e
	}
	if len(rows) == 0 {
		return HuongDan{}, apierr.Error{Code: apierr.CodeAssignedTaskGuideNotFound}
	}
	return rows[0], nil
}
func (r repository) docGhiNhan(ctx context.Context, id, trainee int64, hidden bool) ([]GhiNhanDaoTao, error) {
	rows, e := r.q.DocGhiNhan(ctx, sqlcgen.DocGhiNhanParams{Column1: id, Column2: trainee, Column3: hidden})
	if e != nil {
		return nil, e
	}
	out := make([]GhiNhanDaoTao, 0, len(rows))
	for _, v := range rows {
		x := GhiNhanDaoTao{ID: v.ID, TraineeID: v.TraineePersonID, TraineeName: v.TraineeName, Remark: textPtr(v.Remark), Rating: textPtr(v.RatingCode), LessonID: soPtr(v.TrainingLessonID), LessonName: textPtr(v.LessonName), PersonID: v.PersonID, PersonName: v.PersonName, CreatedAt: v.CreatedAt.Time, HiddenByName: textPtr(v.HiddenByName)}
		if v.HiddenAt.Valid {
			x.HiddenAt = &v.HiddenAt.Time
		}
		if v.HiddenByPersonID.Valid {
			x.HiddenBy = &v.HiddenByPersonID.Int64
		}
		out = append(out, x)
	}
	return out, nil
}
func (r repository) ghiNhan(ctx context.Context, id int64) (GhiNhanDaoTao, error) {
	rows, e := r.docGhiNhan(ctx, id, 0, true)
	if e != nil {
		return GhiNhanDaoTao{}, e
	}
	if len(rows) == 0 {
		return GhiNhanDaoTao{}, apierr.Error{Code: apierr.CodeTrainingRecordNotFound}
	}
	return rows[0], nil
}
func (r repository) khoaBai(ctx context.Context, id int64) (int64, error) {
	h, e := r.q.KhoaBai(ctx, id)
	return h.Version, locked(e, h.HiddenAt, apierr.CodeTrainingLessonNotFound, apierr.CodeTrainingLessonHidden)
}
func (r repository) themBai(ctx context.Context, n noiDungBai, dau string) (int64, error) {
	return r.q.ThemBai(ctx, sqlcgen.ThemBaiParams{SectionCode: n.Section, Name: n.Name, Steps: n.Steps, PassCriteria: n.PassCriteria,
		CommonMistakes: text(n.CommonMistakes), YoutubeCode: text(n.YoutubeCode), SubmissionCode: dau})
}
func (r repository) baiTheoDau(ctx context.Context, dau string) (int64, error) {
	return r.q.BaiTheoDau(ctx, dau)
}
func (r repository) suaBai(ctx context.Context, id int64, n noiDungBai) error {
	return r.q.SuaBai(ctx, sqlcgen.SuaBaiParams{ID: id, SectionCode: n.Section, Name: n.Name, Steps: n.Steps, PassCriteria: n.PassCriteria,
		CommonMistakes: text(n.CommonMistakes), YoutubeCode: text(n.YoutubeCode)})
}
func (r repository) anBai(ctx context.Context, id int64) error { return r.q.AnBai(ctx, id) }
func (r repository) docBai(ctx context.Context, id int64, hidden bool) ([]BaiHoc, error) {
	rows, e := r.q.DocBai(ctx, sqlcgen.DocBaiParams{Column1: id, Column2: hidden})
	if e != nil {
		return nil, e
	}
	out := make([]BaiHoc, 0, len(rows))
	for _, v := range rows {
		x := BaiHoc{ID: v.ID, Section: v.SectionCode, Name: v.Name, Steps: v.Steps, PassCriteria: v.PassCriteria,
			CommonMistakes: textPtr(v.CommonMistakes), YoutubeCode: textPtr(v.YoutubeCode), Version: v.Version,
			PersonID: v.PersonID, PersonName: v.PersonName, CreatedAt: v.CreatedAt.Time, HiddenByName: textPtr(v.HiddenByName)}
		if v.HiddenAt.Valid {
			x.HiddenAt = &v.HiddenAt.Time
		}
		if v.HiddenByPersonID.Valid {
			x.HiddenBy = &v.HiddenByPersonID.Int64
		}
		out = append(out, x)
	}
	return out, nil
}
func (r repository) bai(ctx context.Context, id int64) (BaiHoc, error) {
	rows, e := r.docBai(ctx, id, true)
	if e != nil {
		return BaiHoc{}, e
	}
	if len(rows) == 0 {
		return BaiHoc{}, apierr.Error{Code: apierr.CodeTrainingLessonNotFound}
	}
	return rows[0], nil
}
func so(p *int64) pgtype.Int8 {
	if p == nil {
		return pgtype.Int8{}
	}
	return pgtype.Int8{Int64: *p, Valid: true}
}
func soPtr(p pgtype.Int8) *int64 {
	if !p.Valid {
		return nil
	}
	return &p.Int64
}

// khoaNguoiHoc: chủ quán không phải người học.
func (r repository) khoaNguoiHoc(ctx context.Context, id int64, field string) error {
	owner, e := r.q.KhoaNguoiHoc(ctx, id)
	if e != nil {
		return missing(e, apierr.CodePersonNotFound)
	}
	if owner {
		return saiO(field)
	}
	return nil
}

// ghiNhanCungDau trả 0 khi dấu chưa dùng; dấu đã dùng cho nội dung khác thì từ chối. Lần ghi đã sửa sau đó thì chỉ so người và bài.
func (r repository) ghiNhanCungDau(ctx context.Context, p YeuCau) (int64, error) {
	v, e := r.q.GhiNhanTheoDau(ctx, text(p.Dau))
	if errors.Is(e, pgx.ErrNoRows) {
		return 0, nil
	}
	if e != nil {
		return 0, e
	}
	if v.TraineePersonID != p.TraineeID || v.TrainingLessonID != so(p.LessonID) || !v.DaSua && (v.Remark != text(p.Remark) || v.RatingCode != text(p.Rating)) {
		return 0, apierr.Error{Code: apierr.CodeSubmissionCodeConflict}
	}
	return v.ID, nil
}
func (r repository) nguoiHoc(ctx context.Context, id int64) ([]nguoiHoc, error) {
	rows, e := r.q.NguoiHoc(ctx, id)
	out := make([]nguoiHoc, 0, len(rows))
	for _, v := range rows {
		out = append(out, nguoiHoc{v.ID, v.DisplayName, v.RoleCode})
	}
	return out, e
}
func (r repository) phanChon(ctx context.Context, id int64) (map[int64][]string, error) {
	rows, e := r.q.PhanChon(ctx, id)
	out := map[int64][]string{}
	for _, v := range rows {
		out[v.WorkerPersonID] = append(out[v.WorkerPersonID], v.SectionCode)
	}
	return out, e
}
func (r repository) lanGhiCuoi(ctx context.Context, id int64) (map[oBai]*LanGhi, error) {
	rows, e := r.q.LanGhiCuoi(ctx, id)
	out := map[oBai]*LanGhi{}
	for _, v := range rows {
		out[oBai{v.TraineePersonID, v.TrainingLessonID.Int64}] = &LanGhi{v.ID, v.RatingCode.String, textPtr(v.Remark), v.PersonName, v.CreatedAt.Time}
	}
	return out, e
}
func (r repository) dauXem(ctx context.Context, id int64) (map[oBai]*time.Time, error) {
	rows, e := r.q.DauXem(ctx, id)
	out := map[oBai]*time.Time{}
	for _, v := range rows {
		out[oBai{v.PersonID, v.TrainingLessonID}] = &v.CreatedAt.Time
	}
	return out, e
}
func (r repository) daXem(ctx context.Context, bai int64) error { return r.q.DaXem(ctx, bai) }
func (r repository) themPhan(ctx context.Context, nguoi int64, phan string) error {
	return r.q.ThemPhan(ctx, sqlcgen.ThemPhanParams{WorkerPersonID: nguoi, SectionCode: phan})
}
func (r repository) boPhan(ctx context.Context, nguoi int64, phan string) error {
	return r.q.BoPhan(ctx, sqlcgen.BoPhanParams{WorkerPersonID: nguoi, SectionCode: phan})
}
func (r repository) danhDauNhanh(ctx context.Context, nguoi int64, phan string) error {
	return r.q.DanhDauNhanh(ctx, sqlcgen.DanhDauNhanhParams{Column1: nguoi, SectionCode: phan})
}
