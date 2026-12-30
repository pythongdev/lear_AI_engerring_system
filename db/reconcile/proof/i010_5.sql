-- kêu: I-010/5
-- Món có phần nhận nhân lên menu mà không mang nhóm Nhân, như cửa Thêm món trước SMN-01.
DO $$ DECLARE m bigint; BEGIN
  INSERT INTO menu_item (name) VALUES ('test-bánh không chọn được nhân') RETURNING id INTO m;
  INSERT INTO menu_item_component (menu_item_id, menu_component_id, quantity)
  SELECT m, c.id, 1 FROM menu_component c JOIN menu_component_station s ON s.menu_component_id = c.id
  WHERE c.takes_filling ORDER BY c.id LIMIT 1;
END $$;
