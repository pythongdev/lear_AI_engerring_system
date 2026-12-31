-- Đường lùi của 20261231090000_vao_ban.up.sql (VDB-13). Lần chuyển vào bàn là dữ liệu nghiệp vụ: còn một dòng thì không lùi.
LOCK TABLE sales_order, sales_order_seating IN ACCESS EXCLUSIVE MODE;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM sales_order_seating) THEN
    RAISE EXCEPTION 'đường lùi từ chối: sales_order_seating đang giữ lần chuyển đơn vào bàn';
  END IF;
END $$;

CREATE OR REPLACE FUNCTION sales_order_arrived_at(p_sales_order_id bigint) RETURNS timestamptz
LANGUAGE sql STABLE SET search_path = shop, pg_temp AS $$
  SELECT COALESCE((
    SELECT min(k.created_at) FROM sales_order k
    WHERE k.table_session_id = o.table_session_id AND k.status <> 'cancelled'
      AND (k.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = (o.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
  ), o.created_at)
  FROM sales_order o WHERE o.id = p_sales_order_id;
$$;
CREATE OR REPLACE FUNCTION table_session_arrived_at(p_table_session_id bigint) RETURNS timestamptz
LANGUAGE sql STABLE SET search_path = shop, pg_temp AS $$
  SELECT min(created_at) FROM sales_order WHERE table_session_id = p_table_session_id AND status <> 'cancelled';
$$;
CREATE OR REPLACE FUNCTION sales_order_callback_listing() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
BEGIN
  IF OLD.status <> 'cancelled' AND NEW.status = 'cancelled'
     AND NEW.channel_code IN ('delivery', 'pickup') THEN
    INSERT INTO sales_order_callback (sales_order_id, cancel_kind_code)
    VALUES (NEW.id, CASE WHEN OLD.status = 'pending_confirmation' THEN 'rejected' ELSE 'cancelled' END)
    ON CONFLICT (sales_order_id) DO NOTHING;
  END IF;
  RETURN NULL;
END $$;

DROP TABLE sales_order_seating;
ALTER TABLE sales_order DROP CONSTRAINT sales_order_id_if_in_session_key, DROP COLUMN id_if_in_session;
