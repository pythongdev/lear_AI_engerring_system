-- TKY-11: những gì sổ có về từng ngày, để xét bảy điều kiện của một ngày trơn tru và sáu nếp (ADR-186 điểm 5). Ngày không dòng nào vẫn có mặt; đếm bằng
-- 0 không tự nghĩa là không xảy ra, `van_hanh_ky.go` quyết. Dừng nhận đơn chỉ tính phần nằm trong giờ bán 06:00–11:00. Huỷ chỉ tính đơn đã duyệt: từ
-- chối một đơn chưa nhận không phải huỷ, và đơn chuyển vào bàn cũng không (ADR-192 điểm 8).
-- name: DocVanHanhNgay :many
WITH ngay AS (
  SELECT n.d::date AS d, (n.d::date + time '06:00') AT TIME ZONE 'Asia/Ho_Chi_Minh' AS mo, (n.d::date + time '11:00') AT TIME ZONE 'Asia/Ho_Chi_Minh' AS dong
  FROM generate_series($1::text::date, $2::text::date, interval '1 day') AS n(d)
), huy AS (
  SELECT (revised_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS d, count(DISTINCT target_row) AS so FROM record_revision
  WHERE target_table_code = 'sales_order' AND after_image->>'status' = 'cancelled' AND before_image->>'status' NOT IN ('cancelled', 'new', 'pending_confirmation')
    AND NOT EXISTS (SELECT 1 FROM sales_order_seating s WHERE s.from_sales_order_id = target_row)
    AND revised_at >= ($1::text::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh') AND revised_at < (($2::text::date + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
  GROUP BY 1
), hoan AS (
  SELECT sale_date AS d, count(*) AS so FROM refund WHERE sale_date BETWEEN $1::text::date AND $2::text::date GROUP BY 1
), sai AS (
  SELECT (created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date AS d, count(*) AS so FROM wrong_make_note
  WHERE cancelled_at IS NULL AND created_at >= ($1::text::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh') AND created_at < (($2::text::date + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
  GROUP BY 1
), dung AS (
  SELECT n.d, sum(extract(epoch FROM least(coalesce(p.ended_at, 'infinity'), n.dong) - greatest(p.started_at, n.mo)))::bigint AS giay
  FROM ngay n JOIN order_intake_pause p ON p.started_at < n.dong AND coalesce(p.ended_at, 'infinity') > n.mo GROUP BY 1
), khai AS (
  SELECT DISTINCT ON (sale_date) sale_date AS d, worker_count FROM workers_present_declaration
  WHERE sale_date BETWEEN $1::text::date AND $2::text::date ORDER BY sale_date, created_at DESC, id DESC
), nl AS (
  SELECT DISTINCT entry_date AS d FROM supply_day_entry WHERE kind_code = 'used' AND entry_date BETWEEN $1::text::date AND $2::text::date
), cong AS (
  SELECT a.work_date AS d, bool_and(EXISTS (SELECT 1 FROM wage_entry e WHERE e.worker_person_id = a.worker_person_id AND e.voided_at IS NULL
      AND ((e.period_kind_code = 'ngay' AND e.period_date = a.work_date) OR (e.period_kind_code = 'tuan' AND e.period_date BETWEEN a.work_date AND a.work_date + 6)))) AS du
  FROM attendance_day a JOIN person p ON p.id = a.worker_person_id AND NOT p.is_owner
  WHERE a.cancelled_at IS NULL AND a.work_date BETWEEN $1::text::date AND $2::text::date GROUP BY 1
)
SELECT n.d::text AS sale_date, coalesce(m.minimum_workers, 0)::integer AS can_nguoi, coalesce(k.worker_count, 0)::integer AS khai_nguoi,
  coalesce(m.created_at < (n.d::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh'), false)::boolean AS dat_truoc,
  coalesce(huy.so, 0)::bigint AS don_huy, coalesce(hoan.so, 0)::bigint AS lan_hoan, coalesce(sai.so, 0)::bigint AS mon_sai, coalesce(dung.giay, 0)::bigint AS giay_dung,
  EXISTS (SELECT 1 FROM cash_count c WHERE c.sale_date = n.d) AS da_dem,
  EXISTS (SELECT 1 FROM reconciled_day r WHERE r.sale_date = n.d AND NOT EXISTS (SELECT 1 FROM reconciled_day_reopening x WHERE x.reconciled_day_id = r.id)) AS da_doi_soat,
  (nl.d IS NOT NULL)::boolean AS ghi_nguyen_lieu, coalesce(cong.du, false)::boolean AS du_cong
FROM ngay n LEFT JOIN daily_minimum m ON m.sale_date = n.d LEFT JOIN khai k ON k.d = n.d LEFT JOIN huy ON huy.d = n.d LEFT JOIN hoan ON hoan.d = n.d
LEFT JOIN sai ON sai.d = n.d LEFT JOIN dung ON dung.d = n.d LEFT JOIN nl ON nl.d = n.d LEFT JOIN cong ON cong.d = n.d
ORDER BY n.d;
