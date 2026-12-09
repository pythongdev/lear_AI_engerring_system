// T-431: router thật cắt thân JSON quá 64 KiB ⇒ 400 invalid_request, không ghi gì. Đi qua cửa công khai
// tạo đơn web trên PostgreSQL thật (QC-16), dùng lại rtSetup · donWeb · goiKhach của các test cùng gói.
package main

import (
	"net/http"
	"strings"
	"testing"
	"time"
)

func TestQC12_DonWebThanQuaLonBiTuChoiKhongGhi(t *testing.T) {
	f := rtSetup(t, time.Hour)
	f.donWeb() // đơn thường vẫn qua: quầy đang xem luồng, cửa mở
	submission := maNgauNhien(t)
	line := map[string]any{}
	for k, v := range f.line {
		if k != "is_takeaway" {
			line[k] = v
		}
	}
	st, body, _ := f.goiKhach("POST", "/online-orders", map[string]any{
		"submission_code":    submission,
		"lines":              []any{line},
		"channel_code":       "delivery",
		"customer_phone":     "0901234567",
		"customer_name":      strings.Repeat("a", 100_000),
		"delivery_address":   "địa chỉ test",
		"customer_needed_at": time.Now().Add(24 * time.Hour).Format(time.RFC3339),
	})
	if st != http.StatusBadRequest || body["code"] != "invalid_request" {
		t.Fatalf("thân 100 000 chữ: muốn 400 invalid_request, được %d %v", st, body)
	}
	var n int
	if err := f.owner.QueryRow(f.ctx, "SELECT count(*) FROM shop.sales_order WHERE submission_code=$1", submission).Scan(&n); err != nil {
		t.Fatal(err)
	}
	if n != 0 {
		t.Fatalf("thân bị từ chối mà vẫn ghi %d đơn", n)
	}
}
