# S3r — Các sổ bổ sung nhỏ

Số khai theo ngày và sổ gọi model đứng cạnh nhau trong hình nhưng không có khóa ngoại nối chúng.

## Cách đọc ví dụ

daily_minimum và workers_present_declaration đều giữ số khai cùng dấu người. model_call
đứng riêng với nhà cung cấp, model, phần giữ chỗ, số token và chi phí đã chốt. Việc đặt
các bảng nhỏ cạnh nhau không nói rằng chúng có khóa ngoại với nhau.

![S3r — Các sổ bổ sung nhỏ](hinh/04-s3r-so-khai-va-model.svg)

```mermaid
erDiagram
    daily_minimum {
        bigint id PK
        date sale_date UK
        integer minimum_banh
        integer minimum_workers
        bigint person_id FK
        timestamptz created_at
    }
    workers_present_declaration {
        bigint id PK
        date sale_date
        integer worker_count
        bigint person_id FK
        timestamptz created_at
    }
    model_call {
        bigint id PK
        text provider_code
        text model_code
        bigint reserved_microusd
        timestamptz created_at
        timestamptz settled_at
        integer input_token_count
        integer output_token_count
        bigint cost_microusd
    }
    person {
        bigint id PK
        text display_name
    }
    person ||..o{ daily_minimum : "person_id"
    person ||..o{ workers_present_declaration : "person_id"
```


`model_call` không có khóa ngoại về các bảng khai ngày trong hình: đặt cạnh nhau chỉ để
học những bảng bổ sung nhỏ. Mệnh đề sổ gọi là **I-040**, xem [bất
biến](../../../../quality/invariants.md); kiểu tiền của sổ này là trường hợp được nói riêng
trong [lát 28](../../../product/2-db/28-luoc-do-so-goi-model.md). Không áp hậu tố `_vnd`
bằng cách đổi tên hoặc đổi đơn vị của nó trong bài học.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/28-luoc-do-so-goi-model.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 2095–2138.

## Tự kiểm và gợi ý

Có nên đổi đơn vị sổ model sang hậu tố _vnd cho giống bảng tiền khác không?

**Gợi ý trả lời.** Không. model_call có trường hợp đơn vị riêng được lát 28 giải thích; không đổi nghĩa dữ liệu khi biên soạn bài học.
