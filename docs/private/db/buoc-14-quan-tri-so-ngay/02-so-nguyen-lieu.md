# S3g — Nguyên liệu và số nhập theo ngày

Sổ nguyên liệu nối mỗi con số ngày với danh mục và người nhập.

## Cách đọc ví dụ

Theo supply_item xuống supply_day_entry để thấy con số của từng ngày, loại số và người
nhập. Không suy một con số nguyên liệu từ đơn bán. Dấu ngừng ở danh mục là phần thêm
sau; đọc nó cùng lát gộp kho thay vì chỉ đọc file tạo bảng đầu.

![S3g — Nguyên liệu và số nhập theo ngày](hinh/01-s3g-so-nguyen-lieu.svg)

```mermaid
erDiagram
    supply_item {
        bigint id PK
        text name UK
        text purchase_unit
        timestamptz created_at
        numeric reminder_ratio
        timestamptz deleted_at
        bigint deleted_by_person_id FK
    }
    supply_day_entry {
        bigint id PK
        bigint supply_item_id FK
        date entry_date
        text kind_code
        numeric entered_measure
        bigint person_id FK
        timestamptz created_at
    }
    person {
        bigint id PK
        text display_name
    }
    person o|..o{ supply_item : "deleted_by_person_id"
    supply_item ||..o{ supply_day_entry : "supply_item_id"
    person ||..o{ supply_day_entry : "person_id"
```


Cột dấu ngừng dùng trong hình là bổ sung sau của [lát gộp
kho](../../../product/2-db/30-luoc-do-gop-kho-khoan-chi.md). Đừng đọc giới hạn lịch sử ở
file 12 như thể chưa có migration bổ sung.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/30-luoc-do-gop-kho-khoan-chi.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1512–1546.

## Tự kiểm và gợi ý

Dấu ngừng dùng trong sơ đồ có từ lát nguyên liệu đầu tiên không?

**Gợi ý trả lời.** Không. Đó là phần bổ sung của lát gộp kho; cần đọc migration sau cùng.
