// SMN-01 — ADR-190 điểm 2: món mới khai đủ trạm và nhóm lựa chọn trong một giao dịch; gắn thêm sau thì để vết. Viết trước khi sửa cửa.
// Đường đi hết từ thêm món tới bếp và tiền nằm ở be/internal/don/smn01_mon_moi_test.go, chỗ có đủ cửa đặt món và tính tiền.
package menu_test

import (
	"fmt"
	"slices"
	"sync"
	"testing"

	"banhcuon/be/internal/gia"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/testhelper"
)

func (k khung) tram(t *testing.T, tp int64, cac ...string) {
	t.Helper()
	for _, s := range cac {
		k.id(t, `INSERT INTO shop.menu_component_station(menu_component_id,station_code) VALUES ($1,$2) RETURNING id`, tp, s)
	}
}

// nenNhan: danh mục, thành phần bánh đang có (nhận nhân, hai trạm), nhóm Nhân (Chay mặc định, Thịt) và Lượng nhân chỉ hiện sau Thịt.
type nenNhan struct {
	chu, dm, banh, nhan, thit, luong, nhieu int64
	ten                                     string
}

func (k khung) nenNhan(t *testing.T) nenNhan {
	t.Helper()
	n := nenNhan{chu: k.nguoi(t, "chủ", true), ten: "test-" + t.Name()}
	n.dm = k.id(t, `INSERT INTO shop.menu_category(name,person_id) VALUES ($1,$2) RETURNING id`, t.Name(), n.chu)
	n.banh = k.id(t, `INSERT INTO shop.menu_component(name,base_price_vnd,takes_filling) VALUES ($1,3000,true) RETURNING id`, n.ten+" bánh")
	k.tram(t, n.banh, "trang_banh", "gap_banh")
	n.nhan = k.id(t, `INSERT INTO shop.option_group(name,chooses_filling) VALUES ($1,true) RETURNING id`, n.ten+" nhân")
	k.id(t, `INSERT INTO shop.menu_option(option_group_id,name,surcharge_vnd,is_default) VALUES ($1,'chay',0,true) RETURNING id`, n.nhan)
	n.thit = k.id(t, `INSERT INTO shop.menu_option(option_group_id,name,surcharge_vnd) VALUES ($1,'thịt',1000) RETURNING id`, n.nhan)
	n.luong = k.id(t, `INSERT INTO shop.option_group(name) VALUES ($1) RETURNING id`, n.ten+" lượng")
	k.id(t, `INSERT INTO shop.menu_option(option_group_id,name,surcharge_vnd,is_default) VALUES ($1,'thường',0,true) RETURNING id`, n.luong)
	n.nhieu = k.id(t, `INSERT INTO shop.menu_option(option_group_id,name,surcharge_vnd) VALUES ($1,'nhiều',1000) RETURNING id`, n.luong)
	k.id(t, `INSERT INTO shop.option_group_prerequisite(option_group_id,menu_option_id) VALUES ($1,$2) RETURNING id`, n.luong, n.thit)
	return n
}

func (n nenNhan) than(ten string, tp any, nhom ...int64) map[string]any {
	b := map[string]any{"name": ten, "menu_category_id": n.dm, "components": []any{tp}}
	if nhom != nil {
		b["option_group_ids"] = nhom
	}
	return b
}

func (k khung) khongMon(t *testing.T, ten string) {
	t.Helper()
	if x := k.id(t, `SELECT count(*) FROM shop.menu_item WHERE name=$1`, ten); x != 0 {
		t.Fatalf("bị từ chối mà món %q vẫn được tạo", ten)
	}
}

func TestI010_MonNhanNhanPhaiCoNhom(t *testing.T) {
	k := dung(t)
	n := k.nenNhan(t)
	dungLai := map[string]any{"menu_component_id": n.banh, "quantity": 2}
	moi := map[string]any{"name": n.ten + " tôm", "base_price_vnd": 5000, "quantity": 1, "takes_filling": true, "station_codes": []string{"trang_banh"}}
	tuChoi(t, k.goi(t, "POST", "/menu-items", n.chu, n.than(n.ten, dungLai)), 400, "invalid_request", "option_group_ids")
	tuChoi(t, k.goi(t, "POST", "/menu-items", n.chu, n.than(n.ten, moi)), 400, "invalid_request", "option_group_ids")
	// Lượng nhân mà thiếu Nhân thì không bao giờ hiện.
	tuChoi(t, k.goi(t, "POST", "/menu-items", n.chu, n.than(n.ten, dungLai, n.luong)), 400, "invalid_request", "option_group_ids")
	tuChoi(t, k.goi(t, "POST", "/menu-items", n.chu, n.than(n.ten, dungLai, n.nhan, 9000000000)), 400, "invalid_request", "option_group_ids")
	k.khongMon(t, n.ten)
	if x := k.id(t, `SELECT count(*) FROM shop.menu_component WHERE name=$1`, n.ten+" tôm"); x != 0 {
		t.Fatal("thành phần mồ côi")
	}

	vet := k.soVet(t)
	r := k.goi(t, "POST", "/menu-items", n.chu, n.than(n.ten, dungLai, n.luong, n.nhan))
	if r.status != 201 {
		t.Fatalf("tạo: %v", r)
	}
	mon := int64(r.body["menu_item_id"].(float64))
	if k.soVet(t) != vet {
		t.Fatal("khai lúc tạo không phải lần sửa, không được sinh vết")
	}
	// A3: giá gốc của thành phần dùng lại, không thành phần trùng tên; khách chọn được nhân.
	if x := k.id(t, `SELECT count(*) FROM shop.menu_component WHERE name=$1`, n.ten+" bánh"); x != 1 {
		t.Fatalf("thành phần trùng tên: %d", x)
	}
	pool, err := postgres.Open(k.ctx, testhelper.AppDSN(t), testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	k.batDauBan(t, n.chu, mon)
	q, err := gia.Tinh(k.ctx, pool, []gia.DongYeuCau{{MenuItemID: mon, Quantity: 1, OptionIDs: []int64{n.thit, n.nhieu}}})
	if err != nil || q.TotalVnd != 2*(3000+1000+1000) {
		t.Fatalf("giá món dùng lại bánh, nhân thịt nhiều: %v %v", q.TotalVnd, err)
	}
}

func TestI004_DungLaiThanhPhanChuaTramBiTuChoi(t *testing.T) {
	k := dung(t)
	n := k.nenNhan(t)
	tp := k.id(t, `INSERT INTO shop.menu_component(name,base_price_vnd,takes_filling) VALUES ($1,1000,false) RETURNING id`, n.ten+" chưa trạm")
	than := n.than(n.ten, map[string]any{"menu_component_id": tp, "quantity": 1})
	tuChoi(t, k.goi(t, "POST", "/menu-items", n.chu, than), 400, "invalid_request", "components[0].menu_component_id")
	tuChoi(t, k.goi(t, "POST", "/menu-items", n.chu, n.than(n.ten, map[string]any{"menu_component_id": 9000000000, "quantity": 1})), 404, "menu_component_not_found", "")
	k.khongMon(t, n.ten)
	r := k.goi(t, "POST", fmt.Sprintf("/menu-components/%d/stations", tp), n.chu, map[string]any{"station_codes": []string{"gap_banh"}, "reason": "quên"})
	if r.status != 201 {
		t.Fatal(r)
	}
	if r = k.goi(t, "POST", "/menu-items", n.chu, than); r.status != 201 {
		t.Fatalf("đã có trạm mà vẫn từ chối: %v", r)
	}
}

func TestI018_GanTramGanNhomDeVet(t *testing.T) {
	k := dung(t)
	n := k.nenNhan(t)
	thuong := k.nguoi(t, "thường", false)
	k.vaoQuay(t, thuong)
	mon := k.id(t, `INSERT INTO shop.menu_item(name) VALUES ($1) RETURNING id`, n.ten)
	tp := k.id(t, `INSERT INTO shop.menu_component(name,base_price_vnd,takes_filling) VALUES ($1,1000,true) RETURNING id`, n.ten+" cũ")
	k.id(t, `INSERT INTO shop.menu_item_component(menu_item_id,menu_component_id,quantity) VALUES ($1,$2,1) RETURNING id`, mon, tp)
	pTram, pNhom := fmt.Sprintf("/menu-components/%d/stations", tp), fmt.Sprintf("/menu-items/%d/option-groups", mon)
	bTram := map[string]any{"station_codes": []string{"trang_banh", "gap_banh"}, "reason": " gắn trạm "}
	bNhom := map[string]any{"option_group_ids": []int64{n.nhan, n.luong}, "reason": " gắn nhóm "}
	for _, c := range []struct {
		path string
		body map[string]any
	}{{pTram, bTram}, {pNhom, bNhom}} {
		tuChoi(t, k.goi(t, "POST", c.path, 0, c.body), 401, "unauthenticated", "")
		tuChoi(t, k.goi(t, "POST", c.path, thuong, c.body), 403, "owner_only", "")
	}
	tuChoi(t, k.goi(t, "POST", "/menu-components/9000000000/stations", n.chu, bTram), 404, "menu_component_not_found", "")
	tuChoi(t, k.goi(t, "POST", "/menu-items/9000000000/option-groups", n.chu, bNhom), 404, "menu_item_not_found", "")
	tuChoi(t, k.goi(t, "POST", pNhom, n.chu, map[string]any{"option_group_ids": []int64{n.luong}, "reason": "x"}), 400, "invalid_request", "option_group_ids")

	r := k.goi(t, "POST", pTram, n.chu, bTram)
	if r.status != 201 || fmt.Sprint(r.body["station_codes"]) != "[trang_banh gap_banh]" {
		t.Fatalf("gắn trạm: %v", r)
	}
	r = k.goi(t, "POST", pNhom, n.chu, bNhom)
	if r.status != 201 || len(r.body["option_group_ids"].([]any)) != 2 {
		t.Fatalf("gắn nhóm: %v", r)
	}
	for _, v := range []struct {
		bang, con, lyDo string
		dong            int64
	}{{"menu_component", "menu_component_station", "gắn trạm", tp}, {"menu_item", "menu_item_option_group", "gắn nhóm", mon}} {
		if x := k.id(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code=$1 AND target_row=$2 AND reason=$3 AND person_id=$4
			AND jsonb_array_length(after_image->$5) = jsonb_array_length(before_image->$5) + 1`, v.bang, v.dong, v.lyDo, n.chu, v.con); x != 2 {
			t.Fatalf("%s: %d vết, muốn 2", v.con, x)
		}
	}
	// Gửi lại: từ chối cả lượt, không ghi thêm.
	vet := k.soVet(t)
	tuChoi(t, k.goi(t, "POST", pTram, n.chu, map[string]any{"station_codes": []string{"canh", "gap_banh"}, "reason": "x"}), 409, "menu_component_station_conflict", "")
	tuChoi(t, k.goi(t, "POST", pNhom, n.chu, bNhom), 409, "menu_item_option_group_conflict", "")
	if x := k.id(t, `SELECT count(*) FROM shop.menu_component_station WHERE menu_component_id=$1`, tp); x != 2 || k.soVet(t) != vet {
		t.Fatalf("gửi lại vẫn ghi: %d trạm", x)
	}
	// Gắn riêng Lượng nhân cho món đã có Nhân thì được: điều kiện xét trên cả nhóm món đang mang.
	mon2 := k.id(t, `INSERT INTO shop.menu_item(name) VALUES ($1) RETURNING id`, n.ten+" hai")
	k.id(t, `INSERT INTO shop.menu_item_component(menu_item_id,menu_component_id,quantity) VALUES ($1,$2,1) RETURNING id`, mon2, n.banh)
	k.id(t, `INSERT INTO shop.menu_item_option_group(menu_item_id,option_group_id) VALUES ($1,$2) RETURNING id`, mon2, n.nhan)
	if r = k.goi(t, "POST", fmt.Sprintf("/menu-items/%d/option-groups", mon2), n.chu, map[string]any{"option_group_ids": []int64{n.luong}, "reason": "x"}); r.status != 201 {
		t.Fatal(r)
	}
}

func TestI018_HaiNguoiCungGan(t *testing.T) {
	k := dung(t)
	n := k.nenNhan(t)
	tp := k.id(t, `INSERT INTO shop.menu_component(name,base_price_vnd,takes_filling) VALUES ($1,1000,false) RETURNING id`, n.ten+" cũ")
	mon := k.id(t, `INSERT INTO shop.menu_item(name) VALUES ($1) RETURNING id`, n.ten)
	k.id(t, `INSERT INTO shop.menu_item_component(menu_item_id,menu_component_id,quantity) VALUES ($1,$2,1) RETURNING id`, mon, n.banh)
	for _, c := range []struct {
		path string
		body map[string]any
	}{
		{fmt.Sprintf("/menu-components/%d/stations", tp), map[string]any{"station_codes": []string{"canh"}, "reason": "x"}},
		{fmt.Sprintf("/menu-items/%d/option-groups", mon), map[string]any{"option_group_ids": []int64{n.nhan}, "reason": "x"}},
		{"/menu-items", n.than(n.ten+" mới", map[string]any{"menu_component_id": n.banh, "quantity": 1}, n.nhan)},
	} {
		ma := make([]int, 2)
		var wg sync.WaitGroup
		for i := range ma {
			wg.Go(func() { ma[i] = k.goi(t, "POST", c.path, n.chu, c.body).status })
		}
		wg.Wait()
		slices.Sort(ma)
		if ma[0] != 201 || ma[1] != 409 {
			t.Fatalf("%s: hai người bấm cùng lúc ⇒ %v, muốn một 201 một 409", c.path, ma)
		}
	}
}

// Món đang bán chưa mang nhóm nào mà nhận thêm phần có nhân thì khách không có chỗ chọn, quán thu giá chay. Gắn nhóm trước rồi mới thêm.
func TestI010_ThemPhanNhanNhanVaoMonChuaCoNhom(t *testing.T) {
	k := dung(t)
	n := k.nenNhan(t)
	r := k.goi(t, "POST", "/menu-items", n.chu, n.than(n.ten, map[string]any{"name": n.ten + " giò", "base_price_vnd": 9000, "quantity": 1, "takes_filling": false, "station_codes": []string{"quay"}}))
	if r.status != 201 {
		t.Fatalf("tạo: %v", r)
	}
	mon := int64(r.body["menu_item_id"].(float64))
	path := fmt.Sprintf("/menu-items/%d", mon)
	coSan := map[string]any{"menu_component_id": n.banh, "quantity": 1, "reason": "thêm bánh"}
	moi := map[string]any{"quantity": 1, "reason": "thêm bánh", "component": map[string]any{"name": n.ten + " tôm", "base_price_vnd": 5000, "takes_filling": true, "station_codes": []string{"trang_banh"}}}
	tuChoi(t, k.goi(t, "POST", path+"/components", n.chu, coSan), 400, "invalid_request", "menu_component_id")
	tuChoi(t, k.goi(t, "POST", path+"/components", n.chu, moi), 400, "invalid_request", "component.takes_filling")
	if x := k.id(t, `SELECT count(*) FROM shop.menu_item_component WHERE menu_item_id=$1`, mon); x != 1 {
		t.Fatalf("bị từ chối mà món có %d thành phần", x)
	}
	if r = k.goi(t, "POST", path+"/option-groups", n.chu, map[string]any{"option_group_ids": []int64{n.nhan}, "reason": "cho chọn nhân"}); r.status != 201 {
		t.Fatalf("gắn nhóm: %v", r)
	}
	if r = k.goi(t, "POST", path+"/components", n.chu, coSan); r.status != 201 {
		t.Fatalf("có nhóm rồi thì thêm được: %v", r)
	}
}
