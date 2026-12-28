-- I-055 (tầng 1) — TKY-19, ADR-187 điểm 5: tổng đã trả một mối không vượt tổng mua nợ còn sống, mối đã ẩn không còn nợ.
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-i055', true); END $$;
DO $$
DECLARE chu bigint; loai bigint; ba bigint; tu bigint; mua bigint; tra bigint; ten text; x record; nay date := (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
        ma text := '00000000-0000-0000-0000-0000000005';
BEGIN
  IF EXISTS (SELECT 1 FROM supplier) THEN RAISE EXCEPTION 'I-055: có mối hàng mà không ai ghi'; END IF;
  INSERT INTO person (display_name, is_owner) VALUES ('test-i055 chủ quán', true) RETURNING id INTO chu;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  INSERT INTO expense_category (name, paid_from_till) VALUES ('test-i055 tiền chợ', true) RETURNING id INTO loai;

  -- 1. Vai ghi: hai mối, mua nợ 100.000 của mối thứ nhất, trả hai lần cho đúng hết 100.000.
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO supplier (name) VALUES ('test-Cô Ba') RETURNING id INTO ba;
    INSERT INTO supplier (name) VALUES ('test-Chú Tư') RETURNING id INTO tu;
    INSERT INTO expense (expense_category_id, amount_vnd, paid_date, supplier_id, document_no, on_credit) VALUES (loai, 100000, nay, ba, 'HD 01', true) RETURNING id INTO mua;
    INSERT INTO supplier_payment (supplier_id, amount_vnd, paid_date, paid_from_till, submission_code) VALUES (ba, 40000, nay, true, ma || '01') RETURNING id INTO tra;
    INSERT INTO supplier_payment (supplier_id, amount_vnd, paid_date, paid_from_till, submission_code) VALUES (ba, 60000, nay, false, ma || '02');
    RESET ROLE;
  END;

  -- 2. Mỗi cách làm sai bị đúng một ràng buộc từ chối; năm dòng đầu là năm đường làm tổng trả vượt tổng mua nợ.
  FOR x IN SELECT * FROM (VALUES
    ('supplier_debt_not_overpaid_check', format('INSERT INTO supplier_payment (supplier_id, amount_vnd, paid_date, paid_from_till, submission_code) VALUES (%s, 1, %L, true, %L)', ba, nay, ma || '03')),
    ('supplier_debt_not_overpaid_check', format('UPDATE expense SET amount_vnd = 99999 WHERE id = %s', mua)),
    ('supplier_debt_not_overpaid_check', format('UPDATE expense SET deleted_at = now(), deleted_by_person_id = %s WHERE id = %s', chu, mua)),
    ('supplier_debt_not_overpaid_check', format('UPDATE expense SET supplier_id = %s WHERE id = %s', tu, mua)),
    ('supplier_debt_not_overpaid_check', format('UPDATE expense SET on_credit = false WHERE id = %s', mua)),
    ('supplier_name_key', 'INSERT INTO supplier (name) VALUES (''TEST-cô ba'')'),
    ('supplier_name_check', 'INSERT INTO supplier (name) VALUES ('' x'')'),
    ('supplier_hidden_pair_check', format('UPDATE supplier SET hidden_at = now() WHERE id = %s', tu)),
    ('expense_credit_has_supplier_check', format('INSERT INTO expense (expense_category_id, amount_vnd, paid_date, on_credit) VALUES (%s, 1, %L, true)', loai, nay)),
    ('expense_credit_not_monthly_check', format('UPDATE expense SET bill_month = date_trunc(''month'', %L::date) WHERE id = %s', nay, mua)),
    ('expense_document_no_check', format('UPDATE expense SET document_no = '''' WHERE id = %s', mua)),
    ('supplier_payment_positive_amount_check', format('INSERT INTO supplier_payment (supplier_id, amount_vnd, paid_date, paid_from_till, submission_code) VALUES (%s, 0, %L, true, %L)', ba, nay, ma || '03')),
    ('supplier_payment_not_future_check', format('INSERT INTO supplier_payment (supplier_id, amount_vnd, paid_date, paid_from_till, submission_code) VALUES (%s, 1, %L, true, %L)', ba, nay + 1, ma || '03')),
    ('supplier_payment_submission_code_key', format('INSERT INTO supplier_payment (supplier_id, amount_vnd, paid_date, paid_from_till, submission_code) VALUES (%s, 1, %L, true, %L)', ba, nay, ma || '01'))
  ) AS v(rang_buoc, cau) LOOP
    BEGIN
      EXECUTE x.cau;
      SET CONSTRAINTS ALL IMMEDIATE;
      RAISE EXCEPTION 'I-055: nhận (%)', x.cau;
    EXCEPTION WHEN check_violation OR unique_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten IS DISTINCT FROM x.rang_buoc AND SQLERRM NOT LIKE '%' || x.rang_buoc || '%' THEN RAISE; END IF;
    END;
  END LOOP;

  -- 3. Hết nợ thì ẩn được; mối ẩn không nhận khoản mới, và xoá một lần trả của nó (làm nợ sống lại) bị từ chối. Mở lại thì xoá được.
  UPDATE supplier SET hidden_at = now(), hidden_by_person_id = chu WHERE id = ba;
  FOR x IN SELECT * FROM (VALUES
    ('supplier_not_hidden_check', format('INSERT INTO expense (expense_category_id, amount_vnd, paid_date, supplier_id) VALUES (%s, 1, %L, %s)', loai, nay, ba)),
    ('supplier_not_hidden_check', format('INSERT INTO supplier_payment (supplier_id, amount_vnd, paid_date, paid_from_till, submission_code) VALUES (%s, 1, %L, true, %L)', ba, nay, ma || '03')),
    ('supplier_hidden_without_debt_check', format('UPDATE supplier_payment SET deleted_at = now(), deleted_by_person_id = %s WHERE id = %s', chu, tra))
  ) AS v(rang_buoc, cau) LOOP
    BEGIN
      EXECUTE x.cau;
      RAISE EXCEPTION 'I-055: nhận (%)', x.cau;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> x.rang_buoc THEN RAISE; END IF;
    END;
  END LOOP;
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE supplier SET hidden_at = NULL, hidden_by_person_id = NULL WHERE id = ba;
    UPDATE supplier_payment SET deleted_at = now(), deleted_by_person_id = actor_person_id() WHERE id = tra;
    RESET ROLE;
  END;
  BEGIN
    UPDATE supplier SET hidden_at = now(), hidden_by_person_id = chu WHERE id = ba;
    RAISE EXCEPTION 'I-055: ẩn được mối còn nợ';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'supplier_hidden_without_debt_check' THEN RAISE; END IF;
  END;
  IF (SELECT count(*) FROM record_revision WHERE (target_table_code, target_row) IN (('supplier', ba), ('supplier_payment', tra))) <> 3 THEN
    RAISE EXCEPTION 'I-055: ẩn, mở lại, xoá lần trả không để lại đúng một vết mỗi lần';
  END IF;

  -- 4. Vai ghi không sửa số tiền trả, không xoá dòng.
  FOR x IN SELECT * FROM (VALUES ('UPDATE supplier_payment SET amount_vnd = amount_vnd'), ('UPDATE supplier SET created_at = created_at'),
    ('DELETE FROM supplier_payment'), ('DELETE FROM supplier')) AS v(cau) LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE x.cau;
      RAISE EXCEPTION 'I-055: vai ghi làm được (%)', x.cau;
    EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
    END;
  END LOOP;
END $$;
