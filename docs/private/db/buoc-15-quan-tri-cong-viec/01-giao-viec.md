# S3k — Việc giao và lần đánh dấu

Nội dung việc và các lần đánh dấu được giữ ở hai bảng liên quan.

## Cách đọc ví dụ

assigned_task giữ nội dung và người nhận; assigned_task_mark giữ từng lần đánh dấu gắn
vào việc ấy. Người tạo, người đánh dấu và người ẩn được nhận diện bằng các cột riêng.
due_at là mốc hạn có trong hình schema tại nền bài.

![S3k — Việc giao và lần đánh dấu](hinh/01-s3k-giao-viec.svg)

```mermaid
erDiagram
    assigned_task {
        bigint id PK
        text content
        bigint assignee_person_id FK
        bigint person_id FK
        timestamptz created_at
        timestamptz hidden_at
        bigint hidden_by_person_id FK
        timestamptz due_at
    }
    assigned_task_mark {
        bigint id PK
        bigint assigned_task_id FK
        text mark_code
        bigint person_id FK
        timestamptz created_at
    }
    person {
        bigint id PK
        text display_name
    }
    person ||..o{ assigned_task : "assignee_person_id"
    person ||..o{ assigned_task : "person_id"
    person o|..o{ assigned_task : "hidden_by_person_id"
    assigned_task ||..o{ assigned_task_mark : "assigned_task_id"
    person ||..o{ assigned_task_mark : "person_id"
```

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/16-luoc-do-giao-viec.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1663–1694.

## Tự kiểm và gợi ý

Bảng nào giữ dấu gắn với một việc đã giao?

**Gợi ý trả lời.** assigned_task_mark trỏ assigned_task bằng assigned_task_id và giữ người ghi dấu.
