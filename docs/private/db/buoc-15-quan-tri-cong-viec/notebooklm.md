# Bước 15 — Quản trị: công việc, menu và tài khoản

Bước trước theo các sổ ngày và khoản của người. Ta tiếp tục lane quản trị bằng việc giao, hướng dẫn, đào tạo, danh mục combo và tài khoản người làm. Các lát này cũng dùng lại người và lịch sử; bước mười sáu sẽ chỉ cách những phần bổ sung sau nối vào nền ấy.

## Nội dung việc khác lần đánh dấu

assigned_task giữ việc được giao và người nhận. assigned_task_mark giữ từng lần đánh dấu gắn vào việc ấy. Tách hai bảng giúp đọc nội dung công việc riêng với các lần ghi dấu, thay vì để một dòng vừa đóng vai nhiệm vụ vừa đóng vai lịch sử.

Hình: Hình tổng nối assigned_task với assigned_task_mark và assigned_task_guide. person nối tới người nhận, người ghi và training_record; account có thể gắn person, rồi nối login_session và ca counter_duty. Ở một cụm khác, menu_combo đi qua menu_combo_item tới menu_item. Các cụm cho thấy ba đường quan hệ thực: theo việc, theo tài khoản và theo cấu tạo combo, không ép chúng thành một chuỗi nghiệp vụ duy nhất.

Hình: S3k cho thấy assigned_task nối nhiều assigned_task_mark qua assigned_task_id. Những đường tới person mang nghĩa người tạo, người nhận, người ghi dấu hoặc người ẩn. due_at là mốc hạn có trong schema tại nền bài. Khi đọc, hãy giữ tên vai trò của từng cạnh để không nhầm người nhận việc với người đánh dấu.

## Hướng dẫn gắn việc, đào tạo gắn người

Hình: S3l có hai nhánh. assigned_task_guide nối về assigned_task bằng assigned_task_id, giữ loại hướng dẫn, nội dung và mã tệp. training_record nối người được đào tạo qua trainee_person_id, giữ nhận xét và mã đánh giá. Cả hai nhánh có người ghi cùng dấu ẩn của chính nó.

Như vậy, tài liệu hướng dẫn cho một việc và một lần ghi nhận đào tạo không có cùng đích tham chiếu. Đây cũng là lý do phần hướng dẫn của lát đào tạo cần lát giao việc đã có trước theo kế hoạch. Không cần dựng một loại người riêng cho mỗi nhánh; chúng cùng dùng person nhưng khác vai.

## Danh mục và cấu tạo combo

Hình: S3m nối menu_item với menu_category qua menu_item_category. menu_combo có các menu_combo_item, mỗi dòng nối tới một menu_item cùng số lượng. menu_combo_item_option_surcharge nối thành phần combo với menu_option để giữ phụ thu riêng. person xuất hiện ở các dấu người liên quan. Khi sang bán combo, các dòng order_line có quan hệ cha con để giữ cấu trúc lần bán.

Phần phụ thu riêng và quan hệ cha con của order_line đến từ lát bán combo được bổ sung sau. menu_combo_item.retired_at lại đến từ migration cập nhật combo. Khi có dấu ngừng dòng thành phần, unique index có điều kiện chỉ áp cho tập dòng đang dùng theo điều kiện của nó. Không được vẽ thành UK vô điều kiện rồi hiểu rằng mọi dòng lịch sử đều bị buộc duy nhất như nhau.

Nhìn các bảng nối sẽ dễ phân biệt ba câu hỏi: món thuộc danh mục nào, combo gồm những món nào và một lựa chọn có phụ thu riêng nào trong thành phần combo. Những câu hỏi ấy có chỗ cất riêng, không nên ép vào một trường mô tả chung.

## Tài khoản không đồng nghĩa với người đã được gắn

Hình: S3n đi từ account tới account_password, login_session và password_reset. account có thể gắn person theo trạng thái và điều kiện đã được duyệt. login_session còn có thể gắn counter_duty để nối phiên đăng nhập với ca đứng quầy. Nhờ tách các bản ghi, ta phân biệt tài khoản, mật khẩu, phiên đăng nhập và việc đặt lại mật khẩu.

Có khóa ngoại person_id không chứng minh tài khoản luôn đã gắn người. Cần đọc hình trạng thái cùng điều kiện gắn trong bài lược đồ tài khoản và I-033. Đây là thiết kế tài khoản được duyệt riêng, không phải quyền để tự đặt thêm trạng thái.

Mật khẩu và mã phiên được mô tả qua bản băm. Bản băm mã phiên dùng bytea, còn bản băm mật khẩu dùng text. Hai loại dữ liệu này không được hiểu như cùng một trường chỉ vì đều giúp xác thực.

## Tự kiểm và gợi ý

Bảng nào giữ dấu gắn với việc đã giao? assigned_task_mark nối tới assigned_task qua assigned_task_id và giữ người ghi dấu.

Hướng dẫn và ghi nhận đào tạo khác nhau ở đích nào? Hướng dẫn nối việc; training_record nối người được đào tạo. Mỗi nhánh giữ người ghi và dấu ẩn riêng.

Có nên gọi chỉ mục của thành phần combo là UK vô điều kiện không? Không. retired_at được thêm sau và chỉ mục chỉ áp theo điều kiện của nó.

Khóa ngoại person_id đã đủ kết luận tài khoản luôn gắn người chưa? Chưa. Phải xét trạng thái cùng điều kiện gắn; đồng thời phân biệt bản băm phiên với bản băm mật khẩu.

## Tóm tắt năm ý cần nhớ

Thứ nhất, việc giao và từng lần đánh dấu nằm ở hai bảng liên quan.

Thứ hai, hướng dẫn gắn việc còn ghi nhận đào tạo gắn người.

Thứ ba, danh mục, cấu tạo combo và phụ thu riêng có các bảng nối khác nhau.

Thứ tư, dấu ngừng và unique index có điều kiện phải được đọc theo migration bổ sung.

Thứ năm, tài khoản, người, phiên đăng nhập và ca đứng quầy cần được phân biệt rõ.

## Nguồn đối chiếu

`docs/private/db/cac-buoc-thiet-ke-db.md` (dòng 1663–1877), `docs/product/2-db/16-luoc-do-giao-viec.md`, `docs/product/2-db/17-luoc-do-dao-tao.md`, `docs/product/2-db/18-luoc-do-danh-muc-combo.md`, `docs/product/2-db/19-luoc-do-tai-khoan.md`, `docs/product/2-db/20-luoc-do-ban-combo.md`, `quality/invariants.md`, `db/migrations/`, `db/migrations/20261124100000_combo_cap_nhat.up.sql`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`, `hinh/01-s3k-giao-viec.png`, `hinh/02-s3l-dao-tao.png`, `hinh/03-s3m-danh-muc-combo.png`, `hinh/04-s3n-tai-khoan.png`
