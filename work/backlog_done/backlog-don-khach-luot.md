<a id="top"></a>
# Sổ mô tả — trang theo dõi đơn của khách `/khach/don` theo bản thử ui-ux-pro-max (`DKL-01`…`DKL-10`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ; sổ này không giữ trạng thái. Mở **2026-12-10 bởi T-440**.
Lane **DKL** (*đơn khách — lượt*). Mỗi entry là mô tả để giao bước, không phải lời cho phép làm ngay; **Nhận việc** để
trống tới lúc nhận.

**Lời chủ repo 2026-12-10 (nguyên văn, ba lượt):**

1. *"toi nhầm page này là tracking order của khách khách, khi khách đặt xong ở page menu họ sẽ chuyển qua sang page này
   để xem món mình đặt và bao nhiêu tiền bao giờ tới luọt mình hãy sửa lại"*
2. *"Món bạn đã đặt trình bày cần align với docs/product/4-fe/thiet_ke/styke/ban-qr-ui-ux-pro-max.html phần xem lại"*
3. *"hãy backlog để chuyển thành code tên backlog là backlog-don-khach-luot. hãy
   docs/product/4-fe/thiet_ke/styke/don-khach-luot-ui-ux-pro-max.html vào backlog và đảm bảo code giống hoàn toàn với
   design"*

Bản thiết kế là [don-khach-luot-ui-ux-pro-max.html][html] ở commit `f98f2b9` (chú thích đầu file sửa ở T-440, xem cách đọc
5). Đích của lane: trang thật `/khach/don` **giống bản thiết kế từng khối**, ở 390 px, sáng và tối, đủ mười một trạng
thái của ô *Trạng thái* trên thanh thiết kế; khác chỗ nào thì chỗ ấy phải có lý do ghi ở dòng `/khach/don` của
[01-khung-fe.md][khung] §2. Bản thử cũ [don-khach-ui-ux-pro-max.html][html-cu] (lịch sử đơn dạng Thẻ · Danh sách · Gọn)
**không còn là mẫu** của route này.

## Lời đã có và cách đọc

Lời của chủ repo (trên): `/khach/don` là trang **theo dõi đơn**; đặt xong ở trang menu thì **chuyển sang** trang này;
trang cho thấy **món đã đặt**, **bao nhiêu tiền**, **bao giờ tới lượt mình**; khối *Món bạn đã đặt* theo khuôn *Xem lại*
của trang QR; code giống hoàn toàn bản thiết kế.

Cách đọc của Claude, chưa phải lời (F-004):

1. *Trang menu* = `/dat-mon`, đặt đơn web (giao tận nơi · đến lấy) qua `POST /online-orders` trong
   `fe/src/app/ban/_components/phieu-khach.tsx`. Hôm nay đặt xong chỉ hiện câu *Đã đặt đơn … · tổng …* tại chỗ, không chuyển
   trang. Lượt gọi QR **không** chuyển sang `/khach/don`: bàn đã có `/ban/[ma]/theo-doi` và thẻ *Bàn đã gọi* (QR-11). *Sửa 2026-12-11 (chủ repo, T-464)*: vẫn không chuyển trang, nhưng `/khach/don` có khối *Gọi tại bàn* hiện các lượt QR của bàn máy vừa gửi, không cần đăng nhập.
2. *Bao giờ tới lượt mình* = con số **còn N lượt trước bạn**, đúng cách nói của trang bàn QR (ADR-153 điểm 3): chỉ để tham
   khảo, **không** hứa vị trí, **không** đoán giờ (shop-facts §6.24: máy không xếp thứ tự bưng thay người). Bản thiết kế
   vì thế không có *dự kiến N phút*. Hợp đồng chưa có số này cho đơn web → DKL-02.
3. **Đơn đang theo dõi** = đơn mới nhất (id lớn nhất) còn chưa xong; không còn đơn nào chưa xong thì là đơn mới nhất. Có từ
   hai đơn chưa xong thì hiện mục *Đơn đang chờ · N* để chọn, như trạng thái *Hai đơn đang chờ* của bản thiết kế.
   *Chưa xong* = trạng thái khác `delivered` · `completed` · `rejected` · `cancelled`.
4. Các luật đang có của màn **giữ nguyên** ([01-khung-fe.md][khung] §2 dòng `/khach/don`): đọc
   `GET /customer-accounts/current/orders`, phân trang bằng `next_before_id`; không phiên (401) thì không chuyển trang mà đọc
   `POST /online-orders/lookup` bằng mã gửi máy giữ (`fe/src/lib/khach/don-tren-may.ts`); lỗi đọc giữ bản cũ kèm mốc và nút
   đọc lại. Lối *Xem tất cả đơn đã đặt* của bản thiết kế là **Xem thêm tại chỗ** bằng `next_before_id` (không có trang
   lịch sử thứ hai); nút *Đơn đã đặt* ở chân khi đơn đã xong cuộn xuống mục *Đơn trước*.
5. **Số bánh · trứng · giò · bát canh** trong mục gập *Xem tổng số bánh, giò, trứng* đếm từ `components` (món) và
   `portions[].components` (combo) của `lines`, nhân `quantity` — đúng cách QR-08 làm (`demGio` ở
   `fe/src/app/ban/_components/dem-thanh-phan.ts`). Đây là **đếm số cái**, không phải tính tiền, nên không cần cửa backend
   mới. `CustomerOrder.lines` là `PriceLine` có `components` (backend đọc qua `don.DocDaTao`). Chú thích đầu bản thiết kế
   lúc `f98f2b9` ghi *"số backend trả"* là chữ cũ — T-440 sửa theo cách đọc này.
6. Mọi số tiền (`line_total_vnd`, `total_vnd`) hiện nguyên, không cộng ([01-khung-fe.md][khung] §6 *Số tiền*). Số minh
   hoạ của bản thiết kế (mã đơn, giờ, 80.000đ, *3 lượt*) **không** chép vào code.
7. Bản thiết kế có **tự đọc lại mỗi 15 giây** khi còn đơn chưa xong (chấm xanh *Tự cập nhật · đọc lại sau N giây*). Hôm
   nay màn chỉ đọc lại lúc mở màn · quay lại cửa sổ · mạng về · Xem thêm. Đổi này là FE, cùng nhịp `/ban/[ma]/theo-doi`;
   DKL-04 sửa dòng §2 cùng bước.
8. Ba chỗ bản thiết kế cần **lời** mà chưa có — **không** tự quyết, để DKL-01 hỏi (xem DKL-01).

**Chung cho mọi bước.** Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, đọc entry và owner liên quan trước khi nhận. Bước
chạm `fe/` nạp skill `fe-nhat-quan` và `ui-ux-dien-thoai`, mở [bản thiết kế][html] ở 390 px bên cạnh trang thật và bật
*Hiện tên các khối* để gọi đúng tên khối. Đụng hợp đồng là ít nhất L2: Claude viết test hồi quy **trước**, Codex làm cho
xanh trong worktree riêng, Claude đọc diff thật và tự chạy `be-check`. Không gộp BE · FE trong một bước. Mỗi bước FE sửa
dòng `/khach/don` của [01-khung-fe.md][khung] §2 **cùng** bước khi hành vi đổi. Test hiện có của màn (các ca `/khach/don`
trong `fe/src/app/khach/khach.test.tsx`) chỉ được sửa ở chỗ bày thay đổi; không được bỏ ca phân trang, đơn trên máy, 401
không chuyển trang hay lỗi đọc giữ bản cũ. DKL-04…DKL-08 cùng chạm `fe/src/components/khach/don.tsx` nên Claude giao
**tuần tự**, không hai phiếu song song.

## Bảng đối chiếu

Đối chiếu ngày **2026-12-10** trên cây chính (nhánh `P4A-01`, nền `f98f2b9`), đọc [hợp đồng][api] (`0.96.0`),
`fe/src/components/khach/don.tsx` (68 dòng), `fe/src/app/ban/_components/phieu-khach.tsx` và dòng §2 của màn.

| Khối của bản thiết kế | API | FE thật | Thiếu gì → bước |
|---|---|---|---|
| Đặt đơn web xong → sang `/khach/don`, báo `BaoDaGui` *Đã gửi đơn cho quán · Giữ trang này để theo dõi…* | `POST /online-orders` trả `TakeawayOrder` (`sales_order_id`) | Ở lại `/dat-mon`, câu *Đã đặt đơn … · tổng …* | → DKL-03 |
| `KhungKhach · tiêu đề + mốc đọc`: *Đơn của bạn*, chấm xanh *Tự cập nhật · đọc lại sau N giây* (xám khi đơn xong / mất mạng), nút biểu tượng *Đọc lại đơn* 44 px | đọc lại cùng khoá | `KhungKhach` tiêu đề *Đơn đã đặt*; không tự đọc lại theo nhịp | → DKL-04 |
| Chọn đơn đang theo dõi; mục `DonKhac` *Đơn đang chờ · N* (dòng chọn được, nền cam nhạt) | `orders` (id DESC, `status`) | Danh sách mọi đơn ngang nhau (`KhoiDon`) | → DKL-04 (chọn) · DKL-07 (mục) |
| `TheLuotCuaBan`: hàng *kênh · Đơn #id* + nhãn trạng thái; ô 88 px (*N · LƯỢT TRƯỚC*, *CHỜ NHẬN*, *ĐÃ RA HẾT*, *XONG*, *TỪ CHỐI*); câu lớn (*Còn N lượt trước bạn*, *Bạn là lượt kế tiếp*, *Quán đang xem đơn của bạn*…); hàng hình người → *Bạn* (≤ 6 hình, *+N*); câu *Chỉ để tham khảo…* | **chưa có** `orders_ahead` trên `CustomerOrder` | Chưa có | BE → DKL-02; FE → DKL-05 |
| `CacBuocDon`: bốn bước *Đã gửi · Quán nhận · Đang làm · Đã giao / Đã lấy*, bước hiện tại `aria-current="step"`; ẩn khi từ chối · huỷ | `status`, `channel_code` | Chữ trạng thái trơn | → DKL-05 |
| `MonDaDat` theo khuôn *Xem lại* của QR: tiêu đề *Món bạn đã đặt*; mục gập cam *Xem tổng số bánh, giò, trứng* (dòng phụ *X bánh cuốn · Y trứng · Z giò*; mở: ba ô số, trứng theo loại, *Canh: N bát*, mỗi dòng quy ra bao nhiêu); dòng `rv-line` (tên, lựa chọn, phần combo `↳`, tiền phải, ô *Số lượng N*); canh gộp một dòng *0đ*; *Tổng* vạch đậm; *Tổng do quán tính khi nhận đơn.* | `lines` (`PriceLine`: `components`, `portions`, `options`, `line_total_vnd`), `total_vnd` | Danh sách `ul` chữ trơn | → DKL-06 |
| `ThongTinDon`: *Mã đơn · Cách nhận · Đặt lúc* (giờ Việt Nam) | `sales_order_id`, `channel_code`, `created_at` | Một dòng chữ | → DKL-07 |
| `DonKhac` *Đơn trước* (dòng: *Đơn #id*, kênh · giờ, tóm tắt món, tiền, nhãn) + *Xem tất cả đơn đã đặt*; chân *Đặt thêm món* · *Đơn đã đặt* khi đơn xong / bị từ chối | `orders`, `next_before_id` | Nút *Xem thêm* | → DKL-07 (cách đọc 4) |
| Báo `DonTrenMay` (chưa đăng nhập) · `LoiDocKhach` (mất mạng, phần thân mờ, *Đọc lại ngay*) · rỗng *Bạn chưa có đơn nào* + *Xem menu* · khung xương lúc tải | `POST /online-orders/lookup` | Có ở dạng chữ trơn | → DKL-08 |
| Token sáng/tối, điều khiển ≥ 44 px, thanh tab khách mục *Đơn đã đặt* | — | `ThanhTabKhach` có | → DKL-08 |

## Thứ tự

`DKL-01` (hỏi chủ repo) → `DKL-02` (BE, sau khi DKL-01 có lời b · c) ‖ `DKL-03` → `DKL-04` → `DKL-05` (chờ DKL-02) →
`DKL-06` → `DKL-07` → `DKL-08` → `DKL-09`. DKL-06 và DKL-07 không cần DKL-02, nên có thể làm trước DKL-05 nếu DKL-02 chậm —
Claude chọn lúc giao. DKL-03 chạm `phieu-khach.tsx` của lane QR: chỉ giao khi không còn bước QR nào đang mở trên file ấy.

## Các bước

<a id="dkl-01"></a>
### DKL-01 — Hỏi chủ repo ba chỗ bản thiết kế cần lời

**Mức** L1 (chỉ ghi lời). **Ai** Claude hỏi, chủ repo trả lời. **Chờ** —.
**Làm** hỏi, ghi câu trả lời vào owner (shop-facts cho luật quán, dòng §2 của màn cho chữ hiện; câu chưa trả lời →
`U-XXX` ở `docs/product/99-unknowns.md`):
(a) Đơn **bị từ chối hay huỷ**: bản thiết kế viết *"Bạn chưa phải trả tiền cho đơn này"*. Đơn web có trả trước không (shop-facts
có trả trước cho đơn giao ngày sau — U-036)? Câu đúng là gì, hay bỏ câu ấy.
(b) **Số lượt trước bạn cho đơn web**: shop-facts §6.24 (*ai tới trước ăn trước*) ghi rõ chỉ áp cho khách **đã ngồi bàn**.
Đơn giao tận nơi và đến lấy có được hiện *Còn N lượt trước bạn* kèm câu *chỉ để tham khảo — … đôi khi ưu tiên khách vội*
không? Nếu có thì đếm những đơn nào (mọi kênh như QR, hay chỉ đơn web)?
(c) **Đơn đặt trước cho ngày khác** (quán nhận trước tối đa một ngày, U-036): trang hiện gì thay cho số lượt — ví dụ
*Đơn cho ngày mai, quán làm từ 06:00* — hay để như đơn chờ nhận.
**Acceptance** ba câu có lời ghi ngày và người, hoặc là `U-XXX` mở; DKL-02 biết đếm gì; chữ của DKL-05 có nguồn.
**Nhận việc**
Claude Code hỏi 2026-12-10; chủ repo trả lời cùng ngày (nguyên văn):
(a) *"hãy nói cảm ơn khách hàng. và thống báo lại cho pos và chủ quản 1 trong 2 sẽ gọi điện để làm việc với với khách."*
(b) *"ai tới trước ăn trước cơ bản là như thế nhưng sẽ có những đơn urgen hoặc khách bận chưa lấy dc ngay hãy làm fundtion
cho 2 trường hợ trên."*
(c) *"ghi lượt đầu tiên và có nhắc về thời gian hoặc có thể khi khách đặt trước nhưng lấy muộn khi khách đến sẽ chuyển đơn
thành urgen và dc ưu tiên làm trước."*
**Chưa xong:** lời mới chưa ghi vào owner. (a) và (b) · (c) mở **việc mới** ngoài lane hiện tại — báo POS/chủ quán gọi lại
khách khi đơn bị từ chối/huỷ; đánh dấu đơn *gấp* (urgent) được làm trước; đơn *khách bận chưa lấy được ngay*; đơn đặt trước
lấy muộn chuyển thành *gấp* khi khách tới — chạm shop-facts §6.24 (*máy không xếp thứ tự thay người*), ADR-153 điểm 3 và
cách đếm `orders_ahead` của DKL-02 ⇒ mức L3, thiết kế + ADR trước code. Phiên sau: ghi lời vào shop-facts (§7.2, tách *lời*
với *suy luận*), mở `U-XXX` cho chỗ lời còn hở, thêm bước vào lane hoặc lane riêng, rồi mới nhận DKL-02.
**Xong 2026-12-10** (Claude): lời vào `master_plan/shop-facts.md` §6.24 *lượt 2026-12-10* (nguyên văn, suy ra tách riêng) và
nhật ký §7; mở **U-135** (đơn gấp), **U-136** (đơn khách bận), **U-137** (báo POS · chủ quán gọi lại) ở
`docs/product/99-unknowns.md`; đơn gấp · khách bận thành **T-442** (L3, `work/backlog.md`), ngoài lane này. Hệ quả cho lane:
(a) chữ của DKL-05 · DKL-08 khi đơn bị từ chối/huỷ là **lời cảm ơn** và câu *quán sẽ gọi điện cho bạn*, bỏ *"Bạn chưa phải trả
tiền"*; (b) DKL-02 đếm **cả đơn web** theo *ai tới trước*, chưa tính dấu gấp; (c) đơn cho ngày khác hiện **lượt đầu tiên** của
ngày ấy kèm lời nhắc giờ.

<a id="dkl-02"></a>
### DKL-02 — `CustomerOrder` trả `orders_ahead`

**Mức** L2 (hợp đồng công khai). **Ai** Claude viết test trước, Codex làm, Claude duyệt. **Chờ** — (DKL-01 xong 2026-12-10; dấu gấp ở T-442 · U-135 tính sau).
**Làm** thêm `orders_ahead` (`integer | null`, ≥ 0) vào `CustomerOrder` — dùng chung cho `GET /customer-accounts/current/orders`
và `POST /online-orders/lookup`. Nghĩa theo ADR-153 điểm 3, mốc là `created_at` **của chính đơn**: đếm đơn **khác**, đã
duyệt, không `cancelled` · `delivering` · `completed`, còn ít nhất một việc trạm `pending` hoặc `made`, `created_at` nhỏ hơn
hẳn mốc, thuộc ngày bán hiện tại; `null` khi đơn chưa được nhận, đã xong việc trạm, hay thuộc ngày khác. Phạm vi kênh theo
lời DKL-01 (b). Dùng lại hàm đếm của gói `tongquan` (ADR-153 điểm 2: một nguồn số liệu), không chép SQL. Ghi ADR mới (chọn
mốc và phạm vi). Hợp đồng, code, test cùng bước (Gate 1g); tăng phiên bản hợp đồng; sinh lại `fe/src/lib/api/schema.ts`;
fixture FE thêm `orders_ahead: null`. Không lộ gì ngoài con số (ADR-153 điểm 5).
**Acceptance** test BE viết trước: hai đơn đã duyệt còn việc trước đơn của khách ⇒ `2`; đơn chưa duyệt ⇒ `null`; đơn đã
ra hết việc ⇒ `null`; đơn ngày trước còn treo không tính; cửa `lookup` trả cùng số; `be-check` và `./scripts/gate.sh` xanh.
**Nhận việc**
Claude Code tự làm 2026-12-10 ở clone chính (nhánh `P4A-01`), chưa có người duyệt độc lập. **Xong 2026-12-10.** Đã làm: câu `LuotTruocDon` ở
`be/internal/tongquan/sql/luot_truoc_don.sql` (mỗi file một câu — Gate 1f), hàm `tongquan.LuotTruocDon` ở
`luot_truoc_don.go`, `khach.Order` thêm `OrdersAhead` và `readOrder` gọi hàm ấy; hợp đồng `0.98.0` + dòng §7 của
`01-hop-dong-api.md`; `schema.ts` sinh lại; fixture `khach.test.tsx` thêm `orders_ahead: null` (15/15 xanh); ADR-157.
Test viết trước: `TestI004_DonWebMangLuotTruocOCaHaiCua` (server, cửa `current/orders` và `lookup` trả cùng số) **xanh**;
`TestI004_LuotTruocDonWebDemDonDaDuyetConViecTruocDon` (tongquan) **xanh** sau khi khối dựng P6 · P7 được bọc
`SET CONSTRAINTS ALL DEFERRED` … `IMMEDIATE` như `testdata/theo_doi.sql` (khoá `order_line_last_component_fkey` là khoá
hoãn; phép đếm không đổi). Gate đỏ QC-13 (chỉ `repository.go` gọi `sqlcgen`) ⇒ phần gọi câu dời vào `repository.go`.
Bằng chứng 2026-12-11: `be-check` 35/35 gói, `db-check` đủ bước, Gate 1g `0.98.0`, QC-13 sạch. `./scripts/gate.sh` còn đỏ
ở ba chỗ **không** thuộc DKL-02: Gate 3 (file `styke/quan-ly-ngay-ui-ux-pro-max.html` ngoài scope), Gate 1b (đường dẫn
TKK-01 · T-442 chưa có file), test `check-fe-rules.test.sh` (sửa dở `scripts/check-fe-rules.sh`).
Còn lại: dấu gấp · khách bận chưa tính (T-442, U-135); FE hiện số ở DKL-05.

<a id="dkl-03"></a>
### DKL-03 — Đặt đơn web xong chuyển sang `/khach/don`

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** —.
**Làm** ở `phieu-khach.tsx`, nhánh `loai === "web"`: sau khi `POST /online-orders` trả ok và `ghiMaTrenMay` đã ghi, invalidate
khoá `["customer-accounts", "current", "orders"]` và khoá `online-orders` · `lookup`, rồi chuyển tới `/khach/don` mang dấu
*vừa đặt* (tham số truy vấn, ví dụ `?vua-dat=<sales_order_id>`). `/khach/don` thấy dấu thì hiện báo `BaoDaGui` (`role="status"`)
*Đã gửi đơn cho quán* · *Giữ trang này để theo dõi. Trang tự cập nhật, bạn không cần tải lại.* và theo dõi đúng đơn ấy.
Mất phản hồi khi gửi vẫn như hôm nay (không chuyển, *Gửi lại* giữ dấu). Nhánh QR không đổi. Sửa dòng `/dat-mon` và
`/khach/don` của §2.
**Acceptance** test: gửi đơn web ok ⇒ chuyển đúng một lần tới `/khach/don?vua-dat=…`; QR không chuyển; mất phản hồi không
chuyển; `/khach/don` có dấu hiện báo và đơn ấy ở thẻ lượt; `fe-check` xanh.
**Nhận việc**
Gemini (`agy`, `gemini-4-hydrogen-high`) thi công theo phiếu Claude, Claude viết test trước và duyệt, worktree `DKL-03`
(nhánh `DKL-03`, nền `P4A-01` `7b882fc`). **Xong 2026-12-17.** Đã làm: `phieu-khach.tsx` — đơn web gửi ok thì invalidate
`customer-accounts`·`current`·`orders` và `online-orders`·`lookup`, rồi `router.push('/khach/don?vua-dat=<id>')` một lần qua
component con `DieuHuong` (tách vì sáu file test cũ render `PhieuKhach` không có app router); câu *Đã đặt đơn …* giữ.
`don.tsx` — tham số `vua-dat` ⇒ báo `BaoDaGui` (`role="status"`, token `--brand-soft`). Ba dòng `01-khung-fe.md`.
*Thẻ lượt* chưa có nên "đơn ấy ở thẻ lượt" hiểu là đơn ấy có trên trang; chọn đơn theo dõi theo dấu là DKL-04.
Bằng chứng: test viết trước `dat-mon/dkl03.test.tsx` (4) · `khach/don-vua-dat.test.tsx` (3) đỏ 3/7 trước code, xanh 7/7
sau; `src/app/dat-mon src/app/khach src/app/ban` 227/227; `./scripts/gate.sh` xanh. Gemini một lượt ~9 phút, không sửa
test, không ra ngoài scope. Phiếu và log: `../lean_wt/_claude_logs/DKL-03/`.

<a id="dkl-04"></a>
### DKL-04 — Đầu trang, tự đọc lại 15 giây và chọn đơn đang theo dõi

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** DKL-03.
**Làm** theo khối `KhungKhach · tiêu đề + mốc đọc`: tiêu đề *Đơn của bạn* (đổi cả `metadata.title`), dòng phụ có chấm
(xanh nhấp nháy khi còn đơn chưa xong, xám khi không / lỗi) và chữ *Tự cập nhật · đọc lại sau N giây* · *Cập nhật lúc HH:MM*
· *Chưa cập nhật được · lúc HH:MM*; nút biểu tượng *Đọc lại đơn* 44 px, `aria-busy` khi đang đọc. Tự đọc lại mỗi 15 giây
**chỉ khi** còn đơn chưa xong (cách đọc 7) — cả nhánh tài khoản lẫn nhánh đơn trên máy; dừng khi tab ẩn theo mặc định
Query. Chọn đơn theo dõi theo cách đọc 3 (dấu *vừa đặt* của DKL-03 thắng). Sửa dòng `/khach/don` §2: nhịp đọc lại, tiêu đề.
**Acceptance** test: có đơn `confirmed` ⇒ đọc lại sau 15 giây (đồng hồ giả); chỉ đơn `completed` ⇒ không đọc lại theo
nhịp; nút đọc lại tắt khi đang đọc; chọn đúng đơn theo cách đọc 3; `fe-check` xanh.
**Nhận việc**
Giao Gemini theo phiếu Claude 2026-12-17; Gemini hết hạn mức tuần giữa lượt (429, chưa sửa file), Codex không chạy được
(tài khoản không có model) ⇒ chủ repo chọn *"Claude tự làm"*. **Claude tự làm, chưa có người duyệt độc lập**, worktree `DKL-04`
(nền `P4A-01` `889dbe2`). **Xong 2026-12-17.** Đã làm: `KhungKhach` thêm prop tuỳ chọn `phu` · `hanhDong` (không truyền thì
khung cũ); `don.tsx` — `chuaXong`, `donTheoDoi` (cách đọc 3), `DongPhu` (chấm + ba câu, đếm lùi theo `dataUpdatedAt`),
nút *Đọc lại đơn* 44 px `aria-busy`, `refetchInterval` 15 giây chỉ khi còn đơn chưa xong cho cả query tài khoản lẫn
`lookup` (query `lookup` nâng lên `DonKhach`, khoá giữ); đơn đang theo dõi mang `aria-current="true"`, thứ tự backend giữ;
tiêu đề và `metadata` *Đơn của bạn*; hai dòng `01-khung-fe.md`. Bằng chứng: test viết trước `khach/dkl04.test.tsx` đỏ 9/10
trước code, xanh 10/10 sau; `src/app/khach src/components/khach src/app/ban src/app/dat-mon` 312/312; `./scripts/gate.sh`
xanh (lần đầu đỏ ở lint — setState trong effect, `Date.now()` lúc render — đã sửa).

<a id="dkl-05"></a>
### DKL-05 — Thẻ lượt của bạn và bốn bước

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** DKL-02, DKL-04; chữ theo lời DKL-01.
**Làm** khối `TheLuotCuaBan` đúng bản thiết kế: hàng đầu *kênh · Đơn #id* + nhãn trạng thái (chữ + biểu tượng, bảng chữ
`trangThai` đang có); ô 88 px và câu theo sáu ca của bản thiết kế (chờ nhận · còn N · lượt kế tiếp · đã ra hết · xong ·
từ chối/huỷ), ca chọn theo `status` + `orders_ahead`; hàng hình người tối đa 6 hình rồi *+N*, `aria-hidden` (câu lớn đã nói
số); câu *Chỉ để tham khảo — …* chỉ khi có số; thẻ `aria-live="polite"`. Khối `CacBuocDon`: bốn bước, bước cuối *Đã giao*
hay *Đã lấy* theo kênh, `aria-current="step"`, ẩn khi từ chối · huỷ.
**Acceptance** test mỗi ca: `confirmed` + `orders_ahead: 3` ⇒ *Còn 3 lượt trước bạn* + câu tham khảo; `0` ⇒ *Bạn là lượt
kế tiếp*; `pending_confirmation` ⇒ *Quán đang xem đơn của bạn*, không câu tham khảo; `delivered` ⇒ *Đơn đã giao tới bạn*,
không bước nào `aria-current`; `rejected` ⇒ không có bốn bước; 8 lượt ⇒ 6 hình + *+2*; `fe-check` xanh.
**Nhận việc**
**Claude tự làm, chưa có người duyệt độc lập** (Gemini hết hạn mức tuần, Codex không chạy được; chủ repo chọn 2026-12-17),
worktree `DKL-05` (nền `P4A-01` `6ddda4ec`). **Xong 2026-12-17.** Đã làm: `fe/src/components/khach/the-luot.tsx` —
`TheLuotCuaBan` (sáu ca của bản thiết kế + ca *Quán đã nhận đơn* cho `confirmed` + `orders_ahead` null, `HangLuot`, câu tham
khảo) và `CacBuocDon`; `trangThai` · `tenKenh` dời sang file ấy (thêm `new`, `delivering`); `don.tsx` hiện thẻ cho đơn đang
theo dõi, dưới *Gọi tại bàn* (giữ luật T-464 *trên cùng*); dòng §1 của `01-khung-fe.md` ghi rõ câu từ chối/huỷ là chữ Claude
viết theo lời DKL-01 (a) và hai ca Claude chọn. Hai test cũ đếm mọi `region` sửa thành lọc `Đơn \d+` (thẻ mới là một
`region`). Bằng chứng: test viết trước `khach/dkl05.test.tsx` đỏ 10/10 trước code, xanh 10/10 sau;
`src/app/khach src/components/khach src/app/ban src/app/dat-mon` 322/322; `./scripts/gate.sh` xanh. Còn lại: lượt đầu tiên
+ nhắc giờ cho đơn ngày khác (DKL-01 c) cần giờ hẹn trên `CustomerOrder` — chưa có bước; thẻ lượt và danh sách còn lặp đơn
đang theo dõi tới DKL-06 · DKL-07.

<a id="dkl-06"></a>
### DKL-06 — *Món bạn đã đặt* theo khuôn *Xem lại* của QR

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** DKL-04.
**Làm** khối `MonDaDat` đúng bản thiết kế và cùng khuôn *Xem lại* trang QR: mục gập `<details>` đóng sẵn (nền cam nhạt, ô
biểu tượng cam, dòng phụ *X bánh cuốn · Y trứng · Z giò*; mở ra ba ô số, *Trứng: … chín · … tái · … vàng*, *Canh: N bát*,
mỗi dòng quy ra bao nhiêu), đếm bằng `demGio` (cách đọc 5). `demGio` nay dùng ở hai route (`/ban/[ma]` và `/khach/don`) ⇒
**nâng** `dem-thanh-phan.ts` lên tầng dùng chung theo [01-khung-fe.md][khung] §4 *Ba tầng và chiều import*, có dòng §4,
sửa import của QR — không chép bản thứ hai. Mục gập và dòng món dùng **cùng** component/CSS với *Xem lại* của QR nếu tách
được mà không đổi giao diện QR; không được thì ghi lý do ở dòng §2. Dòng món: tên, lựa chọn nối ` · `, phần combo `↳`,
`line_total_vnd` bên phải, ô *Số lượng N* chỉ xem (không nút); dòng *Canh bánh cuốn* gộp mọi dòng canh, chữ *N ít rau ·
…* theo lựa chọn, tiền `0đ`; dòng *Tổng* vạch đậm `total_vnd`; câu *Tổng do quán tính khi nhận đơn.*
**Acceptance** test: đơn 2 *Suất trứng tái* + 1 *Combo Đầy đủ chín* + 2 canh (dữ liệu giả theo hình `PriceLine`) ⇒ dòng phụ
và ô số đúng theo `components`; mục đóng tới khi bấm; canh một dòng; tổng là `total_vnd` nguyên; ca QR-08 của trang QR vẫn
xanh sau khi nâng; `fe-check` xanh.
**Nhận việc**
**Claude tự làm, chưa có người duyệt độc lập** (Gemini hết hạn mức tuần, Codex không chạy được; chủ repo chọn 2026-12-17),
worktree `DKL-06` (nền `P4A-01` `e2d3c7fd`). **Xong 2026-12-17.** Đã làm: `dem-thanh-phan.ts` nâng lên
`fe/src/components/shared/` (tầng 2, dòng §4 mới) kèm `tomTatDem` thay `tachDem` cục bộ của `PhieuKhach`; ba import của
`/ban/[ma]` sửa. `fe/src/components/khach/mon-da-dat.tsx` — `MonDaDat` (mục gập, dòng món chỉ xem, phần combo `↳` bằng
`::before`, canh gộp khi mọi dòng canh 0đ, *Tổng* `total_vnd`) đặt dưới thẻ lượt. Không dùng chung CSS `.xem-lai__*`: lớp
gốc `.khach-menu` đặt lại biến chung `--card` · `--muted` · `--accent` — lý do ghi ở dòng §1 của `/khach/don` trong `01-khung-fe.md`.
Bằng chứng: test viết trước `khach/dkl06.test.tsx` đỏ 4/4 trước code, xanh 4/4 sau; ca QR-08 và mọi test
`src/app/khach src/components/khach src/app/ban src/app/dat-mon` 326/326; typecheck, lint, `./scripts/gate.sh` xanh.

<a id="dkl-07"></a>
### DKL-07 — Thông tin đơn, Đơn đang chờ, Đơn trước

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** DKL-06.
**Làm** `ThongTinDon` ba hàng biểu tượng *Mã đơn · Cách nhận · Đặt lúc* (giờ Việt Nam, *HH:MM · hôm nay* khi cùng ngày bán
backend, ngày đủ khi khác — theo [01-khung-fe.md][khung] §2 *Ngày bán không suy từ đồng hồ máy*). `DonKhac`: *Đơn đang
chờ · N* khi có ≥ 2 đơn chưa xong (dòng là nút chọn, `aria-pressed`, nền cam nhạt; chọn thì cuộn lên đầu và báo
`role="status"`); *Đơn trước* là các đơn còn lại (dòng: *Đơn #id*, kênh · giờ, tóm tắt *N × món* cắt một dòng, tiền, nhãn);
lối *Xem tất cả đơn đã đặt* tải trang sau tại chỗ (cách đọc 4), ẩn khi `next_before_id` null. Chân *Đặt thêm món* (→
`/dat-mon`) · *Đơn đã đặt* (cuộn tới *Đơn trước*) khi đơn đang theo dõi đã xong hoặc bị từ chối.
**Acceptance** test: hai đơn chưa xong ⇒ có mục *Đơn đang chờ · 2*, chọn đơn thứ hai thì thẻ lượt đổi; *Xem tất cả* gửi
`before_id`; chân hiện đúng ca; `fe-check` xanh.
**Nhận việc**
**Claude tự làm, chưa có người duyệt độc lập** (Gemini hết hạn mức tuần, Codex không chạy được; chủ repo chọn 2026-12-17),
worktree `DKL-07` (nền `P4A-01` `34f7c46f`). **Xong 2026-12-17.** Đã làm: `fe/src/components/khach/don-khac.tsx` —
`ThongTinDon`, `DonKhac` (*Đơn đang chờ · N* chọn được, *Đơn trước*, *Xem tất cả đơn đã đặt*), `ChanDon`; `don.tsx` bỏ
`KhoiDon`, đơn đang theo dõi thành một khối `section` *Đơn {id}* (`aria-current`) gồm thẻ lượt · món · thông tin · chân;
`donTheoDoi` nhận đơn khách vừa chọn (thắng dấu `vua-dat`); `NhanTrangThai` xuất từ `the-luot.tsx`. Hai chỗ Claude chọn,
ghi ở dòng §1: *Đặt lúc* luôn ghi ngày (không *hôm nay* — không có ngày bán backend), dòng *Đơn trước* bấm thì đưa đơn lên
khối theo dõi. Ba test cũ sửa ở chỗ bày (ca phân trang · đơn trên máy · thứ tự backend giữ nguyên ý). Bằng chứng: test
viết trước `khach/dkl07.test.tsx` đỏ 6/7 trước code, xanh 7/7 sau; `src/app/khach src/components/khach src/app/ban
src/app/dat-mon` 333/333; `./scripts/gate.sh` xanh.

<a id="dkl-08"></a>
### DKL-08 — Trạng thái, sáng/tối và đơn trên máy

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** DKL-05 · DKL-07.
**Làm** rà đủ mười một trạng thái của bản thiết kế ở sáng và tối: báo `DonTrenMay` (*Đơn đặt trên máy này* + nút *Đăng
nhập*, không mục *Đơn trước*); `LoiDocKhach` (*Mất kết nối — số dưới đây có thể đã cũ*, mốc, *Đọc lại ngay*, phần thân mờ,
giữ bản cũ); rỗng (biểu tượng bát, *Bạn chưa có đơn nào*, *Xem menu*); khung xương lúc tải lần đầu. Mọi màu qua token
`globals.css`; điều khiển ≥ 44 px; `prefers-reduced-motion` tắt nhấp nháy chấm và chuyển động mục gập.
**Acceptance** bảng trạng thái → ca test hoặc ảnh chụp; ca cũ của `khach.test.tsx` (đơn trên máy, 401, lỗi đọc) vẫn xanh;
`./scripts/check-fe-rules.sh` xanh.
**Nhận việc**
**Claude tự làm, chưa có người duyệt độc lập** (Codex hết hạn mức; chủ repo giao thẳng 2026-12-20), worktree `DKL-08` (nền
`P4A-01` `c41befd0`). **Xong 2026-12-20.** Đã làm trong `fe/src/components/khach/don.tsx`: `DonTrenMay` thành khối báo
*Đơn đặt trên máy này* + nút *Đăng nhập* 44 px, đơn trên máy không còn mục *Đơn trước*; `LoiDocDon` (`role="alert"`, màu
`destructive`) thay `LoiDocKhach` ở màn này — *Mất kết nối — …* khi mất mạng, *Chưa đọc lại được — …* kèm chữ theo mã khi
lỗi khác, *Chưa đọc được đơn* khi chưa có bản, mốc đọc, nút *Đọc lại ngay*, phần thân mờ giữ bản cũ; `DonRong` (bát, *Bạn
chưa có đơn nào*, *Xem menu*) cho cả tài khoản lẫn máy; `KhungXuong` lúc tải lần đầu; `BaoDaGui` đổi sang màu `success`.
Ba chỗ Claude chọn, ghi ở dòng §2: khối *đơn trên máy* nền `muted` (repo chưa có token *info*); lỗi không phải mất mạng
không nói *Mất kết nối*; lỗi ngay lần đầu có đầu báo riêng. `LoiDocKhach` ở `khung.tsx` giữ nguyên cho màn khác. Bằng
chứng: test viết trước `khach/dkl08.test.tsx` đỏ 8/8 trước code, xanh 8/8 sau; bốn ca cũ của `khach.test.tsx` chỉ sửa chữ
(đơn trên máy, 401 không mã, cửa tra lỗi, phiên bàn đóng); `src/app/khach src/components/khach src/app/ban src/app/dat-mon`
341/341; `check-fe-rules` xanh. Chưa chụp ảnh 390 px sáng/tối — để DKL-09 nghiệm thu.

<a id="dkl-09"></a>
### DKL-09 — Nghiệm thu: so trang thật với bản thiết kế

**Mức** L1. **Ai** Claude. **Chờ** DKL-08.
**Làm** chạy dev với dữ liệu mồi (khách có một đơn đã duyệt còn hai đơn khác trước, một đơn cũ đã xong, một đơn chờ nhận),
chụp `/khach/don` và [bản thiết kế][html] ở 390 px sáng/tối cùng trạng thái, đặt cạnh nhau từng khối của bảng đối chiếu; rà
checklist `fe-nhat-quan` toàn trang; đo `scrollWidth` = 390. Lệch thì mở bước sửa hoặc ghi lý do ở dòng §2.
**Acceptance** bảng khối → *khớp* / *lệch có lý do* / *bước sửa*, kèm đường dẫn ảnh; không khối nào bỏ trống.
**Nhận việc** 2026-12-21 — Claude Code, worktree `../lean_wt/DKL-09` (nhánh `DKL-09`, nền `P4A-01` `2c94b3e0`). Người duyệt:
chưa có người duyệt độc lập. **Xong 2026-12-21.**

Cách chụp: trang thật chạy dev (`fe/` của nền trên, cổng 3000), mọi lời gọi `/api/**` bị chặn trong trình duyệt và trả dữ
liệu mồi theo từng trạng thái (đơn #1052 giao tận nơi 80.000đ gồm suất trứng tái × 2, combo đầy đủ chín, canh × 2; đơn #1053
đến lấy chờ nhận; ba đơn cũ đã xong) — không chạm backend; bản thiết kế chọn đúng trạng thái trên ô *Trạng thái*. 390 × 844,
sáng và tối, đủ mười một trạng thái: 44 ảnh `that-*`/`mau-*` và 22 ảnh ghép cạnh nhau `canh/<trạng thái>-<sáng|tối>.png` ở
`../lean_wt/_claude_logs/DKL-09/` (ngoài repo), script `chup.js`, số đo `do.json`: cả 22 lần chụp trang thật
`scrollWidth` = 390, không điều khiển nào dưới 44 px (nút, liên kết, `summary`, thanh tab), không `pageerror`, không lời gọi
nào thiếu dữ liệu giả.

| Khối của bản thiết kế | Kết quả | Ghi chú |
|---|---|---|
| `KhungKhach` tiêu đề + mốc đọc + nút *Đọc lại đơn* | **bước sửa → DKL-10** | chữ, chấm, nút khớp; nhưng trang thật bọc **cả trang** trong một thẻ viền (`KhungKhach` mặc định `vien`), bản thiết kế là thanh đầu phẳng có vạch dưới, từng khối là thẻ riêng |
| `BaoDaGui` | khớp | màu `success` |
| `TheLuotCuaBan` (sáu ca) | khớp · lệch có lý do | câu từ chối/huỷ theo lời DKL-01 (a) đã ghi §2; nhãn *Đã xác nhận* · *Đang làm* nền trung tính thay xanh *info* — repo chưa có token *info*, cùng lý do với `DonTrenMay` (ghi thêm vào §2 ở bước này) |
| `CacBuocDon` | khớp | ẩn khi từ chối |
| `MonDaDat` | **bước sửa → DKL-10** | dòng món, canh gộp, Tổng, câu cuối khớp; lệch: khối không phải thẻ riêng; ô *Số lượng N* là chữ trơn thay ô viền; tiêu đề mục gập cỡ nhỏ màu chữ thường thay chữ lớn màu nhấn, viền mục gập nhạt hơn |
| `ThongTinDon` | khớp · lệch có lý do | *Đặt lúc* ghi ngày đủ thay *hôm nay* — đã ghi §2 (DKL-07) |
| `DonKhac` *Đơn đang chờ · N* | khớp · lệch có lý do · **bước sửa → DKL-10** | đơn theo dõi mặc định là #1053 (mới nhất chưa xong, luật §2 DKL-04), bản thiết kế để #1052 — lệch có lý do; kiểu dòng → DKL-10 |
| `DonKhac` *Đơn trước* + *Xem tất cả* | lệch có lý do · **bước sửa → DKL-10** | *Xem tất cả* chỉ hiện khi còn trang (`next_before_id`), đã ghi §2 (DKL-07); lệch chưa có lý do: mỗi dòng là thẻ rời thay **một** thẻ chia vạch, tiêu đề mục chữ thường đậm thay chữ hoa nhỏ màu phụ, nhãn trạng thái nền đặc thay nền nhạt, dòng phụ *giờ · ngày* thay *ngày giờ* |
| Chân *Đặt thêm món* · *Đơn đã đặt* | khớp | |
| `DonTrenMay` | khớp · lệch có lý do | nền `muted` thay xanh *info*, đã ghi §2 (DKL-08); không mục *Đơn trước* |
| `LoiDocKhach` (giữ bản cũ) | khớp | khối `role="alert"`, mốc, *Đọc lại ngay*, thân mờ |
| Rỗng | khớp | |
| Khung xương | khớp | |
| Token sáng/tối | lệch có lý do | nền tối của trang thật là xám trung tính theo token `globals.css`, bản thiết kế xanh than — token của repo thắng bản thử (ADR-102 điểm 5); ghi thêm vào §2 |
| Thanh tab khách | lệch có lý do | `ThanhTabKhach` chung có thêm mục *Chat* (chỉ khi chat bật — sửa 2026-12-21 ở DKL-10) và nút đổi sáng/tối nổi — khung chung của mọi trang khách, không riêng màn này; ghi thêm vào §2 |

Checklist `fe-nhat-quan` toàn trang: L1 khoá đọc theo tên cửa (`customer-accounts`·`current`·`orders`, `online-orders`·
`lookup`) — đạt; L2 chữ lỗi qua `loiTaiKhoan` — đạt; L3 tiền chỉ định dạng `line_total_vnd`/`total_vnd`, số bánh là đếm số
cái — đạt; L4 · L5 màn chỉ đọc — không áp dụng; L6 khung xương / nút quay khi đọc lại — đạt; L7 giữ bản cũ, mốc, đọc lại —
đạt (ảnh `loi`); L8 giờ `Asia/Ho_Chi_Minh` — đạt; L9 401 không chuyển trang — đạt (ảnh `may`); L10 lớp `call` + type sinh —
đạt; U1 tầng component đúng (`dem-thanh-phan.ts` ở tầng 2) — đạt; U2 không bộ UI ngoài — đạt; U3 không CSS riêng — không áp
dụng; U4 không mã màu viết thẳng, sáng/tối đã xem — đạt; U5 bốn trạng thái đọc — đạt; U6 `aria-current`, `role=status/alert`,
nhãn nút — đạt; U7 `ThanhTabKhach` mục *Đơn đã đặt* — đạt; U8 `scrollWidth` 390 — đạt; U9 dành cho chủ quán — không áp dụng.

<a id="dkl-10"></a>
### DKL-10 — Khung trang, thẻ *Món bạn đã đặt* và danh sách đơn theo bản thiết kế (từ nghiệm thu DKL-09)

**Mức** L1 (chỉ `fe/`, không đổi hợp đồng). **Ai** Claude. **Chờ** DKL-09. Mở 2026-12-21 ở DKL-09.
**Làm** bốn chỗ *bước sửa* của bảng DKL-09: (1) `/khach/don` bỏ thẻ viền bao cả trang — đầu trang phẳng, từng khối là thẻ
riêng như bản thiết kế (chỉ màn này; `KhungKhach` giữ mặc định cho màn khác); (2) `MonDaDat` thành thẻ riêng, ô *Số lượng N*
có viền, tiêu đề mục gập cỡ 16 px màu nhấn, viền mục gập màu nhấn nhạt; (3) `DonKhac`: mỗi mục (*Đơn đang chờ · N*, *Đơn
trước*) là **một** thẻ chia vạch, tiêu đề mục chữ hoa nhỏ màu phụ, dòng đang theo dõi nền nhấn nhạt; nhãn trạng thái của
dòng nền nhạt như thẻ lượt; dòng phụ *kênh · ngày giờ*. Không đổi dữ liệu, thứ tự, nhãn truy cập hay luật đọc.
**Acceptance** test cũ của màn (`khach.test.tsx`, `dkl0*.test.tsx`, `don-vua-dat.test.tsx`) xanh, chỉ sửa ở chỗ bày đổi;
chụp lại 22 ảnh như DKL-09, `scrollWidth` 390, không điều khiển dưới 44 px; `check-fe-rules` xanh; gate xanh.
**Nhận việc** 2026-12-21 — Claude Code, worktree `../lean_wt/DKL-09` (nhánh `DKL-10`, nền commit DKL-09). Người duyệt: chưa có
người duyệt độc lập. **Xong 2026-12-21.** Sửa `don.tsx` (`vien={false}`), `mon-da-dat.tsx` (thẻ, ô *Số lượng*, mục gập),
`don-khac.tsx` (một thẻ chia vạch mỗi mục, tiêu đề, dòng phụ *ngày giờ*), `the-luot.tsx` (nhãn xong nền nhạt — dùng chung
cho thẻ lượt và dòng đơn). Không đổi dữ liệu, thứ tự, nhãn truy cập hay luật đọc; không test cũ nào phải sửa.

| Acceptance | Bằng chứng |
|---|---|
| Bốn chỗ *bước sửa* của DKL-09 | test viết trước `fe/src/app/khach/dkl10.test.tsx` đỏ 2/2 trước code, xanh 2/2 sau |
| Test cũ của màn xanh, không sửa | `npx vitest run src/app/khach src/components/khach src/app/ban src/app/dat-mon` 343/343 (341 cũ + 2 mới) |
| 22 ảnh 390 px sáng/tối, `scrollWidth` 390, không điều khiển dưới 44 px | `../lean_wt/_claude_logs/DKL-10/` (`canh/*.png`, `do.json`: 22/22 đạt, không `pageerror`) |
| `check-fe-rules` · gate | `./scripts/gate.sh` |

[↑ đầu file](#top)

[html]: ../../docs/product/4-fe/thiet_ke/styke/don-khach-luot-ui-ux-pro-max.html
[html-cu]: ../../docs/product/4-fe/thiet_ke/styke/don-khach-ui-ux-pro-max.html
[khung]: ../../docs/product/4-fe/01-khung-fe.md
[api]: ../../docs/product/3-be/openapi.yaml
