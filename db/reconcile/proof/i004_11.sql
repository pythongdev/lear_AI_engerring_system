-- kêu: I-004/11
-- Đơn đã chuyển vào bàn 10 mà một việc của đơn cũ vẫn chờ: bếp làm thêm một cái không ai ăn.
DO $$ DECLARE s bigint := pg_temp.bc_phien(ARRAY[pg_temp.bc_ban('10')]); cu bigint; BEGIN
  cu := pg_temp.bc_dat_truoc('0900000411');
  PERFORM pg_temp.bc_vao_ban(cu, s, pg_temp.bc_ban('10'), pg_temp.bc_luc('10:50'));
END $$;
SELECT pg_temp.bc_vet('station_job', false);
UPDATE station_job SET status = 'pending' WHERE id = (SELECT max(j.id) FROM station_job j JOIN sales_order_seating s ON s.from_sales_order_id = j.sales_order_id
  WHERE s.id = (SELECT max(id) FROM sales_order_seating));
SELECT pg_temp.bc_vet('station_job', true);
