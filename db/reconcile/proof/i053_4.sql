-- kêu: I-053/4
-- TQ3-18: cài khoá ngoại từ bảng mức sang hoá đơn.
ALTER TABLE hourly_rate ADD COLUMN bill_id bigint;
ALTER TABLE hourly_rate ADD CONSTRAINT hourly_rate_bill_fkey FOREIGN KEY (bill_id) REFERENCES bill (id);
