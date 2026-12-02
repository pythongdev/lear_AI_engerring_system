# S3j — Khoản chi nối sổ lượng

Khoản con nối danh mục chi với một thứ của sổ lượng theo thiết kế đã có.

## Cách đọc ví dụ

expense_category gom khoản chi và các khoản con expense_item. Khoản chi có thể trỏ khoản
con bằng cặp id khoản con và id loại. Khi nối sổ lượng, expense_item còn trỏ
supply_item; cờ tracks_supply được giữ cùng loại. Tên và dấu ngừng cần trigger kiểm
hoãn, nên hình ER không diễn hết việc phải ghi trong giao dịch.

![S3j — Khoản chi nối sổ lượng](hinh/04-s3j-khoan-chi.svg)

```mermaid
erDiagram
    expense_category {
        bigint id PK
        text name UK
        boolean paid_from_till
        timestamptz created_at
        timestamptz deleted_at
        bigint deleted_by_person_id FK
        boolean tracks_supply
    }
    expense_item {
        bigint id PK
        bigint expense_category_id FK
        text name
        timestamptz created_at
        timestamptz deleted_at
        bigint deleted_by_person_id FK
        boolean tracks_supply FK
        bigint supply_item_id FK, UK
    }
    expense {
        bigint id PK
        bigint expense_category_id FK
        bigint amount_vnd
        date paid_date
        bigint person_id FK
        timestamptz created_at
        bigint expense_item_id FK
        timestamptz deleted_at
        bigint deleted_by_person_id FK
        date received_date
    }
    supply_item {
        bigint id PK
        text name UK
    }
    person {
        bigint id PK
        text display_name
    }
    person o|..o{ expense_category : "deleted_by_person_id"
    expense_category ||..o{ expense : "expense_category_id"
    person ||..o{ expense : "person_id"
    person o|..o{ expense : "deleted_by_person_id"
    expense_item o|..o{ expense : "expense_item_id và expense_category_id"
    expense_category ||..o{ expense_item : "expense_category_id"
    person o|..o{ expense_item : "deleted_by_person_id"
    expense_category ||..o{ expense_item : "expense_category_id và tracks_supply"
    supply_item o|..o| expense_item : "supply_item_id"
```


`expense_item` là phần thêm sau lượt dựng hai bảng khoản chi đầu tiên. Liên kết tới
`supply_item`, cờ `tracks_supply` và `received_date` có nguồn tại [migration gộp
kho](../../../../db/migrations/20261122120000_gop_kho_khoan_chi.up.sql). Các trigger kiểm
hoãn tên và dấu ngừng cần được đọc cùng ER, không thể hiện hết bằng một đường nối. Luật
ở **I-025**, **I-026**, **I-029** và **ADR-147**, xem [bất
biến](../../../../quality/invariants.md) và [quyết định](../../../decisions.md).

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/30-luoc-do-gop-kho-khoan-chi.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1602–1662.

## Tự kiểm và gợi ý

Một đường ER có diễn hết điều kiện đồng bộ tên và dấu ngừng không?

**Gợi ý trả lời.** Không. Phải đọc khóa ghép và các constraint trigger hoãn trong migration gộp kho.
