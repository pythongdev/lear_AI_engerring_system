# Bước 16 — Các lát thêm sau

## Câu hỏi của bước

Mở rộng schema mà vẫn truy được nguồn bằng cách nào?

## Vì sao cần

Có thay đổi thêm bảng, có thay đổi nối nhóm cũ hoặc chỉ thêm chỉ mục. Mục đích dữ liệu quyết định hình lưu. Tham chiếu món yêu thích không có cùng ý nghĩa với bản chụp của đơn đã bán.

## Hình tổng

![Cái nhìn tổng của bước 16: Các lát thêm sau](hinh/00-tong-quan.svg)

```mermaid
flowchart TB
    requirement["Yêu cầu và thiết kế đã được duyệt"] --> current["Đọc toàn dãy schema hiện hành"]
    current --> object["Đối tượng riêng<br/>Tài khoản khách, yêu thích"]
    current --> relation["Quan hệ mới<br/>Gộp kho với khoản chi"]
    current --> read["Đường đọc hoặc ràng buộc<br/>Chỉ mục, siết kiểm"]
    object --> migration["Migration mới ở cuối dãy"]
    relation --> migration
    read --> migration
    migration --> evidence["Test, query và file lát<br/>Truy ngược được nguồn"]
```

Đọc yêu cầu đã duyệt cùng schema hiện hành để chọn thêm đối tượng, quan hệ hay đường đọc. Mọi nhánh đều trở lại migration mới và bằng chứng có nguồn.

## Ý chính

- [Mở rộng mà không viết lại lịch sử](01-mo-rong.md): Đọc toàn dãy schema hiện hành trước khi chọn thêm bảng, cột hay quan hệ.

- [S3o — Khách, Google và xác nhận Gmail](02-tai-khoan-khach.md): Nhóm customer giữ tài khoản khách cùng các bản ghi đăng nhập và xác nhận.

- [S3p — Hộp tin và báo nghỉ](03-hop-tin-bao-nghi.md): Tin trả lời tự nối bảng tin; phối hợp báo nghỉ với chấm công dùng cơ chế khác.

- [S3q — Món yêu thích và bộ món](04-yeu-thich.md): Yêu thích giữ tham chiếu món và lựa chọn theo tài khoản khách.

- [S3r — Các sổ bổ sung nhỏ](05-so-khai-va-model.md): Số khai theo ngày và sổ gọi model đứng cạnh nhau trong hình nhưng không có khóa ngoại nối chúng.

- [S3s — Các khoảng ngừng nhận đơn](06-ngung-nhan-don.md): Khoảng tạm dừng và khoảng quán không nhìn được hệ thống là hai loại dữ liệu riêng.

## Đọc tiếp

1. [Mở rộng mà không viết lại lịch sử](01-mo-rong.md)
2. [S3o — Khách, Google và xác nhận Gmail](02-tai-khoan-khach.md)
3. [S3p — Hộp tin và báo nghỉ](03-hop-tin-bao-nghi.md)
4. [S3q — Món yêu thích và bộ món](04-yeu-thich.md)
5. [S3r — Các sổ bổ sung nhỏ](05-so-khai-va-model.md)
6. [S3s — Các khoảng ngừng nhận đơn](06-ngung-nhan-don.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Quản trị: công việc, menu và tài khoản](../buoc-15-quan-tri-cong-viec/00-tong-quan.md) · [Bước sau: Bản đồ schema và cách thêm bảng](../buoc-17-ban-do-va-thuc-hanh/00-tong-quan.md).
