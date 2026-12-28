package nhanvien_test

import (
	"encoding/json"
	"fmt"
	"strings"
	"testing"
)

// T-563 (ADR-182 điểm 6, 7; I-021, I-028): chủ quán ghi và sửa tiền thưởng, có số ngày chia.

func TestI028_T563_HinhKhoanThuongTruocQuyen(t *testing.T) {
	const dung = `{"worker_person_id":1,"amount_vnd":1000,"paid_date":"2191-12-10","spread_days":2,"reason":"x"}`
	thay := func(cu, moi string) string { return strings.Replace(dung, cu, moi, 1) }
	cases := []struct{ method, path, body, field string }{
		{"PUT", "/holiday-bonuses/0", dung, "holiday_bonus_id"},
		{"PUT", "/holiday-bonuses/x", dung, "holiday_bonus_id"},
		{"PUT", "/holiday-bonuses/1", thay(`"spread_days":2,`, ``), "spread_days"},
		{"PUT", "/holiday-bonuses/1", thay(`"reason":"x"`, `"reason":" "`), "reason"},
		{"PUT", "/holiday-bonuses/1", thay(`,"reason":"x"`, ``), "reason"},
		{"PUT", "/holiday-bonuses/1", thay(`"reason":"x"`, `"reason":"`+strings.Repeat("ă", 501)+`"`), "reason"},
	}
	for _, sai := range [][3]string{
		{`"worker_person_id":1`, `"worker_person_id":0`, "worker_person_id"},
		{`"worker_person_id":1`, `"worker_person_id":null`, "worker_person_id"},
		{`"amount_vnd":1000`, `"amount_vnd":0`, "amount_vnd"},
		{`"amount_vnd":1000`, `"amount_vnd":-1`, "amount_vnd"},
		{`"amount_vnd":1000`, `"amount_vnd":1.5`, "amount_vnd"},
		{`"amount_vnd":1000`, `"amount_vnd":"1000"`, "amount_vnd"},
		{`"paid_date":"2191-12-10"`, `"paid_date":"2191-02-30"`, "paid_date"},
		{`"paid_date":"2191-12-10"`, `"paid_date":null`, "paid_date"},
		{`"spread_days":2`, `"spread_days":0`, "spread_days"},
		{`"spread_days":2`, `"spread_days":367`, "spread_days"},
		{`"spread_days":2`, `"spread_days":null`, "spread_days"},
	} {
		cases = append(cases,
			struct{ method, path, body, field string }{"POST", "/holiday-bonuses", thay(sai[0], sai[1]), sai[2]},
			struct{ method, path, body, field string }{"PUT", "/holiday-bonuses/1", thay(sai[0], sai[1]), sai[2]})
	}
	nvShapeBeforeAuth(t, cases)
}

type thuong struct {
	ID     int64  `json:"holiday_bonus_id"`
	Amount int64  `json:"amount_vnd"`
	Date   string `json:"paid_date"`
	Spread int64  `json:"spread_days"`
}

func (e nvEnv) thuong(method, path, body string, status int) thuong {
	e.t.Helper()
	w := e.call(e.chu, method, path, body)
	if w.Code != status {
		e.t.Fatalf("%s %s %s: %d %s", method, path, body, w.Code, w.Body.String())
	}
	nvObject(e.t, w.Body.Bytes(), "holiday_bonus_id", "amount_vnd", "paid_date", "spread_days")
	var out thuong
	if err := json.Unmarshal(w.Body.Bytes(), &out); err != nil {
		e.t.Fatal(err)
	}
	return out
}

func (e nvEnv) soThuong(sql string, args ...any) (n int64) {
	e.t.Helper()
	if err := e.owner.QueryRow(e.ctx, sql, args...).Scan(&n); err != nil {
		e.t.Fatal(err)
	}
	return
}

func thanThuong(worker, tien int64, ngay string, chia int) string {
	return fmt.Sprintf(`{"worker_person_id":%d,"amount_vnd":%d,"paid_date":%q,"spread_days":%d,"reason":"test: sửa thưởng"}`, worker, tien, ngay, chia)
}

func TestI028_T563_ChuQuanGhiSuaThuongCoVet(t *testing.T) {
	e := nvSetup(t, "t563")
	const cua = "/holiday-bonuses"
	bang := func() int64 {
		return e.soThuong(`SELECT count(*) FROM shop.holiday_bonus WHERE worker_person_id IN ($1,$2)`, e.worker, e.worker2)
	}
	dung := thanThuong(e.worker, 1_000_000, "2191-10-10", 3)
	for _, nguoi := range []struct {
		id     int64
		status int
		code   string
	}{{0, 401, "unauthenticated"}, {e.worker, 403, "owner_only"}} {
		nvFailure(t, e.call(nguoi.id, "POST", cua, dung), nguoi.status, nguoi.code, "")
		nvFailure(t, e.call(nguoi.id, "PUT", cua+"/1", dung), nguoi.status, nguoi.code, "")
	}
	nvFailure(t, e.call(e.chu, "POST", cua, thanThuong(e.chu, 1, "2191-10-10", 1)), 400, "invalid_request", "worker_person_id")
	nvFailure(t, e.call(e.chu, "POST", cua, thanThuong(999999999, 1, "2191-10-10", 1)), 404, "person_not_found", "")
	nvFailure(t, e.call(e.chu, "POST", cua, thanThuong(e.worker, 1, "2191-12-18", 1)), 400, "invalid_request", "paid_date")
	nvFailure(t, e.call(e.chu, "PUT", cua+"/999999999", dung), 404, "holiday_bonus_not_found", "")
	if bang() != 0 {
		t.Fatal("lời từ chối đã để lại dòng")
	}

	// Bỏ trống số ngày chia là 1; hôm nay (17/12) ghi được.
	a := e.thuong("POST", cua, fmt.Sprintf(`{"worker_person_id":%d,"amount_vnd":3000000000,"paid_date":"2191-12-17"}`, e.worker), 201)
	if a.Amount != 3_000_000_000 || a.Date != "2191-12-17" || a.Spread != 1 {
		t.Fatalf("%+v", a)
	}
	b := e.thuong("POST", cua, dung, 201)
	vet := func() int64 {
		return e.soThuong(`SELECT count(*) FROM shop.record_revision WHERE target_table_code='holiday_bonus' AND target_row=$1 AND person_id=$2 AND reason='test: sửa thưởng'`, b.ID, e.chu)
	}
	if e.thuong("PUT", fmt.Sprintf("%s/%d", cua, b.ID), dung, 200) != b || vet() != 0 {
		t.Fatal("gửi đúng số đang có thì không ghi vết")
	}
	c := e.thuong("PUT", fmt.Sprintf("%s/%d", cua, b.ID), thanThuong(e.worker2, 1_200_000, "2191-10-11", 366), 200)
	if c != (thuong{b.ID, 1_200_000, "2191-10-11", 366}) || vet() != 1 {
		t.Fatalf("%+v, vết %d", c, vet())
	}
	nvFailure(t, e.call(e.chu, "PUT", fmt.Sprintf("%s/%d", cua, b.ID), thanThuong(e.worker, 1, "2191-12-18", 1)), 400, "invalid_request", "paid_date")
	nvFailure(t, e.call(e.chu, "PUT", fmt.Sprintf("%s/%d", cua, b.ID), thanThuong(e.chu, 1, "2191-10-11", 1)), 400, "invalid_request", "worker_person_id")

	// Đọc lại ở hồ sơ của người nhận mới, không còn ở người cũ; người ghi lần đầu giữ nguyên.
	doc := func(worker int64) []json.RawMessage {
		w := e.call(e.chu, "GET", fmt.Sprintf("/staff-payments?worker_person_id=%d&from=2191-10-01&to=2191-10-31", worker), "")
		return nvArray(t, nvObject(t, w.Body.Bytes(), "advances", "holiday_bonuses")["holiday_bonuses"])
	}
	if ds := doc(e.worker2); len(ds) != 1 || len(doc(e.worker)) != 0 {
		t.Fatalf("đọc lại: %s", ds)
	} else {
		var x thuong
		if err := json.Unmarshal(ds[0], &x); err != nil || x != c {
			t.Fatalf("%+v %v", x, err)
		}
	}
	if e.soThuong(`SELECT person_id FROM shop.holiday_bonus WHERE id=$1`, b.ID) != e.chu {
		t.Fatal("mất người ghi lần đầu")
	}
}

func TestI021_T563_ThuongTruKetNgayTraCaKhoanVaKhoaSauDoiSoat(t *testing.T) {
	e := nvSetup(t, "t563ket")
	const cua, ngay, truoc = "/holiday-bonuses", "2191-10-20", "2191-10-19"
	for _, d := range []string{truoc, ngay} {
		e.asOwner(`WITH f AS (INSERT INTO opening_float(sale_date) VALUES ($1::date) RETURNING id)
			INSERT INTO opening_float_line(opening_float_id,denomination_vnd,amount_vnd) SELECT id,1000,500000 FROM f`, d)
		e.asOwner(`WITH c AS (INSERT INTO cash_count(sale_date) VALUES ($1::date) RETURNING id)
			INSERT INTO cash_count_line(cash_count_id,denomination_vnd,amount_vnd) SELECT id,1000,500000 FROM c`, d)
	}
	ket := func(d string) (out struct {
		Expected int64 `json:"expected_vnd"`
	}) {
		t.Helper()
		w := e.call(e.chu, "GET", "/sale-days/"+d+"/cash-reconciliation", "")
		if w.Code != 200 || json.Unmarshal(w.Body.Bytes(), &out) != nil {
			t.Fatalf("%d %s", w.Code, w.Body.String())
		}
		return
	}
	goc, gocTruoc := ket(ngay).Expected, ket(truoc).Expected
	k := e.thuong("POST", cua, thanThuong(e.worker, 90_000, ngay, 3), 201)
	xem := func(luc string) {
		t.Helper()
		if ket(ngay).Expected != goc-90_000 || ket(truoc).Expected != gocTruoc {
			t.Fatalf("%s: két ngày trả phải bớt đúng 90.000 một lần", luc)
		}
	}
	xem("chia 3 ngày")
	khoan := fmt.Sprintf("%s/%d", cua, k.ID)
	sang := e.thuong("POST", cua, thanThuong(e.worker, 1_000, truoc, 1), 201)
	e.thuong("PUT", fmt.Sprintf("%s/%d", cua, sang.ID), thanThuong(e.worker, 1_000, "2191-10-18", 1), 200)
	e.asOwner(`INSERT INTO reconciled_day(sale_date) VALUES ($1::date)`, ngay)
	for _, body := range []string{
		thanThuong(e.worker, 80_000, ngay, 3), thanThuong(e.worker, 90_000, truoc, 3),
	} {
		nvFailure(t, e.call(e.chu, "PUT", khoan, body), 409, "sale_day_reconciled", "")
	}
	nvFailure(t, e.call(e.chu, "POST", cua, thanThuong(e.worker, 1, ngay, 1)), 409, "sale_day_reconciled", "")
	// Dời một khoản của ngày chưa ký vào ngày đã ký cũng bị chặn.
	nvFailure(t, e.call(e.chu, "PUT", fmt.Sprintf("%s/%d", cua, sang.ID), thanThuong(e.worker, 1_000, ngay, 1)), 409, "sale_day_reconciled", "")
	if x := e.thuong("PUT", khoan, thanThuong(e.worker2, 90_000, ngay, 30), 200); x.Spread != 30 {
		t.Fatalf("%+v", x)
	}
	xem("đổi số ngày chia sau đối soát")
}

// TKY-18: ngày đóng không đếm két khoá khoản thưởng y như ngày đã đối soát.
func TestI021_ThuongVaoNgayDongKhongDemBiTuChoi(t *testing.T) {
	e := nvSetup(t, "tky18ket")
	const cua, ngay = "/holiday-bonuses", "1995-07-12"
	e.asOwner(`INSERT INTO uncounted_day(sale_date,reason,person_id) VALUES ($1::date,'quên',$2)`, ngay, e.chu)
	sang := e.thuong("POST", cua, thanThuong(e.worker, 1_000, "1995-07-11", 1), 201)
	nvFailure(t, e.call(e.chu, "POST", cua, thanThuong(e.worker, 1, ngay, 1)), 409, "sale_day_reconciled", "")
	nvFailure(t, e.call(e.chu, "PUT", fmt.Sprintf("%s/%d", cua, sang.ID), thanThuong(e.worker, 1_000, ngay, 1)), 409, "sale_day_reconciled", "")
}
