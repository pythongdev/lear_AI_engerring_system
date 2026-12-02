# S3l — Hướng dẫn và ghi nhận đào tạo

Hướng dẫn gắn một việc, còn ghi nhận đào tạo gắn người được đào tạo.

## Cách đọc ví dụ

assigned_task_guide đi theo assigned_task_id tới việc giao, còn training_record đi theo
trainee_person_id tới người được đào tạo. Hướng dẫn có loại, nội dung và mã tệp; ghi
nhận đào tạo có nhận xét và mã đánh giá. Mỗi nhánh đều giữ người ghi và dấu ẩn của chính
nó.

![S3l — Hướng dẫn và ghi nhận đào tạo](hinh/02-s3l-dao-tao.svg)

```mermaid
erDiagram
    assigned_task_guide {
        bigint id PK
        bigint assigned_task_id FK
        text guide_kind_code
        text body
        text file_code
        bigint person_id FK
        timestamptz created_at
        timestamptz hidden_at
        bigint hidden_by_person_id FK
    }
    training_record {
        bigint id PK
        bigint trainee_person_id FK
        text remark
        text rating_code
        bigint person_id FK
        timestamptz created_at
        timestamptz hidden_at
        bigint hidden_by_person_id FK
    }
    assigned_task {
        bigint id PK
    }
    person {
        bigint id PK
        text display_name
    }
    assigned_task ||..o{ assigned_task_guide : "assigned_task_id"
    person ||..o{ assigned_task_guide : "person_id"
    person o|..o{ assigned_task_guide : "hidden_by_person_id"
    person ||..o{ training_record : "trainee_person_id"
    person ||..o{ training_record : "person_id"
    person o|..o{ training_record : "hidden_by_person_id"
```

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/17-luoc-do-dao-tao.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1695–1734.

## Tự kiểm và gợi ý

assigned_task_guide và training_record khác đích tham chiếu nào?

**Gợi ý trả lời.** Hướng dẫn có assigned_task_id; ghi nhận đào tạo có trainee_person_id. Cả hai giữ người ghi và dấu ẩn.
