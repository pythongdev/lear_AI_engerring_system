-- VDB-13 / ADR-192: đơn ngoài bàn chuyển thành lượt ở bàn. Đơn cũ vẫn đứng ngoài mọi phiên và đã huỷ (I-007), không vào Cần gọi lại (I-049);
-- giờ khách tới của lượt mới là giờ đặt của đơn cũ nếu cùng ngày bán (điểm 6). Bảng nối chỉ thêm.
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-vdb13_seated_order', true); END $$;
DO $$
DECLARE quay bigint; b bigint; b2 bigint; b3 bigint; s bigint; s2 bigint; s3 bigint; web bigint; web_song bigint; web_huy bigint; web_hom_truoc bigint;
        luot bigint; luot2 bigint; luot3 bigint; luot_them bigint; ten text; bad record;
        t0 timestamptz := timestamptz '2026-12-29 08:00:00+07';
BEGIN
  INSERT INTO person (display_name) VALUES ('test-vdb13 người đứng quầy') RETURNING id INTO quay;
  PERFORM set_config('shop.actor_person_id', quay::text, true);
  INSERT INTO dining_table (label) VALUES ('test-vdb13 bàn 1') RETURNING id INTO b;
  INSERT INTO dining_table (label) VALUES ('test-vdb13 bàn 2') RETURNING id INTO b2;
  INSERT INTO dining_table (label) VALUES ('test-vdb13 bàn 3') RETURNING id INTO b3;
  INSERT INTO table_session (status) VALUES ('serving') RETURNING id INTO s;
  INSERT INTO table_session (status) VALUES ('serving') RETURNING id INTO s2;
  INSERT INTO table_session (status) VALUES ('serving') RETURNING id INTO s3;
  INSERT INTO table_session_member (table_session_id, dining_table_id) VALUES (s, b), (s2, b2), (s3, b3);
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code, created_at)
  VALUES ('pickup', 'in_progress', 'shop_pickup', '0900130001', t0, gen_random_uuid()::text, t0 + interval '5 min') RETURNING id INTO web;
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code, created_at)
  VALUES ('pickup', 'in_progress', 'shop_pickup', '0900130002', t0, gen_random_uuid()::text, t0 + interval '6 min') RETURNING id INTO web_song;
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code, created_at)
  VALUES ('pickup', 'in_progress', 'shop_pickup', '0900130003', t0, gen_random_uuid()::text, t0 + interval '7 min') RETURNING id INTO web_huy;
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code, created_at)
  VALUES ('pickup', 'confirmed', 'shop_pickup', '0900130004', t0, gen_random_uuid()::text, t0 - interval '10 hours') RETURNING id INTO web_hom_truoc;
  INSERT INTO sales_order (channel_code, status, table_session_id, dining_table_id, submission_code, created_at)
  VALUES ('staff_pos', 'in_progress', s, b, gen_random_uuid()::text, t0 + interval '40 min') RETURNING id INTO luot;
  INSERT INTO sales_order (channel_code, status, table_session_id, dining_table_id, submission_code, created_at)
  VALUES ('staff_pos', 'in_progress', s, b, gen_random_uuid()::text, t0 + interval '50 min') RETURNING id INTO luot_them;
  INSERT INTO sales_order (channel_code, status, table_session_id, dining_table_id, submission_code, created_at)
  VALUES ('staff_pos', 'in_progress', s2, b2, gen_random_uuid()::text, t0 + interval '41 min') RETURNING id INTO luot2;
  INSERT INTO sales_order (channel_code, status, table_session_id, dining_table_id, submission_code, created_at)
  VALUES ('staff_pos', 'in_progress', s3, b3, gen_random_uuid()::text, t0 + interval '30 min') RETURNING id INTO luot3;

  -- 1. Vai ghi làm đúng thứ tự của cửa: nối rồi mới huỷ. Người bấm là người thao tác; không có dòng gọi lại. Huỷ thường vẫn có.
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO sales_order_seating (from_sales_order_id, to_sales_order_id) VALUES (web, luot), (web_hom_truoc, luot2);
    UPDATE sales_order SET status = 'cancelled' WHERE id IN (web, web_hom_truoc, web_huy);
    RESET ROLE;
  END;
  SET CONSTRAINTS ALL IMMEDIATE;
  SET CONSTRAINTS ALL DEFERRED;
  IF (SELECT person_id FROM sales_order_seating WHERE from_sales_order_id = web) IS DISTINCT FROM quay THEN
    RAISE EXCEPTION 'VDB-13: dòng nối không mang người bấm';
  END IF;
  IF ARRAY(SELECT sales_order_id FROM sales_order_callback WHERE sales_order_id IN (web, web_hom_truoc, web_huy)) <> ARRAY[web_huy] THEN
    RAISE EXCEPTION 'VDB-13: Cần gọi lại phải có đúng đơn huỷ thường';
  END IF;

  -- 2. Giờ khách tới: cùng ngày bán thì là giờ đặt, cho cả lượt gọi thêm; khác ngày thì là lúc chuyển. Hàng xếp theo giờ ấy.
  IF table_session_arrived_at(s) IS DISTINCT FROM t0 + interval '5 min' OR sales_order_arrived_at(luot) IS DISTINCT FROM t0 + interval '5 min'
     OR sales_order_arrived_at(luot_them) IS DISTINCT FROM t0 + interval '5 min' THEN
    RAISE EXCEPTION 'VDB-13: giờ khách tới của bàn 1 là %, %, %', table_session_arrived_at(s), sales_order_arrived_at(luot), sales_order_arrived_at(luot_them);
  END IF;
  IF table_session_arrived_at(s2) IS DISTINCT FROM t0 + interval '41 min' OR sales_order_arrived_at(luot2) IS DISTINCT FROM t0 + interval '41 min' THEN
    RAISE EXCEPTION 'VDB-13: đơn đặt ngày trước mà giờ khách tới là %, %', table_session_arrived_at(s2), sales_order_arrived_at(luot2);
  END IF;
  IF NOT (sales_order_queue_key(luot) < sales_order_queue_key(luot3) AND sales_order_queue_key(luot3) < sales_order_queue_key(luot2)) THEN
    RAISE EXCEPTION 'VDB-13: hàng chờ không xếp theo giờ đặt';
  END IF;

  -- 3. Trạng thái sai không tồn tại được, mỗi câu bị đúng một ràng buộc từ chối.
  FOR bad IN SELECT * FROM (VALUES
      (format('INSERT INTO sales_order_seating (from_sales_order_id, to_sales_order_id) VALUES (%s, %s)', web_song, luot3), 'sales_order_seating_from_cancelled_fkey'),
      (format('INSERT INTO sales_order_seating (from_sales_order_id, to_sales_order_id) VALUES (%s, %s)', luot_them, luot3), 'sales_order_seating_from_standalone_fkey'),
      (format('INSERT INTO sales_order_seating (from_sales_order_id, to_sales_order_id) VALUES (%s, %s)', web_huy, web_song), 'sales_order_seating_to_in_session_fkey'),
      (format('INSERT INTO sales_order_seating (from_sales_order_id, to_sales_order_id) VALUES (%s, %s)', web, luot3), 'sales_order_seating_from_key'),
      (format('INSERT INTO sales_order_seating (from_sales_order_id, to_sales_order_id) VALUES (%s, %s)', web_huy, luot), 'sales_order_seating_to_key'),
      (format('UPDATE sales_order SET status = %L WHERE id = %s', 'in_progress', web), 'sales_order_seating_from_cancelled_fkey')
    ) AS x(q, can) LOOP
    ten := NULL;
    BEGIN
      EXECUTE bad.q;
      SET CONSTRAINTS ALL IMMEDIATE;
    EXCEPTION WHEN unique_violation OR foreign_key_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    END;
    SET CONSTRAINTS ALL DEFERRED;
    IF ten IS DISTINCT FROM bad.can THEN
      RAISE EXCEPTION 'VDB-13: % bị % từ chối, cần %', bad.q, ten, bad.can;
    END IF;
  END LOOP;

  -- 4. Bảng nối chỉ thêm.
  FOR bad IN SELECT * FROM (VALUES
      (format('UPDATE sales_order_seating SET to_sales_order_id = %s WHERE from_sales_order_id = %s', luot3, web)),
      (format('DELETE FROM sales_order_seating WHERE from_sales_order_id = %s', web))
    ) AS x(q) LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE bad.q;
      RAISE EXCEPTION 'VDB-13: vai ghi chạy được: %', bad.q;
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
    RESET ROLE;
  END LOOP;
END $$;
