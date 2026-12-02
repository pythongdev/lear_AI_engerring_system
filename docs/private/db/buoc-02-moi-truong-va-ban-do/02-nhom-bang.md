# Tìm bảng theo nhóm nghiệp vụ

Chọn nhóm bàn, menu, tiền, bếp hoặc người trước khi lần tới bảng cụ thể.

Đọc theo nhóm sẽ dễ hơn đọc mọi migration từ đầu. Bảng dưới đây nêu các bảng đáng xem
trước, không phải danh mục đầy đủ của schema.

| Nhóm | Bảng nên bắt đầu | Dữ liệu được giữ |
|---|---|---|
| Bàn và gọi món | `dining_table`, `table_session`, `table_session_member`, `sales_order`, `order_line`, `qr_code` | Bàn, lượt sử dụng bàn, lượt gọi và dòng món |
| Menu và lựa chọn | `menu_item`, `menu_component`, `menu_item_component`, `option_group`, `menu_option` | Món bán, thành phần của suất và lựa chọn |
| Menu và lựa chọn, phần nối | `menu_item_option_group`, `option_group_prerequisite` | Nhóm lựa chọn áp cho món và điều kiện của nhóm |
| Bản chụp lúc đặt | `order_line_component`, `order_line_option` | Thành phần, tên lựa chọn và phụ thu đã áp cho dòng món |
| Tiền | `bill`, `prepayment`, `prepayment_use`, `debt_collection`, `refund` | Hóa đơn, trả trước, dùng tiền trả trước, thu nợ và hoàn tiền |
| Két theo ngày | `opening_float`, `opening_float_line`, `cash_count`, `cash_count_line`, `reconciled_day` | Tiền đầu ngày, đếm két và dấu đối soát |
| Bếp | `menu_component_station`, `station_job`, `production_batch`, `production_batch_item`, `station_job_transfer`, `wrong_make_note` | Phân trạm, việc bếp, mẻ, phân bổ mẻ, chuyển chủ và ghi nhận làm sai |
| Người và lịch sử | `person`, `counter_duty`, `paper_ledger`, `record_revision` | Người, ca đứng quầy, sổ giấy và vết thay đổi |
| Nguyên liệu | `supply_item`, `supply_day_entry` | Danh mục nguyên liệu và số người nhập theo ngày |
| Chấm công, khoản của người | `attendance_day`, `staff_advance`, `holiday_bonus` | Ô chấm công, ứng tiền và thưởng lễ |
| Gián đoạn nhận đơn | `order_intake_pause`, `shop_blind_spell` | Khoảng dừng nhận đơn và khoảng quán không nhìn được hệ thống |

Lý do và ràng buộc từng nhóm nằm trong các tài liệu lược đồ ở
[docs/product/2-db/](../../../product/2-db/). Nguồn nhập môn ngày 2026-10-11 lưu ý mảng
admin khi ấy còn việc chưa dựng. Đây không phải kết luận về trạng thái hiện tại; hãy
kiểm migration trước khi cho rằng chức năng dự kiến đã có bảng.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/05-luoc-do-san-xuat.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [nhap-mon-database.md](../nhap-mon-database.md), dòng 70–92.

## Tự kiểm và gợi ý

Muốn tìm phần của một mẻ đã giao cho việc bếp nào, bắt đầu ở nhóm nào?

**Gợi ý trả lời.** Bắt đầu ở nhóm bếp, đặc biệt production_batch_item nối mẻ và việc bếp. Bản đồ này chỉ chọn bảng đáng đọc trước, không phải toàn schema.
