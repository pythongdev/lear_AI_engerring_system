# Bước 09 — Menu và bản chụp trên đơn

Ở bước tám, ta đã có đơn và dòng món. Bây giờ cần giữ được lần đặt ấy khi menu thay đổi: món có cấu tạo gì, khách chọn gì, tên và giá nào đã áp. Bước mười sẽ dựa vào những dữ liệu ổn định đó để đọc đường tiền.

## Danh mục hôm nay và lần đặt hôm trước

P2-05 dựng danh mục, cấu tạo món, nhóm lựa chọn và bản chụp cho mỗi dòng đơn. Luật liên quan được ánh xạ tới I-009, I-010, I-011 và I-013 trong owner bất biến. Theo kế hoạch thiết kế, lát này cần P2-03 và P2-12. Khi chạy SQL, migration menu còn sửa order_line do migration bán hàng lõi tạo trước. Đó là phụ thuộc vật lý của file, không phải lý do tự sửa bảng phụ thuộc thiết kế.

Kết quả gồm bài lược đồ menu, giá và migration tương ứng. Ta phải chốt cách chụp trước khi viết phép đọc lịch sử và đối chiếu tiền, nếu không truy vấn rất dễ lấy dữ liệu danh mục hôm nay để giải thích một lần bán cũ.

Test bản chụp đổi menu rồi đọc lại dòng đã đặt. Điểm cần chứng minh không phải chỉ còn tham chiếu menu_item_id, mà tên, giá và cấu tạo đã áp vẫn đọc được. Chỉ giữ tổng tiền cũng chưa đủ để giải thích các thành phần của suất.

Hình: Hình tổng đặt menu hiện hành ở bên trái và bản chụp của lần đặt ở bên phải. menu_item cùng thành phần và lựa chọn cung cấp dữ liệu để ghi order_line, order_line_component và order_line_option trong một giao dịch. COMMIT kiểm sự đầy đủ của bản chụp. Khi menu đổi về sau, đường đọc lại đơn đi tới các giá trị đã chụp, không đi lấy giá mới từ danh mục.

## Đọc các quan hệ trong menu

Hình: S3b có một cụm danh mục và một cụm bản chụp. menu_item nối menu_component qua menu_item_component để giữ cấu tạo và số lượng thành phần. Món nối option_group qua menu_item_option_group; mỗi nhóm có menu_option, còn option_group_prerequisite chỉ điều kiện của nhóm bằng lựa chọn liên quan. Ở cụm bản chụp, order_line có order_line_component và order_line_option. Chúng vẫn tham chiếu thành phần, lựa chọn gốc nhưng giữ riêng tên và giá đã áp. person nối tới người ẩn lựa chọn. Nhánh tự nối của order_line_component giữ vị trí trước đó trong chuỗi, không phải một danh mục thành phần mới.

Với dòng món, hãy nhớ tên đã chụp, unit_price_vnd và priced_at. Với thành phần, position cho biết thứ tự, line_component_count giữ số thành phần của dòng, còn previous_position nối vị trí trước. Với lựa chọn, bản chụp giữ tên nhóm, tên lựa chọn và phụ thu đã áp. Những thông tin ấy giúp giải thích lần đặt cũ mà không đọc lại danh mục để thay lịch sử.

order_line_last_component_fkey đòi có vị trí cuối. Hai khóa ngoại hoãn trên order_line_component nối thành phần về dòng và về vị trí trước. Cùng nhau, chúng kiểm chuỗi bản chụp ở cuối giao dịch. Chỉ nhìn từng INSERT thành công sẽ bỏ sót phép kiểm quan trọng này.

## Ghi trọn bản chụp trong một giao dịch

Hình: S5 là cuộc trao đổi giữa cửa ghi ứng dụng, PostgreSQL và bộ kiểm ràng buộc. Ứng dụng mở BEGIN, khai người cùng lý do khi đường ghi cần, rồi tạo sales_order và nhận id. Nó ghi order_line với số thành phần cùng dữ liệu giá đã chụp, lần lượt ghi các order_line_component, rồi ghi order_line_option nếu có lựa chọn. Khi COMMIT, các khóa ngoại hoãn kiểm đủ chuỗi. Hợp lệ thì toàn bộ giao dịch được ghi nhận; thiếu vị trí cuối hoặc đứt chuỗi thì COMMIT thất bại và giao dịch bị hủy.

Đây là ví dụ học với dòng món thường, giả định các dữ liệu bắt buộc khác của đơn đã hợp lệ. Nó được rút từ migration, test bản chụp và scenario QR; nó không phải toàn bộ cửa ghi backend hoặc đoạn lệnh để dán vào database thật.

Các NOT NULL, CHECK và khóa ngoại không hoãn có thể từ chối ngay lúc INSERT. Khi đó, ứng dụng đi thẳng tới xử lý hủy. Nếu lỗi xuất hiện ở COMMIT, cũng không được giữ nửa đơn; dùng ROLLBACK để kết thúc xử lý lỗi nếu giao dịch còn mở. Ba khóa hoãn chỉ giữ sự đầy đủ của bản chụp, không thay mọi kiểm tra khác.

## Tự kiểm và gợi ý

Menu đã đổi thì đọc dòng cũ từ đâu, và khóa nào phát hiện thiếu thành phần? Đọc tên, giá, mốc giá cùng các bảng con đã chụp. Khóa đòi thành phần cuối cùng với hai khóa hoãn trên bảng thành phần giữ cho chuỗi đủ và liền.

Hai bảng con nào giữ thành phần và lựa chọn đã áp? order_line_component giữ thành phần, vị trí và dữ liệu chụp; order_line_option giữ tên nhóm, lựa chọn và phụ thu đã chụp. Tham chiếu về danh mục cho biết nguồn, còn các giá trị đã lưu giải thích lần đặt.

Nếu INSERT đã qua nhưng thiếu vị trí cuối, có được giữ đơn không? Không. COMMIT bị từ chối và giao dịch lỗi không giữ lại nửa đơn; lỗi CHECK khác còn có thể xảy ra sớm hơn.

## Tóm tắt năm ý cần nhớ

Thứ nhất, menu hiện hành và bản chụp của lần đặt có vai trò khác nhau.

Thứ hai, chỉ tham chiếu menu hoặc chỉ giữ tổng chưa đủ để đọc lại lịch sử.

Thứ ba, các bảng con giữ cấu tạo và lựa chọn đã áp cho dòng món.

Thứ tư, khóa ngoại hoãn kiểm đủ chuỗi thành phần khi chốt giao dịch.

Thứ năm, ghi đơn và bản chụp phải cùng thành công hoặc cùng bị hủy.

## Nguồn đối chiếu

`docs/private/db/cac-buoc-thiet-ke-db.md` (dòng 565–737), `docs/private/db/buoc-06-de-bai-va-phu-thuoc/02-phu-thuoc.md`, `docs/product/2-db/03-luoc-do-menu-gia.md`, `quality/invariants.md`, `db/migrations/`, `db/migrations/20260927140000_menu_gia.up.sql`, `db/tests/i009_snapshot_survives_menu_change.sql`, `db/scenario/s1_qr_tai_ban.sql`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`, `hinh/01-s3b-er-menu.png`, `hinh/02-s5-giao-dich.png`
