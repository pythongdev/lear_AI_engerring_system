-- SMN-17 — ADR-190 điểm 11: gỡ thành phần, nhóm lựa chọn, trạm gắn nhầm là đặt mốc rút, không xoá (QD-50). Gắn lại là một dòng mới.
-- Ý định: docs/product/2-db/66-luoc-do-go-thu-gan-nham.md.
ALTER TABLE menu_item_component ADD COLUMN retired_at timestamptz;
ALTER TABLE menu_item_option_group ADD COLUMN retired_at timestamptz;
ALTER TABLE menu_component_station ADD COLUMN retired_at timestamptz;
ALTER TABLE menu_item_component ADD CONSTRAINT menu_item_component_retired_after_created_check
  CHECK (retired_at IS NULL OR retired_at >= created_at);
ALTER TABLE menu_item_option_group ADD CONSTRAINT menu_item_option_group_retired_after_created_check
  CHECK (retired_at IS NULL OR retired_at >= created_at);
ALTER TABLE menu_component_station ADD CONSTRAINT menu_component_station_retired_after_created_check
  CHECK (retired_at IS NULL OR retired_at >= created_at);

-- Khoá *một lần* nay chỉ tính dòng đang dùng; giữ nguyên tên để lời từ chối không đổi.
ALTER TABLE menu_item_component DROP CONSTRAINT menu_item_component_once_key;
ALTER TABLE menu_item_option_group DROP CONSTRAINT menu_item_option_group_once_key;
ALTER TABLE menu_component_station DROP CONSTRAINT menu_component_station_once_key;
CREATE UNIQUE INDEX menu_item_component_once_key ON menu_item_component (menu_item_id, menu_component_id) WHERE retired_at IS NULL;
CREATE UNIQUE INDEX menu_item_option_group_once_key ON menu_item_option_group (menu_item_id, option_group_id) WHERE retired_at IS NULL;
CREATE UNIQUE INDEX menu_component_station_once_key ON menu_component_station (menu_component_id, station_code) WHERE retired_at IS NULL;

-- Nhóm để khách chọn nhân: máy phải biết nhóm nào thì mới giữ được nó khi món còn phần nhận nhân. Dấu này là việc của migration nên tắt vết.
ALTER TABLE option_group ADD COLUMN chooses_filling boolean NOT NULL DEFAULT false;
ALTER TABLE option_group DISABLE TRIGGER option_group_record_revision_trg;
UPDATE option_group SET chooses_filling = true WHERE name = 'Nhân';
ALTER TABLE option_group ENABLE TRIGGER option_group_record_revision_trg;

-- Dòng cuối cùng không gỡ được: món rỗng thì giá 0đ, thành phần không trạm thì bếp không thấy việc. Kiểm lúc COMMIT để đổi hết trong một lần lưu.
CREATE FUNCTION menu_active_line_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
BEGIN
  IF TG_TABLE_NAME = 'menu_item_component' THEN
    IF NOT EXISTS (SELECT 1 FROM menu_item_component WHERE menu_item_id = NEW.menu_item_id AND retired_at IS NULL) THEN
      RAISE EXCEPTION 'món % phải còn ít nhất một thành phần', NEW.menu_item_id
        USING ERRCODE = 'check_violation', CONSTRAINT = 'menu_item_active_component_check';
    END IF;
  ELSIF NOT EXISTS (SELECT 1 FROM menu_component_station WHERE menu_component_id = NEW.menu_component_id AND retired_at IS NULL) THEN
    RAISE EXCEPTION 'thành phần % phải còn ít nhất một trạm', NEW.menu_component_id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'menu_component_active_station_check';
  END IF;
  RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION menu_active_line_guard() FROM PUBLIC;
CREATE CONSTRAINT TRIGGER menu_item_active_component_check AFTER UPDATE ON menu_item_component
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW WHEN (NEW.retired_at IS NOT NULL) EXECUTE FUNCTION menu_active_line_guard();
CREATE CONSTRAINT TRIGGER menu_component_active_station_check AFTER UPDATE ON menu_component_station
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW WHEN (NEW.retired_at IS NOT NULL) EXECUTE FUNCTION menu_active_line_guard();

-- Đặt mức phụ thu trong combo: nhóm đã gỡ khỏi món thì lựa chọn của nó không còn thuộc món (bản của 20261015120000 cộng mốc rút).
CREATE OR REPLACE FUNCTION menu_combo_item_option_surcharge_option_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = shop, pg_temp AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM menu_combo_item WHERE id = NEW.menu_combo_item_id)
     AND EXISTS (SELECT 1 FROM menu_option WHERE id = NEW.menu_option_id)
     AND NOT EXISTS (
       SELECT 1 FROM menu_combo_item ci
       JOIN menu_item_option_group g ON g.menu_item_id = ci.menu_item_id AND g.retired_at IS NULL
       JOIN menu_option o ON o.option_group_id = g.option_group_id
       WHERE ci.id = NEW.menu_combo_item_id AND o.id = NEW.menu_option_id) THEN
    RAISE EXCEPTION 'lựa chọn % không thuộc nhóm nào mà món của dòng combo % mang', NEW.menu_option_id, NEW.menu_combo_item_id
      USING ERRCODE = 'check_violation', CONSTRAINT = 'menu_combo_item_option_surcharge_option_of_item_check';
  END IF;
  RETURN NEW;
END $$;
