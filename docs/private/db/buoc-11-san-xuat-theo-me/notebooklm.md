# Bước 11 — Sản xuất theo mẻ

Bước trước theo từng khoản tiền về nguồn. Với bếp, ta cũng cần lần ngược, nhưng câu hỏi là phần đã làm thuộc nhu cầu nào và hiện được giao cho ai. Bước này nối dòng món đã chụp với việc trạm, mẻ và phần phân bổ. Sau đó, bước mười hai sẽ gắn người thực hiện cùng vết sửa vào các thao tác đã có.

## Từ khách gọi đến việc cần làm

P2-07 dựng chỗ đọc phần việc của đơn và phần làm trong một mẻ. Đề bài nằm ở YC-06, YC-07; các luật liên quan được ánh xạ với I-019 và I-020. Theo kế hoạch, lát cần quy ước dữ liệu P2-03, bán hàng lõi P2-04 và nền chạy P2-12. Khi thi công SQL, nó còn dùng bản chụp thành phần của lát menu.

Kết quả là bài lược đồ sản xuất và migration sản xuất theo mẻ. Muốn biết mẻ đã phân về đâu, trước hết phải có đích là việc trạm của một đơn. Muốn dựng việc đó, lại cần biết thành phần đã chụp của món. Những chỗ về thao tác phục vụ mà kế hoạch chưa cho phép tự điền vẫn phải để owner quyết.

Hình: Hình tổng đi từ order_line_component tới station_job để biểu diễn nhu cầu. production_batch đi qua production_batch_item để nối phần làm thực tế với việc nhận. Tại phần mẻ có hai đường về station_job: made_for_station_job_id chỉ việc ban đầu, station_job_id chỉ nơi nhận hiện tại. station_job_transfer giữ việc chuyển giữa hai việc. Nhìn hai đường ấy giúp thấy vì sao không thể gộp tất cả thành một tổng đã làm.

## Mẻ không chỉ thuộc một đơn

Một mẻ có thể chia cho nhiều việc. production_batch ghi lần làm thực tế; production_batch_item giữ các phần được phân bổ. Trong phần mẻ, made_for_station_job_id giữ nguồn ban đầu, còn station_job_id giữ việc nhận hiện tại. Khi nơi nhận thay đổi, station_job_transfer giữ lần chuyển để ta còn đọc lại được câu chuyện.

Test nhu cầu tách về bàn đọc ngược các quan hệ này. Nó giúp chứng minh rằng một tổng đã làm không che mất phần của từng đơn. Nếu tự vẽ quan hệ một mẻ chỉ thuộc một đơn, ta sẽ làm mất thông tin mà schema đang giữ.

Hình: S3e mở rộng chuỗi sản xuất bằng các quan hệ với menu và người. menu_component_station gắn thành phần với trạm; station_job liên hệ đơn và thành phần đã chụp. production_batch có các production_batch_item nối về nhu cầu ban đầu và việc nhận hiện tại. station_job_transfer nối việc chuyển với phần mẻ và hai đầu việc. wrong_make_note giữ ghi nhận làm sai, còn person giúp nhận diện người thực hiện. Các lượng làm và phục vụ phải đọc cùng những quan hệ ấy, vì chỉ tồn tại việc bếp chưa có nghĩa khách đã nhận món.

Ghi nhận làm sai và miền trạng thái mở rộng của station_job là những bổ sung sau lát đầu tiên. Chúng đến từ migration ghi chú làm sai và migration hủy việc khi đóng phiên. ER cho biết cấu trúc cùng liên kết tại nền bài; nó không cung cấp bảng mũi tên chuyển trạng thái. Đừng suy một chuyển tiếp được phép chỉ vì thấy hai giá trị trạng thái cùng tồn tại.

## Tự kiểm và gợi ý

Một phần mẻ chuyển nơi nhận thì cột nào giữ lịch sử ban đầu? made_for_station_job_id giữ việc ban đầu, station_job_id giữ nơi nhận hiện tại, còn station_job_transfer ghi lần chuyển.

Tổng đã làm đúng có đủ để biết mỗi đơn nhận bao nhiêu chưa? Chưa. Cần các phần phân bổ nối về từng việc và nguồn của chúng.

Có thể tự suy vòng đời việc trạm từ ER không? Không. ER giữ cấu trúc; miền trạng thái bổ sung theo migration, còn chuyển tiếp phải theo owner vòng đời.

## Tóm tắt năm ý cần nhớ

Thứ nhất, việc trạm được dựng từ nhu cầu và dữ liệu món đã chụp.

Thứ hai, mẻ giữ lần làm thực tế, phần mẻ giữ phân bổ về việc nhận.

Thứ ba, một mẻ có thể phục vụ nhiều đơn nên tổng không thay được chi tiết.

Thứ tư, giữ riêng việc ban đầu, nơi nhận hiện tại và lần chuyển giúp lần ngược lịch sử.

Thứ năm, ER không thay bảng vòng đời và không cho phép tự điền luật phục vụ còn thiếu.

## Nguồn đối chiếu

`docs/private/db/cac-buoc-thiet-ke-db.md` (dòng 952–1089), `docs/product/1-system-design/04-yeu-cau-du-lieu.md`, `docs/product/2-db/05-luoc-do-san-xuat.md`, `quality/invariants.md`, `db/migrations/`, `db/migrations/20260928130000_san_xuat_theo_me.up.sql`, `db/migrations/20261001130000_banh_lam_sai.up.sql`, `db/migrations/20261022120000_huy_viec_khi_dong_phien.up.sql`, `db/tests/i019_demand_splits_back_to_tables.sql`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`, `hinh/01-s3e-er-san-xuat.png`
