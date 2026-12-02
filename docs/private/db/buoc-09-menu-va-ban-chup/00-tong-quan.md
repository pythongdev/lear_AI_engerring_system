# Bước 09 — Menu và bản chụp trên đơn

## Câu hỏi của bước

Làm sao đọc lại lần đặt khi menu đã đổi?

## Vì sao cần

Tham chiếu món cho biết nguồn hiện hành, còn bản chụp giữ dữ liệu của lần đặt. Một dòng cần đủ thành phần khi giao dịch kết thúc. Vì vậy thiết kế bản chụp phải đi cùng cách ghi và phép kiểm cuối giao dịch.

## Hình tổng

![Cái nhìn tổng của bước 09: Menu và bản chụp trên đơn](hinh/00-tong-quan.svg)

```mermaid
flowchart LR
    menu["Menu hiện hành<br/>menu_item, thành phần, lựa chọn"] -->|"Dữ liệu lúc đặt"| line["order_line<br/>Tên, giá, mốc giá"]
    subgraph transaction["Cùng một giao dịch"]
        line --> components["order_line_component<br/>Chuỗi thành phần đã chụp"]
        line --> options["order_line_option<br/>Lựa chọn đã chụp"]
        components --> commit["COMMIT<br/>Kiểm đủ chuỗi"]
        options --> commit
    end
    commit --> reread["Đọc lại lần đặt từ bản chụp"]
    menu --> change["Menu đổi về sau"]
    change -.->|"Không dùng giá mới để tính lại đơn cũ"| reread
```

Menu cung cấp dữ liệu lúc đặt để ghi bản chụp trong cùng giao dịch. COMMIT kiểm đủ chuỗi; khi đọc đơn cũ phải dùng bản chụp dù menu đã đổi.

## Ý chính

- [P2-05 — Tách hiện hành và lịch sử](01-lat-menu.md): Bản chụp giữ được tên, giá và cấu tạo đã dùng dù danh mục thay đổi.

- [S3b — Menu, lựa chọn và chuỗi thành phần](02-er-menu.md): Bảng cấu tạo menu và bảng chụp của dòng đơn có mục đích khác nhau.

- [S5 — Ghi trọn một bản chụp](03-giao-dich.md): Ghi đơn, dòng món và chuỗi thành phần trong cùng giao dịch rồi kiểm đủ khi chốt.

## Đọc tiếp

1. [P2-05 — Tách hiện hành và lịch sử](01-lat-menu.md)
2. [S3b — Menu, lựa chọn và chuỗi thành phần](02-er-menu.md)
3. [S5 — Ghi trọn một bản chụp](03-giao-dich.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Bán hàng lõi và vòng đời](../buoc-08-ban-hang-va-trang-thai/00-tong-quan.md) · [Bước sau: Đường tiền và ngày bán](../buoc-10-duong-tien/00-tong-quan.md).
