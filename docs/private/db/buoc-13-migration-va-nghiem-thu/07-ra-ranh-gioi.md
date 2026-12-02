# P2-14 — Rà đầu ra và đường trỏ

Đầu ra phải dẫn người đọc tới đúng owner và không quyết hộ pha sau.

**Cần đạt.** Đảm bảo đầu ra pha 2 được pha sau đọc đúng vai và tìm được đúng nguồn.

**Đầu vào.** P2-13 và toàn bộ đầu ra của pha 2.

**Đầu ra.** Biên bản rà trong [file cổng pha
2](../../../product/2-db/11-cong-chat-luong-pha-2.md), cùng các pointer được đối chiếu với
[mục lục sản phẩm](../../../product/00-index.md). Công cụ hỗ trợ là
[check-phase-boundary.sh](../../../../scripts/check-phase-boundary.sh).

**Thứ tự.** Từng lát có thể đúng riêng nhưng một câu cũ ở pha 1 vẫn trỏ tới đề xuất lịch
sử, hoặc một đoạn pha 2 tự nhận quyền thiết kế cửa gọi. Rà sau khi các lát đã ghép mới
thấy các lệch ấy.

**Ví dụ thật.** [Kế hoạch
P2-14](../../../../master_plan/DB_master_plan_banh_cuon_ba_thanh.md) đòi đặt lệnh chưa lọc
cạnh lệnh đã lọc. Mục đích là phân biệt một tập kết quả rỗng thật với bộ lọc sai khiến
dữ liệu biến mất.

**Nếu làm sai.** Người viết backend có thể lấy một câu ngoài quyền của pha 2 làm hợp
đồng đã chốt; người đọc mới có thể mở nhầm bản không sở hữu schema.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/11-cong-chat-luong-pha-2.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1444–1469.

## Tự kiểm và gợi ý

Một người chưa đọc cuộc thảo luận có tìm tới migration đang thắng và đúng owner của luật chỉ bằng các link trong tài liệu không?

**Gợi ý trả lời.** Các link phải dẫn tới migration sở hữu schema và đúng owner của luật. Khi rà, đặt kết quả chưa lọc cạnh kết quả đã lọc để phân biệt tập rỗng thật với bộ lọc sai làm dữ liệu biến mất.
