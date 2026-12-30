-- VDB-12 — ADR-191: bớt món sau khi gọi, đổi dấu gói mang về. Ý định: docs/product/2-db/62-luoc-do-bot-mon.md.
-- Sổ chỉ thêm: dòng đơn và giá đã chụp đứng nguyên (I-009), mỗi lần bớt là một dòng ở đây.
CREATE TABLE order_line_cut (
  id bigint GENERATED ALWAYS AS IDENTITY,
  order_line_id bigint NOT NULL,
  -- Số suất của dòng gốc bị bớt, và trong đó mấy suất đã đem ra bàn.
  quantity integer NOT NULL,
  served_quantity integer NOT NULL,
  reason text COLLATE "vi-x-icu" NOT NULL,
  submission_code text NOT NULL,
  person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT order_line_cut_pkey PRIMARY KEY (id),
  CONSTRAINT order_line_cut_order_line_fkey FOREIGN KEY (order_line_id) REFERENCES order_line (id),
  CONSTRAINT order_line_cut_person_fkey FOREIGN KEY (person_id) REFERENCES person (id),
  CONSTRAINT order_line_cut_quantity_positive_check CHECK (quantity > 0),
  CONSTRAINT order_line_cut_served_quantity_check CHECK (served_quantity BETWEEN 0 AND quantity),
  CONSTRAINT order_line_cut_reason_not_blank_check CHECK (reason ~ '[^[:space:]]'),
  CONSTRAINT order_line_cut_reason_length_check CHECK (char_length(reason) <= 200),
  CONSTRAINT order_line_cut_submission_code_check
    CHECK (submission_code ~ '^[0-9a-f]{8,8}-[0-9a-f]{4,4}-[0-9a-f]{4,4}-[0-9a-f]{4,4}-[0-9a-f]{12,12}$'),
  CONSTRAINT order_line_cut_submission_line_key UNIQUE (submission_code, order_line_id)
);
CREATE INDEX order_line_cut_order_line_id_idx ON order_line_cut (order_line_id);
CREATE INDEX order_line_cut_person_id_idx ON order_line_cut (person_id);
CREATE INDEX order_line_cut_created_at_idx ON order_line_cut (created_at);

-- Tổng số bớt không vượt số đã gọi; combo bớt theo cả combo nên không bớt thẳng vào dòng con (U-179).
-- Khoá dòng đơn để hai lần bớt song song không cùng đọc một tổng cũ.
CREATE FUNCTION order_line_cut_guard() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
DECLARE d record; da_bot bigint;
BEGIN
  SELECT l.quantity, l.parent_order_line_id INTO d FROM order_line l WHERE l.id = NEW.order_line_id FOR NO KEY UPDATE;
  IF d.parent_order_line_id IS NOT NULL THEN
    RAISE EXCEPTION 'dòng % là suất của combo, chỉ bớt được cả combo', NEW.order_line_id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'order_line_cut_root_line_check';
  END IF;
  SELECT coalesce(sum(c.quantity), 0) INTO da_bot FROM order_line_cut c WHERE c.order_line_id = NEW.order_line_id;
  IF da_bot + NEW.quantity > d.quantity THEN
    RAISE EXCEPTION 'dòng % gọi %, đã bớt %, không bớt thêm % được', NEW.order_line_id, d.quantity, da_bot, NEW.quantity
      USING ERRCODE = 'check_violation', CONSTRAINT = 'order_line_cut_within_ordered_check';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION order_line_cut_guard() FROM PUBLIC;
CREATE TRIGGER order_line_cut_guard_trg BEFORE INSERT ON order_line_cut
  FOR EACH ROW EXECUTE FUNCTION order_line_cut_guard();
-- QD-52: mọi bảng mang trigger vết, dù vai ứng dụng không có quyền sửa bảng này.
CREATE TRIGGER order_line_cut_record_revision_trg AFTER UPDATE ON order_line_cut
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();
GRANT SELECT, INSERT ON order_line_cut TO shop_app;
REVOKE UPDATE, DELETE ON order_line_cut FROM shop_app;

-- Phép "còn lại" DUY NHẤT: dòng gốc trừ phần đã bớt, dòng con giảm cùng tỉ lệ, dòng hết suất thì không còn.
-- Đọc tiền, số suất hay tổng kết thì đọc ở đây, không đọc order_line.
CREATE VIEW order_line_remaining AS
SELECT l.id, l.sales_order_id, l.parent_order_line_id, l.menu_item_id, l.menu_combo_id, l.item_name,
       l.is_takeaway, l.unit_price_vnd,
       (l.quantity - coalesce(b.so, 0))::integer AS quantity,
       ((l.quantity - coalesce(b.so, 0)) * l.unit_price_vnd)::bigint AS line_total_vnd
FROM order_line l
LEFT JOIN LATERAL (
  SELECT l.quantity::bigint * sum(c.quantity) / g.quantity AS so
  FROM order_line_cut c JOIN order_line g ON g.id = c.order_line_id
  WHERE c.order_line_id = coalesce(l.parent_order_line_id, l.id)
  GROUP BY g.quantity
) b ON true
WHERE l.quantity > coalesce(b.so, 0);
REVOKE ALL ON order_line_remaining FROM shop_app;
GRANT SELECT ON order_line_remaining TO shop_app;

-- Dấu gói mang về là cột DUY NHẤT của dòng đơn vai ứng dụng sửa được (T-341 giữ mọi cột khác).
GRANT UPDATE (is_takeaway) ON order_line TO shop_app;

-- returned: món đã ra bàn mà khách không trả tiền. Nó đã làm thật nên giữ mục mẻ, như discarded.
ALTER TABLE station_job DROP CONSTRAINT station_job_status_check;
ALTER TABLE station_job ADD CONSTRAINT station_job_status_check
  CHECK (status IN ('pending', 'made', 'served', 'cancelled', 'discarded', 'returned'));
ALTER TABLE production_batch_item DROP CONSTRAINT production_batch_item_live_station_job_fkey;
ALTER TABLE wrong_make_note DROP CONSTRAINT wrong_make_note_live_station_job_fkey;
ALTER TABLE station_job DROP CONSTRAINT station_job_made_in_batch_fkey;
ALTER TABLE station_job ALTER COLUMN id_if_made_or_served SET EXPRESSION AS
  (CASE WHEN status IN ('made', 'served', 'discarded', 'returned') THEN id END);
ALTER TABLE production_batch_item ADD CONSTRAINT production_batch_item_live_station_job_fkey
  FOREIGN KEY (live_station_job_id) REFERENCES station_job (id_if_made_or_served) DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE station_job ADD CONSTRAINT station_job_made_in_batch_fkey
  FOREIGN KEY (id_if_made_or_served) REFERENCES production_batch_item (live_station_job_id) DEFERRABLE INITIALLY DEFERRED;
ALTER TABLE wrong_make_note ADD CONSTRAINT wrong_make_note_live_station_job_fkey
  FOREIGN KEY (live_station_job_id) REFERENCES station_job (id_if_made_or_served);

-- Mẻ có phần đã bỏ, hay phần khách trả lại, thì không lùi được.
CREATE OR REPLACE FUNCTION production_batch_discarded_guard() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.is_rolled_back AND EXISTS (
    SELECT 1 FROM production_batch_item i JOIN station_job j ON j.id = i.station_job_id
    WHERE i.production_batch_id = NEW.id AND j.status IN ('discarded', 'returned')
  ) THEN
    RAISE EXCEPTION 'mẻ có phần đã bỏ hoặc khách trả lại'
      USING ERRCODE = '23514', CONSTRAINT = 'production_batch_no_discarded_jobs_check';
  END IF;
  RETURN NEW;
END $$;
