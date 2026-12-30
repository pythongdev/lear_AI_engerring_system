-- Mức cộng khi bán lẻ của từng lựa chọn đang hiện, cho một suất của món: phụ thu × số phần nhận nhân, như hàm giá (03-ham-gia.md).
-- name: GoiYMuc :one
SELECT jsonb_build_object('items', coalesce(jsonb_agg(jsonb_build_object('menu_item_id', x.menu_item_id, 'surcharges', x.muc)
 ORDER BY x.menu_item_id), '[]'::jsonb))::jsonb AS result
FROM (SELECT g.menu_item_id, jsonb_agg(jsonb_build_object('menu_option_id', o.id, 'option_group_name', og.name,
   'option_name', o.name, 'surcharge_vnd', o.surcharge_vnd * coalesce((SELECT sum(ic.quantity) FROM menu_item_component ic
     JOIN menu_component c ON c.id = ic.menu_component_id
     WHERE ic.menu_item_id = g.menu_item_id AND ic.retired_at IS NULL AND c.takes_filling), 0)) ORDER BY og.id, o.id) AS muc
 FROM menu_item_option_group g JOIN option_group og ON og.id = g.option_group_id
 JOIN menu_option o ON o.option_group_id = og.id AND o.hidden_at IS NULL
 WHERE g.retired_at IS NULL GROUP BY g.menu_item_id) x;
