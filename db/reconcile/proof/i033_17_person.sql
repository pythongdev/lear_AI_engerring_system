-- kêu: I-033/17
-- T-566: có vết gắn nhưng vết mang tên người khác, không phải chính chủ.
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-033', true);
END $$;
INSERT INTO person (display_name) VALUES ('Lỗi cài google17');
INSERT INTO account (email, requested_display_name) VALUES ('proof.google17@example.com', 'Lỗi cài google17');
INSERT INTO account_password (account_id, password_hash)
SELECT id, '$argon2id$proof' FROM account WHERE email = 'proof.google17@example.com';
UPDATE account SET status = 'hoat_dong', person_id = (SELECT max(id) FROM person), role_code = 'quay',
       decided_at = now(), decided_by_person_id = pg_temp.bc_nguoi('Chủ quán') WHERE email = 'proof.google17@example.com';
UPDATE account SET created_at = now() - interval '1 day' WHERE email = 'proof.google17@example.com';
ALTER TABLE account_google_identity DISABLE TRIGGER account_google_identity_link_guard_trg;
INSERT INTO account_google_identity (account_id, google_sub_code)
SELECT id, 'proof-sub' FROM account WHERE email = 'proof.google17@example.com';
ALTER TABLE account_google_identity ENABLE TRIGGER account_google_identity_link_guard_trg;
INSERT INTO record_revision (target_table_code, target_row, before_image, after_image, reason, person_id)
SELECT 'account', a.id, to_jsonb(a) || '{"account_google_identity": []}', to_jsonb(a) || jsonb_build_object('account_google_identity', jsonb_build_array(to_jsonb(g))),
       'lỗi cài I-033/17', pg_temp.bc_nguoi('Chủ quán')
FROM account a JOIN account_google_identity g ON g.account_id = a.id WHERE a.email = 'proof.google17@example.com';
