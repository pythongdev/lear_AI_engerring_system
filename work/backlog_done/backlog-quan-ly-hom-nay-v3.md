<a id="top"></a>
# Sổ mô tả "Quản lý ngày" — trang Quản lý hôm nay `/chu-quan/hom-nay` theo bản thử Tổng quan v3 (`TQ3-01`…`TQ3-23`)

Sổ này khác [backlog-quan-ly-ngay.md](backlog-quan-ly-ngay.md), sổ đã đóng của lane QLN (`QLN-01`…`QLN-17`).
Trước 2026-12-24 sổ này tên `backlog-tong-quan-v3`, trước 2026-12-25 tên `backlog-quan-ly-ngay`. **Lane đóng 2026-12-25 ở TQ3-16.**

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ; sổ này không giữ trạng thái. Mở **2026-12-23 bởi T-531**.
Lane **TQ3**. Mỗi entry là mô tả để giao bước, không phải lời cho phép làm ngay; **Nhận việc** để trống tới lúc nhận.

**Bản thiết kế — nguồn so duy nhất của lane:** [tong-quan-ui-ux-pro-max-v3.html][v3] (lượt năm, T-533; lane mở trên commit `86aca9c4`). Bản [v2][v2] là bản
trang thật đang theo (T-510), chỉ để so. Mở ở 390 px, bật *Hiện tên các khối* để gọi đúng tên khối (`data-component`), thử cả
hai *Lúc xem* (*Đang bán, 08:40* · *Hết giờ bán, 11:20*), sáng và tối, mọi ngăn. Từ lượt bốn, v3 đã theo
lời *bàn đợi 10 phút*.

<a id="luot-sau"></a>
## Lượt sáu 2026-12-24 (T-551) — đích đổi sang *Quản lý hôm nay*, đọc trước mọi phần dưới

Chủ repo thôi làm trang Tổng quan, muốn `/chu-quan/hom-nay` giống bản thử v3 ([ADR-175][adr] *Sửa đổi 2026-12-24*); cùng ngày trang cũ đã bỏ,
`/chu-quan` chuyển thẳng sang trang mới (T-555). Từ đây, chỗ nào trong
sổ nói *Tổng quan*, `/chu-quan` hay `tong-quan.tsx` là nơi **đặt khối** thì đọc là *Quản lý hôm nay*, `/chu-quan/hom-nay`, `hom-nay.tsx`; test
đặt ở `fe/src/app/chu-quan/hom-nay/`. Phần backend không đổi.

- **T-551 đã dựng** thứ tự v3 bằng khối của TQ3-01…TQ3-04, cùng *Giờ có khách* (mức thường), *Hiệu quả hôm nay* và phần kỳ hai nút.
- **TQ3-05** còn: bày đủ không gập, ngăn *Số người từng ngày*, ngăn *Đã nhập, đã dùng*. A1 đã xong ở trang mới; A5 bỏ, vì đã ở chính trang ấy.
- **TQ3-13** còn: cột hôm nay chồng cột thường. **TQ3-14** thêm khối *Chuẩn bị ngày mai* sau *Thời tiết*, và nối bước *Đặt số tối thiểu cho mai*.
- **TQ3-15** còn ba ô đầu khối và đề xuất theo ngày; giữ thẻ đánh giá từng người của trang. A3 đã xong ở T-555: `CanChuY` đã gỡ, mỗi cờ của nó
  có chỗ báo ở trang mới và một ca trong `canh-bao.test.tsx`.
- **TQ3-22, TQ3-23** thêm cột *Về*, *Tiền công* vào `ConNguoi`, tiền vào `NguyenLieuNgay`, và khối *Lời lãi trong ngày* ngay sau `ConNguoi`.
- **TQ3-16** nghiệm thu `/chu-quan/hom-nay`. Câu *bỏ hay chuyển hướng `/chu-quan`* đã có lời: chuyển thẳng (chủ repo 2026-12-24, làm ở T-555).

<a id="luot-bon"></a>
## Lượt bốn và năm 2026-12-23 (T-532, T-533) — đọc trước khi nhận bước

Chủ repo đưa *Nguyên liệu* và *Con người* lên đầu, và thêm giờ về, tiền công theo giờ, tiền nguyên liệu, lời lãi trong ngày
([shop-facts][sf] §8.6 điểm 7–15, [ADR-175][adr] *Sửa đổi*). Với lane:

- **Thứ tự khối** đổi theo ADR-175 *Sửa đổi*. *Lúc này* của TQ3-01 đứng sau hai khối ấy: TQ3-03 đặt *Nguyên liệu* đầu trang, TQ3-04 đặt
  *Con người* ngay sau. Không bước nào phải làm lại nội dung.
- **TQ3-04 giữ phạm vi cũ** (giờ hẹn đến, giờ thực đến). Cột *Về* và *Tiền công* là của TQ3-22, chờ backend.
- **Phần mới là TQ3-17…TQ3-23**, mở ở T-533 khi chủ repo đã chốt cách tính (U-154, U-155 đóng). Làm sau TQ3-15, **trước** TQ3-16 vì
  TQ3-16 nghiệm thu cả trang. TQ3-17…TQ3-21 không chạm `fe/` nên chạy sớm hơn được, song song với bước FE. Bản so: khối `NguyenLieu`,
  `ConNguoi`, `LoiLaiNgay`, ngăn *Tiền nguyên liệu*, *Giờ làm và việc từng người*, *Điện, nước, wifi* của v3.

## Lời đã có và cách đọc

Lời chủ repo ở [shop-facts][sf] §8.6 *Lượt 2026-12-23* (sáu điểm); bố cục và cơ chế ở [ADR-175][adr]. Tóm một câu: trang đi theo
một ngày bán; đang bán thì cho thấy lúc này cần gì, hết giờ thì thành tổng kết ngày; mỗi khối tự báo bằng nhãn cạnh tên khối;
tuần và tháng bày đủ ở cuối trang.

Cách đọc của Claude, chưa phải lời (F-004):

1. **Ba lúc xem** theo `read_at` backend trả, giờ Việt Nam, dùng `phaTu` đã có (`du-lieu-hom-nay.ts`): *trước 06:00* bày như đang
   bán với nhãn *Chưa tới giờ bán*; *06:00–11:00* đang bán; *từ 11:00* tổng kết ngày. Sau 11:00 mà còn bàn chưa thu thì khối
   *Lúc này* vẫn bày bàn ấy, không giấu.
2. **Tiền của ngày** là `GET /owner-period-summary?period=day` (`current.revenue.total_vnd`), vì tổng, bốn kênh và kỳ trước
   cùng một nguồn; đây là tiền theo **hoá đơn**, bàn đang ăn chưa thu thì chưa có trong đó. *Tiền bán tạm tính* của
   `GET /owner-overview` đứng riêng một dòng trong ngăn *Đã bán hôm nay*, giữ tên backend trả. Không cộng hai số.
3. **Đơn** ở tiền ngày và kỳ là *hoá đơn* (một phiên bàn một hoá đơn); **đơn** ở *Giờ có khách* là đơn khách gọi. Hai số có thể
   khác nhau; mỗi ngăn ghi một câu nói nó đếm gì.
4. **Người**: nhãn *Đủ/Thiếu N người* chỉ lấy từ `shortages.workers` (số POS khai), không đếm danh sách người đã tick công.
5. **Phải mua ngay** xếp bằng `mucDu` đã có: `days_left` < 1, và *Hết theo sổ* cũng vào nhóm này. Thứ `suggested_quantity`
   `null` không vào ba nhóm mà thành dòng *N thứ chưa tính được*, để ba số không nói quá.
6. **Không mất gì của trang cũ** (chủ repo chọn *"Dời vào ngăn"*): bảng *Số người từng ngày* → ngăn của mục Người làm trong kỳ;
   phần đã ra · còn thiếu của đơn giao hàng → tab *Đơn hẹn giờ* của ngăn bàn; nhãn *Nên kiểm tra* → dòng nguyên liệu trong ngăn;
   câu R5 → *Đề xuất trong kỳ*. Cùng tinh thần, *Đã ra · tại quán*, số lần huỷ · hoàn của từng người, giá mua gần nhất cũng
   dời vào ngăn của khối tương ứng.
7. Dùng lại component tầng 2 ở [01-khung-fe.md][khung] §4 trước khi tạo mới: `NganDay` (mọi ngăn), `ChuyenDangXem`,
   `BoChonLocCham`, `KhoiTrangThaiDoc`, `ThanhHanhDongDay`. *Kéo xuống để đóng* của bản thử không bắt buộc.
8. Số, tên người, giá mua, ngày trong v3 là minh hoạ, **không** chép vào code. Kết quả thử luật ở T-530 đo trên **dữ liệu máy
   sinh**; không câu nào trên trang, trong code hay test được viết như số thật của quán.

**Chung cho mọi bước.** Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, đọc entry và owner liên quan trước khi nhận. Bước chạm `fe/`
nạp skill `fe-nhat-quan` và `ui-ux-dien-thoai`, mở [v3][v3] ở 390 px cạnh trang thật. Bước FE cùng chạm `tong-quan.tsx` nên làm
**tuần tự**; bước BE cùng tăng phiên bản hợp đồng nên cũng tuần tự với nhau, nhưng chạy song song được với FE ở worktree khác.
Khối mới đứng đúng thứ tự v3 ngay từ bước dựng nó; khối cũ gỡ ở **đúng bước** có khối thay. Ca test của khối bị gỡ thì **dời**
sang khối nhận việc ấy, không xoá: nguồn lỗi không thành 0, giữ bản cũ kèm mốc, gửi trùng, mất phản hồi, `field` vào ô.
FE không cộng tiền, không đoán số bánh, không chép ngưỡng luật ngày. Dòng §2 của màn sửa **cùng** bước.

- **Ax-1** (mọi bước FE) — `./scripts/check-fe-rules.sh`, `fe-check` và `./scripts/gate.sh` xanh.
- **Ax-2** (mọi bước FE) — ảnh 390 px sáng và tối, đang bán và hết giờ, đặt cạnh ảnh cùng khối của v3; khác chỗ nào thì có lý do
  ở dòng §2.
- **Ax-3** (mọi bước FE) — Playwright 390 px: không cuộn ngang, mọi điều khiển của khối và ngăn ≥ 44 px; ngăn nhận focus khi mở,
  đóng thì focus về đúng nút đã mở.
- **Bx-1** (mọi bước BE) — test viết **trước** code, đỏ vì đúng lý do rồi mới xanh; `openapi.yaml` sửa trước code và tăng phiên
  bản; dòng quyền ở `docs/product/3-be/02-vai-va-quyen.md`; type FE sinh lại; `./scripts/gate.sh` xanh.
- **Bx-2** (mọi bước BE) — lớp `chu_quan`: không phiên `unauthenticated`, người khác kể cả quầy `owner_only`; kiểm hình trước
  quyền; chỉ đọc, không cất con số tính ra.

## Bảng đối chiếu

Đối chiếu ngày **2026-12-23** trên nền `73517646`, đọc [hợp đồng][api] `0.123.0` và
`fe/src/app/chu-quan/_components/` (`hom-nay.tsx`, `tong-ket-ky.tsx`, `khoi-*.tsx`, `du-lieu-hom-nay.ts`).

| Khối v3 (`data-component`) | API | FE thật hôm nay | Bước |
|---|---|---|---|
| `DauTrang` — thứ, ngày, giờ đọc, một nút đọc lại | `GET /owner-overview` (`sale_date`, `read_at`) | có, nút chỉ đọc lại tổng quan và kỳ | TQ3-01 |
| `LucNay` — bàn đang ăn, bánh còn thiếu, sơ đồ bàn, tiến độ; ngăn *Món cần làm và từng bàn* ba tab | đủ: `GET /service-board`, `GET /owner-overview`, `GET /counter/queue` | lưới bốn thẻ số; ba danh sách gập *Đã ra · Còn thiếu · Giao hàng* | TQ3-01 |
| ngăn *Số tối thiểu*, hôm nay và ngày mai | ghi: `PUT /daily-minimums/{sale_date}`; **đọc một ngày bất kỳ: chưa có** | `FormToiThieu` cuối phần Lúc này, chỉ hôm nay | hôm nay TQ3-01 · mai TQ3-06, TQ3-14 |
| `DoanhThuNgay` — tổng, đơn, so hôm qua, ba suất bán nhiều; ngăn *Đã bán hôm nay* | đủ: `GET /owner-period-summary?period=day`, `GET /owner-overview` | kỳ *Hôm nay* của `TongKetKy`; thẻ *Tiền bán tạm tính* | TQ3-02 |
| ba ô bánh · trứng · giò, đơn mỗi kênh, chia *Suất* · *Món lẻ* | **chưa có** (T-530 ghi *Có sẵn*, kiểm lại thì `ChannelRevenue` chỉ có tiền, `best_sellers` không chia loại, `served_portions` chỉ gồm đơn còn sống) | — | TQ3-09 → TQ3-12 |
| `NguyenLieu` — ba nhóm có số, danh sách phải mua ngay; ngăn bốn lọc, ba dạng, đặt số ngày | đủ: `supply` của `GET /owner-period-summary`, `GET /supply-items`, `GET /expense-categories`, `PUT /supply-items/{supply_item_id}/target-days` | `ConThieuGi`, `KhoiCanMuaKy`, `HopThoaiSoNgay` | TQ3-03 |
| `ConNguoi` — ai đến lúc nào, hẹn lúc nào; ngăn *Việc từng người đã làm* | đủ: `GET /staff-profiles`, `/attendance-days`, `/arrival-notices`, `/accounts`, `/assigned-tasks`, tổng kết ngày | thẻ *Người đang làm* (chỉ số POS khai) | TQ3-04 |
| `ThoiTiet` — hôm nay, ngày mai; ngăn ghi năm ô | đủ: `GET` · `PUT /weather-days/{sale_date}` | chỉ ở `/chu-quan/hom-nay` (`thoi-tiet.tsx`) | TQ3-04 |
| `TongKetKy` — hai kỳ, bày đủ | đủ: `GET /owner-period-summary?period=week\|month` | `TongKetKy` ba kỳ, khối gập | TQ3-05 |
| `GioCoKhach` — cột hôm nay chồng cột thường; ngăn bảng số | mức thường: `GET /day-rhythm`; **số hôm nay theo nửa giờ: chưa có** | mức thường ở `/chu-quan/hom-nay` (`nhip-ngay.tsx`) | TQ3-08 → TQ3-13 |
| `ChuanBiNgayMai` — mua, người, món, giờ, việc, số tối thiểu | người · giờ · việc: đủ. **Tổng tiền mua, món cho mai, đọc số tối thiểu của mai: chưa có** | rải ở `/chu-quan/hom-nay` | TQ3-06, 07, 10 → TQ3-14 |
| `HieuQuaDeXuat` — tiền · đơn mỗi người, việc giao xong; đề xuất theo ngày | hiệu quả: đủ. **Đề xuất theo ngày: chưa có** | `KhoiHieuQuaKy`; đề xuất chỉ theo kỳ | TQ3-11 → TQ3-15 |
| `KhungChuQuan` · `TrangTongQuan` — khung và vỏ trang | — | khung admin đã có (`P4A-02`) | không đổi |
| `NganChiTiet` · `HopThoaiSoNgay` | — | `NganDay`, `HopThoaiSoNgay` | mọi bước FE |
| **Bỏ:** `CanChuY` (*N việc cần để ý*) | — | đầu trang | TQ3-15, khi mọi nhãn khối đã có |
| **Bỏ:** bốn thẻ số, ba danh sách gập, `ConThieuGi` | — | phần Lúc này | TQ3-01, TQ3-03, TQ3-04 (nội dung dời theo cách đọc 6) |
| **Bỏ:** kỳ *Hôm nay* ở bộ chọn kỳ | — | `?ky=ngay` | TQ3-05, vì đã là khối của ngày |
| **Dời:** lối vào *Quản lý hôm nay* từ đầu xuống cuối trang, như v3 | — | `LoiVaoQuanLyNgay` | TQ3-05 |

## Thứ tự

Đủ API, làm ngay: `TQ3-01` → `TQ3-02` → `TQ3-03` → `TQ3-04` → `TQ3-05`.
Backend, song song được với năm bước trên: `TQ3-06` → `TQ3-07` → `TQ3-08` → `TQ3-09` → `TQ3-10` → `TQ3-11` (TQ3-10 dùng phép đếm
của TQ3-09; TQ3-11 dùng phép đếm của TQ3-08).
FE cần backend: `TQ3-12` (sau 02, 05, 09) → `TQ3-13` (sau 08) → `TQ3-14` (sau 03, 04, 06, 07, 10, 13) → `TQ3-15` (sau 11, 14) → `TQ3-16`.
**Lượt năm (T-533):** `TQ3-17` → `TQ3-18` → `TQ3-19` → `TQ3-20` → `TQ3-21` (backend, song song được với FE) → `TQ3-22` → `TQ3-23` → rồi mới `TQ3-16`.

Nhánh `VH3` nhập về `P4A-01` 2026-12-23, hợp đồng lên `0.125.0`: bước BE đầu tiên xem phiên bản trên nền lúc nhận việc rồi mới tăng.

<a id="tq3-01"></a>
## TQ3-01 — *Lúc này*: bàn đang ăn, bánh còn thiếu và ngăn từng bàn

**Vì sao.** Đang bán, chủ quán cần biết ngay bao nhiêu bàn đang ăn, bếp còn nợ gì. Hôm nay phải đọc bốn thẻ và ba danh sách.

**Acceptance.**
- A1 — Đầu trang: *Tổng quan*, dòng *{Thứ} dd/mm/yyyy, đọc lúc HH:MM* từ `sale_date` · `read_at`; một nút đọc lại **mọi** nguồn của
  trang, bấm liền hai lần chỉ đọc thêm một lượt. Test.
- A2 — Khối *Lúc này* có nhãn *Đang bán* · *Hết giờ bán* · *Chưa tới giờ bán* theo cách đọc 1. Hai số lớn: số bàn của các phiên chưa
  đóng trên tổng số bàn (bàn ghép đếm đủ bàn), và số bánh còn thiếu kèm trứng, giò; đếm từ `missing` của `items`, xếp loại bằng
  `cotVanHanh`, thứ lạ không bị bỏ. Sơ đồ bàn ba trạng thái *còn thiếu món · đã ra đủ · trống*, có chữ cho trình đọc màn hình. Test
  từng trạng thái, bàn ghép, bảng rỗng.
- A3 — Hết giờ và không còn phiên nào: câu *Không còn bàn nào đang ăn, bếp không còn món nào phải làm.* Còn phiên thì vẫn bày. Test.
- A4 — Thanh tiến độ giữ `served_banh` / `minimum_banh` và lý do khi `unavailable`; chạm mở ngăn *Số tối thiểu* của hôm nay (form
  cũ dời vào ngăn, giữ luật gửi). Test.
- A5 — Ngăn ba tab: *Món cần làm* (mỗi loại một dòng, bàn nào thiếu mấy), *Từng bàn* (chờ lâu nhất trước, giờ gọi, thiếu gì),
  *Đơn hẹn giờ* (đơn ngoài bàn đang làm, giờ hẹn; dưới là phần đã ra · còn thiếu của đơn giao hàng). *Đã ra · tại quán* ở tab đầu.
  Lối *Mở Vận hành*. Test.
- A6 — Gỡ lưới bốn thẻ trừ phần chưa có khối thay, gỡ ba danh sách gập. Nguồn bảng phục vụ lỗi thì khối nói chưa đọc được, không
  thành 0 bàn. Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** `fe/src/app/chu-quan/_components/` (`tong-quan.tsx`, `form-toi-thieu.tsx`,
`du-lieu-tong-quan.ts`, file mới của khối), `fe/src/app/chu-quan/*.test.tsx`, dòng §2 · §4 của màn.

**Nhận việc.** Claude tự làm 2026-12-23 (Codex không chạy được: tài khoản không có model của phiếu), nhánh `TQ3`, nền `81b1ae82`;
chưa duyệt độc lập. Ảnh và số đo 390 px sáng · tối, đang bán · hết giờ: không tràn, không điều khiển nào dưới 44 px, năm ngăn trả focus.

<a id="tq3-02"></a>
## TQ3-02 — *Doanh thu hôm nay*, hết giờ đổi thành *Tổng kết ngày*

**Vì sao.** Trả lời *đã bán được bao nhiêu, tổng và chi tiết* ở một chỗ, thay thẻ tạm tính và kỳ *Hôm nay*.

**Acceptance.**
- A1 — Số lớn là `current.revenue.total_vnd` của `period=day`; dòng phụ số đơn và tiền hôm qua. Đang bán ghi *Hôm qua cả ngày bán …*,
  **không** so phần trăm với cả ngày hôm qua; từ 11:00 mới ghi phần trăm bằng `phanTramDoi`. Test hai lúc.
- A2 — Nhãn *Tạm tính* khi đang bán; hết giờ là *Chưa đối soát* hay *Đã đối soát*, và *Đã đối soát* chỉ khi `unreconciled_dates` rỗng
  (ADR-149 điểm 4). Test.
- A3 — Ba dòng bán nhiều nhất theo thứ tự backend kèm số; bề dài thanh chỉ là hình. Chưa có ba ô bánh · trứng · giò, chưa chia *Suất* ·
  *Món lẻ*: đợi TQ3-12, không đoán theo tên. Test.
- A4 — Ngăn *Đã bán hôm nay*: bốn kênh đúng thứ tự backend kèm tiền, mọi món và combo, dòng *Tiền bán tạm tính* theo cách đọc 2, câu
  *đơn là hoá đơn* theo cách đọc 3, lối *Mở sổ ngày* tới `/chu-quan/tong-ket?ngay=<sale_date>`. FE không cộng tiền. Test.
- A5 — Gỡ thẻ *Tiền bán tạm tính*. Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như TQ3-01, thêm `du-lieu-tong-ket-ky.ts`, `khoi-doanh-thu-ky.tsx`.

**Nhận việc.** Claude tự làm 2026-12-23, nhánh `TQ3`; chưa duyệt độc lập. Ảnh và số đo 390 px sáng · tối, đang bán · hết giờ đạt.

<a id="tq3-03"></a>
## TQ3-03 — *Nguyên liệu*: phải mua ngay, mua thêm, đủ dùng

**Vì sao.** Lời đã chốt *phải mua ngay là còn dùng dưới 1 ngày* chưa có chỗ nào trên Tổng quan bày đúng như thế.

**Acceptance.**
- A1 — Nhãn cạnh tên khối *Phải mua N thứ* hoặc *Đủ dùng*. Ba ô *Mua ngay · Mua thêm · Đủ dùng* có số thứ, chạm mở ngăn đúng bộ lọc; thêm
  dòng *N thứ chưa tính được* khi có (cách đọc 5). Mỗi thứ nằm đúng một nhóm. Test ranh giới `0.9` · `1.0`, *Hết theo sổ*, `null`.
- A2 — Danh sách phải mua ngay: tên, số còn, còn dùng khoảng mấy ngày, lượng gợi ý; `null` là *Chưa tính được*. Câu *gợi ý, chủ quán
  quyết* có ở khối hoặc ngăn mỗi khi bày lượng mua (I-025). Test.
- A3 — Ngăn: bốn bộ lọc có số, ba dạng `ChuyenDangXem`, tab *Tất cả* xếp theo loại chi của thứ ấy, nhãn *Nên kiểm tra* theo
  `check_reminder`, giá mua gần nhất, nút đặt số ngày mở `HopThoaiSoNgay` cũ (giữ mọi ca gửi). Lối *Mở Khoản chi*. Test.
- A4 — `/chu-quan/tong-ket` đang trỏ `/chu-quan#ky-can-mua`: đổi sang neo của khối này. Gỡ `ConThieuGi` (phần món còn thiếu đã ở
  TQ3-01, phần thiếu người giữ tới TQ3-04) và `KhoiCanMuaKy`; câu R3 của kỳ trỏ sang khối này. Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như TQ3-01, thêm `khoi-nguyen-lieu-ky.tsx`, `khoi-de-xuat-ky.tsx`, `tong-ket.tsx`.

**Nhận việc.** Claude tự làm 2026-12-23, nhánh `TQ3`; chưa duyệt độc lập. Ảnh và số đo 390 px sáng · tối đạt. Khác v3: thêm dòng *N thứ chưa tính được* (cách đọc 5).

<a id="tq3-04"></a>
## TQ3-04 — *Con người* và *Thời tiết*

**Vì sao.** Ai đã đến, ai chưa, mai trời thế nào đang nằm ở trang khác.

**Acceptance.**
- A1 — Nhãn *Đủ N người* · *Thiếu N người* theo cách đọc 4; chưa khai hay chưa đặt số tối thiểu thì nói đúng lý do backend trả. Test.
- A2 — Mỗi người một dòng: tên, vai, *Đến HH:MM* · *Có đi làm* (không ghi giờ) · *Chưa tick* · *Báo nghỉ*, và *hẹn HH:MM* khi có tin giờ
  đến còn hiệu lực. Nguồn nào lỗi thì cột ấy nói chưa đọc được, không suy *chưa tick*. Test.
- A3 — Ngăn *Việc từng người đã làm*: số việc giao xong trên số việc hạn hôm nay, đơn ghi ở quầy, lần giao; thứ tự backend, câu *Máy chỉ
  đếm, không chấm điểm*, không xếp hạng. Lối *Mở Nhân viên*. Test.
- A4 — *Thời tiết*: hôm nay chỉ đọc, ngày mai chạm mở ngăn năm ô tick nhiều, ghi chú không bắt buộc; dùng lại hook và luật gửi của
  `thoi-tiet.tsx`, không chép bản hai. Test.
- A5 — Gỡ thẻ *Người đang làm*. Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như TQ3-01, thêm `thoi-tiet.tsx`, `du-lieu-hom-nay.ts` (chỉ tách phần dùng chung).

**Nhận việc.** Claude tự làm 2026-12-23, nhánh `TQ3`; chưa duyệt độc lập. Ảnh và số đo 390 px sáng · tối đạt; ô tick thời tiết 16 px nằm trong nhãn chạm 44 px. Sửa kèm lỗi của TQ3-03: đang đọc loại chi thì tab *Tất cả* chưa bày dòng, để hộp thoại số ngày không bị mất.

<a id="tq3-05"></a>
## TQ3-05 — *Tuần này, tháng này* bày đủ ở cuối trang

**Vì sao.** Lời chủ repo: phần tuần và tháng không thu gọn. Hôm nay phần kỳ có khối gập và lẫn kỳ một ngày.

**Acceptance.**
- A1 — Hai nút *Tuần này · Tháng này*. `?ky=tuan|thang`; thiếu, lạ hay link cũ `?ky=ngay` thì là tuần. Test.
- A2 — Bày thẳng, không gập, theo thứ tự v3: tiền và % so kỳ trước, đơn · ngày công · tiền mỗi công, bốn kênh, món bán chạy, người
  làm, ngày chưa đối soát (mỗi ngày một lối tới sổ ngày), đề xuất trong kỳ. Số backend trả, `null` là *Chưa tính được*. Kỳ gồm hôm nay thì
  ghi *Hôm nay mới tính tới HH:MM* khi đang bán. Test.
- A3 — Đề xuất trong kỳ đủ **R1–R6**, kể cả R5 mà v3 không vẽ; ngưỡng và thứ tự không đổi; mỗi câu còn lối tới khối căn cứ. Test.
- A4 — Ngăn *Số người từng ngày* (bảng `staffing_days`, đánh dấu ngày của R4 · R5, lối tới sổ ngày) mở từ mục Người làm; ngăn *Đã nhập,
  đã dùng* mở ở cuối. Lần huỷ · hoàn của từng người trong ngăn trước. Test dời từ khối cũ.
- A5 — Cuối trang có lối *Mở Quản lý hôm nay*; gỡ `LoiVaoQuanLyNgay` ở đầu. Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như TQ3-01, thêm `tong-ket-ky.tsx`, `khoi-*-ky.tsx`.

**Nhận việc.** Claude tự làm 2026-12-25 (Codex không chạy được), nhánh `TQ3-05`. Test dời sang `tong-ket-ky*.test.tsx`; ảnh và số đo 390 px sáng, tối, đang bán, hết giờ ở `../lean_wt/_claude_logs/TQ3b/` (`ky.mjs`): không cuộn ngang, không điều khiển dưới 44 px, focus về đúng nút. Chia *Suất* · *Món lẻ* · *Combo* của phần kỳ (TQ3-12 A2) làm luôn ở đây.

<a id="tq3-06"></a>
## TQ3-06 — BE: đọc số tối thiểu của một ngày bất kỳ

**Vì sao.** Chỉ có cửa ghi `PUT /daily-minimums/{sale_date}`; số của **ngày mai** đã đặt hay chưa thì không màn nào đọc được (trang
*Quản lý hôm nay* cũng đang để trống bước này).

**Acceptance.** (test trước)
- A1 — `GET /daily-minimums/{sale_date}` trả `{sale_date, daily_minimum, read_at}`; ngày chưa đặt thì `daily_minimum` là `null`, 200,
  không lấy số ngày trước (ADR-118 điểm 1). Sai hình ngày: `invalid_request` field `sale_date`.
- A2 — Đặt bằng `PUT` rồi đọc lại đúng hai số; đọc không sinh vết. Bx-1, Bx-2.

**Ai làm.** Claude viết test trước, Codex làm, Claude duyệt; L2. **Scope.** `be/internal/tongquan/`, `be/cmd/server/`,
`docs/product/3-be/openapi.yaml`, `02-vai-va-quyen.md`, `fe/src/lib/api/schema.ts`.

**Nhận việc.** Claude tự làm 2026-12-24 (Codex không chạy được), nhánh `TQ3-06`, hợp đồng `0.127.0`; test `TestYC16_DocSoToiThieuMotNgay` viết trước, đỏ 404 rồi xanh. Duyệt độc lập 2026-12-24 (subagent `duyet`): đạt.

<a id="tq3-07"></a>
## TQ3-07 — BE: tổng tiền mua theo gợi ý

**Vì sao.** v3 ghi *Mua 8 thứ, khoảng … đ, chưa kể 1 thứ chưa có giá*. Backend chỉ trả tiền từng thứ và FE không được cộng tiền.

**Acceptance.** (test trước)
- A1 — `GET /owner-period-summary` thêm `purchase_total`: số thứ có gợi ý mua > 0, tổng `estimated_cost_vnd` của các thứ ấy, số thứ
  chưa có giá, số thứ chưa tính được. Tổng bằng đúng phép cộng các dòng `supply` cùng phản hồi. Test có thứ đủ giá, thiếu giá, `null`, đã đủ.
- A2 — Không thứ nào cần mua: 0 và 0, không `null`. Mô tả hợp đồng ghi *gợi ý, chủ quán quyết; không cất* (I-025). Các trường cũ giữ
  nguyên. Bx-1, Bx-2.

**Ai làm.** Claude viết test trước, Codex làm, Claude duyệt; L2. **Scope.** `be/internal/tongket/`, hợp đồng và type như TQ3-06.

**Nhận việc.** Claude tự làm 2026-12-24, nhánh `TQ3-06`, hợp đồng `0.128.0`; test `TestI025_TongMuaTheoGoiY` viết trước (đỏ vì chưa có kiểu), test HTTP so tổng với các dòng `supply`. Duyệt độc lập 2026-12-24 (subagent `duyet`): đạt.

<a id="tq3-08"></a>
## TQ3-08 — BE: số đơn của chính ngày ấy theo từng nửa giờ

**Vì sao.** `GET /day-rhythm` chỉ có mức thường. Khối *Giờ có khách* cần đơn hôm nay ở mỗi ô để so.

**Acceptance.** (test trước)
- A1 — Mỗi ô của `GET /day-rhythm` thêm số đơn của **chính** `sale_date`; ô chưa bắt đầu hoặc ngày ở tương lai là `null`, ô đã bắt đầu
  không có đơn là 0. Kèm khoảng đông nhất và giờ vắng của chính ngày ấy theo đúng luật ADR-165 điểm 5–6, `null` khi ngày chưa hết giờ bán.
- A2 — Claude ghi *Sửa đổi* ADR-165 trước khi viết code: đơn của ngày đang chạy đếm cả đơn đã duyệt chưa thu tiền, bỏ đơn huỷ và đơn chờ
  duyệt, vì luật ngày mẫu (chỉ đơn có hoá đơn) làm bàn đang ăn biến mất. Test: bàn chưa thu, đơn chờ duyệt, đơn huỷ, đơn ngoài
  06:00–11:00, mốc đúng 06:30.
- A3 — Mức thường, ngày mẫu, *Đông nhất*, *Vắng từ* cũ không đổi một số nào. Bx-1, Bx-2.

**Ai làm.** Claude viết test trước, Codex làm, Claude duyệt; L2. **Scope.** `be/internal/nhipngay/`, `docs/decisions.md`, hợp đồng và
type như TQ3-06.

**Nhận việc.** Claude tự làm 2026-12-24, nhánh `TQ3-06`, hợp đồng `0.129.0`, ADR-165 *Sửa đổi 2026-12-24*; test `TestQC14_NhipNgayDonCuaChinhNgay` viết trước (đỏ vì thiếu `day_orders`). Lúc đọc đổi sang `ngayban.DongHo` để giả được giờ. Duyệt độc lập 2026-12-24 (subagent `duyet`): đạt.

<a id="tq3-09"></a>
## TQ3-09 — BE: bánh, trứng, giò đã bán; đơn mỗi kênh; suất hay món lẻ

**Vì sao.** Ba thứ v3 bày mà T-530 tưởng đã có. Phép đếm thành phần ở đây cũng là phép của TQ3-10, nên chỉ viết một lần.

**Acceptance.** (test trước)
- A1 — `PeriodSummaryNumbers` thêm `sold_components`: mỗi thành phần tên và số cái, lấy từ thành phần đã chụp của **đúng** tập đơn
  `best_sellers` đang dùng (đơn có hoá đơn, không huỷ), kể cả suất con của combo. Test: suất trứng ra 1 trứng và 4 bánh, combo, đơn huỷ.
- A2 — `ChannelRevenue` thêm `order_count`; bốn kênh cộng lại bằng `order_count` của kỳ. Test.
- A3 — `SummaryItem` thêm cờ *suất*: món có từ hai loại thành phần trở lên ([shop-facts][sf] §4.5: *bếp làm ra nhiều thứ hơn tên món*). Không
  suy theo tên. Cách chia này là cách đọc của Claude theo bản thử. Test bảy dòng của §4.5.
- A4 — `GET /sale-days/{sale_date}/summary` và mọi số cũ giữ nguyên (test T-347 đứng nguyên). Bx-1, Bx-2.

**Ai làm.** Claude viết test trước, Codex làm, Claude duyệt; L2. **Scope.** `be/internal/tongket/`, hợp đồng và type như TQ3-06.

**Nhận việc.** Claude tự làm 2026-12-24, nhánh `TQ3-06`, hợp đồng `0.130.0`; test `TestQC14_SoCaiDaBanDonMoiKenhVaCoSuat` viết trước. Test T-347 chỉ thêm hai dòng bỏ qua trường mới của cửa theo kỳ, như TQ-04, TQ-06 đã làm; số cũ không đổi. Cờ suất đọc theo cấu tạo món hiện tại. Duyệt độc lập 2026-12-24 (subagent `duyet`): đạt.

<a id="tq3-10"></a>
## TQ3-10 — BE: món nên chuẩn bị cho ngày mai

**Vì sao.** Chủ repo chốt 2026-12-23 (U-153): trung bình **bốn ngày cùng thứ gần nhất**.

**Acceptance.** (test trước)
- A1 — Cửa đọc mới (đề xuất `GET /next-day-prep`) trả ngày mai theo ngày bán, bốn ngày mẫu, số ngày tính, trung bình mỗi thành phần và mỗi
  món · combo. Ngày mẫu và luật *chỉ chia cho ngày có bán* dùng lại của ADR-165 điểm 1 và 4; phép đếm là của TQ3-09, không chép SQL thứ hai.
- A2 — Trung bình làm tròn về số nguyên gần nhất, nửa xa 0, tính trên tổng rồi mới chia. Không ngày nào có bán: trung bình `null`, không
  phải 0. Test: đủ bốn ngày, một ngày nghỉ, không ngày nào, món mới chỉ bán một ngày, món đã ngừng bán không vào danh sách.
- A3 — Mô tả ghi *gợi ý, chủ quán quyết*; không cất, không đụng sổ nguyên liệu, không quy ra kg (I-025). Bx-1, Bx-2.

**Ai làm.** Claude viết test trước, Codex làm, Claude duyệt; L2. **Scope.** `be/internal/tongket/` hoặc gói mới Claude chọn lúc viết phiếu,
hợp đồng và type như TQ3-06.

**Nhận việc.** Claude tự làm 2026-12-24, nhánh `TQ3-06`, hợp đồng `0.131.0`, cửa `GET /next-day-prep`; ba test `ChuanBiNgayMai` viết trước. *Ngày có bán* là ngày có hoá đơn (ADR-175 *Sửa đổi 2026-12-24*). Mọi món đang bán đều có dòng, kể cả số 0. Duyệt độc lập 2026-12-24 (subagent `duyet`): đạt.

<a id="tq3-11"></a>
## TQ3-11 — BE: đề xuất theo ngày, bảy luật N1–N7

**Vì sao.** Chủ repo duyệt cả bảy luật 2026-12-23 (U-152). Luật ở backend để ngưỡng chỉ có một chỗ.

**Acceptance.** (test trước)
- A1 — Cửa đọc mới (đề xuất `GET /owner-day-proposals`) trả ngày bán, giờ đọc và danh sách `{rule_code, params}` đúng bảng ở
  [ADR-175][adr] điểm 6: điều kiện, lúc xét, ngưỡng, thứ tự. Mỗi luật nhiều nhất một mục; không luật nào bật là `[]`.
- A2 — Mỗi luật có ca **bật**, ca **không bật ngay dưới ngưỡng** và ca **thiếu dữ liệu thì không bật**: N2 chưa khai hoặc chưa đặt số, N4 không
  có giờ vắng, N5 · N6 không có ngày mẫu. N7: 9 phút không, 10 phút có; bàn gọi thêm chỉ tính từ đơn **còn thiếu món** cũ nhất.
- A3 — Chỉ N1 mang tên người, và chỉ người đã báo nghỉ, chưa huỷ báo nghỉ. Test đọc cả phản hồi: không tên hay mã người nào khác, không
  điểm, không so người với người.
- A4 — N4–N6 dùng chung số của TQ3-08; R1–R6 không đổi. Bx-1, Bx-2.

**Ai làm.** Claude viết test trước, Codex làm, Claude duyệt; L2. **Scope.** `be/internal/tongquan/`, hợp đồng và type như TQ3-06.

**Nhận việc.** Claude tự làm 2026-12-24, nhánh `TQ3-06`, hợp đồng `0.132.0`, cửa `GET /owner-day-proposals`; ba test `DeXuatNgay` viết trước, đủ ca bật, ngay dưới ngưỡng và thiếu dữ liệu cho từng luật. Duyệt độc lập 2026-12-24 (subagent `duyet`): chặn vì A4 thiếu ca đi hết đường;
đã thêm `tq311_nguon_den_luat_test.go`, ca này đỏ với cả sáu lỗi nối nguồn mà người duyệt cài.

<a id="tq3-12"></a>
## TQ3-12 — Ba ô bánh · trứng · giò, đơn mỗi kênh, *Suất* và *Món lẻ*

**Vì sao.** Đắp phần TQ3-02 và TQ3-05 chừa lại, khi TQ3-09 đã có số.

**Acceptance.**
- A1 — Ba ô ở khối doanh thu từ `sold_components`, xếp loại bằng đúng hàm `cotVanHanh`; thành phần khác (canh) bày trong ngăn. Test.
- A2 — Ngăn *Đã bán hôm nay* ghi số đơn mỗi kênh. Ba dòng nhiều nhất chỉ lấy *suất*; ngăn và phần kỳ chia *Suất* · *Món lẻ* · *Combo* theo cờ
  backend, giữ thứ tự backend trong mỗi nhóm. Test. Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như TQ3-02, thêm `khoi-doanh-thu-ky.tsx`.

**Nhận việc.** Claude tự làm 2026-12-25, nhánh `TQ3-05`. `sold_components` không kèm nhân nên *Bánh cuốn* xếp theo tên ở cột *Khác* của `cotVanHanh`; hai loại trứng gộp một ô. Phần kỳ đã chia nhóm từ TQ3-05. Ảnh và số đo: `../lean_wt/_claude_logs/TQ3b/` (`tien.mjs`).

<a id="tq3-13"></a>
## TQ3-13 — *Giờ có khách*: hôm nay chồng lên ngày thường

**Vì sao.** Trả lời *mấy giờ có khách, đông lúc nào*, và hôm nay có khác thường không.

**Acceptance.**
- A1 — Mười cột, hôm nay chồng lên mức thường; chạm một cột đọc *{giờ}: N đơn. Thường M đơn*; ô đang chạy ghi *bây giờ* và *cho cả nửa giờ*;
  ô chưa tới ghi *chưa tới giờ*. Mỗi cột là nút có tên đủ câu, hộp chạm ≥ 44 px chiều cao. Test.
- A2 — Đang bán: câu *{Thứ} thường đông nhất …, vắng từ …*; hết giờ: *Hôm nay đông nhất …* từ số backend, FE không tự tìm giờ đông. Không ngày
  mẫu nào thì nói chưa có ngày để so. Test.
- A3 — Ngăn bảng số, hai tab hôm nay · ngày mai, câu *số đếm theo đơn, không theo đầu người*. Màu theo token, có chú giải bằng chữ.
  Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như TQ3-01, thêm `nhip-ngay.tsx` (chỉ tách phần dùng chung).

**Nhận việc.** Claude tự làm 2026-12-25, nhánh `TQ3-05`. Ca của *Nhịp ngày* dời sang `gio-co-khach.test.tsx`. Cột rộng 37 px, cao 128 px ở 390 px: A1 chỉ đòi chiều cao. Ảnh và số đo: `../lean_wt/_claude_logs/TQ3b/` (`gio.mjs`).

<a id="tq3-14"></a>
## TQ3-14 — *Chuẩn bị ngày mai*

**Vì sao.** Sáu việc cho hôm sau đang rải ở nhiều trang.

**Acceptance.**
- A1 — Sáu dòng theo v3, mỗi dòng mở ngăn của nó: mua (số thứ, tổng tiền từ `purchase_total`, số thứ chưa có giá), người (đi làm trên tổng,
  ai báo nghỉ), món (TQ3-10), giờ đông · vắng của ngày mai, việc giao hạn ngày mai, số tối thiểu (TQ3-06). Ngày mai là `sale_date` + 1. Test.
- A2 — Nhãn *Còn N việc* đếm đúng ba thứ: còn thứ cần mua, có người báo nghỉ, chưa đặt số tối thiểu; không còn thì *Đã xong*. Nguồn lỗi thì
  không ghi *Đã xong*. Test từng tổ hợp.
- A3 — Ngăn món: bảng *hôm nay · mai* cho bếp làm và khách gọi, `null` là *Chưa có ngày để tính*, câu *gợi ý, chủ quán quyết*. Ngăn người
  không gợi ý tên ai đứng thay ([shop-facts][sf] §8.12 lượt bốn điểm 2). Ngăn số tối thiểu ghi cho ngày mai bằng form cũ. Test.
- A4 — Dòng *Đặt số tối thiểu cho mai* ở `/chu-quan/hom-nay` đọc được xong hay chưa. Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như TQ3-01, thêm `hom-nay.tsx`, `du-lieu-hom-nay.ts`, `form-toi-thieu.tsx`.

**Nhận việc.** Claude làm, 2026-12-25, nhánh `TQ3-05` (Codex vắng). A1, A2, A3 → `fe/src/app/chu-quan/chuan-bi-ngay-mai.test.tsx` (sáu dòng, từng nguồn lỗi, 14 tổ hợp nhãn, sáu ngăn, một PUT tới đúng ngày mai); A4 → `hom-nay.test.tsx` ca *các bước đóng ngày*. Một nguồn lỗi mà còn việc thì ghi *Còn ít nhất N việc*, không thì *Chưa đọc đủ* — cách nói này Claude chọn, entry chỉ cấm *Đã xong*. Đo 390 px sáng và tối, sáu ngăn: không cuộn ngang, điều khiển ≥ 44 px, focus về nút mở. L1, người viết tự duyệt.

<a id="tq3-15"></a>
## TQ3-15 — *Hiệu quả và đề xuất* theo ngày

**Vì sao.** Trang chưa có ba số hiệu quả và bảy đề xuất của ngày. Khối *N việc cần để ý* đã gỡ ở T-555.

**Acceptance.**
- A1 — Ba ô tiền mỗi người · đơn mỗi người (số backend của `period=day`) · việc giao xong. `null` là *Chưa tính được*. Test.
- A2 — Đề xuất theo thứ tự backend, câu ghép ở FE từ `rule_code` và `params`, mỗi câu mở đúng ngăn hoặc trang căn cứ; không có thì *Không có gì
  phải để ý thêm.*; luôn có câu *Đề xuất là gợi ý, chủ quán quyết.* FE không giữ ngưỡng nào. Test đủ bảy mã.
- A3 — ~~Bảng cờ của `CanChuY` rồi gỡ nó~~ đã xong 2026-12-24 ở T-555; bước này chỉ giữ `canh-bao.test.tsx` xanh. Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như TQ3-01, thêm `khoi-nguoi-lam-ky.tsx`, `khoi-de-xuat-ky.tsx`.

**Nhận việc.** Claude làm, 2026-12-25, nhánh `TQ3-05` (Codex vắng). A1, A2 → `fe/src/app/chu-quan/hieu-qua-ngay.test.tsx` (ba số, `null` khác nguồn lỗi, đủ bảy mã kèm ngăn hay trang căn cứ, thứ tự backend, rỗng, lỗi); A3 → `canh-bao.test.tsx` xanh. Tên khối đổi từ *Hiệu quả hôm nay* sang *Hiệu quả và đề xuất* theo v3. N3 dẫn tới trang Tổng kết của ngày sớm nhất vì trang này chưa có ngăn đối soát. Đo 390 px sáng và tối: không cuộn ngang, focus về nút mở. L1, người viết tự duyệt.

<a id="tq3-16"></a>
## TQ3-16 — Nghiệm thu so với v3, đóng lane

**Acceptance.**
- A1 — Chạy trang thật trên dữ liệu bán thử, 390 px sáng · tối và 1280 px, ba lúc xem, từng nguồn lỗi; đi hết bảng đối chiếu, mỗi dòng *khớp*
  hoặc *khác, vì sao*. Đo tràn ngang, nút ≥ 44 px, focus của mọi ngăn.
- A2 — Đối chiếu số trên trang với phản hồi API cùng lúc đọc; tiền ngày bằng tổng bốn kênh.
- A3 — Dòng §1 · §2 · §4 viết lại thành một mô tả v3, bỏ câu cũ, gộp hai dòng `/chu-quan/hom-nay` của §2; hàm và component chết đã gỡ (trang cũ và
  chuyển hướng đã xong ở T-555); sổ chuyển sang `work/backlog_done/` **với tên khác**, vì ở đó
  đã có `backlog-quan-ly-ngay.md` của lane QLN; sửa dòng §2 của `CLAUDE.md`. `./scripts/gate.sh` xanh.

**Ai làm.** Claude; L1, **sau TQ3-23**. **Scope.** `fe/src/app/chu-quan/`, `docs/product/4-fe/01-khung-fe.md`, `CLAUDE.md`, `work/`.

**Đã nghiệm thu 2026-12-25** (Claude). Chạy trang thật với backend thật trên database riêng: dữ liệu mồi, bộ bán thử T-408 (1.004 hoá đơn), và
khoản mua, lượng dùng, công có giờ, hoá đơn tháng, tiền thưởng ghi qua đúng cửa. Ba pha đổi bằng cách thay `read_at` trong phản hồi.

| Acceptance | Bằng chứng |
|---|---|
| A1, bề rộng và nút | 390 px sáng · tối × ba pha, 1280 px sáng · tối: không tràn ngang; mọi điều khiển ≥ 44 px, trừ mười cột *Giờ có khách* 37 × 128 px (lý do ở §2 của khung FE) và ô tick 24 px nằm trong nhãn 44 px. 30 nút mở ngăn: focus vào ngăn, đóng thì về đúng nút |
| A1, từng nguồn lỗi | 26 cửa đọc lần lượt trả 500: trang không vỡ, khối dùng nguồn ấy nói chưa đọc được; giờ hẹn ngày mai chỉ báo trong ngăn của nó |
| A2 | mười số trên trang khớp phản hồi API (tiền ngày, lãi, chi, từng khoản, đã mua, công gợi ý); tiền ngày 919.000 = bàn 653.000 + đơn lẻ 266.000; tiền bán trừ các khoản bằng đúng lãi, phần trăm cộng đúng 100 |
| A3 | dòng §1, §2 (gộp hai dòng), sổ này chuyển chỗ. `CLAUDE.md` §2 trỏ mọi sổ lane qua `work/backlog_index.md`, nên sửa ở file ấy. Hai kiểu dữ liệu không ai dùng đã gỡ |

Đối chiếu từng khối với ảnh v3 ở 390 px: `DauTrang`, `NguyenLieu`, `LucNay`, *Số tối thiểu*, `DoanhThuNgay`, `ThoiTiet`, `GioCoKhach`, `ChuanBiNgayMai`
**khớp**. **Khác**, lý do ở câu *Khác v3* của §2: `LoiLaiNgay` (nhãn trạng thái, dòng nói thiếu số), `ConNguoi` (thêm lối vào các việc của trang cũ),
`HieuQuaDeXuat` (giữ thẻ từng người), `TongKetKy` (thêm R5, *Combo*). Các mục **Bỏ** và **Dời** đều xong (T-555).

Lỗi thấy và sửa ở lượt này: liên kết *Làm · Mở · Xem* của Cuối buổi chỉ rộng 23–32 px; nhãn *Đông* bị cắt chữ khi rộng một cột; bảng bàn
lỗi thì đóng ngăn mất focus (test ở `canh-bao.test.tsx`); thanh lời lãi thiếu màu của v3 và tiền viết liền *đ* khác phần còn lại của trang.

<a id="tq3-17"></a>
## TQ3-17 — Thiết kế giờ về, mức mỗi giờ, khoản tháng và lời lãi

**Vì sao.** Bốn bước sau chạm lược đồ, tiền và hợp đồng; nền hôm nay thiếu chỗ cất: `attendance_day` chỉ có `arrived_at` và không cho sửa,
`arrival_notice` chỉ có giờ đến, `person` chỉ có nhịp trả, khoản chi không biết hoá đơn thuộc tháng nào.

**Acceptance.**
- A1 — Một ADR trả lời: giờ quán hẹn về nằm ở đâu (cùng tin giờ đến, hay giờ mặc định của người) và ai sửa; giờ thực về ghi thêm vào ô đã
  tick thế nào khi giờ đến đang không sửa được; mức mỗi giờ đổi giữa chừng thì gợi ý của ngày cũ theo mức nào; một khoản chi mang
  *tháng của hoá đơn* thế nào, loại chi nào chia theo tháng.
- A2 — ADR ghi công thức lời lãi với từng khoản **vào** hay **không vào**, không khoản nào trừ hai lần: tiền mua của thứ có theo dõi lượng không
  trừ vì đã trừ theo lượng dùng; tạm ứng không trừ vì đã nằm trong tiền công. Tiền thưởng, marketing, đồ mua không theo dõi lượng **đều
  trừ** (chủ repo 2026-12-24, [shop-facts][sf] §8.6 điểm 15); marketing trừ vào lãi mà vẫn không vào phép đếm két (U-093). Khoản chi lớn trừ
  một ngày hay nhiều ngày ([U-156][uk]): đã hỏi, có lời ở §8.6 điểm 16.
- A3 — `quality/invariants.md`: I-025 thêm vế *lời lãi dùng lượng dùng, tính lúc đọc, không cất*; I-051 giữ *sổ tiền công không nối két*, thêm vế
  số gợi ý không tự thành dòng sổ; I-029 bỏ hai câu *còn chờ lời* về lãi/lỗ ngày. Mọi vế không phải lời ghi là suy ra.

**Kết quả 2026-12-24.** Thiết kế ở [ADR-182][adr]; bốn lời mới ở [shop-facts][sf] §8.6 điểm 16–19. Bốn bước dưới đây đã sửa theo.

**Ai làm.** Claude; L1. **Scope.** `docs/decisions.md`, `quality/invariants.md`, `docs/product/99-unknowns.md`, `master_plan/shop-facts.md`.

<a id="tq3-18"></a>
## TQ3-18 — DB: giờ quán hẹn về, giờ thực về, mức mỗi giờ

**Acceptance.** (test trước, ở `db/tests/`)
- A1 — Migration theo [ADR-182][adr] điểm 1–3, có đường lùi: giờ hẹn về ở `arrival_notice`, giờ thực về ở `attendance_day`, bảng mức có ngày hiệu lực. Ô, tin
  và người cũ giữ `NULL`, không suy giờ về từ lúc máy ghi. Giờ về phải sau giờ đến; ô đã huỷ không nhận giờ về.
- A2 — Mức mỗi giờ là số nguyên đồng > 0, chỉ người làm có, mỗi người mỗi ngày hiệu lực một dòng sống; ghi giờ về và đổi mức đều có vết (QD-52). Vai
  ghi chỉ được đúng cột cần. I-050 thêm vế giờ hẹn về; mệnh đề của bảng mức đi cùng câu đối chiếu.
- A3 — File lược đồ mới ở `docs/product/2-db/`, dòng §2 `CLAUDE.md`, thứ tự migration; `./scripts/db-check.sh` xanh.

**Ai làm.** Claude viết test rồi làm (Codex hết hạn mức tới 2027-01-10), phiên phụ `duyet` duyệt; L2. **Scope.** `db/`, `docs/product/2-db/`,
`docs/product/00-index.md`, hợp đồng (tên ràng buộc), `quality/invariants.md`, `docs/decisions.md`, `models.go` sinh lại.

**Kết quả.** Bước 72 `20261224120000_gio_ve_muc_gio`: `arrival_notice.leave_at`, `attendance_day.left_at`, bảng `hourly_rate`; ý định ở
`docs/product/2-db/45-luoc-do-gio-ve-muc-gio.md`. `CLAUDE.md` §2 đã trỏ mọi file lược đồ qua `00-index.md`, nên không cần dòng mới.

| Acceptance | Bằng chứng (`./scripts/verify.sh --only be,db`) |
|---|---|
| A1 | `db/tests/tq318_leave_time_hourly_rate.sql` khối 0, 1, 3, 4; `xuôi` và `lùi 20261224120000_gio_ve_muc_gio` về lược đồ giống hệt |
| A2 | cùng file, khối 1, 2, 4, 5, 6; I-050 và I-027 sửa, I-053 mới; `I-027/5`, `I-050/4`, `I-053/1…4` đều kêu trước lỗi cài |
| A3 | file 45, dòng 72 ở `07-thu-tu-migration.md`; db-check xanh: 72 bước, 84 file test |

<a id="tq3-19"></a>
## TQ3-19 — BE: ghi giờ về, đặt mức mỗi giờ, gợi ý tiền công

**Acceptance.** (test trước)
- A1 — Cửa gửi tin giờ đến nhận thêm giờ hẹn về; cửa ghi giờ thực về và cửa mức mỗi giờ mới; đều lớp `chu_quan`, sửa có lý do theo [ADR-182][adr] điểm 1–3.
- A2 — Cửa đọc một ngày trả cho từng người bốn mốc, số phút làm, số phút làm thêm, mức, `suggested_wage_vnd` và số đã điền nếu có; kèm tổng.
  Gợi ý = phút từ giờ thực đến tới giờ thực về × mức ÷ 60. Chưa về thì tính tới giờ hẹn về và nói là tạm tính; thiếu giờ đến, mức, hay
  cả hai giờ về thì `null`, không phải 0. Test: đến sớm, đến muộn, làm thêm, chưa về, đến sau cả giờ hẹn về, thiếu từng thứ, làm tròn đồng, đổi mức
  giữa tháng thì ngày trước ngày hiệu lực giữ mức cũ.
- A3 — Số gợi ý **không** tự ghi vào `wage_entry`; `POST /wage-entries` giữ nguyên. Tổng nói rõ mấy người chưa tính được. Bx-1, Bx-2.

**Ai làm.** Claude viết test rồi làm (Codex hết hạn mức tới 2027-01-10), phiên phụ `duyet` duyệt; L2. **Scope.** `be/internal/chamcong/`, `tiencong/`,
`tingioden/`, `apierr/`, `don/vet_cua_test.go`, `be/sqlc.yaml`, hợp đồng, `02-vai-va-quyen.md`, ADR-182, type FE và dữ liệu mẫu ở test FE.

| Acceptance | Bằng chứng |
|---|---|
| A1 | `TestI050_TQ319_GioHenVeDiCungTin` · `TestI027_TQ319_GhiSuaBoGioVe` · `TestI053_MucGioDatSuaBo` · `TestQC14_MucGioVaTienCongNgayChiChuQuan`; ba ca vết ở `be/internal/don/vet_cua_test.go` |
| A2 | `TestI053_TinhCongGoiYTuGioLam` (17 ca: sớm, muộn, làm thêm, chưa về, đến sau giờ hẹn về, thiếu từng thứ, làm tròn) · `TestI051_TienCongNgayGoiYKhongTuGhi` (đổi mức giữa tháng, tổng) |
| A3 | `TestI051_TienCongNgayGoiYKhongTuGhi`: đọc không thêm dòng `wage_entry`; `uncounted_count` nêu số người chưa tính được; `POST /wage-entries` không đổi |

<a id="tq3-20"></a>
## TQ3-20 — DB và BE: điện, nước, wifi theo ngày và theo tháng; khoản chi chia nhiều ngày

**Acceptance.** (test trước)
- A1 — Loại chi đánh dấu được là *trả theo tháng*; khoản mới của loại ấy mang tháng của hoá đơn. Khoản cũ không bị đoán tháng ([ADR-182][adr] điểm 5).
- A2 — Cửa đọc một tháng trả từng khoản: số cả tháng, số mỗi ngày (chia số ngày của tháng), và *đã ghi hoá đơn* hay *tạm theo tháng trước*; kèm
  tổng. Tháng trước cũng chưa có thì `null` và nói chưa có số. Test: tháng 28, 30, 31 ngày; ghi hoá đơn rồi thì mọi ngày đổi theo; sửa, xoá
  mềm hoá đơn.
- A3 — Phép đối soát két không đổi: hoá đơn vẫn trừ két của ngày người ghi khai (I-021, I-029). Tháng hoá đơn và số ngày chia sửa được cả khi ngày
  chi đã đối soát, có lý do. Bx-1, Bx-2.
- A4 — Khoản chi mang số ngày chia, mặc định 1, tối đa 366, không đi cùng tháng hoá đơn, không cho loại có theo dõi lượng (ADR-182 điểm 6). Test chia
  1.000.000đ cho 3 ngày và cho tháng 31 ngày: cộng các phần đúng bằng cả khoản (điểm 10).

**Ai làm.** Claude viết test trước, Codex làm, Claude duyệt; L2. **Scope.** `db/`, `docs/product/2-db/`, `be/internal/khoanchi/`, hợp đồng và type như TQ3-06.

**Nhận việc.** 2026-12-25, Claude làm (Codex hết hạn mức), phiên phụ `duyet` duyệt; nhánh `TQ3-20`, nhập sau `TQ3-18`, `TQ3-19`. Hợp đồng 0.135.0, bước migration 73.
Cách chia đi qua cửa ghi `khoanchi/sua` vì Gate 1f chỉ cho mỗi ô một cửa. A1: `TestI029_BatCoKhongDoanThangCuaKhoanCu`; A2: `TestI029_ThangTheoHoaDonVaTamTheoThangTruoc`; A3: `TestI021_CachChiaSuaDuocSauDoiSoatVaKhongDoiKet`; A4: `TestI029_PhanChiaCongLaiDungCaKhoan`, `TestI029_CachChiaSaiBiTuChoi`.

<a id="tq3-21"></a>
## TQ3-21 — BE: tiền nguyên liệu và lời lãi của một ngày

**Acceptance.** (test trước)
- A1 — Cửa đọc trả tiền bán, từng khoản chi (tiền · phần trăm trên tiền bán · đã chốt, tạm tính hay còn thiếu), lãi, đúng công thức ở [ADR-182][adr]. Tiền
  bán trừ mọi khoản bằng đúng lãi; khi lãi ≥ 0 các phần trăm cộng lại đúng 100. Tiền bán bằng 0 thì phần trăm `null`. Lãi âm trả số âm.
- A2 — Tiền nguyên liệu từng thứ: lượng dùng × giá mua gần nhất; chưa ghi lượng hôm nay thì theo mức dùng 7 ngày và nói là dự tính; thứ
  chưa có giá liệt kê riêng, không tính 0. Kèm tiền đã mua hôm nay từng thứ và phần trăm trong tiền nguyên liệu.
- A3 — Tiền công theo ADR-182 điểm 9: số đã điền của ngày, rồi phần của số đã điền theo tuần chia theo giờ làm, rồi gợi ý. Test: tổng bảy ngày bằng
  đúng số tuần; ngày thiếu giờ; người có cả số ngày lẫn số tuần. Không cất con số tính ra (I-025). Bx-1, Bx-2.
- A4 — Mỗi khoản chi vào lãi đúng một lần: test một khoản của từng loại, khoản chia nhiều ngày, hoá đơn tháng, mua thứ có theo dõi lượng (không vào), tạm
  ứng (không vào), loại chi mới thêm (vào). Mệnh đề ấy vào `quality/invariants.md` kèm câu đối chiếu. Ngày nghỉ không bị trừ nguyên liệu dự tính.

**Ai làm.** Claude viết test trước, Codex làm, Claude duyệt; L2. **Scope.** `be/internal/tongket/` hoặc gói ADR chọn, hợp đồng và type như TQ3-06.

**Đã làm 2026-12-25** (Claude viết; phiên phụ `duyet` duyệt: không lỗi tiền, đòi thêm test phần trăm và dữ liệu thứ đã ngừng, đã thêm sau lượt ấy).

| Acceptance | Bằng chứng (`./scripts/verify.sh --only be,db`) |
|---|---|
| A1 | `TestI054_PhanTramCongDung100KhiLai` · `TestI054_LaiBangTienBanTruMoiKhoan` · `TestI054_LoiLaiNgayTruMoiKhoanDungMotLan` (qua HTTP, có quyền) |
| A2 | `TestI025_TienNguyenLieuTungThu` · `TestI054_PhanTramVaThuTuNguyenLieu` |
| A3 | `TestI054_CongVaoLaiKhongMatDongNaoCuaSoDaDien` (tổng tuần, thiếu giờ, cả số ngày lẫn số tuần) |
| A4 | `TestI054_LoiLaiNgayTruMoiKhoanDungMotLan`; I-054 ở `quality/invariants.md`, `db/reconcile/i054.sql` ba câu, mỗi câu có chứng minh kêu ở `db/reconcile/proof/` |

<a id="tq3-22"></a>
## TQ3-22 — *Con người*: bốn mốc giờ, tiền công gợi ý, chỗ nhập

**Acceptance.**
- A1 — Mỗi người một dòng đủ giờ thực và giờ hẹn cho cả đến và về, tiền công và mức mỗi giờ; *Chưa về* khi chưa có giờ. Số đã điền ghi *đã điền*,
  số gợi ý thì có câu *Máy gợi ý từ giờ làm, chủ quán điền số*. Hết giờ bán có lối *Điền tiền công hôm nay*. Test.
- A2 — Ngăn *Giờ làm và việc từng người*: sớm · muộn · làm thêm bao nhiêu phút, đã làm bao lâu, mức, gợi ý; giữ phần việc của TQ3-04, không
  xếp hạng. Test.
- A3 — Giờ hẹn về nhập cùng chỗ gửi giờ đến. Nhập được giờ thực về, mức mỗi giờ (kèm ngày hiệu lực) ở `/chu-quan/nhan-vien` và `/chu-quan/hom-nay`; ô điền tiền công ở *Hôm nay* hiện gợi ý bên
  cạnh, không tự điền. Test. Ax-1…Ax-3.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như TQ3-04, thêm `fe/src/app/chu-quan/nhan-vien/`, `hom-nay.tsx`.

**Đã làm 2026-12-25** (Claude viết, vì chủ repo giao phiên này viết code).

| Acceptance | Bằng chứng |
|---|---|
| A1, A2 | `fe/src/app/chu-quan/con-nguoi.test.tsx` (bảng bốn cột, ngăn *Giờ làm và việc từng người*, nguồn lỗi) |
| A3 | `hom-nay/hom-nay.test.tsx` (giờ hẹn về, giờ thực về, gợi ý cạnh ô mà ô vẫn trống, đặt mức) · `nhan-vien/nhan-vien-tien-cong.test.tsx` (mục *Mức mỗi giờ*) |
| Ax-2, Ax-3 | Chromium 390 px, sáng và tối, đang bán và hết giờ: rộng 390, không tràn, điều khiển mới ≥ 44 px, đóng ngăn thì focus về đúng nút. Đo lại nút *Bỏ* và hai cột giờ sau lần nới cuối ở TQ3-16 |

<a id="tq3-23"></a>
## TQ3-23 — *Tiền nguyên liệu* và *Lời lãi trong ngày*

**Acceptance.**
- A1 — Trong *Nguyên liệu*: tiền đã mua, tiền dùng cả ngày, ba thứ tốn tiền nhất; ngăn *Tiền nguyên liệu* hai tab có tiền và phần trăm từng thứ. Test.
- A2 — Khối *Lời lãi trong ngày* đứng sau *Con người*: lãi hay lỗ bằng chữ, thanh chia có tên và phần trăm từng khoản, khoản nào tạm tính thì nói. FE
  không cộng, không tính phần trăm. Test lãi, lỗ, thiếu số.
- A3 — Ngăn *Điện, nước, wifi*: tháng này và tháng trước, mỗi ngày và cả tháng, *đã ghi hoá đơn* hay *tạm theo tháng trước*; lối ghi hoá đơn ở
  Khoản chi, và ô chọn tháng của hoá đơn ở đó. Test. Ax-1…Ax-3.
- A4 — Ở Khoản chi: bật cờ *trả theo tháng* cho một loại; ô *chia mấy ngày* cho khoản của loại không theo dõi lượng, để trống là 1. Chuyển khoản
  đang mang tháng sang loại không trả theo tháng thì form gửi `bill_month: null` (`TQ3-20`). Khối lời lãi còn khoản
  thiếu số thì nói lãi đang cao hơn thật và thiếu gì (ADR-182 điểm 12). Test.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như TQ3-03, thêm file mới của khối và `/chu-quan/khoan-chi`.

**Đã làm 2026-12-25** (Claude viết, vì chủ repo giao phiên này viết code).

| Acceptance | Bằng chứng |
|---|---|
| A1 | `loi-lai-ngay.test.tsx` → *Tiền nguyên liệu hôm nay* (4 ca, gồm cửa tổng kết lỗi mà tiền vẫn hiện) |
| A2 | cùng file → *Lời lãi trong ngày*: lãi, lỗ, thiếu số, thiếu số lúc đang lỗ, chưa bán, đọc lỗi; số mẫu cố ý không khớp phép cộng nên FE tự tính là đỏ. Thứ tự khối: `hom-nay.test.tsx` ba pha |
| A3 | cùng file → *ngăn Điện, nước, wifi*; ô tháng: `khoan-chi-cach-chia.test.tsx` → *ghi khoản chi* |
| A4 | `khoan-chi-cach-chia.test.tsx` (16 ca): cờ, chia ngày, `bill_month: null`, cửa đổi cách chia |
| Ax-2, Ax-3 | Chromium 390 px, sáng và tối, đang bán và hết giờ: rộng 390, không phần tử nào của khối mới tràn, điều khiển mới ≥ 44 px, đóng ngăn nào focus cũng về đúng nút |

[v3]: ../../docs/product/4-fe/thiet_ke/styke/tong-quan-ui-ux-pro-max-v3.html
[v2]: ../../docs/product/4-fe/thiet_ke/styke/tong-quan-ui-ux-pro-max-v2.html
[sf]: ../../master_plan/shop-facts.md
[uk]: ../../docs/product/99-unknowns.md#u-156
[adr]: ../../docs/decisions.md
[khung]: ../../docs/product/4-fe/01-khung-fe.md
[api]: ../../docs/product/3-be/openapi.yaml
