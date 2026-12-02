# Bước 12 — Người, thời điểm và vết sửa

Ta đã có chỗ cất đơn, tiền và việc bếp. Bước này hỏi ai thực hiện các thao tác ấy, dữ liệu đã thay đổi ra sao và bằng chứng nào đủ để tin vào vết. Khi đã hiểu phần này, bước mười ba sẽ ghép các lát lại để kiểm migration và nghiệm thu cả lược đồ.

## Gắn người vào những thao tác đã có

P2-08 cần quy ước dữ liệu P2-03, đường tiền P2-06 và nền chạy P2-12, cùng yêu cầu về người, trực quầy và nhập bù của pha một. Lát này phục vụ khả năng đọc lại người và lịch sử theo I-012, I-018. Kết quả là bài lược đồ người và vết cùng migration tương ứng. Khi thi công, migration còn gắn người vào bảng QR và sản xuất đã có.

Thứ tự đó có lý do: phải biết thao tác nào được giữ ở các lát trước thì mới gắn dấu người và trigger vết vào đúng nơi. Các lát quản trị về sau dùng lại person cùng cơ chế vết, không cần dựng thêm một danh sách người độc lập.

Hình: Hình tổng bắt đầu từ person và một lần cập nhật trong giao dịch. Lần cập nhật gọi trigger để tạo record_revision, giữ đối tượng, bản trước, bản sau, lý do và người thực hiện. COMMIT giữ cả cập nhật lẫn vết; ROLLBACK hủy cả hai. Từ vết đã có, một nhánh dẫn tới query đối chiếu để kiểm nội dung bắt buộc. Nhánh này không đại diện cho khả năng phát hiện mọi lần sửa không để lại vết.

## Vết giữ gì và nối thế nào?

Hình: S3f đặt person làm nguồn người dùng chung cho counter_duty, paper_ledger và record_revision. counter_duty giữ việc đứng quầy; paper_ledger giữ ngày và số lượt khai từ sổ giấy. record_revision giữ ảnh trước, ảnh sau và thông tin giải thích lần sửa. target_table_code cùng target_row nhận diện đối tượng bị đổi, nhưng không có đường khóa ngoại từ vết về mọi bảng gốc.

Đó là chủ ý của cơ chế vết, không phải quên khai khóa ngoại. Test vết trước và sau có phần kiểm việc vết sống độc lập. Nếu chỉ giữ nội dung sau sửa, ta không đọc lại được trạng thái trước. Nếu ghi vết ngoài giao dịch của lần sửa, có thể xuất hiện vết nói đã sửa trong khi cập nhật thật bị hủy.

Do đó, cập nhật và vết phải cùng thành hoặc cùng hủy. Để hiểu một lần sửa, cần nhận diện đối tượng, hai bản trước sau, lý do, người và mốc sửa. Những trường hợp được để trống người phải theo ràng buộc hiện hành; không lấy NOT NULL của migration đầu làm mô tả cuối cùng vì các migration sau đã điều chỉnh phạm vi này.

## Kiểm vết bằng nhiều loại bằng chứng

Hình: S2 đi từ lời luật I-018 tới tầng được giao giữ. Ở database có CHECK và khóa ngoại kiểm hình dạng vết, cùng trigger và chế độ nghiêm giữ việc tạo vết đúng yêu cầu. Test đọc bản trước, bản sau và thử trường hợp bị từ chối. Query đối chiếu tìm vết thiếu nội dung; proof cố tình làm trắng lý do của một vết đã tồn tại để thử query phát hiện. Bộ chạy ghép các kết quả ấy thành bằng chứng, nhưng mỗi phép có giới hạn riêng.

Ví dụ này không buộc mọi bất biến phải có mọi loại ràng buộc. Nó dùng CHECK và khóa ngoại, không cần tự thêm một unique index chỉ để sơ đồ có đủ loại. Phần lời luật ở owner bất biến và phần phân công ở tài liệu tầng bảo vệ mới quyết nghĩa vụ.

Đặc biệt, query của I-018 chỉ đọc được hình dạng vết đã tồn tại, chẳng hạn thiếu lý do hoặc thiếu nội dung bắt buộc. Nó không thể tìm mọi lần sửa vượt database mà chưa từng để lại vết. Proof làm trắng lý do chỉ chứng minh truy vấn biết phát hiện lỗi ấy, không chứng minh mọi cập nhật trong hệ thống đều có vết.

## Tự kiểm và gợi ý

Khi ROLLBACK, cập nhật và vết có cùng biến mất không? Có, chúng thuộc cùng giao dịch. Query sau đó chỉ có thể kiểm những vết tồn tại, không suy ra được mọi lần sửa đã vượt cơ chế ghi vết.

record_revision cần giữ những gì để giải thích một lần sửa? Đối tượng, bản trước, bản sau, lý do, người và mốc sửa. Ngoại lệ về người phải đọc ở ràng buộc hiện hành.

Query không thấy lý do trắng đã chứng minh mọi lần sửa có vết chưa? Chưa. Proof tương ứng chỉ thử vết đã có bị làm trắng lý do; nó không bao phủ lần sửa không hề tạo vết.

## Tóm tắt năm ý cần nhớ

Thứ nhất, person được dùng chung để nối các thao tác với người thực hiện.

Thứ hai, vết cần cả bản trước lẫn bản sau cùng thông tin giải thích.

Thứ ba, target_table_code và target_row nhận diện đối tượng nhưng không phải khóa ngoại về dòng gốc.

Thứ tư, cập nhật và vết phải cùng kết quả giao dịch.

Thứ năm, test, proof và query có giới hạn riêng; đọc ràng buộc hiện hành cùng phạm vi bằng chứng.

## Nguồn đối chiếu

`docs/private/db/cac-buoc-thiet-ke-db.md` (dòng 1090–1203), `docs/product/1-system-design/03-bao-ve-invariant.md`, `docs/product/2-db/06-luoc-do-nguoi-va-vet.md`, `docs/product/2-db/09-doi-chieu-bat-bien.md`, `quality/invariants.md`, `db/migrations/`, `db/migrations/20260928140000_nguoi_va_vet.up.sql`, `db/tests/i018_revision_before_after.sql`, `db/reconcile/i018.sql`.

## Ảnh nạp kèm

`hinh/00-tong-quan.png`, `hinh/01-s3f-er-nguoi.png`, `hinh/02-s2-cac-lop-kiem-vet.png`
