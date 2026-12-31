<a id="top"></a>
# Sổ mô tả — vòng đời một bàn trên trang Vận hành và trang gọi món QR (`VDB-01`…`VDB-21`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ. Mở **2026-12-28 bởi T-584**. Mỗi entry là prompt của bước ấy: phiên mới chỉ cần câu *Làm VDB-01*. **Nhận việc** để trống tới lúc nhận.

**Bản mẫu, nguồn so duy nhất của lane:** hai điện thoại chạy theo mười ba tình huống [vong-doi-ban.html][mau]; mục *Từng bàn* đủ mọi trạng thái [van-hanh-tung-ban-ui-ux-pro-max-v4.html][v4];
lý do từng chỗ [vong-doi-ban.md][md]. Mở ở 390 px, bật *Đánh dấu chỗ phải dựng thêm*, thử sáng và tối. Số trong bản mẫu là minh hoạ. Bản mẫu quyết bố cục; luật quán ở [shop-facts][sf] §6.13,
§6.16, §6.24, §6.25; cơ chế ở [ADR-188][adr].

## Chung cho mọi bước

Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, đọc ADR-188 trọn. Bước chạm `fe/` nạp skill `fe-nhat-quan` và `ui-ux-dien-thoai`. Bước BE đọc `docs/product/3-be/01-hop-dong-api.md` §2, §7 trước khi
sửa hợp đồng.

- **L1** — Màn không cộng tiền; chỉ cộng đếm. Giờ và số phút tính từ `read_at` backend trả, không từ đồng hồ máy.
- **L2** — Ghi xong chỉ invalidate rồi đọc lại (ADR-102). Mất phản hồi thì báo *chưa rõ đã ghi hay chưa*, không tự gửi lại.
- **L3** — Bốn dạng *Thẻ · Danh sách · Gọn · Sơ đồ* cùng dữ liệu, cùng thứ tự, không bớt cảnh báo ở dạng nào. Người chỉ được xem thì không thấy nút ghi.
- **L4** — Điện thoại khách không thấy tên người, bàn khác hay tiền của khách khác (ADR-148 điểm 5).
- **L5** — Quyền không đổi, trừ chỗ entry nói rõ. Cửa chỉ mở cho người **đang đứng quầy** (huỷ đơn, trao tại quầy, gọi hộ) mà chủ quán chưa nhận ca bấm thì nói *hãy nhận ca quầy*, không báo lỗi chung.

**Acceptance chung:**
- **Ax-1** — `./scripts/gate.sh` xanh; bước BE thêm `./scripts/verify.sh --only be`, có migration thêm `db`, bước FE thêm `fe`.
- **Ax-2** (BE) — Test viết trước, có ca: gửi lại, hai người bấm cùng lúc, sai trạng thái, không phiên, sai vai.
- **Ax-3** (FE) — Ảnh trang thật cạnh bản mẫu ở 390 px, sáng và tối; đo ở 360, 390, 1280 px: không cuộn ngang, chỗ bấm từ 44 px, chữ chỉ 14 · 16 · 20 · 24 · 30 px, màu báo luôn kèm chữ.
- **Ax-4** — Dòng của trang ở [khung FE][khung] §2 viết lại theo thứ vừa đổi.

## Đã có gì, còn thiếu gì

Đối chiếu ngày **2026-12-28** với code ở `022fd259`, [hợp đồng][api] `0.140.0`.

| Thứ trong bản mẫu | Đã có | Còn thiếu | Bước |
|---|---|---|---|
| Số còn thiếu, tiền cả đơn | `items`, `lines_total_vnd`, `served_amount_vnd` | ô Mộc nhĩ sai, chưa tách canh | VDB-01 |
| Năm bước, sơ đồ, vàng và đỏ | bảng bàn, hàng chờ quầy, trạng thái bàn | chỉ thiếu màn | VDB-02, VDB-03 |
| Bàn bỏ quên | `sale_date`, `first_ordered_at` | chưa so hai số ấy | VDB-04 |
| Thu tiền, giao xong, huỷ đơn web | ba cửa ghi | chưa màn nào có nút | VDB-05 |
| Đơn hẹn tự xuống bếp | `POST /preorder-releases` | chỉ trang Quầy gọi | VDB-06 |
| Từng lượt của bàn, hàng chờ chung | khách có `rounds`, chưa có số đã ra | quán chưa có lượt nào, chưa có giờ khách tới | VDB-07 |
| Đóng bàn bỏ quên | cửa đóng phiên: tiền mặt, chuyển khoản, nợ, giảm | ghi chú, khoản quán mất | VDB-10 |
| Gói mang về | cột `is_takeaway` của dòng đơn, lưu từ lúc gọi | không đường đọc nào trả ra, không sửa được | VDB-07, VDB-12 |
| Bớt một món | chỉ huỷ được cả đơn | tất cả | VDB-12 |
| Khách mới ở bàn chưa trống | không: món vào hoá đơn cũ | tất cả | VDB-14 tới VDB-16 |
| Ghép bàn | phiên nhiều bàn đã có ở database và phép đọc | cửa ghi, nút | VDB-17 |

## Thứ tự

`VDB-01` → `VDB-02` → `VDB-03` → `VDB-04` sửa đúng những gì chủ repo thấy trong ảnh, không cần dữ liệu mới. `VDB-05` để đơn web thu được tiền ngay trên máy. Làm được chừng ấy là đã có ích nhiều
nhất. `VDB-06` và `VDB-19` độc lập. `VDB-07` → `VDB-08` → `VDB-09` tách theo lượt. Các bước còn lại đứng trên ba bước ấy; `VDB-20` cuối cùng.

Các bước cùng sửa `van-hanh.tsx` thì làm **tuần tự**, mỗi bước nhập `P4A-01` xong mới mở bước sau. Dừng sau bước nào trang cũng dùng được: nút chưa có cửa thì không vẽ.
`van-hanh.tsx` đang 802 dòng, nên bước nào thêm khối thì tách khối ấy ra file riêng.

<a id="vdb-01"></a>
## VDB-01 — Số trên thẻ bàn nói đúng

**Vì sao.** Ảnh Bàn 03 chủ repo gửi 2026-12-28: ô *Mộc nhĩ* ghi 0 trong khi thiếu 12 cái, vì `cot-van-hanh.ts` chỉ nhận nhân *Thịt + mộc nhĩ* mà thực đơn có thêm nhân *Mộc nhĩ* (ADR-134). Bếp nhìn
thanh còn thiếu sẽ làm hụt 12 bánh. Thẻ còn ghi *19070 phút trước*, cộng lẫn bánh với canh (*22/98*), và hai số tiền luôn bằng nhau.

**Đọc:** [vong-doi-ban.md][md] §5 · `fe/src/app/chu-quan/_components/cot-van-hanh.ts`, `van-hanh.tsx` · `fe/src/app/ban/_components/theo-doi-mon.tsx`, `ban-da-goi.tsx` · ADR-134.

**Được sửa:** các file trên và test của chúng. **Không đụng:** backend, hợp đồng, thứ tự và bố cục.

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — Bánh cuốn nhân *Mộc nhĩ* vào ô *Mộc nhĩ* ở thanh còn thiếu, thẻ bàn, *Bếp cần làm*, *Thử thêm bàn* và điện thoại khách. Test đỏ trước khi sửa. Nhân lạ chưa biết thì vẫn hiện tên ở *Khác*, không mất.
- A2 — Đã ra và đã đặt đếm riêng bánh, trứng, giò; canh và nước chấm là dòng phụ. Bàn 03 trong ảnh ra *22/76*.
- A3 — Dưới 60 phút ghi phút, trong ngày ghi giờ, khác ngày ghi *Mở 15/12 lúc 06:11, 13 ngày trước*. Test ba mốc và mốc 00:00 giờ Việt Nam.
- A4 — Tiền ghi *Thu lúc này* (`served_amount_vnd`) và *cả đơn* (`lines_total_vnd`), nguyên số backend.
- A5 — Chủ repo mở `/chu-quan/van-hanh`, bàn có bánh mộc nhĩ thấy đúng số ở ô ấy. Ax-1, Ax-3.

**Phiên.** L1 · Sonnet medium, làm được ngay. **Nhận việc.** Claude, 2026-12-29, nhánh `vdb`.

**Bằng chứng (2026-12-29).** A1, A2, A3: `van-hanh/so-tren-the.test.ts`, ca *VDB-01 A1* ở `van-hanh.test.tsx` và `ban/theo-doi.test.tsx`, đỏ trước khi sửa. A4: `thu-tien.test.tsx`. Ax-3: chụp 360, 390
sáng và tối, 1280 px với API giả có Bàn 03 (22/76, mộc nhĩ 12, *Mở 15/12 lúc 06:11, 13 ngày trước*): không cuộn ngang, chỗ bấm từ 44 px, chữ 14 · 16 · 20 · 24. *Quản lý hôm nay* vẫn ghi *N phút trước* cho
bàn mở từ hôm khác, vì ngoài phạm vi bước này: `VDB-04` sửa `luc-nay.tsx` thì dùng `cauMoBan` của `gio-cho.ts`. A5 chờ chủ repo mở trang.

<a id="vdb-02"></a>
## VDB-02 — Các bàn xếp theo năm bước, báo vàng và đỏ

**Vì sao.** Chủ repo 2026-12-28: *"hãy xếp các bàn theo trình tự"* gọi món, duyệt đơn, ra món, thu tiền, dọn bàn, *"hãy thêm nút cộng thử"*, và *"nếu quá 7 phút báo vang qua 15 phut báo đỏ"*. Thẻ đang
chạy chỉ có một chữ *Đang ra món*.

**Đọc:** [bản v4][v4] · ADR-188 điểm 1, 2, 4 · ADR-174 · ADR-176 · `van-hanh.tsx` (`trangThai`, `TungBan`, `TheBan`, `NutCongThu`), `du-lieu-van-hanh.ts`.

**Được sửa:** mục *Từng bàn*, file tách từ nó, test. **Không đụng:** *Việc tiếp theo* (đổi ở `VDB-08`), hợp đồng.

**Giữ nguyên:** sáu nhãn trạng thái, bốn dạng xem, phép cộng thử của ADR-174, năm ô còn thiếu.

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — Năm nhóm đúng trình tự ở *Thẻ*, *Danh sách*, *Gọn*. Mỗi bàn đúng một nhóm; năm số ở hàng ô đầu mục cộng lại bằng số bàn đang mở và chờ dọn. Bàn ghép là một thẻ.
- A2 — Bàn đang ăn mà có lượt chờ duyệt thì về *Duyệt đơn*; duyệt xong tự sang nhóm đúng. Test từng cạnh của năm bước.
- A3 — Thanh năm bước trên thẻ sáng đúng bước của nhóm, có chữ, đọc được bằng trình đọc màn hình.
- A4 — *Cộng thử* có ở lượt chờ duyệt của bàn và ở bàn chưa ra món nào. Bấm thì thanh còn thiếu tăng đúng bằng kết quả của *Thử thêm bàn*, bấm lại về số cũ, không gọi cửa ghi nào.
- A5 — Đúng 7 phút chưa báo, quá 7 phút vàng, đúng 15 phút còn vàng, quá 15 phút đỏ, luôn kèm số phút. Khách đang ăn không báo. Mốc chờ của bàn không có trong dữ liệu đang trả (bàn chờ trả tiền, chờ
  dọn từ lúc nào) thì **không bịa**: chỉ ghi trạng thái, và kê vào entry để `VDB-07` trả thêm.
- A6 — Ô *Đợi quán* lọc bàn có đơn chờ duyệt, chờ trả tiền, chờ dọn. Dòng đầu mục nói còn mấy bàn trống; hết bàn thì có khung nhắc, kèm bàn gần xong nhất.
- A7 — Trong nhóm, bàn chờ lâu hơn đứng trên. Bấm *Cộng thử* thì thẻ không nhảy khỏi ngón tay. Chủ repo mở trang thấy năm nhóm như bản mẫu. Ax-1, Ax-3, Ax-4.

**Phiên.** L1 · Sonnet high, sau VDB-01. **Nhận việc.** Claude, 2026-12-29, nhánh `vdb`.

**Bằng chứng (2026-12-29).** A1, A2, A5, A6, A7: `van-hanh/buoc-ban.test.ts`; A1, A3, A4, A5, A6 trên trang: các ca *VDB-02* ở `van-hanh.test.tsx`. Ax-3: chụp và đo 360, 390 sáng và tối, 1280 px.
Thêm năm token màu `--wait-*` vào `fe/src/app/globals.css`, giá trị lấy từ bản mẫu v4, vì trang chưa có màu vàng.

**Thiếu mốc chờ, `VDB-07` phải trả thêm (A5).** (1) Bàn đã ra một phần: giờ gửi của lượt sớm nhất chưa ra đủ; `first_ordered_at` là giờ lượt đầu, có khi lượt ấy đã đủ. (2) Bàn chờ trả tiền: giờ bấm *Tính
tiền*. (3) Bàn chờ dọn: giờ đóng phiên. (4) Bàn mở mà chưa gọi: giờ mở phiên. Có mốc thì chỉ sửa `doiTuCua` ở `buoc-ban.ts`. Chủ repo mở trang xem năm nhóm (A7) còn chờ.

<a id="vdb-03"></a>
## VDB-03 — Nút tròn mở nhanh sơ đồ bàn

**Vì sao.** Chủ repo 2026-12-28: *"riếng trang vận hành hãy làm floating button hình tròn để mở nhanh sơ đồ để tôi nhìn thâý tổng quan"*, và *"hãy gôm những bàn chưa có đơn vào nhóm , nhóm bàn chờ duyệt 1
nhóm, nhóm đã phục vụ , nhóm phục vụ xong"*.

**Đọc:** [bản v4][v4] · ADR-188 điểm 1 · `van-hanh.tsx` (dạng *Sơ đồ*) · `fe/src/components/shared/ngan-day.tsx`, `o-chat.tsx`, thanh điều hướng đáy chủ quán.

**Được sửa:** file mới của nút và sơ đồ, `van-hanh.tsx`, `van-hanh.css`, test. **Không đụng:** `o-chat.tsx`, trang khác.

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — Nút chỉ có ở trang Vận hành, thấy ở mọi chỗ kéo; nằm trên thanh điều hướng đáy và trên nút *Mở trò chuyện*, không che nút hay câu báo nào. Đo ở 360, 390, 1280 px, bật và tắt chat.
- A2 — Bấm một lần hiện đủ mọi bàn của quán, số bàn lấy từ dữ liệu chứ không ghi cứng 15. Ở 390 × 844 không phải cuộn. Bốn nhóm *Chưa có đơn*, *Chờ duyệt*, *Đang phục vụ*, *Phục vụ xong*; mỗi bàn đúng một nhóm.
- A3 — *Phục vụ xong* gồm bàn đã ra đủ món, chờ trả tiền và chờ dọn. Màu và số phút trùng thẻ của `VDB-02`, dùng chung một hàm.
- A4 — Số trên nút bằng số bàn đang đợi quán; đỏ khi có bàn đợi quá 15 phút.
- A5 — Chạm một ô thì ngăn đóng và tới đúng thẻ. Đóng ngăn thì trang ở nguyên chỗ cũ, focus về nút, `Esc` đóng được. Dạng *Sơ đồ* của mục *Từng bàn* dùng cùng bốn nhóm.
- A6 — Chủ repo mở trang trên điện thoại, bấm nút tròn thấy cả quán. Ax-1, Ax-3, Ax-4.

**Phiên.** L1 · Sonnet high, sau VDB-02. **Nhận việc.** Claude, 2026-12-29, nhánh `vdb`.

**Bằng chứng (2026-12-29).** A2, A4, A5: các ca *VDB-03* ở `van-hanh.test.tsx`. A1, A2 đo bằng Playwright ở 360, 390 và 1280 × 844: ngăn đủ 15 ô, không phải cuộn; nút không đè thanh điều hướng, kéo hết trang thì
không đè nút hay câu báo nào. Nút nổi nên ở giữa trang vẫn có lúc nằm trên một nút của nội dung (như *Từ chối*), kéo thêm là hết. Chỗ đứng khi bật chat tính theo số đo của `o-chat.tsx` (nút cao 44 px, đáy 80 px),
chưa chụp với cờ chat bật. A6 chờ chủ repo mở trang.

<a id="vdb-04"></a>
## VDB-04 — Bàn bỏ quên báo đỏ, tính tiền thì hỏi lại khi còn việc dở

**Vì sao.** Bàn 03 mở từ 15/12 không ai thấy, và 42 cái chưa ra của nó cộng vào số bếp phải làm hôm nay. Chủ repo 2026-12-28: *"báo đỏ và thông tin cho người đứng quầy và chủ quán."* Cửa đóng phiên cũng
**huỷ** mọi lượt chưa duyệt của bàn, nên khách vừa gửi thêm mà quầy bấm thu thì lượt ấy mất không ai biết.

**Đọc:** ADR-188 điểm 5 · [md][md] §4 *Tính tiền khi còn lượt chưa duyệt*, *Bàn bị bỏ quên qua ngày* · `thu-tien-ban.tsx`, `luc-nay.tsx`, `sau-khoi.tsx`, `viec-cuoi-buoi.ts` · `docs/product/1-system-design/02-thoi-gian-ngay-ban.md`.

**Được sửa:** các file ấy, `van-hanh.tsx`, test. **Không đụng:** phép đóng phiên ở backend, bảy việc cuối buổi đang có (chỉ thêm).

**Giữ nguyên:** I-001, I-002; hoá đơn chỉ thu suất đã ra (ADR-125).

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — Phiên mở từ trước `sale_date` của bảng thì thẻ khung đỏ, đứng cuối nhóm, có dòng nhắc ở đầu mục *Từng bàn*. Phiên chưa có đơn duyệt (`first_ordered_at` là `null`) thì xét theo đơn chờ duyệt sớm nhất.
- A2 — Quản lý hôm nay có cùng dòng đỏ, chạm là tới đúng thẻ. Trang ấy đọc cùng cửa, không thêm nhịp kéo.
- A3 — Món chưa ra của bàn ấy không vào thanh còn thiếu, *Bếp cần làm* và *Lúc này*; có dòng *Chưa cộng 54 cái của Bàn 03*. Test hai trang cùng số.
- A4 — Bấm *Tính tiền* khi còn lượt chưa duyệt thì phải trả lời *duyệt rồi chờ ra món* hay *không nhận, tính tiền luôn* trước. Chọn cách hai thì từ chối từng lượt bằng cửa từ chối rồi mới tính tiền; một
  lượt từ chối lỗi thì dừng, chưa tính tiền.
- A5 — Còn món chưa ra thì nói rõ còn mấy cái sẽ bị bỏ, không thu, và hỏi lại một lần.
- A6 — *Cuối buổi* có thêm dòng *Còn N bàn chưa đóng*; không tự đóng.
- A7 — Chủ repo mở hai trang, thấy Bàn 03 báo đỏ ở cả hai. Ax-1, Ax-3, Ax-4.

**Phiên.** L2 · Opus high (FE, số bếp phải làm), sau VDB-02. Người khác duyệt. **Nhận việc.**

**Nhận việc.** Claude, 2026-12-29, nhánh `vdb` từ `94d05f0b`.

**Bằng chứng (2026-12-29).** A1: `buoc-ban.test.ts` (mốc 23:59 và 00:00, đơn chờ sớm nhất, đứng cuối nhóm) và ca *VDB-04 A1, A3* ở `van-hanh.test.tsx`. A2: ca liên kết `#vh-ban-` ở `van-hanh.test.tsx`, ca khối gập ở
`sau-khoi.test.tsx`. A3: hai trang dùng chung `chiaBoQuen` và `cauChuaCong`, ca ở `van-hanh.test.tsx` và `luc-nay.test.tsx`. A4, A5: nhóm *VDB-04 A4, A5* ở `thu-tien.test.tsx` (sáu ca). A6: `luc-nay.test.tsx`.
Playwright với dữ liệu giống ảnh của chủ repo, 360, 390 sáng và tối, 1280 px: hai trang cùng ghi *Chưa cộng 54 cái của Bàn 03*, không cuộn ngang, nút cao từ 44 px. A7 chờ chủ repo mở trang.

**Suy ra của Claude, người duyệt xem lại.** (1) Chưa đọc được hàng chờ thì vẫn cho tính tiền sau khi hỏi, không khoá. (2) *Duyệt rồi chờ ra món* duyệt hết mọi lượt chờ của bàn; muốn nhận lượt này, bỏ lượt kia thì
trả lời từng đơn ở *Đơn chờ duyệt*. (3) *Còn N bàn chưa đóng* đếm bàn, bàn ghép tính đủ, gồm cả bàn mở hôm nay.

**Duyệt (2026-12-29, Claude, phiên không viết bước này): đạt sau một bản sửa.** Hàng chờ đọc được rồi mới lỗi thì React Query còn giữ bản cũ, nên trang coi là *không có lượt chờ*, tính tiền luôn không hỏi, và đóng phiên
có thể huỷ mất lượt khách vừa gửi. Nay lần đọc gần nhất lỗi thì coi là chưa biết (`donChoChac`), có ca ở `thu-tien.test.tsx`. Đúng như bước này nói: phiên chưa có đơn duyệt xét theo đơn chờ, lượt mới khoá ngăn thu, hai
trang dùng chung một phép. Còn sót: phiên mở mà không có đơn nào (lượt duy nhất đã bị từ chối) thì chưa có mốc nên không báo đỏ; chờ mốc mở phiên ở VDB-07.

<a id="vdb-05"></a>
## VDB-05 — Đơn web kết thúc được: trao và thu tiền, giao xong, huỷ

**Vì sao.** Máy chủ trao, thu, huỷ được đơn đã nhận, nhưng không màn nào có nút. Khách tới lấy, trả tiền xong thì đơn vẫn nằm *đang làm* và doanh thu thiếu đúng số ấy.

**Đọc:** các đường `/orders/{sales_order_id}/handover`, `/delivered`, `/departure`, `/cancellation` ở [hợp đồng][api] · `be/internal/hoadon/service.go` (`Trao`) · ADR-089 · ADR-090 · ADR-159 · ADR-098 · [shop-facts][sf] §6.3,
§6.7, §6.13, §6.14 · `don-gap.tsx`, `thu-tien-ban.tsx`, `can-goi-lai.tsx` · bản mẫu, ngăn *trao*.

**Được sửa:** nhóm *Đơn đang làm*, ngăn thu tiền dùng chung, test. **Không đụng:** backend, quyền. **Quan hệ với `P4-08`:** bước này nhận phần *trao tại quầy, giao xong, huỷ đơn* trên trang Vận hành;
`P4-08` còn hoàn tiền, thu nợ, trả trước, trả lại. Ghi lại vào entry ấy khi xong.

**Giữ nguyên:** I-005, I-014, I-015; giảm giá chỉ chủ quán; người đi giao ghi nợ được tại chỗ khách.

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — Đơn đến lấy và đơn điện thoại có *Trao và thu tiền*; đơn giao có *Rời quán* rồi *Giao xong*. Bếp chưa xong hay chưa đem ra đủ thì nút khoá và nói vì sao.
- A2 — Thu bằng tiền mặt, chuyển khoản, chia hai cách, ghi nợ có tên và ghi chú. Đơn đã trả trước thì hiện phần đã trả và chỉ thu phần còn lại. Số phải thu lấy từ backend; hợp đồng chưa trả đủ để hiện
  trước khi bấm thì bổ sung hợp đồng trong bước này, không cộng ở màn.
- A3 — *Huỷ đơn* hỏi lại, nêu món đã làm. Đơn web huỷ xong hiện ở *Cần gọi lại*.
- A4 — Bấm hai lần, hai người cùng bấm, mất phản hồi: đúng một hoá đơn. Chủ quán chưa nhận ca thì thấy câu bảo nhận ca (L5).
- A5 — Trao xong thì đơn rời nhóm, doanh thu ở Quản lý hôm nay tăng đúng số. Chạy thật một đơn đến lấy và một đơn giao, dán kết quả. Ax-1, Ax-3, Ax-4.

**Phiên.** L2 · Opus high (FE, tiền), sau VDB-04. Người khác duyệt. **Nhận việc.**

**Nhận việc.** Claude, 2026-12-29, nhánh `vdb`, trên commit của VDB-04.

**Bằng chứng (2026-12-29).** A1, A2, A3, A4: `van-hanh/trao-don.test.tsx`. A4, A5 chạy thật trên database: `TestI005_DonKhongBanThuBangSoHangCho` (`be/cmd/server/hang_cho_test.go`) cho một đơn đến lấy và một đơn
giao đi qua HTTP tới hoá đơn, thu bằng đúng số hàng chờ trả, bấm lần hai nhận `order_transition_not_allowed`, đúng một hoá đơn. Hợp đồng lên `0.163.0`: `active_orders` thêm năm trường. Ảnh ở 360 tối, 390 sáng.

Cùng ca ấy đọc lại `GET /owner-period-summary`: doanh thu ngày tăng đúng tổng đơn (*tiền bán tạm tính* của `/owner-overview` thì đã tính từ lúc món đưa ra). `TestI005_HuyDonWebHienOCanGoiLai`: đơn web huỷ xong hiện ở danh sách cần gọi lại (A3).

**Suy ra của Claude, người duyệt xem lại.** Trang chưa có chỗ ghi đã đưa món cho đơn không bàn, nên thêm nút *Đã đưa đủ món*; không có nó thì nút trao khoá mãi. Huỷ đơn đã trả trước mới chỉ nhắc phải trả lại tiền,
cửa trả lại chờ `P4-08`.

**Duyệt (2026-12-29, Claude, phiên không viết bước này): đạt sau một bản sửa.** Khách trả trước nhiều hơn tổng đơn thì tiền vẫn ghi đúng, nhưng màn chỉ nói phần đã cắt tới tổng đơn, quầy không biết còn phải trả lại khách.
Hợp đồng `0.165.0` thêm `prepaid_surplus_vnd`, ngăn thu nói số ấy. `TestI005_TraTruocDuHaiNguoiCungGiaoXong` kiểm phần dư còn nguyên ở khoản trả trước, năm máy cùng bấm *Giao xong* chỉ một hoá đơn, và thứ qua hai trạm
chỉ đếm một lần. Chủ quán chưa nhận ca: cửa trao, rời quán, huỷ vẫn cần nhận ca, màn nói đúng câu ấy.

<a id="vdb-06"></a>
## VDB-06 — Đơn hẹn giờ tự xuống bếp dù quán chỉ mở trang Vận hành

**Vì sao.** Tới giờ thì phải có máy đang mở trang *Quầy*, đơn hẹn mới xuống bếp (`tu-nha-don-hen.tsx` chỉ gắn ở `fe/src/app/quay/layout.tsx`). Người đứng quầy nay làm ở trang Vận hành (`T-468`), nên đơn có
thể nằm im tới lúc khách tới lấy.

**Đọc:** ADR-091 · [shop-facts][sf] §5.2 điểm 5 · `be/internal/don/service.go` (`NhaHenDon`, cửa `NhaHen`) · `docs/product/3-be/02-vai-va-quyen.md` dòng `don/nha_hen` · `fe/src/app/chu-quan/_components/khung-chu-quan.tsx`.

**Được sửa:** các file ấy, hợp đồng nếu mô tả quyền đổi, test. **Không đụng:** luật 20 phút, cách nổ việc trạm.

**Giữ nguyên:** I-004. Đơn chỉ được nhả một lần dù nhiều máy cùng gọi.

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — Chỉ mở `/chu-quan/van-hanh`, đơn hẹn tới mốc thì xuống bếp trong một chu kỳ, với người đứng quầy **và** với chủ quán chưa nhận ca. Cửa `don/nha_hen` nới sang `quay_hoac_chu_quan` *(chọn của Claude: máy chạy thay một
  đơn đã duyệt, không ai quyết gì ở bước này)*; vai khác vẫn bị từ chối, có test.
- A2 — Hai trang cùng mở: mỗi đơn nhả một lần, không lỗi. Trang ẩn sau tab khác vẫn chạy.
- A3 — Không gọi được thì có câu báo ở trang, tự thử lại. Chủ repo đặt một đơn hẹn, chỉ mở Vận hành, thấy đơn tự vào *Đơn đang làm*. Ax-1, Ax-2, Ax-4.

**Phiên.** L2 · Opus high (BE quyền, rồi FE), làm được ngay. Người khác duyệt. **Nhận việc.**

**Nhận việc.** Claude, 2026-12-29, nhánh `vdb`, trên commit của VDB-05.

**Bằng chứng (2026-12-29).** A1: `TestI004_ChuQuanKhongNhanCaNhaDonHen` (chủ quán chưa nhận ca nhả được, người ngoài quầy bị từ chối, máy gọi sau không nhả lần hai) và nhóm *VDB-06* ở
`van-hanh/khung-quay.test.tsx`. A2: `TestI004_HaiLanNhaChenNhauNoMotLan` có sẵn (năm máy cùng gọi). A3: ca báo lỗi ở `khung-quay.test.tsx` và `hang-cho.test.tsx`. Trang ẩn sau tab khác: bộ đếm giờ không dừng,
nhưng trình duyệt có thể giãn còn khoảng một phút một lần; chưa thử trên máy thật. A3 vế chủ repo đặt một đơn hẹn còn chờ.

**Duyệt (2026-12-29, Claude, phiên không viết bước này): đạt.** Mỗi đơn vẫn nhả một lần nhờ khoá dòng, người ngoài quầy vẫn bị từ chối. Nới `don/nha_hen` sang chủ quán là Claude chọn; chủ repo đồng ý
2026-12-29: *"đồng ý, giữ quyền nhả đơn hẹn cho chủ quán"*.

<a id="vdb-07"></a>
## VDB-07 — Dữ liệu tách theo lượt gọi, một hàng chờ theo giờ khách tới

**Vì sao.** Chủ repo 2026-12-28, khách gọi thêm hay khách mới được trước: *"khách gọi thêm."* Hôm nay màn quán và điện thoại khách xếp hai kiểu, và `GET /service-board` không cho biết món nào của lượt nào.

**Đọc:** ADR-188 điểm 3, 9 · ADR-148 · ADR-153 điểm 1 · ADR-158 · [shop-facts][sf] §6.24 · `be/internal/tongquan/` (`bang_van_hanh.go`, `theo_doi.go`, `luot_truoc_don.go`, `sql/`).

**Được sửa:** gói `tongquan`, hợp đồng, code sinh, test. **Không đụng:** màn, cách tính tiền theo suất, cửa ghi.

**Giữ nguyên:** I-002; tổng các lượt bằng số cả phiên đang trả; phần công khai của khách không thêm người hay bàn khác.

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — Mỗi phiên của `/service-board` có danh sách lượt: mã đơn, số thứ tự, giờ gửi, đã duyệt chưa, gấp từ lúc nào, món kèm chữ mang về, đã đặt và đã ra theo từng thứ. Cộng mọi lượt đã duyệt ra đúng `items` và `lines_total_vnd`. Test.
- A2 — Mỗi phiên có giờ khách tới: giờ tạo sớm nhất của đơn chưa huỷ, kể cả lượt chưa duyệt. Bàn chờ trả tiền và chờ dọn có mốc bắt đầu chờ; mốc nào database chưa ghi thì trả `null` và nói ở hợp đồng.
- A3 — Một hàng chờ chung gồm lượt của bàn và đơn web, đơn điện thoại: gấp trước, rồi giờ khách tới, rồi giờ gửi. Test: bàn 2 tới 08:05 gọi thêm 08:31 đứng trước bàn 3 tới 08:30; khách tới trước chưa có gì vẫn trước người
  tới sau gọi thêm; hai mốc bằng nhau có thứ tự cố định.
- A4 — `orders_ahead` của bàn và của đơn web đếm đúng theo hàng ấy. Test so hai màn: vị trí ở hàng quán bằng số khách thấy cộng một.
- A5 — Lượt khách thấy (`rounds`) có thêm đã đặt và đã ra. Khách không nhận mã đơn hay giờ của bàn khác.
- A6 — Chỉ thêm trường, màn cũ vẫn chạy. Đo thời gian đọc với 15 bàn, mỗi bàn 4 lượt, trước và sau; chậm hơn gấp đôi thì sửa truy vấn. ADR-148 điểm 3 ghi đã đổi. Ax-1, Ax-2.

**Phiên.** L2 · Opus high (BE + hợp đồng), sau VDB-04. Người khác duyệt.

**Nhận việc.** Claude, 2026-12-29, nhánh `vdb` từ `14bfcc6f`.

**Bằng chứng (2026-12-29).** A1: `TestI019_LuotCuaBanCongRaDungPhien`, và `TestI019_DonChoMangSoCaiNhuBangPhucVu` so lượt chưa duyệt với hàng chờ quầy. A2: `TestI004_MocChoCuaBan`. A3: `db/tests/vdb07_queue_by_arrival.sql`,
`TestI004_HangChoTheoGioKhachToi`. A4: `TestI004_LuotTruocKhopViTriHangQuan`. A5: `TestI002_LuotKhachCungSoVoiBangQuan`. A6: 15 bàn, mỗi bàn 4 lượt, 10 đơn đến lấy, trung vị 63 ms trước, 77 ms sau; đo lại 90 ms sau khi sửa lỗi người duyệt tìm ra (máy đang tải), vẫn dưới gấp đôi. Ca Ax-2 về ghi
(gửi lại, hai người bấm cùng lúc) không áp dụng vì bước này không mở cửa ghi nào; sai vai và không phiên: `TestYC15_BangVanHanhQuayHoacChuQuan`.

**Kỳ vọng cũ đã đổi theo ADR-188 điểm 3:** ba test đếm lượt trước (`theo_doi_test.go`, `t447_luot_gap_test.go`, `luot_truoc_don_test.go`) tăng một, vì lượt gọi thêm của khách tới trước nay đứng trước khách tới sau.

**Bốn mốc VDB-02 cần:** món chưa ra là `unserved_since`, chờ trả tiền là `awaiting_payment_since`, chờ dọn là `cleaning_tables[].closed_at`, mở mà chưa gọi là `opened_at`. `VDB-08` dùng chúng ở `doiTuCua` và `moTuTruoc`.

**Suy ra của Claude, người duyệt xem lại.** (1) Lượt chưa duyệt không vào `queue`; giờ của nó vẫn tính vào giờ khách tới. (2) Giữa hai đơn gấp vẫn là ai được bấm trước (ADR-158), không theo giờ khách tới. (3) Bàn bỏ quên không ở
trong hàng nên khách của nó nhận `null` thay vì 0; khách mới gọi hôm nay ở bàn ấy thì có chỗ, tính từ lượt đầu của hôm nay. (4) Các câu đọc của bảng không chung một ảnh: có người bấm đúng lúc đang đọc thì một lần đọc có thể lệch giữa lượt và phiên, lần đọc sau tự khớp.

**Duyệt đạt 2026-12-29** (Claude, phiên khác phiên viết; duyệt hai lượt). Lượt đầu tìm ra một lỗi: bàn bỏ quên từ hôm trước có khách mới gọi hôm nay thì khách ấy đứng trước cả quán. Đã sửa bằng `sales_order_arrived_at` (chỉ kể
đơn cùng ngày bán); `TestI004_BanBoQuenCoKhachMoiKhongChenHang` đỏ trước, xanh sau. Bốn suy ra trên đều được đồng ý. Khách mới ngồi vào bàn chưa đóng trong **cùng ngày** vẫn hưởng giờ của khách cũ; ca ấy thuộc `VDB-14`.
Chưa kiểm: đọc và ghi đồng thời trên dữ liệu thật, tốc độ khi bảng đơn đã nhiều tháng.

<a id="vdb-08"></a>
## VDB-08 — Mỗi lượt một dòng, nút chỉ ở thẻ bàn, có dòng *Làm trước*

**Vì sao.** *Việc tiếp theo* và *Từng bàn* nói cùng một chuyện, nên một đơn có hai chỗ bấm. Chủ repo nhận đề xuất chỉ để nút ở thẻ bàn (2026-12-28, U-169).

**Đọc:** ADR-188 điểm 2, 3 · [bản v4][v4] · [bản diễn thử][mau] tình huống 2 · `van-hanh.tsx` (`ViecTiepTheo`, `NganChonSo`), `don-gap.tsx`, `bat-dau-phuc-vu.tsx`, `thu-tien-ban.tsx`.

**Được sửa:** các file ấy, test. **Không đụng:** backend, trừ cửa đem ra theo lượt mà A2 cho mở (`be/internal/sanxuat/service.go`, hợp đồng 0.169.0). Test của khối bỏ đi thì **dời** sang chỗ nhận việc, không xoá (ADR-176 điểm 5).

**Giữ nguyên:** đem ra dừng ở số bếp đã báo xong; hàng chờ vẫn chạy khi bảng bàn lỗi (T-334): lúc ấy đơn chờ duyệt phải còn chỗ bấm.

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — Mỗi lượt một dòng trên thẻ: *Lượt 2, 08:31, gọi thêm*, còn thiếu gì, chữ *gói mang về*, chữ *Gấp*. Lượt chưa duyệt có *Duyệt*, *Từ chối*, *Cộng thử* ngay tại dòng.
- A2 — Mỗi thẻ một nút chính đổi theo bước; các việc ít gặp nằm trong *Việc khác*, chỉ kê việc đã có cửa. Đem ra được cả bàn hoặc một lượt; cửa ghi chưa nhận mã lượt thì bổ sung hợp đồng ở bước này và ghi rõ.
- A3 — *Việc tiếp theo* chỉ còn *Cần gọi lại* và đơn web. Không việc nào của bàn mất chỗ bấm: kê từng nút cũ sang chỗ mới trong entry, mỗi nút một test.
- A4 — *Làm trước* nêu bàn, việc và số cái, theo đầu hàng chờ của `VDB-07`; chạm là tới thẻ, làm xong tự sang việc kế tiếp, hết việc thì nói hết.
- A5 — *Theo lượt gọi* bày hàng chờ chung có cả đơn web, đúng thứ tự backend. *Gấp* đánh dấu và bỏ được cho lượt của bàn.
- A6 — Bảng bàn lỗi mà hàng chờ còn đọc được thì vẫn duyệt được đơn. Chủ repo mở trang, làm hết một bàn từ duyệt tới dọn mà chỉ bấm ở thẻ. Ax-1, Ax-3, Ax-4.

**Phiên.** L2 · Opus high (FE), sau VDB-05, VDB-07. Người khác duyệt.

**Nhận việc.** Claude, 2026-12-29, nhánh `vdb08` từ `fae7dd62`, worktree `../lean_wt/vdb08`. Người khác duyệt đạt 2026-12-29.

**Chốt trước khi viết code (2026-12-29, chọn của Claude, người duyệt xem lại):**
1. *Đem ra một lượt.* `POST /served-marks` nhận `sales_order_id` của đơn có bàn (ADR-090 điểm 4 sửa đổi). Số bếp đã xong của từng lượt lấy từ `GET /counter/station-jobs` (có sẵn mã đơn), đọc cho dòng
   *Làm trước*, ngăn chọn số và *Theo lượt gọi*, chỉ với người có nút ghi. Bàn ghép nhờ vậy ghi được ở thẻ, theo từng lượt.
2. *Làm trước ghép hai nguồn.* Ứng viên: lượt chưa duyệt lâu nhất, bàn chờ trả tiền, bàn chờ dọn, và lượt đầu `queue` có món bếp đã xong, đếm theo đúng lượt ấy. Lượt gấp có món bếp xong đứng đầu; còn lại ai đợi lâu hơn đứng trước,
   như bản mẫu. Bàn bỏ quên chỉ bỏ qua việc cũ: khách mới gửi món hôm nay ở bàn ấy vẫn được nêu (sửa theo góp ý duyệt). Bỏ qua đơn web: đơn xong mà khách chưa tới lấy sẽ chiếm chỗ mãi, và nó đã có nút ở *Việc tiếp theo*. Không việc nào
   bấm được thì nói lượt đầu hàng đang chờ bếp, hoặc nói hết; chưa đọc được nguồn thì nói chưa đọc được.
3. *Lượt chưa duyệt không có thẻ* (bảng bàn lỗi, hay phiên chưa kịp vào bảng) thì ở lại *Việc tiếp theo* với đủ nút. Lượt có thẻ thì chỉ ở thẻ.
4. *Danh sách và Gọn* có lượt chờ duyệt thì nút nhanh là *Xem đơn*, tới thẻ, không duyệt ngay: ở đó không thấy đủ món.
5. *Báo bếp xong* có ở thẻ cả khi bàn đã ra một phần (cửa `POST /production-batches` sẵn có); trước đó phải sang màn Sản xuất.

**Nút cũ → chỗ mới (A3):**

| Nút ở *Việc tiếp theo* trước VDB-08 | Chỗ mới |
|---|---|
| *Duyệt*, *Cộng thử*, *Từ chối* một đơn của bàn | dòng của lượt ấy trên thẻ bàn |
| *Duyệt*, *Từ chối* đơn web; *Xem chi tiết từng đơn* | giữ ở *Việc tiếp theo* |
| *Đem ra N* | nút chính của thẻ |
| *Chọn số* | *Việc khác* của thẻ, chọn cả bàn hay một lượt; *Đem ra* ở *Theo lượt gọi* |
| *Xem bàn* | dòng *Làm trước* |
| *Tính tiền* bàn đủ món, *Thu tiền*, *Đã dọn* | nút chính của thẻ |
| *Tính tiền* bàn còn thiếu (ở thẻ) | *Việc khác* của thẻ |
| *Xem đơn* (ở thẻ) | bỏ, vì lượt đã nằm ngay trên thẻ |
| *Đã dọn* khi bảng bàn chưa đọc được | nút *Đã dọn Bàn NN* ở *Việc tiếp theo*, chỉ trong lúc ấy |

**Bằng chứng** (2026-12-29, Claude; test ở `fe/src/app/chu-quan/van-hanh/`, tên ca trong ngoặc):
- A1 — `the-ban.test.tsx` (*lượt chờ duyệt đứng trên…*, *chỉ một món gói mang về…*, *ba lượt còn thiếu hiện hai…*, *Từ chối hỏi lại…*).
- A2 — `the-ban.test.tsx` (*Việc khác chỉ kê việc đã có cửa…*, *đem ra đúng một lượt…*, *bàn ghép ghi theo từng lượt…*); cửa ghi: `TestI020_DaRaBanDungMotLuotCuaBan` ở `be/internal/don/san_xuat_test.go`, đỏ trước khi sửa, hợp đồng 0.169.0.
- A3 — bảng trên. *Duyệt* và nút của lượt: `van-hanh.test.tsx`, `the-ban.test.tsx`; *Đem ra N*, *Chọn số*: `dem-ra.test.tsx`, `nuoc-cham.test.tsx`; *Tính tiền*, *Thu tiền*, *Đã dọn*: `thu-tien.test.tsx`; *Bắt đầu phục vụ*: `bat-dau.test.tsx`; *Báo bếp xong*, gấp: `the-ban.test.tsx`; đơn web: `van-hanh.test.tsx`, `trao-don.test.tsx`.
- A4 — `the-ban.test.tsx`, bảy ca *Làm trước*. A5 — năm ca *Theo lượt gọi* và ca *Làm gấp và Bỏ gấp*.
- A6 — *bảng bàn lỗi mà hàng chờ đọc được…*, *một bàn từ duyệt tới dọn…* (sáu lời gọi, chỉ bấm trong thẻ và ngăn của thẻ). Phần chủ repo tự mở trang làm hết một bàn: **chưa làm**.
- Phá code chín chỗ (gửi mã bàn thay mã lượt, đếm bếp của mọi lượt, bỏ luật gấp, bỏ luật bàn bỏ quên…), chỗ nào cũng làm `the-ban.test.tsx` đỏ.
- Ax-3 — chụp trang thật ở 390 px sáng và tối cạnh bản mẫu v4, đo 360, 390, 1280 px: không cuộn ngang, không nút dưới 44 px, chữ 14 · 16 · 20 · 24 px, đóng ngăn thì focus về *Việc khác*. Bản mẫu không có chế độ tối. Ảnh ở `../lean_wt/_claude_logs/VDB/`, không vào repo.

**Duyệt** (2026-12-29, subagent `duyet`, không viết code này). Lượt 1 trên `b31c0332`: chưa đạt vì một lỗi chặn, *Làm trước* nói hết việc khi khách mới ngồi vào bàn bỏ quên gửi món. Ba lỗi không chặn: *Tính tiền* không hỏi khi lượt chờ duyệt mới chỉ có ở bảng bàn;
*Làm trước* nói chắc khi nguồn đọc lỗi; lượt gấp bếp chưa làm kéo lượt khác lên đầu. Đã sửa cả bốn, mỗi lỗi có ca test ở `the-ban.test.tsx`. Lượt 2 trên phần sửa: **đạt**, còn hai điểm nhẹ: nguồn đọc lỗi *sau khi* đã đọc được một lần thì *Làm trước* theo bản cũ (cửa ghi vẫn từ chối nếu đem ra quá số đã làm);
nút *Đem ra N* của bàn bỏ quên gom cả món cũ, chuyển cho `VDB-10`.

**Test đổi kỳ vọng, có chủ ý:** (a) T-144: đem ra cho đơn có bàn chưa làm gì trả 409 `served_quantity_exceeds_made`, trước là 400 `invalid_request`, vì cửa nay nhận mã lượt của bàn. (b) Bàn ghép ghi được đem ra ở thẻ; các ca *chỉ Xem bàn* đổi theo. (c) Thứ tự trong nhóm *Thu tiền* cũ bỏ cùng nhóm ấy;
thẻ xếp theo ai đợi lâu hơn (VDB-02). (d) Các ca của nút cũ dời sang thẻ, không ca nào bị xoá mà không có ca thay.

<a id="vdb-09"></a>
## VDB-09 — Khách thấy món tới đâu trên một màn

**Vì sao.** Khách cần ba câu trả lời: món tới đâu, còn mấy lượt trước mình, phải trả bao nhiêu. Hôm nay tiến độ nằm ở trang *Theo dõi món* riêng, và không nói từng lượt đã ra mấy cái.

**Đọc:** [bản diễn thử][mau], điện thoại khách · ADR-148 · ADR-153 · [shop-facts][sf] §6.13 · `fe/src/app/ban/_components/` (`ban-da-goi.tsx`, `theo-doi-mon.tsx`, `thuc-don-khach.tsx`).

**Được sửa:** các file ấy, test. **Không đụng:** giỏ, cách gửi đơn, đường `/ban/[ma]/theo-doi` (liên kết cũ vẫn mở được).

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — Đang có bữa thì trang gọi món có thanh bốn bước *Đã gửi, Quầy duyệt, Đang ra món, Đủ món*, số lượt trước kèm *Chỉ để tham khảo*, và tiền do backend trả. Không hứa giờ.
- A2 — Mỗi lượt một dòng, mới ở trên, *Đã ra 5/10 cái*. *Gọi thêm* nằm ngay dưới. Gọi thêm thì thanh quay về bước đúng.
- A3 — Không có nút bỏ món, đổi bàn, tính tiền; có một dòng nhắc gọi nhân viên. Chủ repo chốt: khách chỉ *"chọn đồ ăn đặt đồ"*.
- A4 — Trạng thái: chưa gọi, chờ duyệt, bị từ chối, đang ra, đủ món, đã thanh toán, mất mạng. Test từng cái; mất mạng thì giữ bản cũ kèm mốc.
- A5 — Chủ repo quét mã một bàn, gửi món, thấy số đổi khi quầy bấm *Đem ra*. Ax-1, Ax-3, Ax-4.

**Phiên.** L1 · Sonnet high, sau VDB-07.

**Nhận việc.** Claude, 2026-12-29, nhánh `vdb09` từ `5cc7a36c`, worktree `../lean_wt/vdb09`.

**Chốt trước khi viết code (2026-12-29, chọn của Claude):** khối *Bữa này* thay thẻ *Bàn N đã gọi*, ngăn *Theo lượt · Tổng món* giữ nguyên. Hợp đồng không có tín hiệu *bị từ chối* hay *đã thanh toán*, nên suy từ phiên và lượt như ở dòng `/ban/[ma]` của khung FE; không hiện số tiền đã trả vì không có nguồn.

**Bằng chứng** (2026-12-29; test ở `fe/src/app/ban/qr-bua-nay.test.tsx`, đỏ trước khi sửa):
- A1 — ca *A1/A4 chờ duyệt*, *A1/A2 đang ra*.
- A2 — ca *A1/A2 đang ra*, *bánh ra hết mà còn canh*, *đủ món rồi gọi thêm*, *ngăn chi tiết gắn cùng một nhãn*.
- A3 — ca *A3*.
- A4 — chưa gọi, chờ duyệt, từ chối một lượt và cả bàn, đang ra, đủ món, đã đóng, mất mạng (đọc lỗi và đọc bị hoãn): mỗi thứ một ca.
- A5 — chủ repo quét mã một bàn rồi xem số đổi khi quầy bấm *Đem ra*: **chưa làm**.
- Ax-3 — chụp và đo trang thật với API giả ở 390 px sáng và tối, 360, 1280 px: không cuộn ngang, không chỗ bấm dưới 44 px trong khối, chữ 14 · 16 · 20 px, màu báo kèm chữ.

**Đổi kỳ vọng test, có chủ ý** (`qr-ban-da-goi.test.tsx`): tiền đã duyệt chuyển từ nút xuống dòng *Tạm tính cả bữa*; câu báo đọc lỗi nay kèm mốc đọc.

<a id="vdb-10"></a>
## VDB-10 — Nút *Xử lý phiên cũ*

**Vì sao.** Bàn 03 thu 111.000đ hôm nay thì két hôm nay thiếu đúng số ấy mà sổ không nói vì sao. Chủ repo nhận đề xuất 2026-12-28 (U-165): tiền vào ngày đóng kèm ghi chú; không ai nhớ khách thì ghi quán mất khoản ấy, kèm lý do.

**Đọc:** ADR-188 điểm 5, 6 · [shop-facts][sf] §6.4, §6.9, §6.10, §6.14, §6.25 · ADR-079 · ADR-098 · ADR-125 · bảng `bill` trong `db/migrations/` · `be/internal/hoadon/`, `ket/`, `tongket/` · bản mẫu, ngăn `phienCu`, `noCu`, `matCu`.

**Được sửa:** migration mới, các gói ấy, hợp đồng, `thu-tien-ban.tsx`, `quality/invariants.md`, test. **Không đụng:** hoá đơn đã có, ngày đã đối soát.

**Giữ nguyên:** I-001, I-002, I-005, I-014, I-015: các phần tiền cộng đúng số phải trả; nợ luôn có tên.

**Để ý (người duyệt VDB-08, 2026-12-29):** bàn bỏ quên có khách mới thì *Đem ra N* ở thẻ gom cả món cũ bếp đã báo xong, nên món cũ có thể vào *Thu lúc này*. Chọn đúng lượt được ở *Việc khác*; bước này nên tách phần cũ khỏi nút một chạm.

**Chưa rõ:** **U-170**, khoản quán mất có vào doanh thu không và ai được ghi. Chưa có lời thì làm hai lựa chọn kia, chưa vẽ lựa chọn thứ ba.

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — Thẻ bàn bỏ quên đổi nút chính thành *Xử lý phiên cũ*: *Khách đã trả, quên bấm*, *Khách chưa trả*, *Khách vẫn đang ngồi*. Bàn mở trong ngày không có nút này, và backend từ chối nếu gọi thẳng.
- A2 — Khách đã trả: hoá đơn ngày đóng, đúng phần đã ra, chọn tiền mặt hay chuyển khoản, mang ghi chú có ngày mở phiên. Đối soát ngày ấy có dòng nêu tên khoản này và số lệch được giải thích. Test từ đóng phiên tới bảng đối soát.
- A3 — Khách chưa trả, còn nhớ: ghi nợ có tên như §6.14.
- A4 — (sau U-170) Không ai nhớ: buộc lý do, lý do toàn dấu cách bị từ chối; không vào danh sách thu nợ; sổ ngày có dòng riêng; tổng các phần bằng số phải trả. Invariant mới hoặc phần sửa của I-015 có câu đối chiếu.
- A5 — Khách vẫn ngồi: không ghi tiền, phục vụ tiếp, thẻ vẫn nói mở từ hôm trước.
- A6 — Đóng xong bàn sang chờ dọn. Migration lùi được, thử trên database có hoá đơn cũ. Chủ repo xử lý xong Bàn 03 rồi thấy khoản ấy có tên ở đối soát. Ax-1, Ax-2, Ax-3.

**Phiên.** L2 · Opus high (tiền, DB + BE + hợp đồng, rồi FE), sau VDB-08. Người khác duyệt.

**Nhận việc.** Claude, 2026-12-29, nhánh `vdb10`, worktree `../lean_wt/vdb10`, rebase lên `f01b60d7` ngày 2026-12-30.

**Chốt trước khi viết code (2026-12-29, chọn của Claude):** ghi chú là ngày mở bàn do backend suy, không phải chữ gõ; bàn cũ có lượt gọi hôm nay thì không ghi chú được, vì tiền lượt ấy có trong két. *Khách vẫn đang ngồi* không cất vào database, mở lại trang thì nút *Xử lý phiên cũ* hiện lại. Lý do ở ADR-188 điểm 6.

**Bằng chứng** (test màn ở `fe/src/app/chu-quan/van-hanh/phien-cu.test.tsx`; test BE ở `be/internal/don/vdb10_ban_bo_quen_test.go`):
- A1 — ca *A1: chỉ bàn bỏ quên có nút*; BE từ chối bàn trong ngày: `TestI015_KhachTraTuTruocTuChoi`.
- A2 — ca *A2* (tiền mặt, chuyển khoản, bấm lặp); từ đóng phiên tới bảng đối soát: `TestI015_KhachTraTuTruocDongPhienToiDoiSoat`; dòng ở Tổng kết: ca *VDB-10 A2* trong `tong-ket.test.tsx`.
- A3 — ca *A3*; hai người bấm cùng lúc và ghi nợ: `TestI005_BanBoQuenHaiNguoiBamVaGhiNo`.
- A4 — **chưa làm**, chờ U-170, chuyển thành VDB-21.
- A5 — ca *A5*, và ca *bàn cũ có khách hôm nay* giữ lời nhắc của người duyệt VDB-08.
- A6 — bàn sang chờ dọn: `TestI015_KhachTraTuTruocDongPhienToiDoiSoat`; ràng buộc: `db/tests/i015_bill_paid_earlier.sql`; xuôi và lùi: `verify.sh --only db`. Chủ repo xử lý Bàn 03 rồi xem Tổng kết: **chưa làm**.
- Ax-3 — chụp và đo trang thật với API giả ở 390 px sáng và tối, 360, 1280 px: không cuộn ngang, không chỗ bấm dưới 44 px, chữ 14 · 16 · 20 px, màu báo kèm chữ.

**Người khác duyệt** (subagent `duyet`, 2026-12-30, trên `95b22254`): một lỗi chặn, tên cột phạm QD-03, đổi thành `paid_earlier_date`. Ba lỗi nhẹ đã sửa: Tổng kết nói két thiếu cả khi khoản cũ toàn chuyển khoản; ngăn khoá nút ở bước ghi nợ mà không nói vì sao; thiếu ca lượt đã huỷ và lượt chưa duyệt (`TestI015_KhachTraTuTruocBoQuaLuotKhongTinhTien`). Không thấy lỗi tiền, khoá đồng thời hay quyền.

**Biết trước:** màn đếm két của FE chưa dựng, nên chủ quán đọc tên khoản ở Tổng kết. Bàn bỏ quên **chưa có đơn nào được duyệt** thì chưa cửa nào đóng được phiên; bước này không mở thêm cửa.

<a id="vdb-11"></a>
## VDB-11 — Gọi hộ ngay trên trang Vận hành

**Vì sao.** Khách nói miệng thì người đứng quầy phải rời trang Vận hành sang `/quay/goi-mon`, chọn lại bàn, rồi quay về.

**Đọc:** `POST /table-orders` ở [hợp đồng][api] · `fe/src/app/quay/_components/soan-don.tsx`, `fe/src/components/shared/bo-soan-mon.tsx` · bản mẫu, ngăn *goiHo*, *goiMoi*.

**Được sửa:** ngăn mới ở Vận hành, phần dùng chung tách từ `soan-don.tsx`, test. **Không đụng:** trang `/quay/goi-mon`, quyền của cửa.

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — Bàn trống có *Gọi hộ khách mới*, bàn đang mở có *Gọi hộ* với bàn đã chọn sẵn. Chọn được mọi món và combo đang bán như trang gọi món của quầy, có *Mang về*.
- A2 — Gửi xong ngăn đóng, thẻ có lượt mới, không phải duyệt. Bàn chờ dọn, hết món, mất phản hồi đều có câu nói rõ; gửi lại không ra hai đơn.
- A3 — Chủ quán chưa nhận ca thì thấy câu bảo nhận ca trước khi soạn, không phải sau khi soạn xong (L5). Chủ repo gọi hộ một bàn mà không rời trang. Ax-1, Ax-3, Ax-4.

**Phiên.** L1 · Sonnet high, sau VDB-08.

**Nhận việc.** Claude, 2026-12-30, nhánh `vdb11` từ `531fdeeb`, worktree `../lean_wt/vdb11`.

**Chọn của Claude (2026-12-30):** bàn bỏ quên chưa xử lý thì không có *Gọi hộ*, để món khách mới không vào hoá đơn cũ. Mất phản hồi mà đóng ngăn thì phiếu được giữ, lần mở sau hiện lại đúng phiếu ấy. Nhận ca quầy hôm nay chỉ có một lối là chọn *Đăng nhập tại quầy* lúc đăng nhập, nên câu nhắc chỉ tới đó.

**Bằng chứng** (`fe/src/app/chu-quan/van-hanh/goi-ho.test.tsx`):
- A1 — ca *khách mới* (bàn trống, lựa chọn, *Mang về*), ca *bàn đang mở* (bàn chọn sẵn, combo).
- A2 — ca *khách mới* (bấm lặp một đơn, thẻ mới có câu báo), ca *mất phản hồi*, bốn ca *bị từ chối*, ca *đọc lại bảng lỗi*. Trang Quầy dùng chung khuôn gửi: `fe/src/app/quay/` xanh, không sửa test nào.
- A3 — ca *chủ quán chưa nhận ca*, với cả `0` (backend trả) và `null`. Chủ repo gọi hộ một bàn trên máy thật: **chưa làm**.
- Ax-3 — chụp và đo trang thật với API giả ở 390 px sáng và tối, 360, 1280 px: không cuộn ngang, không chỗ bấm dưới 44 px, chữ 14 · 16 · 24 px.

**Đổi kỳ vọng test, có chủ ý:** `the-ban`, `dem-ra`, `thu-tien`, `van-hanh.test.tsx` thêm *Gọi hộ* vào nút của thẻ, Danh sách và *Việc khác*.

<a id="vdb-12"></a>
## VDB-12 — Bớt một món, đánh dấu gói mang về sau khi đã gọi

**Vì sao.** Luật cho quầy sửa đơn bất kỳ lúc nào và để lại vết ([shop-facts][sf] §6.19, §6.22), nhưng máy chỉ huỷ được cả đơn. Khách bỏ một suất giò thì phải huỷ hết rồi gọi lại, mất chỗ trong hàng.

**Đọc:** §6.15, §6.19, §6.22 · ADR-090 · ADR-125 · I-004, I-009, I-018 · `be/internal/don/`, `vongdoi/`, `sanxuat/` · bản mẫu, ngăn `boMon`, `mangVe`, tình huống 5.

**Được sửa:** migration nếu cần, các gói ấy, hợp đồng, ngăn ở thẻ bàn, test. **Không đụng:** giá đã chụp của dòng còn lại; đơn đã kết thúc.

**Giữ nguyên:** I-002, I-009, I-018; không xoá cứng.

**Chưa rõ:** bớt một phần của combo thì giá phần còn lại tính sao. Luật chưa nói thì chỉ cho bỏ cả suất combo, và mở `U-XXX`.

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — ADR viết trước code: cất phần đã bớt thế nào để đọc lại được ai bớt, lúc nào, vì sao; cách loại và lý do.
- A2 — Bớt N suất của một dòng: việc trạm chưa làm thôi làm, tiền và số còn thiếu giảm đúng, điện thoại khách tự đổi. Lý do bắt buộc.
- A3 — Suất đã đem ra: máy nhắc, và tiền giảm theo; suất bếp làm xong chưa đem ra vào phần bỏ như huỷ đơn đang làm. Bớt hết mọi dòng thì đơn thành huỷ.
- A4 — Đánh dấu *gói mang về* cho dòng chưa đem ra; hoá đơn không đổi; bếp và người bưng thấy chữ ấy.
- A5 — Bớt cùng lúc với bếp báo xong, đem ra, hay đóng phiên: không mất việc, không âm số. Test đua. Chủ repo bớt một suất, thấy cả hai màn đổi. Ax-1, Ax-2, Ax-3.

**Phiên.** L2 · Opus high (DB + BE + hợp đồng, rồi FE; có ADR), sau VDB-08. Người khác duyệt. **Nhận việc:** 2026-12-30, Claude, worktree `lean_wt/vdb12`, nhánh `vdb12` từ `7519e9a4`. Phạm vi rộng thêm ngoài *Được sửa*: các câu đọc của `tongquan/`, `phien/`, `tongket/` (đều đọc dòng đơn nên phải theo số còn lại), màn Sản xuất, trang theo dõi của khách không đổi, và Sổ một ngày để đọc lại sau khi đóng bàn.

**Bằng chứng** (2026-12-30, Claude). Kịch bản bấm thật, ảnh và số đo ở `../lean_wt/_claude_logs/VDB/` (`that12.mjs`, `khach12.mjs`, `v12-*.png`), ngoài repo.
- A1: ADR-191, viết trước code.
- A2: `TestI002_BotMotSuatChuaLam`. Bấm thật: bỏ một bánh thì thẻ 21.000đ còn 17.000đ, trạm bớt một việc, điện thoại khách tự đổi sau 13 giây (khách đọc lại theo chu kỳ).
- A3: `TestI002_BotSuatDaDemRa`, `TestI020_PhanBiBotChuyenDuocChoBanKhac`; bỏ hết mọi dòng thì đơn huỷ, điện thoại về *Bàn bạn chưa gọi món*. Combo: `TestI002_BotCombo` (U-179).
- A4: `TestI018_GoiMangVeSauKhiGoi`, `TestI020_SuatRaDoVanConCaiPhaiGoi`, `TestI024_GuiLaiSauKhiDoiDauMangVe`; ca *gói mang về* ở `tram.test.tsx` và `bot-mon.test.tsx`.
- A5: `TestI020_HaiNguoiCungBot`, `TestI023_BotCungDauCungLuc`, `TestI020_BotCungLucBamMe`, `TestI020_BotCungLucBungRa`, `TestI002_BotCungLucDongBan`. **Chờ chủ repo:** tự bỏ một suất trên máy thật.
- Ax-2: `TestI018_BotMonTuChoi`, ca `don/bot_mon` và `don/mang_ve` ở `vet_cua_test.go`. Ax-3: đo 390 sáng và tối, 360, 1280 ở sáu chỗ (việc khác, hai ngăn, thẻ, chọn số đem ra, trạm, Tổng kết): không cuộn ngang, không nút nào dưới 44 px, chữ chỉ 14, 16, 20, 24, 30 px.
- Người duyệt (subagent `duyet`, 2026-12-30) tìm ra sáu lỗi, đã sửa cả: phép kiểm quy ước đọc nhầm view, bảng vòng đời việc trạm thiếu bốn dòng, combo 2 + 2 bị coi là giống nhau, gửi lại đơn sau khi đổi dấu mang về bị từ chối, suất ra dở bị coi là đã bưng hết, nút *Lùi mẻ* mở với mẻ không lùi được.
- Gate lộ ra câu đọc bảng vận hành mất 1,5 giây trên database vừa dựng, có từ trước việc này, vì PostgreSQL biên dịch JIT. Sửa ở chỗ mở kết nối (ADR-191 điểm 11), ca `TestQC15_KetNoiBackend/tat_jit`; phạm vi thêm `be/internal/platform/postgres/`.

<a id="vdb-13"></a>
## VDB-13 — Khách đặt trên web tới nơi thì ngồi ăn được

**Vì sao.** Đơn web không nối vào hoá đơn bàn được (§6.15), nên khách tới muốn ngồi thì phải huỷ rồi gọi lại từng món.

**Đọc:** [shop-facts][sf] §6.3, §6.4, §6.13, §6.15 · ADR-159 điểm 2 · ADR-059 · `be/internal/don/`, `tratruoc/`, `hoadon/` · bản mẫu, ngăn `vaoBan`.

**Được sửa:** một cửa ghi mới, trigger *Cần gọi lại*, hợp đồng, nút ở đơn web, test. **Không đụng:** đơn đã trao, luật không trả trước tại bàn.

**Giữ nguyên:** I-001, I-004, I-007, I-014; chỉ người đang đứng quầy.

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — ADR viết trước: một giao dịch huỷ đơn cũ và tạo lượt ở bàn; giá lấy theo lúc nào khi thực đơn đã đổi; giờ khách tới giữ theo giờ đặt. Giá là câu của chủ quán: chưa có lời thì hỏi trước khi code.
- A2 — *Tới ăn tại quán* chọn bàn trống hoặc bàn đang mở; bàn chờ dọn bị từ chối. Lỗi giữa chừng thì đơn web còn nguyên.
- A3 — Đơn huỷ theo đường này **không** vào *Cần gọi lại*; huỷ thường vẫn vào. Test cả hai.
- A4 — Đơn đã trả trước: buộc trả lại tiền trước, bằng cửa trả lại đang có, rồi mới chuyển. Món bếp đang làm hay đã xong không bị làm lại.
- A5 — Bấm hai lần ra một lượt. Chủ repo chuyển một đơn đến lấy vào bàn, thấy đủ món ở thẻ bàn. Ax-1, Ax-2, Ax-3.

**Phiên.** L2 · Opus high (tiền, BE + hợp đồng, rồi FE; có ADR), sau VDB-05, VDB-08. Người khác duyệt. **Nhận việc:** 2026-12-30, Claude, worktree `lean_wt/vdb13`, nhánh `vdb13` từ `53fbd9d2`. ADR-192. Phạm vi rộng thêm ngoài *Được sửa*: bảng nối `sales_order_seating`, hai hàm giờ khách tới, số đơn huỷ ở
`tongket/`, và trang theo dõi đơn của khách (báo món đã sang bàn nào).

**Bằng chứng (2026-12-31).** Test ở `be/internal/don/vdb13_vao_ban_test.go` trừ khi ghi khác; trình duyệt là Chromium trên quán thử của `scripts/e2e.sh`, ở 360, 390 sáng và tối, 1280.
- A1 — ADR-192, viết trước code; chủ repo chọn *"Giá lúc đặt"* 2026-12-30. `TestI009_VaoBanGiuGiaLucDat` (đổi giá món, phụ thu, combo sau lúc đặt), `TestI004_VaoBanGiuChoTrongHang`. Trình duyệt: đơn 17.000đ vào bàn đúng 17.000đ.
- A2 — `TestI007_VaoBanTheoTungTrangThaiBan`, `TestI007_VaoBanDutGiuaChungKhongDoiGi`; FE `van-hanh/vao-ban.test.tsx`.
- A3 — `TestI049_VaoBanKhongVaoCanGoiLai` (cả hai chiều), `I-049/3`, `db/tests/i007_seated_order.sql`; số huỷ ở tổng kết: `TestQC14_StaffHuyKhongDemDonVaoBan`.
- A4 — `TestI014_VaoBanPhaiTraLaiTienTruoc`, `TestI014_VaoBanCungLucVoiCuaTien`, `TestI020_VaoBanPhanBepDiTheo`, `TestI020_VaoBanCungLucVoiBep`. Trang dưới `/chu-quan/` chưa có nút trả lại tiền trả trước (`P4-08`).
- A5 — `TestI024_VaoBanGuiLai`, `TestI001_VaoBanCungLuc`; trình duyệt chuyển một đơn đến lấy vào bàn trống, thẻ bàn đủ món, trang khách báo đúng bàn. **Chủ repo chưa thử trên máy thật.** Ax: không cuộn ngang, không nút dưới 44 px, chữ của ngăn 14 và 16 px.
- Người duyệt (subagent `duyet`, 2026-12-31 → 2027-01-01): không thấy lỗi tiền, quyền, khoá chéo; tìm ra sáu điểm, đã sửa cả. Chuyển vào bàn sau giờ bán hay lúc tạm dừng làm `I-008/1`, `I-008/2` kêu oan (`TestI008_VaoBanLucTamDung`, ngày mẫu ca 11:05);
  ghi chú của khách không hiện trước lúc bấm; lần đợi món tính thành 0 phút (`TestI021_VanHanhKyDocDungSo`); một đơn đếm hai lần ở số đơn lúc đứng quầy (`TestQC14_StaffHuyKhongDemDonVaoBan`); bảng bàn lỗi thì vẫn mời bàn khách cũ bỏ quên
  (`vao-ban.test.tsx`); lượt ở bàn đã huỷ mà điện thoại khách vẫn báo bàn (`TestI007_VaoBanTrangKhachThayBan`).
- Kịch bản KOL-8 và lệnh tự bấm của nó (`docs/product/test-senerio/test-command/KOL-8/`) viết lại theo nút mới. Cho chuyển sau giờ bán và lúc tạm dừng: chủ repo chọn *"Cho phép"* 2027-01-01 (ADR-192 điểm 9).

<a id="vdb-14"></a>
## VDB-14 — Thiết kế hàng chờ của bàn cho khách mới

**Vì sao.** Khách mới quét mã ở bàn chưa tính tiền thì hôm nay món vào thẳng hoá đơn khách cũ, và họ thấy cả bữa của người trước. Chủ repo 2026-12-28: *"hãy để cho khách quét mã và để vào hàng chờ với nốt chờ khách đang ăn tính
tiên và chi tính tiên khách mới khi cửa hàng đã xác nhận rằng khách cũ đã ăn xong và thành toán."*

**Đọc:** [shop-facts][sf] §6.25 · [md][md] §4 *Khách mới ngồi vào bàn chưa tính tiền* · ADR-148 điểm 5 · I-001, I-002, I-003, I-004, I-023 · `be/internal/don/`, `phien/`, `qr/` · bản mẫu, tình huống 3.

**Được sửa:** `docs/decisions.md`, `quality/invariants.md`, `docs/product/2-db/`, hai entry dưới đây. **Không đụng:** code, migration.

**Acceptance** (viết 2026-12-28, trước khi thiết kế):
- A1 — ADR có phương án chọn, phương án loại và lý do, cho bốn câu: món chờ cất ở đâu mà không phá I-001 và ràng buộc *đơn tại bàn luôn thuộc một phiên*; máy phân biệt điện thoại đi cùng với điện thoại vừa tới bằng gì khi khách
  không đăng nhập; ai thấy gì; gộp nhầm nhóm thì sửa thế nào.
- A2 — Bảng trạng thái của một lượt chờ: vào, được nhận, bị từ chối, khách bỏ đi, hết ngày. Mỗi cạnh nói ai bấm và ghi gì. Không cạnh nào để món mất im lặng hay vào hoá đơn sai.
- A3 — Phủ đủ: nhiều điện thoại cùng nhóm mới; khách cũ gọi thêm trong lúc khách mới đợi; bàn đã thu chưa dọn (`dining_table_needs_cleaning`); bàn ghép; bàn bỏ quên; quán tạm dừng nhận đơn; giá đổi giữa lúc gửi và lúc nhận; người ngoài quán quét mã cũ;
  chỗ của khách mới trong hàng chờ, vì từ `VDB-07` họ hưởng giờ khách tới của khách cũ khi bàn chưa đóng trong cùng ngày.
- A4 — Invariant mới có mã và câu đối chiếu. Migration có đường lùi. `VDB-15`, `VDB-16` được soát lại theo ADR, tách thêm nếu một phiên không đủ.
- A5 — Câu nghiệp vụ còn hở thành `U-XXX` và được hỏi; không câu nào chặn `VDB-15`. Một phiên khác duyệt thiết kế trước khi viết code.

**Phiên.** L3 · Opus xhigh (thiết kế, ADR), sau VDB-08, VDB-09. **Nhận việc.**

<a id="vdb-15"></a>
## VDB-15 — Hàng chờ của bàn: dữ liệu và cửa

**Vì sao.** Phần máy chủ của `VDB-14`. **Đọc:** ADR của `VDB-14`. **Được sửa:** migration, gói ADR ấy nêu, hợp đồng, test. **Không đụng:** màn.

**Giữ nguyên:** I-001, I-002, I-003, I-004, I-023 và invariant mới của `VDB-14`.

**Acceptance** (viết 2026-12-28; phiên nhận việc soát lại theo ADR của `VDB-14` trước lần sửa đầu):
- A1 — Lượt của khách mới không vào hoá đơn cũ, không sinh việc trạm, không vào số bếp phải làm, cho tới khi quầy nhận.
- A2 — Quầy chỉ nhận được khi phiên trước đã đóng và bàn đã dọn. Nhận xong mọi lượt của nhóm mới vào đúng một phiên, giữ giờ đã gửi.
- A3 — Điện thoại khách mới không đọc được món, tiền của khách trước, kể cả khi gọi thẳng cửa; và ngược lại.
- A4 — *Cùng một nhóm* đưa lượt chờ về hoá đơn đang mở, có vết; phiên đã đóng thì từ chối.
- A5 — Test đua: nhận cùng lúc với đóng phiên, hai quầy cùng nhận, khách gửi đúng lúc phiên đóng. Test hồi quy I-001 vẫn xanh. Ax-1, Ax-2.

**Phiên.** L2 · Opus high (DB + BE + hợp đồng), sau VDB-14. Người khác duyệt. **Nhận việc.**

<a id="vdb-16"></a>
## VDB-16 — Hàng chờ của bàn trên hai màn

**Vì sao.** Phần khách và quầy nhìn thấy của `VDB-14`. **Đọc:** bản mẫu tình huống 3 và ngăn `khachMoi`; ADR của `VDB-14`. **Được sửa:** trang gọi món QR, thẻ bàn, test. **Không đụng:** backend.

**Giữ nguyên:** hai điện thoại khác nhóm không thấy món của nhau; quầy là người xác nhận khách trước đã trả.

**Acceptance** (viết 2026-12-28; phiên nhận việc soát lại theo kết quả của `VDB-15`):
- A1 — Bàn còn khách chưa tính tiền, hay đã thu chưa dọn: điện thoại mới được hỏi *đi cùng* hay *vừa tới*. Bàn trống thì không hỏi gì. Tải lại trang không hỏi lại.
- A2 — Chọn *Tôi vừa tới*: ghi *Đợi khách trước ăn xong là tới lượt bạn*, thanh riêng *Đã gửi, Khách trước tính tiền, Dọn bàn, Bếp làm*, gọi thêm được trong lúc đợi.
- A3 — Thẻ bàn báo *Khách mới đợi bàn này* kèm số lượt và số phút; *Đón khách mới* dẫn lần lượt thu, dọn, nhận. *Cùng một nhóm* cho xem tiền cộng lại và hỏi thêm một lần.
- A4 — Bàn có khách mới đợi vào ô *Đợi quán*, sơ đồ và số trên nút tròn.
- A5 — Chủ repo cầm hai điện thoại chạy hết tình huống 3, ra hai hoá đơn. Ax-1, Ax-3, Ax-4.

**Phiên.** L2 · Opus high (FE), sau VDB-15. Người khác duyệt. **Nhận việc.**

<a id="vdb-17"></a>
## VDB-17 — Ghép một bàn trống vào bàn đang mở

**Vì sao.** Luật ghép bàn có từ 2026-08-31 ([shop-facts][sf] §6.16), database chứa được, nhưng không có cửa ghi lẫn nút.

**Đọc:** §6.16 · I-001, I-002, I-003 · bảng `table_session_member` · ADR-027 · ADR-087 (*Giới hạn có tên: cửa ghép bàn chưa dựng*) · ADR-092 phần ghép bàn · `be/internal/phien/` · bản mẫu, ngăn `ghep`.

**Được sửa:** gói `phien`, hợp đồng, `docs/product/3-be/02-vai-va-quyen.md`, thẻ bàn, test. **Không đụng:** hoá đơn, bàn đang có phiên.

**Giữ nguyên:** I-001, I-002, I-003; chỉ ghép được bàn **còn trống**; không gộp hai hoá đơn.

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — ADR ngắn: quyền của cửa đọc từ §6.16, và tách bàn ghép nhầm thì sao. Luật chưa nói việc tách thì mở `U-XXX`, chưa làm nút tách.
- A2 — Ghép xong, quét mã bàn nào của nhóm cũng vào chung hoá đơn; một thẻ, sơ đồ hai ô cùng trạng thái; đóng phiên thì cả hai bàn chờ dọn riêng.
- A3 — Bàn đang mở, chờ dọn, có khách mới đợi, hay phiên đang chờ thanh toán: bị từ chối có lời rõ. Hai người ghép cùng một bàn trống vào hai phiên: đúng một người được.
- A4 — Chủ repo ghép hai bàn rồi gọi món từ cả hai, thấy một hoá đơn. Ax-1, Ax-2, Ax-3.

**Phiên.** L2 · Opus high (BE + hợp đồng, rồi FE; có ADR), sau VDB-08. Người khác duyệt. **Nhận việc.**

<a id="vdb-18"></a>
## VDB-18 — Khách đổi bàn

**Vì sao.** Chủ repo 2026-12-28: *"quán huỷ bàn cũ để khách quét bàn mới."* Món đã ra thì thu ngay rồi mới huỷ (U-168, cùng ngày).

**Đọc:** [shop-facts][sf] §6.1, §6.16 · ADR-188 điểm 7 · ADR-125 · `be/internal/hoadon/service.go` (`DongPhien`) · `thu-tien-ban.tsx`, `fe/src/app/ban/_components/` · bản mẫu, ngăn `chuyen`, tình huống 13.

**Được sửa:** thẻ bàn, trang gọi món QR, hợp đồng nếu điện thoại khách cần biết lý do đóng, test. **Không đụng:** phép tính tiền; không chuyển hoá đơn.

**Giữ nguyên:** I-001, I-002, I-003, I-015.

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — *Khách đổi bàn* trong *Việc khác*. Chưa ra món nào: hỏi lại rồi đóng, hoá đơn 0đ hay không có hoá đơn thì theo đúng cách cửa đóng đang làm, kiểm trước và ghi vào entry; không làm bẩn số đơn của ngày.
- A2 — Đã ra món: ghi rõ số phải thu, thu xong mới đóng. Phần chưa ra bị bỏ, bếp thôi làm. Bàn cũ sang chờ dọn.
- A3 — Còn lượt chưa duyệt thì hỏi như `VDB-04` A4.
- A4 — Điện thoại khách thấy quầy đã huỷ bàn cũ, số đã trả, và giỏ có sẵn món chưa ra. Sang bàn mới quét mã rồi gửi lại được. Khách trả tiền về thật thì không thấy câu này. Món đã ngừng bán thì nói rõ, không gửi được.
- A5 — Bàn mới đang có khách thì đi đường của `VDB-16`. Chủ repo chạy tình huống 13 trên trang thật: hai hoá đơn, không mất đồng nào. Ax-1, Ax-2, Ax-3.

**Phiên.** L2 · Opus high (tiền, BE nếu cần, rồi FE), sau VDB-09, VDB-16. Người khác duyệt. **Nhận việc.**

<a id="vdb-19"></a>
## VDB-19 — Thêm cả bộ món yêu thích, lưu bữa thành bộ món

**Vì sao.** Trang quét mã có dải yêu thích nhưng phải thêm từng dòng; ăn xong muốn lần sau gọi y hệt thì phải lưu lại từng món.

**Đọc:** ADR-145 · ADR-169, ADR-171 · `fe/src/app/ban/_components/dai-yeu-thich.tsx`, `ban-da-goi.tsx` · `fe/src/components/khach/yeu-thich/` · bản mẫu, tình huống món yêu thích.

**Được sửa:** các file ấy, test. **Không đụng:** backend; hợp đồng thiếu thì dừng và ghi vào entry.

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — *Thêm cả bộ* đưa mọi dòng còn bán của bộ vào giỏ, nói rõ dòng nào hết hôm nay. Giá tính theo hôm nay. Bấm hai lần liền không nhân đôi giỏ.
- A2 — Trả tiền xong, khách đã đăng nhập thấy *Lưu bữa này thành bộ món*; chưa đăng nhập thì được mời đăng nhập mà không mất bữa vừa ăn. Trang giữ danh sách món từ lúc phiên còn mở, vì phiên đóng thì không đọc lại được.
- A3 — Vượt giới hạn số bộ hay số dòng thì có câu báo. Chủ repo lưu một bữa, quét mã lần sau thêm lại được cả bộ. Ax-1, Ax-3, Ax-4.

**Phiên.** L1 · Sonnet high, làm được ngay. **Nhận việc:** 2027-01-01, Claude, worktree `lean_wt/vdb19`, nhánh `vdb19`.

**Bằng chứng (2027-01-01; thi công phiên phụ Sonnet high, Claude đọc diff).** A1: `ban/qr-bo-mon.test.tsx`. A2, A3: `ban/qr-luu-bua.test.tsx`; hai file đỏ trước khi viết code, và bỏ lần lượt 16 phần (chống
nhân đôi, gộp dòng, chỉ dòng đã duyệt, hạn ba giờ, giữ bữa khi nhóm khác ngồi vào, …) thì phần nào cũng làm ít nhất một ca đỏ. Đi thật trên backend và database riêng của `scripts/e2e.sh`: khách chưa đăng nhập ăn 3 bánh
cuốn và 1 giò ở bàn 4, trả 21.000đ, đăng nhập, bấm *Quay lại*, lưu thành *Bữa 01/01 …*; ngừng bán giò, quét lại thấy *Hết hôm nay, không thêm: Giò bán rời ×1*, giá 12.000đ, bấm đúp ra đúng 3 món; bữa hai ngồi ở *Theo dõi
món*, đủ 20 bộ thì lưu ra câu báo giới hạn. Ax-3: đo 390 sáng và tối, 360, 1280 ở bảy trạng thái của hai khối mới: không cuộn ngang, không chỗ bấm dưới 44 px, chữ 14 và 16 px; ảnh, ảnh ghép với bản mẫu và script
ở `../lean_wt/_claude_logs/VDB/v19-*`. Ax-4: hai dòng `/ban/[ma]` và `/ban/[ma]/theo-doi` ở khung FE §2.

**Còn hở.** Cửa theo dõi bàn không nói phiên đóng vì sao: máy đã thấy món được duyệt mà không thấy quầy huỷ (màn hình tắt) thì vẫn mời lưu; muốn chắc phải thêm trường ở hợp đồng. Máy tắt màn hình trước khi quầy duyệt lượt
đầu thì ngược lại, không có gì để mời. ADR-145 điểm 1 ghi khách chưa đăng nhập *không lưu gì trên máy* (nói về yêu thích); bữa vừa ăn nay giữ tạm trên máy theo A2 của entry này, ghi ở ADR-145 điểm 1. Đăng nhập xong máy đưa về trang tài khoản, khách phải bấm *Quay lại* để về bàn. Chủ repo chưa thử.

<a id="vdb-20"></a>
## VDB-20 — Nghiệm thu vòng đời một bàn

**Vì sao.** Từng bước xanh không chứng minh cả vòng chạy đúng. Người làm bước này **không** viết bước nào ở trên.

**Đọc:** ba bản mẫu, ADR-188, entry của mọi bước. **Được sửa:** chỗ lệch nhỏ kèm test; lệch lớn thì mở việc mới.

**Acceptance** (viết 2026-12-28, trước khi nghiệm thu):
- A1 — Chạy đủ mười ba tình huống trên trang thật, backend thật, database dùng xong bỏ, hai trình duyệt ở 390 px. Mỗi tình huống có ảnh hai màn cuối cùng và số tiền ghi trong hoá đơn.
- A2 — Hai màn luôn nói cùng số cái, cùng tiền, cùng thứ tự ở mỗi bước. Bảng so với bản mẫu; mỗi chỗ khác có lý do.
- A3 — Đối soát cuối ngày của lượt thử: tổng hoá đơn, két, nợ, khoản mất khớp từng đồng; bộ đối chiếu invariant sạch.
- A4 — Thử một giờ đông: 15 bàn, 40 lượt, hai quầy cùng bấm. Không đơn mất, không thu trùng, trang không giật.
- A5 — Chủ repo mở trên iPhone thật, làm hết một bàn từ quét mã tới dọn. Lane đóng, file chuyển vào `work/backlog_done/`.

**Phiên.** L1 · Opus high, người không viết các bước trên, sau mọi bước VDB. **Nhận việc.**

[mau]: ../docs/product/4-fe/thiet_ke/styke/vong-doi-ban/vong-doi-ban.html
[v4]: ../docs/product/4-fe/thiet_ke/styke/vong-doi-ban/van-hanh-tung-ban-ui-ux-pro-max-v4.html
[md]: ../docs/product/4-fe/thiet_ke/styke/vong-doi-ban/vong-doi-ban.md
[sf]: ../master_plan/shop-facts.md
[adr]: ../docs/decisions.md
[khung]: ../docs/product/4-fe/01-khung-fe.md
[api]: ../docs/product/3-be/openapi.yaml

<a id="vdb-21"></a>
## VDB-21 — Khoản quán mất của bàn bỏ quên

**Vì sao.** Tách từ VDB-10 A4 ngày 2026-12-30: ngăn *Xử lý phiên cũ* chưa có lựa chọn *Không ai nhớ khách là ai*, nên bàn ấy chưa đóng được mà không bịa tên người nợ.

**Chờ:** **U-170**, khoản quán mất có vào doanh thu không và ai được ghi. Chưa có lời thì không làm.

**Đọc:** ADR-188 điểm 6 · entry VDB-10 · `be/internal/hoadon/` · `fe/src/app/chu-quan/_components/phien-cu.tsx` · bản mẫu, ngăn `matCu`.

**Acceptance** (chép nguyên từ VDB-10 A4, viết 2026-12-28): buộc lý do, lý do toàn dấu cách bị từ chối; không vào danh sách thu nợ; sổ ngày có dòng riêng; tổng các phần bằng số phải trả. Invariant mới hoặc phần sửa của I-015 có câu đối chiếu. Ax-1, Ax-2, Ax-3, Ax-4.

**Phiên.** L2 · Opus high (tiền, DB + BE + hợp đồng, rồi FE), sau VDB-10. Người khác duyệt. **Nhận việc.**
