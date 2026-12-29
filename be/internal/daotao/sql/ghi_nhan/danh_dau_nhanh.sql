-- Bài đã có lần ghi còn tính, kể cả cần kèm thêm, thì bỏ qua.
-- name: DanhDauNhanh :exec
INSERT INTO training_record (trainee_person_id, training_lesson_id, rating_code, submission_code)
SELECT $1::bigint, b.id, 'pass', gen_random_uuid()::text FROM training_lesson b
WHERE b.section_code = $2 AND b.hidden_at IS NULL
  AND NOT EXISTS (SELECT 1 FROM training_record r WHERE r.trainee_person_id = $1 AND r.training_lesson_id = b.id AND r.hidden_at IS NULL);
