-- kêu: I-032/9
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-032/9', true);
END $$;
ALTER TABLE menu_item DISABLE TRIGGER menu_item_first_sold_trg;
ALTER TABLE menu_item DROP CONSTRAINT menu_item_never_sold_is_discontinued_check;
UPDATE menu_item SET first_sold_at = NULL WHERE id = (SELECT min(menu_item_id) FROM order_line);
