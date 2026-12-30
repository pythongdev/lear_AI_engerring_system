-- kêu: I-032/1
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-032/1 tên combo', true);
END $$;
DROP INDEX menu_combo_active_name_key;
WITH goc AS (SELECT id, name, price_vnd FROM menu_combo WHERE hidden_at IS NULL ORDER BY id LIMIT 1),
moi AS (INSERT INTO menu_combo (name, price_vnd) SELECT name, price_vnd FROM goc RETURNING id)
INSERT INTO menu_combo_item (menu_combo_id, menu_item_id, quantity) SELECT id, (SELECT min(id) FROM menu_item WHERE discontinued_at IS NULL), 1 FROM moi;
