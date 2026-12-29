-- TKY-22: những con đếm của khối Con người ngoài giờ công, không mang người nào. Việc giao tính theo ngày giao, đánh giá theo ngày đầu kỳ của nó.
-- name: DocNguoiPhu :one
SELECT
  (SELECT count(*) FROM leave_notice n WHERE n.cancelled_at IS NULL AND n.leave_date BETWEEN $1::text::date AND $2::text::date)::bigint AS lan_nghi,
  (SELECT count(DISTINCT n.leave_date) FROM leave_notice n WHERE n.cancelled_at IS NULL AND n.leave_date BETWEEN $1::text::date AND $2::text::date)::bigint AS ngay_nghi,
  v.giao, v.xong, d.tot, d.dat, d.co_gang
FROM (
  SELECT count(*)::bigint AS giao, count(*) FILTER (WHERE (SELECT m.mark_code = 'done' FROM assigned_task_mark m WHERE m.assigned_task_id = t.id ORDER BY m.created_at DESC, m.id DESC LIMIT 1))::bigint AS xong
  FROM assigned_task t WHERE t.hidden_at IS NULL AND t.created_at >= ($1::text::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh') AND t.created_at < (($2::text::date + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
) v CROSS JOIN (
  SELECT count(*) FILTER (WHERE rating_code = 'good')::bigint AS tot, count(*) FILTER (WHERE rating_code = 'ok')::bigint AS dat, count(*) FILTER (WHERE rating_code = 'needs_work')::bigint AS co_gang
  FROM staff_review WHERE hidden_at IS NULL AND period_start_date BETWEEN $1::text::date AND $2::text::date
) d;
