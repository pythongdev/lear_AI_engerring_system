-- Đường lùi của 20261229180000_ghi_nhan_theo_bai.up.sql (DTN-02).
-- QC-05 / ADR-065: từ chối khi còn ghi nhận gắn bài hay mang dấu lần gửi, dấu đã xem, phần chọn thêm.
LOCK TABLE training_record, training_lesson_view, training_section_choice IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE
  n bigint;
BEGIN
  SELECT (SELECT count(*) FROM training_record WHERE training_lesson_id IS NOT NULL OR submission_code IS NOT NULL)
       + (SELECT count(*) FROM training_lesson_view) + (SELECT count(*) FROM training_section_choice) INTO n;
  IF n > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: sổ học theo bài đang giữ % giá trị đã ghi — gỡ nó là xoá dữ liệu', n
      USING HINT = 'lùi trên dữ liệu đã ghi bằng một migration mới đi tới (07-thu-tu-migration.md)';
  END IF;
END $$;

DROP TABLE training_section_choice;
DROP TABLE training_lesson_view;
ALTER TABLE training_record DROP COLUMN submission_code, DROP COLUMN training_lesson_id;
