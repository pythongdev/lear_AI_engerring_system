# Lược đồ nợ mối và số chứng từ

TKY-19 · thi công theo ADR-187 điểm 5 (2026-12-28, Claude Code). Lời quán: `master_plan/shop-facts.md` §8.4 (`B16`, `B17`), §8.6 điểm 30. Tên, kiểu và ràng buộc do
[migration](../../../db/migrations/20261229130000_no_moi.up.sql) sở hữu.

## Chỗ cất

| Bảng | Ý định |
|---|---|
| `supplier` | Một mối hàng: tên, người và lúc ghi, cặp ẩn |
| `expense` thêm ba cột | Mua của mối nào, số chứng từ (cả hai trống được, trả ngay cũng ghi được), và cờ *mua nợ* |
| `supplier_payment` | Một lần trả nợ một mối: bao nhiêu, ngày nào, từ két hay tiền riêng, dấu lần gửi, ai ghi, cặp xoá |

**Một lần mua nợ là một dòng `expense`, không ghi ở đâu khác.** Lãi ngày, lượng nhập và giá mua đọc `expense` sẵn, nên mua nợ rồi trả hết cho cùng con số như trả
ngay mà không sửa câu đọc nào. Ở dòng mua nợ, `paid_date` là ngày mua. Lần trả nợ chỉ làm giảm nợ và (nếu từ két) làm vơi két; nó không phải khoản chi, không vào lãi.

**Rời két** của một ngày = khoản chi còn sống **trả ngay** thuộc loại trả từ két + lần trả nợ còn sống có cờ từ két (cùng tạm ứng, thưởng như trước). Đúng hai phép cộng
đọc luật này: hàm két của bộ đối chiếu (`db/reconcile/prelude.sql`) và câu đọc của cửa két (`I-021`).

## I-055 và khoá

Tổng đã trả một mối không vượt tổng mua nợ còn sống của mối ấy, và mối đã ẩn thì không còn nợ. `supplier_debt_guard` xét sau mỗi lần ghi hay sửa ở cả ba bảng, nên bớt tiền,
xoá lần mua, đổi mối hay đổi nợ thành trả ngay đều bị xét như trả thừa. Hàm khoá dòng mối trước khi cộng, theo thứ tự `id`; cửa ghi khoá ngày két **trước**, nên mọi đường
đi cùng thứ tự: khoản chi → ngày két → mối.

Vế này nói **tổng**, không nói thứ tự ngày: không ai ở quán nói *không được trả trước khi mua*. Nhưng đặt cọc trước lần mua đầu tiên thì vẫn chưa ghi được, vì lúc ghi tổng trả đã vượt.
Nợ có từ trước khi dùng máy cũng chưa ghi được: ghi nó như một lần mua thì sai lãi, lượng nhập và giá của ngày ghi (`U-163`).

Mối ẩn nhầm, hoặc phải xoá một lần trả ghi sai của mối đã ẩn, thì mở lại mối trước; tên đã có mối khác dùng thì đổi tên một bên.

Mã lần gửi giữ một lần bấm một lần trả: gửi lại cùng mã, cùng nội dung thì trả dòng cũ; khác nội dung hoặc dòng đã xoá thì từ chối.

## Quyền, vết, đường lùi

Vai ghi có SELECT, INSERT, và UPDATE đúng tên cùng cặp ẩn của mối, cặp xoá của lần trả, ba cột mới của `expense`; ghi sai số tiền trả thì xoá rồi ghi lại (`QD-50`).
Hai bảng mới có `record_revision_capture` (`QD-52`). Hoá đơn trả theo tháng không ghi là mua nợ: tháng của nó đã có đường riêng (ADR-182 điểm 5).
Down khoá ba bảng, từ chối khi còn mối, lần trả, số chứng từ hay cờ mua nợ nào; rỗng mới gỡ.

`db/tests/i055_supplier_debt_never_overpaid.sql` giữ tầng 1; đối chiếu `db/reconcile/i055.sql`.
