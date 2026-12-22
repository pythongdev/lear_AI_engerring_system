-- T-521 / ADR-168 điểm 3 · 4: khách chấm lại qua cửa công khai (không người) để lại vết với người rỗng;
-- vết của bảng khác vẫn bắt buộc có người. Viết trước migration 20261222120000_vet_sao_khach (Claude Code, 2026-12-22):
-- đỏ vì record_revision_person_check chưa miễn table_session_rating.
DO $$
DECLARE s1 bigint; r1 bigint; ten text; may text := gen_random_uuid()::text;
BEGIN
  INSERT INTO table_session (status) VALUES ('open') RETURNING id INTO s1;
  PERFORM set_config('shop.actor_person_id', '', true);
  PERFORM set_config('shop.revision_reason', 'test-t521 chấm lại', true);
  SET LOCAL ROLE shop_app;
  INSERT INTO table_session_rating (table_session_id, device_key, stars) VALUES (s1, may, 4) RETURNING id INTO r1;
  UPDATE table_session_rating SET replaced_at = now() WHERE id = r1;
  INSERT INTO table_session_rating (table_session_id, device_key, stars) VALUES (s1, may, 2);
  RESET ROLE;
  IF NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'table_session_rating' AND target_row = r1
                   AND person_id IS NULL AND after_image->>'replaced_at' IS NOT NULL) THEN
    RAISE EXCEPTION 'T-521: chấm lại không người không để lại vết';
  END IF;
  -- Bảng khác vẫn đòi người: đổi trạng thái phiên không khai người bị từ chối.
  BEGIN
    UPDATE table_session SET status = 'serving' WHERE id = s1;
    RAISE EXCEPTION 'T-521: vết table_session nhận người rỗng';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'record_revision_person_check' THEN
      RAISE EXCEPTION 'T-521: table_session bị % từ chối, cần record_revision_person_check', ten;
    END IF;
  END;
END $$;
