-- name: DaGoiGhi :one
UPDATE sales_order_callback
   SET called_at = $4,
       called_by_person_id = $2,
       call_outcome_code = $3
 WHERE id = $1
   AND called_at IS NULL
RETURNING id, sales_order_id, cancel_kind_code AS cancel_kind, listed_at,
          called_at, called_by_person_id, call_outcome_code AS call_outcome;
