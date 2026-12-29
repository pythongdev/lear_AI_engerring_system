package nhanvien_test

import (
	"encoding/json"
	"strconv"
	"sync"
	"testing"

	"banhcuon/be/internal/nhanvien"
)

// TKY-22 (ADR-187 điểm 8): sổ ai làm được trạm nào, chủ quán tick, bỏ tick có vết.
func TestQC14_TKY22_HinhTramTruocQuyenVaDatabase(t *testing.T) {
	nvShapeBeforeAuth(t, []struct{ method, path, body, field string }{
		{"PUT", "/people/0/stations/quay", `{"can_do":true}`, "person_id"},
		{"PUT", "/people/1/stations/bep", `{"can_do":true}`, "station_code"},
		{"PUT", "/people/1/stations/quay", `{}`, "can_do"},
		{"PUT", "/people/1/stations/quay", `{"can_do":null}`, "can_do"},
	})
}

func TestI018_TKY22_TickTramMotDauMoiNguoiCoVet(t *testing.T) {
	e := nvSetup(t, "tky22")
	duong := func(id int64, tram string) string {
		return "/people/" + strconv.FormatInt(id, 10) + "/stations/" + tram
	}
	ghi := func(id int64, tram, than string) nhanvien.StaffStations {
		t.Helper()
		w := e.call(e.chu, "PUT", duong(id, tram), than)
		if w.Code != 200 {
			t.Fatalf("%s %s: %d %s", tram, than, w.Code, w.Body.String())
		}
		nvObject(t, w.Body.Bytes(), "person_id", "display_name", "station_codes")
		var out nhanvien.StaffStations
		if err := json.Unmarshal(w.Body.Bytes(), &out); err != nil {
			t.Fatal(err)
		}
		return out
	}
	so := func(sql string) (n int64) {
		t.Helper()
		if err := e.owner.QueryRow(e.ctx, sql, e.worker).Scan(&n); err != nil {
			t.Fatal(err)
		}
		return n
	}
	for _, x := range []struct {
		nguoi  int64
		status int
		code   string
	}{{0, 401, "unauthenticated"}, {e.worker, 403, "owner_only"}} {
		nvFailure(t, e.call(x.nguoi, "GET", "/staff-stations", ""), x.status, x.code, "")
		nvFailure(t, e.call(x.nguoi, "PUT", duong(e.worker, "quay"), `{"can_do":true}`), x.status, x.code, "")
	}
	nvFailure(t, e.call(e.chu, "PUT", duong(9_000_000_000, "quay"), `{"can_do":true}`), 404, "person_not_found", "")
	nvFailure(t, e.call(e.chu, "PUT", duong(e.chu, "quay"), `{"can_do":true}`), 400, "invalid_request", "person_id")

	// Tám lần bấm cùng lúc vẫn một dấu; bấm lại thứ đang có không ra dòng, không ra vết.
	var cho sync.WaitGroup
	for range 8 {
		cho.Go(func() { e.call(e.chu, "PUT", duong(e.worker, "gap_banh"), `{"can_do":true}`) })
	}
	cho.Wait()
	if x := ghi(e.worker, "quay", `{"can_do":true}`); len(x.StationCodes) != 2 || x.StationCodes[0] != "quay" || x.StationCodes[1] != "gap_banh" {
		t.Fatalf("thứ tự trạm: %+v", x)
	}
	ghi(e.worker, "canh", `{"can_do":false}`)
	const dong, vet = `SELECT count(*) FROM shop.station_skill WHERE worker_person_id = $1`, `SELECT count(*) FROM shop.record_revision r JOIN shop.station_skill s ON s.id = r.target_row WHERE r.target_table_code = 'station_skill' AND s.worker_person_id = $1`
	if so(dong) != 2 || so(vet) != 0 {
		t.Fatalf("sau khi tick: %d dòng, %d vết", so(dong), so(vet))
	}
	if x := ghi(e.worker, "gap_banh", `{"can_do":false}`); len(x.StationCodes) != 1 {
		t.Fatalf("bỏ tick: %+v", x)
	}
	ghi(e.worker, "gap_banh", `{"can_do":false}`)
	ghi(e.worker, "gap_banh", `{"can_do":true}`)
	if so(dong) != 3 || so(vet) != 1 {
		t.Fatalf("bỏ rồi tick lại: %d dòng, %d vết", so(dong), so(vet))
	}

	w := e.call(e.chu, "GET", "/staff-stations", "")
	var ds struct {
		StationCodes []string                 `json:"station_codes"`
		Staff        []nhanvien.StaffStations `json:"staff"`
	}
	if err := json.Unmarshal(w.Body.Bytes(), &ds); err != nil || w.Code != 200 || len(ds.StationCodes) != 5 {
		t.Fatalf("%v %d %s", err, w.Code, w.Body.String())
	}
	co := map[int64]int{}
	for _, x := range ds.Staff {
		if x.StationCodes == nil {
			t.Fatal("chưa tick trạm nào phải là [], không null")
		}
		co[x.PersonID] = len(x.StationCodes)
	}
	if n, thay := co[e.worker2]; co[e.worker] != 2 || !thay || n != 0 {
		t.Fatalf("danh sách: %v", co)
	}
	if _, thay := co[e.chu]; thay {
		t.Fatal("chủ quán không ở trong sổ của người làm")
	}
}
