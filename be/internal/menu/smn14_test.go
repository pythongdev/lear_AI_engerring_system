package menu_test

// SMN-14 — ADR-190 điểm 8: món mới chờ soát rồi mới bán (I-032, I-018).

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"

	"banhcuon/be/internal/gia"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/testhelper"
	"github.com/gin-gonic/gin"
)

func (k khung) batDauBan(t *testing.T, chu, mon int64) {
	t.Helper()
	if r := k.goi(t, "POST", fmt.Sprintf("/menu-items/%d/resumption", mon), chu, map[string]any{}); r.status != http.StatusOK {
		t.Fatalf("bắt đầu bán: %v", r)
	}
}

func TestI032_MonMoiChuaBanRoiMoiBan(t *testing.T) {
	k := dung(t)
	n := k.nenNhan(t)
	dungLai := map[string]any{"menu_component_id": n.banh, "quantity": 2}
	r := k.goi(t, "POST", "/menu-items", n.chu, n.than(n.ten, dungLai, n.luong, n.nhan))
	if r.status != 201 {
		t.Fatalf("tạo: %v", r)
	}
	mon := int64(r.body["menu_item_id"].(float64))
	duong := fmt.Sprintf("/menu-items/%d/", mon)
	pool, err := postgres.Open(k.ctx, testhelper.AppDSN(t), testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	svc := gia.NewService(pool)
	coMon := func(chuaBan bool) (ra map[string]int64) {
		t.Helper()
		ket, err := svc.DocMenu(k.ctx)
		if chuaBan {
			ket, err = svc.DocChuaBan(k.ctx, n.chu)
		}
		if err != nil {
			t.Fatal(err)
		}
		raw, _ := json.Marshal(ket.Items)
		var items []struct {
			ID     int64 `json:"menu_item_id"`
			Prices []struct {
				IDs []int64 `json:"option_ids"`
				Gia int64   `json:"unit_price_vnd"`
			} `json:"prices"`
		}
		if err := json.Unmarshal(raw, &items); err != nil {
			t.Fatal(err)
		}
		for _, m := range items {
			if m.ID == mon {
				ra = map[string]int64{}
				for _, p := range m.Prices {
					ra[fmt.Sprint(p.IDs)] = p.Gia
				}
			}
		}
		return
	}
	dong := []gia.DongYeuCau{{MenuItemID: mon, Quantity: 1, OptionIDs: []int64{n.thit, n.nhieu}}}
	if coMon(false) != nil {
		t.Fatal("khách đã thấy món chưa bán")
	}
	if _, err := gia.Tinh(k.ctx, pool, dong); err == nil {
		t.Fatal("báo giá nhận món chưa bán")
	}
	soat := coMon(true)
	if len(soat) < 2 {
		t.Fatalf("chủ quán không soát được giá từng lựa chọn: %v", soat)
	}
	// Soạn tiếp được khi chưa bán: thêm thành phần, thứ mà món đã ngừng thì từ chối.
	them := map[string]any{"component": map[string]any{"name": n.ten + " hành", "base_price_vnd": 500, "takes_filling": false, "station_codes": []string{"quay"}}, "quantity": 1, "reason": "soạn"}
	if x := k.goi(t, "POST", duong+"components", n.chu, them); x.status != 201 {
		t.Fatalf("thêm thành phần cho món chưa bán: %v", x)
	}
	soat = coMon(true)

	// Bấm hai lần cùng lúc: một lần bán, một vết.
	vet := k.soVet(t)
	var wg sync.WaitGroup
	ma := make([]int, 2)
	for i := range ma {
		wg.Go(func() { ma[i] = k.goi(t, "POST", duong+"resumption", n.chu, map[string]any{}).status })
	}
	wg.Wait()
	if ma[0]+ma[1] != 200+409 || k.soVet(t) != vet+1 {
		t.Fatalf("bấm hai lần: %v, thêm %d vết", ma, k.soVet(t)-vet)
	}
	if x := k.id(t, `SELECT count(*) FROM shop.record_revision WHERE target_table_code='menu_item' AND target_row=$1 AND reason='Bắt đầu bán'`, mon); x != 1 {
		t.Fatalf("vết bắt đầu bán: %d", x)
	}
	if ban := coMon(false); fmt.Sprint(ban) != fmt.Sprint(soat) || coMon(true) != nil {
		t.Fatalf("giá khách thấy khác giá đã soát:\n%v\n%v", ban, soat)
	}
	// Đã từng bán rồi ngừng: không quay về chưa bán, bán lại phải có lý do, và lại khoá sửa thành phần.
	if x := k.goi(t, "POST", duong+"discontinuation", n.chu, map[string]any{"reason": "hết"}); x.status != 200 {
		t.Fatalf("ngừng: %v", x)
	}
	if coMon(true) != nil || k.id(t, `SELECT count(*) FROM shop.menu_item WHERE id=$1 AND first_sold_at IS NOT NULL`, mon) != 1 {
		t.Fatal("món đã bán quay về chưa bán")
	}
	tuChoi(t, k.goi(t, "POST", duong+"resumption", n.chu, map[string]any{}), 400, "invalid_request", "reason")
	tuChoi(t, k.goi(t, "POST", duong+"components", n.chu, them), 409, "menu_item_discontinued", "")
}

func TestI032_DocMonChuaBanChiChuQuan(t *testing.T) {
	k := dung(t)
	pool, err := postgres.Open(k.ctx, testhelper.AppDSN(t), testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	r := gin.New()
	gia.Routes(r, gia.NewService(pool))
	w := httptest.NewRecorder()
	r.ServeHTTP(w, httptest.NewRequest("GET", "/menu-drafts", nil))
	if w.Code != http.StatusUnauthorized {
		t.Fatalf("khách đọc được món chưa bán: %d", w.Code)
	}
	thuong := k.id(t, `SELECT min(id) FROM shop.person WHERE NOT is_owner`)
	if _, err := gia.NewService(pool).DocChuaBan(k.ctx, thuong); err == nil {
		t.Fatal("người làm đọc được món chưa bán")
	}
}
