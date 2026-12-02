# S3q — Món yêu thích và bộ món

Yêu thích giữ tham chiếu món và lựa chọn theo tài khoản khách.

## Cách đọc ví dụ

customer_favourite_set gom bộ, customer_favourite_line giữ dòng và
customer_favourite_line_option giữ lựa chọn. Các cặp có customer_account_id giữ liên hệ
cùng khách trong các khóa được vẽ. Dòng có thể tham chiếu món hoặc combo; quan hệ cha
con cần đọc thêm điều kiện trong migration, không suy toàn bộ luật từ một cạnh.

![S3q — Món yêu thích và bộ món](hinh/03-s3q-yeu-thich.svg)

```mermaid
erDiagram
    customer_favourite_set {
        bigint id PK
        bigint customer_account_id FK
        text kind
        text name
        timestamptz created_at
        timestamptz removed_at
    }
    customer_favourite_line {
        bigint id PK
        bigint customer_account_id FK
        bigint favourite_set_id FK
        bigint parent_line_id FK
        bigint menu_item_id FK
        bigint menu_combo_id FK
        integer quantity
        timestamptz created_at
        timestamptz removed_at
    }
    customer_favourite_line_option {
        bigint id PK
        bigint favourite_line_id FK
        bigint menu_option_id FK
        timestamptz created_at
    }
    customer_account {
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
    menu_option {
        bigint id PK
        text name
    }
    customer_account ||..o{ customer_favourite_set : "customer_account_id"
    customer_account ||..o{ customer_favourite_line : "customer_account_id"
    customer_favourite_set o|..o{ customer_favourite_line : "favourite_set_id và customer_account_id"
    customer_favourite_line o|..o{ customer_favourite_line : "parent_line_id và customer_account_id"
    menu_item o|..o{ customer_favourite_line : "menu_item_id"
    menu_combo o|..o{ customer_favourite_line : "menu_combo_id"
    customer_favourite_line ||..o{ customer_favourite_line_option : "favourite_line_id"
    menu_option ||..o{ customer_favourite_line_option : "menu_option_id"
```


Các quan hệ cùng khách và cùng bộ có điều kiện ghép và trigger được ghi ở [migration yêu
thích](../../../../db/migrations/20261121090000_yeu_thich.up.sql). Đường cha con trong ER
không thay cho toàn bộ điều kiện ấy.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/29-luoc-do-yeu-thich.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 2036–2094.

## Tự kiểm và gợi ý

Cạnh cha con đã diễn hết điều kiện cùng khách, cùng bộ chưa?

**Gợi ý trả lời.** Chưa. Cần đọc các điều kiện ghép và trigger của migration yêu thích.
