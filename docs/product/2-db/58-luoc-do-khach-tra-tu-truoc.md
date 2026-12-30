# Lược đồ ghi chú khách trả từ hôm trước

VDB-10 · thi công theo ADR-188 điểm 6 (2026-12-29, Claude Code). Lời quán: `master_plan/shop-facts.md` §6.25. Tên và kiểu do
[migration](../../../db/migrations/20261229190000_khach_tra_tu_truoc.up.sql) sở hữu. Mệnh đề: `quality/invariants.md` `I-015`.

## Ý định

Bàn bỏ quên mà khách đã trả thì tiền vào **ngày đóng**, nên két ngày ấy thiếu đúng phần tiền mặt của hoá đơn. `bill.paid_earlier_date` giữ ngày mở bàn để
bảng đối soát nêu tên khoản ấy. Hoá đơn thường để rỗng. Đây là một ngày chứ không phải câu chữ, để màn tự viết lời và không ai gõ sai ngày.

`bill_paid_earlier_check` chỉ cho ghi chú đứng trên hoá đơn của phiên bàn, có ngày trước ngày bán, có tiền mặt hay chuyển khoản, và không kèm nợ: khách đã
trả thì không còn nợ. Database không so được ngày ấy với đơn của phiên; việc ấy cửa `hoadon/dong` làm khi đang giữ khoá phiên và mọi đơn.

Phép trừ két không đổi và không trừ sẵn khoản này. Két lệch thật, chủ quán vẫn viết giải thích khi ký ngày, chỉ là nay đọc ra được khoản nào.

## Quyền, đường lùi

Không đổi quyền: hoá đơn vẫn chỉ thêm, không sửa. Lùi từ chối khi còn một hoá đơn mang ghi chú.

`db/tests/i015_bill_paid_earlier.sql` giữ bốn ca bị từ chối và hai ca được nhận.
