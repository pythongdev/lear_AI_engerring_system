-- Chi khác phủ mỗi ngày của $1, mỗi ngày một dòng: khoản không mang tháng hoá đơn, của loại không theo dõi lượng. Loại theo dõi lượng thì lãi trừ theo lượng dùng,
-- kể cả khi khoản mua chưa ghi là thứ nào: trừ thêm ở đây là hai lần (I-054, T-570).
-- name: DocChiKhacNgay :many
SELECT n.d::text AS sale_date, e.id, c.id AS category_id, c.name AS category_name, x.name AS item_name, e.amount_vnd, e.paid_date::text AS paid_date, e.spread_days,
  (n.d - e.paid_date)::integer AS ngay_thu
FROM unnest($1::text[]::date[]) AS n(d)
JOIN expense e ON e.paid_date BETWEEN n.d - 365 AND n.d AND e.paid_date + e.spread_days > n.d
JOIN expense_category c ON c.id = e.expense_category_id
LEFT JOIN expense_item x ON x.id = e.expense_item_id
WHERE e.deleted_at IS NULL AND e.bill_month IS NULL
  AND NOT c.tracks_supply
ORDER BY n.d, e.id;
