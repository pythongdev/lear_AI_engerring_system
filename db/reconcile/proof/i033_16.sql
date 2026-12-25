-- kêu: I-033/16
-- T-566: mất chỉ mục duy nhất thì một sub nối được hai tài khoản chờ duyệt.
DROP INDEX account_google_identity_sub_key;
INSERT INTO account (email, requested_display_name)
VALUES ('proof.google.1@example.com', 'Lỗi cài Google một'), ('proof.google.2@example.com', 'Lỗi cài Google hai');
INSERT INTO account_google_identity (account_id, google_sub_code)
SELECT id, 'proof-sub-trung' FROM account WHERE email LIKE 'proof.google._@example.com';
