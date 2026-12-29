-- DTN-01 — I-056, ADR-189 điểm 1, 2, 7; mỗi tập phải rỗng.

-- @@ I-056/1 — bài học ngoài bảy phần, hoặc thiếu tên, bước hay tiêu chí
SELECT id AS bai_hoc FROM training_lesson
WHERE section_code NOT IN ('chung', 'quay', 'trang_banh', 'gap_banh', 'canh', 'don_ban', 'di_giao')
   OR name !~ '[^[:space:]]' OR steps !~ '[^[:space:]]' OR pass_criteria !~ '[^[:space:]]'

-- @@ I-056/2 — video không phải một mã YouTube 11 ký tự
SELECT id AS bai_hoc, youtube_code FROM training_lesson
WHERE youtube_code IS NOT NULL AND youtube_code !~ '^[A-Za-z0-9_-]{11}$'

-- @@ I-056/3 — bài học ẩn thiếu người ẩn hay lúc ẩn
SELECT id AS bai_hoc FROM training_lesson
WHERE (hidden_at IS NULL) <> (hidden_by_person_id IS NULL)
