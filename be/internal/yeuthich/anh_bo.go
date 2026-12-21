package yeuthich

import (
	"slices"

	"github.com/jackc/pgx/v5/pgtype"
)

// AnhBo là danh sách khoá ảnh trình bày khách chọn được cho bộ món (ADR-168 điểm 2). Owner là enum FavouriteSetImageKey của
// docs/product/3-be/openapi.yaml; TestI045_DanhSachAnhBoKhopHopDong đọc enum ấy lúc chạy để hai bên không lệch.
// Thêm hay bỏ ảnh là đổi hợp đồng và đổi danh sách này cùng lượt; database chỉ kiểm dạng khoá.
var AnhBo = []string{
	"suat-trung", "suat-gio", "suat-day-du", "day-du-trung-chin", "dia-banh-cuon",
	"banh-cuon-canh", "gio", "banh-trung", "mam-combo",
}

// khoaAnhHopLe: null là chưa chọn; chuỗi phải nằm trong danh sách (ADR-168 điểm 5).
func khoaAnhHopLe(k *string) bool { return k == nil || slices.Contains(AnhBo, *k) }

// khoaAnhGhi đổi khoá đã kiểm thành giá trị cột.
func khoaAnhGhi(k *string) pgtype.Text {
	if k == nil {
		return pgtype.Text{}
	}
	return pgtype.Text{String: *k, Valid: true}
}

// khoaAnhDoc: khoá đã rời danh sách đọc ra null, bộ về ô trống; dòng giữ nguyên tới lần lưu sau (ADR-168 điểm 4).
func khoaAnhDoc(v pgtype.Text) *string {
	if !v.Valid || !slices.Contains(AnhBo, v.String) {
		return nil
	}
	s := v.String
	return &s
}
