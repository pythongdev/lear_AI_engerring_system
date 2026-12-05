// T-403 (ADR-151, I-047): đơn web đọc lại được bằng chính submission_code máy khách đã sinh, không cần phiên;
// không mã nào mở được đơn ngoài kênh web hay đơn của mã khác, và thân trả không mang liên hệ hay mã gửi.
// Claude viết TRƯỚC khi có cửa — Codex làm cho xanh mà không sửa điều kiện kiểm nào. Đi qua đúng router của
// main.go trên PostgreSQL thật (QC-16), dùng lại rtSetup · donWeb · goiKhach · order của các test cùng gói.
package main

import (
	"crypto/rand"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"testing"
	"time"
)

const cuaTraDon = "/online-orders/lookup"

func maNgauNhien(t *testing.T) string {
	t.Helper()
	var id [16]byte
	if _, err := rand.Read(id[:]); err != nil {
		t.Fatal(err)
	}
	return fmt.Sprintf("%x-%x-%x-%x-%x", id[:4], id[4:6], id[6:8], id[8:10], id[10:])
}

// donTraVe đọc danh sách sales_order_id của thân 200, giữ thứ tự backend trả.
func donTraVe(t *testing.T, body map[string]any) []int64 {
	t.Helper()
	ds, ok := body["orders"].([]any)
	if !ok {
		t.Fatalf("thân 200 phải có mảng orders, được %v", body)
	}
	var ids []int64
	for _, d := range ds {
		m := d.(map[string]any)
		ids = append(ids, int64(m["sales_order_id"].(float64)))
	}
	return ids
}

func (f *rtFixture) idCuaMa(submission string) int64 {
	f.t.Helper()
	var id int64
	if err := f.owner.QueryRow(f.ctx, "SELECT id FROM shop.sales_order WHERE submission_code=$1", submission).Scan(&id); err != nil {
		f.t.Fatal(err)
	}
	return id
}

func (f *rtFixture) maCuaDon(out map[string]any) string {
	f.t.Helper()
	var ma string
	if err := f.owner.QueryRow(f.ctx, "SELECT submission_code FROM shop.sales_order WHERE id=$1",
		int64(out["sales_order_id"].(float64))).Scan(&ma); err != nil {
		f.t.Fatal(err)
	}
	return ma
}

// (a) Khách không đăng nhập đọc lại đơn web của mình bằng mã đã sinh; mới nhất trước; mã lạ bị bỏ qua, không lộ là có hay không.
func TestI047_MaGuiDocLaiDonWebKhongCanPhien(t *testing.T) {
	f := rtSetup(t, time.Hour)
	cu := f.donWeb()
	moi := f.donWeb()
	st, body, _ := f.goiKhach("POST", cuaTraDon, map[string]any{"submission_codes": []string{cu, maNgauNhien(t), moi}})
	if st != http.StatusOK {
		t.Fatalf("tra đơn bằng mã: muốn 200, được %d %v", st, body)
	}
	got := donTraVe(t, body)
	want := []int64{f.idCuaMa(moi), f.idCuaMa(cu)}
	if fmt.Sprint(got) != fmt.Sprint(want) {
		t.Fatalf("tra đơn bằng mã: muốn đúng hai đơn, mới nhất trước %v, được %v", want, got)
	}
	d := body["orders"].([]any)[0].(map[string]any)
	for _, k := range []string{"sales_order_id", "created_at", "channel_code", "status", "total_vnd", "lines"} {
		if _, co := d[k]; !co {
			t.Fatalf("mỗi đơn phải mang %q như lịch sử tài khoản, được %v", k, d)
		}
	}
	raw, _ := json.Marshal(body)
	for _, cam := range []string{"submission_code", "customer_phone", "delivery_address", "customer_account_id", cu, moi, "0901234567"} {
		if strings.Contains(string(raw), cam) {
			t.Fatalf("thân tra đơn không được mang %q: %s", cam, raw)
		}
	}

	st, body, _ = f.goiKhach("POST", cuaTraDon, map[string]any{"submission_codes": []string{maNgauNhien(t)}})
	if st != http.StatusOK || len(donTraVe(t, body)) != 0 {
		t.Fatalf("mã không khớp đơn nào: muốn 200 với orders rỗng, được %d %v", st, body)
	}
}

// (b) Mã của đơn QR tại bàn hay đơn điện thoại không mở được đơn ấy qua cửa tra — chỉ kênh delivery · pickup.
func TestI047_MaDonNgoaiKenhWebKhongMo(t *testing.T) {
	f := rtSetup(t, time.Hour)
	f.stream("/counter/events", f.counter)
	qr := f.maCuaDon(f.order("qr_table", http.StatusCreated))
	dt := f.maCuaDon(f.order("phone_preorder", http.StatusCreated))
	web := f.donWeb()
	st, body, _ := f.goiKhach("POST", cuaTraDon, map[string]any{"submission_codes": []string{qr, dt, web}})
	if st != http.StatusOK {
		t.Fatalf("tra đơn: muốn 200, được %d %v", st, body)
	}
	if got := donTraVe(t, body); len(got) != 1 || got[0] != f.idCuaMa(web) {
		t.Fatalf("mã đơn QR và đơn điện thoại không được mở đơn; muốn chỉ đơn web %d, được %v", f.idCuaMa(web), got)
	}
}

// (c) Cửa không đọc phiên: cookie khách khác không thêm đơn của tài khoản ấy, đơn gắn tài khoản vẫn chỉ mở bằng đúng mã.
func TestI047_CuaTraKhongDocPhienKhach(t *testing.T) {
	f := rtSetup(t, time.Hour)
	a := &http.Cookie{Name: cookieKhach, Value: f.dangKyKhach(soKhach(t))}
	b := &http.Cookie{Name: cookieKhach, Value: f.dangKyKhach(soKhach(t))}
	cuaA := f.donWeb(a)
	cuaB := f.donWeb(b)
	st, body, _ := f.goiKhach("POST", cuaTraDon, map[string]any{"submission_codes": []string{cuaA}}, b)
	if st != http.StatusOK {
		t.Fatalf("tra đơn kèm cookie khách khác: muốn 200, được %d %v", st, body)
	}
	if got := donTraVe(t, body); len(got) != 1 || got[0] != f.idCuaMa(cuaA) {
		t.Fatalf("cửa tra chỉ theo mã, không theo phiên: muốn đúng đơn %d, được %v (đơn của phiên là %d)", f.idCuaMa(cuaA), got, f.idCuaMa(cuaB))
	}
}

// (d) Thân sai hình bị từ chối invalid_request field submission_codes: thiếu, rỗng, quá 50, mã không đúng dạng của cửa tạo đơn.
func TestI047_ThanSaiHinhBiTuChoi(t *testing.T) {
	f := rtSetup(t, time.Hour)
	nhieu := make([]string, 51)
	for i := range nhieu {
		nhieu[i] = maNgauNhien(t)
	}
	for ten, than := range map[string]any{
		"thiếu":        map[string]any{},
		"rỗng":         map[string]any{"submission_codes": []string{}},
		"quá 50":       map[string]any{"submission_codes": nhieu},
		"không UUID":   map[string]any{"submission_codes": []string{"abc"}},
		"UUID chữ hoa": map[string]any{"submission_codes": []string{strings.ToUpper(maNgauNhien(t))}},
	} {
		st, body, _ := f.goiKhach("POST", cuaTraDon, than)
		if st != http.StatusBadRequest || body["code"] != "invalid_request" {
			t.Fatalf("%s: muốn 400 invalid_request, được %d %v", ten, st, body)
		}
		if body["field"] != "submission_codes" {
			t.Fatalf("%s: muốn field submission_codes, được %v", ten, body)
		}
	}
}
