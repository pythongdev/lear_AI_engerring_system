# Lược đồ tiền công

QLN-06 · thi công theo ADR-166, bất biến `I-051`. Lời quán: `master_plan/shop-facts.md` §8.12 điểm 5 và lượt bốn điểm 1 · 1(a).
Tên, kiểu và ràng buộc do [migration](../../../db/migrations/20261217120000_tien_cong.up.sql) sở hữu.

## Chỗ cất và quyền

| Bảng · cột | Ý định |
|---|---|
| `person.pay_rhythm_code` | Nhịp trả của một người làm: `theo_ngay` hoặc `theo_thang`; rỗng là chủ quán chưa đặt. Chủ quán không có nhịp |
| `wage_entry` | Một dòng mỗi lần chủ quán điền tiền công: người làm, loại kỳ, ngày của kỳ, số tiền, người và lúc ghi, cặp bỏ |

Máy **không** tính tiền công (§8.12 điểm 5): sổ chỉ giữ số chủ quán điền. Kỳ `ngay` là chính ngày công; kỳ `tuan` mang ngày
**thứ Bảy** kết thúc tuần, nên tháng của một dòng là tháng của ngày của kỳ — đúng lời *tuần vắt hai tháng thuộc tháng của ngày
thứ Bảy*. Số tiền là số nguyên đồng trong cột `_vnd` (`QD-20`), lớn hơn 0. Mỗi người, mỗi kỳ nhiều nhất một dòng chưa bỏ (chỉ mục duy nhất từng
phần). Người của dòng không phải chủ quán (trigger). Sửa số là UPDATE `amount_vnd`; bỏ dòng ghi `voided_at` cùng
`voided_by_person_id`; dòng đã bỏ không đổi nữa (trigger); không xoá (`QD-50`). Vai ghi được SELECT, INSERT và chỉ UPDATE ba cột
ấy. Bảng mang trigger `record_revision_capture` (`QD-52`); `person` đã mang sẵn, nên đổi nhịp cũng để lại vết. Loại kỳ khớp nhịp
lúc ghi, ngày của kỳ không sau hôm nay và quyền chủ quán là việc của cửa (tầng 3).

Sổ **không nối với két** (lời lượt bốn điểm 1): `wage_entry` chỉ có khoá ngoại tới `person`, không bảng nào trỏ tới nó.

## Đối chiếu và đường lùi

`db/tests/qln06_wage_entry.sql` giữ tầng 1: nhịp hai giá trị, chủ quán không có nhịp, đổi nhịp có vết; ghi qua vai ghi mang người
của phiên; số ≤ 0, tuần không thứ Bảy, loại kỳ lạ, dòng sống thứ hai, dòng của chủ quán bị từ chối; sửa số để lại vết mang lý do;
bỏ rồi ghi lại cùng kỳ được, dòng đã bỏ không đổi; vai ghi không sửa người, kỳ, người ghi và không xoá; không khoá ngoại ngoài
`person`. `db/reconcile/i051.sql` giữ `I-051/1…5`, mỗi câu có file lỗi cùng số ở `db/reconcile/proof/`.

Down khoá `wage_entry` và `person`, từ chối khi còn dòng tiền công hay người có nhịp. Khi rỗng mới gỡ trigger, bảng, hàm, hai
ràng buộc và cột; không gỡ hàm vết dùng chung.
