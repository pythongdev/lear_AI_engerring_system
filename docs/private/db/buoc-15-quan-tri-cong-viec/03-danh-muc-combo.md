# S3m — Danh mục và combo

Danh mục, cấu tạo combo và phụ thu riêng có các bảng nối riêng.

## Cách đọc ví dụ

menu_item_category nối món với danh mục. menu_combo_item nối combo với từng món và số
lượng; bảng phụ thu riêng nối một thành phần combo với menu_option. Cột retired_at giúp
nhận ra phần được thêm sau cho dòng thành phần, không phải một khóa duy nhất vô điều
kiện trong sơ đồ.

![S3m — Danh mục và combo](hinh/03-s3m-danh-muc-combo.svg)

```mermaid
erDiagram
    menu_category {
        bigint id PK
        text name
        bigint person_id FK
        timestamptz created_at
        timestamptz hidden_at
        bigint hidden_by_person_id FK
    }
    menu_item_category {
        bigint id PK
        bigint menu_item_id FK, UK
        bigint menu_category_id FK
        bigint person_id FK
        timestamptz created_at
    }
    menu_combo {
        bigint id PK
        text name
        bigint price_vnd
        bigint person_id FK
        timestamptz created_at
        timestamptz hidden_at
        bigint hidden_by_person_id FK
        text image_code
    }
    menu_combo_item {
        bigint id PK
        bigint menu_combo_id FK
        bigint menu_item_id FK
        integer quantity
        timestamptz created_at
        timestamptz retired_at
    }
    menu_combo_item_option_surcharge {
        bigint id PK
        bigint menu_combo_item_id FK
        bigint menu_option_id FK
        bigint surcharge_vnd
        bigint person_id FK
        timestamptz created_at
    }
    menu_item {
        bigint id PK
        text name UK
    }
    menu_option {
        bigint id PK
        text name
    }
    person {
        bigint id PK
        text display_name
    }
    person ||..o{ menu_category : "person_id"
    person o|..o{ menu_category : "hidden_by_person_id"
    menu_item ||..o| menu_item_category : "menu_item_id"
    menu_category ||..o{ menu_item_category : "menu_category_id"
    person ||..o{ menu_item_category : "person_id"
    person ||..o{ menu_combo : "person_id"
    person o|..o{ menu_combo : "hidden_by_person_id"
    menu_combo ||..o{ menu_combo_item : "menu_combo_id"
    menu_item ||..o{ menu_combo_item : "menu_item_id"
    menu_combo_item ||..o{ menu_combo_item_option_surcharge : "menu_combo_item_id"
    menu_option ||..o{ menu_combo_item_option_surcharge : "menu_option_id"
    person ||..o{ menu_combo_item_option_surcharge : "person_id"
```


Phần `menu_combo_item_option_surcharge` và quan hệ cha con của `order_line` đến từ [lát
bán combo](../../../product/2-db/20-luoc-do-ban-combo.md). `menu_combo_item.retired_at`
được thêm bởi [migration cập nhật
combo](../../../../db/migrations/20261124100000_combo_cap_nhat.up.sql). Chỉ mục duy nhất có
điều kiện ở đó không được ký hiệu thành UK vô điều kiện trong hình.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/18-luoc-do-danh-muc-combo.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1735–1812.

## Tự kiểm và gợi ý

retired_at và unique index có điều kiện có nên vẽ thành UK vô điều kiện không?

**Gợi ý trả lời.** Không. retired_at là bổ sung của migration cập nhật combo; chỉ mục áp cho dòng đang dùng theo điều kiện của nó.
