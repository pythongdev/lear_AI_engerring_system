# S4 — Bản đồ toàn schema

Bản đồ chọn các khóa ngoại chính để nối mọi bảng nghiệp vụ tại nền nguồn.

Đây là một bản đồ gồm tên mọi bảng nghiệp vụ trong các migration tại nền bài. Các cạnh
là những khóa ngoại chính được chọn để nối các lát; các khóa kiểm ngược, vai người phụ
và chi tiết khóa ghép xem S3 và migration. Không có cạnh từ mọi bảng tới
`record_revision`: trigger ghi vết không phải khóa ngoại. Một bảng đứng riêng như
`model_call` vẫn có mặt để người học biết nó không bị bỏ quên. Sổ phiên bản kỹ thuật của
công cụ migration không thuộc các bảng nghiệp vụ do các file này tạo.

![S4 — Bản đồ toàn schema](hinh/01-s4-ban-do-schema.svg)

```mermaid
erDiagram
    dining_table
    table_session
    table_session_member
    sales_order
    order_line
    menu_component
    menu_item
    menu_item_component
    option_group
    menu_option
    menu_item_option_group
    option_group_prerequisite
    order_line_component
    order_line_option
    qr_code
    bill
    debt_collection
    prepayment
    refund
    prepayment_use
    opening_float
    opening_float_line
    menu_component_station
    station_job
    production_batch
    production_batch_item
    station_job_transfer
    person
    counter_duty
    paper_ledger
    record_revision
    supply_item
    supply_day_entry
    attendance_day
    staff_advance
    holiday_bonus
    wrong_make_note
    order_intake_pause
    shop_blind_spell
    cash_count
    cash_count_line
    reconciled_day
    reconciled_day_reopening
    assigned_task
    assigned_task_mark
    assigned_task_guide
    training_record
    menu_category
    menu_item_category
    menu_combo
    menu_combo_item
    account
    account_password
    login_session
    password_reset
    expense_category
    expense
    menu_combo_item_option_surcharge
    daily_minimum
    workers_present_declaration
    expense_item
    customer_account
    customer_password
    customer_session
    customer_password_reset
    customer_google_identity
    customer_email_verification
    station_message
    leave_notice
    model_call
    customer_favourite_set
    customer_favourite_line
    customer_favourite_line_option
    table_session ||..o{ table_session_member : "table_session_id và session_closed"
    dining_table ||..o{ table_session_member : "dining_table_id"
    person o|..o{ table_session_member : "person_id"
    table_session_member o|..o{ sales_order : "table_session_id và dining_table_id"
    qr_code o|..o{ sales_order : "qr_code_id và dining_table_id"
    customer_account o|..o{ sales_order : "customer_account_id"
    sales_order ||..o{ order_line : "sales_order_id"
    menu_item o|..o{ order_line : "menu_item_id"
    menu_combo o|..o{ order_line : "menu_combo_id"
    order_line o|..o{ order_line : "parent_order_line_id và sales_order_id và parent_is_combo_line và is_takeaway"
    menu_item ||..o{ menu_item_component : "menu_item_id"
    menu_component ||..o{ menu_item_component : "menu_component_id"
    option_group ||..o{ menu_option : "option_group_id"
    menu_item ||..o{ menu_item_option_group : "menu_item_id"
    option_group ||..o{ menu_item_option_group : "option_group_id"
    option_group ||..o{ option_group_prerequisite : "option_group_id"
    menu_option ||..o{ option_group_prerequisite : "menu_option_id"
    order_line ||..o{ order_line_component : "order_line_id và line_component_count"
    menu_component ||..o{ order_line_component : "menu_component_id"
    order_line ||..o{ order_line_option : "order_line_id"
    menu_option ||..o{ order_line_option : "menu_option_id"
    dining_table ||..o{ qr_code : "dining_table_id"
    person ||..o{ qr_code : "person_id"
    table_session o|..o| bill : "table_session_id"
    sales_order o|..o| bill : "sales_order_id"
    person ||..o{ bill : "person_id"
    paper_ledger o|..o{ bill : "paper_ledger_id và sale_date và paper_entry_count"
    bill ||..o{ debt_collection : "bill_id và debt_vnd"
    person ||..o{ debt_collection : "person_id"
    debt_collection o|..o| debt_collection : "bill_id và remaining_before_vnd"
    sales_order ||..o| prepayment : "sales_order_id"
    person ||..o{ prepayment : "person_id"
    bill o|..o{ refund : "bill_id"
    prepayment o|..o{ refund : "prepayment_id"
    person ||..o{ refund : "person_id"
    prepayment ||..o{ prepayment_use : "prepayment_id và sales_order_id"
    bill o|..o| prepayment_use : "bill_id và sales_order_id và take_cash_vnd và take_transfer_vnd"
    refund o|..o| prepayment_use : "refund_id và prepayment_id và take_vnd"
    person ||..o{ opening_float : "person_id"
    opening_float ||..o{ opening_float_line : "opening_float_id"
    menu_component ||..o{ menu_component_station : "menu_component_id"
    sales_order ||..o{ station_job : "sales_order_id"
    order_line o|..o{ station_job : "order_line_id và sales_order_id và line_quantity"
    order_line_component o|..o{ station_job : "order_line_component_id và order_line_id và component_quantity"
    person ||..o{ production_batch : "made_by_person_id"
    production_batch ||..o{ production_batch_item : "production_batch_id và batch_rolled_back"
    station_job ||..o{ production_batch_item : "made_for_station_job_id"
    production_batch_item ||..o{ station_job_transfer : "production_batch_item_id"
    station_job ||..o{ station_job_transfer : "from_station_job_id"
    person ||..o{ station_job_transfer : "person_id"
    person ||..o{ counter_duty : "person_id"
    person ||..o{ paper_ledger : "person_id"
    person o|..o{ record_revision : "person_id"
    supply_item ||..o{ supply_day_entry : "supply_item_id"
    person ||..o{ supply_day_entry : "person_id"
    person ||..o{ attendance_day : "worker_person_id"
    person ||..o{ staff_advance : "worker_person_id"
    person ||..o{ holiday_bonus : "worker_person_id"
    station_job ||..o{ wrong_make_note : "station_job_id và sales_order_id"
    sales_order ||..o{ wrong_make_note : "sales_order_id"
    person ||..o{ wrong_make_note : "person_id"
    person ||..o{ order_intake_pause : "started_by_person_id"
    person o|..o{ shop_blind_spell : "declared_by_person_id"
    person ||..o{ cash_count : "person_id"
    cash_count ||..o{ cash_count_line : "cash_count_id"
    cash_count ||..o{ reconciled_day : "sale_date"
    opening_float ||..o{ reconciled_day : "sale_date"
    person ||..o{ reconciled_day : "person_id"
    reconciled_day ||..o| reconciled_day_reopening : "reconciled_day_id và sale_date"
    person ||..o{ reconciled_day_reopening : "person_id"
    person ||..o{ assigned_task : "assignee_person_id"
    assigned_task ||..o{ assigned_task_mark : "assigned_task_id"
    person ||..o{ assigned_task_mark : "person_id"
    assigned_task ||..o{ assigned_task_guide : "assigned_task_id"
    person ||..o{ assigned_task_guide : "person_id"
    person ||..o{ training_record : "trainee_person_id"
    person ||..o{ menu_category : "person_id"
    menu_item ||..o| menu_item_category : "menu_item_id"
    menu_category ||..o{ menu_item_category : "menu_category_id"
    person ||..o{ menu_item_category : "person_id"
    person ||..o{ menu_combo : "person_id"
    menu_combo ||..o{ menu_combo_item : "menu_combo_id"
    menu_item ||..o{ menu_combo_item : "menu_item_id"
    person o|..o| account : "person_id"
    account ||..o{ account_password : "account_id"
    account ||..o{ login_session : "account_id"
    counter_duty o|..o| login_session : "counter_duty_id"
    account ||..o{ password_reset : "account_id"
    expense_category ||..o{ expense : "expense_category_id"
    person ||..o{ expense : "person_id"
    expense_item o|..o{ expense : "expense_item_id và expense_category_id"
    menu_combo_item ||..o{ menu_combo_item_option_surcharge : "menu_combo_item_id"
    menu_option ||..o{ menu_combo_item_option_surcharge : "menu_option_id"
    person ||..o{ menu_combo_item_option_surcharge : "person_id"
    person ||..o{ daily_minimum : "person_id"
    person ||..o{ workers_present_declaration : "person_id"
    expense_category ||..o{ expense_item : "expense_category_id"
    supply_item o|..o| expense_item : "supply_item_id"
    customer_account ||..o{ customer_password : "customer_account_id"
    customer_account ||..o{ customer_session : "customer_account_id"
    customer_account ||..o{ customer_password_reset : "customer_account_id"
    customer_account ||..o| customer_google_identity : "customer_account_id"
    customer_account ||..o{ customer_email_verification : "customer_account_id"
    person ||..o{ station_message : "sender_person_id"
    dining_table o|..o{ station_message : "dining_table_id"
    station_message o|..o{ station_message : "reply_to_message_id"
    person ||..o{ leave_notice : "person_id"
    customer_account ||..o{ customer_favourite_set : "customer_account_id"
    customer_account ||..o{ customer_favourite_line : "customer_account_id"
    customer_favourite_set o|..o{ customer_favourite_line : "favourite_set_id và customer_account_id"
    customer_favourite_line o|..o{ customer_favourite_line : "parent_line_id và customer_account_id"
    menu_item o|..o{ customer_favourite_line : "menu_item_id"
    menu_combo o|..o{ customer_favourite_line : "menu_combo_id"
    customer_favourite_line ||..o{ customer_favourite_line_option : "favourite_line_id"
    menu_option ||..o{ customer_favourite_line_option : "menu_option_id"
```


Có thể đi từ `customer_account` tới `sales_order`, xuống `order_line`, rồi nhìn hai
hướng: bản chụp menu và việc trạm. Từ đơn nhìn sang `bill` để chuyển sang đường tiền.
`person` nối nhiều lát qua dấu người; điều đó không biến mọi người có tham chiếu thành
người được phép thao tác. Quyền và cửa ghi cần đọc ở owner của pha sau.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/06-luoc-do-nguoi-va-vet.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 2175–2382.

## Tự kiểm và gợi ý

Vì sao không có cạnh từ mọi bảng tới record_revision?

**Gợi ý trả lời.** Trigger ghi vết không phải khóa ngoại. Bảng đứng riêng như model_call vẫn có trong bản đồ; person có tham chiếu cũng chưa chứng minh quyền thao tác.
