# S5 — Ghi trọn một bản chụp

Ghi đơn, dòng món và chuỗi thành phần trong cùng giao dịch rồi kiểm đủ khi chốt.

Đây là thứ tự SQL rút từ [migration
menu](../../../../db/migrations/20260927140000_menu_gia.up.sql), [test bản
chụp](../../../../db/tests/i009_snapshot_survives_menu_change.sql) và cách diễn đơn trong
[scenario QR](../../../../db/scenario/s1_qr_tai_ban.sql). Các dữ liệu bắt buộc khác của đơn
đã được chuẩn bị hợp lệ. Chọn dòng món thường để học chuỗi bản chụp; đây không phải toàn
bộ cửa ghi của backend và không phải đoạn SQL để dán chạy trên database thật.

![S5 — Ghi trọn một bản chụp](hinh/02-s5-giao-dich.svg)

```mermaid
sequenceDiagram
    participant W as Cửa ghi trong ứng dụng
    participant D as PostgreSQL
    participant K as Bộ kiểm ràng buộc của giao dịch
    W->>D: BEGIN
    W->>D: Khai shop.actor_person_id và shop.revision_reason khi đường ghi cần
    W->>D: INSERT INTO sales_order và nhận id
    D->>K: Kiểm NOT NULL, CHECK và khóa ngoại không hoãn
    W->>D: INSERT INTO order_line với component_count và giá đã chụp
    D->>K: Xếp order_line_last_component_fkey để kiểm cuối giao dịch
    loop Từng vị trí của bản chụp thành phần
        W->>D: INSERT INTO order_line_component
        D->>K: Xếp order_line_component_line_fkey và order_line_component_previous_position_fkey
    end
    opt Có lựa chọn trên dòng món
        W->>D: INSERT INTO order_line_option với tên và phụ thu đã chụp
    end
    Note over D,K: DEFERRABLE INITIALLY DEFERRED được kiểm khi COMMIT nếu chưa yêu cầu kiểm sớm
    Note over D,K: db/migrations/20260927140000_menu_gia.up.sql
    alt Đã ghi đủ chuỗi và mọi ràng buộc đều hợp lệ
        W->>D: COMMIT
        D->>K: Kiểm các khóa ngoại hoãn
        K-->>D: Hợp lệ
        D-->>W: Giao dịch được ghi nhận
    else Thiếu vị trí cuối hoặc đứt chuỗi thành phần
        W->>D: COMMIT
        D->>K: Kiểm các khóa ngoại hoãn
        K-->>D: Vi phạm khóa ngoại
        D-->>W: COMMIT thất bại và giao dịch bị hủy
        W->>D: ROLLBACK để kết thúc xử lý lỗi nếu giao dịch còn mở
        Note over W,D: Không giữ lại nửa đơn đã ghi trong giao dịch lỗi
    end
```


Một lỗi `CHECK` có thể xảy ra ngay ở `INSERT`, khi đó ứng dụng đi thẳng tới nhánh hủy
giao dịch. Ba khóa hoãn trong hình chỉ giải quyết việc các phần của bản chụp phải cùng
có mặt ở cuối, không thay mọi kiểm tra khác.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/03-luoc-do-menu-gia.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 689–737.

## Tự kiểm và gợi ý

Nếu thiếu vị trí cuối thì INSERT đã qua có được giữ lại không?

**Gợi ý trả lời.** Không. Khóa hoãn làm COMMIT thất bại; giao dịch lỗi không giữ nửa đơn. CHECK khác vẫn có thể từ chối ngay khi INSERT.
