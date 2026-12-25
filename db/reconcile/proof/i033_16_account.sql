-- kêu: I-033/16
-- T-566: mất chỉ mục duy nhất thì một tài khoản mang hai sub.
DROP INDEX account_google_identity_account_key;
INSERT INTO person (display_name) VALUES ('Lỗi cài google16');
INSERT INTO account (email, requested_display_name) VALUES ('proof.google16@example.com', 'Lỗi cài google16');
INSERT INTO account_google_identity (account_id, google_sub_code)
SELECT id, 'proof-sub-a' FROM account WHERE email = 'proof.google16@example.com';
INSERT INTO account_google_identity (account_id, google_sub_code)
SELECT id, 'proof-sub-b' FROM account WHERE email = 'proof.google16@example.com';
