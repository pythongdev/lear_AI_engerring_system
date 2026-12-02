# P2A — Hai lượt mở rộng quản trị

Mỗi lát quản trị chỉ dựng phần đã đủ đầu vào và dùng lại quy ước, người, vết.

**Cần đạt.** Dựng từng lát admin đã đủ đầu vào, dùng lại quy ước và người, không biến
phần chưa rõ thành cột mặc định có vẻ hợp lý.

**Đầu vào.** [Kế hoạch
admin](../../../../master_plan/AD_DB_master_plan_banh_cuon_ba_thanh.md), yêu cầu pha 1 được
bổ sung, cùng quy ước và cơ chế người, vết của pha 2.

**Đầu ra.** Các file lược đồ từ [12 nguyên
liệu](../../../product/2-db/12-luoc-do-nguyen-lieu.md), [13 chấm
công](../../../product/2-db/13-luoc-do-cham-cong.md), [14 khoản của
người](../../../product/2-db/14-luoc-do-khoan-cua-nguoi.md), [15 khoản
chi](../../../product/2-db/15-luoc-do-khoan-chi.md), [16 giao
việc](../../../product/2-db/16-luoc-do-giao-viec.md), [17 đào
tạo](../../../product/2-db/17-luoc-do-dao-tao.md), [18 danh mục và
combo](../../../product/2-db/18-luoc-do-danh-muc-combo.md), tới [19 tài
khoản](../../../product/2-db/19-luoc-do-tai-khoan.md). Cổng và bộ đối chiếu được mở rộng
tại hai file chung, không mở một cổng riêng không liên hệ với phần bán hàng.

**Thứ tự.** Lượt đầu P2A-01 làm yêu cầu trước P2A-02 đến P2A-05; P2A-06 làm mồi, P2A-07
đối chiếu, P2A-08 chấm cổng, P2A-09 rà ranh giới. Lượt hai P2A-10 làm yêu cầu rồi có
P2A-11 giao việc, P2A-12 đào tạo, P2A-13 danh mục và combo; P2A-14 theo thiết kế tài
khoản được duyệt riêng. P2A-15 ghép đối chiếu và cổng, P2A-16 rà lại. Cột phụ thuộc
trong kế hoạch còn chỉ rõ các điều kiện riêng; riêng vế hướng dẫn của P2A-12 cần P2A-11.
Không lấy số bước làm lời khẳng định tất cả đã chạy nối đuôi nhau.

**Ví dụ thật.** `supply_day_entry` trỏ `person`, không dựng một loại người nhập kho
khác. Test
[i025_supply_numbers_entered_by_a_person.sql](../../../../db/tests/i025_supply_numbers_entered_by_a_person.sql)
kiểm dấu người; ý nghĩa luật ở **I-025**, xem [bất
biến](../../../../quality/invariants.md). Hai scenario admin ở
[s4_ngay_quan_tri.sql](../../../../db/scenario/s4_ngay_quan_tri.sql) và
[s5_ngay_quan_tri_luot_hai.sql](../../../../db/scenario/s5_ngay_quan_tri_luot_hai.sql).

**Nếu làm sai.** Dựng sẵn kỳ lương hoặc công thức chưa có đầu vào sẽ biến một suy đoán
của người viết schema thành dữ liệu mà pha sau tưởng đã được chốt.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/12-luoc-do-nguyen-lieu.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1470–1511.

## Tự kiểm và gợi ý

Mỗi cột admin của bạn đang trả lời yêu cầu nào? Phần chưa có câu trả lời có thật sự cần chỗ cất ngay hay đang được tự thiết kế hộ?

**Gợi ý trả lời.** Mỗi cột phải trả lời yêu cầu đã có nguồn; không dựng sẵn kỳ lương hay công thức chưa được quyết. Ví dụ phụ thuộc đã có là P2A-12 cần P2A-11 cho vế hướng dẫn gắn việc; không suy thứ tự chỉ từ mã bước.
