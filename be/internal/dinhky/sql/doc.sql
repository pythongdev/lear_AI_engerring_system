-- Việc định kỳ kèm lần làm gần nhất còn tính. $1 là 0 thì mọi việc chưa ẩn; khác 0 thì đúng một việc, kể cả đã ẩn. Ngày hẹn tính ở đây, không cất.
-- name: Doc :many
SELECT t.id, t.name, t.interval_days, coalesce(c.id, 0)::bigint AS completion_id, coalesce(c.done_date::text, '')::text AS last_done_date,
  coalesce((c.done_date + t.interval_days)::text, '')::text AS due_date,
  coalesce(c.done_date + t.interval_days - (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 0)::integer AS days_left
FROM recurring_task t
LEFT JOIN LATERAL (SELECT x.id, x.done_date FROM recurring_task_completion x WHERE x.recurring_task_id = t.id AND x.voided_at IS NULL
  ORDER BY x.done_date DESC LIMIT 1) c ON true
WHERE CASE WHEN $1::bigint = 0 THEN t.hidden_at IS NULL ELSE t.id = $1::bigint END
ORDER BY c.done_date + t.interval_days NULLS LAST, t.id;
