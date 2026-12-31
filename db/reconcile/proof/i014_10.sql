-- kêu: I-014/10
-- Khách trả trước 5.000đ chuyển khoản, quầy trả lại 2.000đ rồi chuyển đơn vào bàn 10: 3.000đ còn lại không vào hoá đơn nào.
DO $$ DECLARE s bigint := pg_temp.bc_phien(ARRAY[pg_temp.bc_ban('10')]); cu bigint; p bigint; r bigint; BEGIN
  cu := pg_temp.bc_dat_truoc('0900000149');
  INSERT INTO prepayment (sales_order_id, transfer_vnd, booked_at, sale_date) VALUES (cu, 5000, pg_temp.bc_luc('10:25'), pg_temp.bc_ngay()) RETURNING id INTO p;
  INSERT INTO refund (prepayment_id, amount_vnd, method_code, reason, booked_at, sale_date) VALUES (p, 2000, 'transfer', 'trả lại một phần', pg_temp.bc_luc('10:45'), pg_temp.bc_ngay()) RETURNING id INTO r;
  INSERT INTO prepayment_use (prepayment_id, sales_order_id, use_no, cash_before_vnd, transfer_before_vnd, take_transfer_vnd, refund_id) VALUES (p, cu, 1, 0, 5000, 2000, r);
  PERFORM pg_temp.bc_vao_ban(cu, s, pg_temp.bc_ban('10'), pg_temp.bc_luc('10:50'));
END $$;
