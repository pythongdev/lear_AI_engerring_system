-- kêu: I-007/4
-- Khoá ngoại "đơn cũ đã huỷ" bị gỡ; quầy nối một đơn tới lấy còn đang làm với một lượt ở bàn 10 mà quên huỷ nó: khách bị tính tiền hai nơi.
ALTER TABLE sales_order_seating DROP CONSTRAINT sales_order_seating_from_cancelled_fkey;
DO $$ DECLARE s bigint := pg_temp.bc_phien(ARRAY[pg_temp.bc_ban('10')]); cu bigint; o bigint; BEGIN
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at, submission_code, created_at)
  VALUES ('pickup', 'new', 'shop_pickup', '0900000074', pg_temp.bc_luc('10:40'), gen_random_uuid()::text, pg_temp.bc_luc('10:20')) RETURNING id INTO cu;
  PERFORM pg_temp.bc_mon(cu, 'Bánh cuốn', 1, ARRAY['Chay']);
  UPDATE sales_order SET status = 'pending_confirmation' WHERE id = cu;
  UPDATE sales_order SET status = 'confirmed' WHERE id = cu;
  o := pg_temp.bc_don('staff_pos', s, pg_temp.bc_ban('10'), pg_temp.bc_luc('10:20'));
  PERFORM pg_temp.bc_mon(o, 'Bánh cuốn', 1, ARRAY['Chay']);
  UPDATE sales_order SET status = 'confirmed' WHERE id = o;
  PERFORM pg_temp.bc_no(o);
  UPDATE table_session SET status = 'serving' WHERE id = s;
  INSERT INTO sales_order_seating (from_sales_order_id, to_sales_order_id) VALUES (cu, o);
END $$;
