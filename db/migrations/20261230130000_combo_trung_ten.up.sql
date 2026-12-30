-- SMN-13 — ADR-190 điểm 7: hai combo đang hiện không trùng tên (I-032). Ý định: docs/product/2-db/63-luoc-do-combo-trung-ten.md.
-- Đang có hai combo trùng tên cùng hiện thì dừng và nói tên: giữ cái nào là việc của chủ quán, không tự đổi.
DO $$
DECLARE ten text;
BEGIN
  SELECT string_agg(name, ', ') INTO ten
  FROM (SELECT name FROM menu_combo WHERE hidden_at IS NULL GROUP BY name HAVING count(*) > 1) x;
  IF ten IS NOT NULL THEN
    RAISE EXCEPTION 'đang có nhiều combo cùng tên cùng hiện: %', ten
      USING HINT = 'chủ quán ẩn hoặc đổi tên bớt ở trang Combo rồi chạy lại';
  END IF;
END $$;
CREATE UNIQUE INDEX menu_combo_active_name_key ON menu_combo (name) WHERE hidden_at IS NULL;
