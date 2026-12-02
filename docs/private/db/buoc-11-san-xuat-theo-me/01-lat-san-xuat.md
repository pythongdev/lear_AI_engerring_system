# P2-07 — Nhu cầu và phần phân bổ

Việc trạm là đích của phần mẻ, dựa trên dữ liệu món đã chụp.

**Cần đạt.** Đọc được phần việc của đơn và phần làm trong một mẻ theo ánh xạ **YC-06**,
**YC-07**, **I-019**, **I-020** tại [yêu cầu pha
1](../../../product/1-system-design/04-yeu-cau-du-lieu.md) và [bất
biến](../../../../quality/invariants.md).

**Đầu vào.** P2-03, P2-04, P2-12; bảng kế hoạch còn chỉ rõ những chỗ chưa được tự điền
về thao tác phục vụ. Migration dùng cả bản chụp của lát menu.

**Đầu ra.** [05-luoc-do-san-xuat.md](../../../product/2-db/05-luoc-do-san-xuat.md) và
[migration sản xuất](../../../../db/migrations/20260928130000_san_xuat_theo_me.up.sql).

**Thứ tự.** Muốn biết mẻ đã phân về đâu phải có đích là việc trạm của một đơn, và muốn
dựng việc phải biết các thành phần đã chụp.

**Ví dụ thật.** `production_batch_item` giữ cả `made_for_station_job_id` và
`station_job_id`; test
[i019_demand_splits_back_to_tables.sql](../../../../db/tests/i019_demand_splits_back_to_tables.sql)
đọc ngược về nguồn. Tên và ý nghĩa các liên kết được giải thích trong lát, không suy
rằng một mẻ chỉ thuộc một đơn.

**Nếu làm sai.** Một con số tổng đã làm có thể đúng mà không còn tách được phần của từng
đơn. Một quan hệ một-một bịa thêm giữa mẻ và đơn sẽ mất thông tin.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/05-luoc-do-san-xuat.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 952–979.

## Tự kiểm và gợi ý

Khi một phần của mẻ đổi nơi nhận, cột nào giữ nguồn ban đầu, cột nào giữ nơi nhận hiện tại, và bảng nào giữ lần chuyển?

**Gợi ý trả lời.** made_for_station_job_id giữ việc ban đầu, station_job_id giữ nơi nhận hiện tại, station_job_transfer giữ lần chuyển.
