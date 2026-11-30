# 10 — Công thức thêm một endpoint

## Bắt đầu từ câu hỏi cần trả lời

Một endpoint cần có người gọi, đầu vào, kết quả quan sát được, các trường hợp từ chối và dữ liệu phải giữ. Viết chúng vào task trong phạm vi người dẫn dắt giao, rồi tra owner. Nếu câu hỏi đòi quyết định nghiệp vụ còn thiếu, đưa câu hỏi về Claude; đừng lấy cách triển khai thuận tiện nhất làm câu trả lời của quán. Quy trình chung nằm ở [CLAUDE.md](../../../CLAUDE.md), chi tiết theo pha ở [kế hoạch BE](../../../master_plan/BE_master_plan_banh_cuon_ba_thanh.md).

Ví dụ xuyên bài là dựng lại đường **đã tồn tại** `POST /menu-categories` để học, không đề xuất một endpoint mới hay yêu cầu sửa repo trong lượt này. Kết quả cần lần là danh mục vừa tạo; trường hợp đầu vào rỗng, thiếu quyền và tên trùng có nguồn ở [OpenAPI](../../product/3-be/openapi.yaml), [service](../../../be/internal/danhmuc/service.go), [handler](../../../be/internal/danhmuc/handler.go), [test](../../../be/internal/danhmuc/danhmuc_test.go).

## S11 — Thứ tự làm và các điểm dừng đúng chỗ

<!-- diagram: 15-them-endpoint -->
```mermaid
flowchart TD
    Q["Câu hỏi nghiệp vụ và người gọi"] --> O["Tra owner và câu hỏi còn mở"]
    O --> T["Task, Acceptance và scope đã giao"]
    T --> C["Hợp đồng API, mã lỗi, quyền và version"]
    C --> M["Migration mới nếu schema cần đổi"]
    M --> D["SQL nguồn trong cửa được phân công"]
    D --> G["go tool sqlc generate"]
    G --> R["Repository nhận pgx.Tx"]
    R --> S["Service phối hợp quyền, khoá và giao dịch"]
    S --> H["Handler kiểm hình và trả lỗi"]
    H --> U["Routes và lắp trong cmd/server"]
    U --> P["Đối chiếu ma trận cửa và lớp quyền"]
    P --> K["Test thành công, từ chối và rollback cần thiết"]
    K --> W["Gate 1f, 1g, 1h và check-sqlcgen"]
    W --> B["be-check và db-check theo phần đổi"]
    B --> A["gate.sh, đọc diff và bằng chứng Acceptance"]
    A --> I["Đối chiếu git status, index và scope"]
    I --> F["Báo cáo và khối commit cho người có quyền"]
    O -.-> X["Chưa có nguồn: hỏi người quyết định trước phần phụ thuộc"]
```

Trong sơ đồ, vị trí SQL và ranh giới giao dịch theo [QC-13](../../product/2-db/10-quy-uoc-code.md), còn khuôn handler → service → repository theo [QC-14](../../product/2-db/10-quy-uoc-code.md). Các bước giao diện theo [hợp đồng](../../product/3-be/01-hop-dong-api.md) và [ma trận quyền](../../product/3-be/02-vai-va-quyen.md); quy trình kiểm và bàn giao theo các script ở bài 09 cùng [CLAUDE.md §6.1](../../../CLAUDE.md). Chỉ thêm migration nếu thay đổi schema thật sự cần; đọc endpoint có sẵn không có nghĩa phải tạo thêm migration giống nó.

## Làm mẫu: lần cửa tạo danh mục theo từng lớp

**Task và scope.** Mô tả hành vi cần đạt rồi liệt kê vùng được sửa. Nếu nhận scope chỉ có `docs/private/be/`, phần còn lại của công thức là nội dung học, không là quyền sửa code. Người dẫn dắt quyết mức và ranh giới khi việc chạm tiền, dữ liệu hoặc hợp đồng.

**Hợp đồng.** Mở `POST /menu-categories`, theo schema body tới trường `name`, theo response thành công và lỗi. Tra lớp chủ quán trong ma trận. Khi thực sự đổi giao diện, cập nhật version theo [quy trình đổi hợp đồng](../../product/3-be/01-hop-dong-api.md); không chỉ thêm route trước rồi chờ tài liệu chạy theo.

**Schema và SQL.** Tra `menu_category` và `menu_category_active_name_key` trong [migration](../../../db/migrations/). Với nhu cầu đã có schema phù hợp thì dùng lại. Nếu cần thay schema, thêm migration mới theo [quy ước](../../product/2-db/10-quy-uoc-code.md), không sửa lịch sử đã commit. Cửa thêm dùng [sql/them/them.sql](../../../be/internal/danhmuc/sql/them/them.sql), nơi câu lệnh đặt tên `Them` cho sqlc. Đăng ký nguồn đúng trong [sqlc.yaml](../../../be/sqlc.yaml), rồi chạy từ gốc repo:

```bash
(cd be && go tool sqlc generate)
```

Đây là lệnh ghi lại code sinh, chỉ chạy khi scope của task BE cho phép. Đọc diff của [them.sql.go](../../../be/internal/danhmuc/internal/sqlcgen/them.sql.go) để xác nhận hàm và kiểu được sinh từ SQL mới.

**Repository và service.** [Repository](../../../be/internal/danhmuc/repository.go) nhận `pgx.Tx`, gọi query sinh và chuyển dữ liệu cần thiết. [Service](../../../be/internal/danhmuc/service.go) khai cửa `danhmuc/them` với `NeedOwner`; method `Them` đặt thao tác trong `authz.Run`, thêm rồi đọc danh mục trong cùng transaction. Nếu cần dùng một cửa ghi đã có, gọi nó với transaction đang giữ thay vì viết lại SQL của nó.

**Handler và route.** [Handler](../../../be/internal/danhmuc/handler.go) đọc JSON, kiểm hình, lấy danh tính từ middleware, gọi service và trả JSON hoặc `apierr`. `Routes` đăng ký đường dẫn; [router.go](../../../be/cmd/server/router.go) lắp gói vào server. Không import Gin xuống service để lấy cookie cho tiện. Quyền ở service vẫn phải có dù giao diện chỉ hiện nút cho chủ quán.

**Test.** Đọc [TestQC14_HinhDanhMucTruocQuyenVaDatabase](../../../be/internal/danhmuc/handler_test.go), [TestI032_ChiChuQuanDatDanhMuc](../../../be/internal/danhmuc/danhmuc_test.go) và ca dữ liệu danh mục trong cùng file. Test cần cho thấy đầu vào sai, người không được phép, tên trùng và thành công có phản hồi cùng dữ liệu đúng. Nếu cửa mới phối hợp nhiều ghi, thêm ca gây lỗi sau một phần thao tác và kiểm chúng cùng bị lùi; mẫu kiểm authz ở [authz_test.go](../../../be/internal/authz/authz_test.go).

**Gate và báo cáo.** Chạy bộ kiểm phù hợp phần đổi, rồi `./scripts/gate.sh`. Nếu fail ở một bước, đọc tên file và điều kiện máy kiểm; sửa nguyên nhân trong scope rồi chạy lại. Báo cáo ghép từng Acceptance với lệnh và output thật. Việc chưa có nguồn phải được ghi rõ để Claude quyết, không giấu bằng một giá trị mặc định tự chọn.

## Chuẩn bị bàn giao cho người quyết định commit

[CLAUDE.md §6.1 và §7.4](../../../CLAUDE.md) phân biệt người thi công với người tích hợp. Kiểm cây và index bằng các lệnh chỉ đọc sau:

```bash
git status --short --untracked-files=all
git diff --name-only
git diff --cached --name-only
git diff --check
```

File mới chưa được track không hiện nội dung trong `git diff` thông thường; phải mở đọc file và kiểm bằng công cụ tương ứng. Danh sách đưa vào khối commit lấy từ trạng thái Git thật, đối chiếu scope. Nếu index có file của việc khác, nêu rõ trong báo cáo. Khối để người có quyền dán bắt đầu bằng `git reset -q`, sau đó `git add` từng đường dẫn cụ thể của việc và `git commit` với mã task, điều đổi và lý do. Trong chế độ phiếu giao việc, Claude chịu phần tích hợp; Codex không chạy các lệnh ghi Git đó.

Không dùng `git add -A` hoặc `git add .` để “khỏi sót”. Bằng chứng kiểm nằm trong báo cáo, còn quyết định commit vẫn thuộc người có quyền. Với một việc BE thực, cũng cần kiểm phần FE dùng hợp đồng mới theo kế hoạch của task trước khi gọi là đã hoàn tất.

## Tự kiểm

1. Vì sao bước thêm migration có điều kiện, còn bước đọc migration luôn cần?
2. Bạn đặt kiểm JSON rỗng và kiểm quyền chủ quán ở đâu trong ví dụ?
3. Nếu một cửa đã sở hữu cột cần sửa, bạn thêm SQL vào miền mới hay dùng lại cửa ấy?
4. `git diff` trống có đủ để nói không có file mới chưa kiểm không?
