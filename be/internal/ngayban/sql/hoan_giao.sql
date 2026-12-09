-- Giờ nhận ship theo master_plan/shop-facts.md §1 (ADR-153 Sửa đổi 2026-12-10): hoãn giao trong [07:00, 09:00).
-- Phép đổi sang time dùng múi giờ phiên kết nối, không dùng múi giờ máy chạy Go.
-- name: HoanGiao :one
SELECT ($1::timestamptz::time >= TIME '07:00:00' AND $1::timestamptz::time < TIME '09:00:00')::boolean;
