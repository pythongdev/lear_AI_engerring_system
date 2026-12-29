-- T-446 / ADR-158 điểm 1 · 3: dấu gấp của đơn ở bảng riêng, một dấu sống mỗi đơn, chỉ cho đơn đã duyệt chưa xong; bỏ dấu là
-- ghi mốc bỏ, không xoá dòng; MỘT khoá xếp hàng chung cho mọi hàng chờ và phép đếm lượt (gấp trước, giữa đơn gấp ai bấm
-- trước đứng trước, còn lại created_at rồi id). Lời quán: master_plan/shop-facts.md §6.24 lượt hai · lượt ba.
-- Viết trước migration (Claude Code, 2026-12-11): đỏ vì kiểu sales_order_queue_position chưa có, tới khi migration dựng.
--
-- Tên Claude chốt (migration phải dùng đúng; lời từ chối mang CONSTRAINT = tên dưới, ERRCODE như ghi):
--   bảng sales_order_urgency: id · sales_order_id · reason_code · marked_at (DEFAULT clock_timestamp())
--     · marked_by_person_id (DEFAULT actor_person_id()) · cleared_at · cleared_by_person_id · created_at (DEFAULT now())
--   sales_order_urgency_sales_order_fkey · sales_order_urgency_marked_by_person_fkey
--   sales_order_urgency_cleared_by_person_fkey
--   sales_order_urgency_reason_code_check          reason_code IN ('staff','late_pickup')
--   sales_order_urgency_cleared_by_iff_cleared_check  (cleared_at IS NULL) = (cleared_by_person_id IS NULL)
--   sales_order_urgency_cleared_after_marked_check    cleared_at IS NULL OR cleared_at >= marked_at
--   sales_order_urgency_one_live_key               chỉ mục duy nhất trên sales_order_id WHERE cleared_at IS NULL
--   sales_order_urgency_order_state_check          trigger BEFORE INSERT, check_violation: đơn phải ở
--                                                  'confirmed' hoặc 'in_progress'
--   sales_order_urgency_cleared_once_check         trigger BEFORE UPDATE, check_violation: cleared_at đã có thì không
--                                                  đổi, không bỏ
--   kiểu sales_order_queue_position (is_regular boolean, at timestamptz, sent_at timestamptz, sales_order_id bigint) và hàm
--   sales_order_queue_key(p_sales_order_id bigint) RETURNS sales_order_queue_position, STABLE: đơn có dấu sống ⇒
--   (false, marked_at của dấu ấy, created_at, id); không ⇒ (true, giờ khách tới, created_at, id). So hai khoá bằng < của
--   kiểu ghép. Ô sent_at và giờ khách tới có từ VDB-07 (ADR-188 điểm 3); đơn lẻ thì giờ khách tới là created_at.
-- Vai ghi shop_app: SELECT, INSERT; UPDATE chỉ (cleared_at, cleared_by_person_id); không DELETE/TRUNCATE (QD-50);
-- EXECUTE hàm khoá. Vết: sales_order_urgency_record_revision_trg (QD-52).
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-t446_order_urgency_queue_key', true); END $$;
DO $$
DECLARE quay bigint; chu bigint; o_cu bigint; o_moi bigint; o_ba bigint; o_bon bigint; o_cho bigint; o_xong bigint;
        o_huy bigint; o_giao bigint; o_moi_tao bigint; u1 bigint; u2 bigint; u3 bigint; ten text; bad record;
        t0 timestamptz := timestamptz '2026-12-11 07:00:00+07'; k1 sales_order_queue_position;
BEGIN
  INSERT INTO person (display_name) VALUES ('test-t446 người đứng quầy') RETURNING id INTO quay;
  INSERT INTO person (display_name, is_owner) VALUES ('test-t446 chủ quán', true) RETURNING id INTO chu;
  PERFORM set_config('shop.actor_person_id', quay::text, true);

  -- Đơn web giả; created_at viết tay để thứ tự không phụ thuộc giờ chạy test.
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code, created_at)
  VALUES ('pickup', 'in_progress', 'shop_pickup', '0900446001', t0, gen_random_uuid()::text, t0) RETURNING id INTO o_cu;
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code, created_at)
  VALUES ('pickup', 'in_progress', 'shop_pickup', '0900446002', t0, gen_random_uuid()::text, t0 + interval '5 min')
  RETURNING id INTO o_moi;
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, delivery_address, submission_code, created_at)
  VALUES ('delivery', 'confirmed', 'door_delivery', '0900446003', '12 Hàng Bạc', gen_random_uuid()::text,
          t0 + interval '10 min') RETURNING id INTO o_ba;
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code, created_at)
  VALUES ('pickup', 'in_progress', 'shop_pickup', '0900446004', t0, gen_random_uuid()::text, t0 + interval '15 min')
  RETURNING id INTO o_bon;
  -- Cùng created_at với o_bon: giữa đơn thường, id phân xử.
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code, created_at)
  VALUES ('pickup', 'in_progress', 'shop_pickup', '0900446005', t0, gen_random_uuid()::text, t0 + interval '15 min')
  RETURNING id INTO o_moi_tao;
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code)
  VALUES ('pickup', 'pending_confirmation', 'shop_pickup', '0900446006', t0, gen_random_uuid()::text) RETURNING id INTO o_cho;
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code)
  VALUES ('pickup', 'completed', 'shop_pickup', '0900446007', t0, gen_random_uuid()::text) RETURNING id INTO o_xong;
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code)
  VALUES ('pickup', 'cancelled', 'shop_pickup', '0900446008', t0, gen_random_uuid()::text) RETURNING id INTO o_huy;
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, delivery_address, submission_code)
  VALUES ('delivery', 'delivering', 'door_delivery', '0900446009', '3 Hàng Đào', gen_random_uuid()::text) RETURNING id INTO o_giao;

  -- 1. Khoá của đơn thường: created_at trước đứng trước; cùng created_at thì id nhỏ trước.
  IF NOT (sales_order_queue_key(o_cu) < sales_order_queue_key(o_moi)
          AND sales_order_queue_key(o_moi) < sales_order_queue_key(o_ba)
          AND sales_order_queue_key(o_bon) < sales_order_queue_key(o_moi_tao)) THEN
    RAISE EXCEPTION 'T-446: đơn thường không xếp theo created_at rồi id';
  END IF;
  k1 := sales_order_queue_key(o_cu);
  IF k1 IS DISTINCT FROM ROW(true, t0, t0, o_cu)::sales_order_queue_position THEN
    RAISE EXCEPTION 'T-446: khoá đơn thường sai hình: %', k1;
  END IF;

  -- 2. Vai ghi bấm gấp đơn tạo sau (o_ba): nó đứng trước đơn thường tạo trước nó; người bấm lấy từ actor_person_id().
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO sales_order_urgency (sales_order_id, reason_code, marked_at)
    VALUES (o_ba, 'staff', t0 + interval '20 min') RETURNING id INTO u1;
    RESET ROLE;
  END;
  IF (SELECT marked_by_person_id FROM sales_order_urgency WHERE id = u1) <> quay THEN
    RAISE EXCEPTION 'T-446: dấu gấp không mang người bấm từ actor_person_id()';
  END IF;
  IF NOT (sales_order_queue_key(o_ba) < sales_order_queue_key(o_cu)) THEN
    RAISE EXCEPTION 'T-446: đơn gấp tạo sau không đứng trước đơn thường tạo trước';
  END IF;
  IF sales_order_queue_key(o_ba) IS DISTINCT FROM ROW(false, t0 + interval '20 min', t0 + interval '10 min', o_ba)::sales_order_queue_position THEN
    RAISE EXCEPTION 'T-446: khoá đơn gấp không lấy marked_at của dấu sống: %', sales_order_queue_key(o_ba);
  END IF;

  -- 3. Hai đơn gấp: ai bấm trước đứng trước, dù đơn ấy tạo sau.
  INSERT INTO sales_order_urgency (sales_order_id, reason_code, marked_at)
  VALUES (o_cu, 'late_pickup', t0 + interval '25 min') RETURNING id INTO u2;
  IF NOT (sales_order_queue_key(o_ba) < sales_order_queue_key(o_cu)
          AND sales_order_queue_key(o_cu) < sales_order_queue_key(o_moi)) THEN
    RAISE EXCEPTION 'T-446: hai đơn gấp không xếp theo lúc bấm';
  END IF;

  -- 4. Dấu sống thứ hai trên cùng đơn bị từ chối.
  BEGIN
    INSERT INTO sales_order_urgency (sales_order_id, reason_code) VALUES (o_ba, 'late_pickup');
    RAISE EXCEPTION 'T-446: nhận hai dấu gấp sống trên một đơn';
  EXCEPTION WHEN unique_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'sales_order_urgency_one_live_key' THEN RAISE; END IF;
  END;

  -- 5. Dấu cho đơn chưa duyệt, đang giao, đã xong hay đã huỷ bị từ chối.
  FOR bad IN SELECT * FROM (VALUES (o_cho, 'pending_confirmation'), (o_giao, 'delivering'),
                                   (o_xong, 'completed'), (o_huy, 'cancelled')) AS t(id, st) LOOP
    BEGIN
      INSERT INTO sales_order_urgency (sales_order_id, reason_code) VALUES (bad.id, 'staff');
      RAISE EXCEPTION 'T-446: nhận dấu gấp cho đơn %', bad.st;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> 'sales_order_urgency_order_state_check' THEN
        RAISE EXCEPTION 'T-446: dấu cho đơn % bị % từ chối, cần sales_order_urgency_order_state_check', bad.st, ten;
      END IF;
    END;
  END LOOP;

  -- 6. Lý do lạ bị từ chối.
  BEGIN
    INSERT INTO sales_order_urgency (sales_order_id, reason_code) VALUES (o_bon, 'vip');
    RAISE EXCEPTION 'T-446: nhận lý do gấp ngoài danh sách';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'sales_order_urgency_reason_code_check' THEN RAISE; END IF;
  END;

  -- 7. Bỏ dấu (chủ quán bỏ): ghi lúc bỏ · người bỏ, dòng còn; đơn về chỗ cũ theo created_at; bấm lại được.
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE sales_order_urgency SET cleared_at = t0 + interval '30 min', cleared_by_person_id = chu WHERE id = u1;
    RESET ROLE;
  END;
  IF NOT EXISTS (SELECT 1 FROM sales_order_urgency WHERE id = u1 AND cleared_at IS NOT NULL
                   AND cleared_by_person_id = chu AND marked_by_person_id = quay) THEN
    RAISE EXCEPTION 'T-446: bỏ dấu không giữ dòng với người bấm, người bỏ và lúc bỏ';
  END IF;
  IF NOT (sales_order_queue_key(o_moi) < sales_order_queue_key(o_ba)
          AND sales_order_queue_key(o_ba) < sales_order_queue_key(o_bon))
     OR sales_order_queue_key(o_ba) IS DISTINCT FROM
        ROW(true, t0 + interval '10 min', t0 + interval '10 min', o_ba)::sales_order_queue_position THEN
    RAISE EXCEPTION 'T-446: bỏ dấu không đưa đơn về chỗ theo created_at';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'sales_order_urgency' AND target_row = u1
                   AND after_image->>'cleared_by_person_id' = chu::text AND person_id = chu) THEN
    RAISE EXCEPTION 'T-446: bỏ dấu không để lại vết (QD-52)';
  END IF;
  INSERT INTO sales_order_urgency (sales_order_id, reason_code, marked_at)
  VALUES (o_ba, 'staff', t0 + interval '35 min') RETURNING id INTO u3;
  IF (SELECT count(*) FROM sales_order_urgency WHERE sales_order_id = o_ba) <> 2 THEN
    RAISE EXCEPTION 'T-446: bấm lại sau khi bỏ không thêm dòng mới, hoặc dòng cũ mất';
  END IF;
  -- Bấm lại lúc 35 phút: đứng sau o_cu (gấp lúc 25 phút), trước mọi đơn thường.
  IF NOT (sales_order_queue_key(o_cu) < sales_order_queue_key(o_ba)
          AND sales_order_queue_key(o_ba) < sales_order_queue_key(o_moi)) THEN
    RAISE EXCEPTION 'T-446: dấu bấm lại không xếp theo lúc bấm mới';
  END IF;

  -- 8. Bỏ dấu phải đủ cặp; lúc bỏ không trước lúc bấm; đã bỏ thì không đổi, không bỏ ngược.
  FOR bad IN SELECT * FROM (VALUES
      (format('UPDATE sales_order_urgency SET cleared_at = %L WHERE id = %s', t0 + interval '40 min', u2),
       'sales_order_urgency_cleared_by_iff_cleared_check'),
      (format('UPDATE sales_order_urgency SET cleared_at = %L, cleared_by_person_id = %s WHERE id = %s',
              t0 + interval '1 min', chu, u2), 'sales_order_urgency_cleared_after_marked_check'),
      (format('UPDATE sales_order_urgency SET cleared_at = NULL, cleared_by_person_id = NULL WHERE id = %s', u1),
       'sales_order_urgency_cleared_once_check'),
      (format('UPDATE sales_order_urgency SET cleared_at = %L WHERE id = %s', t0 + interval '50 min', u1),
       'sales_order_urgency_cleared_once_check')
    ) AS t(q, can) LOOP
    BEGIN
      EXECUTE bad.q;
      RAISE EXCEPTION 'T-446: nhận câu sai: %', bad.q;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> bad.can THEN
        RAISE EXCEPTION 'T-446: % bị % từ chối, cần %', bad.q, ten, bad.can;
      END IF;
    END;
  END LOOP;

  -- 9. Vai ghi không sửa lý do, lúc bấm, người bấm hay đơn; không xoá dòng.
  FOR bad IN SELECT * FROM (VALUES
      (format('UPDATE sales_order_urgency SET reason_code = %L WHERE id = %s', 'late_pickup', u3)),
      (format('UPDATE sales_order_urgency SET marked_at = %L WHERE id = %s', t0, u3)),
      (format('UPDATE sales_order_urgency SET marked_by_person_id = %s WHERE id = %s', chu, u3)),
      (format('UPDATE sales_order_urgency SET sales_order_id = %s WHERE id = %s', o_bon, u3)),
      (format('DELETE FROM sales_order_urgency WHERE id = %s', u1))
    ) AS t(q) LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE bad.q;
      RAISE EXCEPTION 'T-446: vai ghi chạy được: %', bad.q;
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    RESET ROLE;
  END LOOP;
END $$;
