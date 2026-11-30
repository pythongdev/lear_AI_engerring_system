# 05 — Vai, quyền và phiên

## Danh tính, vai và quyền là ba câu hỏi khác nhau

Danh tính trả lời “request này gắn với ai”; vai làm việc giúp chọn màn hình; quyền trả lời “ngay lúc giao dịch chạy, người ấy được làm cửa này không”. Nguồn là [vai và quyền](../../product/3-be/02-vai-va-quyen.md), [OpenAPI](../../product/3-be/openapi.yaml), [authz.go](../../../be/internal/authz/authz.go) và [taikhoan](../../../be/internal/taikhoan/). Đừng dùng một chuỗi vai từ FE để bỏ qua kiểm quyền trong BE.

Ví dụ `danhmuc/them` khai `NeedOwner`, còn cửa khác có thể đòi đang đứng quầy. [authz.go](../../../be/internal/authz/authz.go) đọc `person.is_owner` và khoảng thời gian trong `counter_duty` khi kiểm. Vai tài khoản như `quay`, `trang_banh`, `gap_banh`, `canh_don_ban` không tự thay thế lần kiểm đó. Chủ quán và người đang đứng quầy cũng không phải hai tên của cùng một quyền. Các test [authz_test.go](../../../be/internal/authz/authz_test.go) minh hoạ sự khác biệt bằng người thật trong database kiểm.

Ma trận **cửa × lớp** ở [tài liệu quyền](../../product/3-be/02-vai-va-quyen.md) là chỗ tra khi nhận việc. Code biểu diễn một dòng bằng `authz.Door{Code, Need}`. `Code` nối với tên cửa trong SQL và tài liệu; `Need` chọn lớp kiểm. Các giá trị có thể gặp là `NeedPublic`, `NeedCustomer`, `NeedCounter`, `NeedOwner`, `NeedCounterOrOwner`, `NeedCounterOrCustomer`, `NeedPerson`, `NeedCallingDoor`; tra khai báo để hiểu chính xác từng lớp, không suy quyền chỉ từ tên tiếng Anh.

## Phiên nhân viên đi từ cookie tới database

HTTP không tự nhớ request trước. Cookie là giá trị trình duyệt gửi lại theo thuộc tính server đặt; session là bản ghi phía server để đối chiếu giá trị đó. [taikhoan/handler.go](../../../be/internal/taikhoan/handler.go) nhận `POST /sessions` với `identifier`, mật khẩu và lựa chọn `tai_quay`. [service.go](../../../be/internal/taikhoan/service.go) chuẩn hoá định danh, kiểm tài khoản và mật khẩu, rồi tạo phiên; [mật khẩu](../../../be/internal/taikhoan/) dùng Argon2id, không lưu mật khẩu rõ.

Cookie nhân viên tên `banhcuon_phien`; token ngẫu nhiên được băm SHA-256 trước khi lưu để tra phiên trong `login_session`. Thuộc tính `HttpOnly`, `Secure`, `SameSite` được đặt ở handler. `HttpOnly` ngăn JavaScript trang đọc cookie; `Secure` giới hạn gửi theo cơ chế kết nối an toàn của trình duyệt; `SameSite` giới hạn tình huống gửi từ site khác. Chúng không thay kiểm quyền ở service. Đọc [CungNguon](../../../be/internal/middleware/) để thấy lớp kiểm Origin bổ sung: request thiếu Origin không bị hàm này từ chối chỉ vì thiếu header.

`NewAuthenticator` được lắp ở [main.go](../../../be/cmd/server/main.go); `GanNguoi` gọi nó để gắn người vào context. Ở bước sau, `authz.Run` mở giao dịch và kiểm người, quyền chủ quán hoặc ca quầy theo cửa. Không diễn đạt bước này thành “mọi cửa đều tra lại login_session trong giao dịch”: đó không phải đường code chung. Các luồng quản lý tài khoản còn có kiểm phiên riêng, cần đọc đúng method đang sửa.

## S5 — Đăng nhập và dùng một cửa được bảo vệ

<!-- diagram: 05-phien-quyen -->
```mermaid
sequenceDiagram
    participant B as Trình duyệt
    participant H as taikhoan handler
    participant S as taikhoan service
    participant D as PostgreSQL
    participant M as GanNguoi
    participant A as authz
    participant W as Service của cửa
    B->>H: POST /sessions
    H->>S: identifier, mật khẩu, tai_quay
    S->>D: Đọc tài khoản và kiểm mật khẩu
    S->>D: Tạo login_session trong giao dịch
    D-->>S: COMMIT thành công
    H-->>B: Set-Cookie banhcuon_phien
    B->>M: Request sau có cookie
    M->>D: Tra token băm và phiên
    M->>W: Người gọi trong context
    W->>A: Run hoặc RunAs với Door
    A->>D: BEGIN và kiểm lớp quyền
    alt Được phép
        A->>W: Callback dùng cùng transaction
        W->>D: SQL của cửa
        A->>D: COMMIT
        W-->>B: Response thành công qua handler
    else Không được phép
        A->>D: ROLLBACK
        W-->>B: Handler dùng apierr trả lỗi
    end
```

Nguồn trình tự là [handler](../../../be/internal/taikhoan/handler.go), [service](../../../be/internal/taikhoan/service.go), [middleware](../../../be/internal/middleware/) và [authz](../../../be/internal/authz/authz.go). Sơ đồ lược phần kiểm hình trước service. Đăng xuất dùng `POST /sessions/current/end`; quản lý tài khoản còn có duyệt, từ chối, khoá và mở khoá. Các trạng thái tài khoản trong code là `cho_duyet`, `hoat_dong`, `khoa`, `tu_choi`; bài này không vẽ đồ thị chuyển trạng thái vì mỗi cửa còn điều kiện riêng, xem test của [taikhoan](../../../be/internal/taikhoan/).

## Khách, Google và QR là các lối vào khác

Khách có `customer_account`, `customer_session` và cookie `banhcuon_khach`, tách khỏi tài khoản nhân viên. [khach/handler.go](../../../be/internal/khach/handler.go) có `POST /customer-sessions` và `POST /customer-sessions/google`. [google](../../../be/internal/google/) xác minh chữ ký và các claim của ID token; service khách gọi bộ xác minh trước phần ghi database. Có token từ Google chưa đồng nghĩa có quyền chủ quán hay đứng quầy. Không có endpoint đăng nhập nhân viên bằng Google trong nhóm route ấy.

Khi một cửa cần khách đã đăng nhập, [CustomerSession](../../../be/internal/authz/khach.go) đối chiếu token, thời hạn, dấu kết thúc phiên và khoá tài khoản khách trong giao dịch. Khi khách đặt qua QR, [CurrentTable](../../../be/internal/authz/qr.go) nối mã còn hiệu lực với bàn. Khi khách đặt online, `Caller.Online` mô tả đường gọi riêng. `Caller` và `Granted` là dữ liệu nội bộ authz, không phải body cho FE tự khai quyền.

Cửa `NeedCallingDoor` dành cho lời gọi bên trong một cửa khác. `RunAs` không cho dùng nó như cách tự mở một request độc lập. Ví dụ một thao tác tiền dùng lại cửa ghi hoá đơn trong transaction đã được cửa ngoài cấp quyền. Nhờ vậy quyền được kiểm ở biên đúng, còn các thành phần dùng chung không mở đường vòng công khai.

## Cách thêm quyền mà không đoán

Bắt đầu bằng dòng tương ứng trong ma trận và lớp của endpoint trong OpenAPI. Đối chiếu `Door` trong service, kiểm caller được lấy từ cookie/context chứ không tin ID gửi trong body, rồi thêm test cả được phép lẫn bị từ chối. Test nên kiểm database không đổi khi cửa chính bị từ chối, như [authz_test.go](../../../be/internal/authz/authz_test.go). Vết truy người và thời điểm của thao tác chạm tiền tra [I-012](../../../quality/invariants.md); bài học chỉ dẫn bạn tới vị trí thi hành, không tự mở rộng ai được làm gì.

## Tự kiểm

1. Một tài khoản có vai `quay` đã đủ để qua mọi cửa `NeedCounter` chưa? Mở truy vấn `counter_duty` để trả lời.
2. Cookie khách và cookie nhân viên có thay thế nhau được không? Tìm hai hằng tên cookie.
3. Khi nào dùng `RunAs` thay cho `Run`? Lần một request QR.
4. Vì sao không cho client gửi `Granted` để tránh phải kiểm lại quyền?
