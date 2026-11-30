# 06 — Cửa ghi và giao dịch

## Một cửa ghi là một nơi chịu trách nhiệm sửa dữ liệu

“Cửa” ở repo không nhất thiết là endpoint HTTP. Nó là phần công việc được đặt tên, có lớp quyền và có vùng SQL ghi rõ ràng. Nguồn thiết kế là ADR-082, ADR-083 và phần triển khai hiện hành ở ADR-093 trong [sổ quyết định](../../decisions.md); quy ước cụ thể ở [QC-13](../../product/2-db/10-quy-uoc-code.md). Hãy mở [check-write-paths.sh](../../../scripts/check-write-paths.sh) để thấy máy kiểm gì, thay vì coi đây chỉ là cách đặt tên thư mục.

Đơn vị phân quyền ghi là **ô**: thêm dòng vào một bảng, hoặc cập nhật một cột của bảng. Vì vậy hai miền cùng nhắc `sales_order` không tự động vi phạm. Ví dụ [don/sql](../../../be/internal/don/sql/) chứa cửa thêm lượt gọi, còn [vongdoi/sql](../../../be/internal/vongdoi/sql/) chứa cửa đổi trạng thái. Muốn biết ai ghi `sales_order.status`, lần câu `UPDATE` và bảng phân công cửa trong [tài liệu quyền](../../product/3-be/02-vai-va-quyen.md), không lấy mọi thao tác về gói `don` chỉ vì tên bảng là đơn.

Cửa dùng lại nhận transaction của bên gọi. Một service có thể gọi cửa trạng thái, cửa ghi hoá đơn và cửa dùng tiền trả trước để hoàn tất một công việc. Điều cần giữ là chúng tham gia cùng ranh giới commit. `NeedCallingDoor` ở [authz](../../../be/internal/authz/authz.go) biểu diễn lớp gọi nội bộ; nó không tạo thêm endpoint cho FE.

## Giao dịch giải quyết điều gì

Tưởng tượng request A thêm danh mục rồi đọc nó. Nếu câu thêm thành công nhưng câu đọc lỗi, trả thành công cho client sẽ làm câu trả lời và việc đã làm không còn đi cùng nhau. [InTx](../../../be/internal/platform/postgres/postgres.go) gom toàn bộ callback thành một đơn vị. `BEGIN` bắt đầu; `COMMIT` chấp nhận; `ROLLBACK` lùi những thay đổi của giao dịch chưa commit. Lỗi ở commit cũng là lỗi của toàn công việc.

ACID là bốn thuộc tính thường gặp khi học giao dịch: tính nguyên tử, tính nhất quán theo các ràng buộc đã khai, sự cô lập giữa các giao dịch và tính bền vững sau commit theo cấu hình database. Chúng không tự biết nghiệp vụ quán. Nếu code quên kiểm một điều mà database chưa có constraint, transaction vẫn có thể commit kết quả sai. Đọc bài nền ở [nhập môn database](../db/nhap-mon-database.md) cho phần cơ chế sâu hơn; bộ bài này tập trung vào cách repo dùng cơ chế ấy.

Trong Go, repository nhận `pgx.Tx`, không nhận pool rồi tự mở transaction con. Query sinh từ sqlc được tạo với transaction đó. Pool dùng để lấy kết nối ở biên ngoài; transaction buộc các câu SQL cùng dùng kết nối và cùng trạng thái chưa commit. Xem mẫu nhỏ [danhmuc/repository.go](../../../be/internal/danhmuc/repository.go), rồi so với việc nhiều cửa ở [hoadon/service.go](../../../be/internal/hoadon/service.go).

## Khoá để hai người không cùng quyết từ dữ liệu cũ

`FOR UPDATE` là khoá dòng khi đọc. Khi một giao dịch đang giữ khoá, giao dịch khác muốn khoá cùng dòng phải đợi hoặc đi theo chế độ xử lý đã chọn. Nó hữu ích khi quyết định ghi phụ thuộc vào giá trị vừa đọc, như trạng thái phiên hoặc việc bếp. Nó không có nghĩa toàn database ngừng hoạt động.

Đọc [don](../../../be/internal/don/) và [sanxuat](../../../be/internal/sanxuat/) theo thứ tự lấy khoá: phiên bàn, đơn theo ID, việc bếp theo ID ở các luồng tương ứng. Những luồng sửa mẻ còn lấy khoá mẻ trước phần chuỗi liên quan. Thứ tự nhất quán giảm tình huống hai giao dịch giữ khoá mà bên kia cần. Không thêm một câu khoá mới ở giữa luồng chỉ vì muốn “chắc hơn”; lần các cửa gọi chung và test cạnh tranh trước.

Khoá tư vấn là khoá dùng một khoá định danh do ứng dụng chọn, thay vì khoá một dòng cụ thể. [ngayban](../../../be/internal/ngayban/) dùng khoá theo ngày bán: thao tác ghi và thao tác ký ngày dùng các chế độ tương ứng. Xem `Khoa`, `ChoGhi`, `DaKy` cùng SQL của gói này và [ket/service.go](../../../be/internal/ket/service.go). Mốc thời gian của gói này dẫn ADR-089 điểm 3 trong [sổ quyết định](../../decisions.md); comment của `Khoa` giải thích việc giữ khoá giữa phép tính két và lần ký. Phép đối soát két tra [I-021](../../../quality/invariants.md), còn nghĩa ngày bán và nguồn thời gian thuộc [owner thời gian](../../product/1-system-design/02-thoi-gian-ngay-ban.md). Đừng tự tạo phép kiểm “ngày đã qua trên máy tôi” để thay cửa ngày bán.

## Ràng buộc hoãn kiểm và lỗi lúc commit

Ràng buộc hoãn kiểm cho phép một trạng thái trung gian trong giao dịch, miễn tới thời điểm kiểm nó hợp lệ. Ví dụ `table_session_bill_fkey` trong [migration đường tiền](../../../db/migrations/20260928120000_duong_tien.up.sql) khai `DEFERRABLE INITIALLY DEFERRED`. Điều này giúp các bản ghi tham chiếu nhau được hoàn tất trong cùng giao dịch. Nó không cho phép commit một tham chiếu hỏng.

Vì vậy có hai vị trí nhận lỗi từ database: ngay khi chạy câu SQL và lúc commit. `InTx` phải trả cả hai. Test chỉ kiểm callback không đủ cho tình huống này. Khi cần hiểu lỗi, dùng tên từ chối thật và [apierr](../../../be/internal/apierr/apierr.go) như bài 04, không thay bằng một thông báo chung ở giữa service rồi mất nguyên nhân.

## Vết sửa và nhập bù nằm cùng đường ghi

Trong [vết và nhập bù](../../product/3-be/08-vet-va-nhap-bu.md), vết thao tác chạm tiền dẫn tới [I-012](../../../quality/invariants.md), còn bản trước, bản sau, lý do và người sửa khi cập nhật dẫn tới [I-018](../../../quality/invariants.md). Trong code, [vongdoi.CoVet](../../../be/internal/vongdoi/) đặt ngữ cảnh lý do cho phần cập nhật, rồi bỏ ngữ cảnh ấy sau callback. `authz` gắn người thực hiện bằng cấu hình cục bộ của transaction; trigger tạo `record_revision`. Vết không phải một câu INSERT rời được thêm sau commit để “ghi log cho đủ”.

Không giả một người nhân viên cho request khách QR để làm trigger im lỗi. Đọc [vet_qr_test.go](../../../be/internal/don/vet_qr_test.go) và [vet_cua_test.go](../../../be/internal/don/vet_cua_test.go) để thấy những đường này được kiểm riêng. Vết kỹ thuật, log server và hoá đơn là ba loại dữ liệu phục vụ ba việc khác nhau.

Nhập bù ở [hoadon/nhap_bu.go](../../../be/internal/hoadon/nhap_bu.go) đi qua cửa của ngày bán, tính giá ở mốc đã khai và dùng [don/nhap_bu.go](../../../be/internal/don/nhap_bu.go) để ghi dữ liệu đơn tương ứng. Đừng gọi nguyên luồng nhận đơn hiện tại rồi vô tình tạo thêm việc bếp cho một việc đã xảy ra. Bài 08 đặt luồng này cạnh đường tiền để bạn thấy các điểm nối.

## Gate 1f chặn được gì

[check-write-paths.sh](../../../scripts/check-write-paths.sh) đọc SQL và nguồn Go để kiểm đường ghi, vị trí gọi, các ô do migration giữ và khuôn truy cập đã quy ước. Nó là kiểm tĩnh: có thể chặn SQL ghi đặt sai chỗ nhưng không chứng minh thứ tự khoá không bao giờ kẹt, hay số tiền cộng đúng. Vì vậy cửa mới cần cả kiểm tĩnh lẫn test database thật. Khi gate báo một ô có hai chủ ghi, tìm cửa dùng chung trước; không thêm ngoại lệ để né phân công.

## Tự kiểm

1. Vì sao “mỗi bảng chỉ một package được đụng tới” không mô tả đúng cửa ghi của repo?
2. `FOR UPDATE` và `DEFERRABLE INITIALLY DEFERRED` giải quyết hai vấn đề nào khác nhau?
3. Nếu một cửa con tự dùng pool để commit, điều gì xảy ra khi cửa ngoài lỗi?
4. Lần một bản ghi `record_revision` về trigger, người thực hiện và lý do trong transaction.
