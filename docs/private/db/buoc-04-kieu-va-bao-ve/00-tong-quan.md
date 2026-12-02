# Bước 04 — Kiểu dữ liệu và lớp bảo vệ

## Câu hỏi của bước

Database tự chặn sai và giữ lịch sử bằng những cơ chế nào?

## Vì sao cần

Tên cột và kiểu dữ liệu giúp đọc đúng ý nghĩa của giá trị. Ràng buộc, trigger và giao dịch giữ những phần khác nhau của dữ liệu. Biết giới hạn của từng cơ chế giúp chọn đúng phép kiểm.

## Hình tổng

![Cái nhìn tổng của bước 04: Kiểu dữ liệu và lớp bảo vệ](hinh/00-tong-quan.svg)

```mermaid
flowchart TB
    write["Ghi dữ liệu trong giao dịch"] --> check["NOT NULL, CHECK, UNIQUE<br/>Khóa ngoại không hoãn"]
    check --> commit["COMMIT<br/>Kiểm ràng buộc hoãn"]
    commit --> valid["Ghi nhận trọn giao dịch"]
    check -->|"Vi phạm"| rollback["ROLLBACK<br/>Hủy giao dịch"]
    commit -->|"Vi phạm"| rollback
    write -->|"Cập nhật thuộc cơ chế vết"| trigger["Trigger ghi vết"]
    trigger --> revision["record_revision<br/>Trước, sau, lý do, người"]
    revision -.->|"Cùng giao dịch"| commit
```

Kiểm ngay và kiểm hoãn có thời điểm khác nhau. Trigger vết cùng cập nhật thuộc một giao dịch; lỗi phải làm hủy công việc trọn vẹn.

## Ý chính

- [Đọc ý nghĩa từ kiểu và hậu tố](01-kieu-du-lieu.md): Tiền, thời điểm, ngày bán và lượng lẻ không dùng chung một cách biểu diễn.

- [Ràng buộc và thời điểm kiểm](02-rang-buoc.md): Một câu INSERT đi qua chưa chứng minh cả giao dịch hợp lệ.

- [Vết sửa và dấu hủy](03-vet-va-khong-xoa.md): Sửa dữ liệu cần giữ vết; bỏ một đối tượng nghiệp vụ không có nghĩa xóa dòng khỏi database.

## Đọc tiếp

1. [Đọc ý nghĩa từ kiểu và hậu tố](01-kieu-du-lieu.md)
2. [Ràng buộc và thời điểm kiểm](02-rang-buoc.md)
3. [Vết sửa và dấu hủy](03-vet-va-khong-xoa.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Theo một lượt khách ăn tại bàn](../buoc-03-mot-luot-khach/00-tong-quan.md) · [Bước sau: Tự đọc database và bộ kiểm](../buoc-05-tu-doc-database/00-tong-quan.md).
