-- Đường lùi của 20261204130000_danh_gia_ghi_chu.up.sql (NV-04).
-- QC-05 / ADR-065: đường lùi từ chối khi một trong hai bảng còn dòng, kể cả đã ẩn.
-- Khoá cả hai bảng trước khi kiểm, giữ khoá tới khi giao dịch migration kết thúc.
LOCK TABLE staff_review, staff_note IN ACCESS EXCLUSIVE MODE;
DO $$
DECLARE
  target text;
  n      bigint;
BEGIN
  FOREACH target IN ARRAY ARRAY['staff_note', 'staff_review'] LOOP
    EXECUTE format('SELECT count(*) FROM %I', target) INTO n;
    IF n > 0 THEN
      RAISE EXCEPTION 'đường lùi từ chối: % đang giữ % giá trị đã ghi — gỡ nó là xoá dữ liệu', target, n
        USING HINT = 'lùi trên dữ liệu đã ghi bằng một migration mới đi tới (07-thu-tu-migration.md)';
    END IF;
  END LOOP;
END $$;

DROP TRIGGER staff_note_record_revision_trg ON staff_note;
DROP TABLE staff_note;
DROP TRIGGER staff_review_record_revision_trg ON staff_review;
DROP TABLE staff_review;
