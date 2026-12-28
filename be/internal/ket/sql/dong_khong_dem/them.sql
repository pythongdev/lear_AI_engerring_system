-- name: ThemNgayKhongDem :one
INSERT INTO uncounted_day (sale_date, reason) VALUES ($1::text::date, $2) RETURNING id;
