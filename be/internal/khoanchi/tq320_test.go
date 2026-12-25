// TQ3-20 (ADR-182 điểm 5–7, 10; I-021, I-029): khoản trả theo tháng và khoản chia nhiều ngày.
package khoanchi_test

import (
	"fmt"
	"math"
	"testing"
	"time"

	"banhcuon/be/internal/khoanchi"
	"github.com/jackc/pgx/v5"
)

func TestI029_PhanChiaCongLaiDungCaKhoan(t *testing.T) {
	for _, ca := range []struct {
		tien, n int64
		dau     []int64
	}{
		{1_000_000, 3, []int64{333_333, 333_333, 333_334}},
		{1_000_000, 31, []int64{32_258, 32_258}},
		{1_000_000, 28, nil}, {1_000_000, 30, nil}, {2, 366, nil}, {0, 7, nil}, {math.MaxInt64, 366, nil},
	} {
		var tong int64
		for i := int64(1); i <= ca.n; i++ {
			p := khoanchi.PhanChia(ca.tien, i-1, i, ca.n)
			if p < ca.tien/ca.n || p > ca.tien/ca.n+1 {
				t.Fatalf("%d chia %d: phần %d là %d", ca.tien, ca.n, i, p)
			}
			if int(i) <= len(ca.dau) && p != ca.dau[i-1] {
				t.Fatalf("%d chia %d: phần %d là %d, muốn %d", ca.tien, ca.n, i, p, ca.dau[i-1])
			}
			tong += p
		}
		if tong != ca.tien {
			t.Fatalf("%d chia %d: cộng lại %d", ca.tien, ca.n, tong)
		}
	}
}

func (k khung) loaiThang(t *testing.T, ten string) int64 {
	t.Helper()
	id := k.loai(t, ten, true)
	r := k.datCo(t, id, true)
	canDat(t, r, 200)
	if r.body["billed_monthly"] != true {
		t.Fatal(r.body)
	}
	return id
}
func (k khung) datCo(t *testing.T, loai int64, bat bool) traVe {
	t.Helper()
	return k.goi(t, "PUT", fmt.Sprintf("/expense-categories/%d/billed-monthly", loai), k.chu, map[string]any{"billed_monthly": bat, "reason": "test: cờ tháng"})
}
func (k khung) ghiThang(t *testing.T, loai, tien int64, ngay, thang string) int64 {
	t.Helper()
	r := k.goi(t, "POST", "/expenses", k.chu, map[string]any{"expense_category_id": loai, "amount_vnd": tien, "paid_date": ngay, "bill_month": thang})
	canDat(t, r, 201)
	if r.body["bill_month"] != thang || r.so(t, "spread_days") != 1 {
		t.Fatal(r.body)
	}
	return r.so(t, "expense_id")
}
func (k khung) chia(t *testing.T, khoan int64, thang any, ngay any) traVe {
	t.Helper()
	return k.goi(t, "PUT", fmt.Sprintf("/expenses/%d/allocation", khoan), k.chu, map[string]any{"bill_month": thang, "spread_days": ngay, "reason": "test: cách chia"})
}

// dong là dòng của một loại trong cửa đọc tháng, nil khi loại ấy không có mặt.
func (k khung) dong(t *testing.T, ngay string, loai int64) map[string]any {
	t.Helper()
	r := k.goi(t, "GET", "/monthly-expenses?date="+ngay, k.chu, nil)
	canDat(t, r, 200)
	var thang, mot float64
	thieu, co := 0, 0
	var out map[string]any
	for _, x := range r.body["items"].([]any) {
		m := x.(map[string]any)
		if m["month_vnd"] == nil {
			thieu++
			if m["status"] != "missing" || m["day_vnd"] != nil {
				t.Fatal(m)
			}
		} else {
			co++
			thang += m["month_vnd"].(float64)
			mot += m["day_vnd"].(float64)
		}
		if int64(m["expense_category_id"].(float64)) == loai {
			out = m
		}
	}
	if r.so(t, "missing_count") != int64(thieu) {
		t.Fatal(r.body)
	}
	if co == 0 && thieu > 0 {
		if r.body["month_total_vnd"] != nil || r.body["day_total_vnd"] != nil {
			t.Fatalf("không loại nào có số thì tổng phải rỗng: %v", r.body)
		}
	} else if r.body["month_total_vnd"] != thang || r.body["day_total_vnd"] != mot {
		t.Fatalf("tổng không bằng phép cộng các dòng: %v", r.body)
	}
	return out
}
func laDong(t *testing.T, m map[string]any, trangThai string, thang, ngay any) {
	t.Helper()
	so := func(v any) any {
		if n, ok := v.(int); ok {
			return float64(n)
		}
		return v
	}
	if m == nil || m["status"] != trangThai || m["month_vnd"] != so(thang) || m["day_vnd"] != so(ngay) {
		t.Fatalf("muốn %s %v %v, nhận %v", trangThai, thang, ngay, m)
	}
}

func TestI029_BatCoKhongDoanThangCuaKhoanCu(t *testing.T) {
	k := dung(t)
	dien := k.loai(t, "test-điện", true)
	cu := k.ghi(t, dien, 500000, "2033-05-04")
	canDat(t, cu, 201)
	if cu.body["bill_month"] != nil || cu.so(t, "spread_days") != 1 {
		t.Fatal(cu.body)
	}
	id := cu.so(t, "expense_id")
	canDat(t, k.datCo(t, dien, true), 200)
	if k.so(t, "SELECT count(*) FROM shop.expense WHERE id=$1 AND bill_month IS NULL", id) != 1 {
		t.Fatal("bật cờ đã đoán tháng cho khoản cũ")
	}
	laDong(t, k.dong(t, "2033-05-10", dien), "missing", nil, nil)
	// Khoản cũ sửa số tiền được mà không phải khai tháng; khoản mới thì phải khai.
	sua := map[string]any{"expense_category_id": dien, "amount_vnd": 510000, "paid_date": "2033-05-04", "reason": "sửa số"}
	canDat(t, k.goi(t, "PUT", fmt.Sprintf("/expenses/%d", id), k.chu, sua), 200)
	truoc := k.soDong(t)
	tuChoi(t, k.ghi(t, dien, 1000, "2033-05-04"), 400, "invalid_request", "bill_month")
	for _, thang := range []string{"2033-05-02", "2033-05", "2033-13-01"} {
		tuChoi(t, k.goi(t, "POST", "/expenses", k.chu, map[string]any{"expense_category_id": dien, "amount_vnd": 1000, "paid_date": "2033-05-04", "bill_month": thang}), 400, "invalid_request", "bill_month")
	}
	// Loại không bật cờ không nhận tháng; chuyển khoản sang loại có cờ mà thiếu tháng cũng không.
	xang := k.loai(t, "test-xăng", true)
	tuChoi(t, k.goi(t, "POST", "/expenses", k.chu, map[string]any{"expense_category_id": xang, "amount_vnd": 1000, "paid_date": "2033-05-04", "bill_month": "2033-05-01"}), 400, "invalid_request", "bill_month")
	if n := k.so(t, "SELECT count(*) FROM shop.expense WHERE expense_category_id = ANY($1)", []int64{dien, xang}); n != 1 {
		t.Fatalf("lời từ chối vẫn ghi khoản: %d (trước %s)", n, truoc)
	}
	x := k.ghi(t, xang, 1000, "2033-05-04").so(t, "expense_id")
	doi := map[string]any{"expense_category_id": dien, "amount_vnd": 1000, "paid_date": "2033-05-04", "reason": "đổi loại"}
	tuChoi(t, k.goi(t, "PUT", fmt.Sprintf("/expenses/%d", x), k.chu, doi), 400, "invalid_request", "bill_month")
	doi["bill_month"] = "2033-04-01"
	canDat(t, k.goi(t, "PUT", fmt.Sprintf("/expenses/%d", x), k.chu, doi), 200)
	laDong(t, k.dong(t, "2033-04-01", dien), "billed", 1000, 33)
}

func TestI029_ThangTheoHoaDonVaTamTheoThangTruoc(t *testing.T) {
	k := dung(t)
	nuoc := k.loaiThang(t, "test-nước")
	laDong(t, k.dong(t, "2033-02-01", nuoc), "missing", nil, nil)
	a := k.ghiThang(t, nuoc, 1_000_000, "2033-02-20", "2033-01-01") // trả trong tháng sau
	// Tháng 1 đã có hoá đơn (31 ngày); tháng 2 tạm theo tháng 1 nhưng chia 28 ngày; tháng 3 chưa có gì.
	laDong(t, k.dong(t, "2033-01-01", nuoc), "billed", 1_000_000, 32258)
	laDong(t, k.dong(t, "2033-02-01", nuoc), "previous_month", 1_000_000, 35714)
	laDong(t, k.dong(t, "2033-03-15", nuoc), "missing", nil, nil)
	// Cộng mọi ngày của tháng ra đúng cả hoá đơn.
	for _, th := range []struct {
		thang int
		ngay  int
	}{{1, 31}, {2, 28}} {
		var tong float64
		for d := 1; d <= th.ngay; d++ {
			tong += k.dong(t, time.Date(2033, time.Month(th.thang), d, 0, 0, 0, 0, time.UTC).Format(time.DateOnly), nuoc)["day_vnd"].(float64)
		}
		if tong != 1_000_000 {
			t.Fatalf("tháng %d cộng ra %v", th.thang, tong)
		}
	}
	// Ghi hoá đơn tháng 2 rồi thì mọi ngày tháng 2 đổi theo; hai hoá đơn cùng tháng cộng lại.
	b := k.ghiThang(t, nuoc, 560_000, "2033-03-02", "2033-02-01")
	laDong(t, k.dong(t, "2033-02-01", nuoc), "billed", 560_000, 20000)
	laDong(t, k.dong(t, "2033-02-28", nuoc), "billed", 560_000, 20000)
	c := k.ghiThang(t, nuoc, 280_000, "2033-03-03", "2033-02-01")
	laDong(t, k.dong(t, "2033-02-10", nuoc), "billed", 840_000, 30000)
	laDong(t, k.dong(t, "2033-04-01", nuoc), "missing", nil, nil)
	// Sửa rồi xoá mềm: con số đọc theo khoản còn sống.
	canDat(t, k.goi(t, "PUT", fmt.Sprintf("/expenses/%d", b), k.chu, map[string]any{"expense_category_id": nuoc, "amount_vnd": 280_000, "paid_date": "2033-03-02", "reason": "sửa số"}), 200)
	laDong(t, k.dong(t, "2033-02-10", nuoc), "billed", 560_000, 20000)
	for _, id := range []int64{b, c} {
		canDat(t, k.goi(t, "DELETE", fmt.Sprintf("/expenses/%d", id), k.chu, map[string]any{"reason": "ghi nhầm"}), 204)
	}
	laDong(t, k.dong(t, "2033-02-01", nuoc), "previous_month", 1_000_000, 35714)
	// Tắt cờ: hoá đơn đã ghi vẫn đọc ra ở tháng của nó và vẫn sửa được, nhưng không tạm tính cho tháng sau.
	canDat(t, k.datCo(t, nuoc, false), 200)
	laDong(t, k.dong(t, "2033-01-31", nuoc), "billed", 1_000_000, 32259)
	if m := k.dong(t, "2033-02-01", nuoc); m != nil {
		t.Fatalf("loại đã tắt cờ vẫn tạm tính: %v", m)
	}
	canDat(t, k.goi(t, "PUT", fmt.Sprintf("/expenses/%d", a), k.chu, map[string]any{"expense_category_id": nuoc, "amount_vnd": 310_000, "paid_date": "2033-02-20", "reason": "sửa số"}), 200)
	laDong(t, k.dong(t, "2033-01-31", nuoc), "billed", 310_000, 10000)
}

func TestI021_CachChiaSuaDuocSauDoiSoatVaKhongDoiKet(t *testing.T) {
	k := dung(t)
	const ngay = "2033-05-24"
	k.ngayKet(t, ngay, 500000, 110000, false)
	wifi := k.loaiThang(t, "test-wifi")
	xang := k.loai(t, "test-xăng", true)
	a := k.ghiThang(t, wifi, 300_000, ngay, "2033-05-01")
	con := k.khoanCon(t, xang, "test-xe máy")
	r := k.goi(t, "POST", "/expenses", k.chu, map[string]any{"expense_category_id": xang, "expense_item_id": con, "amount_vnd": 90_000, "paid_date": ngay})
	canDat(t, r, 201)
	b := r.so(t, "expense_id")
	k.ky(t, ngay)
	xem := func() {
		t.Helper()
		if k.vePhai(t, ngay) != -390000 || k.vePhaiDoiChieu(t, ngay) != -390000 {
			t.Fatal("cách chia đã đổi két của ngày khai")
		}
	}
	xem()
	tuChoi(t, k.goi(t, "PUT", fmt.Sprintf("/expenses/%d", b), k.chu, map[string]any{"expense_category_id": xang, "amount_vnd": 90_000, "paid_date": ngay, "spread_days": 3, "reason": "x"}), 409, "sale_day_reconciled", "")
	r = k.chia(t, a, "2033-04-01", 1)
	canDat(t, r, 200)
	if r.body["bill_month"] != "2033-04-01" {
		t.Fatal(r.body)
	}
	r = k.chia(t, b, nil, 3)
	canDat(t, r, 200)
	if r.so(t, "spread_days") != 3 || r.so(t, "amount_vnd") != 90_000 || r.body["paid_date"] != ngay {
		t.Fatal(r.body)
	}
	xem()
	// Ngày đã ký: ngoài hai ô cách chia, không ô nào của dòng được đổi — kể cả khoản con.
	if k.so(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code='expense' AND target_row = ANY($1) AND reason='test: cách chia'
		AND before_image - 'bill_month' - 'spread_days' = after_image - 'bill_month' - 'spread_days'`, []int64{a, b}) != 2 {
		t.Fatal("cửa cách chia đã đổi ô khác của khoản chi")
	}
	if r.so(t, "expense_item_id") != con {
		t.Fatalf("mất khoản con: %v", r.body)
	}
	if k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code='expense' AND target_row=$1 AND reason='test: cách chia' AND person_id=$2", b, k.chu) != 1 {
		t.Fatal("đổi số ngày chia không để lại vết")
	}
}

func TestI029_CachChiaSaiBiTuChoi(t *testing.T) {
	k := dung(t)
	wifi := k.loaiThang(t, "test-wifi")
	mk := k.loai(t, "test-marketing", false)
	a := k.ghiThang(t, wifi, 300_000, "2033-05-05", "2033-05-01")
	b := k.ghi(t, mk, 90_000, "2033-05-05").so(t, "expense_id")
	r := k.goi(t, "POST", "/expense-categories", k.chu, map[string]any{"name": "test-bột · " + t.Name(), "paid_from_till": false, "tracks_supply": true})
	canDat(t, r, 201)
	bot := r.so(t, "expense_category_id")
	truoc := k.soDong(t)
	for _, ca := range []struct {
		khoan       int64
		thang, ngay any
		o           string
	}{
		{a, nil, 1, "bill_month"}, // loại trả theo tháng không bỏ tháng đã ghi
		{a, "2033-05-01", 2, "spread_days"},
		{a, "2033-05-09", 1, "bill_month"},
		{b, "2033-05-01", 1, "bill_month"},
		{b, nil, 0, "spread_days"}, {b, nil, 367, "spread_days"}, {b, nil, -1, "spread_days"}, {b, nil, nil, "spread_days"},
	} {
		tuChoi(t, k.chia(t, ca.khoan, ca.thang, ca.ngay), 400, "invalid_request", ca.o)
	}
	cua := fmt.Sprintf("/expenses/%d/allocation", b)
	tuChoi(t, k.goi(t, "PUT", cua, k.chu, map[string]any{"spread_days": 2, "reason": "x"}), 400, "invalid_request", "bill_month")
	tuChoi(t, k.goi(t, "PUT", cua, k.chu, map[string]any{"bill_month": nil, "spread_days": 2, "reason": " "}), 400, "invalid_request", "reason")
	tuChoi(t, k.goi(t, "PUT", "/expenses/999999999/allocation", k.chu, map[string]any{"bill_month": nil, "spread_days": 2, "reason": "x"}), 404, "expense_not_found", "")
	tuChoi(t, k.goi(t, "GET", "/monthly-expenses?date=2033-02-30", k.chu, nil), 400, "invalid_request", "date")
	// Loại theo dõi lượng: không bật cờ, không ghi khoản chia ngày, không tạo mới với cờ.
	tuChoi(t, k.datCo(t, bot, true), 400, "invalid_request", "billed_monthly")
	tuChoi(t, k.goi(t, "POST", "/expenses", k.chu, map[string]any{"expense_category_id": bot, "amount_vnd": 1000, "paid_date": "2033-05-05", "spread_days": 2}), 400, "invalid_request", "spread_days")
	tuChoi(t, k.goi(t, "POST", "/expense-categories", k.chu, map[string]any{"name": "test-x · " + t.Name(), "paid_from_till": false, "tracks_supply": true, "billed_monthly": true}), 400, "invalid_request", "billed_monthly")
	tuChoi(t, k.datCo(t, 999999999, true), 404, "expense_category_not_found", "")
	for _, c := range [][3]any{
		{"PUT", fmt.Sprintf("/expense-categories/%d/billed-monthly", mk), map[string]any{"billed_monthly": true, "reason": "x"}},
		{"PUT", cua, map[string]any{"bill_month": nil, "spread_days": 2, "reason": "x"}},
		{"GET", "/monthly-expenses?date=2033-05-05", nil},
	} {
		tuChoi(t, k.goi(t, c[0].(string), c[1].(string), k.quay, c[2]), 403, "owner_only", "")
		tuChoi(t, k.goi(t, c[0].(string), c[1].(string), 0, c[2]), 401, "unauthenticated", "")
	}
	if sau := k.soDong(t); sau != truoc {
		t.Fatalf("lời từ chối mà database vẫn đổi: %s → %s", truoc, sau)
	}
}

// FE đang chạy sửa khoản chi mà chưa biết hai trường mới: con số cũ phải còn nguyên.
func TestI029_SuaKhoanKhongGuiCachChiaThiGiuNguyen(t *testing.T) {
	k := dung(t)
	mk := k.loai(t, "test-marketing", false)
	r := k.goi(t, "POST", "/expenses", k.chu, map[string]any{"expense_category_id": mk, "amount_vnd": 1_000_000, "paid_date": "2033-05-05", "spread_days": 366})
	canDat(t, r, 201)
	id := r.so(t, "expense_id")
	sua := map[string]any{"expense_category_id": mk, "amount_vnd": 900_000, "paid_date": "2033-05-06", "reason": "sửa số"}
	r = k.goi(t, "PUT", fmt.Sprintf("/expenses/%d", id), k.chu, sua)
	canDat(t, r, 200)
	if r.so(t, "spread_days") != 366 {
		t.Fatal(r.body)
	}
	sua["spread_days"] = 1
	r = k.goi(t, "PUT", fmt.Sprintf("/expenses/%d", id), k.chu, sua)
	canDat(t, r, 200)
	if r.so(t, "spread_days") != 1 {
		t.Fatal(r.body)
	}
}

func (k khung) ky(t *testing.T, ngay string) {
	t.Helper()
	if err := k.coVet(func(tx pgx.Tx) error {
		_, err := tx.Exec(k.ctx, "INSERT INTO shop.reconciled_day (sale_date) VALUES ($1::date)", ngay)
		return err
	}); err != nil {
		t.Fatal(err)
	}
}

func TestI029_CoTraThangDocLaiDuocOLoaiMoiVaDanhSach(t *testing.T) {
	k := dung(t)
	tao := k.goi(t, "POST", "/expense-categories", k.chu, map[string]any{"name": "test-điện · " + t.Name(), "paid_from_till": true, "tracks_supply": false, "billed_monthly": true})
	canDat(t, tao, 201)
	if tao.body["billed_monthly"] != true {
		t.Fatal(tao.body)
	}
	dien, xang := tao.so(t, "expense_category_id"), k.loai(t, "test-xăng", true)
	ds := k.goi(t, "GET", "/expense-categories", k.chu, nil)
	canDat(t, ds, 200)
	thay := map[int64]any{}
	for _, x := range ds.body["expense_categories"].([]any) {
		m := x.(map[string]any)
		thay[int64(m["expense_category_id"].(float64))] = m["billed_monthly"]
	}
	if thay[dien] != true || thay[xang] != false {
		t.Fatalf("cờ đọc lại sai: điện %v, xăng %v", thay[dien], thay[xang])
	}
}
