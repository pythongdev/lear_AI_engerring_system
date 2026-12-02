# Lộ trình tuần đầu

Đi từ bảng lõi tới test rồi lần một cửa ghi backend trước khi sửa.

Để hiểu thứ tự thiết kế và lý do của từng bước, đọc [Các bước thiết kế
database](../cac-buoc-thiet-ke-db.md).

1. Dựng database, liệt kê bảng và xem cấu trúc `sales_order`, `order_line`.
   Mục tiêu là phân biệt database, schema, bảng và ràng buộc trên bảng.
2. Đọc [lược đồ bán hàng](../../../product/2-db/02-luoc-do-ban-hang.md) và
   [lược đồ menu, giá](../../../product/2-db/03-luoc-do-menu-gia.md), rồi lần sang
   migration tương ứng. Tự giải thích vì sao một phiên có nhiều lượt gọi.
3. Đọc [lược đồ tiền](../../../product/2-db/04-luoc-do-duong-tien.md) và
   [lược đồ sản xuất](../../../product/2-db/05-luoc-do-san-xuat.md).
   Tự phân biệt đơn, việc bếp, mẻ và hóa đơn.
4. Chọn một test ở `db/tests/`, đọc cách dựng dữ liệu và lỗi mong đợi.
   Sau đó chạy bộ kiểm bằng script để thấy ràng buộc được kiểm thật.
5. Lần một cửa ghi từ backend trong [be/internal/](../../../../be/internal/):
   tìm giao dịch, câu SQL, dữ liệu người thực hiện và cách xử lý lỗi database.
   Đối chiếu với [vai và quyền](../../../product/3-be/02-vai-va-quyen.md).

Trước lần sửa đầu tiên, hãy trả lời được: dữ liệu thuộc bảng nào, thao tác cần bao nhiêu
câu SQL trong cùng giao dịch, có giữ lịch sử và giá cũ không, và test nào sẽ phát hiện
nếu sửa sai. Nếu cần quyết luật nghiệp vụ còn chưa rõ, hãy hỏi người phụ trách thay vì
tự lấp chỗ trống bằng code.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/11-cong-chat-luong-pha-2.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [nhap-mon-database.md](../nhap-mon-database.md), dòng 320–340.

## Tự kiểm và gợi ý

Trước lần sửa đầu tiên cần trả lời những gì?

**Gợi ý trả lời.** Xác định bảng, các câu ghi cùng giao dịch, lịch sử và giá cũ cần giữ, cùng test bắt lỗi. Luật chưa rõ phải đưa người phụ trách quyết.
