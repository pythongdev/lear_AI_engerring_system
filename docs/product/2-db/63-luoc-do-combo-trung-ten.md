# Lược đồ tên combo đang hiện

SMN-13 · thi công theo ADR-190 điểm 7 (2026-12-30, Claude Code). Tên và kiểu do
[migration](../../../db/migrations/20261230130000_combo_trung_ten.up.sql) sở hữu.

## Ý định

Không thêm bảng hay cột. Khoá duy nhất `menu_combo_active_name_key` giữ tên `menu_combo` không trùng nhau giữa các combo **đang hiện**, cùng khuôn với danh mục.
Combo đã ẩn nhường tên, nên lập được combo mới cùng tên; nhưng khi ấy combo cũ chỉ hiện lại được sau khi cái đang hiện đổi tên hay ẩn đi.

Hiện lại là xoá `hidden_at` và `hidden_by_person_id` trên chính dòng cũ. Mốc ẩn cũ nằm trong `record_revision`, nên báo giá tại một lúc combo đang ẩn vẫn bị từ chối.

## Dữ liệu đang có

Quán đang có hai combo cùng tên cùng hiện thì migration dừng và nêu tên: giữ cái nào là việc của chủ quán. Menu mồi có bảy combo, không trùng tên (đếm 2026-12-30).

## Đường lùi, phép kiểm

Lùi chỉ gỡ khoá, không mất dữ liệu nên không chặn. `be/internal/combo/hien_lai_test.go`, `be/internal/danhmuc/hien_lai_test.go` và `TestI034_GiaComboTaiMocTrongLucAn` giữ các vế trên.
