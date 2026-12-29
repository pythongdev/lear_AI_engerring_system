-- Người bấm là người thao tác của giao dịch; bấm lại không sinh dòng thứ hai.
-- name: DaXem :exec
INSERT INTO training_lesson_view (training_lesson_id) VALUES ($1) ON CONFLICT (person_id, training_lesson_id) DO NOTHING;
