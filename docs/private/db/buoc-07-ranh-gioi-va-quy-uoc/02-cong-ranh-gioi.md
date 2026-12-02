# P2-02 — Cổng hiểu pha 2

Cổng phải nhận SQL hợp lệ và phát hiện nội dung thuộc pha sau.

**Cần đạt.** Cho phép pha 2 viết SQL và phát hiện nội dung thuộc pha sau lọt vào tài
liệu thiết kế database.

**Đầu vào.** Ranh giới vừa chốt ở P2-01 và bộ kiểm ranh giới đã có.

**Đầu ra.** [check-phase-boundary.sh](../../../../scripts/check-phase-boundary.sh) và [test
của cổng](../../../../scripts/check-phase-boundary.test.sh).

**Thứ tự.** Cổng cần hiểu vùng tài liệu mới trước khi nhiều lát cùng viết vào đó. Theo
bảng kế hoạch, bước này cần P2-01; nó không phải một lát tạo bảng hay một phụ thuộc trực
tiếp của P2-03.

**Ví dụ thật.** Bộ test cổng có các ca cho vùng pha 2; người học có thể đối chiếu chúng
với mục P2-02 trong [kế
hoạch](../../../../master_plan/DB_master_plan_banh_cuon_ba_thanh.md), nơi phân biệt việc
nhận SQL với việc từ chối nội dung hợp đồng của pha sau.

**Nếu làm sai.** Cổng có thể báo đỏ với SQL hợp lệ, hoặc để một thiết kế API chưa được
quyết đi qua dưới danh nghĩa thiết kế database.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/11-cong-chat-luong-pha-2.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 279–303.

## Tự kiểm và gợi ý

Bạn đã thấy một mẫu sai làm cổng đỏ và một mẫu SQL hợp lệ đi qua chưa, hay mới thấy bộ lọc in rỗng?

**Gợi ý trả lời.** Chưa. Cần cả mẫu sai làm cổng đỏ và mẫu SQL hợp lệ đi qua.
