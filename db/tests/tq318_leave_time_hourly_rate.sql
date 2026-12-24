-- TQ3-18 / ADR-182 điểm 1–3 · I-027 · I-050 · I-053: giờ quán hẹn về, giờ thực về, mức mỗi giờ của từng người.
-- Lời quán: master_plan/shop-facts.md §8.6 điểm 8, 9, 11, 19.
-- Viết trước migration (Claude Code, 2026-12-24): đỏ vì cột left_at, leave_at và bảng hourly_rate chưa có.
--
-- Tên Claude chốt (migration phải dùng đúng; lời từ chối mang CONSTRAINT = tên dưới, ERRCODE như ghi):
--   arrival_notice.leave_at timestamptz NULL, không DEFAULT; vai ghi KHÔNG được UPDATE (đổi giờ là gửi tin mới)
--   arrival_notice_leave_after_arrive_check   leave_at IS NULL OR leave_at > arrive_at
--   attendance_day.left_at timestamptz NULL, không DEFAULT; vai ghi được UPDATE cột này
--   attendance_day_left_after_arrived_check   một trong hai rỗng, hoặc left_at > arrived_at
--   attendance_day_left_at_live_check         trigger BEFORE INSERT OR UPDATE, check_violation: ô đã huỷ hay đang huỷ không nhận, không đổi giờ về
--   bảng hourly_rate: id · worker_person_id · effective_date (date) · amount_vnd (bigint) · created_by_person_id
--     (DEFAULT actor_person_id()) · created_at (DEFAULT now()) · voided_at · voided_by_person_id
--   hourly_rate_worker_person_fkey · hourly_rate_created_by_person_fkey · hourly_rate_voided_by_person_fkey
--   hourly_rate_positive_amount_check         amount_vnd > 0
--   hourly_rate_voided_pair_check             (voided_at IS NULL) = (voided_by_person_id IS NULL)
--   hourly_rate_voided_after_created_check    voided_at IS NULL OR voided_at >= created_at
--   hourly_rate_one_live_key                  chỉ mục duy nhất (worker_person_id, effective_date) WHERE voided_at IS NULL
--   hourly_rate_worker_not_owner_check        trigger, check_violation: người của dòng là chủ quán
--   hourly_rate_voided_final_check            trigger, check_violation: dòng đã bỏ không đổi
-- Vai ghi shop_app trên hourly_rate: SELECT, INSERT; UPDATE chỉ (amount_vnd, voided_at, voided_by_person_id); không DELETE.
DO $$
DECLARE chu bigint; lan bigint; minh bigint; o1 bigint; o2 bigint; o3 bigint; t1 bigint; t2 bigint;
        m1 bigint; m2 bigint; m3 bigint; ten text; bad record; cot record; kieu text; rong text; mac_dinh text;
        d date := date '2026-12-15';
BEGIN
  PERFORM set_config('shop.revision_reason', 'test-tq318', true);

  -- 0. Hai cột giờ: trống được, không giá trị mặc định, nên ô và tin cũ giữ NULL chứ không bị suy từ lúc máy ghi.
  FOR cot IN SELECT * FROM (VALUES ('attendance_day', 'left_at'), ('arrival_notice', 'leave_at')) AS t(bang, cot) LOOP
    SELECT data_type, is_nullable, column_default INTO kieu, rong, mac_dinh FROM information_schema.columns
    WHERE table_schema = 'shop' AND table_name = cot.bang AND column_name = cot.cot;
    IF kieu IS DISTINCT FROM 'timestamp with time zone' OR rong IS DISTINCT FROM 'YES' OR mac_dinh IS NOT NULL THEN
      RAISE EXCEPTION 'TQ3-18: %.% phải timestamptz NULL không DEFAULT, đang %/%/%', cot.bang, cot.cot, kieu, rong, mac_dinh;
    END IF;
  END LOOP;

  INSERT INTO person (display_name, is_owner) VALUES ('test-tq318 chủ quán', true) RETURNING id INTO chu;
  INSERT INTO person (display_name) VALUES ('test-tq318 Lan') RETURNING id INTO lan;
  INSERT INTO person (display_name) VALUES ('test-tq318 Minh') RETURNING id INTO minh;
  PERFORM set_config('shop.actor_person_id', chu::text, true);

  -- 1. Qua vai ghi: tin có giờ về và không có; ô tick xong mới ghi giờ về; mức có ngày hiệu lực.
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO arrival_notice (worker_person_id, work_date, arrive_at, leave_at, submission_code)
    VALUES (lan, d, '2026-12-15 05:30+07', '2026-12-15 11:00+07', 'tq318-a') RETURNING id INTO t1;
    INSERT INTO arrival_notice (worker_person_id, work_date, arrive_at, submission_code)
    VALUES (minh, d, '2026-12-15 05:30+07', 'tq318-b') RETURNING id INTO t2;
    INSERT INTO attendance_day (worker_person_id, work_date, arrived_at) VALUES (lan, d, '2026-12-15 05:24+07') RETURNING id INTO o1;
    INSERT INTO attendance_day (worker_person_id, work_date) VALUES (minh, d) RETURNING id INTO o2;
    INSERT INTO attendance_day (worker_person_id, work_date, arrived_at) VALUES (lan, d + 1, '2026-12-16 05:24+07') RETURNING id INTO o3;
    UPDATE attendance_day SET left_at = '2026-12-15 11:12+07' WHERE id = o1;
    UPDATE attendance_day SET left_at = '2026-12-15 11:00+07' WHERE id = o2; -- ô không có giờ đến vẫn ghi được giờ về
    INSERT INTO hourly_rate (worker_person_id, effective_date, amount_vnd) VALUES (lan, date '2026-12-01', 30000) RETURNING id INTO m1;
    INSERT INTO hourly_rate (worker_person_id, effective_date, amount_vnd) VALUES (lan, date '2026-12-15', 32000) RETURNING id INTO m2;
    INSERT INTO hourly_rate (worker_person_id, effective_date, amount_vnd) VALUES (minh, date '2026-12-15', 25000);
    RESET ROLE;
  END;
  IF (SELECT left_at FROM attendance_day WHERE id = o1) IS DISTINCT FROM timestamptz '2026-12-15 11:12+07'
     OR (SELECT left_at FROM attendance_day WHERE id = o3) IS NOT NULL
     OR (SELECT leave_at FROM arrival_notice WHERE id = t2) IS NOT NULL THEN
    RAISE EXCEPTION 'TQ3-18: giờ về đọc lại sai, hoặc ô và tin chưa ghi giờ về không phải NULL';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM hourly_rate WHERE id = m1 AND created_by_person_id = chu AND voided_at IS NULL) THEN
    RAISE EXCEPTION 'TQ3-18: mức mới không mang người ghi từ actor_person_id()';
  END IF;
  -- Đổi mức là thêm dòng: ngày trước ngày hiệu lực vẫn đọc mức cũ (ADR-182 điểm 3).
  IF (SELECT array_agg((SELECT amount_vnd FROM hourly_rate r WHERE r.worker_person_id = lan AND r.voided_at IS NULL
                          AND r.effective_date <= n ORDER BY r.effective_date DESC LIMIT 1) ORDER BY n)
        FROM unnest(ARRAY[date '2026-11-30', date '2026-12-14', date '2026-12-15']) n)
     IS DISTINCT FROM ARRAY[NULL, 30000, 32000]::bigint[] THEN
    RAISE EXCEPTION 'TQ3-18: mức theo ngày hiệu lực đọc sai';
  END IF;

  -- 2. Sửa giờ về, sửa mức: có vết bản trước, bản sau, lý do, người sửa.
  PERFORM set_config('shop.revision_reason', 'Ghi nhầm giờ về', true);
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE attendance_day SET left_at = '2026-12-15 11:20+07' WHERE id = o1;
    UPDATE attendance_day SET left_at = NULL WHERE id = o2;
    UPDATE hourly_rate SET amount_vnd = 33000 WHERE id = m2;
    RESET ROLE;
  END;
  IF NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'attendance_day' AND target_row = o1 AND person_id = chu
                   AND reason = 'Ghi nhầm giờ về' AND (before_image->>'left_at')::timestamptz = timestamptz '2026-12-15 11:12+07'
                   AND (after_image->>'left_at')::timestamptz = timestamptz '2026-12-15 11:20+07')
     OR NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'attendance_day' AND target_row = o2
                   AND reason = 'Ghi nhầm giờ về' AND after_image->'left_at' = 'null'::jsonb)
     OR NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'hourly_rate' AND target_row = m2 AND person_id = chu
                   AND reason = 'Ghi nhầm giờ về' AND before_image->>'amount_vnd' = '32000' AND after_image->>'amount_vnd' = '33000') THEN
    RAISE EXCEPTION 'TQ3-18: sửa giờ về hay mức không để lại vết (QD-52)';
  END IF;

  -- 3. Huỷ ô đang có giờ về: ô giữ giờ về làm vết, nhưng không đổi được nữa; bỏ mức rồi ghi lại cùng ngày hiệu lực được.
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE attendance_day SET cancelled_at = clock_timestamp(), cancelled_by_person_id = chu, cancel_note = 'nhầm người' WHERE id = o1;
    UPDATE hourly_rate SET voided_at = clock_timestamp(), voided_by_person_id = chu WHERE id = m2;
    INSERT INTO hourly_rate (worker_person_id, effective_date, amount_vnd) VALUES (lan, date '2026-12-15', 34000) RETURNING id INTO m3;
    RESET ROLE;
  END;
  IF (SELECT left_at FROM attendance_day WHERE id = o1) IS DISTINCT FROM timestamptz '2026-12-15 11:20+07' THEN
    RAISE EXCEPTION 'TQ3-18: huỷ ô làm mất giờ về đã ghi';
  END IF;

  -- 4. Lời từ chối của database, đúng tên.
  FOR bad IN SELECT * FROM (VALUES
      (format('INSERT INTO arrival_notice (worker_person_id, work_date, arrive_at, leave_at, submission_code) VALUES (%s, %L, %L, %L, %L)',
              lan, d + 2, '2026-12-17 05:30+07', '2026-12-17 05:30+07', 'tq318-c'), 'arrival_notice_leave_after_arrive_check'),
      (format('UPDATE attendance_day SET left_at = arrived_at WHERE id = %s', o3), 'attendance_day_left_after_arrived_check'),
      (format('UPDATE attendance_day SET left_at = arrived_at - interval %L WHERE id = %s', '1 min', o3), 'attendance_day_left_after_arrived_check'),
      (format('INSERT INTO attendance_day (worker_person_id, work_date, arrived_at, left_at) VALUES (%s, %L, %L, %L)',
              lan, d + 2, '2026-12-17 06:00+07', '2026-12-17 05:00+07'), 'attendance_day_left_after_arrived_check'),
      (format('UPDATE attendance_day SET left_at = %L WHERE id = %s', '2026-12-15 11:30+07', o1), 'attendance_day_left_at_live_check'),
      (format('UPDATE attendance_day SET left_at = NULL WHERE id = %s', o1), 'attendance_day_left_at_live_check'),
      (format('UPDATE attendance_day SET left_at = %L, cancelled_at = clock_timestamp(), cancelled_by_person_id = %s, cancel_note = %L WHERE id = %s',
              '2026-12-16 11:00+07', chu, 'nhầm', o3), 'attendance_day_left_at_live_check'),
      (format('INSERT INTO attendance_day (worker_person_id, work_date, left_at, cancelled_at, cancelled_by_person_id, cancel_note) VALUES (%s, %L, %L, clock_timestamp(), %s, %L)',
              lan, d + 2, '2026-12-17 11:00+07', chu, 'nhầm'), 'attendance_day_left_at_live_check'),
      (format('INSERT INTO hourly_rate (worker_person_id, effective_date, amount_vnd) VALUES (%s, %L, 0)', lan, d + 9), 'hourly_rate_positive_amount_check'),
      (format('INSERT INTO hourly_rate (worker_person_id, effective_date, amount_vnd) VALUES (%s, %L, -1)', lan, d + 9), 'hourly_rate_positive_amount_check'),
      (format('INSERT INTO hourly_rate (worker_person_id, effective_date, amount_vnd) VALUES (%s, %L, 1)', lan, d), 'hourly_rate_one_live_key'),
      (format('INSERT INTO hourly_rate (worker_person_id, effective_date, amount_vnd) VALUES (%s, %L, 1)', chu, d), 'hourly_rate_worker_not_owner_check'),
      (format('UPDATE hourly_rate SET voided_at = clock_timestamp() WHERE id = %s', m3), 'hourly_rate_voided_pair_check'),
      (format('UPDATE hourly_rate SET voided_at = created_at - interval %L, voided_by_person_id = %s WHERE id = %s', '1 min', chu, m3),
              'hourly_rate_voided_after_created_check'),
      (format('UPDATE hourly_rate SET amount_vnd = 1 WHERE id = %s', m2), 'hourly_rate_voided_final_check'),
      (format('UPDATE hourly_rate SET voided_at = NULL, voided_by_person_id = NULL WHERE id = %s', m2), 'hourly_rate_voided_final_check')
    ) AS t(q, can) LOOP
    BEGIN
      EXECUTE bad.q;
      RAISE EXCEPTION 'TQ3-18: nhận câu sai: %', bad.q;
    EXCEPTION WHEN check_violation OR unique_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> bad.can THEN RAISE EXCEPTION 'TQ3-18: % bị % từ chối, cần %', bad.q, ten, bad.can; END IF;
    END;
  END LOOP;

  -- 5. Vai ghi chỉ được đúng cột cần: giờ hẹn và giờ đến không sửa tại chỗ; mức không đổi người, ngày hiệu lực, người ghi; không xoá.
  FOR bad IN SELECT * FROM (VALUES
      (format('UPDATE arrival_notice SET leave_at = %L WHERE id = %s', '2026-12-15 12:00+07', t1)),
      (format('UPDATE attendance_day SET arrived_at = %L WHERE id = %s', '2026-12-16 05:00+07', o3)),
      (format('UPDATE hourly_rate SET worker_person_id = %s WHERE id = %s', minh, m3)),
      (format('UPDATE hourly_rate SET effective_date = %L WHERE id = %s', d + 1, m3)),
      (format('UPDATE hourly_rate SET created_by_person_id = %s WHERE id = %s', lan, m3)),
      (format('UPDATE hourly_rate SET created_at = now() WHERE id = %s', m3)),
      (format('DELETE FROM hourly_rate WHERE id = %s', m3))
    ) AS t(q) LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE bad.q;
      RAISE EXCEPTION 'TQ3-18: vai ghi chạy được: %', bad.q;
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    RESET ROLE;
  END LOOP;

  -- 6. Mức không nối với tiền: chỉ trỏ tới person, không bảng nào trỏ tới nó. Số gợi ý tính lúc đọc, không có chỗ cất (I-053).
  IF EXISTS (SELECT 1 FROM pg_constraint c WHERE c.contype = 'f'
               AND ((c.conrelid = 'hourly_rate'::regclass AND c.confrelid <> 'person'::regclass)
                    OR c.confrelid = 'hourly_rate'::regclass)) THEN
    RAISE EXCEPTION 'TQ3-18: hourly_rate có khoá ngoại ngoài person (I-053)';
  END IF;
  RAISE NOTICE 'TQ3-18: giờ hẹn về, giờ thực về, mức mỗi giờ theo ngày hiệu lực — vết, lời từ chối, quyền theo cột đều đúng';
END $$;
