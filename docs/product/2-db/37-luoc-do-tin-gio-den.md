# Lược đồ tin giờ đến

QLN-02 · thi công theo ADR-160 điểm 1 · 2; I-050. Lời quán: `master_plan/shop-facts.md` §8.12 điểm 1. Tên, kiểu và ràng
buộc do [migration](../../../db/migrations/20261214120000_tin_gio_den.up.sql) sở hữu.

## Chỗ cất và quyền

| Bảng | Ý định |
|---|---|
| `arrival_notice` | Một dòng mỗi lần chủ quán bấm *Gửi* giờ đến cho một người làm; người ấy bấm *Xác nhận* trên chính dòng |

Mỗi người, mỗi ngày làm có nhiều nhất một tin **đang hiệu lực** (chỉ mục duy nhất một phần trên người và ngày, lọc tin
chưa bị thay). Gửi lại cho cùng người cùng ngày là ghi mốc bị thay lên tin cũ rồi thêm tin mới, trong một giao dịch của
cửa ghi; tin cũ ở lại làm vết. Mã gửi duy nhất toàn bảng chặn thêm dòng khi bấm *Gửi* hai lần; cửa ghi trả lại đúng tin cũ.

Xác nhận ghi lúc và người xác nhận; ràng buộc kiểm buộc người xác nhận là chính người nhận. Trigger trước khi sửa chặn đổi
hay bỏ xác nhận, đổi hay bỏ mốc bị thay, và xác nhận tin đã bị thay. Xác nhận không chạm `attendance_day`: ô *có đi làm*
chủ quán vẫn tự tick (§8.7).

Vai ghi được SELECT, INSERT và chỉ UPDATE ba cột xác nhận · thay; không cấp DELETE (QD-50). Trigger
`record_revision_capture` giữ vết mọi lần sửa (QD-52). Giờ đến thuộc ngày làm theo múi giờ quán là việc của backend (tầng
3), như `arrived_at` của ô công (ADR-150 điểm 1). *Báo chủ quán mỗi giờ* không có cột hay bảng: cửa đọc tính từ lúc gửi
(ADR-160 điểm 4).

## Đối chiếu và đường lùi

`db/tests/qln02_arrival_notice.sql` giữ I-050 ở tầng 1: gửi, gửi trùng mã, tin hiệu lực thứ hai, xác nhận hộ, thay tin,
xác nhận tin đã bị thay, xác nhận đúng người không đổi số ô công, vết, các ràng buộc mốc và quyền của vai ghi. Ba câu
`I-050/1…3` ở `db/reconcile/i050.sql` đọc tin hiệu lực trùng, xác nhận hộ và xác nhận sau khi bị thay; mỗi câu có file
lỗi cùng số ở `db/reconcile/proof/`.

Down khoá bảng và từ chối khi còn tin. Khi rỗng mới gỡ hai trigger, hàm chặn sửa và bảng; không gỡ hàm vết dùng chung.
