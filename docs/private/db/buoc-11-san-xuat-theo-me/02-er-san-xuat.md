# S3e — Từ việc trạm tới mẻ

Sơ đồ sản xuất giữ nhu cầu, mẻ, phân bổ, chuyển phần và ghi nhận làm sai.

## Cách đọc ví dụ

Đi từ order_line_component đã chụp tới station_job để thấy nhu cầu của việc.
production_batch_item nối phần làm thực tế của production_batch với việc nhận. Hai cột
made_for_station_job_id và station_job_id giúp phân biệt nguồn ban đầu với nơi nhận hiện
tại; station_job_transfer giữ lần chuyển giữa hai việc.

![S3e — Từ việc trạm tới mẻ](hinh/01-s3e-er-san-xuat.svg)

```mermaid
erDiagram
    menu_component_station {
        bigint id PK
        bigint menu_component_id FK
        text station_code
        timestamptz created_at
    }
    station_job {
        bigint id PK
        bigint sales_order_id FK
        bigint order_line_id FK
        bigint order_line_component_id FK
        text station_code
        integer line_quantity FK
        integer component_quantity FK
        integer unit_limit
        integer position
        text status
        bigint id_if_made_or_served FK, UK
        timestamptz created_at
    }
    production_batch {
        bigint id PK
        timestamptz made_at
        timestamptz rolled_back_at
        boolean is_rolled_back
        timestamptz created_at
        bigint made_by_person_id FK
        bigint rolled_back_by_person_id FK
    }
    production_batch_item {
        bigint id PK, FK
        bigint production_batch_id FK
        bigint made_for_station_job_id FK
        bigint station_job_id FK
        boolean batch_rolled_back FK
        bigint live_station_job_id FK, UK
        bigint transferred_station_job_id FK
        timestamptz created_at
    }
    station_job_transfer {
        bigint id PK
        bigint production_batch_item_id FK
        bigint from_station_job_id FK
        bigint to_station_job_id FK
        timestamptz transferred_at
        timestamptz created_at
        bigint person_id FK
    }
    wrong_make_note {
        bigint id PK
        bigint station_job_id FK
        bigint sales_order_id FK
        bigint live_station_job_id FK, UK
        text note
        bigint person_id FK
        timestamptz created_at
        timestamptz cancelled_at
        bigint cancelled_by_person_id FK
    }
    menu_component {
        bigint id PK
        text name UK
    }
    sales_order {
        bigint id PK
        text status
    }
    order_line {
        bigint id PK, FK
    }
    order_line_component {
        bigint id PK
    }
    person {
        bigint id PK
        text display_name
    }
    menu_component ||..o{ menu_component_station : "menu_component_id"
    sales_order ||..o{ station_job : "sales_order_id"
    order_line o|..o{ station_job : "order_line_id và sales_order_id và line_quantity"
    order_line_component o|..o{ station_job : "order_line_component_id và order_line_id và component_quantity"
    production_batch_item o|..o| station_job : "id_if_made_or_served"
    person ||..o{ production_batch : "made_by_person_id"
    person o|..o{ production_batch : "rolled_back_by_person_id"
    production_batch ||..o{ production_batch_item : "production_batch_id và batch_rolled_back"
    station_job ||..o{ production_batch_item : "made_for_station_job_id"
    station_job ||..o{ production_batch_item : "station_job_id"
    station_job_transfer o|..o| production_batch_item : "id và transferred_station_job_id"
    station_job o|..o| production_batch_item : "live_station_job_id"
    production_batch_item ||..o{ station_job_transfer : "production_batch_item_id"
    station_job ||..o{ station_job_transfer : "from_station_job_id"
    station_job ||..o{ station_job_transfer : "to_station_job_id"
    person ||..o{ station_job_transfer : "person_id"
    station_job ||..o{ wrong_make_note : "station_job_id và sales_order_id"
    sales_order ||..o{ wrong_make_note : "sales_order_id"
    person ||..o{ wrong_make_note : "person_id"
    person o|..o{ wrong_make_note : "cancelled_by_person_id"
    station_job o|..o| wrong_make_note : "live_station_job_id"
```


`wrong_make_note` và miền trạng thái mở rộng của `station_job` là bổ sung sau lát đầu
tiên. Nguồn là [migration ghi
chú](../../../../db/migrations/20261001130000_banh_lam_sai.up.sql) và [migration trạng thái
việc](../../../../db/migrations/20261022120000_huy_viec_khi_dong_phien.up.sql). Không dùng
phần ER này để tự suy các mũi tên chuyển trạng thái.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/05-luoc-do-san-xuat.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 980–1089.

## Tự kiểm và gợi ý

Có thể tự suy mũi tên trạng thái từ ER này không?

**Gợi ý trả lời.** Không. ER cho cấu trúc và liên kết; ghi chú làm sai và miền trạng thái mở rộng đến từ migration bổ sung, còn chuyển tiếp phải đọc owner vòng đời.
