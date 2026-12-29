-- kêu: I-031/7
-- Người sửa là chủ quán, có lý do và vết; chỉ phá tập được gọi tên.
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-031/7', true);
END $$;
ALTER TABLE training_record DROP CONSTRAINT training_record_lesson_not_yet_has_remark_check;
INSERT INTO training_record (trainee_person_id, training_lesson_id, rating_code)
SELECT pg_temp.bc_nguoi('Người gấp bánh'), min(id), 'not_yet' FROM training_lesson;
