-- T-521 — ADR-168 điểm 3 · 4. Ý định: docs/product/2-db/44-luoc-do-nhan-xet-phien-ban.md (mục "Vết của lần chấm lại").
-- Khách chấm lại qua cửa công khai, không đăng nhập: cửa đánh replaced_at lên lượt cũ nên trigger vết ghi một dòng
-- record_revision mà không có người. Như các bảng khách, table_session_rating vào miền được ghi vết với người rỗng.
-- Cửa ẩn của chủ quán vẫn khai người: miễn trừ chỉ nói "được rỗng", không buộc rỗng.
ALTER TABLE record_revision DROP CONSTRAINT record_revision_person_check,
  ADD CONSTRAINT record_revision_person_check CHECK (person_id IS NOT NULL OR target_table_code IN
    ('customer_account', 'customer_password', 'customer_session', 'customer_password_reset', 'customer_email_verification',
     'model_call', 'customer_favourite_set', 'customer_favourite_line', 'customer_favourite_line_option',
     'customer_google_identity', 'customer_delivery_address', 'table_session_rating'));
