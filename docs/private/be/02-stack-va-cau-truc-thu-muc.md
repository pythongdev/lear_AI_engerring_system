# 02 — Stack và cấu trúc thư mục

## Mỗi công cụ giải quyết một việc

Go biên dịch các gói thành chương trình server. Gin ghép phương thức và đường dẫn HTTP với hàm xử lý. PostgreSQL chạy SQL, giữ dữ liệu và ràng buộc. pgx là driver để Go gửi SQL tới PostgreSQL; pool là nhóm kết nối được dùng lại giữa nhiều request. sqlc đọc SQL và schema, sinh hàm Go có tham số và kiểu kết quả tương ứng. sqlc chạy lúc phát triển, còn pgx làm việc lúc server chạy.

Nguồn chọn stack là ADR-083 và phần thay thế bởi ADR-093 trong [sổ quyết định](../../decisions.md); quy ước về PostgreSQL, Go, Gin và truy cập SQL lần lượt là [QC-01, QC-11, QC-12, QC-13](../../product/2-db/10-quy-uoc-code.md). Khuôn ba tầng thuộc [QC-14](../../product/2-db/10-quy-uoc-code.md), kết nối đúng vai và múi giờ thuộc [QC-15](../../product/2-db/10-quy-uoc-code.md), còn test trên PostgreSQL thật thuộc [QC-16](../../product/2-db/10-quy-uoc-code.md). Mở [go.mod](../../../be/go.mod) để xem bản ghim, [sqlc.yaml](../../../be/sqlc.yaml) để thấy schema trỏ thẳng tới migration. Không lấy stack ở đề xuất cũ để thêm một database hay bộ nhớ đệm khác.

Lợi ích cụ thể của sqlc ở đây là bạn đọc được câu SQL sẽ chạy, còn trình biên dịch kiểm hình gọi hàm. Nó không chứng minh phép tính nghiệp vụ đúng. Ví dụ câu thêm danh mục chỉ hai dòng, nằm ở [them.sql](../../../be/internal/danhmuc/sql/them/them.sql):

```sql
-- name: Them :one
INSERT INTO menu_category (name) VALUES ($1) RETURNING id;
```

Dòng chú thích là chỉ dẫn cho sqlc: tên hàm là `Them`, kết quả là một dòng. `$1` nhận giá trị tham số, không nối nội dung người dùng vào câu SQL. Mở [code sinh](../../../be/internal/danhmuc/internal/sqlcgen/them.sql.go) để thấy nó gọi driver, đọc cột trả về vào một số nguyên và trả lỗi nếu có. Sửa SQL rồi sinh lại, không sửa file sinh bằng tay.

## Đủ Go để lần một service

Một package là nhóm file cùng thư mục chia sẻ tên và phạm vi truy cập. Module là tập package có đường dẫn gốc và khai báo phụ thuộc, ở đây là [be/go.mod](../../../be/go.mod). Tên bắt đầu bằng chữ hoa được package khác dùng; tên chữ thường như `newRepository` chỉ dùng trong package. Thư mục có tên `internal` còn đặt giới hạn import: code ngoài cây cha không được dùng package nằm trong đó. Nhờ vậy miền khác không lấy thẳng query đã sinh của `danhmuc`.

Đọc ví dụ thực từ [repository.go](../../../be/internal/danhmuc/repository.go):

```go
type repository struct{ q *sqlcgen.Queries }

func newRepository(tx pgx.Tx) repository                                 { return repository{sqlcgen.New(tx)} }
func (r repository) them(ctx context.Context, ten string) (int64, error) { return r.q.Them(ctx, ten) }
```

`struct` gom các trường dữ liệu. Dấu `*` là con trỏ; trường `q` giữ con trỏ tới đối tượng query. Phần `(r repository)` trước tên hàm là receiver: hàm đó là method của kiểu này. `ten string` là tham số chuỗi; `(int64, error)` là hai giá trị trả về. Lỗi không được ném tự động như exception: bên gọi phải đọc giá trị `error`. `nil` biểu thị không có lỗi, hoặc không có giá trị với kiểu cho phép vắng.

`pgx.Tx` là interface mô tả giao dịch. Interface quy định các method mà giá trị phải có, giúp repository nhận giao dịch của bên gọi mà không tự mở một giao dịch khác. `context.Context` mang việc huỷ và thời hạn qua các tầng. Truyền context của request giúp câu SQL dừng khi yêu cầu bị huỷ; [bounded.go](../../../be/internal/platform/postgres/bounded.go) còn áp thời hạn chung cho các lời gọi trên giao dịch.

Trong [danhmuc/service.go](../../../be/internal/danhmuc/service.go), `:=` khai biến cục bộ và suy kiểu; khối `if e != nil` trả lỗi ngay. Một hàm không tên được truyền vào `authz.Run` để mô tả phần công việc phải chạy trong giao dịch. Đọc từ ngoài vào: ai mở giao dịch, ai kiểm quyền, rồi callback làm gì. Đừng chỉ đọc tên method cuối cùng.

`defer` hẹn một lời gọi chạy khi hàm thoát. [postgres.InTx](../../../be/internal/platform/postgres/postgres.go) dùng nó để luôn có đường rollback. Sau commit thành công, lời rollback được hẹn không làm mất dữ liệu đã commit. Một pointer trong dữ liệu trả về còn có thể biểu diễn trường nullable; xem `sessionID` và `sessionStatus` ở [ban/repository.go](../../../be/internal/ban/repository.go). Không biến mọi `NULL` trong SQL thành số không: `pgtype.Int8.Valid` và pointer giữ khác biệt ấy.

## Cây thư mục và khuôn một miền

Cây dưới chỉ mở sâu một miền mẫu; danh sách đầy đủ mọi miền ở bài 08. Mỗi dòng là vị trí có thật trong [be/](../../../be/).

```text
be/
  go.mod
  go.sum
  sqlc.yaml
  cmd/
    server/
    khoitao-chu-quan/
  internal/
    danhmuc/
      handler.go
      service.go
      repository.go
      sql/
        them/them.sql
      internal/sqlcgen/
    platform/
      postgres/
      realtime/
      anh/
    middleware/
    apierr/
    authz/
    testhelper/
```

Handler đọc HTTP và kiểm hình dữ liệu. Service tổ chức công việc, quyền và giao dịch. Repository chuyển kiểu và gọi query. SQL là nguồn câu lệnh; code sinh là kết quả của sqlc. Không phải miền nào cũng có endpoint: [ngayban](../../../be/internal/ngayban/) và [vongdoi](../../../be/internal/vongdoi/) được miền khác gọi trực tiếp trong giao dịch. Quy ước ba tầng là [QC-14](../../product/2-db/10-quy-uoc-code.md), không phải yêu cầu tạo file rỗng cho đủ tên.

`cmd/server` là nơi lắp các thành phần: tạo kết nối, service, router và middleware. `platform/postgres` giữ kết nối và giao dịch; `platform/realtime` giữ bộ phát tín hiệu; `platform/anh` kiểm và cất ảnh. `apierr` dịch lỗi, `authz` kiểm lớp quyền, còn `testhelper` cấp cấu hình database kiểm. Các ví dụ tương ứng nằm ở [router](../../../be/cmd/server/router.go), [platform](../../../be/internal/platform/), [apierr](../../../be/internal/apierr/), [authz](../../../be/internal/authz/), [testhelper](../../../be/internal/testhelper/).

## S2 — Thành phần bên trong BE

Sơ đồ mô tả vai trò gọi nhau; mũi tên từ migration sang sqlc là đầu vào lúc sinh code, không phải một request HTTP.

<!-- diagram: 02-thanh-phan -->
```mermaid
flowchart TB
    C["cmd/server: tạo pool và lắp Routes"] --> M["middleware: nguồn gửi, thông báo, danh tính"]
    M --> H["handler.go: đọc HTTP và kiểm hình"]
    H --> S["service.go: tổ chức công việc của miền"]
    S --> A["authz: kiểm lớp quyền trong giao dịch"]
    A --> P["platform/postgres: InTx"]
    S --> R["repository.go: nhận giao dịch"]
    R --> G["internal/sqlcgen: hàm query của miền"]
    G --> D["PostgreSQL: dữ liệu và ràng buộc"]
    P --> D
    Q["sql: nguồn câu đọc và câu ghi"] -.-> T["sqlc lúc phát triển"]
    V["db/migrations: nguồn schema"] -.-> T
    T -.-> G
    H --> E["apierr: mã lỗi và HTTP"]
    P --> N["platform/realtime: phát sau COMMIT"]
    S --> F["platform/anh: tệp ảnh"]
    X["testhelper: DSN database kiểm"] -.-> Y["Test gọi cửa thật"]
    Y -.-> H
```

## S3 — Phụ thuộc rút từ import thật

Mũi tên đi từ thư mục nhập tới thư mục được nhập. Đồ thị gom theo thư mục trực tiếp dưới `be/internal/`; các gói con của `platform` gom vào `platform`, phần đánh giá trợ lý gom vào `troly`. Import nội bộ cùng miền, kể cả `internal/sqlcgen`, không vẽ cạnh tự trỏ; đường ấy đã có ở S2. File test bị loại vì test có thể dựng thêm router và đi ngược hướng code chạy thật. Đây là đồ thị phụ thuộc, không phải thứ tự request.

Lệnh đọc nguồn đã dùng, chạy từ gốc repo:

```bash
rg -n '"banhcuon/be/internal/' be/internal -g '*.go' -g '!**/*_test.go' -g '!**/sqlcgen/**'
```

Các cạnh ở hình dưới được rút từ khối import của chính các file ấy, không từ tên miền có vẻ liên quan. Ví dụ `hoadon` dùng `don` để nhập bù, còn `don` không import `hoadon`; thứ tự ghép luồng HTTP không cho phép thêm vòng import. [hoadon/nhap_bu.go](../../../be/internal/hoadon/nhap_bu.go) là chỗ đọc cạnh này.

<!-- diagram: 03-phu-thuoc -->
```mermaid
flowchart LR
    n_apierr["apierr"]
    n_authz["authz"]
    n_ban["ban"]
    n_baonghi["baonghi"]
    n_combo["combo"]
    n_danhmuc["danhmuc"]
    n_daotao["daotao"]
    n_dinhdanh["dinhdanh"]
    n_don["don"]
    n_gia["gia"]
    n_giaoviec["giaoviec"]
    n_google["google"]
    n_hoadon["hoadon"]
    n_hoptin["hoptin"]
    n_ket["ket"]
    n_khach["khach"]
    n_khoanchi["khoanchi"]
    n_menu["menu"]
    n_middleware["middleware"]
    n_ngayban["ngayban"]
    n_nguoi["nguoi"]
    n_nguyenlieu["nguyenlieu"]
    n_nhandon["nhandon"]
    n_phien["phien"]
    n_platform["platform"]
    n_qr["qr"]
    n_sanxuat["sanxuat"]
    n_taikhoan["taikhoan"]
    n_testhelper["testhelper"]
    n_tongket["tongket"]
    n_tongquan["tongquan"]
    n_tratruoc["tratruoc"]
    n_troly["troly"]
    n_vongdoi["vongdoi"]
    n_yeuthich["yeuthich"]
    n_authz --> n_apierr
    n_authz --> n_platform
    n_ban --> n_apierr
    n_ban --> n_authz
    n_ban --> n_middleware
    n_ban --> n_platform
    n_ban --> n_vongdoi
    n_baonghi --> n_apierr
    n_baonghi --> n_authz
    n_baonghi --> n_middleware
    n_combo --> n_apierr
    n_combo --> n_authz
    n_combo --> n_middleware
    n_combo --> n_ngayban
    n_combo --> n_platform
    n_combo --> n_vongdoi
    n_danhmuc --> n_apierr
    n_danhmuc --> n_authz
    n_danhmuc --> n_middleware
    n_danhmuc --> n_vongdoi
    n_daotao --> n_apierr
    n_daotao --> n_authz
    n_daotao --> n_middleware
    n_daotao --> n_vongdoi
    n_dinhdanh --> n_apierr
    n_don --> n_apierr
    n_don --> n_authz
    n_don --> n_ban
    n_don --> n_gia
    n_don --> n_middleware
    n_don --> n_ngayban
    n_don --> n_nhandon
    n_don --> n_platform
    n_don --> n_sanxuat
    n_don --> n_vongdoi
    n_gia --> n_apierr
    n_gia --> n_platform
    n_giaoviec --> n_apierr
    n_giaoviec --> n_authz
    n_giaoviec --> n_middleware
    n_giaoviec --> n_vongdoi
    n_hoadon --> n_apierr
    n_hoadon --> n_authz
    n_hoadon --> n_don
    n_hoadon --> n_gia
    n_hoadon --> n_middleware
    n_hoadon --> n_ngayban
    n_hoadon --> n_phien
    n_hoadon --> n_platform
    n_hoadon --> n_tratruoc
    n_hoadon --> n_vongdoi
    n_hoptin --> n_apierr
    n_hoptin --> n_authz
    n_hoptin --> n_middleware
    n_hoptin --> n_platform
    n_ket --> n_apierr
    n_ket --> n_authz
    n_ket --> n_middleware
    n_ket --> n_ngayban
    n_ket --> n_platform
    n_ket --> n_vongdoi
    n_khach --> n_apierr
    n_khach --> n_authz
    n_khach --> n_dinhdanh
    n_khach --> n_don
    n_khach --> n_gia
    n_khach --> n_google
    n_khach --> n_taikhoan
    n_khoanchi --> n_apierr
    n_khoanchi --> n_authz
    n_khoanchi --> n_middleware
    n_khoanchi --> n_ngayban
    n_khoanchi --> n_nguyenlieu
    n_khoanchi --> n_vongdoi
    n_menu --> n_apierr
    n_menu --> n_authz
    n_menu --> n_danhmuc
    n_menu --> n_middleware
    n_middleware --> n_apierr
    n_middleware --> n_authz
    n_middleware --> n_platform
    n_ngayban --> n_apierr
    n_nguoi --> n_apierr
    n_nguoi --> n_authz
    n_nguoi --> n_middleware
    n_nguoi --> n_platform
    n_nguoi --> n_vongdoi
    n_nguyenlieu --> n_apierr
    n_nguyenlieu --> n_authz
    n_nguyenlieu --> n_middleware
    n_nguyenlieu --> n_ngayban
    n_nguyenlieu --> n_vongdoi
    n_nhandon --> n_apierr
    n_nhandon --> n_authz
    n_nhandon --> n_middleware
    n_nhandon --> n_platform
    n_nhandon --> n_vongdoi
    n_phien --> n_apierr
    n_phien --> n_authz
    n_phien --> n_middleware
    n_phien --> n_vongdoi
    n_platform --> n_apierr
    n_qr --> n_apierr
    n_qr --> n_authz
    n_qr --> n_middleware
    n_qr --> n_platform
    n_sanxuat --> n_apierr
    n_sanxuat --> n_authz
    n_sanxuat --> n_middleware
    n_sanxuat --> n_platform
    n_sanxuat --> n_vongdoi
    n_taikhoan --> n_apierr
    n_taikhoan --> n_authz
    n_taikhoan --> n_dinhdanh
    n_taikhoan --> n_middleware
    n_taikhoan --> n_nguoi
    n_taikhoan --> n_vongdoi
    n_tongket --> n_apierr
    n_tongket --> n_authz
    n_tongket --> n_ket
    n_tongket --> n_middleware
    n_tongket --> n_nguyenlieu
    n_tongquan --> n_apierr
    n_tongquan --> n_authz
    n_tongquan --> n_middleware
    n_tongquan --> n_ngayban
    n_tongquan --> n_nguyenlieu
    n_tongquan --> n_phien
    n_tongquan --> n_platform
    n_tongquan --> n_sanxuat
    n_tongquan --> n_vongdoi
    n_tratruoc --> n_apierr
    n_tratruoc --> n_authz
    n_tratruoc --> n_middleware
    n_tratruoc --> n_ngayban
    n_troly --> n_apierr
    n_troly --> n_authz
    n_troly --> n_daotao
    n_troly --> n_gia
    n_troly --> n_giaoviec
    n_troly --> n_middleware
    n_troly --> n_nguyenlieu
    n_troly --> n_sanxuat
    n_troly --> n_tongquan
    n_vongdoi --> n_apierr
    n_vongdoi --> n_authz
    n_yeuthich --> n_apierr
    n_yeuthich --> n_authz
    n_yeuthich --> n_gia
```

## Chạy trên máy phát triển

Chuẩn bị Docker đang chạy; bản Go cần dùng được ghim ở [QC-11](../../product/2-db/10-quy-uoc-code.md). Chạy tại gốc repo, theo các target có thật trong [Makefile](../../../Makefile):

```bash
make setup
make be
```

Lệnh đầu bật database, áp migration và nạp mồi nếu database chưa có người. Lệnh sau chạy server và giữ terminal đang mở. Muốn cả FE, chuẩn bị phụ thuộc FE theo [hướng dẫn lệnh](../../command/make.md), rồi dùng `make dev`. Muốn mở SQL để đọc, dùng `make psql`; xem trạng thái container bằng `make status`. Hướng dẫn DB đầy đủ ở [chạy database trên máy](../../guideline/chay-database-tren-may.md).

[main.go](../../../be/cmd/server/main.go) đọc `BANHCUON_DATABASE_URL`, `BANHCUON_SHOP_TZ`, `BANHCUON_ORIGIN` và `BANHCUON_FILE_DIR`. Makefile cấp cấu hình dev; gọi trực tiếp chương trình Go thì phải cấp chúng. `BANHCUON_ORIGIN` là nguồn của FE để middleware kiểm yêu cầu ghi; thư mục tệp phải có để lưu ảnh và hướng dẫn.

Makefile hiện bật `BANHCUON_DEV_BO_GIO_BAN` cho máy dev. Muốn kiểm đường giờ bán bình thường, chạy `make be BANHCUON_DEV_BO_GIO_BAN=0`. Đọc [docBoGioBan trong main.go](../../../be/cmd/server/main.go) và [test riêng](../../../be/internal/don/bo_gio_ban_test.go): cờ phát triển có điều kiện cấu hình, không phải thay đổi luật nhận đơn.

Để sinh query sau khi SQL đổi, vào thư mục `be` rồi chạy `go tool sqlc generate`. Không chạy lệnh này khi chỉ đọc bài. Với task code, xem trước diff của file sinh và chạy [check-sqlcgen](../../../scripts/check-sqlcgen.sh). Các lệnh học này không thay quyền của scope.

## Tự kiểm

1. sqlc và pgx chạy ở hai thời điểm khác nhau thế nào?
2. Vì sao repository nhận `pgx.Tx` thay vì tự mở giao dịch?
3. Bạn đọc một method trả `(int64, error)` thế nào để không bỏ lỗi?
4. Vì sao một miền không có `handler.go` vẫn có thể hoàn chỉnh?
5. Cờ bỏ giờ bán của máy dev có nên được dùng làm bằng chứng cho kiểm giờ bán không?
