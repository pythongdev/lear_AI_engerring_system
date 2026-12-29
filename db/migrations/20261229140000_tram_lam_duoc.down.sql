-- Đường lùi của 20261229140000_tram_lam_duoc.up.sql (TKY-22).
-- QC-05 / ADR-065: từ chối khi còn dấu nào, kể cả đã bỏ.
LOCK TABLE station_skill IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE
  n bigint;
BEGIN
  SELECT count(*) INTO n FROM station_skill;
  IF n > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: station_skill đang giữ % giá trị đã ghi — gỡ nó là xoá dữ liệu', n
      USING HINT = 'lùi trên dữ liệu đã ghi bằng một migration mới đi tới (07-thu-tu-migration.md)';
  END IF;
END $$;

DROP TRIGGER station_skill_record_revision_trg ON station_skill;
DROP TABLE station_skill;
