-- Đường lùi của 20261230105000_viec_tro_bai.up.sql (DTN-08).
-- QC-05 / ADR-065: từ chối khi còn việc trỏ tới bài.
LOCK TABLE assigned_task IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE
  n bigint;
BEGIN
  SELECT count(*) INTO n FROM assigned_task WHERE training_lesson_id IS NOT NULL;
  IF n > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: còn % việc trỏ tới bài học — gỡ cột là xoá dữ liệu', n
      USING HINT = 'lùi trên dữ liệu đã ghi bằng một migration mới đi tới (07-thu-tu-migration.md)';
  END IF;
END $$;

ALTER TABLE assigned_task DROP COLUMN training_lesson_id;
