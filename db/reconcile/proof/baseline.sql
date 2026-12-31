-- Ngày bán mẫu ĐÚNG của bộ chứng minh (P2-11, docs/product/2-db/09-doi-chieu-bat-bien.md §3).
-- scripts/db-check.sh chạy file này trên dữ liệu mồi, trong một giao dịch không bao giờ COMMIT, rồi
-- chạy cả bộ đối chiếu: mọi câu phải ra 0 dòng — một câu xanh vì chưa có đơn nào không chứng minh
-- nó không đỏ nhầm. Mỗi file lỗi bên cạnh cài MỘT chỗ sai lên trên ngày này.
--
-- Các hàm pg_temp.bc_* ĐỨNG THAY những cửa mà pha 3 sẽ viết (tạo lượt gọi, nổ đơn, bấm mẻ, đóng
-- phiên) — chúng không phải các cửa ấy và không quyết luật nào mới; thứ tự trạng thái theo
-- 05-vong-doi.md §5, phép tính giá theo db/seed/seed.pl --price-cases. Ngày bán là NGÀY MAI của
-- múi giờ kết nối, để mọi mốc của ngày đứng sau lúc dựng dữ liệu mồi. Mọi lần sửa khai lý do, nên
-- mỗi lần chuyển trạng thái để lại vết (I-016 có dữ liệu thật để đọc).

-- Mốc hh:mm của ngày bán mẫu (d = 0) hay ngày sau nó (d = 1), theo múi giờ của kết nối (QD-32).
CREATE FUNCTION pg_temp.bc_luc(p_gio text, p_d integer DEFAULT 0) RETURNS timestamptz
LANGUAGE sql STABLE AS $f$
  SELECT ((now() AT TIME ZONE current_setting('TimeZone'))::date + 1 + p_d + p_gio::time)
         AT TIME ZONE current_setting('TimeZone')
$f$;
CREATE FUNCTION pg_temp.bc_ngay(p_d integer DEFAULT 0) RETURNS date LANGUAGE sql STABLE AS $f$
  SELECT (now() AT TIME ZONE current_setting('TimeZone'))::date + 1 + p_d
$f$;
CREATE FUNCTION pg_temp.bc_nguoi(p_ten text) RETURNS bigint LANGUAGE sql STABLE AS $f$
  SELECT id FROM person WHERE display_name = p_ten
$f$;
CREATE FUNCTION pg_temp.bc_ban(p_so text) RETURNS bigint LANGUAGE sql STABLE AS $f$
  SELECT id FROM dining_table WHERE label = p_so
$f$;

-- Lỗi cài cần một lần đổi KHÔNG vết: từ T-138 (chế độ nghiêm, ADR-092) database từ chối lần sửa không
-- khai lý do, nên lỗi cài tắt đúng các trigger vết của một bảng — dữ liệu mà một đường vượt database
-- (chủ lược đồ sửa tay) để lại, thứ bộ đối chiếu vẫn phải thấy. Lỗi cài bật lại ngay sau lần đổi lén:
-- QD-52 kêu khi một trigger vết còn tắt. ALTER TABLE không chạy khi bảng còn sự kiện ràng buộc hoãn,
-- nên chấm hết chúng trước (trạng thái lúc ấy phải đứng được, như lúc COMMIT).
CREATE FUNCTION pg_temp.bc_vet(p_bang text, p_bat boolean) RETURNS void LANGUAGE plpgsql AS $f$
DECLARE t text;
BEGIN
  SET CONSTRAINTS ALL IMMEDIATE;
  SET CONSTRAINTS ALL DEFERRED;
  FOR t IN SELECT tgname FROM pg_trigger
           WHERE tgrelid = p_bang::regclass AND NOT tgisinternal
             AND tgfoid IN ('record_revision_capture'::regproc, 'record_revision_capture_added_line'::regproc)
  LOOP
    EXECUTE format('ALTER TABLE %I %s TRIGGER %I', p_bang, CASE WHEN p_bat THEN 'ENABLE' ELSE 'DISABLE' END, t);
  END LOOP;
END $f$;

-- Giá một suất (shop-facts §4.6 luật 1 · 5), NULL khi tổ hợp không hợp lệ (luật 3).
CREATE FUNCTION pg_temp.bc_gia(it bigint, sel bigint[]) RETURNS bigint LANGUAGE plpgsql AS $f$
DECLARE bad int; base bigint; n_fill bigint; sur bigint;
BEGIN
  SELECT count(*) INTO bad FROM menu_option o
   WHERE o.id = ANY (sel)
     AND (NOT EXISTS (SELECT 1 FROM menu_item_option_group m
                       WHERE m.menu_item_id = it AND m.option_group_id = o.option_group_id)
          OR (EXISTS (SELECT 1 FROM option_group_prerequisite p WHERE p.option_group_id = o.option_group_id)
              AND NOT EXISTS (SELECT 1 FROM option_group_prerequisite p
                               WHERE p.option_group_id = o.option_group_id AND p.menu_option_id = ANY (sel))));
  IF bad > 0 THEN RETURN NULL; END IF;
  SELECT sum(mic.quantity * c.base_price_vnd), coalesce(sum(mic.quantity) FILTER (WHERE c.takes_filling), 0)
    INTO base, n_fill
    FROM menu_item_component mic JOIN menu_component c ON c.id = mic.menu_component_id
   WHERE mic.menu_item_id = it;
  SELECT coalesce(sum(surcharge_vnd), 0) INTO sur FROM menu_option WHERE id = ANY (sel);
  RETURN base + n_fill * sur;
END $f$;

-- Tạo một đơn (lượt gọi) với dấu lần gửi mới. Kênh gắn bàn: phiên + bàn (+ mã QR hiện hành).
CREATE FUNCTION pg_temp.bc_don(p_kenh text, p_phien bigint, p_ban bigint, p_luc timestamptz)
RETURNS bigint LANGUAGE plpgsql AS $f$
DECLARE o bigint;
BEGIN
  INSERT INTO sales_order (channel_code, status, table_session_id, dining_table_id, qr_code_id,
                           submission_code, created_at)
  VALUES (p_kenh, 'new', p_phien, p_ban,
          CASE WHEN p_kenh = 'qr_table' THEN
            (SELECT id FROM qr_code WHERE dining_table_id = p_ban AND replaced_at IS NULL) END,
          gen_random_uuid()::text, p_luc)
  RETURNING id INTO o;
  RETURN o;
END $f$;

-- Gọi một món: dòng đơn + ảnh chụp thành phần và tuỳ chọn, giá và mốc khoá tại lúc gọi (I-009).
CREATE FUNCTION pg_temp.bc_mon(p_don bigint, p_mon text, p_so integer, p_tc text[])
RETURNS bigint LANGUAGE plpgsql AS $f$
DECLARE it bigint; cb bigint; combo_price bigint; part record; child_sel bigint[];
        sel bigint[]; price bigint; n integer; l bigint; root bigint;
        luc timestamptz := (SELECT created_at FROM sales_order WHERE id = p_don);
BEGIN
  SELECT id, price_vnd INTO cb, combo_price FROM menu_combo WHERE name = p_mon;
  SELECT coalesce(array_agg(id), '{}') INTO sel FROM menu_option WHERE name = ANY (p_tc);
  IF cb IS NOT NULL THEN
    INSERT INTO order_line (sales_order_id, quantity, menu_combo_id, item_name, unit_price_vnd, priced_at, created_at)
    VALUES (p_don, p_so, cb, p_mon, combo_price, luc, luc) RETURNING id INTO root;
    FOR part IN SELECT x.id, x.menu_item_id, x.quantity, i.name FROM menu_combo_item x
      JOIN menu_item i ON i.id = x.menu_item_id WHERE x.menu_combo_id = cb ORDER BY x.id LOOP
      SELECT coalesce(array_agg(o.id), '{}') INTO child_sel FROM menu_option o
        JOIN menu_item_option_group g ON g.option_group_id = o.option_group_id
        WHERE g.menu_item_id = part.menu_item_id AND o.id = ANY(sel);
      IF pg_temp.bc_gia(part.menu_item_id, child_sel) IS NULL THEN
        RAISE EXCEPTION 'ngày mẫu: tổ hợp combo không hợp lệ % %', p_mon, p_tc;
      END IF;
      SELECT coalesce(sum(surcharge_vnd), 0) INTO price FROM menu_combo_item_option_surcharge
        WHERE menu_combo_item_id = part.id AND menu_option_id = ANY(child_sel);
      SELECT count(*) INTO n FROM menu_item_component WHERE menu_item_id = part.menu_item_id;
      INSERT INTO order_line (sales_order_id, quantity, menu_item_id, parent_order_line_id,
        item_name, unit_price_vnd, component_count, priced_at, created_at)
      VALUES (p_don, p_so * part.quantity, part.menu_item_id, root, part.name, price, n, luc, luc) RETURNING id INTO l;
      INSERT INTO order_line_component (order_line_id, position, line_component_count, menu_component_id,
        component_name, quantity, takes_filling, base_price_vnd)
      SELECT l, row_number() OVER (ORDER BY ic.id), n, ic.menu_component_id, mc.name, ic.quantity,
        mc.takes_filling, mc.base_price_vnd FROM menu_item_component ic
        JOIN menu_component mc ON mc.id = ic.menu_component_id WHERE ic.menu_item_id = part.menu_item_id;
      INSERT INTO order_line_option (order_line_id, menu_option_id, option_group_name, option_name, surcharge_vnd)
      SELECT l, o.id, g.name, o.name, coalesce(s.surcharge_vnd, 0) FROM menu_option o
        JOIN option_group g ON g.id = o.option_group_id
        LEFT JOIN menu_combo_item_option_surcharge s ON s.menu_combo_item_id = part.id AND s.menu_option_id = o.id
        WHERE o.id = ANY(child_sel);
    END LOOP;
    RETURN root;
  END IF;
  SELECT id INTO STRICT it FROM menu_item WHERE name = p_mon;
  price := pg_temp.bc_gia(it, sel);
  IF price IS NULL THEN RAISE EXCEPTION 'ngày mẫu: tổ hợp không hợp lệ % %', p_mon, p_tc; END IF;
  SELECT count(*) INTO n FROM menu_item_component WHERE menu_item_id = it;
  INSERT INTO order_line (sales_order_id, quantity, menu_item_id, item_name, unit_price_vnd,
                          component_count, priced_at, created_at)
  VALUES (p_don, p_so, it, p_mon, price, n, luc, luc) RETURNING id INTO l;
  INSERT INTO order_line_component (order_line_id, position, line_component_count, menu_component_id,
                                    component_name, quantity, takes_filling, base_price_vnd)
  SELECT l, row_number() OVER (ORDER BY ic.id), n, ic.menu_component_id, mc.name, ic.quantity,
         mc.takes_filling, mc.base_price_vnd
  FROM menu_item_component ic JOIN menu_component mc ON mc.id = ic.menu_component_id
  WHERE ic.menu_item_id = it;
  INSERT INTO order_line_option (order_line_id, menu_option_id, option_group_name, option_name, surcharge_vnd)
  SELECT l, o.id, g.name, o.name, o.surcharge_vnd
  FROM menu_option o JOIN option_group g ON g.id = o.option_group_id WHERE o.id = ANY (sel);
  RETURN l;
END $f$;

-- Đã xác nhận → Đang thực hiện, và mọi việc trạm của đơn, cùng giao dịch (I-004).
CREATE FUNCTION pg_temp.bc_no(p_don bigint) RETURNS void LANGUAGE plpgsql AS $f$
BEGIN
  UPDATE sales_order SET status = 'in_progress' WHERE id = p_don;
  INSERT INTO station_job (sales_order_id, order_line_id, order_line_component_id, station_code,
                           line_quantity, component_quantity, position)
  SELECT p_don, l.id, c.id, s.station_code, l.quantity, c.quantity, g.p
  FROM order_line l
  JOIN order_line_component c ON c.order_line_id = l.id
  JOIN menu_component_station s ON s.menu_component_id = c.menu_component_id
  CROSS JOIN LATERAL generate_series(1, l.quantity * c.quantity) AS g(p)
  WHERE l.sales_order_id = p_don;
  INSERT INTO station_job (sales_order_id, station_code, position) VALUES (p_don, 'canh', 1);
END $f$;

-- Một mẻ làm ra đúng các đơn vị đã nêu (quầy bấm "đã làm xong").
CREATE FUNCTION pg_temp.bc_me(p_viec bigint[]) RETURNS bigint LANGUAGE plpgsql AS $f$
DECLARE b bigint;
BEGIN
  INSERT INTO production_batch DEFAULT VALUES RETURNING id INTO b;
  INSERT INTO production_batch_item (production_batch_id, made_for_station_job_id, station_job_id)
  SELECT b, id, id FROM station_job WHERE id = ANY (p_viec);
  UPDATE station_job SET status = 'made' WHERE id = ANY (p_viec);
  RETURN b;
END $f$;

-- Làm hết việc còn chờ của một đơn trong một mẻ, rồi bưng ra bàn mọi thứ đã làm.
CREATE FUNCTION pg_temp.bc_lam_het(p_don bigint) RETURNS void LANGUAGE plpgsql AS $f$
BEGIN
  PERFORM pg_temp.bc_me(ARRAY(SELECT id FROM station_job WHERE sales_order_id = p_don AND status = 'pending'));
  UPDATE station_job SET status = 'served' WHERE sales_order_id = p_don AND status = 'made';
END $f$;

-- Tổng các dòng của một đơn / của một phiên (đơn chưa huỷ).
CREATE FUNCTION pg_temp.bc_tong(p_don bigint) RETURNS bigint LANGUAGE sql STABLE AS $f$
  SELECT coalesce(sum(line_total_vnd), 0) FROM order_line WHERE sales_order_id = p_don
$f$;
CREATE FUNCTION pg_temp.bc_tong_phien(p_phien bigint) RETURNS bigint LANGUAGE sql STABLE AS $f$
  SELECT coalesce(sum(l.line_total_vnd), 0) FROM order_line l JOIN sales_order o ON o.id = l.sales_order_id
  WHERE o.table_session_id = p_phien AND o.status <> 'cancelled'
$f$;

-- Mở phiên cho một hay nhiều bàn (ghép bàn: một phiên nhiều bàn).
CREATE FUNCTION pg_temp.bc_phien(p_ban bigint[]) RETURNS bigint LANGUAGE plpgsql AS $f$
DECLARE s bigint;
BEGIN
  INSERT INTO table_session (status) VALUES ('open') RETURNING id INTO s;
  INSERT INTO table_session_member (table_session_id, dining_table_id) SELECT s, unnest(p_ban);
  RETURN s;
END $f$;

-- Tính tiền và đóng phiên, cùng giao dịch (I-017): hoá đơn + phiên + mọi bàn của phiên.
CREATE FUNCTION pg_temp.bc_dong(p_phien bigint, p_luc timestamptz, p_mat bigint, p_ck bigint,
                                p_no bigint DEFAULT 0, p_nguoi_no text DEFAULT NULL)
RETURNS bigint LANGUAGE plpgsql AS $f$
DECLARE b bigint;
BEGIN
  UPDATE table_session SET status = 'awaiting_payment' WHERE id = p_phien;
  INSERT INTO bill (table_session_id, due_vnd, cash_vnd, transfer_vnd, debt_vnd, debtor_name,
                    booked_at, sale_date)
  VALUES (p_phien, pg_temp.bc_tong_phien(p_phien), p_mat, p_ck, p_no, p_nguoi_no, p_luc,
          (p_luc AT TIME ZONE current_setting('TimeZone'))::date)
  RETURNING id INTO b;
  UPDATE table_session SET status = 'closed' WHERE id = p_phien;
  UPDATE table_session_member SET session_closed = true WHERE table_session_id = p_phien;
  RETURN b;
END $f$;

CREATE TEMP TABLE bc (ten text PRIMARY KEY, id bigint NOT NULL);

DO $$
DECLARE a bigint := pg_temp.bc_nguoi('Người đứng quầy');
        chu bigint := pg_temp.bc_nguoi('Chủ quán');
        giao bigint := pg_temp.bc_nguoi('Người gấp bánh');
        s bigint; s2 bigint; s7 bigint; s8 bigint; o bigint; o2 bigint; o7 bigint; o8 bigint;
        b bigint; p bigint; r bigint; due bigint; f bigint; it bigint; v_cho bigint; v_nhan bigint;
BEGIN
  PERFORM set_config('shop.revision_reason', 'ngày bán mẫu của bộ chứng minh P2-11', true);

  -- Chủ quán đổi mã QR của bàn 2 trước giờ mở cửa (U-062); mã cũ hết hiện hành ngay.
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  PERFORM qr_code_issue(pg_temp.bc_ban('2'));

  -- Người đứng quầy vào ca cả buổi, khai tiền đầu két (I-021: một con số, ngoài tiền đã thu).
  PERFORM set_config('shop.actor_person_id', a::text, true);
  INSERT INTO counter_duty (person_id, started_at, ended_at)
  VALUES (a, pg_temp.bc_luc('05:30'), pg_temp.bc_luc('11:30')),
         (a, pg_temp.bc_luc('06:00', 1), pg_temp.bc_luc('07:00', 1));
  INSERT INTO opening_float (sale_date) VALUES (pg_temp.bc_ngay()) RETURNING id INTO f;
  INSERT INTO opening_float_line (opening_float_id, denomination_vnd, amount_vnd)
  VALUES (f, 10000, 200000), (f, 5000, 100000);

  -- Bàn 5: QR gọi → quầy duyệt → nổ; quầy gọi thêm hộ; làm, bưng, tính tiền chia hai phương thức.
  s := pg_temp.bc_phien(ARRAY[pg_temp.bc_ban('5')]);
  o := pg_temp.bc_don('qr_table', s, pg_temp.bc_ban('5'), pg_temp.bc_luc('07:00'));
  PERFORM pg_temp.bc_mon(o, 'Đầy đủ trứng chín', 2, ARRAY['Thịt', 'Thường']);
  UPDATE sales_order SET status = 'pending_confirmation' WHERE id = o;
  UPDATE sales_order SET status = 'confirmed' WHERE id = o;
  PERFORM pg_temp.bc_no(o);
  UPDATE table_session SET status = 'serving' WHERE id = s;
  o2 := pg_temp.bc_don('staff_pos', s, pg_temp.bc_ban('5'), pg_temp.bc_luc('07:10'));
  PERFORM pg_temp.bc_mon(o2, 'Giò bán rời', 1, ARRAY[]::text[]);
  UPDATE sales_order SET status = 'confirmed' WHERE id = o2;
  PERFORM pg_temp.bc_no(o2);
  PERFORM pg_temp.bc_lam_het(o); PERFORM pg_temp.bc_lam_het(o2);
  UPDATE sales_order SET status = 'completed' WHERE id IN (o, o2);
  due := pg_temp.bc_tong_phien(s);
  b := pg_temp.bc_dong(s, pg_temp.bc_luc('07:40'), 20000, due - 20000);
  UPDATE table_session_member SET cleaned_at = pg_temp.bc_luc('07:45') WHERE table_session_id = s;
  INSERT INTO bc VALUES ('phien_5', s), ('don_5_qr', o), ('don_5_pos', o2), ('hoa_don_5', b);

  -- Bàn 3 + 4 ghép một phiên; mỗi bàn gọi một lượt; khách không đủ tiền ⇒ quán cho nợ (I-005).
  s2 := pg_temp.bc_phien(ARRAY[pg_temp.bc_ban('3'), pg_temp.bc_ban('4')]);
  o := pg_temp.bc_don('qr_table', s2, pg_temp.bc_ban('3'), pg_temp.bc_luc('08:00'));
  PERFORM pg_temp.bc_mon(o, 'Suất trứng tái', 1, ARRAY['Chay']);
  UPDATE sales_order SET status = 'pending_confirmation' WHERE id = o;
  UPDATE sales_order SET status = 'confirmed' WHERE id = o;
  PERFORM pg_temp.bc_no(o);
  UPDATE table_session SET status = 'serving' WHERE id = s2;
  o2 := pg_temp.bc_don('staff_pos', s2, pg_temp.bc_ban('4'), pg_temp.bc_luc('08:05'));
  PERFORM pg_temp.bc_mon(o2, 'Bánh cuốn', 2, ARRAY['Thịt + mộc nhĩ', 'Nhiều nhân']);
  UPDATE sales_order SET status = 'confirmed' WHERE id = o2;
  PERFORM pg_temp.bc_no(o2);
  PERFORM pg_temp.bc_lam_het(o); PERFORM pg_temp.bc_lam_het(o2);
  UPDATE sales_order SET status = 'completed' WHERE id IN (o, o2);
  due := pg_temp.bc_tong_phien(s2);
  b := pg_temp.bc_dong(s2, pg_temp.bc_luc('08:40'), 10000, 0, due - 10000, 'Anh Tư xóm trên');
  UPDATE table_session_member SET cleaned_at = pg_temp.bc_luc('08:45') WHERE table_session_id = s2;
  -- Sáng hôm sau khách trả nợ bằng chuyển khoản (YC-02 · YC-10: mốc riêng, không phải lần bán mới).
  INSERT INTO debt_collection (bill_id, debt_vnd, transfer_vnd, booked_at, sale_date)
  VALUES (b, due - 10000, due - 10000, pg_temp.bc_luc('06:30', 1), pg_temp.bc_ngay(1));
  INSERT INTO bc VALUES ('phien_ghep', s2), ('don_ghep_3', o), ('don_ghep_4', o2), ('hoa_don_no', b);

  -- Bàn 7 và bàn 8 cùng gọi suất trứng tái nhân thịt; mẻ làm quả trứng của bàn 7 thì bàn 7 huỷ đơn;
  -- quầy chuyển quả trứng đã làm sang bàn 8 đang chờ đúng thứ ấy (U-033, I-004 tầng 4).
  s7 := pg_temp.bc_phien(ARRAY[pg_temp.bc_ban('7')]);
  s8 := pg_temp.bc_phien(ARRAY[pg_temp.bc_ban('8')]);
  o7 := pg_temp.bc_don('staff_pos', s7, pg_temp.bc_ban('7'), pg_temp.bc_luc('09:00'));
  PERFORM pg_temp.bc_mon(o7, 'Suất trứng tái', 1, ARRAY['Thịt', 'Thường']);
  o8 := pg_temp.bc_don('staff_pos', s8, pg_temp.bc_ban('8'), pg_temp.bc_luc('09:01'));
  PERFORM pg_temp.bc_mon(o8, 'Suất trứng tái', 1, ARRAY['Thịt', 'Thường']);
  UPDATE sales_order SET status = 'confirmed' WHERE id IN (o7, o8);
  PERFORM pg_temp.bc_no(o7); PERFORM pg_temp.bc_no(o8);
  UPDATE table_session SET status = 'serving' WHERE id IN (s7, s8);
  SELECT j.id INTO v_cho FROM station_job j JOIN order_line_component c ON c.id = j.order_line_component_id
   WHERE j.sales_order_id = o7 AND j.station_code = 'trang_banh' AND c.component_name = 'Trứng tái';
  SELECT j.id INTO v_nhan FROM station_job j JOIN order_line_component c ON c.id = j.order_line_component_id
   WHERE j.sales_order_id = o8 AND j.station_code = 'trang_banh' AND c.component_name = 'Trứng tái';
  PERFORM pg_temp.bc_me(ARRAY[v_cho]);
  UPDATE sales_order SET status = 'cancelled' WHERE id = o7;
  SELECT id INTO it FROM production_batch_item WHERE station_job_id = v_cho;
  UPDATE production_batch_item SET station_job_id = v_nhan WHERE id = it;
  INSERT INTO station_job_transfer (production_batch_item_id, from_station_job_id, to_station_job_id)
  VALUES (it, v_cho, v_nhan);
  UPDATE station_job SET status = 'pending' WHERE id = v_cho;
  UPDATE station_job SET status = 'made' WHERE id = v_nhan;
  PERFORM pg_temp.bc_lam_het(o8);
  UPDATE sales_order SET status = 'completed' WHERE id = o8;
  PERFORM pg_temp.bc_dong(s7, pg_temp.bc_luc('09:30'), 0, 0);
  b := pg_temp.bc_dong(s8, pg_temp.bc_luc('09:35'), pg_temp.bc_tong_phien(s8), 0);
  UPDATE table_session_member SET cleaned_at = pg_temp.bc_luc('09:40') WHERE table_session_id IN (s7, s8);
  INSERT INTO bc VALUES ('phien_7', s7), ('phien_8', s8), ('don_7_huy', o7), ('don_8', o8),
                        ('viec_cho', v_cho), ('viec_nhan', v_nhan), ('hoa_don_8', b);

  -- Đơn giao tận nơi, khách chuyển khoản trả trước đủ; người đi giao bấm đã giao + đã thu (U-057).
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, delivery_address,
                           submission_code, created_at)
  VALUES ('delivery', 'new', 'door_delivery', '0900000009', '9 Hàng Bạc', gen_random_uuid()::text,
          pg_temp.bc_luc('08:30')) RETURNING id INTO o;
  PERFORM pg_temp.bc_mon(o, 'Đầy đủ trứng vàng', 2, ARRAY['Chay']);
  due := pg_temp.bc_tong(o);
  INSERT INTO prepayment (sales_order_id, transfer_vnd, booked_at, sale_date)
  VALUES (o, due, pg_temp.bc_luc('08:31'), pg_temp.bc_ngay()) RETURNING id INTO p;
  UPDATE sales_order SET status = 'pending_confirmation' WHERE id = o;
  UPDATE sales_order SET status = 'confirmed' WHERE id = o;
  PERFORM pg_temp.bc_no(o);
  PERFORM pg_temp.bc_lam_het(o);
  UPDATE sales_order SET status = 'delivering' WHERE id = o;
  UPDATE sales_order SET status = 'completed' WHERE id = o;
  INSERT INTO bill (sales_order_id, due_vnd, prepaid_transfer_vnd, person_id, booked_at, sale_date)
  VALUES (o, due, due, giao, pg_temp.bc_luc('09:10'), pg_temp.bc_ngay()) RETURNING id INTO b;
  INSERT INTO prepayment_use (prepayment_id, sales_order_id, use_no, cash_before_vnd,
                              transfer_before_vnd, take_transfer_vnd, bill_id)
  VALUES (p, o, 1, 0, due, due, b);
  INSERT INTO bc VALUES ('don_giao', o), ('tra_truoc_giao', p), ('hoa_don_giao', b);

  -- Đơn tới lấy trả tiền mặt; sau đó quầy hoàn một phần bằng chuyển khoản — hoàn CHÉO (I-021).
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at,
                           submission_code, created_at)
  VALUES ('pickup', 'new', 'shop_pickup', '0900000010', pg_temp.bc_luc('09:30'),
          gen_random_uuid()::text, pg_temp.bc_luc('09:00')) RETURNING id INTO o;
  -- Fixture riêng của phép kiểm giá món lẻ; không tái tạo tên combo thật trong menu_item.
  INSERT INTO menu_item (name) VALUES ('test-proof Suất giò') RETURNING id INTO it;
  INSERT INTO menu_item_component (menu_item_id, menu_component_id, quantity)
  SELECT it, ic.menu_component_id, sum(x.quantity * ic.quantity)::integer
    FROM menu_combo c JOIN menu_combo_item x ON x.menu_combo_id = c.id
    JOIN menu_item_component ic ON ic.menu_item_id = x.menu_item_id
    WHERE c.name = 'Suất giò' GROUP BY ic.menu_component_id;
  INSERT INTO menu_item_option_group (menu_item_id, option_group_id)
  SELECT DISTINCT it, g.option_group_id FROM menu_combo c JOIN menu_combo_item x ON x.menu_combo_id = c.id
    JOIN menu_item_option_group g ON g.menu_item_id = x.menu_item_id WHERE c.name = 'Suất giò';
  PERFORM pg_temp.bc_mon(o, 'test-proof Suất giò', 1, ARRAY['Thịt']);
  UPDATE sales_order SET status = 'pending_confirmation' WHERE id = o;
  UPDATE sales_order SET status = 'confirmed' WHERE id = o;
  PERFORM pg_temp.bc_no(o);
  PERFORM pg_temp.bc_lam_het(o);
  UPDATE sales_order SET status = 'completed' WHERE id = o;
  INSERT INTO bill (sales_order_id, due_vnd, cash_vnd, booked_at, sale_date)
  VALUES (o, pg_temp.bc_tong(o), pg_temp.bc_tong(o), pg_temp.bc_luc('09:30'), pg_temp.bc_ngay())
  RETURNING id INTO b;
  INSERT INTO refund (bill_id, amount_vnd, method_code, source_method_code, reason, booked_at, sale_date)
  VALUES (b, 5000, 'transfer', 'cash', 'thiếu một chiếc giò, hoàn phần ấy', pg_temp.bc_luc('09:45'),
          pg_temp.bc_ngay()) RETURNING id INTO r;
  INSERT INTO bc VALUES ('don_lay', o), ('hoa_don_lay', b), ('hoan_lay', r);

  -- Đơn hotline khách tới lấy, trả trước tiền mặt; khách đổi ý ⇒ quầy huỷ và trả lại tiền trả trước.
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at,
                           submission_code, created_at)
  VALUES ('phone_preorder', 'new', 'shop_pickup', '0900000011', pg_temp.bc_luc('10:00'),
          gen_random_uuid()::text, pg_temp.bc_luc('09:15')) RETURNING id INTO o;
  PERFORM pg_temp.bc_mon(o, 'Bánh cuốn', 3, ARRAY['Chay']);
  due := pg_temp.bc_tong(o);
  INSERT INTO prepayment (sales_order_id, cash_vnd, booked_at, sale_date)
  VALUES (o, due, pg_temp.bc_luc('09:16'), pg_temp.bc_ngay()) RETURNING id INTO p;
  UPDATE sales_order SET status = 'confirmed' WHERE id = o;
  UPDATE sales_order SET status = 'cancelled' WHERE id = o;
  INSERT INTO refund (prepayment_id, amount_vnd, method_code, reason, booked_at, sale_date)
  VALUES (p, due, 'cash', 'khách đổi ý, tới quán ngồi ăn', pg_temp.bc_luc('09:20'), pg_temp.bc_ngay())
  RETURNING id INTO r;
  INSERT INTO prepayment_use (prepayment_id, sales_order_id, use_no, cash_before_vnd,
                              transfer_before_vnd, take_cash_vnd, refund_id)
  VALUES (p, o, 1, due, 0, due, r);
  INSERT INTO bc VALUES ('don_hotline', o), ('tra_truoc_hotline', p), ('tra_lai_hotline', r);

  -- Một khoản tạm ứng và một khoản thưởng lễ Tết (P2A-04): để phép từ chối qd21_so_am có dòng thật
  -- mà thử cột tiền của hai bảng ấy. Các khoản trừ két theo ngày khai; số đếm ở cuối file trừ cùng lượt.
  -- Người ghi khai thẳng trên dòng: không đổi người thao tác của ngày mẫu, các file lỗi cài đọc nó.
  -- T-140: khoản trừ theo ngày khai; mốc ghi của mẫu giữ nguyên.
  INSERT INTO staff_advance (worker_person_id, amount_vnd, paid_date, approver_person_id, person_id, created_at)
  VALUES (giao, 200000, pg_temp.bc_ngay(), chu, chu, pg_temp.bc_luc('10:50'));
  INSERT INTO holiday_bonus (worker_person_id, amount_vnd, paid_date, person_id, created_at)
  VALUES (giao, 100000, pg_temp.bc_ngay(), chu, pg_temp.bc_luc('10:51'));
  -- P2A-05: một khoản két và một khoản tiền riêng; đủ dòng thật cho qd21_so_am.
  -- Ghi hôm sau nhưng trừ két theo ngày khai; giữ nguyên người thao tác cho lỗi cài.
  INSERT INTO expense (expense_category_id, amount_vnd, paid_date, person_id, created_at)
  SELECT id, CASE WHEN paid_from_till THEN 1000 ELSE 500000 END,
    pg_temp.bc_ngay(), chu, pg_temp.bc_luc('10:52') + interval '1 day'
  FROM expense_category WHERE name IN ('Điện', 'Marketing');
  UPDATE expense SET amount_vnd = 501000
  WHERE expense_category_id = (SELECT id FROM expense_category WHERE name = 'Marketing');
  -- TKY-19: một khoản mua nợ và một lần trả bớt, để I-055 có số thật và qd21_so_am thử được cột tiền của supplier_payment.
  INSERT INTO supplier (name) VALUES ('Mẫu mối bán nợ');
  INSERT INTO expense_category (name, paid_from_till) VALUES ('Mẫu loại mua nợ', false);
  INSERT INTO expense (expense_category_id, amount_vnd, paid_date, person_id, supplier_id, on_credit, created_at)
  SELECT c.id, 3000, pg_temp.bc_ngay(), chu, s.id, true, pg_temp.bc_luc('10:53') FROM expense_category c, supplier s WHERE c.name = 'Mẫu loại mua nợ' AND s.name = 'Mẫu mối bán nợ';
  INSERT INTO supplier_payment (supplier_id, amount_vnd, paid_date, paid_from_till, submission_code, created_at)
  SELECT id, 1000, pg_temp.bc_ngay(), false, '00000000-0000-0000-0000-000000000550', pg_temp.bc_luc('10:54') FROM supplier WHERE name = 'Mẫu mối bán nợ';
  -- TQ3-20: vết trên ghi trước khi có hai cột cách chia, nên ảnh của nó không có hai khoá ấy; lần đổi cách chia đầu tiên
  -- sau đó là lần sửa đúng, I-029/3 không được đọc thành đứt chuỗi (hàm chuoi_vet_dut).
  UPDATE record_revision SET before_image = before_image - 'bill_month' - 'spread_days',
                             after_image = after_image - 'bill_month' - 'spread_days'
  WHERE target_table_code = 'expense' AND target_row = (SELECT e.id FROM expense e JOIN expense_category c
    ON c.id = e.expense_category_id WHERE c.name = 'Marketing');
  UPDATE expense SET spread_days = 3
  WHERE expense_category_id = (SELECT id FROM expense_category WHERE name = 'Marketing');
  -- QLN-06, 2026-12-17: một người trả theo ngày và một dòng tiền công của ngày mẫu — đủ dòng thật cho qd21_so_am;
  -- sổ ghi, không trừ két (ADR-166), nên số đếm cuối file không đổi.
  UPDATE person SET pay_rhythm_code = 'theo_ngay' WHERE id = giao;
  INSERT INTO wage_entry (worker_person_id, period_kind_code, period_date, amount_vnd, created_by_person_id, created_at)
  VALUES (giao, 'ngay', pg_temp.bc_ngay(), 250000, chu, pg_temp.bc_luc('10:53'));
  -- TQ3-18, 2026-12-24: một mức mỗi giờ — đủ dòng thật cho qd21_so_am; không chạm tiền, số đếm cuối file không đổi.
  INSERT INTO hourly_rate (worker_person_id, effective_date, amount_vnd, created_by_person_id, created_at)
  VALUES (giao, pg_temp.bc_ngay(), 30000, chu, pg_temp.bc_luc('10:53'));
  -- T-520, 2026-12-21: nhận xét của phiên 5 (ADR-173) — hai máy chấm, một máy chấm lại (dòng cũ có replaced_at), người
  -- đứng quầy ghi chú, chủ quán ẩn một ghi chú có lý do; đủ dòng thật cho I-052. Không chạm tiền, số đếm cuối file không đổi.
  INSERT INTO table_session_rating (table_session_id, device_key, stars, created_at)
  SELECT id, '00000000-0000-4000-8000-0000000005a1', 4, pg_temp.bc_luc('07:50') FROM bc WHERE ten = 'phien_5';
  INSERT INTO table_session_rating (table_session_id, device_key, stars, created_at)
  SELECT id, '00000000-0000-4000-8000-0000000005b2', 5, pg_temp.bc_luc('07:51') FROM bc WHERE ten = 'phien_5';
  UPDATE table_session_rating SET replaced_at = pg_temp.bc_luc('07:55')
   WHERE device_key = '00000000-0000-4000-8000-0000000005a1' AND replaced_at IS NULL;
  INSERT INTO table_session_rating (table_session_id, device_key, stars, created_at)
  SELECT id, '00000000-0000-4000-8000-0000000005a1', 3, pg_temp.bc_luc('07:55') FROM bc WHERE ten = 'phien_5';
  INSERT INTO table_session_note (table_session_id, person_id, body, created_at)
  SELECT id, a, 'Bàn 5 khen chả ngon, chê nước chấm hơi ngọt', pg_temp.bc_luc('08:00') FROM bc WHERE ten = 'phien_5';
  INSERT INTO table_session_note (table_session_id, person_id, body, created_at)
  SELECT id, a, 'ghi nhầm bàn', pg_temp.bc_luc('08:01') FROM bc WHERE ten = 'phien_5';
  UPDATE table_session_note SET hidden_at = pg_temp.bc_luc('08:05'), hidden_by_person_id = chu, hidden_reason = 'ghi nhầm bàn'
   WHERE body = 'ghi nhầm bàn';
  -- P2A-07, 2026-10-01: nguyên liệu có mua/dùng; sửa có lý do sinh vết.
  INSERT INTO supply_day_entry (supply_item_id, entry_date, kind_code, entered_measure, person_id)
  SELECT id, pg_temp.bc_ngay(), k, n, chu
  FROM (SELECT id FROM supply_item ORDER BY id LIMIT 2) i
  CROSS JOIN (VALUES ('purchased', 10::numeric), ('used', 3::numeric)) v(k, n);
  UPDATE supply_day_entry SET entered_measure = 12
  WHERE id = (SELECT min(id) FROM supply_day_entry WHERE kind_code = 'purchased');

  -- Chủ quán tick hai người; huỷ ô tick nhầm có ghi chú rồi tick lại.
  INSERT INTO attendance_day (worker_person_id, work_date, person_id)
  VALUES (a, pg_temp.bc_ngay(), chu), (giao, pg_temp.bc_ngay(), chu);
  UPDATE attendance_day
  SET cancelled_at = now(), cancelled_by_person_id = chu, cancel_note = 'tick nhầm, ghi lại ô đúng'
  WHERE worker_person_id = giao AND work_date = pg_temp.bc_ngay();
  INSERT INTO attendance_day (worker_person_id, work_date, person_id)
  VALUES (giao, pg_temp.bc_ngay(), chu);

  -- Người thao tác hiện hành vẫn là a; lý do của ngày mẫu đã khai, không đổi actor của file lỗi.
  UPDATE staff_advance SET amount_vnd = 250000 WHERE worker_person_id = giao;
END $$;

-- T-127: bàn 9 gọi; một thứ đã làm xong thì đơn bị huỷ.
-- Không bàn nào chờ đúng thứ ấy: quầy ghi chú bánh làm sai, không chuyển cho bàn nào.
-- Ca này phải ra 0 dòng ở I-004/6 nhờ ghi chú còn hiệu lực.
DO $$
DECLARE s bigint; o bigint; j bigint;
BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Người đứng quầy')::text, true);
  PERFORM set_config('shop.revision_reason', 'ngày mẫu: huỷ đơn và ghi chú bánh làm sai', true);
  s := pg_temp.bc_phien(ARRAY[pg_temp.bc_ban('9')]);
  o := pg_temp.bc_don('staff_pos', s, pg_temp.bc_ban('9'), pg_temp.bc_luc('10:30'));
  PERFORM pg_temp.bc_mon(o, 'Bánh cuốn', 1, ARRAY['Chay']);
  UPDATE sales_order SET status = 'confirmed' WHERE id = o;
  PERFORM pg_temp.bc_no(o);
  UPDATE table_session SET status = 'serving' WHERE id = s;
  SELECT min(id) INTO j FROM station_job
    WHERE sales_order_id = o AND order_line_component_id IS NOT NULL;
  PERFORM pg_temp.bc_me(ARRAY[j]);
  UPDATE sales_order SET status = 'cancelled' WHERE id = o;
  INSERT INTO wrong_make_note (station_job_id, sales_order_id) VALUES (j, o);
  PERFORM pg_temp.bc_dong(s, pg_temp.bc_luc('10:40'), 0, 0);
  UPDATE table_session_member SET cleaned_at = pg_temp.bc_luc('10:45') WHERE table_session_id = s;
END $$;

-- T-132: chủ quán tạm dừng 06:10–06:25 (hết nguyên liệu), không đơn nào tạo trong khoảng ấy. Máy thấy
-- quán hết nhìn thấy đơn lúc 07:05, người đứng quầy bấm mở lại 07:15; lượt gọi staff_pos của bàn 5
-- lúc 07:10 nằm TRONG khoảng mù và phải ra 0 dòng ở I-008/3 — hai kênh người của quán không dừng.
-- Hai khoảng đứng trước 08:00: không file lỗi cài nào tạo đơn ở đó.
INSERT INTO order_intake_pause (started_at, started_by_person_id, ended_at, ended_by_person_id)
VALUES (pg_temp.bc_luc('06:10'), pg_temp.bc_nguoi('Chủ quán'),
        pg_temp.bc_luc('06:25'), pg_temp.bc_nguoi('Chủ quán'));
INSERT INTO shop_blind_spell (started_at, ended_at, ended_by_person_id)
VALUES (pg_temp.bc_luc('07:05'), pg_temp.bc_luc('07:15'), pg_temp.bc_nguoi('Người đứng quầy'));

-- T-133: tối ngày mẫu chủ quán đếm két rồi bấm đối soát xong (shop-facts §6.10 · §6.27). Số đếm là
-- tiền đầu két cộng mọi lần tiền MẶT thật sự đổi tay trong ngày, đọc theo dòng tiền chứ không theo
-- hạng tử của I-021: vào két — phần tiền mặt của hoá đơn, thu nợ, trả trước; ra khỏi két — lần hoàn
-- hay trả lại trả bằng tiền mặt, tạm ứng, thưởng, khoản chi của loại mang nguồn két. Hai cách cộng khác nhau phải ra cùng một số.
DO $$
DECLARE c bigint; d date := pg_temp.bc_ngay(); ket bigint;
BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  ket := (SELECT sum(x.amount_vnd) FROM opening_float f JOIN opening_float_line x ON x.opening_float_id = f.id
          WHERE f.sale_date = d)
       + (SELECT coalesce(sum(cash_vnd), 0) FROM bill WHERE sale_date = d)
       + (SELECT coalesce(sum(cash_vnd), 0) FROM debt_collection WHERE sale_date = d)
       + (SELECT coalesce(sum(cash_vnd), 0) FROM prepayment WHERE sale_date = d)
       - (SELECT coalesce(sum(amount_vnd), 0) FROM refund WHERE method_code = 'cash' AND sale_date = d)
       - (SELECT coalesce(sum(amount_vnd), 0) FROM staff_advance WHERE paid_date = d)
       - (SELECT coalesce(sum(amount_vnd), 0) FROM holiday_bonus WHERE paid_date = d)
       - (SELECT coalesce(sum(e.amount_vnd), 0) FROM expense e
          JOIN expense_category c ON c.id = e.expense_category_id WHERE c.paid_from_till AND e.paid_date = d);
  INSERT INTO cash_count (sale_date) VALUES (d) RETURNING id INTO c;
  INSERT INTO cash_count_line (cash_count_id, denomination_vnd, amount_vnd)
  VALUES (c, 50000, ket / 50000 * 50000), (c, 1000, ket % 50000);
  INSERT INTO reconciled_day (sale_date) VALUES (d);
  INSERT INTO bc VALUES ('dem_ket', c);
  -- Trả người thao tác về người đứng quầy: các file lỗi cài ghi thao tác ở quầy bằng người ấy.
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Người đứng quầy')::text, true);
END $$;

-- P3-11 / F-060: mô hình hai vết có khoảng hở QR. Giống các ca i017, mốc của vết
-- được đặt theo ngày mẫu vì db-check diễn nhiều giao dịch trong một giao dịch bao ngoài.
-- TestI016_KhoangHoQRQuaCua kiểm riêng đường HTTP và ngoại lệ trigger thật.
CREATE FUNCTION pg_temp.bc_f060(p_qr boolean) RETURNS bigint LANGUAGE plpgsql AS $f$
DECLARE b bigint; s bigint; o bigint; r bigint;
BEGIN
  INSERT INTO dining_table(label) VALUES ('proof F060 ' || p_qr::text) RETURNING id INTO b;
  PERFORM qr_code_issue(b);
  s := pg_temp.bc_phien(ARRAY[b]);
  UPDATE table_session SET status = 'serving' WHERE id = s;
  UPDATE table_session SET status = 'awaiting_payment' WHERE id = s;
  SELECT max(id) INTO r FROM record_revision WHERE target_table_code = 'table_session' AND target_row = s;
  UPDATE record_revision SET revised_at = pg_temp.bc_luc('10:00') WHERE id = r;
  IF p_qr THEN
    o := pg_temp.bc_don('qr_table', s, b, pg_temp.bc_luc('10:01'));
    PERFORM pg_temp.bc_mon(o, 'Giò bán rời', 1, ARRAY[]::text[]);
    UPDATE sales_order SET status = 'pending_confirmation' WHERE id = o;
  END IF;
  -- Dựng lần chuyển không vết; nhánh false là lỗi cài vượt database.
  PERFORM pg_temp.bc_vet('table_session', false);
  UPDATE table_session SET status = 'serving' WHERE id = s;
  PERFORM pg_temp.bc_vet('table_session', true);
  UPDATE table_session SET status = 'awaiting_payment' WHERE id = s;
  UPDATE record_revision SET revised_at = pg_temp.bc_luc('10:02')
   WHERE target_table_code = 'table_session' AND target_row = s AND id > r;
  RETURN s;
END $f$;
-- Có QR trong khoảng: bộ đối chiếu trên ngày mẫu phải vẫn trả mọi tập rỗng.
DO $$ BEGIN PERFORM pg_temp.bc_f060(true); END $$;

-- P2A-11: chủ quán tạo và sửa, POS đánh dấu tại khoảng trực, chủ quán ẩn.
DO $$
DECLARE v bigint; chu bigint := pg_temp.bc_nguoi('Chủ quán');
  -- Trả lại người thao tác và lý do sau khối: các lỗi cài chạy sau ngày mẫu đọc người thao tác của
  -- phiên (khối trước đặt người đứng quầy); đổi nó ở đây làm I-012/3 kêu oan.
  actor_truoc text := current_setting('shop.actor_person_id', true);
  ly_do_truoc text := current_setting('shop.revision_reason', true);
BEGIN
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  PERFORM set_config('shop.revision_reason', 'ngày mẫu giao việc', true);
  INSERT INTO assigned_task (content, assignee_person_id, created_at)
  VALUES ('Rửa nồi hấp', pg_temp.bc_nguoi('Người gấp bánh'), pg_temp.bc_luc('06:00')) RETURNING id INTO v;
  INSERT INTO assigned_task_mark (assigned_task_id, mark_code, person_id, created_at)
  VALUES (v, 'done', pg_temp.bc_nguoi('Người đứng quầy'), pg_temp.bc_luc('07:00')),
         (v, 'undone', chu, pg_temp.bc_luc('07:05'));
  UPDATE assigned_task SET content = 'Rửa hai nồi hấp', hidden_at = pg_temp.bc_luc('08:00'),
    hidden_by_person_id = chu WHERE id = v;
  PERFORM set_config('shop.actor_person_id', coalesce(actor_truoc, ''), true);
  PERFORM set_config('shop.revision_reason', coalesce(ly_do_truoc, ''), true);
END $$;

-- P2A-12: ba loại hướng dẫn, hai ghi nhận theo lúc ghi; sửa và ẩn vẫn đọc lại được.
DO $$
DECLARE v bigint; g bigint; t bigint; chu bigint := pg_temp.bc_nguoi('Chủ quán');
  actor_truoc text := current_setting('shop.actor_person_id', true);
  ly_do_truoc text := current_setting('shop.revision_reason', true);
BEGIN
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  PERFORM set_config('shop.revision_reason', 'ngày mẫu đào tạo', true);
  SELECT min(id) INTO v FROM assigned_task;
  INSERT INTO assigned_task_guide (assigned_task_id, guide_kind_code, body, created_at)
  VALUES (v, 'text', 'Rửa sạch cả hai nồi', pg_temp.bc_luc('06:05')) RETURNING id INTO g;
  INSERT INTO assigned_task_guide (assigned_task_id, guide_kind_code, file_code, created_at)
  VALUES (v, 'image', 'huong-dan/noi.jpg', pg_temp.bc_luc('06:06')),
         (v, 'video', 'huong-dan/noi.mp4', pg_temp.bc_luc('06:07'));
  INSERT INTO training_record (trainee_person_id, remark, rating_code, person_id, created_at)
  VALUES (pg_temp.bc_nguoi('Người gấp bánh'), 'Cần rửa lại mép nồi', 'not_yet',
          pg_temp.bc_nguoi('Người đứng quầy'), pg_temp.bc_luc('07:00')) RETURNING id INTO t;
  INSERT INTO training_record (trainee_person_id, rating_code, created_at)
  VALUES (pg_temp.bc_nguoi('Người gấp bánh'), 'pass', pg_temp.bc_luc('08:00'));
  UPDATE assigned_task_guide SET body = 'Rửa sạch cả mép nồi', hidden_at = pg_temp.bc_luc('08:10'),
    hidden_by_person_id = chu WHERE id = g;
  UPDATE training_record SET remark = 'Cần rửa lại mép nồi bên trái', hidden_at = pg_temp.bc_luc('08:10'),
    hidden_by_person_id = chu WHERE id = t;
  -- DTN-01: một bài có video đang dùng, một bài đã sửa rồi ẩn, để I-056 có số thật.
  INSERT INTO training_lesson (section_code, name, steps, pass_criteria, youtube_code, submission_code, created_at)
  VALUES ('trang_banh', 'Mẫu tráng bánh mỏng', E'Múc một muôi vừa đủ\nXoay từ trong ra ngoài', 'Mười cái liền không rách', 'dQw4w9WgXcQ',
          '00000000-0000-0000-0000-000000000561', pg_temp.bc_luc('06:08')),
         ('chung', 'Mẫu bài bỏ', 'Rửa tay', 'Không cần nhắc', NULL, '00000000-0000-0000-0000-000000000562', pg_temp.bc_luc('06:09'));
  UPDATE training_lesson SET name = 'Mẫu bài đã bỏ', hidden_at = pg_temp.bc_luc('08:10'), hidden_by_person_id = chu WHERE name = 'Mẫu bài bỏ';
  -- DTN-02: người gấp bánh đã xem bài tráng bánh, được ghi cần kèm, học thêm tráng bánh và đã bỏ phần quầy.
  INSERT INTO training_lesson_view (training_lesson_id, person_id, created_at)
  SELECT id, pg_temp.bc_nguoi('Người gấp bánh'), pg_temp.bc_luc('08:11') FROM training_lesson WHERE name = 'Mẫu tráng bánh mỏng';
  INSERT INTO training_record (trainee_person_id, training_lesson_id, remark, rating_code, submission_code, created_at)
  SELECT pg_temp.bc_nguoi('Người gấp bánh'), id, 'Múc còn dày tay', 'not_yet', '00000000-0000-0000-0000-000000000571', pg_temp.bc_luc('08:12')
  FROM training_lesson WHERE name = 'Mẫu tráng bánh mỏng';
  INSERT INTO training_section_choice (worker_person_id, section_code, created_at)
  VALUES (pg_temp.bc_nguoi('Người gấp bánh'), 'trang_banh', pg_temp.bc_luc('08:13')), (pg_temp.bc_nguoi('Người gấp bánh'), 'quay', pg_temp.bc_luc('08:13'));
  UPDATE training_section_choice SET hidden_at = pg_temp.bc_luc('08:14'), hidden_by_person_id = chu WHERE section_code = 'quay';
  PERFORM set_config('shop.actor_person_id', coalesce(actor_truoc, ''), true);
  PERFORM set_config('shop.revision_reason', coalesce(ly_do_truoc, ''), true);
END $$;

-- P2A-13: danh mục còn dùng và đã ẩn; combo có giá riêng, đổi giá ngoài buổi.
DO $$
DECLARE d bigint; c bigint; chu bigint := pg_temp.bc_nguoi('Chủ quán');
  actor_truoc text := current_setting('shop.actor_person_id', true);
  ly_do_truoc text := current_setting('shop.revision_reason', true);
BEGIN
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  PERFORM set_config('shop.revision_reason', 'ngày mẫu danh mục combo', true);
  INSERT INTO menu_category (name, created_at) VALUES ('Mẫu danh mục', pg_temp.bc_luc('00:00')) RETURNING id INTO d;
  INSERT INTO menu_item_category (menu_item_id, menu_category_id)
    SELECT id, d FROM menu_item ORDER BY id LIMIT 2;
  INSERT INTO menu_category (name) VALUES ('Mẫu danh mục còn dùng');
  INSERT INTO menu_combo (name, price_vnd, created_at)
    VALUES ('Mẫu combo', 25000, pg_temp.bc_luc('00:00')) RETURNING id INTO c;
  INSERT INTO menu_combo_item (menu_combo_id, menu_item_id, quantity)
    SELECT c, id, 2 FROM menu_item ORDER BY id LIMIT 2;
  UPDATE menu_combo SET price_vnd = 27000, hidden_at = pg_temp.bc_luc('00:00'), hidden_by_person_id = chu WHERE id = c;
  UPDATE menu_category SET hidden_at = pg_temp.bc_luc('00:00'), hidden_by_person_id = chu WHERE id = d;
  -- Như các vết mô phỏng ở trên: mốc ngày mẫu thay mốc đồng hồ của lần chạy.
  UPDATE record_revision SET revised_at = pg_temp.bc_luc('00:00')
    WHERE target_table_code IN ('menu_category', 'menu_combo') AND reason = 'ngày mẫu danh mục combo';
  PERFORM set_config('shop.actor_person_id', coalesce(actor_truoc, ''), true);
  PERFORM set_config('shop.revision_reason', coalesce(ly_do_truoc, ''), true);
END $$;

-- T-193 (ADR-117): combo đang bán. Chủ quán đặt mức cho "Nhiều nhân" của món Bánh cuốn trong combo rồi đổi mức trước
-- buổi; đơn tới lấy gọi một combo hai suất — một suất Thịt · Nhiều nhân (mang mức), một suất Chay (chưa đặt mức ⇒ 0đ);
-- trả chuyển khoản để số đếm két không đổi. Dòng combo mang giá combo, dòng suất con mang mức (I-034).
DO $$
DECLARE c bigint; ci bigint; it bigint; s bigint; o bigint; lc bigint; l bigint; sel bigint[]; tc text[]; n integer;
  gia bigint;
  chu bigint := pg_temp.bc_nguoi('Chủ quán');
  a bigint := pg_temp.bc_nguoi('Người đứng quầy');
  actor_truoc text := current_setting('shop.actor_person_id', true);
  ly_do_truoc text := current_setting('shop.revision_reason', true);
  luc timestamptz := pg_temp.bc_luc('10:15');
BEGIN
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  PERFORM set_config('shop.revision_reason', 'ngày mẫu bán combo', true);
  SELECT id INTO STRICT it FROM menu_item WHERE name = 'Bánh cuốn';
  INSERT INTO menu_combo (name, price_vnd, created_at)
    VALUES ('Mẫu combo đang bán', 30000, pg_temp.bc_luc('00:00')) RETURNING id INTO c;
  INSERT INTO menu_combo_item (menu_combo_id, menu_item_id, quantity, created_at)
    VALUES (c, it, 2, pg_temp.bc_luc('00:00')) RETURNING id INTO ci;
  INSERT INTO menu_combo_item_option_surcharge (menu_combo_item_id, menu_option_id, surcharge_vnd, created_at)
    SELECT ci, id, 3000, pg_temp.bc_luc('00:00') FROM menu_option WHERE name = 'Nhiều nhân' RETURNING id INTO s;
  UPDATE menu_combo_item_option_surcharge SET surcharge_vnd = 4000 WHERE id = s;
  UPDATE record_revision SET revised_at = pg_temp.bc_luc('00:00')
    WHERE target_table_code = 'menu_combo_item_option_surcharge' AND reason = 'ngày mẫu bán combo';

  PERFORM set_config('shop.actor_person_id', a::text, true);
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at,
                           submission_code, created_at)
  VALUES ('pickup', 'new', 'shop_pickup', '0900000012', pg_temp.bc_luc('10:30'),
          gen_random_uuid()::text, luc) RETURNING id INTO o;
  INSERT INTO order_line (sales_order_id, quantity, menu_combo_id, item_name, unit_price_vnd, priced_at, created_at)
  VALUES (o, 1, c, 'Mẫu combo đang bán', 30000, luc, luc) RETURNING id INTO lc;
  FOREACH tc SLICE 1 IN ARRAY ARRAY[ARRAY['Thịt', 'Nhiều nhân'], ARRAY['Chay', 'Chay']] LOOP
    SELECT array_agg(DISTINCT id) INTO sel FROM menu_option WHERE name = ANY (tc);
    SELECT coalesce(sum(x.surcharge_vnd), 0) INTO gia FROM menu_combo_item_option_surcharge x
      WHERE x.menu_combo_item_id = ci AND x.menu_option_id = ANY (sel);
    SELECT count(*) INTO n FROM menu_item_component WHERE menu_item_id = it;
    INSERT INTO order_line (sales_order_id, quantity, menu_item_id, item_name, unit_price_vnd, component_count,
                            parent_order_line_id, priced_at, created_at)
    VALUES (o, 1, it, 'Bánh cuốn', gia, n, lc, luc, luc) RETURNING id INTO l;
    INSERT INTO order_line_component (order_line_id, position, line_component_count, menu_component_id,
                                      component_name, quantity, takes_filling, base_price_vnd)
    SELECT l, row_number() OVER (ORDER BY ic.id), n, ic.menu_component_id, mc.name, ic.quantity,
           mc.takes_filling, mc.base_price_vnd
    FROM menu_item_component ic JOIN menu_component mc ON mc.id = ic.menu_component_id WHERE ic.menu_item_id = it;
    INSERT INTO order_line_option (order_line_id, menu_option_id, option_group_name, option_name, surcharge_vnd)
    SELECT l, o2.id, g.name, o2.name,
           coalesce((SELECT x.surcharge_vnd FROM menu_combo_item_option_surcharge x
                     WHERE x.menu_combo_item_id = ci AND x.menu_option_id = o2.id), 0)
    FROM menu_option o2 JOIN option_group g ON g.id = o2.option_group_id WHERE o2.id = ANY (sel);
  END LOOP;
  UPDATE sales_order SET status = 'pending_confirmation' WHERE id = o;
  UPDATE sales_order SET status = 'confirmed' WHERE id = o;
  PERFORM pg_temp.bc_no(o);
  PERFORM pg_temp.bc_lam_het(o);
  UPDATE sales_order SET status = 'completed' WHERE id = o;
  INSERT INTO bill (sales_order_id, due_vnd, transfer_vnd, booked_at, sale_date)
  VALUES (o, pg_temp.bc_tong(o), pg_temp.bc_tong(o), pg_temp.bc_luc('10:30'), pg_temp.bc_ngay());
  INSERT INTO bc VALUES ('don_combo', o), ('dong_combo', lc), ('muc_combo', s);
  PERFORM set_config('shop.actor_person_id', coalesce(actor_truoc, ''), true);
  PERFORM set_config('shop.revision_reason', coalesce(ly_do_truoc, ''), true);
END $$;

-- T-186: vết cũ chưa có reminder_ratio, rồi chủ quán đổi mặc định 0.2 thành 0.3.
-- I-025/4 phải xanh cả chuỗi qua migration; không lấp khoá thiếu bằng tỉ lệ hiện tại 0.3.
DO $$
DECLARE item bigint; chu bigint;
        old_actor text := current_setting('shop.actor_person_id', true);
        old_reason text := current_setting('shop.revision_reason', true);
BEGIN
  SELECT id INTO chu FROM person WHERE is_owner ORDER BY id LIMIT 1;
  INSERT INTO supply_item(name, purchase_unit) VALUES ('mẫu vết nguyên liệu trước bước 30', 'kg') RETURNING id INTO item;
  INSERT INTO record_revision(target_table_code, target_row, before_image, after_image, reason, person_id)
  SELECT 'supply_item', id,
         (to_jsonb(i) - 'reminder_ratio') || jsonb_build_object('purchase_unit', NULL),
         to_jsonb(i) - 'reminder_ratio', 'mẫu đặt đơn vị trước bước 30', chu
  FROM supply_item i WHERE id = item;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  PERFORM set_config('shop.revision_reason', 'mẫu đặt tỉ lệ sau bước 30', true);
  UPDATE supply_item SET reminder_ratio = 0.3 WHERE id = item;
  PERFORM set_config('shop.actor_person_id', coalesce(old_actor, ''), true);
  PERFORM set_config('shop.revision_reason', coalesce(old_reason, ''), true);
END $$;

-- T-339: hai vết HỢP LỆ không có người của quán, ngoài bốn bảng khách của ADR-131 — khách dùng mã
-- xác nhận Gmail (ADR-133 điểm 8) và máy chốt một lần gọi model (ADR-139 điểm 5). I-018/1 phải xanh
-- trên cả hai: danh sách bảng được miễn là của `record_revision_person_check`, không của câu đối chiếu.
DO $$
DECLARE kh bigint; ma bigint; goi bigint;
        old_actor text := current_setting('shop.actor_person_id', true);
        old_reason text := current_setting('shop.revision_reason', true);
BEGIN
  PERFORM set_config('shop.actor_person_id', '', true);
  INSERT INTO customer_account (display_name, pending_email)
  VALUES ('khách mẫu xác nhận Gmail', 'khach.mau.t339@example.com') RETURNING id INTO kh;
  INSERT INTO customer_email_verification (customer_account_id, email, token_hash, expires_at)
  VALUES (kh, 'khach.mau.t339@example.com', sha256(convert_to('mau-t339', 'UTF8')), now() + interval '1 hour')
  RETURNING id INTO ma;
  PERFORM set_config('shop.revision_reason', 'khách dùng mã xác nhận Gmail', true);
  UPDATE customer_email_verification SET used_at = now() WHERE id = ma;
  INSERT INTO model_call (provider_code, model_code, reserved_microusd)
  VALUES ('gia', 'mau-t339', 1000) RETURNING id INTO goi;
  PERFORM set_config('shop.revision_reason', 'máy chốt lần gọi model', true);
  UPDATE model_call SET settled_at = clock_timestamp(), input_token_count = 10,
                        output_token_count = 5, cost_microusd = 800
   WHERE id = goi;
  IF (SELECT count(*) FROM record_revision
      WHERE person_id IS NULL AND target_table_code IN ('customer_email_verification', 'model_call')
        AND target_row IN (ma, goi)) <> 2 THEN
    RAISE EXCEPTION 'ngày mẫu T-339: hai lần sửa không để lại đúng hai vết người rỗng';
  END IF;
  PERFORM set_config('shop.actor_person_id', coalesce(old_actor, ''), true);
  PERFORM set_config('shop.revision_reason', coalesce(old_reason, ''), true);
END $$;

-- VDB-13 (ADR-192): khách đặt trước tới ngồi ăn. bc_dat_truoc dựng một đơn tới lấy đang làm: một cái đã ra, một cái đã làm, còn lại đang chờ;
-- bc_vao_ban ĐỨNG THAY cửa don/vao_ban: chép món và việc sang một đơn quầy ở phiên, thứ đã làm theo sang bằng vết chuyển, đơn cũ huỷ.
CREATE FUNCTION pg_temp.bc_dat_truoc(p_so_dt text) RETURNS bigint LANGUAGE plpgsql AS $f$
DECLARE o bigint; v bigint[];
BEGIN
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code, created_at)
  VALUES ('pickup', 'new', 'shop_pickup', p_so_dt, pg_temp.bc_luc('10:40'), gen_random_uuid()::text, pg_temp.bc_luc('10:20')) RETURNING id INTO o;
  PERFORM pg_temp.bc_mon(o, 'Đầy đủ trứng chín', 2, ARRAY['Thịt', 'Thường']);
  PERFORM pg_temp.bc_mon(o, 'Mẫu combo đang bán', 1, ARRAY['Chay']);
  UPDATE sales_order SET status = 'pending_confirmation' WHERE id = o;
  UPDATE sales_order SET status = 'confirmed' WHERE id = o;
  PERFORM pg_temp.bc_no(o);
  v := ARRAY(SELECT id FROM station_job WHERE sales_order_id = o ORDER BY id LIMIT 2);
  PERFORM pg_temp.bc_me(v);
  UPDATE station_job SET status = 'served' WHERE id = v[1];
  RETURN o;
END $f$;

CREATE FUNCTION pg_temp.bc_vao_ban(p_cu bigint, p_phien bigint, p_ban bigint, p_luc timestamptz) RETURNS bigint LANGUAGE plpgsql AS $f$
DECLARE o bigint; l record; cu bigint[] := '{}'; moi bigint[] := '{}'; d bigint; j record; t bigint; x bigint;
BEGIN
  o := pg_temp.bc_don('staff_pos', p_phien, p_ban, p_luc);
  FOR l IN SELECT * FROM order_line WHERE sales_order_id = p_cu ORDER BY id LOOP
    INSERT INTO order_line (sales_order_id, quantity, menu_item_id, menu_combo_id, item_name, unit_price_vnd, component_count, parent_order_line_id, priced_at, created_at)
    VALUES (o, l.quantity, l.menu_item_id, l.menu_combo_id, l.item_name, l.unit_price_vnd, l.component_count, moi[array_position(cu, l.parent_order_line_id)], l.priced_at, p_luc)
    RETURNING id INTO d;
    cu := cu || l.id; moi := moi || d;
    INSERT INTO order_line_component (order_line_id, position, line_component_count, menu_component_id, component_name, quantity, takes_filling, base_price_vnd)
    SELECT d, position, line_component_count, menu_component_id, component_name, quantity, takes_filling, base_price_vnd FROM order_line_component WHERE order_line_id = l.id;
    INSERT INTO order_line_option (order_line_id, menu_option_id, option_group_name, option_name, surcharge_vnd)
    SELECT d, menu_option_id, option_group_name, option_name, surcharge_vnd FROM order_line_option WHERE order_line_id = l.id;
  END LOOP;
  UPDATE sales_order SET status = 'confirmed' WHERE id = o;
  INSERT INTO sales_order_seating (from_sales_order_id, to_sales_order_id) VALUES (p_cu, o);
  UPDATE table_session SET status = 'serving' WHERE id = p_phien AND status <> 'serving';
  UPDATE sales_order SET status = 'in_progress' WHERE id = o;
  FOR j IN SELECT s.*, c.position AS vi_tri FROM station_job s LEFT JOIN order_line_component c ON c.id = s.order_line_component_id
           WHERE s.sales_order_id = p_cu AND s.status IN ('pending', 'made', 'served') ORDER BY s.id LOOP
    INSERT INTO station_job (sales_order_id, order_line_id, order_line_component_id, station_code, line_quantity, component_quantity, position)
    VALUES (o, moi[array_position(cu, j.order_line_id)], (SELECT id FROM order_line_component WHERE order_line_id = moi[array_position(cu, j.order_line_id)] AND position = j.vi_tri),
            j.station_code, j.line_quantity, j.component_quantity, j.position) RETURNING id INTO x;
    IF j.status <> 'pending' THEN
      INSERT INTO station_job_transfer (production_batch_item_id, from_station_job_id, to_station_job_id)
      SELECT id, j.id, x FROM production_batch_item WHERE live_station_job_id = j.id RETURNING production_batch_item_id INTO t;
      UPDATE production_batch_item SET station_job_id = x WHERE id = t;
      UPDATE station_job SET status = 'made' WHERE id = x;
      IF j.status = 'served' THEN UPDATE station_job SET status = 'served' WHERE id = x; END IF;
    END IF;
    UPDATE station_job SET status = 'cancelled' WHERE id = j.id;
  END LOOP;
  UPDATE sales_order SET status = 'cancelled' WHERE id = p_cu;
  RETURN o;
END $f$;

-- Bàn 9 vừa dọn: khách đặt lúc 10:20, tới ngồi lúc 11:05, ăn hết rồi trả chuyển khoản. Giá là giá lúc đặt.
-- 11:05 đã hết giờ bán và quán đang tạm dừng nhận đơn: đơn nhận từ 10:20 nên I-008/1, I-008/2 không được kêu.
DO $$
DECLARE s bigint; cu bigint; o bigint; actor_truoc text := current_setting('shop.actor_person_id', true); ly_do_truoc text := current_setting('shop.revision_reason', true);
BEGIN
  INSERT INTO order_intake_pause (started_at, started_by_person_id, ended_at, ended_by_person_id)
  VALUES (pg_temp.bc_luc('11:00'), pg_temp.bc_nguoi('Chủ quán'), pg_temp.bc_luc('11:30'), pg_temp.bc_nguoi('Chủ quán'));
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Người đứng quầy')::text, true);
  PERFORM set_config('shop.revision_reason', 'ngày mẫu: đơn đặt trước chuyển vào bàn', true);
  cu := pg_temp.bc_dat_truoc('0900000013');
  s := pg_temp.bc_phien(ARRAY[pg_temp.bc_ban('9')]);
  -- Giờ ngồi đứng sau lúc bàn 9 được dọn (10:45): I-003/2 so hai mốc ấy.
  UPDATE table_session_member SET created_at = pg_temp.bc_luc('11:05') WHERE table_session_id = s;
  o := pg_temp.bc_vao_ban(cu, s, pg_temp.bc_ban('9'), pg_temp.bc_luc('11:05'));
  PERFORM pg_temp.bc_lam_het(o);
  UPDATE sales_order SET status = 'completed' WHERE id = o;
  PERFORM pg_temp.bc_dong(s, pg_temp.bc_luc('11:20'), 0, pg_temp.bc_tong_phien(s));
  UPDATE table_session_member SET cleaned_at = pg_temp.bc_luc('11:21') WHERE table_session_id = s;
  INSERT INTO bc VALUES ('don_vao_ban', cu), ('luot_vao_ban', o);
  PERFORM set_config('shop.actor_person_id', coalesce(actor_truoc, ''), true);
  PERFORM set_config('shop.revision_reason', coalesce(ly_do_truoc, ''), true);
END $$;

-- Ngày mẫu phải qua MỌI ràng buộc hoãn, như lúc COMMIT.
SET CONSTRAINTS ALL IMMEDIATE;
SET CONSTRAINTS ALL DEFERRED;

-- T-566: hai lối Google HỢP LỆ của người làm (ADR-183) mà I-033/6, I-033/13 bản cũ kêu nhầm — tài khoản hoạt động chỉ có Google,
-- và nhân viên tự gắn Google vào tài khoản mật khẩu của mình sau khi nhả nó khỏi yêu cầu chờ duyệt bấm nhầm.
DO $$
DECLARE chu bigint := pg_temp.bc_nguoi('Chủ quán'); p1 bigint; p2 bigint; a1 bigint; a2 bigint; thua bigint;
        old_actor text := current_setting('shop.actor_person_id', true);
        old_reason text := current_setting('shop.revision_reason', true);
BEGIN
  INSERT INTO person (display_name) VALUES ('Mẫu chỉ có Google') RETURNING id INTO p1;
  INSERT INTO person (display_name) VALUES ('Mẫu tự gắn Google') RETURNING id INTO p2;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  PERFORM set_config('shop.revision_reason', 'duyệt tài khoản', true);
  INSERT INTO account (email, requested_display_name) VALUES ('mau.google.t566@example.com', 'Mẫu chỉ có Google') RETURNING id INTO a1;
  INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (a1, 'mau-t566-1');
  UPDATE account SET status = 'hoat_dong', person_id = p1, role_code = 'quay', decided_at = now(), decided_by_person_id = chu WHERE id = a1;

  INSERT INTO account (phone, requested_display_name, status, person_id, role_code, decided_at, decided_by_person_id, created_at)
  VALUES ('0911000566', 'Mẫu tự gắn Google', 'hoat_dong', p2, 'quay', now(), chu, now() - interval '1 day') RETURNING id INTO a2;
  INSERT INTO account_password (account_id, password_hash) VALUES (a2, '$argon2id$mau-t566');
  INSERT INTO account (email, requested_display_name) VALUES ('mau.thua.t566@example.com', 'Mẫu bấm nhầm') RETURNING id INTO thua;
  INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (thua, 'mau-t566-2');
  PERFORM set_config('shop.actor_person_id', p2::text, true);
  PERFORM set_config('shop.revision_reason', 'tự gắn Google', true);
  UPDATE account_google_identity SET released_at = now() WHERE account_id = thua;
  INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (a2, 'mau-t566-2');
  -- Chính chủ gỡ Google khỏi tài khoản còn mật khẩu (U-157): I-033/18 không được kêu.
  UPDATE account_google_identity SET released_at = now() WHERE account_id = a2;
  -- Gắn lại rồi chủ quán gỡ; và yêu cầu người khác đã nhả Google mới được duyệt sau, có mật khẩu: cả hai hợp lệ.
  INSERT INTO account_google_identity (account_id, google_sub_code) VALUES (a2, 'mau-t566-3');
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  UPDATE account_google_identity SET released_at = now() WHERE account_id = a2 AND released_at IS NULL;
  INSERT INTO person (display_name) VALUES ('Mẫu duyệt sau khi nhả') RETURNING id INTO p1;
  INSERT INTO account_password (account_id, password_hash) VALUES (thua, '$argon2id$mau-t566');
  UPDATE account SET status = 'hoat_dong', person_id = p1, role_code = 'quay', decided_at = now(), decided_by_person_id = chu WHERE id = thua;
  PERFORM set_config('shop.actor_person_id', coalesce(old_actor, ''), true);
  PERFORM set_config('shop.revision_reason', coalesce(old_reason, ''), true);
END $$;

-- T-583 (ADR-183 điểm 10): ba ca hợp lệ — bị từ chối có lý do, bị từ chối từ trước khi có cột, và từ chối rồi duyệt lại.
DO $$
DECLARE chu bigint := pg_temp.bc_nguoi('Chủ quán'); p bigint; a bigint;
        old_actor text := current_setting('shop.actor_person_id', true);
        old_reason text := current_setting('shop.revision_reason', true);
BEGIN
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  PERFORM set_config('shop.revision_reason', 'từ chối tài khoản', true);
  INSERT INTO account (phone, requested_display_name) VALUES ('0911000587', 'Mẫu từ chối cũ'), ('0911000588', 'Mẫu từ chối có lý do'), ('0911000589', 'Mẫu duyệt lại');
  UPDATE account SET status = 'tu_choi', decided_at = now(), decided_by_person_id = chu WHERE phone = '0911000587';
  UPDATE account SET status = 'tu_choi', decided_at = now(), decided_by_person_id = chu, rejection_reason = 'Không phải người của quán'
  WHERE phone IN ('0911000588', '0911000589');
  INSERT INTO person (display_name) VALUES ('Mẫu duyệt lại') RETURNING id INTO p;
  SELECT id INTO a FROM account WHERE phone = '0911000589';
  INSERT INTO account_password (account_id, password_hash) VALUES (a, '$argon2id$mau-t583');
  UPDATE account SET status = 'hoat_dong', person_id = p, role_code = 'quay', rejection_reason = NULL, decided_at = now() WHERE id = a;
  PERFORM set_config('shop.actor_person_id', coalesce(old_actor, ''), true);
  PERFORM set_config('shop.revision_reason', coalesce(old_reason, ''), true);
END $$;

-- SMN-14 (ADR-190 điểm 8): combo chưa bán lần nào được soạn giá và phụ thu ngay giữa giờ bán; I-032/6 và I-034/6 không được kêu.
DO $$
DECLARE chu bigint := pg_temp.bc_nguoi('Chủ quán'); c bigint; x bigint; s bigint; luc timestamptz := pg_temp.bc_luc('08:00');
        old_actor text := current_setting('shop.actor_person_id', true);
        old_reason text := current_setting('shop.revision_reason', true);
BEGIN
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  PERFORM set_config('shop.revision_reason', 'ngày mẫu soạn combo', true);
  INSERT INTO menu_combo (name, price_vnd, created_at, hidden_at, hidden_by_person_id)
    VALUES ('Mẫu combo đang soạn', 260000, pg_temp.bc_luc('07:00'), pg_temp.bc_luc('07:00'), chu) RETURNING id INTO c;
  INSERT INTO menu_combo_item (menu_combo_id, menu_item_id, quantity, created_at)
    SELECT c, min(g.menu_item_id), 1, pg_temp.bc_luc('07:00') FROM menu_item_option_group g RETURNING id INTO x;
  INSERT INTO menu_combo_item_option_surcharge (menu_combo_item_id, menu_option_id, surcharge_vnd, created_at)
    SELECT x, min(o.id), 1000, pg_temp.bc_luc('07:00') FROM menu_option o JOIN menu_item_option_group g ON g.option_group_id = o.option_group_id
      JOIN menu_combo_item i ON i.menu_item_id = g.menu_item_id WHERE i.id = x RETURNING id INTO s;
  UPDATE menu_combo SET price_vnd = 26000 WHERE id = c;
  UPDATE menu_combo_item_option_surcharge SET surcharge_vnd = 1500 WHERE id = s;
  UPDATE record_revision SET revised_at = luc, created_at = luc WHERE reason = 'ngày mẫu soạn combo';
  PERFORM set_config('shop.actor_person_id', coalesce(old_actor, ''), true);
  PERFORM set_config('shop.revision_reason', coalesce(old_reason, ''), true);
END $$;
-- SMN-19: trạm gắn rồi gỡ trúng lúc đang duyệt đơn (mốc cách lúc nổ vài phần nghìn giây), đơn không có việc ở trạm ấy; I-004/2 không được kêu.
DO $$
DECLARE chu bigint := pg_temp.bc_nguoi('Chủ quán'); tp bigint; tram text; luc timestamptz;
        old_actor text := current_setting('shop.actor_person_id', true);
        old_reason text := current_setting('shop.revision_reason', true);
BEGIN
  SELECT c.menu_component_id, m.ma, pg_temp.luc_no(l.sales_order_id) INTO STRICT tp, tram, luc
    FROM order_line_component c JOIN order_line l ON l.id = c.order_line_id JOIN sales_order o ON o.id = l.sales_order_id
    CROSS JOIN (VALUES ('quay'), ('don_ban')) m(ma)
    WHERE o.status IN ('in_progress', 'delivering', 'completed') AND EXISTS (SELECT 1 FROM station_job j WHERE j.sales_order_id = o.id)
      AND NOT EXISTS (SELECT 1 FROM menu_component_station s WHERE s.menu_component_id = c.menu_component_id AND s.station_code = m.ma)
    ORDER BY l.sales_order_id DESC, c.id, m.ma LIMIT 1;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  PERFORM set_config('shop.revision_reason', 'ngày mẫu gỡ trạm lúc đang duyệt', true);
  INSERT INTO menu_component_station (menu_component_id, station_code, created_at) VALUES (tp, tram, luc - interval '2 ms');
  UPDATE menu_component_station SET retired_at = luc + interval '3 ms' WHERE menu_component_id = tp AND station_code = tram;
  PERFORM set_config('shop.actor_person_id', coalesce(old_actor, ''), true);
  PERFORM set_config('shop.revision_reason', coalesce(old_reason, ''), true);
END $$;

-- Ràng buộc hoãn của combo xét ngay ở đây, để lỗi cài phía sau còn ALTER TABLE được.
SET CONSTRAINTS ALL IMMEDIATE;
SET CONSTRAINTS ALL DEFERRED;
