// Tiền công của một người vào lãi một ngày (TQ3-21, ADR-182 điểm 9). Viết TRƯỚC hàm congVaoLai.
package tiencong

import (
	"math"
	"testing"
)

func TestI054_CongVaoLaiKhongMatDongNaoCuaSoDaDien(t *testing.T) {
	so := func(n int64) *int64 { return &n }
	lam := func(phut int64) ngayCong { return ngayCong{CoO: true, Phut: &phut, GoiY: so(phut * 500)} }
	thieu := ngayCong{CoO: true}
	dien := func(n int64, d ngayCong) ngayCong { d.SoNgay = &n; return d }
	khong := ngayCong{}
	for _, c := range []struct {
		ten    string
		ngay   [7]ngayCong // Chủ nhật tới thứ Bảy
		tuan   *int64
		muon   [7]int64 // -1 là không có khoản, -2 là có khoản mà chưa biết số
		nguon  string
		tamDau bool
	}{
		{"chia theo phút, phần lẻ không mất", [7]ngayCong{khong, lam(100), lam(100), lam(100), khong, khong, khong}, so(1000),
			[7]int64{-1, 333, 333, 334, -1, -1, -1}, TuSoTuan, false},
		{"một ngày thiếu giờ thì chia đều", [7]ngayCong{khong, lam(100), thieu, lam(500), khong, khong, khong}, so(900),
			[7]int64{-1, 300, 300, 300, -1, -1, -1}, TuSoTuan, false},
		{"mọi ngày 0 phút thì chia đều", [7]ngayCong{khong, lam(0), lam(0), khong, khong, khong, khong}, so(11),
			[7]int64{-1, 5, 6, -1, -1, -1, -1}, TuSoTuan, false},
		{"không ngày công nào thì cả số vào thứ Bảy", [7]ngayCong{}, so(700), [7]int64{-1, -1, -1, -1, -1, -1, 700}, TuSoTuan, false},
		{"ngày có số riêng đứng ngoài phép chia", [7]ngayCong{khong, dien(50, lam(300)), lam(100), lam(300), khong, khong, khong}, so(400),
			[7]int64{-1, 50, 100, 300, -1, -1, -1}, "", false},
		{"chỉ có ngày mang số riêng thì số tuần vào thứ Bảy", [7]ngayCong{khong, dien(50, lam(300)), khong, khong, khong, khong, khong}, so(400),
			[7]int64{-1, 50, -1, -1, -1, -1, 400}, "", false},
		{"thứ Bảy vừa có số riêng vừa gánh số tuần thì cộng cả hai", [7]ngayCong{khong, khong, khong, khong, khong, khong, dien(50, lam(300))}, so(400),
			[7]int64{-1, -1, -1, -1, -1, -1, 450}, "", false},
		{"chưa điền số nào thì lấy gợi ý", [7]ngayCong{khong, lam(60), thieu, khong, khong, khong, khong}, nil,
			[7]int64{-1, 30000, -2, -1, -1, -1, -1}, "", false},
	} {
		t.Run(c.ten, func(t *testing.T) {
			var tong, daDien int64
			for thu := range c.ngay {
				k, err := congVaoLai(c.ngay, thu, c.tuan)
				if err != nil {
					t.Fatal(err)
				}
				nhan := int64(-1)
				if k != nil && k.Amount == nil {
					nhan = -2
				} else if k != nil {
					nhan = *k.Amount
					tong += nhan
				}
				if nhan != c.muon[thu] {
					t.Errorf("thứ %d: muốn %d, nhận %d", thu, c.muon[thu], nhan)
				}
				if c.nguon != "" && k != nil && k.Source != c.nguon {
					t.Errorf("thứ %d: nguồn %q", thu, k.Source)
				}
				if c.ngay[thu].SoNgay != nil {
					daDien += *c.ngay[thu].SoNgay
				}
			}
			if c.tuan != nil && tong != daDien+*c.tuan {
				t.Fatalf("tổng bảy ngày %d, số đã điền %d", tong, daDien+*c.tuan)
			}
		})
	}
	// Nguồn gợi ý là dấu để khối lời lãi ghi tạm tính: chủ quán mới là người điền số.
	goiY, _ := congVaoLai([7]ngayCong{lam(60)}, 0, nil)
	if goiY == nil || goiY.Source != TuGoiY {
		t.Fatalf("gợi ý: %+v", goiY)
	}
	if thieu, _ := congVaoLai([7]ngayCong{{CoO: true}}, 0, nil); thieu == nil || thieu.Source != ChuaTinhDuoc {
		t.Fatalf("thiếu giờ: %+v", thieu)
	}
	if _, err := congVaoLai([7]ngayCong{6: dien(math.MaxInt64, lam(60))}, 6, so(math.MaxInt64)); err == nil {
		t.Fatal("tổng tràn int64 phải báo lỗi")
	}
}
