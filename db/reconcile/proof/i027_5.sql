-- kêu: I-027/5
-- TQ3-18: gỡ ràng buộc thứ tự giờ rồi ghi giờ về bằng giờ đến trên một ô sống.
ALTER TABLE attendance_day DROP CONSTRAINT attendance_day_left_after_arrived_check;
UPDATE attendance_day SET arrived_at = created_at, left_at = created_at
WHERE id = (SELECT min(id) FROM attendance_day WHERE cancelled_at IS NULL);
