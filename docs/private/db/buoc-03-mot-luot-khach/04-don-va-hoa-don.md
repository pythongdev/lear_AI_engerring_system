# Đơn gọi và hóa đơn

Hóa đơn giữ phần tiền của lần chốt, còn các khoản thu và hoàn có bảng riêng.

`sales_order` trả lời khách gọi gì; `bill` trả lời phần tiền của lần chốt. Hóa đơn có
thể gắn phiên bàn hoặc đơn độc lập theo ràng buộc của schema. `prepayment` giữ khoản trả
trước, `prepayment_use` giữ việc sử dụng khoản đó, `debt_collection` giữ thu nợ,
`refund` giữ hoàn tiền.

Tiền mặt và chuyển khoản được tách để đối soát. Đừng cộng tiền đặt trước với tiền hóa
đơn một cách trực tiếp: phải xét phần trả trước đã được sử dụng để không tính hai lần.
Công thức và ý nghĩa từng khoản ở [lược đồ đường
tiền](../../../product/2-db/04-luoc-do-duong-tien.md).

## Theo một khoản trả trước

Đơn vẫn trả lời khách gọi gì, dù khách đã đưa tiền trước.
Khoản trả trước được giữ ở `prepayment`.

Khi dùng khoản ấy, `prepayment_use` giữ việc sử dụng.
Phần tiền của lần chốt nằm ở `bill`.

Đọc riêng các dòng này giúp nhận ra khoản gốc và phần đã dùng.
Nếu cộng thẳng cả khoản gốc lẫn phần hóa đơn mà không xét việc sử dụng,
cùng một khoản có thể bị tính hai lần.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/04-luoc-do-duong-tien.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [nhap-mon-database.md](../nhap-mon-database.md), dòng 142–153.

## Tự kiểm và gợi ý

Vì sao không cộng thẳng tiền trả trước với tiền hóa đơn?

**Gợi ý trả lời.** Phải xét phần trả trước đã dùng qua prepayment_use để không tính cùng khoản hai lần.
