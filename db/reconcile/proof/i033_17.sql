-- kêu: I-033/17
-- T-566: gắn Google vào tài khoản đã có bằng đường vượt trigger — không vết nào nói ai gắn.
INSERT INTO account (email, requested_display_name, created_at)
VALUES ('proof.google.3@example.com', 'Lỗi cài Google không vết', now() - interval '1 day');
ALTER TABLE account_google_identity DISABLE TRIGGER account_google_identity_link_guard_trg;
INSERT INTO account_google_identity (account_id, google_sub_code)
SELECT id, 'proof-sub-khong-vet' FROM account WHERE email = 'proof.google.3@example.com';
ALTER TABLE account_google_identity ENABLE TRIGGER account_google_identity_link_guard_trg;
