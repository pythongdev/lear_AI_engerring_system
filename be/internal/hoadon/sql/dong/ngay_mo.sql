-- Ngày bán của lượt đã duyệt sớm nhất, và mọi lượt chưa huỷ có đứng trước ngày đóng không: lượt của hôm nay là khách hôm nay (VDB-10).
-- name: NgayMoPhien :one
SELECT (min(created_at) FILTER (WHERE id_if_approved IS NOT NULL))::date AS mo_ngay,
       coalesce(max(created_at)::date < $2::text::date, false)::boolean AS tu_truoc
FROM sales_order WHERE table_session_id = $1 AND status <> 'cancelled';
