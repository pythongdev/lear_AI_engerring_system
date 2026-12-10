-- T-432 — trần độ dài chữ người gõ, ngày 2026-12-10.
-- Nguồn: ADR-155, QD-62; con số chủ repo chọn 2026-12-10.
-- File này thắng về tên và định nghĩa ràng buộc.
-- ADD CONSTRAINT quét bảng để xác nhận dữ liệu cũ và giữ khoá ghi trong lúc ấy;
-- chạy ngoài giờ bán. Nếu đã có dòng vượt trần, bước xuôi đỏ: sửa dữ liệu trước,
-- không dùng NOT VALID.
ALTER TABLE account ADD CONSTRAINT account_email_length_check CHECK (char_length(email) <= 254);
ALTER TABLE account ADD CONSTRAINT account_requested_display_name_length_check CHECK (char_length(requested_display_name) <= 100);
ALTER TABLE assigned_task ADD CONSTRAINT assigned_task_content_length_check CHECK (char_length(content) <= 500);
ALTER TABLE assigned_task_guide ADD CONSTRAINT assigned_task_guide_body_length_check CHECK (char_length(body) <= 5000);
ALTER TABLE attendance_day ADD CONSTRAINT attendance_day_cancel_note_length_check CHECK (char_length(cancel_note) <= 500);
ALTER TABLE bill ADD CONSTRAINT bill_debt_note_length_check CHECK (char_length(debt_note) <= 500);
ALTER TABLE bill ADD CONSTRAINT bill_debtor_name_length_check CHECK (char_length(debtor_name) <= 100);
ALTER TABLE bill ADD CONSTRAINT bill_discount_customer_name_length_check CHECK (char_length(discount_customer_name) <= 100);
ALTER TABLE customer_account ADD CONSTRAINT customer_account_delivery_address_length_check CHECK (char_length(delivery_address) <= 300);
ALTER TABLE customer_account ADD CONSTRAINT customer_account_delivery_name_length_check CHECK (char_length(delivery_name) <= 100);
ALTER TABLE customer_account ADD CONSTRAINT customer_account_delivery_phone_length_check CHECK (char_length(delivery_phone) <= 20);
ALTER TABLE customer_account ADD CONSTRAINT customer_account_display_name_length_check CHECK (char_length(display_name) <= 100);
ALTER TABLE customer_account ADD CONSTRAINT customer_account_email_length_check CHECK (char_length(email) <= 254);
ALTER TABLE customer_account ADD CONSTRAINT customer_account_pending_email_length_check CHECK (char_length(pending_email) <= 254);
ALTER TABLE customer_email_verification ADD CONSTRAINT customer_email_verification_email_length_check CHECK (char_length(email) <= 254);
ALTER TABLE dining_table ADD CONSTRAINT dining_table_label_length_check CHECK (char_length(label) <= 100);
ALTER TABLE expense_category ADD CONSTRAINT expense_category_name_length_check CHECK (char_length(name) <= 100);
ALTER TABLE expense_item ADD CONSTRAINT expense_item_name_length_check CHECK (char_length(name) <= 100);
ALTER TABLE menu_category ADD CONSTRAINT menu_category_name_length_check CHECK (char_length(name) <= 100);
ALTER TABLE menu_combo ADD CONSTRAINT menu_combo_name_length_check CHECK (char_length(name) <= 100);
ALTER TABLE menu_component ADD CONSTRAINT menu_component_name_length_check CHECK (char_length(name) <= 100);
ALTER TABLE menu_item ADD CONSTRAINT menu_item_name_length_check CHECK (char_length(name) <= 100);
ALTER TABLE menu_option ADD CONSTRAINT menu_option_name_length_check CHECK (char_length(name) <= 100);
ALTER TABLE option_group ADD CONSTRAINT option_group_name_length_check CHECK (char_length(name) <= 100);
ALTER TABLE order_line ADD CONSTRAINT order_line_item_name_length_check CHECK (char_length(item_name) <= 100);
ALTER TABLE order_line_component ADD CONSTRAINT order_line_component_component_name_length_check CHECK (char_length(component_name) <= 100);
ALTER TABLE order_line_option ADD CONSTRAINT order_line_option_option_group_name_length_check CHECK (char_length(option_group_name) <= 100);
ALTER TABLE order_line_option ADD CONSTRAINT order_line_option_option_name_length_check CHECK (char_length(option_name) <= 100);
ALTER TABLE person ADD CONSTRAINT person_display_name_length_check CHECK (char_length(display_name) <= 100);
ALTER TABLE reconciled_day ADD CONSTRAINT reconciled_day_gap_explanation_length_check CHECK (char_length(gap_explanation) <= 500);
ALTER TABLE reconciled_day_reopening ADD CONSTRAINT reconciled_day_reopening_reason_length_check CHECK (char_length(reason) <= 500);
ALTER TABLE record_revision ADD CONSTRAINT record_revision_reason_length_check CHECK (char_length(reason) <= 500);
ALTER TABLE refund ADD CONSTRAINT refund_reason_length_check CHECK (char_length(reason) <= 500);
ALTER TABLE sales_order ADD CONSTRAINT sales_order_contact_note_length_check CHECK (char_length(contact_note) <= 500);
ALTER TABLE sales_order ADD CONSTRAINT sales_order_customer_name_length_check CHECK (char_length(customer_name) <= 100);
ALTER TABLE sales_order ADD CONSTRAINT sales_order_customer_phone_length_check CHECK (char_length(customer_phone) <= 20);
ALTER TABLE sales_order ADD CONSTRAINT sales_order_delivery_address_length_check CHECK (char_length(delivery_address) <= 300);
ALTER TABLE staff_note ADD CONSTRAINT staff_note_body_length_check CHECK (char_length(body) <= 500);
ALTER TABLE staff_review ADD CONSTRAINT staff_review_remark_length_check CHECK (char_length(remark) <= 500);
ALTER TABLE supply_item ADD CONSTRAINT supply_item_name_length_check CHECK (char_length(name) <= 100);
ALTER TABLE supply_item ADD CONSTRAINT supply_item_purchase_unit_length_check CHECK (char_length(purchase_unit) <= 100);
ALTER TABLE training_record ADD CONSTRAINT training_record_remark_length_check CHECK (char_length(remark) <= 500);
ALTER TABLE wrong_make_note ADD CONSTRAINT wrong_make_note_note_length_check CHECK (char_length(note) <= 500);
