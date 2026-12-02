# Bước 10 — Đường tiền và ngày bán

Sau khi giữ được dữ liệu của lần đặt, ta theo tiền qua hóa đơn, trả trước, thu nợ và hoàn. Mục tiêu của bước này là lần về đúng khoản gốc và đúng mốc tính tiền, không cộng trùng. Bước sau sẽ chuyển từ tiền sang phần làm thực tế của bếp.

## Mỗi loại khoản có câu hỏi riêng

P2-06 cần quy ước dữ liệu, bán hàng lõi, DBMS và định nghĩa ngày bán. Hóa đơn phải có đơn vị để tham chiếu; vì thế lát lõi cần có trước. Lát đường tiền dựng chỗ đọc riêng hóa đơn, các lần thu, hoàn và dùng trả trước. Ý nghĩa nghiệp vụ được ánh xạ với I-005, I-014, I-015 và I-021. Kết quả là bài lược đồ đường tiền cùng migration đường tiền.

Khi có chỗ cất từng khoản, bộ đối chiếu mới có dữ liệu để cộng và so. Nếu dồn tất cả vào một tổng khó truy ngược, cùng một khoản có thể đi qua hai phép cộng hoặc một lần hoàn có thể mất nguồn gốc. Test đơn vị thanh toán và trả trước đi qua các liên kết giữa bill, prepayment và prepayment_use để kiểm phần này.

Hình: Hình tổng bắt đầu từ prepayment, đi qua prepayment_use tới nơi dùng là bill hoặc refund. bill còn nối tới debt_collection và refund. Một nhánh riêng ghép opening_float cùng cash_count vào reconciled_day, rồi tới lần mở lại ngày. Các đường cho thấy nguồn khoản tiền và quan hệ của ngày đối soát; chúng không phải công thức cộng tất cả các bảng lại với nhau.

## Lần từng khoản về nguồn

Hình: S3c đặt bill ở trung tâm phần chốt tiền. Nó gắn một đơn vị thanh toán là phiên bàn hoặc đơn độc lập theo ràng buộc. debt_collection dẫn về hóa đơn đang được thu nợ. prepayment giữ khoản trả trước, còn prepayment_use nối khoản gốc với hóa đơn hoặc lần hoàn sử dụng nó. refund dẫn về bill hoặc prepayment theo loại hoàn. person nối tới người thực hiện ở các khoản. Các cột mốc và ngày cho phép đọc thời điểm tính tiền riêng với thời điểm ghi vào máy.

Với prepayment_use, cần chú ý cả nguồn trả trước, phần trước và sau lần dùng, cùng đích sử dụng. Nhờ vậy, ta có thể giải thích một lần dùng cụ thể thay vì chỉ thấy tổng còn lại. Khi đọc thu tiền, tiền mặt và chuyển khoản có phần riêng. Đừng coi việc dùng khoản đã trả trước là thêm một lần nhận tiền mới mà cộng lặp khoản gốc.

booked_at là mốc tính tiền của khoản; created_at là mốc ghi dòng. sale_date là ngày bán được quy theo owner thời gian và ngày bán. Đặc biệt, một refund có mốc tính tiền của chính lần hoàn ấy. Không lấy ngày của đơn gốc hoặc ngày nhập máy để tự thay ý nghĩa này.

Các liên kết trong ER còn giữ điều kiện về đúng đơn vị và đúng nguồn. Nhìn một id có đích tồn tại chưa đủ để kết luận mọi cặp liên quan đều hợp lệ. Khi cần tên và điều kiện ràng buộc, migration là nơi quyết định.

## Từ các khoản đến két theo ngày

Hình: S3d có opening_float và cash_count, mỗi bảng có bảng con giữ số theo mệnh giá. reconciled_day nối hai đầu ấy bằng sale_date để giữ dấu đối soát của ngày. reconciled_day_reopening giữ lần mở lại và nối về ngày đã đối soát. person xuất hiện ở các nhánh để biết ai nhập, ai ký hoặc ai mở lại.

Nhóm đếm két và mở lại ngày được bổ sung qua migration sau lát đường tiền đầu tiên. Các đường theo sale_date là khóa ngoại thật theo ngày, không phải chỉ hai cột trùng tên. Số đầu ngày, số đếm và lần ký là những bản ghi khác nhau; cần lần cả ngày lẫn người để không nhầm số đã nhập với dấu đã đối soát.

Schema dùng bảng reconciled_day_reopening riêng. Vì vậy, không tự thêm một trạng thái “mở lại” tưởng tượng vào reconciled_day chỉ vì nghe thấy nghiệp vụ mở lại ngày.

## Tự kiểm và gợi ý

Từ refund lần được về đâu, và mốc nào tính tiền cho lần hoàn? Theo loại hoàn, nó dẫn về bill hoặc prepayment. booked_at là mốc của lần hoàn; sale_date được quy theo owner ngày bán.

Bảng nào nối phần trả trước đã dùng tới hóa đơn hoặc lần hoàn? prepayment_use. Nó giữ nguồn, phần trước và sau cùng đích sử dụng.

Có nên tự đặt trạng thái mở lại trên reconciled_day không? Không. Bảng riêng reconciled_day_reopening đã giữ việc ấy, còn liên kết theo ngày phải đọc như khóa ngoại thật.

## Tóm tắt năm ý cần nhớ

Thứ nhất, hóa đơn, trả trước, dùng trả trước, thu nợ và hoàn cần được đọc riêng.

Thứ hai, lần về nguồn của khoản tiền trước khi cộng để tránh tính trùng.

Thứ ba, booked_at, sale_date và created_at mang các ý nghĩa khác nhau.

Thứ tư, đầu két, số đếm và dấu đối soát nối theo ngày nhưng là các bản ghi riêng.

Thứ năm, dùng đúng bảng mở lại ngày và điều kiện liên kết mà migration đã định.

## Nguồn đối chiếu

`docs/private/db/cac-buoc-thiet-ke-db.md` (dòng 738–951), `docs/private/db/buoc-10-duong-tien/03-ket-va-doi-soat.md`, `docs/product/1-system-design/02-thoi-gian-ngay-ban.md`, `docs/product/2-db/04-luoc-do-duong-tien.md`, `docs/product/2-db/07-thu-tu-migration.md`, `quality/invariants.md`, `db/migrations/`, `db/migrations/20260928120000_duong_tien.up.sql`, `db/tests/i014_one_unit_and_prepayment.sql`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`, `hinh/01-s3c-er-tien.png`, `hinh/02-s3d-ket-va-doi-soat.png`
