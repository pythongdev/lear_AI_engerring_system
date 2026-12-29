// I-019 tầng 3 (ADR-090 điểm 8): bảng nhu cầu, ứng viên chuyển và cửa đã ra bàn đọc khoá gom từ MỘT
// định nghĩa. sqlc không ghép đoạn câu giữa các file, nên đoạn ấy nằm ở gom.sql, chon_da_lam.sql và
// viec_quay.sql giữa hai dòng đánh dấu (T-163, T-217); test này giữ các bản giống từng byte. Không cần database.
package sanxuat

import (
	"os"
	"strings"
	"testing"
)

func doanKhoaGom(t *testing.T, file string) string {
	t.Helper()
	b, err := os.ReadFile(file)
	if err != nil {
		t.Fatal(err)
	}
	s := string(b)
	const dau, cuoi = " -- khoá gom: đầu\n", " -- khoá gom: cuối\n"
	if strings.Count(s, dau) != 1 || strings.Count(s, cuoi) != 1 {
		t.Fatalf("%s: phải có đúng một dòng %q và một dòng %q", file, strings.TrimSpace(dau), strings.TrimSpace(cuoi))
	}
	i, j := strings.Index(s, dau), strings.Index(s, cuoi)
	if j < i {
		t.Fatalf("%s: dòng cuối đứng trước dòng đầu", file)
	}
	return s[i:j]
}

func TestI019_KhoaGomMotDinhNghia(t *testing.T) {
	gom := doanKhoaGom(t, "sql/gom.sql")
	// viec_quay.sql (T-217, F-073): đường đọc việc trạm của quầy trả khoá gom của từng việc — bản thứ ba.
	// bang_van_hanh.sql (T-225, ADR-124 điểm 3): bảng từng bàn của trang Vận hành — bản thứ tư.
	// mon_tung_luot.sql (VDB-07, ADR-188): số của từng lượt trên bảng ấy — bản thứ năm.
	for _, file := range []string{"sql/chon_da_lam.sql", "sql/viec_quay.sql", "../tongquan/sql/bang_van_hanh.sql", "../tongquan/sql/mon_tung_luot.sql"} {
		if ra := doanKhoaGom(t, file); gom != ra {
			t.Fatalf("khoá gom lệch giữa sql/gom.sql và %s (I-019 tầng 3: một định nghĩa):\n--- gom.sql\n%s\n--- %s\n%s", file, gom, file, ra)
		}
	}
	// hang_cho.sql (VH3-10, ADR-174) và lượt chưa duyệt ở mon_tung_luot.sql: đơn chờ chưa có việc trạm nên không chép được cả đoạn; riêng tập tuỳ chọn nhân
	// phải là cùng một phép, chỉ khác nguồn mã dòng (l.id thay j.order_line_id).
	i, j := strings.Index(gom, "CASE WHEN c.takes_filling"), strings.Index(gom, "END AS filling_option_ids")
	if i < 0 || j < i {
		t.Fatal("đoạn khoá gom không còn phép tập tuỳ chọn nhân")
	}
	nhan := strings.Replace(gom[i:j], "j.order_line_id", "l.id", 1)
	for _, file := range []string{"../nhandon/sql/hang_cho.sql", "../tongquan/sql/mon_tung_luot.sql"} {
		cau, err := os.ReadFile(file)
		if err != nil {
			t.Fatal(err)
		}
		if !strings.Contains(string(cau), nhan) {
			t.Fatalf("%s: tập tuỳ chọn nhân của đơn chờ lệch khoá gom (I-019 tầng 3), muốn:\n%s", file, nhan)
		}
	}
	for _, phan := range []string{"j.station_code", "c.menu_component_id", "filling_option_ids", "c.takes_filling"} {
		if !strings.Contains(gom, phan) {
			t.Fatalf("đoạn khoá gom thiếu %s — trạm + thành phần gốc + tập tuỳ chọn khi nhận nhân", phan)
		}
	}
}
