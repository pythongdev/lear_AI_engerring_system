# Lược đồ lát đánh giá theo kỳ và sổ ghi chú

NV-04 · 2026-12-04 · Codex thi công phiếu Claude theo **ADR-150 điểm 3–4**, chủ repo duyệt 2026-12-03.
Tên, kiểu và ràng buộc thuộc
[`db/migrations/20261204130000_danh_gia_ghi_chu.up.sql`](../../../db/migrations/20261204130000_danh_gia_ghi_chu.up.sql)
(ADR-053 luật 2). File này giữ **ý định, lý do và ánh xạ** ADR-150; test Claude viết trước ở
`db/tests/nv04_staff_review_note.sql`. Lát dùng người và vết của
[`06-luoc-do-nguoi-va-vet.md`](06-luoc-do-nguoi-va-vet.md), theo khuôn ẩn có người ẩn của
[`17-luoc-do-dao-tao.md`](17-luoc-do-dao-tao.md).

Lời nền thuộc `master_plan/shop-facts.md` §8.7 **Lượt 2026-12-03**, điểm 2 và 4. Đó là lời chủ repo,
chưa có xác nhận lời đến từ chủ quán; lựa chọn thiết kế thuộc ADR-150, không thay lời ở owner.
Đánh giá do chủ quán ghi; máy không chấm điểm hay xếp hạng người làm.

## 1. Hai bảng và lý do

| Bảng | Ý định và ánh xạ ADR-150 |
|---|---|
| `staff_review` | Một đánh giá cho một người một kỳ (điểm 3; lời nền điểm 2): kỳ ngày · tuần · tháng, ngày đầu kỳ, mức Tốt · Đạt · Cần cố gắng, nhận xét có thể thiếu, người viết, lúc viết và dấu ẩn |
| `staff_note` | Sổ ghi chú riêng về một người (điểm 4; lời nền điểm 4): nội dung bắt buộc, người viết, lúc viết và dấu ẩn; tách khỏi đào tạo và đánh giá |

Hai bảng dùng khoá `id` identity (QD-10), `worker_person_id`, `person_id` và `hidden_by_person_id`
đều có khoá ngoại về `person` (QD-11), không xoá hay cập nhật dây chuyền. Người viết mặc định từ
`actor_person_id()`, `created_at` do database cấp bằng `now()` (QD-34). Tên và hậu tố theo QD-01,
QD-03; `remark` và `body` so tiếng Việt bằng `COLLATE "vi-x-icu"` (QD-60).

`period_code` nhận `day`, `week`, `month`; kỳ tuần bắt đầu thứ Hai (`isodow = 1`), kỳ tháng bắt đầu
mùng 1. `rating_code` nhận `good`, `ok`, `needs_work`. Nhận xét `NULL` được, có thì không trắng;
nội dung ghi chú bắt buộc và không trắng, dùng `btrim` theo khuôn đào tạo. Chỉ một đánh giá sống cho
mỗi `(worker_person_id, period_code, period_start_date)`; ẩn rồi được ghi dòng mới cho kỳ ấy. Ba loại
kỳ độc lập, nên một ngày có thể đồng thời thuộc đánh giá ngày, tuần và tháng.

## 2. Quyền và vết cập nhật

`shop_app` có SELECT, INSERT trên cả hai bảng, không có DELETE hay TRUNCATE (QD-50). Thu quyền
UPDATE toàn bảng do QC-03 cấp mặc định, rồi chỉ cấp các cột sau:

| Bảng | Cột được UPDATE |
|---|---|
| `staff_review` | `rating_code`, `remark`, `hidden_at`, `hidden_by_person_id` |
| `staff_note` | `hidden_at`, `hidden_by_person_id` |

Đánh giá sửa mức và nhận xét tại chỗ; ghi chú chỉ thêm và ẩn, ghi lại là dòng mới. Vai ứng dụng không
đổi người được ghi, người viết, lúc viết hay kỳ đánh giá. Cặp mốc/người ẩn phải cùng có hoặc cùng
trống; mốc ẩn không trước lúc tạo, theo khuôn `training_record`.

Cả hai bảng có trigger `AFTER UPDATE … FOR EACH ROW` gọi `record_revision_capture()` (QD-52).
Giao dịch sửa/ẩn phải khai người và lý do theo chế độ vết hiện hành; bản trước/sau được giữ cùng
giao dịch. Phép kiểm QD-52 trong `db/reconcile/qd.sql` kiểm việc gắn trigger và trạng thái bật.

## 3. Tầng bảo vệ và bằng chứng

| Yêu cầu · nguồn | Nơi giữ | Bằng chứng |
|---|---|---|
| Kỳ, ngày đầu kỳ, mức và nhận xét hợp lệ — ADR-150 điểm 3 | Tầng 1: bốn CHECK về kỳ, ngày đầu kỳ, mức và nhận xét, đúng tên đã chốt ở đầu test | `db/tests/nv04_staff_review_note.sql`: từng dữ liệu sai phải trả đúng tên ràng buộc |
| Một đánh giá sống mỗi người mỗi kỳ, ba loại kỳ độc lập — ADR-150 điểm 3 | Tầng 1: chỉ mục duy nhất có điều kiện `hidden_at IS NULL` | Cùng test: từ chối trùng tuần, nhận ngày/tuần/tháng, ẩn rồi ghi lại |
| Sửa đánh giá có vết, ghi chú không sửa nội dung — ADR-150 điểm 3–4, QD-52 | Quyền UPDATE theo cột; tầng 2: trigger vết trên cả hai bảng | Cùng test: vai ứng dụng sửa/ẩn được, đổi kỳ và sửa nội dung ghi chú bị từ chối, đọc vết đổi mức; phép kiểm QD-52 |
| Ẩn có người ẩn, không xoá cứng — ADR-150 điểm 3–4, QD-50 | Tầng 1: CHECK dấu cặp, mốc ẩn, khoá ngoại; quyền không cấp xoá | Cùng test: ẩn thiếu người bị từ chối; phép kiểm QD-50 kiểm quyền |

**Chỉ chủ quán đọc là luật cửa ở tầng 3, không phải database.** NV-07 dựng các cửa đọc/ghi và kiểm
lớp chủ quán theo ADR-150; quyền SELECT của `shop_app` không phân biệt vai người dùng. Lát này chưa
có cửa nào dùng hai bảng, không thêm invariant mới về quyền đọc. Bảng tên từ chối trong
`docs/product/3-be/openapi.yaml` ghi các tên mới là `unreviewed`, riêng khoá chính là `internal`
theo khuôn bảng chưa có cửa; NV-07 xét lại khi dựng cửa.

## 4. Đường lùi

Bước 56 trong [`07-thu-tu-migration.md`](07-thu-tu-migration.md). File
[`down`](../../../db/migrations/20261204130000_danh_gia_ghi_chu.down.sql) khoá cả hai bảng trước khi
đếm để không có lần ghi chen vào. Có dù một dòng, kể cả đã ẩn, thì từ chối trước khi gỡ gì
(ADR-065 luật 2). Hai bảng rỗng mới gỡ trigger và bảng theo thứ tự ngược, cùng sequence, quyền và
chỉ mục của chúng; không gỡ hàm vết chung. Lùi khi đã có dữ liệu phải là migration mới đi tới.

Không thêm dữ liệu mồi cho lát này. `./scripts/db-check.sh` kiểm xuôi · lùi · xuôi lại, chạy test
Claude và phép kiểm QD; kết quả thực chạy thuộc báo cáo bàn giao, không suy từ việc có file test.
