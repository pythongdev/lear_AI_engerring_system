<a id="top"></a>
# Sổ mô tả — trang *Quản lý hôm nay* của chủ quán theo bản thử ui-ux-pro-max (`QLN-01`…`QLN-16`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ; sổ này không giữ trạng thái. Mở **2026-12-11 bởi T-460**.
Lane **QLN** (*quản lý ngày*). Mỗi entry là mô tả để giao bước, không phải lời cho phép làm ngay; **Nhận việc** để trống
tới lúc nhận.

**Lời chủ repo:** 2026-12-10 yêu cầu một trang để chủ quán **quản lý quán trong một ngày** — phần không thuộc Vận hành
(đơn, bàn, đem ra) và không thuộc Tổng quan (số lúc này, tổng kết theo kỳ). Bốn lượt trả lời cùng ngày ghi ở
[shop-facts §8.12][f812]; 2026-12-11 chủ repo bảo *"hãy tiếp tục"* sau khi Claude đề xuất mở lane chuyển bản thử thành code.

Bản thiết kế là [quan-ly-ngay-ui-ux-pro-max.html][html] ở commit `4f7cbc3`. Đích của lane: một route chủ quán mới **giống
bản thiết kế từng khối** ở 390 px, sáng và tối, đủ ba pha của thanh thiết kế (*trước giờ mở · đang bán · cuối buổi*); khác
chỗ nào thì chỗ ấy có lý do ở dòng §2 của route trong [01-khung-fe.md][khung]. Lối vào là thẻ *Quản lý hôm nay* của
[tong-quan-ui-ux-pro-max.html][tq].

## Lời đã có và cách đọc

Lời (đủ nguyên văn ở [§8.12][f812]): gửi giờ đến qua **hộp tin**, tin đi khi chủ quán bấm *Gửi*, người làm bấm **xác nhận**,
ai chưa xác nhận thì **app báo chủ quán mỗi giờ một lần**, máy **không** tự nhắc người làm; xác nhận **không** thay ô *có đi
làm*. **Thời tiết ngày mai** chủ quán tự tick (năm ô *Nắng · Mưa · Rét · Nồm · Gió to*, nhiều ô được, ở bước *Cuối buổi*),
hiện ở **việc giao ngày mai**, không dịch vụ ngoài. **Giờ đông · giờ vắng** máy tự tính từ đơn thật. **Câu nhắc** chủ quán
soạn; **ghi nhanh** của chủ quán, **ghi âm nếu làm được**, **cuối buổi nhắc lại**. **Tiền công**: máy không tính, chỉ nhắc;
chủ quán tự điền; mỗi người trả **theo ngày** (nhắc mỗi cuối buổi) hoặc **theo tháng** (nhắc mỗi thứ Bảy, điền **số của
tuần đó**). Các dữ kiện cũ bản thử dựa vào (giờ bán, bốn vai, chấm công, báo nghỉ, giao việc có hạn, gợi ý mua, hiệu suất
chỉ đếm): chú thích đầu [bản thử][html].

Cách đọc của Claude, chưa phải lời (F-004):

1. **Route** đề xuất `/chu-quan/hom-nay`, nhãn *Quản lý hôm nay*, một mục trên `ThanhDieuHuong` chủ quán. Tên route là thiết
   kế, chọn ở QLN-10; không đổi nghĩa trang Tổng quan `/chu-quan` hay Vận hành `/chu-quan/van-hanh`.
2. **Ba pha** theo giờ bán 06:00–11:00 (shop-facts §1): *trước giờ mở* < 06:00 · *đang bán* · *cuối buổi* ≥ 11:00, giờ Việt
   Nam, **ngày bán lấy từ backend** (`sale_date` của `GET /owner-overview`), không suy từ đồng hồ máy (01-khung-fe §2).
   Pha chỉ đổi **thứ tự khối**, không ẩn khối (bản thử: `ORDER[phase]`).
3. **Gửi giờ đến** là một **loại tin mới cần xác nhận**, không phải `StationMessage` chữ trơn: `StationMessage` không có trạng
   thái xác nhận và cửa gửi là lớp quầy. *Báo chủ quán mỗi giờ* là **trong app** (lời: *"trên app"*), không SMS hay đẩy
   ngoài — cơ chế (đọc lại theo nhịp hay tín hiệu sau COMMIT) là ADR ở QLN-02.
4. **Tiền công** là một **sổ số chủ quán điền**, mỗi dòng: người · kỳ (ngày, hoặc tuần cho người trả tháng) · số tiền
   nguyên VND. **Không lấy từ két**, không vào đối chiếu két (lời QLN-01, §8.12 lượt bốn) ⇒ L2 (QLN-06). Máy **không** cộng thành lương, không suy đơn giá (§8.7 mức 3 đọc lại
   2026-12-10). Nhịp trả là **thuộc tính của người**, chủ quán đặt.
5. **Mọi số** (tiền, đơn mỗi nửa giờ, nguyên liệu) hiện nguyên số backend trả, FE không cộng (01-khung-fe §6 *Số tiền*).
   Số và tên minh hoạ của bản thử **không** chép vào code.
6. **Hiệu quả hôm nay** chỉ đếm, không xếp hạng, không chấm điểm (§8.6); dùng lại số của `GET /owner-period-summary?period=day`
   như trang Nhân viên, không lập phép đếm thứ hai (ADR-153 điểm 2: một nguồn số liệu).
7. Khối nào cần **lời chưa có** thì **không** tự quyết — QLN-01 hỏi.

**Chung cho mọi bước.** Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, đọc entry và owner liên quan trước khi nhận. Bước chạm
`fe/` nạp skill `fe-nhat-quan` và `ui-ux-dien-thoai`, mở [bản thiết kế][html] ở 390 px cạnh trang thật, bật *Hiện tên các
khối* để gọi đúng tên khối (`data-component`). Bước có lược đồ hoặc hợp đồng là ít nhất **L2**: Claude viết bất biến và
test hồi quy **trước**, Codex làm cho xanh trong worktree riêng, Claude đọc diff thật và tự chạy `db-check` · `be-check`.
Không gộp DB · BE · FE trong một bước FE; bước BE mang lược đồ + hợp đồng + code + test cùng nhau (Gate 1e, 1g). Mỗi bước FE
sửa dòng §2 của route **cùng** bước khi hành vi đổi. QLN-11…QLN-15 cùng chạm thư mục route mới nên Claude giao **tuần tự**.

## Bảng đối chiếu

Đối chiếu ngày **2026-12-11** trên cây chính (nhánh `P4A-01`, nền `4f7cbc3`), đọc [hợp đồng][api] (`0.99.0`), danh sách
route và §2 của [01-khung-fe.md][khung], thư mục `docs/product/2-db/`.

| Khối của bản thiết kế (`data-component`) | API / DB đang có | Thiếu gì → bước |
|---|---|---|
| `ViecBayGio` *Cần làm bây giờ* — dòng sinh theo luật cố định theo pha, dẫn tới chỗ làm | Đọc lại từ các nguồn của khối khác | Luật sinh dòng là FE trên số backend → QLN-10; luật nào cần lời → QLN-01 |
| `NhipNgay` *Nhịp ngày* — cột đơn trung bình mỗi nửa giờ, *Đông nhất*, *Vắng từ*, *Nhận ship*, *Việc lúc vắng* | **chưa có** cửa đọc đơn theo nửa giờ | BE (cửa đọc + ADR chọn số tuần, tách thứ) → QLN-07; FE → QLN-15 |
| `NguoiLamHomNay` → `TheNguoi` — giờ đến, gửi / đã xác nhận, ô *có đi làm* | `GET /attendance-days` (`arrived_at`), `POST /attendance-days`; `GET /staff-profiles` | **chưa có** tin giờ đến + xác nhận + báo chủ quán mỗi giờ → QLN-02; FE chủ quán → QLN-11; nút xác nhận trong `HopTin` của người làm → QLN-11 |
| `BoTriTram` *Bố trí trạm* — câu gợi ý ai đi giao lúc vắng, người đứng quầy gánh trạm canh | `GET /counter-duty/current`, `GET /workers-present` | **Chỉ nhắc chữ** theo luật §3, không gợi ý tên, không lưu (lời QLN-01) → QLN-10 |
| *Báo nghỉ sắp tới* + *Đã biết* | `GET /leave-notices`, `POST /leave-notices/{id}/acknowledge` | Đủ → QLN-10 |
| `ThoiTietNgayMai` — năm ô tick, *Ghi thêm*, hiện ở đầu *Việc giao* của ngày mai | **chưa có** | DB + BE → QLN-03; FE → QLN-12 |
| `NguyenLieuHomNay` — *Đủ hôm nay?* · *Đã dùng* · *Mai cần mua*, nút *Mở Kho* | `GET /supply-stock`, `GET /supply-day-entries`, `supply` · `proposals` của `GET /owner-period-summary` | Đủ, nếu *Đã dùng hôm nay* đọc được từ `supply-day-entries` — QLN-10 kiểm; *Mở Kho* trỏ `/chu-quan/khoan-chi` (KC-14) |
| `ViecGiaoHomNay` — việc giao hôm nay, dải *Hôm nay: Mưa* | `GET /assigned-tasks` (`due_at`), `POST /assigned-tasks` | Dải thời tiết chờ QLN-03 → QLN-12 |
| `NhacNhanh` *Nhắc nhanh cho cả quán* — danh sách câu chủ quán soạn, *Sửa danh sách*, bấm một câu gửi vào hộp tin của **mọi người đang làm** | `POST /station-messages` chỉ một người nhận, lớp quầy | **chưa có** sổ câu nhắc + gửi nhiều người → QLN-04; FE → QLN-13 |
| `GhiNhanh` — ghi chú chữ, (ghi âm), đánh dấu xong, nhắc lại ở *Cuối buổi* | `staff-notes` là ghi chú **về một người**, không dùng được | **chưa có** → QLN-05; ghi âm → QLN-08 (làm luôn, lời QLN-01); FE → QLN-13 |
| `HieuQuaHomNay` — số máy đếm, không xếp hạng | `GET /owner-period-summary?period=day` | Đủ → QLN-10 |
| `CuoiBuoi` → `ThuTuDongNgay` — các bước đóng ngày dẫn tới màn làm (đếm két, đối chiếu…) | Các cửa két · đối chiếu đang có | Danh sách bước và *x/y xong* — nguồn của dấu *xong* → QLN-14 kiểm từng bước |
| `TraLuong` *Tiền công — chủ quán tự điền* (theo ngày / theo tháng · thứ Bảy) | `GET /staff-payments` chỉ đọc tạm ứng · thưởng, **không** cửa ghi | **chưa có** nhịp trả của người + sổ tiền công (sổ ghi, không két) → QLN-06; FE → QLN-14 |
| *Xin tạm ứng* — người làm xin, chủ quán *Duyệt* / *Để sau* | Không cửa xin, không cửa duyệt | **Bỏ khối** — chủ quán tự ghi tạm ứng như hôm nay (lời QLN-01); QLN-09 bỏ; QLN-10 ghi lý do ở dòng §2 |
| Ngăn *Gửi giờ đến*, ngăn *Giao việc* | `POST /assigned-tasks` cho ngăn giao việc | Ngăn giờ đến chờ QLN-02 → QLN-11 |
| Token sáng/tối, điều khiển ≥ 44 px, `ThanhDieuHuong` chủ quán | Có | → QLN-10 · QLN-16 |

## Thứ tự

`QLN-01` (hỏi) → `QLN-10` (route + khối dùng cửa có sẵn; không chờ BE) ‖ BE theo thứ tự `QLN-02` → `QLN-03` → `QLN-04` →
`QLN-05` → `QLN-07` → `QLN-06` → `QLN-08` → FE `QLN-11` … `QLN-15`, mỗi
bước FE sau bước BE nó cần → `QLN-16`. Các bước BE thêm migration nên **tuần tự** (07-thu-tu-migration), không hai phiếu
song song.

## Các bước

<a id="qln-01"></a>
### QLN-01 — Hỏi chủ repo các chỗ bản thiết kế cần lời

**Mức** L1 (chỉ ghi lời). **Ai** Claude hỏi, chủ repo trả lời. **Chờ** —.
**Làm** hỏi, ghi trả lời vào owner (shop-facts §8.12 cho luật quán; câu chưa trả lời → `U-XXX` ở
`docs/product/99-unknowns.md`):
(a) **Tiền công điền cuối buổi có rời két không?** shop-facts §8.10 `E46` nói tạm ứng và thưởng rời két trước lúc đếm két;
tiền công không được nhắc. Nếu rời két thì số ấy vào phép đối chiếu két như tạm ứng; nếu không thì chỉ là sổ ghi.
(b) **Tuần vắt qua hai tháng** của người trả theo tháng thuộc tháng nào ([§8.12 điểm 5][f812], suy ra chưa xác nhận).
(c) **Bố trí trạm**: máy chỉ **nhắc chữ** theo luật §3 (người đứng quầy không đi giao; lúc vắng cho một người đi giao), hay
chủ quán **xếp người vào trạm** cho ngày và máy giữ bản xếp ấy? Máy có được gợi ý **tên** người đi giao không (§6.24: máy
không quyết thay người)?
(d) **Xin tạm ứng trên app**: người làm có tự xin tạm ứng trên app để chủ quán bấm *Duyệt* không, hay chủ quán tự ghi như
hôm nay?
(e) **Ghi âm** (*"nếu dc"*): làm trong lane này hay để sau; nếu làm, giữ tệp ghi âm bao lâu.
(f) **Nhắc nhanh** gửi tới *mọi người đang làm* — *đang làm* là người **đã được tick có đi làm hôm nay**, hay mọi tài khoản
người làm đang hoạt động?
**Acceptance** sáu câu có lời ghi ngày và người, hoặc là `U-XXX` mở; QLN-06, QLN-08, QLN-09 biết làm hay không.
**Nhận việc**
Claude Code hỏi 2026-12-11; chủ repo chọn cùng ngày trong phương án Claude viết: (a) *"Không, chỉ là sổ ghi"*; (b) *"Tháng
của ngày thứ Bảy"*; (c) *"Chỉ nhắc chữ theo luật"*; (d) *"Không, chủ quán tự ghi"*; (e) *"Làm luôn, giữ tới khi xoá"*;
(f) *"Mọi người làm"*. **Xong 2026-12-11** (Claude): lời vào `master_plan/shop-facts.md` §8.12 *lượt bốn* và nhật ký §7;
không mở `U-XXX`. Hệ quả: QLN-06 hạ L2 (không két); QLN-04, QLN-08 hết chờ; QLN-09 bỏ; khối *Xin tạm ứng* bỏ.

<a id="qln-02"></a>
### QLN-02 — Tin giờ đến cần xác nhận, báo chủ quán mỗi giờ

**Mức** L2 (lược đồ + hợp đồng). **Ai** Claude viết bất biến, test trước và ADR, Codex làm, Claude duyệt. **Chờ** —.
**Làm** bảng tin giờ đến: người nhận · ngày làm · giờ đến (giờ Việt Nam) · người gửi · lúc gửi · lúc xác nhận (null tới khi
xác nhận). Cửa: chủ quán gửi cho một người (dấu gửi lại `submission_code`); người nhận xác nhận đúng tin của mình (một lần,
lần hai trả lại tin cũ); chủ quán đọc trạng thái mọi tin của một ngày; người làm đọc tin của mình. Tin xuất hiện trong
`HopTin` của người nhận. **ADR**: cách *báo chủ quán mỗi giờ một lần* khi còn tin chưa xác nhận (mốc tính từ lúc gửi hay
theo giờ chẵn; dừng khi xác nhận) — trong app, không dịch vụ ngoài. Xác nhận **không** ghi `attendance_days`.
**Acceptance** test trước: xác nhận tin của người khác bị từ chối; xác nhận hai lần trả cùng tin; tin chưa xác nhận hiện
trong danh sách chủ quán; ô *có đi làm* không đổi sau xác nhận; `db-check` · `be-check` · gate xanh.
**Nhận việc** 2026-12-14 — Claude Code tự làm cả DB và BE (chủ repo chọn *"Claude tự làm hết"*), nhánh `qln-10-cuu`,
worktree `../lean_wt/QLN-10`. Lời lượt năm (§8.12 điểm 1): tin mới thay tin cũ; báo dừng khi xác nhận hoặc hết ngày làm.
Thiết kế ADR-160; bất biến I-050. **Lát DB** (commit 1): test `db/tests/qln02_arrival_notice.sql` viết trước, migration
`20261214120000_tin_gio_den` (bước 62; 61 lúc viết, đổi khi nhập sau T-461), `docs/product/2-db/37-luoc-do-tin-gio-den.md`, đối chiếu `db/reconcile/i050.sql`,
sqlc sinh lại `models.go` — commit `a8981f0` (gốc `f10d9c3`). **Lát BE** (commit 2): package `be/internal/tingioden` (test
`tin_gio_den_test.go` (`TestI050_*`) viết trước: gửi · gửi lại · thay, từ chối khi gửi, xác nhận, báo mỗi giờ và tin của tôi), bốn đường
`/arrival-notices`, hai cửa trong ma trận quyền, hai mã lỗi, hợp đồng `0.107.0` (`0.103.0` lúc viết), `fe/src/lib/api/schema.ts` sinh lại.
Việc FE (gửi từ trang chủ quán, nút xác nhận, thông báo mỗi giờ) thuộc QLN-11.

<a id="qln-03"></a>
### QLN-03 — Thời tiết ngày mai do chủ quán tick

**Mức** L2. **Ai** Claude test trước, Codex làm, Claude duyệt. **Chờ** —.
**Làm** bảng thời tiết theo ngày: ngày · tập mã trong năm mã `nang · mua · ret · nom · gio_to` (ràng buộc CHECK) · ghi thêm
(không bắt buộc) · người · lúc ghi; ghi lại cùng ngày là **sửa có vết**, không ghi đè mất dấu (01-quy-uoc-du-lieu). Cửa:
chủ quán ghi cho **ngày mai** (ngày bán kế tiếp theo backend); đọc theo ngày. `GET /assigned-tasks` **không** đổi; FE đọc cửa
thời tiết riêng (một nguồn).
**Acceptance** test trước: mã ngoài năm mã bị từ chối; người không phải chủ quán bị `owner_only`; đọc lại đúng tập ô và ghi
thêm; gate xanh.
**Nhận việc** 2026-12-15 — Claude Code tự làm (chủ repo giao *"làm tiếp QLN-12"*, bước này là chỗ QLN-12 chờ), nhánh `QLN-12`,
worktree `../lean_wt/QLN-12`, gốc `cb3505b` (QLN-11). Thiết kế ADR-162: bảng `weather_day` một dòng mỗi ngày bán, **năm cột
cờ** thay cho tập mã (QC-04 không có kiểu mảng — lần đầu viết `text[]` bị `db-check` QC-04 bắt), ghi thêm `COLLATE "vi-x-icu"`
(QD-60). Cửa `PUT` · `GET /weather-days/{sale_date}`, cửa ghi `thoitiet/ghi`, hợp đồng `0.109.0`, không mã lỗi mới. Test viết
trước: `db/tests/qln03_weather_day.sql` (tầng 1) và `be/internal/thoitiet/thoi_tiet_test.go` (tầng 3: `TestQC14_ThoiTiet*`, `TestI018_ThoiTiet*` — mã lạ
và mã lặp, `owner_only`, chỉ ngày mai, ghi lại là sửa có một vết, đọc lại đúng tập và ghi thêm). Không thêm ca vào
`be/internal/don/vet_cua_test.go`: phép so tập ở đó chỉ nhận cửa `UPDATE … SET`, cửa upsert như `tongquan/dat_toi_thieu`
không có ca; vết của cửa này do `TestI018_ThoiTietGhiLaiCungNgayLaSuaCoVet` giữ. Không thêm `I-0xx` (không tiền, không phép cộng). **Suy ra của phiên:** chỉ nhận ngày mai;
mở rộng khi có lời.

<a id="qln-04"></a>
### QLN-04 — Sổ câu nhắc nhanh và gửi tới người đang làm

**Mức** L2. **Ai** Claude test trước, Codex làm, Claude duyệt. **Chờ** —.
**Làm** bảng câu nhắc của chủ quán (thêm · sửa · ẩn có vết, giữ thứ tự); cửa gửi một câu tới **mọi tài khoản người làm đang
hoạt động**, kể cả người hôm nay nghỉ (lời QLN-01 (f)), mỗi người nhận một `StationMessage` (dùng lại đường ghi hộp tin, không tạo hộp tin thứ hai). Máy **không** sinh
câu.
**Acceptance** test trước: gửi một câu tạo đúng N tin cho N tài khoản người làm đang hoạt động (người nghỉ hôm nay vẫn nhận); gửi lại cùng dấu không tạo thêm; câu ẩn không gửi
được; gate xanh.
**Nhận việc** 2026-12-16 — Claude Code tự làm (chủ repo: *"bạn tự làm hết"*), nhánh `QLN-04`, worktree
`../lean_wt/QLN-04`, gốc `P4A-01`. Thiết kế ADR-163: bảng `quick_reminder` (sửa chữ, ẩn có vết, thứ tự tạo) và `quick_reminder_send`
(một dòng mỗi lần bấm, dấu duy nhất); cửa `nhacnhanh/them` · `sua` · `an` · `gui`, hợp đồng `0.110.0`, mã mới
`quick_reminder_not_found`. Tin đi qua cửa lồng `hoptin/ghi` (chủ duy nhất của INSERT tin), dấu tin `<dấu>:<person_id>`. Test
viết trước: `db/tests/qln04_quick_reminder.sql` (tầng 1) và `be/internal/nhacnhanh/nhac_nhanh_test.go` (tầng 3). Acceptance →
bằng chứng: N tin cho N người làm đang hoạt động, người nghỉ hôm nay vẫn nhận → `TestI038_NhacNhanhGuiMotCauTaoDungNTinChoNguoiLamDangHoatDong`;
gửi lại cùng dấu không tạo thêm → `TestI038_NhacNhanhGuiLaiCungDauKhongTaoThem`; câu ẩn không gửi được →
`TestQC14_NhacNhanhCauAnKhongGuiKhongSuaKhongHien`; thêm `TestI018_NhacNhanhSuaVaAnLaSuaCoVet`, `TestQC14_NhacNhanhChiChuQuan`,
`TestQC14_NhacNhanhTuChoiHinh`. Hai cửa `nhacnhanh/sua` · `nhacnhanh/an` là cửa `UPDATE … SET` nên có ca ở
`be/internal/don/vet_cua_test.go` (`TestI018_TapCuaSuaKhopTapCa` đòi); mốc lượt gửi là `created_at` (QD-34), hợp đồng trả
`sent_at`. **Suy ra của phiên:** *người làm* = tài khoản `hoat_dong` không mang cờ chủ quán; tin mang
`work_code = khac`; thứ tự câu là thứ tự tạo, chưa có kéo đổi thứ tự; không thêm `I-0xx`.

<a id="qln-05"></a>
### QLN-05 — Ghi nhanh của chủ quán, nhắc lại cuối buổi

**Mức** L2. **Ai** Claude test trước, Codex làm, Claude duyệt. **Chờ** —.
**Làm** bảng ghi nhanh **chỉ chủ quán**: nội dung chữ · ngày · lúc ghi · lúc đánh dấu xong (null) · ẩn có vết. Cửa: thêm,
đánh dấu xong / bỏ đánh dấu, ẩn; đọc ghi chú **chưa xong** của ngày (cho bước *Cuối buổi*). Chưa có ghi âm (QLN-08).
**Acceptance** test trước: người không phải chủ quán không đọc, không ghi; ghi chú chưa xong của hôm nay hiện ở cửa đọc
cuối buổi, ghi chú đã xong thì không; gate xanh.
**Nhận việc** 2026-12-16 — Claude Code tự làm (chủ repo giao từ thiết kế tới nhập `P4A-01`), nhánh `QLN-05`, worktree
`../lean_wt/QLN-05`, gốc `P4A-01` ở `dd6fee4`. Thiết kế ADR-164: bảng `quick_note` (chữ, `sale_date` là ngày bán lúc ghi buộc
khớp `created_at` theo múi giờ quán, cặp xong, cặp ẩn; không sửa chữ, không xoá); cửa `ghinhanh/them` · `ghinhanh/danh_dau`
(đánh dấu và bỏ đánh dấu chung một cửa vì chung ô `done_at`) · `ghinhanh/an`; hai cửa đọc `GET /quick-notes` (mọi ghi chú chưa
ẩn của ngày) và `GET /quick-notes/end-of-day` (chưa xong, chưa ẩn của ngày được hỏi); hợp đồng `0.111.0`, mã mới
`quick_note_not_found`. Test viết trước: `db/tests/qln05_quick_note.sql` (tầng 1) và `be/internal/ghinhanh/ghi_nhanh_test.go`
(tầng 3). Acceptance → bằng chứng: người không phải chủ quán không đọc, không ghi →
`TestQC14_GhiNhanhNguoiKhongPhaiChuQuanKhongDocKhongGhi`; ghi chú chưa xong của hôm nay hiện ở cửa đọc cuối buổi →
`TestQC14_GhiNhanhCuoiBuoiTraGhiChuChuaXongHomNay`; ghi chú đã xong thì không → `TestQC14_GhiNhanhCuoiBuoiBoGhiChuDaXong`; thêm
`TestI018_GhiNhanhDanhDauBoDanhDauVaAnLaSuaCoVet`, `TestQC14_GhiNhanhGhiChuAnKhongDanhDauKhongHien`, `TestQC14_GhiNhanhTuChoiHinh`.
Hai cửa `UPDATE … SET` có ca ở `be/internal/don/vet_cua_test.go`. **Suy ra của phiên:** cuối buổi chỉ trả ghi chú của đúng
ngày được hỏi, không gom ghi chú chưa xong của ngày trước; chữ ghi chú không sửa được (sai thì ẩn rồi ghi lại); trần 500 ký tự;
ẩn rồi không bỏ ẩn; không thêm `I-0xx`. Ghi âm để `QLN-08`, bảng riêng trỏ tới `quick_note(id)`.

<a id="qln-06"></a>
### QLN-06 — Nhịp trả của người và sổ tiền công chủ quán điền

**Mức** L2 (dữ liệu tiền, không chạm két — lời QLN-01 (a)). **Ai** Claude ADR + bất biến + test trước, Codex làm, Claude
duyệt. **Chờ** —.
**Làm** nhịp trả của người (`theo_ngay` · `theo_thang`, chủ quán đặt, đổi có vết). Sổ tiền công: người · kỳ (một ngày, hoặc
một tuần kết thúc thứ Bảy cho người trả tháng) · số tiền nguyên VND > 0 · người ghi · lúc ghi; sửa có lý do và vết, không
xoá cứng. **Không** vào két, không vào đối chiếu két. Tuần thuộc **tháng của ngày thứ Bảy** (lời QLN-01 (b)). Cửa đọc
trả **dòng**, **không** tổng thành lương. Chỉ chủ quán (C34).
**Acceptance** bất biến mới ở `quality/invariants.md` kèm test hồi quy chạy được; số âm / 0 bị từ chối; kỳ tuần không kết thúc
thứ Bảy bị từ chối; người không phải chủ quán bị `owner_only`; gate xanh.
**Nhận việc** 2026-12-17 — Claude Code tự làm (chủ repo: *"tiếp tục làm các task trên"*), nhánh `QLN-06`, worktree
`../lean_wt/QLN-06`, gốc `P4A-01` ở `abe59c8`; hai lát như QLN-02. **Lát DB:** ADR-166, `I-051`; test
`db/tests/qln06_wage_entry.sql` viết trước migration (đỏ vì cột và bảng chưa có); migration `20261217120000_tien_cong`
(`person.pay_rhythm_code`, bảng `wage_entry`, trigger người làm · dòng đã bỏ không đổi, vết); `db/reconcile/i051.sql`
`I-051/1…5` và năm file lỗi cài; ngày bán mẫu thêm một người trả theo ngày và một dòng tiền công (cho `qd21_so_am`); tài liệu
`41-luoc-do-tien-cong.md`, dòng 66 của thứ tự migration, dòng `I-051` của đối chiếu. Hai cột mã mang hậu tố `_code` theo
QD-02 · QD-61 (lần đầu đặt `pay_rhythm` · `period_kind`, QD-60 đỏ). Cùng lát sửa một lỗi QC-13 có sẵn trên `P4A-01` từ QLN-07:
`nhipngay/service.go` dùng thẳng kiểu sqlc sinh; nay repository đổi sang kiểu `oDem` của gói (lần nhập QLN-07 không chạy
`db-check` nên lọt). Acceptance (phần DB) → bằng chứng: bất biến mới kèm test hồi quy → `I-051` + `qln06_wage_entry.sql`
PASS trong `db-check`; số âm / 0 bị từ chối → `wage_entry_positive_amount_check` ở bước 3 của test; kỳ tuần không thứ Bảy →
`wage_entry_week_ends_saturday_check`; `db-check` PASS (66 bước, 187 lỗi cài). **Lát BE** (chủ repo 2026-12-17: *"yêu cầu google
gemini làm bạn kiểm tra"*): Claude viết trước `be/internal/tiencong/tien_cong_test.go` (năm test, đỏ vì chưa có gói) và phiếu
`../lean_wt/_claude_logs/QLN-06/phieu-gemini.md`; **Gemini thi công** (`agy`, gemini-4-hydrogen-high, một lượt, không lệnh nào bị
từ chối): gói `tiencong` (bốn cửa `dat_nhip_tra` · `ghi` · `sua` · `bo`, cửa đọc `GET /wage-book`), mục sqlc, router, ba mã
`pay_rhythm_not_set` · `wage_entry_exists` · `wage_entry_not_found`, 14 tên ràng buộc đã duyệt, hợp đồng `0.114.0`, bốn dòng ma
trận. Claude duyệt diff (QC-13 sạch, Gate 1f · 1g · 1h xanh), sửa ba chỗ: gofmt `apierr.go`, lỗi kiểu tham số trong chính test
của Claude, thêm ba ca vết `tiencong/*` vào `don/vet_cua_test.go` (`TestI018_TapCuaSuaKhopTapCa` đòi); sinh lại
`fe/src/lib/api/schema.ts`. Acceptance (phần BE) → bằng chứng: người không phải chủ quán bị `owner_only` →
`TestQC14_TienCongNguoiKhongPhaiChuQuanBiOwnerOnly`; số âm / 0 và kỳ tuần không thứ Bảy bị từ chối ở cửa →
`TestQC14_TienCongTuChoiHinh`; một dòng sống mỗi kỳ → `TestI051_GhiTheoNhipVaMotDongMoiKy`; sửa và bỏ có lý do vào vết →
`TestI018_TienCongSuaVaBoCoLyDoVaVet`; sổ đọc dòng, không tổng → `TestQC14_TienCongNhipVaSoDocDong`. Người duyệt: Claude.

<a id="qln-07"></a>
### QLN-07 — Cửa đọc nhịp ngày: đơn trung bình mỗi nửa giờ

**Mức** L2 (hợp đồng). **Ai** Claude test trước + ADR, Codex làm, Claude duyệt. **Chờ** —.
**Làm** cửa đọc chỉ chủ quán: số đơn trung bình mỗi nửa giờ trong giờ bán, từ đơn đã bán thật. **ADR** chọn: lấy bao nhiêu
tuần, có tách theo thứ trong tuần không, đơn nào tính (đã duyệt, không huỷ) — lời chỉ nói *"tự tính dựa vào tình hình thực
tế"* (§8.12 điểm 3). Cửa trả số; *Đông nhất* · *Vắng từ* là luật cố định viết trong ADR, tính ở backend hoặc FE theo ADR.
**Acceptance** test trước: dữ liệu mồi biết trước cho đúng số mỗi nửa giờ; đơn huỷ không tính; ngày không bán không kéo trung
bình xuống (theo ADR); gate xanh.
**Nhận việc** 2026-12-17 — Claude Code dẫn, **Gemini thi công** (chủ repo giao *"làm tiếp và giao việc cho gemini"*, lần đầu),
nhánh `QLN-07`, worktree `../lean_wt/QLN-07`, gốc `P4A-01` 354d997. Claude viết ADR-165 và test trước
`be/internal/nhipngay/nhip_ngay_test.go` (năm test, đỏ 404 trên khung rỗng); Gemini (`agy`, model Gemini 4 Hydrogen High, chế độ
`accept-edits` với danh sách lệnh cho phép) viết gói `be/internal/nhipngay/` (SQL đếm theo ô, Go tính trung bình, *Đông nhất*,
*Vắng từ*), mục sqlc, dòng router, hợp đồng `0.112.0` (`GET /day-rhythm`, schema `DayRhythm` · `DayRhythmSlot`) và dòng nhật ký
§7; Claude sửa hai chỗ: bốn trường null của schema đổi `nullable: true` → `type: [string, 'null']` (OpenAPI 3.1, cách file dùng)
và ba test đơn vị Gemini thêm (`tinh_test.go`) đổi tên theo QC-17 (`TestQC14_…`); sinh lại `fe/src/lib/api/schema.ts`.
Acceptance → bằng chứng: dữ liệu mồi cho đúng số mỗi nửa giờ, *Đông nhất* · *Vắng từ* →
`TestQC14_NhipNgayDuLieuMoiChoDungSoMoiNuaGio`; đơn huỷ (và đơn chưa thu) không tính →
`TestQC14_NhipNgayDonHuyKhongTinh`; ngày không bán không kéo trung bình xuống →
`TestQC14_NhipNgayNgayKhongBanKhongKeoTrungBinhXuong`; thêm `TestQC14_NhipNgayMacDinhHomNay`,
`TestQC14_NhipNgayChiChuQuanVaTuChoiHinh`; cả tám test của gói xanh trên Postgres thật; `./scripts/gate.sh` xanh (40/40 gói
backend, FE 1424 test, build). Người duyệt: Claude.

<a id="qln-08"></a>
### QLN-08 — Ghi âm cho ghi nhanh

**Mức** L2. **Ai** Claude thiết kế + ADR, Codex làm, Claude duyệt. **Chờ** QLN-05.
**Làm** tệp ghi âm gắn với một ghi nhanh (ghi trên điện thoại, tải lên), đọc lại chỉ chủ quán; giữ **tới khi chủ quán đánh
dấu xong hoặc ẩn** ghi chú (lời QLN-01 (e)). **ADR**: định dạng, giới hạn độ dài và dung lượng, nơi lưu (theo cách ảnh món
đang lưu), lúc ấy xoá hẳn tệp hay chỉ thôi hiện (§8.12 lượt bốn điểm 4, suy ra chưa xác nhận).
**Acceptance** test trước: người không phải chủ quán không tải lên, không đọc; tệp quá giới hạn bị từ chối; ghi chú đã xong
hoặc đã ẩn không còn trả tệp; gate xanh.
**Nhận việc** 2026-12-20 — Claude Code tự làm cả DB · BE · FE (chủ repo: *"hãy tiếp tục task trong backlog trên"*), nhánh
`QLN-08`, worktree `../lean_wt/QLN-08`, gốc `P4A-01` ở `c41befd0`. ADR-167; migration `20261220100000_ghi_am`
(`quick_note_recording`, một tệp mỗi ghi chú, chỉ thêm); `db/tests/qln08_quick_note_recording.sql`; cửa `ghinhanh/ghi_am`
(`POST /quick-notes/{id}/recording`) và cửa nghe `GET …/recording`; `QuickNote.has_recording`; hợp đồng `0.115.0`; FE nút
*Ghi âm* (MediaRecorder, tự dừng 5 phút), trình phát, *Gửi lại ghi âm*. Acceptance → bằng chứng (`be/internal/ghinhanh/
ghi_am_test.go`): người không phải chủ quán không tải lên, không nghe → `TestQC14_GhiAmNguoiKhongPhaiChuQuanKhongTaiKhongNghe`;
tệp quá giới hạn bị từ chối → `TestQC14_GhiAmTuChoiHinhVaThieuTep`; ghi chú đã xong hoặc đã ẩn không còn trả tệp →
`TestQC14_GhiAmThoiPhatKhiXongHoacAn`; thêm ca một tệp mỗi ghi chú không để tệp mồ côi, ba loại tệp; FE ở `hom-nay.test.tsx`
khối *QLN-08*. *Suy ra, chưa xác nhận*: *"giữ tới khi xoá"* là thôi phát, tệp không bị xoá khỏi kho (ADR-167 điểm 7); 10 MiB
và 5 phút là đoán. Thư viện FE của worktree trỏ sang `fe/node_modules` của thư mục chính vì `npm ci` từ chối lock file lệch
(`@emnapi/*`) trên máy này hôm nay. **Chưa làm:** thử ghi âm thật trên iPhone và Android. Người duyệt: chưa có người duyệt
độc lập.

<a id="qln-09"></a>
### QLN-09 — Người làm xin tạm ứng, chủ quán duyệt

**Bỏ 2026-12-11** — lời QLN-01 (d): *"Không, chủ quán tự ghi"*. Người làm không xin tạm ứng trên app; trang không có
khối *Xin tạm ứng*.
**Nhận việc**

<a id="qln-10"></a>
### QLN-10 — Route `/chu-quan/hom-nay` và các khối dùng cửa có sẵn

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** —.
**Làm** route mới, mục trên `ThanhDieuHuong`, thẻ lối vào từ Tổng quan; thêm dòng §1 và §2 của route ở 01-khung-fe.md.
Dựng khung ba pha (cách đọc 2) và các khối **không cần cửa mới**: *Người làm hôm nay* (phần chấm công, báo nghỉ + *Đã
biết*), *Nguyên liệu*, *Việc giao hôm nay*, *Hiệu quả hôm nay*, *Cần làm bây giờ* (luật cố định trên số đã đọc), *Bố trí trạm* (chỉ câu nhắc luật §3, không tên người). Bỏ khối *Xin tạm
ứng* và ghi lý do ở dòng §2. Khối chờ
bước BE thì **chưa hiện** (không dựng giả). Theo khuôn §6 của 01-khung-fe (file dữ liệu riêng, khoá theo đường gọi, đọc lại
sau ghi, chỉ báo tải, mất kết nối giữ bản cũ).
**Acceptance** test: route chỉ chủ quán; ba pha đổi thứ tự khối theo giờ do backend trả; tick *có đi làm* và *Đã biết* báo
nghỉ gọi đúng một lần rồi đọc lại; mất mạng giữ bản cũ kèm mốc; `fe-check` xanh.
**Nhận việc**
Claude giao Codex 2026-12-11 (phiếu ở `../lean_wt/_claude_logs/QLN-10/phieu.md`); Codex từ chối mọi model (`gpt-6-astra`,
`gpt-6-sol`: *model_not_in_accessible_catalog*), chủ repo chọn *"Claude tự làm"* 2026-12-12. **Xong 2026-12-12** — thực hiện:
Claude, worktree `../lean_wt/QLN-10` (nhánh `codex/QLN-10`, nền `0cbc3cb`), **chưa có người duyệt độc lập**. File:
`fe/src/app/chu-quan/hom-nay/page.tsx` · `hom-nay.test.tsx` (8 ca), `_components/hom-nay.tsx`, `_components/du-lieu-hom-nay.ts`,
`_components/muc-chu-quan.ts` (mục *Quản lý hôm nay* sau *Tổng quan*), `chu-quan.test.tsx` (số mục điều hướng), dòng §1 · §2
của route ở `docs/product/4-fe/01-khung-fe.md`. Dùng lại hook Tổng quan · Tổng kết kỳ · Nhân viên · Giao việc cùng khoá và
form tick của Nhân viên. *Route chỉ chủ quán* do `KhungTheoVai` của layout chủ quán (ca ở `chu-quan.test.tsx`), không ca
riêng. Khác bản thiết kế có lý do ở dòng §2. **Chưa làm:** chụp 390 px sáng/tối (để QLN-16, cần backend chạy).

<a id="qln-11"></a>
### QLN-11 — Gửi giờ đến (chủ quán) và nút xác nhận (người làm)

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** QLN-02, QLN-10.
**Làm** ngăn *Gửi giờ đến*, trạng thái *đã gửi · đã xác nhận* trên `TheNguoi`, nút *Nhắc lại* (chủ quán tự bấm, gửi lại tin);
thông báo mỗi giờ theo ADR của QLN-02. Ở `HopTin` của người làm: tin giờ đến có nút *Xác nhận*. Sửa dòng §2 của route và
dòng `HopTin` ở §4.
**Acceptance** test: gửi một lần một lời gọi; xác nhận đọc lại hai phía; người làm không thấy tin của người khác; gate xanh.
**Nhận việc** 2026-12-15 — Claude Code tự làm (chủ repo: *"làm tiếp"*), nhánh `QLN-11`, worktree `../lean_wt/QLN-11`, gốc
`3a1aee6`; chưa có người duyệt độc lập. Chủ quán: `gio-den.tsx` (`HopGuiGioDen`, `TrangThaiGioDen` trên thẻ người kèm *Nhắc
lại*, `BaoGioDen` báo khi `reminder_count` tăng, số đã báo nhớ ở `localStorage`), dữ liệu ở `du-lieu-hom-nay.ts`. Người làm:
`GioDenCuaToi` trong `HopTin`, dữ liệu ở `du-lieu-hop-tin.ts`. **Suy ra của phiên, không phải lời:** tin giờ đến của ngày bán
kéo mỗi 5 phút để thông báo mỗi giờ đến được khi trang để yên (ADR-160 chỉ nói *nhịp sẵn có*, trang này không có); thông báo
chỉ hiện trên trang *Quản lý hôm nay*; ngăn gửi không khoá người đã báo nghỉ. Acceptance → bằng chứng:
gửi một lần một lời gọi → `hom-nay.test.tsx` *Nhắc lại: bấm hai lần chỉ một lời gọi…*, *Gửi giờ đến: … mỗi người một lời gọi,
bấm lặp không gửi thêm…*, *mất phản hồi: … Gửi lại dùng đúng dấu cũ…*; xác nhận đọc lại hai phía → `hop-tin.test.tsx` *bấm
Xác nhận hai lần chỉ một lời gọi, rồi đọc lại…* (invalidate `arrival-notices` gồm cả khoá ngày của chủ quán) và
`hom-nay.test.tsx` *TheNguoi đọc tin giờ đến…*; người làm không thấy tin người khác → chỉ đọc `/arrival-notices/mine`, không
nhận người từ query (cùng ca, backend lọc theo phiên — `TestI050_*` của QLN-02). **Chưa làm:** chụp 390 px sáng/tối (QLN-16).

<a id="qln-12"></a>
### QLN-12 — Thời tiết ngày mai và dải thời tiết ở Việc giao

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** QLN-03, QLN-10.
**Làm** khối `ThoiTietNgayMai` ở pha *Cuối buổi*; dải *Hôm nay: …* đầu khối *Việc giao* đọc thời tiết của ngày bán hiện tại.
**Acceptance** test: tick nhiều ô lưu đúng tập; dải hiện đúng điều đã tick hôm qua cho hôm nay; gate xanh.
**Nhận việc** 2026-12-15 — Claude Code tự làm, cùng nhánh và worktree với QLN-03, commit sau nó. `thoi-tiet.tsx`
(`ThoiTietNgayMai`, `ThoiTietHomNay`), dữ liệu ở `du-lieu-hom-nay.ts`. **Khác bản thiết kế, có lý do:** năm ô là ô tick nhiều,
không phải nút chọn một (lời quán §8.12 lượt ba thắng mẫu); chưa có câu nhắc gắn kiểu trời (chờ QLN-04). Acceptance → bằng
chứng (`hom-nay.test.tsx`, khối *QLN-12 — thời tiết*): tick nhiều ô lưu đúng tập → *tick nhiều ô và ghi thêm: bấm Lưu hai
lần chỉ một PUT…* và *form hiện đúng điều đã ghi cho mai…*; dải hôm nay → *dải Hôm nay đầu Việc giao hiện điều đã tick hôm
qua…*. **Chưa làm:** chụp 390 px sáng/tối (QLN-16).

<a id="qln-13"></a>
### QLN-13 — Nhắc nhanh và Ghi nhanh

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** QLN-04, QLN-05, QLN-10.
**Làm** khối `NhacNhanh` (danh sách, *Sửa danh sách*, bấm gửi) và `GhiNhanh` (chữ; ghi âm chỉ khi QLN-08 xong).
**Acceptance** test: bấm một câu gửi một lần; ghi chú chưa xong hiện lại ở *Cuối buổi*; gate xanh.
**Nhận việc** 2026-12-16 — Claude Code tự làm (chủ repo: *"làm tiếp QLN-13"*; Codex hết hạn mức), nhánh `QLN-13`, worktree
`../lean_wt/QLN-13`, gốc `P4A-01` ở `2944051`. `nhac-nhanh.tsx` (`NhacNhanh`, cuối khối Việc giao: chip gửi, chế độ *Sửa
danh sách*), `ghi-nhanh.tsx` (`GhiNhanh`, `GhiNhanhCuoiBuoi`), hook ở `du-lieu-hom-nay.ts`; thêm khối *Ghi nhanh* và *Cuối buổi*
vào bảng thứ tự theo pha; *Cần làm bây giờ* ở pha Cuối buổi có dòng *N ghi nhanh chưa xong* trỏ `#s-cuoi`. Acceptance → bằng
chứng (`hom-nay.test.tsx`, khối *QLN-13*): bấm một câu gửi một lần → *bấm một câu gửi một lần: hai lần bấm nhanh chỉ một lời
gọi có dấu…*; ghi chú chưa xong hiện lại ở *Cuối buổi* → *ghi chú chưa xong hiện lại ở Cuối buổi, ghi chú đã xong thì không…*;
thêm sáu ca (mất phản hồi giữ dấu cho *Gửi lại*, *Sửa danh sách*, Lưu ghi chú một lời gọi, tick xong ở Cuối buổi, lỗi
`quick_note_not_found`, pha khác không nhắc). **Khác bản thiết kế, có lý do:** ghi ở dòng §2 `/chu-quan/hom-nay`. **Suy ra
của phiên:** bấm một câu là gửi ngay, không hỏi lại (theo bản thiết kế); câu nhắc gắn kiểu trời mà QLN-12 để lại chưa làm vì
lời chưa nói câu nào đi với trời nào. **Chưa làm:** chụp 390 px sáng/tối (QLN-16).

<a id="qln-14"></a>
### QLN-14 — Cuối buổi: thứ tự đóng ngày và tiền công

**Mức** L1 (FE; tiền nằm ở QLN-06). **Ai** Codex, Claude duyệt. **Chờ** QLN-06, QLN-10.
**Làm** khối `CuoiBuoi`: các bước đóng ngày dẫn tới màn làm, dấu *xong* lấy từ số backend; `TraLuong`: người trả theo ngày
điền mỗi cuối buổi, người trả theo tháng hiện ô điền **số của tuần** vào thứ Bảy (ngày bán theo backend). Chỉ hiện số đã ghi,
không cộng.
**Acceptance** test: điền số gửi đúng kỳ; người trả tháng không có ô vào ngày khác thứ Bảy; người không phải chủ quán không
thấy phần tiền công; gate xanh.
**Nhận việc** 2026-12-17 — Claude Code tự làm (chủ repo: *"hãy làm những việc còn lại bạn comit"*; Codex và Gemini hết hạn
mức), nhánh `QLN-14`, worktree `../lean_wt/QLN-14`, gốc nhánh `QLN-06` ở `9c433878`. `cuoi-buoi.tsx` (`ThuTuDongNgay`: chín
bước, dấu xong chỉ ở bước có số backend; `TraLuong`: ô điền theo nhịp, chọn nhịp cho người chưa có, sửa · bỏ có lý do), hook
`useSoTienCong` (khoá `["wage-book", ngày, ngày]`) và `useSuaTienCong` ở `du-lieu-hom-nay.ts`; dòng §2 của route sửa cùng
bước. Acceptance → bằng chứng (`hom-nay.test.tsx`, khối *QLN-14*): điền số gửi đúng kỳ → *thứ Bảy: điền số gửi đúng kỳ…*;
người trả tháng không có ô ngày khác thứ Bảy → *người trả tháng không có ô vào ngày khác thứ Bảy…*; người không phải chủ quán
không thấy → *người không phải chủ quán không thấy phần tiền công…*; thêm ca sửa, bỏ, số sai · trùng kỳ · bấm lặp, mất phản
hồi, chọn nhịp, dấu xong của các bước. **Chưa làm:** chụp 390 px sáng/tối (QLN-16). Người duyệt: chưa có người duyệt độc lập.

<a id="qln-15"></a>
### QLN-15 — Nhịp ngày

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** QLN-07, QLN-10.
**Làm** khối `NhipNgay`: cột đơn mỗi nửa giờ, *Đông nhất*, *Vắng từ*, *Nhận ship* (giờ nhận ship §1), *Việc lúc vắng* theo
ADR của QLN-07; bảng chữ thay thế cho người đọc màn hình.
**Acceptance** test: số cột đúng số backend; chữ *Đông nhất* · *Vắng từ* đúng luật ADR; gate xanh.
**Nhận việc** 2026-12-17 — Claude Code tự làm (chủ repo: *"tiếp tục làm các task trên"*), nhánh `QLN-15`, worktree
`../lean_wt/QLN-15`, gốc `P4A-01` ở `6b20b6c`. `nhip-ngay.tsx` (`NhipNgayKhoi`: mười cột, dải *Nhận ship* theo
`SHOP_DELIVERY_HOURS`, dải *Việc lúc vắng* từ `quiet_from`, câu *Đông nhất* · *Vắng từ*, bảng chữ thay thế), hook
`useNhipNgay` (khoá `["day-rhythm", ngày]`), khối thêm vào bảng thứ tự theo `ORDER` của bản thiết kế; dòng §2 của route sửa
cùng bước. Acceptance → bằng chứng (`hom-nay.test.tsx`, khối *QLN-15*): số cột đúng số backend → *bảng chữ thay thế: mười hàng
đúng giờ và số trung bình backend…*; chữ *Đông nhất* · *Vắng từ* lấy đúng mốc backend → *chữ Đông nhất · Vắng từ lấy đúng mốc
backend…*, *không có Vắng từ thì không nói Vắng từ…*; thêm ca chưa có ngày có bán, ca đọc lỗi, ca đọc đúng `sale_date`; thứ tự
khối ba pha ở khối *QLN-10*. **Chưa làm:** chụp 390 px sáng/tối (QLN-16). Người duyệt: chưa có người duyệt độc lập.

<a id="qln-16"></a>
### QLN-16 — Nghiệm thu: so trang thật với bản thiết kế

**Mức** L1. **Ai** Claude. **Chờ** QLN-10…QLN-15.
**Làm** chụp trang thật và bản thiết kế ở 390 px, sáng và tối, ba pha (Playwright, skill `ui-ux-dien-thoai`); mỗi khối giống
hoặc có lý do ở dòng §2; checklist U1–U9 của skill `fe-nhat-quan`.
**Acceptance** ảnh cặp đôi mỗi pha; danh sách khác biệt rỗng hoặc mỗi dòng có lý do.
**Nhận việc** 2026-12-17 — Claude Code tự làm (chủ repo: *"hãy làm những việc còn lại bạn comit"*), nhánh `QLN-16`, worktree
`../lean_wt/QLN-16`, gốc `P4A-01` ở `48a28f4c`. Trang thật chạy `next dev`, Playwright giả mọi cửa `/api` theo pha (đặt
`read_at`), 390 × 844, sáng (`giao-dien=sang`) và tối; mười hai ảnh (trang thật `that-*`, bản thiết kế `mau-*`), số đo
`do.json` và script `chup.js` ở `../lean_wt/_claude_logs/QLN-16/`. **Số đo:** cả sáu ảnh trang thật `scrollWidth` = 390,
không `pageerror`, không cửa nào chưa giả, thứ tự khối đúng bảng `ORDER` ở ba pha. **Sửa trong bước này:** ô *Ghi thêm* của
thời tiết cao 32 px → `min-h-11`; nhãn bấm của ô tick ghi nhanh cao 40 px → `min-h-11` (đo lại: 44 px). Ô tick thời tiết 16
px nhưng nhãn bọc 44 × 114 px — đạt. **Mắt người:** chữ, nhãn *Đã xong · Chưa xong*, ô tiền công đọc rõ cả sáng lẫn tối.

**Khác bản thiết kế, có lý do** (lý do ở dòng §2 của route): bỏ *Xin tạm ứng*; *Bố trí trạm* chỉ câu luật, không thẻ tên;
nhắc nhanh dạng danh sách sửa thay chip ×; thời tiết tick nhiều; *Cuối buổi* bỏ ghi chú *lấy từ két*; bốn bước đóng ngày
không dấu; ghi âm chờ QLN-08; khung chủ quán dùng `ThanhDieuHuong` ở đầu thay thanh tab đáy (dòng layout §1); khối *Lời đã
có* chỉ có ở bản thử. **Khác bản thiết kế, chưa có lý do → QLN-17:** (1) bốn ô số đầu trang (*Đã xác nhận giờ đến* ·
*Nguyên liệu cần để ý* · *Việc giao hôm nay* · *Thời tiết hôm nay*); (2) dải chip nhảy tới khối kèm số việc; (3) dòng
*Cần làm bây giờ* có biểu tượng và dòng phụ, gồm dòng *chưa xác nhận giờ đến* và dòng thời tiết; (4) đầu trang ghi thứ và
*bán 06:00–11:00*, nút gửi giờ đến ở đầu trang; (5) thẻ người làm có ba bước *Đã gửi · Đã xác nhận · Có đi làm* và ô tick
trong thẻ; (6) việc giao có ô tick ngay trên trang và chia nhóm theo lúc (*Trước giờ mở*, *Lúc vắng · sau 09:30*); (7)
nguyên liệu ba tab và thanh *đủ mấy ngày* kèm nhãn *Dưới 1 ngày · Dưới 2 ngày · Đủ*; (8) hiệu quả có thẻ từng người. Người
duyệt: chưa có người duyệt độc lập.

<a id="qln-17"></a>
### QLN-17 — Phần bản thiết kế trang thật chưa có (từ nghiệm thu QLN-16)

**Mức** L1 (FE; mục nào cần số backend chưa có thì tách bước BE riêng). **Ai** chưa giao — chủ repo chọn mục nào làm.
**Chờ** QLN-16. **Làm** tám mục *Khác bản thiết kế, chưa có lý do* ở QLN-16: mỗi mục hoặc dựng theo bản thiết kế, hoặc chủ
repo nói bỏ và lý do vào dòng §2 của route. Mục (7) *đủ mấy ngày* chỉ dùng số backend (`usage_estimate.days_left`), ngưỡng
*Dưới 1 · Dưới 2 ngày* chưa có owner — hỏi trước khi bày. **Acceptance** mỗi mục có test hoặc dòng lý do; ảnh 390 px sáng/tối
chụp lại; gate xanh.
**Nhận việc** 2026-12-20 — Claude Code tự làm (chủ repo xem trang so sánh `docs/product/4-fe/thiet_ke/styke/quan-ly-ngay-so-sanh-qln17.html`
rồi trả lời *"hãy làm đúng như thiết kế"* — cả tám mục; câu ấy cũng là lời cho ngưỡng mục (7): dưới 1 ngày · dưới 2 ngày · đủ như
bản thiết kế), nhánh `QLN-17`, worktree `../lean_wt/QLN-17`, gốc `P4A-01`. Chỉ đổi `fe/` và tài liệu: mọi cửa đã có
(`POST /assigned-tasks/{id}/marks`, `/staff-reviews` kỳ `day`), không đổi hợp đồng hay lược đồ. Người duyệt: chưa có người duyệt
độc lập. Cách đọc và chỗ khác bản thiết kế ghi ở dòng §2 của route (`docs/product/4-fe/01-khung-fe.md`).

| Acceptance (viết trước khi làm) | Bằng chứng |
|---|---|
| (1) Bốn ô số đầu trang, mỗi ô dẫn tới khối của nó, số chỉ đếm dòng đã đọc | test *(1) bốn ô số đầu trang…* |
| (2) Dải chip tám khối, chip *Bây giờ* mang số dòng cần làm | test *(2) dải chip nhảy tới tám khối…* |
| (3) *Cần làm bây giờ* có biểu tượng, dòng phụ, nút; thêm dòng chưa xác nhận giờ đến, nguyên liệu dưới 1 ngày, thời tiết hôm nay | test *(3) Cần làm bây giờ…* |
| (4) Đầu trang ghi thứ và giờ bán; nút biểu tượng mở ngăn Gửi giờ đến | test *(4) đầu trang ghi thứ và giờ bán…* |
| (5) Thẻ người: giờ hẹn, ba bước, *Nhắc lại* và ô *Có đi làm* trong thẻ | test *(5) thẻ người làm…*; QLN-11 *TheNguoi đọc tin giờ đến…*, QLN-10 *tick có đi làm…* sửa theo thẻ |
| (6) Việc giao tick tại chỗ, một lời ghi rồi đọc lại; chia nhóm theo lúc | test *(6) việc giao chia nhóm…* |
| (7) Nguyên liệu ba tab, mặc định theo pha, nhãn *đủ mấy ngày* theo ngưỡng | test *(7) nguyên liệu ba tab…* |
| (8) Hiệu quả thẻ từng người, ba số, đánh giá hôm nay chọn · đổi · bỏ | test *(8) hiệu quả…* |
| Ảnh 390 px sáng/tối ba pha; gate xanh | `../lean_wt/_claude_logs/QLN-17/` (sáu ảnh, `do.json`: `scrollWidth` 390, không `pageerror`); `./scripts/gate.sh` |

Sửa trong lúc nghiệm thu: nút đánh giá đang chọn gần như mất chữ ở chế độ tối (kiểu `outline` có nền riêng cho tối đè màu
chọn) — thêm lớp `dark:aria-pressed:*`, chụp lại thấy rõ.

[html]: ../../docs/product/4-fe/thiet_ke/styke/quan-ly-ngay-ui-ux-pro-max.html
[tq]: ../../docs/product/4-fe/thiet_ke/styke/tong-quan-ui-ux-pro-max.html
[khung]: ../../docs/product/4-fe/01-khung-fe.md
[api]: ../../docs/product/3-be/openapi.yaml
[f812]: ../../master_plan/shop-facts.md
