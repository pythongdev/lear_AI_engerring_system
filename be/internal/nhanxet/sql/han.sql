-- name: Han :one
SELECT ts.is_closed, (ts.created_at::date = $2::timestamptz::date)::boolean AS cung_ngay FROM table_session ts WHERE ts.id = $1;
