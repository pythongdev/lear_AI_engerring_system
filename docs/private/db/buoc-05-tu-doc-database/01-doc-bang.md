# Mở psql và đọc thử

Dựng database dev rồi dùng các truy vấn chỉ đọc để xem cấu trúc và dữ liệu đã chụp.

Chạy từ thư mục gốc repo, với Docker đang hoạt động:

```bash
make setup
make psql
```

`make setup` bật database, chạy migration và nạp dữ liệu mồi. Cách chạy chi tiết và xử
lý lỗi ở [chạy database trên máy](../../../guideline/chay-database-tren-may.md). Các ví dụ
dưới đây chỉ đọc; database mới nạp mồi có thể chưa có đơn bán hàng.

Trong `psql`, thử:

```text
\dt shop.*
\d shop.sales_order
\d shop.order_line
\x auto
```

Xem phiên bản, múi giờ và sổ migration:

```sql
SELECT version();
SHOW TimeZone;
SELECT version, dirty FROM public.schema_migrations;
```

Đọc các dòng món gần đây bằng dữ liệu đã chụp:

```sql
SELECT o.id AS order_id, o.channel_code, o.status,
       l.id AS line_id, l.item_name, l.quantity,
       l.unit_price_vnd, l.line_total_vnd, l.priced_at
FROM shop.sales_order AS o
JOIN shop.order_line AS l ON l.sales_order_id = o.id
ORDER BY o.id DESC, l.id
LIMIT 30;
```

Xem bàn nào đang thuộc phiên chưa đóng:

```sql
SELECT t.label, s.id AS session_id, s.status
FROM shop.table_session_member AS m
JOIN shop.dining_table AS t ON t.id = m.dining_table_id
JOIN shop.table_session AS s ON s.id = m.table_session_id
WHERE NOT m.session_closed
ORDER BY t.label;
```

Hai truy vấn minh họa các bẫy thường gặp. Truy vấn dòng món không lấy tên từ menu hiện
tại. Truy vấn bàn đang dùng không chỉ kiểm `status = 'open'`, vì phiên đang phục vụ hoặc
chờ thanh toán cũng chưa đóng.

Gõ `\q` để thoát. `make stop` giữ dữ liệu; `make reset` xoá sạch database làm việc rồi
dựng lại, nên chỉ dùng khi chủ động muốn bỏ dữ liệu trên máy dev.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/02-luoc-do-ban-hang.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [nhap-mon-database.md](../nhap-mon-database.md), dòng 225–284.

## Tự kiểm và gợi ý

Vì sao truy vấn bàn đang dùng kiểm NOT session_closed?

**Gợi ý trả lời.** Vì phiên đang phục vụ hoặc chờ thanh toán cũng chưa đóng; chỉ lọc open sẽ bỏ sót chúng.
