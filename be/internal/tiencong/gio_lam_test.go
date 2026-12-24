// Test mức mỗi giờ và cửa đọc tiền công gợi ý một ngày (TQ3-19, ADR-182 điểm 3 · 4, I-053, I-051). Claude viết TRƯỚC code.
//
// Hợp đồng Claude chốt trong test này (2026-12-25), cả năm đường lớp chu_quan; thứ tự xét hình → quyền → dữ liệu:
//   - POST /hourly-rates { worker_person_id, effective_date, amount_vnd } ⇒ 201 HourlyRate (tiencong/dat_muc). Ngày hiệu lực
//     được ở quá khứ lẫn tương lai. Đã có mức sống cùng người cùng ngày ⇒ 409 hourly_rate_exists.
//   - PUT /hourly-rates/{hourly_rate_id} { amount_vnd, reason } ⇒ 200 (tiencong/sua_muc); đặt đúng số đang có thì không vết.
//   - POST /hourly-rates/{hourly_rate_id}/voiding { reason } ⇒ 200 có voided_at (tiencong/bo_muc). Không có hay đã bỏ ⇒ 404
//     hourly_rate_not_found.
//   - GET /hourly-rates ⇒ 200 { hourly_rates, read_at }: mọi mức chưa bỏ, tên người, mã người, ngày hiệu lực mới nhất trước.
//   - GET /day-wages/{work_date} ⇒ 200 { work_date, people, suggested_total_vnd|null, uncounted_count, read_at }. people: mỗi
//     người làm có ô công sống, tin giờ đến đang hiệu lực hay số đã điền cho đúng ngày ấy. Đọc không ghi gì.
//   - amount_vnd nguyên từ 1 tới 1 000 000 000 (trần kỹ thuật để phép nhân không tràn).
package tiencong_test

import (
	"fmt"
	"reflect"
	"testing"

	"github.com/jackc/pgx/v5"
)

func (k khung) datMuc(t *testing.T, nguoi int64, ngay string, so int64) string {
	t.Helper()
	r := k.goi(t, "POST", "/hourly-rates", k.chu, map[string]any{"worker_person_id": nguoi, "effective_date": ngay, "amount_vnd": so})
	canDat(t, r, 201)
	id, ok := r.body["hourly_rate_id"].(float64)
	if !ok || r.body["worker_person_id"] != float64(nguoi) || r.body["effective_date"] != ngay || r.body["amount_vnd"] != float64(so) ||
		r.body["created_by_person_id"] != float64(k.chu) || r.body["created_at"] == nil || r.body["voided_at"] != nil || r.body["worker_name"] == nil {
		t.Fatalf("đặt mức trả sai: %s", r.raw)
	}
	return fmt.Sprintf("%d", int64(id))
}

func TestQC14_MucGioVaTienCongNgayChiChuQuan(t *testing.T) {
	k := dung(t)
	muc := k.datMuc(t, k.lan, "2190-03-01", 30000)
	for _, c := range []struct {
		method, path string
		body         any
	}{
		{"GET", "/hourly-rates", nil},
		{"POST", "/hourly-rates", map[string]any{"worker_person_id": k.lan, "effective_date": "2190-03-02", "amount_vnd": 1}},
		{"PUT", "/hourly-rates/" + muc, map[string]any{"amount_vnd": 1, "reason": "x"}},
		{"POST", "/hourly-rates/" + muc + "/voiding", map[string]any{"reason": "x"}},
		{"GET", "/day-wages/2190-03-01", nil},
	} {
		tuChoi(t, k.goi(t, c.method, c.path, 0, c.body), 401, "unauthenticated", "")
		tuChoi(t, k.goi(t, c.method, c.path, k.lan, c.body), 403, "owner_only", "")
	}
	// Hình sai trả 400 trước quyền.
	dat := func(nguoi, ngay, so any) map[string]any {
		return map[string]any{"worker_person_id": nguoi, "effective_date": ngay, "amount_vnd": so}
	}
	for _, c := range []struct {
		method, path string
		body         any
		field        string
	}{
		{"POST", "/hourly-rates", dat(0, "2190-03-02", 1), "worker_person_id"},
		{"POST", "/hourly-rates", dat(k.lan, "2190-02-30", 1), "effective_date"},
		{"POST", "/hourly-rates", dat(k.lan, nil, 1), "effective_date"},
		{"POST", "/hourly-rates", dat(k.lan, "2190-03-02", 0), "amount_vnd"},
		{"POST", "/hourly-rates", dat(k.lan, "2190-03-02", 1.5), "amount_vnd"},
		{"POST", "/hourly-rates", dat(k.lan, "2190-03-02", 1000000001), "amount_vnd"},
		{"PUT", "/hourly-rates/0", map[string]any{"amount_vnd": 1, "reason": "x"}, "hourly_rate_id"},
		{"PUT", "/hourly-rates/" + muc, map[string]any{"amount_vnd": 1000000001, "reason": "x"}, "amount_vnd"},
		{"PUT", "/hourly-rates/" + muc, map[string]any{"amount_vnd": 1, "reason": "  "}, "reason"},
		{"POST", "/hourly-rates/" + muc + "/voiding", map[string]any{}, "reason"},
		{"GET", "/day-wages/2190-3-1", nil, "work_date"},
	} {
		tuChoi(t, k.goi(t, c.method, c.path, 0, c.body), 400, "invalid_request", c.field)
	}
}

func TestI053_MucGioDatSuaBo(t *testing.T) {
	k := dung(t)
	cu := k.datMuc(t, k.lan, "2190-03-01", 30000)
	moi := k.datMuc(t, k.lan, "2190-03-10", 32000)
	dat := func(nguoi int64) map[string]any {
		return map[string]any{"worker_person_id": nguoi, "effective_date": "2190-03-10", "amount_vnd": 1}
	}
	tuChoi(t, k.goi(t, "POST", "/hourly-rates", k.chu, dat(k.lan)), 409, "hourly_rate_exists", "")
	tuChoi(t, k.goi(t, "POST", "/hourly-rates", k.chu, dat(k.chu)), 400, "invalid_request", "worker_person_id")
	tuChoi(t, k.goi(t, "POST", "/hourly-rates", k.chu, dat(9000000000000)), 404, "person_not_found", "")

	vet := func(id string) int64 {
		return k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code='hourly_rate' AND target_row=$1::bigint", id)
	}
	r := k.goi(t, "PUT", "/hourly-rates/"+moi, k.chu, map[string]any{"amount_vnd": 32000, "reason": "không đổi"})
	canDat(t, r, 200)
	if vet(moi) != 0 {
		t.Fatal("đặt đúng số đang có không được sinh vết")
	}
	r = k.goi(t, "PUT", "/hourly-rates/"+moi, k.chu, map[string]any{"amount_vnd": 33000, "reason": " gõ nhầm "})
	canDat(t, r, 200)
	if r.body["amount_vnd"] != float64(33000) || vet(moi) != 1 ||
		k.so(t, "SELECT count(*) FROM shop.record_revision WHERE target_table_code='hourly_rate' AND target_row=$1::bigint AND reason='gõ nhầm' AND person_id=$2", moi, k.chu) != 1 {
		t.Fatalf("sửa mức sai số hoặc vết: %s", r.raw)
	}
	r = k.goi(t, "POST", "/hourly-rates/"+moi+"/voiding", k.chu, map[string]any{"reason": "chưa tăng"})
	canDat(t, r, 200)
	if r.body["voided_at"] == nil || k.so(t, "SELECT voided_by_person_id FROM shop.hourly_rate WHERE id=$1::bigint", moi) != k.chu {
		t.Fatalf("bỏ mức: %s", r.raw)
	}
	tuChoi(t, k.goi(t, "PUT", "/hourly-rates/"+moi, k.chu, map[string]any{"amount_vnd": 1, "reason": "x"}), 404, "hourly_rate_not_found", "")
	tuChoi(t, k.goi(t, "POST", "/hourly-rates/"+moi+"/voiding", k.chu, map[string]any{"reason": "x"}), 404, "hourly_rate_not_found", "")
	lai := k.datMuc(t, k.lan, "2190-03-10", 31000)

	r = k.goi(t, "GET", "/hourly-rates", k.chu, nil)
	canDat(t, r, 200)
	var cuaLan []string
	for _, x := range r.body["hourly_rates"].([]any) {
		if m := x.(map[string]any); m["worker_person_id"] == float64(k.lan) {
			cuaLan = append(cuaLan, fmt.Sprintf("%d", int64(m["hourly_rate_id"].(float64))))
		}
	}
	if !reflect.DeepEqual(cuaLan, []string{lai, cu}) || r.body["read_at"] == nil {
		t.Fatalf("danh sách mức sống, mới nhất trước: %v", cuaLan)
	}
}

func TestI051_TienCongNgayGoiYKhongTuGhi(t *testing.T) {
	k := dung(t)
	an := k.nguoi(t, "test-An", false)
	k.datMuc(t, k.lan, "2190-03-01", 30000)
	k.datMuc(t, k.lan, "2190-03-15", 36000)
	k.datMuc(t, k.minh, "2190-03-01", 25000)
	ghi := func(sql string, args ...any) {
		t.Helper()
		if err := k.coVet(func(tx pgx.Tx) error { _, e := tx.Exec(k.ctx, sql, args...); return e }); err != nil {
			t.Fatalf("%s: %v", sql, err)
		}
	}
	cong := func(nguoi int64, ngay string, den, ve any) {
		ghi("INSERT INTO shop.attendance_day(worker_person_id,work_date,person_id,arrived_at,left_at) VALUES ($1,$2::text::date,$3,$4::text::timestamptz,$5::text::timestamptz)", nguoi, ngay, k.chu, den, ve)
	}
	tin := func(nguoi int64, ngay, den string, ve any, ma string) {
		ghi("INSERT INTO shop.arrival_notice(worker_person_id,work_date,arrive_at,leave_at,submission_code,sent_by_person_id) VALUES ($1,$2::text::date,$3::text::timestamptz,$4::text::timestamptz,$5,$6)", nguoi, ngay, den, ve, ma, k.chu)
	}
	// Lan làm thêm 30 phút; Minh chưa về; An có công mà thiếu giờ đến, thiếu mức; Hoa chỉ có tin. Tin cũ đã thay và ô đã huỷ không tính.
	tin(k.lan, "2190-03-14", "2190-03-14 09:00+07", "2190-03-14 10:00+07", t.Name()+"0")
	ghi("UPDATE shop.arrival_notice SET replaced_at=now() WHERE worker_person_id=$1", k.lan)
	tin(k.lan, "2190-03-14", "2190-03-14 05:30+07", "2190-03-14 11:00+07", t.Name()+"1")
	tin(k.minh, "2190-03-14", "2190-03-14 05:30+07", "2190-03-14 11:00+07", t.Name()+"2")
	tin(k.hoa, "2190-03-14", "2190-03-14 05:30+07", nil, t.Name()+"3")
	cong(k.lan, "2190-03-14", "2190-03-14 01:00+07", nil)
	ghi("UPDATE shop.attendance_day SET cancelled_at=now(),cancelled_by_person_id=$2,cancel_note='nhầm' WHERE worker_person_id=$1", k.lan, k.chu)
	cong(k.lan, "2190-03-14", "2190-03-14 05:30+07", "2190-03-14 11:30+07")
	cong(k.minh, "2190-03-14", "2190-03-14 06:00+07", nil)
	cong(an, "2190-03-14", nil, nil)
	cong(k.lan, "2190-03-15", "2190-03-15 05:30+07", "2190-03-15 11:30+07")
	ghi("INSERT INTO shop.wage_entry(worker_person_id,period_kind_code,period_date,amount_vnd,created_by_person_id) VALUES ($1,'ngay','2190-03-14',200000,$2)", k.lan, k.chu)
	// Kỳ tuần kết thúc thứ Bảy 2190-03-20 phủ 14…20/3.
	ghi("INSERT INTO shop.wage_entry(worker_person_id,period_kind_code,period_date,amount_vnd,created_by_person_id) VALUES ($1,'tuan','2190-03-20',900000,$2)", k.minh, k.chu)
	// Dòng đã bỏ không được đọc: mức 99000 từ 14/3 và số 1 đồng của Minh. Lan có cả số ngày lẫn số tuần. Chủ quán có ô cũng không tính.
	bo := func(bang string, nguoi int64, dk string) {
		ghi("UPDATE shop."+bang+" SET voided_at=now(),voided_by_person_id=$2 WHERE worker_person_id=$1 AND "+dk, nguoi, k.chu)
	}
	k.datMuc(t, k.lan, "2190-03-14", 99000)
	bo("hourly_rate", k.lan, "effective_date='2190-03-14'")
	tien := func(nguoi int64, ky, ngay string, so int64) {
		ghi("INSERT INTO shop.wage_entry(worker_person_id,period_kind_code,period_date,amount_vnd,created_by_person_id) VALUES ($1,$2,$3::text::date,$4,$5)", nguoi, ky, ngay, so, k.chu)
	}
	tien(k.minh, "ngay", "2190-03-14", 1)
	bo("wage_entry", k.minh, "period_kind_code='ngay'")
	tien(k.lan, "tuan", "2190-03-20", 800000)
	cong(k.chu, "2190-03-14", "2190-03-14 05:30+07", "2190-03-14 11:00+07")
	// Biên của tuần 14…20/3, và người chỉ có số đã điền mà không có ô hay tin.
	for _, ngay := range []string{"2190-03-13", "2190-03-20", "2190-03-21"} {
		cong(k.minh, ngay, nil, nil)
	}
	tien(k.hoa, "ngay", "2190-04-03", 150000)
	soTruoc := k.so(t, "SELECT count(*) FROM shop.wage_entry")

	doc := func(ngay string) (traVe, map[int64]map[string]any) {
		t.Helper()
		r := k.goi(t, "GET", "/day-wages/"+ngay, k.chu, nil)
		canDat(t, r, 200)
		out := map[int64]map[string]any{}
		for _, x := range r.body["people"].([]any) {
			m := x.(map[string]any)
			out[int64(m["worker_person_id"].(float64))] = m
		}
		return r, out
	}
	r, nguoi := doc("2190-03-14")
	if len(nguoi) != 4 || r.body["work_date"] != "2190-03-14" || r.body["suggested_total_vnd"] != float64(180000+125000) ||
		r.body["uncounted_count"] != float64(1) || r.body["read_at"] == nil {
		t.Fatalf("tổng của ngày sai: %s", r.raw)
	}
	xem := func(id int64, muon map[string]any) {
		t.Helper()
		for khoa, v := range muon {
			if co, ok := nguoi[id][khoa]; !ok || !reflect.DeepEqual(co, v) {
				t.Fatalf("người %d: %s muốn %v, nhận %v (có khoá %v)", id, khoa, v, co, ok)
			}
		}
	}
	xem(k.lan, map[string]any{"arrive_at": "2190-03-14T05:30:00+07:00", "arrived_at": "2190-03-14T05:30:00+07:00",
		"leave_at": "2190-03-14T11:00:00+07:00", "left_at": "2190-03-14T11:30:00+07:00", "worked_minutes": float64(360),
		"overtime_minutes": float64(30), "hourly_rate_vnd": float64(30000), "suggested_wage_vnd": float64(180000),
		"is_provisional": false, "missing": []any{}})
	if e := nguoi[k.lan]["recorded_wage"].(map[string]any); e["amount_vnd"] != float64(200000) || e["period_kind"] != "ngay" || e["wage_entry_id"] == nil {
		t.Fatalf("số đã điền của ngày: %v", e)
	}
	xem(k.minh, map[string]any{"left_at": nil, "worked_minutes": float64(300), "overtime_minutes": nil,
		"suggested_wage_vnd": float64(125000), "is_provisional": true})
	if e := nguoi[k.minh]["recorded_wage"].(map[string]any); e["period_kind"] != "tuan" || e["period_date"] != "2190-03-20" || e["amount_vnd"] != float64(900000) {
		t.Fatalf("số đã điền của tuần chứa ngày: %v", e)
	}
	xem(an, map[string]any{"worked_minutes": nil, "hourly_rate_vnd": nil, "suggested_wage_vnd": nil, "recorded_wage": nil,
		"missing": []any{"arrived_at", "left_at", "hourly_rate"}})
	xem(k.hoa, map[string]any{"attendance_day_id": nil, "leave_at": nil, "suggested_wage_vnd": nil, "missing": []any{"attendance_day"}})

	// Đổi mức từ 15/3: ngày 14 ở trên giữ mức cũ, ngày 15 mới lấy mức mới.
	r, nguoi = doc("2190-03-15")
	xem(k.lan, map[string]any{"hourly_rate_vnd": float64(36000), "suggested_wage_vnd": float64(216000), "overtime_minutes": nil})
	for ngay, co := range map[string]bool{"2190-03-13": false, "2190-03-20": true, "2190-03-21": false} {
		_, nguoi = doc(ngay)
		if e, _ := nguoi[k.minh]["recorded_wage"].(map[string]any); nguoi[k.minh] == nil || (e != nil) != co {
			t.Fatalf("số của tuần 14…20/3 đọc ở ngày %s: muốn có=%v, nhận %v", ngay, co, nguoi[k.minh])
		}
	}
	r, nguoi = doc("2190-04-03")
	if len(nguoi) != 1 || r.body["suggested_total_vnd"] != float64(0) || r.body["uncounted_count"] != float64(0) {
		t.Fatalf("người chỉ có số đã điền vẫn hiện, không tính là thiếu: %s", r.raw)
	}
	xem(k.hoa, map[string]any{"attendance_day_id": nil, "missing": []any{"attendance_day"}})
	// Ngày không ai làm: không người, tổng 0; ngày có công mà không ai tính được: tổng null.
	r, nguoi = doc("2190-04-01")
	if len(nguoi) != 0 || r.body["suggested_total_vnd"] != float64(0) || r.body["uncounted_count"] != float64(0) {
		t.Fatalf("ngày trống: %s", r.raw)
	}
	cong(an, "2190-04-02", nil, nil)
	r, _ = doc("2190-04-02")
	if r.body["suggested_total_vnd"] != nil || r.body["uncounted_count"] != float64(1) {
		t.Fatalf("không ai tính được thì tổng là null: %s", r.raw)
	}
	if k.so(t, "SELECT count(*) FROM shop.wage_entry") != soTruoc {
		t.Fatal("số gợi ý tự thành dòng tiền công (I-051)")
	}
}
