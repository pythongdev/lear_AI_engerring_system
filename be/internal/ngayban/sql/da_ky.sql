-- Ngày đã đóng sổ két: đã đối soát, hoặc chủ quán đóng mà không đếm (ADR-187 điểm 3). Cả hai khoá như nhau.
-- name: DaKy :one
SELECT (EXISTS (SELECT 1 FROM reconciled_day WHERE sale_date = $1::text::date)
     OR EXISTS (SELECT 1 FROM uncounted_day WHERE sale_date = $1::text::date))::boolean AS da_ky;
