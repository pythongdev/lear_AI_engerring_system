# P2-09 — Đường tới và đường lùi

Đường lùi chỉ gỡ chỗ còn đủ điều kiện; dirty không mô tả schema thực tế.

**Cần đạt.** Dựng được từ đầu, lùi đúng một bước khi điều kiện cho phép, và biết xử lý
dấu lỗi mà không đoán trạng thái schema.

**Đầu vào.** Cả năm lát P2-04 đến P2-08, công cụ và khuôn tên **QC-05**.

**Đầu ra.** [07-thu-tu-migration.md](../../../product/2-db/07-thu-tu-migration.md), các cặp
file trong [db/migrations/](../../../../db/migrations/) và
[check-schema-names.sh](../../../../scripts/check-schema-names.sh). Quyết định đường lùi là
**ADR-065** trong [sổ quyết định](../../../decisions.md).

**Thứ tự.** Phải thấy các liên kết thật mới biết gỡ đối tượng nào trước. Trước khi đưa
dữ liệu mồi vào để thử, cần phân biệt lỗi chạy migration với việc cố gỡ một chỗ đã giữ
dữ liệu.

**Ví dụ thật.**
[20261103120000_hop_tin.down.sql](../../../../db/migrations/20261103120000_hop_tin.down.sql)
lấy khóa bảng, kiểm `station_message` còn dòng không, rồi mới gỡ trigger và bảng. Đây là
một ví dụ bổ sung sau pha đầu, dùng lại khuôn P2-09.

**Nếu làm sai.** Một `down` không kiểm dữ liệu có thể gỡ luôn lịch sử. Một lệnh `force`
đoán số có thể làm công cụ tin rằng schema ở phiên bản khác với thực tế; `force` chỉ sửa
dấu phiên bản, không chạy bù SQL.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/07-thu-tu-migration.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1204–1231.

## Tự kiểm và gợi ý

Sau một `down` bị khóa chặn, schema còn ở bước nào, và vì sao không được lấy số `version` đang kèm `dirty` làm đáp án mặc định?

**Gợi ý trả lời.** Không. Với ví dụ trong bài, schema vẫn sau bước vừa định gỡ; phải kiểm thực tế trước khi sửa dấu phiên bản.
