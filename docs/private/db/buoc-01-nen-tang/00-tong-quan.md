# Bước 01 — Database giữ điều gì?

## Câu hỏi của bước

Vì sao một lần bán cần nhiều loại dữ liệu và nhiều bảng?

## Vì sao cần

Một lượt khách có thể gọi thêm, trả bằng nhiều cách và nhận món từ nhiều mẻ. Database phải giữ cả hiện trạng lẫn lịch sử. Nắm bảng, khóa và giao dịch giúp bạn đọc được câu chuyện đó trước khi sửa code.

## Hình tổng

![Cái nhìn tổng của bước 01: Database giữ điều gì?](hinh/00-tong-quan.svg)

```mermaid
flowchart LR
    order["sales_order<br/>Khách gọi gì?"] --> line["order_line<br/>Từng dòng món"]
    order --> job["station_job<br/>Bếp cần làm gì?"]
    order -->|"Hóa đơn của đơn độc lập"| bill["bill<br/>Phần tiền của lần chốt"]
    bill --> refund["refund<br/>Lần hoàn có dữ liệu riêng"]
```

Theo đơn tới dòng món và việc bếp; với đơn độc lập, theo hóa đơn tới lần hoàn. Mỗi nhánh trả lời một câu hỏi khác nhau về lần bán.

## Ý chính

- [Ba câu hỏi khi đọc dữ liệu](01-cau-chuyen-du-lieu.md): Hãy tách khách gọi gì, bếp làm gì và tiền đi đâu khi đọc một lần bán.

- [Bảng, khóa và giao dịch](02-bang-khoa-giao-dich.md): Bảng giữ từng loại dữ liệu; khóa nối các dòng; giao dịch giữ nhiều lần ghi cùng thành hoặc cùng hủy.

- Nếu ghi dòng món thất bại sau khi tạo đơn, hủy cả giao dịch để tránh đơn dở dang. [Bóc tách ý này](02-bang-khoa-giao-dich.md).

## Đọc tiếp

1. [Ba câu hỏi khi đọc dữ liệu](01-cau-chuyen-du-lieu.md)
2. [Bảng, khóa và giao dịch](02-bang-khoa-giao-dich.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước sau: Môi trường và các nhóm bảng](../buoc-02-moi-truong-va-ban-do/00-tong-quan.md).
