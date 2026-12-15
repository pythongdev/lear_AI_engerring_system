-- name: Doc :one
SELECT jsonb_build_object('sale_date', to_char($1::date, 'YYYY-MM-DD'), 'read_at', now(), 'weather_day', (
 SELECT jsonb_build_object('sale_date', to_char(w.sale_date, 'YYYY-MM-DD'),
  'codes', to_jsonb(array_remove(ARRAY[
    CASE WHEN w.sunny THEN 'nang' END, CASE WHEN w.rainy THEN 'mua' END, CASE WHEN w.cold THEN 'ret' END,
    CASE WHEN w.humid THEN 'nom' END, CASE WHEN w.strong_wind THEN 'gio_to' END]::text[], NULL)),
  'note', w.note, 'person_id', w.person_id, 'person_name', p.display_name, 'recorded_at', w.recorded_at)
 FROM weather_day w JOIN person p ON p.id = w.person_id WHERE w.sale_date = $1::date))::jsonb AS result;
