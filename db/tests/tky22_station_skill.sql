-- TKY-22 / ADR-187 điểm 8: ai làm được trạm nào.
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-tky22_station_skill', true); END $$;
DO $$
DECLARE chu bigint; lam bigint; dau bigint; ten text; x record;
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-tky22 chủ quán', true) RETURNING id INTO chu;
  INSERT INTO person (display_name) VALUES ('test-tky22 người làm') RETURNING id INTO lam;
  PERFORM set_config('shop.actor_person_id', chu::text, true);

  -- 1. Tick qua vai ghi mang người của phiên.
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO station_skill (worker_person_id, station_code) VALUES (lam, 'quay') RETURNING id INTO dau;
    RESET ROLE;
  END;
  IF (SELECT person_id FROM station_skill WHERE id = dau) <> chu THEN RAISE EXCEPTION 'TKY-22: dấu không mang người của phiên'; END IF;

  -- 2. Mỗi cách ghi sai bị đúng một ràng buộc từ chối.
  FOR x IN SELECT * FROM (VALUES
    ('station_skill_station_code_check', format('INSERT INTO station_skill (worker_person_id, station_code) VALUES (%s, ''bep'')', lam)),
    ('station_skill_one_live_per_worker_station_key', format('INSERT INTO station_skill (worker_person_id, station_code) VALUES (%s, ''quay'')', lam)),
    ('station_skill_worker_person_fkey', 'INSERT INTO station_skill (worker_person_id, station_code) VALUES (0, ''quay'')'),
    ('station_skill_hidden_by_iff_hidden_check', format('UPDATE station_skill SET hidden_at = now() WHERE id = %s', dau)),
    ('station_skill_hidden_after_created_check', format('UPDATE station_skill SET hidden_at = created_at - interval ''1 minute'', hidden_by_person_id = %s WHERE id = %s', chu, dau))
  ) AS v(rang_buoc, cau) LOOP
    BEGIN
      EXECUTE x.cau;
      SET CONSTRAINTS ALL IMMEDIATE;
      RAISE EXCEPTION 'TKY-22: nhận dòng sai (%)', x.cau;
    EXCEPTION WHEN check_violation OR unique_violation OR foreign_key_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> x.rang_buoc THEN RAISE; END IF;
    END;
  END LOOP;

  -- 3. Bỏ tick để lại một vết, rồi tick lại được.
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE station_skill SET hidden_at = now(), hidden_by_person_id = actor_person_id() WHERE id = dau;
    INSERT INTO station_skill (worker_person_id, station_code) VALUES (lam, 'quay');
    RESET ROLE;
  END;
  IF (SELECT count(*) FROM record_revision WHERE target_table_code = 'station_skill' AND target_row = dau) <> 1 THEN
    RAISE EXCEPTION 'TKY-22: bỏ tick không để lại đúng một vết';
  END IF;

  -- 4. Vai ghi không đổi trạm, không đổi người, không xoá.
  FOR x IN SELECT * FROM (VALUES ('UPDATE station_skill SET station_code = station_code'), ('UPDATE station_skill SET worker_person_id = worker_person_id'),
    ('DELETE FROM station_skill')) AS v(cau) LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE x.cau;
      RAISE EXCEPTION 'TKY-22: vai ghi làm được (%)', x.cau;
    EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
    END;
  END LOOP;
END $$;
