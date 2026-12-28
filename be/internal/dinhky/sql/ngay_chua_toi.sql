-- name: NgayChuaToi :one
SELECT ($1::text::date > (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)::boolean AS chua_toi;
