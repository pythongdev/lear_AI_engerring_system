// TKY-19 (ADR-187 điểm 5; I-055 · I-021 · I-029): mua nợ mối, trả nợ, số chứng từ, qua HTTP trên PostgreSQL thật. Đứng ở gói khoanchi vì cần cả cửa khoản
// chi, cửa mối, cửa két và cửa lãi trên cùng máy chủ. Ngày dùng ở đây là tháng 3/1996: lần trả không được sau ngày của đồng hồ database.
package khoanchi_test

import (
	"fmt"
	"net/http"
	"reflect"
	"regexp"
	"strings"
	"sync"
	"testing"

	"banhcuon/be/internal/testhelper"
)

var demDau int64

func (k khung) dau(t *testing.T) string {
	t.Helper()
	demDau++
	return fmt.Sprintf("%08x-0000-4000-8000-%012x", k.chu, demDau)
}

func (k khung) moi(t *testing.T, ten string) int64 {
	t.Helper()
	r := k.goi(t, "POST", "/suppliers", k.chu, map[string]any{"name": ten + " · " + t.Name()})
	canDat(t, r, http.StatusCreated)
	return r.so(t, "supplier_id")
}

func (k khung) no(t *testing.T, moi int64) int64 {
	t.Helper()
	r := k.goi(t, "GET", fmt.Sprintf("/suppliers/%d/ledger", moi), k.chu, nil)
	canDat(t, r, http.StatusOK)
	m, _ := r.body["supplier"].(map[string]any)
	return int64(m["debt_vnd"].(float64))
}

func (k khung) muaNo(t *testing.T, loai, moi, tien int64, ngay string) int64 {
	t.Helper()
	r := k.goi(t, "POST", "/expenses", k.chu, map[string]any{"expense_category_id": loai, "amount_vnd": tien, "paid_date": ngay, "supplier_id": moi, "on_credit": true})
	canDat(t, r, http.StatusCreated)
	if r.body["on_credit"] != true || r.body["paid_from_till"] != false || r.body["supplier_name"] == nil {
		t.Fatalf("khoản mua nợ đọc lại sai: %v", r.body)
	}
	return r.so(t, "expense_id")
}

func (k khung) thanTra(t *testing.T, moi, tien int64, ngay string, tuKet bool) map[string]any {
	return map[string]any{"supplier_id": moi, "amount_vnd": tien, "paid_date": ngay, "paid_from_till": tuKet, "submission_code": k.dau(t)}
}

func (k khung) traNo(t *testing.T, moi, tien int64, ngay string, tuKet bool) int64 {
	t.Helper()
	r := k.goi(t, "POST", "/supplier-payments", k.chu, k.thanTra(t, moi, tien, ngay, tuKet))
	canDat(t, r, http.StatusCreated)
	return r.so(t, "supplier_payment_id")
}

func (k khung) haiKet(t *testing.T, ngay string, muon int64) {
	t.Helper()
	if v, dc := k.vePhai(t, ngay), k.vePhaiDoiChieu(t, ngay); v != muon || dc != muon {
		t.Fatalf("két ngày %s: cửa nói %d, bộ đối chiếu %d, muốn cả hai %d", ngay, v, dc, muon)
	}
}

func TestI055_MuaNoRoiTraHetCungLaiVaGiaNhuTraNgay(t *testing.T) {
	k := dung(t)
	const D = "1996-03-01"
	luong := k.loaiLuong(t, "test-tiền chợ", true)
	thuong := k.loai(t, "test-chi khác", true)
	thu := k.thuSo(t, "test-thịt", "kg")
	con := k.xep(t, luong, thu)
	canDat(t, con, http.StatusCreated)
	moi := k.moi(t, "test-Cô Ba")
	if k.so(t, "INSERT INTO shop.supply_day_entry (supply_item_id, entry_date, kind_code, entered_measure) VALUES ($1, $2, 'used', 2) RETURNING id", thu, D) == 0 {
		t.Fatal("không ghi được lượng dùng")
	}
	maKhoan := regexp.MustCompile(`expense_id:\d+`)
	chup := func() []string {
		var out []string
		for _, p := range []string{"/sale-days/" + D + "/profit", "/sale-days/1996-03-02/profit", "/supply-items"} {
			r := k.goi(t, "GET", p, k.chu, nil)
			canDat(t, r, http.StatusOK)
			delete(r.body, "read_at")
			out = append(out, maKhoan.ReplaceAllString(fmt.Sprint(r.body), ""))
		}
		return append(out, fmt.Sprint(k.muaVao(t, thu, D)))
	}
	ghi := func(no bool) []int64 {
		var ids []int64
		for i, b := range []map[string]any{
			{"expense_category_id": luong, "expense_item_id": con.so(t, "expense_item_id"), "amount_vnd": 300000, "paid_date": D, "purchased_measure": "3", "reason": "test"},
			{"expense_category_id": thuong, "amount_vnd": 70000, "paid_date": D},
		} {
			if no {
				b["supplier_id"], b["on_credit"], b["document_no"] = moi, true, fmt.Sprintf(" HD-%d ", i)
			}
			r := k.goi(t, "POST", "/expenses", k.chu, b)
			canDat(t, r, http.StatusCreated)
			if no && r.body["document_no"] != fmt.Sprintf("HD-%d", i) {
				t.Fatalf("số chứng từ không được cắt khoảng trắng: %v", r.body)
			}
			ids = append(ids, r.so(t, "expense_id"))
		}
		return ids
	}
	trong := chup()
	ids := ghi(false)
	traNgay := chup()
	if reflect.DeepEqual(trong, traNgay) || !strings.Contains(traNgay[0], "profit_vnd:-270000") {
		t.Fatal("ghi khoản chi mà lãi, giá và lượng nhập không đổi đúng: phép so này không chứng minh gì")
	}
	for _, id := range ids {
		canDat(t, k.goi(t, "DELETE", fmt.Sprintf("/expenses/%d", id), k.chu, lyDo("test")), http.StatusNoContent)
	}
	ghi(true)
	if v := chup(); !reflect.DeepEqual(traNgay, v) {
		t.Fatalf("mua nợ ra số khác trả ngay:\n%v\n%v", traNgay, v)
	}
	k.traNo(t, moi, 370000, "1996-03-02", true)
	if v := chup(); !reflect.DeepEqual(traNgay, v) {
		t.Fatalf("trả hết nợ làm lãi, giá hay lượng nhập đổi:\n%v\n%v", traNgay, v)
	}
}

func TestI021_MuaNoKhongVoiKetTraNoMoiVoi(t *testing.T) {
	k := dung(t)
	const D, D2 = "1996-03-05", "1996-03-06"
	k.ngayKet(t, D, 500000, 500000, false)
	k.ngayKet(t, D2, 500000, 500000, false)
	ket := k.loai(t, "test-tiền chợ", true)
	moi := k.moi(t, "test-Cô Ba")
	mua := k.muaNo(t, ket, moi, 100000, D)
	k.haiKet(t, D, 0)
	k.traNo(t, moi, 30000, D2, true)
	k.traNo(t, moi, 20000, D2, false)
	k.haiKet(t, D, 0)
	k.haiKet(t, D2, -30000)
	if n := k.no(t, moi); n != 50000 {
		t.Fatalf("còn nợ %d, muốn 50000", n)
	}

	// Lọc theo nguồn và tổng: mua nợ không nằm trong tiền rời két, vẫn nằm trong tổng đã chi.
	canDat(t, k.ghi(t, ket, 7000, D), http.StatusCreated)
	for _, c := range []struct {
		loc       string
		tong, muc int64
	}{{"", 107000, 100000}, {"&paid_from_till=true", 7000, 0}, {"&paid_from_till=false", 100000, 100000}} {
		r := k.goi(t, "GET", fmt.Sprintf("/expenses?from=%s&to=%s&expense_category_id=%d%s", D, D, ket, c.loc), k.chu, nil)
		canDat(t, r, http.StatusOK)
		if r.so(t, "total_vnd") != c.tong || r.so(t, "credit_total_vnd") != c.muc {
			t.Fatalf("lọc %q: %v", c.loc, r.body)
		}
	}
	// Đổi khoản mua nợ thành trả ngay khi đã trả một phần: tổng trả vượt tổng mua nợ, từ chối và két đứng nguyên.
	tuChoi(t, k.goi(t, "PUT", fmt.Sprintf("/expenses/%d/supplier", mua), k.chu, map[string]any{"supplier_id": moi, "on_credit": false, "reason": "test"}), http.StatusConflict, "supplier_debt_overpaid", "")
	k.haiKet(t, D, -7000)
	// Khoản trả ngay đổi thành mua nợ: két ngày ấy nhận lại tiền.
	r := k.ghi(t, ket, 9000, D)
	k.haiKet(t, D, -16000)
	canDat(t, k.goi(t, "PUT", fmt.Sprintf("/expenses/%d/supplier", r.so(t, "expense_id")), k.chu, map[string]any{"supplier_id": moi, "on_credit": true, "reason": "test"}), http.StatusOK)
	k.haiKet(t, D, -7000)
}

func TestI055_TraDanTraDungHetKhongTraThua(t *testing.T) {
	k := dung(t)
	const D = "1996-03-08"
	loai := k.loai(t, "test-tiền chợ", false)
	moi, khac := k.moi(t, "test-Cô Ba"), k.moi(t, "test-Chú Tư")
	mua := k.muaNo(t, loai, moi, 100000, D)
	k.traNo(t, moi, 40000, D, false)
	tuChoi(t, k.goi(t, "POST", "/supplier-payments", k.chu, k.thanTra(t, moi, 60001, D, false)), http.StatusConflict, "supplier_debt_overpaid", "")
	tuChoi(t, k.goi(t, "POST", fmt.Sprintf("/suppliers/%d/hiding", moi), k.chu, lyDo("test")), http.StatusConflict, "supplier_has_debt", "")
	lan := k.traNo(t, moi, 60000, D, false)
	if n := k.no(t, moi); n != 0 {
		t.Fatalf("trả hết mà còn nợ %d", n)
	}
	sua := func(tien int64) map[string]any {
		return map[string]any{"expense_category_id": loai, "amount_vnd": tien, "paid_date": D, "reason": "test"}
	}
	p := fmt.Sprintf("/expenses/%d", mua)
	for ten, r := range map[string]traVe{
		"bớt tiền mua":       k.goi(t, "PUT", p, k.chu, sua(99999)),
		"xoá lần mua":        k.goi(t, "DELETE", p, k.chu, lyDo("test")),
		"đổi sang mối khác":  k.goi(t, "PUT", p+"/supplier", k.chu, map[string]any{"supplier_id": khac, "on_credit": true, "reason": "test"}),
		"đổi thành trả ngay": k.goi(t, "PUT", p+"/supplier", k.chu, map[string]any{"on_credit": false, "reason": "test"}),
	} {
		if r.status != http.StatusConflict || r.body["code"] != "supplier_debt_overpaid" {
			t.Fatalf("%s: %d %v", ten, r.status, r.body)
		}
	}
	// Sửa số, đổi cách chia của khoản mua nợ không làm mất cờ nợ, mối và số chứng từ.
	canDat(t, k.goi(t, "PUT", p+"/supplier", k.chu, map[string]any{"supplier_id": moi, "document_no": "HD 7", "on_credit": true, "reason": "test"}), http.StatusOK)
	canDat(t, k.goi(t, "PUT", p, k.chu, sua(120000)), http.StatusOK)
	r := k.goi(t, "PUT", p+"/allocation", k.chu, map[string]any{"bill_month": nil, "spread_days": 3, "reason": "test"})
	canDat(t, r, http.StatusOK)
	if r.body["on_credit"] != true || r.so(t, "supplier_id") != moi || r.body["document_no"] != "HD 7" || k.no(t, moi) != 20000 {
		t.Fatalf("sửa khoản làm mất ba ô mua hàng: %v", r.body)
	}
	k.traNo(t, moi, 20000, D, false)

	// Ẩn rồi: không mua, không trả thêm, không xoá được lần trả cũ; mở lại thì xoá được. Tên đã có mối khác dùng thì không mở lại.
	an, mo := fmt.Sprintf("/suppliers/%d/hiding", moi), fmt.Sprintf("/suppliers/%d/reopening", moi)
	tuChoi(t, k.goi(t, "POST", mo, k.chu, lyDo("test")), http.StatusNotFound, "supplier_not_found", "")
	canDat(t, k.goi(t, "POST", an, k.chu, lyDo("test")), http.StatusOK)
	tuChoi(t, k.goi(t, "POST", "/expenses", k.chu, map[string]any{"expense_category_id": loai, "amount_vnd": 1, "paid_date": D, "supplier_id": moi}), http.StatusNotFound, "supplier_not_found", "")
	tuChoi(t, k.goi(t, "POST", "/supplier-payments", k.chu, k.thanTra(t, moi, 1, D, false)), http.StatusNotFound, "supplier_not_found", "")
	xoa := fmt.Sprintf("/supplier-payments/%d", lan)
	tuChoi(t, k.goi(t, "DELETE", xoa, k.chu, lyDo("test")), http.StatusConflict, "supplier_has_debt", "")
	trung := k.moi(t, "TEST-cô ba")
	tuChoi(t, k.goi(t, "POST", mo, k.chu, lyDo("test")), http.StatusConflict, "supplier_name_taken", "")
	canDat(t, k.goi(t, "PUT", fmt.Sprintf("/suppliers/%d", trung), k.chu, map[string]any{"name": "test-Cô Năm · " + t.Name(), "reason": "test"}), http.StatusOK)
	canDat(t, k.goi(t, "POST", mo, k.chu, lyDo("test")), http.StatusOK)
	canDat(t, k.goi(t, "DELETE", xoa, k.chu, lyDo("test")), http.StatusNoContent)
	tuChoi(t, k.goi(t, "DELETE", xoa, k.chu, lyDo("test")), http.StatusNotFound, "supplier_payment_not_found", "")
	if n := k.no(t, moi); n != 60000 {
		t.Fatalf("xoá lần trả 60000 mà còn nợ %d", n)
	}
}

func TestI055_NhieuNguoiTraCungLucKhongTraThua(t *testing.T) {
	k := dung(t)
	const D = "1996-03-10"
	loai := k.loai(t, "test-tiền chợ", true)
	moi := k.moi(t, "test-Cô Ba")
	k.muaNo(t, loai, moi, 50000, D)
	testhelper.Session(t, k.chu)
	than := make([]map[string]any, 12)
	for i := range than {
		than[i] = k.thanTra(t, moi, 10000, D, i%2 == 0)
	}
	kq := make([]traVe, len(than))
	var wg sync.WaitGroup
	for i := range than {
		wg.Add(1)
		go func() { defer wg.Done(); kq[i] = k.goi(t, "POST", "/supplier-payments", k.chu, than[i]) }()
	}
	wg.Wait()
	dat := 0
	for _, r := range kq {
		switch {
		case r.status == http.StatusCreated:
			dat++
		case r.status != http.StatusConflict || r.body["code"] != "supplier_debt_overpaid":
			t.Fatalf("trả cùng lúc nhận %d %v", r.status, r.body)
		}
	}
	if dat != 5 || k.no(t, moi) != 0 {
		t.Fatalf("nợ 50000, mười hai lần trả 10000 cùng lúc: %d lần được nhận, muốn 5", dat)
	}

	// Ẩn mối chạy đua với ghi mua nợ: đúng một bên thắng, không bao giờ có mối ẩn còn nợ.
	for i := range 6 {
		m := k.moi(t, fmt.Sprintf("test-đua %d", i))
		var an, mua traVe
		wg.Add(2)
		go func() {
			defer wg.Done()
			an = k.goi(t, "POST", fmt.Sprintf("/suppliers/%d/hiding", m), k.chu, lyDo("test"))
		}()
		go func() {
			defer wg.Done()
			mua = k.goi(t, "POST", "/expenses", k.chu, map[string]any{"expense_category_id": loai, "amount_vnd": 1000, "paid_date": D, "supplier_id": m, "on_credit": true})
		}()
		wg.Wait()
		if (an.status == http.StatusOK) == (mua.status == http.StatusCreated) || an.status >= 500 || mua.status >= 500 {
			t.Fatalf("ẩn %d %v · mua nợ %d %v", an.status, an.body, mua.status, mua.body)
		}
	}
}

func TestI021_NoMoiVaNgayDaDoiSoat(t *testing.T) {
	k := dung(t)
	const R, D = "1996-03-12", "1996-03-13"
	ket := k.loai(t, "test-tiền chợ", true)
	moi, khac := k.moi(t, "test-Cô Ba"), k.moi(t, "test-Chú Tư")
	ngay := k.ghi(t, ket, 5000, R)
	canDat(t, ngay, http.StatusCreated)
	khoan := ngay.so(t, "expense_id")
	thanCu := k.thanTra(t, moi, 1000, R, true)
	mua := k.muaNo(t, ket, moi, 100000, R)
	canDat(t, k.goi(t, "POST", "/supplier-payments", k.chu, thanCu), http.StatusCreated)
	trongKet := k.traNo(t, moi, 2000, R, true)
	k.ngayKet(t, R, 500000, 492000, true)

	// Tiền rời két hay về két của ngày đã đối soát: từ chối.
	tuChoi(t, k.goi(t, "POST", "/supplier-payments", k.chu, k.thanTra(t, moi, 1, R, true)), http.StatusConflict, "sale_day_reconciled", "")
	tuChoi(t, k.goi(t, "DELETE", fmt.Sprintf("/supplier-payments/%d", trongKet), k.chu, lyDo("test")), http.StatusConflict, "sale_day_reconciled", "")
	for id, no := range map[int64]bool{khoan: true, mua: false} {
		tuChoi(t, k.goi(t, "PUT", fmt.Sprintf("/expenses/%d/supplier", id), k.chu, map[string]any{"supplier_id": moi, "on_credit": no, "reason": "test"}), http.StatusConflict, "sale_day_reconciled", "")
	}
	// Két không đổi thì ngày đã đối soát vẫn nhận: mua nợ, sửa số mua nợ, đổi mối và số chứng từ, trả rồi xoá bằng tiền riêng.
	muaSau := k.muaNo(t, ket, moi, 3000, R)
	canDat(t, k.goi(t, "PUT", fmt.Sprintf("/expenses/%d", muaSau), k.chu, map[string]any{"expense_category_id": ket, "amount_vnd": 4000, "paid_date": R, "reason": "test"}), http.StatusOK)
	canDat(t, k.goi(t, "PUT", fmt.Sprintf("/expenses/%d/supplier", khoan), k.chu, map[string]any{"supplier_id": khac, "document_no": "HD 9", "on_credit": false, "reason": "test"}), http.StatusOK)
	canDat(t, k.goi(t, "DELETE", fmt.Sprintf("/supplier-payments/%d", k.traNo(t, moi, 500, R, false)), k.chu, lyDo("test")), http.StatusNoContent)
	k.haiKet(t, R, -8000)

	// Gửi lại cùng dấu: trả lần cũ dù ngày đã đối soát; khác nội dung, hoặc lần ấy đã xoá thì từ chối.
	truoc := k.no(t, moi)
	canDat(t, k.goi(t, "POST", "/supplier-payments", k.chu, thanCu), http.StatusOK)
	thanCu["amount_vnd"] = 1001
	tuChoi(t, k.goi(t, "POST", "/supplier-payments", k.chu, thanCu), http.StatusConflict, "submission_code_conflict", "")
	moiTra := k.thanTra(t, moi, 700, D, false)
	r := k.goi(t, "POST", "/supplier-payments", k.chu, moiTra)
	canDat(t, k.goi(t, "DELETE", fmt.Sprintf("/supplier-payments/%d", r.so(t, "supplier_payment_id")), k.chu, lyDo("test")), http.StatusNoContent)
	tuChoi(t, k.goi(t, "POST", "/supplier-payments", k.chu, moiTra), http.StatusConflict, "submission_code_conflict", "")
	if n := k.no(t, moi); n != truoc {
		t.Fatalf("gửi lại làm nợ đổi: %d → %d", truoc, n)
	}
	// Hai lần gửi cùng dấu chạy song song vẫn là một lần trả.
	cung := k.thanTra(t, moi, 800, D, false)
	var kq [4]traVe
	var wg sync.WaitGroup
	testhelper.Session(t, k.chu)
	for i := range kq {
		wg.Add(1)
		go func() { defer wg.Done(); kq[i] = k.goi(t, "POST", "/supplier-payments", k.chu, cung) }()
	}
	wg.Wait()
	tao := 0
	for _, r := range kq {
		if r.status == http.StatusCreated {
			tao++
		} else {
			canDat(t, r, http.StatusOK)
		}
	}
	if n := k.no(t, moi); tao != 1 || n != truoc-800 {
		t.Fatalf("bốn lần gửi cùng dấu: %d lần tạo, nợ %d → %d", tao, truoc, n)
	}
}

func TestI055_MuaNoSaiHinhVaSaiQuyenBiTuChoi(t *testing.T) {
	k := dung(t)
	const D = "1996-03-15"
	loai := k.loai(t, "test-tiền chợ", true)
	thang := k.loaiThang(t, "test-tiền điện")
	moi := k.moi(t, "test-Cô Ba")
	mua := k.muaNo(t, loai, moi, 10000, D)
	than := func(sua map[string]any) map[string]any {
		b := map[string]any{"expense_category_id": loai, "amount_vnd": 1000, "paid_date": D}
		for o, v := range sua {
			b[o] = v
		}
		return b
	}
	tra := func(sua map[string]any) map[string]any {
		b := k.thanTra(t, moi, 1, D, false)
		for o, v := range sua {
			b[o] = v
		}
		return b
	}
	dai := ""
	for range 101 {
		dai += "á"
	}
	p := fmt.Sprintf("/expenses/%d", mua)
	truoc := k.soDong(t)
	for _, c := range []struct {
		method, path string
		body         any
		field        string
	}{
		{"POST", "/expenses", than(map[string]any{"on_credit": true}), "supplier_id"},
		{"POST", "/expenses", than(map[string]any{"supplier_id": 0}), "supplier_id"},
		{"POST", "/expenses", than(map[string]any{"document_no": dai}), "document_no"},
		{"POST", "/expenses", than(map[string]any{"expense_category_id": thang, "supplier_id": moi, "on_credit": true}), "on_credit"},
		{"PUT", p, than(map[string]any{"reason": "x", "on_credit": false}), "supplier_id"},
		{"PUT", p, than(map[string]any{"reason": "x", "document_no": nil}), "supplier_id"},
		{"PUT", p, than(map[string]any{"reason": "x", "expense_category_id": thang, "bill_month": "1996-03-01"}), "bill_month"},
		{"PUT", p + "/allocation", map[string]any{"bill_month": "1996-03-01", "spread_days": 1, "reason": "x"}, "bill_month"},
		{"PUT", p + "/supplier", map[string]any{"supplier_id": moi, "reason": "x"}, "on_credit"},
		{"PUT", p + "/supplier", map[string]any{"on_credit": true, "reason": "x"}, "supplier_id"},
		{"PUT", p + "/supplier", map[string]any{"supplier_id": moi, "on_credit": true}, "reason"},
		{"POST", "/supply-expense-items", map[string]any{"expense_category_id": loai, "name": "x", "expense": map[string]any{"amount_vnd": 1, "paid_date": D, "on_credit": true}}, "supplier_id"},
		{"POST", "/suppliers", map[string]any{"name": " "}, "name"},
		{"PUT", fmt.Sprintf("/suppliers/%d", moi), map[string]any{"name": "x"}, "reason"},
		{"POST", "/supplier-payments", tra(map[string]any{"amount_vnd": 0}), "amount_vnd"},
		{"POST", "/supplier-payments", tra(map[string]any{"paid_date": "2099-01-01"}), "paid_date"},
		{"POST", "/supplier-payments", tra(map[string]any{"paid_from_till": nil}), "paid_from_till"},
		{"POST", "/supplier-payments", tra(map[string]any{"submission_code": "x"}), "submission_code"},
	} {
		tuChoi(t, k.goi(t, c.method, c.path, k.chu, c.body), http.StatusBadRequest, "invalid_request", c.field)
	}
	tuChoi(t, k.goi(t, "POST", "/expenses", k.chu, than(map[string]any{"supplier_id": 999999999})), http.StatusNotFound, "supplier_not_found", "")
	for _, c := range []struct {
		method, path string
		body         any
	}{
		{"GET", "/suppliers", nil}, {"POST", "/suppliers", map[string]any{"name": "x"}}, {"GET", fmt.Sprintf("/suppliers/%d/ledger", moi), nil},
		{"PUT", fmt.Sprintf("/suppliers/%d", moi), map[string]any{"name": "x", "reason": "x"}}, {"POST", fmt.Sprintf("/suppliers/%d/hiding", moi), lyDo("x")},
		{"POST", fmt.Sprintf("/suppliers/%d/reopening", moi), lyDo("x")}, {"POST", "/supplier-payments", tra(nil)}, {"DELETE", "/supplier-payments/1", lyDo("x")},
		{"PUT", p + "/supplier", map[string]any{"supplier_id": moi, "on_credit": true, "reason": "x"}},
	} {
		if r := k.goi(t, c.method, c.path, k.quay, c.body); r.status != http.StatusForbidden {
			t.Fatalf("người đứng quầy %s %s: %d %v", c.method, c.path, r.status, r.body)
		}
	}
	if sau := k.soDong(t); sau != truoc {
		t.Fatalf("lời từ chối mà database vẫn đổi: %s → %s", truoc, sau)
	}
	// Cửa thêm thứ kèm tiền nhận đủ ba ô.
	r := k.goi(t, "POST", "/supply-expense-items", k.chu, map[string]any{"expense_category_id": k.loaiLuong(t, "test-lượng", true), "name": "test-rau · " + t.Name(),
		"expense": map[string]any{"amount_vnd": 6000, "paid_date": D, "supplier_id": moi, "document_no": "HD 3", "on_credit": true}, "purchased_measure": "1"})
	canDat(t, r, http.StatusCreated)
	if kh, _ := r.body["expense"].(map[string]any); kh["on_credit"] != true || kh["document_no"] != "HD 3" || k.no(t, moi) != 16000 {
		t.Fatalf("thêm thứ kèm tiền mua nợ: %v", r.body)
	}
}
