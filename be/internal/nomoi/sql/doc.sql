-- Mọi mối, kể cả đã ẩn, hoặc đúng một mối khi $1 khác 0. Nợ cộng lúc đọc từ khoản mua nợ và lần trả còn sống (I-055), không cất ở đâu.
-- name: Doc :many
SELECT s.id, s.name, (s.hidden_at IS NOT NULL)::boolean AS hidden, mua.tien::bigint AS da_mua, tra.tien::bigint AS da_tra, coalesce(mua.cuoi, '')::text AS mua_cuoi, coalesce(tra.cuoi, '')::text AS tra_cuoi
FROM supplier s
CROSS JOIN LATERAL (SELECT coalesce(sum(e.amount_vnd), 0) AS tien, max(e.paid_date)::text AS cuoi FROM expense e WHERE e.supplier_id = s.id AND e.on_credit AND e.deleted_at IS NULL) mua
CROSS JOIN LATERAL (SELECT coalesce(sum(p.amount_vnd), 0) AS tien, max(p.paid_date)::text AS cuoi FROM supplier_payment p WHERE p.supplier_id = s.id AND p.deleted_at IS NULL) tra
WHERE $1::bigint = 0 OR s.id = $1::bigint
ORDER BY s.hidden_at IS NOT NULL, mua.tien - tra.tien DESC, s.name, s.id;
