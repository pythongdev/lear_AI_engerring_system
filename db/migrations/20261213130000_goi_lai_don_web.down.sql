-- Đường lùi của 20261213130000_goi_lai_don_web.up.sql (T-461).
-- Không gỡ lịch sử gọi đã ghi; khoá cả nguồn phát sinh lẫn bảng đích trước khi đếm.
LOCK TABLE sales_order, sales_order_callback IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE n bigint;
BEGIN
  SELECT count(*) INTO n FROM sales_order_callback;
  IF n > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: sales_order_callback đang giữ % dòng đã ghi — gỡ nó là xoá dữ liệu', n
      USING HINT = 'lùi trên dữ liệu đã ghi bằng một migration mới đi tới (07-thu-tu-migration.md)';
  END IF;
END $$;

DROP TRIGGER sales_order_callback_listing_trg ON sales_order;
DROP FUNCTION sales_order_callback_listing();
DROP TRIGGER sales_order_callback_called_once_trg ON sales_order_callback;
DROP TRIGGER sales_order_callback_record_revision_trg ON sales_order_callback;
DROP FUNCTION sales_order_callback_called_once_guard();
DROP TABLE sales_order_callback;
