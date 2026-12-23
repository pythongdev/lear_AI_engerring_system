-- kêu: I-052/5
-- T-520: cài khoá ngoại từ sổ sao sang hoá đơn.
ALTER TABLE table_session_rating ADD COLUMN bill_id bigint;
ALTER TABLE table_session_rating ADD CONSTRAINT table_session_rating_bill_fkey FOREIGN KEY (bill_id) REFERENCES bill (id);
