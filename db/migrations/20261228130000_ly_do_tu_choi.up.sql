-- T-583 — ADR-183 điểm 10; I-033, I-018. Ý định: docs/product/2-db/49-luoc-do-ly-do-tu-choi.md.
-- Dòng bị từ chối trước bước này không có lý do và vẫn hợp lệ: không điền hộ. Cửa từ chối bắt buộc lý do cho lần mới.
ALTER TABLE account
  ADD COLUMN rejection_reason text COLLATE "vi-x-icu",
  ADD CONSTRAINT account_rejection_reason_check CHECK (btrim(rejection_reason) <> ''),
  ADD CONSTRAINT account_rejection_reason_length_check CHECK (char_length(rejection_reason) <= 500),
  ADD CONSTRAINT account_rejection_reason_status_check CHECK (rejection_reason IS NULL OR status = 'tu_choi');
GRANT UPDATE (rejection_reason) ON account TO shop_app;
