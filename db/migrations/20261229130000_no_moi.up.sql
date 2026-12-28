-- TKY-19 — ADR-187 điểm 5, I-055. Ý định: docs/product/2-db/52-luoc-do-no-moi.md.
-- Mua nợ là một dòng expense mang cờ on_credit: lãi, lượng nhập và giá mua vẫn đọc đúng một chỗ. Trả nợ là bảng riêng, chỉ đụng két.
CREATE TABLE supplier (
  id bigint GENERATED ALWAYS AS IDENTITY,
  name text COLLATE "vi-x-icu" NOT NULL,
  created_by_person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  hidden_at timestamptz,
  hidden_by_person_id bigint,
  CONSTRAINT supplier_pkey PRIMARY KEY (id),
  CONSTRAINT supplier_created_by_person_fkey FOREIGN KEY (created_by_person_id) REFERENCES person (id),
  CONSTRAINT supplier_hidden_by_person_fkey FOREIGN KEY (hidden_by_person_id) REFERENCES person (id),
  CONSTRAINT supplier_name_check CHECK (char_length(name) BETWEEN 1 AND 100 AND name !~ '^[[:space:]]|[[:space:]]$'),
  CONSTRAINT supplier_hidden_pair_check CHECK ((hidden_at IS NULL) = (hidden_by_person_id IS NULL)),
  CONSTRAINT supplier_hidden_after_created_check CHECK (hidden_at IS NULL OR hidden_at >= created_at)
);
-- "Cô Ba" và "cô ba" là một mối; mối đã ẩn nhường lại tên.
CREATE UNIQUE INDEX supplier_name_key ON supplier (lower(name)) WHERE hidden_at IS NULL;
CREATE INDEX supplier_created_by_person_id_idx ON supplier (created_by_person_id);
CREATE INDEX supplier_hidden_by_person_id_idx ON supplier (hidden_by_person_id);

ALTER TABLE expense
  ADD COLUMN supplier_id bigint,
  ADD COLUMN document_no text COLLATE "vi-x-icu",
  ADD COLUMN on_credit boolean NOT NULL DEFAULT false,
  ADD CONSTRAINT expense_supplier_fkey FOREIGN KEY (supplier_id) REFERENCES supplier (id),
  ADD CONSTRAINT expense_document_no_check CHECK (char_length(document_no) BETWEEN 1 AND 100 AND document_no !~ '^[[:space:]]|[[:space:]]$'),
  ADD CONSTRAINT expense_credit_has_supplier_check CHECK (NOT on_credit OR supplier_id IS NOT NULL),
  ADD CONSTRAINT expense_credit_not_monthly_check CHECK (NOT on_credit OR bill_month IS NULL);
CREATE INDEX expense_supplier_id_idx ON expense (supplier_id);

CREATE TABLE supplier_payment (
  id bigint GENERATED ALWAYS AS IDENTITY,
  supplier_id bigint NOT NULL,
  amount_vnd bigint NOT NULL,
  paid_date date NOT NULL,
  paid_from_till boolean NOT NULL,
  submission_code text COLLATE "C" NOT NULL,
  person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  deleted_by_person_id bigint,
  CONSTRAINT supplier_payment_pkey PRIMARY KEY (id),
  CONSTRAINT supplier_payment_supplier_fkey FOREIGN KEY (supplier_id) REFERENCES supplier (id),
  CONSTRAINT supplier_payment_person_fkey FOREIGN KEY (person_id) REFERENCES person (id),
  CONSTRAINT supplier_payment_deleted_by_person_fkey FOREIGN KEY (deleted_by_person_id) REFERENCES person (id),
  CONSTRAINT supplier_payment_positive_amount_check CHECK (amount_vnd > 0),
  -- Múi giờ quán lấy từ master_plan/shop-facts.md §1, cùng khuôn ADR-146.
  CONSTRAINT supplier_payment_not_future_check CHECK (paid_date <= (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date),
  CONSTRAINT supplier_payment_submission_code_check CHECK (submission_code ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'),
  CONSTRAINT supplier_payment_submission_code_key UNIQUE (submission_code),
  CONSTRAINT supplier_payment_deleted_pair_check CHECK ((deleted_at IS NULL) = (deleted_by_person_id IS NULL)),
  CONSTRAINT supplier_payment_deleted_after_created_check CHECK (deleted_at IS NULL OR deleted_at >= created_at)
);
CREATE INDEX supplier_payment_supplier_id_idx ON supplier_payment (supplier_id);
CREATE INDEX supplier_payment_paid_date_idx ON supplier_payment (paid_date);
CREATE INDEX supplier_payment_person_id_idx ON supplier_payment (person_id);
CREATE INDEX supplier_payment_deleted_by_person_id_idx ON supplier_payment (deleted_by_person_id);

-- I-055: khoá dòng mối trước rồi mới cộng, nên hai người ghi cùng lúc phải lần lượt. NO KEY UPDATE chứ không FOR UPDATE: khoá ngoại của lần ghi
-- kia đang giữ KEY SHARE trên cùng dòng, FOR UPDATE thì hai bên đợi nhau. Mỗi câu trong hàm đọc bản mới nhất, vì hàm là VOLATILE.
CREATE FUNCTION supplier_debt_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
DECLARE moi bigint; cu bigint; m record; con numeric;
BEGIN
  IF TG_TABLE_NAME = 'supplier' THEN moi := NEW.id;
  ELSE
    moi := NEW.supplier_id;
    IF TG_OP = 'UPDATE' THEN cu := OLD.supplier_id; END IF;
  END IF;
  FOR m IN SELECT s.id, s.hidden_at FROM supplier s WHERE s.id IN (moi, cu) ORDER BY s.id FOR NO KEY UPDATE LOOP
    IF TG_TABLE_NAME <> 'supplier' AND m.hidden_at IS NOT NULL AND m.id = moi AND moi IS DISTINCT FROM cu THEN
      RAISE EXCEPTION 'mối % đã ẩn, không ghi thêm được', m.id
        USING ERRCODE = 'check_violation', CONSTRAINT = 'supplier_not_hidden_check';
    END IF;
    SELECT (SELECT COALESCE(sum(e.amount_vnd), 0) FROM expense e WHERE e.supplier_id = m.id AND e.on_credit AND e.deleted_at IS NULL)
         - (SELECT COALESCE(sum(p.amount_vnd), 0) FROM supplier_payment p WHERE p.supplier_id = m.id AND p.deleted_at IS NULL) INTO con;
    IF con < 0 THEN
      RAISE EXCEPTION 'mối %: tổng đã trả nhiều hơn tổng mua nợ % đồng', m.id, -con
        USING ERRCODE = 'check_violation', CONSTRAINT = 'supplier_debt_not_overpaid_check';
    END IF;
    IF con > 0 AND m.hidden_at IS NOT NULL THEN
      RAISE EXCEPTION 'mối % còn nợ % đồng nên không ẩn được', m.id, con
        USING ERRCODE = 'check_violation', CONSTRAINT = 'supplier_hidden_without_debt_check';
    END IF;
  END LOOP;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION supplier_debt_guard() FROM PUBLIC;
CREATE TRIGGER supplier_debt_insert_check AFTER INSERT ON expense
  FOR EACH ROW WHEN (NEW.supplier_id IS NOT NULL) EXECUTE FUNCTION supplier_debt_guard();
CREATE TRIGGER supplier_debt_update_check AFTER UPDATE ON expense
  FOR EACH ROW WHEN (NEW.supplier_id IS NOT NULL OR OLD.supplier_id IS NOT NULL) EXECUTE FUNCTION supplier_debt_guard();
CREATE TRIGGER supplier_debt_check AFTER INSERT OR UPDATE ON supplier_payment
  FOR EACH ROW EXECUTE FUNCTION supplier_debt_guard();
CREATE TRIGGER supplier_debt_hidden_check AFTER UPDATE ON supplier
  FOR EACH ROW WHEN (NEW.hidden_at IS NOT NULL) EXECUTE FUNCTION supplier_debt_guard();

-- QD-52: vết mọi lần sửa, kể cả chủ lược đồ sửa tay. Bảng expense đã có sẵn trigger này.
CREATE TRIGGER supplier_record_revision_trg AFTER UPDATE ON supplier
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();
CREATE TRIGGER supplier_payment_record_revision_trg AFTER UPDATE ON supplier_payment
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

GRANT SELECT, INSERT ON supplier, supplier_payment TO shop_app;
REVOKE UPDATE, DELETE ON supplier, supplier_payment FROM shop_app;
GRANT UPDATE (name, hidden_at, hidden_by_person_id) ON supplier TO shop_app;
GRANT UPDATE (deleted_at, deleted_by_person_id) ON supplier_payment TO shop_app;
GRANT UPDATE (supplier_id, document_no, on_credit) ON expense TO shop_app;
