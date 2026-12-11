package main

import (
	"net/http"
	"testing"
	"time"
)

// DKL-02 · ADR-157: cả hai cửa trả CustomerOrder (lịch sử tài khoản và tra đơn bằng mã) mang khoá orders_ahead
// tường minh; đơn web vừa gửi còn chờ quầy duyệt nên là null. Phép đếm có số ở gói tongquan
// (TestI004_LuotTruocDonWebDemDonDaDuyetConViecTruocDon).
func TestI004_DonWebMangLuotTruocOCaHaiCua(t *testing.T) {
	f := rtSetup(t, time.Hour)
	a := &http.Cookie{Name: cookieKhach, Value: f.dangKyKhach(soKhach(t))}
	ma := f.donWeb(a)

	kiem := func(cua string, st int, body map[string]any) {
		t.Helper()
		if st != http.StatusOK {
			t.Fatalf("%s: muốn 200, được %d %v", cua, st, body)
		}
		ds, _ := body["orders"].([]any)
		if len(ds) != 1 {
			t.Fatalf("%s: muốn đúng một đơn, được %v", cua, body)
		}
		d := ds[0].(map[string]any)
		v, co := d["orders_ahead"]
		if !co {
			t.Fatalf("%s: đơn phải mang khoá orders_ahead, được %v", cua, d)
		}
		if v != nil {
			t.Fatalf("%s: đơn chờ quầy duyệt phải có orders_ahead null, được %v", cua, v)
		}
	}
	st, body, _ := f.goiKhach("GET", "/customer-accounts/current/orders", nil, a)
	kiem("lịch sử tài khoản", st, body)
	st, body, _ = f.goiKhach("POST", cuaTraDon, map[string]any{"submission_codes": []string{ma}})
	kiem("tra đơn bằng mã", st, body)
}
