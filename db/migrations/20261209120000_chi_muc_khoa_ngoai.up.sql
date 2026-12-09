-- T-422 — chỉ mục cho khoá ngoại mà backend dùng để tìm dòng con, ngày 2026-12-09.
-- Nguồn: đề xuất DB-A trong work/proposals/improve/data-base/danh-gia-db-2026-12-09.md.
-- Ý định và lý do ở ngay từng chỉ mục dưới đây; file này thắng về tên và định nghĩa.
-- Mỗi chỉ mục là ứng viên Claude đo EXPLAIN (ANALYZE) có và không có nó trên dữ liệu giả
-- cỡ ba năm; cái nào không đổi kế hoạch đã bị bỏ trước khi bàn giao. Số đo ở work/backlog.md
-- mục T-422.
-- Dùng CREATE INDEX thường, không CONCURRENTLY: mỗi file là một giao dịch (QC-05).
-- Lệnh khoá ghi bảng trong lúc dựng chỉ mục; chạy ngoài giờ bán.

-- be/internal/khoanchi/sql/khoa_cac_khoan.sql, khoan_con_dang_dung.sql, doc_khoan_con.sql và
-- be/internal/tongket/sql/nguyen_lieu.sql tìm khoản chi theo khoản con.
CREATE INDEX expense_of_expense_item_idx ON expense (expense_item_id);

-- be/internal/khoanchi/sql/loai_dang_dung.sql và doc_loai.sql tìm khoản chi theo loại.
CREATE INDEX expense_of_expense_category_idx ON expense (expense_category_id);

-- be/internal/taikhoan/sql/ket_thuc_phien/khep.sql khép các phiên còn mở của một tài khoản.
-- Chỉ mục từng phần: câu ấy luôn lọc ended_at IS NULL; chỉ mục cả cột vẫn phải đọc mọi phiên
-- đã khép của tài khoản (đo: không nhanh hơn quét bảng), bản từng phần chỉ giữ phiên đang mở.
CREATE INDEX login_session_open_of_account_idx ON login_session (account_id) WHERE ended_at IS NULL;

-- be/internal/khach/sql/ket_thuc_phien/khep.sql khép các phiên còn mở của một khách; từng phần,
-- cùng lý do như trên.
CREATE INDEX customer_session_open_of_customer_account_idx ON customer_session (customer_account_id)
  WHERE ended_at IS NULL;

-- be/internal/yeuthich/sql/doc_dong.sql và bo_tim/go_dong.sql đọc dòng yêu thích của một khách.
CREATE INDEX customer_favourite_line_of_customer_account_idx ON customer_favourite_line (customer_account_id);

-- be/internal/yeuthich/sql/doc_bo.sql đọc bộ yêu thích của một khách.
CREATE INDEX customer_favourite_set_of_customer_account_idx ON customer_favourite_set (customer_account_id);

-- be/internal/giaoviec/sql/doc.sql và doc_cua_toi.sql đọc dấu mới nhất của từng việc.
CREATE INDEX assigned_task_mark_of_assigned_task_idx ON assigned_task_mark (assigned_task_id);

-- be/internal/giaoviec/sql/doc.sql và doc_cua_toi.sql đọc hướng dẫn của từng việc.
CREATE INDEX assigned_task_guide_of_assigned_task_idx ON assigned_task_guide (assigned_task_id);

-- be/internal/giaoviec/sql/doc_cua_toi.sql đọc việc giao cho một người.
CREATE INDEX assigned_task_of_assignee_idx ON assigned_task (assignee_person_id);

-- Không thêm cho staff_advance (worker_person_id) và holiday_bonus (worker_person_id): hai bảng
-- lớn theo số người làm, không theo số đơn; đo trên ba năm giả, quét bảng nhanh hơn dùng chỉ mục.
