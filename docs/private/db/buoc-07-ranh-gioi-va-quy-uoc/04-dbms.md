# P2-12 — Nền chạy thật

Chốt DBMS và công cụ trước khi hứa một ràng buộc thi hành được.

**Cần đạt.** Có nền chạy thật, cách đặt tên migration và bộ kiểm dùng chung.

**Đầu vào.** Quy ước dữ liệu của P2-03 và yêu cầu kỹ thuật của các lát.

**Đầu ra.** [10-quy-uoc-code.md](../../../product/2-db/10-quy-uoc-code.md), đặc biệt
**QC-01**, **QC-04**, **QC-05**, **QC-07**, **QC-10**; **ADR-055** ở [sổ quyết
định](../../../decisions.md) ghi lựa chọn PostgreSQL 17. Cách dựng database kiểm thuộc
header [db-check.sh](../../../../scripts/db-check.sh).

**Thứ tự.** Theo **ADR-053**, cần biết DBMS và phiên bản trước khi hứa một ràng buộc có
thể chạy. Repo chọn PostgreSQL 17 trong ADR-055 vì những cơ chế cần cho thiết kế: unique
index có điều kiện, DDL trong giao dịch và kiểu mốc `timestamptz`. Đây là quyết định của
repo, không phải nhận định phiên bản nào mới nhất hôm nay.

**Ví dụ thật.** Chỉ mục `table_session_member_one_unpaid_session_key` trong [migration
lõi](../../../../db/migrations/20260927120000_ban_hang_loi.up.sql) dùng `WHERE NOT
session_closed`. Hình đó phải được thử trên đúng DBMS đã chọn.

**Nếu làm sai.** Một sơ đồ hợp lý có thể không thi hành được bằng cú pháp và tính năng
của hệ quản trị thực tế; lúc đó cả bằng chứng từ chối cũng sai.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/10-quy-uoc-code.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 329–356.

## Tự kiểm và gợi ý

Bạn biết lệnh nào in phiên bản đang chạy và lệnh nào thử migration trên database riêng, hay mới biết tên Docker image?

**Gợi ý trả lời.** SELECT version() xem phiên bản đang chạy; scripts/db-check.sh dựng database kiểm riêng và chạy bộ kiểm.
