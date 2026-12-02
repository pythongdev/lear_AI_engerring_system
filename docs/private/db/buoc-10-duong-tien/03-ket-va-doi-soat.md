# S3d — Đầu két, đếm két và đối soát

Số đầu ngày, số đếm và lần ký hoặc mở lại ngày là những bản ghi riêng.

## Cách đọc ví dụ

opening_float và cash_count đều có bảng con giữ số theo mệnh giá. reconciled_day nối hai
đầu ấy theo sale_date; lần mở lại nằm ở reconciled_day_reopening. Hãy lần cả ngày và
người trên mỗi nhánh để phân biệt số được nhập với dấu đối soát.

![S3d — Đầu két, đếm két và đối soát](hinh/02-s3d-ket-va-doi-soat.svg)

```mermaid
erDiagram
    opening_float {
        bigint id PK
        date sale_date UK
        timestamptz created_at
        bigint person_id FK
    }
    opening_float_line {
        bigint id PK
        bigint opening_float_id FK
        bigint denomination_vnd
        bigint amount_vnd
        timestamptz created_at
    }
    cash_count {
        bigint id PK
        date sale_date UK
        bigint person_id FK
        timestamptz created_at
    }
    cash_count_line {
        bigint id PK
        bigint cash_count_id FK
        bigint denomination_vnd
        bigint amount_vnd
        timestamptz created_at
    }
    reconciled_day {
        bigint id PK
        date sale_date FK
        bigint person_id FK
        timestamptz created_at
        bigint gap_vnd
        text gap_explanation
        bigint previous_reconciled_day_id FK, UK
    }
    reconciled_day_reopening {
        bigint id PK
        bigint reconciled_day_id FK, UK
        date sale_date FK
        text reason
        bigint person_id FK
        timestamptz created_at
    }
    person {
        bigint id PK
        text display_name
    }
    person ||..o{ opening_float : "person_id"
    opening_float ||..o{ opening_float_line : "opening_float_id"
    person ||..o{ cash_count : "person_id"
    cash_count ||..o{ cash_count_line : "cash_count_id"
    cash_count ||..o{ reconciled_day : "sale_date"
    opening_float ||..o{ reconciled_day : "sale_date"
    person ||..o{ reconciled_day : "person_id"
    reconciled_day_reopening o|..o| reconciled_day : "previous_reconciled_day_id và sale_date"
    reconciled_day ||..o| reconciled_day_reopening : "reconciled_day_id và sale_date"
    person ||..o{ reconciled_day_reopening : "person_id"
```


Các đường nối theo `sale_date` trong [S3d](../buoc-10-duong-tien/03-ket-va-doi-soat.md) là khóa ngoại thật theo ngày, không phải phép
so tên cột bằng mắt. `reconciled_day_reopening` là bảng riêng, nên không nên tự thêm
trạng thái tưởng tượng vào `reconciled_day`.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/04-luoc-do-duong-tien.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 885–951.

## Tự kiểm và gợi ý

Có nên tự thêm trạng thái mở lại vào reconciled_day không?

**Gợi ý trả lời.** Không. Schema dùng reconciled_day_reopening riêng; các đường theo sale_date là khóa ngoại thật.
