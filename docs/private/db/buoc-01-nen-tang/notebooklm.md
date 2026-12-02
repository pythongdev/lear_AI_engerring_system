# Bước 01 — Database giữ điều gì?

Hãy bắt đầu bằng một lượt bán ở quán. Khách gọi món, bếp làm món, rồi quầy nhận tiền. Bước đầu tiên này giúp bạn phân biệt dữ liệu của ba việc ấy và làm quen với bảng, khóa, giao dịch. Sang bước hai, ta sẽ tìm chúng trong môi trường database của repo.

## Theo câu chuyện trước khi đọc bảng

Một lượt khách có thể gồm nhiều lần gọi, ghép bàn và chọn thêm tùy chọn. Khách có thể trả bằng tiền mặt, chuyển khoản hoặc còn nợ. Bếp lại làm theo mẻ, nên một mẻ có thể phục vụ nhiều đơn. Nếu chỉ nghĩ đến hai bảng đơn hàng và sản phẩm như bài tập CRUD, bạn sẽ bỏ sót phần lớn câu chuyện.

Database phải giữ cả điều đang diễn ra lẫn điều đã xảy ra. Ta cần biết khách đã gọi gì, giá nào đã áp, bếp đã làm bao nhiêu, ai thu tiền và ai sửa dữ liệu. Vì vậy, hãy luôn tách ba câu hỏi: khách gọi gì, bếp làm gì, tiền đi đâu. Chúng liên quan với nhau nhưng có dữ liệu và vòng đời riêng. Hủy đơn chẳng hạn chưa đủ để kết luận khách đã được hoàn tiền.

Hình: Hình tổng bắt đầu từ lượt gọi trong sales_order rồi đi xuống các dòng món trong order_line. Từ đơn, một nhánh dẫn sang station_job để đọc nhu cầu bếp. Với đơn độc lập, nhánh khác dẫn sang bill để đọc phần tiền của lần chốt, rồi tới refund để nhận ra lần hoàn có dữ liệu riêng. Điều kiện hóa đơn gắn phiên hay đơn độc lập sẽ được học kỹ ở bước ba.

Bộ bài dành cho người mới cần hiểu dữ liệu trước khi sửa code. Bài nhập môn gốc được viết ngày 2026-10-11 từ cây làm việc khi ấy còn một số migration chưa commit. Bản chia bước được biên soạn ngày 2026-12-02 trên nền 11a842f. Đây là bài chỉ đường, không phải nơi quyết định schema hay luật. Khi có khác biệt, migration quyết định tên bảng, cột và ràng buộc; các tài liệu lược đồ giải thích ý định thiết kế.

## Từ câu chuyện đến dòng dữ liệu

Một bảng chứa các bản ghi cùng loại. Mỗi dòng là một bản ghi, còn mỗi cột là một thuộc tính. Chẳng hạn, dining_table chứa các bàn vật lý. Mỗi dòng trong sales_order lại là một lượt gọi món, chứ không phải một cái bàn.

Khóa chính xác định duy nhất một dòng. Cột id thường dùng bigint với cơ chế identity để PostgreSQL tự sinh số khi thêm dòng. Số ấy giúp nhận diện bản ghi; nó không mang ý nghĩa nghiệp vụ và không được bảo đảm liên tục.

Khóa ngoại nối một dòng với dữ liệu liên quan. Trong order_line, sales_order_id trỏ về id của sales_order. Nhờ vậy, mỗi dòng món thuộc một đơn và một đơn có thể có nhiều dòng món. Với quan hệ bàn và phiên, ta cần thêm bảng nối table_session_member: một phiên có thể gồm nhiều bàn, còn cùng một bàn có thể xuất hiện trong nhiều phiên theo thời gian.

Có quan hệ đúng vẫn chưa đủ nếu một công việc phải ghi nhiều dòng. Giao dịch gom các câu SQL để chúng cùng thành công hoặc cùng bị hủy. BEGIN mở giao dịch, COMMIT xác nhận và ROLLBACK hủy giao dịch. Nếu đã tạo đơn mà ghi dòng món thất bại, ứng dụng cần hủy cả giao dịch để không để lại đơn dở dang.

Cuối cùng, hãy phân biệt NULL với số không và chuỗi rỗng. NULL nghĩa là không có giá trị. Muốn tìm đơn không có phiên bàn, dùng IS NULL; phép so sánh bằng NULL không thay được cách kiểm ấy.

## Tự kiểm và gợi ý

Nếu đơn đã bị hủy, bạn có thể nói khách đã được hoàn tiền chưa? Chưa. Cần đọc dữ liệu hoàn tiền, vì vòng đời đơn không thay cho đường tiền.

Nếu đã ghi đơn nhưng ghi dòng món thất bại, nên giữ phần nào? Gợi ý là hủy toàn bộ giao dịch. Khóa ngoại giữ quan hệ, còn ranh giới giao dịch giữ công việc trọn vẹn.

## Tóm tắt năm ý cần nhớ

Thứ nhất, luôn tách khách gọi gì, bếp làm gì và tiền đi đâu.

Thứ hai, bảng chứa bản ghi cùng loại; dòng và cột giúp mô tả từng bản ghi.

Thứ ba, khóa chính nhận diện dòng, khóa ngoại nối dòng và bảng nối giữ quan hệ nhiều phía.

Thứ tư, nhiều lần ghi của một việc cần cùng thành hoặc cùng hủy trong giao dịch.

Thứ năm, NULL là không có giá trị; bài học chỉ dẫn đường và owner quyết định fact.

## Nguồn đối chiếu

Các đường dẫn dưới đây tính từ gốc repo: `docs/private/db/nhap-mon-database.md` (dòng 1–48), `db/migrations/`, `docs/product/2-db/`, `docs/product/2-db/02-luoc-do-ban-hang.md`, `docs/product/2-db/04-luoc-do-duong-tien.md`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`
