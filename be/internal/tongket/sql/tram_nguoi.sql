-- TKY-22: mỗi trạm có mấy người làm được, theo sổ chủ quán tick (ADR-187 điểm 8). Trạm không ai làm được thì không có dòng.
-- name: DocTramNguoi :many
SELECT station_code, count(*)::bigint AS so_nguoi FROM station_skill WHERE hidden_at IS NULL GROUP BY station_code;
