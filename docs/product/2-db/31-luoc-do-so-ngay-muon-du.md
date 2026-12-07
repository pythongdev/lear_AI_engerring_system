# Lược đồ lát số ngày muốn đủ

TQ-03 · 2026-12-01 · Codex thi công phiếu Claude theo ADR-149 điểm 7.
Tên, kiểu và ràng buộc thuộc
[`db/migrations/20261201120000_so_ngay_muon_du.up.sql`](../../../db/migrations/20261201120000_so_ngay_muon_du.up.sql).
File này giữ ý định, lý do và ánh xạ I-018 · I-025; hợp đồng kiểm do Claude viết trước
ở [`db/tests/tq03_supply_target_days.sql`](../../../db/tests/tq03_supply_target_days.sql).

## 1. Chỗ cất và lý do

| Cột | Ý định và ánh xạ ADR-149 |
|---|---|
| `supply_item.target_days` | Số ngày muốn đủ chủ quán đặt riêng cho từng thứ; kiểu integer, cho phép NULL, không DEFAULT (điểm 7) |

U-127 đã đóng ngày 2026-12-01: mỗi thứ một số, mặc định 3. Theo ADR-149 điểm 7,
NULL nghĩa là dùng mặc định 3 do backend áp; database không cất số 3 làm mặc định.
Dòng cũ và dòng mới chưa đặt số đều mang NULL. Đặt lại về mặc định là ghi NULL.

## 2. Ràng buộc và tầng bảo vệ

| Ràng buộc | Lý do và ánh xạ |
|---|---|
| `supply_item_target_days_positive_check` | CHECK (target_days > 0) từ chối 0 và số âm, vẫn nhận NULL; giữ miền số ngày đã chốt ở ADR-149 điểm 7 |

I-025: chỉ cất số ngày do chủ quán đặt. Lát này không thêm cột tổng, gợi ý mua
hay kết luận thiếu; gợi ý mua được tính lúc đọc theo ADR-149 điểm 8.

## 3. Quyền và vết

Cấp thêm UPDATE (target_days) trên supply_item cho shop_app. Vết dùng nguyên
trigger supply_item_record_revision_trg AFTER UPDATE gọi record_revision_capture(),
không thêm trigger. I-018: lần đặt số và lần trả về NULL đều giữ người sửa,
lý do và bản trước/sau trong record_revision; giao dịch khai shop.actor_person_id
và shop.revision_reason theo cơ chế vết hiện hành.

## 4. Đường lùi và ranh giới lát

File [down](../../../db/migrations/20261201120000_so_ngay_muon_du.down.sql) khoá
ACCESS EXCLUSIVE trên supply_item trước khi kiểm tra. Có dù một dòng mang
target_days khác NULL, kể cả thứ đã ngừng dùng, thì từ chối bằng
supply_item_target_days_in_use trước khi gỡ gì. Khi mọi giá trị đều NULL,
thu hồi quyền UPDATE của cột, gỡ ràng buộc rồi gỡ cột; trigger vết giữ nguyên.
Thứ tự và phép chứng minh xuôi → lùi → xuôi lại thuộc
[07-thu-tu-migration.md](07-thu-tu-migration.md) và
[`scripts/db-check.sh`](../../../scripts/db-check.sh).

Áp mặc định 3, trả dấu đang dùng mặc định, quyền chủ quán và cửa ghi kèm lý do
thuộc lát backend theo ADR-149 điểm 7.

Hợp đồng [tq03_supply_target_days.sql](../../../db/tests/tq03_supply_target_days.sql)
kiểm kiểu, NULL, không DEFAULT, từ chối 0/âm đúng tên ràng buộc, quyền shop_app
và vết trước/sau của lần đặt số rồi trả về NULL. Test
[i025_supply_numbers_entered_by_a_person.sql](../../../db/tests/i025_supply_numbers_entered_by_a_person.sql)
giữ danh sách cột đã duyệt của supply_item, có thêm target_days.
