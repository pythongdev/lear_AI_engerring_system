-- Hai lần gửi cùng dấu chạy song song: lần sau đợi lần trước xong rồi không ghi gì, cửa đọc lại dòng đã có.
-- name: TraNo :execrows
INSERT INTO supplier_payment (supplier_id, amount_vnd, paid_date, paid_from_till, submission_code) VALUES ($1, $2, $3::text::date, $4, $5)
ON CONFLICT (submission_code) DO NOTHING;
