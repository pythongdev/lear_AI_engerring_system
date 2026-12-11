package tongquan

import (
	"encoding/json"
	"reflect"
	"slices"
	"testing"
)

// VH-24 (Claude viết trước khi làm, 2026-12-11): mỗi mục serve_history mang options — tên lựa chọn đã chụp
// (order_line_option) của các dòng đơn trong mục, cùng nguồn và cùng thứ tự với items[].options của thứ cùng thành phần và
// cùng tập nhân. Mục không nhận nhân (filling_option_ids rỗng) có options = []. Fixture T-225: bàn A có hai mục gấp bánh
// cùng mốc, cùng người nhưng khác tập nhân ({thịt, nhiều} và {thịt}) — mỗi mục chỉ nhận tên của tập mình.
func TestI009_BangVanHanhLichSuCoTenLuaChon(t *testing.T) {
	_, _, _, b, _, _ := bangFixture(t)
	a := phienCuaBan(t, b, "test-t225-A")
	var banA, khongNhan int
	for _, h := range b.ServeHistory {
		if h.Options == nil {
			t.Fatalf("mục lịch sử %+v: options phải là mảng, không null", h)
		}
		if len(h.FillingOptionIDs) == 0 {
			if len(h.Options) != 0 {
				t.Fatalf("mục không nhận nhân %s/%s có options %+v, muốn []", h.TableLabel, h.ComponentName, h.Options)
			}
			khongNhan++
			continue
		}
		if h.TableLabel != "test-t225-A" {
			continue
		}
		banA++
		var muon []LuaChonChup
		for _, i := range a.Items {
			if reflect.DeepEqual(i.MenuComponentID, h.MenuComponentID) && slices.Equal(i.FillingOptionIDs, h.FillingOptionIDs) {
				muon = i.Options
			}
		}
		if len(muon) != len(h.FillingOptionIDs) {
			t.Fatalf("thứ của bàn A cùng tập nhân %v phải có %d lựa chọn, có %+v", h.FillingOptionIDs, len(h.FillingOptionIDs), muon)
		}
		if !reflect.DeepEqual(h.Options, muon) {
			t.Fatalf("mục %s/%v: options %+v, muốn như items[].options %+v", h.StationCode, h.FillingOptionIDs, h.Options, muon)
		}
	}
	if banA != 2 || khongNhan < 2 {
		t.Fatalf("fixture phải có 2 mục gấp bánh có nhân ở bàn A và ≥2 mục canh, có %d và %d: %+v", banA, khongNhan, b.ServeHistory)
	}
	raw, err := json.Marshal(b.ServeHistory[0])
	if err != nil {
		t.Fatal(err)
	}
	var wire map[string]json.RawMessage
	if err := json.Unmarshal(raw, &wire); err != nil {
		t.Fatal(err)
	}
	if v, ok := wire["options"]; !ok || v[0] != '[' {
		t.Fatalf("JSON mục lịch sử phải có khoá options là mảng: %s", raw)
	}
}
