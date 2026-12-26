-- TKY-06: số hoá đơn giao tận nơi của từng ngày, cùng phép với nhóm delivery ở by_channel của DocTongKet; ngày không có thì không có dòng.
-- name: DocGiaoKy :many
SELECT b.sale_date::text AS ngay, count(*)::bigint AS so_don
FROM bill b JOIN sales_order o ON o.id = b.sales_order_id
WHERE b.sale_date BETWEEN $1::text::date AND $2::text::date AND o.channel_code = 'delivery'
GROUP BY b.sale_date ORDER BY b.sale_date;
