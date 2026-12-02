# Bước 05 — Tự đọc database và bộ kiểm

Bốn bước đầu giúp bạn hiểu câu chuyện dữ liệu và các lớp bảo vệ. Bây giờ ta chuyển sang tự mở database, đọc bảng và nhận diện bằng chứng kiểm. Đây là bước cuối của phần nhập môn; bước sáu sẽ quay lại câu hỏi vì sao quy trình thiết kế có thứ tự như vậy.

## Mở rồi quan sát

Từ thư mục gốc repo, khi Docker đang chạy, dùng make setup rồi make psql. Lệnh setup bật database, chạy migration và nạp dữ liệu mồi. Database vừa nạp mồi có thể chưa có đơn bán hàng; truy vấn không ra đơn lúc này chưa phải lỗi.

Trong psql, lệnh \dt shop.* liệt kê bảng. Dùng \d shop.sales_order và \d shop.order_line để xem cấu trúc hai bảng lõi; \x auto giúp tự đổi cách trình bày kết quả. Tiếp đó, SELECT version() cho biết phiên bản PostgreSQL, SHOW TimeZone cho biết múi giờ kết nối. Đọc version và dirty từ public.schema_migrations để biết dấu migration.

Thử đọc các dòng món gần đây bằng cách nối sales_order với order_line qua sales_order_id. Lấy mã đơn, kênh, trạng thái, mã dòng, tên đã chụp, số lượng, đơn giá, thành tiền và mốc áp giá. Sắp mã đơn giảm dần rồi mã dòng, giới hạn ba mươi dòng. Điểm cần nhớ là tên và giá lấy từ dòng đơn, không lấy từ menu hiện tại.

Một truy vấn khác đi từ table_session_member sang dining_table và table_session để xem bàn đang thuộc phiên chưa đóng. Điều kiện là NOT session_closed. Nếu chỉ lọc trạng thái open, bạn sẽ bỏ sót phiên đang phục vụ hoặc chờ thanh toán, dù chúng cũng chưa đóng.

Thoát psql bằng \q. make stop dừng môi trường mà giữ dữ liệu. make reset xóa sạch database làm việc rồi dựng lại, nên chỉ dùng khi bạn chủ động muốn bỏ dữ liệu dev. Bài này mô tả hai lệnh để bạn phân biệt hậu quả của chúng.

Hình: Hình tổng dẫn từ make setup tới make psql, rồi tới việc đọc cấu trúc và dữ liệu đã chụp. Từ đó, bạn đọc migration và chọn bằng chứng phù hợp: bộ kiểm chạy trên database riêng, còn đối chiếu đọc database làm việc. Hai nhánh cùng giúp chuẩn bị cho lần sửa đầu tiên, nhưng chứng minh những điều khác nhau.

## Phân biệt đổi schema với kiểm dữ liệu

Migration là một bước đổi schema có phiên bản. Repo dùng golang-migrate với cặp file up và down có mốc giờ trong tên. Up áp thay đổi. Down là đường lùi có khóa chặn để không gỡ dữ liệu đã có. Migration đã commit được sửa tiếp bằng một migration mới, không bằng cách viết lại lịch sử cũ. Dùng make migrate để áp các bước còn thiếu trên database dev.

Nếu gặp dirty, phải xem schema thực tế và đọc hướng dẫn xử lý migration. force chỉ sửa dấu phiên bản; nó không sửa schema. Đoán một phiên bản rồi force có thể khiến dấu phiên bản không còn phản ánh cấu trúc thật.

Bộ test database dựng cả tình huống đúng lẫn tình huống cần bị từ chối. Dữ liệu mồi được sinh từ nguồn dữ kiện quán. Bộ đối chiếu tìm dữ liệu vi phạm đang có; mỗi tập kết quả rỗng là đạt cho phép đó. Các bài proof cố tình dựng sai để kiểm rằng truy vấn đối chiếu biết phát hiện. Scenario lại diễn chuỗi nghiệp vụ qua nhiều giao dịch rồi đọc lại kết quả.

Script db-check dựng database riêng để chạy bộ kiểm database. reconcile đối chiếu database làm việc. be-check kiểm backend theo khung của repo. gate chạy các cổng phù hợp với thay đổi; một lượt chỉ sửa tài liệu có thể được bỏ qua build và test. Vì thế, gate xanh của tài liệu không đồng nghĩa đã chạy toàn bộ kiểm database.

Một truy vấn không thấy lỗi chưa chứng minh mọi đường ghi đều đúng. Ràng buộc, test và đối chiếu bổ sung cho nhau. Không chạy file test SQL trực tiếp trên database có dữ liệu cần giữ; hãy dùng script bộ kiểm.

## Đi hết tuần đầu theo một đường đọc

Trước hết, dựng database và nhận diện database, schema, bảng cùng ràng buộc. Sau đó đọc lược đồ bán hàng và menu, rồi lần tới migration để giải thích vì sao một phiên có nhiều lượt gọi. Tiếp theo, đọc đường tiền và sản xuất để phân biệt đơn, việc bếp, mẻ và hóa đơn.

Khi đã hiểu các đối tượng, chọn một test, đọc cách dựng dữ liệu và lỗi mong đợi rồi chạy bằng bộ kiểm. Cuối cùng, lần một cửa ghi backend: tìm giao dịch, câu SQL, dữ liệu người thực hiện và cách xử lý lỗi database; đối chiếu với tài liệu vai và quyền.

Trước khi sửa, bạn cần trả lời được dữ liệu thuộc bảng nào, những câu ghi nào phải cùng giao dịch, lịch sử và giá cũ nào cần giữ, cùng test nào sẽ phát hiện sai. Luật nghiệp vụ chưa rõ phải đưa người phụ trách quyết, không tự lấp bằng code.

## Tự kiểm và gợi ý

Vì sao xem bàn đang dùng phải kiểm NOT session_closed? Vì phiên phục vụ và chờ thanh toán cũng chưa đóng.

Có được đoán phiên bản rồi force khi dirty không? Không. Hãy kiểm schema thật trước; force chỉ điều chỉnh dấu phiên bản.

Trước lần sửa đầu tiên cần chuẩn bị gì? Xác định bảng, giao dịch, lịch sử cần giữ và test bắt lỗi. Nếu còn thiếu quyết định nghiệp vụ, dừng ở câu hỏi đó và đưa người phụ trách.

## Tóm tắt năm ý cần nhớ

Thứ nhất, bắt đầu bằng cấu trúc bảng và các truy vấn chỉ đọc.

Thứ hai, đọc bản chụp trên đơn và lọc đúng nghĩa phiên chưa đóng.

Thứ ba, migration đã commit được thay đổi bằng migration mới; dirty cần kiểm cấu trúc thật.

Thứ tư, test, proof, scenario, đối chiếu và gate có phạm vi bằng chứng khác nhau.

Thứ năm, lần một cửa ghi cùng giao dịch, người thực hiện và test trước khi sửa.

## Nguồn đối chiếu

`docs/private/db/nhap-mon-database.md` (dòng 225–340), `docs/private/db/cac-buoc-thiet-ke-db.md`, `docs/guideline/chay-database-tren-may.md`, `db/migrations/`, `docs/product/2-db/02-luoc-do-ban-hang.md`, `docs/product/2-db/03-luoc-do-menu-gia.md`, `docs/product/2-db/04-luoc-do-duong-tien.md`, `docs/product/2-db/05-luoc-do-san-xuat.md`, `docs/product/2-db/07-thu-tu-migration.md`, `docs/product/2-db/11-cong-chat-luong-pha-2.md`, `docs/product/3-be/02-vai-va-quyen.md`, `be/internal/`.

Các bộ kiểm và dữ liệu: `db/tests/`, `db/seed/seed.pl`, `db/reconcile/`, `db/reconcile/proof/`, `db/scenario/`, `scripts/db-check.sh`, `scripts/reconcile.sh`, `scripts/be-check.sh`, `scripts/gate.sh`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`
