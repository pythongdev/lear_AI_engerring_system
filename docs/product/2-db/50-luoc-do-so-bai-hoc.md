# Lược đồ sổ bài học

TKY-13 · thi công theo ADR-186 điểm 9 (2026-12-26, Claude Code). Lời quán: `master_plan/shop-facts.md` §8.6 điểm 22–25. Tên, kiểu
và ràng buộc do [migration](../../../db/migrations/20261229100000_so_bai_hoc.up.sql) sở hữu.

## Chỗ cất và quyền

| Bảng | Ý định |
|---|---|
| `improvement_trial` | Một dòng mỗi việc chủ quán đem thử: chữ, ngày bắt đầu, số dùng để đo, món được đo nếu có, gợi ý đã bấm, dấu lần gửi, người và lúc ghi, cặp ẩn |

**Kết quả không cất.** Cửa đọc so 28 ngày trước ngày ghi với 28 ngày sau ngày ghi mỗi lần mở; sổ cũ sửa thì kết quả đổi theo, không có bản thứ hai để lệch.

Ngày bắt đầu là ngày lịch Việt Nam lúc ghi, database buộc khớp `created_at` như `quick_note` (ADR-146): cho tự chọn ngày thì có thể
chọn đúng mốc làm việc thử trông có ích. `metric_code` là một trong bảy số đo; `dish_quantity` mang đúng một món hoặc một suất, sáu số
kia không mang. `fix_code` rỗng là việc chủ quán tự ghi. `submission_code` duy nhất nên gửi lại không ra hai dòng (`I-024` cùng khuôn).
Vai ghi được SELECT, INSERT và chỉ UPDATE cặp ẩn; không sửa chữ, số đo hay ngày bắt đầu, không xoá (`QD-50`). Trigger
`record_revision_capture` để lại vết mỗi lần ẩn (`QD-52`).

## Đối chiếu và đường lùi

`db/tests/tky13_improvement_trial.sql` giữ tầng 1. Lát không thêm bất biến `I-0xx`: không số tiền nào dựa trên bảng này. Down khoá bảng
và từ chối khi còn dòng; rỗng mới gỡ trigger vết và bảng.
