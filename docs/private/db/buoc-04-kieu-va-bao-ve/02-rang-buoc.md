# Ràng buộc và thời điểm kiểm

Một câu INSERT đi qua chưa chứng minh cả giao dịch hợp lệ.

`NOT NULL` bắt buộc có giá trị. `CHECK` kiểm điều kiện trên dòng, chẳng hạn số lượng
phải dương. `UNIQUE` ngăn trùng; unique index có điều kiện có thể chỉ ngăn trùng ở những
dòng còn hoạt động. Khóa ngoại buộc dữ liệu liên quan tồn tại và, với khóa nhiều cột,
buộc cả tổ hợp giá trị khớp nhau.

Một số khóa ngoại là `DEFERRABLE INITIALLY DEFERRED`: chúng được kiểm ở lúc `COMMIT`. Ví
dụ, dòng món và tập thành phần đầy đủ phải được ghi trong cùng giao dịch. Một câu
`INSERT` chạy được chưa chứng minh giao dịch cuối cùng hợp lệ.

**Trigger** là logic PostgreSQL tự chạy khi thêm hoặc sửa dòng. Dự án dùng trigger cho
các luật vượt quá một `CHECK`, bao gồm ghi vết và bảo vệ dữ liệu ngày đã đối soát. Vì
vậy, khi đọc `\d` của bảng, hãy xem cả phần trigger và hàm mà trigger gọi.

**Khóa khi giao dịch chạy** ở backend giúp các thao tác đồng thời không cùng đọc trạng
thái cũ rồi ghi kết quả xung đột. Kiểm dữ liệu trước khi ghi ở Go không thay thế được
ràng buộc database hay khóa cần thiết.

Các luật bắt buộc có mã `I-...`, các quy ước dữ liệu có mã `QD-...`, quy ước code có mã
`QC-...`. Đây là mã để lần về tài liệu và phép kiểm, không phải tên bảng. Xem
[quality/invariants.md](../../../../quality/invariants.md) khi cần biết một luật bảo vệ
điều gì.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/03-luoc-do-menu-gia.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [nhap-mon-database.md](../nhap-mon-database.md), dòng 187–211.

## Tự kiểm và gợi ý

Khóa ngoại hoãn mặc định được kiểm lúc nào?

**Gợi ý trả lời.** DEFERRABLE INITIALLY DEFERRED mặc định kiểm khi COMMIT. Các phần của bản chụp phải cùng hợp lệ khi chốt giao dịch.
