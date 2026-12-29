-- name: GhiNhan :one
INSERT INTO training_record (trainee_person_id, remark, rating_code, training_lesson_id, submission_code) VALUES ($1,$2,$3,$4,$5) RETURNING id;
