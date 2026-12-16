-- name: Ghi :exec
INSERT INTO weather_day (sale_date, sunny, rainy, cold, humid, strong_wind, note)
VALUES ($1, $2, $3, $4, $5, $6, $7)
ON CONFLICT (sale_date) DO UPDATE
SET sunny = EXCLUDED.sunny, rainy = EXCLUDED.rainy, cold = EXCLUDED.cold, humid = EXCLUDED.humid,
  strong_wind = EXCLUDED.strong_wind, note = EXCLUDED.note, person_id = EXCLUDED.person_id, recorded_at = EXCLUDED.recorded_at;
