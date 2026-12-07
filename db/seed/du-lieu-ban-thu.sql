-- T-408 — đơn bán THỬ cho máy dev, KHÔNG phải sự thật của quán. Chạy sau make setup (và make seed-thu nếu muốn).
-- Mục đích duy nhất: trang Tổng quan và Tổng kết của chủ quán có số để xem trên máy dev.
--
-- Cách chạy: `make seed-ban-thu` nối db/scenario/prelude.sql (hàm pg_temp.sc_* — đứng thay cửa ghi, dùng lại
-- nguyên, không chép) với file này rồi đưa vào psql trong MỘT phiên. Mọi thứ ghi trong MỘT giao dịch, qua
-- lược đồ thật dưới vai shop_app: không tắt trigger, không mở khoá; một ràng buộc từ chối ⇒ rollback cả bộ.
-- Giá đọc từ dữ liệu mồi qua sc_mon (ADR-001) — không con giá nào ở đây.
--
-- Nạp gì, từ ngày 1 tháng trước tới hôm nay (ngày theo TimeZone kết nối; Makefile đặt PGTZ = múi giờ quán):
--   * mỗi ngày: phiên bàn (staff_pos · qr_table) đã đóng có hoá đơn, đơn giao (delivery), đến lấy (pickup),
--     đặt trước qua điện thoại (phone_preorder) đã hoàn thành có hoá đơn; số đơn đổi theo ngày;
--   * hôm nay: thêm hai phiên bàn còn mở có món chưa ra (Khách đang được phục vụ, Còn thiếu);
--   * số tối thiểu mỗi ngày trừ vài ngày cố ý bỏ trống; số người POS khai, vài ngày khai thiếu;
--   * ngày công của bốn người làm; sổ nguyên liệu mua/dùng cho mọi thứ, ba thứ cố ý xuống thấp để máy nhắc;
--   * đối soát (tiền đầu két, đếm két, ngày đã đối soát) cho các ngày cũ, trừ vài ngày cố ý để chưa đối soát.
-- Chạy lần hai: đã có hoá đơn nào thì bỏ qua cả bộ (không nhân đôi).

-- Món lẻ chỉ nhận tuỳ chọn thuộc nhóm của chính nó (sc_mon chỉ lọc giúp combo).
CREATE FUNCTION pg_temp.thu_mon(p_don bigint, p_mon text, p_so integer, p_tc text[]) RETURNS bigint
LANGUAGE plpgsql AS $f$
DECLARE tc text[];
BEGIN
  IF EXISTS (SELECT 1 FROM menu_combo WHERE name = p_mon) THEN
    RETURN pg_temp.sc_mon(p_don, p_mon, p_so, p_tc);
  END IF;
  SELECT coalesce(array_agg(o.name ORDER BY o.id), '{}') INTO tc
  FROM menu_option o JOIN menu_item_option_group ig ON ig.option_group_id = o.option_group_id
  JOIN menu_item i ON i.id = ig.menu_item_id
  WHERE i.name = p_mon AND o.name = ANY (p_tc);
  RETURN pg_temp.sc_mon_le(p_don, p_mon, p_so, tc);
END $f$;

BEGIN;
SET LOCAL ROLE shop_app;
DO $thu$
DECLARE
  tz text := current_setting('TimeZone');
  hom_nay date := (now() AT TIME ZONE current_setting('TimeZone'))::date;
  dau date;
  d date;
  i integer;
  k integer;
  n integer;
  so_ngay integer;
  s bigint;
  o bigint;
  t bigint;
  f bigint;
  c bigint;
  due bigint;
  tien_mat bigint;
  luc timestamptz;
  ban_cuoi integer;
  quay bigint := pg_temp.sc_nguoi('Người đứng quầy');
  mon text[] := ARRAY['Đầy đủ trứng tái', 'Đầy đủ trứng chín', 'Suất trứng tái', 'Suất giò',
                      'Bánh cuốn', 'Suất trứng vàng', 'Đầy đủ trứng vàng', 'Bánh trứng chín'];
  nhan text[] := ARRAY['Thịt', 'Thịt + mộc nhĩ', 'Mộc nhĩ'];
  luong text[] := ARRAY['Thường', 'Thường', 'Nhiều nhân'];
  it record;
  u numeric;
  ton numeric;
  mua_cuoi numeric;
BEGIN
  IF EXISTS (SELECT 1 FROM bill) THEN
    RAISE NOTICE 'seed-ban-thu: đã có hoá đơn trong database — bỏ qua, không ghi gì';
    RETURN;
  END IF;
  IF quay IS NULL THEN
    RAISE EXCEPTION 'seed-ban-thu: thiếu người "Người đứng quầy" — chạy make setup trước';
  END IF;
  PERFORM setseed(0.408);
  dau := (date_trunc('month', hom_nay) - interval '1 month')::date;
  so_ngay := hom_nay - dau;
  SELECT count(*) INTO ban_cuoi FROM dining_table;

  FOR i IN 0..so_ngay LOOP
    d := dau + i;
    PERFORM pg_temp.sc_buoc('Người đứng quầy', 'dữ liệu bán thử máy dev T-408');

    -- Người đứng quầy vào ca cả buổi (đếm đơn ghi ở quầy theo ca).
    INSERT INTO counter_duty (person_id, started_at, ended_at)
    VALUES (quay, (d + time '05:30') AT TIME ZONE tz,
            CASE WHEN d < hom_nay THEN (d + time '11:30') AT TIME ZONE tz END);

    -- Phiên bàn đã đóng: số phiên đổi theo ngày trong tuần và một chút ngẫu nhiên.
    n := 6 + (extract(isodow FROM d)::integer % 4) * 2 + floor(random() * 4)::integer;
    FOR k IN 1..n LOOP
      luc := (d + time '06:00' + (k * 17 + floor(random() * 10)::integer) * interval '1 minute') AT TIME ZONE tz;
      IF d = hom_nay AND luc > now() - interval '20 minutes' THEN EXIT; END IF;
      t := pg_temp.sc_ban(((k - 1) % (ban_cuoi - 2) + 3)::text);
      INSERT INTO table_session (status, created_at) VALUES ('open', luc) RETURNING id INTO s;
      INSERT INTO table_session_member (table_session_id, dining_table_id, created_at) VALUES (s, t, luc);
      IF k % 3 = 0 THEN
        o := pg_temp.sc_don('qr_table', s, t, luc);
        PERFORM pg_temp.thu_mon(o, mon[1 + (k + i) % 8], 1 + (k % 2), ARRAY[nhan[1 + k % 3], luong[1 + (k + i) % 3], 'Ít rau']);
        UPDATE sales_order SET status = 'pending_confirmation' WHERE id = o;
      ELSE
        o := pg_temp.sc_don('staff_pos', s, t, luc);
        PERFORM pg_temp.thu_mon(o, mon[1 + (k + i) % 8], 1 + (k % 3), ARRAY[nhan[1 + k % 3], luong[1 + (k + i) % 3], 'Ít rau']);
      END IF;
      UPDATE sales_order SET status = 'confirmed' WHERE id = o;
      PERFORM pg_temp.sc_no(o, luc + interval '2 minutes');
      UPDATE table_session SET status = 'serving' WHERE id = s;
      PERFORM pg_temp.sc_me(ARRAY[o], luc + interval '10 minutes');
      PERFORM pg_temp.sc_ra(o);
      UPDATE table_session SET status = 'awaiting_payment' WHERE id = s;
      due := pg_temp.sc_tong_phien(s);
      tien_mat := CASE WHEN k % 2 = 0 THEN due ELSE 0 END;
      INSERT INTO bill (table_session_id, due_vnd, cash_vnd, transfer_vnd, booked_at, sale_date)
      VALUES (s, due, tien_mat, due - tien_mat, luc + interval '15 minutes',
              ((luc + interval '15 minutes') AT TIME ZONE 'Asia/Ho_Chi_Minh')::date);
      UPDATE table_session SET status = 'closed' WHERE id = s;
      UPDATE table_session_member SET session_closed = true, cleaned_at = luc + interval '18 minutes'
       WHERE table_session_id = s;
    END LOOP;

    -- Đơn lẻ: giao tận nơi, đến lấy, đặt trước qua điện thoại.
    n := 1 + floor(random() * 4)::integer + CASE WHEN extract(isodow FROM d) IN (6, 7) THEN 2 ELSE 0 END;
    FOR k IN 1..n + 4 LOOP
      luc := (d + time '06:20' + (k * 23 + floor(random() * 15)::integer) * interval '1 minute') AT TIME ZONE tz;
      IF d = hom_nay AND luc > now() - interval '20 minutes' THEN EXIT; END IF;
      IF k <= n THEN
        INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, delivery_address,
                                 submission_code, created_at)
        VALUES ('delivery', 'new', 'door_delivery', '09000004' || lpad((k % 100)::text, 2, '0'),
                k || ' phố Thử (thử)', gen_random_uuid()::text, luc) RETURNING id INTO o;
        PERFORM pg_temp.thu_mon(o, mon[1 + (k + i + 2) % 8], 1 + (k % 2), ARRAY[nhan[1 + (k + 1) % 3], 'Thường', 'Ít rau']);
        UPDATE sales_order SET status = 'pending_confirmation' WHERE id = o;
      ELSIF k <= n + 2 + (i % 2) THEN
        INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at,
                                 submission_code, created_at)
        VALUES ('pickup', 'new', 'shop_pickup', '09000005' || lpad((k % 100)::text, 2, '0'),
                luc + interval '30 minutes', gen_random_uuid()::text, luc) RETURNING id INTO o;
        PERFORM pg_temp.thu_mon(o, mon[1 + (k + i + 4) % 8], 1, ARRAY[nhan[1 + k % 3], 'Thường', 'Không rau']);
        UPDATE sales_order SET status = 'pending_confirmation' WHERE id = o;
      ELSE
        INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at,
                                 submission_code, created_at)
        VALUES ('phone_preorder', 'new', 'shop_pickup', '09000006' || lpad((k % 100)::text, 2, '0'),
                luc + interval '45 minutes', gen_random_uuid()::text, luc) RETURNING id INTO o;
        PERFORM pg_temp.thu_mon(o, mon[1 + (k + i + 1) % 8], 2, ARRAY[nhan[1 + k % 3], 'Nhiều nhân', 'Ít rau']);
      END IF;
      UPDATE sales_order SET status = 'confirmed' WHERE id = o;
      PERFORM pg_temp.sc_no(o, luc + interval '2 minutes');
      PERFORM pg_temp.sc_me(ARRAY[o], luc + interval '12 minutes');
      PERFORM pg_temp.sc_ra(o);
      due := pg_temp.sc_tong(o);
      INSERT INTO bill (sales_order_id, due_vnd, cash_vnd, transfer_vnd, booked_at, sale_date)
      VALUES (o, due, 0, due, luc + interval '15 minutes',
              ((luc + interval '15 minutes') AT TIME ZONE 'Asia/Ho_Chi_Minh')::date);
    END LOOP;

    -- Số tối thiểu: cố ý bỏ trống hai ngày trước hôm nay (R5 nhắc).
    IF d NOT IN (hom_nay - 2, hom_nay - 9) THEN
      INSERT INTO daily_minimum (sale_date, minimum_banh, minimum_workers)
      VALUES (d, 160 + (extract(isodow FROM d)::integer % 3) * 20, 4);
    END IF;
    -- Số người POS khai: thiếu người ở vài ngày, kể cả hôm nay (R4, Còn thiếu gì → người).
    IF d NOT IN (hom_nay - 5) THEN
      INSERT INTO workers_present_declaration (sale_date, worker_count, created_at)
      VALUES (d, CASE WHEN d IN (hom_nay, hom_nay - 3, hom_nay - 11) THEN 3 ELSE 4 END,
              LEAST((d + time '06:05') AT TIME ZONE tz, now()));
    END IF;
    -- Ngày công của bốn người làm (một người nghỉ ở ngày khai thiếu).
    INSERT INTO attendance_day (worker_person_id, work_date)
    SELECT p.id, d FROM person p
     WHERE p.display_name IN ('Người đứng quầy', 'Người tráng bánh', 'Người gấp bánh', 'Người canh & dọn')
       AND NOT (d IN (hom_nay, hom_nay - 3, hom_nay - 11) AND p.display_name = 'Người canh & dọn')
    ON CONFLICT DO NOTHING;
  END LOOP;

  -- Hôm nay: hai bàn còn đang ăn, món đã nổ xuống trạm nhưng chưa ra (Còn thiếu, Khách đang được phục vụ).
  PERFORM pg_temp.sc_buoc('Người đứng quầy', 'dữ liệu bán thử máy dev T-408 — bàn đang ăn');
  FOR k IN 1..2 LOOP
    luc := now() - (k * 6) * interval '1 minute';
    t := pg_temp.sc_ban(k::text);
    INSERT INTO table_session (status, created_at) VALUES ('open', luc) RETURNING id INTO s;
    INSERT INTO table_session_member (table_session_id, dining_table_id, created_at) VALUES (s, t, luc);
    o := pg_temp.sc_don('staff_pos', s, t, luc);
    PERFORM pg_temp.thu_mon(o, mon[k], 2, ARRAY['Thịt', 'Thường', 'Ít rau']);
    UPDATE sales_order SET status = 'confirmed' WHERE id = o;
    PERFORM pg_temp.sc_no(o, luc + interval '1 minute');
    UPDATE table_session SET status = 'serving' WHERE id = s;
  END LOOP;

  -- Sổ nguyên liệu: mỗi thứ dùng đều mỗi ngày, mua mỗi năm ngày; ba thứ cố ý xuống thấp để máy nhắc.
  FOR it IN SELECT id, name FROM supply_item WHERE deleted_at IS NULL ORDER BY id LOOP
    u := 1 + it.id % 5;
    FOR i IN 0..so_ngay LOOP
      d := dau + i;
      IF i % 5 = 0 THEN
        INSERT INTO supply_day_entry (supply_item_id, entry_date, kind_code, entered_measure)
        VALUES (it.id, d, 'purchased', CASE WHEN i = 0 THEN 8 * u ELSE 5 * u END)
        ON CONFLICT DO NOTHING;
      END IF;
      IF d < hom_nay THEN
        INSERT INTO supply_day_entry (supply_item_id, entry_date, kind_code, entered_measure)
        VALUES (it.id, d, 'used', u) ON CONFLICT DO NOTHING;
      END IF;
    END LOOP;
    SELECT coalesce(sum(entered_measure) FILTER (WHERE kind_code = 'purchased'), 0)
         - coalesce(sum(entered_measure) FILTER (WHERE kind_code = 'used'), 0)
      INTO ton FROM supply_day_entry WHERE supply_item_id = it.id;
    SELECT entered_measure INTO mua_cuoi FROM supply_day_entry
     WHERE supply_item_id = it.id AND kind_code = 'purchased' ORDER BY entry_date DESC LIMIT 1;
    -- Hôm nay dùng: thứ thường giữ tồn trên mức nhắc; Trứng, Nhân thịt, Bột bánh cuốn xuống dưới mức nhắc.
    IF it.name IN ('Trứng', 'Nhân thịt', 'Bột bánh cuốn') THEN
      u := greatest(ton - 0.1 * mua_cuoi, 0);
    ELSE
      u := least(u, greatest(ton - 0.5 * mua_cuoi, 0));
    END IF;
    INSERT INTO supply_day_entry (supply_item_id, entry_date, kind_code, entered_measure)
    VALUES (it.id, hom_nay, 'used', u) ON CONFLICT DO NOTHING;
  END LOOP;

  -- Đối soát các ngày cũ; để chưa đối soát hôm nay, hôm qua và hai ngày rải trong tháng (R6, Đối soát).
  FOR i IN 0..so_ngay LOOP
    d := dau + i;
    CONTINUE WHEN d >= hom_nay - 1 OR d IN (hom_nay - 4, hom_nay - 12);
    PERFORM pg_temp.sc_buoc('Chủ quán (dev)', 'dữ liệu bán thử máy dev T-408 — đối soát');
    INSERT INTO opening_float (sale_date) VALUES (d) RETURNING id INTO f;
    INSERT INTO opening_float_line (opening_float_id, denomination_vnd, amount_vnd)
    VALUES (f, 10000, 200000), (f, 5000, 100000);
    SELECT coalesce(sum(cash_vnd), 0) INTO tien_mat FROM bill WHERE sale_date = d;
    INSERT INTO cash_count (sale_date) VALUES (d) RETURNING id INTO c;
    INSERT INTO cash_count_line (cash_count_id, denomination_vnd, amount_vnd)
    VALUES (c, 10000, 200000), (c, 5000, 100000);
    IF tien_mat > 0 THEN
      INSERT INTO cash_count_line (cash_count_id, denomination_vnd, amount_vnd) VALUES (c, 1000, tien_mat);
    END IF;
    INSERT INTO reconciled_day (sale_date) VALUES (d);
  END LOOP;

  RAISE NOTICE 'seed-ban-thu: % hoá đơn, % đơn, % ngày đã đối soát, từ % tới %',
    (SELECT count(*) FROM bill), (SELECT count(*) FROM sales_order), (SELECT count(*) FROM reconciled_day), dau, hom_nay;
END $thu$;
COMMIT;
RESET ROLE;
