-- name: KhoaMuc :one
SELECT amount_vnd FROM hourly_rate WHERE id = $1 AND voided_at IS NULL FOR UPDATE;
