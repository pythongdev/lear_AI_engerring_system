package tiencong

import (
	"context"
	"errors"
	"math"
	"time"

	"banhcuon/be/internal/khoanchi"
	"github.com/jackc/pgx/v5"
)

// Nguồn của tiền công một người vào lãi một ngày (ADR-182 điểm 9).
const (
	TuSoNgay     = "recorded_day"
	TuSoTuan     = "recorded_week"
	TuGoiY       = "suggested"
	ChuaTinhDuoc = "missing"
)

type CongVaoLai struct {
	WorkerPersonID int64  `json:"worker_person_id"`
	WorkerName     string `json:"worker_name"`
	AmountVnd      *int64 `json:"amount_vnd"`
	Source         string `json:"source"`
}

type ngayCong struct {
	CoO                bool // có ô công còn hiệu lực
	Phut, GoiY, SoNgay *int64
}

type phanCong struct {
	Amount *int64
	Source string
}

// congVaoLai trả phần tiền công của ngày thứ thu trong tuần Chủ nhật–thứ Bảy, nil khi người ấy không có khoản. Số tuần chia
// theo phút cho các ngày có ô công chưa có số riêng; một ngày trong đó thiếu phút thì chia đều; không có ngày nào thì cả
// số vào thứ Bảy, kể cả khi thứ Bảy đã có số riêng. Nhờ vậy tổng bảy ngày luôn đúng bằng số đã điền.
func congVaoLai(tuan [7]ngayCong, thu int, soTuan *int64) (*phanCong, error) {
	d := tuan[thu]
	var phanTuan *int64
	if soTuan != nil {
		var coPhan, thieuPhut bool
		var tongPhut int64
		for _, n := range tuan {
			if n.CoO && n.SoNgay == nil {
				coPhan = true
				if n.Phut == nil {
					thieuPhut = true
				} else {
					tongPhut += *n.Phut
				}
			}
		}
		switch {
		case !coPhan && thu == 6:
			phanTuan = soTuan
		case coPhan && d.CoO && d.SoNgay == nil:
			var truoc, den, tong int64
			for i, n := range tuan {
				if !n.CoO || n.SoNgay != nil {
					continue
				}
				nang := int64(1)
				if !thieuPhut && tongPhut > 0 {
					nang = *n.Phut
				}
				if i < thu {
					truoc += nang
				}
				if i <= thu {
					den += nang
				}
				tong += nang
			}
			phan := khoanchi.PhanChia(*soTuan, truoc, den, tong)
			phanTuan = &phan
		}
	}
	switch {
	case d.SoNgay != nil && phanTuan != nil:
		if *d.SoNgay > math.MaxInt64-*phanTuan {
			return nil, errors.New("tiền công ngày cộng tuần vượt int64")
		}
		tong := *d.SoNgay + *phanTuan
		return &phanCong{Amount: &tong, Source: TuSoNgay}, nil
	case d.SoNgay != nil:
		return &phanCong{Amount: d.SoNgay, Source: TuSoNgay}, nil
	case phanTuan != nil:
		return &phanCong{Amount: phanTuan, Source: TuSoTuan}, nil
	case d.CoO && d.GoiY != nil:
		return &phanCong{Amount: d.GoiY, Source: TuGoiY}, nil
	case d.CoO:
		return &phanCong{Source: ChuaTinhDuoc}, nil
	}
	return nil, nil
}

// CongVaoLaiTrongGiaoDich đọc tiền công của từng người vào lãi ngày ấy; ngay đã đúng hình YYYY-MM-DD. Không ghi gì (I-051).
func CongVaoLaiTrongGiaoDich(ctx context.Context, tx pgx.Tx, ngay string) ([]CongVaoLai, error) {
	ds, err := CongVaoLaiKhoang(ctx, tx, ngay, ngay)
	if err != nil {
		return nil, err
	}
	return ds[0], nil
}

// CongVaoLaiKhoang đọc như trên cho mỗi ngày từ tu tới den, mỗi tuần Chủ nhật–thứ Bảy một lần đọc; đòi tu không sau den.
func CongVaoLaiKhoang(ctx context.Context, tx pgx.Tx, tu, den string) ([][]CongVaoLai, error) {
	out, _, err := CongVaTuanKhoang(ctx, tx, tu, den)
	return out, err
}

// CongVaTuanKhoang trả thêm, cho mỗi ngày, tuần chứa ngày ấy đã có số tuần của ai chưa: có rồi thì ngày không ai tick vẫn không thiếu tiền công, vì
// cả số đã vào những ngày khác của tuần.
func CongVaTuanKhoang(ctx context.Context, tx pgx.Tx, tu, den string) ([][]CongVaoLai, []bool, error) {
	d, err := time.Parse(time.DateOnly, tu)
	if err != nil {
		return nil, nil, err
	}
	cuoi, err := time.Parse(time.DateOnly, den)
	if err != nil {
		return nil, nil, err
	}
	repo := newRepository(tx)
	var tuan []nguoiTuan
	var out [][]CongVaoLai
	var coTuan []bool
	for dau := true; !d.After(cuoi); d = d.AddDate(0, 0, 1) {
		thu := int(d.Weekday())
		if dau || thu == 0 {
			dau = false
			rows, err := repo.congTuan(ctx, d.AddDate(0, 0, -thu))
			if err != nil {
				return nil, nil, err
			}
			tuan = gomTuan(rows)
		}
		ngay, co := []CongVaoLai{}, false
		for _, n := range tuan {
			co = co || n.soTuan != nil
			k, err := congVaoLai(n.ngay, thu, n.soTuan)
			if err != nil {
				return nil, nil, err
			}
			if k != nil {
				ngay = append(ngay, CongVaoLai{WorkerPersonID: n.id, WorkerName: n.ten, AmountVnd: k.Amount, Source: k.Source})
			}
		}
		out, coTuan = append(out, ngay), append(coTuan, co)
	}
	return out, coTuan, nil
}

type nguoiTuan struct {
	id     int64
	ten    string
	ngay   [7]ngayCong
	soTuan *int64
}

// gomTuan gom bảy dòng liền nhau của mỗi người, từ Chủ nhật tới thứ Bảy.
func gomTuan(rows []dongCongTuan) (out []nguoiTuan) {
	for i := 0; i+7 <= len(rows); i += 7 {
		x := nguoiTuan{id: rows[i].WorkerPersonID, ten: rows[i].WorkerName}
		for j, r := range rows[i : i+7] {
			n := ngayCong{CoO: r.AttendanceDayID.Valid}
			var muc *int64
			if r.Muc > 0 {
				muc = &r.Muc
			}
			k := tinhCong(n.CoO, timePtr(r.ArrivedAt), timePtr(r.LeaveAt), timePtr(r.LeftAt), muc)
			n.Phut, n.GoiY = k.Phut, k.GoiY
			if r.SoNgay > 0 {
				n.SoNgay = &rows[i+j].SoNgay
			}
			x.ngay[j] = n
		}
		if rows[i].SoTuan > 0 {
			x.soTuan = &rows[i].SoTuan
		}
		out = append(out, x)
	}
	return out
}
