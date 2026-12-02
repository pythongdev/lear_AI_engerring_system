# Tên và giá của lần đặt

Dòng đơn giữ tên và giá đã áp, cạnh tham chiếu về món trong menu hiện hành.

`menu_item` là menu hiện hành. `order_line` có `menu_item_id` để biết món gốc, nhưng còn
giữ `item_name`, `unit_price_vnd`, `priced_at`. Các bảng con giữ bản chụp thành phần và
lựa chọn lúc đặt.

Ví dụ giả định: khách đặt món, rồi menu đổi sang mức giá khác. Khi xem lại dòng đơn ấy,
phải đọc giá đã lưu trên dòng đơn. Nếu join menu hiện tại rồi lấy giá hiện tại, lịch sử
bán hàng sẽ bị hiểu sai. Đây chỉ là tình huống học, không nêu giá menu của quán.

`line_total_vnd` là cột sinh tự động từ `unit_price_vnd * quantity`. Backend không ghi
tay vào cột này. Khi có nghiệp vụ sửa dòng, phải theo luật khóa giá và ghi vết; bản chụp
không có nghĩa là mọi dòng bị cấm sửa vĩnh viễn.

## Theo lần đặt trước khi menu đổi

Ở lúc đặt, dòng đơn giữ tên, giá và mốc đã áp.
Tham chiếu `menu_item_id` vẫn cho biết món gốc trong danh mục.

Sau đó menu đổi, nhưng câu hỏi xem lại vẫn là lần đặt cũ đã dùng dữ liệu nào.
Vì vậy, đọc bản chụp trên dòng và các bảng con của dòng.

Khi có nghiệp vụ sửa dòng, hãy xét luật khóa giá và vết của lần sửa.
Giữ lịch sử không đồng nghĩa cấm mọi sửa đổi vĩnh viễn.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/03-luoc-do-menu-gia.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [nhap-mon-database.md](../nhap-mon-database.md), dòng 154–168.

## Tự kiểm và gợi ý

Menu đổi tên hay giá thì đọc lại đơn cũ từ đâu?

**Gợi ý trả lời.** Đọc item_name, unit_price_vnd, priced_at và các bảng con đã chụp; không lấy giá hiện hành để tính lại lịch sử.
