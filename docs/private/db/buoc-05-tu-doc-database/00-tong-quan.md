# Bước 05 — Tự đọc database và bộ kiểm

## Câu hỏi của bước

Tuần đầu nên mở gì, đọc gì và chạy phép kiểm nào?

## Vì sao cần

Tự xem cấu trúc bảng giúp nối khái niệm với dữ liệu thật. Các lớp kiểm trả lời những câu hỏi khác nhau. Bạn cần biết dữ liệu nào chỉ để thử trước lần sửa đầu tiên.

## Hình tổng

![Cái nhìn tổng của bước 05: Tự đọc database và bộ kiểm](hinh/00-tong-quan.svg)

```mermaid
flowchart TB
    setup["make setup"] --> psql["make psql"]
    psql --> read["Đọc cấu trúc và bản chụp trên đơn"]
    read --> migration["Đọc migration và test liên quan"]
    migration --> tests["db-check<br/>Database kiểm riêng"]
    migration --> reconcile["reconcile<br/>Database làm việc"]
    tests --> ready["Lần cửa ghi, giao dịch, người và test<br/>trước lần sửa đầu"]
    reconcile --> ready
```

Đi từ mở môi trường tới đọc dữ liệu, migration và bằng chứng kiểm. Nhánh db-check dùng database riêng; nhánh reconcile đọc database làm việc.

## Ý chính

- [Mở psql và đọc thử](01-doc-bang.md): Dựng database dev rồi dùng các truy vấn chỉ đọc để xem cấu trúc và dữ liệu đã chụp.

- [Phân biệt migration, test và đối chiếu](02-migration-va-kiem.md): Migration đổi schema; test, proof, scenario và đối chiếu cung cấp các bằng chứng khác nhau.

- [Lộ trình tuần đầu](03-tuan-dau.md): Đi từ bảng lõi tới test rồi lần một cửa ghi backend trước khi sửa.

## Đọc tiếp

1. [Mở psql và đọc thử](01-doc-bang.md)
2. [Phân biệt migration, test và đối chiếu](02-migration-va-kiem.md)
3. [Lộ trình tuần đầu](03-tuan-dau.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Kiểu dữ liệu và lớp bảo vệ](../buoc-04-kieu-va-bao-ve/00-tong-quan.md) · [Bước sau: Đề bài và thứ tự thiết kế](../buoc-06-de-bai-va-phu-thuoc/00-tong-quan.md).
