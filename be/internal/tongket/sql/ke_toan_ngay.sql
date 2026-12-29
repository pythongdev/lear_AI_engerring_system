-- TKY-24: mỗi ngày của khoảng một dòng cho kế toán (ADR-187 điểm 3, 9). Tiền bán là hoá đơn đã trừ giảm (I-014); trả trước tính theo cách khách đã đưa, vào ngày
-- thành hoá đơn. ck_vao và ck_ra là tiền chuyển khoản thật của ngày: gồm nợ cũ thu được và tiền trả trước nhận hôm ấy. tu_ket là đúng các hạng tử chi
-- của I-021; tien_rieng chưa gồm tiền công. ket: reconciled, open hay uncounted; mở lại rồi thì là open.
-- name: DocKeToanNgay :many
SELECT n.d::date::text AS sale_date, coalesce(b.so, 0)::bigint AS so_don, coalesce(b.tien, 0)::bigint AS tien_ban, coalesce(b.mat, 0)::bigint AS tien_mat, coalesce(b.ck, 0)::bigint AS chuyen_khoan,
  coalesce(b.no, 0)::bigint AS khach_no, coalesce(h.hoan, 0)::bigint AS hoan, (coalesce(b.ck_nhan, 0) + coalesce(c.ck, 0) + coalesce(p.ck, 0))::bigint AS ck_vao, coalesce(h.ck, 0)::bigint AS ck_ra,
  coalesce(x.tu_ket, 0)::bigint AS tu_ket, coalesce(x.rieng, 0)::bigint AS tien_rieng,
  CASE WHEN k.id IS NOT NULL THEN 'reconciled' WHEN EXISTS (SELECT 1 FROM uncounted_day u WHERE u.sale_date = n.d::date) THEN 'uncounted' ELSE 'open' END::text AS ket, coalesce(k.gap_vnd, 0)::bigint AS lech
FROM generate_series($1::text::date, $2::text::date, interval '1 day') AS n(d)
LEFT JOIN (SELECT sale_date, count(*) AS so, sum(due_vnd - discount_vnd) AS tien, sum(cash_vnd + prepaid_cash_vnd) AS mat, sum(transfer_vnd + prepaid_transfer_vnd) AS ck, sum(transfer_vnd) AS ck_nhan, sum(debt_vnd) AS no
  FROM bill WHERE sale_date BETWEEN $1::text::date AND $2::text::date GROUP BY 1) b ON b.sale_date = n.d::date
LEFT JOIN (SELECT sale_date, sum(amount_vnd) FILTER (WHERE bill_id IS NOT NULL) AS hoan, sum(amount_vnd) FILTER (WHERE method_code = 'transfer') AS ck
  FROM refund WHERE sale_date BETWEEN $1::text::date AND $2::text::date GROUP BY 1) h ON h.sale_date = n.d::date
LEFT JOIN (SELECT sale_date, sum(transfer_vnd) AS ck FROM debt_collection WHERE sale_date BETWEEN $1::text::date AND $2::text::date GROUP BY 1) c ON c.sale_date = n.d::date
LEFT JOIN (SELECT sale_date, sum(transfer_vnd) AS ck FROM prepayment WHERE sale_date BETWEEN $1::text::date AND $2::text::date GROUP BY 1) p ON p.sale_date = n.d::date
LEFT JOIN (SELECT ngay, sum(tien) FILTER (WHERE ket) AS tu_ket, sum(tien) FILTER (WHERE NOT ket) AS rieng FROM (
    SELECT e.paid_date AS ngay, e.amount_vnd AS tien, c.paid_from_till AS ket FROM expense e JOIN expense_category c ON c.id = e.expense_category_id
    WHERE e.deleted_at IS NULL AND NOT e.on_credit AND NOT c.owner_wage AND e.paid_date BETWEEN $1::text::date AND $2::text::date
    UNION ALL SELECT paid_date, amount_vnd, paid_from_till FROM supplier_payment WHERE deleted_at IS NULL AND paid_date BETWEEN $1::text::date AND $2::text::date
    UNION ALL SELECT paid_date, amount_vnd, true FROM staff_advance WHERE paid_date BETWEEN $1::text::date AND $2::text::date
    UNION ALL SELECT paid_date, amount_vnd, true FROM holiday_bonus WHERE paid_date BETWEEN $1::text::date AND $2::text::date) q GROUP BY ngay) x ON x.ngay = n.d::date
LEFT JOIN reconciled_day k ON k.sale_date = n.d::date AND NOT EXISTS (SELECT 1 FROM reconciled_day_reopening m WHERE m.reconciled_day_id = k.id)
ORDER BY n.d;
