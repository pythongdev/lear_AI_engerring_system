-- QLN-08 / ADR-167: ghi âm của ghi nhanh — một tệp mỗi ghi chú trong kho tệp chung, chỉ thêm, không xoá.
-- Lời quán: master_plan/shop-facts.md §8.12 điểm 4 (b) và lượt bốn điểm 4 (*"Làm luôn, giữ tới khi xoá"*).
-- Viết trước migration (Claude Code, 2026-12-20).
--
-- Tên Claude chốt (migration phải dùng đúng):
--   bảng quick_note_recording: id · quick_note_id · file_code (text COLLATE "C") · byte_size (integer)
--     · created_by_person_id (DEFAULT actor_person_id()) · created_at
--   quick_note_recording_one_per_note_key  UNIQUE (quick_note_id)
--   quick_note_recording_file_code_format_check
--     file_code ~ '^recordings/quick-notes/[0-9a-f]{32}\.(webm|m4a|ogg)$'
--   quick_note_recording_byte_size_check   byte_size BETWEEN 1 AND 10485760
-- Vai ghi shop_app: SELECT, INSERT; không UPDATE, không DELETE (QD-50). Trigger vết record_revision_capture (QD-52).
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-qln08_quick_note_recording', true); END $$;
DO $$
DECLARE chu bigint; ghi bigint; tep bigint; ten text; sai text; ma text := 'recordings/quick-notes/' || repeat('ab', 16);
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-qln08 chủ quán', true) RETURNING id INTO chu;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  INSERT INTO quick_note (body) VALUES ('Gọi thợ sửa bếp ga') RETURNING id INTO ghi;

  -- 1. Thêm qua vai ghi: người lấy từ actor_person_id().
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO quick_note_recording (quick_note_id, file_code, byte_size) VALUES (ghi, ma || '.webm', 2048) RETURNING id INTO tep;
    RESET ROLE;
  END;
  IF NOT EXISTS (SELECT 1 FROM quick_note_recording WHERE id = tep AND created_by_person_id = chu AND created_at IS NOT NULL) THEN
    RAISE EXCEPTION 'QLN-08: ghi âm không mang người của phiên';
  END IF;

  -- 2. Mỗi ghi chú nhiều nhất một ghi âm.
  BEGIN
    INSERT INTO quick_note_recording (quick_note_id, file_code, byte_size) VALUES (ghi, ma || '.ogg', 10);
    RAISE EXCEPTION 'QLN-08: nhận ghi âm thứ hai cho một ghi chú';
  EXCEPTION WHEN unique_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'quick_note_recording_one_per_note_key' THEN RAISE; END IF;
  END;

  -- 3. Khoá tệp đúng dạng; cỡ từ 1 byte tới 10 MiB (thử trên ghi chú thứ hai, chưa có ghi âm).
  INSERT INTO quick_note (body) VALUES ('Ghi chú thứ hai') RETURNING id INTO ghi;
  FOREACH sai IN ARRAY ARRAY[ma || '.mp3', 'recordings/quick-notes/../x.webm', 'images/menu-items/' || repeat('ab', 16) || '.webm'] LOOP
    BEGIN
      INSERT INTO quick_note_recording (quick_note_id, file_code, byte_size)
        VALUES (ghi, sai, 10);
      RAISE EXCEPTION 'QLN-08: nhận khoá tệp sai dạng (%)', sai;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> 'quick_note_recording_file_code_format_check' THEN RAISE; END IF;
    END;
  END LOOP;
  FOREACH sai IN ARRAY ARRAY['0', '10485761'] LOOP
    BEGIN
      INSERT INTO quick_note_recording (quick_note_id, file_code, byte_size) VALUES (ghi, ma || '.m4a', sai::integer);
      RAISE EXCEPTION 'QLN-08: nhận cỡ tệp sai (%)', sai;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> 'quick_note_recording_byte_size_check' THEN RAISE; END IF;
    END;
  END LOOP;

  -- 4. Vai ghi không sửa, không xoá.
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE quick_note_recording SET byte_size = byte_size WHERE id = tep;
    RAISE EXCEPTION 'QLN-08: vai ghi sửa được ghi âm';
  EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
  END;
  BEGIN
    SET LOCAL ROLE shop_app;
    DELETE FROM quick_note_recording WHERE id = tep;
    RAISE EXCEPTION 'QLN-08: vai ghi xoá được ghi âm';
  EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
  END;
END $$;
