# S3p — Hộp tin và báo nghỉ

Tin trả lời tự nối bảng tin; phối hợp báo nghỉ với chấm công dùng cơ chế khác.

## Cách đọc ví dụ

station_message nối người gửi, người nhận nếu có, bàn nếu có và tin được trả lời.
leave_notice giữ người báo, ngày nghỉ, dấu xác nhận và dấu hủy. Phần phối hợp với chấm
công thuộc trigger và khóa chung; việc hai bảng có liên quan nghiệp vụ không tự tạo một
khóa ngoại.

![S3p — Hộp tin và báo nghỉ](hinh/02-s3p-hop-tin-bao-nghi.svg)

```mermaid
erDiagram
    station_message {
        bigint id PK
        bigint sender_person_id FK
        bigint recipient_person_id FK
        text work_code
        text body
        bigint dining_table_id FK
        bigint reply_to_message_id FK
        text submission_code UK
        timestamptz created_at
    }
    leave_notice {
        bigint id PK
        bigint person_id FK
        date leave_date
        text submission_code
        timestamptz created_at
        timestamptz acknowledged_at
        bigint acknowledged_by_person_id FK
        timestamptz cancelled_at
        bigint cancelled_by_person_id FK
    }
    person {
        bigint id PK
        text display_name
    }
    dining_table {
        bigint id PK
    }
    person ||..o{ station_message : "sender_person_id"
    person o|..o{ station_message : "recipient_person_id"
    dining_table o|..o{ station_message : "dining_table_id"
    station_message o|..o{ station_message : "reply_to_message_id"
    person ||..o{ leave_notice : "person_id"
    person o|..o{ leave_notice : "acknowledged_by_person_id"
    person o|..o{ leave_notice : "cancelled_by_person_id"
```


Quan hệ `station_message` tự nối lại chính nó biểu diễn tin được trả lời. Phần phối hợp
giữa `leave_notice` và `attendance_day` dùng trigger và khóa chung trong [migration báo
nghỉ](../../../../db/migrations/20261104120000_bao_nghi.up.sql), không phải một khóa ngoại
trực tiếp để vẽ thêm tùy ý. Luật tương ứng ở **I-038**, **I-039**, xem [bất
biến](../../../../quality/invariants.md).

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/27-luoc-do-bao-nghi.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1988–2035.

## Tự kiểm và gợi ý

leave_notice nối attendance_day bằng một khóa ngoại trực tiếp không?

**Gợi ý trả lời.** Không. Migration dùng trigger và khóa chung cho phần phối hợp; ER không được tự thêm một cạnh khóa ngoại.
