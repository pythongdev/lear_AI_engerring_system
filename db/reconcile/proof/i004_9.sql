-- kêu: I-004/9
-- Bàn 10 gọi hai suất, một việc bị dừng mà không có lần bớt nào trong sổ: bếp thiếu một cái, khách vẫn chờ.
DO $$ DECLARE s bigint := pg_temp.bc_phien(ARRAY[pg_temp.bc_ban('10')]); a bigint; BEGIN
  a := pg_temp.bc_don('staff_pos', s, pg_temp.bc_ban('10'), pg_temp.bc_luc('10:00'));
  PERFORM pg_temp.bc_mon(a, 'Suất trứng tái', 2, ARRAY['Chay']);
  UPDATE sales_order SET status = 'confirmed' WHERE id = a;
  PERFORM pg_temp.bc_no(a);
  UPDATE table_session SET status = 'serving' WHERE id = s;
  UPDATE station_job SET status = 'cancelled' WHERE id = (SELECT min(id) FROM station_job WHERE sales_order_id = a AND order_line_component_id IS NOT NULL);
END $$;
