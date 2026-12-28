-- name: DanhSach :many
SELECT id, username, email, phone, requested_display_name, status, person_id, role_code, decided_at, decided_by_person_id, created_at, rejection_reason,
  EXISTS (SELECT 1 FROM account_google_identity g WHERE g.account_id=account.id AND g.released_at IS NULL) AS google_linked
FROM account WHERE ($1::text='' OR status=$1) ORDER BY created_at,id;
