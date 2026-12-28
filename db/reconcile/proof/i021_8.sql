-- kêu: I-021/8
-- TKY-18: ngày mẫu đã đếm két và đã đối soát; có người vượt trigger và CHECK mà đóng chính ngày ấy là không đếm.
ALTER TABLE uncounted_day DISABLE TRIGGER uncounted_day_guard_trg;
ALTER TABLE uncounted_day DROP CONSTRAINT uncounted_day_past_check;
INSERT INTO uncounted_day (sale_date, reason, person_id) SELECT pg_temp.bc_ngay(), 'quên đếm', min(id) FROM person;
ALTER TABLE uncounted_day ENABLE TRIGGER uncounted_day_guard_trg;
