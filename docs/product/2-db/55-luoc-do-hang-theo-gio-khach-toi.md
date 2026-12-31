# Lược đồ hàng chờ theo giờ khách tới

VDB-07 · thi công theo ADR-188 điểm 3 (2026-12-29, Claude Code). Lời quán: `master_plan/shop-facts.md` §6.24. Tên và kiểu do
[migration](../../../db/migrations/20261229160000_hang_theo_gio_khach_toi.up.sql) sở hữu.

## Ý định

Không thêm bảng hay cột. Bước này đổi cách xếp, không cất gì mới.

`table_session_arrived_at` là chỗ duy nhất định nghĩa *giờ khách tới* của một phiên bàn: giờ tạo sớm nhất của đơn chưa huỷ, kể cả lượt quầy chưa
duyệt. Phiên chưa có đơn thì rỗng. Đơn ngoài bàn không có phiên, giờ khách tới của nó là giờ đặt. Từ VDB-13 (2026-12-31), lượt chuyển từ đơn đặt trước cùng ngày bán
tính theo giờ đặt của đơn ấy ([lược đồ chuyển vào bàn](67-luoc-do-vao-ban.md)).

`sales_order_arrived_at` là giờ khách tới dùng để xếp hàng: cùng phép ấy, nhưng chỉ kể đơn cùng ngày bán (giờ Việt Nam) với đơn đang xếp. Bàn bỏ
quên từ hôm trước vẫn nhận đơn mới vào phiên cũ, nên nếu lấy giờ của cả phiên thì khách mới ngồi vào đứng trước cả quán. Giờ của cả phiên vẫn
cần cho báo đỏ bàn bỏ quên, vì vậy có hai hàm *(suy ra của Claude từ §6.24, người duyệt VDB-07 tìm ra 2026-12-29)*.

`sales_order_queue_key` vẫn là chỗ duy nhất định nghĩa thứ tự hàng (ADR-158 điểm 3). Khoá so lần lượt: đơn gấp trước đơn thường; giữa đơn gấp thì ai
được bấm trước đứng trước, như cũ; giữa đơn thường thì giờ khách tới, rồi giờ gửi, rồi mã đơn. Vì kiểu ghép thêm một ô ở giữa, bước xuôi dựng lại
kiểu và hàm thay vì sửa tại chỗ.

Huỷ lượt đầu của một bàn thì giờ khách tới lùi về lượt còn lại sớm nhất, vì đơn huỷ không tính.

## Quyền, đường lùi

Vai ghi gọi được cả ba hàm; không đổi quyền bảng nào. Lùi trả lại đúng kiểu và hàm của bước 60, không từ chối, vì không có dữ liệu nào để mất.

`db/tests/vdb07_queue_by_arrival.sql` giữ thứ tự, ca trùng mốc, đơn gấp, ca huỷ lượt đầu và ca bàn bỏ quên; `db/tests/t446_order_urgency_queue_key.sql` giữ phần đơn gấp.
