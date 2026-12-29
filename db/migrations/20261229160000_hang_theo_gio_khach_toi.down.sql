-- Đường lùi của 20261229160000_hang_theo_gio_khach_toi.up.sql (VDB-07): trả lại đúng kiểu và hàm của 20261213120000_don_gap.up.sql.
-- Không có khoá chặn "đường lùi từ chối": luật 2 của 07-thu-tu-migration.md chỉ chặn khi đường lùi gỡ chỗ đang cất dữ liệu, mà bước này
-- chỉ thay hàm và kiểu, không dựng bảng, cột hay dòng nào.
DROP FUNCTION sales_order_queue_key(bigint);
DROP TYPE sales_order_queue_position;
DROP FUNCTION sales_order_arrived_at(bigint);
DROP FUNCTION table_session_arrived_at(bigint);

CREATE TYPE sales_order_queue_position AS (
  is_regular boolean,
  at timestamptz,
  sales_order_id bigint
);

-- Đây là chỗ duy nhất định nghĩa thứ tự hàng (ADR-158 điểm 3).
CREATE FUNCTION sales_order_queue_key(p_sales_order_id bigint)
RETURNS sales_order_queue_position
LANGUAGE plpgsql STABLE SET search_path = shop, pg_temp AS $$
DECLARE queue_at timestamptz;
BEGIN
  SELECT marked_at INTO queue_at
  FROM sales_order_urgency
  WHERE sales_order_id = p_sales_order_id AND cleared_at IS NULL;
  IF FOUND THEN
    RETURN ROW(false, queue_at, p_sales_order_id)::sales_order_queue_position;
  END IF;

  SELECT created_at INTO queue_at FROM sales_order WHERE id = p_sales_order_id;
  RETURN ROW(true, queue_at, p_sales_order_id)::sales_order_queue_position;
END $$;
REVOKE ALL ON FUNCTION sales_order_queue_key(bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION sales_order_queue_key(bigint) TO shop_app;
