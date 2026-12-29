-- kêu: I-056/2
-- Người sửa là chủ quán, có lý do và vết; chỉ phá tập được gọi tên.
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-056/2', true);
END $$;
ALTER TABLE training_lesson DROP CONSTRAINT training_lesson_youtube_code_check;
UPDATE training_lesson SET youtube_code = 'https://youtu.be/dQw4w9WgXcQ' WHERE id = (SELECT min(id) FROM training_lesson);
