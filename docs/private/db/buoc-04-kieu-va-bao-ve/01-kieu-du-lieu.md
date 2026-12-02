# Đọc ý nghĩa từ kiểu và hậu tố

Tiền, thời điểm, ngày bán và lượng lẻ không dùng chung một cách biểu diễn.

| Dạng cột | Cách hiểu |
|---|---|
| `id`, hậu tố `_id` | Khóa chính và khóa ngoại kiểu `bigint` |
| Hậu tố `_vnd` | Tiền nguyên đồng bằng `bigint`, không dùng số thực |
| Hậu tố `_at` | Thời điểm bằng `timestamptz` |
| `sale_date` | Ngày bán bằng `date`, có ý nghĩa nghiệp vụ riêng |
| `status`, `code`, hậu tố `_code` | Mã máy đọc dạng `text`, phân biệt hoa thường |
| Hậu tố `_measure` | Lượng có thể lẻ bằng `numeric`; không phải kiểu tiền |
| Hậu tố `_image` | Bản chụp dòng dạng `jsonb` trong vết thay đổi |

`timestamptz` biểu diễn một thời điểm; cách hiển thị phụ thuộc múi giờ kết nối.
`sale_date` là ngày nghiệp vụ. Đừng mặc định dùng `created_at::date` cho mọi báo cáo:
khoản thu nợ hay nhập lại từ sổ giấy có thể có mốc ghi khác ngày mà nghiệp vụ muốn tính.
Đọc [quy ước dữ liệu](../../../product/2-db/01-quy-uoc-du-lieu.md) và [thời gian, ngày
bán](../../../product/1-system-design/02-thoi-gian-ngay-ban.md).

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/01-quy-uoc-du-lieu.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [nhap-mon-database.md](../nhap-mon-database.md), dòng 169–186.

## Tự kiểm và gợi ý

Vì sao created_at::date không luôn là ngày cần cộng tiền?

**Gợi ý trả lời.** created_at là mốc ghi; ngày bán phải theo ý nghĩa nghiệp vụ. Thu nợ hoặc nhập bù có thể cần mốc tính tiền khác.
