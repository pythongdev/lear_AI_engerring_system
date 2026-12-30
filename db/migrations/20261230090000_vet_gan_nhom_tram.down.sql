-- Đường lùi của 20261230090000_vet_gan_nhom_tram.up.sql (SMN-01). Đã có vết gắn nhóm hay trạm thì từ chối: gỡ trigger lúc ấy là
-- để lần gắn sau đi qua không vết (cùng lối bước 17).
DO $$
DECLARE n bigint;
BEGIN
  SELECT count(*) INTO n FROM record_revision
  WHERE (target_table_code = 'menu_item' AND after_image ? 'menu_item_option_group')
     OR (target_table_code = 'menu_component' AND after_image ? 'menu_component_station');
  IF n > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: record_revision đang giữ % vết gắn nhóm lựa chọn hay trạm', n
      USING HINT = 'lùi trên dữ liệu đã ghi bằng một migration mới đi tới (07-thu-tu-migration.md)';
  END IF;
END $$;

DROP TRIGGER menu_component_station_added_line_trg ON menu_component_station;
DROP TRIGGER menu_item_option_group_added_line_trg ON menu_item_option_group;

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
