// TKY-23 (ADR-187 điểm 2): cờ công của chủ quán trên loại chi, qua HTTP trên PostgreSQL thật.
package khoanchi_test

import (
	"fmt"
	"testing"

	"banhcuon/be/internal/khoanchi"
)

func (k khung) datCong(t *testing.T, loai, nguoi int64, than map[string]any) traVe {
	t.Helper()
	return k.goi(t, "PUT", fmt.Sprintf("/expense-categories/%d/owner-wage", loai), nguoi, than)
}

func TestI029_CoCongChuQuanChiOTienRieng(t *testing.T) {
	k := dung(t)
	rieng, ket, bot := k.loai(t, "test-công chủ", false), k.loai(t, "test-điện", true), k.loaiLuong(t, "test-bột", false)
	bat := map[string]any{"owner_wage": true, "reason": "test: công của tôi"}

	r := k.datCong(t, rieng, k.chu, bat)
	canDat(t, r, 200)
	if r.body["owner_wage"] != true || r.body["paid_from_till"] != false {
		t.Fatal(r.body)
	}
	// Danh sách loại trả cờ; loại khác không đổi.
	thay := map[int64]any{}
	for _, x := range k.goi(t, "GET", "/expense-categories", k.chu, nil).body["expense_categories"].([]any) {
		m := x.(map[string]any)
		thay[int64(m["expense_category_id"].(float64))] = m["owner_wage"]
	}
	if thay[rieng] != true || thay[ket] != false || thay[bot] != false {
		t.Errorf("cờ trong danh sách: %v %v %v", thay[rieng], thay[ket], thay[bot])
	}
	if n := k.so(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code='expense_category' AND target_row=$1 AND after_image->>'owner_wage'='true' AND reason='test: công của tôi'`, rieng); n != 1 {
		t.Errorf("số vết của lần bật: %d", n)
	}

	// Từ két hay theo dõi lượng thì không mang cờ; hình sai và vai sai không đụng gì.
	tuChoi(t, k.datCong(t, ket, k.chu, bat), 400, "invalid_request", "owner_wage")
	tuChoi(t, k.datCong(t, bot, k.chu, bat), 400, "invalid_request", "owner_wage")
	tuChoi(t, k.datCong(t, rieng, k.chu, map[string]any{"reason": "x"}), 400, "invalid_request", "owner_wage")
	tuChoi(t, k.datCong(t, rieng, k.chu, map[string]any{"owner_wage": false, "reason": "  "}), 400, "invalid_request", "reason")
	tuChoi(t, k.datCong(t, 999_999_999, k.chu, bat), 404, "expense_category_not_found", "")
	tuChoi(t, k.datCong(t, rieng, k.quay, bat), 403, "owner_only", "")

	// Công của mình thì không nợ ai: không ghi mới, không đổi khoản cũ thành mua nợ, không chuyển khoản nợ vào loại này.
	moi := k.moi(t, "test-mối")
	tuChoi(t, k.goi(t, "POST", "/expenses", k.chu, map[string]any{"expense_category_id": rieng, "amount_vnd": 5000, "paid_date": "1996-03-04", "supplier_id": moi, "on_credit": true}), 400, "invalid_request", "on_credit")
	g := k.ghi(t, rieng, 5000, "1996-03-04")
	canDat(t, g, 201)
	tuChoi(t, k.goi(t, "PUT", fmt.Sprintf("/expenses/%d/supplier", g.so(t, "expense_id")), k.chu, map[string]any{"supplier_id": moi, "on_credit": true, "reason": "x"}), 400, "invalid_request", "on_credit")
	khac := k.loai(t, "test-khác", false)
	no := k.muaNo(t, khac, moi, 7000, "1996-03-04")
	tuChoi(t, k.goi(t, "PUT", fmt.Sprintf("/expenses/%d", no), k.chu, map[string]any{"expense_category_id": rieng, "amount_vnd": 7000, "paid_date": "1996-03-04", "reason": "x"}), 400, "invalid_request", "on_credit")

	// Loại còn khoản mua nợ thì chưa bật được cờ; xoá khoản nợ rồi thì được.
	tuChoi(t, k.datCong(t, khac, k.chu, bat), 400, "invalid_request", "owner_wage")
	canDat(t, k.goi(t, "DELETE", fmt.Sprintf("/expenses/%d", no), k.chu, map[string]any{"reason": "x"}), 204)
	canDat(t, k.datCong(t, khac, k.chu, bat), 200)

	// Tắt lại được.
	r = k.datCong(t, rieng, k.chu, map[string]any{"owner_wage": false, "reason": "test: nhầm loại"})
	canDat(t, r, 200)
	if r.body["owner_wage"] != false {
		t.Fatal(r.body)
	}
	if khoanchi.DatCongChuQuan.Code != "khoanchi/dat_cong_chu_quan" {
		t.Error(khoanchi.DatCongChuQuan.Code)
	}
}
