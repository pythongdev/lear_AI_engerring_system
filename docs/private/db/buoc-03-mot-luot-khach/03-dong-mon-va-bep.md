# Dòng món và việc bếp

Dòng món nói khách gọi gì; việc bếp và mẻ nói phần cần làm và đã làm.

Một suất bán có thể gồm nhiều thành phần. `station_job` biểu diễn nhu cầu bếp theo trạm
và dữ liệu dòng món; `production_batch` ghi mẻ làm thực tế. `production_batch_item` nối
phần của mẻ với việc bếp nhận nó.

Không thể suy ra khách đã được phục vụ chỉ từ việc đơn tồn tại. Hãy đọc nhóm sản xuất,
đặc biệt các ràng buộc số đã làm và số đã ra bàn.

## Theo một suất bán

Khách gọi một suất, nhưng suất có thể gồm nhiều thành phần.
Dòng món giữ điều khách gọi; từng nhu cầu bếp được biểu diễn qua việc trạm.

Khi bếp làm một mẻ, bản ghi mẻ giữ lần làm thực tế.
Phần của mẻ được nối tới việc nhận nó bằng `production_batch_item`.

Vì vậy, lần theo quan hệ chưa đủ để kết luận món đã tới tay khách.
Cần đọc các ràng buộc của số đã làm và số đã ra bàn trong lát sản xuất.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/05-luoc-do-san-xuat.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [nhap-mon-database.md](../nhap-mon-database.md), dòng 133–141.

## Tự kiểm và gợi ý

Đơn tồn tại đã chứng minh món đến tay khách chưa?

**Gợi ý trả lời.** Chưa. Cần đọc việc bếp, phân bổ mẻ và các dấu phục vụ.
