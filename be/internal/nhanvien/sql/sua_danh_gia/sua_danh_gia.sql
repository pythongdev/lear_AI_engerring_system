-- name: SuaDanhGia :exec
UPDATE staff_review SET rating_code = $2, remark = $3 WHERE id = $1;
