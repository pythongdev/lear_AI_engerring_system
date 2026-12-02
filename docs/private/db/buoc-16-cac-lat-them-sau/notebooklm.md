# Bước 16 — Các lát thêm sau

Sau hai bước quản trị, ta nhìn những phần được bổ sung khi có yêu cầu mới: tài khoản khách, hộp tin, báo nghỉ, yêu thích, các sổ khai và khoảng ngừng nhận đơn. Mục tiêu là nhận ra mỗi lát đang thêm đối tượng, quan hệ hay đường đọc nào. Bước cuối sẽ dùng bản đồ toàn schema và bài tập để chuẩn bị một đề xuất thay đổi.

## Mở rộng từ yêu cầu và schema hiện hành

Một lát mới cần yêu cầu đã được owner cập nhật, thiết kế được duyệt và toàn dãy schema hiện hành. Có lát thêm bảng riêng, có lát nối hai nhóm cũ, có lát chỉ siết quyền hoặc thêm chỉ mục. Không sửa migration cũ đã commit và không khôi phục một giả định mà migration sau đã thay thế.

Các bài lược đồ bổ sung đi từ bán combo, số tối thiểu và số người đang làm tới tài khoản khách, Google, xác nhận Gmail, hộp tin, báo nghỉ, sổ gọi model, yêu thích và gộp kho vào khoản chi. Mỗi bài dẫn tới migration cùng bằng chứng của nó. Tính năng mới không tự cho người thi công quyền đoán thêm luật.

Hình: Hình tổng đi từ yêu cầu đã được duyệt tới việc đọc schema hiện hành, rồi phân nhánh theo phần cần đổi: đối tượng riêng, quan hệ mới hoặc đường đọc và ràng buộc. Các nhánh gặp lại ở migration mới cùng test, query và tài liệu lược đồ. Ví dụ tài khoản khách và yêu thích thêm nhóm dữ liệu riêng, gộp kho nối các nhóm cũ, còn chỉ mục phục vụ đường đọc.

Cùng tham chiếu món chưa đủ lý do để dùng cùng hình bảng. order_line giữ lịch sử đã bán; customer_favourite_line giữ cấu hình yêu thích theo tài khoản và tham chiếu menu, không chụp giá. ADR-145 giải thích khác biệt này. Với gộp kho, test liên kết khoản chi và sổ lượng kiểm quan hệ mới cùng trigger; thêm một id mà bỏ qua khóa ghép có thể làm hai phía lệch nhau.

## Tài khoản khách có nhóm riêng

Hình: S3o đặt customer_account ở giữa các bảng mật khẩu, phiên đăng nhập, đặt lại mật khẩu, định danh Google và xác nhận email. customer_google_identity giữ google_sub_code để nhận diện phía Google; pending_email nằm trên tài khoản. Không có cạnh tới person vì migration không có khóa ngoại ấy. Khách và người làm không được trộn lại chỉ vì cả hai đều đăng nhập.

Nguồn cho ba phần tài khoản khách, Google và xác nhận Gmail nằm ở ba bài lược đồ tương ứng. Khi đọc các bản ghi phiên và xác nhận, hãy lần về customer_account của chúng; đừng tự thêm quan hệ với người trong quán để làm hình trông liền mạch.

## Tin nhắn và báo nghỉ nối theo hai cơ chế khác nhau

Hình: S3p nối station_message tới người gửi, người nhận nếu có, bàn nếu có và tin được trả lời. Cạnh tự nối station_message diễn tả trả lời một tin khác. leave_notice giữ người báo, ngày nghỉ, dấu xác nhận và dấu hủy. Những cạnh tới người cho biết ai tạo hoặc xử lý từng dấu.

Báo nghỉ có liên quan tới chấm công, nhưng leave_notice không nối attendance_day bằng một khóa ngoại trực tiếp. Phần phối hợp dùng trigger và khóa chung trong migration báo nghỉ, theo I-038 và I-039. Quan hệ nghiệp vụ không mặc nhiên trở thành cạnh khóa ngoại trong ER.

## Yêu thích là cấu hình để dùng lại

Hình: S3q nối customer_account tới customer_favourite_set và customer_favourite_line; mỗi dòng có các customer_favourite_line_option. Bộ gom các dòng, dòng tham chiếu món hoặc combo, lựa chọn nối về menu_option. Các khóa có customer_account_id giữ quan hệ cùng khách. Quan hệ cha con của dòng còn cần điều kiện cùng bộ và các trigger trong migration, nên một đường tự nối không kể hết luật.

Điểm dễ nhầm là tự thêm cột giá chụp cho yêu thích để giống đơn bán. Mục đích hai bên khác nhau. Hãy đọc quyết định và lát yêu thích trước khi đề xuất thay đổi, thay vì lấy sự giống nhau của tên cột làm lý do thiết kế.

## Các bảng nhỏ không nhất thiết nối với nhau

Hình: S3r đặt daily_minimum và workers_present_declaration cạnh model_call. Hai bảng đầu giữ số khai theo ngày cùng dấu người. model_call đứng riêng, giữ nhà cung cấp, model, phần giữ chỗ, token và chi phí đã chốt. Việc nằm chung một hình chỉ giúp học các bảng bổ sung nhỏ; không có khóa ngoại từ sổ gọi model tới hai sổ khai ngày.

I-040 là bất biến của sổ gọi model. Đơn vị chi phí của sổ này được bài lược đồ riêng giải thích; không đổi hậu tố hoặc đơn vị sang vnd chỉ để giống bảng tiền bán hàng. Phần giữ chỗ và phần đã chốt cũng cần được phân biệt khi đọc một lần gọi.

Hình: S3s có order_intake_pause và shop_blind_spell. Bảng đầu giữ khoảng tạm dừng cùng người bật, tắt. Bảng sau giữ khoảng quán không nhìn được hệ thống, cùng dấu khai và người mở lại. Các mốc đầu, cuối giúp giữ lịch sử từng khoảng; các cạnh người mang vai riêng, không gộp thành một trạng thái chung.

Hai bảng khoảng này được giải thích trong lát người và vết cùng migration khoảng chặn. Yêu cầu liên quan là YC-34. Khi cần hiểu tác động lên nhận đơn, phải theo yêu cầu và thiết kế ấy, không suy thêm từ tên bảng.

## Tự kiểm và gợi ý

Một lát mới nhất thiết phải có bảng mới không? Không. Yêu cầu có nguồn và schema hiện hành sẽ cho biết cần đối tượng, quan hệ hay chỉ đường đọc mới.

Có nên nối customer_account tới person cho tiện không? Không. Migration không có khóa ngoại ấy; đó là hai nhóm tài khoản khác nhau.

leave_notice phối hợp attendance_day bằng gì? Bằng trigger và khóa chung, không phải khóa ngoại trực tiếp.

Cạnh cha con của yêu thích đã diễn hết luật cùng khách, cùng bộ chưa? Chưa. Cần đọc khóa ghép và trigger của migration.

Có nên đổi chi phí model sang vnd không? Không. Lát sổ gọi model sở hữu cách biểu diễn riêng và bài học phải giữ đúng nghĩa đó.

Hai loại khoảng ngừng nằm ở đâu? order_intake_pause giữ tạm dừng; shop_blind_spell giữ khoảng quán không nhìn được hệ thống, mỗi bảng có mốc và dấu người riêng.

## Tóm tắt năm ý cần nhớ

Thứ nhất, mở rộng bắt đầu từ yêu cầu được duyệt và toàn dãy schema hiện hành.

Thứ hai, chọn thêm bảng, quan hệ hay đường đọc theo mục đích dữ liệu.

Thứ ba, tài khoản khách tách khỏi person, còn yêu thích tách khỏi lịch sử đã bán.

Thứ tư, ER không thay các khóa ghép, trigger và khóa phối hợp giữa thao tác.

Thứ năm, bảng đứng riêng hoặc có đơn vị riêng vẫn cần được giữ đúng như owner đã thiết kế.

## Nguồn đối chiếu

`docs/private/db/cac-buoc-thiet-ke-db.md` (dòng 1878–2174), `docs/decisions.md`, `quality/invariants.md`, `docs/product/1-system-design/04-yeu-cau-du-lieu.md`, `docs/product/2-db/06-luoc-do-nguoi-va-vet.md`, `docs/product/2-db/20-luoc-do-ban-combo.md`, `docs/product/2-db/21-luoc-do-so-toi-thieu.md`, `docs/product/2-db/22-luoc-do-so-nguoi-dang-lam.md`, `docs/product/2-db/23-luoc-do-tai-khoan-khach.md`, `docs/product/2-db/24-luoc-do-khach-google.md`, `docs/product/2-db/25-luoc-do-xac-nhan-gmail.md`, `docs/product/2-db/26-luoc-do-hop-tin.md`, `docs/product/2-db/27-luoc-do-bao-nghi.md`, `docs/product/2-db/28-luoc-do-so-goi-model.md`, `docs/product/2-db/29-luoc-do-yeu-thich.md`, `docs/product/2-db/30-luoc-do-gop-kho-khoan-chi.md`.

`db/migrations/`, `db/migrations/20261001140000_khoang_chan_tao_don.up.sql`, `db/migrations/20261104120000_bao_nghi.up.sql`, `db/migrations/20261121090000_yeu_thich.up.sql`, `db/tests/kc02_supply_expense_link.sql`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`, `hinh/01-s3o-tai-khoan-khach.png`, `hinh/02-s3p-hop-tin-bao-nghi.png`, `hinh/03-s3q-yeu-thich.png`, `hinh/04-s3r-so-khai-va-model.png`, `hinh/05-s3s-ngung-nhan-don.png`
