package daotao

import (
	"context"
	"net/url"
	"regexp"
	"slices"
	"strings"
	"time"
	"unicode/utf8"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"banhcuon/be/internal/vongdoi"
	"github.com/jackc/pgx/v5"
)

// Kho bài học theo vị trí (DTN-01, ADR-189, I-056): chỉ chủ quán ghi, người đứng quầy đọc.
var ThemBai = authz.Door{Code: "daotao/them_bai", Need: authz.NeedOwner}
var SuaBai = authz.Door{Code: "daotao/sua_bai", Need: authz.NeedOwner}
var AnBai = authz.Door{Code: "daotao/an_bai", Need: authz.NeedOwner}

type BaiHoc struct {
	ID             int64      `json:"training_lesson_id"`
	Section        string     `json:"section"`
	Name           string     `json:"name"`
	Steps          string     `json:"steps"`
	PassCriteria   string     `json:"pass_criteria"`
	CommonMistakes *string    `json:"common_mistakes"`
	YoutubeCode    *string    `json:"youtube_code"`
	Version        int64      `json:"version"`
	PersonID       int64      `json:"person_id"`
	PersonName     string     `json:"person_name"`
	CreatedAt      time.Time  `json:"created_at"`
	HiddenAt       *time.Time `json:"hidden_at"`
	HiddenBy       *int64     `json:"hidden_by_person_id"`
	HiddenByName   *string    `json:"hidden_by_name"`
}

type YeuCauBai struct {
	Section        string  `json:"section"`
	Name           string  `json:"name"`
	Steps          string  `json:"steps"`
	PassCriteria   string  `json:"pass_criteria"`
	CommonMistakes *string `json:"common_mistakes"`
	YoutubeLink    *string `json:"youtube_link"`
	SubmissionCode string  `json:"submission_code"`
	Version        int64   `json:"version"`
}

type noiDungBai struct {
	Section, Name, Steps, PassCriteria string
	CommonMistakes, YoutubeCode        *string
}

var (
	cacPhan   = []string{"chung", "quay", "trang_banh", "gap_banh", "canh", "don_ban", "di_giao"}
	dauGui    = regexp.MustCompile(`^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$`)
	maVideo   = regexp.MustCompile(`^[A-Za-z0-9_-]{11}$`)
	coGiaoDoc = regexp.MustCompile(`(?i)^https?://`)
)

func saiO(field string) error { return apierr.Error{Code: apierr.CodeInvalidRequest, Field: field} }

// maYoutube rút mã 11 ký tự từ bốn dạng link của một video; kênh, danh sách phát và trang khác thì không có mã.
func maYoutube(link string) (string, bool) {
	if !coGiaoDoc.MatchString(link) {
		link = "https://" + link
	}
	u, err := url.Parse(link)
	if err != nil {
		return "", false
	}
	host := strings.ToLower(u.Hostname())
	for _, dau := range []string{"www.", "m.", "music."} {
		host = strings.TrimPrefix(host, dau)
	}
	doan := strings.Split(strings.Trim(u.Path, "/"), "/")
	ma := ""
	switch {
	case host == "youtu.be" && len(doan) == 1:
		ma = doan[0]
	case host == "youtube.com" && len(doan) == 1 && doan[0] == "watch":
		ma = u.Query().Get("v")
	case host == "youtube.com" && len(doan) == 2 && (doan[0] == "shorts" || doan[0] == "live"):
		ma = doan[1]
	}
	return ma, maVideo.MatchString(ma)
}

// vuaO: đủ ngắn và không mang ký tự NUL, thứ PostgreSQL không cất được trong chữ.
func vuaO(s string, dai int) bool {
	return utf8.RuneCountInString(s) <= dai && !strings.ContainsRune(s, 0)
}

func (p YeuCauBai) kiem() (out noiDungBai, err error) {
	if !slices.Contains(cacPhan, p.Section) {
		return out, saiO("section")
	}
	out.Section = p.Section
	for _, o := range []struct {
		field, vao string
		dai        int
		ra         *string
	}{{"name", p.Name, 100, &out.Name}, {"steps", p.Steps, 5000, &out.Steps}, {"pass_criteria", p.PassCriteria, 5000, &out.PassCriteria}} {
		if *o.ra = strings.TrimSpace(o.vao); *o.ra == "" || !vuaO(*o.ra, o.dai) {
			return out, saiO(o.field)
		}
	}
	if p.CommonMistakes != nil {
		if s := strings.TrimSpace(*p.CommonMistakes); s != "" {
			if !vuaO(s, 5000) {
				return out, saiO("common_mistakes")
			}
			out.CommonMistakes = &s
		}
	}
	if p.YoutubeLink != nil {
		if s := strings.TrimSpace(*p.YoutubeLink); s != "" {
			ma, ok := maYoutube(s)
			if !ok {
				return out, saiO("youtube_link")
			}
			out.YoutubeCode = &ma
		}
	}
	return out, nil
}

func bang(a, b *string) bool { return a == b || a != nil && b != nil && *a == *b }

func (b BaiHoc) cungNoiDung(n noiDungBai) bool {
	return b.Section == n.Section && b.Name == n.Name && b.Steps == n.Steps && b.PassCriteria == n.PassCriteria &&
		bang(b.CommonMistakes, n.CommonMistakes) && bang(b.YoutubeCode, n.YoutubeCode)
}

func (s *Service) DocBai(ctx context.Context, actor int64, hidden bool) (out []BaiHoc, err error) {
	err = authz.Read(ctx, s.pool, actor, authz.NeedCounterOrOwner, func(tx pgx.Tx) error {
		var e error
		out, e = newRepository(tx).docBai(ctx, 0, hidden)
		return e
	})
	return
}

// ThemBai: cùng dấu lần gửi thì trả bài cũ. Bài chưa sửa lần nào mà nội dung khác thì dấu ấy đã dùng cho bài khác.
func (s *Service) ThemBai(ctx context.Context, actor int64, p YeuCauBai) (out BaiHoc, guiLai bool, err error) {
	moi, err := p.kiem()
	if err != nil {
		return
	}
	if !dauGui.MatchString(p.SubmissionCode) {
		return out, false, saiO("submission_code")
	}
	err = authz.Run(ctx, s.pool, actor, ThemBai, func(tx pgx.Tx) error {
		r := newRepository(tx)
		n, e := r.themBai(ctx, moi, p.SubmissionCode)
		if e != nil {
			return e
		}
		id, e := r.baiTheoDau(ctx, p.SubmissionCode)
		if e != nil {
			return e
		}
		if out, e = r.bai(ctx, id); e != nil {
			return e
		}
		guiLai = n == 0
		if guiLai && out.Version == 1 && !out.cungNoiDung(moi) {
			return apierr.Error{Code: apierr.CodeSubmissionCodeConflict}
		}
		return nil
	})
	return
}

// SuaBai thay cả bài; version là số bản người sửa đã đọc, khác bản đang có thì từ chối thay vì đè.
func (s *Service) SuaBai(ctx context.Context, actor, id int64, p YeuCauBai) (out BaiHoc, err error) {
	moi, err := p.kiem()
	if err != nil {
		return
	}
	if p.Version < 1 {
		return out, saiO("version")
	}
	err = authz.Run(ctx, s.pool, actor, SuaBai, func(tx pgx.Tx) error {
		r := newRepository(tx)
		ban, e := r.khoaBai(ctx, id)
		if e != nil {
			return e
		}
		if ban != p.Version {
			return apierr.Error{Code: apierr.CodeTrainingLessonChanged}
		}
		if e = vongdoi.CoVet(ctx, tx, SuaBai.Code, func() error { return r.suaBai(ctx, id, moi) }); e != nil {
			return e
		}
		out, e = r.bai(ctx, id)
		return e
	})
	return
}

func (s *Service) AnBai(ctx context.Context, actor, id int64, reason string) (out BaiHoc, err error) {
	err = authz.Run(ctx, s.pool, actor, AnBai, func(tx pgx.Tx) error {
		r := newRepository(tx)
		if _, e := r.khoaBai(ctx, id); e != nil {
			return e
		}
		if e := vongdoi.CoVet(ctx, tx, reason, func() error { return r.anBai(ctx, id) }); e != nil {
			return e
		}
		var e error
		out, e = r.bai(ctx, id)
		return e
	})
	return
}
