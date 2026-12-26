-- Phần đầu của kỳ dài (ADR-186 điểm 2): ngày đầu tiên có hoá đơn, chữ rỗng khi quán chưa bán lần nào.
-- name: DocNgayDauCoSo :one
SELECT COALESCE(min(sale_date)::text, '')::text AS sale_date FROM bill;
