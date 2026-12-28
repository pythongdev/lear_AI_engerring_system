-- name: KhoaLanTra :one
SELECT paid_date::text AS paid_date, paid_from_till FROM supplier_payment WHERE id = $1 AND deleted_at IS NULL FOR UPDATE;
