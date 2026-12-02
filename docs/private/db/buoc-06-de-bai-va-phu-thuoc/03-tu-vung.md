# Khái niệm của hành trình

Bất biến, tầng bảo vệ, ràng buộc và đối chiếu là các khái niệm có vai riêng.

**Bất biến** là một mệnh đề cần giữ đúng qua các thao tác, có mã để truy nguồn. Bài này
không phát biểu lại luật: chẳng hạn luật về bản chụp giá ở **I-009**, luật về vết cập
nhật ở **I-018**, xem [owner bất biến](../../../../quality/invariants.md). **Yêu cầu dữ
liệu** mang mã `YC` đặt hai câu hỏi: có đọc ra được thông tin cần thiết không, và có
dựng được trạng thái sai mà yêu cầu đã nêu không? Đó là đề bài, chưa phải tên bảng.

**Tầng bảo vệ** trả lời ai chịu trách nhiệm giữ một vế của bất biến. Một ràng buộc
database có thể chặn cấu trúc sai; một giao dịch giữ nhiều lần ghi cùng thành hoặc cùng
hủy; code nghiệp vụ quyết những việc được giao cho nó; con người và thủ tục cần vết để
kiểm lại; đối chiếu tìm lỗi đã lọt qua. Năm tầng và nghĩa vụ pha 2 nằm ở **ADR-050**
trong [sổ quyết định](../../../decisions.md). Đây không phải năm bước SQL chạy lần lượt, và
một bất biến có thể gồm nhiều vế ở các tầng khác nhau.

**Ràng buộc** là điều PostgreSQL kiểm khi nhận dữ liệu. `NOT NULL` chặn thiếu giá trị;
`CHECK` kiểm biểu thức trên một dòng; `UNIQUE` chặn trùng; khóa ngoại buộc một tham
chiếu có đích thật. Khóa ngoại nhiều cột còn giữ cả tổ hợp, như phiên và bàn của một
đơn. **Unique index có điều kiện** chỉ áp tính duy nhất cho các dòng thỏa điều kiện của
nó. Ví dụ thật là `table_session_member_one_unpaid_session_key` trong [migration
lõi](../../../../db/migrations/20260927120000_ban_hang_loi.up.sql), ánh xạ sang **I-001**
tại [lát bán hàng](../../../product/2-db/02-luoc-do-ban-hang.md). Không suy thêm luật ngoài
owner từ tên chỉ mục.

**Ràng buộc hoãn kiểm** cho phép các phần liên quan chưa khớp nhau trong lúc một giao
dịch đang viết dở, nhưng phải khớp ở thời điểm kiểm cuối. `DEFERRABLE INITIALLY
DEFERRED` đặt mặc định đó ở `COMMIT`; nếu giao dịch gọi `SET CONSTRAINTS ... IMMEDIATE`
thì có thể yêu cầu kiểm sớm. Repo dùng khóa ngoại hoãn cho chuỗi bản chụp thành phần
trong [migration menu](../../../../db/migrations/20260927140000_menu_gia.up.sql). Nó không
có nghĩa mọi `CHECK` và mọi khóa ngoại đều được hoãn.

**Trigger** là logic database tự gọi khi xảy ra sự kiện như thêm hoặc sửa dòng. Trigger
thường kiểm ngay theo thời điểm khai báo; **constraint trigger** có khai hoãn kiểm có
thể kiểm ở cuối giao dịch. Trigger vết gọi hàm `record_revision_capture()` trong
[migration người và vết](../../../../db/migrations/20260928140000_nguoi_va_vet.up.sql);
thân hàm được siết sau đó bởi [migration chế độ
nghiêm](../../../../db/migrations/20261010120000_vet_che_do_nghiem.up.sql). Vì vậy cần đọc
cả dãy migration, không chỉ file tạo bảng đầu tiên.

**Bản chụp giá** là các giá trị đã lưu cho một dòng đơn, cạnh tham chiếu về menu. Trong
schema, `order_line.unit_price_vnd`, `item_name` và `priced_at` đi cùng các bảng con
chụp thành phần và lựa chọn. Bản chụp giúp đọc dữ liệu của lần đặt ấy dù danh mục đã
đổi. Luật áp dụng, kể cả khi sửa dòng, thuộc **I-009**, xem [bất
biến](../../../../quality/invariants.md) và [ý định lát
menu](../../../product/2-db/03-luoc-do-menu-gia.md).

**Query đối chiếu** là truy vấn trả về tập dữ liệu đáng lẽ phải rỗng. Có dòng trả về
nghĩa là tìm thấy trường hợp cần xử lý. **Proof** trong repo là một ca cố tình cài lỗi
trên database kiểm để chứng minh query biết phát hiện; không phải bằng chứng toán học
rằng hệ thống hết lỗi. **Test từ chối** lại thử đưa dữ liệu sai qua ràng buộc và mong
PostgreSQL từ chối. Hai phép kiểm bổ sung nhau: một cái kiểm cửa chặn, cái kia kiểm khả
năng phát hiện khi cửa chặn bị vượt qua. Cách ghép chúng ở [bộ đối
chiếu](../../../product/2-db/09-doi-chieu-bat-bien.md).

**Migration** là một bước thay đổi schema có phiên bản. File `up` đi tới; file `down`
chứa đường lùi. **Khóa chặn đường lùi** kiểm dữ liệu đang được chỗ cất đó giữ trước khi
cho gỡ nó. **Dirty** là dấu công cụ migration báo một lần chạy chưa kết thúc sạch; nó
không tự mô tả schema thực tế còn ở đâu. Nguồn của các nghĩa này trong repo là [thứ tự
migration](../../../product/2-db/07-thu-tu-migration.md), không phải một lời hứa rằng chạy
`down` sẽ phục hồi dữ liệu đã mất.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/09-doi-chieu-bat-bien.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 138–205.

## Tự kiểm và gợi ý

Test từ chối và proof có cùng mục đích không?

**Gợi ý trả lời.** Test từ chối thử cửa chặn; proof cài lỗi để thử query phát hiện. Cả hai bổ sung nhau, không chứng minh hệ thống hết lỗi.
