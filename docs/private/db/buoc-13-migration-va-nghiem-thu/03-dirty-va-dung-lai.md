# S9 — Xử lý dirty và dựng lại

Đọc lỗi và schema thật trước khi chỉnh dấu migration rồi chọn lệnh tiếp theo.

![S9 — Xử lý dirty và dựng lại](hinh/02-s9-dirty-va-dung-lai.svg)

```mermaid
flowchart TB
    before["Schema trước bước mới"]
    up["Chạy up trong giao dịch<br/>db/migrations/20261103120000_hop_tin.up.sql"]
    after["Schema sau bước mới"]
    down["Chạy down<br/>db/migrations/20261103120000_hop_tin.down.sql<br/>LOCK TABLE rồi kiểm dữ liệu"]
    empty["station_message rỗng"]
    occupied["station_message còn dòng"]
    removed["Gỡ trigger và bảng<br/>Trở về schema trước bước"]
    dirty_up["Up lỗi<br/>Giao dịch hủy, schema vẫn trước bước<br/>Dấu dirty ở bước định chạy"]
    dirty_down["Down bị từ chối<br/>Schema vẫn sau bước<br/>Dấu dirty ở số bước dưới"]
    inspect["Đọc lỗi và kiểm schema thực tế<br/>docs/product/2-db/07-thu-tu-migration.md mục 3"]
    force["force về phiên bản schema thực sự đang đứng<br/>Kiểm version sạch rồi mới chạy tiếp"]
    retry["Sau khi xử lý nguyên nhân<br/>Chạy lại lệnh phù hợp với schema hiện tại"]
    new_forward["Muốn đổi chỗ đã có dữ liệu<br/>Thiết kế migration mới đi tới"]
    lab["Database kiểm riêng từ số không<br/>scripts/db-check.sh"]
    roundtrip["Xuôi từng bước, chụp schema<br/>Lùi từng bước và so ảnh chụp<br/>Xuôi lại cả dãy"]
    seed["Nạp mồi, thử khóa chặn<br/>Gỡ dirty đúng bước, xuôi lại và so schema"]
    before --> up
    up --> after
    up --> dirty_up
    after --> down
    down --> empty
    down --> occupied
    empty --> removed
    occupied --> dirty_down
    dirty_up --> inspect
    dirty_down --> inspect
    inspect --> force
    force --> retry
    after --> new_forward
    removed --> up
    lab --> roundtrip
    roundtrip --> seed
    dirty_down -.-> new_forward
```


Trong [S9](../buoc-13-migration-va-nghiem-thu/03-dirty-va-dung-lai.md), nhánh migration mới dành cho thay đổi cần giữ dữ liệu. Sau khi sửa nguyên nhân
và gỡ dấu lỗi đúng phiên bản, quy trình nguồn cho phép chạy lại lệnh phù hợp với trạng
thái thực tế. Không dùng sơ đồ làm một lệnh `force` chung cho mọi lỗi. Dựng lại schema
từ số không không chứng minh đã khôi phục dữ liệu bán hàng; ranh giới ấy được nói rõ
trong [sổ migration §5](../../../product/2-db/07-thu-tu-migration.md).

## Nguồn để đối chiếu

[Owner của ý này](../../../product/2-db/07-thu-tu-migration.md). Tên bảng, cột và ràng buộc theo [migration](../../../../db/migrations/).

Phần gốc: [cac-buoc-thiet-ke-db.md](../cac-buoc-thiet-ke-db.md), dòng 1305–1349.

## Tự kiểm và gợi ý

Dựng lại schema từ số không có chứng minh khôi phục được dữ liệu bán hàng không?

**Gợi ý trả lời.** Không. Đây là bằng chứng về lược đồ và đường lùi, không phải khôi phục dữ liệu bán hàng.
