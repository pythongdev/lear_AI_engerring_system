# S3f — Người, trực quầy, sổ giấy và vết

Người được dùng chung giữa trực quầy, khai sổ giấy và bản ghi thay đổi.

## Cách đọc ví dụ

person được dùng lại trong counter_duty, paper_ledger và record_revision. Sổ giấy giữ
ngày và số lượt khai; vết giữ ảnh trước và ảnh sau của dòng bị sửa. Hình không vẽ khóa
ngoại từ target_row tới mọi bảng: cơ chế nhận diện đối tượng của vết khác một khóa ngoại
thường.

![S3f — Người, trực quầy, sổ giấy và vết](hinh/01-s3f-er-nguoi.svg)

```mermaid
erDiagram
    person {
        bigint id PK
        text display_name
        boolean is_owner
        timestamptz created_at
    }
    counter_duty {
        bigint id PK
        bigint person_id FK
        timestamptz started_at
        timestamptz ended_at
        timestamptz created_at
    }
    paper_ledger {
        bigint id PK
        date sale_date UK
        integer entry_count
        bigint person_id FK
        timestamptz declared_at
        timestamptz created_at
    }
    record_revision {
        bigint id PK
        text target_table_code
        bigint target_row
        jsonb before_image
        jsonb after_image
        text reason
        bigint person_id FK
        timestamptz revised_at
        timestamptz created_at
    }
    bill {
        bigint id PK
        date sale_date FK
    }
    person ||..o{ counter_duty : "person_id"
    person ||..o{ paper_ledger : "person_id"
    person o|..o{ record_revision : "person_id"
```

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/06-luoc-do-nguoi-va-vet.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1118–1162.

## Tự kiểm và gợi ý

record_revision cần giữ những nội dung nào để đọc một lần sửa?

**Gợi ý trả lời.** Đối tượng, bản trước, bản sau, lý do, người và mốc sửa; các trường hợp người được để trống phải theo ràng buộc hiện hành.
