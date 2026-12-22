# Lược đồ ảnh bộ món của khách

YEUTHICHMOI-09 · thi công theo ADR-168. Lời chủ repo 2026-12-21: ảnh lấy từ **danh sách cố định**, ảnh bị bỏ thì bộ **về ô
trống**. Tên, kiểu và ràng buộc do [migration](../../../db/migrations/20261221100000_anh_bo_mon.up.sql) sở hữu.

## Chỗ cất và quyền

| Bảng | Ý định |
|---|---|
| `customer_favourite_set` | Thêm cột `image_code`: mã ảnh trình bày khách chọn cho bộ; `NULL` = chưa chọn, trang vẽ ô trống |

Database chỉ kiểm **dạng** khoá (chữ thường, số, gạch nối, 1–40 ký tự) bằng `customer_favourite_set_image_code_format_check`.
Danh sách khoá hợp lệ là enum `FavouriteSetImageKey` của hợp đồng (`docs/product/3-be/openapi.yaml`), cửa ghi bộ kiểm trước khi
ghi (ADR-168 điểm 2–3): bỏ một ảnh khỏi danh sách không cần migration và không làm hỏng dòng cũ; cửa đọc trả `null` cho khoá đã
rời danh sách (điểm 4). Đây là ảnh khách chọn cho bộ, không phải ảnh của thực đơn — ADR-145 điểm 3 (không chụp giá, tên, ảnh món)
đứng nguyên. Vai ghi được UPDATE thêm `image_code`, như `name`. Cột mang hậu tố `_code` theo `QD-61` (mã giá trị, không phải văn
bản cho người đọc); API gọi trường này là `image_key` (ADR-168).

## Đối chiếu và đường lùi

`db/tests/yt09_favourite_set_image_key.sql` giữ tầng 1: thêm không ảnh, thêm có ảnh, đổi và bỏ mã ảnh bằng vai ghi; khoá sai dạng
bị ràng buộc từ chối. `db/tests/yt03_customer_favourite.sql` đọc lại danh sách cột kèm `image_code`. Lát không thêm bất biến
`I-0xx`: ảnh không đổi giá, không vào đơn (ADR-168 điểm 7).

Down khoá bảng và từ chối khi còn bộ đã chọn ảnh — lùi sẽ mất lựa chọn của khách. Khi không còn khoá nào mới thu quyền, gỡ
ràng buộc và cột.
