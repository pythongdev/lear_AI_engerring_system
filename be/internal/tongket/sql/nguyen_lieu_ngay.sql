-- Từng thứ có theo dõi lượng, mỗi ngày của $1 một dòng, tính tới đúng ngày ấy (ADR-182 điểm 8). Danh sách ngày
-- truyền vào thay vì generate_series: khoảng một ngày mà đoán thành 1 000 dòng thì PostgreSQL bật JIT, mất 0,3 giây (TKY-02). Giá là tiền và lượng của lần nhập gần nhất không sau ngày ấy có đủ
-- cả hai, cách tìm như DocSoNguyenLieuKy: gom một lần cho cả lịch sử thành từng đoạn ngày dùng một giá, vì tìm lại cho mỗi ngày mỗi thứ thì kỳ năm
-- của quán có hai năm số mất 4,6 giây, sát trần 5 giây (duyệt TKY-02); trả hai số riêng để phép nhân cuối mới làm tròn. Chữ rỗng là chưa có.
-- name: DocNguyenLieuNgay :many
WITH tien_ngay AS MATERIALIZED (
  SELECT x.supply_item_id, e.received_date, sum(e.amount_vnd)::bigint AS tien
  FROM expense e JOIN expense_item x ON x.id = e.expense_item_id
  WHERE e.deleted_at IS NULL AND x.supply_item_id IS NOT NULL GROUP BY x.supply_item_id, e.received_date
), gia AS MATERIALIZED (
  SELECT p.supply_item_id, t.tien, p.entered_measure AS luong, p.entry_date AS tu,
    lead(p.entry_date) OVER (PARTITION BY p.supply_item_id ORDER BY p.entry_date) AS toi
  FROM supply_day_entry p JOIN tien_ngay t ON t.supply_item_id = p.supply_item_id AND t.received_date = p.entry_date
  WHERE p.kind_code = 'purchased' AND p.entered_measure > 0
), mua_dau AS MATERIALIZED (
  SELECT supply_item_id, min(ngay) AS ngay FROM (
    SELECT supply_item_id, received_date AS ngay FROM tien_ngay
    UNION ALL SELECT supply_item_id, entry_date FROM supply_day_entry WHERE kind_code = 'purchased' AND entered_measure > 0) t
  GROUP BY supply_item_id
)
SELECT n.d::text AS sale_date, i.id, i.name, i.purchase_unit,
  (i.deleted_at IS NULL OR i.deleted_at::date > n.d)::boolean AS con_dung,
  COALESCE(trim_scale(d.entered_measure)::text, '')::text AS da_dung,
  u.so_ngay, trim_scale(u.tong)::text AS dung_trong_cua_so,
  COALESCE(g.tien, 0)::bigint AS gia_tien, COALESCE(trim_scale(g.luong)::text, '')::text AS gia_luong,
  COALESCE(trim_scale(m.entered_measure)::text, '')::text AS luong_mua,
  COALESCE(t.tien, 0)::bigint AS tien_mua,
  COALESCE(v.ngay <= n.d, false)::boolean AS tung_mua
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
LEFT JOIN tien_ngay t ON t.supply_item_id = i.id AND t.received_date = n.d
LEFT JOIN mua_dau v ON v.supply_item_id = i.id
LEFT JOIN gia g ON g.supply_item_id = i.id AND g.tu <= n.d AND (g.toi IS NULL OR g.toi > n.d)
ORDER BY n.d, i.id;
