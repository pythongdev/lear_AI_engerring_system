# P2-03 — Từ vựng dữ liệu chung

Các lát thống nhất ý nghĩa tiền, mốc, khóa, trạng thái và lịch sử trước khi chọn cột.

**Cần đạt.** Để các lát dùng cùng cách biểu diễn tiền, thời gian, khóa, trạng thái, văn
bản và dấu lịch sử.

**Đầu vào.** Yêu cầu pha 1, owner ngày bán và ranh giới P2-01.

**Đầu ra.** [01-quy-uoc-du-lieu.md](../../../product/2-db/01-quy-uoc-du-lieu.md), với các
mã `QD` và phép kiểm đi kèm từng quy ước.

**Thứ tự.** Cần thống nhất ý nghĩa của `_vnd`, `_at`, `sale_date` trước khi các lát chọn
cột. Bước này nói ý nghĩa dữ liệu; P2-12 tiếp tục ánh xạ sang kiểu và công cụ cụ thể.

**Ví dụ thật.** **QD-20** và **QD-22** được thấy ở [migration
menu](../../../../db/migrations/20260927140000_menu_gia.up.sql): `unit_price_vnd` dùng
`bigint`, còn `line_total_vnd` là cột sinh từ giá và số lượng. Cơ chế này không mở thêm
một ô thành tiền để ứng dụng ghi tay.

**Nếu làm sai.** Hai nơi dùng đơn vị tiền khác nhau hoặc giữ hai bản thành tiền có thể
tạo ra kết quả khác nhau mà phép cộng vẫn chạy được.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/01-quy-uoc-du-lieu.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 304–328.

## Tự kiểm và gợi ý

Mỗi lựa chọn kiểu dữ liệu của bạn có mã quy ước và phép kiểm tương ứng, hay chỉ là thói quen từ bài tập trước?

**Gợi ý trả lời.** Cần chỉ ra quy ước và phép kiểm. Trong ví dụ, unit_price_vnd theo QD-20 và line_total_vnd theo QD-22; quan hệ số học trong cùng dòng do database giữ.
