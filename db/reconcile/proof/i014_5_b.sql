-- kêu: I-014/5
-- TKY-18: ngày đã đóng không đếm két, rồi có người khai sổ giấy của chính ngày ấy mà chưa nhập lượt nào.
INSERT INTO uncounted_day (sale_date, reason, person_id) SELECT DATE '2001-02-03', 'quên đếm', min(id) FROM person;
INSERT INTO paper_ledger (sale_date, entry_count) VALUES ('2001-02-03', 2);
