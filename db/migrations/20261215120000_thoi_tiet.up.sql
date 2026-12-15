-- QLN-03 — ADR-161. Ý định: docs/product/2-db/38-luoc-do-thoi-tiet.md.
-- Một dòng mỗi ngày bán: năm ô thời tiết chủ quán tick (tick nhiều ô) và ghi thêm không bắt buộc. Mỗi ô một cột cờ
-- (QC-04: cờ có/không là boolean) — mã API nang · mua · ret · nom · gio_to ↔ sunny · rainy · cold · humid · strong_wind.
-- Ghi lại cùng ngày là UPDATE có vết (QD-52), không thêm dòng, không xoá (QD-50).
CREATE TABLE weather_day (
  id bigint GENERATED ALWAYS AS IDENTITY,
  sale_date date NOT NULL,
  sunny boolean NOT NULL DEFAULT false,
  rainy boolean NOT NULL DEFAULT false,
  cold boolean NOT NULL DEFAULT false,
  humid boolean NOT NULL DEFAULT false,
  strong_wind boolean NOT NULL DEFAULT false,
  note text COLLATE "vi-x-icu",
  person_id bigint NOT NULL DEFAULT actor_person_id(),
  recorded_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT weather_day_pkey PRIMARY KEY (id),
  CONSTRAINT weather_day_sale_date_key UNIQUE (sale_date),
  CONSTRAINT weather_day_person_fkey FOREIGN KEY (person_id) REFERENCES person (id),
  CONSTRAINT weather_day_note_check
    CHECK (note IS NULL OR (btrim(note) <> '' AND char_length(note) <= 200))
);
CREATE INDEX weather_day_person_id_idx ON weather_day (person_id);

CREATE TRIGGER weather_day_record_revision_trg AFTER UPDATE ON weather_day
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture();

GRANT SELECT, INSERT ON weather_day TO shop_app;
REVOKE UPDATE, DELETE ON weather_day FROM shop_app;
GRANT UPDATE (sunny, rainy, cold, humid, strong_wind, note, person_id, recorded_at) ON weather_day TO shop_app;
