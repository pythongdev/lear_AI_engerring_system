// VDB-10 (ADR-188 điểm 6) — đóng bàn bỏ quên từ hôm trước qua chính cửa đóng phiên. Viết 2026-12-29, Claude.
package don_test

import (
	"fmt"
	"sync"
	"testing"
	"time"

	"github.com/jackc/pgx/v5"
)

// luiDon dời giờ gọi của một đơn: cửa tạo đơn lấy đồng hồ database, còn ngày bán của test là tháng 3/2031.
func (n tien) luiDon(t *testing.T, don int64, luc time.Time) {
	t.Helper()
	if err := n.coVet(func(tx pgx.Tx) error {
		_, err := tx.Exec(n.ctx, "UPDATE shop.sales_order SET created_at = $2 WHERE id = $1", don, luc)
		return err
	}); err != nil {
		t.Fatal(err)
	}
}

// banQuen: bàn gọi lúc `luc`, đã ra hết, đã tính tiền. Trả nhãn bàn, phiên, tổng.
func (n tien) banQuen(t *testing.T, luc time.Time) (ban int64, phien, tong int64) {
	t.Helper()
	ban, phien, don, tong := n.phienDangPhucVu(t, banTien())
	n.xong(t, don)
	n.luiDon(t, don, luc)
	canDat(t, n.tinhTien(t, n.quay, phien), 200)
	return ban, phien, tong
}

func (n tien) dongDaTra(t *testing.T, nguoi, phien, tienMat, chuyenKhoan int64) traLoi {
	t.Helper()
	return n.post(t, fmt.Sprintf("/table-sessions/%d/closing", phien), nguoi,
		map[string]any{"cash_vnd": tienMat, "transfer_vnd": chuyenKhoan, "debt_vnd": 0, "paid_earlier": true})
}

func canKhoan(t *testing.T, body map[string]any, muon ...map[string]any) {
	t.Helper()
	ds, ok := body["paid_earlier_bills"].([]any)
	if !ok || len(ds) != len(muon) {
		t.Fatalf("paid_earlier_bills: muốn %d khoản, nhận %v", len(muon), body["paid_earlier_bills"])
	}
	for i, m := range muon {
		if co := fmt.Sprint(ds[i]); co != fmt.Sprint(m) {
			t.Fatalf("khoản %d:\n muốn %v\n có   %v", i, m, co)
		}
	}
}

// A2: từ lúc đóng phiên tới bảng đối soát. Két thiếu đúng số tiền mặt của khoản, và khoản có tên bàn, ngày mở.
func TestI015_KhachTraTuTruocDongPhienToiDoiSoat(t *testing.T) {
	n := dungTien(t)
	n.datNgay(t, 23)
	ban, phien, tong := n.banQuen(t, n.moc(1))
	mat := nghin(tong / 3)
	canDat(t, n.khaiDauKet(t, n.quay, dauKetMau()), 201)
	r := n.dongDaTra(t, n.quay, phien, mat, tong-mat)
	canDat(t, r, 201)
	hd := r.so(t, "bill_id")
	if s := n.docChu(t, "SELECT sale_date || ' ' || paid_earlier_date || ' ' || cash_vnd || ' ' || transfer_vnd || ' ' || debt_vnd FROM shop.bill WHERE id=$1", hd); s != fmt.Sprintf("%s %s %d %d 0", ngayChu(23), ngayChu(1), mat, tong-mat) {
		t.Fatalf("hoá đơn: %s", s)
	}
	if s := n.trangThaiBan(t, ban); s != "needs_cleaning" {
		t.Fatalf("đóng xong bàn phải chờ dọn, nhận %s", s)
	}
	// Một bàn trả bình thường trong ngày: vào sổ, không vào danh sách.
	hdThuong, tongThuong := n.hoaDonBan(t)
	canDat(t, n.demKet(t, n.quay, append(dauKetMau(), xap{1, tongThuong})), 201)
	so := n.docDoiSoat(t, n.chu, 23)
	canDat(t, so, 200)
	if so.so(t, "gap_vnd") != -mat || so.so(t, "expected_vnd") != mat+tongThuong {
		t.Fatalf("lệch phải đúng bằng tiền mặt của khoản (%d): %v", mat, so.body)
	}
	nhan := n.docChu(t, "SELECT label FROM shop.dining_table WHERE id=$1", ban)
	khoan := map[string]any{"bill_id": float64(hd), "tables": []any{nhan}, "opened_on": ngayChu(1), "cash_vnd": float64(mat), "transfer_vnd": float64(tong - mat)}
	canKhoan(t, so.body, khoan)
	// Lệch đã có tên nhưng chủ quán vẫn phải viết giải thích khi ký ngày.
	canMa(t, n.doiSoatXong(t, n.chu, 23), 422, "gap_explanation_required", "")
	canDat(t, n.doiSoatGiaiThich(t, n.chu, 23, "Bàn quên bấm từ hôm trước"), 201)
	if n.docSo(t, "SELECT count(*) FROM shop.bill WHERE id=$1 AND paid_earlier_date IS NULL", hdThuong) != 1 {
		t.Fatal("hoá đơn thường không được mang ghi chú")
	}
}

// A1: bàn của hôm nay, hay bàn cũ có khách hôm nay gọi thêm, thì backend từ chối và không ghi gì.
func TestI015_KhachTraTuTruocTuChoi(t *testing.T) {
	n := dungTien(t)
	n.datNgay(t, 24)
	dau := time.Date(2031, 3, 24, 0, 0, 0, 0, n.loc)
	const ma = "table_session_not_from_earlier_day"

	_, homNay, tong := n.banQuen(t, dau) // đúng 00:00 của ngày đóng là hôm nay
	truoc := n.demTien(t)
	canMa(t, n.dongDaTra(t, n.quay, homNay, tong, 0), 409, ma, "")
	n.khongDoi(t, truoc, "bàn của hôm nay")

	// Bàn cũ, khách hôm nay gọi thêm còn chờ ra.
	ban, cu, don1, _ := n.phienDangPhucVu(t, banTien())
	n.xong(t, don1)
	n.luiDon(t, don1, n.moc(1))
	r := n.datHo(t, n.quay, ban, dauLanGui(t), n.dong(false))
	canDat(t, r, 201)
	don2 := r.so(t, "sales_order_id")
	n.luiDon(t, don2, n.moc(24))
	tt := n.tinhTien(t, n.quay, cu)
	canDat(t, tt, 200)
	due := tt.so(t, "due_vnd")
	truoc = n.demTien(t)
	canMa(t, n.dongDaTra(t, n.quay, cu, due, 0), 409, ma, "")
	n.khongDoi(t, truoc, "bàn cũ có khách mới")
	if v := n.viecCua(t, don2, "pending"); len(v) == 0 {
		t.Fatal("bị từ chối mà việc bếp của khách mới đã bị huỷ")
	}

	// Đúng bàn cũ: hình sai, thiếu tiền, sai vai.
	_, phien, tong := n.banQuen(t, dau.Add(-time.Second))
	truoc = n.demTien(t)
	canMa(t, n.dongDaTra(t, n.quay, phien, 0, 0), 400, "invalid_request", "paid_earlier")
	canMa(t, n.post(t, fmt.Sprintf("/table-sessions/%d/closing", phien), n.quay,
		map[string]any{"cash_vnd": 0, "transfer_vnd": 0, "debt_vnd": tong, "debtor_name": "Anh Tư", "paid_earlier": true}), 400, "invalid_request", "paid_earlier")
	canMa(t, n.dongDaTra(t, n.quay, phien, tong-1, 0), 422, "payment_parts_mismatch", "")
	canMa(t, n.dongDaTra(t, 0, phien, tong, 0), 401, "unauthenticated", "")
	canMa(t, n.dongDaTra(t, n.nguoi(t, "ngoài quầy", false), phien, tong, 0), 403, "not_on_counter_duty", "")
	n.khongDoi(t, truoc, "đóng kèm ghi chú")

	// Chưa bấm tính tiền thì sai trạng thái, dù bàn đúng là từ hôm trước.
	_, dang, don3, _ := n.phienDangPhucVu(t, banTien())
	n.xong(t, don3)
	n.luiDon(t, don3, n.moc(1))
	canMa(t, n.dongDaTra(t, n.quay, dang, 1000, 0), 409, "table_session_transition_not_allowed", "")

	// Chủ quán không đứng quầy đóng được; gửi lại thì bị từ chối, vẫn một hoá đơn.
	canDat(t, n.dongDaTra(t, n.chu, phien, 0, tong), 201)
	canMa(t, n.dongDaTra(t, n.chu, phien, 0, tong), 409, "table_session_transition_not_allowed", "")
	if c := n.docSo(t, "SELECT count(*) FROM shop.bill WHERE table_session_id=$1", phien); c != 1 {
		t.Fatalf("muốn một hoá đơn, có %d", c)
	}
}

// Hai người bấm cùng lúc: đúng một hoá đơn. A3: khách chưa trả thì nợ có tên, không mang ghi chú.
func TestI005_BanBoQuenHaiNguoiBamVaGhiNo(t *testing.T) {
	n := dungTien(t)
	n.datNgay(t, 24)
	_, phien, tong := n.banQuen(t, n.moc(1))
	ma := make([]int, 2)
	var wg sync.WaitGroup
	for i, ai := range []int64{n.quay, n.chu} {
		wg.Add(1)
		go func() {
			defer wg.Done()
			ma[i], _ = n.goi(t, "POST", fmt.Sprintf("/table-sessions/%d/closing", phien), ai,
				map[string]any{"cash_vnd": tong, "transfer_vnd": 0, "debt_vnd": 0, "paid_earlier": true})
		}()
	}
	wg.Wait()
	if ma[0]+ma[1] != 201+409 {
		t.Fatalf("muốn một 201 và một 409, nhận %v", ma)
	}
	_, no, tongNo := n.banQuen(t, n.moc(1))
	canMa(t, n.dongPhien(t, n.quay, no, 0, 0, tongNo, ""), 422, "debtor_name_mismatch", "")
	r := n.dongPhien(t, n.quay, no, 0, 0, tongNo, "Anh Tư")
	canDat(t, r, 201)
	if n.docSo(t, "SELECT count(*) FROM shop.bill WHERE id=$1 AND debtor_name='Anh Tư' AND debt_vnd=$2 AND paid_earlier_date IS NULL", r.so(t, "bill_id"), tongNo) != 1 {
		t.Fatal("khoản nợ của bàn bỏ quên sai")
	}
}

// Lượt đã huỷ của hôm nay không cản ghi chú; lượt khách gửi mà chưa ai duyệt không làm ngày mở bàn.
func TestI015_KhachTraTuTruocBoQuaLuotKhongTinhTien(t *testing.T) {
	n := dungTien(t)
	n.datNgay(t, 24)
	ngayMo := func(r traLoi) string {
		return n.docChu(t, "SELECT paid_earlier_date::text FROM shop.bill WHERE id=$1", r.so(t, "bill_id"))
	}

	ban, phien, don, tong := n.phienDangPhucVu(t, banTien())
	n.xong(t, don)
	n.luiDon(t, don, n.moc(1))
	r := n.datHo(t, n.quay, ban, dauLanGui(t), n.dong(false))
	canDat(t, r, 201)
	n.luiDon(t, r.so(t, "sales_order_id"), n.moc(24))
	canDat(t, n.huyDon(t, n.quay, r.so(t, "sales_order_id")), 200)
	canDat(t, n.tinhTien(t, n.quay, phien), 200)
	dong := n.dongDaTra(t, n.quay, phien, tong, 0)
	canDat(t, dong, 201)
	if s := ngayMo(dong); s != ngayChu(1) {
		t.Fatalf("bàn có lượt hôm nay đã huỷ: ngày mở %s", s)
	}

	ban, phien, don, tong = n.phienDangPhucVu(t, banTien())
	n.xong(t, don)
	n.luiDon(t, don, n.moc(5))
	q := n.goiQR(t, n.capMaQR(t, ban), dauLanGui(t), n.dong(false))
	canDat(t, q, 201)
	n.luiDon(t, q.so(t, "sales_order_id"), n.moc(3))
	canDat(t, n.tinhTien(t, n.quay, phien), 200)
	dong = n.dongDaTra(t, n.quay, phien, tong, 0)
	canDat(t, dong, 201)
	if s := ngayMo(dong); s != ngayChu(5) {
		t.Fatalf("lượt chưa duyệt không được làm ngày mở bàn, nhận %s", s)
	}
}
