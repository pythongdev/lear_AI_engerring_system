# Lược đồ đổi số, xoá tài khoản khách và sổ địa chỉ giao

TKK-01 · 2026-12-11 · Claude Code thi công theo ADR-156 (cả *Sửa đổi 2026-12-10 (U-134)*), chủ repo duyệt 2026-12-10.
Tên, kiểu và ràng buộc thuộc
[`db/migrations/20261211120000_tai_khoan_khach_doi_xoa_so_dia_chi.up.sql`](../../../db/migrations/20261211120000_tai_khoan_khach_doi_xoa_so_dia_chi.up.sql).
File này giữ ý định, lý do và ánh xạ `I-035` · `I-048`; hợp đồng kiểm do Claude viết trước ở
`db/tests/i035_customer_deletion.sql` và `db/tests/i048_delivery_address.sql`.

## 1. Chỗ cất và lý do

| Bảng · cột | Ý định và ánh xạ ADR-156 |
|---|---|
| `customer_account.deleted_at` · `deleted_phone` · `deleted_email` | Xoá tài khoản giữ dòng, dời số và Gmail sang cột *đã xoá*, cột sống rỗng — số và Gmail rảnh cho tài khoản mới mà `customer_account_phone_key` · `customer_account_email_key` giữ nguyên, nên mọi câu tìm theo định danh tự không thấy tài khoản đã xoá (điểm 1; `I-035` vế 3 sửa 2026-12-10) |
| `customer_google_identity.released_at` | Mốc nhả `sub` Google, ghi trong cùng giao dịch xoá; dòng nối ở lại (điểm 2) |
| `deleted_customer_ack` | Chủ quán ghi *đã biết* một tài khoản đã xoá: một dòng mỗi tài khoản, ai biết, lúc nào; chỉ thêm. Không cất ở `customer_account` vì dòng đã xoá đứng yên và bảng `customer_%` không được trỏ người của quán (Sửa đổi U-134; kiểm ngược `I-035/3`) |
| `customer_delivery_address` | Sổ tối đa 5 địa chỉ giao của một khách: tên gợi nhớ, người nhận tuỳ chọn, số người nhận, địa chỉ, cờ mặc định, mốc bỏ (điểm 8; `I-048`) |

Hai bảng mới có id bigint identity, khoá chính `<bảng>_pkey`, `created_at` mặc định `now()` (QD-10 · QD-34).
`deleted_customer_ack` mang cả `acknowledged_at` (tên ADR dùng cho mốc *đã biết*) lẫn `created_at` (QD-34); hai mốc
cùng lúc ghi. Văn bản dùng `vi-x-icu`; khoá ngoại giữ quy tắc mặc định từ chối (QD-51).

## 2. Ràng buộc và tầng bảo vệ

| Ràng buộc | Lý do và ánh xạ |
|---|---|
| `customer_account_deleted_check` | Chưa xoá ⇒ hai cột `deleted_*` rỗng; đã xoá ⇒ `phone`, `email`, `pending_email` rỗng và còn ít nhất một dấu liên lạc ở `deleted_*` (điểm 1; `I-035`) |
| `customer_account_contact_check` | Thêm vế `deleted_at IS NOT NULL`: tài khoản đã xoá không cần liên lạc sống (`I-035/1` đọc `deleted_*` thay) |
| `customer_account_deleted_phone_check`, `customer_account_deleted_email_check`, `customer_account_deleted_email_length_check` | Cột *đã xoá* cùng hình với cột sống (`I-035` vế 2; QD-62) |
| `customer_account_deleted_immutable_check` (trigger `customer_account_deleted_guard`) | Dòng có `deleted_at` không sửa được cột nào, kể cả mở lại — database giữ *không mở lại được* (điểm 1) |
| `customer_account_deleted_idx` | Chỉ mục từng phần trên `deleted_at` của dòng đã xoá, cho câu *đã xoá chưa biết* của chủ quán (U-134) |
| `customer_session_end_reason_check` | Thêm `xoa_tai_khoan` (điểm 3) |
| `customer_google_identity_sub_key` | Đổi từ `UNIQUE` thường sang chỉ mục duy nhất **cùng tên** `WHERE released_at IS NULL`: một `sub` cho một tài khoản chưa nhả, tài khoản mới dùng lại được `sub` đã nhả; ánh xạ lỗi theo tên không đổi (điểm 2) |
| `customer_google_identity_released_once_check` | Mốc nhả ghi một lần |
| `deleted_customer_ack_account_key`, `deleted_customer_ack_deleted_account_check` | Một dòng *đã biết* mỗi tài khoản; chỉ cho tài khoản đã xoá (U-134) |
| `customer_delivery_address_limit_check` | Trigger BEFORE INSERT khoá dòng `customer_account` `FOR NO KEY UPDATE` rồi đếm dòng chưa bỏ — khuôn `customer_favourite_set_limit_guard` (ADR-145 điểm 8): hai lần thêm song song của cùng khách không lọt thành 6 (`I-048/1`) |
| `customer_delivery_address_deleted_account_check` | Cùng trigger: tài khoản đã xoá không thêm được địa chỉ (`I-048` vế 1) |
| `customer_delivery_address_default_key` | Chỉ mục duy nhất từng phần `(customer_account_id) WHERE is_default AND removed_at IS NULL`: nhiều nhất một mặc định (`I-048/2`). *Ít nhất một* mặc định do cửa ghi giữ (ADR-156 điểm 8, TKK-02) |
| `customer_delivery_address_removed_not_default_check` | Đã bỏ thì không mặc định (`I-048/3`) — cửa bỏ địa chỉ đang mặc định phải hạ cờ trong cùng câu |
| `customer_delivery_address_removed_once_check`, `customer_delivery_address_removed_at_check` | Mốc bỏ ghi một lần, không trước lúc thêm (QD-50) |
| `customer_delivery_address_label_check` · `_label_length_check` · `_recipient_name_check` · `_recipient_name_length_check` · `_address_check` · `_address_length_check` | Chữ không rỗng sau `btrim`, trần 40 · 100 · 300 (ADR-155, QD-62) |
| `customer_delivery_address_recipient_phone_check` | Số người nhận ở dạng chuẩn của `I-035` (`I-048/4`) |
| `customer_delivery_address_open_of_customer_account_idx` | Chỉ mục từng phần theo khách trên dòng chưa bỏ: phép đếm của trigger trần và câu đọc sổ của TKK-02 lọc đúng như thế (khuôn hai chỉ mục phiên của T-422) |

`deleted_customer_ack_person_fkey` không có chỉ mục: không câu nào lọc theo người ghi; dòng miễn ở
`scripts/db-check-fk-index.ignore` (QC-19).

## 3. Quyền và vết

QC-03 cấp SELECT, INSERT và quyền sequence mặc định cho `shop_app`. Thêm: UPDATE (`phone`, `deleted_at`,
`deleted_phone`, `deleted_email`) trên `customer_account`; UPDATE (`released_at`) trên `customer_google_identity`;
UPDATE (`label`, `recipient_name`, `recipient_phone`, `address`, `is_default`, `removed_at`) trên
`customer_delivery_address` — không đổi được chủ địa chỉ. `deleted_customer_ack` không có UPDATE. Không cấp DELETE
(QD-50).

Hai bảng mới mang trigger vết `AFTER UPDATE` (QD-52). `record_revision_person_check` thêm `customer_google_identity`
và `customer_delivery_address`: khách tự nhả liên kết khi xoá và tự sửa sổ, người sửa rỗng như các bảng khách khác
(ADR-131 *Sửa đổi 2026-10-28*). `deleted_customer_ack` không vào danh sách — dòng có người ghi.

## 4. Chép bộ giao cũ

Bước xuôi chép mỗi tài khoản chưa xoá có ít nhất một cột `delivery_*` khác rỗng thành **một địa chỉ mặc định nhãn
*Nhà*** (ADR-156 điểm 10): người nhận lấy `delivery_name`, địa chỉ lấy `delivery_address`. Số người nhận:
`delivery_phone` là chữ gõ tự do, nên bước xuôi bỏ ký tự không phải số và đổi đầu `84` thành `0`; ra đúng dạng chuẩn
thì dùng, không thì lấy `phone` của tài khoản. **Bỏ qua** dòng không có số chuẩn nào hay không có `delivery_address`
— cột địa chỉ và số người nhận là bắt buộc; bộ cũ của dòng ấy vẫn ở `delivery_*` cho tới lát dọn TKK-04. Cách chuẩn
hoá và cách bỏ qua là suy luận của Claude (2026-12-11), chưa có lời xác nhận riêng; máy chưa triển khai nên chỉ chạm
dữ liệu máy dev. Không thu quyền các cột `delivery_*` — backend cũ còn ghi chúng tới TKK-02.

## 5. Đường lùi

Lùi khoá năm bảng rồi từ chối (`customer_delivery_address_rollback_check`) khi có tài khoản đã xoá, phiên khép vì
xoá, `sub` đã nhả, dòng *đã biết* hay địa chỉ nào — kể cả địa chỉ do chính bước xuôi chép từ `delivery_*`. Rỗng thì
trả miền người sửa vết của bước 49, `UNIQUE` thường cho `sub`, CHECK cũ, rồi gỡ cột, bảng, trigger và quyền
(`07-thu-tu-migration.md` bước 59).

## 6. Lát dọn bộ giao cũ (TKK-04)

TKK-04 · 2026-12-21 · Claude Code thi công theo ADR-156 điểm 10 (chủ repo giao thẳng). Bước
[`db/migrations/20261221120000_bo_cot_giao_cu.up.sql`](../../../db/migrations/20261221120000_bo_cot_giao_cu.up.sql)
bỏ bốn cột `delivery_name` · `delivery_phone` · `delivery_address` · `delivery_updated_at` của `customer_account`
cùng sáu CHECK của chúng (`customer_account_delivery_{name,phone,address}_check` và `_length_check`); quyền UPDATE
theo cột của `shop_app` trên bốn cột mất cùng cột. Lúc ấy không còn câu nào đọc hay ghi chúng: backend thôi ghi từ
TKK-02, hồ sơ thôi trả ba trường từ chính lát này, FE thôi đọc từ TKK-05.

**Dữ liệu mất cùng cột:** bộ cũ của những dòng §4 *bỏ qua* (không số chuẩn hay không địa chỉ) không vào sổ và không
còn chỗ nào giữ sau bước này. ADR-156 điểm 10 chấp nhận vì repo chưa triển khai — chỉ là dữ liệu máy dev (suy luận
của Claude 2026-12-21 từ câu ấy, không phải lời xác nhận riêng cho lát dọn).

**Lùi:** dựng lại bốn cột rỗng, sáu CHECK và quyền UPDATE theo cột như trước; giá trị cũ không trở lại
(`07-thu-tu-migration.md` §5). Không khoá chặn — cột rỗng hợp lệ với mọi CHECK (chủ repo chọn 2026-12-22).
Cột dựng lại nằm cuối bảng, nên db-check so `customer_account` không tính thứ tự cột từ bước này trở xuống
(`scripts/db-check-down-order.ignore`, ADR-170).
