-- QLN-08 — ADR-167. Ý định: docs/product/2-db/42-luoc-do-ghi-am.md.
-- Ghi âm của ghi nhanh: một tệp mỗi ghi chú trong kho tệp chung (BANHCUON_FILE_DIR); chỉ thêm, không sửa, không xoá.
-- Luật *thôi phát khi ghi chú xong hoặc ẩn* đọc từ quick_note (ADR-164 điểm 7), không ở bảng này.
CREATE TABLE quick_note_recording (
  id bigint GENERATED ALWAYS AS IDENTITY,
  quick_note_id bigint NOT NULL,
  file_code text COLLATE "C" NOT NULL,
  byte_size integer NOT NULL,
  created_by_person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT quick_note_recording_pkey PRIMARY KEY (id),
  CONSTRAINT quick_note_recording_quick_note_fkey FOREIGN KEY (quick_note_id) REFERENCES quick_note (id),
  CONSTRAINT quick_note_recording_created_by_person_fkey FOREIGN KEY (created_by_person_id) REFERENCES person (id),
  CONSTRAINT quick_note_recording_one_per_note_key UNIQUE (quick_note_id),
  CONSTRAINT quick_note_recording_file_code_format_check
    CHECK (file_code ~ '^recordings/quick-notes/[0-9a-f]{32}\.(webm|m4a|ogg)$'),
  -- 10 MiB: đoán của phiên (ADR-167 điểm 4), đủ 5 phút AAC 128 kbps.
  CONSTRAINT quick_note_recording_byte_size_check CHECK (byte_size BETWEEN 1 AND 10485760)
);
CREATE INDEX quick_note_recording_created_by_person_id_idx ON quick_note_recording (created_by_person_id);

-- QD-52: vết cả lần chủ lược đồ sửa tay; vai ghi không có quyền sửa.
CREATE TRIGGER quick_note_recording_record_revision_trg AFTER UPDATE ON quick_note_recording
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

GRANT SELECT, INSERT ON quick_note_recording TO shop_app;
REVOKE UPDATE, DELETE ON quick_note_recording FROM shop_app;
