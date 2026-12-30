-- Đọc ảnh chụp như DocDon, không tính lại giá theo menu hiện tại (I-009).
-- name: HangCho :one
WITH queue_orders AS (
 SELECT o.id, o.channel_code, o.status, o.table_session_id, o.dining_table_id,
 o.created_at, o.handover_code, o.customer_phone, o.delivery_address,
 o.customer_needed_at, o.customer_name, o.contact_note,
 (SELECT coalesce(sum(l.line_total_vnd),0)::bigint FROM order_line l WHERE l.sales_order_id = o.id) AS total_vnd,
 -- Bỏ khoá null như omitempty của gia.Dong: PriceLine không có trường nào được null (T-218).
 jsonb_strip_nulls((SELECT coalesce(jsonb_agg(jsonb_build_object(
  'menu_item_id',l.menu_item_id,'item_name',l.item_name,'quantity',l.quantity,
  -- Tiền dòng combo gồm tiền các suất, như PriceLine của hợp đồng và gia.Tinh (T-595); dòng món không có dòng con.
  'unit_price_vnd',l.unit_price_vnd,'line_total_vnd',l.line_total_vnd
   + (SELECT coalesce(sum(k.line_total_vnd),0) FROM order_line k WHERE k.parent_order_line_id = l.id),
  'components',(SELECT coalesce(jsonb_agg(jsonb_build_object(
   'menu_component_id',c.menu_component_id,'component_name',c.component_name,'quantity',c.quantity,
   'takes_filling',c.takes_filling,'base_price_vnd',c.base_price_vnd) ORDER BY c.position),'[]'::jsonb)
   FROM order_line_component c WHERE c.order_line_id = l.id),
  'options',(SELECT coalesce(jsonb_agg(jsonb_build_object(
   'menu_option_id',p.menu_option_id,'option_group_name',p.option_group_name,
   'option_name',p.option_name,'surcharge_vnd',p.surcharge_vnd) ORDER BY p.menu_option_id),'[]'::jsonb)
   FROM order_line_option p WHERE p.order_line_id = l.id),
  -- Dòng combo (ADR-117): suất con lồng dưới nó theo thứ tự ghi; dòng món không có portions.
  'menu_combo_id',l.menu_combo_id,
  'portions',CASE WHEN l.menu_combo_id IS NOT NULL THEN (SELECT coalesce(jsonb_agg(jsonb_build_object(
  'menu_item_id',k.menu_item_id,'item_name',k.item_name,'quantity',k.quantity,
  'unit_price_vnd',k.unit_price_vnd,'line_total_vnd',k.line_total_vnd,
  'components',(SELECT coalesce(jsonb_agg(jsonb_build_object(
   'menu_component_id',c.menu_component_id,'component_name',c.component_name,'quantity',c.quantity,
   'takes_filling',c.takes_filling,'base_price_vnd',c.base_price_vnd) ORDER BY c.position),'[]'::jsonb)
   FROM order_line_component c WHERE c.order_line_id = k.id),
  'options',(SELECT coalesce(jsonb_agg(jsonb_build_object(
   'menu_option_id',p.menu_option_id,'option_group_name',p.option_group_name,
   'option_name',p.option_name,'surcharge_vnd',p.surcharge_vnd) ORDER BY p.menu_option_id),'[]'::jsonb)
   FROM order_line_option p WHERE p.order_line_id = k.id)
  ) ORDER BY k.id),'[]'::jsonb) FROM order_line k WHERE k.parent_order_line_id = l.id) END
 ) ORDER BY l.id),'[]'::jsonb) FROM order_line l WHERE l.sales_order_id = o.id AND l.parent_order_line_id IS NULL))::jsonb AS lines
 FROM sales_order o
 WHERE o.status = 'pending_confirmation'
    OR (o.table_session_id IS NULL AND o.status IN ('confirmed', 'in_progress', 'delivering'))
),
 -- VH3-10 (ADR-174): số cái của đơn chờ, đúng dòng items GET /service-board sẽ hiện sau khi duyệt. Đơn chưa duyệt
 -- chưa có việc trạm nên đếm từ ảnh chụp dòng đơn bằng phép nổ đơn (sanxuat/sql/no_don: thành phần có trạm, dòng ×
 -- thành phần, một nước chấm mỗi đơn) rồi gom như CTE thu của bang_van_hanh.sql. Đổi một trong ba thì đổi cả ba:
 -- TestI019_DonChoMangSoCaiNhuBangPhucVu so hai đáp số, TestI019_KhoaGomMotDinhNghia giữ tập tuỳ chọn nhân.
don_vi_cho AS (
 SELECT l.sales_order_id, l.id AS order_line_id, c.menu_component_id, c.component_name,
        l.quantity::bigint * c.quantity AS so_cai,
        CASE WHEN c.takes_filling THEN ARRAY(
          SELECT DISTINCT x.menu_option_id FROM order_line_option x
          WHERE x.order_line_id = l.id ORDER BY x.menu_option_id
        ) ELSE ARRAY[]::bigint[] END AS filling_option_ids
 FROM queue_orders o JOIN order_line l ON l.sales_order_id = o.id
 JOIN order_line_component c ON c.order_line_id = l.id
 WHERE o.status = 'pending_confirmation'
   AND EXISTS (SELECT 1 FROM menu_component_station s WHERE s.menu_component_id = c.menu_component_id)
 UNION ALL
 SELECT o.id, NULL, NULL, 'nước chấm', 1, ARRAY[]::bigint[] FROM queue_orders o WHERE o.status = 'pending_confirmation'
), thu_cho AS (
 SELECT d.sales_order_id, d.menu_component_id, d.filling_option_ids, min(d.component_name) AS component_name,
        sum(d.so_cai)::bigint AS ordered, 0 AS served, sum(d.so_cai)::bigint AS missing,
        EXISTS (SELECT 1 FROM order_line_option x JOIN menu_option m ON m.id = x.menu_option_id
          WHERE x.order_line_id = ANY (array_agg(d.order_line_id))
            AND x.option_group_name = 'Lượng nhân' AND NOT m.is_default) AS extra_filling,
        coalesce((SELECT jsonb_agg(to_jsonb(opt) ORDER BY opt.option_group_name, opt.option_name)
          FROM (SELECT DISTINCT x.option_group_name, x.option_name FROM order_line_option x
            WHERE x.order_line_id = ANY (array_agg(d.order_line_id))) opt), '[]'::jsonb) AS options
 FROM don_vi_cho d GROUP BY d.sales_order_id, d.menu_component_id, d.filling_option_ids
)
SELECT jsonb_build_object('read_at', now(), 'poll_interval_seconds', $1::integer,
 'paused_since', (SELECT started_at FROM order_intake_pause WHERE ended_at IS NULL),
 'blind_since', (SELECT started_at FROM shop_blind_spell WHERE ended_at IS NULL),
 'orders', coalesce((SELECT jsonb_agg(jsonb_build_object(
   'sales_order_id', id, 'channel_code', channel_code, 'dining_table_id', dining_table_id,
   'created_at', created_at, 'customer_phone', customer_phone, 'customer_needed_at', customer_needed_at,
   'total_vnd', total_vnd, 'lines', lines,
   'items', (SELECT coalesce(jsonb_agg(to_jsonb(t) - 'sales_order_id' ORDER BY t.menu_component_id, t.filling_option_ids), '[]'::jsonb)
     FROM thu_cho t WHERE t.sales_order_id = queue_orders.id))
   ORDER BY created_at, id) FROM queue_orders WHERE status = 'pending_confirmation'), '[]'::jsonb),
 'active_orders', coalesce((SELECT jsonb_agg(jsonb_build_object(
 'sales_order_id', o.id, 'channel_code', o.channel_code, 'handover_code', o.handover_code,
 'status', o.status, 'created_at', o.created_at, 'customer_phone', o.customer_phone,
 'customer_name', o.customer_name, 'delivery_address', o.delivery_address,
 'customer_needed_at', o.customer_needed_at, 'contact_note', o.contact_note,
  'urgent_since', (SELECT marked_at FROM sales_order_urgency u WHERE u.sales_order_id = o.id AND u.cleared_at IS NULL),
  'total_vnd', o.total_vnd, 'lines', o.lines,
  'unserved_jobs', (SELECT count(*) FROM station_job j WHERE j.sales_order_id = o.id AND j.status IN ('pending', 'made')),
  -- VDB-05: đủ để màn biết nút nào bấm được và thu bao nhiêu mà không tự cộng. Một thứ qua hai trạm thì hai trạm
  -- cùng đếm nó, nên lấy trạm nhiều nhất; phần trả trước chỉ tính tới tổng đơn, phần dư ở lại khoản trả trước.
  'pending_jobs', (SELECT count(*) FROM station_job j WHERE j.sales_order_id = o.id AND j.status = 'pending'),
  'made_items', (SELECT coalesce(jsonb_agg(jsonb_build_object('component_name', m.ten, 'quantity', m.so) ORDER BY m.ten), '[]'::jsonb)
    FROM (SELECT x.ten, max(x.so) AS so FROM (
      SELECT coalesce(c.component_name, 'nước chấm') AS ten, j.station_code, count(*) AS so
      FROM station_job j LEFT JOIN order_line_component c ON c.id = j.order_line_component_id
      WHERE j.sales_order_id = o.id AND j.status IN ('made', 'served') GROUP BY 1, 2) x GROUP BY x.ten) m),
  'prepaid_cash_vnd', mat.vnd, 'prepaid_transfer_vnd', ck.vnd, 'remaining_due_vnd', o.total_vnd - mat.vnd - ck.vnd,
  'prepaid_surplus_vnd', coalesce(con.cash, 0) + coalesce(con.transfer, 0) - mat.vnd - ck.vnd)
   ORDER BY sales_order_queue_key(o.id)) FROM queue_orders o
   LEFT JOIN LATERAL (SELECT coalesce(u.cash_after_vnd, p.cash_vnd) AS cash, coalesce(u.transfer_after_vnd, p.transfer_vnd) AS transfer
     FROM prepayment p LEFT JOIN LATERAL (SELECT cash_after_vnd, transfer_after_vnd FROM prepayment_use
       WHERE prepayment_id = p.id ORDER BY use_no DESC LIMIT 1) u ON true
     WHERE p.sales_order_id = o.id) con ON true
   CROSS JOIN LATERAL (SELECT least(coalesce(con.cash, 0), o.total_vnd) AS vnd) mat
   CROSS JOIN LATERAL (SELECT least(coalesce(con.transfer, 0), o.total_vnd - mat.vnd) AS vnd) ck
   WHERE o.table_session_id IS NULL AND o.status IN ('confirmed', 'in_progress', 'delivering')), '[]'::jsonb))::jsonb AS result;
