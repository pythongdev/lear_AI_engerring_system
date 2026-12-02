# S3b — Menu, lựa chọn và chuỗi thành phần

Bảng cấu tạo menu và bảng chụp của dòng đơn có mục đích khác nhau.

## Cách đọc ví dụ

Đọc phía danh mục trước: menu_item nối thành phần qua menu_item_component, rồi nối nhóm
lựa chọn qua menu_item_option_group. Phía dòng đã đặt có order_line_component và
order_line_option riêng. Chuỗi previous_position giữ liên kết giữa các vị trí thành
phần; đây là chỗ nối với phép kiểm cuối giao dịch.

![S3b — Menu, lựa chọn và chuỗi thành phần](hinh/01-s3b-er-menu.svg)

```mermaid
erDiagram
    menu_item {
        bigint id PK
        text name UK
        timestamptz discontinued_at
        timestamptz created_at
        text image_code
    }
    menu_component {
        bigint id PK
        text name UK
        bigint base_price_vnd
        boolean takes_filling
        timestamptz created_at
    }
    menu_item_component {
        bigint id PK
        bigint menu_item_id FK
        bigint menu_component_id FK
        integer quantity
        timestamptz created_at
    }
    option_group {
        bigint id PK
        text name UK
        timestamptz created_at
    }
    menu_option {
        bigint id PK
        bigint option_group_id FK
        text name
        bigint surcharge_vnd
        timestamptz created_at
        boolean is_default
        timestamptz hidden_at
        bigint hidden_by_person_id FK
    }
    menu_item_option_group {
        bigint id PK
        bigint menu_item_id FK
        bigint option_group_id FK
        timestamptz created_at
    }
    option_group_prerequisite {
        bigint id PK
        bigint option_group_id FK
        bigint menu_option_id FK
        timestamptz created_at
    }
    order_line_component {
        bigint id PK
        bigint order_line_id FK
        integer position
        integer line_component_count FK
        integer previous_position FK
        bigint menu_component_id FK
        text component_name
        integer quantity
        boolean takes_filling
        bigint base_price_vnd
        timestamptz created_at
    }
    order_line_option {
        bigint id PK
        bigint order_line_id FK
        bigint menu_option_id FK
        text option_group_name
        text option_name
        bigint surcharge_vnd
        timestamptz created_at
    }
    order_line {
        bigint id PK, FK
    }
    person {
        bigint id PK
        text display_name
    }
    menu_item ||..o{ menu_item_component : "menu_item_id"
    menu_component ||..o{ menu_item_component : "menu_component_id"
    option_group ||..o{ menu_option : "option_group_id"
    person o|..o{ menu_option : "hidden_by_person_id"
    menu_item ||..o{ menu_item_option_group : "menu_item_id"
    option_group ||..o{ menu_item_option_group : "option_group_id"
    option_group ||..o{ option_group_prerequisite : "option_group_id"
    menu_option ||..o{ option_group_prerequisite : "menu_option_id"
    order_line ||..o{ order_line_component : "order_line_id và line_component_count"
    menu_component ||..o{ order_line_component : "menu_component_id"
    order_line_component o|..o{ order_line_component : "order_line_id và previous_position"
    order_line ||..o{ order_line_option : "order_line_id"
    menu_option ||..o{ order_line_option : "menu_option_id"
```

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/03-luoc-do-menu-gia.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 593–688.

## Tự kiểm và gợi ý

Hai bảng con nào lưu thành phần và lựa chọn đã áp?

**Gợi ý trả lời.** order_line_component giữ thành phần, vị trí và dữ liệu chụp; order_line_option giữ tên nhóm, lựa chọn và phụ thu đã chụp.
