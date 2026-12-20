package ghinhanh

// Ghi âm của ghi nhanh (ADR-167, QLN-08): một tệp mỗi ghi chú trong kho tệp chung; chỉ chủ quán tải lên và nghe; thôi phát
// khi ghi chú xong hoặc ẩn, tệp không bị xoá.

import (
	"bytes"
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"os"
	"path/filepath"
	"strings"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
)

var GhiAm = authz.Door{Code: "ghinhanh/ghi_am", Need: authz.NeedOwner}

// CoToiDa là cỡ tối đa một tệp ghi âm (ADR-167 điểm 4, đoán của phiên).
const CoToiDa = 10 << 20

const thuMucGhiAm = "recordings/quick-notes/"

// WithFileDir đặt kho tệp chung (BANHCUON_FILE_DIR), cùng kho với ảnh món và tệp đào tạo.
func (s *Service) WithFileDir(dir string) *Service { s.kho = dir; return s }

// LoaiTep nhận loại tệp bằng nội dung (ADR-167 điểm 3): EBML ⇒ .webm, hộp ftyp ⇒ .m4a, OggS ⇒ .ogg; khác ⇒ "".
func LoaiTep(data []byte) string {
	switch {
	case bytes.HasPrefix(data, []byte{0x1A, 0x45, 0xDF, 0xA3}):
		return ".webm"
	case len(data) >= 8 && string(data[4:8]) == "ftyp":
		return ".m4a"
	case bytes.HasPrefix(data, []byte("OggS")):
		return ".ogg"
	}
	return ""
}

var loaiPhat = map[string]string{".webm": "audio/webm", ".m4a": "audio/mp4", ".ogg": "audio/ogg"}

var (
	daXong   = apierr.Error{Code: apierr.CodeQuickNoteDone}
	khongTep = apierr.Error{Code: apierr.CodeQuickNoteRecordingMissing}
)

func (s *Service) duong(code string) string { return filepath.Join(s.kho, filepath.FromSlash(code)) }

func (s *Service) catTep(data []byte, ext string) (string, error) {
	if s.kho == "" {
		return "", errors.New("thiếu kho tệp ghi âm")
	}
	var random [16]byte
	if _, err := rand.Read(random[:]); err != nil {
		return "", err
	}
	code := thuMucGhiAm + hex.EncodeToString(random[:]) + ext
	dir := filepath.Dir(s.duong(code))
	if err := os.MkdirAll(dir, 0700); err != nil {
		return "", err
	}
	f, err := os.CreateTemp(dir, ".upload-")
	if err != nil {
		return "", err
	}
	defer os.Remove(f.Name())
	if _, err = f.Write(data); err != nil {
		f.Close()
		return "", err
	}
	if err = f.Close(); err != nil {
		return "", err
	}
	return code, os.Rename(f.Name(), s.duong(code))
}

// GhiAm: hình → quyền → ghi chú chưa ẩn (khoá dòng) → chưa xong → ghi tệp → thêm dòng (một ghi âm mỗi ghi chú do chỉ mục
// duy nhất giữ). Giao dịch lỗi vì bất kỳ lý do nào thì xoá tệp vừa ghi (ADR-167 điểm 5).
func (s *Service) GhiAm(ctx context.Context, personID, id int64, data []byte) (out GhiChu, err error) {
	if len(data) == 0 {
		return out, invalid("file")
	}
	if len(data) > CoToiDa {
		return out, apierr.Error{Code: apierr.CodeFileTooLarge}
	}
	ext := LoaiTep(data)
	if ext == "" {
		return out, invalid("file")
	}
	var moi string
	err = authz.Run(ctx, s.pool, personID, GhiAm, func(tx pgx.Tx) error {
		r := newRepository(tx)
		xong, e := r.khoaGhiAm(ctx, id)
		if errors.Is(e, pgx.ErrNoRows) {
			return khongCo
		}
		if e != nil {
			return e
		}
		if xong {
			return daXong
		}
		if moi, e = s.catTep(data, ext); e != nil {
			return e
		}
		if e = r.ghiAm(ctx, id, moi, len(data)); e != nil {
			return e
		}
		out, e = r.ghiChu(ctx, id)
		return e
	})
	if err != nil && moi != "" {
		err = errors.Join(err, os.Remove(s.duong(moi)))
	}
	return
}

// Nghe mở tệp ghi âm đang phát được của một ghi chú: chưa xong, chưa ẩn, có dòng và tệp còn (ADR-167 điểm 6 · 7).
func (s *Service) Nghe(ctx context.Context, personID, id int64) (f *os.File, mime string, err error) {
	var code *string
	err = authz.Read(ctx, s.pool, personID, authz.NeedOwner, func(tx pgx.Tx) error {
		dong, c, e := newRepository(tx).maGhiAm(ctx, id)
		if errors.Is(e, pgx.ErrNoRows) {
			return khongCo
		}
		if e != nil {
			return e
		}
		if dong || c == nil {
			return khongTep
		}
		code = c
		return nil
	})
	if err != nil {
		return nil, "", err
	}
	// Khoá do máy phát và ràng buộc database giữ dạng; kiểm lại để không mở đường ngoài kho.
	mime, ok := loaiPhat[filepath.Ext(*code)]
	if !ok || !strings.HasPrefix(*code, thuMucGhiAm) {
		return nil, "", errors.New("khoá ghi âm không hợp lệ")
	}
	f, err = os.Open(s.duong(*code))
	if errors.Is(err, os.ErrNotExist) {
		return nil, "", khongTep
	}
	return f, mime, err
}
