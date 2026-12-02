# Bản đồ quan hệ của một lượt khách

Quan hệ nối bàn tới phiên, đơn, dòng món, việc bếp và hóa đơn.

## Cách đọc ví dụ

Theo một phiên tới các lượt gọi, rồi xuống dòng món. Từ đơn nhìn sang việc bếp; từ phiên
nhìn sang hóa đơn. Một mẻ nối tới các phần phân bổ, mỗi phần lại có việc bếp nhận nó.
Các nhánh cho thấy gọi món, làm món và chốt tiền liên quan nhưng không phải cùng một bản
ghi.

Sơ đồ sau chỉ thể hiện các quan hệ chính để học; xem migration để biết đầy đủ khóa ngoại
và điều kiện của chúng.

![Bản đồ quan hệ của một lượt khách](hinh/01-a-01-quan-he.svg)

```mermaid
erDiagram
    dining_table ||--o{ table_session_member : tham_gia
    table_session ||--o{ table_session_member : gom_ban
    table_session ||--o{ sales_order : gom_luot_goi
    sales_order ||--o{ order_line : gom_dong_mon
    menu_item ||--o{ order_line : mon_goc
    order_line ||--o{ order_line_component : chup_thanh_phan
    order_line ||--o{ order_line_option : chup_lua_chon
    sales_order ||--o{ station_job : viec_bep
    production_batch ||--o{ production_batch_item : phan_bo
    station_job ||--o{ production_batch_item : nhan_phan_bo
    table_session ||--o| bill : hoa_don_phien
```

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/02-luoc-do-ban-hang.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [nhap-mon-database.md](../nhap-mon-database.md), dòng 93–112.

## Tự kiểm và gợi ý

Sơ đồ học này có thay được toàn bộ khóa ngoại của migration không?

**Gợi ý trả lời.** Không. Nó chỉ chọn quan hệ chính; điều kiện đầy đủ và khóa ghép nằm trong migration.
