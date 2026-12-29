-- TKY-23: tiền khách đưa và trả lại trong khoảng, mỗi dòng theo ngày bán của chính nó, tách tiền mặt và chuyển khoản. Phép trừ két của I-021 dùng đúng các
-- vế này: hoàn tiền tính theo cách đã trả lại (method_code), trả trước tính vào ngày nhận chứ không vào ngày thành hoá đơn.
-- name: DocTienThuKy :one
SELECT b.hoa_don_mat, b.hoa_don_ck, b.hoa_don_tra_truoc, b.no_moi, h.hoan_mat, h.hoan_ck, h.hoan_tra_truoc, n.thu_no_mat, n.thu_no_ck, t.tra_truoc_mat, t.tra_truoc_ck
FROM (SELECT coalesce(sum(cash_vnd), 0)::bigint AS hoa_don_mat, coalesce(sum(transfer_vnd), 0)::bigint AS hoa_don_ck,
    coalesce(sum(prepaid_cash_vnd + prepaid_transfer_vnd), 0)::bigint AS hoa_don_tra_truoc, coalesce(sum(debt_vnd), 0)::bigint AS no_moi
  FROM bill WHERE sale_date BETWEEN $1::text::date AND $2::text::date) b,
 (SELECT coalesce(sum(amount_vnd) FILTER (WHERE method_code = 'cash'), 0)::bigint AS hoan_mat,
    coalesce(sum(amount_vnd) FILTER (WHERE method_code = 'transfer'), 0)::bigint AS hoan_ck,
    coalesce(sum(amount_vnd) FILTER (WHERE prepayment_id IS NOT NULL), 0)::bigint AS hoan_tra_truoc
  FROM refund WHERE sale_date BETWEEN $1::text::date AND $2::text::date) h,
 (SELECT coalesce(sum(cash_vnd), 0)::bigint AS thu_no_mat, coalesce(sum(transfer_vnd), 0)::bigint AS thu_no_ck
  FROM debt_collection WHERE sale_date BETWEEN $1::text::date AND $2::text::date) n,
 (SELECT coalesce(sum(cash_vnd), 0)::bigint AS tra_truoc_mat, coalesce(sum(transfer_vnd), 0)::bigint AS tra_truoc_ck
  FROM prepayment WHERE sale_date BETWEEN $1::text::date AND $2::text::date) t;
