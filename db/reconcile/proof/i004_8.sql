-- kêu: I-004/8
-- Món mới lên menu với một thành phần không trạm nào, như cửa Thêm món trước SMN-01.
DO $$ DECLARE m bigint; c bigint; BEGIN
  INSERT INTO menu_component (name, base_price_vnd, takes_filling) VALUES ('test-chưa có trạm', 1000, false) RETURNING id INTO c;
  INSERT INTO menu_item (name) VALUES ('test-món bếp không thấy') RETURNING id INTO m;
  INSERT INTO menu_item_component (menu_item_id, menu_component_id, quantity) VALUES (m, c, 1);
END $$;
