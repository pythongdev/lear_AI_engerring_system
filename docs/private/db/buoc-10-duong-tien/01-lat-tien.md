# P2-06 — Giữ riêng từng loại khoản

Đường tiền cần giữ nguồn của từng khoản và các mốc có ý nghĩa khác nhau.

**Cần đạt.** Có chỗ đọc riêng hóa đơn, các lần thu, hoàn và dùng trả trước, với ý nghĩa
nghiệp vụ tra **I-005**, **I-014**, **I-015**, **I-021** ở [bất
biến](../../../../quality/invariants.md).

**Đầu vào.** P2-03, P2-04, P2-12 và [owner ngày
bán](../../../product/1-system-design/02-thoi-gian-ngay-ban.md).

**Đầu ra.** [04-luoc-do-duong-tien.md](../../../product/2-db/04-luoc-do-duong-tien.md) và
[migration đường tiền](../../../../db/migrations/20260928120000_duong_tien.up.sql). Nhóm
đếm két và mở lại ngày ở ER dưới là phần bổ sung được ghi trong [thứ tự
migration](../../../product/2-db/07-thu-tu-migration.md).

**Thứ tự.** Hóa đơn cần tham chiếu đơn vị đã được lát lõi dựng. Sau khi có chỗ cất từng
khoản, phép đối chiếu mới có dữ liệu để cộng và so.

**Ví dụ thật.** Test
[i014_one_unit_and_prepayment.sql](../../../../db/tests/i014_one_unit_and_prepayment.sql)
đi qua các liên kết giữa `bill`, `prepayment` và `prepayment_use`. Các mốc `booked_at`,
`sale_date`, `created_at` đọc được riêng trong migration.

**Nếu làm sai.** Gộp các loại dòng thành một cột tổng khó truy ngược có thể khiến cùng
một khoản đi qua hai phép cộng, hoặc mất nguồn của một lần hoàn.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/04-luoc-do-duong-tien.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 738–765.

## Tự kiểm và gợi ý

Từ một `refund`, bạn lần được về đâu, và mốc nào là mốc tính tiền của chính lần đó theo owner ngày bán?

**Gợi ý trả lời.** Nó dẫn về bill hoặc prepayment theo loại hoàn; booked_at là mốc tính tiền của lần hoàn, sale_date là ngày quy theo owner ngày bán.
