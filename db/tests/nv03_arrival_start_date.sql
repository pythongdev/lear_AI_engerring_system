-- NV-03 / ADR-150 điểm 1–2: giờ đến trên ô công, ngày bắt đầu của người (lời chủ repo 2026-12-03, đóng U-129).
-- Viết trước migration (Claude Code, 2026-12-04): đỏ vì undefined_column cho tới khi hai cột có.
-- attendance_day.arrived_at timestamptz NULL, không DEFAULT; chỉ ghi lúc tick — vai ghi KHÔNG được UPDATE cột này
--   (sửa giờ = huỷ ô rồi tick lại, ADR-150 điểm 1). Kiểm giờ rơi vào work_date ở backend, không ở đây.
-- person.start_date date NULL, không DEFAULT; vai ghi UPDATE được (start_date); vết bằng trigger sẵn có (QD-52).
DO $$
DECLARE owner_id bigint; worker bigint; cell bigint; kieu text; rong text; mac_dinh text; got timestamptz;
BEGIN
  SELECT data_type, is_nullable, column_default INTO kieu, rong, mac_dinh FROM information_schema.columns
  WHERE table_schema = 'shop' AND table_name = 'attendance_day' AND column_name = 'arrived_at';
  IF kieu IS DISTINCT FROM 'timestamp with time zone' OR rong IS DISTINCT FROM 'YES' OR mac_dinh IS NOT NULL THEN
    RAISE EXCEPTION 'NV-03: arrived_at phải timestamptz NULL không DEFAULT, đang %/%/%', kieu, rong, mac_dinh;
  END IF;
  SELECT data_type, is_nullable, column_default INTO kieu, rong, mac_dinh FROM information_schema.columns
  WHERE table_schema = 'shop' AND table_name = 'person' AND column_name = 'start_date';
  IF kieu IS DISTINCT FROM 'date' OR rong IS DISTINCT FROM 'YES' OR mac_dinh IS NOT NULL THEN
    RAISE EXCEPTION 'NV-03: start_date phải date NULL không DEFAULT, đang %/%/%', kieu, rong, mac_dinh;
  END IF;

  INSERT INTO person(display_name, is_owner) VALUES ('test-nv03-chủ', true) RETURNING id INTO owner_id;
  INSERT INTO person(display_name) VALUES ('test-nv03-người') RETURNING id INTO worker;
  PERFORM set_config('shop.actor_person_id', owner_id::text, true);
  PERFORM set_config('shop.revision_reason', 'test-nv03', true);
  IF (SELECT start_date FROM person WHERE id = worker) IS NOT NULL THEN
    RAISE EXCEPTION 'NV-03: người mới phải chưa có ngày bắt đầu (NULL)';
  END IF;

  BEGIN
    SET LOCAL ROLE shop_app;
    -- Tick có giờ và không giờ đều được; ô cũ không giờ vẫn hợp lệ.
    INSERT INTO attendance_day(worker_person_id, work_date, arrived_at)
      VALUES (worker, DATE '2026-11-02', TIMESTAMPTZ '2026-11-02 05:45+07') RETURNING id INTO cell;
    INSERT INTO attendance_day(worker_person_id, work_date) VALUES (worker, DATE '2026-11-03');
    UPDATE person SET start_date = DATE '2025-10-24' WHERE id = worker;
    UPDATE person SET start_date = NULL WHERE id = worker;
    UPDATE person SET start_date = DATE '2025-10-24' WHERE id = worker;
    RESET ROLE;
  END;
  SELECT arrived_at INTO got FROM attendance_day WHERE id = cell;
  IF got IS DISTINCT FROM TIMESTAMPTZ '2026-11-02 05:45+07' THEN
    RAISE EXCEPTION 'NV-03: không giữ đúng giờ đến, đọc lại %', got;
  END IF;
  IF (SELECT arrived_at FROM attendance_day WHERE worker_person_id = worker AND work_date = DATE '2026-11-03') IS NOT NULL THEN
    RAISE EXCEPTION 'NV-03: tick không giờ phải để arrived_at NULL';
  END IF;

  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE attendance_day SET arrived_at = TIMESTAMPTZ '2026-11-02 06:30+07' WHERE id = cell;
    RAISE EXCEPTION 'NV-03: vai ghi sửa được arrived_at — phải huỷ rồi tick lại (ADR-150 điểm 1)';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;

  IF NOT EXISTS (SELECT 1 FROM record_revision WHERE target_table_code = 'person' AND target_row = worker
      AND before_image->'start_date' = 'null'::jsonb AND after_image->>'start_date' = '2025-10-24') THEN
    RAISE EXCEPTION 'NV-03: đặt ngày bắt đầu không có vết bản trước/sau (QD-52)';
  END IF;
  RAISE NOTICE 'NV-03 giờ đến và ngày bắt đầu: hai cột NULL; tick có/không giờ; không sửa giờ tại chỗ; ngày bắt đầu có vết';
END $$;
