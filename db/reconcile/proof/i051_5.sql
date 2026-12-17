-- kêu: I-051/5
-- QLN-06: cài khoá ngoại từ sổ tiền công sang hoá đơn.
ALTER TABLE wage_entry ADD COLUMN bill_id bigint;
ALTER TABLE wage_entry ADD CONSTRAINT wage_entry_bill_fkey FOREIGN KEY (bill_id) REFERENCES bill (id);
