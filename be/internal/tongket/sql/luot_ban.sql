-- TKY-21: mỗi ngày có hoá đơn tại bàn: bao nhiêu bàn, mấy lượt, ngồi bao lâu, mấy lượt vào trong giờ đông, và bao nhiêu giây mọi bàn cùng có khách. Bàn có khách từ
-- lúc vào phiên tới lúc ra hoá đơn, cùng phép với DocKinBan. Lượt nhập bù từ sổ giấy (`so_khong_ro`) vẫn là một lượt nhưng không có giờ ngồi.
-- dong_nhat là lúc đông nhất có mấy bàn cùng có khách, trong những lượt biết giờ.
-- name: DocLuotBan :many
WITH ngoi AS (
  SELECT b.sale_date AS d, m.created_at AS vao, b.booked_at AS ra,
    m.created_at < b.booked_at AND (m.created_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date = b.sale_date AS ro
  FROM bill b JOIN table_session_member m ON m.table_session_id = b.table_session_id
  WHERE b.sale_date BETWEEN $1::text::date AND $2::text::date
), gop AS (
  SELECT d, count(*) AS luot, count(*) FILTER (WHERE ro) AS luot_ro, coalesce(sum(extract(epoch FROM ra - vao)) FILTER (WHERE ro), 0) AS giay_ngoi,
    count(*) FILTER (WHERE ro AND extract(epoch FROM (vao AT TIME ZONE 'Asia/Ho_Chi_Minh')::time) >= $3::bigint AND extract(epoch FROM (vao AT TIME ZONE 'Asia/Ho_Chi_Minh')::time) < $4::bigint) AS luot_dong
  FROM ngoi GROUP BY d
), ban AS (
  SELECT g.d, (SELECT count(*) FROM dining_table t WHERE t.created_at < ((g.d + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')) AS so_ban FROM gop g
), moc AS (
  SELECT d, vao AS luc, 1 AS doi FROM ngoi WHERE ro UNION ALL SELECT d, ra, -1 FROM ngoi WHERE ro
), doan AS (
  SELECT d, sum(doi) OVER w AS co, lead(luc) OVER w - luc AS dai FROM moc WINDOW w AS (PARTITION BY d ORDER BY luc, doi ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
), dinh AS (
  SELECT d, max(co) AS nhieu_nhat FROM doan GROUP BY d
), kin AS (
  SELECT x.d, sum(extract(epoch FROM x.dai)) AS giay FROM doan x JOIN ban ON ban.d = x.d WHERE ban.so_ban > 0 AND x.co >= ban.so_ban GROUP BY x.d
)
SELECT g.d::text AS sale_date, ban.so_ban::bigint AS so_ban, g.luot::bigint AS luot, g.luot_ro::bigint AS luot_ro, g.giay_ngoi::bigint AS giay_ngoi, g.luot_dong::bigint AS luot_dong,
  coalesce(kin.giay, 0)::bigint AS giay_kin, coalesce(dinh.nhieu_nhat, 0)::bigint AS dong_nhat
FROM gop g JOIN ban ON ban.d = g.d LEFT JOIN dinh ON dinh.d = g.d LEFT JOIN kin ON kin.d = g.d ORDER BY g.d;
