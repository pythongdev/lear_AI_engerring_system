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
