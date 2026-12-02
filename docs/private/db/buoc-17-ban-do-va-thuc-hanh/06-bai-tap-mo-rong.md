# Bài tập 4–6 — Mục đích dữ liệu và hồ sơ đổi

Ba bài cuối yêu cầu chọn cách lưu theo mục đích và giữ đúng ranh giới giao dịch.

So `customer_favourite_line` với `order_line`: cả hai đều chỉ món, nhưng chỉ một bên có
các cột chụp giá. Hãy tìm quyết định giải thích khác biệt trước khi đề xuất thêm cột cho
đồng bộ hình dạng.

**Gợi ý đáp án.** Đọc [lát yêu thích](../../../product/2-db/29-luoc-do-yeu-thich.md) và
**ADR-145** trong [sổ quyết định](../../../decisions.md), rồi so [migration yêu
thích](../../../../db/migrations/20261121090000_yeu_thich.up.sql) với [migration
menu](../../../../db/migrations/20260927140000_menu_gia.up.sql). Mục đích dữ liệu quyết
định cần chụp hay tham chiếu; sự giống nhau của tên cột món không đủ để chọn.

### Bài 5. Đổi tên một khoản con đang nối sổ lượng

Bạn định sửa tên ở một bảng rồi `COMMIT`, sau đó mới sửa bảng bên kia. Hãy tìm nơi khiến
cách ghi ấy có thể bị từ chối, và phác giao dịch phù hợp mà không phát minh thêm luật
đổi tên.

**Gợi ý đáp án.** Xem `expense_item_supply_name_match_check` và constraint trigger hoãn
trong [migration gộp
kho](../../../../db/migrations/20261122120000_gop_kho_khoan_chi.up.sql). Đọc [lát
30](../../../product/2-db/30-luoc-do-gop-kho-khoan-chi.md) cùng [test gộp
kho](../../../../db/tests/kc02_supply_expense_link.sql). Điều cần học là hai thay đổi phải
được xét trong ranh giới giao dịch mà thiết kế nguồn nêu.

### Bài 6. Tự chuẩn bị hồ sơ cho một bảng mới

Chọn một nhu cầu học giả định nhưng chưa viết migration. Ghi nguồn cần hỏi, phép đọc
mong muốn, trạng thái sai cần chặn, khóa và mốc dự kiến, ranh giới giao dịch, cách lùi
không mất dữ liệu, cùng các test và query cần có. Đánh dấu rõ phần chưa có nguồn để
người quyết định xem.

**Gợi ý đáp án.** Hồ sơ đủ để thảo luận khi đi hết [S8](../buoc-17-ban-do-va-thuc-hanh/03-cong-them-bang.md) mà không lấp chỗ chưa có luật bằng
một cột mặc định. Dùng [quy ước dữ liệu](../../../product/2-db/01-quy-uoc-du-lieu.md), [quy
ước code](../../../product/2-db/10-quy-uoc-code.md), [sổ
migration](../../../product/2-db/07-thu-tu-migration.md) và [cổng pha
2](../../../product/2-db/11-cong-chat-luong-pha-2.md) để tự chấm. Bài tập dừng ở đề xuất;
việc thay schema thật cần một task và thiết kế được duyệt.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/30-luoc-do-gop-kho-khoan-chi.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 2531–2569.

## Tự kiểm và gợi ý

Hồ sơ đề xuất đủ để học có phải quyền sửa schema thật không?

**Gợi ý trả lời.** Không. Cần đánh dấu phần thiếu nguồn và chuyển người quyết định xem; task thay đổi schema vẫn cần thiết kế được duyệt.
