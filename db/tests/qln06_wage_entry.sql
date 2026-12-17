-- QLN-06 / ADR-166 · I-051: nhịp trả của người và sổ tiền công chủ quán điền.
-- Lời quán: master_plan/shop-facts.md §8.12 điểm 5 và lượt bốn điểm 1 · 1(a). Máy không tính tiền công; mỗi dòng một người
-- làm · một kỳ (ngày, hoặc tuần kết thúc thứ Bảy) · số nguyên VND > 0; mỗi người mỗi kỳ một dòng sống; sửa số và bỏ dòng có
-- vết; không xoá; sổ không nối với két.
-- Viết trước migration (Claude Code, 2026-12-17): đỏ vì cột person.pay_rhythm_code và bảng wage_entry chưa có.
--
-- Tên Claude chốt (migration phải dùng đúng; lời từ chối mang CONSTRAINT = tên dưới, ERRCODE như ghi):
--   person.pay_rhythm_code text NULL
--   person_pay_rhythm_check                 pay_rhythm_code IS NULL OR IN ('theo_ngay', 'theo_thang')
--   person_pay_rhythm_not_owner_check       pay_rhythm_code IS NULL OR NOT is_owner
--   bảng wage_entry: id · worker_person_id · period_kind_code · period_date (date) · amount_vnd (bigint)
--     · created_by_person_id (DEFAULT actor_person_id()) · created_at (DEFAULT now()) · voided_at · voided_by_person_id
--   wage_entry_worker_person_fkey · wage_entry_created_by_person_fkey · wage_entry_voided_by_person_fkey
--   wage_entry_period_kind_check            period_kind_code IN ('ngay', 'tuan')
--   wage_entry_positive_amount_check        amount_vnd > 0
--   wage_entry_week_ends_saturday_check     period_kind_code <> 'tuan' OR ngày của kỳ là thứ Bảy
--   wage_entry_voided_pair_check            (voided_at IS NULL) = (voided_by_person_id IS NULL)
--   wage_entry_voided_after_created_check   voided_at IS NULL OR voided_at >= created_at
--   wage_entry_one_live_key                 chỉ mục duy nhất (worker_person_id, period_kind_code, period_date) WHERE voided_at IS NULL
--   wage_entry_worker_not_owner_check       trigger BEFORE INSERT OR UPDATE, check_violation: người của dòng là chủ quán
--   wage_entry_voided_final_check           trigger BEFORE UPDATE, check_violation: dòng đã bỏ không đổi
-- Vai ghi shop_app: SELECT, INSERT; UPDATE chỉ (amount_vnd, voided_at, voided_by_person_id); không DELETE (QD-50).
-- Vết: wage_entry_record_revision_trg (QD-52).
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-qln06_wage_entry', true); END $$;
DO $$
DECLARE chu bigint; lan bigint; minh bigint; w1 bigint; w2 bigint; w3 bigint; ten text; bad record;
        thu7 date := date '2026-12-12'; -- thứ Bảy
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-qln06 chủ quán', true) RETURNING id INTO chu;
  INSERT INTO person (display_name) VALUES ('test-qln06 Lan') RETURNING id INTO lan;
  INSERT INTO person (display_name) VALUES ('test-qln06 Minh') RETURNING id INTO minh;
  PERFORM set_config('shop.actor_person_id', chu::text, true);

  -- 1. Nhịp trả: hai giá trị hoặc rỗng; chủ quán không có nhịp; đổi nhịp để lại vết.
  UPDATE person SET pay_rhythm_code = 'theo_ngay' WHERE id = lan;
  UPDATE person SET pay_rhythm_code = 'theo_thang' WHERE id = minh;
  IF NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'person' AND target_row = minh
                   AND after_image->>'pay_rhythm_code' = 'theo_thang') THEN
    RAISE EXCEPTION 'QLN-06: đổi nhịp trả không để lại vết (QD-52)';
  END IF;
  FOR bad IN SELECT * FROM (VALUES
      (format('UPDATE person SET pay_rhythm_code = %L WHERE id = %s', 'theo_tuan', lan), 'person_pay_rhythm_check'),
      (format('UPDATE person SET pay_rhythm_code = %L WHERE id = %s', 'theo_ngay', chu), 'person_pay_rhythm_not_owner_check')
    ) AS t(q, can) LOOP
    BEGIN
      EXECUTE bad.q;
      RAISE EXCEPTION 'QLN-06: nhận câu sai: %', bad.q;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> bad.can THEN RAISE EXCEPTION 'QLN-06: % bị % từ chối, cần %', bad.q, ten, bad.can; END IF;
    END;
  END LOOP;

  -- 2. Ghi qua vai ghi: người ghi lấy từ actor_person_id(); kỳ ngày bất kỳ, kỳ tuần mang thứ Bảy.
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd)
    VALUES (lan, 'ngay', date '2026-12-10', 250000) RETURNING id INTO w1;
    INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd)
    VALUES (minh, 'tuan', thu7, 1400000) RETURNING id INTO w2;
    RESET ROLE;
  END;
  IF NOT EXISTS (SELECT 1 FROM wage_entry WHERE id = w1 AND created_by_person_id = chu AND voided_at IS NULL) THEN
    RAISE EXCEPTION 'QLN-06: dòng mới không mang người ghi từ actor_person_id()';
  END IF;

  -- 3. Lời từ chối của database: số ≤ 0, kỳ tuần không thứ Bảy, loại kỳ lạ, dòng sống thứ hai, dòng của chủ quán.
  FOR bad IN SELECT * FROM (VALUES
      (format('INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd) VALUES (%s, %L, %L, 0)',
              lan, 'ngay', date '2026-12-11'), 'wage_entry_positive_amount_check', 'check_violation'),
      (format('INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd) VALUES (%s, %L, %L, -1)',
              lan, 'ngay', date '2026-12-11'), 'wage_entry_positive_amount_check', 'check_violation'),
      (format('INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd) VALUES (%s, %L, %L, 1)',
              minh, 'tuan', thu7 - 1), 'wage_entry_week_ends_saturday_check', 'check_violation'),
      (format('INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd) VALUES (%s, %L, %L, 1)',
              minh, 'thang', thu7), 'wage_entry_period_kind_check', 'check_violation'),
      (format('INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd) VALUES (%s, %L, %L, 1)',
              lan, 'ngay', date '2026-12-10'), 'wage_entry_one_live_key', 'unique_violation'),
      (format('INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd) VALUES (%s, %L, %L, 1)',
              chu, 'ngay', date '2026-12-10'), 'wage_entry_worker_not_owner_check', 'check_violation'),
      (format('UPDATE wage_entry SET voided_at = now() WHERE id = %s', w1), 'wage_entry_voided_pair_check', 'check_violation'),
      (format('UPDATE wage_entry SET voided_at = created_at - interval %L, voided_by_person_id = %s WHERE id = %s',
              '1 min', chu, w1), 'wage_entry_voided_after_created_check', 'check_violation')
    ) AS t(q, can, loai) LOOP
    BEGIN
      EXECUTE bad.q;
      RAISE EXCEPTION 'QLN-06: nhận câu sai: %', bad.q;
    EXCEPTION WHEN check_violation OR unique_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> bad.can THEN RAISE EXCEPTION 'QLN-06: % bị % từ chối, cần %', bad.q, ten, bad.can; END IF;
    END;
  END LOOP;

  -- 4. Sửa số qua vai ghi để lại vết với lý do của giao dịch.
  PERFORM set_config('shop.revision_reason', 'Ghi nhầm số, sửa lại', true);
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE wage_entry SET amount_vnd = 260000 WHERE id = w1;
    RESET ROLE;
  END;
  IF NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'wage_entry' AND target_row = w1
                   AND before_image->>'amount_vnd' = '250000' AND after_image->>'amount_vnd' = '260000'
                   AND reason = 'Ghi nhầm số, sửa lại' AND person_id = chu) THEN
    RAISE EXCEPTION 'QLN-06: sửa số không để lại vết mang lý do (QD-52)';
  END IF;

  -- 5. Bỏ dòng qua vai ghi; dòng đã bỏ không sửa, không bỏ lại, không bỏ huỷ; bỏ rồi ghi lại được cùng kỳ.
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE wage_entry SET voided_at = now(), voided_by_person_id = chu WHERE id = w1;
    INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd)
    VALUES (lan, 'ngay', date '2026-12-10', 255000) RETURNING id INTO w3;
    RESET ROLE;
  END;
  FOR bad IN SELECT * FROM (VALUES
      (format('UPDATE wage_entry SET amount_vnd = 1 WHERE id = %s', w1)),
      (format('UPDATE wage_entry SET voided_at = now() + interval %L WHERE id = %s', '1 min', w1)),
      (format('UPDATE wage_entry SET voided_at = NULL, voided_by_person_id = NULL WHERE id = %s', w1))
    ) AS t(q) LOOP
    BEGIN
      EXECUTE bad.q;
      RAISE EXCEPTION 'QLN-06: dòng đã bỏ vẫn đổi được: %', bad.q;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> 'wage_entry_voided_final_check' THEN RAISE EXCEPTION 'QLN-06: % bị % từ chối', bad.q, ten; END IF;
    END;
  END LOOP;

  -- 6. Vai ghi không đổi người, loại kỳ, ngày của kỳ, người ghi, lúc ghi; không xoá.
  FOR bad IN SELECT * FROM (VALUES
      (format('UPDATE wage_entry SET worker_person_id = %s WHERE id = %s', minh, w3)),
      (format('UPDATE wage_entry SET period_kind_code = %L WHERE id = %s', 'tuan', w3)),
      (format('UPDATE wage_entry SET period_date = %L WHERE id = %s', date '2026-12-09', w3)),
      (format('UPDATE wage_entry SET created_by_person_id = %s WHERE id = %s', lan, w3)),
      (format('UPDATE wage_entry SET created_at = now() WHERE id = %s', w3)),
      (format('DELETE FROM wage_entry WHERE id = %s', w2))
    ) AS t(q) LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE bad.q;
      RAISE EXCEPTION 'QLN-06: vai ghi chạy được: %', bad.q;
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    RESET ROLE;
  END LOOP;

  -- 7. Sổ không nối két: wage_entry chỉ trỏ tới person, không bảng nào trỏ tới wage_entry.
  IF EXISTS (SELECT 1 FROM pg_constraint c WHERE c.contype = 'f'
               AND ((c.conrelid = 'wage_entry'::regclass AND c.confrelid <> 'person'::regclass)
                    OR c.confrelid = 'wage_entry'::regclass)) THEN
    RAISE EXCEPTION 'QLN-06: wage_entry có khoá ngoại ngoài person (I-051)';
  END IF;
END $$;
