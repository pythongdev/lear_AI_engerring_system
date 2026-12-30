-- Trong các nhóm món này sẽ mang, nhóm nào chỉ hiện sau một lựa chọn mà không nhóm nào đi cùng chứa lựa chọn ấy (ADR-190 điểm 2).
-- name: NhomThieuDieuKien :many
SELECT DISTINCT p.option_group_id FROM option_group_prerequisite p
WHERE p.option_group_id = ANY ($1::bigint[]) AND NOT EXISTS (
  SELECT 1 FROM option_group_prerequisite q JOIN menu_option o ON o.id = q.menu_option_id
  WHERE q.option_group_id = p.option_group_id AND o.option_group_id = ANY ($1::bigint[])
    AND o.option_group_id <> p.option_group_id AND o.hidden_at IS NULL)
ORDER BY p.option_group_id;
