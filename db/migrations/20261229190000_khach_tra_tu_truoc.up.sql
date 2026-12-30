-- VDB-10 — ADR-188 điểm 6: khách đã trả từ hôm trước mà quên bấm. Ý định: docs/product/2-db/58-luoc-do-khach-tra-tu-truoc.md.
-- Tiền vào ngày đóng (sale_date), cột này giữ ngày mở bàn để bảng đối soát nêu tên khoản mà két hôm đóng không có.
ALTER TABLE bill
  ADD COLUMN paid_earlier_date date,
  ADD CONSTRAINT bill_paid_earlier_check
    CHECK (paid_earlier_date IS NULL
       OR (table_session_id IS NOT NULL AND paid_earlier_date < sale_date AND debt_vnd = 0 AND cash_vnd + transfer_vnd > 0));
