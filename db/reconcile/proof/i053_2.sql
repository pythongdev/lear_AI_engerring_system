-- kêu: I-053/2
-- TQ3-18: gỡ chỉ mục một mức sống rồi ghi hai mức cùng người, cùng ngày hiệu lực.
DROP INDEX hourly_rate_one_live_key;
INSERT INTO person (display_name) VALUES ('Lỗi cài hai mức một ngày');
INSERT INTO hourly_rate (worker_person_id, effective_date, amount_vnd, created_by_person_id)
SELECT p.id, date '2026-12-10', n, p.id FROM person p, unnest(ARRAY[30000, 32000]) n
WHERE p.display_name = 'Lỗi cài hai mức một ngày';
