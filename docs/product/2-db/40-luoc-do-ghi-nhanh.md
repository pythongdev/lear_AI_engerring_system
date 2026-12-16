# Lược đồ ghi nhanh

QLN-05 · thi công theo ADR-164. Lời quán: `master_plan/shop-facts.md` §8.12 điểm 4 (b) · (c) và lượt bốn điểm 4. Tên, kiểu và
ràng buộc do [migration](../../../db/migrations/20261216140000_ghi_nhanh.up.sql) sở hữu.

## Chỗ cất và quyền

| Bảng | Ý định |
|---|---|
| `quick_note` | Một dòng mỗi ghi chú chủ quán tự ghi: chữ, ngày bán lúc ghi, người và lúc ghi, cặp xong, cặp ẩn |

Chữ là văn bản người đọc (`QD-60`), 1–500 ký tự có chữ, bằng trần câu nhắc nhanh. Ngày của ghi chú là **ngày bán** theo lịch
Việt Nam lúc ghi (`QD-31`): `sale_date` mặc định từ `now()` và database buộc nó khớp `created_at` quy bằng múi giờ quán, cùng
khuôn các bảng tiền của ADR-146. Đánh dấu xong ghi `done_at` cùng `done_by_person_id`, bỏ đánh dấu đặt cả hai về null; ẩn ghi
`hidden_at` cùng `hidden_by_person_id`. Không xoá (`QD-50`). Vai ghi được SELECT, INSERT và chỉ UPDATE hai cặp ấy; chữ, ngày bán
và người ghi không đổi được. Bảng mang trigger `record_revision_capture` (`QD-52`), nên mỗi lần đổi trạng thái để lại một vết.
Chọn ngày được đọc, lọc ghi chú chưa xong cho bước *Cuối buổi* và chặn ghi chú đã ẩn là việc của cửa (tầng 3).

Ghi âm (`QLN-08`) sẽ là bảng riêng trỏ tới `quick_note(id)`; luật *giữ tới khi đánh dấu xong hoặc ẩn* đọc từ hai cặp mốc ở đây.

## Đối chiếu và đường lùi

`db/tests/qln05_quick_note.sql` giữ tầng 1: thêm qua vai ghi mang người của phiên và ngày bán lúc ghi, chữ rỗng hay quá dài bị
từ chối, ngày bán lệch mốc ghi bị từ chối, cặp xong và cặp ẩn đi cùng nhau và không trước lúc ghi, đánh dấu · bỏ đánh dấu · ẩn
để lại đúng ba vết, vai ghi không sửa chữ, ngày bán, người ghi và không xoá. Lát không thêm bất biến `I-0xx`: không có tiền hay
phép cộng nào dựa trên bảng này.

Down khoá bảng và từ chối khi còn dòng. Khi rỗng mới gỡ trigger vết và bảng; không gỡ hàm vết dùng chung.
