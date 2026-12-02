# Vết sửa và dấu hủy

Sửa dữ liệu cần giữ vết; bỏ một đối tượng nghiệp vụ không có nghĩa xóa dòng khỏi database.

`record_revision` giữ đối tượng bị đổi, bản trước, bản sau, lý do và người thực hiện.
Migration chế độ nghiêm buộc các lần sửa thuộc cơ chế này khai `shop.revision_reason` và
`shop.actor_person_id` trong giao dịch; nguồn nhập môn nhắc ngoại lệ hẹp của luồng khách
QR ở thời điểm biên soạn. Phạm vi vết không có người của quán đã được mở rộng sau đó;
tra `record_revision_person_check` trong [migration yêu
thích](../../../../db/migrations/20261121090000_yeu_thich.up.sql) để biết danh sách hiện
hành, không lấy riêng mô tả QR làm toàn bộ ngoại lệ. Đọc [lược đồ người và
vết](../../../product/2-db/06-luoc-do-nguoi-va-vet.md) và migration liên quan trước khi
thêm đường ghi.

Không xoá cứng dữ liệu nghiệp vụ nghĩa là dùng trạng thái hoặc dấu hủy theo từng bảng.
Nó không có nghĩa mọi bảng đều có `deleted_at`, và không thay thế cho cơ chế sao lưu.

## Theo một lần cập nhật

Vết cần nhận diện dòng bị đổi và giữ cả hai phía trước, sau.
Lý do và người thực hiện giải thích vì sao dữ liệu khác đi.

Đường ghi phải khai thông tin theo cơ chế vết trong giao dịch.
Đọc migration liên quan trước khi kết luận một trường hợp được miễn người sửa.

Với thao tác bỏ hoặc hủy, tìm trạng thái hay dấu của chính bảng đó.
Đừng tạo mặc định `deleted_at` cho mọi bảng chỉ vì đã gặp nó ở một bảng khác.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/06-luoc-do-nguoi-va-vet.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [nhap-mon-database.md](../nhap-mon-database.md), dòng 212–224.

## Tự kiểm và gợi ý

Không xóa cứng có đồng nghĩa mọi bảng đều có deleted_at và đã có sao lưu không?

**Gợi ý trả lời.** Không. Mỗi bảng dùng trạng thái hoặc dấu phù hợp; giữ dòng không thay cơ chế sao lưu.
