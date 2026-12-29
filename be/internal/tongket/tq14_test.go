package tongket_test

// TQ-14 (Claude viết trước, 2026-12-04; ADR-149 Sửa đổi 2026-12-04): GET /owner-period-summary trả thêm `staffing_days` —
// mỗi ngày bán của kỳ này một dòng, tăng dần, {sale_date, minimum_workers, declared_workers}; số tối thiểu từ daily_minimum,
// số khai là khai gần nhất (created_at muộn nhất, trùng thì id lớn hơn), cùng nguồn với R4 · R5 nên bảng và luật không lệch.
// Không đặt / không khai ⇒ null (không phải 0). Cửa chỉ đọc.

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"reflect"
	"strconv"
	"testing"
	"time"

	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/ngayban"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"banhcuon/be/internal/tongket"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

func TestQC14_BangNgayNguoiLamKhopLuatR4R5(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	dsn, err := url.Parse(testhelper.AppDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	query := dsn.Query()
	query.Set("pool_max_conns", "1")
	dsn.RawQuery = query.Encode()
	pool, err := postgres.Open(ctx, dsn.String(), testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	owner, err := pgx.Connect(ctx, testhelper.OwnerDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	defer owner.Close(ctx)
	var chu int64
	if err = owner.QueryRow(ctx, `INSERT INTO shop.person(display_name,is_owner) VALUES ('test-tq14-owner',true) RETURNING id`).Scan(&chu); err != nil {
		t.Fatal(err)
	}
	// Ngày 1: tối thiểu 3, khai 4 → 2 → 5 theo giờ ghi, gần nhất là 2 (bật R4). Ngày 2: tối thiểu 2, không khai.
	// Ngày 3: không đặt tối thiểu (bật R5), hai lần khai cùng created_at — id lớn hơn (6) thắng. Ngày 4 (hôm nay): không gì.
	err = pgx.BeginFunc(ctx, owner, func(tx pgx.Tx) error {
		if _, e := tx.Exec(ctx, `SELECT set_config('search_path','shop,public',true),
set_config('TimeZone',$1,true),set_config('shop.actor_person_id',$2,true)`, testhelper.ShopTZ(t), strconv.FormatInt(chu, 10)); e != nil {
			return e
		}
		_, e := tx.Exec(ctx, `
INSERT INTO table_session(status) VALUES('closed');
INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at) SELECT max(id),1000,1000,'2195-06-01','2195-06-01 08:00+07' FROM table_session;
INSERT INTO daily_minimum(sale_date,minimum_banh,minimum_workers) VALUES
 ('2195-06-01',100,3),('2195-06-02',100,2);
INSERT INTO workers_present_declaration(sale_date,worker_count,created_at) VALUES
 ('2195-06-01',4,'2195-06-01 08:00+07'),
 ('2195-06-01',2,'2195-06-01 10:00+07'),
 ('2195-06-01',5,'2195-06-01 09:00+07'),
 ('2195-06-03',1,'2195-06-03 08:00+07'),
 ('2195-06-03',6,'2195-06-03 08:00+07');`)
		return e
	})
	if err != nil {
		t.Fatal(err)
	}
	oldClock := ngayban.DongHo
	t.Cleanup(func() { ngayban.DongHo = oldClock })
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	moc := time.Date(2195, 6, 4, 9, 0, 0, 0, loc)
	ngayban.DongHo = func(context.Context, pgx.Tx) (time.Time, error) { return moc, nil }
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(pool)))
	tongket.Routes(r, tongket.NewService(pool))
	session := testhelper.Session(t, chu)

	type dong struct {
		SaleDate        string `json:"sale_date"`
		MinimumWorkers  *int32 `json:"minimum_workers"`
		DeclaredWorkers *int32 `json:"declared_workers"`
	}
	so := func(n int32) *int32 { return &n }
	thang := []dong{
		{"2195-06-01", so(3), so(2)},
		{"2195-06-02", so(2), nil},
		{"2195-06-03", nil, so(6)},
		{"2195-06-04", nil, nil},
	}
	cases := map[string][]dong{"month": thang, "week": nil, "day": thang[3:]}
	for period, want := range cases {
		req := httptest.NewRequest(http.MethodGet, "/owner-period-summary?period="+period, nil).WithContext(ctx)
		req.AddCookie(&http.Cookie{Name: "banhcuon_phien", Value: session})
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		if w.Code != 200 {
			t.Fatalf("%s: %d %s", period, w.Code, w.Body.String())
		}
		top := tq04Object(t, w.Body.Bytes(), "period", "current", "previous", "unreconciled_dates", "uncounted_dates", "supply", "proposals", "staffing_days", "purchase_total")
		var ky struct {
			From string `json:"from"`
			Days int    `json:"days"`
		}
		if err = json.Unmarshal(top["period"], &ky); err != nil {
			t.Fatal(err)
		}
		// Mỗi phần tử đúng ba trường, null viết ra chứ không bỏ trường.
		var tho []json.RawMessage
		if err = json.Unmarshal(top["staffing_days"], &tho); err != nil || tho == nil {
			t.Fatalf("%s: staffing_days phải là mảng: %s, %v", period, top["staffing_days"], err)
		}
		if len(tho) != ky.Days {
			t.Fatalf("%s: cần %d dòng (period.days), có %d: %s", period, ky.Days, len(tho), top["staffing_days"])
		}
		got := make([]dong, 0, len(tho))
		for i, raw := range tho {
			tq04Object(t, raw, "sale_date", "minimum_workers", "declared_workers")
			var d dong
			dec := json.NewDecoder(bytes.NewReader(raw))
			dec.DisallowUnknownFields()
			if err = dec.Decode(&d); err != nil {
				t.Fatal(err)
			}
			wantDate := mustDate(t, ky.From).AddDate(0, 0, i).Format(time.DateOnly)
			if d.SaleDate != wantDate {
				t.Fatalf("%s: dòng %d cần ngày %s (tăng dần từ period.from), có %s", period, i, wantDate, d.SaleDate)
			}
			got = append(got, d)
		}
		if want != nil && !reflect.DeepEqual(got, want) {
			gotJSON, _ := json.Marshal(got)
			wantJSON, _ := json.Marshal(want)
			t.Fatalf("%s: staffing_days\n có  %s\n cần %s", period, gotJSON, wantJSON)
		}
		// Mọi ngày R4 · R5 nêu phải có dòng mang đúng căn cứ: R4 khai < tối thiểu, R5 không đặt tối thiểu.
		var proposals []tongket.DeXuat
		if err = json.Unmarshal(top["proposals"], &proposals); err != nil {
			t.Fatal(err)
		}
		theoNgay := make(map[string]dong, len(got))
		for _, d := range got {
			theoNgay[d.SaleDate] = d
		}
		for _, p := range proposals {
			for _, ngay := range p.Params.Dates {
				d, ok := theoNgay[ngay]
				switch p.RuleCode {
				case "R4":
					if !ok || d.MinimumWorkers == nil || d.DeclaredWorkers == nil || *d.DeclaredWorkers >= *d.MinimumWorkers {
						t.Fatalf("%s: R4 nêu %s nhưng bảng không có căn cứ: %+v", period, ngay, d)
					}
				case "R5":
					if !ok || d.MinimumWorkers != nil {
						t.Fatalf("%s: R5 nêu %s nhưng bảng không có căn cứ: %+v", period, ngay, d)
					}
				}
			}
		}
	}
}

func mustDate(t *testing.T, s string) time.Time {
	t.Helper()
	d, err := time.Parse(time.DateOnly, s)
	if err != nil {
		t.Fatal(err)
	}
	return d
}
