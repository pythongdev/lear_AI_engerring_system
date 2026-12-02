# Công thức chuẩn bị một bảng mới

Chỉ chọn bảng mới sau khi biết câu hỏi, lịch sử riêng và trạng thái sai cần chặn.

Đừng bắt đầu bằng một câu `CREATE TABLE`. Hãy bắt đầu bằng câu hỏi cần đọc lại sau này
và trạng thái sai cần chặn. Nếu câu trả lời chưa có trong owner, người thi công đưa câu
hỏi cho người quyết định; không đặt một mặc định để lấp chỗ trống. Phần sau là quy trình
học để chuẩn bị một thay đổi DB riêng, không phải quyền sửa các owner trong một task chỉ
viết tài liệu.

1. **Truy câu hỏi về nguồn.** Tìm yêu cầu `YC`, bất biến `I` và tầng giữ
   liên quan. Nếu thay đổi đòi luật mới, người có quyền cập nhật owner và
   thiết kế trước. Đọc các trường hợp đang để trống trong file lát.
2. **Xác định thứ có lịch sử riêng.** Viết một ví dụ đọc lại, rồi hỏi bảng
   hiện có đã giữ được chưa. Tách danh mục khỏi sự kiện, bản chụp khỏi tham
   chiếu hiện hành. Chọn một bảng mới phải có lý do dữ liệu, không chỉ vì
   một màn hình mới xuất hiện.
3. **Thiết kế khóa và các dấu.** Dùng quy ước `QD` và `QC` hiện hành để chọn
   `id`, kiểu, mốc, người, dấu ngừng hay hủy nếu đã có nguồn. Chỉ rõ khóa
   ngoại ghép nào giữ quan hệ cùng chủ, cùng đơn hoặc cùng loại. Xác định
   cột nào được suy ra thay vì cho phép ghi thêm một bản tổng.
4. **Vẽ giao dịch và quyền ghi.** Chỉ rõ các dòng cùng thành hoặc cùng hủy,
   ràng buộc nào hoãn tới cuối, có cần khóa để hai giao dịch không cùng
   quyết trên dữ liệu cũ không. Gắn cơ chế vết theo **QD-52**; kiểm quyền
   của `shop_app`, không chỉ chạy thử bằng chủ bảng. Các câu này cần review
   ở task thay đổi dữ liệu tương ứng, không tự hạ thành việc sửa tài liệu.
5. **Thêm cặp migration mới ở cuối dãy.** Theo **QC-05** và sổ migration,
   không sửa file đã commit, không chèn mốc vào giữa. Nếu bảng cũ đã có dữ
   liệu, thiết kế chuyển dữ liệu cho cột mới bắt buộc; không bịa giá trị
   lịch sử. `down` có khóa chặn phù hợp, gỡ đúng thứ `up` thêm. Bước chỉ đổi
   ràng buộc hay chỉ mục cần lý do rõ nếu không có dữ liệu để chặn.
6. **Viết bằng chứng ngay với lát.** Có test đi qua và test từ chối,
   test hủy giao dịch khi nhiều dòng phụ thuộc nhau, proof cài lỗi cho
   query tương ứng. Với hành vi đồng thời, cần phép thử hai kết nối phù
   hợp thay vì hai lệnh nối tiếp. Đọc
   [09-doi-chieu-bat-bien.md](../../../product/2-db/09-doi-chieu-bat-bien.md)
   để xử lý đúng các tập chưa thể đối chiếu, không tự thêm ngoại lệ cho xanh.
7. **Cập nhật tài liệu sở hữu và đường trỏ trong task được giao.** File lát
   giữ ý định và ánh xạ, sổ migration giữ thứ tự và đường lùi; mục lục và
   bảng owner phải dẫn tới nơi mới nếu có owner mới. Dữ liệu mồi chỉ thêm
   khi có nguồn. Mở rộng scenario khi yêu cầu mới cần một chuỗi nhiều lát.
8. **Chạy các cổng đúng phạm vi rồi đưa bằng chứng để duyệt.** So tên bảng
   bằng `check-schema-names`; dựng database kiểm bằng `db-check`; kiểm mã
   đối chiếu và chạy đối chiếu dữ liệu ở môi trường được chọn; cuối cùng
   chạy `gate`. Đọc cả `NOTE` và `SKIP`, không gọi phần chưa chạy là đã đạt.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/01-quy-uoc-du-lieu.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 2383–2426.

## Tự kiểm và gợi ý

Chưa có luật thì có nên đặt mặc định để tiếp tục migration không?

**Gợi ý trả lời.** Không. Gửi phần chưa rõ cho người quyết định; thay đổi schema thật cần task và thiết kế được duyệt.
