# S3a — Các bảng bán hàng lõi

ER lõi cho thấy quan hệ ghép và các cột được bổ sung qua nhiều migration.

## Cách đọc ví dụ

Trong ví dụ lõi, sales_order nối tới table_session_member bằng cả phiên và bàn. Điều cần
đọc là cặp đó, không chỉ việc hai id đều tồn tại. order_line nối về đơn; dòng combo còn
có liên kết cha con cùng đơn và dấu mang về. Các bảng chỉ hiện khóa hoặc tên ở mép hình
giúp nhận diện đích từ lát khác.

![S3a — Các bảng bán hàng lõi](hinh/01-s3a-er-loi.svg)

```mermaid
erDiagram
    dining_table {
        bigint id PK
        text label UK
        timestamptz created_at
    }
    table_session {
        bigint id PK
        text status
        boolean is_closed
        timestamptz created_at
        bigint id_if_closed FK, UK
    }
    table_session_member {
        bigint id PK
        bigint table_session_id FK
        bigint dining_table_id FK
        boolean session_closed FK
        timestamptz cleaned_at
        timestamptz created_at
        bigint person_id FK
    }
    qr_code {
        bigint id PK
        bigint dining_table_id FK
        text code UK
        timestamptz issued_at
        timestamptz replaced_at
        timestamptz created_at
        bigint person_id FK
    }
    sales_order {
        bigint id PK
        text channel_code
        text status
        bigint table_session_id FK
        bigint dining_table_id FK
        timestamptz created_at
        text handover_code
        boolean is_door_delivery
        text customer_phone
        text delivery_address
        timestamptz customer_needed_at
        text customer_name
        text contact_note
        text submission_code UK
        bigint qr_code_id FK
        bigint id_if_standalone UK
        bigint id_if_completed_standalone FK
        bigint id_if_approved UK
        bigint id_if_cancelled UK
        bigint customer_account_id FK
    }
    order_line {
        bigint id PK, FK
        bigint sales_order_id FK
        integer quantity
        boolean is_takeaway FK
        timestamptz created_at
        bigint menu_item_id FK
        text item_name
        bigint unit_price_vnd
        bigint line_total_vnd
        timestamptz priced_at
        integer component_count FK
        bigint menu_combo_id FK
        bigint parent_order_line_id FK
        boolean is_combo_line
        boolean parent_is_combo_line FK
    }
    person {
        bigint id PK
        text display_name
    }
    menu_item {
        bigint id PK
        text name UK
    }
    menu_combo {
        bigint id PK
        text name
    }
    customer_account {
        bigint id PK
        text display_name
    }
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
    dining_table ||..o{ qr_code : "dining_table_id"
    person ||..o{ qr_code : "person_id"
```

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/02-luoc-do-ban-hang.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 384–486.

## Tự kiểm và gợi ý

Các cột trong ER có phải đều xuất hiện ở migration đầu không?

**Gợi ý trả lời.** Không. Hình là schema tại nền bài; liên hệ, dấu lần gửi, QR và các cột khác được bổ sung bằng migration sau.
