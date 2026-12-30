-- SMN-01 — ADR-190 điểm 2: gắn thêm nhóm lựa chọn vào món, hay trạm vào thành phần, là một lần sửa và phải để vết (I-018).
-- Ý định: docs/product/2-db/59-luoc-do-vet-gan-nhom-tram.md. Hàm dưới là bản của 20261012120000 cộng hai nhánh.
CREATE OR REPLACE FUNCTION record_revision_capture_added_line() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
DECLARE
  v_reason text := NULLIF(btrim(current_setting('shop.revision_reason', true)), '');
  v_parent_table text;
  v_parent_key   text;
  v_parent_id    bigint;
  v_parent       jsonb;
  v_lines        jsonb;
BEGIN
  CASE TG_TABLE_NAME
    WHEN 'order_line'          THEN v_parent_table := 'sales_order';   v_parent_key := 'sales_order_id';
    WHEN 'menu_item_component' THEN v_parent_table := 'menu_item';     v_parent_key := 'menu_item_id';
    WHEN 'menu_item_option_group' THEN v_parent_table := 'menu_item';  v_parent_key := 'menu_item_id';
    WHEN 'menu_component_station' THEN v_parent_table := 'menu_component'; v_parent_key := 'menu_component_id';
    WHEN 'cash_count_line' THEN
      -- Giữ hành vi đếm lần đầu; chỉ đường sửa ngày từng ký cần vết thêm xấp.
      IF NOT EXISTS (SELECT 1 FROM cash_count c JOIN reconciled_day r ON r.sale_date = c.sale_date
                     WHERE c.id = NEW.cash_count_id) THEN RETURN NULL; END IF;
      v_parent_table := 'cash_count'; v_parent_key := 'cash_count_id';
    WHEN 'opening_float_line'  THEN v_parent_table := 'opening_float'; v_parent_key := 'opening_float_id';
  END CASE;
  v_parent_id := (to_jsonb(NEW) ->> v_parent_key)::bigint;
  EXECUTE format('SELECT to_jsonb(p) FROM %I p WHERE p.id = $1 AND (p.created_at < $2 OR $3)', v_parent_table)
    INTO v_parent USING v_parent_id, NEW.created_at, TG_TABLE_NAME = 'cash_count_line';
  -- Dòng tạo cùng lúc với cha là nội dung lúc tạo, không phải lần sửa (bước 17).
  IF v_parent IS NULL THEN
    RETURN NULL;
  END IF;
  IF v_reason IS NULL THEN
    RAISE EXCEPTION '%: thêm dòng vào % % đã có mà giao dịch không khai lý do — mọi lần đổi phải để lại vết',
        TG_TABLE_NAME, v_parent_table, v_parent_id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'record_revision_reason_declared_check',
            HINT = 'khai shop.revision_reason và shop.actor_person_id trong giao dịch trước câu thêm';
  END IF;
  EXECUTE format('SELECT coalesce(jsonb_agg(to_jsonb(c) ORDER BY c.id), ''[]''::jsonb) '
                 'FROM %I c WHERE c.%I = $1 AND c.id < $2', TG_TABLE_NAME, v_parent_key)
    INTO v_lines USING v_parent_id, NEW.id;
  INSERT INTO record_revision (target_table_code, target_row, before_image, after_image, reason,
                               person_id)
  VALUES (v_parent_table, v_parent_id,
          v_parent || jsonb_build_object(TG_TABLE_NAME, v_lines),
          v_parent || jsonb_build_object(TG_TABLE_NAME, v_lines || jsonb_build_array(to_jsonb(NEW))),
          v_reason, actor_person_id());
  RETURN NULL;
END $$;

CREATE TRIGGER menu_item_option_group_added_line_trg AFTER INSERT ON menu_item_option_group
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture_added_line();
CREATE TRIGGER menu_component_station_added_line_trg AFTER INSERT ON menu_component_station
  FOR EACH ROW EXECUTE FUNCTION record_revision_capture_added_line();
