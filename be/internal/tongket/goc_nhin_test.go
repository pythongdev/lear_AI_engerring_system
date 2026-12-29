package tongket

// TKY-25 — mốc của sáu góc ở đúng ngưỡng và lệch một đơn vị; thiếu nguồn không bao giờ là ổn; chỗ dễ khựng lại chỉ nêu điều có số.

import (
	"context"
	"encoding/json"
	"reflect"
	"strings"
	"testing"
	"time"

	"banhcuon/be/internal/testhelper"
)

func con[T any](x T) *T { return &x }

func TestQC14_MocCuaSauGoc(t *testing.T) {
	vh := func(tron, vuong, thieu int64) SoVanHanh {
		return SoVanHanh{Days: tron + vuong + thieu, SmoothDays: tron, SnagDays: vuong, IncompleteDays: thieu}
	}
	lai := func(p int64, tt string) *LaiKy { return &LaiKy{ProfitPercent: &p, Status: tt} }
	for _, c := range []struct{ ten, got, want string }{
		{"bán giảm 5%", gocBanHang(con(int64(-5))), GocDeY}, {"bán giảm 4%", gocBanHang(con(int64(-4))), GocOn}, {"bán tăng", gocBanHang(con(int64(9))), GocOn}, {"chưa so được", gocBanHang(nil), GocThieu},
		{"3,9 sao", gocKhach(SaoKy{Average: con("3.9"), Count: 5}), GocDeY}, {"4,0 sao", gocKhach(SaoKy{Average: con("4.0"), Count: 5}), GocOn}, {"4 lượt chấm", gocKhach(SaoKy{Average: con("1.0"), Count: 4}), GocThieu}, {"chưa ai chấm", gocKhach(SaoKy{}), GocThieu},
		{"trơn tru 60%", gocVanHanh(vh(60, 40, 0)), GocOn}, {"trơn tru 59%", gocVanHanh(vh(59, 41, 0)), GocDeY}, {"59 ngày và 1 ngày chưa biết", gocVanHanh(vh(59, 40, 1)), GocThieu}, {"58 ngày và 1 ngày chưa biết", gocVanHanh(vh(58, 41, 1)), GocDeY}, {"chưa ngày nào", gocVanHanh(vh(0, 0, 0)), GocThieu},
		{"một ngày thiếu người", gocConNguoi(DuNguoiKy{Days: 6, ShortHandedDays: 1, UnrecordedDays: 5}), GocDeY}, {"đủ người mọi ngày", gocConNguoi(DuNguoiKy{Days: 6}), GocOn}, {"một ngày chưa khai", gocConNguoi(DuNguoiKy{Days: 6, UnrecordedDays: 1}), GocThieu}, {"chưa ngày bán nào xong", gocConNguoi(DuNguoiKy{}), GocThieu},
		{"lãi 20%", gocTaiChinh(lai(MocLai, TamTinh)), GocOn}, {"lãi 19%", gocTaiChinh(lai(MocLai-1, DaChot)), GocDeY}, {"lãi 20% còn thiếu số", gocTaiChinh(lai(MocLai, ConThieu)), GocThieu}, {"lãi 19% còn thiếu số", gocTaiChinh(lai(MocLai-1, ConThieu)), GocDeY}, {"chưa có lãi", gocTaiChinh(nil), GocThieu}, {"không bán được đồng nào", gocTaiChinh(&LaiKy{Status: DaChot}), GocThieu},
		{"một ngày két cần xem", gocKeToan(KetKy{Days: 6, MatchedDays: 5, AttentionDays: 1}), GocDeY}, {"ngày nào cũng khớp", gocKeToan(KetKy{Days: 6, MatchedDays: 6}), GocOn}, {"có ngày đóng không đếm", gocKeToan(KetKy{Days: 6, MatchedDays: 5, UncountedDays: 1}), GocThieu}, {"chưa có ngày nào", gocKeToan(KetKy{}), GocThieu},
	} {
		if c.got != c.want {
			t.Errorf("%s: %s, muốn %s", c.ten, c.got, c.want)
		}
	}
}

func TestI054_ChoDeKhungLaiVaKenhCuaKy(t *testing.T) {
	ctx, tx := context.Background(), fixtureTx(t)
	loc, err := time.LoadLocation(testhelper.ShopTZ(t))
	if err != nil {
		t.Fatal(err)
	}
	moc := time.Date(1992, 6, 21, 12, 0, 0, 0, loc).UTC()
	doc := func() NenSuaKy {
		t.Helper()
		out, e := docNenSua(ctx, tx, moc, "week", "1992-06-21")
		if e != nil {
			t.Fatal(e)
		}
		return out
	}
	if rong := doc(); rong.Risks == nil || len(rong.Risks) != 0 {
		t.Fatalf("chưa có số: %+v", rong.Risks)
	}
	runFixture(t, tx, taiChinhFixture)
	ma := func(ds []RuiRo) (out []string) {
		for _, x := range ds {
			out = append(out, x.Code)
		}
		return out
	}
	// Chưa tick ai làm được trạm nào thì không nói trạm nào một người.
	if got := ma(doc().Risks); !reflect.DeepEqual(got, []string{RuiNguyen, RuiCuoiTuan, RuiDongCua}) {
		t.Fatalf("chưa có sổ trạm: %v", got)
	}
	runFixture(t, tx, `INSERT INTO station_skill(worker_person_id,station_code) SELECT id,'trang_banh' FROM person WHERE display_name='tky23 An';
	 INSERT INTO station_skill(worker_person_id,station_code) SELECT id,'canh' FROM person WHERE display_name IN ('tky23 An','tky23 chủ');`)
	r := doc().Risks
	if len(r) != 4 || !reflect.DeepEqual(r[0].StationCodes, []string{"trang_banh"}) || *r[0].AmountVnd != 1_043_333 {
		t.Fatalf("một người một trạm: %+v", r)
	}
	// Gạo 372.000 trong 6 ngày bán: lên 10% thì 30 ngày bớt 186.000.
	if x := r[1]; *x.Name != "tky23 Gạo" || *x.Percent != 100 || *x.RisePercent != 10 || *x.AmountVnd != 186_000 {
		t.Errorf("thứ tốn nhất: %+v", x)
	}
	if *r[2].Percent != 15 {
		t.Errorf("cuối tuần: %+v", r[2])
	}
	lai, err := DocLaiCacNgay(ctx, tx, "1992-06-15", "1992-06-20", con("1992-05-11"))
	if err != nil {
		t.Fatal(err)
	}
	gop, _ := GopLai(lai)
	thang, _, _ := tienKhoan(gop, KhoanThang)
	if x := r[3]; *x.MonthlyVnd != *ChiaTron(thang*30, 6) || (gop.Status == ConThieu) != (x.AmountVnd == nil) || x.AmountVnd != nil && *x.AmountVnd != *ChiaTron((gop.ProfitVnd+thang)*7, 6) {
		t.Errorf("nghỉ dài ngày: %+v", x)
	}
	raw, _ := json.Marshal(r)
	if strings.Contains(string(raw), "tky23 An") {
		t.Error("chỗ dễ khựng lại không nêu tên người")
	}
	if x := ruiDongCua(&LaiKy{ProfitVnd: 900, Status: ConThieu, Items: []KhoanKy{{Code: KhoanThang, AmountVnd: con(int64(600))}}}, 6, 6); x.AmountVnd != nil || *x.MonthlyVnd != 3000 {
		t.Errorf("lãi còn thiếu số thì không nói mất bao nhiêu: %+v", x)
	}

	nay := SoKyDai{Revenue: KyRevenue{TotalVnd: 1000}, ByChannel: []KenhDoanhThu{{GroupCode: "table_session", TotalVnd: 700, OrderCount: 7}, {GroupCode: "delivery"}}}
	k := kenhKy(nay, DoiKy{ByChannel: []DoiKenh{{GroupCode: "table_session", ChangePercent: con(int64(-3))}, {GroupCode: "delivery"}}})
	if *k[0].Percent != 70 || *k[0].PerOrderVnd != 100 || *k[0].ChangePercent != -3 || *k[1].Percent != 0 || k[1].PerOrderVnd != nil || k[1].ChangePercent != nil {
		t.Errorf("bán qua đâu: %+v", k)
	}
}
