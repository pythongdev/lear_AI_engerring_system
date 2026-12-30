-- Các lần đổi giá của một thành phần, lựa chọn hay combo, đọc thẳng từ vết (SMN-16, ADR-190 điểm 10). $1 là tên bảng, $2 là tên cột
-- giá của bảng ấy: service chọn, không nhận từ người gọi. Lần sửa không đổi giá, như đổi tên hay ảnh, không có mặt.
-- MATERIALIZED để bộ lập kế hoạch lọc theo chỉ mục (target_table_code, revised_at) trước, không lần ngược cả bảng vết theo id.
-- name: LichSuGia :many
WITH vet AS MATERIALIZED (
 SELECT r.id, (r.before_image ->> $2::text)::bigint AS cu, (r.after_image ->> $2::text)::bigint AS moi, r.reason, r.person_id, r.revised_at
 FROM record_revision r
 WHERE r.target_table_code = $1::text AND r.target_row = $3::bigint
   AND r.before_image -> $2::text IS DISTINCT FROM r.after_image -> $2::text
)
SELECT v.id, v.cu::bigint AS cu, v.moi::bigint AS moi, v.reason, p.display_name, v.revised_at
FROM vet v JOIN person p ON p.id = v.person_id
WHERE $4::bigint = 0 OR v.id < $4
ORDER BY v.id DESC LIMIT $5::integer;
