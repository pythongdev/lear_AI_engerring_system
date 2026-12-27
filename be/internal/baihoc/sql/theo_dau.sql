-- name: TheoDau :one
SELECT id, body, metric_code, menu_item_id, menu_combo_id, fix_code FROM improvement_trial WHERE submission_code = $1;
