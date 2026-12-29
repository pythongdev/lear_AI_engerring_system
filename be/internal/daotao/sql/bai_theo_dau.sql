-- name: BaiTheoDau :one
SELECT id FROM training_lesson WHERE submission_code = $1;
