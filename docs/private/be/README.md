# Học backend từ repo Bánh cuốn Bà Thanh

Bộ bài dành cho sinh viên dev mới biết lập trình và SQL cơ bản, chưa quen Go, Gin, sqlc, pgx hay giao dịch PostgreSQL. Mục tiêu là đọc được một yêu cầu từ HTTP tới database, nhận ra nơi phải sửa, và tự thi công một task đã được người phụ trách xác định phạm vi.

**Ngày biên soạn: 2026-11-30. Nền commit: `bee52dc`.** Các danh sách code trong bài là ảnh chụp của nền này, không phải lời hứa cho mọi phiên bản sau.

**bộ bài này không sở hữu fact nào — lệch thì owner thắng**. Owner là tài liệu hoặc mã nguồn có quyền quyết định một loại thông tin. Tra bảng phân công trong [CLAUDE.md §2](../../../CLAUDE.md#2-source-of-truth):

| Cần biết điều gì | Đọc ở đâu |
|---|---|
| Endpoint, hình dữ liệu, mã lỗi | [openapi.yaml](../../product/3-be/openapi.yaml) |
| Cách đọc hợp đồng, quyền và các luồng BE | [docs/product/3-be/](../../product/3-be/) |
| Tên bảng, cột và ràng buộc | [db/migrations/](../../../db/migrations/) |
| Chương trình hiện thực điều đó ra sao | [be/](../../../be/) |
| Luật bất biến cần bảo vệ | [quality/invariants.md](../../../quality/invariants.md) |
| Ai được quyết và làm việc trong repo thế nào | [CLAUDE.md](../../../CLAUDE.md) |

Trong bài, câu mô tả code là lời giải thích để đọc code. Nó không tạo luật nghiệp vụ mới. Khi thấy mã bất biến, hãy mở nguồn được dẫn; đừng lấy phần giải thích này thay cho nguyên văn. Bộ bài không sao chép bảng giá. Con số tiền nếu dùng trong bài tập được ghi rõ là số giả định.

## Thứ tự đọc

1. [01 — Bức tranh tổng quát](01-buc-tranh-tong-quat.md): quán, hệ thống, pha dự án và cách nhận việc.
2. [02 — Stack và cấu trúc thư mục](02-stack-va-cau-truc-thu-muc.md): đủ Go để đọc repo, vai trò của từng công cụ, cách chạy máy dev.
3. [03 — Đường đi một request](03-duong-di-mot-request.md): theo một thao tác thêm danh mục qua từng tầng.
4. [04 — Hợp đồng API và lỗi](04-hop-dong-api-va-loi.md): đọc OpenAPI, dịch lời từ chối và đổi hợp đồng.
5. [05 — Vai, quyền và phiên](05-vai-quyen-va-phien.md): tách danh tính, quyền, trực quầy và tài khoản khách.
6. [06 — Cửa ghi và giao dịch](06-cua-ghi-va-giao-dich.md): ô ghi, khoá, rollback và vết.
7. [07 — Hàm giá](07-ham-gia.md): đầu vào, ảnh chụp và những chỗ gọi lại phép tính chung.
8. [08 — Các miền nghiệp vụ](08-cac-mien-nghiep-vu.md): tra mọi thư mục trực tiếp trong `be/internal/`, đọc các luồng nối miền và vòng đời.
9. [09 — Test và cổng kiểm](09-test-va-cong-kiem.md): PostgreSQL thật, ca từ chối, scenario và ý nghĩa output.
10. [10 — Công thức thêm endpoint](10-cong-thuc-them-mot-endpoint.md): từ câu hỏi tới bằng chứng bàn giao.
11. [11 — Lỗi hay gặp và bài tập](11-loi-hay-gap-va-bai-tap.md): thực hành lần nguồn và tự kiểm kết quả.

Đọc 01–07 theo thứ tự. Bài 08 là chương tra cứu dài: đọc các luồng đầu chương trước, rồi chọn miền của task. Sau đó đọc 09–11 trước lần sửa đầu tiên. Nếu chưa phân biệt bảng, phiên bàn, đơn và hoá đơn, mở [bài nhập môn database đã có](../db/nhap-mon-database.md); bộ bài này không viết lại bài DB.

## Cách đọc bản HTML và sơ đồ

Mở [index.html](index.html) trực tiếp bằng trình duyệt. Trang chứa toàn bộ bài và CSS trong một file, dùng font hệ thống, không tải thư viện từ mạng. Trên màn rộng, mục lục nằm bên trái; trên điện thoại, nó chuyển lên đầu trang. Mỗi sơ đồ có mục mở mã Mermaid ngay bên dưới ảnh.

Nguồn sơ đồ nằm trong [so-do/](so-do/), và giống từng byte với khối Mermaid tương ứng trong bài. Ảnh SVG dùng cùng tên với nguồn, chỉ đổi đuôi. SVG đã được vẽ từ `.mmd` bằng Mermaid 11.4.1. Khi sửa `.mmd`, cần vẽ lại SVG cùng tên và giữ khối Mermaid trong bài khớp nguồn. Trang đọc dùng các ảnh SVG có sẵn trong repo, không tải mạng.

Các đường dẫn nguồn trong HTML và Markdown đều tính từ thư mục này. Nên giữ bộ bài trong repo để mở được nguồn. Bản HTML là bản chuyển đổi để đọc; khi nội dung đổi, cần chuyển lại từ Markdown và kiểm tên ảnh, liên kết, mục lục.

## Cách dùng bộ bài khi nhận việc

Bắt đầu bằng [brief](../../../scripts/brief.sh), task và scope thật. Tìm owner, rồi tìm một test gần với thay đổi. Đọc service và SQL trước khi chạm code sinh. Một ca thành công không chứng minh quyền, cạnh tranh hay rollback; bài 09 chỉ cách chọn bằng chứng cho từng câu hỏi.

[Thư mục be_feature cũ](../be_feature/) chỉ giúp hiểu lịch sử đề xuất. Không dùng tên endpoint, stack hay tính năng trong đó làm chuẩn cho task mới.

## Tự kiểm

1. Nếu tên ràng buộc trong bài khác migration, bạn sửa theo nguồn nào?
2. Nếu một bài nói có API nhưng hợp đồng chưa có, bạn có tự thêm route không?
3. Vì sao mở được HTML chưa chứng minh SVG đã được dựng và test backend đã chạy?
