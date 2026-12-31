package vongdoi

import (
	"context"
	"errors"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
)

var CuaChuyenViec = authz.Door{Code: "vongdoi/chuyen_viec", Need: authz.NeedCallingDoor}

func CapViec() [][2]string {
	return [][2]string{{"", "pending"}, {"pending", "made"}, {"made", "served"}, {"made", "pending"}, {"pending", "cancelled"}, {"made", "discarded"}, {"served", "returned"}}
}

// CapNhaBot là cặp §5.4 chỉ đi được khi có vết chuyển cho bàn khác (NhaNguonChuyen); CapViec không có nó nên cửa thường bị từ chối.
var CapNhaBot = [2]string{"discarded", "cancelled"}

// CapVaoBan là các cặp §5.4 chỉ đi được khi thứ đã làm vừa theo khách sang lượt ở bàn (NhaViecVaoBan); cửa thường bị từ chối.
func CapVaoBan() [][2]string {
	return [][2]string{{"made", "cancelled"}, {"served", "cancelled"}}
}

func KiemChuyenViec(tu, den string) error {
	if !coCap(CapViec(), tu, den) {
		return apierr.Error{Code: apierr.CodeStationJobTransitionNotAllowed}
	}
	return nil
}

// Cửa gọi khoá phiên, đơn và tập việc theo thứ tự trước khi chuyển.
func ChuyenViec(ctx context.Context, tx pgx.Tx, id int64, den string) error {
	return doiViec(ctx, tx, id, den, 0, false)
}

// LuiViecCuaMe trả đơn vị của mẻ vừa lùi về pending, kể cả khi đơn đã huỷ: mẻ lùi là mẻ không có
// thật, giữ đơn vị ở made để lại thứ không ai làm mà cửa chuyển sẽ đem cho bàn khác (ADR-090 Sửa
// đổi 2026-10-09). Chỉ cặp made → pending; ghi chú bánh làm sai do cửa lùi chặn trước.
func LuiViecCuaMe(ctx context.Context, tx pgx.Tx, id int64) error {
	return doiViec(ctx, tx, id, "pending", 0, true)
}

// NhaNguonChuyen chỉ nhả đơn vị đã huỷ có vết chuyển vừa ghi, sau khi vật đã đổi chủ.
// Chỉ nguồn made (ADR-090 điểm 3): cái đã ra tới bàn khách không đổi chủ. Suất khách bớt khi bếp đã làm xong đang ở discarded;
// nhả nó thì về cancelled, vì không ai còn chờ nó để làm lại (ADR-191 điểm 4).
func NhaNguonChuyen(ctx context.Context, tx pgx.Tx, id, transferID int64) error {
	return doiViec(ctx, tx, id, "pending", transferID, false)
}

// NhaViecVaoBan nhả việc của đơn đặt trước sau khi thứ đã làm, kể cả đã đem ra, sang việc tương ứng của lượt ở bàn (ADR-192 điểm 5).
// Chỉ mở khi có cả vết chuyển còn hiệu lực lẫn dòng nối hai đơn. Về cancelled: không ai còn chờ nó.
func NhaViecVaoBan(ctx context.Context, tx pgx.Tx, id, transferID int64) error {
	repo := newRepository(tx)
	tu, _, err := repo.khoaViec(ctx, id)
	if err != nil {
		return err
	}
	co, err := repo.coVetVaoBan(ctx, transferID, id)
	if err != nil {
		return err
	}
	if !co || !coCap(CapVaoBan(), tu, "cancelled") {
		return apierr.Error{Code: apierr.CodeStationJobTransitionNotAllowed}
	}
	return CoVet(ctx, tx, CuaChuyenViec.Code+": vào bàn, "+tu+" → cancelled", func() error {
		return repo.chuyenViec(ctx, id, "cancelled")
	})
}

func doiViec(ctx context.Context, tx pgx.Tx, id int64, den string, transferID int64, luiMe bool) error {
	repo := newRepository(tx)
	tu, don, err := repo.khoaViec(ctx, id)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return apierr.Error{Code: apierr.CodeStationJobNotFound}
		}
		return err
	}
	if transferID != 0 {
		hop, err := repo.coVetChuyen(ctx, transferID, id)
		if err != nil {
			return err
		}
		if tu == CapNhaBot[0] {
			den = CapNhaBot[1]
		}
		if !hop || (tu != "discarded" && (don != "cancelled" || tu != "made")) {
			return apierr.Error{Code: apierr.CodeStationJobTransitionNotAllowed}
		}
	} else {
		if don == "cancelled" && den != "cancelled" && den != "discarded" && !(luiMe && tu == "made") {
			return apierr.Error{Code: apierr.CodeStationJobTransitionNotAllowed}
		}
		if err := KiemChuyenViec(tu, den); err != nil {
			return err
		}
	}
	return CoVet(ctx, tx, CuaChuyenViec.Code+": "+tu+" → "+den, func() error {
		return repo.chuyenViec(ctx, id, den)
	})
}
