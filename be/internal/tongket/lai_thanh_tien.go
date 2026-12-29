package tongket

import (
	"context"
	"fmt"
)

// Lãi có thành tiền trong tay không (TKY-23, ADR-187 điểm 2).

// LaiThanhTien tính tiền tăng thật hai đường: Steps từ lãi xuống, Places từ nơi tiền nằm lên. Hai tổng luôn bằng nhau, lệch là lỗi chứ không bày.
type LaiThanhTien struct {
	From        string     `json:"from"`
	To          string     `json:"to"`
	ProfitVnd   int64      `json:"profit_vnd"`
	Steps       []BuocTien `json:"steps"`
	IncreaseVnd int64      `json:"increase_vnd"`
	Places      []BuocTien `json:"places"`
	Status      string     `json:"status"`
}

func (r repository) docLaiThanhTien(ctx context.Context, lai *LaiKy, congChu []int64) (*LaiThanhTien, error) {
	thu, err := r.q.DocTienThuKy(ctx, thamTienThu{Column1: lai.From, Column2: lai.To})
	if err != nil {
		return nil, err
	}
	chi, err := r.q.DocTienChiKy(ctx, thamTienChi{Column1: lai.From, Column2: lai.To})
	if err != nil {
		return nil, err
	}
	out := laiThanhTien(lai, congChu, thu, chi)
	if tong := congBuoc(0, out.Places); tong != out.IncreaseVnd {
		return nil, fmt.Errorf("tiền tăng thật %s–%s: từ lãi xuống %d, từ nơi tiền nằm lên %d", lai.From, lai.To, out.IncreaseVnd, tong)
	}
	return &out, nil
}

func congBuoc(dau int64, ds []BuocTien) int64 {
	for _, x := range ds {
		dau += x.AmountVnd
	}
	return dau
}

// laiThanhTien đi hai đường. Máy không ghi lúc trả công, nên cả hai đường coi tiền công của kỳ là đã trả đủ; tạm ứng là phần trả trước của nó.
func laiThanhTien(lai *LaiKy, congChu []int64, thu dongTienThu, chi []dongTienChi) LaiThanhTien {
	cuaChu := map[int64]bool{}
	for _, id := range congChu {
		cuaChu[id] = true
	}
	var nl, cong, thang, khac, thuong, chu int64
	for _, k := range lai.Items {
		if k.AmountVnd == nil {
			continue
		}
		switch {
		case k.ExpenseCategoryID != nil && cuaChu[*k.ExpenseCategoryID]:
			chu += *k.AmountVnd
		case k.Code == KhoanNguyenLieu:
			nl += *k.AmountVnd
		case k.Code == KhoanCong:
			cong += *k.AmountVnd
		case k.Code == KhoanThang:
			thang += *k.AmountVnd
		case k.Code == KhoanThuong:
			thuong += *k.AmountVnd
		default:
			khac += *k.AmountVnd
		}
	}
	var mua, hoaDon, chiKhac, muaNo, traMoi, ung, thuongTra int64
	var ket, rieng int64
	for _, x := range chi {
		if x.CongChu {
			continue
		}
		switch x.Khoan {
		case "supplies":
			mua += x.Tien
		case "monthly":
			hoaDon += x.Tien
		case "other":
			chiKhac += x.Tien
		case "supplier_payment":
			traMoi += x.Tien
		case "advance":
			ung += x.Tien
		case "bonus":
			thuongTra += x.Tien
		}
		switch {
		case x.MuaNo:
			muaNo += x.Tien
		case x.TuKet:
			ket += x.Tien
		default:
			rieng += x.Tien
		}
	}
	traNot, ungDu := max(cong-ung, 0), max(ung-cong, 0)
	noKhach := thu.ThuNoMat + thu.ThuNoCk - thu.NoMoi
	traTruoc := thu.TraTruocMat + thu.TraTruocCk - thu.HoaDonTraTruoc - thu.HoanTraTruoc
	out := LaiThanhTien{From: lai.From, To: lai.To, ProfitVnd: lai.ProfitVnd, Status: lai.Status,
		Steps: []BuocTien{{"owner_wage", chu}, {"supplies_unused", nl - mua}, {"monthly_bills", thang - hoaDon}, {"other_spread", khac - chiKhac},
			{"bonus_spread", thuong - thuongTra}, {"bought_on_credit", muaNo}, {"suppliers_paid", -traMoi}, {"customer_debt", noKhach},
			{"prepayments", traTruoc}, {"advances_ahead", -ungDu}},
		Places: []BuocTien{
			{"cash", thu.HoaDonMat + thu.ThuNoMat + thu.TraTruocMat - thu.HoanMat - ket},
			{"bank", thu.HoaDonCk + thu.ThuNoCk + thu.TraTruocCk - thu.HoanCk},
			{"own_money", -(rieng + traNot)}},
	}
	out.IncreaseVnd = congBuoc(out.ProfitVnd, out.Steps)
	return out
}
