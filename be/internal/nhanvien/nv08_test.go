package nhanvien_test

import (
	"encoding/json"
	"strconv"
	"testing"
)

// NV-08 (ADR-150 điểm 8, 9): đọc tạm ứng và thưởng lễ Tết theo người và khoảng ngày; không tổng.
func TestQC14_NV08_HinhKhoanCuaNguoiTruocQuyenVaDatabase(t *testing.T) {
	nvShapeBeforeAuth(t, []struct{ method, path, body, field string }{
		{"GET", "/staff-payments?from=2191-12-01&to=2191-12-31", "", "worker_person_id"},
		{"GET", "/staff-payments?worker_person_id=0&from=2191-12-01&to=2191-12-31", "", "worker_person_id"},
		{"GET", "/staff-payments?worker_person_id=x&from=2191-12-01&to=2191-12-31", "", "worker_person_id"},
		{"GET", "/staff-payments?worker_person_id=1&to=2191-12-31", "", "from"},
		{"GET", "/staff-payments?worker_person_id=1&from=2191-02-30&to=2191-12-31", "", "from"},
		{"GET", "/staff-payments?worker_person_id=1&from=2191-12-01", "", "to"},
		{"GET", "/staff-payments?worker_person_id=1&from=2191-12-02&to=2191-12-01", "", "to"},
	})
}

func TestQC14_NV08_KhoanCuaNguoiChiChuQuanNguyenVND(t *testing.T) {
	e := nvSetup(t, "nv08")
	q := func(worker int64, from, to string) string {
		return "/staff-payments?worker_person_id=" + strconv.FormatInt(worker, 10) + "&from=" + from + "&to=" + to
	}
	nvFailure(t, e.call(0, "GET", q(e.worker, "2191-12-01", "2191-12-31"), ""), 401, "unauthenticated", "")
	nvFailure(t, e.call(e.worker, "GET", q(e.worker, "2191-12-01", "2191-12-31"), ""), 403, "owner_only", "")
	// Người làm không đọc được cả khoản của chính mình qua cửa này (C34: chỉ chủ quán xem bảng lương).
	nvFailure(t, e.call(e.worker2, "GET", q(e.worker2, "2191-12-01", "2191-12-31"), ""), 403, "owner_only", "")
	for _, person := range []int64{0, e.worker, e.chu} {
		nvFailure(t, e.call(person, "GET", "/staff-payments?worker_person_id=1&from=2191-12-01", ""), 400, "invalid_request", "to")
	}
	// Số tiền lớn hơn 2^31 để bắt cắt kiểu; ngày ngoài khoảng và người khác không được lọt.
	e.asOwner(`
INSERT INTO staff_advance(worker_person_id,amount_vnd,paid_date,approver_person_id) VALUES
 ($1, 3000000000, '2191-12-10', $3), ($1, 500000, '2191-12-05', $3), ($1, 700000, '2191-12-10', $3),
 ($1, 100000, '2191-11-30', $3), ($2, 900000, '2191-12-10', $3)`, e.worker, e.worker2, e.chu)
	// Câu có tham số chỉ chạy được một lệnh mỗi lần (giao thức prepared của pgx).
	e.asOwner(`
INSERT INTO holiday_bonus(worker_person_id,amount_vnd,paid_date) VALUES
 ($1, 2000000, '2191-12-31'), ($1, 1000000, '2192-01-01'), ($2, 1000000, '2191-12-15')`, e.worker, e.worker2)
	w := e.call(e.chu, "GET", q(e.worker, "2191-12-01", "2191-12-31"), "")
	if w.Code != 200 {
		t.Fatalf("chủ quán đọc: %d %s", w.Code, w.Body.String())
	}
	top := nvObject(t, w.Body.Bytes(), "advances", "holiday_bonuses")
	type adv struct {
		ID       int64  `json:"staff_advance_id"`
		Amount   int64  `json:"amount_vnd"`
		Date     string `json:"paid_date"`
		Approver int64  `json:"approver_person_id"`
	}
	var advances []adv
	for _, raw := range nvArray(t, top["advances"]) {
		nvObject(t, raw, "staff_advance_id", "amount_vnd", "paid_date", "approver_person_id")
		var a adv
		if err := json.Unmarshal(raw, &a); err != nil {
			t.Fatal(err)
		}
		advances = append(advances, a)
	}
	// Xếp paid_date rồi id: 05/12, rồi hai dòng 10/12 theo thứ tự ghi.
	if len(advances) != 3 || advances[0].Amount != 500000 || advances[0].Date != "2191-12-05" ||
		advances[1].Amount != 3000000000 || advances[2].Amount != 700000 || advances[1].ID >= advances[2].ID ||
		advances[1].Approver != e.chu {
		t.Fatalf("tạm ứng: %+v", advances)
	}
	bonuses := nvArray(t, top["holiday_bonuses"])
	if len(bonuses) != 1 {
		t.Fatalf("thưởng gồm cả ngày cuối khoảng, bỏ ngày sau: %s", top["holiday_bonuses"])
	}
	b := nvObject(t, bonuses[0], "holiday_bonus_id", "amount_vnd", "paid_date", "spread_days")
	if string(b["amount_vnd"]) != "2000000" || string(b["paid_date"]) != `"2191-12-31"` || string(b["spread_days"]) != "1" {
		t.Fatalf("thưởng: %s", bonuses[0])
	}
	// Khoảng rỗng: hai mảng [] chứ không null.
	w = e.call(e.chu, "GET", q(e.worker, "2190-01-01", "2190-01-31"), "")
	if w.Code != 200 || w.Body.String() != "{\"advances\":[],\"holiday_bonuses\":[]}\n" {
		t.Fatalf("khoảng rỗng: %d %s", w.Code, w.Body.String())
	}
}
