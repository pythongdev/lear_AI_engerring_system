# Lược đồ nhận xét phiên bàn

T-520 · thi công theo ADR-168, bất biến `I-052`. Lời quán: `master_plan/shop-facts.md` §5.5.
Tên, kiểu và ràng buộc do [migration](../../../db/migrations/20261221120000_nhan_xet_phien_ban.up.sql) sở hữu.

## Chỗ cất và quyền

| Bảng · cột | Ý định |
|---|---|
| `table_session.rating_ref` | Mã phiên đưa cho khách để chấm: 32 chữ hex từ nguồn ngẫu nhiên mạnh, duy nhất, sinh lúc thêm phiên; phiên đã có nhận mã riêng trong chính lệnh migration. Không đổi sau khi sinh (trigger) |
| `table_session_rating` | Một dòng mỗi lần một máy chấm sao cho một phiên: phiên, khoá máy (`device_key`, UUID v4 trang QR tự sinh, cất bằng chữ thường đúng hình 8-4-4-4-12 vì `QC-04` chưa có kiểu `uuid`), sao nguyên 1…5, lúc chấm, lúc bị thay, ba cột ẩn |
| `table_session_note` | Một dòng mỗi ghi chú của người quán: phiên, người viết (lấy từ người của phiên đăng nhập), chữ 1…500 ký tự, lúc ghi, ba cột ẩn |

Hai sổ tách vì khác người viết, khác nội dung, khác quyền đọc (ADR-168 điểm 1). **Chấm lại** là đánh `replaced_at` lên dòng
hiện hành của máy rồi thêm dòng mới trong cùng giao dịch: chỉ mục duy nhất một phần giữ mỗi (phiên, máy) nhiều nhất một dòng
chưa thay, số cũ ở lại làm vết; `replaced_at` đặt một lần (trigger). **Ẩn** ghi `hidden_at` · `hidden_by_person_id` ·
`hidden_reason` cùng lúc (CHECK ba cột cùng có hoặc cùng rỗng, lý do có chữ, ≤ 500); dòng đã ẩn không ẩn lại, không đổi lý do,
không bỏ ẩn (trigger). Dòng đã ẩn vẫn được đánh `replaced_at` khi máy ấy chấm lại, nên lượt mới hiện (ADR-168 điểm 8, suy ra).
Chữ ghi chú có chữ khác khoảng trắng và ≤ 500 ký tự (ADR-155, `QD-62`). Vai ghi được SELECT, INSERT; UPDATE chỉ `replaced_at`
và ba cột ẩn (sao) · ba cột ẩn (ghi chú); không DELETE (`QD-50`). Cả hai mang trigger `record_revision_capture` (`QD-52`).

`rating_ref` không mang hậu tố `_code` vì ADR-168 đã chốt tên ấy cho cả hợp đồng; nên cột theo cách so chữ (`QD-60`) và giữ hình
bằng biểu thức neo hai đầu ép `COLLATE "C"` (`QD-62` cho phép thay trần độ dài). Cách so tất định nên khoá duy nhất vẫn so từng
byte.

Hạn *tới hết ngày bán của phiên*, ai được ghi (`nguoi_quan`), ai được ẩn (`chu_quan`) và ai đọc gì là việc của cửa (tầng 3,
`T-521`). Hai sổ chỉ có khoá ngoại tới `table_session` và `person`; không bảng nào trỏ tới chúng — nhận xét không chạm tiền.
Mỗi khoá ngoại có chỉ mục riêng (ADR-154).

## Đối chiếu và đường lùi

`db/tests/t520_table_session_feedback.sql` giữ tầng 1: mỗi phiên một `rating_ref` 32 hex khác nhau, không đổi được, sai hình hay
trùng bị từ chối; máy khác cùng phiên, cùng máy phiên khác, chấm lại sau khi thay được nhận, lượt hiện hành thứ hai bị từ chối;
sao 0 · 6, chữ rỗng · trắng · 501 ký tự bị từ chối; ẩn thiếu người hay lý do, lý do trắng hay quá dài bị từ chối; ẩn để lại vết
mang lý do; ẩn lại, đổi lý do, bỏ ẩn, đổi mốc thay lần hai bị từ chối; vai ghi không sửa sao, chữ, phiên, máy, người viết, lúc
ghi và không xoá; không khoá ngoại ngoài phiên và người. `db/reconcile/i052.sql` giữ `I-052/1…5`, mỗi câu có file lỗi cùng số ở
`db/reconcile/proof/`.

Down khoá ba bảng, từ chối khi còn lượt sao hay ghi chú. Khi rỗng mới gỡ trigger, hai bảng, ba hàm, hai ràng buộc và cột
`rating_ref`: mã do database sinh, không ai gõ, và không còn lượt sao nào dùng nó. Không gỡ hàm vết dùng chung.

## Vết của lần chấm lại

Thêm 2026-12-22 ở `T-521` (chủ repo chọn *"Migration mới trong T-521"*). Khách chấm qua cửa công khai, không đăng nhập, nên
lần đánh `replaced_at` khi chấm lại không có người thao tác; bước 68 chưa miễn bảng sao khỏi `record_revision_person_check`
nên lần ấy bị từ chối. [Bước 69](../../../db/migrations/20261222120000_vet_sao_khach.up.sql) đưa `table_session_rating` vào
miền được ghi vết với người rỗng, như các bảng khách; cửa ẩn của chủ quán vẫn khai người. `db/tests/t521_public_rerate_revision.sql`
giữ: chấm lại không người để lại vết người rỗng, còn vết của bảng khác vẫn đòi người. Down khoá `record_revision`, từ chối khi
đã có vết sao không người; không có thì trả danh sách cũ.
