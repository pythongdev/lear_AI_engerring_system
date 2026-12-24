# Lược đồ giờ về và mức mỗi giờ

TQ3-18 · thi công theo ADR-182 điểm 1–3, bất biến `I-027` · `I-050` · `I-053`. Lời quán: `master_plan/shop-facts.md` §8.6 điểm 8 · 9 · 11 · 19.
Tên, kiểu và ràng buộc do [migration](../../../db/migrations/20261224120000_gio_ve_muc_gio.up.sql) sở hữu.

## Chỗ cất và quyền

| Bảng · cột | Ý định |
|---|---|
| `arrival_notice.leave_at` | Giờ quán hẹn về, đi cùng tin giờ đến; rỗng là tin không hẹn giờ về |
| `attendance_day.left_at` | Giờ thực về do chủ quán ghi sau lúc tick; rỗng là chưa ghi |
| `hourly_rate` | Một dòng mỗi lần chủ quán đặt mức: người làm, ngày bắt đầu hiệu lực, số tiền một giờ, người và lúc ghi, cặp bỏ |

Hai cột giờ không có giá trị mặc định, nên ô và tin cũ giữ rỗng: không ai suy giờ về từ lúc máy ghi. Giờ hẹn về phải sau giờ hẹn đến;
giờ thực về phải sau giờ thực đến khi ô có giờ đến, còn ô không có giờ đến vẫn ghi được giờ về. Vai ghi **không** sửa được `leave_at`: đổi
giờ hẹn về là gửi tin mới thay tin cũ, người làm xác nhận lại. Vai ghi sửa được `left_at`, nhưng trigger từ chối khi ô đã huỷ hay đang huỷ trong
chính câu ấy, kể cả câu chèn; ô bị huỷ giữ giờ về đã ghi để đọc lại. Giờ thuộc ngày làm theo múi giờ quán, không ở tương lai, và lý do khi sửa hay bỏ giờ về
là việc của cửa (tầng 3, `TQ3-19`).

Mức của một ngày là dòng **chưa bỏ** có `effective_date` muộn nhất mà không sau ngày ấy; không có dòng nào thì ngày ấy chưa có mức. Tăng mức là
thêm một dòng, nên ngày trước ngày hiệu lực giữ mức cũ. Số tiền là số nguyên đồng trong cột `_vnd` (`QD-20`), lớn hơn 0. Mỗi người, mỗi ngày hiệu lực nhiều nhất một
dòng chưa bỏ (chỉ mục duy nhất từng phần); chủ quán không có mức (trigger). Sửa số là UPDATE `amount_vnd`; bỏ dòng ghi `voided_at` cùng
`voided_by_person_id`; dòng đã bỏ không đổi nữa (trigger); không xoá (`QD-50`). Vai ghi được SELECT, INSERT và chỉ UPDATE ba cột ấy.

Cả ba bảng mang trigger `record_revision_capture` (`QD-52`). Phiên không khai `shop.revision_reason` thì database **từ chối** câu sửa
(`record_revision_reason_declared_check`, từ bước `20261010120000_vet_che_do_nghiem`), nên cửa của `TQ3-19` phải khai lý do hoặc mã cửa cả ở lần ghi giờ về đầu tiên. Tiền công gợi ý **không** có chỗ cất: tính lúc đọc (ADR-182 điểm 4), nên `hourly_rate` chỉ có khoá ngoại
tới `person` và không bảng nào trỏ tới nó.

## Đối chiếu và đường lùi

`db/tests/tq318_leave_time_hourly_rate.sql` giữ tầng 1: hai cột giờ trống được và không mặc định, thứ tự giờ, ô đã huỷ, mức theo ngày hiệu lực, vết của lần
sửa, lời từ chối đúng tên và quyền theo cột. `I-027/5`, `I-050/4` và `I-053/1…4` ở `db/reconcile/`, mỗi câu có file lỗi cùng số ở `db/reconcile/proof/`.

Down khoá ba bảng, từ chối khi còn mức, ô có giờ về hay tin có giờ hẹn về. Khi rỗng mới gỡ trigger, bảng, hàm, ràng buộc và cột; không gỡ hàm vết dùng chung.
