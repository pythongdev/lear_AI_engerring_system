-- kêu: I-056/3
-- Người sửa là chủ quán, có lý do và vết; chỉ phá tập được gọi tên.
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-056/3', true);
END $$;
ALTER TABLE training_lesson DROP CONSTRAINT training_lesson_hidden_pair_check;
UPDATE training_lesson SET hidden_by_person_id = NULL WHERE hidden_at IS NOT NULL;
