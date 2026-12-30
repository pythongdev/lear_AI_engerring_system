# Lược đồ gỡ thứ gắn nhầm

SMN-17 · thi công theo ADR-190 điểm 11 (2026-12-30, Claude Code). Tên và kiểu do
[migration](../../../db/migrations/20261230160000_go_thu_gan_nham.up.sql) sở hữu.

## Ý định

`menu_item_component`, `menu_item_option_group`, `menu_component_station` có `retired_at`. Gỡ là đặt mốc ấy, không xoá (QD-50); gắn lại là một dòng mới. Dòng còn hiệu lực là dòng chưa có mốc; đọc tại một mốc quá khứ thì so `retired_at` với mốc ấy, nên đơn nhập bù cho giờ trước lúc gỡ vẫn tính theo món lúc ấy (I-009).

Trong một lần lưu, thứ gắn mới có `created_at` bằng đúng mốc của lần gỡ cuối cùng, không phải lúc lần lưu bắt đầu. Hai mốc nối liền nhau nên đơn đặt trúng lúc ấy thấy món cũ hoặc món mới, không bao giờ cả hai (`TestI009_DoiThanhPhanTrungLucDatDon`; người duyệt nêu 2026-12-30).

Ba khoá *một lần* giữ nguyên tên nhưng chỉ tính dòng đang dùng. Mỗi lần gỡ để một vết có lý do và người trên chính dòng ấy (I-018).

`option_group.chooses_filling` nói nhóm nào để khách chọn nhân. Migration đặt dấu cho nhóm tên *Nhân*; app không sửa được. Nhờ dấu ấy cửa ghi biết phải giữ nhóm nào khi món còn phần nhận nhân (I-010).

## Dòng cuối cùng không gỡ được

Món phải còn một thành phần, thành phần phải còn một trạm. Hai trigger hoãn tới lúc COMMIT giữ điều này, nên một lần lưu có thể gỡ dòng cuối và gắn dòng khác. Cửa ghi khoá món hay thành phần trước khi xét, nên hai người cùng gỡ thì một người bị từ chối.

Vì thành phần không bao giờ về lại không trạm, những câu chỉ hỏi *thành phần này có trạm nào không* (bảng vận hành, phiên bàn, nhận đơn) không phải đọc mốc rút (Claude suy ra, 2026-12-30).

Mức phụ thu trong combo của nhóm đã gỡ còn nguyên dòng nhưng không được đọc; gắn lại nhóm thì có hiệu lực lại.

## Đường lùi, phép kiểm

Lùi bỏ cột và trả ba khoá về như cũ; đã gỡ thứ gì thì từ chối, vì bỏ cột là thứ ấy quay lại món và khách lại phải trả. `db/tests/i010_detached_menu_lines.sql`, câu `I-004/10`, `I-010/5` và các test `smn17` ở `be/internal/` giữ các vế trên.
