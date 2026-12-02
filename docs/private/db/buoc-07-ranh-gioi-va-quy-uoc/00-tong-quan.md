# Bước 07 — Ranh giới, quy ước và DBMS

## Câu hỏi của bước

Cần thống nhất gì trước khi dựng từng lát database?

## Vì sao cần

Các lát chỉ ghép được nếu dùng cùng nghĩa dữ liệu và cùng cách chấm bằng chứng. Cổng cần nhận đúng nội dung thuộc pha 2. DBMS đã chọn quyết định ràng buộc nào có thể chạy thật.

## Hình tổng

![Cái nhìn tổng của bước 07: Ranh giới, quy ước và DBMS](hinh/00-tong-quan.svg)

```mermaid
flowchart TB
    boundary["P2-01<br/>Ranh giới và nghĩa của bằng chứng"] --> gate["P2-02<br/>Cổng nhận SQL, chặn nội dung pha sau"]
    boundary --> conventions["P2-03<br/>Tiền, mốc, khóa, trạng thái, lịch sử"]
    conventions --> dbms["P2-12<br/>PostgreSQL 17 và bộ kiểm"]
    conventions --> slices["P2-04 đến P2-08<br/>Thiết kế các lát"]
    dbms --> slices
```

P2-01 mở hai nhánh: cổng ranh giới và quy ước dữ liệu. Quy ước cùng DBMS làm đầu vào cho các lát; P2-02 không phải điều kiện mới của P2-03.

## Ý chính

- [P2-01 — Thống nhất bằng chứng](01-bang-chung.md): Một vế bất biến phải có bằng chứng đúng tầng được giao giữ nó.

- [P2-02 — Cổng hiểu pha 2](02-cong-ranh-gioi.md): Cổng phải nhận SQL hợp lệ và phát hiện nội dung thuộc pha sau.

- [P2-03 — Từ vựng dữ liệu chung](03-quy-uoc.md): Các lát thống nhất ý nghĩa tiền, mốc, khóa, trạng thái và lịch sử trước khi chọn cột.

- [P2-12 — Nền chạy thật](04-dbms.md): Chốt DBMS và công cụ trước khi hứa một ràng buộc thi hành được.

## Đọc tiếp

1. [P2-01 — Thống nhất bằng chứng](01-bang-chung.md)
2. [P2-02 — Cổng hiểu pha 2](02-cong-ranh-gioi.md)
3. [P2-03 — Từ vựng dữ liệu chung](03-quy-uoc.md)
4. [P2-12 — Nền chạy thật](04-dbms.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Đề bài và thứ tự thiết kế](../buoc-06-de-bai-va-phu-thuoc/00-tong-quan.md) · [Bước sau: Bán hàng lõi và vòng đời](../buoc-08-ban-hang-va-trang-thai/00-tong-quan.md).
