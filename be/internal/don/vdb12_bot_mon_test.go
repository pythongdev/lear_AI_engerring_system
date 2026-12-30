// VDB-12 (ADR-191 · I-002, I-004, I-009, I-018, I-020): bớt một món và đánh dấu gói mang về sau khi đã gọi.
package don_test

import (
	"fmt"
	"net/http"
	"slices"
	"strings"
	"sync"
	"testing"
)

type muonBot struct{ dong, so, thay int64 }

func thanBot(dau, lyDo string, daRa bool, ds ...muonBot) map[string]any {
	lines := []map[string]any{}
	for _, d := range ds {
		lines = append(lines, map[string]any{"order_line_id": d.dong, "quantity": d.so, "expected_quantity": d.thay})
	}
	return map[string]any{"submission_code": dau, "reason": lyDo, "includes_served": daRa, "lines": lines}
}

func (c canh) botMon(t *testing.T, nguoi, phien int64, daRa bool, ds ...muonBot) traLoi {
	t.Helper()
	return c.post(t, fmt.Sprintf("/table-sessions/%d/order-line-cuts", phien), nguoi, thanBot(dauLanGui(t), "Khách đổi ý", daRa, ds...))
}

func (c canh) mangVe(t *testing.T, nguoi, dong int64, mang any) traLoi {
	t.Helper()
	st, out := c.goi(t, "PUT", fmt.Sprintf("/order-lines/%d/takeaway", dong), nguoi, map[string]any{"is_takeaway": mang})
	return traLoi{st, out}
}

// baSuat: một bàn gọi ba suất món một thành phần, giá 1000, làm ở quầy. Trả bàn, phiên, đơn, dòng và ba việc.
func (c canh) baSuat(t *testing.T, ten string) (ban, phien, don, dong int64, viec []int64) {
	t.Helper()
	id := c.docSo(t, "SELECT coalesce((SELECT id FROM shop.menu_item WHERE name=$1), 0)", t.Name()+" món")
	l := map[string]any{"menu_item_id": id, "option_ids": []int64{}, "is_takeaway": false}
	if id == 0 {
		l = c.monThuSuat(t, 1000, true)
	}
	l["quantity"] = 3
	ban = c.banMoi(t, ten)
	r := c.datHo(t, c.quay, ban, dauLanGui(t), l)
	canDat(t, r, http.StatusCreated)
	phien, don = r.so(t, "table_session_id"), r.so(t, "sales_order_id")
	return ban, phien, don, c.dongGoc(t, don), c.viecMon(t, don)
}

func (c canh) dongGoc(t *testing.T, don int64) int64 {
	t.Helper()
	return c.docSo(t, "SELECT id FROM shop.order_line WHERE sales_order_id=$1 AND parent_order_line_id IS NULL", don)
}

// viecMon: việc của món, không kể nước chấm.
func (c canh) viecMon(t *testing.T, don int64) []int64 {
	t.Helper()
	out := []int64{}
	for i := int64(0); i < c.docSo(t, "SELECT count(*) FROM shop.station_job WHERE sales_order_id=$1 AND order_line_id IS NOT NULL", don); i++ {
		out = append(out, c.docSo(t, "SELECT id FROM shop.station_job WHERE sales_order_id=$1 AND order_line_id IS NOT NULL ORDER BY id OFFSET $2 LIMIT 1", don, i))
	}
	return out
}

// demViec: số việc món của đơn theo trạng thái, dạng "pending=2 cancelled=1" xếp theo tên.
func (c canh) demViec(t *testing.T, don int64) string {
	t.Helper()
	return c.docChu(t, `SELECT coalesce(string_agg(status||'='||n, ' ' ORDER BY status), '') FROM (
	 SELECT status, count(*) n FROM shop.station_job WHERE sales_order_id=$1 AND order_line_id IS NOT NULL GROUP BY status) x`, don)
}

func (c canh) phienTrenBang(t *testing.T, phien int64) map[string]any {
	t.Helper()
	st, out := c.goi(t, "GET", "/service-board", c.quay, nil)
	if st != http.StatusOK {
		t.Fatalf("service-board: %d %v", st, out)
	}
	for _, x := range out["sessions"].([]any) {
		if s := x.(map[string]any); int64(s["table_session_id"].(float64)) == phien {
			return s
		}
	}
	t.Fatalf("bảng thiếu phiên %d", phien)
	return nil
}

func mang(t *testing.T, m map[string]any, k string) []map[string]any {
	t.Helper()
	ds, ok := m[k].([]any)
	if !ok {
		t.Fatalf("thiếu mảng %q: %v", k, m)
	}
	out := []map[string]any{}
	for _, d := range ds {
		out = append(out, d.(map[string]any))
	}
	return out
}

// A2 · Ax-2: bớt một suất chưa làm. Việc dừng, tiền và số còn thiếu giảm, điện thoại khách thấy ngay; dòng gốc và giá đã chụp đứng yên.
func TestI002_BotMotSuatChuaLam(t *testing.T) {
	c := dungBan(t)
	ban, phien, don, dong, _ := c.baSuat(t, "bớt một")
	ma := c.capMaQR(t, ban)
	anh := c.anhDong(t, don)
	dau := dauLanGui(t)
	duong := fmt.Sprintf("/table-sessions/%d/order-line-cuts", phien)
	r := c.post(t, duong, c.quay, thanBot(dau, "  Khách đổi ý ", false, muonBot{dong, 1, 3}))
	canDat(t, r, http.StatusCreated)
	if l := mang(t, r.body, "lines"); len(l) != 1 || l[0]["quantity"] != 1.0 || l[0]["served_quantity"] != 0.0 {
		t.Fatalf("trả về %v", r.body)
	}
	if s := c.demViec(t, don); s != "cancelled=1 pending=2" {
		t.Fatalf("việc: %s", s)
	}
	if c.anhDong(t, don) != anh {
		t.Fatal("dòng đơn hay giá đã chụp bị đổi (I-009)")
	}
	b := c.phienTrenBang(t, phien)
	luot := mang(t, b, "rounds")[0]
	d := mang(t, luot, "lines")[0]
	it := mang(t, b, "items")[0]
	if b["lines_total_vnd"] != 2000.0 || d["quantity"] != 2.0 || d["order_line_id"] != float64(dong) || d["unserved_quantity"] != 2.0 || it["ordered"] != 2.0 || it["missing"] != 2.0 {
		t.Fatalf("bảng sau khi bớt: tổng %v dòng %v thứ %v", b["lines_total_vnd"], d, it)
	}
	cut := mang(t, b, "cuts")
	if len(cut) != 1 || cut[0]["reason"] != "Khách đổi ý" || cut[0]["quantity"] != 1.0 || !strings.HasPrefix(cut[0]["person_name"].(string), "quầy") || cut[0]["cut_at"] == "" {
		t.Fatalf("lần bớt trên bảng: %v", cut)
	}
	st, khach := c.goi(t, "GET", "/qr-codes/"+ma+"/progress", 0, nil)
	chu := fmt.Sprint(khach)
	if st != 200 || strings.Contains(chu, "Khách đổi ý") || strings.Contains(chu, "order_line_id") || strings.Contains(chu, "cuts") || strings.Contains(chu, "is_takeaway") {
		t.Fatalf("điện thoại khách thấy thứ của quán: %d %s", st, chu)
	}
	if !strings.Contains(chu, "quantity:2") || strings.Contains(chu, "quantity:3") {
		t.Fatalf("điện thoại khách chưa thấy phần còn lại: %s", chu)
	}
	// Gửi lại cùng dấu là lần cũ; cùng dấu khác nội dung thì từ chối; số đang thấy đã cũ thì từ chối.
	canDat(t, c.post(t, duong, c.quay, thanBot(dau, "Khách đổi ý", false, muonBot{dong, 1, 3})), http.StatusOK)
	canMa(t, c.post(t, duong, c.quay, thanBot(dau, "Hết món", false, muonBot{dong, 1, 3})), 409, "submission_code_conflict", "")
	canMa(t, c.botMon(t, c.quay, phien, false, muonBot{dong, 1, 3}), 409, "order_line_quantity_changed", "")
	if n := c.docSo(t, "SELECT count(*) FROM shop.order_line_cut WHERE order_line_id=$1", dong); n != 1 {
		t.Fatalf("sổ có %d lần bớt", n)
	}
	// Đóng bàn: đem ra hai suất còn lại, hoá đơn đúng hai suất, và sổ của ngày còn đọc được lần bớt.
	c.phucVuHet(t, c.quay, don)
	canDat(t, c.tinhTien(t, c.quay, phien), 200)
	x := c.dongPhien(t, c.quay, phien, 2000, 0, 0, "")
	canDat(t, x, 201)
	ngay := c.docChu(t, "SELECT (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text FROM shop.order_line_cut WHERE order_line_id=$1", dong)
	st, so := c.goi(t, "GET", "/order-line-cuts?sale_date="+ngay, c.chu, nil)
	if st != 200 || !slices.ContainsFunc(mang(t, so, "cuts"), func(m map[string]any) bool {
		return m["table_session_id"] == float64(phien) && m["reason"] == "Khách đổi ý"
	}) {
		t.Fatalf("sổ một ngày: %d %v", st, so)
	}
	st, so = c.goi(t, "GET", "/order-line-cuts?sale_date=hôm-nay", c.chu, nil)
	canMa(t, traLoi{st, so}, 400, "invalid_request", "sale_date")
	st, so = c.goi(t, "GET", "/order-line-cuts?sale_date="+ngay, 0, nil)
	canMa(t, traLoi{st, so}, 401, "unauthenticated", "")
	canMa(t, c.botMon(t, c.quay, phien, true, muonBot{dong, 1, 2}), 409, "order_line_not_editable", "")
	canMa(t, c.mangVe(t, c.quay, dong, true), 409, "order_line_not_editable", "")
}

// A3: suất đã đem ra thì máy đòi nói đã biết, tiền giảm theo; cái ít tiến độ nhất nhả trước; bớt nốt thì đơn huỷ.
func TestI002_BotSuatDaDemRa(t *testing.T) {
	c := dungBan(t)
	_, phien, don, dong, v := c.baSuat(t, "đã ra")
	me := c.bamMe(t, c.quay, v[0], v[1])
	canDat(t, me, 201)
	canDat(t, c.raBan(t, c.quay, v[0]), 200) // một đã ra, một đã làm, một chưa
	// Bớt một: cái chưa làm. Mọi việc còn lại chưa ra hết nên đơn vẫn đang làm.
	canDat(t, c.botMon(t, c.quay, phien, false, muonBot{dong, 1, 3}), 201)
	if s := c.demViec(t, don); s != "cancelled=1 made=1 served=1" {
		t.Fatalf("việc: %s", s)
	}
	truoc := c.anhViecPhien(t, phien)
	canMa(t, c.botMon(t, c.quay, phien, false, muonBot{dong, 2, 2}), 409, "order_line_has_served_portions", "")
	if c.anhViecPhien(t, phien) != truoc {
		t.Fatal("lời từ chối đã đổi việc")
	}
	// Bớt cái đã làm: vào phần bỏ. Chỉ còn suất đã ra nên đơn xong.
	canDat(t, c.botMon(t, c.quay, phien, false, muonBot{dong, 1, 2}), 201)
	if s := c.demViec(t, don); s != "cancelled=1 discarded=1 served=1" {
		t.Fatalf("việc: %s", s)
	}
	for _, id := range c.viecCua(t, don, "pending") { // nước chấm còn lại, nếu món có
		canDat(t, c.bamMe(t, c.quay, id), 201)
		canDat(t, c.raBan(t, c.quay, id), 200)
	}
	if s := c.trangThaiDon(t, don); s != "completed" {
		t.Fatalf("đơn %s, muốn completed", s)
	}
	c.tienBangVanHanh(t, phien, 1000)
	r := c.botMon(t, c.quay, phien, true, muonBot{dong, 1, 1})
	canDat(t, r, 201)
	if l := mang(t, r.body, "lines"); l[0]["served_quantity"] != 1.0 {
		t.Fatalf("lần bớt không nói suất đã ra: %v", r.body)
	}
	if s := c.demViec(t, don); s != "cancelled=1 discarded=1 returned=1" || c.trangThaiDon(t, don) != "cancelled" {
		t.Fatalf("việc: %s, đơn %s", s, c.trangThaiDon(t, don))
	}
	c.tienBangVanHanh(t, phien, 0)
	canMa(t, c.luiMe(t, c.quay, me.so(t, "production_batch_id")), 409, "production_batch_has_served_units", "")
	canMa(t, c.botMon(t, c.quay, phien, true, muonBot{dong, 1, 1}), 409, "order_line_not_editable", "")
}

// A3 · ADR-191 điểm 4: phần làm xong mà bị bớt chuyển được cho bàn đang chờ đúng thứ ấy, một lần.
func TestI020_PhanBiBotChuyenDuocChoBanKhac(t *testing.T) {
	c := dungBan(t)
	l := c.monThuSuat(t, 1000, true)
	l["quantity"] = 2
	dat := func(ten string) (phien, don int64) {
		r := c.datHo(t, c.quay, c.banMoi(t, ten), dauLanGui(t), l)
		canDat(t, r, 201)
		return r.so(t, "table_session_id"), r.so(t, "sales_order_id")
	}
	phien, don := dat("A")
	_, nhan := dat("B")
	v, w := c.viecMon(t, don), c.viecMon(t, nhan)
	canDat(t, c.bamMe(t, c.quay, v...), 201)
	canDat(t, c.botMon(t, c.quay, phien, false, muonBot{c.dongGoc(t, don), 1, 2}), 201)
	bo := c.docSo(t, "SELECT id FROM shop.station_job WHERE sales_order_id=$1 AND status='discarded'", don)
	canDat(t, c.chuyen(t, c.quay, [2]int64{bo, w[0]}), 201)
	if a, b := c.demViec(t, don), c.demViec(t, nhan); a != "cancelled=1 made=1" || b != "made=1 pending=1" {
		t.Fatalf("sau khi chuyển: nguồn %s, nhận %s", a, b)
	}
	canMa(t, c.chuyen(t, c.quay, [2]int64{bo, w[1]}), 409, "transfer_source_not_available", "")
}

// Combo bớt theo cả combo (U-179): một suất con thì không, hai combo chọn khác nhau thì chỉ bớt được cả dòng.
func TestI002_BotCombo(t *testing.T) {
	c := dungBan(t)
	k := c.comboThat(t)
	suat := func(so int) map[string]any {
		return map[string]any{"menu_item_id": k.mon, "quantity": so, "option_ids": k.chon}
	}
	lan := 0
	dat := func(ps ...any) (phien, don, dong, tong int64) {
		lan++
		r := c.datHo(t, c.quay, c.banMoi(t, fmt.Sprint("combo ", lan)), dauLanGui(t), map[string]any{"menu_combo_id": k.id, "quantity": 2, "portions": ps})
		canDat(t, r, 201)
		return r.so(t, "table_session_id"), r.so(t, "sales_order_id"), c.dongGoc(t, r.so(t, "sales_order_id")), r.so(t, "total_vnd")
	}
	phien, don, dong, tong := dat(suat(4))
	con := c.docSo(t, "SELECT id FROM shop.order_line WHERE parent_order_line_id=$1", dong)
	canMa(t, c.botMon(t, c.quay, phien, false, muonBot{con, 1, 4}), 404, "order_line_not_found", "")
	viec := c.docSo(t, "SELECT count(*) FROM shop.station_job WHERE sales_order_id=$1 AND order_line_id IS NOT NULL", don)
	canDat(t, c.botMon(t, c.quay, phien, false, muonBot{dong, 1, 2}), 201)
	if s := c.demViec(t, don); s != fmt.Sprintf("cancelled=%d pending=%d", viec/2, viec/2) {
		t.Fatalf("việc: %s trong %d", s, viec)
	}
	if b := c.phienTrenBang(t, phien); b["lines_total_vnd"] != float64(tong/2) {
		t.Fatalf("tổng %v, muốn %d", b["lines_total_vnd"], tong/2)
	}

	// 2 + 2 chia hết nhưng vẫn không biết combo nào mang kiểu nào: cũng chỉ bớt được cả dòng (U-179).
	for _, so := range [][2]int{{2, 2}, {1, 3}} {
		botComboKhacNhau(t, c, dat, suat(so[0]), suat(so[1]))
	}
}

func botComboKhacNhau(t *testing.T, c canh, dat func(...any) (int64, int64, int64, int64), a, b map[string]any) {
	t.Helper()
	phien, don, dong, _ := dat(a, b)
	if d := mang(t, mang(t, c.phienTrenBang(t, phien), "rounds")[0], "lines")[0]; d["uniform_portions"] != false {
		t.Fatalf("bảng không nói hai combo khác nhau: %v", d)
	}
	canMa(t, c.botMon(t, c.quay, phien, false, muonBot{dong, 1, 2}), 409, "combo_portions_not_divisible", "")
	canDat(t, c.botMon(t, c.quay, phien, false, muonBot{dong, 2, 2}), 201)
	if c.trangThaiDon(t, don) != "cancelled" || c.docSo(t, "SELECT count(*) FROM shop.station_job WHERE sales_order_id=$1 AND status<>'cancelled'", don) != 0 {
		t.Fatal("bớt cả dòng combo mà đơn hay việc còn sống")
	}
}

// Ax-2: không đăng nhập, sai vai, sai trạng thái, thân sai.
func TestI018_BotMonTuChoi(t *testing.T) {
	c := dungBan(t)
	ban, phien, _, dong, _ := c.baSuat(t, "từ chối")
	_, khac, _, dongKhac, _ := c.baSuat(t, "bàn khác")
	truoc := c.anhViecPhien(t, phien)
	d := muonBot{dong, 1, 3}
	canMa(t, c.botMon(t, 0, phien, false, d), 401, "unauthenticated", "")
	canMa(t, c.botMon(t, c.nguoi(t, "bếp", false), phien, false, d), 403, "not_on_counter_duty", "")
	canMa(t, c.botMon(t, c.chu, phien, false, d), 403, "not_on_counter_duty", "")
	canMa(t, c.mangVe(t, 0, dong, true), 401, "unauthenticated", "")
	canMa(t, c.mangVe(t, c.chu, dong, true), 403, "not_on_counter_duty", "")
	canMa(t, c.botMon(t, c.quay, 1<<40, false, d), 404, "table_session_not_found", "")
	canMa(t, c.botMon(t, c.quay, khac, false, d), 404, "order_line_not_found", "")
	canMa(t, c.botMon(t, c.quay, phien, false, d, muonBot{dongKhac, 1, 3}), 404, "order_line_not_found", "")
	canMa(t, c.mangVe(t, c.quay, 1<<40, true), 404, "order_line_not_found", "")
	canMa(t, c.mangVe(t, c.quay, dong, nil), 400, "invalid_request", "is_takeaway")
	duong := fmt.Sprintf("/table-sessions/%d/order-line-cuts", phien)
	for _, x := range []struct {
		than   map[string]any
		truong string
	}{
		{thanBot("x", "a", false, d), "submission_code"},
		{thanBot(dauLanGui(t), "  ", false, d), "reason"},
		{thanBot(dauLanGui(t), strings.Repeat("ă", 201), false, d), "reason"},
		{thanBot(dauLanGui(t), "a", false), "lines"},
		{thanBot(dauLanGui(t), "a", false, d, d), "lines[1].order_line_id"},
		{thanBot(dauLanGui(t), "a", false, muonBot{dong, 4, 3}), "lines[0].quantity"},
		{thanBot(dauLanGui(t), "a", false, muonBot{dong, 0, 3}), "lines[0].quantity"},
		{thanBot(dauLanGui(t), "a", false, muonBot{dong, 1, 0}), "lines[0].expected_quantity"},
	} {
		canMa(t, c.post(t, duong, c.quay, x.than), 400, "invalid_request", x.truong)
	}
	// Lượt khách gửi chưa duyệt: duyệt hay từ chối, không bớt.
	q := c.goiQR(t, c.capMaQR(t, ban), dauLanGui(t), c.dong(false))
	canDat(t, q, 201)
	dq := c.dongGoc(t, q.so(t, "sales_order_id"))
	so := c.docSo(t, "SELECT quantity FROM shop.order_line WHERE id=$1", dq)
	canMa(t, c.botMon(t, c.quay, phien, false, muonBot{dq, 1, so}), 409, "order_line_not_editable", "")
	canMa(t, c.mangVe(t, c.quay, dq, true), 409, "order_line_not_editable", "")
	if c.docSo(t, "SELECT count(*) FROM shop.order_line_cut WHERE order_line_id IN ($1,$2)", dong, dq) != 0 || !strings.HasPrefix(c.anhViecPhien(t, phien), truoc) {
		t.Fatal("lời từ chối đã ghi")
	}
}

// A4: đánh dấu gói mang về cho dòng chưa ra hết; hoá đơn không đổi; đặt lại đúng giá trị cũ không ghi vết; có vết ai đổi.
func TestI018_GoiMangVeSauKhiGoi(t *testing.T) {
	c := dungBan(t)
	k := c.comboThat(t)
	r := c.datHo(t, c.quay, c.banMoi(t, "mang về"), dauLanGui(t), k.dong(false))
	canDat(t, r, 201)
	don, phien := r.so(t, "sales_order_id"), r.so(t, "table_session_id")
	dong := c.dongGoc(t, don)
	tong := c.phienTrenBang(t, phien)["lines_total_vnd"]
	vet := func() int64 {
		return c.docSo(t, "SELECT count(*) FROM shop.record_revision v JOIN shop.order_line l ON l.id=v.target_row WHERE v.target_table_code='order_line' AND l.sales_order_id=$1 AND v.person_id=$2", don, c.quay)
	}
	canDat(t, c.mangVe(t, c.quay, dong, true), 200)
	so := vet()
	canDat(t, c.mangVe(t, c.quay, dong, true), 200)
	if so != 2 || vet() != so {
		t.Fatalf("vết: %d rồi %d, muốn 2 và không thêm", so, vet())
	}
	if c.docSo(t, "SELECT count(*) FROM shop.order_line WHERE sales_order_id=$1 AND NOT is_takeaway", don) != 0 {
		t.Fatal("dòng con chưa đổi theo dòng gốc")
	}
	b := c.phienTrenBang(t, phien)
	if d := mang(t, mang(t, b, "rounds")[0], "lines")[0]; d["is_takeaway"] != true || b["lines_total_vnd"] != tong {
		t.Fatalf("bảng: %v tổng %v", d, b["lines_total_vnd"])
	}
	c.phucVuHet(t, c.quay, don)
	canMa(t, c.mangVe(t, c.quay, dong, false), 409, "order_line_all_served", "")
}

// Quầy đổi dấu mang về rồi khách mới gửi lại đúng lần cũ vì mất phản hồi: vẫn là lần ấy, không thành khác nội dung (I-024).
func TestI024_GuiLaiSauKhiDoiDauMangVe(t *testing.T) {
	c := dungBan(t)
	ma, dau := c.capMaQR(t, c.banMoi(t, "gửi lại")), dauLanGui(t)
	r := c.goiQR(t, ma, dau, c.dong(false))
	canDat(t, r, 201)
	don := r.so(t, "sales_order_id")
	canDat(t, c.duyet(t, c.quay, don), 200)
	for _, mang := range []bool{true, false, true} {
		canDat(t, c.mangVe(t, c.quay, c.dongGoc(t, don), mang), 200)
		l := c.goiQR(t, ma, dau, c.dong(false))
		canDat(t, l, 200)
		if l.so(t, "sales_order_id") != don {
			t.Fatal("gửi lại ra đơn khác")
		}
	}
	canMa(t, c.goiQR(t, ma, dau, c.dong(true)), 409, "submission_code_conflict", "")
}

// Suất ra dở: không còn bớt được mà không chạm cái đã ra, nhưng vẫn còn cái phải gói.
func TestI020_SuatRaDoVanConCaiPhaiGoi(t *testing.T) {
	c := dungBan(t)
	r := c.datHo(t, c.quay, c.banMoi(t, "ra dở"), dauLanGui(t), c.monThuSuat(t, 1000, true, true))
	canDat(t, r, 201)
	phien, don := r.so(t, "table_session_id"), r.so(t, "sales_order_id")
	v := c.viecMon(t, don)
	dem := func(chua, du float64) {
		t.Helper()
		d := mang(t, mang(t, c.phienTrenBang(t, phien), "rounds")[0], "lines")[0]
		if d["unserved_quantity"] != chua || d["unfinished_quantity"] != du {
			t.Fatalf("muốn chưa ra %v, chưa đủ %v; bảng: %v", chua, du, d)
		}
	}
	dem(1, 1)
	canDat(t, c.bamMe(t, c.quay, v...), 201)
	canDat(t, c.raBan(t, c.quay, v[0]), 200)
	dem(0, 1)
	canDat(t, c.mangVe(t, c.quay, c.dongGoc(t, don), true), 200)
	canDat(t, c.raBan(t, c.quay, v[1:]...), 200)
	dem(0, 0)
}

// dua thả mọi việc cùng lúc và trả mã của từng việc.
func dua(viec ...func() int) []int {
	ma := make([]int, len(viec))
	cong := make(chan struct{})
	var wg sync.WaitGroup
	for i, f := range viec {
		wg.Add(1)
		go func() {
			defer wg.Done()
			<-cong
			ma[i] = f()
		}()
	}
	close(cong)
	wg.Wait()
	return ma
}

// soKhop: ở mỗi thành phần, việc sống đúng bằng số suất còn lại, và không số nào âm (I-004, I-020).
func (c canh) soKhop(t *testing.T, don, conLai int64) {
	t.Helper()
	song := c.docSo(t, "SELECT count(*) FROM shop.station_job WHERE sales_order_id=$1 AND order_line_id IS NOT NULL AND status IN ('pending','made','served')", don)
	con := c.docSo(t, "SELECT coalesce(sum(quantity),0) FROM shop.order_line_remaining WHERE sales_order_id=$1", don)
	if song != conLai || con != conLai {
		t.Fatalf("còn lại: %d việc sống, view nói %d, muốn %d; %s", song, con, conLai, c.demViec(t, don))
	}
}

const vongDua = 6

// A5: hai người cùng bớt một dòng: đúng một lần vào sổ.
func TestI020_HaiNguoiCungBot(t *testing.T) {
	c := dungBan(t)
	for i := range vongDua {
		_, phien, don, dong, _ := c.baSuat(t, fmt.Sprint("hai người ", i))
		viec := []func() int{}
		for range 6 {
			viec = append(viec, func() int { return c.botMon(t, c.quay, phien, false, muonBot{dong, 2, 3}).status })
		}
		ma := dua(viec...)
		slices.Sort(ma)
		if !slices.Equal(ma, []int{201, 409, 409, 409, 409, 409}) {
			t.Fatalf("vòng %d: %v", i, ma)
		}
		c.soKhop(t, don, 1)
	}
}

// A5: một lần gửi bị bấm lặp cùng lúc: một 201, còn lại đọc lại lần ấy.
func TestI023_BotCungDauCungLuc(t *testing.T) {
	c := dungBan(t)
	for i := range vongDua {
		_, phien, don, dong, _ := c.baSuat(t, fmt.Sprint("cùng dấu ", i))
		than := thanBot(dauLanGui(t), "Gọi nhầm", false, muonBot{dong, 1, 3})
		gui := func() int {
			return c.post(t, fmt.Sprintf("/table-sessions/%d/order-line-cuts", phien), c.quay, than).status
		}
		ma := dua(gui, gui, gui, gui)
		slices.Sort(ma)
		if !slices.Equal(ma, []int{200, 200, 200, 201}) {
			t.Fatalf("vòng %d: %v", i, ma)
		}
		c.soKhop(t, don, 2)
	}
}

// A5: bớt cùng lúc với bấm mẻ. Bớt luôn được; cái bếp đã làm không mất: nó còn cho bàn hoặc nằm ở phần bỏ, và mục mẻ của nó còn nguyên.
func TestI020_BotCungLucBamMe(t *testing.T) {
	c := dungBan(t)
	for i := range vongDua {
		_, phien, don, dong, v := c.baSuat(t, fmt.Sprint("mẻ ", i))
		ma := dua(func() int { return c.botMon(t, c.quay, phien, false, muonBot{dong, 2, 3}).status },
			func() int { return c.bamMe(t, c.quay, v...).status })
		if ma[0] != 201 || (ma[1] != 201 && ma[1] != 409) {
			t.Fatalf("vòng %d: %v", i, ma)
		}
		muon := "cancelled=2 pending=1"
		if ma[1] == 201 {
			muon = "discarded=2 made=1"
		}
		if s := c.demViec(t, don); s != muon {
			t.Fatalf("vòng %d mã %v: %s, muốn %s", i, ma, s, muon)
		}
		if n := c.docSo(t, `SELECT count(*) FROM shop.station_job j WHERE j.sales_order_id=$1 AND j.order_line_id IS NOT NULL AND j.status IN ('made','discarded')
		 AND NOT EXISTS (SELECT 1 FROM shop.production_batch_item b WHERE b.live_station_job_id=j.id)`, don); n != 0 {
			t.Fatalf("%d cái đã làm mất mục mẻ", n)
		}
		c.soKhop(t, don, 1)
	}
}

// A5: bớt cùng lúc với bưng ra. Ai trước cũng được, nhưng bớt không bao giờ lặng lẽ xoá suất vừa ra.
func TestI020_BotCungLucBungRa(t *testing.T) {
	c := dungBan(t)
	for i := range vongDua {
		ban, phien, don, dong, v := c.baSuat(t, fmt.Sprint("bưng ", i))
		canDat(t, c.bamMe(t, c.quay, v...), 201)
		muc := c.mucCua(t, v[0], 3)
		ma := dua(func() int { return c.botMon(t, c.quay, phien, false, muonBot{dong, 1, 3}).status },
			func() int { return c.raBanSo(t, c.quay, ban, 0, muc).status })
		s := c.demViec(t, don)
		switch {
		case ma[0] == 409 && ma[1] == 200 && s == "served=3":
			c.soKhop(t, don, 3)
		case ma[0] == 201 && ma[1] != 200 && s == "discarded=1 made=2":
			c.soKhop(t, don, 2)
		default:
			t.Fatalf("vòng %d: %v, %s", i, ma, s)
		}
	}
}

// A5: bớt cùng lúc với đóng bàn. Hoá đơn khớp phần còn lại; bớt sau khi đóng thì bị từ chối.
func TestI002_BotCungLucDongBan(t *testing.T) {
	c := dungBan(t)
	for i := range vongDua {
		_, phien, don, dong, _ := c.baSuat(t, fmt.Sprint("đóng ", i))
		c.phucVuHet(t, c.quay, don)
		canDat(t, c.tinhTien(t, c.quay, phien), 200)
		ma := dua(func() int { return c.botMon(t, c.quay, phien, true, muonBot{dong, 1, 3}).status },
			func() int { return c.dongPhien(t, c.quay, phien, 3000, 0, 0, "").status })
		switch {
		case ma[0] == 409 && ma[1] == 201:
			c.soKhop(t, don, 3)
		case ma[0] == 201 && ma[1] == 422:
			c.soKhop(t, don, 2)
			canDat(t, c.dongPhien(t, c.quay, phien, 2000, 0, 0, ""), 201)
		default:
			t.Fatalf("vòng %d: %v", i, ma)
		}
		if n := c.docSo(t, "SELECT due_vnd FROM shop.bill WHERE table_session_id=$1", phien); n != 1000*c.docSo(t, "SELECT coalesce(sum(quantity),0) FROM shop.order_line_remaining WHERE sales_order_id=$1", don) {
			t.Fatalf("hoá đơn %d lệch phần còn lại", n)
		}
	}
}
