package don_test

import (
	"context"
	"testing"
	"time"

	"banhcuon/be/internal/ket"
	"banhcuon/be/internal/ngayban"
	"github.com/jackc/pgx/v5"
)

// TKY-18 (ADR-187 điểm 3): đóng ngày cũ không đếm két. Ngày ở năm 1997 vì database chỉ nhận ngày đã qua theo đồng hồ của nó.
func ngayKhongDem(t *testing.T, n tien, day int) string {
	t.Helper()
	moc := time.Date(1997, 6, day, 7, 0, 0, 0, n.loc)
	goc := ngayban.DongHo
	ngayban.DongHo = func(context.Context, pgx.Tx) (time.Time, error) { return moc, nil }
	t.Cleanup(func() { ngayban.DongHo = goc })
	datDongHo(t, moc)
	return moc.Format(time.DateOnly)
}
func dongKhongDem(t *testing.T, n tien, who int64, day string, reason any) traLoi {
	t.Helper()
	return n.post(t, "/sale-days/"+day+"/uncounted-closing", who, map[string]any{"reason": reason})
}
func soNgayKhongDem(t *testing.T, n tien, day string) int64 {
	t.Helper()
	return n.docSo(t, "SELECT count(*) FROM shop.uncounted_day WHERE sale_date=$1::date", day)
}

func TestI021_DongNgayKhongDemTuChoi(t *testing.T) {
	n := dungTien(t)
	const cu = "1997-06-01"
	homNay := ngayKhongDem(t, n, 2)
	for _, x := range []any{nil, "", " \t\n ", "\u2003"} {
		canMa(t, dongKhongDem(t, n, 0, cu, x), 400, "invalid_request", "reason")
	}
	canMa(t, dongKhongDem(t, n, 0, "1997-02-30", "quên"), 400, "invalid_request", "sale_date")
	canMa(t, dongKhongDem(t, n, 0, cu, "quên"), 401, "unauthenticated", "")
	canMa(t, dongKhongDem(t, n, n.quay, cu, "quên"), 403, "owner_only", "")
	canMa(t, dongKhongDem(t, n, n.chu, homNay, "quên"), 400, "invalid_request", "sale_date")
	canMa(t, dongKhongDem(t, n, n.chu, "1997-06-03", "quên"), 400, "invalid_request", "sale_date")
	// Còn lượt bán trên giấy chưa nhập.
	canDat(t, khaiGiay(t, n, n.chu, cu, 2), 201)
	canMa(t, dongKhongDem(t, n, n.chu, cu, "quên"), 409, "paper_entries_pending", "")
	// Ngày đã đếm, rồi ngày đã đối soát: đi đường đối soát, không đi đường này.
	duKetGiay(t, n)
	ngayKhongDem(t, n, 3)
	canMa(t, dongKhongDem(t, n, n.chu, homNay, "quên"), 409, "cash_day_counted", "")
	canDat(t, n.post(t, "/sale-days/"+homNay+"/reconciliation", n.chu, map[string]any{}), 201)
	canMa(t, dongKhongDem(t, n, n.chu, homNay, "quên"), 409, "cash_day_counted", "")
	if soNgayKhongDem(t, n, cu)+soNgayKhongDem(t, n, homNay) != 0 {
		t.Fatal("lời từ chối vẫn đóng ngày")
	}
}

func TestI021_NgayKhongDemKhongBaoGioLaKhop(t *testing.T) {
	n := dungTien(t)
	const cu = "1997-07-08"
	moc := time.Date(1997, 7, 10, 7, 0, 0, 0, n.loc)
	goc := ngayban.DongHo
	ngayban.DongHo = func(context.Context, pgx.Tx) (time.Time, error) { return moc, nil }
	t.Cleanup(func() { ngayban.DongHo = goc })
	r := dongKhongDem(t, n, n.chu, cu, "  quên đếm, về sớm  ")
	canDat(t, r, 201)
	if r.chu("reason") != "quên đếm, về sớm" || r.chu("sale_date") != cu ||
		n.docSo(t, "SELECT count(*) FROM shop.uncounted_day WHERE id=$1 AND person_id=$2 AND reason='quên đếm, về sớm' AND created_at IS NOT NULL", r.so(t, "uncounted_day_id"), n.chu) != 1 {
		t.Fatalf("vết: %v", r.body)
	}
	canMa(t, dongKhongDem(t, n, n.chu, cu, "lần hai"), 409, "sale_day_closed_uncounted", "")
	// Ba cửa của két nói đúng kết cục, không số lệch nào.
	canMa(t, ketGiay(t, n, cu), 409, "sale_day_closed_uncounted", "")
	canMa(t, n.post(t, "/sale-days/"+cu+"/reconciliation", n.chu, map[string]any{"gap_explanation": "bù"}), 409, "sale_day_closed_uncounted", "")
	canMa(t, suaXap(t, n, cu, "đếm bù", []xap{{1000, 1000}}), 409, "sale_day_closed_uncounted", "")
	tt, err := ket.NewService(n.pool).DocTrangThaiNgay(n.ctx, cu)
	if err != nil || tt.Status == nil || *tt.Status != "uncounted" || !tt.DaDong() {
		t.Fatalf("trạng thái %+v %v", tt, err)
	}
	khac, err := ket.NewService(n.pool).DocTrangThaiNgay(n.ctx, "1997-07-09")
	if err != nil || khac.Status != nil || khac.DaDong() {
		t.Fatalf("ngày chưa đóng: %+v %v", khac, err)
	}
}

// Mọi chỗ khoá theo ngày đã đối soát đều hỏi ngayban.DaKy hoặc trigger số đếm; ca này đi hết các cửa ấy với ngày đóng không đếm.
func TestI021_NgayKhongDemKhoaNhuNgayDaDoiSoat(t *testing.T) {
	n := dungTien(t)
	hd, _ := n.hoaDonBan(t)
	don, tienDon := n.donLay(t)
	n.phucVuHet(t, n.quay, don)
	donTra, _ := n.donLay(t)
	r := n.nhanTraTruoc(t, n.quay, donTra, 1000, 0)
	canDat(t, r, 201)
	khoan := r.so(t, "prepayment_id")
	phNo, tongNo := n.phienDaTinh(t)
	r = n.dongPhien(t, n.quay, phNo, 0, 0, tongNo, "anh Ba")
	canDat(t, r, 201)
	hdNo := r.so(t, "bill_id")
	phien, tongPhien := n.phienDaTinh(t)
	ban := n.docSo(t, "SELECT min(id) FROM shop.dining_table")
	ngayKhongDem(t, n, 21)
	const cu = "1997-06-20"
	canDat(t, dongKhongDem(t, n, n.chu, cu, "quên"), 201)
	if cu != ngayKhongDem(t, n, 20) {
		t.Fatal("ngày lệch")
	}
	truoc := n.demTien(t)
	canMa(t, n.traoTaiQuay(t, n.quay, don, thu(tienDon, 0)), 409, "sale_day_reconciled", "")
	canMa(t, n.hoan(t, n.quay, hd, 1000, "cash", "cash", "hoàn"), 409, "sale_day_reconciled", "")
	canMa(t, n.nhanTraTruoc(t, n.quay, don, 1000, 0), 409, "sale_day_reconciled", "")
	canMa(t, n.traLai(t, n.quay, khoan, "cash", 1000, 0, "khách thôi"), 409, "sale_day_reconciled", "")
	canMa(t, n.thuNo(t, n.quay, hdNo, 1000, 0), 409, "sale_day_reconciled", "")
	canMa(t, n.dongPhien(t, n.quay, phien, tongPhien, 0, 0, ""), 409, "sale_day_reconciled", "")
	canMa(t, n.khaiDauKet(t, n.chu, []xap{{1000, 1000}}), 409, "sale_day_reconciled", "")
	canMa(t, n.demKet(t, n.chu, []xap{{1000, 1000}}), 409, "sale_day_reconciled", "")
	canMa(t, khaiGiay(t, n, n.chu, cu, 1), 409, "sale_day_reconciled", "")
	canMa(t, n.nhapBu(t, n.quay, cu, n.luotBan(1, time.Date(1997, 6, 20, 7, 30, 0, 0, n.loc), ban, 1000)), 409, "sale_day_reconciled", "")
	n.khongDoi(t, truoc, "cửa tiền ngày đóng không đếm")
}

// Lần ghi khác đang giữ khoá chung của ngày thì cửa đóng phải đợi: đóng trước khi lần khai sổ giấy ấy xong là khoá một ngày còn lượt chưa nhập.
func TestI021_DongKhongDemDoiLanGhiDangDo(t *testing.T) {
	n := dungTien(t)
	const cu = "1997-05-01"
	ngayKhongDem(t, n, 25)
	tx, err := n.pool.Begin(n.ctx)
	if err != nil {
		t.Fatal(err)
	}
	defer tx.Rollback(n.ctx)
	if err = ngayban.Khoa(n.ctx, tx, cu, false); err != nil {
		t.Fatal(err)
	}
	if _, err = tx.Exec(n.ctx, "SELECT set_config('shop.actor_person_id', ($1::bigint)::text, true)", n.chu); err != nil {
		t.Fatal(err)
	}
	if _, err = tx.Exec(n.ctx, "INSERT INTO shop.paper_ledger(sale_date, entry_count) VALUES ($1::date, 2)", cu); err != nil {
		t.Fatal(err)
	}
	xong := make(chan traLoi, 1)
	go func() { xong <- dongKhongDem(t, n, n.chu, cu, "quên") }()
	select {
	case r := <-xong:
		t.Fatalf("cửa đóng không đợi: %d %v", r.status, r.body)
	case <-time.After(700 * time.Millisecond):
	}
	if err = tx.Commit(n.ctx); err != nil {
		t.Fatal(err)
	}
	canMa(t, <-xong, 409, "paper_entries_pending", "")
}
