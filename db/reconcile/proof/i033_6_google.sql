-- kêu: I-033/6
-- T-566: duyệt sau khi Google đã nhả — tài khoản hoạt động chỉ còn liên kết đã nhả là không có lối vào.
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-033', true);
END $$;
INSERT INTO person (display_name) VALUES ('Lỗi cài google6');
INSERT INTO account (email, requested_display_name) VALUES ('proof.google6@example.com', 'Lỗi cài google6');
INSERT INTO account_google_identity (account_id, google_sub_code)
SELECT id, 'proof-sub' FROM account WHERE email = 'proof.google6@example.com';
UPDATE account_google_identity SET released_at = now()
WHERE account_id = (SELECT id FROM account WHERE email = 'proof.google6@example.com');
UPDATE account SET status = 'hoat_dong', person_id = (SELECT max(id) FROM person), role_code = 'quay',
       decided_at = now(), decided_by_person_id = pg_temp.bc_nguoi('Chủ quán') WHERE email = 'proof.google6@example.com';
