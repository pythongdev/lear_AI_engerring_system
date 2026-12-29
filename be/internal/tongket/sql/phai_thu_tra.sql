-- TKY-24: còn phải thu, phải trả tính tới hết ngày $1, không tên ai. Khách nợ theo từng hoá đơn; nợ mối theo I-055; trả trước còn lại là phần chưa thành hoá đơn
-- và chưa trả lại khách.
-- name: DocPhaiThuTra :one
SELECT k.no_khach, k.so_no, k.no_tu, p.tra_truoc, p.so_tra_truoc, (m.mua - t.tra)::bigint AS no_moi
FROM (SELECT coalesce(sum(con), 0)::bigint AS no_khach, count(*) FILTER (WHERE con > 0) AS so_no, coalesce(min(sale_date) FILTER (WHERE con > 0)::text, '')::text AS no_tu FROM (
    SELECT b.sale_date, b.debt_vnd - coalesce((SELECT sum(c.cash_vnd + c.transfer_vnd) FROM debt_collection c WHERE c.bill_id = b.id AND c.sale_date <= $1::text::date), 0) AS con
    FROM bill b WHERE b.debt_vnd > 0 AND b.sale_date <= $1::text::date) n) k,
 (SELECT coalesce(sum(con), 0)::bigint AS tra_truoc, count(*) FILTER (WHERE con > 0) AS so_tra_truoc FROM (
    SELECT a.cash_vnd + a.transfer_vnd - coalesce((SELECT sum(u.take_vnd) FROM prepayment_use u LEFT JOIN bill b ON b.id = u.bill_id LEFT JOIN refund r ON r.id = u.refund_id
      WHERE u.prepayment_id = a.id AND coalesce(b.sale_date, r.sale_date) <= $1::text::date), 0) AS con
    FROM prepayment a WHERE a.sale_date <= $1::text::date) q) p,
 (SELECT coalesce(sum(amount_vnd), 0)::bigint AS mua FROM expense WHERE on_credit AND deleted_at IS NULL AND paid_date <= $1::text::date) m,
 (SELECT coalesce(sum(amount_vnd), 0)::bigint AS tra FROM supplier_payment WHERE deleted_at IS NULL AND paid_date <= $1::text::date) t;
