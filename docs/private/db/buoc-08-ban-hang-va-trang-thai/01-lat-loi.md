# P2-04 — Ranh giới của bán hàng lõi

Lát lõi tách bàn, phiên, lượt gọi và dòng món để các lát khác tham chiếu.

**Cần đạt.** Tách các đối tượng có lịch sử riêng: bàn vật lý, phiên bàn, lượt gọi và
dòng món.

**Đầu vào.** P2-03, P2-12 và các mã được ánh xạ trong lát; lời luật như **I-001**,
**I-002**, **I-016**, **I-017** đọc tại [bất biến](../../../../quality/invariants.md).

**Đầu ra.** [02-luoc-do-ban-hang.md](../../../product/2-db/02-luoc-do-ban-hang.md) và
[migration lõi](../../../../db/migrations/20260927120000_ban_hang_loi.up.sql). Các cột liên
hệ, dấu lần gửi và QR được thêm bằng migration sau, thấy trên [S7](../buoc-13-migration-va-nghiem-thu/02-dong-thoi-gian.md).

**Thứ tự.** Đường tiền và sản xuất cần một đối tượng đơn ổn định để tham chiếu. Bảng
quan hệ phiên với bàn xuất hiện trước các phép đọc ngang lát.

**Ví dụ thật.** `sales_order_session_table_fkey` trỏ cả cặp phiên và bàn vào
`table_session_member`; test
[i002_table_order_belongs_to_session.sql](../../../../db/tests/i002_table_order_belongs_to_session.sql)
thử liên kết sai. Ý nghĩa nghiệp vụ của phép chặn nằm ở I-002 và lát nguồn.

**Nếu làm sai.** Nếu chỉ có hai khóa ngoại rời, phiên tồn tại và bàn tồn tại chưa chứng
minh chúng thuộc cùng một cặp hợp lệ.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/02-luoc-do-ban-hang.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 357–383.

## Tự kiểm và gợi ý

Một bàn vật lý xuất hiện trong lịch sử nhiều phiên thì bảng nào giữ mỗi lần xuất hiện, và cặp nào nối một đơn vào đúng lần ấy?

**Gợi ý trả lời.** table_session_member giữ từng lần bàn thuộc phiên. sales_order_session_table_fkey trỏ cả cặp table_session_id và dining_table_id vào bảng ấy; hai khóa ngoại rời chưa giữ được cặp này.
