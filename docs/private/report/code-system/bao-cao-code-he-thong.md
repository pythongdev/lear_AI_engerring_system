# Báo cáo code hệ thống: database, backend, frontend, cách chạy và cách triển khai

Viết 2026-12-23 (Claude Code) theo yêu cầu của chủ repo, đọc từ code ở commit `22bc86d2`, nhánh `P4A-01`.
Báo cáo này không sở hữu luật nào: chỗ nào lệch với tài liệu gốc được dẫn thì tài liệu gốc đúng.
Các con số trong báo cáo được đếm hoặc đo trong ngày viết, trên máy Mac 8 nhân của chủ repo.

## 1. Tóm tắt

Hệ thống được viết chặt và nhất quán. Mỗi luật tiền bạc có ít nhất một lớp chặn, phần lớn ở database, và có
test hoặc câu đối chiếu đi kèm. Ba phần nói chuyện với nhau qua hai bản hợp đồng máy đọc được: migration
(database với backend) và `openapi.yaml` (backend với frontend), nên lệch nhau là bộ kiểm báo ngay.

Chỗ yếu nằm ở khâu đưa lên máy thật: repo **chưa có** cấu hình chạy thật, sao lưu, hay cách cập nhật phiên bản. Việc này đã được
hoãn có chủ ý sang pha 5 (`T-109`). Tôi đã dựng thử một bản đóng gói đầy đủ ở ngoài repo để biết còn vướng gì;
kết quả ở mục 7, file mẫu ở [trien-khai-mau/](trien-khai-mau/).

| Phần | Đánh giá | Lý do chính |
|---|---|---|
| Database | Rất tốt | Luật nằm trong ràng buộc có tên; không xoá cứng; mọi lần sửa để lại vết; migration có đường lùi |
| Backend | Tốt | Một khuôn cho mọi miền, mọi lệnh ghi qua một cửa có quyền; phần vận hành đã thêm ở `T-541` |
| Frontend | Khá tốt | Kiểu dữ liệu sinh từ hợp đồng, không tự tính tiền; vài file quá lớn và import chéo giữa các trang |
| Phối hợp ba phần | Rất tốt | Hợp đồng được máy so mỗi lượt; realtime có đường dự phòng |
| Triển khai, vận hành | Chưa có | Không có cấu hình chạy thật, sao lưu, theo dõi |
| Bảo trì | Tốt về luật, nặng về thủ tục | Nhiều bộ kiểm; đổi lại có 298 worktree, 261 nhánh, `backlog.md` gần 9.000 dòng |

Năm việc nên làm trước, theo thứ tự (việc 1, 2 và 3 đã xong ngày 2026-12-23):

1. **Đã xong:** sửa `fe/package-lock.json` (`T-529`). `npm ci` nay chạy được trên máy sạch, đã thử ở worktree mới và container `node:24-slim` (commit `83a47d7a`).
2. **Đã xong:** lên Go 1.27.5 và nâng ba thư viện `golang.org/x/net`, `golang.org/x/text`, `quic-go` (`T-534`). `govulncheck` từng báo
   15 lỗ hổng mà code backend có đi tới, quét lại còn 0.
3. Thêm phần vận hành cho server Go: tắt êm, hạn chờ đọc header, đường kiểm sống, nhật ký request (mục 7.3). **Xong 2026-12-23 (`T-541`).**
4. Mở pha 5 (`T-109`): sao lưu và phục hồi thử. Yêu cầu đã chốt là phải xong trước khi bán thật.
5. Giữ bản sao code ngoài máy này. Nhánh `P4A-01` đã đẩy lên GitHub lúc 10:31 ngày 2026-12-23, còn `main` dừng ở 2026-08-30.
   Repo ấy đang **công khai**: ai cũng đọc được `docs/private/` và chính báo cáo này. Không cố ý thì chuyển sang riêng tư.

## 2. Bức tranh chung

```mermaid
flowchart LR
  K["Trình duyệt<br/>khách · quầy · trạm · chủ quán"] -->|"/api/… và trang"| N["Next.js 16<br/>fe/, cổng 3000"]
  N -->|"chuyển tiếp cùng nguồn"| G["Server Go + Gin<br/>be/, cổng 8080"]
  G -->|"pgx, vai shop_app"| P[("PostgreSQL 17<br/>schema shop")]
  G --> F["Kho tệp<br/>ảnh, video, ghi âm"]
  G -. "SSE: đọc lại đi" .-> N -.-> K
  G --> M["SMTP · Google"]
```

Trình duyệt chỉ nói chuyện với Next. Nhờ vậy cookie đăng nhập luôn cùng nguồn, không cần CORS, và backend không phải
mở ra Internet. Toàn hệ thống được thiết kế để chạy **một bản duy nhất trên một máy chủ**, không hàng đợi, không bộ nhớ đệm.
Điều này hợp với quy mô một quán và làm việc vận hành đơn giản hơn nhiều.

| Phần | Công nghệ (bản ghim) | Quy mô |
|---|---|---|
| Database | PostgreSQL 17, golang-migrate 4.20.1 | 88 bảng, 71 bước migration (4.449 dòng SQL), 142 trigger, 84 file test |
| Backend | Go 1.27.5, Gin 1.12, pgx 5.11, sqlc 1.31 | 25.164 dòng viết tay, 50.819 dòng sinh tự động, 38.681 dòng test (582 hàm test), 228 đường gọi |
| Frontend | Next 16.4.6, React 19.3, TypeScript 5.9, TanStack Query 5, Tailwind 4, shadcn/ui | 42 trang, 19.525 dòng viết tay, 23.673 dòng test (135 file) |
| Hợp đồng | OpenAPI, bản 0.125.0 | 14.478 dòng |

Bốn thư mục cần nhớ: `db/`, `be/`, `fe/`, `scripts/` (bộ kiểm). Luật và lý do nằm ở `docs/product/` và `docs/decisions.md`.

## 3. Database

### 3.1 Cách tổ chức

| Thư mục | Chứa gì | Khi nào động tới |
|---|---|---|
| `db/init/` | Tạo hai vai và schema `shop` | Chạy một lần khi database mới sinh |
| `db/migrations/` | Lược đồ, mỗi bước một cặp `.up.sql` và `.down.sql` | Mỗi lần đổi bảng: **thêm file mới**, không sửa file đã commit |
| `db/tests/` | Dựng tình huống sai, chờ database từ chối | Khi thêm một luật |
| `db/reconcile/` | Câu đối chiếu, mỗi câu phải ra 0 dòng | Chạy sau khi đóng quán, hoặc sau khi phục hồi |
| `db/scenario/` | Ba buổi bán mẫu, diễn từ đầu tới cuối | Nghiệm thu |
| `db/seed/` | Dữ liệu mồi, đọc giá từ `shop-facts.md` lúc chạy | Máy phát triển |

### 3.2 Cách viết

| Quy ước | Ví dụ | Lợi ích |
|---|---|---|
| Tên tiếng Anh, chữ thường; hậu tố nói vai trò của cột | `amount_vnd`, `booked_at`, `sale_date`, `person_id` | Đọc tên cột là biết kiểu |
| Tiền là số nguyên `bigint`, đơn vị đồng | `CHECK (… >= 0)` | Không sai số làm tròn |
| Mốc giờ là `timestamptz`, server để UTC, kết nối đặt múi giờ quán | `RuntimeParams["timezone"]` | Kết nối quên đặt múi giờ lộ ra ngay |
| Mỗi ràng buộc có tên đọc được | `table_session_member_one_unpaid_session_key` | Backend dịch thẳng tên này thành mã lỗi cho màn hình |
| Hai vai tách nhau | `shop_owner` dựng bảng, `shop_app` chỉ đọc, thêm, sửa | Ứng dụng có lỗi cũng không xoá được dữ liệu |
| Trigger ghi vết mọi lần sửa | `record_revision` giữ bản trước, bản sau, ai, lý do | Tra được ai đã sửa tiền |

Ví dụ tiêu biểu là luật "một bàn chỉ có một phiên chưa thanh toán". Luật này do một chỉ mục duy nhất có điều kiện giữ:

```sql
CREATE UNIQUE INDEX table_session_member_one_unpaid_session_key
  ON table_session_member (dining_table_id) WHERE NOT session_closed;
```

Hai điện thoại gọi món cùng lúc cho một bàn trống thì database cho một bên thắng, backend chạy lại bên kia vào đúng phiên vừa mở.
Không có hoá đơn thứ hai, và không phụ thuộc vào việc code có nhớ kiểm hay không.

Đường lùi của migration cũng an toàn: file `.down.sql` khoá bảng, đếm dòng, và từ chối nếu bảng đã có dữ liệu.

### 3.3 Chỗ cần để ý

- **File lùi không phải bản sao lưu.** Khi bảng đã có dữ liệu, cách sửa là viết một migration mới.
- **88 bảng cho một quán là nhiều.** Phần lớn có lý do, nhưng nên dừng thêm tính năng quản trị cho tới khi phần bán đã chạy thật.
- **Dữ liệu tăng theo năm chưa đo trên số thật.** `F-083` từng cho thấy hai câu đọc chậm dần theo toàn bộ lịch sử
  (một câu mất 595 giây trên dữ liệu giả ba năm). Hai câu ấy đã sửa; `T-425` hẹn đo lại sau một tháng bán thật.

## 4. Backend

### 4.1 Cách tổ chức

`be/cmd/server/` lắp mọi thứ lại. Mỗi miền nghiệp vụ là một thư mục trong `be/internal/` và có cùng một khuôn:

| Tầng | Việc | Không được làm |
|---|---|---|
| `handler.go` | Đọc request, kiểm hình dạng, gọi service, trả JSON | Chứa luật nghiệp vụ |
| `service.go` | Luật nghiệp vụ, khai quyền, mở giao dịch | Biết tới Gin hay HTTP |
| `repository.go` | Gọi câu SQL trong giao dịch được đưa cho | Tự mở giao dịch |
| `sql/*.sql` | Câu đọc | — |
| `sql/<cửa>/*.sql` | Câu ghi; tên thư mục là tên "cửa ghi" | Nằm ở nơi khác |
| `internal/sqlcgen/` | Code Go do sqlc sinh từ SQL | Sửa tay |

Các gói dùng chung: `authz` (quyền), `apierr` (mã lỗi), `platform/postgres` (kết nối, giao dịch), `platform/realtime` (tín hiệu),
`vongdoi` (chuyển trạng thái), `gia` (hàm tính giá duy nhất), `ngayban` (ngày bán).

### 4.2 Một lệnh ghi đi qua đâu

Ví dụ khách quét QR gọi món:

1. `middleware` cắt thân quá 64 KiB, chặn lệnh ghi từ trang lạ, gắn người đăng nhập (nếu có).
2. `be/internal/don/handler.go` kiểm hình dạng dữ liệu.
3. `authz.RunAs` mở giao dịch (hạn 5 giây) và kiểm quyền **bên trong** giao dịch ấy, nên quyền đổi giữa chừng không lọt.
4. `be/internal/don/service.go` tra mã gửi. Gửi lại cùng một đơn thì trả đơn cũ, không tạo đơn thứ hai.
5. Kiểm giờ bán, tạm dừng nhận đơn, và quầy có đang mở màn hình không.
6. Khoá phiên bàn hoặc mở phiên mới, rồi gọi `gia.Tinh` tính giá từ database. Giá do máy khách gửi không được dùng.
7. Ghi đơn. Đơn được xác nhận ngay thì sinh việc cho bếp trong cùng giao dịch; đơn khách tự gửi chờ quầy duyệt.
8. COMMIT xong mới phát tín hiệu "đọc lại" tới quầy và trạm.

Nếu database từ chối ở bất kỳ bước nào, `apierr` đổi tên ràng buộc thành mã lỗi, ví dụ `submission_code_conflict`, kèm mã HTTP.

### 4.3 Điểm mạnh

- **Liệt kê được mọi chỗ ghi.** `./scripts/check-write-paths.sh --list` in ra 236 ô dữ liệu và 176 cửa ghi; mỗi ô chỉ một cửa được ghi.
- **Server tự từ chối chạy sai vai.** Kết nối bằng `shop_owner` thay vì `shop_app` thì server không khởi động.
- **Ít phụ thuộc.** Chỉ có Gin, pgx và `x/crypto` là thư viện gọi trực tiếp; file chạy đóng gói chỉ 19 MB.

### 4.4 Chỗ cần sửa

| Chỗ | Vì sao đáng để ý | Đề xuất |
|---|---|---|
| `don.Service.Tao` dài 176 dòng | Đường gọi món quan trọng nhất, gộp bốn kênh trong một hàm lồng nhau | Tách thành bước có tên: tra mã gửi, chốt phiên, ghi dòng. Giữ nguyên test |
| Mỗi miền có một bản `models.go` 938 dòng giống nhau (37 bản, 34.706 dòng) | Thêm một cột là hàng chục file đổi, diff khó đọc | Bật `omit_unused_structs` của sqlc đã thử trên bản sao: 34.706 còn 218 dòng, vẫn biên dịch được |
| `hoadon`, `phien`, `tratruoc` không có file test trong thư mục của mình | Test của chúng nằm ở `don/`; người sửa `hoadon` dễ tưởng là chưa có test | Ghi một dòng chỉ đường ở đầu `service.go`, hoặc chuyển test về |
| Đếm lần đăng nhập sai nằm trong bộ nhớ | Khởi động lại server là xoá đếm | Chấp nhận được với một quán; ghi rõ để người vận hành biết |

## 5. Frontend

### 5.1 Cách tổ chức

| Đường | Ai dùng | Ghi chú |
|---|---|---|
| `/`, `/thuc-don`, `/dat-mon`, `/gioi-thieu` | Khách vãng lai | |
| `/ban/[ma]` | Khách quét QR tại bàn | |
| `/khach/*` | Khách có tài khoản | |
| `/quay/*` | Người đứng quầy | Mở luồng realtime của quầy |
| `/tram` | Các trạm bếp | Bảng việc chỉ đọc |
| `/chu-quan/*` | Chủ quán | 15 trang |

Code chia ba tầng và chỉ được import theo một chiều: thành phần riêng của trang (`app/<trang>/_components/`) → dùng chung
(`components/shared/`) → nguyên liệu giao diện shadcn (`components/ui/`). Phần gọi API, đăng nhập, realtime nằm ở `lib/`.

### 5.2 Khuôn viết một màn

| File | Việc |
|---|---|
| `page.tsx` | Vài dòng: đặt tiêu đề trang, gọi thành phần chính |
| `_components/du-lieu-<màn>.ts` | Hook đọc và ghi, khoá query, dịch mã lỗi ra tiếng Việt |
| `_components/<màn>.tsx` | Chỉ bày: đang tải, lỗi, trống, có dữ liệu |
| `<màn>.test.tsx` | Test với backend giả qua `ApiProvider` |

Bốn luật giữ cho màn hình không nói sai:

- **Không cộng tiền ở FE.** `check-fe-rules.sh` đỏ khi thấy phép tính trên biến tên tiền.
- **Ghi xong thì đọc lại** từ backend, không tự sửa bộ nhớ tạm.
- **Mất mạng lúc gửi lệnh ghi là "chưa rõ kết quả"**, không phải "thất bại". Nhờ vậy người bán không bấm thu tiền hai lần.
- **Không gõ tay kiểu dữ liệu.** `npm run gen:api` sinh `schema.ts` từ hợp đồng; đổi hợp đồng thì TypeScript chỉ ra mọi màn phải sửa.

### 5.3 Chỗ cần sửa

| Chỗ | Vì sao đáng để ý | Đề xuất |
|---|---|---|
| `khoan-chi.tsx` 667 dòng, có dòng dài tới 992 ký tự | Rất khó đọc và khó xem diff. Go có `gofmt` ép định dạng, FE chưa có bộ nào | Thêm Prettier, định dạng một lần trong một commit riêng, rồi tách file |
| `van-hanh.tsx` 788 dòng | Trang dùng nhiều nhất và sửa nhiều nhất | Tách theo khối: đơn chờ, bàn, bếp, thu tiền |
| 14 chỗ import chéo giữa các trang hoặc từ `components/` vào trang | Trái luật ba tầng; sửa trang chủ quán có thể làm hỏng trang khách | Chuyển `AnhSanPham`, `cot-van-hanh`, `du-lieu-me` sang `components/shared/` |
| Mẫu `if (!r.ok) throw r.failure` lặp 73 lần ở 38 file | Dài dòng, dễ quên | Một hàm `doc(api.GET(...))` trong `fe/src/lib/api/client.ts` |
| Câu báo "phiên đã hết" viết lại khoảng 30 lần | Cùng một lỗi nhưng mỗi trang một câu | Một bảng lỗi chung, mỗi màn chỉ ghi đè câu riêng |

## 6. Ba phần phối hợp thế nào

| Ranh giới | Bản hợp đồng | Ai canh |
|---|---|---|
| Database ↔ backend | Migration. sqlc đọc thẳng migration để sinh code Go | `check-sqlcgen.sh`: sai tên cột là không sinh được |
| Lỗi database ↔ lỗi API | Bảng tên ràng buộc → mã lỗi | `check-api-contract.sh`: thêm ràng buộc mà quên ánh xạ là đỏ |
| Backend ↔ frontend | `openapi.yaml` | `check-api-contract.sh` và `fe-check.sh`: lệch đường gọi hay kiểu là đỏ |
| Quyền | Ma trận cửa × lớp quyền ở `02-vai-va-quyen.md` | `check-api-contract.sh` so với `authz.Door` trong code |
| Luật nghiệp vụ | `quality/invariants.md` | Test mang mã `TestI0xx_…` và câu đối chiếu cùng mã |

**Realtime.** Backend không đẩy dữ liệu, chỉ đẩy câu "có thay đổi, đọc lại đi". Màn hình nhận được thì hỏi lại backend. Nếu mất
tín hiệu, màn hiện cảnh báo, tự nối lại sau 1 đến 10 giây, và vẫn tự đọc lại mỗi 20 giây. Cách này không bao giờ để hai nguồn số khác nhau trên màn.

**Hệ quả quan trọng khi khởi động lại server:** backend coi "quán đang nhìn thấy đơn" là còn ít nhất một màn quầy đang nối.
Vừa bật lại thì chưa màn nào nối, nên đơn web và đơn QR bị từ chối trong vài giây. Nếu có đơn bị từ chối đúng lúc ấy, hệ thống ghi một
khoảng "quán không nhìn thấy đơn" và tiếp tục chặn cho tới khi **người ở quầy bấm mở lại**. Đây là thiết kế có chủ ý, nhưng nó
có nghĩa là không cập nhật phiên bản trong giờ bán.

**Thêm một tính năng thì đi theo thứ tự này:**

1. Luật nghiệp vụ ở `docs/product/` (chưa rõ thì ghi câu hỏi, không tự đoán).
2. Migration mới, kèm file lùi và test trong `db/tests/`.
3. `openapi.yaml`: đường gọi, mã lỗi, tăng số phiên bản.
4. File `.sql` của cửa, chạy `go tool sqlc generate`, rồi repository, service, handler.
5. `npm run gen:api`, viết `du-lieu-*.ts`, rồi màn hình và test.
6. `./scripts/gate.sh`.

## 7. Triển khai

### 7.1 Tình trạng hôm nay

`compose.yaml` ở gốc repo chỉ dành cho máy phát triển: mật khẩu viết thẳng trong file và dữ liệu không có volume đặt tên. Repo không có
Dockerfile, không có cấu hình HTTPS, không có sao lưu, không có CI. Yêu cầu thì đã chốt (`YC-21`): mất tối đa 1 giờ bán,
phục hồi xong trước ca bán kế tiếp, giữ bản sao lưu 1 năm. Cơ chế thuộc pha 5, chưa mở.

### 7.2 Bản đóng gói đã thử

Tôi dựng thử trên máy này một bản giống máy thật: năm dịch vụ, một file cấu hình, một lệnh bật.

```mermaid
flowchart LR
  I["Internet"] -->|"443"| C["Caddy<br/>tự lo HTTPS"] --> FE["fe :3000"] --> BE["be :8080"] --> DB[("db")]
  MG["migrate<br/>chạy xong thì thoát"] --> DB
  BE --> T["volume tệp"]
```

Chỉ Caddy mở cổng ra ngoài. Migration chạy trước, thành công rồi backend mới bật.

| Phép thử | Kết quả |
|---|---|
| Dựng image từ cây sạch | Backend 77 giây, 38,9 MB; frontend 129 giây, 329 MB (sau khi sửa hai điều kiện ở 7.3) |
| Bật cả hệ thống từ database rỗng, chạy đủ 71 migration | 8 giây tới lúc `/api/menu` trả 200 qua HTTPS |
| Bộ nhớ lúc rảnh | Khoảng 180 MB cho cả bốn dịch vụ chạy thường trực |
| Tạo chủ quán, đăng nhập qua HTTPS | Được; cookie có `HttpOnly`, `Secure`, `SameSite=Strict` |
| Lệnh ghi từ trang lạ | Bị chặn, 403 |
| Realtime qua Caddy và Next | Tín hiệu đầu tiên tới sau khoảng 11 ms, không bị đệm |
| Tắt backend | Màn hình nhận 502 có dấu hiệu "không nối được"; luồng realtime đứt ngay. Backend bật lại dưới 1 giây |
| Sao lưu database và kho tệp | 1,2 giây (dữ liệu mồi) |
| Phục hồi vào database tạm | 3,0 giây, đủ 88 bảng, đúng phiên bản migration |
| Bộ đối chiếu trên database của bản thử | PASS: 166 câu nghiệp vụ, 23 câu quy ước |

Phép thử này **chưa** chứng minh: chạy trên VPS thật, tên miền thật, gửi thư, đăng nhập Google, thời gian sao lưu với dữ liệu lớn,
tải nhiều người dùng.

### 7.3 Phải sửa gì trước

| Việc | Hiện tại | Mức cần |
|---|---|---|
| `fe/package-lock.json` thiếu `@emnapi/core`, `@emnapi/runtime` (`F-090`, `T-529`) | `npm ci` dừng với lỗi `EUSAGE`. Chạy `npm install --package-lock-only` trên bản sao thì `npm ci` qua, `package.json` không đổi | **Đã sửa** 2026-12-23 (`83a47d7a`) |
| `fe/next.config.ts` thiếu `output: "standalone"` | Image phải mang cả `node_modules` | Cần cho file mẫu |
| Thư viện có lỗ hổng | `govulncheck`: 15 lỗ hổng code có đi tới, sửa bằng Go 1.27.5, `x/net` 0.64.0, `x/text` 0.44.0, `quic-go` 0.59.1. `npm audit`: phần chạy thật chỉ 2 mức vừa; 2 mức nghiêm trọng nằm ở công cụ phát triển | Backend: **đã sửa** 2026-12-23 (`T-534`), quét lại còn 0. Frontend: **đã sửa** 2026-12-24 (`T-550`), `npm audit` còn 0 |
| Tắt êm | `main.go` gọi thẳng `ListenAndServe`; nhận SIGTERM là chết ngay (mã 143), request dở bị cắt. Database vẫn an toàn vì giao dịch tự lùi | **Đã sửa** 2026-12-23 (`T-541`): chờ request xong tối đa 8 giây |
| Hạn chờ của server | Không đặt `ReadHeaderTimeout`, kết nối chậm có thể giữ chỗ mãi | **Đã sửa** 2026-12-23 (`T-541`) |
| Kiểm sống | Không có đường `/healthz`; phải mượn `/menu` | **Đã sửa** 2026-12-23 (`T-541`): `GET /healthz` |
| Nhật ký | Chỉ ghi lỗi hệ thống, không ghi request, không mã request | **Đã sửa** 2026-12-23 (`T-541`) |
| Lỗi panic | Router không gắn bộ bắt panic: tiến trình không chết, nhưng người dùng thấy kết nối đứt thay vì lỗi 500 | **Đã sửa** 2026-12-23 (`T-541`) |

Không đặt hạn ghi chung (`WriteTimeout`) cho server: nó sẽ cắt luồng realtime.

Hai biến phải có **lúc build** frontend, đặt lúc chạy thì vô tác dụng: `BANHCUON_SITE_URL` và mọi biến `NEXT_PUBLIC_…`.
File mẫu **mới truyền biến thứ nhất**. Muốn có đăng nhập Google, ô chat của người làm và thư đặt lại mật khẩu thì phải thêm
`NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_CHAT_ENABLED` vào bước build, và `BANHCUON_GOOGLE_CLIENT_ID`, các biến `BANHCUON_SMTP_…` vào backend.
Thiếu chúng thì hệ thống vẫn chạy, chỉ các phần ấy tắt.
Không bao giờ bật `BANHCUON_DEV_BO_GIO_BAN` và `NEXT_PUBLIC_DEV_VAO_THANG` trên máy thật; server tự từ chối biến thứ nhất khi địa chỉ không phải localhost.

### 7.4 Cách cập nhật phiên bản đề xuất

1. Chỉ làm **sau giờ bán**, vì khởi động lại làm quán "mù" (mục 6).
2. Dựng image mới và đặt tên theo commit, ví dụ `PHIEN_BAN=22bc86d2`. Giữ image cũ.
3. Chạy `sao-luu.sh`, rồi `phuc-hoi-thu.sh` trên bản vừa chụp.
4. `docker compose -f compose.prod.yaml up -d`: migration chạy trước, backend và frontend thay sau.
5. Mở màn quầy, thử một đơn, chạy bộ đối chiếu.
6. Hỏng thì đặt `PHIEN_BAN` về bản cũ rồi `up -d` lại.

Bước 6 chỉ an toàn khi migration mới **không phá code cũ**: thêm cột hay bảng thì được, bỏ cột thì phải tách làm hai lần phát hành.
Migration `bo_cot_giao_cu` là ví dụ loại bỏ cột: sau nó, code cũ còn đọc cột ấy sẽ hỏng.

Để đạt mức "mất tối đa 1 giờ bán", chạy `sao-luu.sh` mỗi 30 phút trong giờ bán là đủ với quy mô này, và **phải chép bản sao ra ngoài máy chủ**.
Phần chép ra ngoài và dọn bản cũ chưa có trong file mẫu, vì cần bạn chọn nơi cất.

## 8. Bảo trì

### 8.1 Bộ kiểm

| Bộ kiểm | Kết quả 2026-12-23 | Thời gian | Kiểm gì |
|---|---|---|---|
| `db-check.sh` | PASS | 539 giây | Xuôi, lùi từng migration; test luật; đối chiếu; ba buổi bán mẫu |
| `be-check.sh` | PASS, 582 test, 42/42 gói | 324 giây | Test Go trên PostgreSQL thật |
| `fe-check.sh` | PASS, 1.688 test, 135 file | 79 giây | Kiểu, lint, test, build, type khớp hợp đồng |

Ba bộ chạy nối đuôi, trong lúc máy còn làm việc khác, nên thời gian có thể dài hơn thường ngày. Đừng chạy nhiều bộ cùng lúc: `F-088` ghi rằng test hết giờ
và Docker hết dải mạng khi nhiều phiên cùng chạy.

### 8.2 Thói quen giữ code dễ sửa

- **Sửa bảng:** luôn thêm migration mới. **Sửa API:** sửa `openapi.yaml` trước, code theo sau.
- **Tra một lỗi trên màn:** mã lỗi → `be/internal/apierr/apierr.go` → tên ràng buộc → migration. Đi ngược được tới tận luật.
- **Tra một con số sai:** chạy `./scripts/reconcile.sh`, rồi đọc `record_revision` để biết ai sửa.
- **Nâng thư viện mỗi tháng một lần**, một commit riêng, chạy lại đủ ba bộ kiểm.

### 8.3 Điều đang làm việc bảo trì nặng lên

| Điều | Số đo | Đề xuất |
|---|---|---|
| Worktree và nhánh tồn đọng | 298 worktree, 261 nhánh | Bạn chạy `git worktree prune`, rồi xoá dần nhánh đã nhập |
| `main` không còn dùng | Dừng ở 2026-08-30, kém nhánh đang làm 1.069 commit | Nhập `P4A-01` vào `main` tại một mốc gate xanh, từ đó phát hành từ `main` |
| Sổ việc quá dài | `backlog.md` 8.910 dòng, 346 việc xong còn nằm ở mục đang làm | `./scripts/archive-done.sh --apply` |
| Không có CI | Gate chỉ chạy trên máy này | GitHub Actions chạy ba bộ kiểm khi đẩy code |
| Code sinh lặp | 34.706 dòng `models.go` | Bật `omit_unused_structs`: thử trên bản sao, còn 218 dòng, tổng code sinh từ 50.819 xuống 16.331 dòng, `go build` vẫn qua |

## 9. Lộ trình đề xuất

| Đợt | Việc | Vì sao ở đây |
|---|---|---|
| 1. Gỡ chặn | `T-529` (đã xong); đẩy nhánh lên GitHub; nâng Go và ba thư viện (`T-534`, đã xong); bật `omit_unused_structs` | Nhỏ, độc lập, mở đường cho mọi việc sau |
| 2. Sẵn sàng vận hành | Tắt êm, hạn chờ, `/healthz`, nhật ký request, bắt panic; `output: "standalone"` | Sửa ở `main.go`, `router.go`, `next.config.ts`; không đụng nghiệp vụ |
| 3. Pha 5 (`T-109`) | Thuê VPS, đưa file mẫu thành thật, sao lưu ra ngoài máy, diễn tập phục hồi, CI | Bắt buộc trước khi bán thật |
| 4. Dọn cho dễ sửa | Prettier; tách `khoan-chi.tsx`, `van-hanh.tsx`, `don.Tao`; gỡ 14 import chéo; gom câu báo lỗi | Làm dần, mỗi lần một file, test sẵn có giữ hành vi |

Bạn cần quyết ba điều để mở đợt 3: nhà cung cấp VPS, tên miền (`U-094`), và nơi cất bản sao lưu ngoài máy chủ.

## 10. Tài liệu gốc để đọc tiếp

- Quy ước database: [01-quy-uoc-du-lieu.md](../../../product/2-db/01-quy-uoc-du-lieu.md)
- Quy ước code: [10-quy-uoc-code.md](../../../product/2-db/10-quy-uoc-code.md)
- Hợp đồng API: [01-hop-dong-api.md](../../../product/3-be/01-hop-dong-api.md)
- Khung frontend: [01-khung-fe.md](../../../product/4-fe/01-khung-fe.md)
- Học từng bước: [backend](../../be/README.md) · [database](../../db/README.md)
- Yêu cầu sao lưu: [04-yeu-cau-du-lieu.md](../../../product/1-system-design/04-yeu-cau-du-lieu.md) mục 8
