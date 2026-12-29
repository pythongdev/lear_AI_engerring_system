-- VDB-07 (ADR-188 điểm 3). Chạy SAU testdata/service_board.sql và testdata/theo_doi.sql trong cùng giao dịch rollback. Mọi mốc ở sau now() nên các
-- đơn của hai fixture kia đứng trước, thứ tự giữa các đơn dưới đây không đổi:
--   bàn H2 tới +5s, gọi thêm +31s, một dòng mang về · bàn H3 tới +30s · bàn H4 gửi +10s còn chờ duyệt, lượt +40s đã duyệt · đơn web W +20s.
SET CONSTRAINTS ALL DEFERRED;
DO $$
DECLARE nguoi bigint; t bigint; s bigint; o bigint; l bigint; lc bigint; mb bigint; mc bigint; ib bigint; ic bigint; thit bigint; nhieu bigint; x record;
BEGIN
 SELECT id INTO STRICT nguoi FROM person WHERE display_name='test-t225-quay';
 SELECT id INTO STRICT mb FROM menu_component WHERE name='test-t225-banh';
 SELECT id INTO STRICT mc FROM menu_component WHERE name='test-t225-canh';
 SELECT id INTO STRICT ib FROM menu_item WHERE name='test-t225-mon-banh';
 SELECT id INTO STRICT ic FROM menu_item WHERE name='test-t225-mon-canh';
 SELECT id INTO STRICT thit FROM menu_option WHERE name='test-t225-thit';
 SELECT id INTO STRICT nhieu FROM menu_option WHERE name='test-t225-nhieu';
 INSERT INTO menu_component_station(menu_component_id,station_code) VALUES (mb,'trang_banh'),(mc,'canh') ON CONFLICT DO NOTHING;
 FOR x IN SELECT * FROM (VALUES ('H2'),('H3'),('H4')) AS v(ten) LOOP
  INSERT INTO dining_table(label) VALUES ('test-vdb07-'||x.ten) RETURNING id INTO t;
  INSERT INTO qr_code(person_id,dining_table_id,code,issued_at) VALUES (nguoi,t,'test-vdb07-'||x.ten,now()-interval '1 day');
  INSERT INTO table_session(status) VALUES ('serving') RETURNING id INTO s;
  INSERT INTO table_session_member(table_session_id,dining_table_id) VALUES (s,t);
 END LOOP;
 FOR x IN SELECT * FROM (VALUES ('H2',5,'served'),('H2',31,'pending'),('H3',30,'pending'),('H4',10,'cho'),('H4',40,'pending')) AS v(ten,giay,viec) LOOP
  SELECT d.id, m.table_session_id INTO STRICT t, s FROM dining_table d JOIN table_session_member m ON m.dining_table_id=d.id WHERE d.label='test-vdb07-'||x.ten;
  INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,qr_code_id,submission_code,created_at)
  SELECT 'qr_table',CASE WHEN x.viec='cho' THEN 'pending_confirmation' ELSE 'in_progress' END,s,t,q.id,gen_random_uuid()::text,now()+make_interval(secs => x.giay)
  FROM qr_code q WHERE q.dining_table_id=t RETURNING id INTO o;
  -- Hai dòng: bánh ×2 thịt nhiều nhân, và canh. Lượt +5s ra hết bánh, canh còn ở bếp.
  lc := pg_temp.t225_line(o,ib,mb,'test-t225-banh',2,true,8000,ARRAY[thit,nhieu]);
  IF x.viec<>'cho' THEN
   PERFORM pg_temp.t225_job(o,(SELECT order_line_id FROM order_line_component WHERE id=lc),lc,'trang_banh',1,2,1,x.viec);
   PERFORM pg_temp.t225_job(o,(SELECT order_line_id FROM order_line_component WHERE id=lc),lc,'trang_banh',1,2,2,x.viec);
   PERFORM pg_temp.t225_job(o,NULL,NULL,'canh',NULL,NULL,1,x.viec);
  END IF;
  INSERT INTO order_line(sales_order_id,quantity,menu_item_id,item_name,unit_price_vnd,component_count,is_takeaway)
  VALUES (o,1,ic,'test-vdb07-canh',1000,1,x.giay=31) RETURNING id INTO l;
  INSERT INTO order_line_component(order_line_id,position,line_component_count,menu_component_id,component_name,quantity,takes_filling,base_price_vnd)
  VALUES (l,1,1,mc,'test-t225-canh',1,false,0) RETURNING id INTO lc;
  IF x.viec<>'cho' THEN PERFORM pg_temp.t225_job(o,l,lc,'canh',1,1,1,'pending'); END IF;
 END LOOP;
 INSERT INTO sales_order(channel_code,handover_code,status,customer_phone,customer_needed_at,submission_code,created_at)
 VALUES ('pickup','shop_pickup','in_progress','0900700020',now()+interval '1 hour',gen_random_uuid()::text,now()+interval '20 seconds') RETURNING id INTO o;
 lc := pg_temp.t225_line(o,ib,mb,'test-t225-banh',1,true,5000,ARRAY[thit]);
 PERFORM pg_temp.t225_job(o,(SELECT order_line_id FROM order_line_component WHERE id=lc),lc,'trang_banh',1,1,1,'pending');
END $$;
SET CONSTRAINTS ALL IMMEDIATE;
-- Fixture chưa có thống kê thì bộ lập kế hoạch đoán sai và mỗi lần đọc bảng chậm hàng chục lần.
ANALYZE;
