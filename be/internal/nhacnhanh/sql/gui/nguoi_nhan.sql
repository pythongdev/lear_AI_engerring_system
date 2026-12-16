-- name: NguoiNhan :many
SELECT a.person_id::bigint AS person_id FROM account a JOIN person p ON p.id = a.person_id
WHERE a.status = 'hoat_dong' AND NOT p.is_owner ORDER BY a.person_id;
