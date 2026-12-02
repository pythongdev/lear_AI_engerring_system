# P2-05 — Tách hiện hành và lịch sử

Bản chụp giữ được tên, giá và cấu tạo đã dùng dù danh mục thay đổi.

**Cần đạt.** Biểu diễn danh mục, cấu tạo món, nhóm lựa chọn và dữ liệu chụp lại cho mỗi
dòng đơn, với nguồn của luật giá ở **I-009**, **I-010**, **I-011**, **I-013**, xem [bất
biến](../../../../quality/invariants.md).

**Đầu vào.** P2-03 và P2-12 theo kế hoạch; cấu trúc menu được đọc từ owner dữ kiện. Khi
thi công migration, file menu còn sửa `order_line` đã được migration lõi tạo trước; đó
là phụ thuộc vật lý, không sửa bảng kế hoạch [S1](../buoc-06-de-bai-va-phu-thuoc/02-phu-thuoc.md).

**Đầu ra.** [03-luoc-do-menu-gia.md](../../../product/2-db/03-luoc-do-menu-gia.md) và
[migration menu](../../../../db/migrations/20260927140000_menu_gia.up.sql).

**Thứ tự.** Chọn cách chụp trước khi viết bộ đối chiếu tiền, nếu không phép đọc lịch sử
có thể vô tình lấy dữ liệu danh mục hôm nay.

**Ví dụ thật.** Test
[i009_snapshot_survives_menu_change.sql](../../../../db/tests/i009_snapshot_survives_menu_change.sql)
đổi menu rồi đọc lại dòng cũ. `order_line_last_component_fkey` cùng hai khóa ngoại hoãn
trên `order_line_component` kiểm chuỗi bản chụp ở cuối giao dịch. Bài không chép giá
menu hay công thức giá của owner.

**Nếu làm sai.** Tham chiếu còn nguyên mà giá hoặc tên đọc ra đã đổi không phải là một
bản chụp. Chỉ lưu tổng cũng không đủ để đọc lại các thành phần.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/03-luoc-do-menu-gia.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 565–592.

## Tự kiểm và gợi ý

Sau khi menu đổi, trường nào của một dòng cũ được đọc trực tiếp từ bản chụp, và khóa nào phát hiện thiếu một thành phần?

**Gợi ý trả lời.** Đọc item_name, unit_price_vnd, priced_at và các bảng con đã chụp. order_line_last_component_fkey đòi vị trí cuối, cùng hai khóa hoãn trên order_line_component giữ chuỗi; chỉ tham chiếu hoặc chỉ tổng đều chưa đủ.
