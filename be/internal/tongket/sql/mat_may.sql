-- TKY-21: các lần quán mất điện hay mất mạng bắt đầu trong khoảng, mới trước. Lần chưa khép thì chưa biết dài bao lâu (giay -1). Không trả người khai.
-- name: DocMatMay :many
SELECT (started_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date::text AS ngay, to_char(started_at AT TIME ZONE 'Asia/Ho_Chi_Minh', 'HH24:MI')::text AS tu_gio,
  coalesce(extract(epoch FROM ended_at - started_at), -1)::bigint AS giay
FROM shop_blind_spell
WHERE started_at >= ($1::text::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh') AND started_at < (($2::text::date + 1)::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
ORDER BY started_at DESC;
