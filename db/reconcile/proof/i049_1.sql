-- kêu: I-049/1
-- T-461: một đơn tới lấy bị từ chối khi trigger còn chạy (danh sách có dòng đầu), rồi tắt trigger chèn
-- và từ chối đơn thứ hai — đơn ấy vào cancelled mà không có dòng gọi lại.
CREATE FUNCTION pg_temp.bc_don_bi_tu_choi(p_so text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE o bigint;
BEGIN
  INSERT INTO sales_order (channel_code, status, handover_code, customer_phone, customer_needed_at,
                           submission_code, created_at)
  VALUES ('pickup', 'new', 'shop_pickup', p_so, pg_temp.bc_luc('10:30'),
          gen_random_uuid()::text, pg_temp.bc_luc('10:15')) RETURNING id INTO o;
  PERFORM pg_temp.bc_mon(o, 'Bánh cuốn', 1, ARRAY['Chay']);
  UPDATE sales_order SET status = 'pending_confirmation' WHERE id = o;
  UPDATE sales_order SET status = 'cancelled' WHERE id = o;
END $$;
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-049/1', true);
END $$;
SELECT pg_temp.bc_don_bi_tu_choi('0900000491');
-- Xả sự kiện trigger hoãn trước khi đổi bảng: ALTER TABLE từ chối khi bảng còn sự kiện chờ.
SET CONSTRAINTS ALL IMMEDIATE;
SET CONSTRAINTS ALL DEFERRED;
ALTER TABLE sales_order DISABLE TRIGGER sales_order_callback_listing_trg;
SELECT pg_temp.bc_don_bi_tu_choi('0900000492');
SET CONSTRAINTS ALL IMMEDIATE;
SET CONSTRAINTS ALL DEFERRED;
ALTER TABLE sales_order ENABLE TRIGGER sales_order_callback_listing_trg;
