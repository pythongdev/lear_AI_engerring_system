-- TQ3-06: số tối thiểu của đúng một ngày; không dòng nào nghĩa là chưa đặt (ADR-118 điểm 1).
-- name: ToiThieuCuaNgay :many
SELECT sale_date::text AS sale_date, minimum_banh, minimum_workers, person_id, created_at
FROM daily_minimum WHERE sale_date = $1::text::date;
