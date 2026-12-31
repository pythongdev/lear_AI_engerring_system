// VDB-13 (ADR-192 · I-001, I-004, I-007, I-009, I-014, I-020): đơn đặt trên web hay qua điện thoại chuyển thành lượt ở bàn khi khách tới ngồi ăn.
// Mọi lời gọi đi qua đường HTTP; database đọc lại bằng kết nối chủ lược đồ.
package don_test

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"slices"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/khach"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

func (c canh) vaoBan(t *testing.T, nguoi, don, ban int64, dau string) traLoi {
	t.Helper()
	return c.post(t, fmt.Sprintf("/orders/%d/seating", don), nguoi, map[string]any{"submission_code": dau, "dining_table_id": ban})
}

// chuyen201: chuyển được, trả mã lượt mới và phiên.
func (c canh) chuyen201(t *testing.T, don, ban int64) (moi, phien int64) {
	t.Helper()
	r := c.vaoBan(t, c.quay, don, ban, dauLanGui(t))
	canDat(t, r, http.StatusCreated)
	return r.so(t, "sales_order_id"), r.so(t, "table_session_id")
}

// webDong: khách gửi đơn web với các dòng cho sẵn, quầy duyệt khi đã sát giờ khách cần ⇒ đang làm. Trả đơn, dấu gửi, tổng.
func (n ngoai) webDong(t *testing.T, kenh string, dong ...map[string]any) (don int64, dau string, tong int64) {
	t.Helper()
	lienHe := lienHeGiao()
	if kenh == "pickup" {
		lienHe = lienHeLay()
	}
	dau = dauLanGui(t)
	r := n.post(t, "/online-orders", 0, voiDong(lienHe, dau, dong...))
	canDat(t, r, http.StatusCreated)
	don = r.so(t, "sales_order_id")
	traDongHo := datDongHoSatCanLuc(t)
	canDat(t, n.duyet(t, n.quay, don), http.StatusOK)
	traDongHo()
	return don, dau, r.so(t, "total_vnd")
}

func (n ngoai) webMot(t *testing.T) int64 {
	t.Helper()
	don, _, _ := n.webDong(t, "pickup", n.monMangDi())
	return don
}

// anhMon: mọi thứ khách đã đặt của một đơn, không kể mã và dấu mang về: món, số suất, giá, mốc khoá giá, cha con, thành phần, lựa chọn.
func (c canh) anhMon(t *testing.T, don int64) string {
	t.Helper()
	return c.docChu(t, `WITH l AS (SELECT l.*, row_number() OVER (ORDER BY id) AS so FROM shop.order_line l WHERE sales_order_id = $1)
		SELECT string_agg(format('%s<%s mon=%s combo=%s %s x%s @%s %s | %s | %s', l.so, coalesce((SELECT p.so FROM l p WHERE p.id = l.parent_order_line_id), 0),
		 coalesce(l.menu_item_id, 0), coalesce(l.menu_combo_id, 0), l.item_name, l.quantity, l.unit_price_vnd, l.priced_at,
		 (SELECT string_agg(format('%s:%s %s x%s %s %s', c.position, c.menu_component_id, c.component_name, c.quantity, c.takes_filling, c.base_price_vnd), ',' ORDER BY c.position)
		    FROM shop.order_line_component c WHERE c.order_line_id = l.id),
		 (SELECT string_agg(format('%s %s/%s %s', o.menu_option_id, o.option_group_name, o.option_name, o.surcharge_vnd), ',' ORDER BY o.menu_option_id)
		    FROM shop.order_line_option o WHERE o.order_line_id = l.id)), E'\n' ORDER BY l.so) FROM l`, don)
}

// anhViecDon: từng việc bếp của đơn theo dòng thứ mấy, thành phần thứ mấy, trạm, cái thứ mấy, trạng thái.
func (c canh) anhViecDon(t *testing.T, don int64) string {
	t.Helper()
	return c.docChu(t, `SELECT coalesce(string_agg(x.k, E'\n' ORDER BY x.k), '-') FROM (
		SELECT format('dòng %s tp %s %s cái %s: %s', coalesce((SELECT count(*) FROM shop.order_line l WHERE l.sales_order_id = $1 AND l.id <= j.order_line_id AND j.order_line_id IS NOT NULL), 0),
		 coalesce(c.position, 0), j.station_code, j.position, j.status) AS k
		FROM shop.station_job j LEFT JOIN shop.order_line_component c ON c.id = j.order_line_component_id WHERE j.sales_order_id = $1) x`, don)
}

func (c canh) coGoiLai(t *testing.T, don int64) int64 {
	t.Helper()
	return c.docSo(t, "SELECT count(*) FROM shop.sales_order_callback WHERE sales_order_id = $1", don)
}

func (n ngoai) anhTatCa(t *testing.T) string {
	t.Helper()
	return n.demTatCa(t) + " · " + n.anhSanXuat(t) + n.docChu(t, `SELECT format(' · %s chuyển bàn · %s gọi lại · %s gấp · %s vết',
		(SELECT count(*) FROM shop.sales_order_seating), (SELECT count(*) FROM shop.sales_order_callback),
		(SELECT count(*) FROM shop.sales_order_urgency), (SELECT count(*) FROM shop.record_revision))`)
}

func boChu(s string) string { return strings.ReplaceAll(s, "\n", " / ") }

// A1 · A2: giá, tên, lựa chọn giữ như lúc khách đặt sau khi chủ quán đổi giá món, phụ thu và combo; hoá đơn bàn ra đúng số ấy.
func TestI009_VaoBanGiuGiaLucDat(t *testing.T) {
	n := dungTien(t)
	n.datNgay(t, 3)
	k := n.comboThat(t)
	thuong := n.monMangDi()
	combo := k.dong(true)
	don, _, tong := n.webDong(t, "pickup", thuong, combo, thuong)
	mon := n.anhMon(t, don)
	if tong <= giaComboThu {
		t.Fatalf("tổng đơn %d", tong)
	}

	// Đổi giá sau lúc khách đặt: thành phần, phụ thu, giá combo, mức combo. Test xong trả lại giá cũ.
	for _, x := range []struct{ doi, tra string }{
		{"UPDATE shop.menu_component SET base_price_vnd = base_price_vnd + 3000", "UPDATE shop.menu_component SET base_price_vnd = base_price_vnd - 3000"},
		{"UPDATE shop.menu_option SET surcharge_vnd = surcharge_vnd + 1000", "UPDATE shop.menu_option SET surcharge_vnd = surcharge_vnd - 1000"},
		{fmt.Sprintf("UPDATE shop.menu_combo SET price_vnd = price_vnd + 5000 WHERE id = %d", k.id), ""},
	} {
		if err := n.coVet(func(tx pgx.Tx) error { _, e := tx.Exec(n.ctx, x.doi); return e }); err != nil {
			t.Fatal(err)
		}
		if x.tra != "" {
			t.Cleanup(func() {
				if err := n.coVet(func(tx pgx.Tx) error { _, e := tx.Exec(n.ctx, x.tra); return e }); err != nil {
					t.Error(err)
				}
			})
		}
	}
	ban := n.banMoi(t, "giữ giá")
	r := n.vaoBan(t, n.quay, don, ban, dauLanGui(t))
	canDat(t, r, http.StatusCreated)
	moi, phien := r.so(t, "sales_order_id"), r.so(t, "table_session_id")
	if r.so(t, "total_vnd") != tong || r.chu("channel_code") != "staff_pos" || r.chu("status") != "in_progress" || r.so(t, "dining_table_id") != ban || len(mang(t, r.body, "lines")) != 3 {
		t.Fatalf("trả về %v, muốn tổng %d", r.body, tong)
	}
	if sau := n.anhMon(t, moi); sau != mon {
		t.Fatalf("lượt mới khác lúc đặt:\n%s\n%s", mon, sau)
	}
	if n.anhMon(t, don) != mon {
		t.Fatal("đơn cũ bị sửa")
	}
	if so := n.docSo(t, "SELECT count(*) FROM shop.order_line WHERE sales_order_id = $1 AND is_takeaway", moi); so != 0 {
		t.Fatalf("%d dòng còn dấu gói mang về", so)
	}
	// Cùng bàn gọi thêm đúng món ấy thì theo giá mới: chứng minh giá đã đổi thật.
	them := n.datHo(t, n.quay, ban, dauLanGui(t), n.dong(false))
	canDat(t, them, http.StatusCreated)
	cu := n.docSo(t, "SELECT line_total_vnd FROM shop.order_line WHERE sales_order_id = $1 ORDER BY id LIMIT 1", moi)
	if them.so(t, "total_vnd") <= cu {
		t.Fatalf("giá chưa đổi: %v so với %d", them.body, cu)
	}
	n.phucVuHet(t, n.quay, moi)
	n.phucVuHet(t, n.quay, them.so(t, "sales_order_id"))
	canDat(t, n.tinhTien(t, n.quay, phien), http.StatusOK)
	phai := tong + them.so(t, "total_vnd")
	d := n.dongPhien(t, n.quay, phien, phai, 0, 0, "")
	canDat(t, d, http.StatusCreated)
	if x := n.docSo(t, "SELECT due_vnd FROM shop.bill WHERE id = $1", d.so(t, "bill_id")); x != phai {
		t.Fatalf("hoá đơn bàn %d, muốn %d", x, phai)
	}
	if x := n.docSo(t, "SELECT count(*) FROM shop.bill WHERE sales_order_id = $1", don); x != 0 {
		t.Fatal("đơn cũ có hoá đơn riêng")
	}
}

// A2: bàn trống mở phiên, bàn đang ăn vào chung hoá đơn, bàn đang chờ thanh toán quay lại phục vụ, bàn chờ dọn bị từ chối.
func TestI007_VaoBanTheoTungTrangThaiBan(t *testing.T) {
	n := dungTien(t)
	n.datNgay(t, 3)

	don := n.webMot(t)
	trong := n.banMoi(t, "trống")
	moi, phien := n.chuyen201(t, don, trong)
	if n.trangThaiBan(t, trong) != "in_session" || n.trangThaiPhien(t, phien) != "serving" || n.trangThaiDon(t, moi) != "in_progress" || n.trangThaiDon(t, don) != "cancelled" {
		t.Fatalf("bàn trống: %s; đơn cũ %s", n.anhPhien(t, phien), n.trangThaiDon(t, don))
	}
	if s := n.docChu(t, `SELECT format('%s %s %s', coalesce(table_session_id::text,'-'), coalesce(dining_table_id::text,'-'), channel_code) FROM shop.sales_order WHERE id=$1`, don); s != "- - pickup" {
		t.Fatalf("đơn cũ phải đứng ngoài mọi phiên (I-007): %s", s)
	}
	if s := n.docSo(t, "SELECT count(*) FROM shop.sales_order_seating WHERE from_sales_order_id=$1 AND to_sales_order_id=$2 AND person_id=$3", don, moi, n.quay); s != 1 {
		t.Fatal("thiếu dòng nối có người bấm")
	}

	ban, phienMo, donBan, _ := n.phienDangPhucVu(t, "đang ăn")
	_, p2 := n.chuyen201(t, n.webMot(t), ban)
	if p2 != phienMo || n.soPhienChuaDong(t, ban) != 1 || n.trangThaiDon(t, donBan) != "in_progress" {
		t.Fatalf("bàn đang mở phải vào chung phiên %d, nhận %d", phienMo, p2)
	}
	if x := n.docSo(t, "SELECT count(*) FROM shop.sales_order WHERE table_session_id=$1", phienMo); x != 2 {
		t.Fatalf("phiên có %d đơn", x)
	}
	if len(mang(t, n.phienTrenBang(t, phienMo), "rounds")) != 2 {
		t.Fatal("bảng vận hành thiếu lượt vừa chuyển")
	}

	phienTinh, _ := n.phienDaTinh(t)
	banTinh := n.docSo(t, "SELECT dining_table_id FROM shop.table_session_member WHERE table_session_id=$1", phienTinh)
	if _, p := n.chuyen201(t, n.webMot(t), banTinh); p != phienTinh || n.trangThaiPhien(t, phienTinh) != "serving" {
		t.Fatalf("bàn chờ thanh toán: %s", n.anhPhien(t, phienTinh))
	}

	phienDong, tong := n.phienDaTinh(t)
	banDo := n.docSo(t, "SELECT dining_table_id FROM shop.table_session_member WHERE table_session_id=$1", phienDong)
	canDat(t, n.dongPhien(t, n.quay, phienDong, tong, 0, 0, ""), http.StatusCreated)
	giu := n.webMot(t)
	truoc, anh := n.anhTatCa(t), n.anhDon(t, giu)+n.anhViecDon(t, giu)
	canMa(t, n.vaoBan(t, n.quay, giu, banDo, dauLanGui(t)), 409, "dining_table_needs_cleaning", "")
	if n.anhTatCa(t) != truoc || n.anhDon(t, giu)+n.anhViecDon(t, giu) != anh {
		t.Fatal("bàn chờ dọn bị từ chối mà đơn web đã đổi")
	}
	canDat(t, n.donBan(t, n.quay, banDo), 200)
	n.chuyen201(t, giu, banDo)
}

// A2: đứt ở bất cứ bước nào thì đơn web còn nguyên, bàn không mở, và bấm lại vẫn được.
func TestI007_VaoBanDutGiuaChungKhongDoiGi(t *testing.T) {
	n := dungNgoai(t)
	don := n.webMot(t)
	canDat(t, n.bamMe(t, n.quay, n.viecCua(t, don, "pending")...), 201)
	ban := n.banMoi(t, "đứt")
	anh := func() string { return n.anhTatCa(t) + n.anhDon(t, don) + n.anhViecDon(t, don) }
	truoc := anh()
	for i, x := range []struct{ bang, khi, khiNao string }{
		{"table_session_member", "AFTER INSERT", fmt.Sprintf("NEW.dining_table_id = %d", ban)},
		{"order_line_option", "AFTER INSERT", "true"},
		{"sales_order_seating", "AFTER INSERT", fmt.Sprintf("NEW.from_sales_order_id = %d", don)},
		{"table_session", "AFTER UPDATE", "NEW.status = 'serving'"},
		{"station_job", "AFTER INSERT", "NEW.order_line_id IS NULL"},
		{"station_job_transfer", "AFTER INSERT", "true"},
		{"production_batch_item", "AFTER UPDATE", "true"},
		{"sales_order", "AFTER UPDATE", fmt.Sprintf("NEW.id = %d", don)},
	} {
		go_ := n.keoCat(t, fmt.Sprintf("test_dut_%d_%d", don, i), x.bang, x.khi, x.khiNao)
		canMa(t, n.vaoBan(t, n.quay, don, ban, dauLanGui(t)), 500, "internal_error", "")
		if sau := anh(); sau != truoc {
			t.Fatalf("đứt ở %s mà còn dấu:\n%s\n%s", x.bang, truoc, sau)
		}
		go_()
	}
	if n.trangThaiBan(t, ban) != "empty" {
		t.Fatal("bàn đã mở")
	}
	n.chuyen201(t, don, ban)
}

// A3: chuyển vào bàn không vào Cần gọi lại và không phải đơn huỷ ở tổng kết; huỷ thường và từ chối vẫn vào.
func TestI049_VaoBanKhongVaoCanGoiLai(t *testing.T) {
	n := dungNgoai(t)
	for _, kenh := range []string{"pickup", "delivery"} {
		don, _, _ := n.webDong(t, kenh, n.monMangDi())
		n.chuyen201(t, don, n.banMoi(t, kenh))
		if n.coGoiLai(t, don) != 0 {
			t.Fatalf("%s đã vào bàn mà vẫn nằm ở Cần gọi lại", kenh)
		}
		huy, _, _ := n.webDong(t, kenh, n.monMangDi())
		canDat(t, n.huyDon(t, n.quay, huy), 200)
		r := n.web(t, dauLanGui(t), lienHeGiao())
		canDat(t, r, 201)
		tuChoi := r.so(t, "sales_order_id")
		canDat(t, n.tuChoi(t, n.quay, tuChoi), 200)
		if n.coGoiLai(t, huy) != 1 || n.coGoiLai(t, tuChoi) != 1 {
			t.Fatal("huỷ thường và từ chối phải vào Cần gọi lại")
		}
	}
}

// A4: còn tiền trả trước thì phải trả lại hết trước; trả một phần vẫn chưa được.
func TestI014_VaoBanPhaiTraLaiTienTruoc(t *testing.T) {
	n := dungTien(t)
	n.datNgay(t, 3)
	don, _, tong := n.webDong(t, "pickup", n.monMangDi())
	if tong < 3000 {
		t.Fatalf("tổng %d quá nhỏ", tong)
	}
	p := n.nhanTraTruoc(t, n.quay, don, 1000, 2000)
	canDat(t, p, 201)
	khoan := p.so(t, "prepayment_id")
	ban := n.banMoi(t, "trả trước")
	dau := dauLanGui(t)
	truoc := n.anhTatCa(t)
	canMa(t, n.vaoBan(t, n.quay, don, ban, dau), 409, "order_prepayment_not_refunded", "")
	canDat(t, n.traLai(t, n.quay, khoan, "cash", 1000, 1000, "khách vào ngồi"), 201)
	canMa(t, n.vaoBan(t, n.quay, don, ban, dau), 409, "order_prepayment_not_refunded", "")
	if n.anhTatCa(t) != truoc || n.trangThaiDon(t, don) != "in_progress" || n.trangThaiBan(t, ban) != "empty" {
		t.Fatal("bị từ chối mà đơn đã đổi")
	}
	canDat(t, n.traLai(t, n.quay, khoan, "transfer", 0, 1000, "khách vào ngồi"), 201)
	r := n.vaoBan(t, n.quay, don, ban, dau)
	canDat(t, r, 201)
	if r.so(t, "total_vnd") != tong {
		t.Fatalf("tổng %v, muốn đủ %d", r.body, tong)
	}
	canMa(t, n.nhanTraTruoc(t, n.quay, don, 1000, 0), 409, "order_not_prepayable", "")
}

// A4: phần bếp đã làm, đã đem ra đi theo từng cái; đơn cũ không còn việc, không mời chuyển bánh; mẻ cũ vẫn lùi được khi chưa đem ra.
func TestI020_VaoBanPhanBepDiTheo(t *testing.T) {
	n := dungNgoai(t)
	k := n.comboThat(t)
	don, _, _ := n.webDong(t, "pickup", n.monMangDi(), k.dong(true))
	viec := n.viecCua(t, don, "pending")
	if len(viec) < 6 {
		t.Fatalf("đơn chỉ có %d việc", len(viec))
	}
	cham := n.docSo(t, "SELECT id FROM shop.station_job WHERE sales_order_id=$1 AND order_line_id IS NULL", don)
	daRa := []int64{viec[0], cham}
	daLam := []int64{viec[2], viec[len(viec)-2]}
	canDat(t, n.bamMe(t, n.quay, daRa...), 201)
	canDat(t, n.raBan(t, n.quay, daRa...), 200)
	me := n.bamMe(t, n.quay, daLam...)
	canDat(t, me, 201)
	anh := n.anhViecDon(t, don)
	if strings.Count(anh, "served") != 2 || strings.Count(anh, "made") != 2 {
		t.Fatalf("dựng sai: %s", boChu(anh))
	}
	ban := n.banMoi(t, "bếp")
	moi, phien := n.chuyen201(t, don, ban)
	if sau := n.anhViecDon(t, moi); sau != anh {
		t.Fatalf("việc của lượt mới khác đơn cũ:\n%s\n---\n%s", anh, sau)
	}
	if x := n.docSo(t, "SELECT count(*) FROM shop.station_job WHERE sales_order_id=$1 AND status <> 'cancelled'", don); x != 0 {
		t.Fatalf("đơn cũ còn %d việc: %s", x, boChu(n.anhViecDon(t, don)))
	}
	if x := n.docSo(t, `SELECT count(*) FROM shop.station_job_transfer t JOIN shop.station_job a ON a.id = t.from_station_job_id JOIN shop.station_job b ON b.id = t.to_station_job_id
		WHERE a.sales_order_id=$1 AND b.sales_order_id=$2 AND t.person_id=$3`, don, moi, n.quay); x != 4 {
		t.Fatalf("%d vết chuyển, muốn 4", x)
	}
	st, viecQuay := n.goi(t, "GET", "/counter/station-jobs", n.quay, nil)
	if st != 200 {
		t.Fatalf("counter/station-jobs %d", st)
	}
	for _, j := range mang(t, viecQuay, "jobs") {
		if int64(j["sales_order_id"].(float64)) == don {
			t.Fatalf("việc của đơn cũ còn trên bảng bếp: %v", j)
		}
	}
	if n.phienTrenBang(t, phien) == nil {
		t.Fatal("bảng thiếu phiên")
	}
	// Mẻ hai chưa đem ra: lùi được, và lùi trên lượt mới.
	canDat(t, n.luiMe(t, n.quay, me.so(t, "production_batch_id")), 200)
	if sau := n.anhViecDon(t, moi); strings.Count(sau, "made") != 0 || strings.Count(sau, "served") != 2 {
		t.Fatalf("lùi mẻ sau khi chuyển: %s", boChu(sau))
	}
	n.phucVuHet(t, n.quay, moi)
	if n.trangThaiDon(t, moi) != "completed" {
		t.Fatalf("ra hết mà lượt mới %s", n.trangThaiDon(t, moi))
	}
}

// Đơn đã đem ra hết trước khi chuyển thì lượt mới xong ngay, tính tiền được luôn; mẻ đã ra thì không lùi được.
func TestI020_VaoBanKhiMoiThuDaRa(t *testing.T) {
	n := dungTien(t)
	n.datNgay(t, 3)
	don, _, tong := n.webDong(t, "pickup", n.monMangDi())
	me := n.bamMe(t, n.quay, n.viecCua(t, don, "pending")...)
	canDat(t, me, 201)
	canDat(t, n.raBan(t, n.quay, n.viecCua(t, don, "made")...), 200)
	r := n.vaoBan(t, n.quay, don, n.banMoi(t, "ra hết"), dauLanGui(t))
	canDat(t, r, 201)
	if r.chu("status") != "completed" {
		t.Fatalf("mọi thứ đã ra mà lượt %v", r.body)
	}
	canMa(t, n.luiMe(t, n.quay, me.so(t, "production_batch_id")), 409, "production_batch_has_served_units", "")
	phien := r.so(t, "table_session_id")
	canDat(t, n.tinhTien(t, n.quay, phien), 200)
	canDat(t, n.dongPhien(t, n.quay, phien, tong, 0, 0, ""), 201)
}

// Chủ quán đổi trạm của thành phần giữa chừng: việc đã làm vẫn về đúng việc tương ứng, không làm lại.
func TestI004_VaoBanGiuTramLucBep(t *testing.T) {
	n := dungNgoai(t)
	l := n.monThuSuat(t, 1000, true)
	l["quantity"] = 2
	delete(l, "is_takeaway")
	don, _, _ := n.webDong(t, "pickup", l)
	v := n.viecMon(t, don)
	canDat(t, n.bamMe(t, n.quay, v[0]), 201)
	tp := n.docSo(t, "SELECT id FROM shop.menu_component WHERE name=$1", t.Name()+" tp0")
	if err := n.coVet(func(tx pgx.Tx) error {
		if _, e := tx.Exec(n.ctx, "UPDATE shop.menu_component_station SET retired_at=now() WHERE menu_component_id=$1", tp); e != nil {
			return e
		}
		_, e := tx.Exec(n.ctx, "INSERT INTO shop.menu_component_station(menu_component_id,station_code) VALUES ($1,'don_ban')", tp)
		return e
	}); err != nil {
		t.Fatal(err)
	}
	anh := n.anhViecDon(t, don)
	moi, _ := n.chuyen201(t, don, n.banMoi(t, "trạm"))
	if sau := n.anhViecDon(t, moi); sau != anh || n.demViec(t, moi) != "made=1 pending=1" {
		t.Fatalf("việc lượt mới:\n%s\n---\n%s", anh, sau)
	}
}

// Đơn hẹn giờ chưa xuống bếp thì xuống bếp ngay khi vào bàn; đơn gọi điện cũng chuyển được.
func TestI004_VaoBanDonHenChuaXuongBep(t *testing.T) {
	n := dungNgoai(t)
	can := n.canLucHen(26)
	for _, don := range []int64{n.webHen(t, "pickup", can.Add(-3*60*60*1e9), &can), n.datHen(t, can.Add(-3*60*60*1e9), can)} {
		if n.trangThaiDon(t, don) != "confirmed" || n.anhViecDon(t, don) != "-" {
			t.Fatalf("dựng sai: %s %s", n.trangThaiDon(t, don), n.anhViecDon(t, don))
		}
		moi, _ := n.chuyen201(t, don, n.banMoi(t, fmt.Sprint("hẹn ", don)))
		if n.trangThaiDon(t, moi) != "in_progress" || n.soViecCo(t, moi) != n.soViecMuon(t, moi) || n.trangThaiDon(t, don) != "cancelled" || n.anhViecDon(t, don) != "-" {
			t.Fatalf("lượt mới %s: %s", n.trangThaiDon(t, moi), n.soViecCo(t, moi))
		}
		if n.coGoiLai(t, don) != 0 {
			t.Fatal("vào Cần gọi lại")
		}
	}
	datDongHo(t, can)
	r := n.nhaHen(t, n.quay)
	canDat(t, r, 200)
	if n.docSo(t, "SELECT count(*) FROM shop.sales_order_seating s JOIN shop.sales_order o ON o.id=s.from_sales_order_id WHERE o.status <> 'cancelled'") != 0 {
		t.Fatal("cửa nhả đơn hẹn đánh thức đơn đã chuyển")
	}
}

// ADR-192 điểm 6: chỗ trong hàng chờ theo giờ khách đặt, chỉ khi đặt cùng ngày bán; dấu gấp đi theo với đúng mốc bấm.
func TestI004_VaoBanGiuChoTrongHang(t *testing.T) {
	n := dungTien(t)
	don := n.webMot(t)
	_, _, donKhac, _ := n.phienDangPhucVu(t, "gọi sau")
	// Khách web đặt trước bàn kia một giờ (kẹp trong ngày bán).
	if err := n.coVet(func(tx pgx.Tx) error {
		_, e := tx.Exec(n.ctx, `UPDATE shop.sales_order SET created_at = greatest(now() - interval '1 hour', date_trunc('day', now() AT TIME ZONE 'Asia/Ho_Chi_Minh') AT TIME ZONE 'Asia/Ho_Chi_Minh') WHERE id=$1`, don)
		return e
	}); err != nil {
		t.Fatal(err)
	}
	dat := n.docChu(t, "SELECT created_at::text FROM shop.sales_order WHERE id=$1", don)
	moi, phien := n.chuyen201(t, don, n.banMoi(t, "giờ đặt"))
	if s := n.docChu(t, "SELECT shop.sales_order_arrived_at($1)::text", moi); s != dat {
		t.Fatalf("giờ khách tới của lượt mới %s, muốn giờ đặt %s", s, dat)
	}
	if s := n.docChu(t, "SELECT shop.table_session_arrived_at($1)::text", phien); s != dat {
		t.Fatalf("giờ khách tới của bàn %s, muốn %s", s, dat)
	}
	truoc := func(a, b int64) bool {
		return n.docChu(t, "SELECT (shop.sales_order_queue_key($1) < shop.sales_order_queue_key($2))::text", a, b) == "true"
	}
	if !truoc(moi, donKhac) {
		t.Fatal("khách đặt trước mà đứng sau bàn gọi sau")
	}
	if !(n.docSo(t, "SELECT extract(epoch FROM created_at)::bigint FROM shop.sales_order WHERE id=$1", moi) >= n.docSo(t, "SELECT extract(epoch FROM created_at)::bigint FROM shop.sales_order WHERE id=$1", donKhac)) {
		t.Fatal("created_at của lượt mới phải là lúc chuyển")
	}

	// Đặt từ hôm trước: tính từ lúc chuyển.
	xua := n.webMot(t)
	if err := n.coVet(func(tx pgx.Tx) error {
		_, e := tx.Exec(n.ctx, "UPDATE shop.sales_order SET created_at = created_at - interval '1 day' WHERE id=$1", xua)
		return e
	}); err != nil {
		t.Fatal(err)
	}
	moiXua, phienXua := n.chuyen201(t, xua, n.banMoi(t, "hôm trước"))
	if n.docChu(t, `SELECT (shop.sales_order_arrived_at(o.id) = o.created_at AND shop.table_session_arrived_at($2) = o.created_at)::text FROM shop.sales_order o WHERE o.id=$1`, moiXua, phienXua) != "true" {
		t.Fatal("đơn đặt hôm trước phải tính từ lúc chuyển")
	}
	if truoc(moiXua, donKhac) {
		t.Fatal("đơn hôm trước chen lên trước")
	}
}

func TestI004_VaoBanMangTheoDauGap(t *testing.T) {
	n := dungNgoai(t)
	don := n.webMot(t)
	canDat(t, n.post(t, fmt.Sprintf("/orders/%d/urgency", don), n.quay, map[string]any{"reason": "late_pickup"}), 200)
	dau := func(id int64) string {
		return n.docChu(t, "SELECT coalesce((SELECT reason_code||' '||marked_at::text FROM shop.sales_order_urgency WHERE sales_order_id=$1 AND cleared_at IS NULL), '-')", id)
	}
	cu := dau(don)
	moi, _ := n.chuyen201(t, don, n.banMoi(t, "gấp"))
	if dau(moi) != cu || cu == "-" {
		t.Fatalf("dấu gấp %q, muốn %q", dau(moi), cu)
	}
	// Đã bỏ dấu trước khi chuyển thì không mang theo.
	don = n.webMot(t)
	canDat(t, n.post(t, fmt.Sprintf("/orders/%d/urgency", don), n.quay, map[string]any{"reason": "staff"}), 200)
	canDat(t, n.post(t, fmt.Sprintf("/orders/%d/urgency/clearing", don), n.quay, map[string]any{}), 200)
	moi, _ = n.chuyen201(t, don, n.banMoi(t, "không gấp"))
	if dau(moi) != "-" {
		t.Fatalf("dấu đã bỏ mà lượt mới %s", dau(moi))
	}
}

// A5: gửi lại cùng dấu là lượt cũ; cùng dấu khác nội dung, hay dấu mới cho đơn đã chuyển, đều bị từ chối; tạm dừng và ngoài giờ không chặn.
func TestI024_VaoBanGuiLai(t *testing.T) {
	n := dungNgoai(t)
	don, dauWeb, _ := n.webDong(t, "pickup", n.monMangDi())
	ban, banKhac := n.banMoi(t, "gửi lại"), n.banMoi(t, "bàn khác")
	dau := dauLanGui(t)
	datDongHo(t, n.luc(28, n.gioDong+3*60*60*1e9)) // ngoài giờ bán
	n.tamDung(t, n.luc(28, 0), n.luc(29, 0))
	r := n.vaoBan(t, n.quay, don, ban, dau)
	canDat(t, r, 201)
	truoc := n.anhTatCa(t)
	r2 := n.vaoBan(t, n.quay, don, ban, dau)
	canDat(t, r2, 200)
	if fmt.Sprint(r2.body) != fmt.Sprint(r.body) {
		t.Fatalf("gửi lại trả khác:\n%v\n%v", r.body, r2.body)
	}
	canMa(t, n.vaoBan(t, n.quay, don, banKhac, dau), 409, "submission_code_conflict", "")
	canMa(t, n.vaoBan(t, n.quay, don, ban, dauWeb), 409, "submission_code_conflict", "")
	canMa(t, n.vaoBan(t, n.quay, don, ban, dauLanGui(t)), 409, "order_transition_not_allowed", "")
	canMa(t, n.vaoBan(t, n.quay, r.so(t, "sales_order_id"), ban, dauLanGui(t)), 409, "order_transition_not_allowed", "")
	datDongHo(t, mocMacDinh(t))
	khac := n.webMot(t)
	canMa(t, n.vaoBan(t, n.quay, khac, ban, dau), 409, "submission_code_conflict", "")
	goi := dauLanGui(t)
	canDat(t, n.datHo(t, n.quay, ban, goi, n.dong(false)), 201)
	canMa(t, n.vaoBan(t, n.quay, khac, ban, goi), 409, "submission_code_conflict", "")
	if n.trangThaiDon(t, khac) != "in_progress" || n.docSo(t, "SELECT count(*) FROM shop.sales_order_seating WHERE from_sales_order_id=$1", don) != 1 {
		t.Fatalf("lời từ chối đã ghi; trước: %s", truoc)
	}
}

// ADR-192 điểm 9: đơn đã nhận từ trước thì chuyển được lúc tạm dừng và sau giờ bán; gọi thêm món ở chính bàn ấy vẫn bị chặn.
func TestI008_VaoBanLucTamDung(t *testing.T) {
	n := dungNgoai(t)
	for _, ca := range []struct {
		ten, ma string
		luc     time.Time
	}{
		{"tạm dừng trong giờ bán", "order_intake_paused", n.luc(27, n.gioMo+time.Hour)},
		{"sau giờ bán", "outside_selling_hours", n.luc(27, n.gioDong+5*time.Minute)},
	} {
		datDongHo(t, mocMacDinh(t))
		don, ban := n.webMot(t), n.banMoi(t, ca.ten)
		if ca.ma == "order_intake_paused" {
			n.tamDung(t, ca.luc, ca.luc.Add(10*time.Minute))
		}
		datDongHo(t, ca.luc.Add(time.Minute))
		n.chuyen201(t, don, ban)
		canMa(t, n.datHo(t, n.quay, ban, dauLanGui(t), n.dong(false)), 409, ca.ma, "")
	}
}

// Mọi trạng thái và kênh không chuyển được, thân sai, không đăng nhập, sai vai, không đứng quầy.
func TestI016_VaoBanTuChoi(t *testing.T) {
	n := dungTien(t)
	n.datNgay(t, 3)
	ban := n.banMoi(t, "từ chối")
	don := n.webMot(t)

	cho := n.web(t, dauLanGui(t), lienHeLay())
	canDat(t, cho, 201)
	huy := n.webMot(t)
	canDat(t, n.huyDon(t, n.quay, huy), 200)
	trao, tongTrao := n.donLay(t)
	n.phucVuHet(t, n.quay, trao)
	canDat(t, n.traoTaiQuay(t, n.quay, trao, thu(tongTrao, 0)), 201)
	giao, _ := n.donGiao(t)
	_, _, donBan, _ := n.phienDangPhucVu(t, "đơn bàn")
	qr := n.goiQR(t, n.capMaQR(t, n.banMoi(t, "qr2")), dauLanGui(t), n.dong(false))
	canDat(t, qr, 201)
	donQR := qr.so(t, "sales_order_id")
	canDat(t, n.duyet(t, n.quay, donQR), 200)

	truoc := n.anhTatCa(t)
	for ten, id := range map[string]int64{"chờ duyệt": cho.so(t, "sales_order_id"), "đã huỷ": huy, "đã trao": trao, "đang giao": giao, "đơn của bàn": donBan, "đơn quét mã": donQR} {
		r := n.vaoBan(t, n.quay, id, ban, dauLanGui(t))
		if r.status != 409 || r.chu("code") != "order_transition_not_allowed" {
			t.Fatalf("%s: %d %v", ten, r.status, r.body)
		}
	}
	canMa(t, n.vaoBan(t, 0, don, ban, dauLanGui(t)), 401, "unauthenticated", "")
	canMa(t, n.vaoBan(t, n.nguoi(t, "bếp", false), don, ban, dauLanGui(t)), 403, "not_on_counter_duty", "")
	canMa(t, n.vaoBan(t, n.chu, don, ban, dauLanGui(t)), 403, "not_on_counter_duty", "")
	canMa(t, n.vaoBan(t, n.quay, 1<<40, ban, dauLanGui(t)), 404, "sales_order_not_found", "")
	canMa(t, n.vaoBan(t, n.quay, don, 1<<40, dauLanGui(t)), 404, "dining_table_not_found", "")
	canMa(t, n.vaoBan(t, n.quay, 0, ban, dauLanGui(t)), 400, "invalid_request", "sales_order_id")
	canMa(t, n.vaoBan(t, n.quay, don, ban, "x"), 400, "invalid_request", "submission_code")
	canMa(t, n.vaoBan(t, n.quay, don, 0, dauLanGui(t)), 400, "invalid_request", "dining_table_id")
	canMa(t, n.post(t, fmt.Sprintf("/orders/%d/seating", don), n.quay, map[string]any{"submission_code": dauLanGui(t)}), 400, "invalid_request", "dining_table_id")
	if sau := n.anhTatCa(t); sau != truoc || n.trangThaiBan(t, ban) != "empty" {
		t.Fatalf("lời từ chối đã ghi:\n%s\n%s", truoc, sau)
	}
}

// A5 · Ax-2: hai quầy cùng chuyển một đơn (dấu khác nhau, bàn khác nhau) thì đúng một lượt; cùng dấu thì một lượt mới, còn lại đọc lại; hai đơn cùng vào một bàn trống thì một phiên.
func TestI001_VaoBanCungLuc(t *testing.T) {
	n := dungNgoai(t)
	for i := range vongDua {
		don, a, b := n.webMot(t), n.banMoi(t, fmt.Sprint("a", i)), n.banMoi(t, fmt.Sprint("b", i))
		gui := func(don, ban int64, dau string) func() int {
			return func() int { return n.vaoBan(t, n.quay, don, ban, dau).status }
		}
		ma := dua(gui(don, a, dauLanGui(t)), gui(don, b, dauLanGui(t)), gui(don, a, dauLanGui(t)))
		slices.Sort(ma)
		if !slices.Equal(ma, []int{201, 409, 409}) || n.soDongCuaBan(t, a)+n.soDongCuaBan(t, b) != 1 {
			t.Fatalf("vòng %d: %v", i, ma)
		}
		don2, c, dau := n.webMot(t), n.banMoi(t, fmt.Sprint("c", i)), dauLanGui(t)
		ma = dua(gui(don2, c, dau), gui(don2, c, dau), gui(don2, c, dau))
		slices.Sort(ma)
		if !slices.Equal(ma, []int{200, 200, 201}) {
			t.Fatalf("vòng %d cùng dấu: %v", i, ma)
		}
		// Bàn đang mở: hai lần bấm xếp hàng ở khoá phiên, không đụng nhau ở khoá duy nhất nào.
		don3, dau3 := n.webMot(t), dauLanGui(t)
		ma = dua(gui(don3, c, dau3), gui(don3, c, dau3), gui(don3, c, dau3))
		slices.Sort(ma)
		if !slices.Equal(ma, []int{200, 200, 201}) {
			t.Fatalf("vòng %d cùng dấu, bàn đang mở: %v", i, ma)
		}
		d := n.banMoi(t, fmt.Sprint("d", i))
		ma = dua(gui(n.webMot(t), d, dauLanGui(t)), gui(n.webMot(t), d, dauLanGui(t)),
			func() int { return n.datHo(t, n.quay, d, dauLanGui(t), n.dong(false)).status })
		if !slices.Equal(ma, []int{201, 201, 201}) || n.soDongCuaBan(t, d) != 1 {
			t.Fatalf("vòng %d hai đơn một bàn: %v, %d phiên", i, ma, n.soDongCuaBan(t, d))
		}
	}
}

// khopSauDua: đơn cũ hết việc, lượt mới đủ việc, mẻ và việc nói cùng một điều (I-004, I-020).
func (n ngoai) khopSauDua(t *testing.T, don int64) (moi int64) {
	t.Helper()
	moi = n.docSo(t, "SELECT to_sales_order_id FROM shop.sales_order_seating WHERE from_sales_order_id=$1", don)
	if x := n.docSo(t, "SELECT count(*) FROM shop.station_job WHERE sales_order_id=$1 AND status <> 'cancelled'", don); x != 0 {
		t.Fatalf("đơn cũ còn %d việc", x)
	}
	if co, muon := n.soViecCo(t, moi), n.soViecMuon(t, moi); co != muon {
		t.Fatalf("lượt mới %s, muốn %s", co, muon)
	}
	return moi
}

func TestI020_VaoBanCungLucVoiBep(t *testing.T) {
	n := dungNgoai(t)
	for i := range vongDua {
		don, ban := n.webMot(t), n.banMoi(t, fmt.Sprint("mẻ ", i))
		v := n.viecCua(t, don, "pending")
		ma := dua(func() int { return n.vaoBan(t, n.quay, don, ban, dauLanGui(t)).status }, func() int { return n.bamMe(t, n.quay, v...).status })
		if ma[0] != 201 || (ma[1] != 201 && ma[1] != 409) {
			t.Fatalf("vòng %d bấm mẻ: %v", i, ma)
		}
		moi := n.khopSauDua(t, don)
		if so := len(n.viecCua(t, moi, "made")); (ma[1] == 201 && so != len(v)) || (ma[1] == 409 && so != 0) {
			t.Fatalf("vòng %d: mẻ trả %d mà lượt mới có %d việc đã làm", i, ma[1], so)
		}

		don, ban = n.webMot(t), n.banMoi(t, fmt.Sprint("lùi ", i))
		me := n.bamMe(t, n.quay, n.viecCua(t, don, "pending")...)
		canDat(t, me, 201)
		ma = dua(func() int { return n.vaoBan(t, n.quay, don, ban, dauLanGui(t)).status }, func() int { return n.luiMe(t, n.quay, me.so(t, "production_batch_id")).status })
		if !slices.Equal(ma, []int{201, 200}) {
			t.Fatalf("vòng %d lùi mẻ: %v", i, ma)
		}
		if moi := n.khopSauDua(t, don); len(n.viecCua(t, moi, "made")) != 0 {
			t.Fatalf("vòng %d: mẻ đã lùi mà lượt mới còn việc đã làm", i)
		}

		// Đem ra từng cái trên đơn cũ cùng lúc: cái đã đem ra đi theo.
		don, ban = n.webMot(t), n.banMoi(t, fmt.Sprint("ra ", i))
		canDat(t, n.bamMe(t, n.quay, n.viecCua(t, don, "pending")...), 201)
		mot := n.viecCua(t, don, "made")[0]
		muc := n.mucCua(t, mot, 1)
		ma = dua(func() int { return n.vaoBan(t, n.quay, don, ban, dauLanGui(t)).status }, func() int { return n.raBanSo(t, n.quay, 0, don, muc).status })
		if ma[0] != 201 || (ma[1] != 200 && ma[1] != 409) {
			t.Fatalf("vòng %d đem ra: %v", i, ma)
		}
		if so := len(n.viecCua(t, n.khopSauDua(t, don), "served")); (ma[1] == 200) != (so == 1) {
			t.Fatalf("vòng %d: đem ra trả %d mà lượt mới có %d cái đã ra", i, ma[1], so)
		}
	}
}

// Dựng tất định: lần chuyển đang chờ phiên của bàn thì quầy bấm xong một mẻ của đơn ấy. Lần chuyển chưa khoá mẻ đó, nên phải làm lại từ đầu và chờ
// ai đang giữ mẻ; đi tiếp là khoá ngược thứ tự với cửa lùi mẻ.
func TestI020_VaoBanDocLaiMeSauKhiCho(t *testing.T) {
	n := dungNgoai(t)
	ban, phien, _, _ := n.phienDangPhucVu(t, "chờ mẻ")
	don := n.webMot(t)
	giu := func(sql string, ma int64) pgx.Tx {
		t.Helper()
		tx, err := n.pool.Begin(n.ctx) // owner là một kết nối đơn, không giữ được hai khoá riêng
		if err == nil {
			_, err = tx.Exec(n.ctx, sql, ma)
		}
		if err != nil {
			t.Fatal(err)
		}
		return tx
	}
	xong := make(chan traLoi, 1)
	cho := func(tx pgx.Tx, cua string) { // chờ tới khi có người bị đúng giao dịch này chặn, không đoán bằng giờ
		t.Helper()
		var pid int64
		if err := tx.QueryRow(n.ctx, "SELECT pg_backend_pid()").Scan(&pid); err != nil {
			t.Fatal(err)
		}
		for het := time.Now().Add(10 * time.Second); n.docSo(t, "SELECT count(*) FROM pg_stat_activity WHERE $1::int = ANY(pg_blocking_pids(pid))", pid) == 0; time.Sleep(5 * time.Millisecond) {
			if len(xong) > 0 || time.Now().After(het) {
				t.Fatalf("lần chuyển không chờ khoá %s", cua)
			}
		}
	}
	giuPhien := giu("SELECT 1 FROM shop.table_session WHERE id=$1 FOR UPDATE", phien)
	defer giuPhien.Rollback(n.ctx)
	go func() { xong <- n.vaoBan(t, n.quay, don, ban, dauLanGui(t)) }()
	cho(giuPhien, "phiên")
	v := n.viecCua(t, don, "pending")
	me := n.bamMe(t, n.quay, v...)
	canDat(t, me, 201)
	giuMe := giu("SELECT 1 FROM shop.production_batch WHERE id=$1 FOR UPDATE", me.so(t, "production_batch_id"))
	defer giuMe.Rollback(n.ctx)
	if err := giuPhien.Commit(n.ctx); err != nil {
		t.Fatal(err)
	}
	cho(giuMe, "mẻ")
	if err := giuMe.Commit(n.ctx); err != nil {
		t.Fatal(err)
	}
	canDat(t, <-xong, 201)
	if moi := n.khopSauDua(t, don); len(n.viecCua(t, moi, "made")) != len(v) {
		t.Fatal("thứ vừa làm xong không theo sang lượt mới")
	}
}

func TestI014_VaoBanCungLucVoiCuaTien(t *testing.T) {
	n := dungTien(t)
	n.datNgay(t, 3)
	motBen := func(i int, viec string, ma []int) {
		t.Helper()
		if (ma[0] == 201) == (ma[1] < 300) || max(ma[0], ma[1]) != 409 {
			t.Fatalf("vòng %d %s: %v, muốn đúng một bên được", i, viec, ma)
		}
	}
	for i := range vongDua {
		vao := func(don, ban int64) func() int {
			return func() int { return n.vaoBan(t, n.quay, don, ban, dauLanGui(t)).status }
		}
		don, _, tong := n.webDong(t, "pickup", n.monMangDi())
		n.phucVuHet(t, n.quay, don)
		motBen(i, "trao tại quầy", dua(vao(don, n.banMoi(t, fmt.Sprint("trao ", i))), func() int { return n.traoTaiQuay(t, n.quay, don, thu(tong, 0)).status }))
		if x := n.docSo(t, `SELECT (SELECT count(*) FROM shop.bill WHERE sales_order_id=$1) + (SELECT count(*) FROM shop.sales_order_seating WHERE from_sales_order_id=$1)`, don); x != 1 {
			t.Fatalf("vòng %d: %d nơi thu tiền cho một đơn", i, x)
		}

		don = n.webMot(t)
		motBen(i, "huỷ", dua(vao(don, n.banMoi(t, fmt.Sprint("huỷ ", i))), func() int { return n.huyDon(t, n.quay, don).status }))
		if x := n.docSo(t, "SELECT count(*) FROM shop.sales_order_seating WHERE from_sales_order_id=$1", don); x+n.coGoiLai(t, don) != 1 {
			t.Fatalf("vòng %d: đơn huỷ phải ở đúng một nơi, bàn hoặc Cần gọi lại", i)
		}

		don = n.webMot(t)
		motBen(i, "trả trước", dua(vao(don, n.banMoi(t, fmt.Sprint("trước ", i))), func() int { return n.nhanTraTruoc(t, n.quay, don, 1000, 0).status }))

		phien, tongPhien := n.phienDaTinh(t)
		ban := n.docSo(t, "SELECT dining_table_id FROM shop.table_session_member WHERE table_session_id=$1", phien)
		motBen(i, "đóng phiên", dua(vao(n.webMot(t), ban), func() int { return n.dongPhien(t, n.quay, phien, tongPhien, 0, 0, "").status }))
	}
}

// ADR-192 điểm 10: điện thoại khách đang theo dõi đơn thấy món đã sang bàn nào, không thấy tên người bấm.
func TestI007_VaoBanTrangKhachThayBan(t *testing.T) {
	n := dungNgoai(t)
	don, dau, tong := n.webDong(t, "pickup", n.monMangDi())
	r := gin.New()
	khach.LookupRoute(r, khach.NewService(n.pool, nil))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)
	k := n.canh
	k.srv = srv
	tra := func() (map[string]any, string) {
		st, out := k.goi(t, "POST", "/online-orders/lookup", 0, map[string]any{"submission_codes": []string{dau}})
		if st != 200 {
			t.Fatalf("tra đơn: %d %v", st, out)
		}
		return mang(t, out, "orders")[0], fmt.Sprint(out)
	}
	if o, _ := tra(); o["seated_table_label"] != nil || o["status"] != "in_progress" {
		t.Fatalf("trước khi chuyển: %v", o)
	}
	ban := n.banMoi(t, "Bàn 7")
	moi, _ := n.chuyen201(t, don, ban)
	o, chu := tra()
	if o["seated_table_label"] != n.docChu(t, "SELECT label FROM shop.dining_table WHERE id=$1", ban) || o["status"] != "cancelled" || o["total_vnd"] != float64(tong) || o["sales_order_id"] != float64(don) {
		t.Fatalf("sau khi chuyển: %v", o)
	}
	for _, cam := range []string{n.docChu(t, "SELECT display_name FROM shop.person WHERE id=$1", n.quay), "person", fmt.Sprintf("sales_order_id:%d", moi), "table_session_id"} {
		if strings.Contains(chu, cam) {
			t.Fatalf("trang khách lộ %q: %s", cam, chu)
		}
	}
	// Quầy huỷ chính lượt ở bàn: món không còn ở bàn nào.
	canDat(t, n.huyDon(t, n.quay, moi), 200)
	if o, _ := tra(); o["seated_table_label"] != nil || o["status"] != "cancelled" {
		t.Fatalf("lượt ở bàn đã huỷ mà trang khách vẫn báo bàn: %v", o)
	}
	// Đơn huỷ thật thì không có nhãn bàn.
	huy, dauHuy, _ := n.webDong(t, "pickup", n.monMangDi())
	canDat(t, n.huyDon(t, n.quay, huy), 200)
	dau = dauHuy
	if o, _ := tra(); o["seated_table_label"] != nil || o["status"] != "cancelled" {
		t.Fatalf("đơn huỷ thường: %v", o)
	}
}
