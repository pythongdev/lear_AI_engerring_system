# 01 — Bức tranh tổng quát

## Từ một lượt khách tới nhiều loại dữ liệu

Theo [dữ kiện quán §1–§5](../../../master_plan/shop-facts.md), đây là quán bánh cuốn có món, thành phần và lựa chọn, phục vụ qua năm kênh: khách giao tận nơi `delivery`, khách tới lấy `pickup`, khách quét mã tại bàn `qr_table`, nhân viên đặt hộ tại quán `staff_pos`, và đặt trước qua điện thoại `phone_preorder`. Đoạn này chỉ để nhận diện kênh khi đọc code; giá, liên hệ cần có và điều kiện nhận từng kênh phải đọc tại nguồn.

Backend, viết tắt BE, là chương trình nhận yêu cầu của giao diện, kiểm dữ liệu và quyền, thực hiện công việc rồi trả kết quả. Frontend, viết tắt FE, là phần người dùng nhìn và thao tác. Database giữ dữ liệu bền vững, đồng thời từ chối những cách ghi trái ràng buộc. Một request là một lần gọi HTTP; một endpoint là cặp phương thức và đường dẫn mà BE nhận.

Ví dụ, người dùng thấy một danh mục món mới sau khi FE gọi `POST /menu-categories`. BE nhận yêu cầu ở [danhmuc/handler.go](../../../be/internal/danhmuc/handler.go), còn câu thêm dòng ở [sql/them/them.sql](../../../be/internal/danhmuc/sql/them/them.sql). Hai file cho thấy giao diện không trực tiếp thêm dòng vào database. Bài 03 sẽ lần hết ví dụ này.

Cần phân biệt ba câu hỏi trước khi đọc tên gói. Khách đã gọi gì nằm ở miền đơn; bếp cần làm gì và đã làm gì nằm ở miền sản xuất; tiền được ghi thế nào nằm ở miền hoá đơn và két. Một thao tác có thể nối cả ba, nhưng chúng không phải cùng một trạng thái. So sánh [don/service.go](../../../be/internal/don/service.go), [sanxuat/service.go](../../../be/internal/sanxuat/service.go) và [hoadon/service.go](../../../be/internal/hoadon/service.go). Ý nghĩa nghiệp vụ xem [kiến trúc §2](../../product/1-system-design/architecture.md) và [I-004, I-014](../../../quality/invariants.md).

## S1 — Ngữ cảnh hệ thống

Mũi tên liền là đường tương tác; đường chấm là phụ thuộc vận hành hoặc thao tác của con người. Đây không phải sơ đồ mọi thứ đều có tích hợp API. Đặc biệt, ngân hàng và sổ giấy được đặt cạnh người thao tác. Danh sách và đường suy giảm do [ranh giới hệ thống §2–§3](../../product/1-system-design/01-ranh-gioi-he-thong.md) sở hữu. Nguồn nối code là [router.go](../../../be/cmd/server/router.go), [SMTP](../../../be/internal/taikhoan/smtp.go), [bộ kiểm Google](../../../be/internal/google/verifier.go) và [cấu hình trợ lý](../../../be/internal/troly/cau_hinh.go).

<!-- diagram: 01-ngu-canh -->
```mermaid
flowchart LR
    K["Khách tại bàn hoặc trên web"] --> F["FE: trang khách"]
    Q["Nhân viên đứng quầy"] --> P["FE: màn quầy"]
    C["Chủ quán"] --> A["FE: quản trị và vận hành"]
    T["Người ở trạm"] --> R["FE: bảng trạm và công việc"]
    F --> B["BE Go: HTTP và SSE"]
    P --> B
    A --> B
    R --> B
    B --> D["PostgreSQL"]
    B --> L["Kho tệp trên nơi hệ thống chạy"]
    B --> M["SMTP: thư đặt lại và xác nhận"]
    F --> G["Google Identity Services"]
    B --> J["Khoá ký công khai của Google"]
    B -.-> X["Dịch vụ model: phụ thuộc dự kiến, bản này dùng nhà giả cục bộ"]
    N["Ngân hàng: VietQR tĩnh và tin báo có"] -.-> Q
    N -.-> C
    S["Sổ giấy"] -.-> Q
    Q -.-> S
    E["Điện, mạng, thiết bị tại quán"] -.-> P
    V["Nơi hệ thống chạy và Internet"] -.-> B
    B --> U["SSE báo đọc lại"]
    U --> P
    U --> R
```

SSE là kết nối HTTP giữ mở để server báo có thay đổi. Trong repo, tín hiệu dẫn FE đi đọc lại dữ liệu; bài 08 giải thích vì sao nó không thay database. Không suy ra một webhook nhận tiền từ hình trên: giới hạn đó nằm ở [kiến trúc §7](../../product/1-system-design/architecture.md). Cũng không suy ra đã có nhà cung cấp AI thật từ một interface trong Go; kiểm [cau_hinh.go](../../../be/internal/troly/cau_hinh.go) và [main.go](../../../be/cmd/server/main.go).

## Backend chịu phần nào?

Theo [kiến trúc §1.2](../../product/1-system-design/architecture.md), các phép giá, quyền và sản xuất có nguồn phía BE. Khi đọc repo, hãy tìm hàm nhận dữ liệu chưa tin cậy, giao dịch bao lần đọc quyết định, rồi kết quả đã tính mà FE được sử dụng. Ví dụ phép giá ở [gia.Tinh](../../../be/internal/gia/service.go), kiểm quyền ở [authz.RunAs](../../../be/internal/authz/authz.go), còn điểm ghép các miền ở [router.go](../../../be/cmd/server/router.go).

BE không quyết thay chủ quán một điều còn thiếu lời. Nó cũng không sở hữu cách sắp màn hình, schema tự phát ngoài migration, hoặc kế hoạch triển khai production. Những ranh giới này ở [kế hoạch BE §3](../../../master_plan/BE_master_plan_banh_cuon_ba_thanh.md). Với thời gian, đọc [owner ngày bán](../../product/1-system-design/02-thoi-gian-ngay-ban.md) trước khi sửa báo cáo; “lúc ghi vào máy” và “ngày dùng để cộng tiền” là hai câu hỏi cần lần nguồn riêng.

## Các pha và thứ tự xây backend

Repo đi từ nghiệp vụ, thiết kế hệ thống, database, backend, frontend tới triển khai. Các nguồn theo pha được liệt kê ở [mục lục sản phẩm](../../product/00-index.md). Pha BE nhận ràng buộc từ database và các vế bảo vệ ở tầng giao dịch, rồi cung cấp hợp đồng cho FE. Pha mới mở theo cổng và chữ ký của người có quyền, không chỉ vì đã có thư mục code.

[Kế hoạch pha 3](../../../master_plan/BE_master_plan_banh_cuon_ba_thanh.md) §6 là chỗ đọc thứ tự thật. Có thể học theo các nhóm sau; khi nhận việc phải kiểm lại cột phụ thuộc của từng bước, không coi danh sách học này là lịch giao việc:

| Nhóm bước | Điều người học cần nhận ra |
|---|---|
| P3-01, P3-02, P3-03 | Chốt nghĩa cửa ghi, cổng ranh giới, stack và khung kiểm trước các lát tính năng. |
| P3-04, P3-05 | Hợp đồng và ma trận quyền là đầu vào chung. |
| P3-06, P3-07, P3-08 | Hàm giá, tại bàn và ngoài bàn nối vào cùng cửa tạo lượt gọi. |
| P3-09, P3-10, P3-11, P3-12 | Đường tiền, sản xuất, vết và nhập bù, realtime và dự phòng. |
| P3-13, P3-14 | Diễn scenario, kiểm cổng và rà chéo trước bàn giao pha. |

Với admin, [kế hoạch riêng §4–§5](../../../master_plan/AD_BE_master_plan_banh_cuon_ba_thanh.md) chia theo nhu cầu trang. P3A-01 và P3A-02 là khoản chi và nguyên liệu; P3A-03 đi trước P3A-04 vì đào tạo gắn với việc giao. P3A-05 đi trước P3A-06 và P3A-07; P3A-11 tiếp nối P3A-06 cho phần bán combo. P3A-08 dựa vào sổ nguyên liệu, P3A-10 dựa vào P3A-08; P3A-09 là tổng quan. Mức và phụ thuộc đầy đủ vẫn đọc ở kế hoạch. Các bước chạm hợp đồng, quyền và mã lỗi được làm nối tiếp theo ADR-110 trong [sổ quyết định](../../decisions.md).

Cổng lịch sử pha 3 được ký ở [10-cong-chat-luong-pha-3.md §2](../../product/3-be/10-cong-chat-luong-pha-3.md). Trạng thái task hiện tại chỉ ở [backlog](../../../work/backlog.md). Bài học không biến một biên bản kiểm ngày trước thành bằng chứng của lần sửa hôm nay.

## Cách repo tổ chức một việc

Một task nêu vấn đề, phạm vi, tiêu chí nghiệm thu và bằng chứng cần chạy. Scope là danh sách file được phép sửa. Gate là chương trình kiểm một phần luật repo. Owner trả lời khi hai nguồn khác nhau. Đọc [CLAUDE.md §2–§7](../../../CLAUDE.md) để biết cả bốn thứ làm việc cùng nhau ra sao.

Trong phiếu do Claude giao, người thi công đọc task, chỉ sửa trong scope, chạy kiểm và báo cáo; người dẫn dắt quyết các câu nghiệp vụ và tích hợp. Ví dụ của bộ bài này chỉ tạo tài liệu trong thư mục hiện tại. Thấy code có điều đáng sửa không tự cấp quyền sửa code. Bài 10 biến quy trình ấy thành các bước có thể làm theo.

## Tự kiểm

1. Vì sao trạng thái đơn, việc bếp và hoá đơn cần được đọc riêng?
2. Bạn mở file nào để biết một endpoint tồn tại, và file nào để biết bảng tồn tại?
3. Nếu SSE đứt, bạn tìm đường đọc dự phòng ở đâu?
4. Một mục đã có trong kế hoạch admin có tự chứng minh code đã được xây không?
