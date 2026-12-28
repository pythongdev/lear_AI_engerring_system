-- TKY-19 — lùi bước nợ mối. Khoá bảng trước khi kiểm để không có lần ghi chen giữa kiểm tra và tháo lược đồ.
LOCK TABLE expense, supplier, supplier_payment IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE so_ghi bigint;
BEGIN
  SELECT (SELECT count(*) FROM supplier) + (SELECT count(*) FROM supplier_payment)
       + (SELECT count(*) FROM expense WHERE document_no IS NOT NULL OR on_credit) INTO so_ghi;
  IF so_ghi > 0 THEN
    RAISE EXCEPTION 'đường lùi từ chối: còn % dòng mối, lần trả hay số chứng từ', so_ghi
      USING ERRCODE = 'check_violation', CONSTRAINT = 'supplier_rollback_check';
  END IF;
END $$;

DROP TRIGGER supplier_debt_insert_check ON expense;
DROP TRIGGER supplier_debt_update_check ON expense;
DROP TABLE supplier_payment;
ALTER TABLE expense DROP COLUMN on_credit, DROP COLUMN document_no, DROP COLUMN supplier_id;
DROP TABLE supplier;
DROP FUNCTION supplier_debt_guard();
