# Bước 12 — Người, thời điểm và vết sửa

## Câu hỏi của bước

Dữ liệu nào cho biết ai làm, lúc nào và trước sửa khác sau sửa ra sao?

## Vì sao cần

Tên người và mốc cần gắn đúng thao tác. Vết cập nhật phải cùng giao dịch với lần sửa để không kể một việc đã bị hủy. Query đối chiếu đọc được vết đã có, nên bằng chứng của nó có giới hạn.

## Hình tổng

![Cái nhìn tổng của bước 12: Người, thời điểm và vết sửa](hinh/00-tong-quan.svg)

```mermaid
flowchart TB
    person["person<br/>Người thực hiện"] --> update["Cập nhật trong giao dịch"]
    update --> trigger["Trigger gọi record_revision_capture"]
    trigger --> revision["record_revision<br/>Đối tượng, trước, sau, lý do, người, mốc"]
    revision --> commit["COMMIT<br/>Giữ cập nhật và vết"]
    revision --> rollback["ROLLBACK<br/>Hủy cập nhật và vết"]
    revision --> query["Query đối chiếu<br/>Kiểm hình dạng vết đã có"]
    proof["Proof: làm trắng lý do của vết đã có"] --> query
```

Trigger tạo vết trong cùng giao dịch với cập nhật. Query đọc nội dung vết đã có; proof làm trắng lý do để thử khả năng phát hiện của query.

## Ý chính

- [P2-08 — Gắn người và lịch sử](01-lat-nguoi.md): Lát người và vết nối các thao tác đã có với người thực hiện và lịch sử sửa.

- [S3f — Người, trực quầy, sổ giấy và vết](02-er-nguoi.md): Người được dùng chung giữa trực quầy, khai sổ giấy và bản ghi thay đổi.

- [S2 — Kiểm vết qua nhiều lớp](03-cac-lop-kiem-vet.md): CHECK, trigger, test và proof cung cấp những bằng chứng khác nhau cho vết cập nhật.

## Đọc tiếp

1. [P2-08 — Gắn người và lịch sử](01-lat-nguoi.md)
2. [S3f — Người, trực quầy, sổ giấy và vết](02-er-nguoi.md)
3. [S2 — Kiểm vết qua nhiều lớp](03-cac-lop-kiem-vet.md)

[Bản nghe NotebookLM](notebooklm.md) · [Đọc cả bước bằng HTML](index.html) · [Lộ trình](../README.md).

[Bước trước: Sản xuất theo mẻ](../buoc-11-san-xuat-theo-me/00-tong-quan.md) · [Bước sau: Migration và nghiệm thu cả lược đồ](../buoc-13-migration-va-nghiem-thu/00-tong-quan.md).
