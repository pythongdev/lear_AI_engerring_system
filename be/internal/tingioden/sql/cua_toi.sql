-- name: CuaToi :one
WITH notices AS (
 SELECT m.id, m.work_date, jsonb_build_object(
 'arrival_notice_id', m.id, 'worker_person_id', m.worker_person_id, 'worker_name', p.display_name,
 'work_date', to_char(m.work_date, 'YYYY-MM-DD'), 'arrive_at', m.arrive_at, 'leave_at', m.leave_at,
 'sent_by_person_id', m.sent_by_person_id, 'sent_at', m.sent_at,
 'confirmed_at', m.confirmed_at, 'replaced_at', m.replaced_at,
 'reminder_count', CASE WHEN m.replaced_at IS NULL AND m.confirmed_at IS NULL
   AND m.work_date >= (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
   THEN floor(extract(epoch FROM now() - m.sent_at) / 3600)::bigint END) AS notice
 FROM arrival_notice m JOIN person p ON p.id = m.worker_person_id
 WHERE m.worker_person_id = actor_person_id() AND m.replaced_at IS NULL
   AND m.work_date >= (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
)
SELECT jsonb_build_object('arrival_notices', coalesce((SELECT jsonb_agg(notice ORDER BY work_date, id) FROM notices), '[]'::jsonb),
 'read_at', now())::jsonb AS result;
