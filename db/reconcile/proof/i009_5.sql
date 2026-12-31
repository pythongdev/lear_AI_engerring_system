-- kêu: I-009/5 I-034/7
-- Đơn chuyển vào bàn 10 bị tính lại giá lúc chuyển thay vì giữ giá lúc đặt: tăng 1.000đ mỗi suất, mốc khoá là lúc chuyển.
DO $$ DECLARE s bigint := pg_temp.bc_phien(ARRAY[pg_temp.bc_ban('10')]); cu bigint; o bigint; BEGIN
  cu := pg_temp.bc_dat_truoc('0900000095');
  o := pg_temp.bc_vao_ban(cu, s, pg_temp.bc_ban('10'), pg_temp.bc_luc('10:50'));
  SET CONSTRAINTS ALL IMMEDIATE;
  SET CONSTRAINTS ALL DEFERRED;
  UPDATE order_line SET unit_price_vnd = unit_price_vnd + 1000, priced_at = pg_temp.bc_luc('10:50')
  WHERE id = (SELECT min(id) FROM order_line WHERE sales_order_id = o);
END $$;
