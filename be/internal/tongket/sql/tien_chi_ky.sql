-- TKY-23: mọi khoản chi ra của khoảng theo ngày trả, gộp theo loại, nguồn tiền và cờ. khoan: supplies là loại theo dõi lượng, monthly là khoản mang tháng
-- hoá đơn, other là phần còn lại — đúng cách lãi chia khoản (I-054). Mua nợ có dòng riêng vì ngày mua chưa trả tiền; lần trả nợ là supplier_payment.
-- Tạm ứng và thưởng luôn rời két (I-028).
-- name: DocTienChiKy :many
SELECT CASE WHEN c.tracks_supply THEN 'supplies' WHEN e.bill_month IS NOT NULL THEN 'monthly' ELSE 'other' END::text AS khoan,
  c.paid_from_till AS tu_ket, e.on_credit AS mua_no, c.owner_wage AS cong_chu, sum(e.amount_vnd)::bigint AS tien
FROM expense e JOIN expense_category c ON c.id = e.expense_category_id
WHERE e.deleted_at IS NULL AND e.paid_date BETWEEN $1::text::date AND $2::text::date
GROUP BY 1, 2, 3, 4
UNION ALL
SELECT 'supplier_payment', paid_from_till, false, false, sum(amount_vnd)::bigint FROM supplier_payment
WHERE deleted_at IS NULL AND paid_date BETWEEN $1::text::date AND $2::text::date GROUP BY paid_from_till
UNION ALL
SELECT 'advance', true, false, false, sum(amount_vnd)::bigint FROM staff_advance
WHERE paid_date BETWEEN $1::text::date AND $2::text::date HAVING count(*) > 0
UNION ALL
SELECT 'bonus', true, false, false, sum(amount_vnd)::bigint FROM holiday_bonus
WHERE paid_date BETWEEN $1::text::date AND $2::text::date HAVING count(*) > 0;
