-- TKY-07: giá mua dùng tới hết ngày $1 của từng thứ còn dùng hay đã xoá, cùng luật với DocNguyenLieuNgay: lần nhập gần nhất không sau ngày ấy có đủ cả
-- tiền và lượng. Trả hai số riêng để phép chia cuối mới làm tròn; thứ chưa có giá thì không có dòng.
-- name: DocGiaMuaGan :many
SELECT DISTINCT ON (p.supply_item_id) p.supply_item_id, p.entry_date::text AS ngay, t.tien, trim_scale(p.entered_measure)::text AS luong
FROM supply_day_entry p
JOIN LATERAL (
  SELECT sum(e.amount_vnd)::bigint AS tien
  FROM expense e JOIN expense_item x ON x.id = e.expense_item_id
  WHERE e.deleted_at IS NULL AND x.supply_item_id = p.supply_item_id AND e.received_date = p.entry_date
) t ON t.tien IS NOT NULL
WHERE p.kind_code = 'purchased' AND p.entered_measure > 0 AND p.entry_date <= $1::text::date
ORDER BY p.supply_item_id, p.entry_date DESC;
