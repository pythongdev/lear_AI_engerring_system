# 03 — Đường đi của một request

## Chọn một việc đủ nhỏ để theo đến cuối

Ta lần `POST /menu-categories`, một endpoint đã có trong [OpenAPI](../../product/3-be/openapi.yaml). Endpoint là cặp phương thức HTTP và đường dẫn: đổi phương thức là đổi thao tác dù đường dẫn giống nhau. Body JSON gửi tên danh mục. Ví dụ dưới dùng tên giả định, không phải dữ liệu mẫu cần thêm vào quán:

```json
{"name":"Danh mục để học"}
```

Nguồn hình body và response là [danhmuc/handler.go](../../../be/internal/danhmuc/handler.go) và hợp đồng. Muốn thử trên máy dev, đăng nhập bằng luồng có sẵn rồi dùng giao diện hoặc HTTP client giữ cookie. Không chèn thẳng bản ghi để giả làm một request thành công: cách đó bỏ qua các bước mà bài này đang học.

## Từ socket tới handler

[main.go](../../../be/cmd/server/main.go) đọc cấu hình, mở pool và dựng server. [router.go](../../../be/cmd/server/router.go) dùng Gin để lắp middleware và gọi `Routes` của các miền. Middleware là hàm bao quanh xử lý HTTP, có thể đọc, bổ sung context hoặc kết thúc sớm request. `CungNguon` kiểm Origin ở những request phù hợp; `Realtime` gắn nơi nhận thông báo vào context; `GanNguoi` tìm danh tính từ phiên. Việc gắn danh tính chưa cấp quyền làm nghiệp vụ.

Trong [danhmuc/handler.go](../../../be/internal/danhmuc/handler.go), `Routes` nối phương thức và đường dẫn với `h.them`. Handler dùng `docYeuCau` để đọc JSON, cắt khoảng trắng và kiểm tên rỗng. Đây là kiểm **hình**: dữ liệu có đọc được không, có trường cần thiết không. Ở endpoint này, kiểm hình chạy trước kiểm quyền, như handler và [test hình danh mục](../../../be/internal/danhmuc/handler_test.go) thể hiện. Nguồn quy định thứ tự kiểm phải tra theo từng đường gọi trong [hợp đồng API](../../product/3-be/01-hop-dong-api.md) và [vai, quyền](../../product/3-be/02-vai-va-quyen.md), chẳng hạn phần cửa đọc báo nghỉ. [QC-14](../../product/2-db/10-quy-uoc-code.md) quy định khuôn handler → service → repository, không quy định thứ tự kiểm hình và quyền. Kiểm hình cũng khác kiểm danh mục có trùng hay không.

Handler truyền context của request, người gọi và tên đã đọc vào service. `gin.Context` ở lại tầng HTTP; service nhận `context.Context`. Hai kiểu này có mục đích khác nhau: kiểu của Gin biết request và response, kiểu chuẩn Go mang huỷ bỏ, thời hạn và dữ liệu ngữ cảnh qua các tầng. Không mang tiện ích ghi JSON xuống repository.

## Service giữ ranh giới công việc

[Dòng khai cửa và method Them](../../../be/internal/danhmuc/service.go) cho biết cửa `danhmuc/them` dùng `authz.NeedOwner`. `Service.Them` gọi `authz.Run`; hàm này đi tới `postgres.InTx`, kiểm quyền trong giao dịch rồi chạy callback. Callback tạo repository với chính `pgx.Tx` đó, gọi `r.them` để thêm và `r.docDanhMuc` để đọc kết quả. Đây là hai câu SQL trong một giao dịch, không phải hai lần mở kết nối độc lập.

Giao dịch là nhóm thao tác cùng được chấp nhận khi commit hoặc cùng bị lùi khi rollback. Ở [postgres.go](../../../be/internal/platform/postgres/postgres.go), `InTx` mở giao dịch, đặt đường rollback bằng `defer`, gọi callback rồi commit. Lỗi trong callback hay ở chính commit đều trả về bên gọi. Khi có bộ phát thông báo và context ghi, thông báo được phát **sau** commit thành công. Người đọc tín hiệu vì thế có thể tải dữ liệu đã được chốt.

Repository không tự biết HTTP hay quyền chủ quán. [repository.go](../../../be/internal/danhmuc/repository.go) gọi hàm sqlc đã sinh với transaction nhận từ service. [SQL thêm](../../../be/internal/danhmuc/sql/them/them.sql) dùng tham số `$1` và `RETURNING id`. PostgreSQL kiểm ràng buộc, trả ID; query đọc tiếp dựng dữ liệu response. Tham số hoá tránh biến tên do người dùng gửi thành một phần cú pháp SQL.

## S4 — Request ghi và hai nhánh kết thúc

Nhánh thành công dưới đây trả HTTP 201. Nhánh trùng tên đi từ PostgreSQL tới bộ dịch lỗi và trả HTTP 409. Tên ràng buộc lấy từ [migration danh mục](../../../db/migrations/), ánh xạ lấy từ [apierr](../../../be/internal/apierr/apierr.go) và OpenAPI; bài 04 sẽ lần riêng chỗ dịch.

<!-- diagram: 04-request-ghi -->
```mermaid
sequenceDiagram
    participant C as HTTP client
    participant R as cmd/server và Routes
    participant M as Middleware
    participant H as Handler
    participant S as Service
    participant A as authz
    participant P as postgres.InTx
    participant Q as Repository và sqlc
    participant D as PostgreSQL
    participant E as apierr
    C->>R: POST /menu-categories
    R->>M: Chạy chuỗi middleware
    M->>H: Danh tính trong context
    H->>H: docYeuCau kiểm JSON
    H->>S: Them
    S->>A: Run với NeedOwner
    A->>P: Mở ranh giới giao dịch
    P->>D: BEGIN
    A->>D: Kiểm người và quyền chủ quán
    A->>S: Chạy callback khi được phép
    S->>Q: them
    Q->>D: INSERT menu_category RETURNING id
    alt Thêm được danh mục
        D-->>Q: id
        S->>Q: docDanhMuc
        Q->>D: Đọc danh mục vừa thêm
        P->>D: COMMIT
        S-->>H: DanhMuc
        H-->>C: HTTP 201 và JSON
    else Trùng tên đang dùng
        D-->>Q: menu_category_active_name_key
        Q-->>S: error
        P->>D: ROLLBACK
        S-->>H: error
        H->>E: WriteError
        E-->>C: HTTP 409 và menu_category_name_taken
    end
```

Sơ đồ rút gọn callback: `authz` thực hiện kiểm bên trong callback của `InTx`, rồi gọi phần công việc service đã truyền. Xem [authz.go](../../../be/internal/authz/authz.go) để tránh hiểu rằng service tự chạy trước khi được cấp quyền. Nếu kiểm hình thất bại, handler trả lỗi sớm, chưa đi tới `BEGIN`. Nếu kiểm quyền thất bại, giao dịch đã mở sẽ rollback. Nếu ràng buộc hoãn kiểm thất bại lúc `COMMIT`, lỗi vẫn đi về handler, không được trả thành công trước.

## Khi gỡ lỗi, lần theo dữ liệu nào

Bắt đầu ở cặp method + path trong hợp đồng, tìm `Routes`, tìm hàm handler, tìm method service và `authz.Door`. Sau đó mở repository, SQL nguồn, cuối cùng migration chứa bảng hoặc tên từ chối. File sqlc sinh giúp xác nhận kiểu Go nhưng không phải nơi sửa câu SQL. Test HTTP cho biết body và mã phản hồi; test service cho biết trạng thái database sau cả thành công lẫn thất bại. Ví dụ gần nhất là [handler_test.go](../../../be/internal/danhmuc/handler_test.go) và [danhmuc_test.go](../../../be/internal/danhmuc/danhmuc_test.go).

Đừng suy ra mọi lỗi HTTP đều đồng nghĩa toàn hệ thống không ghi gì: luồng ngừng nhận đơn có phần ghi dấu mất khả năng theo dõi bằng một giao dịch riêng sau khi giao dịch đặt đơn bị lùi. Đọc [don/service.go](../../../be/internal/don/service.go) và [nhandon/service.go](../../../be/internal/nhandon/service.go) khi gỡ trường hợp ấy. Phạm vi rollback là giao dịch cụ thể.

## Tự kiểm

1. Tại sao đọc danh mục vừa thêm dùng cùng `pgx.Tx` với câu thêm?
2. Lỗi commit có được đổi thành HTTP 201 vì callback đã chạy hết không? Tìm dòng trả lỗi trong `InTx`.
3. `GanNguoi` và `authz.Run` mỗi nơi quyết định điều gì?
4. Muốn đổi câu SQL thêm danh mục, bạn sửa file nào và sinh lại phần nào?
