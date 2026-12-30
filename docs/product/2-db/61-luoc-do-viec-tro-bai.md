# Lược đồ việc giao trỏ tới bài học

DTN-08 · thi công theo ADR-189 điểm 8, `U-171` (2026-12-30, Claude Code). Tên, kiểu và ràng buộc do
[migration](../../../db/migrations/20261230105000_viec_tro_bai.up.sql) sở hữu. Mệnh đề: `quality/invariants.md` `I-030`, `I-057`.

`assigned_task` thêm một cột trống được `training_lesson_id`, trỏ tới một bài trong `training_lesson`. Để trống là việc không gắn bài, nên việc cũ và hướng dẫn riêng ở `assigned_task_guide` giữ nguyên nghĩa.

**Bài đã ẩn.** Database không cấm trỏ tới bài đã ẩn, vì việc cũ trỏ tới một bài bị ẩn sau đó vẫn phải đọc được. *Không chọn được bài đã ẩn* là vế tầng 3: cửa ghi ở `be/internal/giaoviec` khoá dòng bài rồi mới xét, và chỉ xét khi bài đổi, nên sửa hạn của việc cũ không kẹt.

**Quyền, vết, đường lùi.** Vai ghi được UPDATE cột này; đổi hay gỡ bài là sửa việc nên có lý do và vết (I-018). Down khoá bảng, từ chối khi còn việc trỏ tới bài; không còn mới gỡ cột.

`db/tests/i030_assigned_task_names_assignee_and_marks.sql` giữ khoá ngoại và vết; `be/internal/giaoviec/dtn08_test.go` giữ vế chọn bài và quyền đọc của người nhận.
