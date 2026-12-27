-- Hai lần gửi cùng dấu chạy song song: lần sau đợi lần trước xong rồi không ghi gì, cửa đọc lại dòng đã có.
-- name: Them :execrows
INSERT INTO improvement_trial (body, metric_code, menu_item_id, menu_combo_id, fix_code, submission_code) VALUES ($1, $2, $3, $4, $5, $6)
ON CONFLICT (submission_code) DO NOTHING;
