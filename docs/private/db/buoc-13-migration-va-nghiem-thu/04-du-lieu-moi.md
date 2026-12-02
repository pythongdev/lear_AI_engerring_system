# P2-10 — Dữ liệu mồi từ nguồn

Dữ liệu mồi đọc owner lúc chạy để không tạo một bản dữ kiện riêng.

**Cần đạt.** Có dữ liệu khởi đầu để thử cấu trúc và các ca giá bằng đúng nguồn của quán,
không tạo bảng giá thứ hai trong tài liệu học hay SQL viết tay.

**Đầu vào.** P2-04, P2-05 và các mục dữ kiện mà [kế
hoạch](../../../../master_plan/DB_master_plan_banh_cuon_ba_thanh.md) chỉ tới.

**Đầu ra.** [08-du-lieu-moi.md](../../../product/2-db/08-du-lieu-moi.md),
[seed.pl](../../../../db/seed/seed.pl) và
[ma-qr-so-ban.sql](../../../../db/seed/ma-qr-so-ban.sql).

**Thứ tự.** Danh mục và cấu trúc bản chụp phải có trước khi thử các ca giá. Dữ liệu mồi
chuẩn còn làm nền cho bộ đối chiếu và scenario.

**Ví dụ thật.** `seed.pl` đọc nguồn lúc chạy; file tài liệu mồi giải thích cách so danh
mục và các ca giá với owner. Bộ kiểm dùng [db-check.sh](../../../../scripts/db-check.sh) để
dựng và chấm trên database riêng. Bài này không chép một giá hay danh mục giá nào từ kết
quả đó.

**Nếu làm sai.** Test có thể xanh với một menu do người viết test tự đặt ra, trong khi
schema không biểu diễn đủ menu mà dự án thực sự dùng.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/08-du-lieu-moi.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1350–1375.

## Tự kiểm và gợi ý

Nếu owner đổi dữ kiện, phép kiểm nào sẽ buộc dữ liệu mồi đọc lại nguồn, thay vì giữ một bản sao cũ trong file khác?

**Gợi ý trả lời.** seed.pl đọc shop-facts.md lúc chạy; bộ kiểm so danh mục và các ca với owner trên database riêng.
