-- kêu: I-033/18
-- T-566: đường vượt trigger cho một liên kết đã nhả sống lại.
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-033', true);
END $$;
INSERT INTO person (display_name) VALUES ('Lỗi cài google18b');
INSERT INTO account (email, requested_display_name) VALUES ('proof.google18b@example.com', 'Lỗi cài google18b');
INSERT INTO account_google_identity (account_id, google_sub_code)
SELECT id, 'proof-sub' FROM account WHERE email = 'proof.google18b@example.com';
UPDATE account_google_identity SET released_at = now()
WHERE account_id = (SELECT id FROM account WHERE email = 'proof.google18b@example.com');
ALTER TABLE account_google_identity DISABLE TRIGGER account_google_identity_release_guard_trg;
UPDATE account_google_identity SET released_at = NULL
WHERE account_id = (SELECT id FROM account WHERE email = 'proof.google18b@example.com');
ALTER TABLE account_google_identity ENABLE TRIGGER account_google_identity_release_guard_trg;
