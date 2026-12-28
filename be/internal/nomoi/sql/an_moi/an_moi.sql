-- $2 đúng là ẩn, sai là mở lại; một cửa giữ cả hai để cặp ẩn chỉ có một nơi ghi.
-- name: AnMoi :exec
UPDATE supplier SET hidden_at = CASE WHEN $2::boolean THEN now() END, hidden_by_person_id = CASE WHEN $2::boolean THEN actor_person_id() END WHERE id = $1;
