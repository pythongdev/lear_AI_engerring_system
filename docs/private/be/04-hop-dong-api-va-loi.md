# 04 — Hợp đồng API và lỗi

## Hợp đồng là lời hẹn giữa FE và BE

[openapi.yaml](../../product/3-be/openapi.yaml) sở hữu đường dẫn, phương thức, hình request và response, mã lỗi và mã HTTP. Một endpoint chạy được trong Gin chưa đủ để thành endpoint hợp lệ của dự án. Khi đọc hợp đồng, mở mục đường dẫn trước, theo `$ref` tới schema dùng chung, rồi xem các response và lớp bảo vệ. `$ref` là tham chiếu tới một định nghĩa khác, giúp nhiều endpoint dùng cùng một hình dữ liệu.

Chẳng hạn `POST /menu-categories` nối với [handler danh mục](../../../be/internal/danhmuc/handler.go). Hãy so tên trường JSON và trạng thái thành công trong cả hai nguồn. Đừng suy từ tên Go rằng JSON phải viết giống Go: tag trên struct quyết định tên trường. Kiểu số tiền dùng trong hợp đồng là `MoneyVnd`; đọc schema để biết miền giá trị, không dùng số thực rồi làm tròn tuỳ ý. Mốc thời gian có offset và ngày bán là hai khái niệm khác nhau, có nguồn riêng ở [thiết kế thời gian](../../product/1-system-design/02-thoi-gian-ngay-ban.md).

Quy tắc xử lý lệch nguồn là **hợp đồng thắng code; migration thắng hợp đồng về tên ràng buộc**. Nguồn quyết định là ADR-084 trong [sổ quyết định](../../decisions.md), cùng [quy ước lỗi BE](../../product/3-be/). Nếu migration có tên từ chối khác, sửa ánh xạ và hợp đồng theo quy trình được giao; không sửa migration đã commit chỉ để tên trông đẹp hơn.

## Lỗi có hình nhỏ và ổn định

[apierr.Error](../../../be/internal/apierr/apierr.go) biểu diễn mã công khai và trường liên quan. Hình dưới là ví dụ lỗi kiểm tên trong [handler danh mục](../../../be/internal/danhmuc/handler.go):

```json
{"code":"invalid_request","field":"name"}
```

`code` dùng cho xử lý có điều kiện của FE; `field` là trường tuỳ chọn để chỉ vị trí nhập. Hình lỗi không phải nơi đưa toàn bộ câu SQL, tên bảng hay thông báo nội bộ tới người dùng. FE chọn câu chữ hiển thị từ mã, còn log phía server giúp người phát triển điều tra. Trả đúng JSON nhưng sai mã HTTP vẫn là lệch hợp đồng.

Ở [http.go](../../../be/internal/apierr/http.go), `WriteError` dùng `errors.As` để nhận lỗi API đã được service chủ động tạo. Nếu chưa phải lỗi đó, nó gọi `FromDB`. Hàm này nhận diện `pgconn.PgError`, lấy `ConstraintName` và tra bảng. `Status` quyết định mã HTTP của lỗi API. Một lỗi không được nhận diện đi về `internal_error`, HTTP 500; đây là dấu phải điều tra, không phải lời khuyên biến mọi lỗi thành cùng một mã dễ đoán.

## S6 — Từ tên từ chối tới mã HTTP

Những hàng sau là ví dụ **đối chiếu**, không phải bản sao đầy đủ bảng ánh xạ. Danh sách đầy đủ thuộc `x-constraint-errors`, `ErrorCode` và `x-http-status` trong [OpenAPI](../../product/3-be/openapi.yaml); thực thi ở [apierr.go](../../../be/internal/apierr/apierr.go).

| Nguồn lỗi cụ thể | Mã API | HTTP |
| --- | --- | --- |
| Kiểm hình body tại handler | `invalid_request` | 400 |
| Chưa có danh tính cần thiết tại authz | `unauthenticated` | 401 |
| Kiểm quyền chủ quán tại authz | `owner_only` | 403 |
| `menu_category_active_name_key` | `menu_category_name_taken` | 409 |
| `bill_parts_equal_due_check` | `payment_parts_mismatch` | 422 |
| `bill_debtor_iff_debt_check` | `debtor_name_mismatch` | 422 |
| Lỗi không có ánh xạ công khai | `internal_error` | 500 |

<!-- diagram: 06-dich-loi -->
```mermaid
flowchart TD
    H["Handler hoặc service tạo apierr.Error"] --> W["WriteError nhận lỗi API"]
    D["PostgreSQL trả pgconn.PgError"] --> F["FromDB đọc ConstraintName"]
    F --> N["menu_category_active_name_key"]
    N --> C["menu_category_name_taken"]
    C --> S["Status tra mã HTTP 409"]
    W --> T["Status tra mã theo ErrorCode"]
    F --> U["Tên chưa có ánh xạ công khai"]
    U --> I["internal_error và HTTP 500"]
    S --> J["JSON có code và field nếu có"]
    T --> J
    I --> J
    O["openapi.yaml: x-constraint-errors và x-http-status"] -.-> F
    O -.-> T
    M["Migration sở hữu tên từ chối"] -.-> N
```

Ràng buộc có thể là constraint của bảng hoặc trigger chủ động từ chối. Tên từ chối vì vậy cần được đặt và kiểm như một giao diện nội bộ giữa PostgreSQL và Go. [apierr_test.go](../../../be/internal/apierr/apierr_test.go) chứa `TestQC10_LoiTuChoiTriggerMangTen` và `TestQC10_MoiTenTuChoiCoDongTrongHopDong`: mở test để thấy lỗi thực từ database được đối chiếu, không chỉ so hai chuỗi trong Go. Quy ước tương ứng là [QC-10](../../product/2-db/10-quy-uoc-code.md).

## Gate 1g biết gì và không biết gì

[check-api-contract.sh](../../../scripts/check-api-contract.sh) đối chiếu route, mã lỗi, trạng thái HTTP, tên từ chối và cửa ghi với các nguồn khai báo. Nó còn kiểm version khi hợp đồng đổi so với nền kiểm của script. Xem header và lệnh trong file để biết phạm vi thực tế trước khi diễn giải chữ PASS. Nó không chứng minh mọi trường của mọi response struct Go khớp schema, cũng không thay test request thật.

Ví dụ thêm một nhánh lỗi mới vào service cần kiểm ba chỗ: mã công khai có trong hợp đồng, HTTP có ánh xạ, endpoint có mô tả response phù hợp. Nếu xuất phát từ constraint mới, còn có tên migration và ánh xạ từ tên đó. Thay một chuỗi trong `apierr` để gate xanh mà không kiểm tình huống phát sinh lỗi sẽ để lại một lỗ hổng kiểm thử.

## Thay hợp đồng trong một việc được giao

Đọc quy trình version ở [tài liệu BE](../../product/3-be/) trước khi sửa: thay mô tả, mở rộng tương thích và thay đổi phá tương thích không cùng mức version. Cập nhật hợp đồng trong scope được giao, đồng bộ bên dùng API theo kế hoạch của người quyết định, rồi sửa code và test. Nếu scope chỉ có tài liệu học như T-385, phát hiện lệch thì báo lại, không tự sửa owner.

Bài 10 sẽ xếp các bước này vào một endpoint hoàn chỉnh. Điều cần nhớ ở đây là version biểu thị thay đổi giao diện, không phải một số tăng cho qua gate. [CLAUDE.md §2](../../../CLAUDE.md#2-source-of-truth) chỉ rõ nơi sở hữu fact và cách xử lý khi các bản mô tả lệch nhau.

## Tự kiểm

1. Vì sao không gửi nguyên `PgError.Message` cho FE?
2. Tên từ chối và mã API có bắt buộc giống nhau không? Lần ví dụ danh mục ở bảng trên.
3. Gate 1g xanh có chứng minh tất cả trường JSON đúng không? Bạn cần thêm kiểm nào?
4. Nếu code và OpenAPI lệch, bạn mở nguồn nào trước khi quyết định sửa?
