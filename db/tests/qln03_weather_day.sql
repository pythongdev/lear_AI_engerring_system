-- QLN-03 / ADR-162: thời tiết một ngày bán do chủ quán tick (năm ô, tick nhiều ô) và ghi thêm không bắt buộc.
-- Lời quán: master_plan/shop-facts.md §8.12 (giữ năm ô thời tiết, tick được nhiều ô, ở bước Cuối buổi — lượt ba).
-- Viết trước migration (Claude Code, 2026-12-15): đỏ vì bảng weather_day chưa có, tới khi migration dựng.
--
-- Tên Claude chốt (migration phải dùng đúng):
--   bảng weather_day: id · sale_date (date) · sunny · rainy · cold · humid · strong_wind (boolean NOT NULL DEFAULT false)
--     · note (text COLLATE "vi-x-icu", null) · person_id (DEFAULT actor_person_id()) · recorded_at · created_at
--   weather_day_sale_date_key  UNIQUE (sale_date) — một dòng mỗi ngày bán, ghi lại là UPDATE có vết
--   weather_day_person_fkey
--   weather_day_note_check     note IS NULL OR (btrim(note) <> '' AND char_length(note) <= 200)
-- Năm mã ngoài tập không biểu diễn được ở tầng 1 (mỗi mã một cột cờ); cửa ghi từ chối mã lạ (tầng 3).
-- Vai ghi shop_app: SELECT, INSERT; UPDATE chỉ năm cờ, note, person_id, recorded_at; không DELETE (QD-50).
-- Vết: weather_day_record_revision_trg (QD-52).
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-qln03_weather_day', true); END $$;
DO $$
DECLARE chu bigint; lan bigint; w bigint; ten text; so_vet bigint; d date := date '2190-02-01';
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-qln03 chủ quán', true) RETURNING id INTO chu;
  INSERT INTO person (display_name) VALUES ('test-qln03 Lan') RETURNING id INTO lan;

  -- 1. Ghi qua vai ghi: người lấy từ actor_person_id(), tick nhiều ô, ghi thêm tuỳ chọn; ô không tick mặc định false.
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO weather_day (sale_date, rainy, cold, note) VALUES (d, true, true, 'Mưa từ sáng') RETURNING id INTO w;
    RESET ROLE;
  END;
  IF NOT EXISTS (SELECT 1 FROM weather_day WHERE id = w AND person_id = chu AND rainy AND cold AND NOT sunny
                   AND NOT humid AND NOT strong_wind AND note = 'Mưa từ sáng') THEN
    RAISE EXCEPTION 'QLN-03: dòng thời tiết không mang người từ actor_person_id() hoặc sai ô';
  END IF;

  -- 2. Ghi thêm rỗng hay quá 200 ký tự bị từ chối; không tick ô nào vẫn được nhận.
  BEGIN
    INSERT INTO weather_day (sale_date, note) VALUES (d + 1, '   ');
    RAISE EXCEPTION 'QLN-03: nhận ghi thêm toàn khoảng trắng';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'weather_day_note_check' THEN RAISE; END IF;
  END;
  BEGIN
    INSERT INTO weather_day (sale_date, note) VALUES (d + 1, repeat('á', 201));
    RAISE EXCEPTION 'QLN-03: nhận ghi thêm quá 200 ký tự';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'weather_day_note_check' THEN RAISE; END IF;
  END;
  INSERT INTO weather_day (sale_date) VALUES (d + 2);

  -- 3. Một dòng mỗi ngày bán.
  BEGIN
    INSERT INTO weather_day (sale_date, sunny) VALUES (d, true);
    RAISE EXCEPTION 'QLN-03: hai dòng cho một ngày bán';
  EXCEPTION WHEN unique_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'weather_day_sale_date_key' THEN RAISE; END IF;
  END;

  -- 4. Ghi lại cùng ngày là sửa có vết; vai ghi không sửa được ngày, không xoá.
  SELECT count(*) INTO so_vet FROM record_revision WHERE target_table_code = 'weather_day' AND target_row = w;
  PERFORM set_config('shop.actor_person_id', lan::text, true);
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE weather_day SET sunny = true, rainy = false, cold = false, note = NULL, person_id = actor_person_id(),
      recorded_at = now() WHERE id = w;
    RESET ROLE;
  END;
  IF (SELECT count(*) FROM record_revision WHERE target_table_code = 'weather_day' AND target_row = w) <> so_vet + 1 THEN
    RAISE EXCEPTION 'QLN-03: sửa thời tiết không để lại đúng một vết';
  END IF;
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE weather_day SET sale_date = d + 9 WHERE id = w;
    RAISE EXCEPTION 'QLN-03: vai ghi đổi được ngày bán';
  EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
  END;
  BEGIN
    SET LOCAL ROLE shop_app;
    DELETE FROM weather_day WHERE id = w;
    RAISE EXCEPTION 'QLN-03: vai ghi xoá được dòng thời tiết';
  EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
  END;
END $$;
