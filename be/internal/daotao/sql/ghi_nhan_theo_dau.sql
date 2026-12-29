-- name: GhiNhanTheoDau :one
SELECT g.id, g.trainee_person_id, g.training_lesson_id, g.remark, g.rating_code,
 EXISTS (SELECT 1 FROM record_revision v WHERE v.target_table_code = 'training_record' AND v.target_row = g.id) AS da_sua
FROM training_record g WHERE g.submission_code = $1;
