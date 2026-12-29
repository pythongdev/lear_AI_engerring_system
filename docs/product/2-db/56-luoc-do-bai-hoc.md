# Lược đồ kho bài học theo vị trí

DTN-01 · thi công theo ADR-189 điểm 1, 2, 3, 7 (2026-12-29, Claude Code). Lời quán: `master_plan/shop-facts.md` §8.7 lượt 2026-12-29. Tên, kiểu và ràng buộc do
[migration](../../../db/migrations/20261229170000_bai_hoc.up.sql) sở hữu. Mệnh đề: `quality/invariants.md` `I-056`.

## Chỗ cất

| Bảng | Ý định |
|---|---|
| `training_lesson` | Một dòng một bài: phần, tên, các bước, thế nào là làm được, lỗi hay gặp, mã video, số bản, dấu lần gửi, người viết và lúc viết, cặp ẩn |

Bảy phần là *ai cũng học*, năm mã trạm của `station_job` và *đi giao*. Cột tên `section_code`, không phải `station_code`, vì hai phần kia không phải trạm.
Bài đứng riêng với hướng dẫn gắn việc giao (`assigned_task_guide`, [17-luoc-do-dao-tao.md](17-luoc-do-dao-tao.md)); không bảng nào trong hai trỏ tới bảng kia.

**Video là mã 11 ký tự, không phải link.** Cửa rút mã từ link; database chặn mọi chuỗi sai hình, nên không dòng nào mang được địa chỉ của trang khác. Mã đúng hình mà video đã bị xoá thì máy không biết.

**Số bản** do trigger tăng ở mọi lần đổi thật, kể cả sửa tay. Người sửa gửi lại số đã đọc; khác số đang có thì cửa từ chối thay vì đè.

## Quyền, vết, đường lùi

Vai ghi có SELECT, INSERT, UPDATE sáu ô nội dung và cặp ẩn; không đổi số bản, người viết, dấu lần gửi, không xoá (QD-50). `record_revision_capture` giữ vết mọi lần sửa và ẩn (QD-52).
Down khoá bảng, từ chối khi còn bài nào kể cả bài đã ẩn; rỗng mới gỡ.

`db/tests/i056_training_lesson.sql` giữ hình và quyền ghi; đối chiếu ở `db/reconcile/i056.sql`.
