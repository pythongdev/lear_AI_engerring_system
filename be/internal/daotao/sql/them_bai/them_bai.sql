-- Hai lần gửi cùng dấu chạy song song: lần sau đợi lần trước xong rồi không ghi gì, cửa đọc lại dòng đã có.
-- name: ThemBai :execrows
INSERT INTO training_lesson (section_code, name, steps, pass_criteria, common_mistakes, youtube_code, submission_code)
VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (submission_code) DO NOTHING;
