-- T-520 / ADR-168 · I-052: sao của khách và ghi chú của người quán cho một phiên bàn.
-- Lời quán: master_plan/shop-facts.md §5.5. Khách chấm sao 1…5 theo (phiên, khoá máy), chấm lại là thêm dòng mới và đánh
-- replaced_at lên dòng cũ; người quán ghi chữ 1…500 ký tự, không sửa; chủ quán ẩn có lý do, một lần, không bỏ ẩn; không xoá;
-- không bảng tiền nào trỏ tới hai sổ. Hạn hết ngày bán là luật của cửa (T-521), không ở đây.
-- Viết trước migration (Claude Code, 2026-12-21): đỏ vì cột table_session.rating_ref và hai bảng chưa có.
--
-- Tên Claude chốt (migration phải dùng đúng; lời từ chối mang CONSTRAINT = tên dưới, ERRCODE như ghi):
--   table_session.rating_ref text NOT NULL, DEFAULT 32 hex ngẫu nhiên
--   table_session_rating_ref_key                      UNIQUE (rating_ref)
--   table_session_rating_ref_shape_check              rating_ref đúng 32 chữ hex thường
--   table_session_rating_ref_fixed_check              trigger BEFORE UPDATE, check_violation: rating_ref không đổi
--   bảng table_session_rating: id · table_session_id · device_key (text, UUID chữ thường) · stars (integer) · created_at · replaced_at
--     · hidden_at · hidden_by_person_id · hidden_reason
--   table_session_rating_device_key_shape_check       device_key là UUID chữ thường 8-4-4-4-12
--   table_session_rating_stars_check                  stars BETWEEN 1 AND 5
--   table_session_rating_one_current_key              chỉ mục duy nhất (table_session_id, device_key) WHERE replaced_at IS NULL
--   table_session_rating_hidden_trio_check            ba cột ẩn cùng có hoặc cùng rỗng
--   table_session_rating_hidden_reason_not_blank_check · table_session_rating_hidden_reason_length_check (≤ 500)
--   table_session_rating_replaced_final_check         trigger: replaced_at đã có thì không đổi
--   table_session_rating_hidden_final_check           trigger: ba cột ẩn đã có thì không đổi
--   bảng table_session_note: id · table_session_id · person_id (DEFAULT actor_person_id()) · body · created_at
--     · hidden_at · hidden_by_person_id · hidden_reason
--   table_session_note_body_not_blank_check · table_session_note_body_length_check (≤ 500)
--   table_session_note_hidden_trio_check · table_session_note_hidden_reason_not_blank_check
--     · table_session_note_hidden_reason_length_check · table_session_note_hidden_final_check (trigger)
-- Vai ghi shop_app: SELECT, INSERT; UPDATE chỉ replaced_at và ba cột ẩn (sao) · ba cột ẩn (ghi chú); không DELETE (QD-50).
-- Vết: <bảng>_record_revision_trg (QD-52).
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-t520_table_session_feedback', true); END $$;
DO $$
DECLARE chu bigint; lan bigint; s1 bigint; s2 bigint; r1 bigint; r2 bigint; r3 bigint; n1 bigint;
        may_a text := gen_random_uuid()::text; may_b text := gen_random_uuid()::text; ten text; bad record;
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-t520 chủ quán', true) RETURNING id INTO chu;
  INSERT INTO person (display_name) VALUES ('test-t520 Lan') RETURNING id INTO lan;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  INSERT INTO table_session (status) VALUES ('open') RETURNING id INTO s1;
  INSERT INTO table_session (status) VALUES ('open') RETURNING id INTO s2;

  -- 1. Mã phiên cho khách: mỗi phiên có mã 32 hex, hai phiên khác mã, mọi phiên có mã khác nhau; mã không đổi.
  IF NOT EXISTS (SELECT 1 FROM table_session WHERE id = s1 AND (rating_ref COLLATE "C") ~ '^[0-9a-f]{32}$') THEN
    RAISE EXCEPTION 'T-520: phiên mới không có rating_ref 32 hex';
  END IF;
  IF (SELECT rating_ref FROM table_session WHERE id = s1) = (SELECT rating_ref FROM table_session WHERE id = s2) THEN
    RAISE EXCEPTION 'T-520: hai phiên cùng rating_ref';
  END IF;
  IF (SELECT count(*) <> count(DISTINCT rating_ref) OR count(*) <> count(rating_ref) FROM table_session) THEN
    RAISE EXCEPTION 'T-520: có phiên thiếu rating_ref hoặc hai phiên trùng mã';
  END IF;
  FOR bad IN SELECT * FROM (VALUES
      (format('UPDATE table_session SET rating_ref = %L WHERE id = %s', repeat('a', 32), s1),
       'table_session_rating_ref_fixed_check', 'check_violation'),
      (format('INSERT INTO table_session (status, rating_ref) VALUES (%L, %L)', 'open', 'XYZ'),
       'table_session_rating_ref_shape_check', 'check_violation'),
      (format('INSERT INTO table_session (status, rating_ref) SELECT %L, rating_ref FROM table_session WHERE id = %s',
              'open', s1), 'table_session_rating_ref_key', 'unique_violation')
    ) AS t(q, can, loai) LOOP
    BEGIN
      EXECUTE bad.q;
      RAISE EXCEPTION 'T-520: nhận câu sai: %', bad.q;
    EXCEPTION WHEN check_violation OR unique_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> bad.can THEN RAISE EXCEPTION 'T-520: % bị % từ chối, cần %', bad.q, ten, bad.can; END IF;
    END;
  END LOOP;

  -- 2. Sao qua vai ghi: máy A chấm 4; máy B cùng phiên chấm 5; máy A chấm lại 2 = đánh replaced_at dòng cũ rồi thêm dòng mới.
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO table_session_rating (table_session_id, device_key, stars) VALUES (s1, may_a, 4) RETURNING id INTO r1;
    INSERT INTO table_session_rating (table_session_id, device_key, stars) VALUES (s1, may_b, 5) RETURNING id INTO r2;
    UPDATE table_session_rating SET replaced_at = now() WHERE id = r1;
    INSERT INTO table_session_rating (table_session_id, device_key, stars) VALUES (s1, may_a, 2) RETURNING id INTO r3;
    -- Cùng máy, phiên khác: nhận.
    INSERT INTO table_session_rating (table_session_id, device_key, stars) VALUES (s2, may_a, 3);
    RESET ROLE;
  END;
  IF (SELECT count(*) FROM table_session_rating WHERE table_session_id = s1 AND replaced_at IS NULL) <> 2
     OR (SELECT stars FROM table_session_rating WHERE id = r1) <> 4 THEN
    RAISE EXCEPTION 'T-520: chấm lại không giữ số cũ hay không còn đúng hai lượt hiện hành';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'table_session_rating' AND target_row = r1
                   AND before_image->>'replaced_at' IS NULL AND after_image->>'replaced_at' IS NOT NULL) THEN
    RAISE EXCEPTION 'T-520: đánh replaced_at không để lại vết (QD-52)';
  END IF;

  -- 3. Ghi chú qua vai ghi: người viết lấy từ actor_person_id().
  PERFORM set_config('shop.actor_person_id', lan::text, true);
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO table_session_note (table_session_id, body) VALUES (s1, 'Bàn này khen chả ngon') RETURNING id INTO n1;
    RESET ROLE;
  END;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  IF NOT EXISTS (SELECT 1 FROM table_session_note WHERE id = n1 AND person_id = lan AND hidden_at IS NULL) THEN
    RAISE EXCEPTION 'T-520: ghi chú mới không mang người viết từ actor_person_id()';
  END IF;

  -- 4. Lời từ chối của database: sao 0 · 6, lượt hiện hành thứ hai cùng (phiên, máy), chữ rỗng · trắng · 501 ký tự,
  --    ẩn thiếu lý do · thiếu người · lý do trắng · lý do 501 ký tự.
  FOR bad IN SELECT * FROM (VALUES
      (format('INSERT INTO table_session_rating (table_session_id, device_key, stars) VALUES (%s, %L, 0)', s2, may_b),
       'table_session_rating_stars_check'),
      (format('INSERT INTO table_session_rating (table_session_id, device_key, stars) VALUES (%s, %L, 6)', s2, may_b),
       'table_session_rating_stars_check'),
      (format('INSERT INTO table_session_rating (table_session_id, device_key, stars) VALUES (%s, %L, 3)', s1, may_a),
       'table_session_rating_one_current_key'),
      (format('INSERT INTO table_session_rating (table_session_id, device_key, stars) VALUES (%s, %L, 3)', s2, upper(may_b)),
       'table_session_rating_device_key_shape_check'),
      (format('INSERT INTO table_session_rating (table_session_id, device_key, stars) VALUES (%s, %L, 3)', s2, 'may-cua-toi'),
       'table_session_rating_device_key_shape_check'),
      (format('INSERT INTO table_session_note (table_session_id, body) VALUES (%s, %L)', s1, ''),
       'table_session_note_body_not_blank_check'),
      (format('INSERT INTO table_session_note (table_session_id, body) VALUES (%s, %L)', s1, '   '),
       'table_session_note_body_not_blank_check'),
      (format('INSERT INTO table_session_note (table_session_id, body) VALUES (%s, %L)', s1, repeat('ă', 501)),
       'table_session_note_body_length_check'),
      (format('UPDATE table_session_rating SET hidden_at = now(), hidden_by_person_id = %s WHERE id = %s', chu, r2),
       'table_session_rating_hidden_trio_check'),
      (format('UPDATE table_session_rating SET hidden_at = now(), hidden_reason = %L WHERE id = %s', 'lý do', r2),
       'table_session_rating_hidden_trio_check'),
      (format('UPDATE table_session_rating SET hidden_at = now(), hidden_by_person_id = %s, hidden_reason = %L WHERE id = %s',
              chu, ' ', r2), 'table_session_rating_hidden_reason_not_blank_check'),
      (format('UPDATE table_session_rating SET hidden_at = now(), hidden_by_person_id = %s, hidden_reason = %L WHERE id = %s',
              chu, repeat('x', 501), r2), 'table_session_rating_hidden_reason_length_check'),
      (format('UPDATE table_session_note SET hidden_at = now(), hidden_by_person_id = %s WHERE id = %s', chu, n1),
       'table_session_note_hidden_trio_check'),
      (format('UPDATE table_session_note SET hidden_at = now(), hidden_by_person_id = %s, hidden_reason = %L WHERE id = %s',
              chu, '', n1), 'table_session_note_hidden_reason_not_blank_check'),
      (format('UPDATE table_session_note SET hidden_at = now(), hidden_by_person_id = %s, hidden_reason = %L WHERE id = %s',
              chu, repeat('x', 501), n1), 'table_session_note_hidden_reason_length_check')
    ) AS t(q, can) LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE bad.q;
      RAISE EXCEPTION 'T-520: nhận câu sai: %', bad.q;
    EXCEPTION WHEN check_violation OR unique_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> bad.can THEN RAISE EXCEPTION 'T-520: % bị % từ chối, cần %', bad.q, ten, bad.can; END IF;
    END;
    RESET ROLE;
  END LOOP;

  -- 5. Ẩn qua vai ghi, một lần, có vết; ẩn lại, đổi lý do, bỏ ẩn bị từ chối; replaced_at chỉ đánh một lần.
  PERFORM set_config('shop.revision_reason', 'Chủ quán ẩn: chấm nhầm bàn', true);
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE table_session_rating SET hidden_at = now(), hidden_by_person_id = chu, hidden_reason = 'chấm nhầm bàn'
     WHERE id = r2;
    UPDATE table_session_note SET hidden_at = now(), hidden_by_person_id = chu, hidden_reason = 'ghi nhầm phiên'
     WHERE id = n1;
    -- Dòng đã ẩn vẫn được thay khi máy ấy chấm lại (ADR-168 điểm 8): dòng mới hiện.
    UPDATE table_session_rating SET replaced_at = now() WHERE id = r2;
    INSERT INTO table_session_rating (table_session_id, device_key, stars) VALUES (s1, may_b, 3);
    RESET ROLE;
  END;
  IF NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'table_session_note' AND target_row = n1
                   AND after_image->>'hidden_reason' = 'ghi nhầm phiên' AND reason = 'Chủ quán ẩn: chấm nhầm bàn') THEN
    RAISE EXCEPTION 'T-520: ẩn ghi chú không để lại vết mang lý do (QD-52)';
  END IF;
  FOR bad IN SELECT * FROM (VALUES
      (format('UPDATE table_session_rating SET hidden_at = now() + interval %L WHERE id = %s', '1 min', r2),
       'table_session_rating_hidden_final_check'),
      (format('UPDATE table_session_rating SET hidden_reason = %L WHERE id = %s', 'lý do khác', r2),
       'table_session_rating_hidden_final_check'),
      (format('UPDATE table_session_rating SET hidden_at = NULL, hidden_by_person_id = NULL, hidden_reason = NULL WHERE id = %s',
              r2), 'table_session_rating_hidden_final_check'),
      (format('UPDATE table_session_rating SET replaced_at = now() + interval %L WHERE id = %s', '1 min', r1),
       'table_session_rating_replaced_final_check'),
      (format('UPDATE table_session_rating SET replaced_at = NULL WHERE id = %s', r1),
       'table_session_rating_replaced_final_check'),
      (format('UPDATE table_session_note SET hidden_reason = %L WHERE id = %s', 'lý do khác', n1),
       'table_session_note_hidden_final_check'),
      (format('UPDATE table_session_note SET hidden_at = NULL, hidden_by_person_id = NULL, hidden_reason = NULL WHERE id = %s',
              n1), 'table_session_note_hidden_final_check')
    ) AS t(q, can) LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE bad.q;
      RAISE EXCEPTION 'T-520: dòng đã ẩn hay đã thay vẫn đổi được: %', bad.q;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> bad.can THEN RAISE EXCEPTION 'T-520: % bị % từ chối, cần %', bad.q, ten, bad.can; END IF;
    END;
    RESET ROLE;
  END LOOP;

  -- 6. Vai ghi không đổi sao, chữ, phiên, máy, người viết, lúc ghi; không xoá.
  FOR bad IN SELECT * FROM (VALUES
      (format('UPDATE table_session_rating SET stars = 5 WHERE id = %s', r3)),
      (format('UPDATE table_session_rating SET table_session_id = %s WHERE id = %s', s2, r3)),
      (format('UPDATE table_session_rating SET device_key = %L WHERE id = %s', gen_random_uuid()::text, r3)),
      (format('UPDATE table_session_rating SET created_at = now() WHERE id = %s', r3)),
      (format('DELETE FROM table_session_rating WHERE id = %s', r3)),
      (format('UPDATE table_session_note SET body = %L WHERE id = %s', 'sửa chữ', n1)),
      (format('UPDATE table_session_note SET table_session_id = %s WHERE id = %s', s2, n1)),
      (format('UPDATE table_session_note SET person_id = %s WHERE id = %s', chu, n1)),
      (format('UPDATE table_session_note SET created_at = now() WHERE id = %s', n1)),
      (format('DELETE FROM table_session_note WHERE id = %s', n1))
    ) AS t(q) LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE bad.q;
      RAISE EXCEPTION 'T-520: vai ghi chạy được: %', bad.q;
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    RESET ROLE;
  END LOOP;

  -- 7. Hai sổ chỉ trỏ tới table_session và person; không bảng nào trỏ tới hai sổ (không chạm tiền).
  IF EXISTS (SELECT 1 FROM pg_constraint c WHERE c.contype = 'f'
               AND ((c.conrelid IN ('table_session_rating'::regclass, 'table_session_note'::regclass)
                     AND c.confrelid NOT IN ('table_session'::regclass, 'person'::regclass))
                    OR c.confrelid IN ('table_session_rating'::regclass, 'table_session_note'::regclass))) THEN
    RAISE EXCEPTION 'T-520: hai sổ nhận xét có khoá ngoại ngoài phiên và người (I-052)';
  END IF;
END $$;
