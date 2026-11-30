# 09 — Test và cổng kiểm

## Ba câu hỏi khác nhau khi kiểm backend

Biên dịch hỏi code Go có hợp lệ và các kiểu có khớp nhau không. Kiểm tĩnh hỏi code có đi đúng khuôn repo không. Test hành vi hỏi với đầu vào và dữ liệu cụ thể, hệ thống tạo đúng kết quả và từ chối đúng trường hợp không. Không phép nào thay hoàn toàn hai phép còn lại. [Cổng chất lượng pha 3](../../product/3-be/10-cong-chat-luong-pha-3.md) là nguồn tiêu chí; script là nơi thực hiện những phần đã tự động hoá.

Ví dụ endpoint danh mục có [handler_test.go](../../../be/internal/danhmuc/handler_test.go) kiểm hình HTTP và [danhmuc_test.go](../../../be/internal/danhmuc/danhmuc_test.go) kiểm hành vi với database. `TestQC14_HinhDanhMucTruocQuyenVaDatabase` bảo vệ thứ tự kiểm hình. `TestI032_ChiChuQuanDatDanhMuc` kiểm cửa quyền. Tên chứa mã giúp lần về mệnh đề cần bảo vệ, theo [QC-17](../../product/2-db/10-quy-uoc-code.md), nhưng tên đúng không tự chứng minh assertion có giá trị.

## Database kiểm là PostgreSQL thật

[be-check.sh](../../../scripts/be-check.sh) chạy phép kiểm tên QC-17 trước, dựng một database mẫu đã migrate, rồi tạo database riêng cho từng gói Go có test bằng cơ chế sao từ mẫu. Thiết kế này nằm ở ADR-144 trong [sổ quyết định](../../decisions.md). Các gói không chạy test trực tiếp trên mẫu; dữ liệu fixture của một gói không trở thành tiền đề ngầm cho gói khác. Trong cùng một gói vẫn cần quản lý fixture và cách chọn dữ liệu cẩn thận.

[testhelper.go](../../../be/internal/testhelper/testhelper.go) đọc `BANHCUON_TEST_APP_DSN`, `BANHCUON_TEST_OWNER_DSN`, `BANHCUON_SHOP_TZ`. DSN là chuỗi cấu hình kết nối database. `AppDSN` dành cho đường app; `OwnerDSN` cho phần dựng hoặc kiểm cần vai chủ trong test. Không đưa DSN chủ vào server để tránh lỗi quyền. Nếu thiếu biến cần thiết, helper gọi `t.Fatalf`, không âm thầm bỏ test.

Nhờ PostgreSQL thật, test có thể thấy khoá, trigger, constraint hoãn kiểm, kiểu thời gian và vai database đúng như đường chạy. Một repository giả trả sẵn kết quả không kiểm được những điều ấy. Dù vậy các biên khác vẫn có thể được điều khiển trong test: bộ xác minh Google có test riêng, trợ lý có nhà giả, request HTTP có thể được dựng trong bộ nhớ. “Database thật” không có nghĩa mọi test phải gửi email thật hoặc gọi mạng ngoài.

## Chạy lệnh nào cho mục đích nào

Chạy từ gốc repo. Đây là lệnh hướng dẫn cho người nhận việc BE, không phải tuyên bố T-385 đã chạy tất cả chúng.

| Lệnh | Mục đích và giới hạn |
| --- | --- |
| `./scripts/be-check.sh --names-only` | Kiểm tên test theo QC-17; chưa chạy hành vi Go |
| `./scripts/be-check.sh` | Dựng PostgreSQL kiểm, migrate và chạy test từng gói với database riêng |
| `./scripts/db-check.sh` | Kiểm migration và các phép kiểm database theo script; đọc header cho từng bước |
| `./scripts/check-write-paths.sh` | Gate 1f, đường ghi và ô được giao |
| `./scripts/check-api-contract.sh` | Gate 1g, hợp đồng, route, lỗi, cửa và version |
| `./scripts/check-gin-imports.sh` | Gate 1h, giới hạn nơi import Gin |
| `./scripts/check-sqlcgen.sh` | Sinh lại sqlc trong cây tạm và so với code đã lưu |
| `./scripts/verify.sh` | Kiểm build và các bộ kiểm theo điều kiện thay đổi |
| `./scripts/gate.sh` | Cổng chung của lượt làm, có nhận biết lượt chỉ đổi tài liệu |

[verify.sh](../../../scripts/verify.sh) chạy `gofmt`, `go vet`, `go build` và kiểm sqlc cho BE; bộ test BE đầy đủ được gọi khi các đầu vào liên quan thay đổi. Bộ DB có điều kiện thay đổi riêng. Script còn điều phối kiểm FE và test script; hãy đọc dòng SKIP trước khi nói đã kiểm một phần. Không có Docker khi một bộ kiểm database cần chạy là **FAIL**, không phải một lần kiểm đạt có cảnh báo.

[check-sqlcgen.sh](../../../scripts/check-sqlcgen.sh) sao nguồn SQL và cấu hình vào cây tạm, sinh lại bằng công cụ đã ghim và so tập file cùng nội dung. Nó không sửa code sinh trong cây làm việc. Nếu khác, sửa SQL hoặc cấu hình theo việc được giao rồi chạy `(cd be && go tool sqlc generate)` để cập nhật bản sinh, sau đó kiểm lại. Đừng sửa file sinh đến khi diff biến mất mà bỏ qua nguồn.

## S10 — Cổng và bằng chứng cần bàn giao

<!-- diagram: 14-test-cong -->
```mermaid
flowchart TD
    C["Thay đổi trong scope"] --> G["scripts/gate.sh"]
    G --> F["Scope, link, trạng thái tài liệu, ranh giới pha, schema"]
    F --> W["Gate 1f: check-write-paths.sh"]
    W --> A["Gate 1g: check-api-contract.sh"]
    A --> I["Gate 1h: check-gin-imports.sh"]
    I --> D["Lượt chỉ đổi tài liệu"]
    I --> V["Lượt cần verify.sh"]
    D --> S["SKIP verify theo điều kiện"]
    V --> B["Go format, vet, build và check-sqlcgen"]
    B --> T["be-check khi đầu vào BE đổi"]
    B --> Q["db-check khi đầu vào DB đổi"]
    B --> O["Các kiểm FE và script theo đầu vào"]
    T --> R["PostgreSQL mẫu rồi database riêng từng gói"]
    R --> P["Test tên, quyền, SQL, lỗi và kịch bản"]
    P --> E["Đọc PASS, FAIL, SKIP, NOTE và exit code"]
    Q --> E
    O --> E
    S --> E
    E --> H["Kiểm index, scope và khối commit theo CLAUDE 6.1"]
    H --> U["Bàn giao để người có quyền quyết định commit"]
```

Sơ đồ là nhánh công việc, không phải mọi nhánh luôn chạy đồng thời. Nguồn là [gate.sh](../../../scripts/gate.sh), [verify.sh](../../../scripts/verify.sh) và các script được link ở bảng. Dòng thất bại chặn lần bàn giao “đã xanh”; sau khi sửa cần chạy lại phần bị ảnh hưởng và cổng chung. Gate chạy trực tiếp không thực hiện kiểm khối commit dựa trên transcript của Gate 7/7b; người thi công phải tự đối chiếu [CLAUDE.md §6.1](../../../CLAUDE.md).

## Test kịch bản giữ những điểm nối

[scenario_test.go](../../../be/internal/don/scenario_test.go) và nhóm test tại bàn, mang đi, sản xuất, tiền trong [don](../../../be/internal/don/) đi qua nhiều cửa. Chúng giúp bắt lỗi mỗi cửa riêng chạy được nhưng nối lại làm mất trạng thái, tiền hoặc vết. Khi đọc, ghi ra ba phần: dữ liệu ban đầu, chuỗi thao tác, kết quả kiểm sau từng chặng. Với ca bị từ chối, kiểm cả mã lỗi và dữ liệu database còn nguyên ở phạm vi transaction cần bảo vệ.

Test cạnh tranh cần hai tác nhân thực sự chạm cùng tài nguyên, không chỉ gọi tuần tự hai lần rồi đặt tên “đồng thời”. [khoa_gom_test.go](../../../be/internal/sanxuat/khoa_gom_test.go) là chỗ bắt đầu khi học khoá mẻ. Test hồi quy tốt tái hiện một sai lệch có ý nghĩa; không thêm test chỉ chép nguyên biểu thức trong implementation rồi so với chính biểu thức ấy.

## Đọc output và nói đúng mức bằng chứng

`PASS` nghĩa phép kiểm đã chạy và đạt trong phạm vi của nó. `FAIL` nghĩa kiểm đã chạy nhưng không đạt hoặc không có điều kiện cần để chạy. `SKIP` nghĩa phần đó chưa chạy trong lượt này. `NOTE` cung cấp thông tin cần đọc, không tự biến thành chứng nhận. Luôn giữ mã thoát cuối cùng và đọc toàn bộ dòng cuối của gate.

Với T-385 chỉ thêm tài liệu, nếu gate báo bỏ qua verify thì báo đúng như vậy; các phép kiểm riêng của bộ bài kiểm link, tên và sự khớp sơ đồ. Không ghi “toàn bộ test backend xanh” từ kết quả docs-only. Đọc output là một phần công việc kỹ thuật, không phải việc trang trí báo cáo.

## Tự kiểm

1. Thiếu Docker khi cần chạy be-check sẽ có ý nghĩa gì?
2. Database riêng từng gói giải quyết vấn đề nào, còn điều gì vẫn cần giữ trong cùng một gói?
3. File sqlc sinh bị sửa tay sẽ bị phép kiểm nào phát hiện?
4. Gate trực tiếp xanh còn thiếu bước kiểm nào trước khối commit bàn giao?
