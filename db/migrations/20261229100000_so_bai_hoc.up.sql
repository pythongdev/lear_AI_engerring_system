-- TKY-13 — ADR-186 điểm 9. Ý định: docs/product/2-db/50-luoc-do-so-bai-hoc.md.
-- Sổ bài học của chủ quán: mỗi dòng một việc đem thử, thử từ ngày nào, đo bằng số nào. Kết quả tính lúc đọc nên không có cột nào cất nó.
-- Ghi rồi không sửa; ẩn là UPDATE có vết, không xoá.
CREATE TABLE improvement_trial (
  id bigint GENERATED ALWAYS AS IDENTITY,
  body text COLLATE "vi-x-icu" NOT NULL,
  -- Ngày bắt đầu thử là ngày lúc ghi: mốc chia trước và sau, nên không nhận ngày tự chọn.
  start_date date NOT NULL DEFAULT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date,
  metric_code text NOT NULL,
  -- Món được đo; chỉ có khi metric_code là dish_quantity.
  menu_item_id bigint,
  menu_combo_id bigint,
  -- Mã gợi ý đã bấm ở Nên sửa gì trước; rỗng là việc chủ quán tự ghi.
  fix_code text,
  submission_code text NOT NULL,
  created_by_person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  hidden_at timestamptz,
  hidden_by_person_id bigint,
  CONSTRAINT improvement_trial_pkey PRIMARY KEY (id),
  CONSTRAINT improvement_trial_menu_item_fkey FOREIGN KEY (menu_item_id) REFERENCES menu_item (id),
  CONSTRAINT improvement_trial_menu_combo_fkey FOREIGN KEY (menu_combo_id) REFERENCES menu_combo (id),
  CONSTRAINT improvement_trial_created_by_person_fkey FOREIGN KEY (created_by_person_id) REFERENCES person (id),
  CONSTRAINT improvement_trial_hidden_by_person_fkey FOREIGN KEY (hidden_by_person_id) REFERENCES person (id),
  CONSTRAINT improvement_trial_body_check CHECK (char_length(body) BETWEEN 1 AND 500 AND body ~ '[^[:space:]]'),
  -- Múi giờ quán lấy từ master_plan/shop-facts.md §1, cùng khuôn ADR-146.
  CONSTRAINT improvement_trial_start_date_of_created_at_check CHECK (start_date = (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date),
  CONSTRAINT improvement_trial_metric_check CHECK (metric_code IN ('peak_wait', 'long_wait_tables', 'revenue', 'delivery_orders', 'supplies_percent', 'dish_quantity', 'unreconciled_days')),
  CONSTRAINT improvement_trial_dish_check CHECK (num_nonnulls(menu_item_id, menu_combo_id) = CASE WHEN metric_code = 'dish_quantity' THEN 1 ELSE 0 END),
  CONSTRAINT improvement_trial_fix_check CHECK (fix_code IS NULL OR fix_code IN ('waiting', 'supply_price', 'short_handed', 'dish_down', 'cash')),
  CONSTRAINT improvement_trial_submission_code_check CHECK (submission_code ~ '^[0-9a-f]{8,8}-[0-9a-f]{4,4}-[0-9a-f]{4,4}-[0-9a-f]{4,4}-[0-9a-f]{12,12}$'),
  CONSTRAINT improvement_trial_submission_code_key UNIQUE (submission_code),
  CONSTRAINT improvement_trial_hidden_pair_check CHECK ((hidden_at IS NULL) = (hidden_by_person_id IS NULL)),
  CONSTRAINT improvement_trial_hidden_after_created_check CHECK (hidden_at IS NULL OR hidden_at >= created_at)
);
CREATE INDEX improvement_trial_menu_item_id_idx ON improvement_trial (menu_item_id);
CREATE INDEX improvement_trial_menu_combo_id_idx ON improvement_trial (menu_combo_id);
CREATE INDEX improvement_trial_created_by_person_id_idx ON improvement_trial (created_by_person_id);
CREATE INDEX improvement_trial_hidden_by_person_id_idx ON improvement_trial (hidden_by_person_id);

-- QD-52: vết mọi lần sửa, kể cả chủ lược đồ sửa tay.
CREATE TRIGGER improvement_trial_record_revision_trg AFTER UPDATE ON improvement_trial
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

GRANT SELECT, INSERT ON improvement_trial TO shop_app;
REVOKE UPDATE, DELETE ON improvement_trial FROM shop_app;
GRANT UPDATE (hidden_at, hidden_by_person_id) ON improvement_trial TO shop_app;
