-- NV-03 — ADR-150 điểm 1–2: giờ đến của ô công và ngày bắt đầu làm của người.
-- Ý định, lý do: docs/product/2-db/32-luoc-do-gio-den-ngay-bat-dau.md.
-- Hai cột tuỳ chọn, không DEFAULT: dữ liệu cũ giữ NULL, không suy từ created_at.

ALTER TABLE attendance_day ADD COLUMN arrived_at timestamptz;
ALTER TABLE person ADD COLUMN start_date date;

-- attendance_day đã có INSERT toàn bảng; UPDATE chỉ ba dấu huỷ từ bước 10:
-- cancelled_at, cancelled_by_person_id, cancel_note. Không cấp UPDATE arrived_at;
-- sửa giờ bằng huỷ rồi tick lại (ADR-150 điểm 1).
-- person đã có UPDATE toàn bảng từ db/init/001-vai-va-schema.sql (QC-03),
-- chưa bị thu hồi ở bước nào: start_date dùng quyền sẵn có, không GRANT thừa.
-- Trigger record_revision_capture sẵn có chụp cả start_date khi sửa (QD-52).
-- Backend (tầng 3) kiểm giờ thuộc work_date theo múi giờ quán, không ở tương lai,
-- và ngày bắt đầu không sau hôm nay; không thêm ràng buộc thời gian ở database.
