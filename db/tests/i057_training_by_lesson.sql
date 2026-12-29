-- I-057 và vế ghi nhận theo bài của I-031 (tầng 1) — DTN-02, ADR-189 điểm 4, 5, 6.
DO $$ BEGIN PERFORM set_config('shop.revision_reason', 'test-i057', true); END $$;
DO $$
DECLARE chu bigint; nv bigint; bai bigint; ghi bigint; ten text; x record; ma text := '00000000-0000-0000-0000-0000000057';
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test-i057 chủ quán', true) RETURNING id INTO chu;
  INSERT INTO person (display_name) VALUES ('test-i057 người học') RETURNING id INTO nv;
  PERFORM set_config('shop.actor_person_id', chu::text, true);
  BEGIN
    SET LOCAL ROLE shop_app;
    INSERT INTO training_lesson (section_code, name, steps, pass_criteria, submission_code) VALUES ('chung', 'test-bài', 'a', 'b', ma || '01') RETURNING id INTO bai;
    -- Ghi nhận cũ không gắn bài giữ nguyên nghĩa: chỉ nhận xét, hoặc chưa đạt mà không nói vì sao.
    INSERT INTO training_record (trainee_person_id, remark) VALUES (nv, 'test-lời rời');
    INSERT INTO training_record (trainee_person_id, rating_code) VALUES (nv, 'not_yet');
    INSERT INTO training_record (trainee_person_id, training_lesson_id, rating_code, submission_code) VALUES (nv, bai, 'pass', ma || '02') RETURNING id INTO ghi;
    INSERT INTO training_section_choice (worker_person_id, section_code) VALUES (nv, 'canh');
    PERFORM set_config('shop.actor_person_id', nv::text, true);
    INSERT INTO training_lesson_view (training_lesson_id) VALUES (bai);
    PERFORM set_config('shop.actor_person_id', chu::text, true);
    RESET ROLE;
  END;
  IF (SELECT person_id FROM training_lesson_view WHERE training_lesson_id = bai) IS DISTINCT FROM nv THEN
    RAISE EXCEPTION 'I-057: dấu đã xem không mang người bấm';
  END IF;

  FOR x IN SELECT * FROM (VALUES
    ('training_record_lesson_has_rating_check', format('INSERT INTO training_record (trainee_person_id, training_lesson_id, remark) VALUES (%s, %s, ''a'')', nv, bai)),
    ('training_record_lesson_not_yet_has_remark_check', format('INSERT INTO training_record (trainee_person_id, training_lesson_id, rating_code) VALUES (%s, %s, ''not_yet'')', nv, bai)),
    ('training_record_lesson_has_rating_check', format('UPDATE training_record SET rating_code = NULL, remark = ''a'' WHERE id = %s', ghi)),
    ('training_record_submission_code_check', format('INSERT INTO training_record (trainee_person_id, remark, submission_code) VALUES (%s, ''a'', ''x'')', nv)),
    ('training_record_submission_code_key', format('INSERT INTO training_record (trainee_person_id, remark, submission_code) VALUES (%s, ''a'', %L)', nv, ma || '02')),
    ('training_record_training_lesson_fkey', format('INSERT INTO training_record (trainee_person_id, training_lesson_id, rating_code) VALUES (%s, 0, ''pass'')', nv)),
    ('training_lesson_view_person_lesson_key', format('INSERT INTO training_lesson_view (training_lesson_id, person_id) VALUES (%s, %s)', bai, nv)),
    ('training_section_choice_one_live_key', format('INSERT INTO training_section_choice (worker_person_id, section_code) VALUES (%s, ''canh'')', nv)),
    ('training_section_choice_section_code_check', format('INSERT INTO training_section_choice (worker_person_id, section_code) VALUES (%s, ''chung'')', nv)),
    ('training_section_choice_hidden_pair_check', format('UPDATE training_section_choice SET hidden_at = now() WHERE worker_person_id = %s', nv))
  ) AS v(rang_buoc, cau) LOOP
    BEGIN
      EXECUTE x.cau;
      RAISE EXCEPTION 'I-057: nhận (%)', x.cau;
    EXCEPTION WHEN check_violation OR unique_violation OR foreign_key_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten IS DISTINCT FROM x.rang_buoc THEN RAISE; END IF;
    END;
  END LOOP;

  -- Bỏ phần rồi chọn lại: dòng cũ còn, có vết.
  BEGIN
    SET LOCAL ROLE shop_app;
    UPDATE training_section_choice SET hidden_at = now(), hidden_by_person_id = actor_person_id() WHERE worker_person_id = nv;
    INSERT INTO training_section_choice (worker_person_id, section_code) VALUES (nv, 'canh');
    RESET ROLE;
  END;
  IF (SELECT count(*) FROM training_section_choice WHERE worker_person_id = nv) <> 2
     OR (SELECT count(*) FROM record_revision WHERE target_table_code = 'training_section_choice') <> 1 THEN
    RAISE EXCEPTION 'I-057: bỏ rồi chọn lại phải còn hai dòng và một vết';
  END IF;

  FOR x IN SELECT * FROM (VALUES ('UPDATE training_record SET training_lesson_id = NULL'), ('UPDATE training_record SET submission_code = NULL'),
    ('UPDATE training_lesson_view SET created_at = now()'), ('DELETE FROM training_lesson_view'),
    ('UPDATE training_section_choice SET section_code = ''quay'''), ('DELETE FROM training_section_choice')) AS v(cau) LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE x.cau;
      RAISE EXCEPTION 'I-057: vai ghi làm được (%)', x.cau;
    EXCEPTION WHEN insufficient_privilege THEN RESET ROLE;
    END;
  END LOOP;
END $$;
