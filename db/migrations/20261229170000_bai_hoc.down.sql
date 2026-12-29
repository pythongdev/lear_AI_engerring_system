-- Đường lùi của 20261229170000_bai_hoc.up.sql (DTN-01).
-- QC-05 / ADR-065: từ chối khi còn bài nào, kể cả đã ẩn.
LOCK TABLE training_lesson IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE
  n bigint;
BEGIN
  SELECT count(*) INTO n FROM training_lesson;
  IF n > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: training_lesson đang giữ % giá trị đã ghi — gỡ nó là xoá dữ liệu', n
      USING HINT = 'lùi trên dữ liệu đã ghi bằng một migration mới đi tới (07-thu-tu-migration.md)';
  END IF;
END $$;

DROP TRIGGER training_lesson_record_revision_trg ON training_lesson;
DROP TRIGGER training_lesson_version_bump_trg ON training_lesson;
DROP TABLE training_lesson;
DROP FUNCTION training_lesson_version_bump();
