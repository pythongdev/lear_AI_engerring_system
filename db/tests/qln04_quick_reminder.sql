-- QLN-04 / ADR-163: sổ câu nhắc nhanh của chủ quán và lượt gửi một câu tới mọi người làm.
-- Lời quán: master_plan/shop-facts.md §8.12 điểm 4 (a) (chủ quán soạn, máy không sinh câu) và lượt bốn điểm 5 (mọi người làm).
-- Viết trước migration (Claude Code, 2026-12-16): đỏ vì hai bảng chưa có, tới khi migration dựng.
--
-- Tên Claude chốt (migration phải dùng đúng):
--   bảng quick_reminder: id · body (text COLLATE "vi-x-icu") · created_by_person_id (DEFAULT actor_person_id()) · created_at
--     · hidden_at · hidden_by_person_id
--   quick_reminder_body_check                 char_length(body) BETWEEN 1 AND 500 AND body ~ '[^[:space:]]'
--   quick_reminder_hidden_pair_check          (hidden_at IS NULL) = (hidden_by_person_id IS NULL)
--   quick_reminder_hidden_after_created_check hidden_at IS NULL OR hidden_at >= created_at
--   bảng quick_reminder_send: id · quick_reminder_id · submission_code (text COLLATE "C") · sender_person_id
--     (DEFAULT actor_person_id()) · created_at (lúc gửi, QD-34)
--   quick_reminder_send_submission_code_key   UNIQUE (submission_code) — dấu trùng là lần gửi lại
--   quick_reminder_send_submission_code_check submission_code ~ '[^[:space:]]'
-- Vai ghi shop_app: quick_reminder SELECT, INSERT, UPDATE chỉ body · hidden_at · hidden_by_person_id; quick_reminder_send
-- SELECT, INSERT; không DELETE ở cả hai (QD-50). Vết: trigger record_revision_capture trên cả hai bảng (QD-52).
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-qln04_quick_reminder', true); END $$;
DO $$
DECLARE chu bigint; cau bigint; luot bigint; ten text; sai text; so_vet bigint;
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-qln04 chủ quán', true) RETURNING id INTO chu;

  -- 1. Thêm qua vai ghi: người tạo lấy từ actor_person_id(), câu chưa ẩn.
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO quick_reminder (body) VALUES ('Nhớ rửa nồi canh trước 10 giờ') RETURNING id INTO cau;
    RESET ROLE;
  END;
  IF NOT EXISTS (SELECT 1 FROM quick_reminder WHERE id = cau AND created_by_person_id = chu AND hidden_at IS NULL
                   AND hidden_by_person_id IS NULL) THEN
    RAISE EXCEPTION 'QLN-04: câu nhắc không mang người tạo từ actor_person_id() hoặc đã ẩn sẵn';
  END IF;

  -- 2. Chữ rỗng, toàn khoảng trắng hay quá 500 ký tự bị từ chối.
  FOREACH sai IN ARRAY ARRAY['', '   ', repeat('á', 501)] LOOP
    BEGIN
      INSERT INTO quick_reminder (body) VALUES (sai);
      RAISE EXCEPTION 'QLN-04: nhận câu nhắc sai hình (% ký tự)', char_length(sai);
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> 'quick_reminder_body_check' THEN RAISE; END IF;
    END;
  END LOOP;

  -- 3. Cặp ẩn đi cùng nhau.
  BEGIN
    UPDATE quick_reminder SET hidden_at = now() WHERE id = cau;
    RAISE EXCEPTION 'QLN-04: ẩn câu mà không ghi người ẩn';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'quick_reminder_hidden_pair_check' THEN RAISE; END IF;
  END;

  -- 4. Sửa chữ và ẩn qua vai ghi là sửa có vết; vai ghi không đổi được người tạo, không xoá.
  SELECT count(*) INTO so_vet FROM record_revision WHERE target_table_code = 'quick_reminder' AND target_row = cau;
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE quick_reminder SET body = 'Nhớ rửa nồi canh trước 10 giờ 30' WHERE id = cau;
    UPDATE quick_reminder SET hidden_at = now(), hidden_by_person_id = actor_person_id() WHERE id = cau;
    RESET ROLE;
  END;
  IF (SELECT count(*) FROM record_revision WHERE target_table_code = 'quick_reminder' AND target_row = cau) <> so_vet + 2 THEN
    RAISE EXCEPTION 'QLN-04: sửa và ẩn câu nhắc không để lại đúng hai vết';
  END IF;
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE quick_reminder SET created_by_person_id = chu WHERE id = cau;
    RAISE EXCEPTION 'QLN-04: vai ghi đổi được người tạo câu nhắc';
  EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
  END;
  BEGIN
    SET LOCAL ROLE shop_app;
    DELETE FROM quick_reminder WHERE id = cau;
    RAISE EXCEPTION 'QLN-04: vai ghi xoá được câu nhắc';
  EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
  END;

  -- 5. Lượt gửi: người gửi từ actor_person_id(), dấu duy nhất, vai ghi không sửa, không xoá.
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO quick_reminder_send (quick_reminder_id, submission_code)
      VALUES (cau, '00000000-0000-4000-8000-000000000401') RETURNING id INTO luot;
    RESET ROLE;
  END;
  IF NOT EXISTS (SELECT 1 FROM quick_reminder_send WHERE id = luot AND sender_person_id = chu AND created_at IS NOT NULL) THEN
    RAISE EXCEPTION 'QLN-04: lượt gửi không mang người gửi từ actor_person_id()';
  END IF;
  BEGIN
    INSERT INTO quick_reminder_send (quick_reminder_id, submission_code) VALUES (cau, '00000000-0000-4000-8000-000000000401');
    RAISE EXCEPTION 'QLN-04: hai lượt gửi cùng dấu';
  EXCEPTION WHEN unique_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'quick_reminder_send_submission_code_key' THEN RAISE; END IF;
  END;
  BEGIN
    INSERT INTO quick_reminder_send (quick_reminder_id, submission_code) VALUES (cau, '  ');
    RAISE EXCEPTION 'QLN-04: nhận dấu gửi toàn khoảng trắng';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'quick_reminder_send_submission_code_check' THEN RAISE; END IF;
  END;
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE quick_reminder_send SET quick_reminder_id = cau WHERE id = luot;
    RAISE EXCEPTION 'QLN-04: vai ghi sửa được lượt gửi';
  EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
  END;
  BEGIN
    SET LOCAL ROLE shop_app;
    DELETE FROM quick_reminder_send WHERE id = luot;
    RAISE EXCEPTION 'QLN-04: vai ghi xoá được lượt gửi';
  EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
  END;
END $$;
