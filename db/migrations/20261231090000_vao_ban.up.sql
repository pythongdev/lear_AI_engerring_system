-- VDB-13 — ADR-192: đơn ngoài bàn chuyển thành lượt ở bàn. Ý định: docs/product/2-db/67-luoc-do-vao-ban.md.
-- Tự tính, không ghi tay được: đích của khoá ngoại "đơn này thuộc một phiên bàn", cùng kiểu id_if_standalone.
ALTER TABLE sales_order
  ADD COLUMN id_if_in_session bigint
    GENERATED ALWAYS AS (CASE WHEN table_session_id IS NOT NULL THEN id END) STORED,
  ADD CONSTRAINT sales_order_id_if_in_session_key UNIQUE (id_if_in_session);

-- Bảng nối chỉ thêm: đơn cũ → lượt mới. Đơn cũ vẫn đứng ngoài mọi phiên (I-007); người và giờ bấm nằm ở đây.
CREATE TABLE sales_order_seating (
  id bigint GENERATED ALWAYS AS IDENTITY,
  from_sales_order_id bigint NOT NULL,
  to_sales_order_id bigint NOT NULL,
  person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT sales_order_seating_pkey PRIMARY KEY (id),
  CONSTRAINT sales_order_seating_from_key UNIQUE (from_sales_order_id),
  CONSTRAINT sales_order_seating_to_key UNIQUE (to_sales_order_id),
  CONSTRAINT sales_order_seating_from_standalone_fkey
    FOREIGN KEY (from_sales_order_id) REFERENCES sales_order (id_if_standalone),
  -- Xét lúc COMMIT: dòng này phải có trước lúc huỷ để trigger Cần gọi lại thấy. Khoá ngoại giữ luôn cả về sau: đơn cũ không sống lại được.
  CONSTRAINT sales_order_seating_from_cancelled_fkey
    FOREIGN KEY (from_sales_order_id) REFERENCES sales_order (id_if_cancelled) DEFERRABLE INITIALLY DEFERRED,
  CONSTRAINT sales_order_seating_to_in_session_fkey
    FOREIGN KEY (to_sales_order_id) REFERENCES sales_order (id_if_in_session),
  CONSTRAINT sales_order_seating_person_fkey FOREIGN KEY (person_id) REFERENCES person (id)
);
CREATE INDEX sales_order_seating_person_id_idx ON sales_order_seating (person_id);
-- QD-52: mọi bảng mang trigger vết, dù vai ứng dụng không có quyền sửa bảng này.
CREATE TRIGGER sales_order_seating_record_revision_trg AFTER UPDATE ON sales_order_seating
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();
GRANT SELECT, INSERT ON sales_order_seating TO shop_app;
REVOKE UPDATE, DELETE ON sales_order_seating FROM shop_app;

-- Đơn đã chuyển vào bàn không vào Cần gọi lại (ADR-192 điểm 8); huỷ thường và từ chối vẫn vào (ADR-159 điểm 2).
CREATE OR REPLACE FUNCTION sales_order_callback_listing() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
BEGIN
  IF OLD.status <> 'cancelled' AND NEW.status = 'cancelled'
     AND NEW.channel_code IN ('delivery', 'pickup')
     AND NOT EXISTS (SELECT 1 FROM sales_order_seating s WHERE s.from_sales_order_id = NEW.id) THEN
    INSERT INTO sales_order_callback (sales_order_id, cancel_kind_code)
    VALUES (NEW.id, CASE WHEN OLD.status = 'pending_confirmation' THEN 'rejected' ELSE 'cancelled' END)
    ON CONFLICT (sales_order_id) DO NOTHING;
  END IF;
  RETURN NULL;
END $$;

-- Giờ khách tới của lượt chuyển từ đơn đặt trước là giờ đặt của đơn cũ, chỉ khi đặt cùng ngày bán với lúc chuyển (ADR-192 điểm 6).
CREATE OR REPLACE FUNCTION table_session_arrived_at(p_table_session_id bigint) RETURNS timestamptz
LANGUAGE sql STABLE SET search_path = shop, pg_temp AS $$
  SELECT min(COALESCE(f.created_at, k.created_at))
  FROM sales_order k
  LEFT JOIN sales_order_seating s ON s.to_sales_order_id = k.id
  LEFT JOIN sales_order f ON f.id = s.from_sales_order_id
    AND (f.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = (k.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
  WHERE k.table_session_id = p_table_session_id AND k.status <> 'cancelled';
$$;

CREATE OR REPLACE FUNCTION sales_order_arrived_at(p_sales_order_id bigint) RETURNS timestamptz
LANGUAGE sql STABLE SET search_path = shop, pg_temp AS $$
  SELECT COALESCE((
    SELECT min(COALESCE(f.created_at, k.created_at))
    FROM sales_order k
    LEFT JOIN sales_order_seating s ON s.to_sales_order_id = k.id
    LEFT JOIN sales_order f ON f.id = s.from_sales_order_id
      AND (f.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = (k.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
    WHERE k.table_session_id = o.table_session_id AND k.status <> 'cancelled'
      AND (k.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = (o.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
  ), o.created_at)
  FROM sales_order o WHERE o.id = p_sales_order_id;
$$;
