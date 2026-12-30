# Lược đồ vết gắn nhóm lựa chọn và trạm

SMN-01 · thi công theo ADR-190 điểm 2 (2026-12-29, Claude Code). Tên và kiểu do
[migration](../../../db/migrations/20261230090000_vet_gan_nhom_tram.up.sql) sở hữu.

## Ý định

Không thêm bảng hay cột. Hai bảng nối `menu_item_option_group` (món mang nhóm lựa chọn nào) và `menu_component_station` (thành phần xuống trạm nào)
trước đây chỉ được ghi lúc dựng dữ liệu, nên chưa có vết thêm dòng con; ADR-130 đã gác việc gắn nhóm lại vì lý do ấy. Nay chủ quán gắn thêm được từ
trang của mình, và mỗi lần gắn là một lần sửa của món hay của thành phần (`I-018`).

Bước này nối hai bảng vào `record_revision_capture_added_line`, cùng khuôn với thành phần của món: bản trước và bản sau nằm trên bản ghi cha, kèm lý do
và người gắn. Gắn cùng giao dịch tạo món hay tạo thành phần là nội dung lúc tạo, không sinh vết. Gắn vào thứ đã có mà không khai lý do thì database từ chối.

## Quyền, đường lùi, phép kiểm

Không đổi quyền bảng nào. Lùi từ chối khi đã có vết gắn nhóm hay trạm; chưa có thì gỡ hai trigger và trả lại thân hàm của bước 20261012120000.

`db/tests/i018_option_group_station_added_leaves_trail.sql` giữ ba ca trên. Câu `I-004/8` tìm thành phần của món đang bán mà chưa có trạm.
