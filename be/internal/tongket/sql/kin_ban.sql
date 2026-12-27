-- TKY-15: mỗi ngày của khoảng có bao nhiêu bàn, lúc đông nhất bao nhiêu bàn cùng có khách, và có phiên nào không rõ giờ ngồi. Bàn có khách từ lúc vào phiên tới
-- lúc ra hoá đơn; một bàn không ở hai phiên cùng lúc (I-001) nên cộng dồn vào, ra là đủ. Phiên nhập bù từ sổ giấy có giờ gõ chứ không có giờ ngồi:
-- so_khong_ro đếm số bàn như vậy. Bàn mua sau ngày ấy không tính vào ngày ấy.
-- name: DocKinBan :many
WITH ngay AS (
  SELECT n.d::date AS d, (SELECT count(*) FROM dining_table t WHERE t.created_at < ((n.d::date + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')) AS so_ban
  FROM generate_series($1::text::date, $2::text::date, interval '1 day') AS n(d)
), ngoi AS (
  SELECT b.sale_date AS d, m.created_at AS vao, b.booked_at AS ra,
    m.created_at < b.booked_at AND (m.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = b.sale_date AS ro
  FROM bill b JOIN table_session_member m ON m.table_session_id = b.table_session_id
  WHERE b.sale_date BETWEEN $1::text::date AND $2::text::date
), moc AS (
  SELECT d, vao AS luc, 1 AS doi FROM ngoi WHERE ro UNION ALL SELECT d, ra, -1 FROM ngoi WHERE ro
), dong AS (
  SELECT d, sum(doi) OVER (PARTITION BY d ORDER BY luc, doi ROWS UNBOUNDED PRECEDING) AS co FROM moc
), dinh AS (
  SELECT d, max(co) AS nhieu_nhat FROM dong GROUP BY d
), khong_ro AS (
  SELECT d, count(*) AS so FROM ngoi WHERE NOT ro GROUP BY d
)
SELECT ngay.d::text AS sale_date, ngay.so_ban::bigint AS so_ban, coalesce(dinh.nhieu_nhat, 0)::bigint AS dong_nhat, coalesce(khong_ro.so, 0)::bigint AS so_khong_ro
FROM ngay LEFT JOIN dinh ON dinh.d = ngay.d LEFT JOIN khong_ro ON khong_ro.d = ngay.d ORDER BY ngay.d;
