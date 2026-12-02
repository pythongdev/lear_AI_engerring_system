# S3c — Hóa đơn, trả trước, nợ và hoàn

Các liên kết giữ được khoản gốc và từng lần sử dụng tiền trả trước.

## Cách đọc ví dụ

Bắt đầu ở bill rồi lần khoản thu nợ qua debt_collection. Với tiền trả trước, theo
prepayment tới prepayment_use để thấy phần đã sử dụng và nơi sử dụng. refund có nguồn về
hóa đơn hoặc khoản trả trước theo ràng buộc. Các cột trước và sau giúp đọc từng lần
dùng, thay vì chỉ thấy một tổng không truy ngược được.

![S3c — Hóa đơn, trả trước, nợ và hoàn](hinh/01-s3c-er-tien.svg)

```mermaid
erDiagram
    bill {
        bigint id PK
        bigint table_session_id FK, UK
        bigint sales_order_id FK, UK
        bigint due_vnd
        bigint cash_vnd
        bigint transfer_vnd
        bigint prepaid_cash_vnd
        bigint prepaid_transfer_vnd
        bigint debt_vnd
        text debtor_name
        bigint id_if_prepaid FK
        timestamptz booked_at
        date sale_date FK
        timestamptz created_at
        bigint person_id FK
        bigint paper_ledger_id FK
        integer paper_entry_count FK
        integer paper_position
        text debt_note
        bigint discount_vnd
        text discount_customer_name
    }
    debt_collection {
        bigint id PK
        bigint bill_id FK
        bigint debt_vnd FK
        bigint cash_vnd
        bigint transfer_vnd
        timestamptz booked_at
        date sale_date
        timestamptz created_at
        bigint person_id FK
        bigint remaining_before_vnd FK
        bigint remaining_vnd
    }
    prepayment {
        bigint id PK
        bigint sales_order_id FK, UK
        bigint cash_vnd
        bigint transfer_vnd
        timestamptz booked_at
        date sale_date
        timestamptz created_at
        bigint person_id FK
    }
    prepayment_use {
        bigint id PK
        bigint prepayment_id FK
        bigint sales_order_id FK
        integer use_no
        bigint cash_before_vnd FK
        bigint transfer_before_vnd FK
        bigint take_cash_vnd FK
        bigint take_transfer_vnd FK
        bigint cash_after_vnd
        bigint transfer_after_vnd
        bigint take_vnd FK
        bigint first_prepayment_id FK
        integer previous_use_no FK
        bigint bill_id FK, UK
        bigint refund_id FK, UK
        timestamptz created_at
    }
    refund {
        bigint id PK
        bigint bill_id FK
        bigint prepayment_id FK
        bigint amount_vnd
        text method_code
        text source_method_code
        text reason
        bigint id_if_prepayment_return FK
        timestamptz booked_at
        date sale_date
        timestamptz created_at
        bigint person_id FK
    }
    table_session {
        bigint id PK
        text status
    }
    sales_order {
        bigint id PK
        text status
    }
    person {
        bigint id PK
        text display_name
    }
    paper_ledger {
        bigint id PK
        date sale_date UK
    }
    table_session o|..o| bill : "table_session_id"
    sales_order o|..o| bill : "sales_order_id"
    prepayment_use o|..o{ bill : "id_if_prepaid"
    person ||..o{ bill : "person_id"
    paper_ledger o|..o{ bill : "paper_ledger_id và sale_date và paper_entry_count"
    bill ||..o{ debt_collection : "bill_id và debt_vnd"
    person ||..o{ debt_collection : "person_id"
    debt_collection o|..o| debt_collection : "bill_id và remaining_before_vnd"
    sales_order ||..o| prepayment : "sales_order_id"
    person ||..o{ prepayment : "person_id"
    bill o|..o{ refund : "bill_id"
    prepayment o|..o{ refund : "prepayment_id"
    prepayment_use ||..o{ refund : "id_if_prepayment_return"
    person ||..o{ refund : "person_id"
    prepayment ||..o{ prepayment_use : "prepayment_id và sales_order_id"
    prepayment o|..o{ prepayment_use : "first_prepayment_id và sales_order_id và cash_before_vnd và transfer_before_vnd"
    prepayment_use o|..o{ prepayment_use : "prepayment_id và previous_use_no và cash_before_vnd và transfer_before_vnd"
    bill o|..o| prepayment_use : "bill_id và sales_order_id và take_cash_vnd và take_transfer_vnd"
    refund o|..o| prepayment_use : "refund_id và prepayment_id và take_vnd"
```

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/04-luoc-do-duong-tien.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 766–884.

## Tự kiểm và gợi ý

Bảng nào nối phần trả trước đã dùng tới hóa đơn hoặc lần hoàn?

**Gợi ý trả lời.** prepayment_use giữ nguồn trả trước, các phần trước và sau, cùng liên kết tới bill hoặc refund.
