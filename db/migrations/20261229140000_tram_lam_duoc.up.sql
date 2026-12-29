-- TKY-22 — sổ ai làm được trạm nào, chủ quán tick (ADR-187 điểm 8).
-- Ý định và ánh xạ: docs/product/2-db/53-luoc-do-tram-lam-duoc.md.
CREATE TABLE station_skill (
  id bigint GENERATED ALWAYS AS IDENTITY,
  worker_person_id bigint NOT NULL,
  station_code text NOT NULL,
  person_id bigint NOT NULL DEFAULT actor_person_id(),
  created_at timestamptz NOT NULL DEFAULT now(),
  hidden_at timestamptz,
  hidden_by_person_id bigint,
  CONSTRAINT station_skill_pkey PRIMARY KEY (id),
  CONSTRAINT station_skill_worker_person_fkey FOREIGN KEY (worker_person_id) REFERENCES person (id),
  -- Năm trạm của station_job.
  CONSTRAINT station_skill_station_code_check
    CHECK (station_code IN ('quay', 'trang_banh', 'gap_banh', 'canh', 'don_ban')),
  CONSTRAINT station_skill_person_fkey FOREIGN KEY (person_id) REFERENCES person (id),
  CONSTRAINT station_skill_hidden_by_person_fkey FOREIGN KEY (hidden_by_person_id) REFERENCES person (id),
  CONSTRAINT station_skill_hidden_by_iff_hidden_check
    CHECK ((hidden_at IS NULL) = (hidden_by_person_id IS NULL)),
  CONSTRAINT station_skill_hidden_after_created_check CHECK (hidden_at IS NULL OR hidden_at >= created_at)
);

-- Mỗi người mỗi trạm nhiều nhất một dấu còn tính, nên đếm dấu là đếm người.
CREATE UNIQUE INDEX station_skill_one_live_per_worker_station_key
  ON station_skill (worker_person_id, station_code) WHERE hidden_at IS NULL;
CREATE INDEX station_skill_person_idx ON station_skill (person_id);
CREATE INDEX station_skill_hidden_by_person_idx ON station_skill (hidden_by_person_id);
CREATE INDEX station_skill_worker_person_idx ON station_skill (worker_person_id);

CREATE TRIGGER station_skill_record_revision_trg AFTER UPDATE ON station_skill
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

GRANT SELECT, INSERT ON station_skill TO shop_app;
REVOKE UPDATE, DELETE ON station_skill FROM shop_app;
GRANT UPDATE (hidden_at, hidden_by_person_id) ON station_skill TO shop_app;
