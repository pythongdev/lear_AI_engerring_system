// Test cửa đọc Nhịp ngày (QLN-07, ADR-165). Claude viết TRƯỚC khi có package nhipngay; Gemini thi công theo phiếu.
//
// Hợp đồng Claude chốt trong test này (2026-12-17, trong khung ADR-165), lớp chu_quan, chỉ đọc:
//   - GET /day-rhythm?sale_date=YYYY-MM-DD (vắng ⇒ hôm nay theo lịch Việt Nam) ⇒ 200 DayRhythm:
//     { sale_date, sample_dates: [D−28, D−21, D−14, D−7], days_counted, slots: 10 × { start "HH:MM", order_count,
//     average_orders: "x.y" | null }, peak_from | null, peak_to | null, quiet_from | null, read_at }.
//   - Đơn tính: status <> 'cancelled' và có hoá đơn (của đơn, hoặc của phiên bàn chứa đơn); mốc là created_at giờ Việt Nam.
//   - Thứ tự xét: hình (400 invalid_request field sale_date) → quyền (403 owner_only, 401 unauthenticated) → đọc.
package nhipngay_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"reflect"
	"testing"
	"time"

	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/nhipngay"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

type khung struct {
	ctx   context.Context
	srv   *httptest.Server
	owner *pgx.Conn
	chu   int64
	nv    int64
}

func (k khung) coVet(fn func(pgx.Tx) error) error {
	return pgx.BeginFunc(k.ctx, k.owner, func(tx pgx.Tx) error {
		if _, err := tx.Exec(k.ctx, `WITH co AS (SELECT id FROM shop.person WHERE display_name = 'test-người dựng dữ liệu' ORDER BY id LIMIT 1),
			moi AS (INSERT INTO shop.person (display_name) SELECT 'test-người dựng dữ liệu' WHERE NOT EXISTS (SELECT 1 FROM co) RETURNING id)
			SELECT set_config('shop.actor_person_id', id::text, true), set_config('shop.revision_reason', 'test-dựng dữ liệu', true)
			FROM (SELECT id FROM co UNION ALL SELECT id FROM moi) p`); err != nil {
			return err
		}
		return fn(tx)
	})
}

func (k khung) so(t *testing.T, sql string, args ...any) int64 {
	t.Helper()
	var n int64
	if err := k.coVet(func(tx pgx.Tx) error { return tx.QueryRow(k.ctx, sql, args...).Scan(&n) }); err != nil {
		t.Fatalf("%s: %v", sql, err)
	}
	return n
}

var dem int

func (k khung) nguoi(t *testing.T, ten string, chu bool) int64 {
	t.Helper()
	id := k.so(t, "INSERT INTO shop.person (display_name, is_owner) VALUES ($1, $2) RETURNING id", ten+" · "+t.Name(), chu)
	dem++
	u := fmt.Sprintf("qln07-%d-%d", id, dem)
	role := "quay"
	if chu {
		role = "owner"
	}
	k.so(t, `INSERT INTO shop.account (username, email, requested_display_name, status, person_id, role_code, decided_at,
		decided_by_person_id) VALUES ($1, $1 || '@vi-du.test', $2, 'hoat_dong', $3, $4, now(), $3) RETURNING id`, u, ten, id, role)
	return id
}

// Kiểu đơn mồi.
const (
	mangDi   = "mang_di"   // đơn mang đi có hoá đơn — tính
	taiBan   = "tai_ban"   // đơn tại bàn, hoá đơn của phiên bàn — tính
	daHuy    = "da_huy"    // đơn huỷ — không tính
	chuaThu  = "chua_thu"  // đơn chưa có hoá đơn — không tính
	dangAn   = "dang_an"   // TQ3-08: đơn đã duyệt của bàn còn mở, chưa thu tiền
	choDuyet = "cho_duyet" // TQ3-08: đơn chờ duyệt
)

// don thêm n đơn cùng kiểu, mốc `ngay giờ` giờ Việt Nam.
func (k khung) don(t *testing.T, ngay, gio, kieu string, n int) {
	t.Helper()
	moc := ngay + " " + gio + "+07"
	for i := 0; i < n; i++ {
		dem++
		err := k.coVet(func(tx pgx.Tx) error {
			if _, e := tx.Exec(k.ctx, "SET CONSTRAINTS ALL DEFERRED"); e != nil {
				return e
			}
			switch kieu {
			case taiBan:
				_, e := tx.Exec(k.ctx, `DO $$ DECLARE ban bigint; s bigint; BEGIN
					INSERT INTO shop.dining_table(label) VALUES ('test-qln07-ban-`+fmt.Sprint(dem)+`') RETURNING id INTO ban;
					INSERT INTO shop.table_session(status) VALUES ('closed') RETURNING id INTO s;
					INSERT INTO shop.table_session_member(table_session_id,dining_table_id,session_closed,cleaned_at)
					  VALUES (s,ban,true,'`+moc+`'::timestamptz + interval '50 minutes');
					INSERT INTO shop.sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,created_at)
					  VALUES ('staff_pos','completed',s,ban,gen_random_uuid()::text,'`+moc+`');
					INSERT INTO shop.bill(table_session_id,due_vnd,cash_vnd,booked_at,sale_date)
					  VALUES (s,1000,1000,'`+moc+`'::timestamptz + interval '10 minutes',
					    (('`+moc+`'::timestamptz + interval '10 minutes') AT TIME ZONE 'Asia/Ho_Chi_Minh')::date);
				END $$`)
				return e
			case dangAn:
				_, e := tx.Exec(k.ctx, `DO $$ DECLARE ban bigint; s bigint; BEGIN
					INSERT INTO shop.dining_table(label) VALUES ('test-tq308-ban-`+fmt.Sprint(dem)+`') RETURNING id INTO ban;
					INSERT INTO shop.table_session(status) VALUES ('serving') RETURNING id INTO s;
					INSERT INTO shop.table_session_member(table_session_id,dining_table_id,session_closed) VALUES (s,ban,false);
					INSERT INTO shop.sales_order(channel_code,status,table_session_id,dining_table_id,submission_code,created_at)
					  VALUES ('staff_pos','in_progress',s,ban,gen_random_uuid()::text,'`+moc+`');
				END $$`)
				return e
			default:
				status := map[string]string{mangDi: "completed", daHuy: "cancelled", chuaThu: "confirmed", choDuyet: "pending_confirmation"}[kieu]
				var o int64
				if e := tx.QueryRow(k.ctx, `INSERT INTO shop.sales_order(channel_code,status,handover_code,customer_phone,
					delivery_address,customer_needed_at,submission_code,created_at)
					VALUES ('pickup',$1,'shop_pickup','0900000000','test-address',$2::timestamptz,gen_random_uuid()::text,$2::timestamptz)
					RETURNING id`, status, moc).Scan(&o); e != nil {
					return e
				}
				if kieu != mangDi {
					return nil
				}
				_, e := tx.Exec(k.ctx, `INSERT INTO shop.bill(sales_order_id,due_vnd,cash_vnd,booked_at,sale_date)
					VALUES ($1,1000,1000,$2::timestamptz + interval '10 minutes',
					(($2::timestamptz + interval '10 minutes') AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)`, o, moc)
				return e
			}
		})
		if err != nil {
			t.Fatalf("mồi đơn %s %s %s: %v", ngay, gio, kieu, err)
		}
	}
}

func dung(t *testing.T) khung {
	t.Helper()
	ctx, cancel := context.WithTimeout(context.Background(), 120*time.Second)
	t.Cleanup(cancel)
	pool, err := postgres.Open(ctx, testhelper.AppDSN(t), testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)
	owner, err := pgx.Connect(ctx, testhelper.OwnerDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { owner.Close(context.Background()) })
	r := gin.New()
	r.HandleMethodNotAllowed = true
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(pool)))
	nhipngay.Routes(r, nhipngay.NewService(pool))
	srv := httptest.NewServer(r)
	t.Cleanup(srv.Close)
	k := khung{ctx: ctx, srv: srv, owner: owner}
	k.chu = k.nguoi(t, "test-chủ quán", true)
	k.nv = k.nguoi(t, "test-người làm", false)
	return k
}

type traVe struct {
	status int
	raw    string
	body   map[string]any
}

func (k khung) goi(t *testing.T, path string, nguoi int64) traVe {
	t.Helper()
	req, err := http.NewRequestWithContext(k.ctx, "GET", k.srv.URL+path, nil)
	if err != nil {
		t.Fatal(err)
	}
	if nguoi != 0 {
		req.AddCookie(&http.Cookie{Name: taikhoan.CookiePhien, Value: testhelper.Session(t, nguoi)})
	}
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	var buf bytes.Buffer
	_, _ = buf.ReadFrom(res.Body)
	out := traVe{status: res.StatusCode, raw: buf.String(), body: map[string]any{}}
	_ = json.Unmarshal(buf.Bytes(), &out.body)
	t.Logf("GET %s ⇒ %d %s", path, out.status, out.raw)
	return out
}

func tuChoi(t *testing.T, r traVe, status int, code, field string) {
	t.Helper()
	if r.status != status || r.body["code"] != code || (field != "" && r.body["field"] != field) {
		t.Fatalf("muốn %d %s field=%q, nhận %d %s", status, code, field, r.status, r.raw)
	}
}

// ngay trả D − n ngày, D dạng YYYY-MM-DD.
func ngay(d string, n int) string {
	x, _ := time.Parse("2006-01-02", d)
	return x.AddDate(0, 0, -n).Format("2006-01-02")
}

var oGio = []string{"06:00", "06:30", "07:00", "07:30", "08:00", "08:30", "09:00", "09:30", "10:00", "10:30"}

// nhip đọc cửa cho chủ quán và tách mười ô thành hai mảng: tổng đơn và trung bình (nil ⇒ "null").
func (k khung) nhip(t *testing.T, d string) (traVe, []int64, []string) {
	t.Helper()
	r := k.goi(t, "/day-rhythm?sale_date="+d, k.chu)
	if r.status != 200 {
		t.Fatalf("muốn 200, nhận %d %s", r.status, r.raw)
	}
	slots, _ := r.body["slots"].([]any)
	if len(slots) != 10 || r.body["sale_date"] != d || r.body["read_at"] == nil {
		t.Fatalf("DayRhythm sai hình: %s", r.raw)
	}
	var tong []int64
	var tb []string
	for i, x := range slots {
		m, _ := x.(map[string]any)
		if m["start"] != oGio[i] {
			t.Fatalf("ô %d phải bắt đầu %s: %s", i, oGio[i], r.raw)
		}
		n, _ := m["order_count"].(float64)
		tong = append(tong, int64(n))
		if v, ok := m["average_orders"].(string); ok {
			tb = append(tb, v)
		} else {
			tb = append(tb, "null")
		}
	}
	want := []any{ngay(d, 28), ngay(d, 21), ngay(d, 14), ngay(d, 7)}
	if !reflect.DeepEqual(r.body["sample_dates"], want) {
		t.Fatalf("sample_dates phải là bốn ngày cùng thứ cũ → mới %v: %s", want, r.raw)
	}
	return r, tong, tb
}

// Acceptance 1: dữ liệu mồi biết trước cho đúng số mỗi nửa giờ; Đông nhất và Vắng từ theo luật ADR-165.
func TestQC14_NhipNgayDuLieuMoiChoDungSoMoiNuaGio(t *testing.T) {
	k := dung(t)
	const d = "2186-06-01"
	// Mỗi ngày mẫu: số đơn mỗi ô (06:00 … 10:30). Tổng: 2 2 10 16 13 9 0 2 1 0.
	moi := map[int][]int{
		28: {1, 0, 3, 4, 3, 2, 0, 1, 0, 0},
		21: {1, 0, 3, 4, 3, 3, 0, 1, 0, 0},
		14: {0, 0, 2, 4, 5, 2, 0, 0, 1, 0},
		7:  {0, 2, 2, 4, 2, 2, 0, 0, 0, 0},
	}
	for lui, cot := range moi {
		for i, n := range cot {
			if n == 0 {
				continue
			}
			kieu := mangDi
			if i%2 == 1 && n > 1 { // trộn đơn tại bàn để chắc đường hoá đơn của phiên bàn cũng được tính
				k.don(t, ngay(d, lui), oGio[i]+":10", taiBan, 1)
				n--
			}
			k.don(t, ngay(d, lui), oGio[i]+":10", kieu, n)
		}
	}
	// Nhiễu không được tính: chính ngày D, ngày khác thứ, tuần thứ năm, ngoài giờ bán (05:59 và đúng 11:00).
	k.don(t, d, "07:30:00", mangDi, 5)
	k.don(t, ngay(d, 1), "07:30:00", mangDi, 5)
	k.don(t, ngay(d, 35), "07:30:00", mangDi, 5)
	k.don(t, ngay(d, 28), "05:59:00", mangDi, 3)
	k.don(t, ngay(d, 28), "11:00:00", mangDi, 3)

	r, tong, tb := k.nhip(t, d)
	if want := []int64{2, 2, 10, 16, 13, 9, 0, 2, 1, 0}; !reflect.DeepEqual(tong, want) {
		t.Fatalf("tổng đơn mỗi ô = %v, cần %v", tong, want)
	}
	// 3.25 → 3.3, 2.25 → 2.3, 0.25 → 0.3: làm tròn nửa xa 0, đúng một chữ số thập phân.
	if want := []string{"0.5", "0.5", "2.5", "4.0", "3.3", "2.3", "0.0", "0.5", "0.3", "0.0"}; !reflect.DeepEqual(tb, want) {
		t.Fatalf("trung bình mỗi ô = %v, cần %v", tb, want)
	}
	if r.body["days_counted"] != float64(4) {
		t.Fatalf("bốn ngày mẫu đều có bán: %s", r.raw)
	}
	// M = 16 (07:30); 08:00 có 13 ≥ 12,8 nên vào khoảng đông, 07:00 (10) và 08:30 (9) thì không.
	if r.body["peak_from"] != "07:30" || r.body["peak_to"] != "08:30" {
		t.Fatalf("Đông nhất phải 07:30–08:30: %s", r.raw)
	}
	// Ô đầu sau khoảng đông có tổng ≤ 8: 08:30 có 9 nên chưa, 09:00 có 0.
	if r.body["quiet_from"] != "09:00" {
		t.Fatalf("Vắng từ phải 09:00: %s", r.raw)
	}
}

// Acceptance 2: đơn huỷ không tính (đơn chưa có hoá đơn cũng không).
func TestQC14_NhipNgayDonHuyKhongTinh(t *testing.T) {
	k := dung(t)
	const d = "2186-08-01"
	for _, lui := range []int{7, 14, 21, 28} {
		k.don(t, ngay(d, lui), "07:05:00", mangDi, 1)
		k.don(t, ngay(d, lui), "07:05:00", daHuy, 2)
		k.don(t, ngay(d, lui), "07:05:00", chuaThu, 3)
	}
	r, tong, tb := k.nhip(t, d)
	if tong[2] != 4 || tb[2] != "1.0" || r.body["days_counted"] != float64(4) {
		t.Fatalf("ô 07:00 chỉ được tính bốn đơn đã bán (trung bình 1.0): %s", r.raw)
	}
	// Ngày mẫu chỉ có đơn huỷ không phải ngày có bán.
	const d2 = "2186-10-01"
	k.don(t, ngay(d2, 7), "07:05:00", mangDi, 2)
	k.don(t, ngay(d2, 14), "07:05:00", daHuy, 5)
	r2, _, tb2 := k.nhip(t, d2)
	if r2.body["days_counted"] != float64(1) || tb2[2] != "2.0" {
		t.Fatalf("ngày chỉ có đơn huỷ không được tính là ngày có bán: %s", r2.raw)
	}
}

// Acceptance 3: ngày không bán không kéo trung bình xuống; không ngày nào bán thì trung bình null, không Đông nhất · Vắng từ.
func TestQC14_NhipNgayNgayKhongBanKhongKeoTrungBinhXuong(t *testing.T) {
	k := dung(t)
	const d = "2186-12-01"
	for _, lui := range []int{14, 21, 28} {
		k.don(t, ngay(d, lui), "07:00:00", mangDi, 3)
	}
	// D−7 quán đóng: chỉ có một đơn ngoài giờ bán, không phải ngày có bán.
	k.don(t, ngay(d, 7), "11:15:00", mangDi, 1)
	r, tong, tb := k.nhip(t, d)
	if r.body["days_counted"] != float64(3) || tong[2] != 9 || tb[2] != "3.0" || tb[0] != "0.0" {
		t.Fatalf("chia cho ba ngày có bán, không cho bốn: %s", r.raw)
	}
	if r.body["peak_from"] != "07:00" || r.body["peak_to"] != "07:30" || r.body["quiet_from"] != "07:30" {
		t.Fatalf("Đông nhất 07:00–07:30, Vắng từ 07:30: %s", r.raw)
	}

	const rong = "2187-03-01"
	r2, tong2, tb2 := k.nhip(t, rong)
	for i := range tb2 {
		if tb2[i] != "null" || tong2[i] != 0 {
			t.Fatalf("không ngày nào bán thì mọi trung bình là null, tổng 0: %s", r2.raw)
		}
	}
	if r2.body["days_counted"] != float64(0) || r2.body["peak_from"] != nil || r2.body["peak_to"] != nil || r2.body["quiet_from"] != nil {
		t.Fatalf("không ngày nào bán thì không có Đông nhất, Vắng từ: %s", r2.raw)
	}
}

func TestQC14_NhipNgayMacDinhHomNay(t *testing.T) {
	k := dung(t)
	var homNay string
	if err := k.coVet(func(tx pgx.Tx) error {
		return tx.QueryRow(k.ctx, "SELECT to_char((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 'YYYY-MM-DD')").Scan(&homNay)
	}); err != nil {
		t.Fatal(err)
	}
	r := k.goi(t, "/day-rhythm", k.chu)
	if r.status != 200 || r.body["sale_date"] != homNay {
		t.Fatalf("vắng sale_date thì đọc hôm nay %s theo lịch Việt Nam: %s", homNay, r.raw)
	}
}

func TestQC14_NhipNgayChiChuQuanVaTuChoiHinh(t *testing.T) {
	k := dung(t)
	tuChoi(t, k.goi(t, "/day-rhythm?sale_date=2186-06-01", k.nv), 403, "owner_only", "")
	tuChoi(t, k.goi(t, "/day-rhythm?sale_date=2186-06-01", 0), 401, "unauthenticated", "")
	for _, sai := range []string{"2186-13-01", "hom-nay", "2186-6-1", "2186-02-30"} {
		// Hình xét trước quyền: người làm hỏi sai hình cũng nhận invalid_request.
		tuChoi(t, k.goi(t, "/day-rhythm?sale_date="+sai, k.nv), 400, "invalid_request", "sale_date")
	}
}
