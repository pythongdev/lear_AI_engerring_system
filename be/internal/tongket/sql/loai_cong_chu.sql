-- TKY-23: các loại chi mang cờ công của chủ quán (ADR-187 điểm 2), kể cả loại đã xoá.
-- name: DocLoaiCongChu :many
SELECT id FROM expense_category WHERE owner_wage;
