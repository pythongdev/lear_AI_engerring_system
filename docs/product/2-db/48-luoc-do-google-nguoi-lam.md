# Lược đồ liên kết Google của tài khoản người làm

T-566 · 2026-12-25 · Claude Code, theo ADR-183 điểm 2, 4, 5, 7. Nối tiếp [19-luoc-do-tai-khoan.md](19-luoc-do-tai-khoan.md).
Tên, kiểu và ràng buộc do [migration](../../../db/migrations/20261225140000_google_nguoi_lam.up.sql) sở hữu.

## 1. Chỗ cất và lý do

| Bảng · cột | Ý định |
|---|---|
| `account_google_identity` | Nối `sub` Google với tài khoản người làm; đứng riêng với bảng Google của khách, không khoá ngoại sang đó (`I-033`, `I-035`) |
| `account_google_identity.released_at` | Mốc nhả `sub` khỏi một yêu cầu bấm nhầm, để chính người ấy gắn vào tài khoản mật khẩu của mình, hoặc mốc gỡ khỏi tài khoản đang dùng; dòng ở lại |

Trong các dòng chưa nhả, mỗi `sub` và mỗi tài khoản đứng một lần.

## 2. Luật ở database

| Luật | Cái giữ |
|---|---|
| Tạo cùng giao dịch với tài khoản thì không để lại vết | trigger so hai mốc `created_at` |
| Gắn vào tài khoản đã có: tài khoản hoạt động, người thao tác là chính chủ, có lý do, để lại vết trên `account` | `account_google_identity_self_link_check`, `record_revision_reason_declared_check` (`I-018`) |
| Mốc nhả ghi một lần | `account_google_identity_released_once_check` |
| Gỡ khỏi tài khoản đã duyệt (`hoat_dong`, `khoa`): chỉ chính chủ hoặc chủ quán, và tài khoản còn mật khẩu | `account_google_identity_release_person_check`, `account_google_identity_release_last_way_check` |
| Mốc nhả không đứng trước mốc tạo | `account_google_identity_released_at_check` |
| Vai ghi chỉ chèn hai cột `account_id`, `google_sub_code` và chỉ sửa `released_at` | quyền theo cột; tự đặt `created_at` là né được vết |

`login_session.end_reason` nhận thêm `go_google`: gỡ Google kết thúc mọi phiên của tài khoản (ADR-183 điểm 9). Database không biết token Google hay mật khẩu có
đúng không: các cửa ở `be/internal/taikhoan/google.go` kiểm (T-567). Duyệt một yêu cầu đã mất Google và không có mật khẩu cũng do cửa duyệt từ chối.

## 3. Đối chiếu và đường lùi

`I-033/16` tìm liên kết sai hình hoặc trùng, `I-033/17` tìm lần gắn sau không có vết mang tên chính chủ, `I-033/18` tìm
liên kết bị sửa sau khi nhả hay bị người khác gỡ khỏi tài khoản đã duyệt. `I-033/6` nay nhận tài khoản hoạt động
chỉ có Google; `I-033/13` bỏ qua vết tự gắn. `I-033/19` (T-567) tìm phiên mở từ trước lần gỡ mà chưa kết thúc. Test viết trước: `db/tests/i033_staff_google_identity.sql`.

Đường lùi khoá bảng, từ chối khi đã có dòng (`account_google_identity_rollback_check`) hay còn phiên kết thúc vì
`go_google` (`login_session_go_google_rollback_check`); không có mới gỡ.
