-- Ngày bán theo múi giờ kết nối của quán, mốc từ ngayban.DongHo (ADR-089).
-- name: NgayTongKet :one
SELECT $1::timestamptz::date::text AS sale_date;
