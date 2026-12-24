-- TQ3-18 — lùi bước giờ về và mức mỗi giờ. Khoá trước khi kiểm để không có lần ghi chen giữa kiểm tra và tháo lược đồ.
LOCK TABLE hourly_rate, attendance_day, arrival_notice IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE so_muc bigint; so_ve bigint; so_hen bigint;
BEGIN
  SELECT count(*) INTO so_muc FROM hourly_rate;
  SELECT count(*) INTO so_ve FROM attendance_day WHERE left_at IS NOT NULL;
  SELECT count(*) INTO so_hen FROM arrival_notice WHERE leave_at IS NOT NULL;
  IF so_muc > 0 OR so_ve > 0 OR so_hen > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: còn % mức mỗi giờ, % ô có giờ về, % tin có giờ hẹn về', so_muc, so_ve, so_hen
      USING ERRCODE = 'check_violation', CONSTRAINT = 'hourly_rate_rollback_check';
  END IF;
END $$;

DROP TRIGGER hourly_rate_record_revision_trg ON hourly_rate;
DROP TRIGGER hourly_rate_guard_trg ON hourly_rate;
DROP TABLE hourly_rate;
DROP FUNCTION hourly_rate_guard();
DROP TRIGGER attendance_day_left_at_guard_trg ON attendance_day;
DROP FUNCTION attendance_day_left_at_guard();
ALTER TABLE attendance_day DROP CONSTRAINT attendance_day_left_after_arrived_check;
ALTER TABLE attendance_day DROP COLUMN left_at;
ALTER TABLE arrival_notice DROP CONSTRAINT arrival_notice_leave_after_arrive_check;
ALTER TABLE arrival_notice DROP COLUMN leave_at;
