-- Món đang có: thành phần mới có hiệu lực đúng mốc của lần gỡ hay đổi số phần cuối cùng trong lần lưu này, không có thì lúc ghi thật. now() là
-- lúc lần lưu BẮT ĐẦU: để mặc định thì đơn đặt lúc lần lưu còn đợi khoá thấy cả thứ cũ lẫn thứ mới, khách trả hai lần. Món vừa tạo giữ now().
-- name: GanThanhPhan :exec
INSERT INTO menu_item_component (menu_item_id, menu_component_id, quantity, created_at) VALUES ($1, $2, $3, (SELECT CASE WHEN m.created_at = now() THEN now() ELSE COALESCE(
  (SELECT max(r.revised_at) FROM record_revision r JOIN menu_item_component c ON c.id = r.target_row
   WHERE r.target_table_code = 'menu_item_component' AND c.menu_item_id = m.id AND r.revised_at >= now()), clock_timestamp()) END
 FROM menu_item m WHERE m.id = $1));
