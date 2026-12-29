-- VDB-07 / ADR-188 điểm 3: hàng chờ xếp gấp trước, rồi giờ khách tới, rồi giờ gửi, rồi mã đơn. Lời quán: master_plan/shop-facts.md §6.24
-- *"khách gọi thêm."* — khách cũ gọi thêm được trước khách mới tới.
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-vdb07_queue_by_arrival', true); END $$;
DO $$
DECLARE nguoi bigint; b2 bigint; b3 bigint; b4 bigint; s2 bigint; s3 bigint; s4 bigint; s5 bigint; b5 bigint;
        ban2_dau bigint; ban2_them bigint; ban3 bigint; ban4_cho bigint; ban4 bigint; web bigint; web_trung bigint; hang bigint[]; ma4 bigint;
        t0 timestamptz := timestamptz '2026-12-29 08:00:00+07';
BEGIN
  INSERT INTO person (display_name) VALUES ('test-vdb07 người đứng quầy') RETURNING id INTO nguoi;
  PERFORM set_config('shop.actor_person_id', nguoi::text, true);
  INSERT INTO dining_table (label) VALUES ('test-vdb07 bàn 2') RETURNING id INTO b2;
  INSERT INTO dining_table (label) VALUES ('test-vdb07 bàn 3') RETURNING id INTO b3;
  INSERT INTO dining_table (label) VALUES ('test-vdb07 bàn 4') RETURNING id INTO b4;
  INSERT INTO dining_table (label) VALUES ('test-vdb07 bàn 5') RETURNING id INTO b5;
  INSERT INTO table_session (status) VALUES ('serving') RETURNING id INTO s2;
  INSERT INTO table_session (status) VALUES ('serving') RETURNING id INTO s3;
  INSERT INTO table_session (status) VALUES ('serving') RETURNING id INTO s4;
  INSERT INTO table_session (status) VALUES ('open') RETURNING id INTO s5;
  INSERT INTO table_session_member (table_session_id, dining_table_id) VALUES (s2, b2), (s3, b3), (s4, b4), (s5, b5);
  ma4 := qr_code_issue(b4);

  -- Bàn 2 tới 08:05, gọi thêm 08:31. Bàn 3 tới 08:30. Bàn 4 gửi 08:10 còn chờ duyệt, lượt nhân viên gọi 08:40 đã duyệt.
  INSERT INTO sales_order (channel_code, status, table_session_id, dining_table_id, submission_code, created_at)
  VALUES ('staff_pos', 'cancelled', s2, b2, gen_random_uuid()::text, t0);
  INSERT INTO sales_order (channel_code, status, table_session_id, dining_table_id, submission_code, created_at)
  VALUES ('staff_pos', 'in_progress', s2, b2, gen_random_uuid()::text, t0 + interval '5 min') RETURNING id INTO ban2_dau;
  INSERT INTO sales_order (channel_code, status, table_session_id, dining_table_id, submission_code, created_at)
  VALUES ('staff_pos', 'in_progress', s3, b3, gen_random_uuid()::text, t0 + interval '30 min') RETURNING id INTO ban3;
  INSERT INTO sales_order (channel_code, status, table_session_id, dining_table_id, submission_code, created_at)
  VALUES ('staff_pos', 'in_progress', s2, b2, gen_random_uuid()::text, t0 + interval '31 min') RETURNING id INTO ban2_them;
  INSERT INTO sales_order (channel_code, status, table_session_id, dining_table_id, qr_code_id, submission_code, created_at)
  VALUES ('qr_table', 'pending_confirmation', s4, b4, ma4, gen_random_uuid()::text, t0 + interval '10 min') RETURNING id INTO ban4_cho;
  INSERT INTO sales_order (channel_code, status, table_session_id, dining_table_id, submission_code, created_at)
  VALUES ('staff_pos', 'in_progress', s4, b4, gen_random_uuid()::text, t0 + interval '40 min') RETURNING id INTO ban4;
  -- Đơn web tạo SAU mà giờ đặt sớm hơn (đơn khách bận vừa nhả), và một đơn web trùng đúng mốc giờ khách tới của bàn 2.
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code, created_at)
  VALUES ('pickup', 'in_progress', 'shop_pickup', '0900700001', t0, gen_random_uuid()::text, t0 + interval '20 min') RETURNING id INTO web;
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code, created_at)
  VALUES ('pickup', 'in_progress', 'shop_pickup', '0900700002', t0, gen_random_uuid()::text, t0 + interval '5 min') RETURNING id INTO web_trung;

  -- 1. Giờ khách tới: đơn huỷ không tính, lượt chưa duyệt có tính, phiên chưa có đơn là null.
  IF table_session_arrived_at(s2) IS DISTINCT FROM t0 + interval '5 min' OR table_session_arrived_at(s4) IS DISTINCT FROM t0 + interval '10 min'
     OR table_session_arrived_at(s5) IS NOT NULL THEN
    RAISE EXCEPTION 'VDB-07: giờ khách tới sai: bàn 2 %, bàn 4 %, bàn 5 %', table_session_arrived_at(s2), table_session_arrived_at(s4), table_session_arrived_at(s5);
  END IF;

  -- 2. Hàng: bàn 2 gọi thêm 08:31 trước bàn 3 tới 08:30; bàn 4 tới 08:10 chưa có gì vẫn trước đơn web 08:20 dù lượt gửi 08:40;
  --    cùng giờ khách tới thì giờ gửi, cùng cả giờ gửi thì mã đơn nhỏ trước.
  hang := ARRAY(SELECT x FROM unnest(ARRAY[ban3, ban4, web, ban2_them, web_trung, ban2_dau]) x ORDER BY sales_order_queue_key(x));
  IF hang <> ARRAY[ban2_dau, web_trung, ban2_them, ban4, web, ban3] THEN
    RAISE EXCEPTION 'VDB-07: hàng %, muốn %', hang, ARRAY[ban2_dau, web_trung, ban2_them, ban4, web, ban3];
  END IF;

  -- 3. Gấp một lượt chỉ đẩy đúng lượt ấy; đơn gấp bấm sau đứng sau đơn gấp bấm trước dù khách tới trước. Vai ghi gọi được cả hai hàm.
  INSERT INTO sales_order_urgency (sales_order_id, reason_code, marked_at) VALUES (ban3, 'staff', t0 + interval '41 min'), (ban2_them, 'staff', t0 + interval '42 min');
  BEGIN
    SET LOCAL ROLE shop_app;
    hang := ARRAY(SELECT x FROM unnest(ARRAY[ban3, ban4, web, ban2_them, web_trung, ban2_dau]) x ORDER BY sales_order_queue_key(x));
    PERFORM table_session_arrived_at(s2);
    RESET ROLE;
  END;
  IF hang <> ARRAY[ban3, ban2_them, ban2_dau, web_trung, ban4, web] THEN
    RAISE EXCEPTION 'VDB-07: hàng có đơn gấp %, muốn %', hang, ARRAY[ban3, ban2_them, ban2_dau, web_trung, ban4, web];
  END IF;

  -- 4. Huỷ lượt đầu thì giờ khách tới lùi về lượt còn lại sớm nhất.
  UPDATE sales_order SET status = 'cancelled' WHERE id = ban4_cho;
  IF table_session_arrived_at(s4) IS DISTINCT FROM t0 + interval '40 min' OR NOT (sales_order_queue_key(web) < sales_order_queue_key(ban4)) THEN
    RAISE EXCEPTION 'VDB-07: huỷ lượt đầu mà giờ khách tới không đổi theo';
  END IF;

  -- 5. Bàn 2 bỏ quên từ hôm trước, khách mới gọi 08:31: giờ của cả phiên vẫn là hôm trước, chỗ trong hàng chỉ kể lượt cùng ngày bán.
  --    Hai mốc 23:59 và 00:01 giờ Việt Nam là hai ngày bán khác nhau dù cùng ngày UTC.
  UPDATE sales_order_urgency SET cleared_at = t0 + interval '43 min', cleared_by_person_id = nguoi WHERE sales_order_id = ban2_them;
  UPDATE sales_order SET created_at = timestamptz '2026-12-28 23:59:00+07' WHERE id = ban2_dau;
  IF table_session_arrived_at(s2) IS DISTINCT FROM timestamptz '2026-12-28 23:59:00+07' OR sales_order_arrived_at(ban2_them) IS DISTINCT FROM t0 + interval '31 min'
     OR NOT (sales_order_queue_key(web) < sales_order_queue_key(ban2_them)) THEN
    RAISE EXCEPTION 'VDB-07: khách mới ở bàn bỏ quên chen hàng: phiên %, lượt %', table_session_arrived_at(s2), sales_order_arrived_at(ban2_them);
  END IF;
  UPDATE sales_order SET created_at = timestamptz '2026-12-29 00:01:00+07' WHERE id = ban2_dau;
  IF sales_order_arrived_at(ban2_them) IS DISTINCT FROM timestamptz '2026-12-29 00:01:00+07' OR sales_order_arrived_at(web) IS DISTINCT FROM t0 + interval '20 min' THEN
    RAISE EXCEPTION 'VDB-07: lượt cùng ngày bán phải tính vào giờ khách tới, đơn lẻ là giờ đặt';
  END IF;
END $$;
