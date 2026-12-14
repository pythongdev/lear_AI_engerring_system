-- QLN-02 / ADR-160 điểm 1 · 2 · I-050: tin giờ đến chủ quán gửi cho một người làm, người ấy bấm xác nhận.
-- Lời quán: master_plan/shop-facts.md §8.12 điểm 1 (lượt hai · ba · năm). Mỗi người, mỗi ngày làm một tin ĐANG HIỆU LỰC;
-- tin mới thay tin cũ (tin cũ ghi lúc bị thay, không xoá); chỉ chính người nhận xác nhận, một lần, và chỉ tin đang hiệu
-- lực; xác nhận KHÔNG ghi attendance_day (ô *có đi làm* chủ quán vẫn tự tick, §8.7).
-- Viết trước migration (Claude Code, 2026-12-14): đỏ vì bảng arrival_notice chưa có, tới khi migration dựng.
--
-- Tên Claude chốt (migration phải dùng đúng; lời từ chối mang CONSTRAINT = tên dưới, ERRCODE như ghi):
--   bảng arrival_notice: id · worker_person_id · work_date (date) · arrive_at (timestamptz) · submission_code
--     · sent_by_person_id (DEFAULT actor_person_id()) · sent_at (DEFAULT clock_timestamp()) · confirmed_at
--     · confirmed_by_person_id · replaced_at · created_at (DEFAULT now())
--   arrival_notice_worker_person_fkey · arrival_notice_sent_by_person_fkey · arrival_notice_confirmed_by_person_fkey
--   arrival_notice_submission_code_key              UNIQUE (submission_code)
--   arrival_notice_submission_code_check            btrim(submission_code) <> '' AND char_length <= 100
--   arrival_notice_confirmed_by_iff_confirmed_check (confirmed_at IS NULL) = (confirmed_by_person_id IS NULL)
--   arrival_notice_confirmed_by_worker_check        confirmed_by_person_id IS NULL OR = worker_person_id
--   arrival_notice_confirmed_after_sent_check       confirmed_at IS NULL OR confirmed_at >= sent_at
--   arrival_notice_replaced_after_sent_check        replaced_at IS NULL OR replaced_at >= sent_at
--   arrival_notice_one_live_key                     chỉ mục duy nhất (worker_person_id, work_date) WHERE replaced_at IS NULL
--   arrival_notice_confirmed_once_check             trigger BEFORE UPDATE, check_violation: đã xác nhận thì không đổi, không bỏ
--   arrival_notice_replaced_once_check              trigger BEFORE UPDATE, check_violation: đã bị thay thì không đổi, không bỏ
--   arrival_notice_confirm_live_check               trigger BEFORE UPDATE, check_violation: tin đã bị thay không nhận xác nhận
-- Vai ghi shop_app: SELECT, INSERT; UPDATE chỉ (confirmed_at, confirmed_by_person_id, replaced_at); không DELETE (QD-50).
-- Vết: arrival_notice_record_revision_trg (QD-52).
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-qln02_arrival_notice', true); END $$;
DO $$
DECLARE chu bigint; lan bigint; minh bigint; n1 bigint; n2 bigint; n3 bigint; ten text; bad record;
        so_o_cong bigint; d date := date '2026-12-15';
        t0 timestamptz := timestamptz '2026-12-14 20:00:00+07';
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-qln02 chủ quán', true) RETURNING id INTO chu;
  INSERT INTO person (display_name) VALUES ('test-qln02 Lan') RETURNING id INTO lan;
  INSERT INTO person (display_name) VALUES ('test-qln02 Minh') RETURNING id INTO minh;
  SELECT count(*) INTO so_o_cong FROM attendance_day;

  -- 1. Chủ quán gửi tin cho Lan qua vai ghi; người gửi lấy từ actor_person_id(), tin chưa xác nhận, chưa bị thay.
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO arrival_notice (worker_person_id, work_date, arrive_at, submission_code, sent_at)
    VALUES (lan, d, timestamptz '2026-12-15 05:30:00+07', 'qln02-a', t0) RETURNING id INTO n1;
    RESET ROLE;
  END;
  IF NOT EXISTS (SELECT 1 FROM arrival_notice WHERE id = n1 AND sent_by_person_id = chu AND confirmed_at IS NULL
                   AND confirmed_by_person_id IS NULL AND replaced_at IS NULL) THEN
    RAISE EXCEPTION 'QLN-02: tin mới không mang người gửi từ actor_person_id() hoặc không ở trạng thái chờ';
  END IF;

  -- 2. Gửi lại cùng mã gửi bị chặn bởi khoá mã (cửa ghi trả lại tin cũ — ADR-160 điểm 3).
  BEGIN
    INSERT INTO arrival_notice (worker_person_id, work_date, arrive_at, submission_code)
    VALUES (minh, d, timestamptz '2026-12-15 05:30:00+07', 'qln02-a');
    RAISE EXCEPTION 'QLN-02: nhận hai tin cùng submission_code';
  EXCEPTION WHEN unique_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'arrival_notice_submission_code_key' THEN RAISE; END IF;
  END;

  -- 3. Tin đang hiệu lực thứ hai cho cùng người, cùng ngày bị từ chối khi tin cũ chưa bị thay.
  BEGIN
    INSERT INTO arrival_notice (worker_person_id, work_date, arrive_at, submission_code)
    VALUES (lan, d, timestamptz '2026-12-15 06:00:00+07', 'qln02-b');
    RAISE EXCEPTION 'QLN-02: nhận hai tin đang hiệu lực cho một người một ngày';
  EXCEPTION WHEN unique_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'arrival_notice_one_live_key' THEN RAISE; END IF;
  END;

  -- 4. Người khác (Minh) xác nhận hộ tin của Lan bị từ chối.
  BEGIN
    UPDATE arrival_notice SET confirmed_at = t0 + interval '10 min', confirmed_by_person_id = minh WHERE id = n1;
    RAISE EXCEPTION 'QLN-02: người khác xác nhận được tin của Lan';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'arrival_notice_confirmed_by_worker_check' THEN RAISE; END IF;
  END;

  -- 5. Tin mới thay tin cũ (lời lượt năm): đánh dấu tin cũ rồi thêm tin mới — vai ghi làm được cả hai.
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE arrival_notice SET replaced_at = t0 + interval '20 min' WHERE id = n1;
    INSERT INTO arrival_notice (worker_person_id, work_date, arrive_at, submission_code, sent_at)
    VALUES (lan, d, timestamptz '2026-12-15 06:00:00+07', 'qln02-b', t0 + interval '20 min') RETURNING id INTO n2;
    RESET ROLE;
  END;
  IF (SELECT count(*) FROM arrival_notice WHERE worker_person_id = lan AND work_date = d) <> 2
     OR (SELECT count(*) FROM arrival_notice WHERE worker_person_id = lan AND work_date = d AND replaced_at IS NULL) <> 1 THEN
    RAISE EXCEPTION 'QLN-02: thay tin không giữ tin cũ làm vết hoặc không còn đúng một tin hiệu lực';
  END IF;

  -- 6. Tin đã bị thay không nhận xác nhận, kể cả của chính người nhận.
  BEGIN
    UPDATE arrival_notice SET confirmed_at = t0 + interval '30 min', confirmed_by_person_id = lan WHERE id = n1;
    RAISE EXCEPTION 'QLN-02: tin đã bị thay vẫn nhận xác nhận';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'arrival_notice_confirm_live_check' THEN RAISE; END IF;
  END;

  -- 7. Lan xác nhận tin đang hiệu lực qua vai ghi; ô *có đi làm* không đổi; lần sửa để lại vết (QD-52).
  PERFORM set_config('shop.actor_person_id', lan::text, true);
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE arrival_notice SET confirmed_at = t0 + interval '30 min', confirmed_by_person_id = lan WHERE id = n2;
    RESET ROLE;
  END;
  IF NOT EXISTS (SELECT 1 FROM arrival_notice WHERE id = n2 AND confirmed_by_person_id = lan) THEN
    RAISE EXCEPTION 'QLN-02: Lan không xác nhận được tin của mình';
  END IF;
  IF (SELECT count(*) FROM attendance_day) <> so_o_cong THEN
    RAISE EXCEPTION 'QLN-02: xác nhận giờ đến đã ghi attendance_day (lời §8.12: không thay ô có đi làm)';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'arrival_notice' AND target_row = n2
                   AND after_image->>'confirmed_by_person_id' = lan::text AND person_id = lan) THEN
    RAISE EXCEPTION 'QLN-02: xác nhận không để lại vết (QD-52)';
  END IF;

  -- 8. Đã xác nhận thì không đổi, không bỏ; đã bị thay thì không đổi, không bỏ; đủ cặp; mốc không trước lúc gửi.
  INSERT INTO arrival_notice (worker_person_id, work_date, arrive_at, submission_code, sent_at)
  VALUES (minh, d, timestamptz '2026-12-15 05:45:00+07', 'qln02-c', t0) RETURNING id INTO n3;
  FOR bad IN SELECT * FROM (VALUES
      (format('UPDATE arrival_notice SET confirmed_at = %L WHERE id = %s', t0 + interval '40 min', n2),
       'arrival_notice_confirmed_once_check'),
      (format('UPDATE arrival_notice SET confirmed_at = NULL, confirmed_by_person_id = NULL WHERE id = %s', n2),
       'arrival_notice_confirmed_once_check'),
      (format('UPDATE arrival_notice SET replaced_at = %L WHERE id = %s', t0 + interval '50 min', n1),
       'arrival_notice_replaced_once_check'),
      (format('UPDATE arrival_notice SET replaced_at = NULL WHERE id = %s', n1),
       'arrival_notice_replaced_once_check'),
      (format('UPDATE arrival_notice SET confirmed_at = %L WHERE id = %s', t0 + interval '5 min', n3),
       'arrival_notice_confirmed_by_iff_confirmed_check'),
      (format('UPDATE arrival_notice SET confirmed_at = %L, confirmed_by_person_id = %s WHERE id = %s',
              t0 - interval '1 min', minh, n3), 'arrival_notice_confirmed_after_sent_check'),
      (format('UPDATE arrival_notice SET replaced_at = %L WHERE id = %s', t0 - interval '1 min', n3),
       'arrival_notice_replaced_after_sent_check'),
      (format('INSERT INTO arrival_notice (worker_person_id, work_date, arrive_at, submission_code) VALUES (%s, %L, %L, %L)',
              minh, d + 1, t0, '   '), 'arrival_notice_submission_code_check')
    ) AS t(q, can) LOOP
    BEGIN
      EXECUTE bad.q;
      RAISE EXCEPTION 'QLN-02: nhận câu sai: %', bad.q;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> bad.can THEN
        RAISE EXCEPTION 'QLN-02: % bị % từ chối, cần %', bad.q, ten, bad.can;
      END IF;
    END;
  END LOOP;

  -- 9. Vai ghi không sửa người nhận, ngày, giờ đến, mã, người gửi, lúc gửi; không xoá dòng.
  FOR bad IN SELECT * FROM (VALUES
      (format('UPDATE arrival_notice SET worker_person_id = %s WHERE id = %s', minh, n3)),
      (format('UPDATE arrival_notice SET work_date = %L WHERE id = %s', d + 1, n3)),
      (format('UPDATE arrival_notice SET arrive_at = %L WHERE id = %s', t0, n3)),
      (format('UPDATE arrival_notice SET submission_code = %L WHERE id = %s', 'qln02-z', n3)),
      (format('UPDATE arrival_notice SET sent_by_person_id = %s WHERE id = %s', lan, n3)),
      (format('UPDATE arrival_notice SET sent_at = %L WHERE id = %s', t0, n3)),
      (format('DELETE FROM arrival_notice WHERE id = %s', n1))
    ) AS t(q) LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE bad.q;
      RAISE EXCEPTION 'QLN-02: vai ghi chạy được: %', bad.q;
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    RESET ROLE;
  END LOOP;
END $$;
