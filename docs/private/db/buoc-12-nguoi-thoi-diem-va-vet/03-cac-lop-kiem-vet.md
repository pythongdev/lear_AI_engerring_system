# S2 — Kiểm vết qua nhiều lớp

CHECK, trigger, test và proof cung cấp những bằng chứng khác nhau cho vết cập nhật.

Lời luật ở [I-018](../../../../quality/invariants.md); tầng ở [bảo vệ invariant
§3](../../../product/1-system-design/03-bao-ve-invariant.md). Chọn vế vết cập nhật để thấy
cả `CHECK`, trigger, test và proof trong một chuỗi. Không bắt một bất biến phải có mọi
loại ràng buộc: ví dụ này dùng `CHECK` và khóa ngoại, không bịa thêm unique index.

![S2 — Kiểm vết qua nhiều lớp](hinh/02-s2-cac-lop-kiem-vet.svg)

```mermaid
flowchart TB
    rule["I-018<br/>quality/invariants.md"]
    layer["Tầng và tập đối chiếu<br/>docs/product/1-system-design/03-bao-ve-invariant.md"]
    shape["CHECK record_revision_reason_not_blank_check<br/>Khóa ngoại record_revision_person_fkey<br/>db/migrations/20260928140000_nguoi_va_vet.up.sql"]
    trigger["Trigger gọi record_revision_capture<br/>db/migrations/20260928140000_nguoi_va_vet.up.sql"]
    strict["Thân hàm vết ở chế độ nghiêm<br/>db/migrations/20261010120000_vet_che_do_nghiem.up.sql"]
    query["I-018/1 kiểm hình dạng vết đã có<br/>db/reconcile/i018.sql"]
    proof["Gỡ CHECK lý do rồi cài lý do trắng<br/>db/reconcile/proof/i018_1.sql"]
    test["Thử ràng buộc và cùng giao dịch<br/>db/tests/i018_revision_before_after.sql"]
    strict_test["Thử thiếu lý do sửa<br/>db/tests/i018_strict_revision.sql"]
    runner["Chạy trên database kiểm<br/>scripts/db-check.sh"]
    rule --> layer
    layer --> shape
    layer --> trigger
    trigger --> strict
    layer --> query
    shape --> test
    strict --> strict_test
    proof --> query
    query --> runner
    test --> runner
    strict_test --> runner
    proof --> runner
```


Proof này chỉ làm mất nội dung lý do của một vết đã có rồi kiểm query phát hiện. Header
[i018.sql](../../../../db/reconcile/i018.sql) tự nêu giới hạn: không thể tìm mọi lần sửa
vượt database mà chưa từng để lại vết. Ngoài ra, miền `person_id` được các migration sau
điều chỉnh cho một số bảng, nên không lấy `NOT NULL` của migration đầu làm mô tả cuối
cùng. Vì vậy, đọc cả ràng buộc hiện hành, query và các sửa đổi về vết khách.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/09-doi-chieu-bat-bien.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1163–1203.

## Tự kiểm và gợi ý

Query không thấy lý do trắng có chứng minh mọi lần sửa đều có vết không?

**Gợi ý trả lời.** Không. Proof i018_1 chỉ thử một vết đã có bị làm trắng lý do; query không thấy lần sửa vượt database mà chưa từng để lại vết.
