# Bước 04 — Kiểu dữ liệu và lớp bảo vệ

Sau khi theo một lượt khách qua các bảng, ta cần hiểu vì sao database chấp nhận một lần ghi và từ chối lần khác. Bước này nói về kiểu dữ liệu, ràng buộc, giao dịch và vết sửa. Bước năm sẽ dùng những hiểu biết ấy để mở database và đọc bộ kiểm.

## Đọc ý nghĩa từ tên và kiểu

Cột id và các cột có đuôi id thường là khóa dùng bigint. Các cột có đuôi vnd cũng dùng bigint, nhưng biểu diễn tiền nguyên đồng; không dùng số thực cho tiền. Cùng một kiểu lưu trữ chưa có nghĩa hai cột mang cùng ý nghĩa.

Đuôi at thường chỉ thời điểm được lưu bằng timestamptz. Cách hiển thị thời điểm phụ thuộc múi giờ kết nối. sale_date lại là ngày bán, dùng date và có ý nghĩa nghiệp vụ riêng. Chẳng hạn, thu nợ hoặc nhập lại sổ giấy có thể có mốc ghi khác ngày cần tính tiền. Vì thế, đừng mặc định ép created_at thành date cho mọi báo cáo.

Các mã status, code và cột có đuôi code dùng text, phân biệt hoa thường. Đuôi measure chỉ lượng có thể lẻ, dùng numeric; đó không phải kiểu tiền. Đuôi image trong vết thay đổi chỉ bản chụp dòng bằng jsonb. Khi cần hiểu sâu hơn, đọc bài quy ước dữ liệu và bài thời gian, ngày bán.

## Một lần ghi phải qua những gì?

NOT NULL yêu cầu có giá trị. CHECK kiểm điều kiện trên dòng, chẳng hạn số lượng dương. UNIQUE ngăn trùng; unique index có điều kiện chỉ áp cho tập dòng đáp ứng điều kiện ấy, như các dòng còn hoạt động. Khóa ngoại buộc dữ liệu liên quan tồn tại. Khóa ngoại nhiều cột còn giữ cho cả tổ hợp giá trị khớp nhau.

Một số khóa ngoại được khai DEFERRABLE INITIALLY DEFERRED. Mặc định, chúng đợi đến COMMIT mới kiểm. Điều này cho phép ghi dòng món và các thành phần trong cùng một giao dịch, rồi kiểm sự đầy đủ khi chốt. Một câu INSERT chạy được chưa chứng minh giao dịch sẽ thành công.

Trigger là logic PostgreSQL tự chạy khi thêm hoặc sửa dòng. Repo dùng nó cho luật vượt quá một CHECK, như ghi vết và bảo vệ dữ liệu của ngày đã đối soát. Khi xem cấu trúc bảng bằng lệnh mô tả của psql, cần xem cả trigger lẫn hàm nó gọi.

Hình: Hình tổng đi từ lần ghi trong giao dịch qua các kiểm tra dữ liệu, rồi tới COMMIT và các ràng buộc hoãn. Nhánh cập nhật dẫn sang trigger ghi record_revision, giữ bản trước, bản sau, lý do và người sửa. Khi một phần không hợp lệ, giao dịch đi tới ROLLBACK. Hình phân biệt nơi kiểm với thời điểm chốt, không coi mọi ràng buộc đều chờ đến cuối.

Khi nhiều thao tác chạy đồng thời, backend còn cần khóa trong giao dịch. Nếu cùng đọc trạng thái cũ rồi ghi kết quả xung đột, một câu kiểm trước khi ghi ở Go chưa đủ bảo vệ dữ liệu. Kiểm ở ứng dụng không thay cho ràng buộc database hay khóa cần thiết.

Các mã bắt đầu bằng I giúp lần về bất biến; QD chỉ quy ước dữ liệu và QC chỉ quy ước code. Chúng là đường tra lời luật và bằng chứng, không phải tên bảng.

## Sửa có vết, bỏ có dấu

record_revision giữ đối tượng bị đổi, bản trước, bản sau, lý do và người thực hiện. Với các lần sửa thuộc cơ chế nghiêm, giao dịch phải khai shop.revision_reason và shop.actor_person_id theo luật áp dụng. Cần hiểu phạm vi ngoại lệ trước khi kết luận có được bỏ người sửa hay không.

Bài nhập môn gốc chỉ nhắc ngoại lệ hẹp của khách QR tại thời điểm biên soạn. Phạm vi vết không có người của quán đã được mở rộng sau đó. Danh sách hiện hành nằm trong ràng buộc record_revision_person_check ở migration yêu thích. Vì vậy, hãy dùng bài lược đồ người và vết cùng migration liên quan khi thêm đường ghi, thay vì coi mô tả QR cũ là toàn bộ ngoại lệ.

Không xóa cứng dữ liệu nghiệp vụ nghĩa là dùng trạng thái hoặc dấu hủy phù hợp với từng bảng. Nó không có nghĩa mọi bảng đều có deleted_at. Giữ lại dòng cũng không thay thế cơ chế sao lưu.

## Tự kiểm và gợi ý

Vì sao created_at ép sang ngày không luôn là ngày để cộng tiền? Vì đó là mốc ghi; ngày nghiệp vụ phải theo ý nghĩa của khoản tiền, nhất là thu nợ hoặc nhập bù.

Khóa ngoại hoãn mặc định được kiểm khi nào? Khi COMMIT. Các phần của bản chụp phải cùng hợp lệ vào thời điểm chốt giao dịch.

Không xóa cứng có đồng nghĩa mọi bảng dùng deleted_at và đã có sao lưu không? Không. Mỗi bảng có cách biểu diễn việc hủy hoặc ngừng riêng; sao lưu giải quyết một việc khác.

## Tóm tắt năm ý cần nhớ

Thứ nhất, kiểu và hậu tố giúp đọc ý nghĩa cột, nhưng không thay lời giải thích nghiệp vụ.

Thứ hai, thời điểm ghi và ngày bán cần được phân biệt rõ.

Thứ ba, ràng buộc, trigger và khóa giao dịch cùng bảo vệ dữ liệu.

Thứ tư, INSERT đi qua chưa đủ; ràng buộc hoãn có thể từ chối lúc COMMIT.

Thứ năm, sửa cần vết đúng phạm vi, còn không xóa cứng không thay cho sao lưu.

## Nguồn đối chiếu

`docs/private/db/nhap-mon-database.md` (dòng 169–224), `db/migrations/`, `db/migrations/20261121090000_yeu_thich.up.sql`, `docs/product/1-system-design/02-thoi-gian-ngay-ban.md`, `docs/product/2-db/01-quy-uoc-du-lieu.md`, `docs/product/2-db/03-luoc-do-menu-gia.md`, `docs/product/2-db/06-luoc-do-nguoi-va-vet.md`, `quality/invariants.md`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`
