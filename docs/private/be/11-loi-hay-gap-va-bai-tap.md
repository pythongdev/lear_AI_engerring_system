# 11 — Lỗi hay gặp và bài tập tự lần nguồn

## Khi code chạy được nhưng đi sai đường

Người mới thường biết cần thêm một dòng dữ liệu nhưng chưa biết ai sở hữu quyền ghi dòng đó. Vì vậy hãy dùng bảng dưới như chỉ dẫn gỡ lỗi: mỗi hàng nối một sai lầm với nơi repo thực sự kiểm. Có hàng được máy chặn tĩnh, có hàng cần test hoặc người duyệt; không gán khả năng cho một gate mà nó chưa có.

| Sai lầm thường gặp | Nơi phát hiện hoặc bảo vệ thật | Cách đọc để sửa |
| --- | --- | --- |
| Viết SQL ghi trong handler hoặc gọi database ngoài cửa | [Gate 1f](../../../scripts/check-write-paths.sh), [QC-13](../../product/2-db/10-quy-uoc-code.md) | Tra ô đã được giao và cửa dùng lại; đặt SQL đúng nguồn |
| Import Gin xuống service hoặc repository | [Gate 1h](../../../scripts/check-gin-imports.sh), [QC-12](../../product/2-db/10-quy-uoc-code.md) | Giữ HTTP ở handler; truyền dữ liệu và context chuẩn vào service |
| Sửa tay file sqlc sinh | [check-sqlcgen.sh](../../../scripts/check-sqlcgen.sh) | Sửa SQL nguồn và sinh lại bằng công cụ đã ghim |
| Trả mã lỗi tự đặt hoặc HTTP không khớp | [Gate 1g](../../../scripts/check-api-contract.sh), [apierr_test.go](../../../be/internal/apierr/apierr_test.go) | Lần hợp đồng, ánh xạ và tên từ chối migration |
| Cộng đơn cũ bằng giá menu hiện tại | [don_test.go](../../../be/internal/don/don_test.go), [gia_tai_moc_test.go](../../../be/internal/don/gia_tai_moc_test.go) | Lần bản chụp đơn và đường tính tại mốc; phần giữ giá của đơn đã tạo tra [I-009](../../../quality/invariants.md) |
| Dùng ngày trên máy người gọi làm ngày bán | [ngayban](../../../be/internal/ngayban/), [test đường tiền](../../../be/internal/don/duong_tien_test.go), [owner thời gian](../../product/1-system-design/02-thoi-gian-ngay-ban.md) | Truyền và lấy mốc theo cửa thật, không tự gán ngày |
| Sửa migration đã commit để sửa một lỗi mới | [QC-05](../../product/2-db/10-quy-uoc-code.md), [db-check.sh](../../../scripts/db-check.sh), review lịch sử Git | Đọc quy ước migration; bộ kiểm không thay việc so lịch sử đã phát hành |
| Quên quyền vì FE đã ẩn nút | [authz_test.go](../../../be/internal/authz/authz_test.go), [ma trận cửa](../../product/3-be/02-vai-va-quyen.md), Gate 1g | Gọi cửa authz và kiểm request từ người không được phép |
| Cửa con tự mở transaction khác | [InTx](../../../be/internal/platform/postgres/postgres.go), [test rollback authz](../../../be/internal/authz/authz_test.go), QC-13 | Truyền cùng transaction và thử lỗi sau một phần công việc |
| Trả thành công trước khi commit | [InTx](../../../be/internal/platform/postgres/postgres.go), test constraint database | Nhận và trả cả lỗi commit, nhất là constraint hoãn kiểm |
| Gửi lại request tạo hai đơn | [don_test.go](../../../be/internal/don/don_test.go), `submission_code` trong [service](../../../be/internal/don/service.go) | Kiểm cả mã lần gửi và nội dung; không coi retry là một đơn mới |
| Dùng sự kiện SSE như toàn bộ dữ liệu mới | [realtime_test.go](../../../be/cmd/server/realtime_test.go), [owner realtime](../../product/3-be/09-realtime-du-phong.md) | Dùng tín hiệu để đọc lại theo API và giữ đường polling |
| Coi báo nghỉ là chấm công | [baonghi](../../../be/internal/baonghi/), [tongket/sql](../../../be/internal/tongket/sql/), review hợp đồng | Lần từng nguồn dữ liệu; không bịa endpoint chấm công |
| Nói mọi test xanh từ một lần gate docs-only | [gate.sh](../../../scripts/gate.sh), [verify.sh](../../../scripts/verify.sh) | Nêu rõ phần PASS, SKIP và phạm vi kiểm đã chạy |

Không phải mỗi lỗi đều cần thêm một lớp abstraction. Ví dụ handler đã có hàm kiểm hình thì dùng khuôn đó; cửa trạng thái đã có thì dùng lại. Trước khi “làm tổng quát” cả miền, kiểm task có thật sự cần thay cấu trúc hay chỉ cần sửa một nhánh nhỏ. Quy tắc scope vẫn áp dụng cho việc được gọi là refactor.

## Bài tập 1 — Tìm lỗi trước khi mở database

Đọc `POST /menu-categories`, rồi dự đoán request có tên chỉ gồm khoảng trắng đi tới những tầng nào. Viết ra mã lỗi và trường chỉ lỗi theo hợp đồng; không cần chạy hay thêm dữ liệu.

Gợi ý đáp án: mở `docYeuCau` ở [handler.go](../../../be/internal/danhmuc/handler.go) và [test hình](../../../be/internal/danhmuc/handler_test.go). Tìm thao tác cắt khoảng trắng và đường trả `invalid_request` với `field` là `name`. Nếu bạn đã vẽ `INSERT` trong đường này, hãy đọc lại vị trí return sớm.

## Bài tập 2 — Một tên từ chối qua ba nguồn

Lần `menu_category_active_name_key` từ migration tới mã API rồi HTTP. Ghi ba đường dẫn bạn dùng, và chỉ ra nguồn nào thắng nếu tên migration khác tên trong mô tả.

Gợi ý đáp án: dùng `rg` với tên ấy trong [migration](../../../db/migrations/), [OpenAPI](../../product/3-be/openapi.yaml) và [apierr.go](../../../be/internal/apierr/apierr.go). Mã công khai là `menu_category_name_taken`, HTTP 409. Quyết định nguồn ở ADR-084 trong [sổ quyết định](../../decisions.md). Không sửa lịch sử migration để hợp với ghi chú của bài học.

## Bài tập 3 — Kiểm một mũi tên trạng thái

Có được vẽ `served` về `pending` trong vòng đời việc bếp không? Nếu có người nói “cần làm lại thì cứ chuyển về”, bạn kiểm những file nào và trả lời trong vai người thi công ra sao?

Gợi ý đáp án: [CapViec](../../../be/internal/vongdoi/viec.go) không có cặp ấy. Đọc cửa lùi mẻ và chuyển việc trong [sanxuat](../../../be/internal/sanxuat/) để hiểu thao tác hiện có. Nếu nhu cầu vẫn đòi hành vi mới, ghi câu hỏi cho Claude; không thêm mũi tên rồi sửa code cho vừa sơ đồ. Sơ đồ S9 chỉ thể hiện cặp có nguồn.

## Bài tập 4 — Một hoá đơn dùng trả trước

Vẽ trên giấy ranh giới transaction của bước trao đơn có dùng trả trước. Đánh dấu chỗ ghi hoá đơn, chỗ phân bổ trả trước và chỗ chuyển đơn. Sau đó giả định một bước trả lỗi và giải thích những gì phải được lùi trong cùng transaction. Không cần chọn số tiền quán; nếu dùng con số, ghi **số giả định**.

Gợi ý đáp án: lần `Trao` và `Ghi` ở [hoadon/service.go](../../../be/internal/hoadon/service.go), `Dung` ở [tratruoc/service.go](../../../be/internal/tratruoc/service.go), rồi [duong_tien_test.go](../../../be/internal/don/duong_tien_test.go). Các cửa con nhận cùng `pgx.Tx`. Việc nhận tiền trước đó qua request khác không bị rollback chỉ vì request trao đơn hôm nay lỗi.

## Bài tập 5 — Chuẩn bị nhận một việc nhỏ

Giả sử được giao bổ sung một trường hiển thị của endpoint đã có. Lập danh sách owner cần đọc, file có thể đổi, bên dùng cần đối chiếu và bằng chứng Acceptance. Chưa sửa code khi chưa có task và scope tương ứng.

Gợi ý đáp án: bắt đầu từ [OpenAPI](../../product/3-be/openapi.yaml), handler, service, repository và query của endpoint; xác định trường có thể suy từ dữ liệu đã có hay cần migration. Tra ma trận quyền, version và phần FE dùng response. Chọn test có quan sát hành vi, rồi gate theo bài 09. Nếu trường đòi nghĩa nghiệp vụ chưa được quyết định, câu hỏi ấy đi trước phần implementation phụ thuộc.

## Tự kiểm

1. Kể một lỗi gate tĩnh bắt được và một lỗi cần database thật hoặc review để thấy.
2. Khi thiếu nguồn cho một hành vi, bạn ghi gì thay vì tự làm cho đủ bài?
3. Nếu bài này lệch code, hợp đồng hoặc invariant, bạn chọn owner theo thứ tự nào?
4. Bạn có thể tự lần một endpoint từ route tới SQL và giải thích test bảo vệ nó chưa? Nếu chưa, quay lại ví dụ danh mục ở bài 03.
