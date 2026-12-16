-- QLN-05 — ADR-164. Ý định: docs/product/2-db/40-luoc-do-ghi-nhanh.md.
-- Ghi nhanh của chủ quán: mỗi ghi chú thuộc ngày bán lúc ghi (QD-31); đánh dấu xong, bỏ đánh dấu và ẩn là UPDATE có vết,
-- không sửa chữ, không xoá. Ghi âm (QLN-08) sẽ là bảng riêng trỏ tới quick_note(id).
CREATE TABLE quick_note (
  id bigint GENERATED ALWAYS AS IDENTITY,
  body text COLLATE "vi-x-icu" NOT NULL,
  sale_date date NOT NULL DEFAULT (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date,
  created_by_person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  done_at timestamptz,
  done_by_person_id bigint,
  hidden_at timestamptz,
  hidden_by_person_id bigint,
  CONSTRAINT quick_note_pkey PRIMARY KEY (id),
  CONSTRAINT quick_note_created_by_person_fkey FOREIGN KEY (created_by_person_id) REFERENCES person (id),
  CONSTRAINT quick_note_done_by_person_fkey FOREIGN KEY (done_by_person_id) REFERENCES person (id),
  CONSTRAINT quick_note_hidden_by_person_fkey FOREIGN KEY (hidden_by_person_id) REFERENCES person (id),
  CONSTRAINT quick_note_body_check CHECK (char_length(body) BETWEEN 1 AND 500 AND body ~ '[^[:space:]]'),
  -- Múi giờ quán lấy từ master_plan/shop-facts.md §1, cùng khuôn ADR-146; đổi múi giờ cần migration mới.
  CONSTRAINT quick_note_sale_date_of_created_at_check CHECK (sale_date = (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date),
  CONSTRAINT quick_note_done_pair_check CHECK ((done_at IS NULL) = (done_by_person_id IS NULL)),
  CONSTRAINT quick_note_done_after_created_check CHECK (done_at IS NULL OR done_at >= created_at),
  CONSTRAINT quick_note_hidden_pair_check CHECK ((hidden_at IS NULL) = (hidden_by_person_id IS NULL)),
  CONSTRAINT quick_note_hidden_after_created_check CHECK (hidden_at IS NULL OR hidden_at >= created_at)
);
CREATE INDEX quick_note_sale_date_idx ON quick_note (sale_date);
CREATE INDEX quick_note_created_by_person_id_idx ON quick_note (created_by_person_id);
CREATE INDEX quick_note_done_by_person_id_idx ON quick_note (done_by_person_id);
CREATE INDEX quick_note_hidden_by_person_id_idx ON quick_note (hidden_by_person_id);

-- QD-52: vết mọi lần sửa, kể cả chủ lược đồ sửa tay.
CREATE TRIGGER quick_note_record_revision_trg AFTER UPDATE ON quick_note
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

GRANT SELECT, INSERT ON quick_note TO shop_app;
REVOKE UPDATE, DELETE ON quick_note FROM shop_app;
GRANT UPDATE (done_at, done_by_person_id, hidden_at, hidden_by_person_id) ON quick_note TO shop_app;
