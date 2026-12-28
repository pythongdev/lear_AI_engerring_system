-- T-432 / ADR-155 / QD-62: chữ người gõ có trần độ dài, mỗi cột một CHECK `<bảng>_<cột>_length_check`
-- định nghĩa đúng char_length(<cột>) <= N. Viết trước migration (Claude Code, 2026-12-10): đỏ cho tới khi có bước 58.
-- 43 cột lấy từ phép kiểm QD-62 trên database dev 2026-12-10; con số theo năm nhóm chủ repo chọn + thư điện tử 254.
-- TKK-04 (2026-12-21): bỏ ba dòng delivery_* của customer_account vì cột đã bỏ (ADR-156 điểm 10).
-- T-583 (2026-12-28): thêm account.rejection_reason.
DO $$
DECLARE r record; def text; actor bigint; item bigint; rejected_name text; thieu int := 0;
BEGIN
  FOR r IN SELECT * FROM (VALUES
    ('account', 'email', 254),
    ('account', 'rejection_reason', 500),
    ('account', 'requested_display_name', 100),
    ('assigned_task', 'content', 500),
    ('assigned_task_guide', 'body', 5000),
    ('attendance_day', 'cancel_note', 500),
    ('bill', 'debt_note', 500),
    ('bill', 'debtor_name', 100),
    ('bill', 'discount_customer_name', 100),
    ('customer_account', 'display_name', 100),
    ('customer_account', 'email', 254),
    ('customer_account', 'pending_email', 254),
    ('customer_email_verification', 'email', 254),
    ('dining_table', 'label', 100),
    ('expense_category', 'name', 100),
    ('expense_item', 'name', 100),
    ('menu_category', 'name', 100),
    ('menu_combo', 'name', 100),
    ('menu_component', 'name', 100),
    ('menu_item', 'name', 100),
    ('menu_option', 'name', 100),
    ('option_group', 'name', 100),
    ('order_line', 'item_name', 100),
    ('order_line_component', 'component_name', 100),
    ('order_line_option', 'option_group_name', 100),
    ('order_line_option', 'option_name', 100),
    ('person', 'display_name', 100),
    ('reconciled_day', 'gap_explanation', 500),
    ('reconciled_day_reopening', 'reason', 500),
    ('record_revision', 'reason', 500),
    ('refund', 'reason', 500),
    ('sales_order', 'contact_note', 500),
    ('sales_order', 'customer_name', 100),
    ('sales_order', 'customer_phone', 20),
    ('sales_order', 'delivery_address', 300),
    ('staff_note', 'body', 500),
    ('staff_review', 'remark', 500),
    ('supply_item', 'name', 100),
    ('supply_item', 'purchase_unit', 100),
    ('training_record', 'remark', 500),
    ('wrong_make_note', 'note', 500)
  ) AS v(bang, cot, n) LOOP
    SELECT pg_get_constraintdef(k.oid) INTO def FROM pg_constraint k
    WHERE k.conrelid = format('shop.%I', r.bang)::regclass AND k.contype = 'c'
      AND k.conname = r.bang || '_' || r.cot || '_length_check';
    IF def IS DISTINCT FROM format('CHECK ((char_length(%s) <= %s))', r.cot, r.n) THEN
      RAISE WARNING 'T-432: %.% muốn CHECK % <= %, có %', r.bang, r.cot, r.bang || '_' || r.cot || '_length_check', r.n, def;
      thieu := thieu + 1;
    END IF;
  END LOOP;
  IF thieu > 0 THEN
    RAISE EXCEPTION 'T-432: % cột thiếu hay sai trần độ dài', thieu;
  END IF;

  -- Hành vi: đúng N chữ (kể cả chữ có dấu nhiều byte) thì nhận, N + 1 thì từ chối đúng tên.
  INSERT INTO person(display_name, is_owner) VALUES ('test-t432-chủ', true) RETURNING id INTO actor;
  PERFORM set_config('shop.actor_person_id', actor::text, true);
  PERFORM set_config('shop.revision_reason', 'test-t432 trần độ dài', true);
  INSERT INTO supply_item(name) VALUES (repeat('ữ', 100)) RETURNING id INTO item;
  BEGIN
    INSERT INTO supply_item(name) VALUES (repeat('ữ', 101));
    RAISE EXCEPTION 'T-432: nhận tên 101 chữ';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS rejected_name = CONSTRAINT_NAME;
    IF rejected_name <> 'supply_item_name_length_check' THEN RAISE; END IF;
  END;
  BEGIN
    UPDATE supply_item SET purchase_unit = repeat('a', 101) WHERE id = item;
    RAISE EXCEPTION 'T-432: nhận đơn vị mua 101 chữ khi sửa';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS rejected_name = CONSTRAINT_NAME;
    IF rejected_name <> 'supply_item_purchase_unit_length_check' THEN RAISE; END IF;
  END;
  RAISE NOTICE 'T-432 trần độ dài: 43 cột đúng tên và số; 100 chữ có dấu nhận, 101 từ chối khi thêm và khi sửa';
END $$;
