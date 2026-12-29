-- TKY-24: khoản chi đã trả tiền trong khoảng, gộp theo loại chi. Mua nợ chưa trả tiền; công của chủ quán không rời tay chủ quán (ADR-187 điểm 2, 5).
-- name: DocChiTheoLoai :many
SELECT c.id, c.name, c.paid_from_till, sum(e.amount_vnd)::bigint AS tien
FROM expense e JOIN expense_category c ON c.id = e.expense_category_id
WHERE e.deleted_at IS NULL AND NOT e.on_credit AND NOT c.owner_wage AND e.paid_date BETWEEN $1::text::date AND $2::text::date
GROUP BY c.id, c.name, c.paid_from_till ORDER BY tien DESC, c.id;
