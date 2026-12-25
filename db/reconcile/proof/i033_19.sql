-- kêu: I-033/19
-- T-567: gỡ Google mà quên kết thúc phiên đang mở — người gắn trộm vẫn ngồi trong tài khoản.
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-033', true);
END $$;
INSERT INTO person (display_name) VALUES ('Lỗi cài google19');
INSERT INTO account (email, requested_display_name) VALUES ('proof.google19@example.com', 'Lỗi cài google19');
INSERT INTO account_password (account_id, password_hash)
SELECT id, '$argon2id$proof' FROM account WHERE email = 'proof.google19@example.com';
INSERT INTO account_google_identity (account_id, google_sub_code)
SELECT id, 'proof-sub-19' FROM account WHERE email = 'proof.google19@example.com';
UPDATE account SET status = 'hoat_dong', person_id = (SELECT max(id) FROM person), role_code = 'quay',
       decided_at = now(), decided_by_person_id = pg_temp.bc_nguoi('Chủ quán') WHERE email = 'proof.google19@example.com';
INSERT INTO login_session (account_id, token_hash, created_at, expires_at)
SELECT id, sha256('proof-google-19'), now() - interval '1 hour', now() + interval '1 day' FROM account WHERE email = 'proof.google19@example.com';
UPDATE account_google_identity SET released_at = now()
WHERE account_id = (SELECT id FROM account WHERE email = 'proof.google19@example.com');
