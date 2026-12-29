-- VDB-07 — ADR-188 điểm 3: một hàng chờ xếp theo giờ khách tới. Ý định: docs/product/2-db/55-luoc-do-hang-theo-gio-khach-toi.md.
-- Khoá cũ chỉ có created_at của chính đơn, nên khách gọi thêm đứng sau khách mới tới; kiểu ghép thêm ô sent_at nên phải dựng lại.
DROP FUNCTION sales_order_queue_key(bigint);
DROP TYPE sales_order_queue_position;

-- Chỗ duy nhất định nghĩa giờ khách tới của một phiên: giờ tạo sớm nhất của đơn chưa huỷ, kể cả lượt chưa duyệt. Null khi phiên chưa có đơn.
CREATE FUNCTION table_session_arrived_at(p_table_session_id bigint) RETURNS timestamptz
LANGUAGE sql STABLE SET search_path = shop, pg_temp AS $$
  SELECT min(created_at) FROM sales_order WHERE table_session_id = p_table_session_id AND status <> 'cancelled';
$$;
REVOKE ALL ON FUNCTION table_session_arrived_at(bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION table_session_arrived_at(bigint) TO shop_app;

-- Giờ khách tới dùng để xếp hàng: như trên nhưng chỉ kể đơn cùng ngày bán. Bàn bỏ quên từ hôm trước vẫn nhận đơn mới vào phiên cũ, và khách mới ấy
-- không được đứng trước cả quán nhờ giờ của khách cũ. Đơn lẻ không có phiên: giờ khách tới là giờ đặt.
CREATE FUNCTION sales_order_arrived_at(p_sales_order_id bigint) RETURNS timestamptz
LANGUAGE sql STABLE SET search_path = shop, pg_temp AS $$
  SELECT COALESCE((
    SELECT min(k.created_at) FROM sales_order k
    WHERE k.table_session_id = o.table_session_id AND k.status <> 'cancelled'
      AND (k.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = (o.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
  ), o.created_at)
  FROM sales_order o WHERE o.id = p_sales_order_id;
$$;
REVOKE ALL ON FUNCTION sales_order_arrived_at(bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION sales_order_arrived_at(bigint) TO shop_app;

-- So từng ô từ trên xuống. at là lúc bấm gấp của đơn gấp, là giờ khách tới của đơn thường.
CREATE TYPE sales_order_queue_position AS (
  is_regular boolean,
  at timestamptz,
  sent_at timestamptz,
  sales_order_id bigint
);

-- Đây là chỗ duy nhất định nghĩa thứ tự hàng (ADR-158 điểm 3, ADR-188 điểm 3).
CREATE FUNCTION sales_order_queue_key(p_sales_order_id bigint)
RETURNS sales_order_queue_position
LANGUAGE plpgsql STABLE SET search_path = shop, pg_temp AS $$
DECLARE sent timestamptz; urgent_at timestamptz;
BEGIN
  SELECT created_at INTO sent FROM sales_order WHERE id = p_sales_order_id;
  SELECT marked_at INTO urgent_at
  FROM sales_order_urgency
  WHERE sales_order_id = p_sales_order_id AND cleared_at IS NULL;
  IF FOUND THEN
    RETURN ROW(false, urgent_at, sent, p_sales_order_id)::sales_order_queue_position;
  END IF;
  RETURN ROW(true, sales_order_arrived_at(p_sales_order_id), sent, p_sales_order_id)::sales_order_queue_position;
END $$;
REVOKE ALL ON FUNCTION sales_order_queue_key(bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION sales_order_queue_key(bigint) TO shop_app;
