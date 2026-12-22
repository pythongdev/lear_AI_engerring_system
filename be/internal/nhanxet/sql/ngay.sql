-- name: Ngay :one
SELECT $1::timestamptz::date::text AS ngay;
