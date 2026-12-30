-- TKY-08: hoá đơn của khoảng gom theo mọi thứ dùng để chia nhóm khách (loại đơn, thứ, nửa giờ gọi món, số suất). Đơn là hoá đơn, tiền trừ hoàn theo ngày
-- hoàn, như DocTongKet, nên mọi nhóm cộng lại bằng số cả kỳ; hoá đơn kỳ khác mà hoàn trong kỳ này vẫn có dòng, so_don bằng 0. menu_combo_id null là
-- dòng của hoá đơn; có mã là số suất loại ấy hoá đơn nhóm này gọi.
-- name: DocKhachNhom :many
WITH hoan AS (
  SELECT bill_id, sum(amount_vnd) AS vnd FROM refund WHERE bill_id IS NOT NULL AND sale_date BETWEEN $1::text::date AND $2::text::date GROUP BY bill_id
), hd AS (
  SELECT b.id, b.table_session_id, b.sales_order_id, b.sale_date, b.sale_date BETWEEN $1::text::date AND $2::text::date AS trong, b.due_vnd - b.discount_vnd AS due_vnd, coalesce(h.vnd, 0) AS hoan
  FROM bill b LEFT JOIN hoan h ON h.bill_id = b.id
  WHERE b.sale_date BETWEEN $1::text::date AND $2::text::date OR h.bill_id IS NOT NULL
), don AS (
  SELECT hd.id AS hd_id, o.id, o.created_at FROM hd JOIN sales_order o ON o.id = hd.sales_order_id WHERE o.status <> 'cancelled'
  UNION ALL
  SELECT hd.id, o.id, o.created_at FROM hd JOIN sales_order o ON o.table_session_id = hd.table_session_id WHERE o.status <> 'cancelled'
), suat AS (
  SELECT d.hd_id, l.menu_combo_id, sum(l.quantity)::bigint AS so FROM don d JOIN order_line_remaining l ON l.sales_order_id = d.id WHERE l.menu_combo_id IS NOT NULL GROUP BY 1, 2
), goi AS (
  SELECT hd_id, min(created_at) AS luc FROM don GROUP BY hd_id
), tong_suat AS (
  SELECT hd_id, sum(so)::bigint AS so FROM suat GROUP BY hd_id
), nhom AS (
  SELECT hd.id, hd.trong, hd.due_vnd, hd.hoan, extract(isodow FROM hd.sale_date)::int AS thu,
    CASE WHEN hd.table_session_id IS NOT NULL THEN 'table_session' ELSE o.channel_code END AS loai, coalesce(o.is_door_delivery, false) AS giao,
    coalesce(floor(extract(epoch FROM (g.luc AT TIME ZONE 'Asia/Ho_Chi_Minh')::time) / 1800), -1)::int AS nua_gio, coalesce(t.so, 0)::bigint AS so_suat
  FROM hd LEFT JOIN sales_order o ON o.id = hd.sales_order_id LEFT JOIN goi g ON g.hd_id = hd.id LEFT JOIN tong_suat t ON t.hd_id = hd.id
)
SELECT loai::text AS loai, giao::boolean AS giao, thu, nua_gio, so_suat, NULL::bigint AS menu_combo_id, ''::text AS ten,
  count(*) FILTER (WHERE trong)::bigint AS so_don, (sum(CASE WHEN trong THEN due_vnd ELSE 0 END) - sum(hoan))::bigint AS tien, 0::bigint AS so
FROM nhom GROUP BY 1, 2, 3, 4, 5
UNION ALL
SELECT n.loai, n.giao, n.thu, n.nua_gio, n.so_suat, s.menu_combo_id, m.name, 0, 0, sum(s.so)::bigint
FROM nhom n JOIN suat s ON s.hd_id = n.id JOIN menu_combo m ON m.id = s.menu_combo_id WHERE n.trong
GROUP BY 1, 2, 3, 4, 5, 6, 7;
