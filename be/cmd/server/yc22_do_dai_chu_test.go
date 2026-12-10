// T-432 (ADR-155, QD-62): liên hệ của đơn web (YC-22) có trần độ dài ở database; quá trần ⇒ 400 invalid_request
// qua ánh xạ tên ràng buộc, không ghi đơn. Claude viết TRƯỚC migration — Codex làm cho xanh mà không sửa điều kiện
// kiểm nào. Đi qua router thật trên PostgreSQL thật (QC-16), dùng lại rtSetup · donWeb · goiKhach · maNgauNhien.
package main

import (
	"net/http"
	"strings"
	"testing"
	"time"
)

func (f *rtFixture) donWebVoi(them map[string]any) (string, int, map[string]any) {
	f.t.Helper()
	submission := maNgauNhien(f.t)
	line := map[string]any{}
	for k, v := range f.line {
		if k != "is_takeaway" {
			line[k] = v
		}
	}
	body := map[string]any{
		"submission_code":    submission,
		"lines":              []any{line},
		"channel_code":       "delivery",
		"customer_phone":     "0901234567",
		"delivery_address":   "địa chỉ test",
		"customer_needed_at": time.Now().Add(24 * time.Hour).Format(time.RFC3339),
	}
	for k, v := range them {
		body[k] = v
	}
	st, out, _ := f.goiKhach("POST", "/online-orders", body)
	return submission, st, out
}

func (f *rtFixture) soDonCuaMa(submission string) int {
	f.t.Helper()
	var n int
	if err := f.owner.QueryRow(f.ctx, "SELECT count(*) FROM shop.sales_order WHERE submission_code=$1", submission).Scan(&n); err != nil {
		f.t.Fatal(err)
	}
	return n
}

func TestYC22_LienHeDonWebCoTranDoDai(t *testing.T) {
	f := rtSetup(t, time.Hour)
	f.donWeb() // quầy đang xem luồng, cửa nhận đơn mở
	dung := map[string]any{
		"customer_name":    strings.Repeat("ữ", 100),
		"contact_note":     strings.Repeat("ữ", 500),
		"delivery_address": strings.Repeat("ữ", 300),
	}
	if ma, st, out := f.donWebVoi(dung); st != http.StatusCreated || f.soDonCuaMa(ma) != 1 {
		t.Fatalf("đúng trần (tên 100, ghi chú 500, địa chỉ 300 chữ có dấu): muốn 201 và một đơn, được %d %v", st, out)
	}
	for truong, n := range map[string]int{"customer_name": 101, "contact_note": 501, "delivery_address": 301} {
		ma, st, out := f.donWebVoi(map[string]any{truong: strings.Repeat("ữ", n)})
		if st != http.StatusBadRequest || out["code"] != "invalid_request" {
			t.Errorf("%s %d chữ: muốn 400 invalid_request, được %d %v", truong, n, st, out)
		}
		if c := f.soDonCuaMa(ma); c != 0 {
			t.Errorf("%s %d chữ bị từ chối mà vẫn ghi %d đơn", truong, n, c)
		}
	}
}
