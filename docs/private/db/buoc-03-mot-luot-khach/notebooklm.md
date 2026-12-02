# Bước 03 — Theo một lượt khách ăn tại bàn

Ta đã biết các nhóm bảng nằm ở đâu. Bước này nối chúng qua một lượt khách: từ bàn đến phiên, từ lượt gọi đến việc bếp, rồi tới hóa đơn. Khi theo được câu chuyện ấy, bạn sẽ dễ hiểu các kiểu dữ liệu và lớp bảo vệ ở bước bốn.

## Cùng một bàn, nhiều lần sử dụng

dining_table là chiếc bàn vật lý có nhãn trong quán. table_session là một lượt sử dụng bàn cho đến khi đóng phiên. Khi khách khác đến ngồi cùng bàn đó, họ dùng phiên mới; phiên cũ vẫn được giữ trong lịch sử.

table_session_member ghi những bàn thuộc một phiên. Vì có bảng này, ghép hai bàn không buộc ta tạo hai lượt thanh toán độc lập. Một unique index có điều kiện ngăn cùng một bàn thuộc hai phiên chưa đóng tại cùng thời điểm.

Trong một phiên, khách có thể gọi nhiều lần. Lần đầu tạo một sales_order; gọi thêm tạo sales_order khác cùng phiên. Mỗi đơn có các order_line giữ món, số lượng và dấu mang về. Do đó, đếm số đơn không đồng nghĩa đếm số lượt khách.

Kênh qr_table và staff_pos gắn với bàn. Các kênh delivery, pickup và phone_preorder tạo đơn không thuộc phiên bàn. Ràng buộc trên đơn kiểm sự phù hợp giữa kênh với việc có phiên và bàn.

Hình: Hình tổng nối dining_table và table_session vào table_session_member, rồi từ cặp bàn, phiên hợp lệ đi sang sales_order và order_line. Từ đơn có nhánh sang station_job để theo việc bếp. Từ phiên có nhánh sang bill để theo phần tiền. menu_item dẫn tới dữ liệu được chụp trên dòng món, nhắc rằng menu hiện hành và lần đặt cũ có hai vai trò khác nhau.

Hình: Sơ đồ quan hệ gốc của lượt khách cũng đi từ bàn qua thành viên phiên tới phiên và các lượt gọi. Đơn có dòng món và việc trạm; phiên có hóa đơn. production_batch nối với production_batch_item, rồi mỗi phần mẻ nối về station_job nhận nó. Đây là các quan hệ chính để học, chưa thay được toàn bộ khóa ngoại và điều kiện trong migration.

## Gọi món chưa có nghĩa đã phục vụ

Một suất có thể gồm nhiều thành phần. Dòng món giữ điều khách gọi; station_job giữ nhu cầu bếp theo trạm và dữ liệu dòng món. production_batch ghi mẻ làm thực tế, còn production_batch_item nối phần của mẻ với việc nhận nó.

Vì vậy, chỉ thấy đơn tồn tại thì chưa thể kết luận món đã tới tay khách. Ta phải đọc nhóm sản xuất, gồm cả các ràng buộc về số đã làm và số đã ra bàn. Việc cần làm, lần làm thực tế và kết quả phục vụ là những thông tin liên quan nhưng khác nhau.

## Gọi món cũng khác chốt tiền

sales_order trả lời khách gọi gì. bill giữ phần tiền của lần chốt và có thể gắn với phiên bàn hoặc đơn độc lập theo ràng buộc schema. Khách đưa tiền trước thì có prepayment. Khi dùng khoản ấy, prepayment_use giữ việc sử dụng. Thu nợ nằm ở debt_collection, còn hoàn tiền nằm ở refund.

Tiền mặt và chuyển khoản được tách để đối soát. Đặc biệt, không cộng thẳng khoản trả trước với tiền hóa đơn. Phải xét phần trả trước đã dùng, nếu không cùng một khoản có thể được tính hai lần. Công thức chi tiết thuộc bài lược đồ đường tiền.

## Giữ tên và giá của lần đặt

menu_item mô tả menu hiện hành. Trên order_line, menu_item_id vẫn nhận diện món gốc, nhưng dòng còn giữ item_name, unit_price_vnd và priced_at. Các bảng con giữ thành phần và lựa chọn đã chụp lúc đặt.

Hãy tưởng tượng khách đã đặt món rồi menu đổi tên hoặc đổi mức giá. Khi xem lại đơn cũ, ta cần tên và giá đã áp cho lần đặt đó. Lấy giá hiện hành từ menu để tính lại sẽ làm sai cách hiểu lịch sử bán hàng.

line_total_vnd là cột sinh từ đơn giá nhân số lượng. Backend không ghi tay vào cột ấy. Nếu nghiệp vụ cho sửa dòng món, lần sửa vẫn phải theo luật khóa giá và ghi vết. Bản chụp giúp giữ lịch sử; nó không có nghĩa mọi dòng đều bị cấm sửa vĩnh viễn.

## Tự kiểm và gợi ý

Sơ đồ học có thay cho migration không? Không. Nó chọn những quan hệ chính, còn khóa ghép và điều kiện đầy đủ vẫn ở migration.

Gọi thêm tại cùng bàn có cần phiên mới không? Không nhất thiết. Lượt gọi thêm là đơn khác trong cùng phiên; bảng thành viên giữ các bàn của phiên đó.

Đơn tồn tại có chứng minh món đã đến tay khách chưa? Chưa. Hãy đọc việc bếp, phân bổ mẻ và dấu phục vụ.

Vì sao không cộng thẳng tiền trả trước với hóa đơn? Cần xét prepayment_use để nhận ra khoản đã được sử dụng và tránh tính hai lần.

Menu đổi rồi thì đọc lại đơn từ đâu? Từ tên, giá, mốc giá và các bảng con đã chụp trên dòng đơn, không từ giá menu hiện hành.

## Tóm tắt năm ý cần nhớ

Thứ nhất, bàn vật lý, phiên sử dụng và lượt gọi là ba đối tượng khác nhau.

Thứ hai, bảng thành viên nối bàn với phiên và hỗ trợ việc ghép bàn.

Thứ ba, dòng món nói nhu cầu; việc trạm, mẻ và phần mẻ nói chuyện sản xuất.

Thứ tư, hóa đơn cùng các khoản thu, dùng trả trước và hoàn phải được đọc riêng.

Thứ năm, bản chụp trên đơn giữ dữ liệu đã áp cho lần đặt, còn sửa đổi phải theo luật và có vết.

## Nguồn đối chiếu

`docs/private/db/nhap-mon-database.md` (dòng 93–168), `db/migrations/`, `docs/product/2-db/02-luoc-do-ban-hang.md`, `docs/product/2-db/03-luoc-do-menu-gia.md`, `docs/product/2-db/04-luoc-do-duong-tien.md`, `docs/product/2-db/05-luoc-do-san-xuat.md`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`, `hinh/01-a-01-quan-he.png`
