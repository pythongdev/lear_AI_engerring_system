-- TKK-01 — I-048, ADR-156 điểm 8; mỗi tập phải rỗng.

-- @@ I-048/1 — tài khoản khách giữ hơn 5 địa chỉ giao chưa bỏ
SELECT customer_account_id, count(*) AS so_dia_chi
FROM customer_delivery_address
WHERE removed_at IS NULL
GROUP BY customer_account_id
HAVING count(*) > 5

-- @@ I-048/2 — tài khoản khách có hơn một địa chỉ mặc định chưa bỏ
SELECT customer_account_id, count(*) AS so_mac_dinh
FROM customer_delivery_address
WHERE removed_at IS NULL AND is_default
GROUP BY customer_account_id
HAVING count(*) > 1

-- @@ I-048/3 — địa chỉ đã bỏ mà còn mặc định
SELECT id, customer_account_id FROM customer_delivery_address
WHERE removed_at IS NOT NULL AND is_default

-- @@ I-048/4 — số người nhận chưa chuẩn hoá
SELECT id, customer_account_id FROM customer_delivery_address
WHERE recipient_phone COLLATE "C" !~ '^0[1-9][0-9]{8,9}$'
