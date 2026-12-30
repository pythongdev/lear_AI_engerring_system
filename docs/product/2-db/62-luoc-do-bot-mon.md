# Lược đồ bớt món sau khi gọi

VDB-12 · thi công theo ADR-191 (2026-12-30, Claude Code). Lời quán: `master_plan/shop-facts.md` §6.19, §6.22. Tên và kiểu do
[migration](../../../db/migrations/20261230120000_bot_mon.up.sql) sở hữu. Mệnh đề: `quality/invariants.md` `I-002`, `I-004`, `I-009`, `I-018`, `I-020`.

## Ý định

| Bảng | Ý định |
|---|---|
| `order_line_cut` | Một dòng một lần bớt của một dòng gốc; chỉ thêm |

`order_line` là ảnh chụp lúc khách gọi nên không sửa. Mỗi lần khách bớt là một dòng của `order_line_cut`: dòng nào, mấy suất, trong đó mấy suất đã đem ra, vì sao, ai
bấm, lúc nào. Một lần bấm bớt nhiều dòng thì các dòng sổ chung một dấu gửi.

View `order_line_remaining` trừ sổ ấy khỏi dòng đơn, và là **chỗ duy nhất** tính phần còn lại. Suất con của combo giảm cùng tỉ lệ với combo. Dòng đã bớt hết không có
trong view. Câu đọc nào cần tiền hay số suất hôm nay thì đọc view; chỉ phép nổ việc, so lần gửi lại và đọc lại đơn gốc mới đọc `order_line`.

`order_line_cut_guard()` khoá dòng đơn rồi mới cộng sổ, nên hai lần bớt cùng lúc không vượt được số đã gọi. Nó cũng từ chối bớt thẳng vào suất con của combo (**U-179**).

Việc trạm có thêm `returned`: món đã ra bàn mà khách không trả tiền. Mục mẻ của nó giữ nguyên, và mẻ có nó thì không lùi được, như mẻ có `discarded`.

## Quyền, đường lùi

`shop_app` chỉ được đọc và thêm `order_line_cut`. Trên `order_line` vai ấy được sửa đúng một cột, `is_takeaway`; lần sửa để vết ở `record_revision`. Lùi từ chối khi còn một
lần bớt hay một việc `returned`.

`db/tests/i002_order_line_cut.sql` và `db/tests/i034_order_line_no_app_update.sql` giữ các điều trên.
