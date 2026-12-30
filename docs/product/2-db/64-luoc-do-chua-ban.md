# Lược đồ món, combo chưa bán lần nào

SMN-14 · thi công theo ADR-190 điểm 8 (2026-12-30, Claude Code). Tên và kiểu do
[migration](../../../db/migrations/20261230140000_chua_ban.up.sql) sở hữu.

## Ý định

Không có trạng thái thứ ba. `menu_item` và `menu_combo` mỗi bảng thêm một cột `first_sold_at`; trống nghĩa là chưa bán lần nào. Khi ấy món phải đang ngừng, combo phải đang ẩn, do
`menu_item_never_sold_is_discontinued_check` và `menu_combo_never_sold_is_hidden_check` giữ. Nhờ vậy mọi chỗ đang chặn món ngừng, combo ẩn chạy đúng mà không phải sửa.

Mốc do trigger quyết: lệnh sửa có ghi thẳng cột cũng không ăn. Lần đầu món hết ngừng hay combo hết ẩn thì đặt; đã đặt thì không đổi và không xoá được, kể cả bằng tay. Nơi nào chèn thẳng một món đang bán
(menu mồi, dữ liệu thử) thì mốc bằng lúc tạo.

## Dữ liệu đang có

Mọi món và combo có từ trước nhận mốc bằng lúc tạo, kể cả món đang ngừng và combo đang ẩn: chúng đã từng bán, nên giữ nguyên trạng thái và không rơi vào *Chưa bán*. Việc điền này của migration không để vết sửa.

## Đường lùi, phép kiểm

Lùi bỏ hai cột. Còn món hay combo chưa bán lần nào thì từ chối lùi, vì lùi xong chúng lẫn vào *Ngừng bán*, *Đã ẩn* và không phân biệt lại được.
`db/tests/i032_never_sold.sql`, câu `I-032/9`, `be/internal/menu/smn14_test.go` và `be/internal/combo/smn14_test.go` giữ các vế trên.
