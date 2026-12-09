-- QR-02 (ADR-153 điểm 1): Claude viết trước khi giao. Chạy SAU testdata/service_board.sql và testdata/theo_doi.sql trong
-- cùng giao dịch rollback (dùng lại pg_temp.t225_line, pg_temp.t225_job, món test-t225-*). Codex được sửa chi tiết câu
-- INSERT cho khớp ràng buộc, KHÔNG được đổi trạng thái đơn, trạng thái việc, kênh hay mốc của từng đơn.
-- Mọi mốc ở SAU now() để không đơn nào của bàn G đứng trước bàn A hay B (giữ orders_ahead của theo_doi_test.go).
SET CONSTRAINTS ALL DEFERRED;
DO $$
DECLARE nguoi bigint; tg bigint; sg bigint; ma_g bigint; mb bigint; ib bigint; thit bigint; o bigint; lc bigint; l bigint;
BEGIN
 SELECT id INTO STRICT nguoi FROM person WHERE display_name='test-t225-quay';
 SELECT id INTO STRICT mb FROM menu_component WHERE name='test-t225-banh';
 SELECT id INTO STRICT ib FROM menu_item WHERE name='test-t225-mon-banh';
 SELECT id INTO STRICT thit FROM menu_option WHERE name='test-t225-thit';

 INSERT INTO dining_table(label) VALUES ('test-qr02-G') RETURNING id INTO tg;
 INSERT INTO qr_code(person_id,dining_table_id,code,issued_at) VALUES (nguoi,tg,'test-qr02-G',now()-interval '1 day') RETURNING id INTO ma_g;
 INSERT INTO table_session(status) VALUES ('open') RETURNING id INTO sg;
 INSERT INTO table_session_member(table_session_id,dining_table_id) VALUES (sg,tg);

 -- Lượt 1 (+1s): đã duyệt, việc made + served ⇒ kitchen_done. Giá 5000.
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,qr_code_id,submission_code,created_at)
 VALUES ('qr_table','in_progress',sg,tg,ma_g,gen_random_uuid()::text,now()+interval '1 second') RETURNING id INTO o;
 lc := pg_temp.t225_line(o,ib,mb,'test-t225-banh',2,true,5000,ARRAY[thit]);
 PERFORM pg_temp.t225_job(o,(SELECT order_line_id FROM order_line_component WHERE id=lc),lc,'trang_banh',1,2,1,'made');
 PERFORM pg_temp.t225_job(o,(SELECT order_line_id FROM order_line_component WHERE id=lc),lc,'trang_banh',1,2,2,'served');

 -- Đơn huỷ (+2s): không thành lượt, không chiếm số thứ tự.
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,qr_code_id,submission_code,created_at)
 VALUES ('qr_table','cancelled',sg,tg,ma_g,gen_random_uuid()::text,now()+interval '2 seconds') RETURNING id INTO o;
 lc := pg_temp.t225_line(o,ib,mb,'test-t225-banh',1,true,9000,ARRAY[thit]);

 -- Lượt 2 (+3s): đã duyệt, còn một việc pending ⇒ in_kitchen. Giá 7000.
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,qr_code_id,submission_code,created_at)
 VALUES ('qr_table','in_progress',sg,tg,ma_g,gen_random_uuid()::text,now()+interval '3 seconds') RETURNING id INTO o;
 lc := pg_temp.t225_line(o,ib,mb,'test-t225-banh',1,true,7000,ARRAY[thit]);
 PERFORM pg_temp.t225_job(o,(SELECT order_line_id FROM order_line_component WHERE id=lc),lc,'trang_banh',1,1,1,'pending');

 -- Lượt 3 (+4s): chờ quầy duyệt ⇒ awaiting_counter; dòng 'test-qr02-cho' ×3, giá 4000.
 INSERT INTO sales_order(channel_code,status,table_session_id,dining_table_id,qr_code_id,submission_code,created_at)
 VALUES ('qr_table','pending_confirmation',sg,tg,ma_g,gen_random_uuid()::text,now()+interval '4 seconds') RETURNING id INTO o;
 INSERT INTO order_line(sales_order_id,quantity,menu_item_id,item_name,unit_price_vnd,component_count)
 VALUES (o,3,ib,'test-qr02-cho',4000,1) RETURNING id INTO l;
 INSERT INTO order_line_component(order_line_id,position,line_component_count,menu_component_id,component_name,quantity,takes_filling,base_price_vnd)
 VALUES (l,1,1,mb,'test-t225-banh',1,true,100);
END $$;
SET CONSTRAINTS ALL IMMEDIATE;
