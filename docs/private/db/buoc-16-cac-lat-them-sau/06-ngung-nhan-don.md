# S3s — Các khoảng ngừng nhận đơn

Khoảng tạm dừng và khoảng quán không nhìn được hệ thống là hai loại dữ liệu riêng.

## Cách đọc ví dụ

order_intake_pause giữ mốc và người bật, tắt tạm dừng. shop_blind_spell giữ khoảng quán
không nhìn thấy hệ thống, cùng dấu khai và người mở lại. Đọc tên cột người ở từng cạnh
để không gộp hai loại khoảng thành một trạng thái không còn lịch sử.

![S3s — Các khoảng ngừng nhận đơn](hinh/05-s3s-ngung-nhan-don.svg)

```mermaid
erDiagram
    order_intake_pause {
        bigint id PK
        timestamptz started_at
        bigint started_by_person_id FK
        timestamptz ended_at
        bigint ended_by_person_id FK
        timestamptz created_at
    }
    shop_blind_spell {
        bigint id PK
        timestamptz started_at
        bigint declared_by_person_id FK
        timestamptz ended_at
        bigint ended_by_person_id FK
        timestamptz created_at
    }
    person {
        bigint id PK
        text display_name
    }
    person ||..o{ order_intake_pause : "started_by_person_id"
    person o|..o{ order_intake_pause : "ended_by_person_id"
    person o|..o{ shop_blind_spell : "declared_by_person_id"
    person o|..o{ shop_blind_spell : "ended_by_person_id"
```


Hai bảng bổ sung này được mô tả ở [lát người và
vết](../../../product/2-db/06-luoc-do-nguoi-va-vet.md) và [migration khoảng
chặn](../../../../db/migrations/20261001140000_khoang_chan_tao_don.up.sql). Yêu cầu liên
quan là **YC-34** trong [owner pha
1](../../../product/1-system-design/04-yeu-cau-du-lieu.md).

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/06-luoc-do-nguoi-va-vet.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 2139–2174.

## Tự kiểm và gợi ý

Hai bảng nào giữ hai loại khoảng này?

**Gợi ý trả lời.** order_intake_pause giữ tạm dừng; shop_blind_spell giữ khoảng quán không nhìn được hệ thống, cùng các mốc và dấu người được khai trong schema.
