# Ba câu hỏi khi đọc dữ liệu

Hãy tách khách gọi gì, bếp làm gì và tiền đi đâu khi đọc một lần bán.

Bài nhập môn dành cho dev mới: hiểu câu chuyện dữ liệu, tìm bảng và đọc luồng trước khi
sửa code. Nguồn được biên soạn ngày 2026-10-11 từ cây làm việc khi ấy có một số
migration chưa commit. Bộ bước này được sắp lại ngày 2026-12-02 trên nền 11a842f.

Bài học chỉ đường; schema và luật vẫn thuộc owner. Tên bảng, cột, kiểu và ràng buộc phải
kiểm ở [db/migrations/](../../../../db/migrations/). Ý định thiết kế nằm trong [tài liệu
database](../../../product/2-db/). Nếu nội dung ở đây lệch nguồn đó, hãy theo nguồn đó và
cập nhật hướng dẫn này.

## 1. Dự án cần database để làm gì?

Hệ thống phục vụ bán hàng và quản trị cho một quán ăn. Một lượt khách có thể gọi nhiều
lần, ghép bàn, chọn thêm tùy chọn, trả bằng tiền mặt và chuyển khoản, hoặc còn nợ. Bếp
lại làm theo mẻ, nên một mẻ có thể phục vụ nhiều đơn.

Database cần giữ được cả hiện trạng và lịch sử: khách đã gọi gì, giá nào đã áp, bếp đã
làm bao nhiêu, ai thu tiền và ai sửa dữ liệu. Vì vậy, đây không chỉ là vài bảng `order`
và `product` như bài tập CRUD.

Khi đọc, hãy tách ba câu hỏi: **khách gọi gì**, **bếp làm gì**, **tiền đi đâu**. Chúng
liên quan nhưng có bảng và vòng đời riêng. Ví dụ, hủy đơn không tự có nghĩa là đã hoàn
tiền cho khách.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/04-luoc-do-duong-tien.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [nhap-mon-database.md](../nhap-mon-database.md), dòng 1–26.

## Tự kiểm và gợi ý

Hủy đơn có đủ để kết luận khách đã được hoàn tiền không?

**Gợi ý trả lời.** Không. Đơn và đường tiền có dữ liệu, vòng đời riêng; phải đọc bản ghi hoàn tiền.
