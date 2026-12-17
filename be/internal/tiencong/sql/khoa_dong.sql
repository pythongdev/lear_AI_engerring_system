-- name: KhoaDong :one
SELECT amount_vnd FROM wage_entry WHERE id = $1 AND voided_at IS NULL FOR UPDATE;
