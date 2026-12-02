# Database, schema và vai kết nối

Máy dev dùng PostgreSQL 17, schema shop và hai vai kết nối có nhiệm vụ khác nhau.

Dự án dùng **PostgreSQL 17**, chạy bằng Docker Compose. Cấu hình máy phát triển nằm ở
[compose.yaml](../../../../compose.yaml).

| Thành phần | Ý nghĩa |
|---|---|
| Database `banhcuon` | Database làm việc trên máy dev |
| Schema `shop` | Không gian tên chứa bảng nghiệp vụ, ví dụ `shop.sales_order` |
| Vai PostgreSQL `shop_owner` | Chủ schema, dùng chạy migration |
| Vai PostgreSQL `shop_app` | Vai backend dùng đọc, thêm, sửa; không được xoá cứng dữ liệu nghiệp vụ |
| `public.schema_migrations` | Công cụ migration ghi phiên bản đã chạy và trạng thái `dirty` |
| Cổng `127.0.0.1:5433` | Cổng mặc định trên máy dev; có thể đổi qua `DB_PORT` |

Vai PostgreSQL là quyền kết nối database. Nó khác vai nghiệp vụ của người trong quán,
được biểu diễn qua dữ liệu `person` và kiểm quyền ở backend.

Server để UTC; kết nối phải đặt múi giờ của quán tường minh theo [quy ước
code](../../../product/2-db/10-quy-uoc-code.md), mục `QC-06`. Database của bộ kiểm được
dựng riêng, không dùng database làm việc của bạn.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/10-quy-uoc-code.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [nhap-mon-database.md](../nhap-mon-database.md), dòng 49–69.

## Tự kiểm và gợi ý

shop_app có phải vai nghiệp vụ của một người trong quán không?

**Gợi ý trả lời.** Không. Đây là vai PostgreSQL dùng cho kết nối backend. Người trong quán được biểu diễn bằng person và kiểm quyền ở backend.
