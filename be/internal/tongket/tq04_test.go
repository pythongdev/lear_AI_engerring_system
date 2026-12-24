package tongket

// TQ-04 — test viết trước (Claude Code, 2026-12-01), thiết kế docs/decisions.md ADR-149 điểm 2–3.
// Hợp đồng với người thi công: khoangKy (hàm thuần), repository.docKhoang, kiểu Ky · KySo · KenhDoanhThu.

import (
	"context"
	"encoding/json"
	"reflect"
	"testing"
)

func TestI014_KyTinhTrenNgayBan(t *testing.T) {
	cases := []struct {
		period, homNay string
		want           Ky
	}{
		// Thứ Năm 17/12/2026 — ngày minh hoạ của bản mẫu TQ-02.
		{"day", "2026-12-17", Ky{From: "2026-12-17", To: "2026-12-17", PreviousFrom: "2026-12-16", PreviousTo: "2026-12-16", Days: 1}},
		{"week", "2026-12-17", Ky{From: "2026-12-14", To: "2026-12-17", PreviousFrom: "2026-12-07", PreviousTo: "2026-12-10", Days: 4}},
		{"month", "2026-12-17", Ky{From: "2026-12-01", To: "2026-12-17", PreviousFrom: "2026-11-01", PreviousTo: "2026-11-17", Days: 17}},
		// Thứ Hai là ngày đầu tuần; Chủ nhật là ngày thứ bảy của tuần.
		{"week", "2026-12-14", Ky{From: "2026-12-14", To: "2026-12-14", PreviousFrom: "2026-12-07", PreviousTo: "2026-12-07", Days: 1}},
		{"week", "2026-12-20", Ky{From: "2026-12-14", To: "2026-12-20", PreviousFrom: "2026-12-07", PreviousTo: "2026-12-13", Days: 7}},
		// Tuần qua năm, tháng qua năm.
		{"week", "2027-01-01", Ky{From: "2026-12-28", To: "2027-01-01", PreviousFrom: "2026-12-21", PreviousTo: "2026-12-25", Days: 5}},
		{"month", "2027-01-05", Ky{From: "2027-01-01", To: "2027-01-05", PreviousFrom: "2026-12-01", PreviousTo: "2026-12-05", Days: 5}},
		{"day", "2027-01-01", Ky{From: "2027-01-01", To: "2027-01-01", PreviousFrom: "2026-12-31", PreviousTo: "2026-12-31", Days: 1}},
		// Kỳ trước cắt ở ngày cuối tháng trước (ADR-149 điểm 2).
		{"month", "2027-03-31", Ky{From: "2027-03-01", To: "2027-03-31", PreviousFrom: "2027-02-01", PreviousTo: "2027-02-28", Days: 31}},
		{"month", "2028-03-30", Ky{From: "2028-03-01", To: "2028-03-30", PreviousFrom: "2028-02-01", PreviousTo: "2028-02-29", Days: 30}},
	}
	for _, c := range cases {
		got, err := khoangKy(c.period, c.homNay)
		if err != nil {
			t.Fatalf("%s %s: %v", c.period, c.homNay, err)
		}
		if got != c.want {
			t.Fatalf("%s %s: có %+v, cần %+v", c.period, c.homNay, got, c.want)
		}
	}
	for _, bad := range []string{"", "year", "Day", "tuan"} {
		if _, err := khoangKy(bad, "2026-12-17"); err == nil {
			t.Fatalf("kỳ %q phải bị từ chối", bad)
		}
	}
	raw, _ := json.Marshal(Ky{})
	var keys map[string]json.RawMessage
	_ = json.Unmarshal(raw, &keys)
	for _, k := range []string{"from", "to", "previous_from", "previous_to", "days"} {
		if _, ok := keys[k]; !ok {
			t.Fatalf("Ky thiếu trường JSON %s: %s", k, raw)
		}
	}
}

func readKhoang(t *testing.T, r repository, from, to string) KySo {
	t.Helper()
	out, err := r.docKhoang(context.Background(), from, to)
	if err != nil {
		t.Fatal(err)
	}
	return out
}

func kenh(t *testing.T, so KySo) map[string]int64 {
	t.Helper()
	want := []string{"table_session", "delivery", "pickup", "phone_preorder"}
	if len(so.ByChannel) != len(want) {
		t.Fatalf("by_channel phải đủ bốn nhóm theo thứ tự cố định: %+v", so.ByChannel)
	}
	out := map[string]int64{}
	for i, g := range so.ByChannel {
		if g.GroupCode != want[i] {
			t.Fatalf("nhóm thứ %d phải là %s: %+v", i, want[i], so.ByChannel)
		}
		out[g.GroupCode] = g.TotalVnd
	}
	return out
}

// Doanh thu khoảng là cùng phép của tổng một ngày: tổng khoảng = cộng từng ngày (ADR-149 điểm 3, I-014).
func TestI014_TongKhoangBangTongTungNgay(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	r := newRepository(tx)
	for _, k := range [][2]string{{"2186-01-01", "2186-01-01"}, {"2186-02-01", "2186-02-02"}, {"2186-03-06", "2186-03-08"}, {"2186-04-01", "2186-04-02"}} {
		var sum Revenue
		days := map[string][]string{
			"2186-01-01": {"2186-01-01"}, "2186-02-01": {"2186-02-01", "2186-02-02"},
			"2186-03-06": {"2186-03-06", "2186-03-07", "2186-03-08"}, "2186-04-01": {"2186-04-01", "2186-04-02"},
		}[k[0]]
		for _, d := range days {
			one := readSummary(t, tx, d).Revenue
			sum.TableSessionVnd += one.TableSessionVnd
			sum.StandaloneVnd += one.StandaloneVnd
			sum.RefundsVnd += one.RefundsVnd
			sum.TotalVnd += one.TotalVnd
		}
		got := readKhoang(t, r, k[0], k[1]).Revenue
		if got.TableSessionVnd != sum.TableSessionVnd || got.StandaloneVnd != sum.StandaloneVnd || got.RefundsVnd != sum.RefundsVnd || got.TotalVnd != sum.TotalVnd {
			t.Fatalf("khoảng %s–%s: %+v khác tổng từng ngày %+v", k[0], k[1], got, sum)
		}
		g := kenh(t, readKhoang(t, r, k[0], k[1]))
		if g["table_session"]+g["delivery"]+g["pickup"]+g["phone_preorder"] != got.TotalVnd {
			t.Fatalf("khoảng %s–%s: tổng các nhóm kênh %+v khác tổng doanh thu %d", k[0], k[1], g, got.TotalVnd)
		}
	}
}

// Một phiên bàn là một bill, gộp hai kênh tại bàn; ba kênh mang đi theo kênh của đơn (ADR-149 điểm 3).
func TestI014_SoDonVaNhomKenh(t *testing.T) {
	tx := fixtureTx(t)
	r := newRepository(tx)
	base := readKhoang(t, r, "2186-01-01", "2186-01-01")
	bk := kenh(t, base)
	runFixture(t, tx, revenueFixture)
	got := readKhoang(t, r, "2186-01-01", "2186-01-01")
	g := kenh(t, got)
	if got.OrderCount-base.OrderCount != 4 {
		t.Fatalf("số đơn phải tăng 4 (một phiên + ba đơn lẻ): %d → %d", base.OrderCount, got.OrderCount)
	}
	for code, want := range map[string]int64{"table_session": 10000, "delivery": 2000, "pickup": 3000, "phone_preorder": 4000} {
		if g[code]-bk[code] != want {
			t.Fatalf("nhóm %s phải tăng %d: %+v → %+v", code, want, bk, g)
		}
	}
}

// Hoàn trừ vào nhóm của bill bị hoàn, theo ngày hoàn.
func TestI014_HoanTruVaoNhomCuaBill(t *testing.T) {
	tx := fixtureTx(t)
	r := newRepository(tx)
	b6, b8 := kenh(t, readKhoang(t, r, "2186-03-06", "2186-03-06")), kenh(t, readKhoang(t, r, "2186-03-08", "2186-03-08"))
	runFixture(t, tx, revenueFixture)
	a6, a8 := kenh(t, readKhoang(t, r, "2186-03-06", "2186-03-06")), kenh(t, readKhoang(t, r, "2186-03-08", "2186-03-08"))
	if a6["pickup"]-b6["pickup"] != 11000 || a8["pickup"]-b8["pickup"] != -2500 {
		t.Fatalf("pickup: ngày bán +11000, ngày hoàn -2500; có %+v→%+v và %+v→%+v", b6, a6, b8, a8)
	}
}

// Món bán chạy của khoảng một ngày trùng tổng kết một ngày; kỳ rỗng trả 0 và [] (không null).
func TestQC14_MonBanChayKhoangVaKyRong(t *testing.T) {
	tx := fixtureTx(t)
	runFixture(t, tx, revenueFixture)
	runFixture(t, tx, bestStaffFixture)
	r := newRepository(tx)
	// Kỳ thêm cờ suất (TQ3-09); phần còn lại phải bằng từng dòng.
	banChay := readKhoang(t, r, "2186-05-01", "2186-05-01").BestSellers
	got := BestSellers{Combos: banChay.Combos}
	for _, mon := range banChay.Items {
		got.Items = append(got.Items, mon.Item)
	}
	if want := readSummary(t, tx, "2186-05-01").BestSellers; !reflect.DeepEqual(got, want) {
		t.Fatalf("món bán chạy một ngày lệch: %+v / %+v", got, want)
	}
	empty := readKhoang(t, r, "2190-01-01", "2190-01-31")
	if empty.Revenue.TotalVnd != 0 || empty.OrderCount != 0 {
		t.Fatalf("kỳ rỗng phải 0: %+v", empty)
	}
	for _, g := range kenh(t, empty) {
		if g != 0 {
			t.Fatalf("kỳ rỗng: nhóm kênh phải 0: %+v", empty.ByChannel)
		}
	}
	raw, err := json.Marshal(empty)
	if err != nil {
		t.Fatal(err)
	}
	var m struct {
		BestSellers struct {
			Items  json.RawMessage `json:"items"`
			Combos json.RawMessage `json:"combos"`
		} `json:"best_sellers"`
		OrderCount *int64           `json:"order_count"`
		ByChannel  []map[string]any `json:"by_channel"`
	}
	if err = json.Unmarshal(raw, &m); err != nil {
		t.Fatal(err)
	}
	if string(m.BestSellers.Items) != "[]" || string(m.BestSellers.Combos) != "[]" || m.OrderCount == nil {
		t.Fatalf("kỳ rỗng phải trả [] và order_count: %s", raw)
	}
	for _, g := range m.ByChannel {
		if _, ok := g["group_code"]; !ok {
			t.Fatalf("by_channel thiếu group_code: %s", raw)
		}
		if _, ok := g["total_vnd"]; !ok {
			t.Fatalf("by_channel thiếu total_vnd: %s", raw)
		}
	}
}
