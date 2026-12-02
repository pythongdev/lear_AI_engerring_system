# S3h — Ô chấm công

Một dòng chấm công phân biệt người đi làm, người ghi và người hủy.

## Cách đọc ví dụ

Ba cạnh cùng trỏ person nhưng mang ba nghĩa. worker_person_id là người đi làm; person_id
là người ghi ô. Khi ô có dấu hủy, cancelled_by_person_id giữ người hủy. Cột work_date
nói ngày được chấm, còn created_at nói lúc ghi vào máy.

![S3h — Ô chấm công](hinh/02-s3h-cham-cong.svg)

```mermaid
erDiagram
    attendance_day {
        bigint id PK
        bigint worker_person_id FK
        date work_date
        bigint person_id FK
        timestamptz created_at
        timestamptz cancelled_at
        bigint cancelled_by_person_id FK
        text cancel_note
    }
    person {
        bigint id PK
        text display_name
    }
    person ||..o{ attendance_day : "worker_person_id"
    person ||..o{ attendance_day : "person_id"
    person o|..o{ attendance_day : "cancelled_by_person_id"
```

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/13-luoc-do-cham-cong.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1547–1569.

## Tự kiểm và gợi ý

worker_person_id và person_id có cùng vai trò không?

**Gợi ý trả lời.** Không. Cột đầu chỉ người được chấm công; cột sau chỉ người ghi. cancelled_by_person_id giữ người hủy khi có.
