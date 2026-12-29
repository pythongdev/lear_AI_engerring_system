-- VDB-07 A6: một buổi đông — mười lăm bàn, mỗi bàn bốn lượt (ra hết · ra dở · còn chờ bếp · chờ quầy duyệt), mỗi lượt ba dòng, và mười đơn
-- đến lấy. Chạy SAU testdata/service_board.sql trong cùng giao dịch rollback (dùng lại pg_temp.t225_line, pg_temp.t225_job, món test-t225-*).
SET CONSTRAINTS ALL DEFERRED;
DO $$
DECLARE t bigint; s bigint; o bigint; lc bigint; ma bigint; nguoi bigint; mb bigint; mc bigint; ib bigint; ic bigint; thit bigint; nhieu bigint;
 i integer; k integer; d integer; v integer; st text;
BEGIN
 SELECT id INTO STRICT nguoi FROM person WHERE display_name='test-t225-quay';
 SELECT id INTO STRICT mb FROM menu_component WHERE name='test-t225-banh';
 SELECT id INTO STRICT mc FROM menu_component WHERE name='test-t225-canh';
 SELECT id INTO STRICT ib FROM menu_item WHERE name='test-t225-mon-banh';
 SELECT id INTO STRICT ic FROM menu_item WHERE name='test-t225-mon-canh';
 SELECT id INTO STRICT thit FROM menu_option WHERE name='test-t225-thit';
 SELECT id INTO STRICT nhieu FROM menu_option WHERE name='test-t225-nhieu';
 INSERT INTO menu_component_station(menu_component_id,station_code) VALUES (mb,'trang_banh'),(mb,'gap_banh'),(mc,'canh') ON CONFLICT DO NOTHING;
 FOR i IN 1..15 LOOP
  INSERT INTO dining_table(label) VALUES ('test-vdb07-dong-'||lpad(i::text,2,'0')) RETURNING id INTO t;
  INSERT INTO qr_code(person_id,dining_table_id,code,issued_at) VALUES (nguoi,t,'test-vdb07-dong-'||i,now()-interval '1 day') RETURNING id INTO ma;
  INSERT INTO table_session(status) VALUES ('serving') RETURNING id INTO s;
  INSERT INTO table_session_member(table_session_id,dining_table_id) VALUES (s,t);
  FOR k IN 1..4 LOOP
   INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,qr_code_id,submission_code,created_at)
   VALUES ('qr_table',CASE WHEN k=4 THEN 'pending_confirmation' ELSE 'in_progress' END,s,t,ma,gen_random_uuid()::text,
           now()-make_interval(secs => (100-i)-(k*20))) RETURNING id INTO o;
   FOR d IN 1..3 LOOP
    IF d=2 THEN lc := pg_temp.t225_line(o,ic,mc,'test-t225-canh',1,false,1000,ARRAY[]::bigint[]);
    ELSE lc := pg_temp.t225_line(o,ib,mb,'test-t225-banh',2,true,8000,CASE WHEN d=1 THEN ARRAY[thit,nhieu] ELSE ARRAY[thit] END); END IF;
    CONTINUE WHEN k=4;
    st := CASE WHEN k=1 OR (k=2 AND d<3) THEN 'served' ELSE 'pending' END;
    IF d=2 THEN PERFORM pg_temp.t225_job(o,(SELECT order_line_id FROM order_line_component WHERE id=lc),lc,'canh',1,1,1,st);
    ELSE FOR v IN 1..2 LOOP
     PERFORM pg_temp.t225_job(o,(SELECT order_line_id FROM order_line_component WHERE id=lc),lc,'trang_banh',1,2,v,st);
     PERFORM pg_temp.t225_job(o,(SELECT order_line_id FROM order_line_component WHERE id=lc),lc,'gap_banh',1,2,v,st);
    END LOOP; END IF;
   END LOOP;
   IF k<4 THEN PERFORM pg_temp.t225_job(o,NULL,NULL,'canh',NULL,NULL,1,CASE WHEN k=1 THEN 'served' ELSE 'pending' END); END IF;
  END LOOP;
 END LOOP;
 FOR i IN 1..10 LOOP
  INSERT INTO sales_order(channel_code,handover_code,status,customer_phone,customer_needed_at,submission_code,created_at)
  VALUES ('pickup','shop_pickup','in_progress','09007000'||lpad(i::text,2,'0'),now()+interval '1 hour',gen_random_uuid()::text,now()-make_interval(secs => i*7)) RETURNING id INTO o;
  lc := pg_temp.t225_line(o,ib,mb,'test-t225-banh',1,true,5000,ARRAY[thit]);
  PERFORM pg_temp.t225_job(o,(SELECT order_line_id FROM order_line_component WHERE id=lc),lc,'trang_banh',1,1,1,'pending');
 END LOOP;
END $$;
SET CONSTRAINTS ALL IMMEDIATE;
-- Database đang chạy có thống kê; fixture thì chưa, và bộ lập kế hoạch đoán sai mười mấy lần.
ANALYZE;
