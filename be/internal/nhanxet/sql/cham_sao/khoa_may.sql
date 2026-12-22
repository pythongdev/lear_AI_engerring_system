-- name: KhoaMay :exec
SELECT pg_advisory_xact_lock(521, hashtext($1::bigint::text || ':' || $2::text));
