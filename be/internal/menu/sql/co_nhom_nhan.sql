-- Trong các nhóm này có nhóm để khách chọn nhân không (SMN-17); món có phần nhận nhân phải có (§4.8 ca 14).
-- name: CoNhomNhan :one
SELECT EXISTS (SELECT 1 FROM option_group WHERE id = ANY ($1::bigint[]) AND chooses_filling)::boolean AS co;
