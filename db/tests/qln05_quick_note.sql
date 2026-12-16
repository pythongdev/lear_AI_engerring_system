-- QLN-05 / ADR-164: ghi nhanh của chủ quán, nhắc lại ở bước Cuối buổi.
-- Lời quán: master_plan/shop-facts.md §8.12 điểm 4 (b) (mục ghi nhanh của chủ quán) và (c) (cuối buổi máy nhắc lại).
-- Viết trước migration (Claude Code, 2026-12-16): đỏ vì bảng chưa có, tới khi migration dựng.
--
-- Tên Claude chốt (migration phải dùng đúng):
--   bảng quick_note: id · body (text COLLATE "vi-x-icu") · sale_date (DEFAULT ngày lịch Việt Nam của now())
--     · created_by_person_id (DEFAULT actor_person_id()) · created_at · done_at · done_by_person_id · hidden_at
--     · hidden_by_person_id
--   quick_note_body_check                    char_length(body) BETWEEN 1 AND 500 AND body ~ '[^[:space:]]'
--   quick_note_sale_date_of_created_at_check sale_date = (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
--   quick_note_done_pair_check               (done_at IS NULL) = (done_by_person_id IS NULL)
--   quick_note_done_after_created_check      done_at IS NULL OR done_at >= created_at
--   quick_note_hidden_pair_check             (hidden_at IS NULL) = (hidden_by_person_id IS NULL)
--   quick_note_hidden_after_created_check    hidden_at IS NULL OR hidden_at >= created_at
-- Vai ghi shop_app: SELECT, INSERT, UPDATE chỉ done_at · done_by_person_id · hidden_at · hidden_by_person_id; không DELETE
-- (QD-50). Vết: trigger record_revision_capture (QD-52).
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-qln05_quick_note', true); END $$;
DO $$
DECLARE chu bigint; ghi bigint; ten text; sai text; so_vet bigint;
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-qln05 chủ quán', true) RETURNING id INTO chu;

  -- 1. Thêm qua vai ghi: người lấy từ actor_person_id(), ngày bán là ngày lịch Việt Nam lúc ghi, chưa xong, chưa ẩn.
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO quick_note (body) VALUES ('Gọi thợ sửa bếp ga') RETURNING id INTO ghi;
    RESET ROLE;
  END;
  IF NOT EXISTS (SELECT 1 FROM quick_note WHERE id = ghi AND created_by_person_id = chu
                   AND sale_date = (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
                   AND done_at IS NULL AND done_by_person_id IS NULL AND hidden_at IS NULL AND hidden_by_person_id IS NULL) THEN
    RAISE EXCEPTION 'QLN-05: ghi chú không mang người của phiên, ngày bán lúc ghi, hoặc đã xong / ẩn sẵn';
  END IF;

  -- 2. Chữ rỗng, toàn khoảng trắng hay quá 500 ký tự bị từ chối.
  FOREACH sai IN ARRAY ARRAY['', '   ', repeat('á', 501)] LOOP
    BEGIN
      INSERT INTO quick_note (body) VALUES (sai);
      RAISE EXCEPTION 'QLN-05: nhận ghi chú sai hình (% ký tự)', char_length(sai);
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> 'quick_note_body_check' THEN RAISE; END IF;
    END;
  END LOOP;

  -- 3. Ngày bán phải khớp mốc ghi quy bằng múi giờ quán (QD-31, khuôn ADR-146).
  BEGIN
    INSERT INTO quick_note (body, sale_date) VALUES ('Ghi lùi ngày', (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 1);
    RAISE EXCEPTION 'QLN-05: nhận ghi chú có ngày bán khác ngày của mốc ghi';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'quick_note_sale_date_of_created_at_check' THEN RAISE; END IF;
  END;

  -- 4. Cặp xong và cặp ẩn đi cùng nhau; mốc không trước lúc ghi.
  BEGIN
    UPDATE quick_note SET done_at = now() WHERE id = ghi;
    RAISE EXCEPTION 'QLN-05: đánh dấu xong mà không ghi người';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'quick_note_done_pair_check' THEN RAISE; END IF;
  END;
  BEGIN
    UPDATE quick_note SET hidden_by_person_id = chu WHERE id = ghi;
    RAISE EXCEPTION 'QLN-05: ghi người ẩn mà không ghi lúc ẩn';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'quick_note_hidden_pair_check' THEN RAISE; END IF;
  END;
  BEGIN
    UPDATE quick_note SET done_at = created_at - interval '1 minute', done_by_person_id = chu WHERE id = ghi;
    RAISE EXCEPTION 'QLN-05: nhận lúc xong trước lúc ghi';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'quick_note_done_after_created_check' THEN RAISE; END IF;
  END;
  BEGIN
    UPDATE quick_note SET hidden_at = created_at - interval '1 minute', hidden_by_person_id = chu WHERE id = ghi;
    RAISE EXCEPTION 'QLN-05: nhận lúc ẩn trước lúc ghi';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'quick_note_hidden_after_created_check' THEN RAISE; END IF;
  END;

  -- 5. Đánh dấu xong, bỏ đánh dấu và ẩn qua vai ghi là ba lần sửa có vết.
  SELECT count(*) INTO so_vet FROM record_revision WHERE target_table_code = 'quick_note' AND target_row = ghi;
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE quick_note SET done_at = now(), done_by_person_id = actor_person_id() WHERE id = ghi;
    UPDATE quick_note SET done_at = NULL, done_by_person_id = NULL WHERE id = ghi;
    UPDATE quick_note SET hidden_at = now(), hidden_by_person_id = actor_person_id() WHERE id = ghi;
    RESET ROLE;
  END;
  IF (SELECT count(*) FROM record_revision WHERE target_table_code = 'quick_note' AND target_row = ghi) <> so_vet + 3 THEN
    RAISE EXCEPTION 'QLN-05: đánh dấu, bỏ đánh dấu và ẩn không để lại đúng ba vết';
  END IF;

  -- 6. Vai ghi không sửa chữ, ngày bán hay người ghi; không xoá.
  FOREACH sai IN ARRAY ARRAY['body = body', 'sale_date = sale_date', 'created_by_person_id = created_by_person_id'] LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE format('UPDATE quick_note SET %s WHERE id = $1', sai) USING ghi;
      RAISE EXCEPTION 'QLN-05: vai ghi sửa được cột (%)', sai;
    EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
    END;
  END LOOP;
  BEGIN
    SET LOCAL ROLE shop_app;
    DELETE FROM quick_note WHERE id = ghi;
    RAISE EXCEPTION 'QLN-05: vai ghi xoá được ghi chú';
  EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
  END;
END $$;
