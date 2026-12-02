# P2-11 — Query phải từng biết báo lỗi

Đối chiếu tìm tập sai; proof chứng minh đúng query biết phát hiện lỗi cài.

**Cần đạt.** Phát hiện dữ liệu sai đã tồn tại và chứng minh bộ phát hiện thực sự biết
báo lỗi.

**Đầu vào.** Năm lát P2-04 đến P2-08, dữ liệu mồi P2-10, các tập đối chiếu của pha 1 và
phép kiểm quy ước từ P2-03.

**Đầu ra.** [09-doi-chieu-bat-bien.md](../../../product/2-db/09-doi-chieu-bat-bien.md),
[db/reconcile/](../../../../db/reconcile/),
[db/reconcile/proof/](../../../../db/reconcile/proof/) và
[reconcile.sh](../../../../scripts/reconcile.sh).

**Thứ tự.** Query cần chỗ cất thật để đọc; proof cần dữ liệu đúng làm nền rồi làm sai có
chủ đích. Nếu chỉ chạy query trên các bảng rỗng, đáp án rỗng có thể không chứng minh
điều gì.

**Ví dụ thật.** [S2](../buoc-12-nguoi-thoi-diem-va-vet/03-cac-lop-kiem-vet.md) nối [i018_1.sql](../../../../db/reconcile/proof/i018_1.sql) với
[i018.sql](../../../../db/reconcile/i018.sql). Mỗi file bất biến có thể chứa nhiều khối `--
@@`, một khối cho một tập; nhóm `QD` được kiểm riêng. Header script mô tả phép so danh
sách mã và xử lý mục chưa có câu hợp lệ.

**Nếu làm sai.** Đếm số query thay vì so mã có thể để hai mã trùng che mất một mã bị
thiếu. Một câu luôn trả rỗng có thể nhận dấu xanh mãi dù không đọc đúng dữ liệu.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/09-doi-chieu-bat-bien.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1376–1404.

## Tự kiểm và gợi ý

Lỗi cài của bạn làm đúng tập dự kiến báo lỗi không? Phạm vi chưa đối chiếu được đã được ghi trong owner, hay đang im lặng bỏ qua?

**Gợi ý trả lời.** Proof phải làm đúng tập dự kiến báo lỗi; so danh sách mã để mã trùng không che mã thiếu. Phần chưa đối chiếu được phải có ghi nhận trong file 09, không tự im lặng bỏ qua.
