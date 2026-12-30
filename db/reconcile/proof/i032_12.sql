-- kêu: I-032/10
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Người đứng quầy')::text, true);
END $$;
INSERT INTO menu_combo_price_decision (menu_combo_id) SELECT min(id) FROM menu_combo;
