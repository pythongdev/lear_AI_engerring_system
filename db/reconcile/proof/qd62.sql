-- kêu: QD-62
-- Một cột tên người gõ mất trần độ dài (ADR-155).
ALTER TABLE dining_table DROP CONSTRAINT dining_table_label_length_check;
