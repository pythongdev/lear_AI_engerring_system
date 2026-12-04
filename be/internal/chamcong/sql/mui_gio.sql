-- Mốc trả ra theo múi giờ quán (hợp đồng API §6).
-- name: MuiGio :one
SELECT current_setting('TimeZone')::text;
