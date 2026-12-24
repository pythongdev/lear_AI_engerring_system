package tiencong

import "time"

type ketQuaCong struct {
	Phut, LamThem, GoiY *int64
	TamTinh             bool
	Thieu               []string
}

// tinhCong là phép tính tiền công gợi ý duy nhất (ADR-182 điểm 4). Chưa ghi giờ về thì tính tới giờ hẹn về và là tạm tính;
// giờ về đem tính không sau giờ đến thì coi như chưa có giờ về. Thiếu thứ nào thì kết quả rỗng, không phải 0.
// Mức có trần mucToiDa và một ngày có tối đa 1440 phút, nên phép nhân không tràn int64.
func tinhCong(coO bool, den, henVe, ve *time.Time, muc *int64) ketQuaCong {
	k := ketQuaCong{Thieu: []string{}}
	if !coO {
		k.Thieu = append(k.Thieu, "attendance_day")
		return k
	}
	cuoi := ve
	if cuoi == nil {
		cuoi = henVe
	}
	if den == nil {
		k.Thieu = append(k.Thieu, "arrived_at")
	}
	if cuoi == nil || (den != nil && !cuoi.After(*den)) {
		k.Thieu = append(k.Thieu, "left_at")
	}
	if len(k.Thieu) == 0 {
		phut := int64(cuoi.Sub(*den) / time.Minute)
		k.Phut, k.TamTinh = &phut, ve == nil
		if ve != nil && henVe != nil {
			tu := *henVe
			if den.After(tu) {
				tu = *den
			}
			them := max(int64(ve.Sub(tu)/time.Minute), 0)
			k.LamThem = &them
		}
	}
	if muc == nil {
		k.Thieu = append(k.Thieu, "hourly_rate")
	}
	if len(k.Thieu) == 0 {
		tien := (*k.Phut**muc + 30) / 60
		k.GoiY = &tien
	}
	return k
}
