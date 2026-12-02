# Bước 02 — Môi trường và các nhóm bảng

## Câu hỏi của bước

Mở database nào và bắt đầu tìm bảng ở đâu?

## Vì sao cần

Database làm việc, schema và vai kết nối là ba khái niệm khác nhau. Biết môi trường giúp bạn đọc đúng nơi. Bản đồ nhóm bảng giúp chọn một lát để học, thay vì đọc hết migration ngay từ đầu.

## Hình tổng

![Cái nhìn tổng của bước 02: Môi trường và các nhóm bảng](hinh/00-tong-quan.svg)

```mermaid
flowchart TB
    owner["shop_owner"] --> migration["Chạy migration"]
    migration --> shop["banhcuon · schema shop<br/>Các bảng nghiệp vụ"]
    migration --> version["public.schema_migrations<br/>version và dirty"]
    backend["Backend"] --> app["shop_app"]
    app -->|"Đọc, thêm, sửa"| shop
    test["Bộ kiểm database"] --> separate["Database kiểm riêng"]
    shop -.-> groups["Chọn nhóm theo câu hỏi:<br/>bàn, menu, tiền, bếp, người"]
```

Hai vai kết nối đi vào cùng môi trường dev với nhiệm vụ khác nhau. Công cụ migration giữ dấu phiên bản ở public, còn bộ kiểm dựng database riêng.

## Ý chính

- [Database, schema và vai kết nối](01-moi-truong.md): Máy dev dùng PostgreSQL 17, schema shop và hai vai kết nối có nhiệm vụ khác nhau.

- [Tìm bảng theo nhóm nghiệp vụ](02-nhom-bang.md): Chọn nhóm bàn, menu, tiền, bếp hoặc người trước khi lần tới bảng cụ thể.

- Muốn lần phần mẻ về việc nhận, tìm production_batch_item ở nhóm bếp. [Bóc tách ý này](02-nhom-bang.md).

## Đọc tiếp

1. [Database, schema và vai kết nối](01-moi-truong.md)
2. [Tìm bảng theo nhóm nghiệp vụ](02-nhom-bang.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Database giữ điều gì?](../buoc-01-nen-tang/00-tong-quan.md) · [Bước sau: Theo một lượt khách ăn tại bàn](../buoc-03-mot-luot-khach/00-tong-quan.md).
