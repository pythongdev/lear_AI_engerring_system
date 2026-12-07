package nguyenlieu_test

// TQ-07 — test viết trước (Claude Code, 2026-12-02), thiết kế docs/decisions.md ADR-149 điểm 7 (U-127: mỗi thứ một số,
// mặc định 3). Hợp đồng: PUT /supply-items/{supply_item_id}/target-days {"target_days": <số nguyên dương | null>, "reason"};
// mọi cửa đọc kho (/supply-items, /supply-items/{id}, /supply-stock) thêm target_days (đã áp mặc định) và
// target_days_is_default.

import (
	"fmt"
	"testing"
)

func TestI018_SoNgayMuonDuChiChuQuanCoVet(t *testing.T) {
	k := dung(t)
	id := k.thu(t, "test-tq07-trứng", "quả")
	other := k.thu(t, "test-tq07-thứ-khác", "kg")
	canDat(t, k.ghi(t, id, "2033-06-01", "purchased", "10"), 201)
	canDat(t, k.ghi(t, id, "2033-06-01", "used", "4"), 201)
	if v := k.kho(t, id); v["target_days"] != float64(3) || v["target_days_is_default"] != true {
		t.Fatalf("thứ chưa đặt phải hiện mặc định 3: %v", v)
	}
	path := fmt.Sprintf("/supply-items/%d/target-days", id)
	body := map[string]any{"target_days": 5, "reason": "test chủ quán đặt số ngày muốn đủ"}
	before := k.soDong(t)
	for _, p := range []struct {
		who    int64
		status int
		code   string
	}{
		{k.quay, 403, "owner_only"}, {0, 401, "unauthenticated"},
	} {
		tuChoi(t, k.goi(t, "PUT", path, p.who, body), p.status, p.code, "")
	}
	for _, bad := range []any{0, -1, 1.5, "5", true} {
		tuChoi(t, k.goi(t, "PUT", path, k.chu, map[string]any{"target_days": bad, "reason": "x"}), 400, "invalid_request", "target_days")
	}
	tuChoi(t, k.goi(t, "PUT", path, k.chu, map[string]any{"reason": "thiếu khoá"}), 400, "invalid_request", "target_days")
	tuChoi(t, k.goi(t, "PUT", path, k.chu, map[string]any{"target_days": 5, "reason": "  "}), 400, "invalid_request", "reason")
	if after := k.soDong(t); before != after {
		t.Fatalf("từ chối làm đổi DB: %s / %s", before, after)
	}

	r := k.goi(t, "PUT", path, k.chu, body)
	canDat(t, r, 200)
	if r.body["target_days"] != float64(5) || r.body["target_days_is_default"] != false ||
		r.body["purchased_total"] != "10" || r.body["used_total"] != "4" || r.body["balance"] != "6" {
		t.Fatalf("đặt số ngày không được đổi con số sổ: %v", r.body)
	}
	if v := k.kho(t, id); v["target_days"] != float64(5) || v["target_days_is_default"] != false {
		t.Fatalf("cửa đọc phải thấy số đã đặt: %v", v)
	}
	if v := k.kho(t, other); v["target_days"] != float64(3) || v["target_days_is_default"] != true {
		t.Fatalf("đổi số ngày của thứ khác: %v", v)
	}
	if n := k.so(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code='supply_item'
        AND target_row=$1 AND person_id=$2 AND reason=$3
        AND before_image->'target_days'='null'::jsonb AND after_image->>'target_days'='5'`, id, k.chu, body["reason"]); n != 1 {
		t.Fatalf("muốn một vết đủ người/lý do và null → 5, nhận %d", n)
	}

	// null = đặt lại về mặc định, cũng có vết.
	r = k.goi(t, "PUT", path, k.chu, map[string]any{"target_days": nil, "reason": "test về mặc định"})
	canDat(t, r, 200)
	if r.body["target_days"] != float64(3) || r.body["target_days_is_default"] != true {
		t.Fatalf("null phải về mặc định 3: %v", r.body)
	}
	if n := k.so(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code='supply_item'
        AND target_row=$1 AND before_image->>'target_days'='5' AND after_image->'target_days'='null'::jsonb`, id); n != 1 {
		t.Fatalf("đặt lại mặc định phải có vết 5 → null, nhận %d", n)
	}
	tuChoi(t, k.goi(t, "PUT", "/supply-items/9223372036854775807/target-days", k.chu, body), 404, "supply_item_not_found", "")
}
