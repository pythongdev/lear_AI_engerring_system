-- TKY-19 — I-055, ADR-187 điểm 5; mỗi tập phải rỗng.

-- @@ I-055/1 — tổng đã trả một mối nhiều hơn tổng mua nợ còn sống của mối ấy
SELECT s.id, s.name, mua.tien AS da_mua, tra.tien AS da_tra
FROM supplier s
CROSS JOIN LATERAL (SELECT COALESCE(sum(e.amount_vnd), 0) AS tien FROM expense e WHERE e.supplier_id = s.id AND e.on_credit AND e.deleted_at IS NULL) mua
CROSS JOIN LATERAL (SELECT COALESCE(sum(p.amount_vnd), 0) AS tien FROM supplier_payment p WHERE p.supplier_id = s.id AND p.deleted_at IS NULL) tra
WHERE tra.tien > mua.tien

-- @@ I-055/2 — mối đã ẩn mà còn nợ
SELECT s.id, s.name
FROM supplier s
WHERE s.hidden_at IS NOT NULL
  AND (SELECT COALESCE(sum(e.amount_vnd), 0) FROM expense e WHERE e.supplier_id = s.id AND e.on_credit AND e.deleted_at IS NULL)
    > (SELECT COALESCE(sum(p.amount_vnd), 0) FROM supplier_payment p WHERE p.supplier_id = s.id AND p.deleted_at IS NULL)
