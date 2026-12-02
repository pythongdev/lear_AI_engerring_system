# Bài tập 1–3 — Phụ thuộc, bản chụp và vết

Ba bài đầu thử khả năng phân biệt lịch công việc, kiểm cuối giao dịch và giới hạn đối chiếu.

### Bài 1. Vì sao số bước lớn hơn lại làm trước?

Tự vẽ lại đoạn P2-03, P2-12 và năm lát mà không nhìn [S1](../buoc-06-de-bai-va-phu-thuoc/02-phu-thuoc.md). Sau đó thêm các cạnh riêng của
P2-06, P2-07, P2-08. Nếu chỉ vẽ một chuỗi từ 01 tới 14, bạn đã lẫn mã định danh với lịch
chạy.

**Gợi ý đáp án.** So đúng cột phụ thuộc ở [kế hoạch
§6](../../../../master_plan/DB_master_plan_banh_cuon_ba_thanh.md) và **ADR-053** trong [sổ
quyết định](../../../decisions.md). P2-12 cho DBMS và công cụ để năm lát có thể đưa ra lời
từ chối thật. Cần phân biệt tiếp với phụ thuộc file ở [sổ migration
§1](../../../product/2-db/07-thu-tu-migration.md).

### Bài 2. Một dòng món khai nhiều thành phần nhưng ghi thiếu

Giả sử giao dịch đã ghi `order_line.component_count` là 2 nhưng chỉ thêm bản chụp ở vị
trí 1. Chưa cần chạy SQL: hãy chỉ ra tên khóa sẽ khiến lần chốt không thành công, và
giải thích tại sao `INSERT` dòng đơn có thể đã qua. Các số ở đây là dữ liệu giả định cho
bài tập, không là cấu tạo món thật của quán.

**Gợi ý đáp án.** `order_line_last_component_fkey` đòi vị trí cuối; xem [migration
menu](../../../../db/migrations/20260927140000_menu_gia.up.sql). Hai FK hoãn trên bảng
thành phần giữ bản soi số lượng và chuỗi vị trí. Đọc [test
I-009](../../../../db/tests/i009_snapshot_survives_menu_change.sql) để xem cách buộc kiểm
ràng buộc khi thử một trường hợp sai.

### Bài 3. Vết có đủ cột thì đã đủ tin chưa?

Một query tìm vết có lý do trắng trả rỗng. Bạn có thể kết luận mọi lần sửa đều có vết
không? Hãy tìm một file chứng minh query biết kêu và một dòng nguồn nói rõ điều nó không
thể phát hiện.

**Gợi ý đáp án.** Không thể kết luận rộng như vậy. Mở [proof
i018_1.sql](../../../../db/reconcile/proof/i018_1.sql), rồi đọc header
[i018.sql](../../../../db/reconcile/i018.sql). Test trigger và chế độ nghiêm kiểm đường
ghi; query này đọc vết đã tồn tại. Xem [S2](../buoc-12-nguoi-thoi-diem-va-vet/03-cac-lop-kiem-vet.md) để phân biệt hai bằng chứng.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/03-luoc-do-menu-gia.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 2493–2530.

## Tự kiểm và gợi ý

Bạn có giải thích được vì sao INSERT qua nhưng COMMIT vẫn thất bại không?

**Gợi ý trả lời.** Có thể vì khóa ngoại hoãn đòi đủ chuỗi bản chụp lúc chốt; phần gợi ý từng bài chỉ rõ bằng chứng cần lần.
