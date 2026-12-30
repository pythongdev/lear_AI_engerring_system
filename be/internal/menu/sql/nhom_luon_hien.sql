-- Trong các nhóm lựa chọn mới định mở, có nhóm nào chưa mang điều kiện, tức là đang luôn hiện (ADR-190 điểm 3).
-- name: NhomLuonHien :one
SELECT EXISTS (SELECT 1 FROM option_group g WHERE g.id = ANY ($1::bigint[])
  AND NOT EXISTS (SELECT 1 FROM option_group_prerequisite p WHERE p.option_group_id = g.id))::boolean AS luon_hien;
