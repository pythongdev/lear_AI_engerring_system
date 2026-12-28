# Lược đồ lý do từ chối người đăng ký

T-583 · 2026-12-28 · Claude Code, theo ADR-183 điểm 10. Nối tiếp [19-luoc-do-tai-khoan.md](19-luoc-do-tai-khoan.md).
Tên, kiểu và ràng buộc do [migration](../../../db/migrations/20261228130000_ly_do_tu_choi.up.sql) sở hữu.

`account.rejection_reason` giữ vì sao chủ quán từ chối một yêu cầu đăng ký làm việc. Không thêm bảng và trạng thái.

| Luật | Cái giữ |
|---|---|
| Lý do chỉ đứng ở tài khoản đang `tu_choi`; duyệt lại phải gỡ nó trong cùng lệnh | `account_rejection_reason_status_check`; `I-033/20` |
| Có lý do thì không rỗng, nhiều nhất 500 chữ | `account_rejection_reason_check`, `account_rejection_reason_length_check` (`QD-62`) |
| Lần từ chối mới phải có lý do | cửa `taikhoan/tu_choi`, không phải database |
| Lý do cũ còn đọc được sau khi duyệt lại | vết của `account` (`I-018`) |

Database không đòi lý do ở mọi dòng `tu_choi`: dòng bị từ chối trước bước này không có, và máy không điền hộ. Vì thế một lần sửa tay từ chối
mà thiếu lý do trông giống hệt dòng cũ; không có tập đối chiếu cho ca ấy.

Đường lùi khoá `account`, từ chối khi còn dòng giữ lý do (`account_rejection_reason_rollback_check`); không còn mới gỡ cột. Test viết trước:
`db/tests/i033_rejection_reason.sql`.
