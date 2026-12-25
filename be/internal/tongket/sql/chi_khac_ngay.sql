-- Chi khác phủ ngày $1: khoản không mang tháng hoá đơn, của loại không theo dõi lượng. Loại theo dõi lượng thì lãi trừ theo lượng dùng,
-- kể cả khi khoản mua chưa ghi là thứ nào: trừ thêm ở đây là hai lần (I-054, T-570).
-- name: DocChiKhacNgay :many
SELECT e.id, c.name AS category_name, x.name AS item_name, e.amount_vnd, e.paid_date::text AS paid_date, e.spread_days,
  ($1::text::date - e.paid_date)::integer AS ngay_thu
FROM expense e
JOIN expense_category c ON c.id = e.expense_category_id
LEFT JOIN expense_item x ON x.id = e.expense_item_id
WHERE e.deleted_at IS NULL AND e.bill_month IS NULL
  AND NOT c.tracks_supply
  AND e.paid_date BETWEEN $1::text::date - 365 AND $1::text::date
  AND e.paid_date + e.spread_days > $1::text::date
ORDER BY e.id;
