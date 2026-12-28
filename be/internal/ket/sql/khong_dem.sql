-- name: DocNgayKhongDem :one
SELECT EXISTS (SELECT 1 FROM uncounted_day WHERE sale_date = $1::text::date) AS da_dong,
       EXISTS (SELECT 1 FROM cash_count WHERE sale_date = $1::text::date) AS da_dem;
