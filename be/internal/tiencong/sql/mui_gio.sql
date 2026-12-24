-- Mốc trả ra theo múi giờ quán (hợp đồng API §6), không theo múi giờ máy chạy Go (F-094).
-- name: MuiGio :one
SELECT current_setting('TimeZone')::text;
