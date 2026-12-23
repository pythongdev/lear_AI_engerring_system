<a id="top"></a>
# Sổ mô tả — trang Vận hành `/chu-quan/van-hanh` theo bản thử v3 (`VH3-01`…`VH3-09`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ; sổ này không giữ trạng thái. Mở **2026-12-22 bởi T-526**.
Lane **VH3**. Mỗi entry là mô tả để giao bước, không phải lời cho phép làm ngay; **Nhận việc** để trống tới lúc nhận.

**Bản thiết kế — nguồn so duy nhất của lane:** [van-hanh-ui-ux-pro-max-v3.html][v3] (commit `c2213da0`). Bản
[v2][v2] (commit `6301e204`) chỉ để so: v3 là v2 bỏ chỗ trùng. Mở ở 390 px, bật *Hiện tên các khối* để gọi đúng tên khối
(`data-component`), thử cả bốn công tắc (*Số bếp đã làm xong*, *Người chỉ được xem*, *Khoảng mù nhận đơn*, *Mất kết nối*),
sáng và tối, ba bộ dữ liệu (*Giờ cao điểm*, *Như ảnh chụp*, *Vắng*). Phần *Ghi chú thiết kế v3* bên cạnh bản thiết kế nói
khối nào bỏ, vì sao, và chỗ đã có thay.

**Lời chủ repo 2026-12-22 (nguyên văn):** sau khi rà v2 — *"hãy xem lại toàn bộ thiiets kế trên và đề xuất bỏ đi những thứ
không cần thiết giữ lại toàn bộ những compoent trong ảnh trên"* (ảnh: thanh còn thiếu năm ô và khối *Việc tiếp theo* bốn
nhóm); rồi *"hãy làm file html vận hành v3"*; rồi *"ok với v3 hãy làm task để chuyển thành code có thể làm thành backlog"*.

## Lời đã có và cách đọc

*Ok với v3* = chủ repo nhận **bố cục** v3: đầu trang + báo → **thanh còn thiếu** dính → **Việc tiếp theo** (Duyệt → Bàn đang
phục vụ → Thu tiền → Dọn bàn, mỗi nhóm một nút Ẩn/Hiện) → **Bếp cần làm** (chỉ nút *Thử thêm bàn*, bảng so sánh khi đang
cộng thử, dòng trứng theo loại và nhiều nhân) → **Từng bàn** (sáu ô lọc, bốn dạng Thẻ · Danh sách · Gọn · Sơ đồ, thẻ mỗi bàn
có một nút chính theo trạng thái và một nút *Chi tiết*).

Cách đọc của Claude, chưa phải lời (F-004):

1. Bố cục này **thay** bố cục lane VH (`work/backlog_done/backlog-van-hanh.md`) đang ghi ở dòng `/chu-quan/van-hanh` của
   [01-khung-fe.md][khung] §2: dải bốn thẻ số và thanh nhảy năm mục (VH-04), khối *Cộng thử ghép đơn* chứa hàng chờ (T-334,
   VH-08), thẻ *Tổng còn thiếu* và thẻ bàn trong Tổng thiếu (VH-05, VH-14, VH-19), ba khối gập *Bàn đang phục vụ* · *Sơ đồ
   bàn* · *Lịch sử phục vụ* (VH-09), khối *Thu tiền và dọn bàn* (T-512), ngăn *Đem ra* chạm từng ô (VH-07). Mỗi bước sửa câu
   tương ứng ở §2 **cùng** bước, không để câu cũ nói ngược.
2. Các luật **giữ nguyên**: nguồn đọc `GET /service-board`, `GET /counter/queue` (kéo 20 giây), `GET /counter/events`,
   `GET /dining-tables`; quyền ghi qua lớp `quay_hoac_chu_quan`; hàng chờ vẫn dùng được khi bảng phục vụ lỗi (T-334); khoảng
   mù chỉ khép khi bấm *Mở lại nhận đơn*; bảng bàn không kéo; sau ghi chỉ invalidate rồi đọc lại (ADR-102); tiền hiện nguyên
   số backend, FE không cộng trừ tiền ([01-khung-fe.md][khung] §6 *Số tiền*); FE chỉ **cộng đếm** `ordered` · `served` ·
   `missing` theo cột; Tổng thiếu có cột Giò, không cột Canh (T-326); chữ 14/16/20/24/30, lề 4/8/12/16/24, nút ≥ 44 px, màu
   chỉ qua token (ADR-152); người đứng quầy mở trang này (T-468); máy không chọn bàn làm trước, không gom mẻ (shop-facts §5.4).
3. Số minh hoạ của bản thiết kế (số cái, tiền, giờ, tên người, *16 bàn*) **không** chép vào code.
4. Những chỗ v3 cần dữ liệu hoặc lời mà chưa có thì **không** tự quyết; VH3-01 hỏi chủ repo (xem bước ấy).

**Chung cho mọi bước.** Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, đọc entry và owner liên quan trước khi nhận. Bước chạm
`fe/` nạp skill `fe-nhat-quan` và `ui-ux-dien-thoai`, mở [v3][v3] ở 390 px bên cạnh trang thật. Mọi bước FE chạm
`fe/src/app/chu-quan/_components/van-hanh.tsx` nên Claude giao **tuần tự**, không hai phiếu song song. Test hiện có của màn
(`fe/src/app/chu-quan/van-hanh/van-hanh.test.tsx`, `dem-ra.test.tsx`, `bat-dau.test.tsx`, `thu-tien.test.tsx`,
`khung-quay.test.tsx`, `van-hanh-css.test.ts`) chỉ sửa ở chỗ bày thay đổi; **không** bỏ ca quyền chỉ xem, vai quầy, gửi trùng,
mất phản hồi, đọc lại sau ghi, khoảng mù, tạm dừng, hàng chờ khi bảng lỗi, thu tiền và lời từ chối theo mã. Ca của khối bị bỏ
thì **dời** sang khối nhận việc ấy, không xoá. Chung cho mọi acceptance FE:

- **Ax-1** — `./scripts/check-fe-rules.sh` và `fe-check` xanh; `./scripts/gate.sh` xanh.
- **Ax-2** — Claude chụp 390 px sáng và tối, vai chủ quán và vai quầy, đặt cạnh ảnh cùng khối của [v3][v3]; khác chỗ nào
  thì có lý do ở dòng §2 của màn.
- **Ax-3** — đo bằng Playwright: không cuộn ngang ở 390 px, mọi nút của khối ≥ 44 px.

## Bảng đối chiếu

Đối chiếu ngày **2026-12-22** trên nhánh `P4A-01` (nền `6301e204`), đọc [hợp đồng][api] `0.122.0`,
`fe/src/app/chu-quan/_components/van-hanh.tsx`, `thu-tien-ban.tsx`, `bat-dau-phuc-vu.tsx` và dòng §2 của màn.

| Khối v3 (`data-component`) | API | FE thật hôm nay | Bước |
|---|---|---|---|
| `DauTrang`, `BaoMatKetNoi`, báo khoảng mù / tạm dừng | đã có | đã có (VH-03) | giữ, không bước |
| `ThanhConThieu` — năm ô Thịt · Mộc nhĩ · Trứng · Chay · Giò, *đặt N*, nhãn *N nhiều*, *+N* khi cộng thử, dính dưới đầu trang, chạm → Bếp cần làm | `items[].ordered/missing/extra_filling` | chưa có; đang có `TheSo` (bốn thẻ số) + `ThanhNhay` (năm mục) | VH3-02 |
| `ViecTiepTheo` — khung, đếm nhóm, nút Ẩn/Hiện cả khối, dòng kết quả cộng thử dính đầu khối | — | chưa có | VH3-03 |
| nhóm *N đơn chờ duyệt*: Duyệt · Cộng thử · Từ chối mỗi đơn, *Xem chi tiết từng đơn* → `NganDonChoDuyet` | `GET /counter/queue`, `POST /orders/{id}/approval` · `/rejection` | thẻ đơn nằm trong `CongThuGhepDon` | VH3-03 |
| nhóm *N bàn đang phục vụ*: *còn thiếu · đã đem ra / khách đặt*, *Đem ra N* · *Chọn số* → `NganChonSoDemRa` (một lệnh cho cả bàn) | `items[]`; `POST /served-marks` (`items` nhiều thứ); số bếp làm xong cần `GET /counter/station-jobs` | chưa có; ghi đem ra từng ô qua `HopDemRa` | VH3-04 (sau VH3-01) |
| nhóm *N bàn cần thanh toán* (Thu tiền / Tính tiền) và *N bàn chờ dọn* (Đã dọn) | `session_status`, `bill-request`, `closing`, `cleaning` | khối riêng `KhoiThuTien` (T-512) | VH3-05 |
| `BepCanLam` = `SoSanhCongThu` + `ThuThemBan` + `GhiChuBep` | như trên | `BangThieuTheoBan` (thẻ Tổng còn thiếu + thẻ từng bàn) + `SoSanhCongThu` + ô tick trong `CongThuGhepDon` | VH3-06 |
| `TungBan` — sáu ô lọc, dạng Thẻ, `TheBan` có tiến độ, năm ô, dòng tiền, **một** nút chính theo trạng thái, *Chi tiết* (món đã gọi + lịch sử của bàn), *Bắt đầu phục vụ* ở bàn sắp phục vụ | `service_group`, `session_status`, `first_ordered_at`, `serve_history` | rải ở `KhoiBanDangPhucVu`, `TheBan` trong Tổng thiếu, `LichSuDemRa`, `BatDauPhucVu` trong Cộng thử | VH3-07 |
| dạng *Danh sách* · *Gọn* · *Sơ đồ* của Từng bàn | `empty_tables`, `GET /dining-tables` | `SoDoBan` là khối riêng | VH3-08 |
| Bỏ: `CongThuGhepDon`, thẻ *Tổng còn thiếu*, *Bàn đang phục vụ*, *Lịch sử phục vụ* cả ngày, ngăn *Đem ra* chạm từng ô, *Báo đem ra* ↔ *Xong* | — | đang có | bỏ ở bước nhận việc của khối, VH3-09 kiểm không còn |
| Ngăn `NganBatDauPhucVu`, `NganThuTien`, `NganTuChoi` | đã có | đã có (T-514, T-512, VH-07) | giữ; phần *Đem ra* của ngăn Bắt đầu phục vụ mở ngăn Chọn số (VH3-04) |

## Thứ tự

`VH3-01` → `VH3-02` → `VH3-03` → `VH3-04` → `VH3-05` → `VH3-06` → `VH3-07` → `VH3-08` → `VH3-09`. VH3-02 và VH3-03 không cần
câu trả lời của VH3-01 trừ câu 6; VH3-04 cần câu 1–3. `T-449` (nút Gấp) và `T-463` (khối *Cần gọi lại*) đang *Ready* và cũng
chạm trang này: VH3-01 hỏi làm trước hay sau lane, và chúng gắn vào khối nào của v3.

<a id="vh3-01"></a>
## VH3-01 — Chốt các câu v3 còn để mở và đổi đích của dòng §2

**Vì sao.** v3 dựa trên những thứ hợp đồng hay owner chưa nói. Code không được tự chọn (CLAUDE.md §3.5).

**Câu hỏi cho chủ repo** (Claude hỏi; câu nào là luật quán thì ghi `U-XXX` ở `docs/product/99-unknowns.md` *Đang mở* trước khi
hỏi, trả lời xong thì đóng và ghi vào owner):

1. **Số bếp làm xong chưa đem ra.** Nhóm *Bàn đang phục vụ* và nút *Đem ra N* cần trang đọc thêm `GET /counter/station-jobs`
   khi mở, kéo cùng nhịp hàng chờ. Đồng ý đổi đường đọc của màn? Không đồng ý thì nhóm chỉ có *Chọn số*, không có *Đem ra N*.
2. **Chọn số vượt phần bếp báo xong** (bản thiết kế: viền đứt, ghi *bếp làm xong thêm N rồi đem ra*). Cửa đem ra từ chối cả
   lần khi vượt (`served_quantity_exceeds_made`). Cho phép thì một lần bấm thành hai lệnh — `POST /production-batches` rồi
   `POST /served-marks` — và bước VH3-04 lên L2. Không cho thì nút số dừng ở số bếp đã báo xong.
3. **Bấm nhầm *Đem ra*.** Hợp đồng chưa có cửa gỡ *đã đem ra*. Chấp nhận không có *Hoàn tác* ở lane này?
4. **"Chờ N phút"** ở *Thử thêm bàn* và thẻ bàn: FE lấy `read_at − first_ordered_at` (chỉ trừ giờ để hiện, không phải tiền)
   hay backend trả sẵn?
5. **Đơn giao tận nơi và đến lấy** không cộng thử được vì Tổng thiếu chỉ đếm theo bàn — giữ như vậy?
6. **T-449 và T-463.** Làm sau lane VH3 và gắn vào v3 thế nào? Đề xuất của Claude: nhãn *Gấp* và nút *Gấp* ở dòng đơn của
   nhóm Duyệt và thẻ bàn; *Cần gọi lại* là nhóm thứ năm của Việc tiếp theo, đứng trước Duyệt.
7. **Sơ đồ** bốn cột như v3 hay năm cột như trang thật (VH-22)?

**Acceptance.**
- A1 — Mỗi câu có lời chủ repo ghi ngày, hoặc một `U-XXX` mở đúng khuôn; không câu nào được code tự chọn.
- A2 — Dòng `/chu-quan/van-hanh` của [01-khung-fe.md][khung] §2 nói bản thiết kế đích là [v3][v3] (lane VH3), và câu trả lời
  câu 1 (đường đọc) nằm ở cột đọc của dòng ấy.
- A3 — Đổi bố cục thay các luật VH-04 · VH-05 · VH-08 · VH-09 · T-334 · T-512 đã ghi: Claude ghi một ADR ở
  `docs/decisions.md` (bố cục theo vòng đời một bàn, khối bỏ và chỗ đã có thay).

**Ai làm.** Claude (L1; câu 2 nếu *cho phép* thì phần thiết kế cửa là L2 của VH3-04). **Scope.** `docs/product/4-fe/01-khung-fe.md`,
`docs/decisions.md`, `docs/product/99-unknowns.md`, `work/backlog.md`, sổ này.

**Lời chủ repo 2026-12-22** (Claude hỏi qua hộp chọn, chủ repo chọn; nguyên văn lựa chọn):

1. *"Đồng ý đọc thêm"* — trang đọc `GET /counter/station-jobs` khi mở và kéo cùng nhịp hàng chờ; có *bếp làm xong M* và nút
   *Đem ra M*.
2. *"Không cho vượt"* — nút số dừng ở số bếp đã báo xong; VH3-04 là **L1**, một lần bấm một lệnh `POST /served-marks`.
3. *"Chấp nhận, không Hoàn tác"* — lane không có *Hoàn tác* đem ra; cần thì mở task backend riêng sau.
4. *"FE tự trừ giờ"* — *chờ N phút* = `read_at − first_ordered_at` làm tròn xuống phút, chỉ để hiện; không dùng giờ máy.
5. *"Giữ, chỉ đơn có bàn"* — *Cộng thử* chỉ ở đơn có bàn.
6. *"Sau lane, theo đề xuất"* — T-449, T-463 làm sau VH3-09: nhãn và nút *Gấp* ở dòng đơn nhóm Duyệt và thẻ bàn; *Cần gọi lại*
   là nhóm thứ năm của *Việc tiếp theo*, đứng trước Duyệt.
7. *"Bốn cột như v3"* — Sơ đồ bốn cột.

Cùng lượt, Codex không chạy được (tài khoản ChatGPT bị từ chối mọi model), chủ repo chọn *"Claude tự làm"* cho các bước FE
VH3-02…VH3-08: Claude thi công, kiểm bằng gate và ảnh chụp, **chưa có người duyệt độc lập** — ghi ở *Nhận việc* mỗi bước.

**Nhận việc.** Claude, 2026-12-22, nhánh `VH3` (worktree `../lean_wt/VH3`, nền `1f41211a`). Không câu nào là luật quán mới
(đều là bố cục màn và đường đọc), nên không mở `U-XXX`. Ghi ADR-176; dòng `/chu-quan/van-hanh` của §2 trỏ đích v3 và ghi đường
đọc `station-jobs` từ VH3-04.

<a id="vh3-02"></a>
## VH3-02 — Thanh còn thiếu dính thay dải bốn thẻ số và thanh nhảy

**Vì sao.** Khối `ThanhConThieu` của v3 là nơi duy nhất bày tổng còn thiếu năm cột. v3 bỏ bốn thẻ số và thanh nhảy năm mục,
vì số của chúng đã có ở đầu các nhóm *Việc tiếp theo*.

**Acceptance.**
- A1 — Năm ô Thịt · Mộc nhĩ · Trứng · Chay · Giò: số lớn là tổng `missing` theo cột của các phiên `service_group = serving`,
  dòng nhỏ *đặt N* (`ordered`), ô 0 mờ, nhãn chữ *N nhiều* khi có `extra_filling` còn thiếu (không dùng dấu `*`). Test.
- A2 — Đang cộng thử thì ô có thêm hiện tổng mới và *+N* thay *đặt N*; phép cộng đếm giống bảng so sánh ở VH3-06. Test.
- A3 — Dính ngay dưới đầu trang khi cuộn; chạm một ô cuộn tới *Bếp cần làm*, tên đọc *{cột}: còn thiếu N … — xem Bếp cần làm*.
- A4 — `TheSo` và `ThanhNhay` bỏ; ca test của chúng dời: số đơn chờ, bàn đang phục vụ sang test nhóm ở VH3-03 · VH3-04.
- A5 — Bảng phục vụ lỗi thì năm ô hiện `–`, hàng chờ vẫn chạy (T-334). Test.
- A6 — Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** `fe/src/app/chu-quan/_components/van-hanh.tsx`, `van-hanh.css`,
`cot-van-hanh.ts`, `fe/src/app/chu-quan/van-hanh/`, dòng §2 của màn.

**Nhận việc.** Claude tự làm 2026-12-22 (Codex không chạy được, chủ repo cho ở VH3-01), nhánh `VH3`; **chưa có người duyệt
độc lập**. `ThanhConThieu` trong `van-hanh.tsx` thay `TheSo` + `ThanhNhay`; trạng thái bàn cộng thử dời lên
`NoiDungTrangVanHanh` để thanh và Tổng thiếu cùng đọc. Lệch có lý do tới VH3-06: ô trỏ `#vh-thieu` (*Tổng thiếu theo bàn*), tên
đọc *— xem Tổng thiếu theo bàn*, vì khối *Bếp cần làm* chưa có. Sửa kèm lỗi cũ VH-03: hộp *Mất kết nối* `w-full` cộng lề tràn
12 px ở 390 px. Bằng chứng: ba ca `VH3-02` ở `van-hanh.test.tsx` (thay hai ca VH-04; ca *số đơn chờ*, *bàn đang phục vụ* về
VH3-03 · VH3-04), ảnh 390 px sáng/tối vai chủ quán, vai quầy, bảng lỗi ở `../lean_wt/_claude_logs/VH3/02/` (dữ liệu giả qua
`page.route`): không cuộn ngang, thanh dính dưới đầu trang; hai ô tick 22 px của *Cộng thử* cũ còn tới VH3-06.

<a id="vh3-03"></a>
## VH3-03 — Khối *Việc tiếp theo* và nhóm *Duyệt*

**Vì sao.** Khối mới đầu trang trả lời *bây giờ cần làm gì*, theo vòng đời một bàn. Bước này dựng khung và nhóm đầu; hàng chờ
dời từ *Cộng thử ghép đơn* vào đây.

**Acceptance.**
- A1 — Khung: tiêu đề *Việc tiếp theo · N* (N = số nhóm có việc), nút *Ẩn/Hiện* cả khối, mỗi nhóm một dòng hình + chữ
  (*◆ N đơn chờ duyệt*, dòng phụ *Sớm nhất nhận lúc HH:MM*) và nút *Ẩn/Hiện* riêng; mặc định mở, không nhớ qua lần mở trang,
  `aria-expanded` · `aria-controls`, 44 px (như VH-14). Không có việc thì một câu. Test.
- A2 — Mỗi đơn một dòng: kênh, *Đơn {id} · Bàn N / Giao tận nơi / Khách đến lấy*, `total_vnd` nguyên, giờ nhận, món gọn; nút
  *Duyệt* · *Cộng thử* (chỉ đơn có bàn) · *Từ chối*; người chỉ được xem chỉ còn *Cộng thử*. Từ chối mở `NganTuChoi` sẵn có. Test
  gửi một lần, bấm lặp không gửi hai lần, mất phản hồi, lời từ chối theo mã.
- A3 — *Xem chi tiết từng đơn* mở `NganDay` *Đơn chờ duyệt · N* có thẻ đơn đầy đủ (như thẻ đơn hiện có ở `CongThuGhepDon`: số
  liên hệ đủ, dòng món, *Tổng đơn*) cùng *Từ chối* · *Duyệt đơn* · *Cộng thử*; từ chối trong ngăn xong thì quay về ngăn. Test focus.
- A4 — Dòng kết quả cộng thử `role="status"` dính đầu khối khi có đơn hay bàn đang cộng thử: *Cộng thử …: bếp thiếu từ A lên B
  (+C)*, nút *Xem Bếp cần làm* · *Bỏ cộng thử*. Cộng thử chỉ trên màn, không ghi gì. Test.
- A5 — Hàng chờ vẫn hiện và duyệt được khi bảng phục vụ lỗi (ca T-334 dời sang đây, không xoá). Test.
- A6 — Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như VH3-02.

**Lời chủ repo 2026-12-22** (Claude hỏi lúc nhận việc): nút *Cộng thử* trên đơn cần số cái theo cột của đơn chờ, mà
`GET /counter/queue` chỉ trả `lines` và `GET /service-board` không tính đơn chờ duyệt. Chủ repo chọn *"Chưa có nút, mở task BE
sau"* — A2 làm không có *Cộng thử*, người chỉ được xem không có nút nào; VH3-10 thêm sau.

**Nhận việc.** Claude tự làm 2026-12-22, nhánh `VH3`; **chưa có người duyệt độc lập**. `ViecTiepTheo` (+ `TheDon`,
`KetQuaCongThu`, `loiDuyetDon`) trong `van-hanh.tsx`; `CongThuGhepDon` còn phần bàn sắp phục vụ tới VH3-06, câu *Hàng chờ kéo lại
mỗi N giây* bỏ luôn ở đây (VH3-06 A4). Nút *Duyệt* · *Từ chối* giờ chỉ hiện khi chủ quán hay người đứng quầy (trước đó hiện cho mọi
người rồi để backend từ chối). Chân ngăn *Đơn chờ duyệt* chỉ một nút *Xem Tổng thiếu*, vì `NganDay` đã có *Đóng* ở đầu ngăn. Bằng
chứng: sáu ca `VH3-03` ở `van-hanh.test.tsx`, các ca hàng chờ cũ dời sang khối mới (không xoá), ảnh 390 px ở
`../lean_wt/_claude_logs/VH3/03/` (khối, ngăn; không cuộn ngang, nút ≥ 44 px trừ hai ô tick cũ).

<a id="vh3-04"></a>
## VH3-04 — Nhóm *Bàn đang phục vụ* và ngăn *Chọn số*

**Vì sao.** Người bưng thấy bàn nào còn thiếu, bếp đã làm xong gì, và ghi đem ra **một lệnh cho cả bàn** thay vì chạm từng ô.
Ngăn *Chọn số* thay ngăn *Đem ra* cũ ở mọi chỗ (thẻ bàn, dạng Danh sách, ngăn Bắt đầu phục vụ).

**Chờ.** VH3-01 câu 1–3. Mức L1 nếu câu 2 là *không cho vượt*; L2 nếu *cho* (hai lệnh ghi một lần bấm — Claude viết test hồi
quy trước).

**Acceptance.**
- A1 — Nhóm *● N bàn đang phục vụ*, dòng phụ *Còn thiếu · đã đem ra / khách đặt · bếp làm xong M chưa đem ra* (vế cuối chỉ khi
  câu 1 đồng ý); xếp theo giờ gọi, máy không chọn bàn hộ. Test.
- A2 — Mỗi bàn một dòng *Bàn · còn thiếu N*, *Đã đem ra R / khách đặt D cái*; có phần bếp làm xong thì nút *Đem ra M* ghi
  hết phần ấy bằng **một** `POST /served-marks` (một bàn, nhiều `items`) và nút *Chọn số*; không có thì *Chọn số* · *Xem bàn*.
  Người chỉ được xem chỉ có *Xem bàn*; bàn ghép theo luật hiện hành. Test thân lời gọi, bấm lặp, mất phản hồi, đọc lại sau ghi.
- A3 — Ngăn *{bàn} · chọn số đem ra*: mỗi thứ còn thiếu một hàng nút số `0…min(7, còn thiếu)` (`aria-pressed`), câu tổng
  `role="status"`, nút xác nhận *Đem ra N cái* tắt khi N = 0; một lần xác nhận một lệnh. Số vượt phần bếp báo xong theo câu 2.
  `served_quantity_exceeds_made` và mã khác hiện lời tiếng Việt qua `loiVanHanh`. Test.
- A4 — `HopDemRa`, chế độ *Báo đem ra* ↔ *Xong* và ô đem ra chạm từng cột bỏ; ca của `dem-ra.test.tsx` dời sang ngăn mới,
  không xoá ca quyền, gửi trùng, mất phản hồi. Phần *Đem ra* của ngăn Bắt đầu phục vụ (T-514) mở ngăn này.
- A5 — Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt. **Scope.** như VH3-02, thêm `bat-dau-phuc-vu.tsx`, `du-lieu-van-hanh.ts`.

**Nhận việc.** Claude tự làm 2026-12-22 (Codex không chạy được, chủ repo cho ở VH3-01), nhánh `VH3`; **chưa có người duyệt
độc lập**. Mức L1 theo câu 2 (*không cho vượt*). Nguồn số bếp làm xong là `GET /production-board` (`useBangSanXuat`, khoá
`production-board`, kéo theo chu kỳ backend) chứ không phải `GET /counter/station-jobs` như ADR-176 điểm 3 ghi lúc đầu — Claude
chọn vì bảng sản xuất đã gom `made` theo bàn đúng khoá gom mà `POST /served-marks` nhận; ADR-176 điểm 3 và dòng §2 sửa cùng
bước. Phần đem ra được của một thứ = nhỏ nhất của `made` qua mọi hàng trạm khớp, kẹp bởi `missing`; thân gửi mỗi hàng trạm
cùng `quantity` (như `HopDemRa` cũ). Hai chỗ khác chữ của A3: hàng nút số là `0…min(7, phần bếp làm xong)` vì không cho vượt;
lời từ chối qua `loiRaBan` (hàm dịch mã của cửa ghi đem ra, dùng chung với màn Sản xuất) thay `loiVanHanh`. Bàn ghép chỉ
*Xem bàn* kèm câu chỉ sang màn Sản xuất của quầy (luật hiện hành); bàn chờ thanh toán không vào nhóm. `HopDemRa`, chế độ
*Báo đem ra* và ô đem ra của thẻ bàn bỏ, CSS `.o-so` bỏ; ngăn Bắt đầu phục vụ mở ngăn *Chọn số*. Bằng chứng: 14 ca ở
`dem-ra.test.tsx` (viết lại, giữ ca quyền, bàn ghép, giò, bấm lặp, hai mã từ chối, mất phản hồi, Esc/Huỷ trả focus, lỗi đọc
bảng sản xuất), ca VH-05 · T-314 · tiền ở `van-hanh.test.tsx` dời sang nhóm mới; `npx vitest run src/app/chu-quan/van-hanh`
87/87 xanh; ảnh 390 px sáng và tối ở `../lean_wt/_claude_logs/VH3/04/` (không cuộn ngang, ngăn Chọn số không có nút dưới
44 px; hai ô tick 22 px là ô cũ nằm trong nhãn lớn).

<a id="vh3-05"></a>
## VH3-05 — Nhóm *Thu tiền* và *Dọn bàn* thay khối *Thu tiền và dọn bàn*

**Vì sao.** v3 đưa việc thu tiền và dọn bàn vào vòng đời trong *Việc tiếp theo*; khối riêng T-512 bỏ.

**Acceptance.**
- A1 — Nhóm *₫ N bàn cần thanh toán*, dòng phụ *a chờ thu tiền · b đủ món, chưa tính tiền*; bàn `awaiting_payment` trước, bàn
  đủ món (`missing` cộng = 0, `session_status = serving`) sau, trong nhóm theo giờ gọi. Dòng *Bàn · phải thu X* (`served_amount_vnd`
  nguyên) + *Thu tiền* mở `NganThuTien` sẵn có; bàn đủ món *Bàn · tiền đơn X* + *Tính tiền*. Bàn ghép một dòng. Test.
- A2 — Nhóm *△ N bàn chờ dọn* từ `GET /dining-tables` (`needs_cleaning`), mỗi bàn *Đã dọn*. Test.
- A3 — `KhoiThuTien` thôi là khối riêng; mọi ca của `thu-tien.test.tsx` (quyền chủ quán không nhận ca T-525, *Giảm cả đơn* chỉ
  chủ quán, ba phần tiền do backend kiểm, lời `loiThuTien`) dời sang nhóm mới, không xoá. FE không cộng trừ tiền.
- A4 — Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như VH3-02, thêm `thu-tien-ban.tsx`.

**Nhận việc.** Claude tự làm 2026-12-22…23 (Codex không chạy được, chủ repo cho ở VH3-01), nhánh `VH3`; **chưa có người duyệt
độc lập**. `KhoiThuTien` thành hook `useThuTien` (giữ cách ghi, chặn bấm lặp, đọc lại ba khoá, `loiThuTien`, `NganThuTien` không
đổi) và `phienCanThu`; hai nhóm *Thu tiền* · *Dọn bàn* vẽ trong `ViecTiepTheo`, chữ theo bản v3 (`dongThu`, `dongDon`). Ba chỗ
Claude chọn: (1) bàn còn thiếu không vào nhóm Thu tiền theo v3, nút *Tính tiền* của nó dời sang thẻ bàn ở VH3-07 — giữa hai bước
nhánh `VH3` chưa có chỗ tính tiền bàn còn thiếu, chấp nhận vì nhánh chỉ nhập khi xong lane; (2) người chỉ được xem không có nút ở
hai nhóm (v3 vẽ *Xem bàn*; bàn chờ dọn không có thẻ để nhảy tới); (3) câu rỗng bỏ đuôi *Bếp còn thiếu N cái* vì không còn trường
hợp nào hiện. Bằng chứng: `thu-tien.test.tsx` 16 ca (thêm hai ca nhóm Thu tiền, các ca T-512 · T-525 dời sang nhóm, không xoá),
`npx vitest run src/app/chu-quan/van-hanh` 89/89 xanh; ảnh 390 px vai chủ quán (sáng, tối, ngăn Thu tiền) và vai quầy ở
`../lean_wt/_claude_logs/VH3/05/`, không cuộn ngang, nút của hai nhóm và ngăn ≥ 44 px.

<a id="vh3-06"></a>
## VH3-06 — *Bếp cần làm* co lại; bỏ *Cộng thử ghép đơn* và thẻ *Tổng còn thiếu*

**Vì sao.** Năm ô tổng đã ở thanh còn thiếu, đơn chờ ở nhóm Duyệt, bàn ở *Từng bàn*. Khối bếp chỉ còn thứ không có chỗ khác.

**Acceptance.**
- A1 — *Thử thêm bàn sắp phục vụ*: mỗi bàn `service_group = waiting` một nút bật/tắt `aria-pressed` *Bxx · N cái · chờ M phút*
  (M theo câu 4 của VH3-01), theo giờ gọi. Đây là chỗ **duy nhất** cộng thử một bàn. Test.
- A2 — Đang cộng thử thì bảng so sánh `role="table"` năm cột: hàng *Trước khi cộng · N bàn*, rồi mỗi bàn/đơn một hàng *Thêm
  Bxx* / *Thêm đơn {id}* (không gộp, VH-13), câu *Nếu nhận …: N bàn cùng ra món, tổng thiếu từ A lên B (+C)*. Hàng *Sau khi
  cộng* nằm ở thanh còn thiếu (VH3-02), không lặp. Test.
- A3 — *Trứng còn thiếu: chín a · tái b* (cộng theo loại) và *Nhiều nhân còn thiếu: Bàn …*; không có thì không hiện. Test.
- A4 — Bỏ `CongThuGhepDon`, `BangThieuTheoBan` (thẻ Tổng còn thiếu, thẻ từng bàn, dãy nhãn đủ món / chờ thanh toán), dòng
  *Khách đặt … / Bếp chưa làm …*, câu *Hàng chờ kéo lại mỗi N giây*. Ca còn giá trị dời sang VH3-02/03/04, không xoá.
- A5 — Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như VH3-02.

**Nhận việc.** Claude tự làm 2026-12-23 (Codex không chạy được, chủ repo cho ở VH3-01), nhánh `VH3`; **chưa có người duyệt
độc lập**. `BepCanLam` thay `BangThieuTheoBan` và `CongThuGhepDon` (cùng `SoSanhCongThu`); liên kết `#vh-thieu` → `#vh-bep`, chữ
*Xem Tổng thiếu* → *Xem Bếp cần làm* ở dòng kết quả cộng thử và chân ngăn *Đơn chờ duyệt*. Bốn chỗ Claude chọn: (1) thẻ bàn đang
phục vụ (có *Hiện món đã đặt*) và nút *Bắt đầu phục vụ* không có chỗ ở trong *Bếp cần làm*, nên dời sang **khung `TungBan` tạm**
(một nút Ẩn/Hiện, thẻ bàn giữ nguyên, thẻ bàn sắp phục vụ có *Bắt đầu phục vụ*) để không xoá ca nào; VH3-07 làm đủ khối Từng bàn
trên khung ấy; (2) câu trống chia hai: *Bếp không thiếu gì.* chỉ khi không còn thiếu, còn thiếu mà không có bàn sắp phục vụ thì
*Chưa có bàn sắp phục vụ để thử thêm.* (câu duy nhất của v3 sai khi bếp còn thiếu); (3) ghi chú nhiều nhân theo thứ tự bàn của
khung Từng bàn (mã bàn nhỏ trước); (4) bảng so sánh bỏ cột *Cộng* (v3 không có). Ca test dời: thẻ *Tổng còn thiếu* → ca thanh còn
thiếu và ghi chú bếp (VH3-06 A3); ô tick → nút *Thử thêm*; *Đã chọn N bàn* · *Bỏ chọn hết* → `aria-pressed` bật/tắt và *Bỏ cộng
thử*; bảng có *Sau khi cộng* → bảng *So sánh khi cộng thử*; ba nút Ẩn/Hiện → một nút của Từng bàn; `bat-dau.test.tsx` đọc vùng
Từng bàn. CSS của khối bỏ (`.vh-need.sum`, `.trial`, `.vh-pick*`, `.choice`, `.vh-checkbox`, `.vh-sub-h*`, `.ss-after`, `.ss-t`)
dọn. Bằng chứng: `npx vitest run src/app/chu-quan/van-hanh` 89/89 xanh; ảnh 390 px sáng và tối ở
`../lean_wt/_claude_logs/VH3/06/` (khối trước và sau khi bấm thử thêm bàn 09, khung Từng bàn), không cuộn ngang, mọi nút ≥ 44 px.
Lần chụp đầu bắt được hai lỗi đã sửa: hàng tiêu đề bảng lệch một cột (ô nhãn `sr-only` rời lưới) và nút *Bắt đầu phục vụ* 32 px.

<a id="vh3-07"></a>
## VH3-07 — Khối *Từng bàn*: sáu ô lọc và thẻ mỗi bàn

**Vì sao.** Mọi thứ về một bàn ở một thẻ, thay bảy chỗ rải rác (Bàn đang phục vụ, thẻ bàn trong Tổng thiếu, Lịch sử theo bàn…).

**Acceptance.**
- A1 — Tiêu đề *Từng bàn · N bàn đang mở*; sáu ô lọc *Đang mở · Đang ra món · Đủ món · Chờ thanh toán · Sắp phục vụ · Chờ dọn*,
  mỗi ô hình + số + chữ, ô 0 tắt, `aria-pressed`. Trạng thái suy từ `service_group`, `session_status`, `missing` cộng, bàn
  `needs_cleaning` — không thêm trạng thái backend. Test.
- A2 — Thẻ bàn: *Bàn NN* + nhãn trạng thái (hình + chữ), *Gọi lúc HH:MM · N phút trước*, đơn gọi thêm đang chờ duyệt; bàn đang ra
  món có thanh tiến độ + chú dẫn, năm ô (*N*, *đặt D*, trứng theo loại, *N nhiều nhân*), dòng *Chưa tính tiền · Tiền đơn ·
  bánh đã ra*; bàn chờ thanh toán có *Phải thu*; bàn đủ món có *Đã ra đủ N cái: …*. Tiền nguyên số backend. Test.
- A3 — **Một** hàng nút theo trạng thái: đang ra món *Đem ra* (ngăn Chọn số) · *Tính tiền*; đủ món *Tính tiền*; chờ thanh toán
  *Thu tiền*; sắp phục vụ *Bắt đầu phục vụ* (ngăn T-514; **không** có *Cộng thử* trên thẻ); chờ dọn *Đã dọn*; chưa gọi món có
  đơn chờ *Xem đơn*. Người chỉ được xem không có nút ghi. Test.
- A4 — Một nút *Hiện chi tiết · N lần đem ra* (mặc định đóng, `aria-expanded`) mở *Khách gọi · lúc HH:MM*, *Tách theo thành
  phần* và *Đã đem ra* của bàn (nội dung như VH-06 · VH-24); thay hai nút cũ. Test.
- A5 — Bỏ `KhoiBanDangPhucVu` và `LichSuDemRa` (cả *Lịch sử đem ra* cả ngày lẫn *Lịch sử theo bàn*); ca dời, không xoá.
- A6 — Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như VH3-02.

**Nhận việc.** Claude tự làm 2026-12-23 (Codex không chạy được, chủ repo cho ở VH3-01), nhánh `VH3`; **chưa có người duyệt
độc lập**. `TungBan` làm đủ trên khung VH3-06: sáu ô lọc, `TheBan` mới theo trạng thái, `TheChoDon` cho bàn `needs_cleaning`;
bỏ `KhoiBanDangPhucVu`, `ChipCot`, `LichSuDemRa` và CSS `.vh-svc*`. Bốn chỗ Claude chọn: (1) *Đủ món* chỉ khi phiên
`session_status = serving` như `phienCanThu` (cửa tính tiền nhận phiên ấy), phiên chưa `serving` mà hết thiếu là *Chưa gọi món* —
dữ liệu mẫu của `van-hanh.test.tsx` đổi `session_status` của bàn đang phục vụ sang `serving` cho giống backend; (2) ba nút tiền ở
thẻ dùng `useThuTien` lần hai, cùng câu *Kết quả thu tiền*, nên một bàn có hai nút cùng tên (nhóm Thu tiền và thẻ) — ca test
tìm trong nhóm hay thẻ; (3) hàng chờ đọc ở `NoiDung` (gắn từ đầu) truyền xuống, vì gọi lại trong `TungBan` gắn muộn làm kéo lại
`counter/queue`; (4) *Xem đơn* cuộn tới *Việc tiếp theo*, chỉ hiện cho người được ghi. Lịch sử đem ra cả ngày không còn chỗ
xem gộp (theo A5); lần đem ra xem ở *Hiện chi tiết* từng bàn. Ca dời, không xoá: VH-09 → ca lọc A1, ba ca Lịch sử → *Hiện chi
tiết*, T-326 A4 → *Tách theo thành phần*; thêm ca A2/A3 ở `thu-tien.test.tsx` và ca đơn gọi thêm / *Xem đơn*. Kiểm: vitest
`src/app/chu-quan/van-hanh` 91/91, ảnh 390 px sáng/tối không cuộn ngang, không nút dưới 44 px (`_claude_logs/VH3/07/`).

<a id="vh3-08"></a>
## VH3-08 — Dạng *Danh sách*, *Gọn*, *Sơ đồ* của *Từng bàn*

**Vì sao.** Bốn dạng xem cho cùng danh sách (quy ước nút chuyển dạng *Thẻ · Danh sách · Gọn*, giữ dạng cũ); *Sơ đồ bàn* thôi là
khối riêng.

**Acceptance.**
- A1 — Nhóm nút *Thẻ · Danh sách · Gọn · Sơ đồ* `aria-pressed`, mặc định *Thẻ*, không nhớ qua lần mở trang. Test.
- A2 — *Danh sách*: mỗi bàn một dòng hình + tên + trạng thái + tóm tắt + nút nhanh; chạm dòng mở thẻ bàn tại chỗ. *Gọn*: nhóm
  theo trạng thái, mỗi bàn tên + một số + nút nhanh. Nút nhanh như A3 của VH3-07. Test.
- A3 — *Sơ đồ*: mọi bàn của quán (`sessions[].tables` + `empty_tables` + bàn chờ dọn), ô có số, hình + chữ trạng thái, chú giải;
  bàn ghép tô cùng trạng thái; chạm ô mở thẻ bàn ở dạng Thẻ. Số cột theo câu 7 của VH3-01. Bỏ `SoDoBan` khối riêng. Test.
- A4 — Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như VH3-02.

**Nhận việc.** Claude tự làm 2026-12-23 (Codex không chạy được, chủ repo cho ở VH3-01), nhánh `VH3`; **chưa có người duyệt
độc lập**. `TungBan` gom các bàn thành một danh sách `Muc` (phiên + bàn chờ dọn) dùng cho cả bốn dạng; bỏ `SoDoBan`,
`trangThaiBan`, `MucGap` và CSS `.vh-list*`, `.vh-dem`. Ba chỗ Claude chọn: (1) bàn trống ở Sơ đồ là ô không bấm được (không có
thẻ để mở); (2) thứ tự thẻ theo đúng thứ tự trạng thái, nên bàn chờ dọn đứng trước bàn chưa gọi (VH3-07 vẽ bàn chờ dọn sau
cùng) — ca `thu-tien.test.tsx` đổi theo; (3) dòng Danh sách có tên đọc *{bàn}, {trạng thái}, {tóm tắt}* vì chữ các dòng nhỏ dính
nhau khi đọc. Ca dời, không xoá: ca sơ đồ cũ → ca VH3-08 A1/A3, ca bàn chờ dọn ở Sơ đồ bấm sang dạng Sơ đồ, ca CSS VH-22 → bốn
cột. Kiểm: vitest `src/app/chu-quan/van-hanh` 92/92, ảnh 390 px ba dạng sáng/tối không cuộn ngang, không nút dưới 44 px
(`_claude_logs/VH3/08/`).

<a id="vh3-09"></a>
## VH3-09 — Nghiệm thu trang so với v3

**Acceptance.**
- A1 — Claude chụp trang thật và [v3][v3] cùng dữ liệu tương đương ở 390 px, sáng/tối, vai chủ quán, vai quầy, người chỉ được
  xem, mất kết nối, khoảng mù; mỗi khác biệt có lý do ở dòng §2 hoặc thành bước sửa.
- A2 — `grep` không còn `TheSo`, `ThanhNhay`, `CongThuGhepDon`, `BangThieuTheoBan`, `KhoiBanDangPhucVu`, `LichSuDemRa`, `HopDemRa`;
  CSS không còn lớp chết của chúng.
- A3 — Dòng `/chu-quan/van-hanh` của [01-khung-fe.md][khung] §2 không còn câu nói về khối đã bỏ; `fe-nhat-quan` checklist
  L1–L10, U1–U9 ghi đạt/lệch kèm bằng chứng.
- A4 — Sổ này chuyển sang `work/backlog_done/` và dòng §2 của `CLAUDE.md` đổi đường dẫn cùng lượt.

**Ai làm.** Claude; L1.

**Nhận việc · nghiệm thu.** Claude 2026-12-23, nhánh `VH3`; **chưa có người duyệt độc lập**. A1 — chụp trang thật ở 390 px
sáng/tối với vai chủ quán, vai quầy, bảng phục vụ lỗi, khoảng mù (ảnh `_claude_logs/VH3/09/`), so với v3 (`09/v3-*`): cùng thứ
tự thanh còn thiếu → Việc tiếp theo → Bếp cần làm → Từng bàn, không cuộn ngang, không nút dưới 44 px. Vai *chỉ được xem* không
vào được trang chủ quán (khung theo vai chặn trước), nên phần "không có nút ghi" của vai ấy kiểm bằng ca test (`chu: false,
quay: null`), không bằng ảnh. Khác v3 có lý do, đều ở dòng §2: không có *Cộng thử* trên đơn chờ (VH3-10), không kèm *Bếp còn
thiếu N cái* ở câu rỗng, *Chưa có bàn sắp phục vụ để thử thêm.*, màu chỉ qua token (ADR-152), ô Trứng ghi theo loại. Một chỗ
nhỏ chưa sửa, ghi lại: khi `GET /service-board` lỗi, dòng đơn QR ở nhóm Duyệt ghi *Bàn #14* (không có nhãn bàn để tra) — có
từ VH3-03, không đổi dữ liệu (sửa ở VH3-11). A2 — `grep` trong `fe/src/app/chu-quan/` không còn `CongThuGhepDon`, `BangThieuTheoBan`,
`KhoiBanDangPhucVu`, `LichSuDemRa`, `HopDemRa`, `SoDoBan`, `MucGap` (`TheSo`, `ThanhNhay` chỉ còn ở trang Tổng quan và Quản lý
hôm nay, ngoài lane); CSS bỏ lớp chết `.bang-tong-thieu`, `.dong-ghep`, `.chon-ban`, `.serving` · `.waiting` · `.vacant` ·
`.open`, `.vh-o.tap`, `.vh-bat-dau`, token `--vh-serving-*`. A3 — dòng §2 viết lại (21,8 k → 16,4 k ký tự), bỏ câu về khối đã
bỏ và các câu "thôi áp". Checklist `fe-nhat-quan`: L1 đạt (đọc qua `du-lieu-van-hanh.ts`, khoá theo đường gọi); L2 đạt (lời
từ chối qua `loiDuyetDon`, `loiRaBan`, `loiThuTien`); L3 đạt (tiền nguyên backend, `check-fe-rules` PASS); L4 đạt (chặn bấm
lặp bằng `chot`, ca bấm lặp ở `dem-ra`, `thu-tien`); L5 đạt (chỉ invalidate); L6 đạt (*Đang đọc tình hình bàn…*); L7 đạt
(giữ bản cũ + `Alert` giờ `read_at`, ảnh `09/mu-*`); L8 đạt (giờ Việt Nam, ngày bán từ backend); L9 đạt (nút theo cửa, ca
người chỉ xem); L10 đạt; U1–U3 đạt; U4 đạt (không mã màu, sáng/tối đã chụp); U5 đạt (rỗng, lỗi, tải có ca); U6 đạt (nhãn
vùng, `aria-pressed`, `aria-expanded`, `role="status"`); U7 đạt; U8 đạt (390 px không tràn); U9 đạt (thang chữ/lề do
`van-hanh-css.test.ts` giữ, nút ≥ 44 px). A4 — sổ chuyển sang `work/backlog_done/backlog-van-hanh-v3.md`, dòng §2 của
`CLAUDE.md` và các link đổi cùng lượt; VH3-10 còn mở, mô tả của nó ở sổ đã chuyển.

<a id="vh3-10"></a>
## VH3-10 — Đơn chờ duyệt có số cái theo cột để *Cộng thử* trên đơn

**Vì sao.** Bản v3 có nút *Cộng thử* ở mỗi đơn có bàn của nhóm Duyệt. FE không tự tách thành phần từ `lines` (trùng logic
backend). Chủ repo 2026-12-22: chưa có nút ở VH3-03, mở bước backend sau (VH3-03 *Lời chủ repo*).

**Acceptance.**
- A1 — Mỗi đơn của `GET /counter/queue` mang `items` cùng hình `ServiceBoardItem` (`ordered` = số đặt, `served` 0, `missing` =
  `ordered`), cùng phép tách thành phần với bảng phục vụ; hợp đồng đổi bản, test backend.
- A2 — Nhóm Duyệt có nút *Cộng thử* `aria-pressed` ở đơn có bàn; dòng kết quả cộng thử, thanh còn thiếu và bảng so sánh cộng cả
  đơn ấy (hàng *Thêm đơn {id}*). Người chỉ được xem chỉ còn *Cộng thử*. Test.

**Ai làm.** Claude (L2: đổi hợp đồng); sau VH3-09. **Scope.** `be/internal/nhandon/` (sửa 2026-12-23: câu hàng chờ nằm ở đây, không
phải `be/internal/don/`), `docs/product/3-be/openapi.yaml`, `fe/src/lib/api/schema.ts`, màn Vận hành.

**Nhận việc.** Claude tự làm 2026-12-23 (Codex không chạy được, chủ repo cho ở VH3-01), nhánh `VH3`; **chưa có người duyệt
độc lập**. A1 — `items` đếm trong `hang_cho.sql` từ ảnh chụp dòng đơn, vì đơn chưa duyệt chưa có việc trạm (ADR-174); hợp đồng
`0.124.0`. `TestI019_DonChoMangSoCaiNhuBangPhucVu` gửi một đơn QR (hai dòng cùng nhân, nhiều nhân và thường, canh, giò, combo hai
suất), so `items` trước duyệt với bảng phục vụ sau duyệt — bằng nhau từng trường; thêm ca gọi thêm và ca đơn đến lấy. Chạy với câu
cũ thì đỏ *đơn chờ phải mang items*. `TestI019_KhoaGomMotDinhNghia` nay giữ cả phép tập tuỳ chọn nhân của câu hàng chờ. A2 — nút
*Cộng thử* ở nhóm Duyệt, năm ca test (cộng · bàn và đơn cùng lúc · người chỉ xem và bảng lỗi · đơn rời hàng chờ · ngăn). Claude
chọn thêm bốn chỗ: (1) nút có cả ở ngăn *Đơn chờ duyệt* như bản v3, chữ nút giữ nguyên *Cộng thử* khi bật (dấu tích +
`aria-pressed`) thay vì đổi thành *Bỏ cộng thử*; (2) bảng phục vụ chưa đọc được thì ẩn nút; (3) *N bàn cùng ra món* không đếm một
bàn hai lần, bản v3 đếm theo đơn; (4) cột nhãn của bảng so sánh rộng 96 → 120 px để *Thêm đơn 512* nằm một dòng. Kiểm: vitest
`src/app/chu-quan/van-hanh` 97/97, ảnh 390 px sáng/tối vai chủ quán và quầy không cuộn ngang, không nút dưới 44 px
(`_claude_logs/VH3/10/`).

<a id="vh3-11"></a>
## VH3-11 — Đơn QR chờ duyệt giữ nhãn bàn khi bảng phục vụ lỗi

**Vì sao.** `tenBan` của nhóm Duyệt chỉ tra nhãn ở `GET /service-board`; cửa ấy lỗi thì dòng đơn rơi về mã bàn trong database
(*Bàn #14*), có thể khác số dán trên bàn. Ghi ở nghiệm thu VH3-09, chủ repo đồng ý sửa 2026-12-23.

**Acceptance.**
- A1 — Bảng phục vụ lỗi, `GET /dining-tables` có bàn ⇒ dòng đơn và ngăn *Đơn chờ duyệt* ghi nhãn (*Bàn 14*), không có `#`. Test.
- A2 — Hai nguồn đều có thì nhãn của bảng phục vụ thắng; không nguồn nào có bàn mới ghi mã bàn. Test.

**Ai làm.** Claude; L1. **Scope.** `van-hanh.tsx`, `van-hanh.test.tsx`, dòng §2.

**Nhận việc.** Claude tự làm 2026-12-23, nhánh `VH3`; **chưa có người duyệt độc lập**. Dùng lại bản đọc `GET /dining-tables` có
sẵn trong `ViecTiepTheo` (nhóm Dọn bàn), không thêm lời gọi. Ca A1 đỏ với
mã cũ (*Bàn #140*), xanh sau khi sửa. Kiểm: vitest `src/app/chu-quan/van-hanh` 109/109, `tsc` sạch, ảnh 390 px sáng/tối lúc bảng lỗi ở
vai chủ quán và quầy (`_claude_logs/VH3/gop/loi-sau*`): *Đơn 512 · Bàn 14*, không cuộn ngang, không nút dưới 44 px.

[v3]: ../../docs/product/4-fe/thiet_ke/styke/van-hanh-ui-ux-pro-max-v3.html
[v2]: ../../docs/product/4-fe/thiet_ke/styke/van-hanh-ui-ux-pro-max-v2.html
[khung]: ../../docs/product/4-fe/01-khung-fe.md
[api]: ../../docs/product/3-be/openapi.yaml
