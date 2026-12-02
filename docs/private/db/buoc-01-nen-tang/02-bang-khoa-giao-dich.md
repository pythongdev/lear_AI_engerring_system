# Bảng, khóa và giao dịch

Bảng giữ từng loại dữ liệu; khóa nối các dòng; giao dịch giữ nhiều lần ghi cùng thành hoặc cùng hủy.

Một **bảng** chứa những bản ghi cùng loại. Một **dòng** là một bản ghi; một **cột** là
một thuộc tính. `dining_table` chứa bàn vật lý của quán, còn mỗi dòng trong
`sales_order` là một lượt gọi món.

**Khóa chính** (`PRIMARY KEY`) xác định duy nhất một dòng. Cột `id` thường là `bigint
GENERATED ALWAYS AS IDENTITY`: PostgreSQL sinh số khi thêm dòng. Đừng suy ra ý nghĩa
nghiệp vụ hay yêu cầu số liên tục từ `id`.

**Khóa ngoại** (`FOREIGN KEY`) nối dữ liệu giữa các bảng. Ví dụ,
`order_line.sales_order_id` trỏ đến `sales_order.id`: một đơn có nhiều dòng món, mỗi
dòng thuộc một đơn. Bảng nối như `table_session_member` dùng để biểu diễn một phiên có
nhiều bàn và một bàn được dùng qua nhiều phiên theo thời gian.

**Giao dịch** (`transaction`) gom nhiều câu SQL thành một việc trọn vẹn. `BEGIN` mở giao
dịch, `COMMIT` xác nhận, `ROLLBACK` hủy. Nếu tạo đơn thành công nhưng ghi dòng món thất
bại, ứng dụng phải hủy cả giao dịch để tránh đơn dở dang.

`NULL` nghĩa là không có giá trị, khác số `0` và chuỗi rỗng. Muốn tìm dòng không có
phiên bàn, dùng `IS NULL`, không dùng `= NULL`.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/02-luoc-do-ban-hang.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [nhap-mon-database.md](../nhap-mon-database.md), dòng 27–48.

## Tự kiểm và gợi ý

Nếu đã tạo đơn nhưng ghi dòng món thất bại, cần giữ lại phần nào?

**Gợi ý trả lời.** Hủy toàn bộ giao dịch để không còn đơn dở dang. Khóa ngoại giữ quan hệ; nó không thay ranh giới giao dịch.
