-- kêu: I-057/2
-- Người sửa là chủ quán, có lý do và vết; chỉ phá tập được gọi tên.
DO $$ BEGIN
  PERFORM set_config('shop.actor_person_id', pg_temp.bc_nguoi('Chủ quán')::text, true);
  PERFORM set_config('shop.revision_reason', 'lỗi cài I-057/2', true);
END $$;
ALTER TABLE training_section_choice DROP CONSTRAINT training_section_choice_section_code_check;
UPDATE training_section_choice SET section_code = 'chung' WHERE id = (SELECT min(id) FROM training_section_choice);
