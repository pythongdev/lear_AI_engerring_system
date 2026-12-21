-- name: ThemBo :one
INSERT INTO customer_favourite_set (customer_account_id, kind, name, image_code)
VALUES ($1, $2, $3, $4) RETURNING id;
