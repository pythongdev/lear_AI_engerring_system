-- T-422 — gỡ đúng các chỉ mục khoá ngoại, theo thứ tự ngược bước xuôi.
-- Không có khoá chặn "đường lùi từ chối": luật 2 của 07-thu-tu-migration.md
-- chỉ chặn khi đường lùi gỡ chỗ đang cất dữ liệu, mà bước này chỉ dựng chỉ mục,
-- không dựng bảng, cột hay dòng nào.
DROP INDEX assigned_task_of_assignee_idx;
DROP INDEX assigned_task_guide_of_assigned_task_idx;
DROP INDEX assigned_task_mark_of_assigned_task_idx;
DROP INDEX customer_favourite_set_of_customer_account_idx;
DROP INDEX customer_favourite_line_of_customer_account_idx;
DROP INDEX customer_session_open_of_customer_account_idx;
DROP INDEX login_session_open_of_account_idx;
DROP INDEX expense_of_expense_category_idx;
DROP INDEX expense_of_expense_item_idx;
