-- Sổ của một mối: từng lần mua nợ và lần trả còn sống, mới trước.
-- name: DocSo :many
SELECT x.loai::text AS loai, x.id::bigint AS id, x.ngay::text AS ngay, x.tien::bigint AS tien, x.ten::text AS ten, x.chung_tu::text AS chung_tu, x.tu_ket::boolean AS tu_ket FROM (
  SELECT 'purchase' AS loai, e.id, e.paid_date AS ngay, e.amount_vnd AS tien, coalesce(i.name, c.name) AS ten, coalesce(e.document_no, '') AS chung_tu, false AS tu_ket, e.created_at
  FROM expense e JOIN expense_category c ON c.id = e.expense_category_id LEFT JOIN expense_item i ON i.id = e.expense_item_id
  WHERE e.supplier_id = $1 AND e.on_credit AND e.deleted_at IS NULL
  UNION ALL
  SELECT 'payment', p.id, p.paid_date, p.amount_vnd, '', '', p.paid_from_till, p.created_at FROM supplier_payment p WHERE p.supplier_id = $1 AND p.deleted_at IS NULL
) x ORDER BY x.ngay DESC, x.created_at DESC, x.id DESC;
