# Lược đồ xem lại giá combo

SMN-15 · thi công theo ADR-190 điểm 9 (2026-12-30, Claude Code). Tên và kiểu do
[migration](../../../db/migrations/20261230150000_xem_gia_combo.up.sql) sở hữu.

## Ý định

Combo cần xem lại giá là **phép suy lúc đọc** (`be/internal/combo/sql/xem_gia.sql`): so giá gốc, số phần, phụ thu món lẻ hôm nay với giá trị lúc chủ quán quyết giá combo ấy lần cuối, đọc qua `record_revision`. Không cột nào cất cờ, nên đổi rồi đổi
về như cũ thì combo tự ra khỏi danh sách.

`menu_combo_price_decision` giữ hai việc chủ quán bấm. Dòng không có `undone_menu_combo_price_decision_id` là *Giữ giá cũ*; dòng có là *Hoàn tác* đúng lần ấy. Khoá ngoại hai cột giữ cho nó cùng combo, khoá duy nhất giữ cho mỗi lần chỉ hoàn tác một lần. App chỉ được thêm.

`menu_combo.price_review_started_at` là mốc bắt đầu so: combo có từ trước nhận lúc chạy migration, combo mới nhận lúc lập.

| Bảng | Một dòng là |
|---|---|
| `menu_combo_price_decision` | Một lần chủ quán bấm *Giữ giá cũ* hay *Hoàn tác* cho một combo |

## Mốc quyết giá

Lấy lần muộn nhất trong: `price_review_started_at`, lúc bắt đầu bán, lần giữ giá còn hiệu lực, và lần đổi giá combo (cho giá gốc, số phần) hay lần đặt mức (cho phụ thu). Bắt đầu bán cũng là quyết giá vì chủ quán vừa soát giá xong (Claude suy ra, 2026-12-30).

## Đường lùi, phép kiểm

Lùi bỏ bảng và cột; sổ đã có dòng thì từ chối, vì gỡ là mất ai bấm, lúc nào. `db/tests/i032_combo_price_decision.sql`, câu `I-032/10` và `be/internal/combo/xem_gia_test.go` giữ các vế trên.
