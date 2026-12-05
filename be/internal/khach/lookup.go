package khach

import (
	"context"
	"encoding/json"
	"regexp"

	"banhcuon/be/internal/apierr"
	"banhcuon/be/internal/authz"
	"github.com/jackc/pgx/v5"
)

// Cùng đúng mẫu submissionPattern của cửa tạo đơn (internal/don/service.go).
var submissionCodePattern = regexp.MustCompile(`^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$`)

type Lookup struct {
	Orders []Order `json:"orders"`
}

func lookupCodes(raw json.RawMessage) ([]string, error) {
	var codes []string
	invalid := apierr.Error{Code: apierr.CodeInvalidRequest, Field: "submission_codes"}
	if err := json.Unmarshal(raw, &codes); err != nil || len(codes) < 1 || len(codes) > 50 {
		return nil, invalid
	}
	for _, code := range codes {
		if !submissionCodePattern.MatchString(code) {
			return nil, invalid
		}
	}
	return codes, nil
}

func (s *Service) lookup(ctx context.Context, codes []string) (Lookup, error) {
	out := Lookup{Orders: []Order{}}
	err := authz.Read(ctx, s.pool, 0, authz.NeedPublic, func(tx pgx.Tx) error {
		rows, err := repo(tx).DonTrenMay(ctx, codes)
		if err != nil {
			return err
		}
		for _, row := range rows {
			d, err := readOrder(ctx, tx, row.SubmissionCode, row.CreatedAt.Time)
			if err != nil {
				return err
			}
			out.Orders = append(out.Orders, d)
		}
		return nil
	})
	return out, err
}
