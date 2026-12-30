-- Đơn chưa xong nào mang thành phần này mà không có việc bếp cho nó. Gắn trạm đầu tiên lúc ấy thì phép cộng tiền coi phần đó chưa ra
-- mãi mãi, vì không việc nào để đánh dấu đã ra (SMN-01). Đơn chưa duyệt cũng tính: lượt duyệt có thể đang chạy song song.
-- name: DonDangMoChuaCoViec :one
SELECT EXISTS (
  SELECT 1 FROM order_line_component c JOIN order_line l ON l.id = c.order_line_id
  JOIN sales_order o ON o.id = l.sales_order_id LEFT JOIN table_session t ON t.id = o.table_session_id
  WHERE c.menu_component_id = $1 AND o.status <> 'cancelled'
    AND CASE WHEN t.id IS NULL THEN o.status <> 'completed' ELSE t.status <> 'closed' END
    AND NOT EXISTS (SELECT 1 FROM station_job j WHERE j.order_line_component_id = c.id)
)::boolean AS dang_mo;
