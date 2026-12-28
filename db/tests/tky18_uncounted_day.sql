-- TKY-18, ADR-187 điểm 3 (I-021): đóng ngày không đếm két. Viết trước khi chạy migration bước 78.
DO $$
DECLARE p bigint; c bigint; f bigint; x record; ten text;
BEGIN
  INSERT INTO person (display_name, is_owner) VALUES ('test không đếm', true) RETURNING id INTO p;
  PERFORM set_config('shop.actor_person_id', p::text, true);
  PERFORM set_config('shop.revision_reason', 'test không đếm', true);

  -- 1. Hình của dòng: hôm nay, ngày sau, lý do trắng, lý do 501 chữ.
  FOR x IN SELECT * FROM (VALUES
    ('uncounted_day_past_check', (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 'quên'),
    ('uncounted_day_past_check', (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date + 1, 'quên'),
    ('uncounted_day_reason_check', DATE '2002-03-04', E' \t\n'),
    ('uncounted_day_reason_length_check', DATE '2002-03-04', repeat('ữ', 501))
  ) AS v(rang_buoc, ngay, ly_do) LOOP
    BEGIN
      INSERT INTO uncounted_day (sale_date, reason) VALUES (x.ngay, x.ly_do);
      RAISE EXCEPTION 'I-021: nhận dòng sai % %', x.rang_buoc, x.ngay;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
      IF ten <> x.rang_buoc THEN RAISE; END IF;
    END;
  END LOOP;

  -- 2. Hôm qua và lý do đúng 500 chữ thì nhận qua vai ghi, có người; lần hai bị từ chối.
  SET LOCAL ROLE shop_app;
  INSERT INTO uncounted_day (sale_date, reason) VALUES ((now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date - 1, 'quên');
  INSERT INTO uncounted_day (sale_date, reason) VALUES ('2002-03-04', repeat('ữ', 500));
  RESET ROLE;
  IF (SELECT count(*) FROM uncounted_day WHERE sale_date = '2002-03-04' AND person_id = p AND created_at IS NOT NULL) <> 1 THEN
    RAISE EXCEPTION 'I-012: ngày đóng thiếu người hoặc mốc';
  END IF;
  BEGIN
    INSERT INTO uncounted_day (sale_date, reason) VALUES ('2002-03-04', 'lần hai');
    RAISE EXCEPTION 'I-021: đóng một ngày hai lần';
  EXCEPTION WHEN unique_violation THEN NULL; END;
  BEGIN
    PERFORM set_config('shop.actor_person_id', '', true);
    INSERT INTO uncounted_day (sale_date, reason) VALUES ('2002-03-06', 'không người');
    RAISE EXCEPTION 'I-012: đóng ngày không người';
  EXCEPTION WHEN not_null_violation THEN PERFORM set_config('shop.actor_person_id', p::text, true); END;

  -- 3. Hai kết cục loại trừ nhau, cả hai chiều; tiền đầu két cũng khoá.
  BEGIN
    INSERT INTO cash_count (sale_date) VALUES ('2002-03-04');
    RAISE EXCEPTION 'I-021: đếm bù vào ngày đã đóng';
  EXCEPTION WHEN restrict_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'cash_count_reconciled_day_locked_check' THEN RAISE; END IF;
  END;
  BEGIN
    INSERT INTO opening_float (sale_date) VALUES ('2002-03-04');
    RAISE EXCEPTION 'I-021: khai tiền đầu két vào ngày đã đóng';
  EXCEPTION WHEN restrict_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'opening_float_reconciled_day_locked_check' THEN RAISE; END IF;
  END;
  INSERT INTO cash_count (sale_date) VALUES ('2002-03-05') RETURNING id INTO c;
  BEGIN
    INSERT INTO uncounted_day (sale_date, reason) VALUES ('2002-03-05', 'quên');
    RAISE EXCEPTION 'I-021: đóng không đếm ngày đã có số đếm';
  EXCEPTION WHEN check_violation THEN
    GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
    IF ten <> 'uncounted_day_no_cash_count_check' THEN RAISE; END IF;
  END;
  BEGIN
    UPDATE cash_count SET sale_date = '2002-03-04' WHERE id = c;
    RAISE EXCEPTION 'I-021: dời số đếm vào ngày đã đóng';
  EXCEPTION WHEN restrict_violation THEN NULL; END;

  -- 4. Tiền đầu két khai từ trước cũng đứng yên sau khi đóng.
  INSERT INTO opening_float (sale_date) VALUES ('2002-03-07') RETURNING id INTO f;
  INSERT INTO uncounted_day (sale_date, reason) VALUES ('2002-03-07', 'quên');
  BEGIN
    INSERT INTO opening_float_line (opening_float_id, denomination_vnd, amount_vnd) VALUES (f, 1000, 1000);
    RAISE EXCEPTION 'I-021: thêm xấp đầu két vào ngày đã đóng';
  EXCEPTION WHEN restrict_violation THEN NULL; END;

  -- 5. Vai ghi không sửa, không xoá.
  FOREACH ten IN ARRAY ARRAY['UPDATE uncounted_day SET reason = ''đổi''', 'DELETE FROM uncounted_day', 'TRUNCATE uncounted_day'] LOOP
    BEGIN
      SET LOCAL ROLE shop_app;
      EXECUTE ten;
      RAISE EXCEPTION 'QD-50: vai ghi chạy được %', ten;
    EXCEPTION WHEN insufficient_privilege THEN RESET ROLE; END;
  END LOOP;
  RAISE NOTICE 'I-021 đóng ngày không đếm: ngày đã qua, một lần, có lý do; loại trừ số đếm hai chiều';
END $$;
