// TQ3-21: GET /sale-days/{sale_date}/profit trên PostgreSQL thật (ADR-182 điểm 8–13, I-054, I-025). Viết trước cửa.
//
// Mọi dữ liệu nằm ở tháng 6/2019, trước mọi ngày mẫu của gói, nên thứ và khoản của ca khác không lọt vào.
package tongket_test

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"reflect"
	"strconv"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/middleware"
	"banhcuon/be/internal/platform/postgres"
	"banhcuon/be/internal/taikhoan"
	"banhcuon/be/internal/testhelper"
	"banhcuon/be/internal/tongket"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
)

const tq321SQL = `
DO $$
DECLARE nep bigint; xnep bigint; an bigint; binh bigint; rau bigint; gao bigint; hanh bigint; gio bigint; xgao bigint; xang bigint; mkt bigint; dien bigint; nuoc bigint; s bigint;
 chu bigint := current_setting('shop.actor_person_id')::bigint;
BEGIN
 INSERT INTO person(display_name) VALUES('tq321 An') RETURNING id INTO an;
 INSERT INTO person(display_name) VALUES('tq321 Bình') RETURNING id INTO binh;
 INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
 INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at) VALUES(s,10000,10000,'2019-06-11','2019-06-11T09:00:00+07');

 INSERT INTO expense_category(name,paid_from_till,tracks_supply) VALUES('tq321 Rau',false,true) RETURNING id INTO rau;
 INSERT INTO supply_item(name,purchase_unit) VALUES('tq321 Gạo','kg') RETURNING id INTO gao;
 INSERT INTO supply_item(name,purchase_unit) VALUES('tq321 Hành','kg') RETURNING id INTO hanh;
 INSERT INTO supply_item(name) VALUES('tq321 Giò') RETURNING id INTO gio;
 INSERT INTO expense_item(expense_category_id,name,tracks_supply,supply_item_id) VALUES(rau,'tq321 Gạo',true,gao) RETURNING id INTO xgao;
 INSERT INTO supply_day_entry(supply_item_id,entry_date,kind_code,entered_measure) VALUES
  (gao,'2019-06-08','used',2),(gao,'2019-06-09','used',2),(gao,'2019-06-12','used',1.5),
  (gao,'2019-06-10','purchased',3),(gao,'2019-06-20','purchased',1),
  (hanh,'2019-06-10','purchased',1),(hanh,'2019-06-10','used',1),(gio,'2019-06-10','purchased',1);
 -- Tiền trả sau ngày nhập vẫn là giá của lần nhập ấy; lần nhập sau không đổi lãi của ngày cũ.
 INSERT INTO expense(expense_category_id,expense_item_id,amount_vnd,paid_date,received_date) VALUES
  (rau,xgao,100,'2019-06-12','2019-06-10'),(rau,xgao,900,'2019-06-20','2019-06-20');

 -- Nếp ngừng ngày 6/6; ngày 4/6 nhập một lần, trả thành hai khoản. Ba ngày ấy có hoá đơn nên là ngày làm.
 INSERT INTO supply_item(name,purchase_unit) VALUES('tq321 Nếp','kg') RETURNING id INTO nep;
 INSERT INTO expense_item(expense_category_id,name,tracks_supply,supply_item_id) VALUES(rau,'tq321 Nếp',true,nep) RETURNING id INTO xnep;
 INSERT INTO supply_day_entry(supply_item_id,entry_date,kind_code,entered_measure) VALUES(nep,'2019-06-04','purchased',2),(nep,'2019-06-04','used',1);
 INSERT INTO expense(expense_category_id,expense_item_id,amount_vnd,paid_date,received_date) VALUES
  (rau,xnep,30,'2019-06-04','2019-06-04'),(rau,xnep,50,'2019-06-04','2019-06-04');
 PERFORM set_config('shop.revision_reason','tq321 ngừng',true);
 UPDATE expense_item SET deleted_at='2019-06-06T10:00:00+07',deleted_by_person_id=chu WHERE id=xnep;
 UPDATE supply_item SET deleted_at='2019-06-06T10:00:00+07',deleted_by_person_id=chu WHERE id=nep;
 FOR n IN 4..6 LOOP
  INSERT INTO table_session(status) VALUES('closed') RETURNING id INTO s;
  INSERT INTO bill(table_session_id,due_vnd,cash_vnd,sale_date,booked_at) VALUES(s,100,100,make_date(2019,6,n),make_date(2019,6,n)+interval '9 hours');
 END LOOP;

 INSERT INTO expense_category(name,paid_from_till) VALUES('tq321 Xăng xe',true) RETURNING id INTO xang;
 INSERT INTO expense_category(name,paid_from_till) VALUES('tq321 Quảng cáo',false) RETURNING id INTO mkt;
 -- 7 đồng mục Rau không ghi là thứ gì: nêu tên, không trừ, kể cả ngày 12 có ghi lượng dùng (T-570).
 INSERT INTO expense(expense_category_id,amount_vnd,paid_date) VALUES(xang,40,'2019-06-11'),(rau,7,'2019-06-11'),(rau,5,'2019-06-12'),(rau,3,'2019-06-14');
 INSERT INTO expense(expense_category_id,amount_vnd,paid_date,deleted_at,deleted_by_person_id) VALUES(xang,999,'2019-06-11',now(),chu);
 INSERT INTO expense(expense_category_id,amount_vnd,paid_date,spread_days) VALUES(mkt,1000,'2019-06-10',3);

 INSERT INTO expense_category(name,paid_from_till,billed_monthly) VALUES('tq321 Điện',false,true) RETURNING id INTO dien;
 INSERT INTO expense_category(name,paid_from_till,billed_monthly) VALUES('tq321 Nước',false,true) RETURNING id INTO nuoc;
 INSERT INTO expense(expense_category_id,amount_vnd,paid_date,bill_month) VALUES(dien,3001,'2019-07-03','2019-06-01'),(nuoc,300,'2019-06-11','2019-05-01');

 INSERT INTO holiday_bonus(worker_person_id,amount_vnd,paid_date,spread_days) VALUES(an,31,'2019-06-10',2);
 INSERT INTO staff_advance(worker_person_id,amount_vnd,paid_date,approver_person_id) VALUES(an,5000,'2019-06-11',chu);

 INSERT INTO attendance_day(worker_person_id,work_date,arrived_at,left_at) VALUES
  (an,'2019-06-10','2019-06-10T06:00:00+07','2019-06-10T07:40:00+07'),
  (an,'2019-06-11','2019-06-11T06:00:00+07','2019-06-11T09:00:00+07'),
  (an,'2019-06-12','2019-06-12T06:00:00+07','2019-06-12T09:20:00+07'),
  (binh,'2019-06-11','2019-06-11T06:00:00+07','2019-06-11T07:00:00+07'),
  (binh,'2019-06-12','2019-06-12T06:00:00+07',NULL);
 INSERT INTO hourly_rate(worker_person_id,effective_date,amount_vnd,created_by_person_id) VALUES(binh,'2019-06-01',600,chu),(binh,'2019-06-12',900,chu);
 INSERT INTO wage_entry(worker_person_id,period_kind_code,period_date,amount_vnd) VALUES(an,'ngay','2019-06-11',50),(an,'tuan','2019-06-15',400);
END $$;`

func TestI054_LoiLaiNgayTruMoiKhoanDungMotLan(t *testing.T) {
	ctx, cancel := context.WithTimeout(context.Background(), 60*time.Second)
	defer cancel()
	pool, err := postgres.Open(ctx, testhelper.AppDSN(t), testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	owner, err := pgx.Connect(ctx, testhelper.OwnerDSN(t))
	if err != nil {
		t.Fatal(err)
	}
	defer owner.Close(ctx)
	var chu, lam int64
	if err = owner.QueryRow(ctx, `INSERT INTO shop.person(display_name,is_owner) VALUES ('tq321 chủ',true) RETURNING id`).Scan(&chu); err != nil {
		t.Fatal(err)
	}
	if err = owner.QueryRow(ctx, `INSERT INTO shop.person(display_name) VALUES ('tq321 người làm') RETURNING id`).Scan(&lam); err != nil {
		t.Fatal(err)
	}
	if err = pgx.BeginFunc(ctx, owner, func(tx pgx.Tx) error {
		if _, e := tx.Exec(ctx, `SELECT set_config('search_path','shop,public',true),set_config('TimeZone',$1,true),set_config('shop.actor_person_id',$2,true)`,
			testhelper.ShopTZ(t), strconv.FormatInt(chu, 10)); e != nil {
			return e
		}
		_, e := tx.Exec(ctx, tq321SQL)
		return e
	}); err != nil {
		t.Fatal(err)
	}
	r := gin.New()
	r.Use(middleware.GanNguoi(taikhoan.NewAuthenticator(pool)))
	tongket.Routes(r, tongket.NewService(pool))
	phien := map[int64]string{chu: testhelper.Session(t, chu), lam: testhelper.Session(t, lam)}
	goi := func(nguoi int64, ngay string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(http.MethodGet, "/sale-days/"+ngay+"/profit", nil).WithContext(ctx)
		if nguoi != 0 {
			req.AddCookie(&http.Cookie{Name: "banhcuon_phien", Value: phien[nguoi]})
		}
		w := httptest.NewRecorder()
		r.ServeHTTP(w, req)
		return w
	}
	for _, ngay := range []string{"2019-02-30", "2019-6-11", "x"} {
		if w := goi(0, ngay); w.Code != 400 || !strings.Contains(w.Body.String(), `"field":"sale_date"`) {
			t.Fatalf("hình trước quyền %s: %d %s", ngay, w.Code, w.Body.String())
		}
	}
	if w := goi(0, "2019-06-11"); w.Code != 401 || !strings.Contains(w.Body.String(), `"unauthenticated"`) {
		t.Fatalf("không phiên: %d %s", w.Code, w.Body.String())
	}
	if w := goi(lam, "2019-06-11"); w.Code != 403 || !strings.Contains(w.Body.String(), `"owner_only"`) {
		t.Fatalf("người làm: %d %s", w.Code, w.Body.String())
	}
	demSo := func() (n int64) {
		t.Helper()
		if e := owner.QueryRow(ctx, `SELECT (SELECT count(*) FROM shop.wage_entry)+(SELECT count(*) FROM shop.expense)+(SELECT count(*) FROM shop.supply_day_entry)`).Scan(&n); e != nil {
			t.Fatal(e)
		}
		return n
	}
	truoc := demSo()
	doc := func(ngay string) tongket.DayProfit {
		t.Helper()
		w := goi(chu, ngay)
		if w.Code != 200 {
			t.Fatalf("%s: %d %s", ngay, w.Code, w.Body.String())
		}
		top := tq04Object(t, w.Body.Bytes(), "sale_date", "revenue_vnd", "expense_total_vnd", "profit_vnd", "profit_percent", "status", "lines", "supplies", "wages", "other_expenses", "holiday_bonuses", "read_at")
		for _, khoa := range []string{"lines", "wages", "other_expenses", "holiday_bonuses"} {
			if string(top[khoa]) == "null" {
				t.Fatalf("%s: %s phải là mảng", ngay, khoa)
			}
		}
		if string(tq04Object(t, top["supplies"], "purchased_total_vnd", "purchased_revenue_percent", "items", "unassigned_purchases")["items"]) == "null" {
			t.Fatalf("%s: supplies.items phải là mảng", ngay)
		}
		if strings.Contains(string(top["supplies"]), `"unassigned_purchases":null`) {
			t.Fatalf("%s: supplies.unassigned_purchases phải là mảng", ngay)
		}
		var out tongket.DayProfit
		if e := json.Unmarshal(w.Body.Bytes(), &out); e != nil {
			t.Fatal(e)
		}
		return out
	}
	tien := func(x tongket.DayProfit) (out []int64) {
		for _, l := range x.Lines {
			if l.AmountVnd == nil {
				out = append(out, -1)
			} else {
				out = append(out, *l.AmountVnd)
			}
		}
		return out
	}

	// Ngày bán: nguyên liệu 67 (dự tính), công 50 + 600, tháng 100 + 10, chi khác 40 + 333, thưởng 16. Tạm ứng, khoản đã xoá,
	// tiền mua gạo và 7 đồng mua rau chưa ghi là thứ gì không vào.
	ngay := doc("2019-06-11")
	if muon := []int64{67, 650, 110, 373, 16}; !reflect.DeepEqual(tien(ngay), muon) {
		t.Fatalf("năm khoản: muốn %v, nhận %v", muon, tien(ngay))
	}
	if ngay.RevenueVnd != 10000 || ngay.ExpenseTotalVnd != 1216 || ngay.ProfitVnd != 8784 || ngay.Status != tongket.ConThieu {
		t.Fatalf("lãi: %+v", ngay)
	}
	var phanTram int64
	for _, l := range ngay.Lines {
		phanTram += *l.RevenuePercent
	}
	if phanTram+*ngay.ProfitPercent != 100 {
		t.Fatalf("phần trăm cộng %d, lãi %d", phanTram, *ngay.ProfitPercent)
	}
	if !reflect.DeepEqual(ngay.Lines[0].MissingNames, []string{"tq321 Hành", "tq321 Giò"}) || ngay.Lines[1].Status != tongket.TamTinh || ngay.Lines[2].Status != tongket.TamTinh || ngay.Lines[3].Status != tongket.DaChot {
		t.Fatalf("trạng thái: %+v", ngay.Lines)
	}
	gao := ngay.Supplies.Items[0]
	if gao.Name != "tq321 Gạo" || *gao.UsedQuantity != "2" || *gao.UsedSource != tongket.DuTinh || *gao.CostPercent != 100 || len(ngay.Supplies.Items) != 3 {
		t.Fatalf("nguyên liệu: %+v", ngay.Supplies)
	}

	// Mua thứ có theo dõi lượng mà chưa ghi là thứ gì (T-570): đúng ngày trả thì nêu tên và số tiền, không ngày nào trừ. Ngày 12 vừa có
	// khoản ấy vừa có lượng dùng: trước đây cả hai cùng trừ. Ngày 14 nghỉ, không có gì khác: nguyên liệu 0 đồng nhưng là tạm tính.
	for _, c := range []struct {
		ngay            string
		tien, dung      int64
		khac            int64
		trangThaiDongNL string
	}{{"2019-06-11", 7, 67, 373, tongket.ConThieu}, {"2019-06-12", 5, 50, 334, tongket.ConThieu}, {"2019-06-14", 3, 0, 0, tongket.TamTinh}} {
		x := doc(c.ngay)
		ds := x.Supplies.Unassigned
		if len(ds) != 1 || ds[0].CategoryName != "tq321 Rau" || ds[0].AmountVnd != c.tien || ds[0].ExpenseID == 0 {
			t.Fatalf("%s, khoản chưa gắn: %+v", c.ngay, ds)
		}
		if tien(x)[0] != c.dung || tien(x)[3] != c.khac || x.Lines[0].Status != c.trangThaiDongNL {
			t.Fatalf("%s, khoản chưa gắn không được trừ: %+v", c.ngay, x.Lines)
		}
	}

	// Ngày mua: tiền đã mua đứng riêng, không vào lãi.
	mua := doc("2019-06-10")
	if mua.Supplies.PurchasedTotalVnd != 100 || mua.RevenueVnd != 0 || mua.ProfitPercent != nil || mua.Lines[0].RevenuePercent != nil ||
		mua.ProfitVnd != -mua.ExpenseTotalVnd || mua.ExpenseTotalVnd <= 0 {
		t.Fatalf("ngày mua, tiền bán 0: %+v", mua)
	}

	// Thứ sẽ ngừng: hai khoản của một lần nhập cộng lại (80 đồng ÷ 2 kg), ngày sau dự tính; từ ngày ngừng không đoán nữa.
	for _, c := range []struct {
		ngay      string
		tien, mua int64
		co        bool
	}{{"2019-06-04", 40, 80, true}, {"2019-06-05", 40, 0, true}, {"2019-06-06", 0, 0, false}} {
		x := doc(c.ngay)
		if len(x.Supplies.Unassigned) != 0 {
			t.Fatalf("%s không có khoản chưa gắn: %+v", c.ngay, x.Supplies)
		}
		if tien(x)[0] != c.tien || x.Supplies.PurchasedTotalVnd != c.mua || (len(x.Supplies.Items) == 1) != c.co {
			t.Fatalf("thứ ngừng dùng, %s: %+v", c.ngay, x.Supplies)
		}
	}

	// Ngày ghi lượng thật thì dùng lượng thật; người thiếu giờ về được nêu tên.
	thieu := doc("2019-06-12")
	if *thieu.Lines[0].AmountVnd != 50 || *thieu.Supplies.Items[0].UsedSource != tongket.DaGhi || !reflect.DeepEqual(thieu.Lines[1].MissingNames, []string{"tq321 Bình"}) {
		t.Fatalf("ngày thiếu giờ: %+v", thieu)
	}

	// Ngày nghỉ: không đoán nguyên liệu, khoản tháng vẫn trừ.
	nghi := doc("2019-06-13")
	if tien(nghi)[0] != 0 || len(nghi.Supplies.Items) != 0 || tien(nghi)[1] != 0 || tien(nghi)[2] != 110 || nghi.Status != tongket.TamTinh {
		t.Fatalf("ngày nghỉ: %+v", nghi)
	}

	// Cộng mọi ngày của tháng: mỗi khoản đúng bằng cả khoản, số tuần đúng bằng số đã điền cộng số riêng của ngày.
	var dien, khac, thuong, cong int64
	for d := 1; d <= 30; d++ {
		x := doc(time.Date(2019, 6, d, 0, 0, 0, 0, time.UTC).Format(time.DateOnly))
		dien += *x.Lines[2].AmountVnd
		khac += *x.Lines[3].AmountVnd
		thuong += *x.Lines[4].AmountVnd
		for _, w := range x.Wages {
			if w.WorkerName == "tq321 An" {
				cong += *w.AmountVnd
			}
		}
	}
	if dien != 3001+300 || khac != 40+1000 || thuong != 31 || cong != 450 {
		t.Fatalf("cộng cả tháng: tháng %d, chi khác %d, thưởng %d, công %d", dien, khac, thuong, cong)
	}
	if demSo() != truoc {
		t.Fatal("đọc lời lãi đã ghi vào sổ")
	}
}
