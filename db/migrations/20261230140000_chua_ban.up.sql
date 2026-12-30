-- SMN-14 — ADR-190 điểm 8: món, combo mới chờ soát rồi mới bán (I-032). Ý định: docs/product/2-db/64-luoc-do-chua-ban.md.
-- first_sold_at trống nghĩa là chưa bán bao giờ; khi ấy món đang ngừng, combo đang ẩn, nên mọi chỗ chặn sẵn vẫn đúng.
ALTER TABLE menu_item ADD COLUMN first_sold_at timestamptz;
ALTER TABLE menu_combo ADD COLUMN first_sold_at timestamptz;

-- Mọi thứ có từ trước đều đã qua lúc bán ngay khi tạo: kể cả món đang ngừng, combo đang ẩn (A4). Việc của migration nên tắt vết.
ALTER TABLE menu_item DISABLE TRIGGER menu_item_record_revision_trg;
ALTER TABLE menu_combo DISABLE TRIGGER menu_combo_record_revision_trg;
UPDATE menu_item SET first_sold_at = created_at;
UPDATE menu_combo SET first_sold_at = created_at;
ALTER TABLE menu_item ENABLE TRIGGER menu_item_record_revision_trg;
ALTER TABLE menu_combo ENABLE TRIGGER menu_combo_record_revision_trg;

ALTER TABLE menu_item ADD CONSTRAINT menu_item_never_sold_is_discontinued_check
  CHECK (first_sold_at IS NOT NULL OR discontinued_at IS NOT NULL);
ALTER TABLE menu_combo ADD CONSTRAINT menu_combo_never_sold_is_hidden_check
  CHECK (first_sold_at IS NOT NULL OR hidden_at IS NOT NULL);

-- Mốc do trigger quyết, lệnh sửa có ghi cột cũng không ăn: bán lần đầu thì đặt, chưa bán thì trống, đã đặt thì không đổi và không xoá được nữa.
CREATE FUNCTION menu_item_first_sold() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.first_sold_at IS NOT NULL THEN
    NEW.first_sold_at := OLD.first_sold_at;
  ELSIF TG_OP = 'UPDATE' THEN
    NEW.first_sold_at := CASE WHEN NEW.discontinued_at IS NULL THEN now() END;
  ELSIF NEW.discontinued_at IS NULL AND NEW.first_sold_at IS NULL THEN
    NEW.first_sold_at := NEW.created_at;
  END IF;
  RETURN NEW;
END $$;
CREATE FUNCTION menu_combo_first_sold() RETURNS trigger
LANGUAGE plpgsql SET search_path = shop, pg_temp AS $$
BEGIN
  IF TG_OP = 'UPDATE' AND OLD.first_sold_at IS NOT NULL THEN
    NEW.first_sold_at := OLD.first_sold_at;
  ELSIF TG_OP = 'UPDATE' THEN
    NEW.first_sold_at := CASE WHEN NEW.hidden_at IS NULL THEN now() END;
  ELSIF NEW.hidden_at IS NULL AND NEW.first_sold_at IS NULL THEN
    NEW.first_sold_at := NEW.created_at;
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION menu_item_first_sold() FROM PUBLIC;
REVOKE ALL ON FUNCTION menu_combo_first_sold() FROM PUBLIC;
CREATE TRIGGER menu_item_first_sold_trg BEFORE INSERT OR UPDATE ON menu_item
  FOR EACH ROW EXECUTE FUNCTION menu_item_first_sold();
CREATE TRIGGER menu_combo_first_sold_trg BEFORE INSERT OR UPDATE ON menu_combo
  FOR EACH ROW EXECUTE FUNCTION menu_combo_first_sold();
