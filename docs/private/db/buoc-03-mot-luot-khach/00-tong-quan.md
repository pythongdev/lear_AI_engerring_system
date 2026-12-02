# Bước 03 — Theo một lượt khách ăn tại bàn

## Câu hỏi của bước

Bàn, phiên, đơn, việc bếp và hóa đơn khác nhau ở đâu?

## Vì sao cần

Một bàn có nhiều lượt sử dụng theo thời gian. Một phiên lại có thể chứa nhiều lượt gọi. Tách các đối tượng này giúp tránh đếm nhầm lượt khách, hiểu nhầm món đã ra và cộng trùng tiền.

## Hình tổng

![Cái nhìn tổng của bước 03: Theo một lượt khách ăn tại bàn](hinh/00-tong-quan.svg)

```mermaid
flowchart LR
    table["dining_table<br/>Bàn vật lý"] --> member["table_session_member<br/>Bàn thuộc phiên nào?"]
    session["table_session<br/>Lượt sử dụng"] --> member
    member -->|"Cặp bàn và phiên"| order["sales_order<br/>Mỗi lượt gọi"]
    order --> line["order_line<br/>Món, lượng, dấu mang về"]
    order --> job["station_job<br/>Việc bếp"]
    session --> bill["bill<br/>Chốt tiền của phiên"]
    menu["menu_item<br/>Menu hiện hành"] -->|"Chụp dữ liệu lúc đặt"| line
```

Cặp bàn và phiên được giữ qua bảng thành viên trước khi nối tới đơn. Từ đó lần riêng sang dòng món, việc bếp và hóa đơn; menu cung cấp dữ liệu được chụp lúc đặt.

## Ý chính

- [Bản đồ quan hệ của một lượt khách](01-quan-he.md): Quan hệ nối bàn tới phiên, đơn, dòng món, việc bếp và hóa đơn.

- [Bàn vật lý, phiên và lượt gọi](02-ban-phien-don.md): Bàn là vật lý, phiên là lượt sử dụng, còn đơn là một lượt gọi trong hoặc ngoài phiên.

- [Dòng món và việc bếp](03-dong-mon-va-bep.md): Dòng món nói khách gọi gì; việc bếp và mẻ nói phần cần làm và đã làm.

- [Đơn gọi và hóa đơn](04-don-va-hoa-don.md): Hóa đơn giữ phần tiền của lần chốt, còn các khoản thu và hoàn có bảng riêng.

- [Tên và giá của lần đặt](05-ban-chup.md): Dòng đơn giữ tên và giá đã áp, cạnh tham chiếu về món trong menu hiện hành.

## Đọc tiếp

1. [Bản đồ quan hệ của một lượt khách](01-quan-he.md)
2. [Bàn vật lý, phiên và lượt gọi](02-ban-phien-don.md)
3. [Dòng món và việc bếp](03-dong-mon-va-bep.md)
4. [Đơn gọi và hóa đơn](04-don-va-hoa-don.md)
5. [Tên và giá của lần đặt](05-ban-chup.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Môi trường và các nhóm bảng](../buoc-02-moi-truong-va-ban-do/00-tong-quan.md) · [Bước sau: Kiểu dữ liệu và lớp bảo vệ](../buoc-04-kieu-va-bao-ve/00-tong-quan.md).
