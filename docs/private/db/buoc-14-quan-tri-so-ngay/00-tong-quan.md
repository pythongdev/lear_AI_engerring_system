# Bước 14 — Quản trị: sổ lượng, người và khoản chi

## Câu hỏi của bước

Lane quản trị dùng lại nền dữ liệu thế nào?

## Vì sao cần

Quản trị tiếp tục cách làm theo yêu cầu, lát, mồi và bằng chứng. Các sổ dùng chung person để truy người ghi. Mối nối giữa khoản chi và sổ lượng cần đọc cùng các migration thêm sau.

## Hình tổng

![Cái nhìn tổng của bước 14: Quản trị: sổ lượng, người và khoản chi](hinh/00-tong-quan.svg)

```mermaid
flowchart TB
    subgraph process["Lượt đầu quản trị"]
        requirements["Yêu cầu P2A-01"] --> slices["Các lát P2A-02 đến P2A-05"]
        slices --> seed["Mồi và đối chiếu"]
        seed --> gate["Cổng và rà ranh giới"]
    end
    subgraph data["Phần nối sổ lượng và khoản chi"]
        category["expense_category"] --> expense_item["expense_item"]
        expense_item --> supply["supply_item"]
        supply --> entry["supply_day_entry"]
        category --> expense["expense"]
        expense_item -->|"Cùng loại"| expense
        person["person"] -->|"Người nhập"| entry
        person -->|"Người ghi"| expense
    end
```

Đường trên theo quy trình lượt đầu quản trị. Đường dưới lần quan hệ thật giữa khoản con, sổ lượng, khoản chi và người nhập; phần nối này gồm cả bổ sung của lát gộp kho.

## Ý chính

- [P2A — Hai lượt mở rộng quản trị](01-lane-quan-tri.md): Mỗi lát quản trị chỉ dựng phần đã đủ đầu vào và dùng lại quy ước, người, vết.

- [S3g — Nguyên liệu và số nhập theo ngày](02-so-nguyen-lieu.md): Sổ nguyên liệu nối mỗi con số ngày với danh mục và người nhập.

- [S3h — Ô chấm công](03-cham-cong.md): Một dòng chấm công phân biệt người đi làm, người ghi và người hủy.

- [S3i — Tạm ứng và thưởng lễ](04-khoan-cua-nguoi.md): Khoản của người giữ người nhận, người ghi và riêng dấu người duyệt cho tạm ứng.

- [S3j — Khoản chi nối sổ lượng](05-khoan-chi.md): Khoản con nối danh mục chi với một thứ của sổ lượng theo thiết kế đã có.

## Đọc tiếp

1. [P2A — Hai lượt mở rộng quản trị](01-lane-quan-tri.md)
2. [S3g — Nguyên liệu và số nhập theo ngày](02-so-nguyen-lieu.md)
3. [S3h — Ô chấm công](03-cham-cong.md)
4. [S3i — Tạm ứng và thưởng lễ](04-khoan-cua-nguoi.md)
5. [S3j — Khoản chi nối sổ lượng](05-khoan-chi.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Migration và nghiệm thu cả lược đồ](../buoc-13-migration-va-nghiem-thu/00-tong-quan.md) · [Bước sau: Quản trị: công việc, menu và tài khoản](../buoc-15-quan-tri-cong-viec/00-tong-quan.md).
