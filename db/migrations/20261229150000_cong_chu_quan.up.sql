-- TKY-23 — ADR-187 điểm 2: loại chi nào là công của chủ quán, khoản trừ trên sổ mà tiền không rời tay chủ quán.
-- Ý định và ánh xạ: docs/product/2-db/54-luoc-do-cong-chu-quan.md.
ALTER TABLE expense_category
  ADD COLUMN owner_wage boolean NOT NULL DEFAULT false,
  -- Tiền không rời tay chủ quán thì không rời két, và không phải thứ nhập về đếm lượng. Hai cờ kia không ai sửa được sau khi tạo.
  ADD CONSTRAINT expense_category_owner_wage_not_from_till_check CHECK (NOT (owner_wage AND paid_from_till)),
  ADD CONSTRAINT expense_category_owner_wage_not_supply_check CHECK (NOT (owner_wage AND tracks_supply));
GRANT UPDATE (owner_wage) ON expense_category TO shop_app;
