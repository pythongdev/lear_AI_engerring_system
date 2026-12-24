-- I-037 — ADR-135, T-278: liên kết Google người làm là dấu cấp của chủ quán, không phải quyền của khách.

-- @@ I-037/1 — liên kết thiếu account, Google khách đã lưu, người cấp hoặc mốc tạo
SELECT g.id FROM account_google_identity g
LEFT JOIN account a ON a.id = g.account_id
LEFT JOIN customer_google_identity c ON c.id = g.customer_google_identity_id
LEFT JOIN person p ON p.id = g.created_by_person_id
WHERE a.id IS NULL OR c.id IS NULL OR p.id IS NULL OR g.created_at IS NULL
   OR g.created_at < a.created_at OR NOT p.is_owner

-- @@ I-037/2 — một account hoặc một Google bị gắn nhiều lần
SELECT g.id FROM account_google_identity g
WHERE EXISTS (SELECT 1 FROM account_google_identity x WHERE x.id <> g.id AND
              (x.account_id = g.account_id OR x.customer_google_identity_id = g.customer_google_identity_id))

-- @@ I-037/3 — liên kết thêm vào account đã có mà thiếu vết thêm dòng con
SELECT g.id FROM account_google_identity g
JOIN account a ON a.id = g.account_id
WHERE a.created_at < g.created_at AND NOT EXISTS (
  SELECT 1 FROM record_revision r
  WHERE r.target_table_code = 'account' AND r.target_row = g.account_id
    AND r.person_id = g.created_by_person_id AND btrim(r.reason) <> ''
    AND r.after_image -> 'account_google_identity' @> jsonb_build_array(jsonb_build_object('id', g.id))
    AND NOT coalesce(r.before_image -> 'account_google_identity' @> jsonb_build_array(jsonb_build_object('id', g.id)), false)
)

-- @@ I-037/4 — vai ứng dụng có thể sửa/xoá liên kết chỉ thêm
SELECT 'account_google_identity' AS table_name
WHERE has_table_privilege('shop_app', 'shop.account_google_identity', 'UPDATE')
   OR has_table_privilege('shop_app', 'shop.account_google_identity', 'DELETE')
   OR has_table_privilege('shop_app', 'shop.account_google_identity', 'TRUNCATE')
