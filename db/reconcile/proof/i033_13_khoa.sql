-- kêu: I-033/13
-- T-566: chủ quán duyệt, người khác khoá — chỉ vết nói được, nên file này canh đúng vế đọc vết.
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-033', true);
END $$;
INSERT INTO person (display_name) VALUES ('Lỗi cài khoa13');
INSERT INTO account (email, requested_display_name) VALUES ('proof.khoa13@example.com', 'Lỗi cài khoa13');
INSERT INTO account_password (account_id, password_hash)
SELECT id, '$argon2id$proof' FROM account WHERE email = 'proof.khoa13@example.com';
UPDATE account SET status = 'hoat_dong', person_id = (SELECT max(id) FROM person), role_code = 'quay',
       decided_at = now(), decided_by_person_id = pg_temp.bc_nguoi('Chủ quán') WHERE email = 'proof.khoa13@example.com';
DO $$ BEGIN PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Người đứng quầy')::text, true); END $$;
UPDATE account SET status = 'khoa' WHERE email = 'proof.khoa13@example.com';
