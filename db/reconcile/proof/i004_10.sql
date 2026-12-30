-- kêu: I-004/10
-- Món đang bán có mọi thành phần đã rút mà trigger giữ dòng cuối bị bỏ qua, như dữ liệu khôi phục từ bản sao.
DO $$ DECLARE m bigint; BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-004/10', true);
  INSERT INTO menu_item (name) VALUES ('test-món rỗng') RETURNING id INTO m;
  INSERT INTO menu_item_component (menu_item_id, menu_component_id, quantity, retired_at)
  SELECT m, menu_component_id, 1, clock_timestamp() FROM menu_component_station WHERE retired_at IS NULL ORDER BY id LIMIT 1;
END $$;
