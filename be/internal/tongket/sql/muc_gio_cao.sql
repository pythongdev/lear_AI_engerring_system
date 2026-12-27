-- TKY-15: mức mỗi giờ cao nhất đang có hiệu lực ở một ngày, để ước tiền thuê thêm một người; 0 khi chưa ai có mức. Chỉ một con số, không mang tên ai.
-- name: DocMucGioCao :one
SELECT coalesce(max(x.amount_vnd), 0)::bigint AS muc FROM (
  SELECT DISTINCT ON (worker_person_id) amount_vnd FROM hourly_rate
  WHERE voided_at IS NULL AND effective_date <= $1::text::date ORDER BY worker_person_id, effective_date DESC
) x;
