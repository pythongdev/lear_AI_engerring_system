# Mở rộng mà không viết lại lịch sử

Đọc toàn dãy schema hiện hành trước khi chọn thêm bảng, cột hay quan hệ.

**Cần đạt.** Cho schema đáp ứng đầu vào mới mà không viết lại lịch sử thiết kế hoặc sửa
migration cũ đã commit.

**Đầu vào.** Yêu cầu đã được owner cập nhật, thiết kế được duyệt và schema hiện hành.
Một tính năng mới không tự cho phép đoán thêm luật.

**Đầu ra.** Các lát [20 bán combo](../../../product/2-db/20-luoc-do-ban-combo.md), [21 số
tối thiểu](../../../product/2-db/21-luoc-do-so-toi-thieu.md), [22 số người đang
làm](../../../product/2-db/22-luoc-do-so-nguoi-dang-lam.md), [23 tài khoản
khách](../../../product/2-db/23-luoc-do-tai-khoan-khach.md), [24
Google](../../../product/2-db/24-luoc-do-khach-google.md), [25 xác nhận
Gmail](../../../product/2-db/25-luoc-do-xac-nhan-gmail.md), [26 hộp
tin](../../../product/2-db/26-luoc-do-hop-tin.md), [27 báo
nghỉ](../../../product/2-db/27-luoc-do-bao-nghi.md), [28 sổ gọi
model](../../../product/2-db/28-luoc-do-so-goi-model.md), [29 yêu
thích](../../../product/2-db/29-luoc-do-yeu-thich.md) và [30 gộp kho vào khoản
chi](../../../product/2-db/30-luoc-do-gop-kho-khoan-chi.md), mỗi lát dẫn tới migration và
bằng chứng liên quan.

**Thứ tự.** Có lát thêm bảng riêng, có lát nối hai nhóm cũ, có lát chỉ siết quyền hoặc
thêm chỉ mục. Cần xem toàn dãy hiện hành trước khi chọn cách mở rộng, để không khôi phục
một giả định đã bị migration sau thay thế.

**Ví dụ thật.** Tài khoản khách dùng các bảng `customer_*`; yêu thích dùng
`customer_favourite_*` để tham chiếu menu. So hình cột của chúng với bản chụp trên
`order_line` cho thấy hai mục đích lưu dữ liệu khác nhau. Lý do đã được quyết ở
**ADR-145** trong [sổ quyết định](../../../decisions.md), không được tự coi mọi tham chiếu
món đều cần một cột giá chụp. Với gộp kho, test
[kc02_supply_expense_link.sql](../../../../db/tests/kc02_supply_expense_link.sql) kiểm quan
hệ mới và các trigger của nó.

**Nếu làm sai.** Tái dùng một bảng chỉ vì trông giống có thể trộn tài khoản người làm
với khách, hoặc trộn cấu hình yêu thích với lịch sử đã bán. Thêm liên kết khoản chi mà
không xét khóa ghép có thể làm hai phía lệch nhau.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/29-luoc-do-yeu-thich.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1878–1919.

## Tự kiểm và gợi ý

Lát mới của bạn bổ sung một đối tượng thật, một quan hệ mới, hay chỉ một đường đọc? Bằng chứng nào khiến bạn chọn thêm bảng thay vì thêm cột hoặc dùng lại bảng đã có?

**Gợi ý trả lời.** Chọn từ yêu cầu đã có nguồn và schema hiện hành: có thể cần đối tượng, quan hệ hay chỉ đường đọc mới. Ví dụ đơn giữ lịch sử lần bán, còn yêu thích là cấu hình tham chiếu menu theo ADR-145; cùng tham chiếu món chưa đủ lý do dùng cùng hình bảng.
