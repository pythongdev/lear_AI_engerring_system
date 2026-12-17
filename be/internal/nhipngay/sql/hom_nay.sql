-- name: HomNay :one
SELECT to_char((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 'YYYY-MM-DD') AS hom_nay,
       now()::timestamptz AS luc;
