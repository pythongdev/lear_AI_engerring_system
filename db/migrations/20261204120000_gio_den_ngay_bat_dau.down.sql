-- QC-05 / ADR-065: đường lùi từ chối khi một trong hai cột còn giá trị đã ghi.
-- Khoá cả hai bảng trước khi kiểm, giữ khoá tới khi giao dịch migration kết thúc.
LOCK TABLE attendance_day, person IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE n bigint;
BEGIN
  SELECT count(*) INTO n FROM attendance_day WHERE arrived_at IS NOT NULL;
  IF n > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: attendance_day.arrived_at đang giữ % giá trị đã ghi', n
      USING HINT = 'lùi trên dữ liệu đã ghi bằng một migration mới đi tới (07-thu-tu-migration.md)';
  END IF;
  SELECT count(*) INTO n FROM person WHERE start_date IS NOT NULL;
  IF n > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: person.start_date đang giữ % giá trị đã ghi', n
      USING HINT = 'lùi trên dữ liệu đã ghi bằng một migration mới đi tới (07-thu-tu-migration.md)';
  END IF;
END $$;

-- Bước xuôi không đổi quyền; chỉ gỡ hai cột, không gỡ bảng hay vết đã ghi.
ALTER TABLE person DROP COLUMN start_date;
ALTER TABLE attendance_day DROP COLUMN arrived_at;
