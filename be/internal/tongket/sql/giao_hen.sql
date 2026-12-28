-- TKY-21: đơn giao tận nơi (web và gọi điện) có hoá đơn trong ngày. Giờ giao xong là lúc quầy bấm đã giao, cũng là lúc ra hoá đơn. Đơn không có giờ hẹn, hay
-- đơn nhập bù từ sổ giấy (gõ vào máy sau giờ bán), thì không biết đúng hẹn hay muộn. hen_sau: khách đặt trong giờ đông và hẹn từ cuối giờ đông trở đi.
-- name: DocGiaoHen :many
SELECT b.sale_date::text AS sale_date, count(*)::bigint AS so_don,
  count(*) FILTER (WHERE x.biet)::bigint AS co_hen, count(*) FILTER (WHERE x.biet AND b.booked_at > o.customer_needed_at)::bigint AS muon,
  count(*) FILTER (WHERE extract(epoch FROM (o.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::time) >= $3::bigint AND extract(epoch FROM (o.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::time) < $4::bigint
    AND (o.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = b.sale_date AND extract(epoch FROM (o.customer_needed_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::time) >= $4::bigint)::bigint AS hen_sau
FROM bill b JOIN sales_order o ON o.id = b.sales_order_id AND o.is_door_delivery
CROSS JOIN LATERAL (SELECT o.customer_needed_at IS NOT NULL AND o.created_at < b.booked_at AS biet) x
WHERE b.sale_date BETWEEN $1::text::date AND $2::text::date
GROUP BY b.sale_date ORDER BY b.sale_date;
