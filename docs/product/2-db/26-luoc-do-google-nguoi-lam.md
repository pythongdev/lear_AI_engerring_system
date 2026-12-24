# Lược đồ liên kết Google với quyền làm việc

T-278 · 2026-11-01 · Codex thi công theo quyền lead chủ repo cho phép và thiết kế ADR-135.
Tên, kiểu, ràng buộc và trigger do
[`db/migrations/20261101120000_google_work_access.up.sql`](../../../db/migrations/20261101120000_google_work_access.up.sql)
sở hữu; mục này ghi ý định và cách kiểm, không thay migration.

## 1. Chỗ cất và ranh giới

| Bảng | Ý định |
|---|---|
| `account_google_identity` | Dấu chủ quán gắn một Google đã được xác minh với một tài khoản người làm hoạt động; chỉ thêm, không tạo vai hoặc mật khẩu |

`account_id` duy nhất trỏ `account`; `customer_google_identity_id` duy nhất trỏ
`customer_google_identity`. Subject tiếp tục thuộc `customer_google_identity.google_sub_code`,
không chép subject hoặc Gmail vào bảng mới. Một Google nối nhiều nhất một tài khoản người làm;
một tài khoản người làm nhận nhiều nhất một Google. Hai không gian vẫn độc lập: cookie khách
không thành cookie người làm, và bảng khách không có khoá ngoại mới tới người của quán (I-035).

`id` là khoá bigint identity theo QD-01. `created_at` lấy thời gian giao dịch.
`created_by_person_id` lưu đúng actor của giao dịch, trỏ `person` chỉ để biết ai cấp;
người đăng nhập được tìm qua `account_id`, không qua cột actor ấy. Account Google-only
không bị đòi bản mật khẩu khi gắn; service vẫn giữ quy tắc mật khẩu tạm của I-033.

## 2. Quyền, tranh chấp và vết

`account_google_identity_guard()` khoá account trước INSERT, từ chối account chưa hoạt động,
người cấp không phải chủ quán hoặc không trùng `shop.actor_person_id`. Dòng cha không tồn tại
được để khoá ngoại trả lỗi đúng tên. SELECT/INSERT và sequence theo mặc định QC-03; UPDATE,
DELETE bị thu hồi; TRUNCATE không được cấp. Không có thao tác xoá/cập nhật dây chuyền (QD-50/51).

Bảng mới mang trigger chuẩn AFTER UPDATE của QD-52. Khi gắn Google vào một account đã có,
`account_google_identity_capture_added_line()` ghi vết trên account cha theo cùng khuôn I-018
của các dòng con: before/after chứa tập `account_google_identity`, lý do giao dịch và actor.
Service phải khai `shop.revision_reason` trước khi thêm vào account cũ. Account và link tạo
cùng giao dịch là nội dung lúc tạo, không bịa một lần sửa; cột người cấp/mốc tạo vẫn có đủ.

Khoá account trong trigger làm INSERT liên kết và thao tác khoá account xếp hàng trên cùng dòng.
Sau khi đã cấp, account có thể bị khoá như bình thường; liên kết và lịch sử vẫn giữ nguyên.
Phép đối chiếu không coi việc account đang khoá là một liên kết sai — phiên làm việc còn hiệu lực
của account khoá thuộc phép I-033/2, không phải phép I-037.

## 3. Regression, đối chiếu và đường lùi

`db/tests/i037_staff_google_identity.sql` được viết trước migration. Test RED phải kêu vì
`account_google_identity` chưa tồn tại; sau migration kiểm chủ quán/actor, account hoạt động,
FK, hai chiều duy nhất, UPDATE/DELETE bị cấm, vết dòng con và rollback khi xung đột để không
còn account/person mồ côi. Test quyền HTTP, token Google, cookie, thu hồi và bắt đầu quầy thuộc BE.

`db/reconcile/i037.sql` gồm bốn tập phải rỗng: I-037/1 thiếu tham chiếu/người cấp/mốc,
I-037/2 liên kết trùng, I-037/3 thiếu vết thêm dòng con và I-037/4 quyền sửa/xoá/truncate của ứng dụng.

Đường lùi ở
[`db/migrations/20261101120000_google_work_access.down.sql`](../../../db/migrations/20261101120000_google_work_access.down.sql)
khoá `account_google_identity` trước khi xét, từ chối bằng
`account_google_identity_rollback_check` khi đã có dòng. Chỉ bảng rỗng mới gỡ, không gỡ dữ liệu
cấp quyền đã ghi. Thứ tự migration thuộc [07-thu-tu-migration.md](07-thu-tu-migration.md).
