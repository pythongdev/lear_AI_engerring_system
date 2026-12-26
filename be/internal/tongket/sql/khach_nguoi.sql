-- TKY-08: mọi đơn lẻ đã có hoá đơn tới hết $2, gom theo số máy viết trên đơn và tài khoản, để Go chuẩn hoá số rồi gộp người (dinhdanh là nơi duy nhất
-- chuẩn hoá). Số máy và mã chỉ sống trong lúc tính: không vào phản hồi, không vào log (ADR-186 điểm 8). $3–$4 là kỳ trước.
-- name: DocKhachNguoi :many
SELECT coalesce(o.customer_phone, '')::text AS so_may, coalesce(o.customer_account_id, 0)::bigint AS tai_khoan, (a.deleted_at IS NOT NULL)::boolean AS da_xoa,
  coalesce(a.phone, '')::text AS so_tai_khoan, min(b.sale_date)::text AS dau,
  count(*) FILTER (WHERE b.sale_date >= $1::text::date)::bigint AS so_don, count(*) FILTER (WHERE b.sale_date BETWEEN $3::text::date AND $4::text::date)::bigint AS so_don_truoc
FROM bill b JOIN sales_order o ON o.id = b.sales_order_id LEFT JOIN customer_account a ON a.id = o.customer_account_id
WHERE b.sale_date <= $2::text::date
GROUP BY o.customer_phone, o.customer_account_id, a.deleted_at, a.phone;
