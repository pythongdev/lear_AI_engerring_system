# Lược đồ ghi nhận theo bài, dấu đã xem, phần học chọn thêm

DTN-02 · thi công theo ADR-189 điểm 4, 5, 6 (2026-12-29, Claude Code). Lời quán: `master_plan/shop-facts.md` §8.7 lượt 2026-12-29. Tên, kiểu và ràng buộc do
[migration](../../../db/migrations/20261229180000_ghi_nhan_theo_bai.up.sql) sở hữu. Mệnh đề: `quality/invariants.md` `I-031`, `I-057`.

## Chỗ cất

| Bảng | Ý định |
|---|---|
| `training_record` thêm hai cột | Bài được ghi (`training_lesson_id`) và dấu lần gửi (`submission_code`); cả hai trống được, nên ghi nhận cũ và ghi nhận từ trợ lý chat không đổi nghĩa |
| `training_lesson_view` | Một dòng một người đã xem một bài; bấm lại không thêm dòng |
| `training_section_choice` | Phần chủ quán chọn thêm cho một người, có cặp ẩn; phần *ai cũng học* không chọn được vì ai cũng có |

**Không có cột trạng thái và không có bảng lộ trình.** Trạng thái là phép suy từ lần ghi chưa ẩn gần nhất rồi tới dấu đã xem; lộ trình là phép suy từ vai cộng phần chọn thêm. Cả hai tính lúc đọc ở `be/internal/daotao/lo_trinh.go`, nên đổi vai hay ẩn một lần ghi thì kết quả đúng ngay.

**Gắn bài thì ràng buộc chặt hơn:** buộc có đánh giá, *chưa* buộc có lời. Database giữ cả hai vế.

## Quyền, vết, đường lùi

Vai ghi có SELECT, INSERT ở hai bảng mới và chỉ UPDATE cặp ẩn của phần chọn thêm; bài và dấu lần gửi của một ghi nhận không đổi được, ghi nhầm bài thì ẩn rồi ghi lại. Không quyền xoá (QD-50). `record_revision_capture` giữ vết (QD-52).
Down khoá bảng, từ chối khi còn dấu đã xem, phần chọn thêm hay ghi nhận gắn bài; rỗng mới gỡ.

`db/tests/i057_training_by_lesson.sql` giữ hình và quyền ghi; đối chiếu ở `db/reconcile/i057.sql` và `I-031/7`.
