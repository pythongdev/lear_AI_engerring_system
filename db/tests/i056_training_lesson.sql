-- I-056 (tầng 1) — DTN-01, ADR-189 điểm 1, 2, 3, 7: bài học thuộc đúng một phần, đủ chữ, nhiều nhất một mã video, ẩn đủ cặp, sửa có vết.
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-i056', true); END $$;
DO $$
DECLARE chu bigint; bai bigint; ten text; x record; so bigint; ma text := '00000000-0000-0000-0000-0000000056';
BEGIN
  IF EXISTS (SELECT 1 FROM training_lesson) THEN RAISE EXCEPTION 'I-056: có bài học mà không ai ghi'; END IF;
  INSERT INTO person (display_name, is_owner) VALUES ('test-i056 chủ quán', true) RETURNING id INTO chu;
  PERFORM set_config('shop.actor_person_id', chu::text, true);

  -- 1. Vai ghi: đủ bảy phần, bài không video và bài có video.
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO training_lesson (section_code, name, steps, pass_criteria, submission_code)
    SELECT p, 'test-' || p, E'Bước một\nBước hai', 'Làm đúng', ma || lpad(n::text, 2, '0')
    FROM unnest(ARRAY['chung', 'quay', 'trang_banh', 'gap_banh', 'canh', 'don_ban', 'di_giao']) WITH ORDINALITY AS t(p, n);
    INSERT INTO training_lesson (section_code, name, steps, pass_criteria, common_mistakes, youtube_code, submission_code)
    VALUES ('trang_banh', 'test-có video', 'Đổ bột', 'Mỏng đều', 'Đổ quá tay', 'dQw4w9WgX_-', ma || '08') RETURNING id INTO bai;
    RESET ROLE;
  END;

  -- 2. Mỗi cách làm sai bị đúng một ràng buộc từ chối.
  FOR x IN SELECT * FROM (VALUES
    ('training_lesson_section_code_check', format('UPDATE training_lesson SET section_code = ''bep'' WHERE id = %s', bai)),
    ('training_lesson_name_not_blank_check', format('UPDATE training_lesson SET name = E'' \n'' WHERE id = %s', bai)),
    ('training_lesson_name_length_check', format('UPDATE training_lesson SET name = repeat(''a'', 101) WHERE id = %s', bai)),
    ('training_lesson_steps_not_blank_check', format('UPDATE training_lesson SET steps = '''' WHERE id = %s', bai)),
    ('training_lesson_steps_length_check', format('UPDATE training_lesson SET steps = repeat(''a'', 5001) WHERE id = %s', bai)),
    ('training_lesson_pass_criteria_not_blank_check', format('UPDATE training_lesson SET pass_criteria = '' '' WHERE id = %s', bai)),
    ('training_lesson_pass_criteria_length_check', format('UPDATE training_lesson SET pass_criteria = repeat(''a'', 5001) WHERE id = %s', bai)),
    ('training_lesson_common_mistakes_not_blank_check', format('UPDATE training_lesson SET common_mistakes = '' '' WHERE id = %s', bai)),
    ('training_lesson_common_mistakes_length_check', format('UPDATE training_lesson SET common_mistakes = repeat(''a'', 5001) WHERE id = %s', bai)),
    ('training_lesson_youtube_code_check', format('UPDATE training_lesson SET youtube_code = ''dQw4w9WgX'' WHERE id = %s', bai)),
    ('training_lesson_youtube_code_check', format('UPDATE training_lesson SET youtube_code = ''dQw4w9WgXcQa'' WHERE id = %s', bai)),
    ('training_lesson_youtube_code_check', format('UPDATE training_lesson SET youtube_code = E''dQw4w9WgXcQ\n'' WHERE id = %s', bai)),
    ('training_lesson_youtube_code_check', format('UPDATE training_lesson SET youtube_code = ''dQw4w9W/XcQ'' WHERE id = %s', bai)),
    ('training_lesson_youtube_code_check', format('UPDATE training_lesson SET youtube_code = ''https://youtu.be/dQw4w9WgXcQ'' WHERE id = %s', bai)),
    ('training_lesson_hidden_pair_check', format('UPDATE training_lesson SET hidden_at = now() WHERE id = %s', bai)),
    ('training_lesson_hidden_after_created_check', format('UPDATE training_lesson SET hidden_at = created_at - interval ''1 second'', hidden_by_person_id = %s WHERE id = %s', chu, bai)),
    ('training_lesson_submission_code_check', format('INSERT INTO training_lesson (section_code, name, steps, pass_criteria, submission_code) VALUES (''chung'', ''a'', ''b'', ''c'', ''x'')')),
    ('training_lesson_submission_code_key', format('INSERT INTO training_lesson (section_code, name, steps, pass_criteria, submission_code) VALUES (''chung'', ''a'', ''b'', ''c'', %L)', ma || '01'))
  ) AS v(rang_buoc, cau) LOOP
    BEGIN
      EXECUTE x.cau;
      RAISE EXCEPTION 'I-056: nhận (%)', x.cau;
    EXCEPTION WHEN check_violation OR unique_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten IS DISTINCT FROM x.rang_buoc THEN RAISE; END IF;
    END;
  END LOOP;

  -- 3. Sửa tăng số bản và để vết; sửa không đổi gì thì không; ẩn vẫn đọc lại được.
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE training_lesson SET name = 'test-tên mới' WHERE id = bai;
    UPDATE training_lesson SET name = 'test-tên mới' WHERE id = bai;
    UPDATE training_lesson SET hidden_at = now(), hidden_by_person_id = actor_person_id() WHERE id = bai;
    RESET ROLE;
  END;
  SELECT version INTO so FROM training_lesson WHERE id = bai AND hidden_by_person_id = chu;
  IF so IS DISTINCT FROM 3 THEN RAISE EXCEPTION 'I-056: hai lần đổi thật phải ra bản 3, được %', so; END IF;
  IF (SELECT count(*) FROM record_revision WHERE target_table_code = 'training_lesson' AND target_row = bai) <> 2 THEN
    RAISE EXCEPTION 'I-056: mỗi lần đổi thật phải để lại đúng một vết';
  END IF;
  UPDATE training_lesson SET version = 99 WHERE id = bai;
  IF (SELECT version FROM training_lesson WHERE id = bai) <> 3 THEN RAISE EXCEPTION 'I-056: số bản đổi tay được'; END IF;

  -- 4. Vai ghi không đổi số bản, người viết, dấu lần gửi; không xoá.
  FOR x IN SELECT * FROM (VALUES ('UPDATE training_lesson SET version = 1'), ('UPDATE training_lesson SET person_id = person_id'),
    ('UPDATE training_lesson SET submission_code = submission_code'), ('DELETE FROM training_lesson')) AS v(cau) LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE x.cau;
      RAISE EXCEPTION 'I-056: vai ghi làm được (%)', x.cau;
    EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
    END;
  END LOOP;
END $$;
