# Lược đồ việc định kỳ

TKY-20 · thi công theo ADR-187 điểm 6 (2026-12-28, Claude Code). Lời quán: `master_plan/shop-facts.md` §8.6 điểm 31. Tên, kiểu và ràng buộc do
[migration](../../../db/migrations/20261229120000_viec_dinh_ky.up.sql) sở hữu.

## Chỗ cất và quyền

| Bảng | Ý định |
|---|---|
| `recurring_task` | Một việc lặp lại của quán: tên, cách mấy ngày làm một lần, người và lúc ghi, cặp ẩn |
| `recurring_task_completion` | Một lần đã làm: việc nào, ngày nào, ai đánh dấu, cặp bỏ đánh dấu |

**Ngày hẹn không cất.** Cửa đọc lấy lần làm gần nhất còn tính cộng khoảng cách. Đổi khoảng cách, ghi bù hay bỏ một lần làm thì ngày hẹn đổi theo, không
có bản thứ hai để lệch. Chưa có lần nào thì chưa có ngày hẹn. Migration không chèn việc nào: bốn việc ở bản mẫu là ví dụ.

Một việc một ngày chỉ có một lần làm còn tính, nên đánh dấu hai lần không ra hai dòng. Ngày làm không ở sau ngày lịch Việt Nam lúc ghi (ADR-146).
Vai ghi được SELECT, INSERT, UPDATE tên, khoảng cách và hai cặp mốc; không sửa ngày đã làm, không xoá (`QD-50`). Trigger `record_revision_capture`
giữ vết của cả hai bảng (`QD-52`).

## Đối chiếu và đường lùi

`db/tests/tky20_recurring_task.sql` giữ tầng 1. Lát không thêm bất biến `I-0xx`: không số tiền nào dựa trên hai bảng này. Down khoá hai bảng, từ
chối khi còn việc nào; rỗng mới gỡ.
