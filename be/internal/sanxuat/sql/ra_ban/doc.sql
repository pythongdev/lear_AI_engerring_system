-- Việc của suất đã bớt không còn phải ra (ADR-191), nên chỉ hỏi việc còn sống.
-- name: DaRaHet :one
SELECT NOT EXISTS (SELECT 1 FROM station_job WHERE sales_order_id = $1 AND status IN ('pending', 'made'));
