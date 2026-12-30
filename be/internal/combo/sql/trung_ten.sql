-- Combo mới sinh ra đã ẩn nên khoá tên chưa xét tới; hỏi sớm để lời từ chối đứng ở ô tên lúc đang nhập (SMN-14).
-- name: TrungTen :one
SELECT EXISTS (SELECT 1 FROM menu_combo WHERE name = $1 AND hidden_at IS NULL AND id <> $2::bigint)::boolean AS trung;
