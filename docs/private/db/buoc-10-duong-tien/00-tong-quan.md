# Bước 10 — Đường tiền và ngày bán

## Câu hỏi của bước

Lần theo một khoản thu hay hoàn thế nào để không đếm trùng?

## Vì sao cần

Hóa đơn, trả trước, dùng trả trước, thu nợ và hoàn tiền cần đọc riêng. Mốc tính tiền và ngày bán giúp cộng đúng ngày. Nhóm két nối với ngày bằng khóa thật, không chỉ bằng tên cột giống nhau.

## Hình tổng

![Cái nhìn tổng của bước 10: Đường tiền và ngày bán](hinh/00-tong-quan.svg)

```mermaid
flowchart TB
    prepayment["prepayment<br/>Khoản trả trước"] --> use["prepayment_use<br/>Phần đã dùng"]
    use -->|"Dùng cho hóa đơn"| bill["bill"]
    use -->|"Dùng cho hoàn"| refund["refund"]
    bill --> debt["debt_collection<br/>Thu nợ của hóa đơn"]
    bill --> refund
    prepayment --> refund
    opening["opening_float<br/>Đầu két theo ngày"] --> day["reconciled_day<br/>Dấu đối soát theo sale_date"]
    count["cash_count<br/>Số đếm theo ngày"] --> day
    day --> reopen["reconciled_day_reopening<br/>Lần mở lại"]
```

Khoản trả trước đi qua lần sử dụng tới hóa đơn hoặc hoàn; hóa đơn còn nối thu nợ và hoàn. Nhóm đối soát ghép đầu két với số đếm theo ngày rồi giữ lần mở lại riêng.

## Ý chính

- [P2-06 — Giữ riêng từng loại khoản](01-lat-tien.md): Đường tiền cần giữ nguồn của từng khoản và các mốc có ý nghĩa khác nhau.

- [S3c — Hóa đơn, trả trước, nợ và hoàn](02-er-tien.md): Các liên kết giữ được khoản gốc và từng lần sử dụng tiền trả trước.

- [S3d — Đầu két, đếm két và đối soát](03-ket-va-doi-soat.md): Số đầu ngày, số đếm và lần ký hoặc mở lại ngày là những bản ghi riêng.

## Đọc tiếp

1. [P2-06 — Giữ riêng từng loại khoản](01-lat-tien.md)
2. [S3c — Hóa đơn, trả trước, nợ và hoàn](02-er-tien.md)
3. [S3d — Đầu két, đếm két và đối soát](03-ket-va-doi-soat.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Menu và bản chụp trên đơn](../buoc-09-menu-va-ban-chup/00-tong-quan.md) · [Bước sau: Sản xuất theo mẻ](../buoc-11-san-xuat-theo-me/00-tong-quan.md).
