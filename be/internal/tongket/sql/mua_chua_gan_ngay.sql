-- Khoản mua trả từ ngày $1 tới $2 thuộc loại có theo dõi lượng mà chưa ghi là thứ nào: chỉ nêu tên, không trừ (I-054, T-570).
-- name: DocMuaChuaGanNgay :many
SELECT e.paid_date::text AS sale_date, e.id, c.name AS category_name, e.amount_vnd
FROM expense e
JOIN expense_category c ON c.id = e.expense_category_id
WHERE e.deleted_at IS NULL AND e.expense_item_id IS NULL AND c.tracks_supply AND e.paid_date BETWEEN $1::text::date AND $2::text::date
ORDER BY e.paid_date, e.id;
