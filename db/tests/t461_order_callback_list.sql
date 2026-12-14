-- T-461 / ADR-159 điểm 1 · 2: đơn web (delivery, pickup) quán bỏ — từ chối lúc chờ duyệt hay huỷ sau khi nhận — tự vào
-- danh sách Cần gọi lại; mỗi đơn một dòng; ghi "Đã gọi" là ghi một lần đủ ba thứ: lúc gọi, người gọi, kết quả; không xoá.
-- Lời quán: master_plan/shop-facts.md §6.24 lượt hai · lượt bốn.
-- Viết trước migration (Claude Code, 2026-12-12): đỏ vì bảng sales_order_callback chưa có, tới khi migration dựng.
--
-- Tên Claude chốt (migration phải dùng đúng; lời từ chối mang CONSTRAINT = tên dưới, ERRCODE như ghi):
--   bảng sales_order_callback: id (identity, khoá chính — record_revision_capture đọc NEW.id) · sales_order_id ·
--     cancel_kind_code · listed_at (DEFAULT now()) · called_at · called_by_person_id · call_outcome_code
--   sales_order_callback_pkey (id) · sales_order_callback_sales_order_key (duy nhất: sales_order_id)
--   sales_order_callback_sales_order_fkey
--   sales_order_callback_called_by_person_fkey
--   sales_order_callback_cancel_kind_code_check        cancel_kind_code IN ('rejected','cancelled')
--   sales_order_callback_call_outcome_code_check       call_outcome_code IN ('reached','no_answer')
--   sales_order_callback_call_all_or_none_check   called_at, called_by_person_id, call_outcome_code cùng rỗng hoặc cùng có
--   sales_order_callback_called_after_listed_check  called_at IS NULL OR called_at >= listed_at
--   sales_order_callback_called_once_check        trigger BEFORE UPDATE, check_violation: đã gọi thì ba cột gọi không đổi,
--                                                 không bỏ
--   sales_order_callback_pending_idx              chỉ mục (listed_at) WHERE called_at IS NULL — đường đọc danh sách chờ gọi
--   trigger sales_order_callback_listing_trg      AFTER UPDATE OF status ON sales_order: khi trạng thái VÀO 'cancelled' từ
--                                                 trạng thái khác và kênh là delivery · pickup ⇒ chèn một dòng, cancel_kind_code
--                                                 = 'rejected' nếu OLD.status = 'pending_confirmation', khác thì
--                                                 'cancelled'; ON CONFLICT (sales_order_id) DO NOTHING; hàm SECURITY DEFINER (vai ghi không có
--                                                 INSERT trên bảng)
-- Vai ghi shop_app: SELECT; UPDATE chỉ (called_at, called_by_person_id, call_outcome_code); không INSERT, DELETE, TRUNCATE.
-- Vết: sales_order_callback_record_revision_trg (QD-52).
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-t461_order_callback_list', true); END $$;
DO $$
DECLARE quay bigint; chu bigint; d_cho bigint; p_lam bigint; d_xong bigint; d_duyet bigint; d_cu bigint;
        h_lam bigint; q_cho bigint; t bigint; s bigint; n int; ten text; bad record; r sales_order_callback%ROWTYPE;
BEGIN
  INSERT INTO person (display_name) VALUES ('test-t461 người đứng quầy') RETURNING id INTO quay;
  INSERT INTO person (display_name, is_owner) VALUES ('test-t461 chủ quán', true) RETURNING id INTO chu;
  PERFORM set_config('shop.actor_person_id', quay::text, true);

  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, delivery_address, submission_code)
  VALUES ('delivery', 'pending_confirmation', 'door_delivery', '0900461001', '12 Hàng Bạc', gen_random_uuid()::text)
  RETURNING id INTO d_cho;
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code)
  VALUES ('pickup', 'in_progress', 'shop_pickup', '0900461002', now(), gen_random_uuid()::text) RETURNING id INTO p_lam;
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, delivery_address, submission_code)
  VALUES ('delivery', 'completed', 'door_delivery', '0900461003', '3 Hàng Đào', gen_random_uuid()::text) RETURNING id INTO d_xong;
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, delivery_address, submission_code)
  VALUES ('delivery', 'pending_confirmation', 'door_delivery', '0900461004', '5 Hàng Bè', gen_random_uuid()::text)
  RETURNING id INTO d_duyet;
  -- Đơn web đã ở cancelled từ trước (như đơn huỷ trước migration): không có dòng gọi lại.
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, delivery_address, submission_code)
  VALUES ('delivery', 'cancelled', 'door_delivery', '0900461005', '7 Hàng Gai', gen_random_uuid()::text) RETURNING id INTO d_cu;
  -- Ba kênh không phải đơn web.
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code)
  VALUES ('phone_preorder', 'confirmed', 'shop_pickup', '0900461006', now(), gen_random_uuid()::text) RETURNING id INTO h_lam;
  INSERT INTO dining_table (label) VALUES ('test-t461 bàn') RETURNING id INTO t;
  INSERT INTO table_session (status) VALUES ('serving') RETURNING id INTO s;
  INSERT INTO table_session_member (table_session_id, dining_table_id) VALUES (s, t);
  INSERT INTO sales_order (channel_code, status, table_session_id, dining_table_id, submission_code)
  VALUES ('staff_pos', 'confirmed', s, t, gen_random_uuid()::text) RETURNING id INTO q_cho;

  -- 1. Vai ghi đưa đơn về cancelled như cửa từ chối và cửa huỷ: đơn web vào danh sách, đúng loại bỏ, chưa gọi.
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE sales_order SET status = 'cancelled' WHERE id IN (d_cho, p_lam, d_xong, h_lam, q_cho);
    UPDATE sales_order SET status = 'confirmed' WHERE id = d_duyet;
    RESET ROLE;
  END;
  FOR bad IN SELECT * FROM (VALUES (d_cho, 'rejected'), (p_lam, 'cancelled'), (d_xong, 'cancelled')) AS x(id, kind) LOOP
    SELECT * INTO r FROM sales_order_callback WHERE sales_order_id = bad.id;
    IF NOT FOUND OR r.cancel_kind_code <> bad.kind OR r.listed_at IS NULL
       OR r.called_at IS NOT NULL OR r.called_by_person_id IS NOT NULL OR r.call_outcome_code IS NOT NULL THEN
      RAISE EXCEPTION 'T-461: đơn web % bỏ phải có một dòng % chưa gọi; có %', bad.id, bad.kind, r;
    END IF;
  END LOOP;

  -- 2. Không vào danh sách: kênh không phải đơn web, đơn web được duyệt, đơn web đã huỷ trước đó.
  SELECT count(*) INTO n FROM sales_order_callback WHERE sales_order_id IN (h_lam, q_cho, d_duyet, d_cu);
  IF n <> 0 THEN
    RAISE EXCEPTION 'T-461: % dòng gọi lại cho đơn không phải đơn web bị bỏ', n;
  END IF;

  -- 3. Cập nhật đơn đã cancelled lần nữa (cùng trạng thái, hay cột khác) không thêm dòng.
  UPDATE sales_order SET status = 'cancelled' WHERE id = d_cho;
  UPDATE sales_order SET customer_name = 'test-t461 khách' WHERE id = d_cho;
  UPDATE sales_order SET status = 'cancelled' WHERE id = d_cu;
  SELECT count(*) INTO n FROM sales_order_callback WHERE sales_order_id IN (d_cho, d_cu);
  IF n <> 1 THEN
    RAISE EXCEPTION 'T-461: cập nhật đơn đã huỷ làm số dòng gọi lại thành % (muốn 1)', n;
  END IF;

  -- 4. Vai ghi bấm Đã gọi: đủ ba thứ; có vết mang người bấm.
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE sales_order_callback SET called_at = clock_timestamp(), called_by_person_id = quay, call_outcome_code = 'no_answer'
    WHERE sales_order_id = d_cho;
    RESET ROLE;
  END;
  IF NOT EXISTS (SELECT 1 FROM sales_order_callback WHERE sales_order_id = d_cho AND called_by_person_id = quay
                   AND call_outcome_code = 'no_answer' AND called_at >= listed_at) THEN
    RAISE EXCEPTION 'T-461: ghi Đã gọi không giữ người, giờ và kết quả';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'sales_order_callback'
                   AND target_row = (SELECT id FROM sales_order_callback WHERE sales_order_id = d_cho) AND person_id = quay AND after_image->>'call_outcome_code' = 'no_answer') THEN
    RAISE EXCEPTION 'T-461: ghi Đã gọi không để lại vết (QD-52)';
  END IF;
  -- Chỉ mục đường đọc: mục đã gọi rời danh sách chờ.
  IF EXISTS (SELECT 1 FROM sales_order_callback WHERE called_at IS NULL AND sales_order_id = d_cho) THEN
    RAISE EXCEPTION 'T-461: mục đã gọi vẫn ở danh sách chờ gọi';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_indexes WHERE indexname = 'sales_order_callback_pending_idx'
                   AND indexdef LIKE '%(listed_at)%' AND indexdef LIKE '%WHERE (called_at IS NULL)%') THEN
    RAISE EXCEPTION 'T-461: thiếu chỉ mục sales_order_callback_pending_idx (listed_at) WHERE called_at IS NULL';
  END IF;

  -- 5. Ghi gọi sai hình bị từ chối đúng tên; đã gọi thì không đổi, không bỏ.
  FOR bad IN SELECT * FROM (VALUES
      (format('UPDATE sales_order_callback SET called_at = clock_timestamp() WHERE sales_order_id = %s', p_lam),
       'sales_order_callback_call_all_or_none_check'),
      (format('UPDATE sales_order_callback SET called_at = clock_timestamp(), called_by_person_id = %s WHERE sales_order_id = %s',
              chu, p_lam), 'sales_order_callback_call_all_or_none_check'),
      (format('UPDATE sales_order_callback SET called_at = clock_timestamp(), called_by_person_id = %s, call_outcome_code = %L WHERE sales_order_id = %s',
              chu, 'busy', p_lam), 'sales_order_callback_call_outcome_code_check'),
      (format('UPDATE sales_order_callback SET called_at = listed_at - interval %L, called_by_person_id = %s, call_outcome_code = %L WHERE sales_order_id = %s',
              '1 minute', chu, 'reached', p_lam), 'sales_order_callback_called_after_listed_check'),
      (format('UPDATE sales_order_callback SET call_outcome_code = %L WHERE sales_order_id = %s', 'reached', d_cho),
       'sales_order_callback_called_once_check'),
      (format('UPDATE sales_order_callback SET called_by_person_id = %s WHERE sales_order_id = %s', chu, d_cho),
       'sales_order_callback_called_once_check'),
      (format('UPDATE sales_order_callback SET called_at = NULL, called_by_person_id = NULL, call_outcome_code = NULL WHERE sales_order_id = %s',
              d_cho), 'sales_order_callback_called_once_check'),
      (format('UPDATE sales_order_callback SET cancel_kind_code = %L WHERE sales_order_id = %s', 'refused', p_lam),
       'sales_order_callback_cancel_kind_code_check')
    ) AS x(q, can) LOOP
    BEGIN
      EXECUTE bad.q;
      RAISE EXCEPTION 'T-461: nhận câu sai: %', bad.q;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> bad.can THEN
        RAISE EXCEPTION 'T-461: % bị % từ chối, cần %', bad.q, ten, bad.can;
      END IF;
    END;
  END LOOP;

  -- 6. Vai ghi không tự chèn, không xoá, không đổi loại bỏ hay lúc vào danh sách.
  FOR bad IN SELECT * FROM (VALUES
      (format('INSERT INTO sales_order_callback (sales_order_id, cancel_kind_code) VALUES (%s, %L)', d_duyet, 'rejected')),
      (format('DELETE FROM sales_order_callback WHERE sales_order_id = %s', p_lam)),
      (format('UPDATE sales_order_callback SET cancel_kind_code = %L WHERE sales_order_id = %s', 'rejected', p_lam)),
      (format('UPDATE sales_order_callback SET listed_at = now() WHERE sales_order_id = %s', p_lam)),
      (format('UPDATE sales_order_callback SET sales_order_id = %s WHERE sales_order_id = %s', d_duyet, p_lam)),
      (format('INSERT INTO sales_order_callback (sales_order_id, cancel_kind_code) VALUES (%s, %L)', d_cu, 'cancelled'))
    ) AS x(q) LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE bad.q;
      RAISE EXCEPTION 'T-461: vai ghi chạy được: %', bad.q;
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    RESET ROLE;
  END LOOP;
END $$;
