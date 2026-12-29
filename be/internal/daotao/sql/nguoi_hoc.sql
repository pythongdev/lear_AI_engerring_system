-- Người học là người của quán không phải chủ quán; vai lấy ở tài khoản, rỗng là chưa có tài khoản.
-- name: NguoiHoc :many
SELECT p.id, p.display_name, coalesce(a.role_code, '')::text AS role_code
FROM person p LEFT JOIN account a ON a.person_id = p.id
WHERE NOT p.is_owner AND ($1::bigint = 0 OR p.id = $1)
ORDER BY p.display_name, p.id;
