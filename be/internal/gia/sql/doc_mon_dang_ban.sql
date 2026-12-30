-- $1 = true: món chưa bán lần nào, để chủ quán soát giá (GET /menu-drafts, ADR-190 điểm 8); false: món khách gọi được.
-- name: DocMonDangBan :many
SELECT m.id, m.name, m.image_code FROM menu_item m
 LEFT JOIN (menu_item_category x JOIN menu_category c ON c.id = x.menu_category_id AND c.hidden_at IS NULL) ON x.menu_item_id = m.id
 WHERE CASE WHEN $1::boolean THEN m.first_sold_at IS NULL ELSE m.discontinued_at IS NULL OR m.discontinued_at > now() END ORDER BY c.display_order, x.display_order, m.id;
