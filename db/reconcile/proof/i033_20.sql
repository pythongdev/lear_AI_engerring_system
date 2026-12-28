-- kêu: I-033/20
-- T-583: duyệt lại mà quên gỡ lý do từ chối.
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-033', true);
END $$;
INSERT INTO person (display_name) VALUES ('Lỗi cài lydo20');
INSERT INTO account (email, requested_display_name) VALUES ('proof.lydo20@example.com', 'Lỗi cài lydo20');
INSERT INTO account_password (account_id, password_hash)
SELECT id, '$argon2id$proof' FROM account WHERE email = 'proof.lydo20@example.com';
UPDATE account SET status = 'tu_choi', rejection_reason = 'nhầm người', decided_at = now(),
       decided_by_person_id = pg_temp.bc_nguoi('Chủ quán') WHERE email = 'proof.lydo20@example.com';
ALTER TABLE account DROP CONSTRAINT account_rejection_reason_status_check;
UPDATE account SET status = 'hoat_dong', person_id = (SELECT max(id) FROM person), role_code = 'quay'
WHERE email = 'proof.lydo20@example.com';
