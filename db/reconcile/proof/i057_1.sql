-- kêu: I-057/1
-- Người sửa là chủ quán, có lý do và vết; chỉ phá tập được gọi tên.
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-057/1', true);
END $$;
ALTER TABLE training_lesson_view DROP CONSTRAINT training_lesson_view_person_lesson_key;
INSERT INTO training_lesson_view (training_lesson_id, person_id) SELECT training_lesson_id, person_id FROM training_lesson_view;
