# S3o — Khách, Google và xác nhận Gmail

Nhóm customer giữ tài khoản khách cùng các bản ghi đăng nhập và xác nhận.

## Cách đọc ví dụ

customer_account nối các bản ghi mật khẩu, phiên, đặt lại mật khẩu, định danh Google và
xác nhận email. google_sub_code nhận diện phía Google trong bảng riêng; pending_email
nằm trên tài khoản. Không có cạnh khóa ngoại từ nhóm khách tới person trong hình nguồn.

![S3o — Khách, Google và xác nhận Gmail](hinh/01-s3o-tai-khoan-khach.svg)

```mermaid
erDiagram
    customer_account {
        bigint id PK
        text phone UK
        text email UK
        text display_name
        text delivery_name
        text delivery_phone
        text delivery_address
        timestamptz delivery_updated_at
        timestamptz created_at
        text pending_email
    }
    customer_password {
        bigint id PK
        bigint customer_account_id FK
        text password_hash
        timestamptz created_at
    }
    customer_session {
        bigint id PK
        bigint customer_account_id FK
        bytea token_hash UK
        timestamptz created_at
        timestamptz expires_at
        timestamptz ended_at
        text end_reason
    }
    customer_password_reset {
        bigint id PK
        bigint customer_account_id FK
        bytea token_hash UK
        timestamptz created_at
        timestamptz expires_at
        timestamptz used_at
    }
    customer_google_identity {
        bigint id PK
        bigint customer_account_id FK, UK
        text google_sub_code UK
        timestamptz created_at
    }
    customer_email_verification {
        bigint id PK
        bigint customer_account_id FK
        text email
        bytea token_hash UK
        timestamptz created_at
        timestamptz expires_at
        timestamptz used_at
    }
    sales_order {
        bigint id PK
        text status
    }
    customer_account ||..o{ customer_password : "customer_account_id"
    customer_account ||..o{ customer_session : "customer_account_id"
    customer_account ||..o{ customer_password_reset : "customer_account_id"
    customer_account ||..o| customer_google_identity : "customer_account_id"
    customer_account ||..o{ customer_email_verification : "customer_account_id"
```


Nguồn từng bước và test ở các file 23, 24, 25 được dẫn trên. Không vẽ một quan hệ giữa
`customer_account` và `person` vì migration không có khóa ngoại ấy.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/23-luoc-do-tai-khoan-khach.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1920–1987.

## Tự kiểm và gợi ý

Có nên vẽ thêm khóa ngoại từ customer_account tới person không?

**Gợi ý trả lời.** Không. Migration không có khóa ngoại ấy; không trộn tài khoản khách với người làm.
