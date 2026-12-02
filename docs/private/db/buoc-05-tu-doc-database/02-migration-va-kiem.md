# Phân biệt migration, test và đối chiếu

Migration đổi schema; test, proof, scenario và đối chiếu cung cấp các bằng chứng khác nhau.

**Migration** là một bước thay đổi schema có phiên bản. Dự án dùng golang-migrate; tên
file có mốc giờ và cặp `.up.sql` / `.down.sql`. File `up` áp thay đổi, file `down` chứa
đường lùi có khóa chặn để không gỡ dữ liệu đã có. Migration đã commit phải được thay đổi
bằng migration mới.

Để áp migration còn thiếu trên database dev:

```bash
make migrate
```

Nếu migration báo `dirty`, đọc [thứ tự migration và xử lý
lỗi](../../../product/2-db/07-thu-tu-migration.md). `force` chỉ điều chỉnh dấu phiên bản,
không tự sửa schema bị sai.

Các lớp kiểm có mục đích khác nhau:

| Lệnh hoặc thư mục | Giúp chứng minh điều gì? |
|---|---|
| `db/tests/` | Các tình huống đúng và tình huống bị database từ chối |
| `db/seed/seed.pl` | Sinh dữ liệu mồi từ nguồn dữ kiện quán |
| `db/reconcile/` | Tìm dữ liệu vi phạm trong database đang có |
| `db/reconcile/proof/` | Cố tình dựng sai để chứng minh phép đối chiếu biết phát hiện |
| `db/scenario/` | Diễn chuỗi nghiệp vụ qua nhiều giao dịch và đọc lại |
| `./scripts/db-check.sh` | Dựng database riêng, chạy bộ kiểm database |
| `./scripts/reconcile.sh` | Đối chiếu dữ liệu database làm việc; kết quả rỗng của từng phép là đạt |
| `./scripts/be-check.sh` | Kiểm backend với database theo khung của repo |
| `./scripts/gate.sh` | Chạy các cổng phù hợp với thay đổi; có thể bỏ qua build/test khi chỉ sửa tài liệu |

Một phép đối chiếu không thấy lỗi chưa chứng minh mọi luồng ghi đều đúng. Test luồng,
ràng buộc database và đối chiếu bổ sung cho nhau. Không chạy file test SQL trực tiếp
trên database chứa dữ liệu cần giữ; dùng script bộ kiểm.

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/07-thu-tu-migration.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [nhap-mon-database.md](../nhap-mon-database.md), dòng 285–319.

## Tự kiểm và gợi ý

Dấu dirty có được sửa bằng cách đoán phiên bản rồi force không?

**Gợi ý trả lời.** Không. Phải kiểm schema thực tế; force chỉ sửa dấu phiên bản và không sửa schema.
