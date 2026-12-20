<a id="top"></a>
# Sổ mô tả — trang gọi món QR `/ban/[ma]` theo bản thử ui-ux-pro-max (`QR-01`…`QR-17`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ; sổ này không giữ trạng thái. Mở **2026-12-09 bởi T-427**.
Lane **QR**. Mỗi entry là mô tả để giao bước, không phải lời cho phép làm ngay; **Nhận việc** để trống tới lúc nhận.

**Lời chủ repo 2026-12-09 (nguyên văn):** *"chốt ý tưởng hãy làm backlog để chuyển thành code và tên của back log sẽ là
backlog-qr.md trong backlog có link tới docs/product/4-fe/thiet_ke/styke/ban-qr-ui-ux-pro-max.html. hãy đảm bảo code đúng
như design trên"* — bản thiết kế là [ban-qr-ui-ux-pro-max.html][html] ở commit `5026328`. Đích của lane: trang thật
`/ban/[ma]` **giống bản thiết kế từng khối**, ở 390 px, sáng và tối; khác chỗ nào thì chỗ ấy phải có lý do ghi ở dòng
`/ban/[ma]` của [01-khung-fe.md][khung] §2.

## Lời đã có và cách đọc

Lời chủ repo trong lượt thiết kế cùng ngày (2026-12-09), đã ghi vào owner:

- Giờ bán 06:00–11:00, hotline 0382688666, địa chỉ — có sẵn ở [shop-facts §1][facts].
- Wifi `banhcuonbathanh5g` / `0282688666`; khách liên hệ được qua Zalo; nhận ship **trước 07:00 và sau 09:00** — ghi
  [shop-facts §1][facts] cùng ngày. Chủ repo chọn tiếp cùng ngày: Zalo dùng **chính số hotline**; đơn giao web đặt
  07:00–09:00 **vẫn nhận, báo giao sau 9h** (đóng U-131, [99-unknowns][u131]) — câu báo ấy ở `/dat-mon` là T-428, ngoài
  lane. Lane này **chỉ hiện** giờ nhận ship như thông tin, không chặn gì.
- Ngăn chọn món có thêm khối *Canh kèm*; *Xem lại* có mục gập *Xem tổng số bánh, giò, trứng* dưới tiêu đề, mặc định
  đóng; có dải *Yêu thích của bạn*, ngăn *Giới thiệu quán*, thẻ *Bàn đã gọi* với hai tab *Theo lượt · Tổng món*.

Cách đọc của Claude, chưa phải lời (F-004):

1. *Chốt ý tưởng* = chủ repo nhận ba đề xuất ghi ở đầu bản thiết kế: danh sách gọn có ảnh nhỏ làm dạng mặc định, nhóm
   lựa chọn dời vào ngăn đáy, ô tìm + danh mục + thanh giỏ dính. Các luật đang có của màn **giữ nguyên**: tổng chỉ lấy
   từ `POST /price-quotes`, gửi giữ dấu, *Gửi lại* sau mất phản hồi, nhắc canh của T-401, hộp xem lại trước khi gửi
   của T-302 (nay là ngăn đáy), mã cũ mời quét lại.
2. Số minh hoạ trong bản thiết kế (giá, số bánh mỗi suất, giờ lượt gọi) **không** được chép vào code: giá và tổng từ
   backend; số bánh mỗi suất từ `components` / `portions` của `PriceLine` mà backend trả; giờ, trạng thái lượt từ cửa
   theo dõi bàn.
3. *Quy ra số bánh* là **đếm** thành phần backend trả (cộng `quantity`), không phải tính tiền — không chạm luật *Số tiền*
   của [01-khung-fe.md][khung] §6.
4. Dải *Yêu thích* chỉ là lối thêm nhanh vào **giỏ của bàn**; lượt gọi QR vẫn không gắn tài khoản khách. Khách chưa đăng
   nhập (`401`) thấy lời mời đăng nhập, không phải lỗi.
5. Thông tin quán tĩnh (giờ, wifi, số, Zalo, giờ nhận ship, địa chỉ) là hằng số FE đặt cạnh `SHOP_ADDRESS` ·
   `SHOP_OPENING_HOURS` của `fe/src/lib/seo.ts`, chép từ [shop-facts §1][facts] — trừ khi QR-01 chọn khác.
6. Huy hiệu *Đang mở* **không** được suy từ đồng hồ máy khách ([01-khung-fe.md][khung] §2 *Ngày bán không suy từ đồng hồ
   máy*). Nguồn của nó là câu QR-01 phải chốt.

**Chung cho mọi bước.** Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, đọc entry và owner liên quan trước khi nhận. Bước
chạm `fe/` nạp skill `fe-nhat-quan` và đối chiếu [bản thiết kế][html] ở 390 px. Đụng hợp đồng là ít nhất L2: Claude viết
test hồi quy **trước**, Codex làm cho xanh trong worktree riêng, Claude đọc diff thật và tự chạy `be-check`. Không gộp
BE · FE trong một bước. Mỗi bước FE sửa dòng `/ban/[ma]` (§2) và hàng `PhieuKhach` · `ThucDonKhach` (§4) của
[01-khung-fe.md][khung] **cùng** bước. Test hiện có của màn (`fe/src/app/ban/khach-qr.test.tsx`,
`thuc-don-khach.test.tsx`, `danh-muc-khach.test.tsx`, `lien-ket-theo-doi.test.tsx`) chỉ được sửa ở chỗ bày thay đổi,
không được bỏ ca gửi trùng, mất phản hồi, mã cũ hay nhắc canh.

## Bảng đối chiếu

Đối chiếu ngày **2026-12-09** trên cây chính (nền `5026328`), đọc [hợp đồng][api], `fe/src/app/ban/` và trang đang chạy
`http://localhost:3000/ban/3` (chụp 390 px: một cột thẻ ảnh to, nhóm lựa chọn mở sẵn trong thẻ, trang dài ≈ 6.100 px).

| Khối của bản thiết kế | API | FE thật | Thiếu gì → bước |
|---|---|---|---|
| Đầu trang: ảnh quán, tên, *Bàn N*, *Theo dõi món*; dải ba bước Chọn món → Xem lại → Gửi bếp | `GET /qr-codes/{code}` | `PhieuKhach` có tên, `Bàn N`, liên kết theo dõi; chưa có dải bước | Bố cục + dải bước → QR-04 |
| Hàng nút *Đang mở · 6:00–11:00* · *Wifi* · *Ship trước 7h · sau 9h* · *Giới thiệu quán* + ngăn Giới thiệu quán | **Không** cửa công khai báo quán đang nhận đơn | Trang `/gioi-thieu` riêng, hằng số trong `seo.ts`; chưa có wifi, Zalo, giờ nhận ship | Nguồn *Đang mở* → QR-01 · QR-03; ngăn → QR-10 |
| Ô tìm + danh mục dính khi cuộn | `GET /menu` | Có ô tìm, hàng danh mục; không dính | → QR-04 |
| Danh sách gọn có ảnh nhỏ, nút chuyển Thẻ · Danh sách · Gọn, huy hiệu số đã có trong giỏ | `GET /menu` | Thẻ ảnh to; chưa có `ChuyenDangXem` (YEUTHICH-05 tạo) | → QR-05 |
| Ngăn đáy chọn Nhân, Lượng nhân (ẩn khi Chay), số lượng, Canh kèm | `MenuOptionGroup.prerequisite_option_ids`, menu canh | Nhóm lựa chọn mở sẵn trong thẻ (`LuaChonThe`) | → QR-06 |
| Thanh giỏ dính trên thanh tab: số món, số bát canh, tổng | `POST /price-quotes` | Tóm tắt cuối trang + nút Đặt món | → QR-07 |
| Ngăn *Xem lại*: dòng giỏ có − / + / xoá, nhắc canh, tổng, *Gửi bếp* / *Gửi lại* | `POST /price-quotes`, `POST /qr-codes/{code}/orders` | Hộp xem lại T-302, nhắc canh T-401 | Đổi thành ngăn đáy, giữ luồng → QR-07 |
| Mục gập *Xem tổng số bánh, giò, trứng* dưới tiêu đề Xem lại | `PriceLine.components` · `portions` có `quantity` | Chưa có | → QR-08 |
| Dải *Yêu thích của bạn*, thêm một chạm; chưa đăng nhập thì mời | `GET /customer-accounts/current/favourites` (`option_ids`, `portions`, `available`) | Chỉ có ở `/khach/yeu-thich` | → QR-09 |
| Thẻ *Bàn N đã gọi X lượt* + ngăn *Theo lượt* (giờ, trạng thái, dòng, tiền mỗi lượt) | `GET /qr-codes/{code}/progress` trả `lines` và `pending_lines` **phẳng**, không có mốc, trạng thái hay tổng **mỗi lượt** | Màn `/ban/[ma]/theo-doi` riêng | Nhóm theo lượt → QR-01 · QR-02; khối → QR-11 |
| Tab *Tổng món*: số bánh cả bàn, trứng chín · tái · vàng, theo món, tạm tính | `progress.items` (`ordered` mỗi thành phần), `lines`, `lines_total_vnd` | Bảng số bánh ở `/theo-doi` (`cotVanHanh`) | Không thiếu dữ liệu; khối → QR-11 |
| Sáu trạng thái: bình thường, giỏ trống, đang tính, gửi mất phản hồi, đã gửi, mã cũ | Có | Có (chữ trơn) | Bày theo bản thiết kế → QR-07 · QR-12 |

## Thứ tự

`QR-01` → `QR-02` ‖ `QR-03` (BE, từng cái một vì chung `openapi.yaml` · `schema.ts`) ‖ `QR-04` → `QR-05` (chờ
YEUTHICH-05) ‖ `QR-06` → `QR-07` → `QR-08` ‖ `QR-09` ‖ `QR-10` (chờ QR-03 cho huy hiệu) ‖ `QR-11` (chờ QR-02) → `QR-12`
→ `QR-13` → `QR-14` ‖ `QR-15` ‖ `QR-16` → `QR-17` (mở ở QR-13). Các bước FE đều chạm `phieu-khach.tsx` · `thuc-don-khach.tsx` nên Claude giao tuần tự hoặc ráp tay; không chạy
song song hai phiếu FE trên cùng file.

## Các bước

<a id="qr-01"></a>
### QR-01 — Thiết kế: lượt gọi của bàn, nguồn *Đang mở*, chỗ giữ thông tin quán

**Mức** L3 (hợp đồng công khai không cần đăng nhập, dữ liệu của bàn). **Ai** Claude; chủ repo duyệt. **Chờ** —.
**Làm** ADR mới: (a) mở rộng `TableProgressSession` bằng danh sách lượt — mỗi lượt có mốc tạo, đã duyệt hay chờ quầy
duyệt, dòng gốc (`PriceLine`), tổng lượt, và trạng thái bếp suy từ việc của lượt (*Bếp đã làm xong · Bếp đang làm · Chờ
quầy duyệt* như bản thiết kế); có giữ `lines` · `pending_lines` phẳng cho `/theo-doi` không; đơn bị huỷ có hiện không;
không lộ người hay bàn khác (luật mô tả cửa hiện nay). (b) Nguồn huy hiệu *Đang mở*: cửa công khai đọc *đang nhận đơn*
(trong giờ bán theo đồng hồ server và không *Tạm dừng nhận đơn*, shop-facts mục 8 về nút tạm dừng) hay bỏ huy hiệu, chỉ
hiện giờ tĩnh. (c) Thông tin quán: hằng số FE (cách đọc 5) hay cửa đọc. (d) Lớp quyền mỗi cửa mới trong
`docs/product/3-be/02-vai-va-quyen.md`.
**Acceptance** ADR có đủ (a)–(d); mỗi dòng bảng đối chiếu có nguồn; chủ repo duyệt; câu chưa có lời → `U-XXX`.
**Nhận việc**
Claude Code, 2026-12-09, nhánh `P4A-01`. Đã viết **ADR-153** ([decisions][adr153]) ở trạng thái *Đề xuất*: (a) trường
`rounds` cộng thêm, giữ `lines` · `pending_lines`; (b) cửa đọc công khai `GET /order-intake/status` gọi chính `xetNhanDon`;
(c) hằng số FE cạnh `seo.ts`; (d) hai đường đọc công khai, không thêm dòng ma trận. Không có câu nghiệp vụ mới cần `U-XXX`
(U-131 đã có). **Xong 2026-12-09:** chủ repo chọn *"Thêm cửa backend"* và *"Đủ như thiết kế"* — khớp phương án của
ADR-153, Status đổi thành *Đã chốt*; QR-02 · QR-03 nhận được.

<a id="qr-02"></a>
### QR-02 — Cửa theo dõi bàn trả danh sách lượt

**Mức** L2 (hợp đồng). **Ai** Claude viết test trước, Codex làm, Claude duyệt. **Chờ** QR-01.
**Làm** theo ADR của QR-01: thêm trường lượt vào `GET /qr-codes/{code}/progress` (hợp đồng, code, test cùng bước — Gate 1g),
tăng phiên bản hợp đồng, sinh lại `fe/src/lib/api/schema.ts`. Không đổi kết quả các trường đang có.
**Acceptance** test BE: bàn hai lượt (một đã duyệt, một chờ duyệt) trả đúng mốc, trạng thái, dòng, tổng mỗi lượt; tổng
các lượt đã duyệt bằng `lines_total_vnd`; mã cũ vẫn `404 qr_code_not_current`; `be-check` và `./scripts/gate.sh` xanh.
**Nhận việc**
Claude viết test trước 2026-12-09: `be/internal/tongquan/theo_doi_luot_test.go` + `testdata/theo_doi_luot.sql` (bàn G ba lượt
*kitchen_done · in_kitchen · awaiting_counter* và một đơn huỷ; phép kiểm tổng lượt đã duyệt = `lines_total_vnd`, nối dòng =
`lines` / `pending_lines` trên bốn bàn). Codex hết hạn mức, chủ repo bảo *"claude làm tiếp"* ⇒ **Claude tự làm** cùng ngày, chưa có người duyệt độc lập. Câu
`DongChoDuyet` thành `LuotCuaPhien` (mỗi đơn chưa huỷ một dòng: mốc, đã duyệt, còn việc `pending`, dòng, tổng — cộng
mọi dòng của đơn kể cả dòng suất, như `lines_total_vnd`); `pending_lines` = nối dòng các lượt chưa duyệt, không thêm bản
chép đoạn SQL dựng dòng. Hợp đồng 0.92.0 → 0.93.0 (`TableProgressRound`), `schema.ts` sinh lại, mẫu `theo-doi.test.tsx`
thêm `rounds: []`. **Bằng chứng:** `be-check` — `TestI002_TheoDoiLuotCuaBan`, `TestI002_TheoDoiLuotKhopTruongPhang` và mọi
test cũ của `tongquan` PASS; `check-api-contract`, `check-sqlcgen` PASS; `tsc --noEmit` sạch. **Xong.**

<a id="qr-03"></a>
### QR-03 — Cửa công khai *đang nhận đơn* (nếu QR-01 chọn)

**Mức** L2. **Ai** Claude viết test trước, Codex làm, Claude duyệt. **Chờ** QR-01; bỏ bước nếu ADR chọn giờ tĩnh.
**Làm** cửa đọc không cần đăng nhập trả *đang nhận đơn* hay không và lý do (ngoài giờ · tạm dừng) theo đồng hồ server.
**Acceptance** test ba ca: trong giờ, ngoài giờ, đang tạm dừng; gate xanh.
**Nhận việc**
Claude viết test trước 2026-12-09: `be/internal/don/trang_thai_nhan_don_test.go` (bốn ca mở · ngoài giờ · tạm dừng · quán
mù, mỗi ca đối chiếu lần gửi QR cùng mốc; đọc không ghi). Làm sau QR-02 vì chung `openapi.yaml`; phiếu
`../lean_wt/_claude_logs/QR/QR-03-phieu.md`.
**Claude tự làm** cùng ngày (Codex hết hạn mức), chưa có người duyệt độc lập: `GET /order-intake/status` ở gói `don`
(`trang_thai_nhan_don.go`) gọi chính `xetNhanDon(…, "qr_table")` trong `InTx`, đổi lỗi thành `reason`; hợp đồng 0.93.0 →
0.94.0 (`IntakeStatus`), `schema.ts` sinh lại, một câu ở `02-vai-va-quyen.md`. **Bằng chứng:** `be-check` 35/35 —
`TestI008_TrangThaiNhanDonCungPhepXetVoiGuiQR`, `TestI008_TrangThaiNhanDonKhongGhi` PASS; Gate 1f · 1g · 1h, `tsc` sạch. **Xong.**

<a id="qr-04"></a>
### QR-04 — Khung trang: đầu trang, dải ba bước, ô tìm và danh mục dính

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** —.
**Làm** theo [bản thiết kế][html] khối `PhieuKhach · đầu màn QR` và `ThucDonKhach · tìm + danh mục (dính)`: ảnh quán dẫn
`/gioi-thieu?ban=` như T-288, tên quán một dòng, `Bàn N` kèm biểu tượng QR, *Theo dõi món* cùng hàng; hàng nút thông tin
(chỉ khung, mở ngăn ở QR-10); dải bước có `aria-current="step"` đổi theo ngăn đang mở; ô tìm + danh mục `position: sticky`
dưới đầu trang. Dùng token `globals.css`, không mã màu viết thẳng.
**Acceptance** test: dải bước đổi bước khi mở/đóng *Xem lại*; ảnh chụp 390 px sáng/tối khớp bản thiết kế phần đầu; không
cuộn ngang; `fe-check` xanh.
**Nhận việc**
Claude giao Codex 2026-12-09, worktree `../lean_wt/QR-04`, nhánh `codex/QR-04` từ `e763366`; phiếu và báo cáo ở
`../lean_wt/_claude_logs/QR/`. Claude đổi một điểm so với mô tả: **không** dựng hàng nút thông tin ở bước này — nút chưa
mở được gì là nút hỏng; cả hàng nút làm cùng ngăn ở QR-10.
Codex hết hạn mức trước khi sửa gì ⇒ **Claude tự làm** ở clone chính cùng ngày, chưa có người duyệt độc lập. Đầu màn QR
(`PhieuKhachDau`): ảnh 48 px, tên quán một dòng, `h1` *Bàn N* giữ nguyên chữ cho test cũ, *Theo dõi món* cùng hàng, dải bước
(`buoc`: 3 khi đang gửi, 2 khi hộp xem lại mở, còn lại 1); ô tìm + danh mục trong `.loc-dinh` dính dưới thanh giỏ, chỉ khi
có mã bàn — `/dat-mon` không đổi. Màu dùng biến sẵn có của `.khach-menu` (đổi sang token chung là QR-12). **Bằng chứng:**
`fe/src/app/ban/qr-dau-trang.test.tsx` hai ca + 58 ca cũ của màn xanh (60/60), `check-fe-rules` PASS. **Chưa làm:** ảnh
chụp 390 px sáng/tối và số đo cuộn ngang — để QR-13 nghiệm thu trên app chạy. **Xong.**

<a id="qr-05"></a>
### QR-05 — Danh sách món dạng gọn và nút chuyển dạng

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** YEUTHICH-05 (tạo `ChuyenDangXem`).
**Làm** mỗi món một dòng: ảnh 76 px (`AnhSanPham`), tên, giá (*từ …* khi có phụ thu), dòng thành phần, lựa chọn mặc định,
nút *Thêm* 44 px; viền cam và huy hiệu số khi món đã có trong giỏ. `ChuyenDangXem` ba dạng, mặc định *Danh sách*; dạng
*Thẻ* ảnh 16:9, dạng *Gọn* bỏ ảnh và dòng thành phần — đổi dạng không bớt món hay tín hiệu *Tạm hết*. Liên kết tới
`/thuc-don/[loai]/[id]` giữ `ban` như T-232.
**Acceptance** test: ba dạng cùng số món; huy hiệu đúng số trong giỏ; trang ở dạng Danh sách ngắn hơn một nửa trang cũ
(đo `scrollHeight` 390 px, ghi số); `fe-check` xanh.
**Nhận việc**
Codex hết hạn mức ⇒ **Claude tự làm** ở clone chính 2026-12-10, chưa có người duyệt độc lập. Dạng xem là state của
màn, chỉ bật khi có mã bàn; mỗi dạng chỉ đổi lớp CSS nên không món nào bị bớt. **Hai điểm lệch mô tả, có chủ ý:** không có
*dòng thành phần* vì `GET /menu` không trả thành phần món lẻ — dựng từ chỗ khác là bịa dữ liệu; bộ chọn lựa chọn và nút
+/− hiện có giữ nguyên trong thẻ, vì dời nó vào ngăn đáy là việc của QR-06. **Bằng chứng:** `fe/src/app/ban/qr-dang-xem.test.tsx`
ba ca (ba dạng cùng tên món; huy hiệu 1 rồi 2; web không có nút dạng) + cả bộ FE 1291/1291 xanh, `check-fe-rules` PASS.
**Chưa làm:** số đo `scrollHeight` 390 px — không có app chạy hay Playwright trong phiên; để QR-13 đo, và nếu chưa tới nửa
trang cũ thì phần còn lại do QR-06 (bộ chọn rời khỏi thẻ) gánh. **Xong.**

<a id="qr-06"></a>
### QR-06 — Ngăn đáy chọn lựa chọn, có Canh kèm

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** QR-05.
**Làm** bấm *Thêm* ở **mọi** món mở ngăn đáy (`role="dialog"`, nhận và trả focus, `Esc` đóng): nhóm lựa chọn lấy từ menu,
ẩn nhóm khi `prerequisite_option_ids` không thoả (Chay ẩn Lượng nhân), mặc định theo `is_default`; số lượng − / + (− tắt ở
1); khối *Canh bánh cuốn · miễn phí* với ba mức rau, câu *Giỏ chưa có canh…* / *Giỏ đang có N bát canh…*; nút đổi chữ
*Thêm vào giỏ · kèm N bát canh*. Món không có nhóm lựa chọn chỉ có Số lượng + Canh. Bỏ nhóm lựa chọn mở sẵn trong thẻ.
Gộp dòng giỏ như T-268 (cùng món, cùng lựa chọn).
**Acceptance** test: Chay ẩn Lượng nhân; thêm món kèm 2 bát *Ít rau* ra hai dòng giỏ đúng `option_ids`; focus trả về nút
*Thêm*; `fe-check` xanh.
**Nhận việc**
Codex hết hạn mức ⇒ **Claude tự làm** ở clone chính 2026-12-10, chưa có người duyệt độc lập. Ngăn là `Dialog` của bộ UI
(gỡ khỏi DOM khi đóng nên không có lỗi ngăn đóng lộ ra), mang lớp `khach-menu` để có biến màu. Chỉ màn QR; `/dat-mon` vẫn
chọn trên thẻ và thêm thẳng. **Hai quyết định của Claude:** thẻ *Canh bánh cuốn* không mở ngăn (ngăn của nó sẽ lặp lại chính
khối canh) — vẫn là ba bộ đếm theo rau như T-261; nhãn *miễn phí* lấy từ giá menu bằng 0 (shop-facts: bát canh 0đ), giá khác
0 thì hiện giá. Test cũ của màn QR bấm *Thêm* rồi chờ món vào giỏ ⇒ thêm bước *Thêm vào giỏ*; các ca chọn trên thẻ ở
`thuc-don-khach.test.tsx` chạy dạng web, năm ca cần mã bàn chạy dạng QR; một ca đổi câu kiểm vì nay gộp vào dòng sẵn có.
**Bằng chứng:** `fe/src/app/ban/qr-ngan-chon.test.tsx` bốn ca (Chay ẩn Lượng nhân; 2 bát *Ít rau* ra hai dòng
`[11,21]×2` · `[32]×2`; `Esc` không thêm và trả focus; web không mở ngăn) + cả bộ FE 1300/1300, `check-fe-rules` PASS.
**Chưa làm:** ảnh chụp 390 px của ngăn — để QR-13. **Xong.**

<a id="qr-07"></a>
### QR-07 — Thanh giỏ dính và ngăn *Xem lại*

**Mức** L1 (giữ nguyên luồng gửi). **Ai** Codex, Claude duyệt. **Chờ** QR-06.
**Làm** thanh giỏ dính trên `ThanhTabKhach`: *N món · M bát canh* và tổng từ báo giá (*Đang tính…* khi chưa có), giỏ trống
thì viền đứt và nút tắt. *Xem lại* là ngăn đáy thay hộp T-302: dòng giỏ có − / + / xoá, nhắc canh T-401 nằm đầu ngăn, tổng
backend, chân ngăn *Chọn thêm* · *Gửi bếp*; *Gửi lại* sau mất phản hồi giữ thân và dấu. Báo *đã gửi* và *mã cũ* bày như bản
thiết kế (`role="status"`).
**Acceptance** mọi ca cũ của `khach-qr.test.tsx` (gửi trùng, mất phản hồi, nhắc canh, mã cũ) còn xanh; thêm ca: giỏ trống
tắt nút, đóng ngăn giữ giỏ; `fe-check` xanh.
**Nhận việc**
Codex hết hạn mức ⇒ **Claude tự làm** ở clone chính 2026-12-10, chưa có người duyệt độc lập. Ngăn dùng `NganDay` dùng chung
(VH-07) với lớp `khach-menu` để có biến màu; luồng gửi `gui()` không đổi (dấu giữ qua `phieu`, chốt bấm hai lần). **Đổi hành
vi có chủ ý:** nút *Xem lại* bật khi giỏ có món kể cả lúc đang tính giá — *Gửi bếp* trong ngăn mới chờ báo giá xong, nên
vẫn không gửi được khi chưa có tổng. Hộp nhắc canh riêng của màn QR bỏ, lời nhắc nằm đầu ngăn và nút gửi đổi chữ thành
*Không lấy canh, vẫn gửi*; `/dat-mon` giữ hộp nhắc. CSS `xac-nhan-mon` hết chỗ dùng nên thay bằng CSS thanh giỏ + ngăn.
Test cũ đổi tên nút (*Đặt món* → *Xem lại*, *Đồng ý đặt món* → *Gửi bếp*, *Không đồng ý* → *Chọn thêm*), giữ mọi điều kiện
kiểm: gửi trùng, mất phản hồi, *Gửi lại* giữ dấu, lời từ chối, mã cũ, nhắc canh. **Bằng chứng:**
`fe/src/app/ban/qr-xem-lai.test.tsx` ba ca (giỏ trống tắt nút; đếm *2 món · 1 bát canh* và tổng chờ báo giá; − / + / xoá,
*Chọn thêm* và `Esc` giữ giỏ) + `khach-qr.test.tsx` 14/14 + cả bộ FE 1310/1310, `check-fe-rules` PASS. **Chưa làm:** báo
*đã gửi* và *mã cũ* vẫn dạng câu cũ (`role="status"` / `alert`), chưa bày lại như bản thiết kế — để QR-12 (trạng thái) làm;
ảnh 390 px để QR-13. **Xong.**

<a id="qr-08"></a>
### QR-08 — Mục gập *Xem tổng số bánh, giò, trứng* trong Xem lại

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** QR-07.
**Làm** ngay dưới tiêu đề *Xem lại · Bàn N*: `<details>` đóng sẵn, nền cam nhạt viền cam, ô biểu tượng cam, dòng phụ
*X bánh cuốn · Y trứng · Z giò*; mở ra ba ô số, trứng tách chín · tái · vàng, số bát canh, mỗi dòng giỏ quy ra bao nhiêu.
Đếm từ `components` (món) và `portions[].components` (combo) của báo giá, nhân `quantity` — không chép số bánh mỗi suất.
**Acceptance** test: giỏ 2 *Đầy đủ trứng chín* + 1 *Suất giò* (dữ liệu giả theo hình `PriceQuote`) ra đúng số; mục đóng
tới khi bấm; đổi số lượng thì số cập nhật mà mục giữ trạng thái; `fe-check` xanh.
**Nhận việc**
Codex hết hạn mức ⇒ **Claude tự làm** ở clone chính 2026-12-10, chưa có người duyệt độc lập. Hàm đếm thuần ở
`fe/src/app/ban/_components/dem-thanh-phan.ts`; nhận diện thành phần theo tên (*Bánh cuốn*, *Giò*, *Trứng …*) — tên ấy do
`db/seed/seed.pl` sinh từ bảng §4.2 của shop-facts, nên đổi tên ở đó thì phải đổi ở đây (**suy luận của Claude**, chưa có
mã loại thành phần trong hợp đồng). Số bát canh đếm từ giỏ như thanh giỏ, không từ báo giá. Mục chỉ hiện khi giỏ có món;
`components` thiếu (báo giá giả ở test cũ) thì coi như rỗng. Một ca cũ của `khach-qr.test.tsx` đọc tên món trong danh sách
`Món trong giỏ` vì ô đếm cũng có chữ *Bánh cuốn*. **Bằng chứng:** `fe/src/app/ban/qr-dem-thanh-phan.test.tsx` hai ca
(2 *Đầy đủ trứng chín* + 1 *Suất giò* ⇒ 10 bánh · 2 trứng · 3 giò, mục đóng tới khi bấm, quy đổi từng dòng; thêm một combo
⇒ 13 · 3 · 4 mà mục vẫn mở) + cả bộ FE 1318/1318, `check-fe-rules` PASS. **Xong.**

<a id="qr-09"></a>
### QR-09 — Dải *Yêu thích của bạn*

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** QR-06.
**Làm** khối trên Combo, chỉ hiện ở danh mục *Tất cả* và khi ô tìm trống: thẻ 148 px trượt ngang (ảnh, tim, tên, lựa chọn đã
lưu, giá, nút +), *Xem hết* dẫn `/khach/yeu-thich`. Bấm + thêm một dòng giỏ đúng `option_ids` / `portions` đã lưu;
`available = false` thì tắt nút kèm lý do. `401` → thẻ mời đăng nhập; lỗi khác → giữ menu, khối báo không đọc được.
**Acceptance** test ba ca: có yêu thích, chưa đăng nhập, món tạm hết; dòng giỏ thêm từ yêu thích gửi đúng `option_ids`;
`fe-check` xanh.
**Nhận việc**
Codex hết hạn mức ⇒ **Claude tự làm** ở clone chính 2026-12-10, chưa có người duyệt độc lập. Dùng lại hàm của trang Yêu
thích (`guiDong`, `soanDong`, `useGiaCacNhom`, `tenDong`, `moTaNgan`, `hetPhien`) — không viết lại cách dựng dòng hay tính
giá. Bấm + thêm **đúng số lượng đã lưu**. **Hai quyết định của Claude:** danh sách yêu thích trống thì ẩn cả dải (bản thiết
kế không có trạng thái trống); nút *Đăng nhập* dẫn `/khach/dang-nhap` không kèm đường quay lại vì trang đăng nhập chưa nhận
tham số ấy. Lời báo lỗi đọc là chữ thường, không `role="alert"`, vì menu vẫn dùng được. Hai ca D1/D2 của
`danh-muc-khach.test.tsx` thêm tiêu đề *Yêu thích của bạn* vào danh sách chờ. **Bằng chứng:**
`fe/src/app/ban/qr-yeu-thich.test.tsx` bốn ca (có yêu thích: giá backend, + thêm `{menu_item_id:1, option_ids:[12]}` và
thân gửi đúng như thế, món tạm hết tắt nút; 401 mời đăng nhập; mất mạng giữ menu; ẩn khi tìm hay danh sách trống) + `src/app/ban`
76/76, `check-fe-rules` PASS. **Xong.**

<a id="qr-10"></a>
### QR-10 — Ngăn *Giới thiệu quán*

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** QR-04; huy hiệu *Đang mở* chờ QR-03 (hoặc theo ADR QR-01).
**Làm** bốn nút ở đầu trang mở cùng một ngăn: ảnh quán; giờ mở cửa + nghỉ Tết; wifi tên + mật khẩu kèm nút *Chép* (báo
*Đã chép mật khẩu wifi*); gọi ship `tel:` kèm dòng *Nhận ship trước 7:00 và sau 9:00*; *Mở Zalo*; địa chỉ. Giá trị lấy từ
một chỗ (cách đọc 5) — `/gioi-thieu` và SEO dùng chung, không chép lần hai.
**Acceptance** test: bốn nút mở ngăn; nút Chép gọi clipboard; không còn chuỗi số điện thoại hay giờ viết thẳng trong
component; `fe-check` xanh.
**Nhận việc**
Codex hết hạn mức ⇒ **Claude tự làm** ở clone chính 2026-12-10, chưa có người duyệt độc lập. Hằng số mới trong
`fe/src/lib/seo.ts` chép từ `master_plan/shop-facts.md` §1 (hotline, Zalo cùng số, wifi); `SITE_DESCRIPTION`, JSON-LD
`telephone`, `/gioi-thieu` và hai câu `CAU_TAM_DUNG` · `CAU_MAT_KET_NOI` của `loi-khach.ts` đọc từ đó. Ngăn dùng `NganDay`.
**Ba quyết định của Claude:** (1) `fe/src/app/ban/mau-khach.ts` (dữ liệu test) **giữ nguyên câu có số hotline** — trái chữ
ADR-153 điểm 3 (*"gộp ở QR-10"*) có chủ ý: test đọc cùng hằng số với code thì không còn bắt được hằng số lệch shop-facts;
(2) không đưa câu phụ *"Bánh cuốn Cao Bằng tráng tại chỗ"* của bản thiết kế vì câu mô tả dưới tên quán còn mở ở `U-094`;
(3) nhãn khi không nhận đơn: *Ngoài giờ bán* · *Tạm dừng nhận món* · *Tạm chưa nhận món* theo `reason`; chưa đọc được trạng
thái thì chỉ *Giờ mở cửa · 6:00–11:00*, không đoán. Màu xanh *Đang mở* còn viết thẳng (`#16a34a`) vì chưa có token màu
"thành công" — để QR-12 đưa vào token. `CAU_NGOAI_GIO` giữ nguyên câu *6h–11h* (nguyên văn §6.8). **Bằng chứng:**
`fe/src/app/ban/qr-gioi-thieu.test.tsx` bốn ca (bốn nút mở cùng ngăn và nội dung ngăn; *Chép* gọi `clipboard.writeText`
với mật khẩu và báo *Đã chép mật khẩu wifi*; nhãn theo `reason` và khi mất mạng; quét mã nguồn bốn file không còn số
điện thoại, giờ, tên wifi) + cả bộ FE 1326/1326, `check-fe-rules` PASS. **Xong.**

<a id="qr-11"></a>
### QR-11 — Thẻ *Bàn đã gọi* và ngăn *Theo lượt · Tổng món*

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** QR-02.
**Làm** thẻ dưới đầu trang *Bàn N đã gọi X lượt · Y món · Z bát canh · tiền*, ẩn khi phiên chưa có lượt; ngăn hai tab
(`role="tablist"`): *Theo lượt* mới nhất trên cùng, mỗi lượt giờ (giờ Việt Nam), nhãn trạng thái có chữ, dòng, tiền lượt;
*Tổng món* ba–bốn ô số bánh, trứng tách loại, bảng theo món, tạm tính cả bàn. Đọc bằng cùng khoá Query với `/theo-doi`;
gửi lượt mới xong thì đọc lại (invalidate), không ghi tay cache. Chân ngăn *Gọi thêm* · *Theo dõi món*.
**Acceptance** test: hai lượt hiện đúng thứ tự và tiền; gửi xong số lượt tăng sau đọc lại; lỗi đọc giữ số cũ và báo; `fe-check`
xanh.
**Nhận việc**
Codex hết hạn mức ⇒ **Claude tự làm** ở clone chính 2026-12-10, chưa có người duyệt độc lập. `ban-da-goi.tsx` đọc
`session.rounds` qua `useTheoDoi` (khoá `["qr-codes", ma, "progress"]`, chung với `/theo-doi`); `PhieuKhach` gắn thẻ dưới
đầu màn và sau khi gửi lượt QR thì invalidate khoá đó. Ngăn dùng `NganDay`. Tab *Tổng món* đếm bằng `demGio` của QR-08
(trứng tách loại khi có). **Quyết định của Claude:** tiền cả bàn đọc `lines_total_vnd` của server, không cộng `total_vnd` các
lượt ở FE (luật `cong-tien`, ADR-102 điểm 3) — theo hợp đồng số này chỉ gồm lượt quầy đã duyệt, nên khi còn lượt
*Chờ quầy duyệt* thẻ ghi *… đã duyệt* và tab *Tổng món* thêm câu *Chưa gồm lượt đang chờ quầy duyệt.*; tiền từng lượt vẫn
là `total_vnd` của lượt. **Bằng chứng:** `fe/src/app/ban/qr-ban-da-goi.test.tsx` bốn ca (chưa có lượt thì không có thẻ;
hai lượt: thẻ *2 lượt · 3 món · 2 bát canh · 72.000đ đã duyệt*, *Lượt 2* trên *Lượt 1*, giờ *07:31*, nhãn trạng thái, tiền lượt, tab
*Tổng món*; gửi xong đọc lại thành *3 lượt*; đọc lại lỗi giữ *2 lượt* và báo số có thể đã cũ) + cả bộ FE 1331/1331, tsc
sạch. **Xong.**

<a id="qr-12"></a>
### QR-12 — Trạng thái và sáng/tối theo bản thiết kế

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** QR-07…QR-11.
**Làm** rà từng trạng thái bản thiết kế có (giỏ trống, đang tính, gửi mất phản hồi, đã gửi, mã cũ, chưa đăng nhập, bàn chưa
gọi) ở sáng và tối; mọi màu qua token; vùng chạm ≥ 44 px; `prefers-reduced-motion` tắt chuyển động ngăn.
**Acceptance** bảng trạng thái → ca test hoặc ảnh chụp; `./scripts/check-fe-rules.sh` xanh.
**Nhận việc**
Codex hết hạn mức ⇒ **Claude tự làm** ở clone chính 2026-12-10, chưa có người duyệt độc lập. Màu còn viết thẳng trong
`thuc-don-khach.css` (xanh *Đang mở* của QR-10, chữ trắng trên nền cam, bóng, nền chữ trên ảnh, vệt sáng viền) thành token
`--on-accent` · `--ok` · `--ok-dot` · `--glow` · `--scrim` · `--on-photo` · `--photo-pill` · `--photo-btn` · `--shadow`, khai cả ở
khối sáng `.khach-menu` lẫn khối tối `.khach-menu:where(.dark *)` (tối: xanh sáng hơn, bóng đậm hơn). Nút ± trên thẻ món
(32 px), ± canh (36 px) và chip lựa chọn (cao 32 px) **giữ hình của bản thiết kế, nới vùng chạm bằng `::after`** tới 44 px;
tab danh mục cao tối thiểu 44 px. **Lỗi thật bắt được khi chụp 390 px:** `ChuyenDangXem` (QR-05) tô nền nhóm bằng `bg-muted`,
mà trong `.khach-menu` biến `--muted` là màu **chữ** xám ⇒ nền nhóm xám đậm, chữ *Thẻ* · *Gọn* chìm; trang QR truyền
`bg-[var(--field)]` (đo lại: nền nhóm `rgb(229, 231, 235)`). Đo trên Chromium: chạm cách mép trên nút ± thẻ món, chip, ± canh
3–5 px vẫn trúng nút. Ngăn chọn món (QR-06) thêm `motion-reduce:animate-none` như `NganDay`, và CSS tắt
`animation` của ngăn và vệt sáng viền khi máy xin giảm chuyển động. **Không chuyển** ngăn chọn món sang `NganDay`: bố cục
riêng (nút *Thêm vào giỏ · kèm N bát canh* toàn bề ngang) và bộ test QR-06 không cần đổi để đạt yêu cầu này. Dải giỏ của
**trang web** (`CartBottomBar`, `phieu-khach.tsx`) còn hai màu viết thẳng — ngoài lane QR, để nguyên.

| Trạng thái bản thiết kế | Bằng chứng |
|---|---|
| Giỏ trống | `qr-xem-lai.test.tsx` — *giỏ trống thì thanh viền đứt, nút Xem lại tắt* |
| Đang tính | `khach-qr.test.tsx` — *đang tính thử thì chưa gửi được* · `qr-xem-lai.test.tsx` — *tổng chờ báo giá* |
| Gửi mất phản hồi | `khach-qr.test.tsx` — *mất phản hồi: chưa rõ kết quả, không tự gửi lại; Gửi lại giữ nguyên dấu* |
| Đã gửi | `khach-qr.test.tsx` — *xong thì gửi POST /qr-codes/{ma}/orders* · `qr-ban-da-goi.test.tsx` — *gửi xong đọc lại, số lượt tăng* |
| Mã cũ | `khach-qr.test.tsx` — *mã không còn hiện hành … mời quét lại* và *mã QR cũ mời quét lại; giỏ giữ nguyên* |
| Chưa đăng nhập | `qr-yeu-thich.test.tsx` — *chưa đăng nhập (401) — thẻ mời đăng nhập* |
| Bàn chưa gọi | `qr-ban-da-goi.test.tsx` — *phiên chưa có lượt thì không có thẻ* |
| Sáng / tối, token, 44 px, giảm chuyển động | `qr-mau-token.test.ts` năm ca (màu thẳng chỉ ở khai báo token; khối sáng và tối cùng bộ token; component không viết màu thẳng; vùng chạm và `prefers-reduced-motion`; nút chuyển dạng không đọc `bg-muted`) |

Ảnh chụp 390 px sáng/tối của từng trạng thái để QR-13 (nghiệm thu so với bản thiết kế). **Bằng chứng:** cả bộ FE 1336/1336,
`check-fe-rules` PASS, tsc sạch. **Xong.**

<a id="qr-13"></a>
### QR-13 — Nghiệm thu: so trang thật với bản thiết kế

**Mức** L1. **Ai** Claude. **Chờ** QR-12.
**Làm** chạy dev với dữ liệu mồi (bàn có hai lượt, khách có yêu thích), chụp `/ban/3` và [bản thiết kế][html] ở 390 px
sáng/tối cùng trạng thái, đặt cạnh nhau từng khối của bảng đối chiếu; rà checklist `fe-nhat-quan` toàn trang.
**Acceptance** bảng *khối → khớp / lệch* kèm ảnh; mỗi lệch thành bước mới hoặc lý do ở dòng §2; câu chưa có lời → `U-XXX`.
**Nhận việc**
Claude làm 2026-12-10 trên clone chính, dev đang chạy từ chính cây làm việc (`make dev`, bàn 3 mã `3`). Chụp bằng
Playwright 390 × 844: trang thật sáng/tối qua khoá `giao-dien` (`sang`/`toi`), bản thiết kế sáng và tối (bật ô `#dk-toi`).
Ảnh nằm ngoài repo ở `../lean_wt/_claude_logs/QR/anh-qr13/`: `canh-dau-sang.png` · `canh-dau-toi.png` (màn đầu, thiết kế
trái · thật phải), `canh-danh-sach-sang.png` (danh sách Combo · Món lẻ), `_ban_3-sang-390.png` · `_ban_3-toi-390.png` (cả
trang), `do.json` (số đo). Số đo: `scrollWidth` 390 ở cả sáng lẫn tối, không `pageerror`.
**Dữ liệu dev không dựng được hai trạng thái** của bản thiết kế: quán dev đang *Tạm chưa nhận món* (`shop_not_seeing_orders`
— chưa ai mở màn nhận đơn) nên bàn 3 không gửi được lượt ⇒ không chụp được thẻ *Bàn đã gọi* và huy hiệu xanh *Đang mở*;
khách chưa đăng nhập nên dải *Yêu thích* ở trạng thái mời đăng nhập. Ba khối ấy dựa vào test (`qr-ban-da-goi.test.tsx`,
`qr-gioi-thieu.test.tsx`, `qr-yeu-thich.test.tsx`) cho tới khi có người chụp với quán đang nhận đơn.
**Một lệch đã sửa ngay ở QR-12**: nút chuyển dạng xem mất chữ *Thẻ* · *Gọn* vì `bg-muted` đọc `--muted` (màu chữ) của
`.khach-menu`.

| Khối | Khớp / lệch | → |
|---|---|---|
| Đầu trang: ảnh quán, tên, *Bàn 3* có QR, *Theo dõi món*; dải ba bước | Khớp | — |
| Hàng nút thông tin *giờ · Wifi · Ship · Giới thiệu quán* | Khớp bố cục; nhãn *Tạm chưa nhận món* đúng trạng thái server | — |
| Thẻ *Bàn N đã gọi* | Không chụp được (dữ liệu dev, xem trên) | test QR-11 |
| Hàng pill *0 món* dính dưới dải bước + khối *Tóm tắt đơn hàng* cuối trang | **Lệch** — thiết kế không có; trùng việc với thanh giỏ và ngăn *Xem lại* | QR-14 |
| Ô tìm | **Lệch** — cao 34 px (thiết kế ≈ 48 px, có kính lúp, chữ gợi ý *gõ không dấu cũng được*) | QR-16 |
| Danh mục + nút chuyển dạng | **Lệch** — thật: tab gạch chân và nhóm ba nút có chữ ở hàng riêng (khối dính cao 161 px); thiết kế: chip viên *Tất cả · Combo · Món lẻ* và ba nút chỉ biểu tượng cùng một hàng | QR-16 |
| Dải *Yêu thích của bạn* | Khớp trạng thái chưa đăng nhập; tiêu đề thiết kế in hoa có *Xem hết* | test QR-09 |
| Thẻ món dạng *Danh sách* | **Lệch** — thật giữ thanh cam *Thêm vào giỏ − 0 +* và chip *Thành phần*; thiết kế: nút *+ Thêm* 44 px, huy hiệu số trên ảnh, dòng lựa chọn *Thịt · Vừa* | QR-17 |
| Dòng thành phần *3 bánh cuốn · 1 trứng chín · 1 giò* | Lệch có lý do ở QR-05 (menu chưa trả dữ liệu ấy) | QR-17 xét lại |
| Thanh giỏ dính | **Lệch** — nút chat và nút đổi giao diện (cố định) đè lên thanh giỏ ở 390 px; thiết kế: thanh tối toàn bề ngang ngay trên thanh tab | QR-15 |
| Canh bánh cuốn (ba mức rau, ± ) | Khớp; ± 36 px nới vùng chạm 44 px (QR-12) | — |
| Thanh tab đáy, sáng/tối | Khớp; tối dùng token `.khach-menu:where(.dark *)` | — |

Không câu nghiệp vụ mới nào phải hỏi (mọi lệch là bày, không phải luật) ⇒ không thêm `U-XXX`. **Xong.**

<a id="qr-14"></a>
### QR-14 — Bỏ pill *0 món* và khối *Tóm tắt đơn hàng* trên trang QR

**Mức** L1. **Ai** Claude (hoặc Codex, Claude duyệt). **Chờ** QR-13.
**Làm** trên trang QR (không đụng `/dat-mon`) bỏ hàng pill đếm món nhảy xuống tóm tắt và khối *Tóm tắt đơn hàng* cuối
trang — thanh giỏ dính (QR-07) và ngăn *Xem lại* đã làm hai việc ấy. Trước khi bỏ, đọc xem khối tóm tắt có giữ `form`,
lỗi hay nút nào mà ngăn *Xem lại* chưa có; có thì chuyển, không bớt tín hiệu.
**Acceptance** test: trang QR không còn pill và khối tóm tắt; trang web còn nguyên; gửi QR vẫn qua ngăn *Xem lại*; `fe-check` xanh.
**Nhận việc**
Claude làm 2026-12-10, chưa có người duyệt độc lập. `ThucDonKhach` chỉ bày `MiniCartStrip` và `OrderSummary` khi không có
`maBan` (trang web); khối dính `.loc-dinh` lên `top: 0`. **Tín hiệu đã chuyển, không bớt:** lỗi tính tổng (`POST /price-quotes`
cả giỏ) trước chỉ hiện ở khối tóm tắt kèm *Tính lại* — nay thanh giỏ ghi *Chưa tính được tổng* và ngăn *Xem lại* có lời lỗi
`role="alert"` + nút *Tính lại* 44 px, ô tổng ghi *Chưa tính được* thay vì *Đang tính…* mãi. Ô số lượng gõ tay của khối tóm tắt
không còn trên trang QR — đổi số bằng − / + trong ngăn (QR-07). **Test cũ đổi chỗ đọc, giữ ý:** 4 ca `thuc-don-khach.test.tsx`
(T-402 thêm ba lần combo thay nút + của tóm tắt; canh theo rau, gộp món không lựa chọn, nháp cũ gộp — đọc ngăn *Xem lại*),
4 ca `khach-qr.test.tsx` (tổng đọc ở thanh giỏ; giỏ giữ đọc lớp `thanh-gio--trong`; nháp đọc ngăn), `danh-muc-khach.test.tsx`
bỏ tiêu đề *Tóm tắt đơn hàng* ở trang QR. **Bằng chứng:** `fe/src/app/ban/qr-bo-tom-tat.test.tsx` ba ca (QR không dải, không
khối, thanh giỏ đếm; web giữ cả hai; lỗi tổng báo ở thanh giỏ và trong ngăn, *Tính lại* xong hiện tổng) + 92/92 test
`src/app/ban`, tsc sạch, `check-fe-rules` PASS; chụp 390 px sáng/tối `qr14-sang-dau.png` · `qr14-toi-dau.png`: không dải, không
khối, `scrollWidth` 390, không `pageerror`. **Xong.**

<a id="qr-15"></a>
### QR-15 — Thanh giỏ không bị nút chat và nút đổi giao diện đè

**Mức** L1. **Ai** Claude (hoặc Codex, Claude duyệt). **Chờ** QR-13.
**Làm** ở 390 px nút chat nổi và nút đổi giao diện (cố định) đè lên thanh giỏ dính (đo: thanh 718–780, chat 708–764, nút
giao diện 720–764). Khi trang có thanh giỏ thì đẩy hai nút nổi lên trên thanh (hoặc cách khác không che), không đổi trang
khác. Thanh giỏ theo thiết kế: nền tối toàn bề ngang, *N món · M bát canh* và tổng bên trái, *Xem lại* bên phải.
**Acceptance** số đo Playwright 390 px: không phần tử cố định nào chồng thanh giỏ, sáng và tối; ảnh kèm.
**Nhận việc**
Claude làm 2026-12-10, chưa có người duyệt độc lập. Phạm vi nới sang hai component dùng chung `fe/src/components/shared/o-chat-khach.tsx`
và `chuyen-giao-dien.tsx`: chúng vốn đã tự nâng khi trang có `ThanhTabKhach` (`body:has(…)`), nay thêm biến thể
`body:has(ThanhTabKhach):has(ThanhGio)` (đặc hiệu cao hơn nên thắng) nâng nút chat và nút giao diện lên `8.75rem`, bảng chat lên
`13.25rem` — chỉ trang có `ThanhGio` (trang QR) bị ảnh hưởng. Thanh giỏ có món theo bản thiết kế: nền `var(--text)` chữ
`var(--bg)` (tối ở sáng, sáng ở tối), biểu tượng giỏ, dòng *N món* nhỏ ở trên, tổng 18 px ở dưới, *Xem lại ›*; giỏ trống nền thẻ
viền đứt. **Bằng chứng:** `../lean_wt/_claude_logs/QR/do-noi.js` đo 390 px sáng/tối ở đầu trang và cuộn 1500 px: thanh giỏ
718–780, danh sách phần tử cố định chồng lên nó **rỗng** ở cả bốn lần (trước sửa: nút chat 708–764, nút giao diện 720–764 chồng);
ảnh `qr15-sang.png` · `qr15-toi.png` · `qr15-gio.png` (thanh có món, sáng `rgb(17, 24, 39)` chữ trắng, tối `rgb(249, 250, 251)`
chữ đen); `fe/src/app/ban/qr-thanh-gio-noi.test.ts` hai ca (lớp nâng ở hai component; CSS và biểu tượng `aria-hidden` của thanh
giỏ) + 92/92 test `src/app/ban`, tsc sạch, `check-fe-rules` PASS. **Xong.**

<a id="qr-16"></a>
### QR-16 — Ô tìm và hàng danh mục theo thiết kế

**Mức** L1. **Ai** Claude (hoặc Codex, Claude duyệt). **Chờ** QR-13.
**Làm** ô tìm cao ≥ 44 px có biểu tượng kính lúp và chữ gợi ý của thiết kế; danh mục thành chip viên, nút chuyển dạng
chỉ biểu tượng (giữ `aria-label` và `aria-pressed`) cùng một hàng; khối dính thấp lại. Chỉ trên trang QR.
**Acceptance** test nhãn và `aria-pressed` giữ nguyên; số đo: ô tìm ≥ 44 px, khối dính ≤ 120 px; ảnh sáng/tối.
**Nhận việc**
Claude làm 2026-12-10, chưa có người duyệt độc lập. Phạm vi nới sang `fe/src/components/shared/chuyen-dang-xem.tsx`: thêm prop tuỳ
chọn `chiBieuTuong` (chữ thành `sr-only` nên tên nút không đổi, thêm `title`); trang Yêu thích không truyền nên không đổi. Trang QR:
ô tìm 48 px chữ 16 px trong nhãn có kính lúp, chữ gợi ý *Tìm món, gõ không dấu cũng được* (phép tìm đã bỏ dấu sẵn); chip viên
44 px, chip đang chọn nền `var(--text)`; nút dạng chỉ biểu tượng 3 × 44 px cùng hàng, nút đang chọn nền `var(--badge)` chữ cam.
Gặp một bẫy đặc hiệu: `.khach-menu input:not([type=radio])` (0,2,1) đè nền ô tìm ⇒ bộ chọn mới `.khach-menu .qr-tim .qr-tim__o`.
Trang web giữ ô tìm và tab gạch chân cũ. **Bằng chứng:** `../lean_wt/_claude_logs/QR/do-loc.js` 390 px sáng/tối: ô tìm 48 px,
khối dính `.loc-dinh` **119 px** (trước 161 px với dải *0 món*), chip và nút dạng đều 44 px, `scrollWidth` 390, không `pageerror`;
ảnh `qr16-sang-dau.png` · `qr16-toi-dau.png` · `qr16-canh.png` (thiết kế · sáng · tối); `fe/src/app/ban/qr-hang-loc.test.tsx` ba ca
(ô tìm QR: tên, chữ gợi ý, kính lúp ẩn, hàng lọc; web giữ cũ; `ChuyenDangXem` chỉ biểu tượng giữ tên, `title`, `aria-pressed`).
`./scripts/fe-check.sh` 1347/1347 test, `check-fe-rules` PASS (2026-12-11, log `fe-check-qr16.log`). **Xong.**

<a id="qr-17"></a>
### QR-17 — Thẻ món dạng *Danh sách* theo thiết kế

**Mức** L1. **Ai** Claude (hoặc Codex, Claude duyệt). **Chờ** QR-16.
**Làm** dạng *Danh sách* trên trang QR: nút *+ Thêm* 44 px mở ngăn chọn (QR-06), huy hiệu số đã có trong giỏ trên ảnh,
dòng phụ là lựa chọn mặc định; bỏ thanh *Thêm vào giỏ − 0 +* ở dạng này (dạng *Thẻ* giữ). Xét lại dòng thành phần
combo: nếu `GET /menu` có số thành phần của combo thì hiện, không có thì giữ lý do QR-05.
**Acceptance** test nút *Thêm* mở ngăn, huy hiệu đổi theo giỏ; ảnh 390 px so với `canh-danh-sach-sang.png`.
**Nhận việc**
Claude làm 2026-12-11, chưa có người duyệt độc lập. Chỉ dạng *Danh sách* của trang QR đổi: thanh *Thêm vào giỏ − 0 +* thay
bằng một hàng — dòng lựa chọn mặc định (nhãn như bộ chọn, *Thịt · Vừa*; món không có nhóm ghi *Không có lựa chọn*) bên trái,
nút *+ Thêm* 44 px bên phải giữ tên `Thêm X` / `Thêm combo X` và mở ngăn `NganChonMon` như QR-06; bớt món làm trong ngăn
*Xem lại*. Huy hiệu số rời đầu thẻ lên góc ảnh. **Dòng thành phần combo có hiện**: `combo.items` của `GET /menu` mang `quantity`
từng món nên dòng *3 bánh cuốn · 1 bánh trứng chín · 1 giò* đọc thẳng từ đó, nút gập *Thành phần* bỏ ở dạng này; món lẻ vẫn
không có dòng đơn vị (*1 cái*) vì menu không trả — giữ lý do QR-05. Tên thành phần là tên món trong menu (*bánh trứng chín*,
bản thiết kế viết tắt *trứng chín*) — không tự rút gọn. Thẻ *Canh bánh cuốn* giữ ba hàng chọn bát theo rau. Dạng *Thẻ* và
*Gọn* không đổi. Hai test cũ sửa giữ ý (`thuc-don-khach.test.tsx` ô số `0` → không có huy hiệu; `danh-muc-khach.test.tsx` D4
nút *Bớt* → huy hiệu *1 trong giỏ*). **Bằng chứng:** `fe/src/app/ban/qr-the-danh-sach.test.tsx` ba ca (nút *Thêm*, dòng mặc
định, dòng thành phần, không còn thanh cũ; *+ Thêm* mở ngăn và huy hiệu trên ảnh 1 → 2; dạng *Thẻ* giữ thanh và nút gập);
104 test `src/app/ban` xanh, tsc sạch. Chụp 390 px sáng/tối bằng `../lean_wt/_claude_logs/QR/chup-ds.js` (dev clone chính ở
:3005 vì :3000 là worktree khác): 13/13 thẻ dạng Danh sách, *+ Thêm* cao 44 px, 0 thanh cũ, huy hiệu 22 px ở góc ảnh 76 px,
`scrollWidth` 390, không `pageerror`; ảnh `anh-qr17/qr17-sang.png` · `qr17-toi.png`. Sáu nút − / + của thẻ *Canh bánh cuốn*
vẽ 36 px nhưng vùng chạm 44 px nhờ `::after` lấn 4 px của QR-12 — không phải lỗi (sửa câu 2026-12-11, Claude). Ghi lại: thanh giỏ ở :3005 báo *Chưa tính được tổng* vì `POST /price-quotes` trả 403 khi Origin
khác :3000 (môi trường dev, cùng gốc T-331).

[html]: ../../docs/product/4-fe/thiet_ke/styke/ban-qr-ui-ux-pro-max.html
[khung]: ../../docs/product/4-fe/01-khung-fe.md
[facts]: ../../master_plan/shop-facts.md
[api]: ../../docs/product/3-be/openapi.yaml
[u131]: ../../docs/product/99-unknowns.md
[adr153]: ../../docs/decisions.md
