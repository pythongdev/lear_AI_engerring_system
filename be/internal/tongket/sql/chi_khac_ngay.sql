-- Chi khác phủ ngày $1: khoản không mang tháng hoá đơn, không gắn với thứ có theo dõi lượng. Khoản của loại theo dõi lượng mà chưa
-- gắn thứ nào thì lượng dùng không bao giờ trừ tới, nên trừ ở đây (I-054).
-- name: DocChiKhacNgay :many
SELECT e.id, c.name AS category_name, x.name AS item_name, e.amount_vnd, e.paid_date::text AS paid_date, e.spread_days,
  ($1::text::date - e.paid_date)::integer AS ngay_thu
FROM expense e
JOIN expense_category c ON c.id = e.expense_category_id
LEFT JOIN expense_item x ON x.id = e.expense_item_id
WHERE e.deleted_at IS NULL AND e.bill_month IS NULL
  AND (NOT c.tracks_supply OR e.expense_item_id IS NULL)
  AND e.paid_date BETWEEN $1::text::date - 365 AND $1::text::date
  AND e.paid_date + e.spread_days > $1::text::date
ORDER BY e.id;
