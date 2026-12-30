-- VDB-10, ADR-188 điểm 6: ghi chú *khách trả từ hôm trước* chỉ đứng trên hoá đơn bàn, ngày trước ngày bán, có tiền thật và không nợ.
DO $$
DECLARE p bigint; s bigint; s2 bigint; c record; actual text; nay date := (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date;
BEGIN
  INSERT INTO person (display_name) VALUES ('test khách trả từ trước') RETURNING id INTO p;
  PERFORM set_config('shop.actor_person_id', p::text, true);
  INSERT INTO table_session (status) VALUES ('closed') RETURNING id INTO s;
  INSERT INTO table_session (status) VALUES ('closed') RETURNING id INTO s2;
  FOR c IN SELECT * FROM (VALUES
    ('cùng ngày bán', nay, 10000::bigint, 0::bigint, 0::bigint),
    ('ngày sau', nay + 1, 10000, 0, 0),
    ('còn nợ', nay - 1, 9000, 0, 1000),
    ('không có tiền', nay - 1, 0, 0, 0)
  ) AS cases(ten, ngay, cash, transfer, debt) LOOP
    BEGIN
      INSERT INTO bill (table_session_id, due_vnd, cash_vnd, transfer_vnd, debt_vnd, debtor_name, paid_earlier_date)
      VALUES (s, c.cash + c.transfer + c.debt, c.cash, c.transfer, c.debt, CASE WHEN c.debt > 0 THEN 'Anh Tư' END, c.ngay);
      RAISE EXCEPTION 'I-015: không từ chối ca %', c.ten;
    EXCEPTION WHEN check_violation THEN
      GET STACKED DIAGNOSTICS actual = CONSTRAINT_NAME;
      IF actual <> 'bill_paid_earlier_check' THEN RAISE EXCEPTION 'ca %: muốn bill_paid_earlier_check, nhận %', c.ten, actual; END IF;
    END;
  END LOOP;
  INSERT INTO bill (table_session_id, due_vnd, cash_vnd, transfer_vnd, paid_earlier_date) VALUES (s, 10000, 4000, 6000, nay - 14);
  INSERT INTO bill (table_session_id, due_vnd, cash_vnd) VALUES (s2, 10000, 10000);
  SET CONSTRAINTS ALL IMMEDIATE;
  SET CONSTRAINTS ALL DEFERRED;
  RAISE NOTICE 'I-015: ghi chú khách trả từ hôm trước đứng đúng chỗ; hoá đơn không ghi chú vẫn ghi được';
END $$;
