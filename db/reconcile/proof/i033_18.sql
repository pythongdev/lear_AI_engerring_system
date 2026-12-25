-- kêu: I-033/18
-- T-566: đường vượt trigger cho người khác gỡ Google khỏi tài khoản đang hoạt động.
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-033', true);
END $$;
INSERT INTO person (display_name) VALUES ('Lỗi cài google18');
INSERT INTO account (email, requested_display_name) VALUES ('proof.google18@example.com', 'Lỗi cài google18');
INSERT INTO account_password (account_id, password_hash)
SELECT id, '$argon2id$proof' FROM account WHERE email = 'proof.google18@example.com';
INSERT INTO account_google_identity (account_id, google_sub_code)
SELECT id, 'proof-sub' FROM account WHERE email = 'proof.google18@example.com';
UPDATE account SET status = 'hoat_dong', person_id = (SELECT max(id) FROM person), role_code = 'quay',
       decided_at = now(), decided_by_person_id = pg_temp.bc_nguoi('Chủ quán') WHERE email = 'proof.google18@example.com';
DO $$ BEGIN PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Người đứng quầy')::text, true); END $$;
ALTER TABLE account_google_identity DISABLE TRIGGER account_google_identity_release_guard_trg;
UPDATE account_google_identity SET released_at = now()
WHERE account_id = (SELECT id FROM account WHERE email = 'proof.google18@example.com');
ALTER TABLE account_google_identity ENABLE TRIGGER account_google_identity_release_guard_trg;
