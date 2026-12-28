-- name: TheoDau :one
SELECT id, supplier_id, amount_vnd, paid_date::text AS paid_date, paid_from_till, (deleted_at IS NOT NULL)::boolean AS da_xoa FROM supplier_payment WHERE submission_code = $1;
