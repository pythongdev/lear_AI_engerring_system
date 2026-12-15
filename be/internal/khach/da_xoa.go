package khach

import (
	"context"
	"time"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
)

// Chủ quán biết tài khoản khách đã xoá (ADR-156 *Sửa đổi 2026-12-10 (U-134)*): đọc những tài khoản đã xoá chưa có dòng
// *đã biết*, và ghi *đã biết* cho đúng các id đang hiện. Lớp chu_quan; khách và người đứng quầy bị từ chối.

type DeletedCustomer struct {
	AccountID    int64     `json:"customer_account_id"`
	DisplayName  string    `json:"display_name"`
	DeletedPhone *string   `json:"deleted_phone"`
	DeletedEmail *string   `json:"deleted_email"`
	DeletedAt    time.Time `json:"deleted_at"`
}
type DeletionList struct {
	Deletions []DeletedCustomer `json:"deletions"`
}

func (s *Service) deletions(ctx context.Context, person int64) (DeletionList, error) {
	out := DeletionList{Deletions: []DeletedCustomer{}}
	err := authz.ReadAs(ctx, s.pool, authz.Caller{PersonID: person}, authz.NeedOwner, func(tx pgx.Tx, _ authz.Granted) error {
		rows, err := repo(tx).DaXoa(ctx)
		for _, r := range rows {
			out.Deletions = append(out.Deletions, DeletedCustomer{r.ID, r.DisplayName, pointer(r.DeletedPhone), pointer(r.DeletedEmail), r.DeletedAt.Time})
		}
		return err
	})
	return out, err
}

// acknowledge khoá các dòng tài khoản đã xoá trước khi ghi, nên hai thẻ bấm cùng id xếp hàng; id đã có dòng thì bỏ qua.
func (s *Service) acknowledge(ctx context.Context, person int64, ids []int64) error {
	bad := invalid("customer_account_ids")
	if len(ids) < 1 || len(ids) > 50 {
		return bad
	}
	seen := map[int64]bool{}
	unique := make([]int64, 0, len(ids))
	for _, id := range ids {
		if id <= 0 {
			return bad
		}
		if !seen[id] {
			seen[id] = true
			unique = append(unique, id)
		}
	}
	return authz.RunAs(ctx, s.pool, authz.Caller{PersonID: person}, DaBietXoa, func(tx pgx.Tx, g authz.Granted) error {
		r := repo(tx)
		locked, err := r.KhoaDaXoa(ctx, unique)
		if err != nil {
			return err
		}
		if len(locked) != len(unique) {
			return apierr.Error{Code: apierr.CodeInvalidRequest, Field: "customer_account_ids"}
		}
		return r.acknowledge(ctx, g.PersonID, unique)
	})
}
