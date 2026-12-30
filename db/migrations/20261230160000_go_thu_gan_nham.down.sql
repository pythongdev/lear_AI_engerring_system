-- Đường lùi của 20261230160000_go_thu_gan_nham.up.sql (SMN-17). Đã gỡ thứ gì thì từ chối: bỏ cột là thứ ấy quay lại món và khách lại phải trả.
LOCK TABLE menu_item_component, menu_item_option_group, menu_component_station IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE n bigint;
BEGIN
  SELECT (SELECT count(*) FROM menu_item_component WHERE retired_at IS NOT NULL)
       + (SELECT count(*) FROM menu_item_option_group WHERE retired_at IS NOT NULL)
       + (SELECT count(*) FROM menu_component_station WHERE retired_at IS NOT NULL) INTO n;
  IF n > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: đang giữ % dòng đã gỡ khỏi món hay thành phần', n
      USING HINT = 'sửa bằng một migration mới đi tới (07-thu-tu-migration.md)';
  END IF;
END $$;
CREATE OR REPLACE FUNCTION menu_combo_item_option_surcharge_option_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM menu_combo_item WHERE id = NEW.menu_combo_item_id)
     AND EXISTS (SELECT 1 FROM menu_option WHERE id = NEW.menu_option_id)
     AND NOT EXISTS (
       SELECT 1 FROM menu_combo_item ci
       JOIN menu_item_option_group g ON g.menu_item_id = ci.menu_item_id
       JOIN menu_option o ON o.option_group_id = g.option_group_id
       WHERE ci.id = NEW.menu_combo_item_id AND o.id = NEW.menu_option_id) THEN
    RAISE EXCEPTION 'lựa chọn % không thuộc nhóm nào mà món của dòng combo % mang', NEW.menu_option_id, NEW.menu_combo_item_id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'menu_combo_item_option_surcharge_option_of_item_check';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER menu_item_active_component_check ON menu_item_component;
DROP TRIGGER menu_component_active_station_check ON menu_component_station;
DROP FUNCTION menu_active_line_guard();
DROP INDEX menu_item_component_once_key;
DROP INDEX menu_item_option_group_once_key;
DROP INDEX menu_component_station_once_key;
ALTER TABLE menu_item_component ADD CONSTRAINT menu_item_component_once_key UNIQUE (menu_item_id, menu_component_id);
ALTER TABLE menu_item_option_group ADD CONSTRAINT menu_item_option_group_once_key UNIQUE (menu_item_id, option_group_id);
ALTER TABLE menu_component_station ADD CONSTRAINT menu_component_station_once_key UNIQUE (menu_component_id, station_code);
ALTER TABLE menu_item_component DROP COLUMN retired_at;
ALTER TABLE menu_item_option_group DROP COLUMN retired_at;
ALTER TABLE menu_component_station DROP COLUMN retired_at;
ALTER TABLE option_group DROP COLUMN chooses_filling;
