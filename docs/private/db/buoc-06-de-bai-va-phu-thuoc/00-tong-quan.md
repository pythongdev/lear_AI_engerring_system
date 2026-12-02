# Bước 06 — Đề bài và thứ tự thiết kế

## Câu hỏi của bước

Vì sao câu hỏi của quán phải có trước hình bảng?

## Vì sao cần

Schema cần trả lời được câu hỏi đọc lại và chặn được trạng thái sai. Vì thế pha 1 giao đề bài và tầng bảo vệ trước khi pha 2 chọn nơi cất. Mã bước chỉ định danh; bảng phụ thuộc mới nói việc nào cần xong trước.

## Hình tổng

![Cái nhìn tổng của bước 06: Đề bài và thứ tự thiết kế](hinh/00-tong-quan.svg)

```mermaid
flowchart TB
    facts["Dữ kiện quán, ranh giới và kiến trúc"] --> requirement["Yêu cầu dữ liệu<br/>Cần đọc được gì?"]
    facts --> invariant["Bất biến và tầng bảo vệ<br/>Cần ngăn hoặc phát hiện sai gì?"]
    requirement --> conventions["Quy ước dữ liệu"]
    invariant --> conventions
    conventions --> dbms["DBMS và công cụ chạy thật"]
    conventions --> slices["Các lát schema"]
    dbms --> slices
    slices --> evidence["Migration, test, đối chiếu và scenario"]
    evidence --> gate["Bằng chứng và cổng nghiệm thu"]
```

Câu hỏi cần đọc lại và điều sai cần ngăn dẫn tới quy ước, DBMS, các lát và bằng chứng. Đây là đường thiết kế, không phải lịch chạy SQL.

## Ý chính

- [Câu hỏi đi trước bảng](01-buc-tranh-lon.md): Bắt đầu từ thông tin cần đọc lại, rồi mới chọn bảng và cột.

- [S1 — Phụ thuộc toàn quy trình](02-phu-thuoc.md): Cạnh liền của S1 theo cột Cần xong trước; cạnh nét đứt chỉ đường đọc.

- [Khái niệm của hành trình](03-tu-vung.md): Bất biến, tầng bảo vệ, ràng buộc và đối chiếu là các khái niệm có vai riêng.

- [Đầu vào pha 1 và cách đọc ER](04-dau-vao.md): Pha 1 nêu điều phải đọc được và phải bảo vệ trước khi pha 2 chọn hình schema.

## Đọc tiếp

1. [Câu hỏi đi trước bảng](01-buc-tranh-lon.md)
2. [S1 — Phụ thuộc toàn quy trình](02-phu-thuoc.md)
3. [Khái niệm của hành trình](03-tu-vung.md)
4. [Đầu vào pha 1 và cách đọc ER](04-dau-vao.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Tự đọc database và bộ kiểm](../buoc-05-tu-doc-database/00-tong-quan.md) · [Bước sau: Ranh giới, quy ước và DBMS](../buoc-07-ranh-gioi-va-quy-uoc/00-tong-quan.md).
