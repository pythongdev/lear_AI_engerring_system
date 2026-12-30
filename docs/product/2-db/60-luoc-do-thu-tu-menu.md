# Lược đồ thứ tự menu

SMN-12 · thi công theo ADR-190 điểm 6 (2026-12-30, Claude Code). Tên và kiểu do
[migration](../../../db/migrations/20261230100000_thu_tu_menu.up.sql) sở hữu.

## Ý định

`menu_category` và `menu_item_category` thêm `display_order`: số nhỏ đứng trước. Số chỉ để so với nhau, không phải *vị trí thứ mấy*, nên có chỗ trống là bình thường.
Cả hai lấy mặc định từ một dãy chung `menu_display_order_seq`. Vì dãy chỉ tăng, danh mục mới và món mới xếp luôn đứng cuối mà không phải đọc số lớn nhất,
kể cả khi hai người thêm cùng lúc. Món chuyển nhóm được trigger `menu_item_category_moved_goes_last_trg` cấp số kế tiếp, nên đứng cuối nhóm mới;
cửa chuyển món không ghi cột này, vì mỗi cột chỉ một cửa sửa.

Lưu thứ tự là **đổi chỗ các số đang có**, không đánh số lại. Danh mục đang ẩn không tham gia, nên hiện lại thì về đúng chỗ cũ. Dòng không đổi chỗ thì không có vết.
Khoá duy nhất hoãn được tới cuối câu, để một câu đổi chỗ nhiều dòng.

Món chưa xếp danh mục không có dòng ở `menu_item_category` nên không có chỗ giữ thứ tự: luôn đứng sau, theo lúc tạo.

## Dữ liệu đang có

Migration điền đúng thứ tự khách thấy trước đó: danh mục theo tên, món theo lúc tạo, *Canh bánh cuốn* cuối nhóm (T-261). Trigger vết tắt trong lúc điền, vì
đây không phải lần sửa của ai. *Canh bánh cuốn* chưa xếp danh mục, hay nằm trong danh mục đang ẩn, thì không được đẩy xuống nữa mà theo lúc tạo: muốn nó
ở cuối thì để nó trong một danh mục đang hiện.

## Quyền, đường lùi, phép kiểm

`shop_app` được sửa thêm đúng cột `display_order` của hai bảng. Lùi khoá bảng, từ chối khi đã có vết đổi thứ tự; chưa có thì gỡ trigger, cột và dãy số.
`db/tests/i032_menu_display_order.sql` giữ các vế trên; cửa ghi ở `be/internal/danhmuc/thu_tu_test.go`.
