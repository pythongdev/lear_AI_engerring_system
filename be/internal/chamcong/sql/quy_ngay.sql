-- Ngày theo múi giờ kết nối của quán, không theo offset người gửi hay máy chạy Go.
-- name: QuyNgay :one
SELECT $1::timestamptz::date::text;
