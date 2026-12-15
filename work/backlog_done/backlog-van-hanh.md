<a id="top"></a>
# Sổ mô tả — trang Vận hành `/chu-quan/van-hanh` theo bản thử ui-ux-pro-max (`VH-01`…`VH-24`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ; sổ này không giữ trạng thái. Mở **2026-12-09 bởi T-429**.
Lane **VH**. Mỗi entry là mô tả để giao bước, không phải lời cho phép làm ngay; **Nhận việc** để trống tới lúc nhận.

**Lời chủ repo 2026-12-09 (nguyên văn):** *"chốt ý tưởng trên hãy taọ backlog để chuyển thành code trên
http://localhost:3000/chu-quan/van-hanh. tên file là backlog-van-hanh.md"* và, cùng lượt, *"hãy đảm bảo code dc rèlect
đúng dung thiết kế trên"* — bản thiết kế là [van-hanh-ui-ux-pro-max.html][html] ở commit `78bbb65`. Đích của lane: trang
thật `/chu-quan/van-hanh` **giống bản thiết kế từng khối**, ở 390 px, sáng và tối, cả ba công tắc trạng thái của bản
thiết kế (*Khoảng mù nhận đơn*, *Mất kết nối*, *Người chỉ được xem*); khác chỗ nào thì chỗ ấy phải có lý do ghi ở dòng
`/chu-quan/van-hanh` của [01-khung-fe.md][khung] §2.

## Lời đã có và cách đọc

*Chốt ý tưởng* = chủ repo nhận bố cục của bản thiết kế: dải bốn thẻ số và thanh nhảy dính ở đầu; năm khối theo thứ tự
**Tổng thiếu → Cộng thử ghép đơn → Bàn đang phục vụ → Sơ đồ bàn → Lịch sử phục vụ** (commit `78bbb65` *"Tổng thiếu lên
trước"* — chú thích đầu file và dòng chân nói ngược lại là chữ cũ, T-429 sửa); bảng thành thẻ; hộp thoại thành ngăn đáy;
nút *Hiện món đã đặt* ở từng bàn (commit `3df8130`, `e5b3291`); khối so sánh *Trước khi cộng · Thêm · Sau khi cộng*.

Cách đọc của Claude, chưa phải lời (F-004):

1. Các luật đang có của màn **giữ nguyên** ([01-khung-fe.md][khung] §2 dòng `/chu-quan/van-hanh`): nguồn đọc
   `GET /service-board`, `GET /counter/queue` (kéo 20 giây), `GET /counter/events`, `GET /production-board` lúc mở ngăn
   đem ra; quyền ghi qua lớp `quay_hoac_chu_quan`; Tổng thiếu có cột Giò, không cột Canh, không cột Khác (T-318, T-326);
   Bàn đang phục vụ giữ cột Canh và cột Khác khi có (T-318); hàng chờ vẫn dùng được khi bảng phục vụ lỗi (T-334); khoảng mù
   chỉ khép khi bấm *Mở lại nhận đơn*; bảng bàn không kéo; sau ghi chỉ đọc lại.
2. Báo *Quán đang tạm dừng nhận đơn từ …* (`paused_since`) **không** có trong bản thiết kế nhưng là luật đang có → giữ,
   bày cùng kiểu với báo khoảng mù.
3. Đổi so với T-314/T-316: Tổng thiếu **mặc định** nay là năm ô số, dòng món gốc nằm sau nút *Hiện món đã đặt* (đóng sẵn).
   Đây là phần chủ repo vừa chốt; VH-06 sửa dòng §2 cho khớp.
4. Số minh hoạ (số cái, tiền, giờ, tên người, *trên 15 bàn*) **không** được chép vào code. *Còn thiếu*, *đã ra*, *đặt*
   là `missing` · `served` · `ordered` backend trả; màn chỉ **cộng đếm** các số ấy theo cột — không phải tính tiền. Mọi số
   tiền (`order_total_vnd`, `served_amount_vnd`, `total_vnd`) hiện nguyên, không cộng ([01-khung-fe.md][khung] §6
   *Số tiền*). Tổng bàn của Sơ đồ là số phần tử `sessions[].tables` + `empty_tables`.
5. Cộng thử chỉ trên màn, không ghi gì; khối so sánh dùng cùng phép cộng đếm với thẻ *Tổng còn thiếu*.
6. Ngăn đáy vẫn là `Dialog` shadcn (focus vào, giữ Tab, `Esc` đóng, trả focus về nút mở), chỉ đổi cách bày dưới `sm`.
   YEUTHICH-06 và QR-06 · QR-07 cũng dựng ngăn đáy: tới lượt VH-07, nếu đã có hai bản riêng thì nâng thành một component
   tầng 2 có dòng §4, không chép bản thứ ba ([01-khung-fe.md][khung] §4 *Ba tầng và chiều import*).
7. Ba chỗ bản thiết kế cần dữ liệu hoặc lời mà chưa có — **không** tự quyết, để VH-01 hỏi chủ repo: dòng *Khách gọi · lúc
   HH:MM* (hợp đồng chưa có mốc gọi của phiên), số liên hệ che dạng `09•• ••• 812`, và thẻ *Bánh còn thiếu* đếm những cột nào.

**Chung cho mọi bước.** Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, đọc entry và owner liên quan trước khi nhận. Bước
chạm `fe/` nạp skill `fe-nhat-quan` và `ui-ux-dien-thoai`, mở [bản thiết kế][html] ở 390 px bên cạnh trang thật và bật
*Hiện tên các khối* để gọi đúng tên khối. Đụng hợp đồng là ít nhất L2: Claude viết test hồi quy **trước**, Codex làm cho
xanh trong worktree riêng, Claude đọc diff thật và tự chạy `be-check`. Không gộp BE · FE trong một bước. Mỗi bước FE sửa
dòng `/chu-quan/van-hanh` của [01-khung-fe.md][khung] §2 **cùng** bước khi hành vi đổi. Test hiện có của màn
(`fe/src/app/chu-quan/van-hanh/van-hanh.test.tsx`, `dem-ra.test.tsx`) chỉ được sửa ở chỗ bày thay đổi (bảng → thẻ, hộp →
ngăn); không được bỏ ca quyền chỉ xem, gửi trùng, mất phản hồi, đọc lại sau ghi, khoảng mù, tạm dừng hay hàng chờ khi bảng
lỗi. Mọi bước FE chạm `fe/src/app/chu-quan/_components/van-hanh.tsx` nên Claude giao **tuần tự**, không hai phiếu song song.

## Bảng đối chiếu

Đối chiếu ngày **2026-12-09** trên cây chính (nhánh `P4A-01`, nền `e78c848`), đọc [hợp đồng][api] (`0.92.0`),
`fe/src/app/chu-quan/_components/van-hanh.tsx` và dòng §2 của màn.

| Khối của bản thiết kế | API | FE thật | Thiếu gì → bước |
|---|---|---|---|
| `DauTrang`: *Vận hành*, *Ngày bán … · đọc lúc …*, chấm *Đang nhận tín hiệu* / *Đang nối lại…*, nút biểu tượng *Đọc lại tình hình bàn* 44 px | `sale_date`, `read_at`; trạng thái luồng ở `TinHieuProvider` | Tiêu đề + dòng chữ trơn, nút chữ *Đọc lại*; chưa hiện trạng thái luồng | → VH-03 |
| Báo *Mất kết nối* và báo *Quán đang không thấy đơn từ …* + *Mở lại nhận đơn* ở **đầu trang** | `blind_since`, `POST /shop-blind/reopening` | `BaoMatKetNoi` có; báo khoảng mù nằm trong Cộng thử | Dời lên đầu, bày `Alert` → VH-03 |
| Token màu | — | Trang tự khai `--vh-*` mã màu viết thẳng trong `<style>` | Bỏ, dùng token `globals.css` → VH-03 |
| `TheSo`: bốn thẻ *Đơn chờ duyệt* (nhấn) · *Bánh còn thiếu* · *Bàn đang phục vụ · trên N bàn* · *Bàn sắp phục vụ*, mỗi thẻ là liên kết tới khối | `counter/queue.orders`, `sessions[].service_group`, `items[].missing`, `empty_tables` | Chưa có | → VH-04 (cột của *Bánh còn thiếu* chờ VH-01) |
| Thanh nhảy dính *Tổng thiếu · Cộng thử (số đơn) · Đang phục vụ · Sơ đồ · Lịch sử*, `aria-current` theo khối đang xem | — | Chưa có | → VH-04 |
| `BangThieuTheoBan`: thẻ *Tổng còn thiếu* (dòng *Khách đặt · đã ra · còn thiếu*, năm ô Thịt · Mộc nhĩ · Trứng · Chay · Giò, số lớn còn thiếu + *đặt N* nhỏ); thẻ mỗi bàn đang phục vụ có *✓ Đủ món* hoặc nút *Báo đem ra* / *Xong*, dòng tiền đơn · bánh đã ra | `items` (`ordered`, `served`, `missing`), `order_total_vnd`, `served_amount_vnd` | Bảng `Table` một hàng mỗi bàn, nút biểu tượng chuyển *Chi tiết đem ra* | Bảng → thẻ năm ô → VH-05 |
| Thẻ *Cộng thử* của bàn sắp phục vụ đã tick, số `+N` cộng vào ô Tổng còn thiếu | `items[].ordered` của phiên `waiting` | Có phép cộng thử, bày trong bảng | → VH-05 |
| *Hiện món đã đặt* mỗi bàn: *Khách gọi · lúc HH:MM* (dòng gốc theo suất, lựa chọn, *gồm …*), *Tách theo thành phần* (đặt · đã ra · còn, nhãn *◆ Còn N* / *✓ Đủ*, trứng theo loại), *Đã đem ra* (giờ · số · tên · người · lần N) | `lines` (`PriceLine`, `portions`), `items[].options`, `serve_history`; **không** có mốc gọi của phiên | Dòng món gọn hiện sẵn (T-316) | Mốc *lúc* → VH-01 · VH-02; khối → VH-06 |
| Ngăn đáy *Đem ra*: tiêu đề *Bàn · Cột: đã đem ra mấy?*, nút số 0…số đã làm (*0 · Đóng*), câu *Còn N cái chưa làm xong*, chọn số thì câu *Còn thiếu sẽ từ A xuống B*, *Huỷ* · *Xác nhận đem ra* | `GET /production-board`, `POST /served-marks` | `HopDemRa` là `Dialog` giữa màn | Bày ngăn đáy → VH-07 |
| `CongThuGhepDon` · đơn chờ: thẻ có biểu tượng kênh (QR · giao · đến lấy), *◆ Chờ duyệt*, *Nhận lúc*, *Số liên hệ*, dòng món, *Tổng đơn*, hai nút *Từ chối* · *Duyệt đơn*; ngăn đáy *Từ chối đơn* | `counter/queue.orders`, `/approval`, `/rejection` | Thẻ chữ trơn, `Dialog` từ chối | → VH-08 (che số chờ VH-01); ngăn → VH-07 |
| *Bàn sắp phục vụ*: ô tick dạng thẻ (*Bàn · tiền*, dòng gọn), *Đã chọn N bàn* · *Bỏ chọn hết*; khối so sánh *Trước khi cộng · Thêm B7 + B8 · Sau khi cộng* có cột *Cộng* và câu *Tổng thiếu từ A lên B* (`role="status"`) | phiên `waiting` | Checkbox + chữ; chưa có khối so sánh | → VH-08 |
| `KhoiBanDangPhucVu`: mỗi bàn một mục gập (*thiếu N* / *đủ món*), lưới *Đặt · Đã ra · Còn thiếu · Tiền đơn · Tiền bánh đã ra*, ô cột *đặt / đã ra* | `sessions` `serving` | Mục *Hiện* từng bàn + bảng *Bảng đầy đủ* | → VH-09 |
| `SoDoBan`: mục gập *Sơ đồ bàn · N bàn*, ô bàn có số + hình (● ◆ ◌ ○) + chữ, chú giải | `sessions`, `empty_tables` | Lưới ô có chữ, nút *Hiện* | → VH-09 |
| `LichSuDemRa`: hai mục gập *Lịch sử đem ra · N lần* (giờ, bàn · món, người · lần N, *N cái*) và *Lịch sử theo bàn* | `serve_history` | Hai bảng sau nút *Hiện* | → VH-09 |
| Ba trạng thái + sáng/tối + toast `role="status"` | Có | Có (chữ trơn) | Bày theo bản thiết kế → VH-10 |

## Thứ tự

`VH-01` (hỏi chủ repo) → `VH-02` (chỉ khi chủ repo chọn thêm mốc gọi) ‖ `VH-03` → `VH-04` → `VH-05` → `VH-06` (phần
*lúc HH:MM* chờ VH-02) → `VH-07` → `VH-08` → `VH-09` → `VH-10` → `VH-11`. VH-03…VH-10 cùng chạm `van-hanh.tsx` nên đi
tuần tự; VH-02 là BE, chạy song song được với VH-03…VH-05.

## Các bước

<a id="vh-01"></a>
### VH-01 — Hỏi chủ repo ba chỗ bản thiết kế cần lời

**Mức** L1 (chỉ ghi lời). **Ai** Claude hỏi, chủ repo trả lời. **Chờ** —.
**Làm** hỏi, ghi câu trả lời vào owner (dòng §2 của màn; câu chưa trả lời → `U-XXX` ở `docs/product/99-unknowns.md`):
(a) *Khách gọi · lúc HH:MM*: thêm mốc gọi vào `ServiceBoardSession` (→ VH-02, L2) hay bỏ chữ *lúc* khỏi khối;
(b) *Số liên hệ* trong thẻ đơn chờ: che giữa như bản thiết kế hay hiện đủ để quầy gọi lại được;
(c) thẻ *Bánh còn thiếu*: bản thiết kế cộng Thịt · Mộc nhĩ · Trứng · Chay (có trứng, không giò) — giữ đúng thế hay chỉ đếm
ba cột bánh.
**Acceptance** ba câu có lời ghi ngày và người, hoặc là `U-XXX` mở; VH-02 được nhận hay bỏ rõ ràng.
**Nhận việc**
Claude Code, 2026-12-09. Chủ repo trả lời cùng ngày: (a) *"Thêm vào backend"* → VH-02 được nhận; (b) *"Hiện đủ số"*;
(c) *"Thịt · Mộc nhĩ · Chay"*. Ghi vào dòng `/chu-quan/van-hanh` §2 của [01-khung-fe.md][khung]. **Xong.**

<a id="vh-02"></a>
### VH-02 — `GET /service-board` trả mốc gọi của phiên (nếu VH-01 chọn)

**Mức** L2 (hợp đồng). **Ai** Claude viết test trước, Codex làm, Claude duyệt. **Chờ** VH-01 (đã chọn thêm, 2026-12-09); QR-02 · QR-03 đã về clone chính, vì chung `openapi.yaml` ·
`schema.ts`.
**Làm** thêm trường mốc (ví dụ mốc tạo đơn đã duyệt sớm nhất của phiên — Claude chốt nghĩa trong phiếu) vào
`ServiceBoardSession`; hợp đồng, code, test cùng bước (Gate 1g); tăng phiên bản hợp đồng; sinh lại
`fe/src/lib/api/schema.ts`. Không đổi các trường đang có.
**Acceptance** test BE: phiên hai đơn trả đúng mốc; phiên `no_order` trả `null`; `be-check` và `./scripts/gate.sh` xanh.
**Nhận việc**
Claude Code tự làm 2026-12-10 (lời *"tự làm"*). Nghĩa Claude chốt: `first_ordered_at` = `created_at` sớm nhất của đơn đã
duyệt, chưa huỷ của phiên — cùng tập đơn với `lines`; `null` khi không có. **Xong:** câu sqlc riêng `GioGoiPhien` gọi trong
`docBang` (không đụng `bang_van_hanh.sql`, để ca T-347 so từng byte vẫn đúng); hợp đồng `0.96.0`; `schema.ts` sinh lại;
fixture FE thêm `first_ordered_at: null`. Test viết trước `TestI009_BangVanHanhGioGoiPhien` (đơn huỷ −60', đơn QR chờ duyệt
−90' không tính; phiên chưa đơn ra `null` trong JSON) xanh; gói `tongquan` xanh; gate chỉ đỏ ở
`TestYC22_LienHeDonWebCoTranDoDai` — test viết trước của T-432, không thuộc lane.

<a id="vh-03"></a>
### VH-03 — Đầu trang, báo đầu trang và token chung

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** —.
**Làm** theo khối `DauTrang` của [bản thiết kế][html]: *Vận hành*, *Ngày bán … · đọc lúc …* (giờ Việt Nam, `read_at`),
chấm trạng thái luồng có chữ *Đang nhận tín hiệu* / *Đang nối lại…* đọc từ `TinHieuProvider` (thêm hook đọc trạng thái ở
`fe/src/lib/realtime/tin-hieu.tsx` nếu chưa có, ghi dòng §4), nút biểu tượng *Đọc lại tình hình bàn* 44 px có
`aria-busy` khi đang đọc. Báo mất kết nối, báo khoảng mù kèm *Mở lại nhận đơn* và báo tạm dừng nằm ngay dưới đầu trang
(cách đọc 2). Bỏ khối `<style>` tự khai `--vh-*`; mọi màu qua token `globals.css`, sáng và tối.
**Acceptance** test: chữ trạng thái luồng đổi khi luồng đứt; nút đọc lại tắt khi đang đọc; báo khoảng mù đứng trước khối
Tổng thiếu và nút mở lại vẫn gọi đúng cửa; `grep -nE '#[0-9A-Fa-f]{3,8}\b' fe/src/app/chu-quan/_components/van-hanh.tsx` không ra dòng nào; `fe-check`
xanh.
**Nhận việc**
Claude giao Codex 2026-12-09, worktree `../lean_wt/VH-03`, nhánh `codex/VH-03` từ `4d68560`; phiếu và báo cáo ở
`../lean_wt/_claude_logs/VH/`. Codex hết hạn mức; chủ repo 2026-12-09 *"tự làm"* — Claude Code làm ở clone chính.
**Xong 2026-12-09:** đầu trang dính, chữ trạng thái luồng (`useTrangThaiTinHieu`), nút biểu tượng đọc lại, báo mất kết nối
hai dòng, báo tạm dừng + khoảng mù dời lên đầu trang; CSS sang `van-hanh.css` qua token. Test: hai ca `VH-03:` trong
`van-hanh.test.tsx`; `fe-check` 1292 test xanh; gate chỉ đỏ ở `be-check` gói `don` (test viết trước của QR-03).
Lệch nhỏ có chủ ý: lúc chưa nối lần đầu chữ là *Đang nối…* (bản thiết kế chỉ có hai trạng thái).

<a id="vh-04"></a>
### VH-04 — Dải bốn thẻ số và thanh nhảy dính

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** VH-03; thẻ *Bánh còn thiếu* cộng `missing` của Thịt · Mộc nhĩ · Chay (VH-01 c).
**Làm** khối `TheSo`: bốn thẻ là liên kết neo tới khối (thẻ *Đơn chờ duyệt* nhấn màu, dòng phụ như bản thiết kế); số đơn
chờ từ hàng chờ, số bàn từ `service_group`, *trên N bàn* từ cách đọc 4; hàng chờ lỗi thì thẻ hiện `–`, không hiện 0.
Thanh nhảy năm mục dính ngay dưới đầu trang, mục *Cộng thử* kèm số đơn chờ, `aria-current` theo khối đang xem
(IntersectionObserver), cuộn tới khối không bị thanh che (`scroll-margin`).
**Acceptance** test: bốn số đúng với dữ liệu giả; mục thanh nhảy trỏ đúng `id` khối; ảnh 390 px không cuộn ngang; `fe-check`
xanh.
**Nhận việc**
Claude Code tự làm 2026-12-09 (chủ repo *"tự làm"*). **Xong:** `TheSo` + `ThanhNhay`, `id` `vh-*` cho năm khối,
`scroll-margin` theo chiều cao đầu trang đo bằng ResizeObserver. Test: hai ca `VH-04:` trong `van-hanh.test.tsx` (65/65 xanh),
`tsc`, `eslint`, `check-fe-rules` xanh. Ảnh 390 px để VH-11 chụp.

<a id="vh-05"></a>
### VH-05 — Tổng thiếu theo bàn thành thẻ năm ô, có thẻ Cộng thử

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** VH-04.
**Làm** khối `BangThieuTheoBan → thẻ 5 ô` của [bản thiết kế][html]: câu *Mỗi ô: số lớn là còn thiếu, dòng nhỏ là khách
đặt từ đầu.*; nút nhỏ *Cộng thử* ở đầu khối; thẻ *Tổng còn thiếu* (nhãn *N bàn đang phục vụ* / *cộng thử N bàn*, dòng
*Khách đặt · đã ra · còn thiếu*, năm ô, ô có cộng thử hiện `+N`); một thẻ cộng thử cho mỗi bàn sắp phục vụ đã tick; mỗi
bàn đang phục vụ một thẻ: nhãn bàn, *✓ Đủ món* hoặc nút *Báo đem ra* ↔ *Xong* (`aria-pressed`), dòng *Tiền đơn · bánh đã
ra*, năm ô — ô số 0 mờ; khi bật *Báo đem ra* thì ô còn thiếu > 0 thành nút có `aria-label` *Đem ra {bàn} · {cột}, khách đặt
N, còn thiếu M*, người chỉ xem thì nút tắt và câu dưới khối đổi như bản thiết kế. Bỏ `Table` của khối.
**Acceptance** mọi ca đem ra và chỉ xem của `dem-ra.test.tsx` · `van-hanh.test.tsx` còn xanh (đổi bộ chọn từ ô bảng sang
nút ô); thêm ca: tick bàn sắp phục vụ thì ô tổng hiện `+N` đúng; bàn hết thiếu hiện *Đủ món* và không có nút; `fe-check`
xanh.
**Nhận việc**
Claude Code tự làm 2026-12-09. **Xong:** `CacO` · `NutDemRa` · `TheBan` thay `HangThieu` và bảng; nút *Hiện món đã đặt*
tạm mở `DongMonDaGhi` (VH-06 làm đủ ba phần). Mười ca bảng cũ (T-313, T-314, T-316, T-326 A1–A3) viết lại thành sáu ca
`VH-05` giữ cùng ý; `dem-ra.test.tsx` 14/14 đổi bộ chọn sang thẻ. Người chỉ xem: không có nút đem ra (bản thiết kế để nút
tắt — bỏ hẳn cho gọn). Ô Trứng ghi thêm số theo loại — lệch có lý do, ghi ở dòng §2.

<a id="vh-06"></a>
### VH-06 — *Hiện món đã đặt* trong thẻ bàn

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** VH-05; chữ *lúc HH:MM* chờ VH-02 (hoặc bỏ theo VH-01).
**Làm** nút *Hiện món đã đặt* ↔ *Ẩn món đã đặt* (`aria-expanded`, `aria-controls`, tên bàn cho trình đọc màn) mở ba phần:
*Khách gọi* — dòng gốc từ `lines` (số, tên suất in đậm, lựa chọn, dòng *gồm …* từ `portions` / `components` của dòng combo
và suất); *Tách theo thành phần* — mỗi thành phần có `ordered` > 0: số đặt, tên (trứng kèm loại từ `options`), *đã ra N ·
còn M*, nhãn *◆ Còn M* hoặc *✓ Đủ*; *Đã đem ra* — các dòng `serve_history` của bàn: giờ, số, món, người, *(lần N)*, rỗng
thì câu *Chưa đem ra lần nào*. Sửa dòng §2 của màn theo cách đọc 3 (mặc định không còn dòng món).
**Acceptance** test: bàn có combo hiện đúng dòng gốc và *gồm*; phần tách đủ khớp `items`; mở một bàn không mở bàn khác;
`fe-check` xanh.
**Nhận việc**
Claude Code tự làm 2026-12-10 (lời *"tự làm"* của chủ repo vẫn áp cho lane). **Xong:** `MonDaDat` ba phần thay `DongMonDaGhi`
trong thẻ bàn; `lanCuaBan` tách ra dùng chung với Lịch sử. Không hiện tiền trong khối (bản thiết kế không có). VH-02 chưa làm
(`openapi.yaml` · `schema.ts` đang có thay đổi chưa commit của T-428) nên chưa có chữ *lúc HH:MM* — thêm khi VH-02 xong. Test:
hai ca `VH-06:` trong `van-hanh.test.tsx` thay ca `VH-05` cũ của nút; `dem-ra.test.tsx` T-313 đổi bộ chọn; 44/44 xanh.
Bổ sung cùng ngày sau VH-02: *Khách gọi · lúc HH:MM* từ `first_ordered_at`, `null` thì không hiện (ca VH-06 kiểm cả hai).

<a id="vh-07"></a>
### VH-07 — Ngăn đáy *Đem ra* và *Từ chối đơn*

**Mức** L1 (giữ nguyên luồng ghi). **Ai** Codex, Claude duyệt. **Chờ** VH-06.
**Làm** dưới `sm` hai hộp thoại trượt từ đáy theo [bản thiết kế][html] (đầu ngăn có tiêu đề + nút *Đóng*, thân cuộn riêng,
chân ngăn hai nút chia đều qua `ThanhHanhDongDay`); từ `sm` trở lên giữ hộp giữa màn. *Đem ra*: nút số `0 · Đóng` … số đã
làm (`aria-pressed`), câu *Còn N cái chưa làm xong*, chọn số thì câu *Quán đã đem ra N cái … Còn thiếu sẽ từ A xuống B*
và nút *Xác nhận đem ra* mới bật. *Từ chối đơn {id}*: *Giữ đơn* · *Xác nhận từ chối* (nút đỏ). Kết quả báo qua toast
`role="status"`. Theo cách đọc 6 về component dùng chung. Ngăn đóng không lộ ở đáy và không nhận Tab (skill
`ui-ux-dien-thoai`).
**Acceptance** ca gửi trùng, mất phản hồi, đọc lại sau ghi và lỗi đọc số đã làm của `dem-ra.test.tsx` còn xanh; thêm ca:
`Esc` đóng và focus trả về ô đã bấm; nút xác nhận tắt tới khi chọn số; `fe-check` xanh.
**Nhận việc**
Claude Code tự làm 2026-12-10. **Xong:** nâng `NganDay` (tầng 2, `fe/src/components/shared/ngan-day.tsx`, dòng §4) theo cách đọc
6 — Yêu thích (`yt-sheet`) và QR (`NganChonMon`) đã là hai bản CSS riêng; hai bản ấy chưa chuyển (không dời hàng loạt). Gặp và
sửa một lỗi thật: ngăn mở bằng state thì Radix trả focus về `DialogTrigger` rỗng, focus rơi về `body` — `NganDay` nhớ phần tử
có focus lúc mở và trả về. Bỏ hộp xác nhận thứ hai của *Đem ra* (bản thiết kế dùng một ngăn). Chưa dùng `ThanhHanhDongDay` cho
chân ngăn vì nó dính đáy vùng cuộn của hộp, còn ngăn đã có chân riêng ngoài vùng cuộn. Toast `role="status"` giữ như cũ. Test:
`ngan-day.test.tsx` 3 ca; `dem-ra.test.tsx` thêm hai ca `VH-07:` và đổi bộ chọn; `van-hanh.test.tsx` thêm ca `VH-07:` ngăn từ
chối; 47/47 ca của trang xanh.

<a id="vh-08"></a>
### VH-08 — Cộng thử ghép đơn: thẻ đơn chờ, bàn sắp phục vụ, khối so sánh

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** VH-07; số liên hệ hiện đủ, không che (VH-01 b).
**Làm** khối `CongThuGhepDon`: câu *Hàng chờ kéo lại mỗi 20 giây.* (lấy từ `poll_interval_seconds`, không viết số); thẻ đơn
chờ có biểu tượng theo `channel_code`, tiêu đề *Đơn {id} · Bàn N / Giao tận nơi / Khách đến lấy*, *◆ Chờ duyệt*, *Nhận lúc*,
*Số liên hệ*, dòng món gọn, *Tổng đơn* (`total_vnd`), hàng hai nút *Từ chối* · *Duyệt đơn* có `aria-label` kèm số đơn; hàng
chờ rỗng → *Không có đơn chờ xác nhận.* Tiêu đề *Bàn sắp phục vụ · tick để cộng thử vào Tổng thiếu*; mỗi bàn một thẻ có ô
tick (*Bàn · tiền*, dòng gọn đếm theo cột); khối so sánh `role="status"` hiện câu mời khi chưa tick, có tick thì bảng ba
hàng × năm cột + *Cộng* và câu *Tổng thiếu từ A lên B (+C) nếu nhận N bàn này. Xem ở Tổng thiếu*; hàng *Đã chọn N bàn* ·
*Bỏ chọn hết* (tắt khi 0); câu *Cộng thử chỉ trên màn hình, không ghi gì vào đơn.*
**Acceptance** ca duyệt, từ chối, hàng chờ khi bảng lỗi của `van-hanh.test.tsx` còn xanh; thêm ca: tick hai bàn ra đúng ba
hàng so sánh và câu *từ A lên B*; bỏ chọn hết đưa về câu mời; `fe-check` xanh.
**Nhận việc**
Claude Code tự làm 2026-12-10. **Xong:** `CongThuGhepDon` theo bản thiết kế, `SoSanhCongThu` (bảng ARIA ba hàng), `demGon`
đếm `ordered` theo cột thay `DongMonGon` (đã bỏ). Hai câu rỗng tách riêng cho đơn chờ và bàn chờ. Test: hai ca `VH-08:` thay ca
T-313/T-316 của thẻ cộng thử; hai ca cũ đổi chữ mong đợi sang dòng gọn mới; 48/48 xanh.

<a id="vh-09"></a>
### VH-09 — Bàn đang phục vụ, Sơ đồ bàn, Lịch sử thành danh sách gập

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** VH-08.
**Làm** `KhoiBanDangPhucVu`: đầu khối *N bàn*; mỗi bàn một `<details>` (tóm tắt *thiếu N* / *đủ món*), mở ra lưới *Đặt ·
Đã ra · Còn thiếu · Tiền đơn · Tiền bánh đã ra* và ô mỗi cột có đặt (*đặt / đã ra*, giữ Canh và Khác theo cách đọc 1); bỏ
*Bảng đầy đủ*. `SoDoBan`: một `<details>` *Sơ đồ bàn · N bàn*, ô bàn có số hai chữ số, hình theo trạng thái (● ◆ ◌ ○) và
chữ, chú giải bốn nhãn. `LichSuDemRa`: hai `<details>` — *Lịch sử đem ra · N lần* (giờ, *bàn · món*, *người · lần N của
bàn*, *N cái*) và *Lịch sử theo bàn · N bàn*; rỗng → *Chưa có lần đem ra nào hôm nay.* Bỏ các `Table` còn lại của màn.
**Acceptance** test: số lần và số bàn ở tóm tắt đúng dữ liệu giả; trạng thái bàn có chữ, không chỉ màu; `fe-check` xanh.
**Nhận việc**
Claude Code tự làm 2026-12-10. **Xong:** `MucGap` (`<details>` + `ChevronDown`) cho ba khối; bỏ `AnHien`, `VungBang`,
`ChiTietBan`, `tongTien` và mọi `Table` của màn. Hàng *Tổng N bàn* của bảng cũ cộng tiền ở FE — bỏ theo §6 *Số tiền*. Test: ba
ca bảng/nút *Hiện* cũ viết lại thành ca `VH-09:` và hai ca sơ đồ, lịch sử; T-318 và T-326 A4 đổi bộ chọn sang ô cột; 48/48 xanh.

<a id="vh-10"></a>
### VH-10 — Trạng thái, sáng/tối, vùng chạm

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** VH-09.
**Làm** rà từng trạng thái: tải lần đầu, đọc lại có bản cũ, lỗi bảng (hàng chờ vẫn dùng được), mất kết nối, khoảng mù, tạm
dừng, người chỉ được xem, hàng chờ rỗng, chưa bàn nào phục vụ — ở sáng và tối; mọi màu qua token; điều khiển chính ≥ 44 px;
`prefers-reduced-motion` tắt chuyển động ngăn và cuộn mượt; năm bậc chữ, năm bậc lề (ADR-152).
**Acceptance** bảng trạng thái → ca test hoặc ảnh chụp; `./scripts/check-fe-rules.sh` xanh.
**Nhận việc**
Claude Code tự làm 2026-12-10. **Xong:** CSS đưa về thang ADR-152 (chữ 12 → 14 px; lề 2/5/6/10/14 → 4/8/12/16; ô đem ra
36 → 44 px; bỏ luật `table` không còn dùng); `space-y-1.5` → `space-y-2`. Bảng trạng thái → ca test của `van-hanh.test.tsx`:
tải lần đầu → `VH-10: tải lần đầu…` (mới); đọc lại có bản cũ → `lỗi đọc lại giữ bản cũ…`; lỗi bảng, hàng chờ vẫn dùng →
`bảng phục vụ lỗi vẫn duyệt được…`; mất kết nối → `luồng đứt báo mất kết nối…`, `VH-03: chữ trạng thái luồng…`; khoảng mù,
tạm dừng → `VH-03: báo khoảng mù và tạm dừng…`; chỉ được xem → `tiền lấy từ backend…` (câu chỉ xem); hàng chờ rỗng, chưa bàn
nào phục vụ → `dữ liệu rỗng có ba câu rỗng…`, `VH-08: thẻ đơn chờ…`. Thang và màu → `van-hanh-css.test.ts` (3 ca, mới).
Sáng/tối: màu chỉ qua token nên tối đổi theo `.dark`; ảnh hai chế độ để VH-11 chụp cùng bản thiết kế. 52/52 ca xanh.

<a id="vh-11"></a>
### VH-11 — Nghiệm thu: so trang thật với bản thiết kế

**Mức** L1. **Ai** Claude. **Chờ** VH-10.
**Làm** chạy dev với dữ liệu mồi (bàn đang phục vụ có combo, bàn ghép, hai bàn sắp phục vụ, ba đơn chờ đủ ba kênh, lịch sử
đem ra), chụp `/chu-quan/van-hanh` và [bản thiết kế][html] ở 390 px sáng/tối cùng trạng thái (kể cả ba công tắc), đặt cạnh
nhau từng khối của bảng đối chiếu; rà checklist `fe-nhat-quan` toàn trang.
**Acceptance** bảng *khối → khớp / lệch* kèm ảnh; mỗi lệch thành bước mới hoặc lý do ở dòng §2; câu chưa có lời → `U-XXX`.
**Nhận việc**
Claude Code tự làm 2026-12-10. Chạy `make dev`, đăng nhập chủ quán dev, chặn `GET /service-board` và `GET /counter/queue`
bằng dữ liệu mồi đúng mô tả (bàn 1 có combo, bàn 5 + 6 ghép, bàn 7 và 8 sắp phục vụ, đơn QR · giao · đến lấy, ba lần đem
ra), chụp bằng Playwright ở 390 px sáng và tối cùng bản thiết kế; ảnh và script ở `../lean_wt/_claude_logs/VH/VH-11/` (ngoài
repo). Số đo lần đầu: `scrollWidth` 402 trên khung 390 — gốc trang còn lề âm `-mx-3` nên mọi khối tràn 12 px mỗi bên, chữ
ngoài thẻ dính mép → bước mới **VH-12**; sau VH-12 đo lại `scrollWidth` 390 cả hai chế độ, không lỗi trang.

| Khối | Kết quả |
|---|---|
| Đầu trang dính | khớp; chấm trạng thái màu chữ thay vì xanh → lý do ở dòng §2 (token) |
| Báo tạm dừng · khoảng mù | khớp, ảnh `that-*-bao.png` |
| Bốn thẻ số | khớp số và chữ; thẻ nhấn nền nhạt thay vì cam đặc → lý do ở dòng §2 (token) |
| Thanh nhảy dính | khớp, cuộn ngang, mục đang xem đảo màu |
| Tổng thiếu theo bàn | khớp; *Tổng còn thiếu* viền nhấn thay vì nền tối, *Cộng thử* là link chữ → lý do ở dòng §2 |
| Hiện món đã đặt | khớp ba phần |
| Ngăn *đã đem ra mấy?* | khớp, ảnh `that-*-ngan-dem-ra.png` |
| Cộng thử ghép đơn | khớp; link *Xem ở Tổng thiếu* trong câu cao 17 px → lý do ở dòng §2 (link trong câu) |
| Bàn đang phục vụ · Sơ đồ · Lịch sử | khớp, danh sách gập |
| Thanh tab đáy của bản thiết kế | không làm: điều hướng chủ quán là `ThanhDieuHuong` → lý do ở dòng §2 |
| Bề rộng 390 px | lệch → VH-12, đã sửa |

Checklist `fe-nhat-quan` toàn trang: U8 lệch rồi sửa ở VH-12; các mục khác đã rà ở từng bước VH-03…VH-10, không thấy lệch
mới. Không có câu chữ nào chưa có lời nên không mở `U-XXX`. Ô tick 22 px nằm trong nhãn cả dòng cao ≥ 44 px.

<a id="vh-12"></a>
### VH-12 — Tràn ngang và chữ dính mép ở 390 px

**Mức** L1. **Ai** Claude. **Mở** 2026-12-10 ở nghiệm thu VH-11.
**Làm** khung chủ quán dưới `sm` không lề ngang (T-409) nhưng gốc trang Vận hành còn `-mx-3` bù `p-6` cũ, nên trang rộng 414
px trên khung 390: bỏ lề âm ngang dưới `sm`, thẻ khối sát hai mép, chữ trong thẻ lề 12 px (01-khung-fe §6 *Bề rộng điện thoại*).
**Acceptance** `scrollWidth` = 390 ở 390 px sáng và tối; ca `VH-12: gốc trang chỉ lề âm ngang từ sm…` trong
`van-hanh-css.test.ts`.
**Nhận việc**
Claude Code tự làm 2026-12-10. Bỏ `-mx-3` ở gốc (giữ `sm:-mx-2`), thêm luật `max-width: 639px` cho `.vh-card`; ca test mới
xanh (53/53 ca của Vận hành); đo lại bằng Playwright: `scrollWidth` 390 cả sáng và tối.

<a id="vh-13"></a>
### VH-13 — Mỗi bàn đã tick một hàng *Thêm* trong khối so sánh

**Mức** L1. **Ai** Claude. **Mở** 2026-12-10, chủ repo yêu cầu: *"hàng thêm 1+2 hãy làm thành 2 hàng … tick vào bao nhiêu
Bàn sắp phục vụ … hãy để bấy nhiêu hàng sau đó tôi sẽ lựa chọn phục vụ bàn nào"*.
**Làm** khối so sánh của Cộng thử ghép đơn: thay hàng gộp *Thêm A + B* bằng một hàng *Thêm {bàn}* cho mỗi bàn đã tick, mỗi
hàng chỉ đếm `missing` của bàn đó; *Trước khi cộng*, *Sau khi cộng* và câu tổng giữ nguyên.
**Acceptance** ca `VH-08: Cộng thử ghép đơn…` trong `van-hanh.test.tsx` thấy hàng *Thêm C*, *Thêm G* với số riêng từng bàn.
**Nhận việc**
Claude Code tự làm 2026-12-10. `SoSanhCongThu` vẽ một hàng cho mỗi bàn trong `chon`; ca test đổi theo, 53/53 ca Vận hành
xanh, `tsc` và `eslint` sạch.

<a id="vh-14"></a>
### VH-14 — Nút Ẩn/Hiện cho ba nhóm

**Mức** L1. **Ai** Claude. **Mở** 2026-12-10, chủ repo yêu cầu: *"làm 1 nút hide and show cho toàn bộ số bàn đang phục vụ …
Cộng thử ghép đơn làm 1 nút hide and show cho toàn bộ … Bàn sắp phục vụ làm 1 nút hide and show cho toàn bộ"*.
**Làm** ở trang thật và [bản thiết kế][html]: một nút *Ẩn/Hiện* cho cả các thẻ bàn đang phục vụ trong Tổng thiếu, một cho cả
khối Cộng thử ghép đơn, một cho cả phần Bàn sắp phục vụ. Mặc định mở — suy ra từ việc trang đang mở sẵn, chủ repo chưa nói
(Claude, 2026-12-10); ẩn không bỏ tick cộng thử.
**Acceptance** ca `VH-14: ba nút Ẩn/Hiện…` trong `van-hanh.test.tsx`; bản thiết kế bấm được ba nút ở 390 px sáng/tối, không lỗi.
**Nhận việc**
Claude Code tự làm 2026-12-10. Code: `NutAnHien` trong `van-hanh.tsx` (nút `aria-expanded` · `aria-controls`, vùng dùng
`hidden`), CSS `.vh-an-hien` cao 44 px; ca test mới, 54/54 ca Vận hành xanh, `tsc` và `eslint` sạch. Bản thiết kế: nút
`data-an` cùng một bộ xử lý bấm, tập `anVung` giữ trạng thái qua lần vẽ lại; Playwright 390 px sáng/tối bấm đủ ba nút, vùng
ẩn/hiện đúng, không lỗi script, `scrollWidth` 390.

<a id="dot-2"></a>
## Đợt 2 — chép nốt bản thiết kế lên trang thật (mở 2026-12-10 bởi T-443)

**Lời chủ repo 2026-12-10 (nguyên văn):** *"hãy tạo backlog để update html kia lên http://localhost:3000/chu-quan/van-hanh"*.
Cùng lượt, chủ repo chọn ở hai câu Claude hỏi: **bảng màu — giữ ADR-152** (màu trung tính + một màu nhấn cam `--brand`;
không thêm xanh dương, xanh lá, nền tối xanh đậm của bản thiết kế) và **thanh tab đáy — không làm ở lane này** (giữ
`ThanhDieuHuong` trên). Vậy đợt 2 chép **bố cục, cỡ, hình khối, chữ** của bản thiết kế; màu của bản thiết kế quy về token
trung tính / `--brand` / `--destructive`.

**Cách lập danh sách** (Claude, 2026-12-10): chụp từng khối trang thật (dữ liệu mồi của VH-11) cạnh khối cùng tên của
[bản thiết kế][html] ở 390 px sáng và tối, sau VH-14; ảnh ở `../lean_wt/_claude_logs/VH/VH-15/cap-*.png` (ngoài repo). Chỗ
khác do **dữ liệu mồi** (số bàn, số món) không tính. Chỗ khác đã có lý do ở dòng §2 mà vẫn giữ: ô Trứng ghi thêm *tái ·
chín* (bếp cần), số liên hệ hiện đủ không che (VH-01), link *Xem ở Tổng thiếu* trong câu.

| Khối | Bản thiết kế | Trang thật | Bước |
|---|---|---|---|
| Bàn đang phục vụ · ô cột | Chip *Thịt 4 / 1* lưới ba cột, một dòng | Nhãn, số, chữ phụ (*tái*, *Giò*) rơi lệch dòng: *Khác 1 / 0* rồi *Giò Giò* ở dòng dưới | VH-15 (lỗi) |
| Nhãn bàn mọi khối | *Bàn 07*, *Bàn 01 · Thịt*, *Thêm B07* | *7*, *1 · Bánh cuốn*, *Thêm 7* | VH-16 |
| Đầu trang · bốn thẻ số | Thẻ nhấn tô đặc, số cỡ vừa, nút đọc lại biểu tượng mũi tên tròn | Thẻ nhấn nền nhạt viền cam, số 30 px | VH-17 |
| Thanh nhảy | Viên nền xám nhạt không viền, mục đang xem nền đậm | Viên viền trắng | VH-18 |
| Tổng thiếu | Nút viền *↓ Cộng thử*; thẻ *Tổng còn thiếu* đảo màu, ô gọn, *+N* nghiêng; thẻ cộng thử viền đứt nền nhạt, ô có *đặt N* | Link chữ; thẻ viền cam; ô cao; thẻ cộng thử không *đặt N* | VH-19 |
| Thẻ bàn trong Tổng thiếu | Nút *Hiện / Ẩn món đã đặt* rộng hết thẻ, có mũi tên | Nút nhỏ không mũi tên | VH-20 |
| Cộng thử ghép đơn | Nút viền *↑ Tổng thiếu*; nhãn *◆ Chờ duyệt* nền nhạt không viền; tên món liền *Bánh cuốn thịt*; ô tick đã chọn nền nhạt | Link chữ; nhãn có viền; *Bánh cuốn · thịt* | VH-21 |
| Sơ đồ bàn | Năm cột ở 390 px, ô gọn, chú giải dạng viên | Ba cột, ô cao | VH-22 |
| Lịch sử đem ra | Giờ *HH:MM*; món theo cột (*Thịt*, *Mộc nhĩ*) | Giờ *HH:MM:SS*; tên thành phần (*Bánh cuốn*) | VH-23 (giờ) · VH-24 (tên lựa chọn, BE) |
| Màu xanh dương · xanh lá · nền tối xanh đậm | Có | Không | Không làm — giữ ADR-152 (chủ repo 2026-12-10) |
| Thanh tab đáy | Có | Không | Không làm ở lane này (chủ repo 2026-12-10) |

**Thứ tự:** VH-15 (lỗi, làm trước) → VH-16 → VH-17 → VH-18 → VH-19 → VH-20 → VH-21 → VH-22 → VH-23 ‖ VH-24 (BE, song song
được) → nghiệm thu lại nằm trong Acceptance của từng bước (ảnh 390 px sáng/tối cạnh bản thiết kế). Cùng chạm
`van-hanh.tsx` / `van-hanh.css` nên đi tuần tự. **Ai:** Claude làm (chủ repo cho lane VH tự làm, 2026-12-10), trừ khi chủ
repo giao Codex. Mọi bước: chữ 14/16/20/24/30 px, lề 4/8/12/16/24 px, điều khiển ≥ 44 px, màu chỉ qua token (ADR-152) —
`van-hanh-css.test.ts` giữ; dòng `/chu-quan/van-hanh` của [01-khung-fe.md][khung] §2 ghi câu mới của từng bước.

<a id="vh-15"></a>
### VH-15 — Ô cột ở *Bàn đang phục vụ* vỡ dòng

**Mức** L1. **Ai** Claude.
**Làm** ô mỗi cột trong mục gập của từng bàn (`ul.vh-svc-cols`) thành chip một dòng *Tên  đặt / đã ra* theo bản thiết kế,
lưới ba cột ở 390 px; chữ phụ (*tái*, *chín*, tên thứ ở cột Khác như *Giò*) nằm cùng chip, không tách khỏi số; số nhiều nhân
giữ dấu `*`.
**Acceptance** ảnh 390 px sáng/tối: không chip nào xuống dòng giữa nhãn và số; ca test VH-09 của khối vẫn đọc được
`#vh-phuc-vu [data-cot]`.
**Nhận việc**
Claude Code tự làm 2026-12-10. Nguyên nhân: ô dùng chung `SoCot`, với Trứng và Khác trả nhiều dòng nên số *đặt* và *đã ra*
xuống dòng lệch nhau. Sửa: `ChipCot` vẽ một chip cho mỗi thứ (nhãn *Trứng tái* / *Trứng chín* / tên thứ ở Khác, số *đặt / đã
ra*, `*` khi nhiều nhân còn thiếu), lưới thành hàng chip co theo chữ. Ca *T-326 A4* đổi theo (nhãn *Giò*, số *13 / 6*, mọi
chip một dòng); 54/54 ca Vận hành xanh. Ảnh 390 px sáng/tối: không chip nào vỡ dòng, *Trứng chín* không bị cắt.

<a id="vh-16"></a>
### VH-16 — Nhãn bàn *Bàn 07* ở mọi khối

**Mức** L1. **Ai** Claude.
**Làm** một hàm hiện nhãn bàn: *Bàn* + nhãn backend trả (`tables[].label`, đệm hai chữ số khi nhãn là một chữ số, như Sơ
đồ đã làm); bàn ghép *Bàn 05 + 06*. Dùng ở thẻ Tổng thiếu, thẻ cộng thử, ô tick bàn chờ, ngăn *đã đem ra mấy?*, Bàn đang
phục vụ, Lịch sử; hàng so sánh dùng dạng ngắn *Thêm B07*. Chỉ là cách hiện — không đổi nhãn lưu ở database.
**Acceptance** ca test đổi theo nhãn mới; ảnh 390 px.
**Nhận việc**
Claude Code tự làm 2026-12-10. Một chỗ đặt nhãn trong `van-hanh.tsx`: `soBan` (đệm hai chữ số), `tenBanHien` (*Bàn …*, không
thêm lần hai nếu nhãn đã có *Bàn*), `nhanBan` (phiên, bàn ghép nối *+*), `nhanBanNgan` (*B07*, nhãn chữ giữ nguyên). Đơn QR và
Lịch sử dùng cùng hàm. Các ca test đổi theo nhãn mới; ca mới `VH-16: nhãn số…`; 55/55 ca Vận hành xanh, `tsc` và `eslint` sạch.
Ảnh 390 px: *Bàn 07*, *Bàn 01*, *Đơn 1043 · Bàn 09*, *Thêm B07*.

<a id="vh-17"></a>
### VH-17 — Đầu trang và bốn thẻ số theo bản thiết kế

**Mức** L1. **Ai** Claude.
**Làm** nút *Đọc lại tình hình bàn* dùng biểu tượng mũi tên tròn của bản thiết kế; thẻ *Đơn chờ duyệt* tô đặc `--brand`,
chữ `--primary-foreground` (chữ vẫn nói nghĩa, ADR-152 điểm 4); số trong thẻ 24 px, nhãn và dòng phụ 14 px như bản thiết
kế. Chấm *Đang nhận tín hiệu* giữ màu chữ (không xanh lá — chủ repo 2026-12-10).
**Acceptance** ảnh 390 px sáng/tối cạnh bản thiết kế; tương phản chữ trên nền `--brand` ≥ 4.5:1 cả hai chế độ.
**Nhận việc**
Claude Code tự làm 2026-12-10. CSS: `.vh-kpi.lead` nền `--vh-accent` chữ `--vh-on-accent` (cặp của `.vh-primary`), số 24 px;
TSX: `RefreshCw` → `RotateCw` (khớp đường vẽ của bản thiết kế). Tương phản tính từ token: sáng `#C2410C` / `oklch(0.985)`
4,96:1, tối `#FF7A1A` / `oklch(0.205)` 6,87:1. 55/55 ca Vận hành, `tsc` và `eslint` sạch; ảnh 390 px sáng/tối cạnh bản thiết kế.

<a id="vh-18"></a>
### VH-18 — Thanh nhảy dạng viên nền nhạt

**Mức** L1. **Ai** Claude.
**Làm** mục thanh nhảy nền `--muted`, không viền; mục đang xem (`aria-current`) nền `--foreground`, chữ `--background`; số
đơn trong viên giữ `--brand`.
**Acceptance** ảnh 390 px sáng/tối; ca `aria-current` hiện có vẫn xanh.
**Nhận việc**
Claude Code tự làm 2026-12-10. CSS `.vh-jump a`: bỏ viền, nền `--vh-field`, lề trong 12 px; `aria-current` giữ đảo nền chữ.
Lệch có lý do: chữ viên chưa chọn dùng `--vh-text` — `--muted-foreground` trên `--muted` tính ra ~4,3:1 ở chế độ sáng, dưới
4,5:1. 55/55 ca Vận hành xanh (ca `aria-current` không đổi); ảnh 390 px sáng/tối cạnh bản thiết kế.

<a id="vh-19"></a>
### VH-19 — Tổng thiếu: nút nhảy, thẻ *Tổng còn thiếu* đảo màu, thẻ cộng thử

**Mức** L1. **Ai** Claude.
**Làm** *Cộng thử* ở đầu khối thành nút viền có mũi tên xuống, cao 44 px; thẻ *Tổng còn thiếu* đảo màu bằng token trung
tính (nền `--foreground`, chữ `--background`, ô nền trong suốt nhẹ), ô gọn — số 20 px, nhãn và *đặt N* 14 px, *+N* dưới số;
thẻ cộng thử viền đứt, nền `--muted`, nhãn *Cộng thử* trung tính, ô có *đặt N* như bản thiết kế.
**Acceptance** ảnh 390 px sáng/tối; ca VH-05 và VH-13 vẫn xanh.
**Nhận việc**
Claude Code tự làm 2026-12-10. TSX: mũi tên `ArrowDown` trong nút *Cộng thử*; thẻ cộng thử gọi `CacO` có *đặt N*. CSS: `.vh-hop`
thành nút viền (dùng chung với *Tổng thiếu* của khối Cộng thử — VH-21 thêm mũi tên lên), `.vh-need.sum` đảo màu, `.vh-o` gọn
(nền `--vh-field`, số 20 px, cao tối thiểu 52 px), `.vh-need.trial` viền đứt `--vh-muted` nền `--vh-field`, nhãn trên nền thẻ.
55/55 ca Vận hành xanh; ảnh 390 px sáng/tối cạnh bản thiết kế.

<a id="vh-20"></a>
### VH-20 — Nút *Hiện / Ẩn món đã đặt* rộng hết thẻ

**Mức** L1. **Ai** Claude.
**Làm** nút ở từng thẻ bàn rộng hết thẻ, căn giữa, có mũi tên quay theo `aria-expanded`, cao 44 px; giữ tên cho trình đọc
màn hình kèm tên bàn.
**Acceptance** ảnh 390 px; ca VH-06 vẫn xanh.
**Nhận việc**
Claude Code tự làm 2026-12-10. TSX: thêm `ChevronDown` trong nút, bỏ cỡ `sm`; CSS `.vh-mon-btn` rộng hết thẻ, viền, chữ
`--vh-accent`, mũi tên quay 180° khi mở; tên cho trình đọc màn hình vẫn kèm tên bàn. 55/55 ca Vận hành xanh (ca VH-06 không
đổi); ảnh 390 px sáng/tối. Code nằm trong commit `83fdd90`, mang nhầm tiêu đề *T-436: …* của phiên khác (F-089);
chủ repo chọn 2026-12-11 để nguyên, không viết lại lịch sử.

<a id="vh-21"></a>
### VH-21 — Cộng thử ghép đơn: nút nhảy, nhãn chờ duyệt, tên món, ô tick

**Mức** L1. **Ai** Claude.
**Làm** *Tổng thiếu* ở đầu khối thành nút viền có mũi tên lên (cạnh nút *Ẩn* của VH-14); nhãn *◆ Chờ duyệt* nền cam nhạt
không viền; dòng món đơn chờ ghi liền *Bánh cuốn thịt + mộc nhĩ* (tên + lựa chọn, không dấu ·) như bản thiết kế; ô tick
bàn chờ đã chọn nền `--muted` viền `--brand`.
**Acceptance** ảnh 390 px sáng/tối; ca VH-08 đổi theo chữ dòng món.
**Nhận việc**
Claude Code tự làm 2026-12-11 trong worktree `VH-dot2`. TSX: `ArrowUp` trong nút *Tổng thiếu*; dòng món đơn chờ nối tên và
lựa chọn bằng dấu cách thay vì ` · `. CSS: `.vh-badge.warn` bỏ viền (cả nhãn *◆ Còn N*, như `.badge.warn` của bản thiết kế).
Ô tick đã chọn: CSS sẵn có (`.choice:has(...checked)`) đã cho nền `--vh-field` viền `--vh-accent`, ảnh xác nhận, không sửa.
Ca VH-08 đổi chữ dòng món; 55/55 ca Vận hành xanh; ảnh 390 px sáng/tối cạnh bản thiết kế.

<a id="vh-22"></a>
### VH-22 — Sơ đồ bàn năm cột

**Mức** L1. **Ai** Claude.
**Làm** lưới ô bàn năm cột ở 390 px như bản thiết kế (bỏ luật ba cột dưới 640 px), ô gọn: số 20 px, hình, chữ trạng thái
14 px tối đa hai dòng; chú giải thành viên có hình + chữ. Màu trạng thái giữ token hiện có.
**Acceptance** ảnh 390 px: 15 bàn vừa ba hàng, không cuộn ngang, chữ không tràn ô.
**Nhận việc**
Claude Code tự làm 2026-12-11 trong worktree `VH-dot2`. CSS: bỏ `@media (max-width: 640px)` ba cột; `.table-map` khe 4 px;
`.table-tile` lề ngang 0 (ở 8 px khe / 4 px lề thì *Đã mở, chưa gọi* 14 px cần ba dòng và bị cắt); số 20 px; chữ trạng thái
tối đa hai dòng. Ca CSS *VH-22* giữ năm cột và chỉ một luật số cột. 56/56 ca Vận hành xanh; ảnh 390 px sáng/tối: năm cột,
không cuộn ngang, chữ không bị cắt.

<a id="vh-23"></a>
### VH-23 — Lịch sử đem ra: giờ *HH:MM*

**Mức** L1. **Ai** Claude.
**Làm** cột giờ của *Lịch sử đem ra* và *Lịch sử theo bàn* hiện *HH:MM* (giờ Việt Nam) như bản thiết kế; cách đếm *lần N*
vẫn theo mốc đầy đủ của backend, không theo phút.
**Acceptance** ca VH-09 đổi theo giờ; hai lần cùng phút của một bàn vẫn là hai lần.
**Nhận việc**
Claude Code tự làm 2026-12-11 trong worktree `VH-dot2`. TSX: hai khối lịch sử dùng `gioPhut` thay `gio`; `lanCuaBan`
không đổi. Ca *lịch sử giữ thứ tự backend…* đổi theo giờ; ca mới *VH-23* hai lần 10:16:05 và 10:16:40 của một bàn vẫn là
lần 1, lần 2. 57/57 ca Vận hành xanh; ảnh 390 px sáng/tối.

<a id="vh-24"></a>
### VH-24 — Lịch sử ghi món theo lựa chọn (*Thịt*, *Mộc nhĩ*)

**Mức** L1 (đổi hợp đồng thêm trường, như VH-02). **Ai** Claude.
**Làm** `serve_history` của `GET /service-board` hiện chỉ có `component_name` và `filling_option_ids`, không có tên lựa
chọn, nên FE không ghi được *Bàn 01 · Thịt* mà không tự suy. Thêm trường tên lựa chọn đã chụp (cùng nguồn với `items[].options`)
vào `ServiceBoardHistory`, bump hợp đồng, sinh lại `schema.ts`; FE ghi *tên thành phần · lựa chọn* như dòng *Tách theo thành
phần*.
**Acceptance** test backend cho trường mới; Gate 1g xanh; ca FE của Lịch sử đổi theo.
**Nhận việc**
Claude Code tự làm 2026-12-11 trong worktree `VH-dot2`. Backend: câu đọc riêng `sql/lua_chon_lich_su.sql` (tên lựa chọn đã
chụp của từng việc made → served trong ngày, cùng nguồn `order_line_option` với `items[].options`, xếp theo nhóm rồi tên);
`docBang` ghép vào mục lịch sử cùng mốc, người, bàn, trạm, thành phần và tập mã tuỳ chọn đúng bằng `filling_option_ids`;
mục không nhận nhân có `[]`. `bang_van_hanh.sql` không đổi (T-347 xanh), không chép khoá gom (I-019 xanh). Hợp đồng
`0.97.0` → `0.98.0` (khi rebase lên P4A-01 2026-12-11 đổi thành `0.99.0` → `0.100.0`, vì DKL-02 và TKK-01 đã dùng hai số trước), `ServiceBoardHistory.options` bắt buộc; sinh lại `schema.ts`. Test viết trước
`TestI009_BangVanHanhLichSuCoTenLuaChon` (đỏ khi bỏ phần ghép, xanh sau); ca FE *VH-24*. Ban đầu ghi *tên thành phần · lựa chọn*; 2026-12-11 chủ repo chọn rút gọn theo bản
thiết kế: có lựa chọn thì chỉ ghi lựa chọn (*Bàn 01 · Thịt*), không có thì ghi tên thành phần (*Canh*). Ảnh 390 px sáng/tối (dữ liệu mồi có `options`).

[↑ đầu file](#top)

[html]: ../../docs/product/4-fe/thiet_ke/styke/van-hanh-ui-ux-pro-max.html
[khung]: ../../docs/product/4-fe/01-khung-fe.md
[api]: ../../docs/product/3-be/openapi.yaml
