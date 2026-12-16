# Lược đồ câu nhắc nhanh

QLN-04 · thi công theo ADR-163. Lời quán: `master_plan/shop-facts.md` §8.12 điểm 4 (a) và lượt bốn điểm 5. Tên, kiểu và
ràng buộc do [migration](../../../db/migrations/20261216120000_nhac_nhanh.up.sql) sở hữu.

## Chỗ cất và quyền

| Bảng | Ý định |
|---|---|
| `quick_reminder` | Một dòng mỗi câu nhắc chủ quán soạn: chữ, người và lúc tạo, cặp ẩn |
| `quick_reminder_send` | Một dòng mỗi lần bấm gửi một câu: câu, dấu gửi lại, người và lúc gửi |

Chữ câu là văn bản người đọc (`QD-60`), 1–500 ký tự có chữ — bằng trần thân tin hộp tin, để câu nào cũng gửi được. Câu
không bị xoá (`QD-50`): ẩn là ghi `hidden_at` cùng `hidden_by_person_id`, theo khuôn `assigned_task`. Vai ghi được SELECT,
INSERT và chỉ UPDATE chữ cùng cặp ẩn; người tạo không đổi được.

Lượt gửi chỉ thêm: vai ghi không sửa, không xoá. Khoá duy nhất trên dấu là phép *gửi lại không tạo thêm*. Tin của lượt nằm ở
`station_message` (bảng hộp tin, ADR-137), dấu tin `<dấu lượt>:<người nhận>`; bảng tin không trỏ tới đây (`I-038`). Cả hai
bảng mang trigger `record_revision_capture` (`QD-52`). Chọn người nhận, chặn câu đã ẩn và so lần gửi lại là việc của cửa
(tầng 3).

## Đối chiếu và đường lùi

`db/tests/qln04_quick_reminder.sql` giữ tầng 1: thêm qua vai ghi mang người của phiên, chữ rỗng hay quá dài bị từ chối, cặp
ẩn đi cùng nhau, sửa và ẩn để lại đúng hai vết, vai ghi không đổi người tạo hay xoá câu, dấu lượt gửi duy nhất, vai ghi không
sửa hay xoá lượt. Lát không thêm bất biến `I-0xx`: không có tiền hay phép cộng nào dựa trên hai bảng này.

Down khoá hai bảng và từ chối khi còn dòng. Khi rỗng mới gỡ hai trigger vết và hai bảng; không gỡ hàm vết dùng chung.
