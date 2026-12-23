-- name: CoPhien :one
SELECT EXISTS (SELECT 1 FROM table_session WHERE id = $1)::boolean AS co;
