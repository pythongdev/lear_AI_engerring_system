# Bàn vật lý, phiên và lượt gọi

Bàn là vật lý, phiên là lượt sử dụng, còn đơn là một lượt gọi trong hoặc ngoài phiên.

`dining_table` là bàn có nhãn trong quán. `table_session` là một lượt sử dụng bàn cho
đến lúc đóng phiên. Khi khách khác đến cùng bàn đó, họ dùng phiên khác; lịch sử phiên cũ
vẫn còn.

`table_session_member` ghi những bàn thuộc phiên. Nhờ bảng này, ghép hai bàn không cần
tạo hai lượt thanh toán độc lập. Database có unique index có điều kiện để một bàn không
thuộc hai phiên chưa đóng cùng lúc.

### Phiên bàn khác đơn gọi món

Khách gọi lần đầu tạo một `sales_order`; gọi thêm tạo một lượt gọi nữa cùng phiên. Trong
mỗi lượt gọi, `order_line` giữ món, số lượng và dấu mang về của từng dòng. Vì thế, không
nên đếm số `sales_order` rồi coi đó là số lượt khách.

Các kênh gắn bàn là `qr_table` và `staff_pos`. Các kênh `delivery`, `pickup`,
`phone_preorder` tạo đơn không thuộc phiên bàn. Ràng buộc trên `sales_order` kiểm việc
có phiên và bàn phù hợp với kênh.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/02-luoc-do-ban-hang.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [nhap-mon-database.md](../nhap-mon-database.md), dòng 113–132.

## Tự kiểm và gợi ý

Khách gọi thêm tại cùng bàn có nhất thiết tạo phiên mới không?

**Gợi ý trả lời.** Không. Lượt gọi thêm tạo sales_order khác trong cùng phiên; table_session_member giữ các bàn thuộc phiên.
