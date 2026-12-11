-- name: XoaLienHe :exec
UPDATE customer_account SET deleted_phone=phone,deleted_email=email,phone=NULL,email=NULL,pending_email=NULL,deleted_at=now() WHERE id=$1 AND deleted_at IS NULL;
