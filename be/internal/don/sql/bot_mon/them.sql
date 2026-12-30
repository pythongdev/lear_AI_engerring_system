-- name: BotMonThem :exec
INSERT INTO order_line_cut (order_line_id, quantity, served_quantity, reason, submission_code) VALUES ($1, $2, $3, $4, $5);
