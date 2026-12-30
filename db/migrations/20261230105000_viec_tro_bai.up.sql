-- DTN-08 — việc giao trỏ được tới một bài học (ADR-189 điểm 8, U-171; I-030, I-057).
-- Ý định: docs/product/2-db/61-luoc-do-viec-tro-bai.md. Trống được: việc cũ và hướng dẫn gắn việc giữ nguyên nghĩa.
ALTER TABLE assigned_task ADD COLUMN training_lesson_id bigint;
ALTER TABLE assigned_task ADD CONSTRAINT assigned_task_training_lesson_fkey FOREIGN KEY (training_lesson_id) REFERENCES training_lesson (id);
CREATE INDEX assigned_task_training_lesson_id_idx ON assigned_task (training_lesson_id);
-- Đổi bài là sửa việc: vết của assigned_task giữ bản trước, bản sau (I-018).
GRANT UPDATE (training_lesson_id) ON assigned_task TO shop_app;
