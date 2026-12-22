-- T-520 — lùi bước nhận xét phiên bàn. Khoá trước khi kiểm để không có lần ghi chen giữa kiểm tra và tháo lược đồ.
-- Chặn khi hai sổ còn dòng. rating_ref không chặn: database tự sinh, không ai gõ; khi không còn dòng sao nào thì mã
-- không còn chỗ nào dùng, gỡ cột không mất nhận xét của ai.
LOCK TABLE table_session_rating, table_session_note, table_session IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE so_sao bigint; so_ghi bigint;
BEGIN
  SELECT count(*) INTO so_sao FROM table_session_rating;
  SELECT count(*) INTO so_ghi FROM table_session_note;
  IF so_sao > 0 OR so_ghi > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: còn % lượt sao, % ghi chú của phiên bàn', so_sao, so_ghi
      USING ERRCODE = 'check_violation', CONSTRAINT = 'table_session_feedback_rollback_check';
  END IF;
END $$;

DROP TRIGGER table_session_note_record_revision_trg ON table_session_note;
DROP TRIGGER table_session_rating_record_revision_trg ON table_session_rating;
DROP TRIGGER table_session_note_guard_trg ON table_session_note;
DROP TRIGGER table_session_rating_guard_trg ON table_session_rating;
DROP TABLE table_session_note;
DROP TABLE table_session_rating;
DROP FUNCTION table_session_note_guard();
DROP FUNCTION table_session_rating_guard();
DROP TRIGGER table_session_rating_ref_guard_trg ON table_session;
DROP FUNCTION table_session_rating_ref_guard();
ALTER TABLE table_session DROP CONSTRAINT table_session_rating_ref_shape_check;
ALTER TABLE table_session DROP CONSTRAINT table_session_rating_ref_key;
ALTER TABLE table_session DROP COLUMN rating_ref;
