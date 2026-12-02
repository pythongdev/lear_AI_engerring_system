# S3i — Tạm ứng và thưởng lễ

Khoản của người giữ người nhận, người ghi và riêng dấu người duyệt cho tạm ứng.

## Cách đọc ví dụ

Cả staff_advance và holiday_bonus cùng trỏ về người nhận qua worker_person_id và người
ghi qua person_id. staff_advance có thêm approver_person_id. Giữ riêng tên vai trò của
từng cạnh giúp đọc được ai nhận, ai ghi và ai duyệt mà không gộp họ thành một người.

![S3i — Tạm ứng và thưởng lễ](hinh/03-s3i-khoan-cua-nguoi.svg)

```mermaid
erDiagram
    staff_advance {
        bigint id PK
        bigint worker_person_id FK
        bigint amount_vnd
        date paid_date
        bigint approver_person_id FK
        bigint person_id FK
        timestamptz created_at
    }
    holiday_bonus {
        bigint id PK
        bigint worker_person_id FK
        bigint amount_vnd
        date paid_date
        bigint person_id FK
        timestamptz created_at
    }
    person {
        bigint id PK
        text display_name
    }
    person ||..o{ staff_advance : "worker_person_id"
    person ||..o{ staff_advance : "approver_person_id"
    person ||..o{ staff_advance : "person_id"
    person ||..o{ holiday_bonus : "worker_person_id"
    person ||..o{ holiday_bonus : "person_id"
```

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/14-luoc-do-khoan-cua-nguoi.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1570–1601.

## Tự kiểm và gợi ý

Bảng nào trong hình có approver_person_id?

**Gợi ý trả lời.** staff_advance có người duyệt; holiday_bonus trong hình giữ người nhận và người ghi.
