# Bước 14 — Quản trị: sổ lượng, người và khoản chi

Bước mười ba đã chỉ cách ghép và nghiệm thu các lát bán hàng. Lane quản trị dùng lại cách làm đó, cùng quy ước, danh sách người và cơ chế vết. Ta dành bước này cho sổ lượng, chấm công, khoản của người và khoản chi; bước mười lăm tiếp tục với công việc, menu và tài khoản để không dồn tám ER vào một lần nghe.

## Chỉ dựng phần đã đủ đề bài

Lane P2A đọc kế hoạch quản trị, yêu cầu pha một đã bổ sung và nền dữ liệu của pha hai. Các đầu ra đi từ lược đồ nguyên liệu, chấm công, khoản của người, khoản chi đến giao việc, đào tạo, danh mục combo và tài khoản. Bộ đối chiếu cùng cổng được mở rộng ở các file chung, không mở một cổng quản trị tách rời bán hàng.

Lượt đầu, P2A-01 làm yêu cầu trước các lát P2A-02 đến P2A-05. Sau đó P2A-06 làm mồi, P2A-07 làm đối chiếu, P2A-08 chấm cổng và P2A-09 rà ranh giới. Lượt hai bắt đầu bằng yêu cầu P2A-10, rồi có giao việc P2A-11, đào tạo P2A-12 và danh mục combo P2A-13. Tài khoản P2A-14 theo thiết kế được duyệt riêng. P2A-15 ghép đối chiếu với cổng, P2A-16 rà lại.

Các số bước không nói rằng tất cả chạy nối đuôi. Cột phụ thuộc của kế hoạch giữ điều kiện riêng; chẳng hạn phần hướng dẫn của đào tạo cần lát giao việc. Mỗi cột phải trả lời yêu cầu đã có nguồn. Tự dựng kỳ lương hoặc công thức chưa được quyết sẽ biến suy đoán thành dữ liệu mà pha sau tưởng đã chốt.

Hình: Hình tổng có hai đường đọc. Đường quy trình dẫn từ yêu cầu quản trị qua các lát đã đủ đầu vào tới mồi, đối chiếu, cổng và rà ranh giới. Đường dữ liệu nối supply_item với supply_day_entry, đồng thời nối expense_category qua expense_item tới supply_item và expense. person nối tới người ghi sổ lượng và khoản chi. Phần nối dữ liệu cho thấy các lát dùng lại danh mục và người, không chỉ đứng cạnh nhau trong danh sách.

## Sổ lượng ghi điều người đã nhập

Hình: S3g nối supply_item với supply_day_entry. Danh mục cho biết đang nói đến thứ nào; từng dòng ngày giữ ngày, loại số và lượng được nhập. person nối vào dòng ngày để nhận diện người nhập. Dấu ngừng dùng trên danh mục là phần bổ sung về sau của lát gộp kho, nên phải đọc cùng migration sau chứ không chỉ giới hạn lịch sử của bài nguyên liệu đầu tiên.

Không suy con số nguyên liệu từ đơn bán thay cho số người nhập. Test của I-025 kiểm dấu người trên supply_day_entry; cùng person được dùng lại, không tạo một loại “người nhập kho” riêng. Hai scenario ngày quản trị của hai lượt mở rộng đưa các lát vào chuỗi kiểm chung.

## Một người có thể xuất hiện với nhiều vai

Hình: S3h đặt attendance_day ở giữa ba liên hệ tới person. worker_person_id là người được chấm công, person_id là người ghi ô, còn cancelled_by_person_id là người hủy khi có dấu hủy. work_date nói ngày được chấm, khác created_at là lúc ghi vào máy. Ba đường cùng tới person không có nghĩa ba vai phải được gộp làm một.

Hình: S3i có staff_advance và holiday_bonus. Cả hai nối người nhận qua worker_person_id và người ghi qua person_id. Riêng staff_advance có approver_person_id để giữ người duyệt. Nhờ tách các vai này, khi đọc khoản của một người, ta vẫn biết ai ghi và ai duyệt thay vì chỉ thấy một id người chung chung.

## Khoản chi nối với sổ lượng

Hình: S3j đi từ expense_category tới expense_item và expense. Khoản chi có thể nối đúng khoản con bằng cặp id khoản con cùng id loại. Khi theo dõi lượng, expense_item còn nối supply_item, và cờ tracks_supply được giữ cùng loại. person nhận diện người ghi khoản chi. Đường nối giúp tìm đúng thứ trong sổ lượng, nhưng chưa diễn hết điều kiện đồng bộ tên và dấu ngừng.

expense_item được thêm sau hai bảng khoản chi đầu tiên. Liên kết tới supply_item, cờ tracks_supply và received_date đến từ migration gộp kho. Các constraint trigger hoãn kiểm tên và dấu ngừng phải được đọc cùng ER để biết những phần nào cần ghi trong cùng giao dịch. Một đường vẽ không thay được khóa ghép hoặc trigger ấy.

Nguồn dẫn các luật I-025, I-026, I-029 và quyết định ADR-147 cho phần nối khoản chi với sổ lượng. Bài học giữ đúng đường dẫn nguồn và dùng owner hiện hành khi tra điều kiện cụ thể; không tự mở thêm luật từ hình.

## Tự kiểm và gợi ý

Một cột quản trị mới đang trả lời yêu cầu nào? Nếu chưa chỉ được nguồn, đừng dựng sẵn công thức hoặc kỳ lương để quyết hộ. Phụ thuộc hướng dẫn vào việc giao là một ví dụ đã có nguồn.

Dấu ngừng dùng ở supply_item có từ lát đầu không? Không. Đó là bổ sung của lát gộp kho; đọc migration sau cùng.

worker_person_id và person_id có cùng nghĩa không? Không. Một cột là người được chấm, một cột là người ghi; người hủy lại có cột riêng.

Bảng nào giữ người duyệt khoản? staff_advance có approver_person_id; hình holiday_bonus giữ người nhận và người ghi.

ER đã nói hết điều kiện đồng bộ tên, dấu ngừng chưa? Chưa. Cần đọc khóa ghép cùng constraint trigger hoãn trong migration gộp kho.

## Tóm tắt năm ý cần nhớ

Thứ nhất, quản trị dùng lại quy ước, person, cơ chế vết và cổng chung.

Thứ hai, yêu cầu có nguồn phải đi trước cột và công thức.

Thứ ba, sổ lượng giữ con số cùng người nhập theo ngày, không tự suy từ đơn bán.

Thứ tư, người nhận, người ghi, người duyệt và người hủy có vai trò riêng.

Thứ năm, phần nối khoản chi với sổ lượng cần đọc cả migration bổ sung và kiểm hoãn.

## Nguồn đối chiếu

`docs/private/db/cac-buoc-thiet-ke-db.md` (dòng 1470–1662), `master_plan/AD_DB_master_plan_banh_cuon_ba_thanh.md`, `quality/invariants.md`, `docs/decisions.md`, `docs/product/2-db/12-luoc-do-nguyen-lieu.md`, `docs/product/2-db/13-luoc-do-cham-cong.md`, `docs/product/2-db/14-luoc-do-khoan-cua-nguoi.md`, `docs/product/2-db/15-luoc-do-khoan-chi.md`, `docs/product/2-db/16-luoc-do-giao-viec.md`, `docs/product/2-db/17-luoc-do-dao-tao.md`, `docs/product/2-db/18-luoc-do-danh-muc-combo.md`, `docs/product/2-db/19-luoc-do-tai-khoan.md`, `docs/product/2-db/30-luoc-do-gop-kho-khoan-chi.md`.

`db/migrations/`, `db/migrations/20261122120000_gop_kho_khoan_chi.up.sql`, `db/tests/i025_supply_numbers_entered_by_a_person.sql`, `db/scenario/s4_ngay_quan_tri.sql`, `db/scenario/s5_ngay_quan_tri_luot_hai.sql`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`, `hinh/01-s3g-so-nguyen-lieu.png`, `hinh/02-s3h-cham-cong.png`, `hinh/03-s3i-khoan-cua-nguoi.png`, `hinh/04-s3j-khoan-chi.png`
