package tongquan

import (
	_ "embed"
	"encoding/json"
	"reflect"
	"sort"
	"testing"
	"time"
)

// QR-02 (ADR-153 điểm 1): Claude viết trước khi giao; Codex làm cho xanh, KHÔNG sửa kỳ vọng.
// PhienTheoDoi thêm trường `rounds` (JSON). Test đọc qua JSON để không ràng tên kiểu Go; Codex tự đặt tên, ví dụ:
//
//	Rounds []LuotGoi `json:"rounds"` // mảng rỗng là [] chứ không null
//	type LuotGoi struct {
//		RoundNo   int             `json:"round_no"`   // 1, 2, 3… theo created_at rồi id đơn, tăng dần
//		CreatedAt time.Time       `json:"created_at"`
//		Status    string          `json:"status"`     // awaiting_counter | in_kitchen | kitchen_done
//		Lines     json.RawMessage `json:"lines"`      // PriceLine[] của đơn, cùng nguồn với lines / pending_lines
//		TotalVnd  int64           `json:"total_vnd"`  // tổng line_total_vnd các dòng của lượt
//	}

//go:embed testdata/theo_doi_luot.sql
var theoDoiLuotFixture string

type luotWire struct {
	RoundNo   int             `json:"round_no"`
	CreatedAt time.Time       `json:"created_at"`
	Status    string          `json:"status"`
	Lines     json.RawMessage `json:"lines"`
	TotalVnd  int64           `json:"total_vnd"`
}

type phienWire struct {
	Lines         json.RawMessage `json:"lines"`
	LinesTotalVnd int64           `json:"lines_total_vnd"`
	PendingLines  json.RawMessage `json:"pending_lines"`
	Rounds        json.RawMessage `json:"rounds"`
}

func luotDung(t *testing.T) theoDoiCanh {
	t.Helper()
	c := theoDoiDung(t)
	if _, err := c.tx.Exec(c.ctx, theoDoiLuotFixture); err != nil {
		t.Fatal(err)
	}
	return c
}

func docLuot(t *testing.T, c theoDoiCanh, code string) (phienWire, []luotWire) {
	t.Helper()
	raw, err := json.Marshal(c.doc(t, code))
	if err != nil {
		t.Fatal(err)
	}
	var wire struct {
		Session *phienWire `json:"session"`
	}
	if err := json.Unmarshal(raw, &wire); err != nil {
		t.Fatal(err)
	}
	if wire.Session == nil {
		t.Fatalf("%s: phải có session: %s", code, raw)
	}
	if s := string(wire.Session.Rounds); s == "" || s == "null" {
		t.Fatalf("%s: thiếu mảng rounds (rỗng phải là []): %s", code, raw)
	}
	var ds []luotWire
	if err := json.Unmarshal(wire.Session.Rounds, &ds); err != nil {
		t.Fatalf("%s: rounds không đúng hình: %v", code, err)
	}
	// Mỗi lượt đúng sáu khoá (items từ VDB-07) — không lộ id đơn, người hay bàn.
	var tho []map[string]json.RawMessage
	_ = json.Unmarshal(wire.Session.Rounds, &tho)
	for _, m := range tho {
		keys := make([]string, 0, len(m))
		for k := range m {
			keys = append(keys, k)
		}
		sort.Strings(keys)
		if !reflect.DeepEqual(keys, []string{"created_at", "items", "lines", "round_no", "status", "total_vnd"}) {
			t.Fatalf("%s: một lượt phải có đúng sáu khoá created_at, items, lines, round_no, status, total_vnd; có %v", code, keys)
		}
	}
	return *wire.Session, ds
}

func tongDong(t *testing.T, raw json.RawMessage) int64 {
	t.Helper()
	var n int64
	for _, d := range dongJSON(t, raw) {
		n += int64(d["line_total_vnd"].(float64))
	}
	return n
}

func noiDong(t *testing.T, ds []luotWire, choDuyet bool) []map[string]any {
	t.Helper()
	out := []map[string]any{}
	for _, d := range ds {
		if (d.Status == "awaiting_counter") == choDuyet {
			out = append(out, dongJSON(t, d.Lines)...)
		}
	}
	return out
}

// Bàn G: ba lượt theo thứ tự, đơn huỷ không hiện, trạng thái suy từ duyệt và việc trạm, tiền mỗi lượt.
func TestI002_TheoDoiLuotCuaBan(t *testing.T) {
	c := luotDung(t)
	s, ds := docLuot(t, c, "test-qr02-G")
	if len(ds) != 3 {
		t.Fatalf("bàn G muốn 3 lượt (đơn huỷ không tính); có %d: %s", len(ds), s.Rounds)
	}
	muon := []struct {
		no     int
		status string
		ten    string
		sl     float64
	}{
		{1, "kitchen_done", "test-t225-item", 1},
		{2, "in_kitchen", "test-t225-item", 1},
		{3, "awaiting_counter", "test-qr02-cho", 3},
	}
	for i, m := range muon {
		d := ds[i]
		if d.RoundNo != m.no || d.Status != m.status {
			t.Fatalf("lượt %d: muốn round_no %d, status %s; có %d, %s", i, m.no, m.status, d.RoundNo, d.Status)
		}
		dong := dongJSON(t, d.Lines)
		if len(dong) != 1 || dong[0]["item_name"] != m.ten || dong[0]["quantity"] != m.sl {
			t.Fatalf("lượt %d: muốn một dòng %s ×%v; có %s", m.no, m.ten, m.sl, d.Lines)
		}
		if d.TotalVnd != tongDong(t, d.Lines) {
			t.Fatalf("lượt %d: total_vnd %d khác tổng line_total_vnd %d", m.no, d.TotalVnd, tongDong(t, d.Lines))
		}
		if i > 0 && !ds[i-1].CreatedAt.Before(d.CreatedAt) {
			t.Fatalf("lượt %d phải tạo sau lượt %d", m.no, ds[i-1].RoundNo)
		}
	}
	if ds[0].TotalVnd == 0 || ds[1].TotalVnd == 0 || ds[2].TotalVnd == 0 {
		t.Fatalf("mỗi lượt phải có tiền khác 0: %s", s.Rounds)
	}
}

// Phép kiểm của ADR-153 điểm 1 trên mọi bàn của fixture: lượt đã duyệt cộng ra lines_total_vnd và nối ra lines;
// lượt chờ duyệt nối ra pending_lines. Hai trường phẳng không đổi.
func TestI002_TheoDoiLuotKhopTruongPhang(t *testing.T) {
	c := luotDung(t)
	for _, code := range []string{"test-t372-A", "test-t372-B1", "test-t372-F", "test-qr02-G"} {
		s, ds := docLuot(t, c, code)
		var daDuyet int64
		for i, d := range ds {
			if d.RoundNo != i+1 {
				t.Fatalf("%s: round_no phải là 1..n liên tiếp; lượt %d có %d", code, i, d.RoundNo)
			}
			switch d.Status {
			case "awaiting_counter":
			case "in_kitchen", "kitchen_done":
				daDuyet += d.TotalVnd
			default:
				t.Fatalf("%s: status lạ %q", code, d.Status)
			}
		}
		if daDuyet != s.LinesTotalVnd {
			t.Fatalf("%s: tổng tiền lượt đã duyệt %d khác lines_total_vnd %d", code, daDuyet, s.LinesTotalVnd)
		}
		if got, want := noiDong(t, ds, false), dongJSON(t, s.Lines); !reflect.DeepEqual(got, want) {
			t.Fatalf("%s: nối lines của lượt đã duyệt khác lines\n có  %v\n muốn %v", code, got, want)
		}
		if got, want := noiDong(t, ds, true), dongJSON(t, s.PendingLines); !reflect.DeepEqual(got, want) {
			t.Fatalf("%s: nối lines của lượt chờ duyệt khác pending_lines\n có  %v\n muốn %v", code, got, want)
		}
	}
	// Bàn F chỉ có một đơn chờ duyệt: đúng một lượt awaiting_counter.
	if _, ds := docLuot(t, c, "test-t372-F"); len(ds) != 1 || ds[0].Status != "awaiting_counter" {
		t.Fatalf("bàn F muốn một lượt awaiting_counter; có %+v", ds)
	}
	// Bàn C phiên mở chưa có đơn: rounds là [].
	if s, _ := docLuot(t, c, "test-t372-C"); string(s.Rounds) != "[]" {
		t.Fatalf("bàn C muốn rounds [], có %s", s.Rounds)
	}
}
