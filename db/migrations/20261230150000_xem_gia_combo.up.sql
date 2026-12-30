-- SMN-15 — ADR-190 điểm 9: combo cần xem lại giá là phép suy từ vết; bảng này chỉ giữ hai việc chủ quán bấm (I-032).
-- Ý định: docs/product/2-db/65-luoc-do-xem-gia-combo.md.
-- Mốc bắt đầu so: combo có từ trước nhận lúc chạy migration, nên lần đổi giá trước đó không nhắc; combo mới nhận lúc lập.
ALTER TABLE menu_combo ADD COLUMN price_review_started_at timestamptz NOT NULL DEFAULT now();

-- Một dòng là một lần giữ giá cũ; dòng mang undone_menu_combo_price_decision_id là hoàn tác đúng lần ấy. Chỉ thêm, không sửa, không xoá.
CREATE TABLE menu_combo_price_decision (
  id            bigint GENERATED ALWAYS AS IDENTITY,
  menu_combo_id bigint NOT NULL,
  undone_menu_combo_price_decision_id bigint,
  person_id     bigint NOT NULL DEFAULT actor_person_id(),
  created_at    timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT menu_combo_price_decision_pkey PRIMARY KEY (id),
  CONSTRAINT menu_combo_price_decision_menu_combo_fkey FOREIGN KEY (menu_combo_id) REFERENCES menu_combo (id),
  CONSTRAINT menu_combo_price_decision_person_fkey FOREIGN KEY (person_id) REFERENCES person (id),
  CONSTRAINT menu_combo_price_decision_id_combo_key UNIQUE (id, menu_combo_id),
  -- Hoàn tác đúng combo của lần giữ giá, và mỗi lần giữ giá chỉ hoàn tác được một lần.
  CONSTRAINT menu_combo_price_decision_undoes_fkey FOREIGN KEY (undone_menu_combo_price_decision_id, menu_combo_id)
    REFERENCES menu_combo_price_decision (id, menu_combo_id),
  CONSTRAINT menu_combo_price_decision_undone_once_key UNIQUE (undone_menu_combo_price_decision_id),
  CONSTRAINT menu_combo_price_decision_undoes_earlier_check CHECK (undone_menu_combo_price_decision_id < id)
);
CREATE INDEX menu_combo_price_decision_menu_combo_id_idx ON menu_combo_price_decision (menu_combo_id);
CREATE INDEX menu_combo_price_decision_person_id_idx ON menu_combo_price_decision (person_id);

-- QD-52: vết mọi lần sửa, kể cả sửa tay.
CREATE TRIGGER menu_combo_price_decision_record_revision_trg AFTER UPDATE ON menu_combo_price_decision
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();
GRANT SELECT, INSERT ON menu_combo_price_decision TO shop_app;
REVOKE UPDATE, DELETE ON menu_combo_price_decision FROM shop_app;
