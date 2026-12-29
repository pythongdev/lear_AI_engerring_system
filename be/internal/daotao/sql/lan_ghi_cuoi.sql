-- Lần ghi còn tính gần nhất của từng người ở từng bài; ghi nhận không gắn bài đứng ngoài.
-- Xếp theo id, không theo created_at: mọi lần ghi gắn bài khoá dòng người học trước, nên id là thứ tự ghi thật; created_at là lúc mở giao dịch.
-- name: LanGhiCuoi :many
SELECT DISTINCT ON (g.trainee_person_id, g.training_lesson_id)
 g.id, g.trainee_person_id, g.training_lesson_id, g.remark, g.rating_code, g.created_at, p.display_name AS person_name
FROM training_record g JOIN person p ON p.id = g.person_id
WHERE g.training_lesson_id IS NOT NULL AND g.hidden_at IS NULL AND ($1::bigint = 0 OR g.trainee_person_id = $1)
ORDER BY g.trainee_person_id, g.training_lesson_id, g.id DESC;
