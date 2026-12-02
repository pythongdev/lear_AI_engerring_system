# Bước 08 — Bán hàng lõi và vòng đời

Sau khi thống nhất quy ước và nền chạy, ta có thể dựng phần lõi của một lần bán. Bước này giúp bạn nối đúng bàn với phiên, đơn và dòng món, rồi phân biệt quan hệ dữ liệu với vòng đời trạng thái. Sang bước chín, dòng món ấy sẽ được bổ sung menu và bản chụp của lần đặt.

## Nối đúng lượt sử dụng bàn

P2-04 tách bốn đối tượng có lịch sử riêng: bàn vật lý, phiên bàn, lượt gọi và dòng món. Nó cần quy ước dữ liệu P2-03 cùng nền chạy P2-12. Các bất biến I-001, I-002, I-016 và I-017 được ánh xạ trong bài lược đồ bán hàng. Kết quả là lược đồ và migration bán hàng lõi; các cột liên hệ, dấu lần gửi và QR được thêm bằng những migration sau.

Đường tiền và sản xuất cần một đối tượng đơn ổn định để tham chiếu. Nhưng trước khi đọc ngang sang chúng, hãy làm rõ cặp phiên và bàn. Có một phiên thật và một bàn thật chưa chứng minh bàn đó thuộc phiên ấy. sales_order_session_table_fkey trỏ cả table_session_id và dining_table_id vào table_session_member, nhờ vậy giữ đúng tổ hợp. Test đơn thuộc phiên thử liên kết sai để chứng minh database chặn được nó.

Hình: Hình tổng có ba phần. Phần quan hệ nối dining_table và table_session qua table_session_member, rồi tới sales_order và order_line. Phần thứ hai theo phiên từ open qua serving, awaiting_payment tới closed, có đường gọi thêm quay về serving. Phần thứ ba theo đơn từ new tới các nhánh duyệt, làm, giao, hoàn tất hoặc hủy. Quan hệ cho biết dữ liệu thuộc về đâu; vòng đời cho biết trạng thái được chuyển thế nào.

Hình: S3a mở rộng phần quan hệ ấy. table_session_member giữ cặp bàn, phiên; sales_order nối vào đúng cặp đó, rồi order_line nối về đơn qua sales_order_id. dining_table còn có qr_code, và đơn dùng cặp mã QR với bàn để giữ đúng liên hệ. person nối tới người ghi thành viên phiên và người cấp QR; customer_account là liên hệ tài khoản khách của đơn. Dòng món tham chiếu menu_item hoặc menu_combo và có thể nối cha con với dòng khác trong cùng đơn. Những cột đáng chú ý là cặp phiên, bàn, parent_order_line_id và dấu mang về; chúng giúp hiểu vì sao hai khóa ngoại rời hoặc một đường nối đơn giản chưa diễn tả hết ràng buộc.

ER cho thấy schema tại nền bài, gồm cả cột bổ sung sau migration đầu. Các bảng ở mép hình chỉ hiện khóa hoặc tên để nhận diện đích từ lát khác. Hãy đọc chuỗi migration khi cần lịch sử từng cột.

## Đọc vòng đời của phiên

Tập mã hợp lệ của table_session.status lấy từ table_session_status_check. Mũi tên chuyển lại lấy từ bảng vòng đời nghiệp vụ, được bất biến I-016 dẫn tới. Bài lược đồ bán hàng ghép mã tiếng Anh với tên tiếng Việt. CHECK chặn một giá trị lạ, nhưng không tự nói cặp chuyển nào được phép.

Hình: S6a bắt đầu ở open khi có lượt gọi đầu tiên ở bàn trống. Đơn đầu tiên được xác nhận và việc xuống bếp đưa phiên sang serving. Quầy tính tổng cả phiên, ra hóa đơn thì chuyển sang awaiting_payment. Khách gọi thêm đưa phiên trở lại serving. Khi đã nhận tiền hoặc cho nợ và quầy đóng phiên, nó sang closed. is_closed là cột sinh từ status. Những đường này theo bảng chuyển tiếp của phiên, còn các ca từ chối nằm ở phần vòng đời nghiệp vụ tương ứng.

“Bàn cần dọn” và “Trống” là trạng thái được đọc từ chi tiết theo I-003, không phải mã trong cột trạng thái phiên. Ghép thêm bàn trống vào phiên đang serving cũng không tạo một trạng thái phiên mới: phiên giữ serving, còn thông tin ghép được ghi ở table_session_member.

## Đọc vòng đời của đơn

sales_order_status_check cũng chỉ giữ tập mã hợp lệ. Test trạng thái ngoài vòng đời thử một mã lạ để database từ chối. Muốn biết một cặp chuyển có hợp lệ không, phải đọc bảng vòng đời của đơn, lời luật I-016 và phần phân công tầng bảo vệ.

Hình: S6b bắt đầu ở new khi khách gửi hoặc quầy nhập xong. Đơn của kênh phải duyệt đi qua pending_confirmation; kênh không phải duyệt đi thẳng tới confirmed. Từ pending_confirmation, duyệt thì sang confirmed, từ chối thì sang cancelled. Từ confirmed, nổ đơn thành việc từng trạm đưa đơn sang in_progress; quầy cũng có thể hủy. Khi đang làm, mọi việc trạm đã tới tay khách thì đơn sang completed, hoặc đơn giao tận nơi rời quán thì sang delivering; quầy vẫn có nhánh hủy. Từ delivering, giao xong và thu tiền đưa đơn tới completed. Bảng vòng đời còn cho phép quầy hủy đơn đã xong, nên có đường completed sang cancelled.

Không có đường cancelled quay về confirmed trong bảng chuyển tiếp này. Một mã có trong tập CHECK không tự tạo quyền chuyển tới mã ấy từ mọi trạng thái. Kênh nào phải duyệt thuộc dữ kiện quán; bài học không tự lập lại danh sách để quyết thay owner.

## Tự kiểm và gợi ý

Một bàn xuất hiện qua nhiều phiên thì bảng nào giữ mỗi lần, và đơn nối bằng gì? table_session_member giữ từng lần bàn thuộc phiên; khóa sales_order_session_table_fkey dùng cả cặp phiên, bàn. Hai khóa rời chưa giữ được tổ hợp.

Các cột trên ER có xuất hiện hết ở migration đầu không? Không. Hình phản ánh nền bài và gồm những phần được thêm sau, như liên hệ, lần gửi và QR.

Ghép bàn vào phiên serving có đổi trạng thái phiên không? Không. Ghi thành viên phiên, còn trạng thái vẫn serving.

Vì sao completed đi được tới cancelled nhưng cancelled không quay lại confirmed? Bảng vòng đời cho quầy hủy đơn đã xong và không có chuyển ngược phục hồi đơn hủy. Tập mã hợp lệ không thay bảng chuyển tiếp.

## Tóm tắt năm ý cần nhớ

Thứ nhất, bàn, phiên, lượt gọi và dòng món có lịch sử riêng.

Thứ hai, khóa ghép giữ đúng cặp bàn và phiên của đơn.

Thứ ba, ER tại nền bài có thể chứa cột được thêm sau migration đầu.

Thứ tư, vòng đời phiên khác trạng thái suy ra của bàn.

Thứ năm, CHECK giữ tập mã; bảng vòng đời và tầng bảo vệ mới giải thích chuyển tiếp hợp lệ.

## Nguồn đối chiếu

`docs/private/db/cac-buoc-thiet-ke-db.md` (dòng 357–564), `docs/private/db/buoc-13-migration-va-nghiem-thu/02-dong-thoi-gian.md`, `docs/product/2-db/02-luoc-do-ban-hang.md`, `docs/product/0-ba/ban-hang/05-vong-doi.md` (§5.2, §5.3, §5.6), `docs/product/1-system-design/03-bao-ve-invariant.md`, `quality/invariants.md`, `master_plan/shop-facts.md` (§6.2).

`db/migrations/`, `db/migrations/20260927120000_ban_hang_loi.up.sql`, `db/tests/i002_table_order_belongs_to_session.sql`, `db/tests/i016_status_outside_lifecycle.sql`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`, `hinh/01-s3a-er-loi.png`, `hinh/02-s6a-vong-doi-phien.png`, `hinh/03-s6b-vong-doi-don.png`
