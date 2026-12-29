-- DTN-02 — I-057, ADR-189 điểm 5, 6; mỗi tập phải rỗng.

-- @@ I-057/1 — một người có hai dấu đã xem ở cùng một bài
SELECT person_id, training_lesson_id FROM training_lesson_view
GROUP BY person_id, training_lesson_id HAVING count(*) > 1

-- @@ I-057/2 — phần chọn thêm sai: chọn đôi, ngoài sáu phần chọn được, hoặc bỏ thiếu người hay lúc
SELECT c.id AS phan_chon FROM training_section_choice c
WHERE c.section_code NOT IN ('quay', 'trang_banh', 'gap_banh', 'canh', 'don_ban', 'di_giao')
   OR (c.hidden_at IS NULL) <> (c.hidden_by_person_id IS NULL)
   OR EXISTS (SELECT 1 FROM training_section_choice k WHERE k.id < c.id AND k.worker_person_id = c.worker_person_id
              AND k.section_code = c.section_code AND k.hidden_at IS NULL AND c.hidden_at IS NULL)
