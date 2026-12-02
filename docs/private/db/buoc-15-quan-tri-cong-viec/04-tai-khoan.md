# S3n — Tài khoản của người làm

Tài khoản, mật khẩu, phiên đăng nhập và mã đặt lại là các bản ghi khác nhau.

## Cách đọc ví dụ

account nối tới account_password, login_session và password_reset. login_session còn có
thể gắn counter_duty. Hãy phân biệt tài khoản, người được gắn và phiên kết nối: có cột
person_id không có nghĩa tài khoản luôn đã được gắn người. Mật khẩu và mã phiên chỉ được
mô tả qua cột băm.

![S3n — Tài khoản của người làm](hinh/04-s3n-tai-khoan.svg)

```mermaid
erDiagram
    account {
        bigint id PK
        text username UK
        text email UK
        text requested_display_name
        text status
        bigint person_id FK, UK
        text role_code
        timestamptz decided_at
        bigint decided_by_person_id FK
        timestamptz created_at
        text phone UK
    }
    account_password {
        bigint id PK
        bigint account_id FK
        text password_hash
        bigint set_by_person_id FK
        boolean must_change_password
        timestamptz created_at
    }
    login_session {
        bigint id PK
        bigint account_id FK
        bytea token_hash UK
        timestamptz created_at
        timestamptz expires_at
        timestamptz ended_at
        text end_reason
        bigint counter_duty_id FK, UK
    }
    password_reset {
        bigint id PK
        bigint account_id FK
        bytea token_hash UK
        timestamptz created_at
        timestamptz expires_at
        timestamptz used_at
    }
    person {
        bigint id PK
        text display_name
    }
    counter_duty {
        bigint id PK
    }
    person o|..o| account : "person_id"
    person o|..o{ account : "decided_by_person_id"
    account ||..o{ account_password : "account_id"
    person o|..o{ account_password : "set_by_person_id"
    account ||..o{ login_session : "account_id"
    counter_duty o|..o| login_session : "counter_duty_id"
    account ||..o{ password_reset : "account_id"
```


Khóa ngoại về `person` không có nghĩa một tài khoản luôn đã gắn người: hình trạng thái
và điều kiện gắn thuộc [lát tài khoản](../../../product/2-db/19-luoc-do-tai-khoan.md), luật
**I-033** ở [bất biến](../../../../quality/invariants.md). Mã phiên được lưu dạng băm
`bytea`, khác cột bản băm mật khẩu `text`.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/19-luoc-do-tai-khoan.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1813–1877.

## Tự kiểm và gợi ý

Khóa ngoại person_id đã chứng minh tài khoản luôn gắn người chưa?

**Gợi ý trả lời.** Chưa. Cần đọc trạng thái và điều kiện gắn. Băm mã phiên dùng bytea, còn băm mật khẩu dùng text.
