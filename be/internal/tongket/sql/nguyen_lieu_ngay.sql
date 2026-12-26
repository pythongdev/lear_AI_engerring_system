-- Từng thứ có theo dõi lượng, mỗi ngày của $1 một dòng, tính tới đúng ngày ấy (ADR-182 điểm 8). Danh sách ngày
-- truyền vào thay vì generate_series: khoảng một ngày mà đoán thành 1 000 dòng thì PostgreSQL bật JIT, mất 0,3 giây (TKY-02). Giá là tiền và lượng của lần nhập gần nhất không sau ngày ấy có đủ
-- cả hai, cách tìm như DocSoNguyenLieuKy; trả hai số riêng để phép nhân cuối mới làm tròn. Chữ rỗng là chưa có.
-- name: DocNguyenLieuNgay :many
SELECT n.d::text AS sale_date, i.id, i.name, i.purchase_unit,
  (i.deleted_at IS NULL OR i.deleted_at::date > n.d)::boolean AS con_dung,
  COALESCE(trim_scale(d.entered_measure)::text, '')::text AS da_dung,
  u.so_ngay, trim_scale(u.tong)::text AS dung_trong_cua_so,
  COALESCE(g.tien, 0)::bigint AS gia_tien, COALESCE(trim_scale(g.luong)::text, '')::text AS gia_luong,
  COALESCE(trim_scale(m.entered_measure)::text, '')::text AS luong_mua,
  COALESCE((SELECT sum(e.amount_vnd) FROM expense e JOIN expense_item x ON x.id = e.expense_item_id
    WHERE x.supply_item_id = i.id AND e.deleted_at IS NULL AND e.received_date = n.d), 0)::bigint AS tien_mua,
  (EXISTS (SELECT 1 FROM supply_day_entry p WHERE p.supply_item_id = i.id AND p.kind_code = 'purchased'
      AND p.entered_measure > 0 AND p.entry_date <= n.d)
    OR EXISTS (SELECT 1 FROM expense e JOIN expense_item x ON x.id = e.expense_item_id
      WHERE x.supply_item_id = i.id AND e.deleted_at IS NULL AND e.received_date <= n.d))::boolean AS tung_mua
FROM unnest($1::text[]::date[]) AS n(d)
CROSS JOIN supply_item i
LEFT JOIN supply_day_entry d ON d.supply_item_id = i.id AND d.kind_code = 'used' AND d.entry_date = n.d
LEFT JOIN supply_day_entry m ON m.supply_item_id = i.id AND m.kind_code = 'purchased' AND m.entry_date = n.d
CROSS JOIN LATERAL (
  SELECT count(*)::integer AS so_ngay, COALESCE(sum(w.entered_measure), 0)::numeric AS tong
  FROM (SELECT e.entered_measure FROM supply_day_entry e
    WHERE e.supply_item_id = i.id AND e.kind_code = 'used' AND e.entry_date <= n.d
    ORDER BY e.entry_date DESC LIMIT 7) w
) u
LEFT JOIN LATERAL (
  SELECT sum(e.amount_vnd)::bigint AS tien, p.entered_measure AS luong
  FROM supply_day_entry p
  JOIN expense_item x ON x.supply_item_id = p.supply_item_id
  JOIN expense e ON e.expense_item_id = x.id AND e.received_date = p.entry_date AND e.deleted_at IS NULL
  WHERE p.supply_item_id = i.id AND p.kind_code = 'purchased' AND p.entered_measure > 0 AND p.entry_date <= n.d
  GROUP BY p.id, p.entry_date, p.entered_measure
  ORDER BY p.entry_date DESC LIMIT 1
) g ON true
ORDER BY n.d, i.id;
