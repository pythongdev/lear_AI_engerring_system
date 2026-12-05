package nhanvien

import (
	"context"

	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
)

type StaffProfile struct {
	PersonID    int64   `json:"person_id"`
	DisplayName string  `json:"display_name"`
	StartDate   *string `json:"start_date"`
}

func (s *Service) DocHoSo(ctx context.Context, actor int64) (out []StaffProfile, err error) {
	err = authz.Read(ctx, s.pool, actor, authz.NeedOwner, func(tx pgx.Tx) error {
		var e error
		out, e = newRepository(tx).docHoSo(ctx)
		return e
	})
	return
}
