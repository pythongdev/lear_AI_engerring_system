# P2-08 — Gắn người và lịch sử

Lát người và vết nối các thao tác đã có với người thực hiện và lịch sử sửa.

**Cần đạt.** Để dữ liệu đọc lại được cùng người và lịch sử thay đổi, theo **I-012**,
**I-018** ở [bất biến](../../../../quality/invariants.md).

**Đầu vào.** P2-03, P2-06, P2-12 và các yêu cầu về người, trực quầy, nhập bù của pha 1.
Khi thi công, migration còn gắn người vào bảng QR và sản xuất đã có.

**Đầu ra.** [06-luoc-do-nguoi-va-vet.md](../../../product/2-db/06-luoc-do-nguoi-va-vet.md)
và [migration người và vết](../../../../db/migrations/20260928140000_nguoi_va_vet.up.sql).

**Thứ tự.** Cần biết những thao tác nào được ghi ở các lát trước để gắn dấu người và
trigger vết vào đúng nơi. Các lát admin sau đó có thể dùng lại `person` và cơ chế vết,
thay vì dựng danh sách người thứ hai.

**Ví dụ thật.** `record_revision.target_table_code` và `target_row` chỉ đối tượng của
vết nhưng không có khóa ngoại về dòng gốc. Lý do và phép thử vết sống độc lập có ở
[i018_revision_before_after.sql](../../../../db/tests/i018_revision_before_after.sql). Đừng
nhầm `target_row` với một khóa ngoại bị quên khai.

**Nếu làm sai.** Vết chỉ có nội dung sau sửa sẽ không dựng lại được nội dung trước. Vết
nằm ngoài giao dịch có thể ghi rằng đã sửa dù lần sửa thực tế bị hủy.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/06-luoc-do-nguoi-va-vet.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1090–1117.

## Tự kiểm và gợi ý

Khi hủy giao dịch, lần cập nhật và vết của nó có cùng biến mất không? Truy vấn đối chiếu thấy được những loại thiếu vết nào?

**Gợi ý trả lời.** Lần cập nhật và vết cùng bị hủy khi giao dịch bị hủy. Query đọc hình dạng vết đã tồn tại, như thiếu lý do hoặc nội dung bắt buộc; nó không tìm được mọi lần sửa vượt database mà không để lại vết.
