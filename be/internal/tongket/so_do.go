package tongket

import (
	"context"
	"math/big"
	"time"

	"github.com/jackc/pgx/v5"
)

// TKY-13 — số đo trước và sau một việc thử (ADR-186 điểm 9). Mỗi số lấy từ đúng phép của khối đang bày nó, tính lúc đọc.

// Mã số đo, cùng danh sách với improvement_trial_metric_check.
const (
	DoCho      = "peak_wait"
	DoBanDoi   = "long_wait_tables"
	DoTienBan  = "revenue"
	DoGiao     = "delivery_orders"
	DoNguyen   = "supplies_percent"
	DoMon      = "dish_quantity"
	DoChuaXong = "unreconciled_days"
)

// Kết quả của một việc thử.
const (
	KqDangThu  = "trying"
	KqTotHon   = "better"
	KqNhuCu    = "same"
	KqKemHon   = "worse"
	NgayMotBen = 28 // số ngày lịch của mỗi bên
	NgayDuSo   = 14 // mỗi bên phải có từng này ngày đo được
	MocBaiHoc  = 8  // đổi từ chừng này phần trăm mới là có tác dụng hay kém đi
)

// thapTotHon là những số càng thấp càng tốt.
var thapTotHon = map[string]bool{DoCho: true, DoBanDoi: true, DoNguyen: true, DoChuaXong: true}

// CanDo là một việc cần đo: từ ngày nào, bằng số nào; món chỉ có khi đo suất bán của một món.
type CanDo struct {
	Start       string
	Metric      string
	MenuItemID  *int64
	MenuComboID *int64
}

// BenDo là số đo của một bên. Value null khi không ngày nào đo được.
type BenDo struct {
	From  string  `json:"from"`
	To    string  `json:"to"`
	Days  int64   `json:"days"`
	Value *string `json:"value"`
}

type KetQuaDo struct {
	Outcome string `json:"outcome"`
	Before  *BenDo `json:"before"`
	// null khi chưa có ngày nào bán xong từ lúc thử.
	After         *BenDo `json:"after"`
	ChangePercent *int64 `json:"change_percent"`
	// Đã qua đủ 28 ngày từ lúc thử: số không đổi nữa vì có thêm ngày.
	Finished bool `json:"finished"`
}

// phanDo là phần của một ngày trong số đo: giá trị cả bên là tổng tu chia tổng mau.
type phanDo struct {
	tu, mau int64
	co      bool
}

// tongDo cộng các ngày của một bên.
type tongDo struct{ tu, mau, ngay int64 }

func cong(ngay string, n int) (string, error) {
	d, err := time.Parse(time.DateOnly, ngay)
	return d.AddDate(0, 0, n).Format(time.DateOnly), err
}

type khoangDo struct{ truocTu, truocDen, sauTu, sauDen string }

// khoangCua trả hai bên của một việc thử; bên trước cắt ở ngày đầu tiên có số, bên sau dừng ở hôm qua vì hôm nay chưa xong. Ngày ghi nửa trước nửa sau
// lúc thử nên không thuộc bên nào.
func khoangCua(start, homNay, dauCoSo string) (k khoangDo, err error) {
	if k.truocTu, err = cong(start, -NgayMotBen); err != nil {
		return k, err
	}
	k.sauTu, _ = cong(start, 1)
	k.truocTu = max(k.truocTu, dauCoSo)
	k.truocDen, _ = cong(start, -1)
	k.sauDen, _ = cong(start, NgayMotBen)
	homQua, err := cong(homNay, -1)
	k.sauDen = min(k.sauDen, homQua)
	return k, err
}

// DocKetQua đo mọi việc trong một lượt, trả theo thứ tự nhận vào. Sổ chỉ đọc một lần trên khoảng phủ hết các việc.
func DocKetQua(ctx context.Context, tx pgx.Tx, moc time.Time, viec []CanDo) ([]KetQuaDo, error) {
	out := make([]KetQuaDo, len(viec))
	repo := newRepository(tx)
	// Gói khác mở giao dịch này, nên lập kế hoạch theo tham số thật ngay ở đây (docChuQuan).
	if err := repo.lapKeHoachRieng(ctx); err != nil {
		return nil, err
	}
	homNay, err := repo.ngay(ctx, moc)
	if err != nil {
		return nil, err
	}
	dau, err := repo.docNgayDauCoSo(ctx)
	if err != nil {
		return nil, err
	}
	if dau == nil {
		for i := range out {
			out[i].Outcome = KqDangThu
		}
		return out, nil
	}
	khoang := make([]khoangDo, len(viec))
	kho := khoDo{repo: repo, tx: tx, dau: dau, theo: map[string]map[string]phanDo{}}
	for i, v := range viec {
		if khoang[i], err = khoangCua(v.Start, homNay, *dau); err != nil {
			return nil, err
		}
		if kho.tu == "" || khoang[i].truocTu < kho.tu {
			kho.tu = khoang[i].truocTu
		}
		kho.den = max(kho.den, khoang[i].truocDen, khoang[i].sauDen)
	}
	for i, v := range viec {
		if out[i], err = kho.doMotViec(ctx, v, khoang[i], homNay); err != nil {
			return nil, err
		}
	}
	return out, nil
}

// khoDo đọc sổ của cả khoảng một lần cho mỗi số đo.
type khoDo struct {
	repo    repository
	tx      pgx.Tx
	dau     *string
	tu, den string
	ngay    []NgayKy
	moc     map[khoaMon]mocMon
	theo    map[string]map[string]phanDo
}

func (k *khoDo) doMotViec(ctx context.Context, v CanDo, kh khoangDo, homNay string) (out KetQuaDo, err error) {
	truoc, err := k.ben(ctx, v, kh.truocTu, kh.truocDen)
	if err != nil {
		return out, err
	}
	sau, err := k.ben(ctx, v, kh.sauTu, kh.sauDen)
	if err != nil {
		return out, err
	}
	out.Before, out.After = benDo(v.Metric, kh.truocTu, kh.truocDen, truoc), benDo(v.Metric, kh.sauTu, kh.sauDen, sau)
	het, err := cong(v.Start, NgayMotBen+1)
	if err != nil {
		return out, err
	}
	out.Finished = homNay >= het
	out.Outcome, out.ChangePercent = xetKetQua(v.Metric, truoc, sau)
	return out, nil
}

func benDo(ma, tu, den string, t tongDo) *BenDo {
	if den < tu {
		return nil
	}
	b := &BenDo{From: tu, To: den, Days: t.ngay}
	if t.mau <= 0 {
		return b
	}
	if ma == DoTienBan {
		n := *ChiaTron(t.tu, t.mau)
		s := big.NewInt(n).String()
		b.Value = &s
	} else {
		b.Value = motLe(t.tu, t.mau)
	}
	return b
}

// xetKetQua: một bên chưa đủ ngày đo được thì đang thử, không phần trăm. Bên trước bằng 0 thì không chia được, chỉ nói hướng.
func xetKetQua(ma string, truoc, sau tongDo) (string, *int64) {
	if truoc.ngay < NgayDuSo || sau.ngay < NgayDuSo || truoc.mau <= 0 || sau.mau <= 0 {
		return KqDangThu, nil
	}
	p := PhanTramDoi(sau.tu, sau.mau, truoc.tu, truoc.mau)
	var huong int
	switch {
	case p == nil:
		huong = new(big.Int).Mul(big.NewInt(sau.tu), big.NewInt(truoc.mau)).Cmp(new(big.Int).Mul(big.NewInt(truoc.tu), big.NewInt(sau.mau)))
	case *p >= MocBaiHoc:
		huong = 1
	case *p <= -MocBaiHoc:
		huong = -1
	}
	if thapTotHon[ma] {
		huong = -huong
	}
	switch huong {
	case 1:
		return KqTotHon, p
	case -1:
		return KqKemHon, p
	}
	return KqNhuCu, p
}

func (k *khoDo) ben(ctx context.Context, v CanDo, tu, den string) (out tongDo, err error) {
	if den < tu {
		return out, nil
	}
	if v.Metric == DoMon {
		return k.benMon(ctx, v, tu, den)
	}
	so, err := k.doc(ctx, v.Metric)
	if err != nil {
		return out, err
	}
	for ngay, x := range so {
		if ngay >= tu && ngay <= den {
			out.tu, out.mau = out.tu+x.tu, out.mau+x.mau
			if x.co {
				out.ngay++
			}
		}
	}
	return out, nil
}

// benMon lấy số suất từ best_sellers của đúng khoảng, chia số ngày bán. Chỉ tính những ngày món còn trong menu: thêm giữa chừng hay ngừng giữa chừng mà
// chia cho cả ngày chưa có món thì suất mỗi ngày nhỏ giả.
func (k *khoDo) benMon(ctx context.Context, v CanDo, tu, den string) (out tongDo, err error) {
	if k.moc == nil {
		if k.moc, err = k.repo.docMonMoc(ctx); err != nil {
			return out, err
		}
	}
	khoa := khoaMon{loai: "item"}
	if v.MenuItemID != nil {
		khoa.id = *v.MenuItemID
	} else if v.MenuComboID != nil {
		khoa = khoaMon{"combo", *v.MenuComboID}
	}
	m := k.moc[khoa]
	tu = max(tu, m.them)
	if m.ngung != "" && m.ngung <= den {
		if den, err = cong(m.ngung, -1); err != nil {
			return out, err
		}
	}
	if den < tu {
		return out, nil
	}
	so, err := k.repo.docKhoang(ctx, tu, den)
	if err != nil {
		return out, err
	}
	switch {
	case v.MenuItemID != nil:
		out.tu = demMon(so)[*v.MenuItemID]
	case v.MenuComboID != nil:
		out.tu = demSuat(so)[*v.MenuComboID]
	}
	ngay, err := k.cacNgay(ctx)
	if err != nil {
		return out, err
	}
	for _, x := range ngay {
		if x.SaleDate >= tu && x.SaleDate <= den && x.OrderCount > 0 {
			out.ngay++
		}
	}
	out.mau = out.ngay
	return out, nil
}

func (k *khoDo) cacNgay(ctx context.Context) ([]NgayKy, error) {
	if k.ngay == nil {
		var err error
		if k.ngay, err = k.repo.docTungNgay(ctx, k.tu, k.den); err != nil {
			return nil, err
		}
	}
	return k.ngay, nil
}

func (k *khoDo) doc(ctx context.Context, ma string) (map[string]phanDo, error) {
	if out, co := k.theo[ma]; co {
		return out, nil
	}
	out := map[string]phanDo{}
	switch ma {
	case DoTienBan, DoGiao:
		ngay, err := k.cacNgay(ctx)
		if err != nil {
			return nil, err
		}
		giao := map[string]int64{}
		if ma == DoGiao {
			if giao, err = k.repo.docGiaoKy(ctx, k.tu, k.den); err != nil {
				return nil, err
			}
		}
		for _, x := range ngay {
			p := phanDo{co: x.OrderCount > 0, tu: x.TotalVnd}
			if ma == DoGiao {
				p.tu = giao[x.SaleDate]
			}
			if p.co {
				p.mau = 1
			}
			out[x.SaleDate] = p
		}
	case DoNguyen:
		ngay, err := DocLaiCacNgay(ctx, k.tx, k.tu, k.den, k.dau)
		if err != nil {
			return nil, err
		}
		for _, d := range ngay {
			out[d.SaleDate] = doNguyenLieu(d)
		}
	case DoCho, DoBanDoi, DoChuaXong:
		ngay, err := k.cacNgay(ctx)
		if err != nil {
			return nil, err
		}
		so, err := k.repo.docVanHanhNgay(ctx, k.tu, k.den)
		if err != nil {
			return nil, err
		}
		for _, x := range chonNgayBan(ngay, so) {
			out[x.ngay] = x.do(ma)
		}
	}
	k.theo[ma] = out
	return out, nil
}

// doNguyenLieu bỏ ngày còn thiếu số nguyên liệu, tiền dùng thiếu thì phần trăm nhỏ giả; và bỏ ngày sổ trống, vì trống không phải là dùng 0 đồng.
func doNguyenLieu(d DayProfit) phanDo {
	if !coTienNguyenLieu(d) {
		return phanDo{}
	}
	for _, l := range d.Lines {
		if l.Code == KhoanNguyenLieu && l.AmountVnd != nil && l.Status != ConThieu && d.RevenueVnd > 0 {
			return phanDo{tu: *l.AmountVnd * 100, mau: d.RevenueVnd, co: true}
		}
	}
	return phanDo{}
}

func (x ngayVanHanh) do(ma string) (p phanDo) {
	switch ma {
	case DoCho:
		for _, d := range x.don {
			if !d.thieuVet && d.giayDuyet >= gioDongTu && d.giayDuyet < gioDongDen {
				p.tu, p.mau, p.co = p.tu+d.giayDoi, p.mau+giayMotPhut, true
			}
		}
	case DoBanDoi:
		if x.xet(DkDoi) != chuaGhi {
			lau, _ := x.banDoi()
			p = phanDo{tu: lau, mau: 1, co: true}
		}
	case DoChuaXong:
		// Phần trăm số ngày bán chưa đối soát xong.
		p = phanDo{mau: 1, co: true}
		if !x.daDoiSoat {
			p.tu = 100
		}
	}
	return p
}
