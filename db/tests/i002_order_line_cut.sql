-- VDB-12, ADR-191 (I-002, I-004, I-009, I-018, I-020, I-034): sổ bớt món và view phần còn lại. Fixture tự dựng, db-check rollback.
DO $$
DECLARE p bigint; s bigint; t bigint; o bigint; c bigint; m bigint; cb bigint; goc bigint; combo bigint; con bigint; j bigint; b bigint;
        ten text; r record;
BEGIN
 INSERT INTO person(display_name) VALUES ('test-vdb12-quầy') RETURNING id INTO p;
 PERFORM set_config('shop.actor_person_id',p::text,true);
 PERFORM set_config('shop.revision_reason','test-vdb12',true);
 INSERT INTO menu_component(name,base_price_vnd,takes_filling) VALUES ('test-vdb12-bánh',100,true) RETURNING id INTO c;
 INSERT INTO menu_item(name) VALUES ('test-vdb12-món') RETURNING id INTO m;
 INSERT INTO menu_combo(name,price_vnd) VALUES ('test-vdb12-combo',900) RETURNING id INTO cb;
 INSERT INTO menu_combo_item(menu_combo_id,menu_item_id,quantity) VALUES (cb,m,2);
 INSERT INTO dining_table(label) VALUES ('test-vdb12') RETURNING id INTO t;
 INSERT INTO table_session(status) VALUES ('serving') RETURNING id INTO s;
 INSERT INTO table_session_member(table_session_id,dining_table_id) VALUES(s,t);
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,submission_code)
 VALUES ('staff_pos','in_progress',s,t,gen_random_uuid()::text) RETURNING id INTO o;
 INSERT INTO order_line(sales_order_id,quantity,menu_item_id,item_name,unit_price_vnd,component_count)
 VALUES (o,3,m,'test-món',200,1) RETURNING id INTO goc;
 INSERT INTO order_line(sales_order_id,quantity,menu_combo_id,item_name,unit_price_vnd) VALUES (o,2,cb,'test-combo',900) RETURNING id INTO combo;
 INSERT INTO order_line(sales_order_id,quantity,menu_item_id,item_name,unit_price_vnd,component_count,parent_order_line_id)
 VALUES (o,4,m,'test-món',50,1,combo) RETURNING id INTO con;
 INSERT INTO order_line_component(order_line_id,position,line_component_count,menu_component_id,component_name,quantity,takes_filling,base_price_vnd)
 VALUES (goc,1,1,c,'test-bánh',2,true,100),(con,1,1,c,'test-bánh',1,true,100);
 SET CONSTRAINTS ALL IMMEDIATE;

 SET LOCAL ROLE shop_app;
 INSERT INTO order_line_cut(order_line_id,quantity,served_quantity,reason,submission_code) VALUES
  (goc,1,0,'Khách đổi ý','11111111-1111-4111-8111-111111111111'),(combo,1,1,'Gọi nhầm','11111111-1111-4111-8111-111111111111');
 RESET ROLE;
 SELECT string_agg(l.quantity||'×'||l.line_total_vnd,' ' ORDER BY l.id) INTO ten FROM order_line_remaining l WHERE l.sales_order_id=o;
 IF ten IS DISTINCT FROM '2×400 1×900 2×100' THEN RAISE EXCEPTION 'I-002: phần còn lại sai: %',ten; END IF;
 IF (SELECT string_agg(l.quantity||'×'||l.line_total_vnd,' ' ORDER BY l.id) FROM order_line l WHERE l.sales_order_id=o) <> '3×600 2×1800 4×200' THEN
  RAISE EXCEPTION 'I-009: ảnh chụp của dòng đơn bị đổi'; END IF;
 IF NOT EXISTS (SELECT 1 FROM order_line_cut WHERE order_line_id=goc AND person_id=p AND created_at IS NOT NULL) THEN
  RAISE EXCEPTION 'I-018: lần bớt không mang người'; END IF;

 -- Bớt quá số còn lại, bớt thẳng vào suất của combo, lý do rỗng, số đã ra quá số bớt.
 FOR r IN SELECT * FROM (VALUES (goc,3,0,'x','order_line_cut_within_ordered_check'),(con,1,0,'x','order_line_cut_root_line_check'),
   (goc,1,0,'  ','order_line_cut_reason_not_blank_check'),(goc,1,2,'x','order_line_cut_served_quantity_check'),
   (goc,0,0,'x','order_line_cut_quantity_positive_check')) AS v(dong,so,ra,ly_do,ten) LOOP
  BEGIN
   INSERT INTO order_line_cut(order_line_id,quantity,served_quantity,reason,submission_code) VALUES(r.dong,r.so,r.ra,r.ly_do,gen_random_uuid()::text);
   RAISE EXCEPTION 'nhận lần bớt sai: %',r.ten;
  EXCEPTION WHEN check_violation THEN
   GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
   IF ten <> r.ten THEN RAISE EXCEPTION 'sai tên từ chối: % thay vì %',ten,r.ten; END IF;
  END;
 END LOOP;
 -- Bớt nốt thì dòng, và mọi suất của combo, rời view.
 INSERT INTO order_line_cut(order_line_id,quantity,served_quantity,reason,submission_code) VALUES
  (goc,2,0,'x','22222222-2222-4222-8222-222222222222'),(combo,1,0,'x','22222222-2222-4222-8222-222222222222');
 IF EXISTS (SELECT 1 FROM order_line_remaining WHERE sales_order_id=o) THEN RAISE EXCEPTION 'dòng đã bớt hết còn trong view'; END IF;

 -- Không sửa, không xoá sổ.
 IF has_any_column_privilege('shop_app','order_line_cut','UPDATE') OR has_table_privilege('shop_app','order_line_cut','DELETE')
    OR has_table_privilege('shop_app','order_line_remaining','INSERT') THEN RAISE EXCEPTION 'shop_app sửa được sổ bớt món'; END IF;

 -- Dấu mang về: dòng gốc và dòng con đổi trong một câu, có vết; vai ứng dụng không cần quyền nào khác.
 SET LOCAL ROLE shop_app;
 UPDATE order_line SET is_takeaway = true WHERE id = combo OR parent_order_line_id = combo;
 RESET ROLE;
 IF (SELECT count(*) FROM record_revision WHERE target_table_code='order_line' AND target_row IN (combo,con) AND person_id=p) <> 2 THEN
  RAISE EXCEPTION 'I-018: đổi dấu mang về không để vết'; END IF;

 -- returned giữ mục mẻ và chặn lùi mẻ.
 INSERT INTO station_job(sales_order_id,station_code,position) VALUES(o,'canh',1) RETURNING id INTO j;
 INSERT INTO production_batch DEFAULT VALUES RETURNING id INTO b;
 SET CONSTRAINTS ALL DEFERRED;
 INSERT INTO production_batch_item(production_batch_id,made_for_station_job_id,station_job_id) VALUES(b,j,j);
 UPDATE station_job SET status='made' WHERE id=j;
 UPDATE station_job SET status='served' WHERE id=j;
 UPDATE station_job SET status='returned' WHERE id=j;
 SET CONSTRAINTS ALL IMMEDIATE;
 SET CONSTRAINTS ALL DEFERRED;
 BEGIN
  UPDATE production_batch SET rolled_back_at=clock_timestamp(),rolled_back_by_person_id=p WHERE id=b;
  RAISE EXCEPTION 'lùi được mẻ có món khách trả lại';
 EXCEPTION WHEN check_violation THEN
  GET STACKED DIAGNOSTICS ten = CONSTRAINT_NAME;
  IF ten <> 'production_batch_no_discarded_jobs_check' THEN RAISE EXCEPTION 'sai tên từ chối: %',ten; END IF;
 END;
END $$;
