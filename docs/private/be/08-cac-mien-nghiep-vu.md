# 08 — Các miền nghiệp vụ và cách chúng nối nhau

## Đọc bản đồ trước khi đọc từng gói

Một miền gom công việc có ý nghĩa gần nhau, nhưng một hành trình của người dùng thường qua nhiều miền. Đơn đi qua giá, sản xuất, vòng đời và tiền; báo cáo đọc lại dữ liệu của các miền ấy. Không nối các service bằng nhiều request HTTP nội bộ: code gọi cửa dùng chung với transaction khi cần cùng commit. [router.go](../../../be/cmd/server/router.go) cho biết miền nào có lối HTTP; đồ thị import S3 cho biết miền nào dùng miền nào.

Bài này giữ một file để người mới tìm được mọi thư mục trực tiếp trong `be/internal/` ở cùng chỗ. Trước hết là các luồng lớn và hai vòng đời; sau đó là danh bạ đủ 35 thư mục. Các bảng route được đối chiếu với [OpenAPI](../../product/3-be/openapi.yaml), không lấy từ đề xuất [be_feature](../be_feature/). Tên tham số trong bảng dùng hình hợp đồng với dấu ngoặc nhọn; Gin dùng dấu hai chấm ở đăng ký route.

## S7 — Miền, endpoint và nhóm bảng

Sơ đồ là bản đồ rút gọn; danh bạ phía sau liệt kê mọi route của từng miền. Cạnh tới bảng chỉ nói miền làm việc với dữ liệu ấy, không trao quyền ghi mọi cột. Phân công ghi vẫn thuộc nguồn ở bài 06.

<!-- diagram: 07-ban-do-mien -->
```mermaid
flowchart LR
    E1["Nhóm API đặt đơn và phiên bàn"] --> D1["don, ban, phien, qr"]
    D1 --> T1["sales_order, order_line, table_session, dining_table, qr_code"]
    E2["Nhóm API menu, giá, danh mục, combo"] --> D2["gia, menu, danhmuc, combo"]
    D2 --> T2["menu_item, menu_option, menu_category, menu_combo"]
    E3["Nhóm API mẻ và việc bếp"] --> D3["sanxuat, vongdoi"]
    D3 --> T3["station_job, production_batch, station_job_transfer"]
    E4["Nhóm API thu, hoàn, nhập bù, kết và tổng kết"] --> D4["hoadon, tratruoc, ket, tongket"]
    D4 --> T4["bill, prepayment, debt_collection, refund, reconciled_day"]
    E5["Nhóm API admin và công việc"] --> D5["nguyenlieu, khoanchi, giaoviec, daotao, baonghi, nguoi"]
    D5 --> T5["supply_item, expense, assigned_task, training_record, leave_notice, person"]
    E6["Nhóm API tài khoản và khách"] --> D6["taikhoan, khach, yeuthich"]
    D6 --> T6["account, login_session, customer_account, customer_session, customer_favourite_line"]
    E7["Nhóm API quan sát, hộp tin và trợ lý"] --> D7["nhandon, tongquan, hoptin, troly"]
    D7 --> T7["shop_blind_spell, station_message, model_call, workers_present_declaration"]
    D1 --> V["vongdoi và ngayban dùng lại trong transaction"]
    D3 --> V
    D4 --> V
```

## S8a — Tại bàn: từ QR tới đóng phiên

Lần [luồng tại bàn](../../product/3-be/04-luong-tai-ban.md), [don/service.go](../../../be/internal/don/service.go), [phien/service.go](../../../be/internal/phien/service.go) và [hoadon/service.go](../../../be/internal/hoadon/service.go). Một lần khách gửi có thể chứa nhiều dòng, một phiên bàn có thể có nhiều lần gọi. `submission_code` giúp nhận ra lần gửi lại; code đối chiếu cả nội dung trước khi trả đơn cũ. Đừng hiểu nó thành quyền ghi đè đơn cũ.

<!-- diagram: 08-tai-ban -->
```mermaid
sequenceDiagram
    participant K as Khách QR
    participant Q as Quầy
    participant D as don
    participant G as gia
    participant B as PostgreSQL
    participant S as sanxuat
    participant P as phien
    participant H as hoadon
    K->>D: Gửi đơn qua mã QR
    D->>B: BEGIN, kiểm mã hiện hành và lần gửi lại
    D->>B: Khoá hoặc tạo phiên phù hợp
    D->>G: Tinh trong transaction
    D->>B: Ghi đơn pending_confirmation và bản chụp
    D->>B: COMMIT
    Q->>D: Duyệt đơn
    D->>B: BEGIN, kiểm quyền và khoá
    D->>B: Đổi đơn confirmed và phiên serving
    D->>S: NoDon trong cùng transaction
    S->>B: Ghi station_job
    D->>B: COMMIT
    Q->>S: Ghi mẻ và đánh dấu đã ra qua các request
    S->>B: Mỗi cửa kiểm và commit riêng
    Q->>P: Yêu cầu tính tiền phiên
    P->>B: Giao dịch chuyển awaiting_payment và đọc TongTien
    P-->>Q: Tổng được query tính
    Q->>H: Đóng phiên với các phần thanh toán
    H->>B: BEGIN, khoá và kiểm dữ liệu tiền trước phần ghi
    H->>B: Xử lý việc còn lại, ghi bill, đóng phiên
    H->>B: COMMIT
```

Các request cụ thể gồm `POST /qr-codes/{code}/orders`, `POST /orders/{sales_order_id}/approval`, `POST /table-sessions/{table_session_id}/bill-request` và `POST /table-sessions/{table_session_id}/closing`; contract sở hữu chi tiết body. Nhánh nhân viên nhập tại quầy dùng `POST /table-orders`, đi vào cùng phần tạo đơn nhưng khác caller và trạng thái đầu. Mở [tai_ban_test.go](../../../be/internal/don/tai_ban_test.go), [dong_theo_suat_test.go](../../../be/internal/don/dong_theo_suat_test.go) để hiểu kết quả quan sát được. Tra phiên và bàn ở [I-001, I-002, I-003](../../../quality/invariants.md), sinh việc sau duyệt ở [I-004](../../../quality/invariants.md), phần nợ và suất đem về trong phiên ở [I-005, I-006](../../../quality/invariants.md), điều kiện nhận đơn ở [I-008](../../../quality/invariants.md), và kết quả đóng phiên ở [I-017](../../../quality/invariants.md).

## S8b — Mang đi, giao tận nơi và đặt trước

Nguồn là [luồng mang đi](../../product/3-be/05-luong-mang-di.md). Sơ đồ chọn nhánh khách đặt online đến lấy; giao tận nơi và gọi điện hẹn có điểm khác được chỉ ra ngay sau hình. Cùng một gói `don` không có nghĩa mọi kênh cùng thời điểm sinh việc bếp hoặc cùng thời điểm ghi hoá đơn.

<!-- diagram: 09-mang-di -->
```mermaid
sequenceDiagram
    participant K as Khách online
    participant Q as Quầy
    participant D as don
    participant S as sanxuat
    participant H as hoadon
    participant B as PostgreSQL
    K->>D: POST /online-orders với kênh pickup
    D->>B: Giao dịch kiểm, tính giá và ghi bản chụp
    B-->>D: Đơn pending_confirmation đã commit
    Q->>D: Duyệt đơn
    D->>B: BEGIN, kiểm quyền và khoá đơn
    D->>B: Chuyển confirmed
    D->>S: NoDon
    S->>B: Ghi việc bếp từ bản chụp
    D->>B: COMMIT
    Q->>S: Các cửa ghi mẻ và đã ra
    S->>B: Cập nhật qua vongdoi trong giao dịch
    Q->>H: Trao đơn và các phần thanh toán
    H->>B: BEGIN, kiểm ngày, đơn và tiền
    H->>B: Ghi bill, dùng trả trước nếu có
    H->>B: Chuyển đơn completed
    H->>B: COMMIT
```

Nhánh giao tận nơi dùng `POST /orders/{sales_order_id}/departure` rồi `POST /orders/{sales_order_id}/delivered`. `RoiQuanDon` kiểm tập việc và chuyển trạng thái trong cùng transaction; `Trao` ở gói hoá đơn xử lý bước hoàn tất tương ứng. Đừng vẽ mũi tên đi thẳng từ bất cứ trạng thái nào tới `completed`: [vongdoi](../../../be/internal/vongdoi/) có cặp cho phép và điều kiện bổ sung.

Đặt qua điện thoại dùng `POST /phone-orders`, có đường nhả hẹn `POST /preorder-releases` và đọc nhắc `GET /preorder-reminders`. Trong [don/service.go](../../../be/internal/don/service.go), `NhaHenDon` khoá tập đơn đến lượt bằng query có `SKIP LOCKED` rồi gọi `NoDon`. `SKIP LOCKED` cho phép bỏ qua dòng đã bị giao dịch khác khoá, hữu ích khi hai lần gọi cùng chọn việc. Không tự giả có cron chạy nền nếu chưa lần được nơi gọi. Test chính: [mang_di_test.go](../../../be/internal/don/mang_di_test.go), [dat_truoc_test.go](../../../be/internal/don/dat_truoc_test.go); phần đơn ngoài bàn và liên hệ tra [I-007, I-022](../../../quality/invariants.md), điều kiện nhận đơn tra [I-008](../../../quality/invariants.md), còn tính lại giá tra [I-013](../../../quality/invariants.md). Thời điểm nhả hẹn cần lần chính service và tài liệu luồng mang đi đã dẫn.

## S8c — Đường tiền và ký ngày

Thu tiền, dùng tiền đã nhận, ghi hoá đơn, thu nợ, hoàn tiền và đối soát là các sự kiện khác nhau. Theo [đường tiền](../../product/3-be/06-duong-tien.md), lần từ mỗi endpoint tới bảng sự kiện, rồi tới query báo cáo. Không cộng các bảng chỉ vì đều có cột số tiền: phải hiểu sự kiện nào làm tiền vào, ra hoặc phân bổ lại. Phần nợ khi đóng phiên tra [I-005](../../../quality/invariants.md), vết thao tác tiền tra [I-012](../../../quality/invariants.md), doanh thu ngày tra [I-014](../../../quality/invariants.md), chia phương thức thu tra [I-015](../../../quality/invariants.md), và đối soát két tra [I-021](../../../quality/invariants.md).

<!-- diagram: 10-duong-tien -->
```mermaid
sequenceDiagram
    participant Q as Quầy hoặc chủ quán theo cửa
    participant T as tratruoc
    participant H as hoadon
    participant K as ket
    participant N as ngayban
    participant B as PostgreSQL
    opt Nhận tiền trước khi trao đơn
        Q->>T: Nhận trả trước
        T->>N: Kiểm và khoá ngày trong transaction
        T->>B: INSERT prepayment rồi COMMIT
    end
    Q->>H: Trao đơn hoặc đóng phiên
    H->>N: Kiểm ngày trong transaction
    H->>B: Khoá dữ liệu và kiểm các phần tiền
    H->>B: Ghi bill
    H->>T: Dung trong cùng transaction nếu có trả trước
    T->>B: Ghi prepayment_use
    H->>B: Chuyển vòng đời và COMMIT
    opt Có khoản thu nợ về sau
        Q->>H: Thu nợ của hoá đơn
        H->>B: Giao dịch ghi debt_collection
    end
    opt Có khoản hoàn theo cửa được phép
        Q->>H: Ghi hoàn tiền
        H->>B: Giao dịch ghi refund
    end
    Q->>K: Ghi số đếm và đối soát ngày
    K->>N: Khoá ngày theo bước tương ứng
    K->>B: Đọc các sự kiện tiền và số đếm
    Q->>K: Ký ngày
    K->>B: Giao dịch kiểm và ghi reconciled_day
```

Nguồn các lời gọi là [tratruoc/service.go](../../../be/internal/tratruoc/service.go), [hoadon/service.go](../../../be/internal/hoadon/service.go), [ket/service.go](../../../be/internal/ket/service.go). Sơ đồ không có một transaction kéo dài cả ngày: mỗi sự kiện HTTP có transaction riêng; chỉ phần ghi hoá đơn và dùng trả trước ở bước trao/đóng cùng nằm trong một transaction. Mở [duong_tien_test.go](../../../be/internal/don/duong_tien_test.go), [sua_dem_test.go](../../../be/internal/don/sua_dem_test.go), [so_giay_test.go](../../../be/internal/don/so_giay_test.go) để xem lỗi được thử và dữ liệu còn lại.

## S8d — Nhập bù sau khi ghi giấy

<!-- diagram: 11-nhap-bu -->
```mermaid
sequenceDiagram
    participant Q as Người có quyền nhập bù
    participant H as hoadon.NhapGiay
    participant N as ngayban
    participant G as gia
    participant D as don
    participant B as PostgreSQL
    Q->>H: Gửi paper-entries theo ngày bán
    H->>B: BEGIN qua cửa quyền
    H->>N: Khoá và kiểm ngày được ghi
    H->>G: Tinh với mốc sold_at
    G->>B: Đọc dữ liệu giá ở mốc
    H->>D: GhiNhapBu trong transaction
    D->>B: Ghi đơn và bản chụp nhập bù
    H->>B: Ghi bill và dữ liệu giấy liên quan
    H->>B: COMMIT
    H-->>Q: Kết quả đã ghi
```

Nguồn là [nhap_bu.go của hoadon](../../../be/internal/hoadon/nhap_bu.go), [nhap_bu.go của don](../../../be/internal/don/nhap_bu.go) và [nhap_bu_test.go](../../../be/internal/don/nhap_bu_test.go). Không có cạnh tới `sanxuat.NoDon` vì đây là ghi lại việc đã xảy ra. Mốc bán và mốc ghi lại cần được đọc theo [owner thời gian](../../product/1-system-design/02-thoi-gian-ngay-ban.md). Vết thao tác tiền tra [I-012](../../../quality/invariants.md); vết của phần cập nhật tra [I-018](../../../quality/invariants.md). Không dùng giờ máy của trình duyệt để suy ngày.

## S9 — Hai vòng đời có bảng cặp chuyển trong code

Một state machine là tập trạng thái và các cặp chuyển cho phép. Sơ đồ giúp thấy đường có thể đi, nhưng không thay mọi điều kiện ở cửa gọi. Dấu bắt đầu trong hai hình biểu diễn chuỗi rỗng ở bảng cặp; không có mũi tên kết thúc tự thêm. Trạng thái giữ nguyên chữ của code.

Nguồn phiên bàn là `CapPhien` ở [vongdoi/service.go](../../../be/internal/vongdoi/service.go). Các cửa còn kiểm dữ liệu liên quan trước khi gọi `ChuyenPhien`.

<!-- diagram: 12-vong-doi-phien -->
```mermaid
stateDiagram-v2
    [*] --> open
    open --> serving
    serving --> awaiting_payment
    awaiting_payment --> serving
    awaiting_payment --> closed
    note right of open
        Cặp khởi tạo lấy từ CapPhien
    end note
    note right of awaiting_payment
        Điều kiện cụ thể còn nằm ở cửa gọi
    end note
```

Nguồn việc bếp là `CapViec` ở [vongdoi/viec.go](../../../be/internal/vongdoi/viec.go). Đọc tiếp `doiViec`, `LuiViecCuaMe`, `NhaNguonChuyen`: cùng cặp `made` về `pending` còn có ngữ cảnh khác nhau. Chỉ thấy mũi tên chưa đủ để gọi trực tiếp một hàm trong mọi trường hợp.

<!-- diagram: 13-vong-doi-viec -->
```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> made
    made --> served
    made --> pending
    pending --> cancelled
    made --> discarded
    note right of made
        Lùi mẻ và chuyển việc có kiểm ngữ cảnh riêng
    end note
    note right of served
        Không thêm đường đi khi chưa có nguồn
    end note
```

Test [vongdoi_test.go](../../../be/internal/vongdoi/vongdoi_test.go) đối chiếu các cặp chuyển. Đơn hàng có vòng đời riêng và đường chốt đơn của phiên ở `ChotDonCuaPhien`; bài này chủ động không ghép nó với trạng thái phiên thành một sơ đồ dễ gây hiểu nhầm.

## Realtime và đường dự phòng

Realtime ở đây là tín hiệu để client biết nên tải lại dữ liệu, không phải bản sao database chạy trong trình duyệt. [platform/realtime](../../../be/internal/platform/realtime/) phát các sự kiện `hello`, `changed`, `heartbeat`; payload có mốc đọc. [middleware/realtime.go](../../../be/internal/middleware/realtime.go) nối request với bộ phát, [postgres/notify.go](../../../be/internal/platform/postgres/notify.go) mang ngữ cảnh thông báo, và `InTx` chỉ phát sau commit thành công.

`GET /production-board/events` và `GET /counter/events` có cách bảo vệ khác nhau, phải tra [OpenAPI](../../product/3-be/openapi.yaml) và handler tương ứng. Polling là tải lại định kỳ khi cần, dùng gợi ý `poll_interval_seconds` của API; không hardcode một nhịp mới chỉ vì thấy ví dụ trong tài liệu cũ. Khi quán mất khả năng nhìn đơn, đường nhận đơn còn gắn với `shop_blind_spell`. Đọc [realtime dự phòng](../../product/3-be/09-realtime-du-phong.md) và [realtime_test.go](../../../be/cmd/server/realtime_test.go). Test này kiểm cả cửa HTTP và tín hiệu; nó khác test cộng tiền hoặc test giữ khoá.

## Danh bạ từng thư mục trong internal

Mỗi mục dưới nêu vai trò, đường lần chính, bảng nổi bật, route và test. Tên bảng không có nghĩa miền ấy được ghi toàn bộ bảng. Mục invariant chỉ dẫn mã về owner; nơi không có ánh xạ riêng không tự gán thêm một mã cho đủ hình thức. Các gói `internal/sqlcgen` của từng miền là code sinh, dùng mẫu đã học ở bài 02; không cần học lại chúng như một miền nghiệp vụ mới.

### apierr — Dịch lỗi ở biên HTTP

Hãy đọc Error, FromDB rồi WriteError theo bài 04. Gói nhận lỗi do service chủ động tạo hoặc lỗi PostgreSQL và trả hình công khai; nó không quyết quyền hay tự rollback giao dịch. Khi thêm tên từ chối, lần cả migration và hợp đồng trước khi sửa bảng ánh xạ.

Điểm đọc: [mã nguồn apierr](../../../be/internal/apierr/).

Gói không có bảng nghiệp vụ riêng để đọc hoặc ghi trực tiếp qua repository của miền.

Không đăng ký route HTTP riêng; được gọi từ miền khác hoặc từ phần lắp server/test.

Test chính: [apierr_test.go](../../../be/internal/apierr/apierr_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Khi lần nhóm lỗi menu và giá trong [apierr.go](../../../be/internal/apierr/apierr.go), tra phần bản chụp ở [I-009](../../../quality/invariants.md) và tổ hợp lựa chọn ở [I-010](../../../quality/invariants.md). Đây là các tình huống của miền gọi, không phải hai luật do bộ dịch lỗi sở hữu.

### authz — Kiểm lớp quyền trong giao dịch

Run và RunAs mở đường ghi qua InTx; Read và ReadAs dùng đường đọc. Caller mang danh tính hoặc ngữ cảnh khách, còn Granted là kết quả đã kiểm. Các query ở gói này phục vụ kiểm quyền, không phải cửa cho client sửa người hoặc ca quầy. Mở thêm khach.go và qr.go để thấy khách đăng nhập và khách QR đi hai đường.

Điểm đọc: [mã nguồn authz](../../../be/internal/authz/).

Bảng nổi bật: `person`, `counter_duty`, `customer_account`, `customer_session`, `qr_code`, `dining_table`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Không đăng ký route HTTP riêng; được gọi từ miền khác hoặc từ phần lắp server/test.

Test chính: [authz_test.go](../../../be/internal/authz/authz_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Không gán thêm invariant riêng chỉ từ tên gói; tra [owner invariant](../../../quality/invariants.md) cùng cửa gọi khi sửa.

### ban — Đọc bàn và xác nhận dọn

Service đọc bàn cùng phiên liên quan để tạo dữ liệu hiển thị. Cửa dọn cập nhật dấu ở thành viên phiên; đừng dùng nó để đổi trạng thái phiên hay ghi hoá đơn. Đọc repository để phân biệt bàn vật lý, phiên và thành viên phiên, rồi so với luồng tại bàn ở đầu bài.

Điểm đọc: [mã nguồn ban](../../../be/internal/ban/), [handler.go](../../../be/internal/ban/handler.go), [service.go](../../../be/internal/ban/service.go), [repository.go](../../../be/internal/ban/repository.go), [SQL nguồn](../../../be/internal/ban/sql/).

Bảng nổi bật: `dining_table`, `table_session`, `table_session_member`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `GET /dining-tables` | getDiningTables |
| `POST /dining-tables/{dining_table_id}/cleaning` | cleanTable |

Test chính: [tai_ban_test.go](../../../be/internal/don/tai_ban_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Điều kiện bàn trở lại trống tra [I-003](../../../quality/invariants.md).

### baonghi — Thông báo nghỉ

Báo nghỉ là dữ liệu leave_notice gắn người, có các cửa tạo, sửa, bỏ và xem. Nó không phải một cửa ghi attendance_day. Khi làm UI hoặc báo cáo, lần đúng nguồn từng loại dữ liệu, tránh dùng việc có thông báo nghỉ làm kết luận chấm công mới.

Điểm đọc: [mã nguồn baonghi](../../../be/internal/baonghi/), [handler.go](../../../be/internal/baonghi/handler.go), [service.go](../../../be/internal/baonghi/service.go), [repository.go](../../../be/internal/baonghi/repository.go), [SQL nguồn](../../../be/internal/baonghi/sql/).

Bảng nổi bật: `leave_notice`, `person`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `POST /leave-notices` | createLeaveNotice |
| `POST /leave-notices/{leave_notice_id}/cancel` | cancelLeaveNotice |
| `POST /leave-notices/{leave_notice_id}/acknowledge` | acknowledgeLeaveNotice |
| `GET /leave-notices/mine` | listMyLeaveNotices |
| `GET /leave-notices` | listLeaveNotices |

Test chính: [bao_nghi_test.go](../../../be/internal/baonghi/bao_nghi_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Quan hệ giữa báo nghỉ và ô chấm công tra [I-039](../../../quality/invariants.md).

### combo — Quản lý combo và ảnh

Service phối hợp bản ghi combo, thành phần và phần phụ thu lựa chọn trong cùng transaction. Ảnh đi qua anh_combo.go và platform/anh; dữ liệu tệp và bản ghi database có cơ chế lưu khác nhau, cần đọc đường lỗi khi đổi ảnh. Giá khi đặt vẫn được tính tại gia, không viết lại ở handler combo.

Điểm đọc: [mã nguồn combo](../../../be/internal/combo/), [handler.go](../../../be/internal/combo/handler.go), [service.go](../../../be/internal/combo/service.go), [repository.go](../../../be/internal/combo/repository.go), [SQL nguồn](../../../be/internal/combo/sql/).

Bảng nổi bật: `menu_combo`, `menu_combo_item`, `menu_combo_item_option_surcharge`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `GET /menu-combos` | Đọc combo của chủ quán. |
| `POST /menu-combos` | Lập combo với một giá riêng. |
| `PUT /menu-combos/{menu_combo_id}` | Cập nhật tên, giá và thành phần của một combo. |
| `PUT /menu-combos/{menu_combo_id}/image` | Chủ quán cập nhật ảnh combo. |
| `GET /menu-combos/{menu_combo_id}/image` | Đọc ảnh hiện hành của combo. |
| `PUT /menu-combos/{menu_combo_id}/price` | Đổi giá combo ngoài giờ bán, có lý do. |
| `POST /menu-combos/{menu_combo_id}/hiding` | Ẩn combo có lý do. |
| `PUT /menu-combos/{menu_combo_id}/surcharges` | Đặt mức phụ thu theo món của combo, ngoài giờ bán, có lý do. |

Test chính: [muc_test.go](../../../be/internal/combo/muc_test.go), [combo_test.go](../../../be/internal/combo/combo_test.go), [anh_combo_test.go](../../../be/internal/combo/anh_combo_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Cấu trúc danh mục và combo tra [I-032](../../../quality/invariants.md), giá và suất combo trên đơn tra [I-034](../../../quality/invariants.md), vết cập nhật tra [I-018](../../../quality/invariants.md).

### danhmuc — Gom món thành danh mục

Đây là miền mẫu của bài 03: thêm danh mục, đổi tên, ẩn và xếp món. Repository đọc các món liên quan để trả cấu trúc danh mục. Khi ẩn hay xếp, lần cửa SQL tương ứng và constraint thay vì suy từ chữ ẩn rằng cần DELETE.

Điểm đọc: [mã nguồn danhmuc](../../../be/internal/danhmuc/), [handler.go](../../../be/internal/danhmuc/handler.go), [service.go](../../../be/internal/danhmuc/service.go), [repository.go](../../../be/internal/danhmuc/repository.go), [SQL nguồn](../../../be/internal/danhmuc/sql/).

Bảng nổi bật: `menu_category`, `menu_item_category`, `menu_item`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `GET /menu-categories` | Đọc toàn bộ món gom theo danh mục. |
| `POST /menu-categories` | Thêm danh mục món. |
| `PUT /menu-categories/{menu_category_id}` | Đổi tên danh mục có lý do. |
| `POST /menu-categories/{menu_category_id}/hiding` | Ẩn danh mục có lý do, kể cả khi còn món. |
| `PUT /menu-items/{menu_item_id}/category` | Xếp hoặc chuyển món vào một danh mục. |

Test chính: [danhmuc_test.go](../../../be/internal/danhmuc/danhmuc_test.go), [handler_test.go](../../../be/internal/danhmuc/handler_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Quan hệ món và danh mục tra [I-032](../../../quality/invariants.md); vết cập nhật tra [I-018](../../../quality/invariants.md).

### daotao — Hướng dẫn và ghi nhận đào tạo

Gói liên kết hướng dẫn với việc được giao, tiếp nhận tệp và ghi training_record. File vật lý nằm theo BANHCUON_FILE_DIR; backup chỉ database chưa đủ cho các tệp ấy. Đọc service để thấy thứ tự lưu tệp và ghi transaction: không coi rollback PostgreSQL là cơ chế tự xoá một tệp đã được đổi tên trên đĩa.

Điểm đọc: [mã nguồn daotao](../../../be/internal/daotao/), [handler.go](../../../be/internal/daotao/handler.go), [service.go](../../../be/internal/daotao/service.go), [repository.go](../../../be/internal/daotao/repository.go), [SQL nguồn](../../../be/internal/daotao/sql/).

Bảng nổi bật: `assigned_task`, `assigned_task_guide`, `training_record`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `GET /assigned-tasks/{assigned_task_id}/guides` | Đọc hướng dẫn theo thứ tự gắn. |
| `POST /assigned-tasks/{assigned_task_id}/guides` | Gắn chữ, ảnh hoặc video vào việc. |
| `PUT /assigned-task-guides/{assigned_task_guide_id}` | Sửa chữ của hướng dẫn, có lý do. |
| `POST /assigned-task-guides/{assigned_task_guide_id}/hiding` | Ẩn hướng dẫn, giữ tệp. |
| `GET /assigned-task-guides/{assigned_task_guide_id}/file` | Tải tệp của hướng dẫn. |
| `GET /training-records` | Đọc ghi nhận theo lúc ghi. |
| `POST /training-records` | Ghi nhận đào tạo về một người. |
| `PUT /training-records/{training_record_id}` | Thay nhận xét và đánh giá, có lý do. |
| `POST /training-records/{training_record_id}/hiding` | Ẩn ghi nhận đào tạo. |

Test chính: [daotao_test.go](../../../be/internal/daotao/daotao_test.go), [handler_test.go](../../../be/internal/daotao/handler_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Hướng dẫn và ghi nhận đào tạo tra [I-031](../../../quality/invariants.md); vết cập nhật tra [I-018](../../../quality/invariants.md).

### dinhdanh — Chuẩn hoá định danh dùng chung

ChuanHoa giúp tài khoản nhân viên và khách diễn giải số điện thoại hoặc email thống nhất. Đây là xử lý chuỗi thuần, không phải nơi xác minh quyền sở hữu email. Test các đầu vào rỗng, khoảng trắng và dạng không hợp lệ để hiểu đầu ra trước khi dùng lại.

Điểm đọc: [mã nguồn dinhdanh](../../../be/internal/dinhdanh/).

Gói không có bảng nghiệp vụ riêng để đọc hoặc ghi trực tiếp qua repository của miền.

Không đăng ký route HTTP riêng; được gọi từ miền khác hoặc từ phần lắp server/test.

Test chính: [dinhdanh_test.go](../../../be/internal/dinhdanh/dinhdanh_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Không gán thêm invariant riêng chỉ từ tên gói; tra [owner invariant](../../../quality/invariants.md) cùng cửa gọi khi sửa.

### don — Nhận và điều khiển đơn của năm kênh

Tao nhận caller cùng yêu cầu, kiểm quyền, lần gửi lại, tình trạng nhận đơn và dữ liệu liên quan rồi gọi gia.Tinh trước khi ghi bản chụp. Chuyen xử lý duyệt hoặc từ chối; HuyDon, RoiQuanDon và NhaHenDon phục vụ các chặng khác. Khi gặp xung đột thuộc danh sách được nhận diện, code thử lại cả transaction với số lần hữu hạn; không bắt mọi lỗi rồi thử lại vô hạn. Cùng submission_code và cùng nội dung có thể trả đơn đã có, còn nội dung khác phải theo lỗi hợp đồng.

Điểm đọc: [mã nguồn don](../../../be/internal/don/), [handler.go](../../../be/internal/don/handler.go), [service.go](../../../be/internal/don/service.go), [repository.go](../../../be/internal/don/repository.go), [SQL nguồn](../../../be/internal/don/sql/).

Bảng nổi bật: `sales_order`, `order_line`, `order_line_component`, `order_line_option`, `table_session`, `table_session_member`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `POST /preorder-releases` | releasePreorders |
| `GET /preorder-reminders` | getPreorderReminders |
| `POST /orders/{sales_order_id}/cancellation` | cancelOrder |
| `POST /online-orders` | createOnlineOrder |
| `POST /phone-orders` | createPhoneOrder |
| `POST /orders/{sales_order_id}/departure` | departOrder |
| `POST /table-orders` | createTableOrder |
| `POST /qr-codes/{code}/orders` | createQrOrder |
| `POST /orders/{sales_order_id}/approval` | Quầy hoặc chủ quán duyệt đơn chờ xác nhận |
| `POST /orders/{sales_order_id}/rejection` | Quầy hoặc chủ quán từ chối đơn chờ xác nhận |

Test chính: [don_test.go](../../../be/internal/don/don_test.go), [tai_ban_test.go](../../../be/internal/don/tai_ban_test.go), [mang_di_test.go](../../../be/internal/don/mang_di_test.go), [dat_truoc_test.go](../../../be/internal/don/dat_truoc_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Quan hệ bàn, phiên và lượt gọi tra [I-001, I-002, I-003](../../../quality/invariants.md), sinh việc sau duyệt tra [I-004](../../../quality/invariants.md), phần nợ và suất đem về của phiên tra [I-005, I-006](../../../quality/invariants.md). Lần gửi lại tra [I-024](../../../quality/invariants.md).

### gia — Tính giá và dựng menu công khai

Đọc bài 07 rồi mở Tinh. Repository đọc menu, lựa chọn, combo và dữ liệu lịch sử khi có mốc. Gói không có cửa INSERT đơn; nơi gọi quyết định dùng kết quả để hiển thị, kiểm đầu vào hay ghi bản chụp.

Điểm đọc: [mã nguồn gia](../../../be/internal/gia/), [handler.go](../../../be/internal/gia/handler.go), [service.go](../../../be/internal/gia/service.go), [repository.go](../../../be/internal/gia/repository.go), [SQL nguồn](../../../be/internal/gia/sql/).

Bảng nổi bật: `menu_item`, `menu_option`, `menu_combo`, `record_revision`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `POST /price-quotes` | Tính thử; bỏ qua mọi trường lạ kể cả giá gửi lên |
| `GET /menu` | Món đang bán và giá mọi tổ hợp hợp lệ; combo đang bán kèm mức theo món |

Test chính: [menu_danh_muc_test.go](../../../be/internal/gia/menu_danh_muc_test.go), [combo_test.go](../../../be/internal/gia/combo_test.go), [gia_test.go](../../../be/internal/gia/gia_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Bản chụp giá tra [I-009](../../../quality/invariants.md), tổ hợp lựa chọn tra [I-010](../../../quality/invariants.md), tính lại giá tra [I-013](../../../quality/invariants.md), danh mục và combo tra [I-032, I-034](../../../quality/invariants.md).

### giaoviec — Giao việc và đánh dấu thực hiện

Service tách việc được giao khỏi các lần đánh dấu và hướng dẫn. Trường due_at cần được đọc như mốc thời gian có ngữ cảnh, không tự biến thành ngày bán. Các test việc của tôi và hạn giúp thấy cùng dữ liệu được lọc theo người gọi và mốc ra sao.

Điểm đọc: [mã nguồn giaoviec](../../../be/internal/giaoviec/), [handler.go](../../../be/internal/giaoviec/handler.go), [service.go](../../../be/internal/giaoviec/service.go), [repository.go](../../../be/internal/giaoviec/repository.go), [SQL nguồn](../../../be/internal/giaoviec/sql/).

Bảng nổi bật: `assigned_task`, `assigned_task_mark`, `assigned_task_guide`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `GET /assigned-tasks` | Đọc danh sách việc mới nhất trước. |
| `GET /assigned-tasks/mine` | Đọc việc chưa ẩn của chính người đang đăng nhập. |
| `POST /assigned-tasks` | Tạo việc cho một người. |
| `GET /assigned-tasks/{assigned_task_id}` | Đọc một việc kể cả đã ẩn. |
| `PUT /assigned-tasks/{assigned_task_id}` | Sửa nội dung và người nhận có lý do. |
| `POST /assigned-tasks/{assigned_task_id}/hiding` | Ẩn việc có lý do. |
| `POST /assigned-tasks/{assigned_task_id}/marks` | Đánh dấu xong hoặc bỏ đánh dấu. |

Test chính: [viec_cua_toi_test.go](../../../be/internal/giaoviec/viec_cua_toi_test.go), [han_test.go](../../../be/internal/giaoviec/han_test.go), [giaoviec_test.go](../../../be/internal/giaoviec/giaoviec_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Việc giao và các lần đánh dấu tra [I-030](../../../quality/invariants.md); vết cập nhật tra [I-018](../../../quality/invariants.md).

### google — Xác minh ID token của Google

Verifier.Verify kiểm token theo cấu hình và khoá công khai, trước khi miền khach quyết định liên kết hoặc tạo phiên. Bộ xác minh không ghi tài khoản và không mở endpoint riêng. Test dùng đầu vào và khoá có kiểm soát; đừng đưa token thật vào fixture hay log.

Điểm đọc: [mã nguồn google](../../../be/internal/google/).

Gói không có bảng nghiệp vụ riêng để đọc hoặc ghi trực tiếp qua repository của miền.

Không đăng ký route HTTP riêng; được gọi từ miền khác hoặc từ phần lắp server/test.

Test chính: [verifier_test.go](../../../be/internal/google/verifier_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Không gán thêm invariant riêng chỉ từ tên gói; tra [owner invariant](../../../quality/invariants.md) cùng cửa gọi khi sửa.

### hoadon — Chốt tiền, thu nợ, hoàn và nhập bù

Trao và DongPhien phối hợp khoá, kiểm tiền, cửa Ghi và chuyển vòng đời. Ghi dùng transaction do cửa ngoài cấp, có thể dùng tiếp tratruoc.Dung. Thu nợ, hoàn tiền và nhập giấy là các cửa riêng, giữ từng loại sự kiện để ket và tongket đọc lại. Hãy lần kiemPhanTien và lỗi trước khi sửa một phép cộng.

Điểm đọc: [mã nguồn hoadon](../../../be/internal/hoadon/), [handler.go](../../../be/internal/hoadon/handler.go), [service.go](../../../be/internal/hoadon/service.go), [repository.go](../../../be/internal/hoadon/repository.go), [SQL nguồn](../../../be/internal/hoadon/sql/).

Bảng nổi bật: `bill`, `debt_collection`, `refund`, `prepayment`, `paper_ledger`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `POST /sale-days/{sale_date}/paper-entries` | Nhập bù một lượt bán trên sổ giấy |
| `POST /orders/{sales_order_id}/handover` | handoverOrder |
| `POST /orders/{sales_order_id}/delivered` | deliverOrder |
| `POST /bills/{bill_id}/refunds` | refundBill |
| `POST /bills/{bill_id}/debt-collections` | collectDebt |
| `POST /prepayments/{prepayment_id}/returns` | returnPrepayment |
| `GET /debts` | listDebts |
| `POST /table-sessions/{table_session_id}/closing` | closeSession |

Test chính: [duong_tien_test.go](../../../be/internal/don/duong_tien_test.go), [dong_theo_suat_test.go](../../../be/internal/don/dong_theo_suat_test.go), [nhap_bu_test.go](../../../be/internal/don/nhap_bu_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Không gán thêm invariant riêng chỉ từ tên gói; tra [owner invariant](../../../quality/invariants.md) cùng cửa gọi khi sửa.

### hoptin — Lời nhắn giữa các vị trí

Gói lưu và đọc station_message, dùng dữ liệu người, tài khoản và bàn để xác định ngữ cảnh. Cửa Ghi bên trong được dùng lại; handler công khai có lớp quyền riêng. Gửi một lời nhắn không tự đổi station_job thành đã làm: tiến độ phải đi cửa sản xuất tương ứng. Đọc test gửi lại để hiểu cách tránh ghi lặp.

Điểm đọc: [mã nguồn hoptin](../../../be/internal/hoptin/), [handler.go](../../../be/internal/hoptin/handler.go), [service.go](../../../be/internal/hoptin/service.go), [repository.go](../../../be/internal/hoptin/repository.go), [SQL nguồn](../../../be/internal/hoptin/sql/).

Bảng nổi bật: `station_message`, `person`, `account`, `dining_table`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `POST /station-messages` | Gửi tin tới một người. |
| `POST /station-messages/to-counter` | Gửi tin về quầy. |
| `GET /station-messages/mine` | Đọc hộp tin của chính người đang đăng nhập. |
| `GET /station-messages/counter` | Đọc hộp tin của quầy. |

Test chính: [hop_tin_test.go](../../../be/internal/hoptin/hop_tin_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Phạm vi tác động và quyền đọc tin tra [I-038](../../../quality/invariants.md).

### ket — Sổ quỹ và đối soát ngày

Các cửa ghi tiền đầu ngày, số đếm, sổ giấy và ký ngày đi qua ngayban. Query đối soát đọc nhiều loại sự kiện tiền; không chuyển phép tính sang FE chỉ để trang dễ triển khai. Đọc trang_thai.go cùng service để hiểu dữ liệu trạng thái trả về mà không nhầm với một cửa mở lại ngày mới chưa được giao.

Điểm đọc: [mã nguồn ket](../../../be/internal/ket/), [handler.go](../../../be/internal/ket/handler.go), [service.go](../../../be/internal/ket/service.go), [repository.go](../../../be/internal/ket/repository.go), [SQL nguồn](../../../be/internal/ket/sql/).

Bảng nổi bật: `opening_float`, `opening_float_line`, `cash_count`, `cash_count_line`, `paper_ledger`, `reconciled_day`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `POST /opening-floats` | declareOpeningFloat |
| `POST /sale-days/{sale_date}/paper-ledger` | declarePaperLedger |
| `POST /cash-counts` | recordCashCount |
| `PUT /sale-days/{sale_date}/cash-count` | correctReconciledCashCount |
| `POST /sale-days/{sale_date}/reconciliation` | reconcileSaleDay |
| `GET /sale-days/{sale_date}/cash-reconciliation` | getCashReconciliation |

Test chính: [duong_tien_test.go](../../../be/internal/don/duong_tien_test.go), [sua_dem_test.go](../../../be/internal/don/sua_dem_test.go), [so_giay_test.go](../../../be/internal/don/so_giay_test.go), [handler_test.go](../../../be/internal/ket/handler_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Không gán thêm invariant riêng chỉ từ tên gói; tra [owner invariant](../../../quality/invariants.md) cùng cửa gọi khi sửa.

### khach — Tài khoản và phiên của khách

Các cửa đăng ký, đăng nhập, Google, xác minh email, hồ sơ giao hàng, mật khẩu và lịch sử đơn dùng customer_account riêng. Không tạo person chỉ để khách có một ID giống nhân viên. Theo verification.go để thấy mã email được kiểm và tiêu thụ; theo google.go để thấy kết quả xác minh nối với transaction tạo phiên.

Điểm đọc: [mã nguồn khach](../../../be/internal/khach/), [handler.go](../../../be/internal/khach/handler.go), [service.go](../../../be/internal/khach/service.go), [repository.go](../../../be/internal/khach/repository.go), [SQL nguồn](../../../be/internal/khach/sql/).

Bảng nổi bật: `customer_account`, `customer_session`, `customer_password`, `customer_email_verification`, `customer_google_identity`, `customer_password_reset`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `POST /customer-email-verifications` | verifyCustomerEmail |
| `POST /customer-accounts/current/email-verification` | resendCustomerEmailVerification |
| `POST /customer-accounts` | registerCustomer |
| `POST /customer-sessions` | loginCustomer |
| `POST /customer-sessions/google` | loginCustomerGoogle |
| `GET /customer-sessions/current` | currentCustomer |
| `POST /customer-sessions/current/end` | logoutCustomer |
| `PUT /customer-accounts/current/delivery-profile` | saveCustomerDelivery |
| `GET /customer-accounts/current/orders` | customerOrders |
| `PUT /customer-accounts/current/password` | changeCustomerPassword |
| `POST /customer-password-reset-requests` | requestCustomerReset |
| `POST /customer-password-resets` | resetCustomerPassword |

Test chính: [verification_test.go](../../../be/internal/khach/verification_test.go), [google_test.go](../../../be/internal/khach/google_test.go), [service_test.go](../../../be/internal/khach/service_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Không gán thêm invariant riêng chỉ từ tên gói; tra [owner invariant](../../../quality/invariants.md) cùng cửa gọi khi sửa.

### khoanchi — Khoản chi và danh mục khoản chi

Service và catalog.go quản lý nhóm, mục và khoản chi. Code hiện tại còn phối hợp nguyenlieu trong cùng transaction cho mục theo dõi lượng; đọc các test kc05, kc06 và t248 trước khi đổi liên kết. Bỏ một mục qua cửa nghiệp vụ không đồng nghĩa xoá vật lý mọi dòng lịch sử của mục ấy.

Điểm đọc: [mã nguồn khoanchi](../../../be/internal/khoanchi/), [handler.go](../../../be/internal/khoanchi/handler.go), [service.go](../../../be/internal/khoanchi/service.go), [repository.go](../../../be/internal/khoanchi/repository.go), [SQL nguồn](../../../be/internal/khoanchi/sql/).

Bảng nổi bật: `expense`, `expense_category`, `expense_item`, `supply_item`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `GET /expense-categories` | Chủ quán đọc loại chi theo tên. |
| `POST /expense-categories` | Chủ quán thêm loại chi, khai rõ nguồn tiền. |
| `POST /expenses` | Chủ quán ghi khoản chi. |
| `PUT /expenses/{expense_id}` | Chủ quán sửa khoản chi với lý do. |
| `GET /expenses` | Chủ quán đọc khoản chi theo khoảng ngày, loại và nguồn. |
| `PUT /expense-categories/{expense_category_id}` | Đổi tên mục chi với lý do, giữ nguồn tiền. |
| `DELETE /expense-categories/{expense_category_id}` | Xoá mềm mục chi có lý do; còn khoản chi chưa xoá trả expense_category_in_use; mục rỗng xoá mềm cả khoản con trong cùng giao dịch. |
| `POST /expense-items` | Thêm khoản con vào mục chi còn hiệu lực. |
| `POST /expense-items/{expense_item_id}/reopen` | Dùng lại khoản con nối và thứ đã ngừng, có lý do. |
| `PUT /expense-items/{expense_item_id}/category` | Chuyển khoản con nối sang mục cùng cờ theo dõi lượng và cùng nguồn tiền, có lý do. |
| `POST /supply-expense-items` | Thêm thứ, khoản con nối, khoản chi và con số mua vào trong một giao dịch. |
| `PUT /expense-items/{expense_item_id}` | Đổi tên khoản con có lý do; không đổi tiền và lịch sử. |
| `DELETE /expense-items/{expense_item_id}` | Xoá mềm khoản con có lý do; còn khoản chi chưa xoá trả expense_item_in_use, kiểm mọi ngày. |
| `DELETE /expenses/{expense_id}` | Xoá mềm có lý do và vết; cả tiền riêng cũng chặn sale_day_reconciled. Khoản đã xoá không vào tổng hoặc két và không sửa được. |

Test chính: [t248_test.go](../../../be/internal/khoanchi/t248_test.go), [khoanchi_test.go](../../../be/internal/khoanchi/khoanchi_test.go), [kc05_test.go](../../../be/internal/khoanchi/kc05_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Khoản chi tra [I-029](../../../quality/invariants.md), phần chi từ két trong đối soát tra [I-021](../../../quality/invariants.md), vết cập nhật tra [I-018](../../../quality/invariants.md). Liên kết mục chi với sổ lượng tra [I-046](../../../quality/invariants.md); thao tác và phép cộng trên sổ lượng liên quan tra [I-025, I-026](../../../quality/invariants.md).

### menu — Sửa món, lựa chọn, thành phần và ảnh

Gói này phục vụ quản trị dữ liệu menu; GET /menu ở gói gia dựng dữ liệu công khai có giá. Các quan hệ giữa món, nhóm lựa chọn, điều kiện và trạm sản xuất nằm trong SQL riêng. Khi thay thành phần hãy đọc test them_thanh_phan và topping, đồng thời kiểm tác động tới giá và bản chụp đơn.

Điểm đọc: [mã nguồn menu](../../../be/internal/menu/), [handler.go](../../../be/internal/menu/handler.go), [service.go](../../../be/internal/menu/service.go), [repository.go](../../../be/internal/menu/repository.go), [SQL nguồn](../../../be/internal/menu/sql/).

Bảng nổi bật: `menu_item`, `menu_component`, `menu_item_component`, `menu_item_option_group`, `menu_option`, `option_group`, `option_group_prerequisite`, `menu_component_station`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `POST /menu-items` | Tạo món và thành phần ban đầu trong cùng giao dịch |
| `POST /menu-items/{menu_item_id}/components` | Thêm thành phần vào món đang bán, có lý do |
| `PUT /menu-items/{menu_item_id}` | Đổi tên món, có lý do |
| `PUT /menu-items/{menu_item_id}/image` | Chủ quán cập nhật ảnh sản phẩm. |
| `GET /menu-items/{menu_item_id}/image` | Đọc ảnh hiện hành của món. |
| `PUT /menu-components/{menu_component_id}/base-price` | Đổi giá gốc thành phần, có lý do |
| `PUT /menu-options/{menu_option_id}/surcharge` | Đổi phụ thu, có lý do |
| `PUT /menu-items/{menu_item_id}/components/{menu_component_id}` | Đổi số lượng thành phần suất, có lý do |
| `POST /menu-items/{menu_item_id}/discontinuation` | Ngừng bán món, giữ nguyên mốc khi ngừng lần nữa |
| `POST /menu-items/{menu_item_id}/resumption` | Bán lại món đã ngừng, giữ nguyên món và lịch sử |
| `GET /option-groups` | Chủ quán đọc mọi nhóm tuỳ chọn và lựa chọn, kể cả đã ẩn (T-210) |
| `POST /option-groups/{option_group_id}/options` | Thêm lựa chọn vào nhóm có sẵn; enables_option_group_ids là các nhóm lựa chọn này mở (luật 3 §4.6, T-210) |
| `POST /menu-options/{menu_option_id}/hiding` | Ẩn lựa chọn, có lý do; khách không chọn được nữa, đơn cũ giữ nguyên (T-210) |
| `POST /menu-options/{menu_option_id}/unhiding` | Bật lại lựa chọn đã ẩn, có lý do (T-210) |

Test chính: [topping_test.go](../../../be/internal/menu/topping_test.go), [them_thanh_phan_test.go](../../../be/internal/menu/them_thanh_phan_test.go), [anh_mon_test.go](../../../be/internal/menu/anh_mon_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Đổi thành phần trong giờ bán tra [I-011](../../../quality/invariants.md), vết thao tác chạm tiền tra [I-012](../../../quality/invariants.md), vết cập nhật tra [I-018](../../../quality/invariants.md). Tác động của dữ liệu menu tới lần tính giá mới tra [I-013](../../../quality/invariants.md).

### middleware — Các lớp bọc request

CungNguon kiểm Origin theo phương thức và header thực nhận. GanNguoi nhận diện phiên và đặt người trong context. Realtime gắn nơi nhận thông báo commit. Cả ba được lắp trong router; kiểm quyền nghiệp vụ vẫn nằm ở authz trong transaction.

Điểm đọc: [mã nguồn middleware](../../../be/internal/middleware/).

Gói không có bảng nghiệp vụ riêng để đọc hoặc ghi trực tiếp qua repository của miền.

Không đăng ký route HTTP riêng; được gọi từ miền khác hoặc từ phần lắp server/test.

Test chính: [nguoi_test.go](../../../be/internal/middleware/nguoi_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Không gán thêm invariant riêng chỉ từ tên gói; tra [owner invariant](../../../quality/invariants.md) cùng cửa gọi khi sửa.

### ngayban — Mốc ngày bán và khoá ngày

Các hàm trong service lấy mốc database, quy ngày theo cấu hình và phối hợp khoá tư vấn với trạng thái ký. Miền tiền gọi chúng trong transaction đang chạy. Không dùng time.Now ở máy client để quyết định một cửa được ghi vào ngày nào; mở query để hiểu mốc giao dịch dùng nhất quán.

Điểm đọc: [mã nguồn ngayban](../../../be/internal/ngayban/), [service.go](../../../be/internal/ngayban/service.go), [repository.go](../../../be/internal/ngayban/repository.go), [SQL nguồn](../../../be/internal/ngayban/sql/).

Bảng nổi bật: `reconciled_day`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Không đăng ký route HTTP riêng; được gọi từ miền khác hoặc từ phần lắp server/test.

Test chính: [duong_tien_test.go](../../../be/internal/don/duong_tien_test.go), [nhap_bu_test.go](../../../be/internal/don/nhap_bu_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Không gán thêm invariant riêng chỉ từ tên gói; tra [owner invariant](../../../quality/invariants.md) cùng cửa gọi khi sửa.

### nguoi — Người của quán và ca đứng quầy

Dữ liệu person khác account: người là chủ thể nghiệp vụ, tài khoản là phương tiện đăng nhập. `counter_duty` lưu khoảng đứng quầy. Route hiện có gồm kết thúc ca; đăng nhập với lựa chọn tai_quay là một đường mở ca trong code hiện tại, không tự dựng thêm endpoint cũ chỉ vì từng thấy trong đề xuất.

Điểm đọc: [mã nguồn nguoi](../../../be/internal/nguoi/), [handler.go](../../../be/internal/nguoi/handler.go), [service.go](../../../be/internal/nguoi/service.go), [repository.go](../../../be/internal/nguoi/repository.go), [SQL nguồn](../../../be/internal/nguoi/sql/).

Bảng nổi bật: `person`, `counter_duty`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `GET /people` | Danh sách người để chọn tên, xếp theo display_name |
| `GET /counter-duty/current` | Người đang đứng quầy; không đòi danh tính người đọc |
| `POST /counter-duty/end` | Người đang đứng quầy rời quầy — nguoi/roi_quay, lớp quay |

Test chính: [nguoi_test.go](../../../be/internal/nguoi/nguoi_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Vết khi sửa dữ liệu người hoặc ca quầy tra [I-018](../../../quality/invariants.md).

### nguyenlieu — Sổ lượng nguyên liệu và nhắc kiểm

Service đọc mục theo dõi, ghi dòng ngày và dữ liệu tồn theo các cửa đã khai. transaction.go cho miền khoản chi dùng lại phần ghi trong cùng transaction. Lượng numeric được truyền theo hình chuỗi ở hợp đồng tương ứng; đừng đổi thành float64 vì tiện tính trên UI mà chưa kiểm độ chính xác và schema.

Điểm đọc: [mã nguồn nguyenlieu](../../../be/internal/nguyenlieu/), [handler.go](../../../be/internal/nguyenlieu/handler.go), [service.go](../../../be/internal/nguyenlieu/service.go), [repository.go](../../../be/internal/nguyenlieu/repository.go), [SQL nguồn](../../../be/internal/nguyenlieu/sql/).

Bảng nổi bật: `supply_item`, `supply_day_entry`, `expense_item`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `GET /supply-stock` | Chủ quán đọc kho và lời nhắc POS kiểm tra. |
| `GET /supply-check-reminders` | Những nguyên liệu POS cần kiểm tra. |
| `GET /supply-items` | Chủ quán đọc danh mục theo tên. |
| `PUT /supply-items/{supply_item_id}/reminder-ratio` | Chủ quán đặt tỉ lệ nhắc kiểm tra của một nguyên liệu. |
| `POST /supply-items` | Chủ quán thêm thứ vào danh mục. |
| `PUT /supply-items/{supply_item_id}/purchase-unit` | Chủ quán đặt đơn vị lần đầu. |
| `GET /supply-items/{supply_item_id}` | Chủ quán đọc tổng và các con số của một thứ. |
| `POST /supply-day-entries` | Chủ quán ghi một con số ngày. |
| `PUT /supply-day-entries/{supply_day_entry_id}` | Chủ quán sửa con số có lý do. |

Test chính: [nguyenlieu_test.go](../../../be/internal/nguyenlieu/nguyenlieu_test.go), [kho_test.go](../../../be/internal/nguyenlieu/kho_test.go), [nhac_kiem_test.go](../../../be/internal/nguyenlieu/nhac_kiem_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Người nhập con số tra [I-025](../../../quality/invariants.md), phép cộng sổ lượng tra [I-026](../../../quality/invariants.md), vết cập nhật tra [I-018](../../../quality/invariants.md).

### nhandon — Trạng thái nhận đơn và khả năng nhìn đơn

Gói quản lý các khoảng tạm ngừng, khai mất khả năng nhìn đơn, mở lại và hàng đợi quầy. GET /counter/events là luồng SSE có kiểm quyền, không phải bảng đơn mới. Khi khách bị từ chối do quán không nhìn thấy đơn, don có đường ghi dấu qua giao dịch riêng sau rollback của lần đặt; đọc cả hai gói để giải thích dữ liệu còn lại.

Điểm đọc: [mã nguồn nhandon](../../../be/internal/nhandon/), [handler.go](../../../be/internal/nhandon/handler.go), [service.go](../../../be/internal/nhandon/service.go), [repository.go](../../../be/internal/nhandon/repository.go), [SQL nguồn](../../../be/internal/nhandon/sql/).

Bảng nổi bật: `order_intake_pause`, `shop_blind_spell`, `sales_order`, `station_job`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `POST /order-intake/pause` | nhandon/tam_dung, lớp chu_quan |
| `POST /order-intake/resume` | nhandon/tiep_tuc, lớp chu_quan |
| `POST /shop-blind/declaration` | nhandon/bao_mu gọi nhandon/ghi_mu, lớp quay_hoac_chu_quan |
| `POST /shop-blind/reopening` | nhandon/mo_lai, lớp quay_hoac_chu_quan |
| `GET /counter/queue` | Đơn chờ xác nhận, đơn ngoài bàn đang làm và trạng thái nhận đơn, lớp quay_hoac_chu_quan |
| `GET /counter/events` | Tín hiệu đọc lại cho quầy hoặc chủ quán, lớp quay_hoac_chu_quan |

Test chính: [realtime_test.go](../../../be/cmd/server/realtime_test.go), [owner_stream_test.go](../../../be/internal/nhandon/owner_stream_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Điều kiện nhận đơn khi tạm dừng hoặc mất kết nối tra [I-008](../../../quality/invariants.md).

### phien — Yêu cầu tính tiền phiên bàn

TinhTien kiểm và đổi trạng thái phiên qua vongdoi rồi dùng TongTien đọc tổng. Hàm đọc tổng được hoadon dùng lại khi đóng, giúp hai đường nhìn cùng cách chọn dữ liệu. Gói không ghi bill; đóng và ghi tiền ở hoadon.

Điểm đọc: [mã nguồn phien](../../../be/internal/phien/), [handler.go](../../../be/internal/phien/handler.go), [service.go](../../../be/internal/phien/service.go), [repository.go](../../../be/internal/phien/repository.go), [SQL nguồn](../../../be/internal/phien/sql/).

Bảng nổi bật: `table_session`, `sales_order`, `order_line`, `station_job`, `bill`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `POST /table-sessions/{table_session_id}/bill-request` | requestBill |

Test chính: [tai_ban_test.go](../../../be/internal/don/tai_ban_test.go), [dong_theo_suat_test.go](../../../be/internal/don/dong_theo_suat_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Không gán thêm invariant riêng chỉ từ tên gói; tra [owner invariant](../../../quality/invariants.md) cùng cửa gọi khi sửa.

### platform — Hạ tầng dùng chung cho các miền

Ba gói con đang có là postgres, realtime và anh. `postgres.Open` kiểm cấu hình pool, vai kết nối và múi giờ; InTx giữ commit và rollback. Realtime giữ bộ phát và khả năng quan sát. Anh kiểm nội dung ảnh và thao tác tệp. Chúng không sở hữu quy tắc tính giá hoặc quyền chủ quán, dù nhiều miền dùng chúng.

Điểm đọc: [mã nguồn platform](../../../be/internal/platform/).

Gói không có bảng nghiệp vụ riêng để đọc hoặc ghi trực tiếp qua repository của miền.

Không đăng ký route HTTP riêng; được gọi từ miền khác hoặc từ phần lắp server/test.

Test chính: [realtime_test.go](../../../be/internal/platform/realtime/realtime_test.go), [khoi_test.go](../../../be/internal/platform/postgres/khoi_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Không gán thêm invariant riêng chỉ từ tên gói; tra [owner invariant](../../../quality/invariants.md) cùng cửa gọi khi sửa.

### qr — Cấp mã QR hiện hành

Route đọc hoặc cấp lại mã nối với bàn; thao tác phát hành dùng hàm database qr_code_issue. Lần repository để tránh tự viết một INSERT qr_code thứ hai ngoài nơi đã sở hữu việc cấp. Kiểm mã khách gửi khi đặt nằm ở authz.CurrentTable, không ở việc trình duyệt đã từng mở được trang QR.

Điểm đọc: [mã nguồn qr](../../../be/internal/qr/), [handler.go](../../../be/internal/qr/handler.go), [service.go](../../../be/internal/qr/service.go), [repository.go](../../../be/internal/qr/repository.go), [SQL nguồn](../../../be/internal/qr/sql/).

Bảng nổi bật: `qr_code`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `GET /qr-codes/{code}` | Bàn mà mã QR hiện hành chỉ tới |
| `POST /dining-tables/{dining_table_id}/qr-code` | Cấp mã QR mới cho bàn; mã cũ hết hiện hành cùng mốc |

Test chính: [qr_test.go](../../../be/internal/qr/qr_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Mã QR hiện hành và bàn của lượt gọi tra [I-023](../../../quality/invariants.md); vết cập nhật khi đổi mã tra [I-018](../../../quality/invariants.md).

### sanxuat — Việc bếp, mẻ, đã ra và chuyển việc

NoDon nở việc từ bản chụp của đơn đã được phép đi bếp. Một mẻ gom nhiều đơn vị công việc, không đồng nhất với một đơn khách. Các cửa lùi mẻ, chuyển việc và ghi làm sai phải giữ liên hệ giữa đơn vị nguồn, đích và lịch sử mẻ; vongdoi thực hiện phần đổi trạng thái. Đọc `khoa_gom_test.go` để hiểu cạnh tranh, không chỉ chạy một ca mẻ đơn lẻ.

Điểm đọc: [mã nguồn sanxuat](../../../be/internal/sanxuat/), [handler.go](../../../be/internal/sanxuat/handler.go), [service.go](../../../be/internal/sanxuat/service.go), [repository.go](../../../be/internal/sanxuat/repository.go), [SQL nguồn](../../../be/internal/sanxuat/sql/).

Bảng nổi bật: `station_job`, `production_batch`, `production_batch_item`, `station_job_transfer`, `wrong_make_note`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `POST /production-batches` | makeProductionBatch |
| `POST /production-batches/{id}/rollback` | rollbackProductionBatch |
| `POST /served-marks` | Quầy hoặc chủ quán ghi đã đem ra cho một bàn |
| `POST /station-job-transfers` | transferStationJobs |
| `POST /wrong-make-notes` | writeWrongMakeNote |
| `POST /wrong-make-notes/{id}/cancellation` | cancelWrongMakeNote |
| `GET /counter/station-jobs` | counterStationJobs |
| `GET /production-board` | getProductionBoard |
| `GET /production-board/events` | Tín hiệu đọc lại cho màn trạm |
| `GET /station-jobs/{id}/transfer-candidates` | getTransferCandidates |

Test chính: [san_xuat_test.go](../../../be/internal/don/san_xuat_test.go), [san_xuat_lui_huy_test.go](../../../be/internal/don/san_xuat_lui_huy_test.go), [khoa_gom_test.go](../../../be/internal/sanxuat/khoa_gom_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Sinh việc sau duyệt tra [I-004](../../../quality/invariants.md); tổng nhu cầu và phần chia về bàn tra [I-019](../../../quality/invariants.md).

### taikhoan — Tài khoản nhân viên và xác thực phiên

Đăng ký đi qua quy trình duyệt, còn đăng nhập tạo login_session và có thể mở ca quầy theo đầu vào được kiểm. `password.go` và `authenticator.go` tách xử lý mật khẩu khỏi tra phiên. `smtp.go` là adapter gửi email; cấu hình triển khai phải được lần từ main và biến môi trường, không đặt bí mật vào tài liệu hoặc fixture.

Điểm đọc: [mã nguồn taikhoan](../../../be/internal/taikhoan/), [handler.go](../../../be/internal/taikhoan/handler.go), [service.go](../../../be/internal/taikhoan/service.go), [repository.go](../../../be/internal/taikhoan/repository.go), [SQL nguồn](../../../be/internal/taikhoan/sql/).

Bảng nổi bật: `account`, `account_password`, `login_session`, `password_reset`, `person`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `POST /accounts` | Đăng ký người làm bằng số điện thoại hoặc thư — ADR-131 |
| `POST /sessions` | Đăng nhập bằng số điện thoại hoặc thư — ADR-131 |
| `GET /sessions/current` | currentSession — ADR-109 |
| `POST /sessions/current/end` | endSession — ADR-109 |
| `POST /accounts/current/password` | changePassword — ADR-109 |
| `POST /password-reset-requests` | requestPasswordReset — ADR-109 |
| `POST /password-resets` | resetPassword — ADR-109 |
| `GET /accounts` | listAccounts — ADR-109 |
| `POST /accounts/{account_id}/approval` | approveAccount — ADR-109 |
| `POST /accounts/{account_id}/rejection` | rejectAccount — ADR-109 |
| `POST /accounts/{account_id}/lock` | lockAccount — ADR-109 |
| `POST /accounts/{account_id}/unlock` | unlockAccount — ADR-109 |

Test chính: [taikhoan_test.go](../../../be/internal/taikhoan/taikhoan_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Tài khoản, duyệt, mật khẩu và phiên tra [I-033](../../../quality/invariants.md); vết cập nhật tra [I-018](../../../quality/invariants.md).

### testhelper — Dựng biên kiểm thử bằng database thật

AppDSN và OwnerDSN đọc DSN kiểm riêng; thiếu cấu hình cần thiết làm test thất bại để không che một lần chưa kiểm. Session.go dựng phiên và dữ liệu đăng nhập cho test. Những câu SQL trong testdata là fixture được quy ước cho kiểm thử, không phải mẫu cho handler bỏ qua cửa ghi ở production.

Điểm đọc: [mã nguồn testhelper](../../../be/internal/testhelper/).

Bảng nổi bật: `account`, `account_password`, `login_session`, `person`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Không đăng ký route HTTP riêng; được gọi từ miền khác hoặc từ phần lắp server/test.

Test chính: [rieng_test.go](../../../be/internal/testhelper/rieng_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Không gán thêm invariant riêng chỉ từ tên gói; tra [owner invariant](../../../quality/invariants.md) cùng cửa gọi khi sửa.

### tongket — Tổng kết ngày từ dữ liệu đã có

Service ghép các phần đọc để trả báo cáo ngày. SQL đọc cả attendance_day cho phần công, nhưng gói không có endpoint ghi chấm công. Các phần ket và nguyên liệu được đọc theo các lời gọi riêng; đừng hứa toàn response là một snapshot duy nhất của mọi bảng nếu chưa thay thiết kế. Khi tối ưu query, test kết quả không đổi giúp giữ nghĩa báo cáo.

Điểm đọc: [mã nguồn tongket](../../../be/internal/tongket/), [handler.go](../../../be/internal/tongket/handler.go), [service.go](../../../be/internal/tongket/service.go), [repository.go](../../../be/internal/tongket/repository.go), [SQL nguồn](../../../be/internal/tongket/sql/).

Bảng nổi bật: `attendance_day`, `bill`, `counter_duty`, `sales_order`, `record_revision`, `reconciled_day`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `GET /sale-days/{sale_date}/summary` | Chủ quán đọc bốn mục tổng kết của một ngày bán. |

Test chính: [query_test.go](../../../be/internal/tongket/query_test.go), [http_test.go](../../../be/internal/tongket/http_test.go), [ket_qua_khong_doi_t347_test.go](../../../be/internal/tongket/ket_qua_khong_doi_t347_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Cách gom nguồn doanh thu ngày tra [I-014](../../../quality/invariants.md).

### tongquan — Bảng quan sát và khai báo vận hành

Gói có tổng quan chủ quán, bảng phục vụ và tiến độ theo QR. Bản hiện tại còn có cửa ghi daily_minimum và workers_present_declaration; mô tả cũ coi cả gói chỉ đọc đã không đủ. Theo minimum.go và workers.go cho phần ghi, theo theo_doi.go và bang_van_hanh.go cho phần chiếu dữ liệu ra màn hình.

Điểm đọc: [mã nguồn tongquan](../../../be/internal/tongquan/), [handler.go](../../../be/internal/tongquan/handler.go), [service.go](../../../be/internal/tongquan/service.go), [repository.go](../../../be/internal/tongquan/repository.go), [SQL nguồn](../../../be/internal/tongquan/sql/).

Bảng nổi bật: `daily_minimum`, `workers_present_declaration`, `sales_order`, `station_job`, `table_session`, `production_batch`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `GET /owner-overview` | Chủ quán đọc bảy mục tổng quan của shop-facts.md §8.6. |
| `GET /service-board` | Tình hình từng phiên bàn và lịch sử đem ra của trang Vận hành. |
| `GET /qr-codes/{code}/progress` | Theo dõi món của bàn qua mã QR hiện hành |
| `PUT /daily-minimums/{sale_date}` | Chủ quán nhập cả hai số tối thiểu của một ngày bán. |
| `POST /workers-present-declarations` | POS khai số người thực tế đang làm ở quán. |
| `GET /workers-present` | Quầy đọc lần khai số người mới nhất của ngày bán hiện tại. |

Test chính: [query_test.go](../../../be/internal/tongquan/query_test.go), [theo_doi_test.go](../../../be/internal/tongquan/theo_doi_test.go), [overview_test.go](../../../be/internal/tongquan/overview_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Dữ liệu tổng quan nối với phiên tính tiền [I-002](../../../quality/invariants.md), việc sinh sau duyệt [I-004](../../../quality/invariants.md), doanh thu ngày [I-014](../../../quality/invariants.md), và tổng nhu cầu theo bàn [I-019](../../../quality/invariants.md).

### tratruoc — Nhận và phân bổ tiền trả trước

Cửa nhận tạo prepayment, còn Dung được cửa ghi hoá đơn gọi để nối tiền đã nhận với lần chốt qua prepayment_use. Việc trả lại đi qua hoadon và refund. Khi cộng số dư phải lần cả phần dùng và phần trả lại; không lấy tổng nhận làm tiền còn có thể dùng.

Điểm đọc: [mã nguồn tratruoc](../../../be/internal/tratruoc/), [handler.go](../../../be/internal/tratruoc/handler.go), [service.go](../../../be/internal/tratruoc/service.go), [repository.go](../../../be/internal/tratruoc/repository.go), [SQL nguồn](../../../be/internal/tratruoc/sql/).

Bảng nổi bật: `prepayment`, `prepayment_use`, `refund`, `bill`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `POST /orders/{sales_order_id}/prepayment` | receivePrepayment |

Test chính: [duong_tien_test.go](../../../be/internal/don/duong_tien_test.go), [dat_truoc_test.go](../../../be/internal/don/dat_truoc_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Không gán thêm invariant riêng chỉ từ tên gói; tra [owner invariant](../../../quality/invariants.md) cùng cửa gọi khi sửa.

### troly — Hội thoại, công cụ và giới hạn dữ liệu

POST /chat/turns chọn bộ công cụ theo người gọi và kiểm lại quyền khi dùng. Projection ở chieu.go và loc.go chọn dữ liệu được đưa vào lượt chat. `model_call` ghi phần dự trù và chốt của lượt dùng model. Các công cụ ghi tạo đề xuất để người dùng xác nhận qua endpoint nghiệp vụ bình thường, không cho model tuỳ ý chạy SQL. `cau_hinh.go` hiện nhận chế độ tat và gia; chưa có nguồn cho một nhà cung cấp LLM thật đã được chọn. Gói con danhgia chạy và chấm các ca đánh giá, không mở route HTTP riêng.

Điểm đọc: [mã nguồn troly](../../../be/internal/troly/), [handler.go](../../../be/internal/troly/handler.go), [service.go](../../../be/internal/troly/service.go), [repository.go](../../../be/internal/troly/repository.go), [SQL nguồn](../../../be/internal/troly/sql/).

Bảng nổi bật: `model_call`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `POST /chat/turns` | Hỏi với công cụ đọc do backend chọn theo phiên người làm |

Test chính: [lop_test.go](../../../be/internal/troly/lop_test.go), [chieu_test.go](../../../be/internal/troly/chieu_test.go), [ghi_nguyen_lieu_test.go](../../../be/internal/troly/ghi_nguyen_lieu_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Chi phí lượt gọi model tra [I-040](../../../quality/invariants.md), dữ liệu và khả năng đưa ra model tra [I-041](../../../quality/invariants.md). Các nhóm công cụ liên quan trỏ về sổ lượng [I-025, I-026](../../../quality/invariants.md), giao việc [I-030](../../../quality/invariants.md) và đào tạo [I-031](../../../quality/invariants.md); các luật ấy vẫn do miền nghiệp vụ thi hành.

### vongdoi — Tập trung đổi trạng thái và ngữ cảnh vết

CapPhien và CapViec là nguồn của hai sơ đồ S9. ChuyenDon, ChuyenPhien, ChuyenViec nhận transaction của cửa gọi, kiểm cặp chuyển rồi đi repository. ChotDonCuaPhien là đường chuyên biệt khi đóng phiên; phải đọc nó trước khi suy toàn bộ đường chốt từ CapDon. CoVet đặt lý do cho phần sửa có người thực hiện.

Điểm đọc: [mã nguồn vongdoi](../../../be/internal/vongdoi/), [service.go](../../../be/internal/vongdoi/service.go), [repository.go](../../../be/internal/vongdoi/repository.go), [SQL nguồn](../../../be/internal/vongdoi/sql/).

Bảng nổi bật: `sales_order`, `table_session`, `table_session_member`, `station_job`, `production_batch_item`, `station_job_transfer`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Không đăng ký route HTTP riêng; được gọi từ miền khác hoặc từ phần lắp server/test.

Test chính: [vongdoi_test.go](../../../be/internal/vongdoi/vongdoi_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Các cặp chuyển trạng thái tra [I-016](../../../quality/invariants.md). Phần đóng phiên liên quan tới điều kiện bàn trở lại trống ở [I-003](../../../quality/invariants.md), phối hợp với cửa dọn của gói ban.

### yeuthich — Dòng và bộ món yêu thích của khách

Gói kiểm customer_session, kiểm nội dung dòng qua gia rồi lưu cấu hình chọn món. Giá không được giữ như giá bán tương lai; lúc đặt vẫn đi qua tính giá hiện tại của cửa đơn. Các cửa bỏ dòng hoặc bộ cần được đọc theo SQL thay vì tự dùng DELETE từ client.

Điểm đọc: [mã nguồn yeuthich](../../../be/internal/yeuthich/), [handler.go](../../../be/internal/yeuthich/handler.go), [service.go](../../../be/internal/yeuthich/service.go), [repository.go](../../../be/internal/yeuthich/repository.go), [SQL nguồn](../../../be/internal/yeuthich/sql/).

Bảng nổi bật: `customer_favourite_line`, `customer_favourite_line_option`, `customer_favourite_set`, `customer_account`. Tên và cột được kiểm trong [migration](../../../db/migrations/).

Route tại nền biên soạn, đối chiếu [OpenAPI](../../product/3-be/openapi.yaml):

| Method và path | Nội dung trong hợp đồng |
| --- | --- |
| `GET /customer-accounts/current/favourites` | customerFavourites |
| `POST /customer-accounts/current/favourites` | createFavouriteLine |
| `PUT /customer-accounts/current/favourites/{favourite_line_id}` | updateFavouriteLine |
| `POST /customer-accounts/current/favourites/{favourite_line_id}/removal` | removeFavouriteLine |
| `POST /customer-accounts/current/favourite-sets` | createFavouriteSet |
| `PUT /customer-accounts/current/favourite-sets/{favourite_set_id}` | updateFavouriteSet |
| `POST /customer-accounts/current/favourite-sets/{favourite_set_id}/removal` | removeFavouriteSet |

Test chính: [http_test.go](../../../be/internal/yeuthich/http_test.go). Đọc cả dữ liệu dựng và các kiểm sau lỗi, không chỉ tên test.

Quyền của khách và dữ liệu yêu thích không giữ giá tra [I-045](../../../quality/invariants.md).

## Chấm công và những khoảng trống phải nhìn đúng

Không có thư mục chấm công riêng hay route ghi `attendance_day` trong router hiện tại. `tongket` có query đọc bảng ấy; `baonghi` quản lý thông báo nghỉ, `nguoi` quản lý ca quầy, còn `tongquan` có khai báo số người hiện diện. Đây là các nguồn khác nhau. **Chưa có nguồn** cho một endpoint mới gộp chúng thành thao tác chấm công, nên không vẽ hay hướng dẫn tự tạo endpoint đó trong bài. Nếu nhận việc bổ sung, đưa câu hỏi về người quyết định cùng scope và owner liên quan.

Tương tự, `troly` có khung và nhà giả để kiểm nhưng chưa có nguồn cho nhà cung cấp LLM thật đã chốt trong code tại nền biên soạn. Sự tồn tại của một interface không chứng minh dịch vụ ngoài đã được triển khai. Những phần kế hoạch admin đã có code phải đọc code và hợp đồng hiện tại; kế hoạch giúp hiểu thứ tự và cổng, không thay schema.

## Tự kiểm

1. Một đơn, một phiên bàn, một việc bếp và một mẻ khác nhau thế nào? Chọn bốn bảng để lần quan hệ trong migration.
2. Trong S8c, đoạn nào cùng transaction và đoạn nào là request khác?
3. Vì sao một thông báo `changed` không đủ để FE tự cộng thêm một món vào dữ liệu đang giữ?
4. Tìm một miền không có route nhưng có cửa ghi được dùng lại. Ai cấp transaction và quyền cho nó?
5. Nếu nhận việc chấm công, những phần đã có nào bạn sẽ đọc và câu hỏi nào phải đưa người quyết định?
