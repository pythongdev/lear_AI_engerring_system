-- Mốc từ ngayban.DongHo, quy ngày theo múi giờ kết nối của quán.
-- name: NgayHomNay :one
SELECT ($1::timestamptz)::date::text AS today;
