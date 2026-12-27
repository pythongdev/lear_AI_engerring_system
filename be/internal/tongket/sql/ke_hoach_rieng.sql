-- name: LapKeHoachRieng :one
SELECT set_config('plan_cache_mode', 'force_custom_plan', true)::text AS che_do;
