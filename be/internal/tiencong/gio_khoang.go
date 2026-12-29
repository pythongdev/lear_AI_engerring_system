package tiencong

import (
	"context"
	"time"

	"github.com/jackc/pgx/v5"
)

// GioNgay là giờ công của cả quán trong một ngày, chỉ con số (ADR-187 điểm 8). Cells gồm cả ô chưa tính được giờ; Provisional là ô tính tạm tới giờ hẹn về.
type GioNgay struct {
	WorkDate                                                      string
	Cells, Minutes, Uncounted, Provisional, Overtime, Timed, Late int64
	// Mã người có ô công, để bên gọi đếm ai có mặt đủ ngày; không đưa ra phản hồi.
	Nguoi []int64
}

// GioCongKhoang gộp giờ công từng ngày từ tu tới den bằng đúng phép tính của tiền công gợi ý. Đến sau giờ hẹn từ muonTu trở lên là một lần đến muộn.
func GioCongKhoang(ctx context.Context, tx pgx.Tx, tu, den string, muonTu time.Duration) ([]GioNgay, error) {
	d, err := time.Parse(time.DateOnly, tu)
	if err != nil {
		return nil, err
	}
	cuoi, err := time.Parse(time.DateOnly, den)
	if err != nil {
		return nil, err
	}
	repo := newRepository(tx)
	out := []GioNgay{}
	for ; !d.After(cuoi); d = d.AddDate(0, 0, 7-int(d.Weekday())) {
		chuNhat := d.AddDate(0, 0, -int(d.Weekday()))
		rows, err := repo.congTuan(ctx, chuNhat)
		if err != nil {
			return nil, err
		}
		for thu := int(d.Weekday()); thu < 7; thu++ {
			ngay := chuNhat.AddDate(0, 0, thu)
			if ngay.After(cuoi) {
				break
			}
			g := GioNgay{WorkDate: ngay.Format(time.DateOnly)}
			for i := thu; i < len(rows); i += 7 {
				g.them(rows[i], muonTu)
			}
			out = append(out, g)
		}
	}
	return out, nil
}

func (g *GioNgay) them(r dongCongTuan, muonTu time.Duration) {
	if !r.AttendanceDayID.Valid {
		return
	}
	g.Cells++
	g.Nguoi = append(g.Nguoi, r.WorkerPersonID)
	den := timePtr(r.ArrivedAt)
	k := tinhCong(true, den, timePtr(r.LeaveAt), timePtr(r.LeftAt), nil)
	if k.Phut == nil {
		g.Uncounted++
	} else {
		g.Minutes += *k.Phut
		if k.TamTinh {
			g.Provisional++
		}
	}
	if k.LamThem != nil {
		g.Overtime += *k.LamThem
	}
	if den != nil && r.ArriveAt.Valid {
		g.Timed++
		if den.Sub(r.ArriveAt.Time) >= muonTu {
			g.Late++
		}
	}
}
