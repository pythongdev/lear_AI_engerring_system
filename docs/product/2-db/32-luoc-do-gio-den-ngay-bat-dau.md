# Lược đồ lát giờ đến và ngày bắt đầu làm

NV-03 · 2026-12-04 · Codex thi công phiếu Claude theo **ADR-150 điểm 1–2**, chủ repo duyệt 2026-12-03.
Tên, kiểu và ràng buộc thuộc
[`db/migrations/20261204120000_gio_den_ngay_bat_dau.up.sql`](../../../db/migrations/20261204120000_gio_den_ngay_bat_dau.up.sql)
(ADR-053 luật 2). File này giữ **ý định, lý do và ánh xạ** ADR-150; test Claude viết trước ở
`db/tests/nv03_arrival_start_date.sql`. Lát thêm cột vào hai bảng đã có của
[`13-luoc-do-cham-cong.md`](13-luoc-do-cham-cong.md) và
[`06-luoc-do-nguoi-va-vet.md`](06-luoc-do-nguoi-va-vet.md), không dựng bảng mới.

Lời nền thuộc `master_plan/shop-facts.md` §8.7 **Lượt 2026-12-03**, điểm 1 và 3. Đó là lời chủ repo,
chưa có xác nhận lời đến từ chủ quán; lựa chọn thiết kế thuộc ADR-150, không thay lời ở owner.
Vế giờ đến tuỳ chọn ánh xạ tới **I-027, Sửa 2026-12-04** tại
[`quality/invariants.md`](../../../quality/invariants.md), thay vế cũ không cất giờ tới.

## 1. Cột thêm và lý do

| Bảng · cột | Ý định và ánh xạ ADR-150 |
|---|---|
| `attendance_day.arrived_at` | Giờ đến tuỳ chọn, ghi cùng lần tick (điểm 1; lời nền điểm 1). Ô đã có và lần tick không nhập giờ giữ `NULL`; không lấy lúc máy ghi làm giờ đến. Hậu tố mốc theo QD-03, QD-30 |
| `person.start_date` | Ngày bắt đầu do chủ quán nhập (điểm 2; lời nền điểm 3). `NULL` nghĩa là chưa nhập; không thay bằng `created_at`. Hậu tố ngày cùng khuôn `work_date`, QD-03 cấm `_on` |

Hai cột không có giá trị mặc định. Lát không bổ sung số điện thoại, ngưỡng đi muộn hay phép tính lương.

## 2. Quyền và vết cập nhật

`shop_app` đã có INSERT toàn bảng `attendance_day` nên ghi được giờ đến ngay khi tick. Bước 10 chỉ cấp
UPDATE ba dấu huỷ `cancelled_at`, `cancelled_by_person_id`, `cancel_note`; lát này giữ nguyên danh sách ấy,
không cấp UPDATE `arrived_at`. Ghi sai giờ thì huỷ ô rồi tick lại theo ADR-150 điểm 1; vết huỷ dùng cơ chế
sẵn có của lát chấm công.

Đã kiểm cấu hình `db/init/001-vai-va-schema.sql` và các migration trước bước này: `person` nhận SELECT,
INSERT, UPDATE toàn bảng theo QC-03 và chưa bị thu hồi quyền UPDATE. Vì vậy `start_date` sửa được qua quyền
sẵn có; không cần GRANT lặp, không cấp thêm quyền cho cột khác. Trigger `record_revision_capture` của
`person` chụp bản trước/sau có cả ngày bắt đầu (QD-52, ADR-150 điểm 2); giao dịch sửa vẫn phải khai người
và lý do theo chế độ vết hiện hành.

## 3. Tầng bảo vệ và bằng chứng

| Yêu cầu · nguồn | Nơi giữ | Bằng chứng |
|---|---|---|
| Hai giá trị tuỳ chọn, không suy từ lúc tạo — ADR-150 điểm 1–2 | Hai cột mới, không DEFAULT | `db/tests/nv03_arrival_start_date.sql`: đọc kiểu, khả năng NULL và mặc định; tick có/không giờ; đặt và bỏ ngày bắt đầu |
| Giờ chỉ ghi lúc tick, sửa qua huỷ rồi tick lại — ADR-150 điểm 1 | Quyền INSERT toàn bảng và UPDATE giới hạn của `attendance_day` | Cùng test: `shop_app` ghi được giờ khi INSERT, UPDATE giờ bị từ chối |
| Đổi ngày bắt đầu có vết — ADR-150 điểm 2, QD-52 | Tầng 2: trigger vết sẵn có của `person` | Cùng test: đọc bản trước `NULL`, bản sau có ngày trong `record_revision` |

**Backend, tầng 3** kiểm `arrived_at` rơi vào `work_date` theo múi giờ quán và không ở tương lai;
backend cũng từ chối `start_date` sau hôm nay (ADR-150 điểm 1–2). Lát database không thêm CHECK hay
trigger cho các phép kiểm thời gian này. Các cửa ở NV-05 và NV-06 thực hiện chúng; FE không thay ngày
bắt đầu chưa nhập bằng ngày tạo người.

## 4. Đường lùi

Bước 55 trong [`07-thu-tu-migration.md`](07-thu-tu-migration.md). File
[`down`](../../../db/migrations/20261204120000_gio_den_ngay_bat_dau.down.sql) khoá cả hai bảng trước khi
kiểm để không có lần ghi chen vào. Có dù một giờ đến hoặc ngày bắt đầu khác `NULL` thì từ chối trước
khi gỡ gì, kể cả giờ trên ô đã huỷ (ADR-065 luật 2). Chỉ khi cả hai cột còn rỗng mới gỡ đúng hai cột;
dòng cũ và quyền cũ giữ nguyên. Lùi khi đã có dữ liệu phải là một migration mới đi tới theo QC-05.

`./scripts/db-check.sh` kiểm xuôi · lùi · xuôi lại và chạy test đã trỏ ở trên; kết quả thực chạy thuộc
báo cáo bàn giao, không suy từ việc có file test.
