<a id="top"></a>
# Sổ mô tả — trang Tổng quan `/chu-quan` theo bản thử ui-ux-pro-max (`TQG-01`…`TQG-10`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ; sổ này không giữ trạng thái. Mở **2026-12-15 bởi T-492**.
Lane **TQG** (*Tổng quan — giao diện*). Mỗi entry là mô tả để giao bước, không phải lời cho phép làm ngay; **Nhận việc**
để trống tới lúc nhận.

**Lời chủ repo 2026-12-15:** *"tiếp tục làm các task trong backlog trên tôi chưa thấy thay đổi về fe"* (nói về
[backlog_TQ.md](../backlog_TQ.md)). Claude trả lời: TQ-01…TQ-14 đã xong và đã commit, khối *Tổng kết theo kỳ* chạy thật ở cuối
`/chu-quan`; riêng [bản thiết kế][html] ngày 2026-12-09 chưa có bước nào đưa vào `fe/`. Chủ repo chọn *"Lập backlog theo
thiết kế mới"*, rồi trả lời bốn câu cùng ngày:

1. **Màu và thanh tab đáy — giống Vận hành:** chép **bố cục, cỡ, hình khối, chữ**; màu quy về token ADR-152 (trung tính +
   `--brand` + `--destructive`), không thêm xanh dương của bản thiết kế; **không** làm thanh tab đáy, giữ `ThanhDieuHuong`
   trên (cùng lời đợt 2 của [backlog-van-hanh.md](backlog-van-hanh.md#dot-2)).
2. **Cần chú ý — dải gọn, giữ link:** một dải cảnh báo có đếm số, mỗi dòng một câu ngắn **vẫn là link** tới đúng chỗ xử lý
   (T-408); giữ cả hai nhóm *Lúc này* và *Kỳ*.
3. **Tóm tắt kỳ — ba ô số thay câu:** *Tiền bán* kèm % so kỳ trước, *Người làm* kèm ngày công, *Chưa đối soát* (số ngày)
   thay bốn câu của TQ-12; tiền ghi **đủ đồng** (FE không chia số tiền, 01-khung-fe §6 *Số tiền*); câu *Kỳ này chưa có đơn
   nào* vẫn hiện khi kỳ trống.
4. **Số backend chưa trả — bỏ:** tổng số bàn (*7 / 12 bàn*), bàn của từng món (*Bàn 5*), giờ chờ (*chờ > 10 phút*) không
   làm; chỉ bày số đang có, lý do lệch ghi ở dòng §2 của route. Muốn thêm sau thì mở task riêng.

Cách đọc của Claude, chưa phải lời (F-004):

1. **Không đổi hợp đồng, backend, migration.** Mọi bước là L1 FE chỉ bày; số tiền, số đếm, phần trăm đổi đều là số
   `GET /owner-overview` và `GET /owner-period-summary` đang trả, hoặc phép có sẵn (`phan-tram-doi.ts` của TQ-10).
2. **Không bỏ chức năng đang có** dù bản thiết kế không vẽ: nút *Đặt số ngày muốn đủ* (TQ-07/TQ-11), bảng *Số người từng
   ngày* (TQ-14), danh sách ngày chưa đối soát, link *Xem sổ ngày này*, đối soát tiền tạm tính ≠ doanh thu (ADR-086).
3. **Nhóm kênh giữ bốn nhóm** của TQ-04 (*Tại bàn* gộp hai kênh + ba kênh mang đi), không theo năm nhãn minh hoạ của bản
   thiết kế. Nhãn *Số bánh tối thiểu* giữ (bản thiết kế viết *suất*).
4. **Nhãn *công thức chờ chốt*** ở khối Hiệu quả không chép: công thức đã chốt ở ADR-149 (TQ-06).
5. **Thanh so sánh giữa các kênh** chỉ là bề rộng vẽ từ hai số backend; nếu `check-fe-rules` coi đó là phép trên tiền thì
   bỏ thanh, ghi lý do ở dòng §2 — không lách gate.
6. **Thẻ lối vào *Quản lý hôm nay*** (`LoiVaoQuanLyNgay`) thuộc **QLN-10** ([backlog-quan-ly-ngay.md](../backlog-quan-ly-ngay.md#qln-10)),
   không làm ở lane này; bước nào của TQG chạy trước QLN-10 thì để chỗ trống đúng vị trí, không vẽ thẻ chết.
7. Danh sách nào chuyển từ bảng sang dòng thì theo skill `ui-ux-dien-thoai` (bảng → danh sách); nút chuyển dạng *Thẻ · Danh
   sách · Gọn* chỉ thêm nếu `fe-nhat-quan` cho, không tự thêm.

**Chung cho mọi bước.** Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, đọc entry trước khi nhận. Mọi bước chạm `fe/` nạp skill
`fe-nhat-quan` và `ui-ux-dien-thoai`, mở [bản thiết kế][html] ở 390 px cạnh trang thật, bật *Hiện tên các khối* để gọi đúng
tên khối (`data-component`). Đăng nhập `chu@quan.test` ([tai-khoan-dev.md](../../docs/command/tai-khoan-dev.md)); kỳ *Hôm nay*
trống đơn thì chụp thêm *Tháng này* hoặc dữ liệu `make seed-thu`. Các bước cùng chạm `fe/src/app/chu-quan/_components/` nên
Claude giao **tuần tự**, một worktree một bước. Bước nào đổi hành vi thì sửa dòng §2 của `/chu-quan` ở
[01-khung-fe.md][khung] **cùng** bước. Test cũ của TQ-09…TQ-14 và T-408 phải vẫn xanh; câu kiểm nào đổi vì lời 2026-12-15 thì
ghi rõ trong *Nhận việc*.

## Bảng đối chiếu

Đối chiếu ngày **2026-12-15** trên cây chính (nhánh `P4A-01`, nền `80aee7f`), ảnh trang thật 390 px và 1440 px chụp cùng
ngày (ngoài repo), [hợp đồng][api] `0.105.0`.

| Khối của bản thiết kế (`data-component`) | Trang thật hôm nay | Bước |
|---|---|---|
| `DauTrang` — *Tổng quan*, *Đọc lúc … · giờ Việt Nam*, nút *Đọc lại* | `h1` trơn; giờ đọc nằm ở dòng *Lúc này*; không có nút đọc lại | TQG-01 |
| `LoiVaoQuanLyNgay` | chưa có (route chưa có) | QLN-10, không ở lane này |
| `DaiCanDeY` — dải gọn *N việc cần để ý* | `CanChuY`: mảng sáu thẻ, mỗi thẻ có link, chiếm gần hết màn đầu | TQG-02 |
| `TheSo` ×4 lưới 2×2 — *Bàn đang phục vụ* (thẻ nhấn), *Tiền bán tạm tính*, *Tiến độ bán* (thanh), *Người đang làm* (nhãn *Thiếu*) | bốn thẻ chồng dọc, rộng cả màn | TQG-03 |
| `BangDuLieu` — *Đã ra · tại quán*, *Còn thiếu · tại quán*, *Giao hàng trực tuyến*, gập được, có đếm | hai thẻ *Đã ra*, *Còn thiếu*, mỗi thẻ chia hai nhóm, mở sẵn | TQG-04 |
| `NguyenLieuCanDeY` — *Còn thiếu gì*, gập, nhãn *N dưới mức*, mỗi dòng số còn và nhãn | thẻ *Còn thiếu gì* | TQG-05 |
| `FormToiThieu` — hai ô kèm câu gợi ý | có, không câu gợi ý | TQG-05 |
| `BoChonKy` — nút ba đoạn liền + dòng *Thứ Năm 17/12/2026 · so với 16/12* | ba nút rời + *Kỳ: … · N ngày* và *Kỳ trước: …* hai dòng | TQG-06 |
| `TomTatKy` — ba ô số | bốn câu chữ (TQ-12) | TQG-06 |
| `DoanhThuKy` — một thẻ: *Sau hoàn · N đơn*, kênh có thanh so sánh, *Món bán chạy* ở trong | bốn thẻ rời: Doanh thu, Theo kênh, Đối soát, Món bán chạy | TQG-07 |
| `NguyenLieuDaDung` — danh sách gập *nhập / dùng* | bảng sáu cột, cuộn ngang ở 390 px | TQG-08 |
| `CanMuaThem` — danh sách gập mở sẵn, nhãn *chờ quyết*, dòng: tên · *còn ~N ngày* · lượng · ≈ tiền | thẻ, mỗi thứ nhiều dòng chữ + nút *Đặt số ngày muốn đủ* | TQG-08 |
| `NguoiLamTrongKy` — danh sách gập, *N người*, dòng: tên · vai · *N công* | khối Người làm + bảng *Số người từng ngày* | TQG-09 |
| `HieuQuaCongViec` — hai dòng số | có | TQG-09 |
| `DeXuatCaiThien` — dòng có mã `R1`…, link *Xem số căn cứ* | có | TQG-09 |
| `ThanhDieuHuong` tab đáy | không làm (lời 1) | — |
| Màu xanh dương · cam của bản thiết kế | không chép, quy về token (lời 1) | mọi bước |
| Cả trang 390 px sáng/tối, 1440 px | — | TQG-10 |

## Thứ tự

`TQG-01` → `TQG-02` → `TQG-03` → `TQG-04` → `TQG-05` → `TQG-06` → `TQG-07` → `TQG-08` → `TQG-09` → `TQG-10`. Phần
*Lúc này* (01–05) và phần *Kỳ* (06–09) khác file nhưng cùng chạm `tong-quan.tsx` và test chung, nên vẫn tuần tự.

## Các bước

<a id="tqg-01"></a>
### TQG-01 — Đầu trang có giờ đọc và nút *Đọc lại*

**Mức** L1. **Ai** Codex làm, Claude duyệt.
**Làm** `DauTrang` ở đầu `TrangTongQuan` (`fe/src/app/chu-quan/_components/tong-quan.tsx`): tiêu đề *Tổng quan*, dòng
*Đọc lúc {giờ} · {ngày bán} · giờ Việt Nam* lấy `read_at` và `sale_date` của `GET /owner-overview`, nút biểu tượng *Đọc lại số
liệu* (≥ 44 px, `aria-label`) gọi đọc lại cả `owner-overview` và `owner-period-summary` của kỳ đang xem. Dòng *Ngày bán · Đọc
lúc* ở đầu *Lúc này* bỏ (dời lên), chữ phụ *không cộng vào kỳ* thêm cạnh tiêu đề *Lúc này*.
**Acceptance** ca test mới: bấm *Đọc lại* gọi lại hai cửa; dòng giờ đọc hiện đúng múi giờ quán; `scrollWidth` 390.
**Nhận việc**
2026-12-15: thực hiện Codex (`codex exec -m gpt-6-luna`; `gpt-6-sol` và `gpt-6-astra` bị tài khoản từ chối), worktree
`../lean_wt/TQG-01` nhánh `codex/TQG-01`; duyệt Claude, đọc diff thật và chạy lại gate. `DauTrang` trong `tong-quan.tsx`; nút
chỉ invalidate `["owner-overview"]` (exact) và tiền tố `["owner-period-summary"]`, khoá `useRef` chặn bấm lặp; dòng mốc đọc
rời khỏi *Lúc này*, thêm chữ phụ *không cộng vào kỳ*; dòng §2 `/chu-quan` ghi hành vi mới. Ba ca test trong
`tong-quan.test.tsx` (đầu trang, không bịa giờ khi chưa có dữ liệu, bấm hai lần chỉ một lượt đọc thêm).

<a id="tqg-02"></a>
### TQG-02 — Cần chú ý thành một dải gọn, giữ link

**Mức** L1. **Ai** Codex làm, Claude duyệt.
**Làm** `CanChuY` (`can-chu-y.tsx`) thành `DaiCanDeY`: một khối `role="status"` nền `--destructive` nhạt, biểu tượng cảnh báo,
tiêu đề *{N} việc cần để ý* (N = số mục backend báo), dưới là danh sách gạch đầu dòng, mỗi dòng **một câu ngắn là link** tới
đúng chỗ như T-408 (link thứ hai của mục nào có thì vẫn có). Hai nhóm *Lúc này* · *Kỳ {tên kỳ}* giữ, nhãn nhóm nhỏ. Không có
mục nào thì không vẽ dải.
**Acceptance** test T-408 về link và neo vẫn xanh (câu kiểm về số thẻ đổi theo lời 2 thì ghi lại); ở 390 px dải với sáu mục
cao không quá một màn đầu.
**Nhận việc**
2026-12-16: thực hiện Codex (`codex exec -m gpt-6-luna`), worktree `../lean_wt/TQG-02` nhánh `codex/TQG-02`; duyệt Claude, hai
vòng. Vòng 1 Claude trả ba điểm: tiêu đề *0 việc cần để ý* khi đang đọc hay chỉ có lỗi (nay là *Cần chú ý*), `<li>` flex nên
không hiện dấu đầu dòng (nay có chấm `aria-hidden`), dòng §2 xoá mất câu còn đúng về các khối *Lúc này* có nhãn *Cần chú ý*
(đã khôi phục). `CanChuY` thành dải nền `destructive` nhạt, logic `mucLucNay` · `mucKy` giữ nguyên; ca T-408 rỗng đổi từ câu
*Chưa có gì cần chú ý* sang không vẽ vùng, thêm ca hai nguồn và ca một nguồn lỗi.
Ảnh 390 px lộ lỗi test không bắt: câu dài làm `flex-wrap` đẩy câu xuống, để chấm đứng một mình; Claude tự sửa (mỗi dòng lưới hai
cột, link `items-start py-3 leading-5` giữ `min-h-11`). Đo lại sáng/tối: dải 518 px (trước ~760 px), link thấp nhất 44 px,
`scrollWidth` 390.

<a id="tqg-03"></a>
### TQG-03 — Bốn thẻ số lưới 2×2

**Mức** L1. **Ai** Codex làm, Claude duyệt.
**Làm** bốn thẻ `TheSo` ở *Lúc này*, lưới hai cột cả ở 390 px: *Khách đang được phục vụ* (thẻ nhấn `--brand`, chỉ số
`serving_guests.quantity`, **không** *“/ 12 bàn”* — lời 4), *Tiền bán tạm tính* (kèm *chưa đối soát*), *Tiến độ bán* (thanh
vẽ từ `served_banh` / `minimum_banh`, chữ giữ hai số backend; chưa có số tối thiểu thì câu lý do như hôm nay), *Người đang làm*
(nhãn *Thiếu N người* khi `shortages.workers` báo thiếu). Số lớn chữ đậm, chữ phụ nhỏ như bản thiết kế.
**Acceptance** test hiện có của bốn mục xanh; ca mới: lưới hai cột ở 390 px, không thẻ nào tràn; trạng thái *unavailable*
hiện câu lý do trong thẻ.
**Nhận việc**
2026-12-16: thực hiện Codex (`codex exec -m gpt-6-luna`), worktree `../lean_wt/TQG-03` nhánh `codex/TQG-03`; duyệt Claude, đọc
diff thật và chạy lại gate. `TheSo` cục bộ trong `tong-quan.tsx`, lưới `grid-cols-2` (bốn cột từ `lg`), thứ tự theo bản thiết
kế; `So` xuống `text-xl tabular-nums`; neo `tienDo` · `nguoiDangLam` và nhãn *Cần chú ý* giữ. Năm ca test mới trong
`tong-quan.test.tsx`. Claude sửa thêm hai điểm: gỡ chữ phụ *Phiên bàn chưa đóng* Codex tự đặt dưới thẻ khách (chữ mới không
có owner), và đổi hai câu kiểm TQ-09 ở `tong-ket-ky.test.tsx` từ câu lặp *4 bàn đang phục vụ* (lời phiếu bỏ) sang *4 bàn*.
Ảnh 390 px sáng/tối: thẻ rộng 189 px, không chữ nào tràn, `scrollWidth` 390; dữ liệu dev hôm nay để tiến độ và người ở trạng
thái *unavailable*, nên thanh tiến độ và nhãn *Thiếu N người* chỉ có bằng chứng từ test.

<a id="tqg-04"></a>
### TQG-04 — Đã ra · Còn thiếu thành danh sách gập có đếm

**Mức** L1. **Ai** Codex làm, Claude duyệt.
**Làm** `CacPhan` thành ba `BangDuLieu` dạng `<details>`: *Đã ra · tại quán* (mở sẵn), *Còn thiếu · tại quán*, *Giao hàng
trực tuyến* — mỗi cái có biểu tượng, số món ở phải tiêu đề (cộng `quantity` các dòng là đếm hiển thị, không phải tiền), dòng
*{tên} × {số}*; nhóm trống ghi *trống* và câu *Chưa có …*. Không *Bàn N*, không *chờ > 10 phút* (lời 4).
**Acceptance** ca mới: ba khối gập/mở bằng bàn phím, đếm đúng; test cũ của phần đã ra / còn thiếu xanh.
**Nhận việc**
2026-12-16: thực hiện Codex (`codex exec -m gpt-6-luna`), worktree `../lean_wt/TQG-04` nhánh `codex/TQG-04`; duyệt Claude.
`CacPhan` thay bằng `DanhSachPhanTaiQuan` ×2 và `DanhSachGiaoHang` (hai nhóm *Đã ra* · *Còn thiếu* online) trong
`tong-quan.tsx`; đếm `{N} món` cộng `quantity` (đếm hiển thị), tổng 0 ghi *trống* kèm câu rỗng; khối có phần còn thiếu mở sẵn
và mang *Cần chú ý*; neo `ln-con-thieu` ở khối tại quán, chỉ sang khối giao hàng khi chỉ online còn thiếu. Vòng 1 Codex dừng vì
phiếu bảo dùng `@testing-library/user-event` mà repo không có (lỗi phiếu, không thêm dependency); vòng 2 đổi sang
`fireEvent.click`, bỏ câu kiểm phím Enter (jsdom không giả lập, `<details>` gốc có sẵn) — Codex hết hạn mức (tới 2027-01-10)
ngay sau khi sửa xong, chưa kịp báo cáo; Claude chạy kiểm. Claude sửa thêm: khối không dòng nào thì không vẽ danh sách rỗng
(dòng `× 0` vẫn hiện chữ phụ như cũ), ba khối gắn `theSatMep` cho sát mép ở 390 px như các thẻ khác. Ảnh 390 px sáng/tối:
summary cao 44 px, `scrollWidth` 390; dữ liệu dev hôm nay cả ba khối *trống*, nên đếm và neo chỉ có bằng chứng từ test.

<a id="tqg-05"></a>
### TQG-05 — *Còn thiếu gì* gập có nhãn; ô số tối thiểu có câu gợi ý

**Mức** L1. **Ai** Codex làm, Claude duyệt.
**Làm** khối *Còn thiếu gì* thành `NguyenLieuCanDeY` gập: nhãn *{N} cần kiểm tra* (N = thứ có `check_reminder`), mỗi dòng tên
· số còn · nhãn *cần kiểm tra* / *đủ*, món hết hàng và thiếu người giữ như hôm nay. `FormToiThieu` (`form-toi-thieu.tsx`) thêm
câu gợi ý dưới ô *Số người tối thiểu* nối bằng `aria-describedby`; nhãn *Số bánh tối thiểu* giữ.
**Acceptance** test `FormToiThieu` cũ xanh; ca mới: nhãn đếm đúng, link *Xem còn thiếu gì* của dải Cần chú ý vẫn tới đúng khối.
**Nhận việc**
2026-12-16: Claude tự thi công — Codex hết hạn mức tới 2027-01-10, chủ repo trả lời *"bạn hãy làm tiếp"* khi được hỏi; worktree
`../lean_wt/TQG-05` nhánh `codex/TQG-05`, chưa có người duyệt độc lập. `ConThieuGi` trong `tong-quan.tsx` cùng kiểu khối gập
của TQG-04: mở sẵn khi có cờ *Cần chú ý*, giữ neo `ln-con-thieu-gi`, đếm *{N} cần kiểm tra* chỉ khi N > 0. Lệch có chủ ý so
với entry: nhãn từng dòng giữ chữ *Nên kiểm tra* đang có (không đổi sang *cần kiểm tra*) và **không** thêm nhãn *đủ* —
`check_reminder` sai chỉ nghĩa là không nhắc, không phải đã đủ; thứ khác vẫn gom trong *Các thứ khác (N)*. `FormToiThieu`
thêm câu gợi ý của bản thiết kế *Dưới số này, thẻ Người đang làm báo thiếu.* (khớp `short = worker_count < minimum_workers`
của hợp đồng) bằng `FieldDescription`, nối `aria-describedby` cùng id lỗi. Ba ca test mới trong `tong-quan.test.tsx`; ảnh
390 px sáng/tối: summary 44 px, `scrollWidth` 390.

<a id="tqg-06"></a>
### TQG-06 — Bộ chọn kỳ ba đoạn liền và ba ô tóm tắt kỳ

**Mức** L1. **Ai** Codex làm, Claude duyệt.
**Làm** `BoChonKy` (`tong-ket-ky.tsx`) thành nút ba đoạn liền (`role="group"`, `aria-pressed`, ≥ 44 px), dưới là **một** dòng
kỳ: *{thứ} {ngày}* với kỳ một ngày, *{từ}–{đến} ({N} ngày)* với kỳ dài, nối *· so với {kỳ trước}*; *Xem sổ ngày này* giữ.
`TomTatKy` thay bốn câu bằng ba ô (lời 3): *Tiền bán* (đủ đồng) + % đổi dùng `phan-tram-doi.ts` có mũi tên và `aria-label`
*Tăng/Giảm …*, *Người làm* + *{N} ngày công*, *Chưa đối soát* + *ngày*. Kỳ trống vẫn câu *Kỳ này chưa có đơn nào*.
**Acceptance** test TQ-09 (URL `?ky=`) và TQ-12 xanh, câu kiểm bốn câu đổi theo lời 3; ca mới: ba ô, % đổi đúng dấu, kỳ trước
không doanh thu thì không %.
**Nhận việc**
2026-12-16: Claude tự thi công (Codex hết hạn mức tới 2027-01-10, chủ repo *"bạn hãy làm tiếp"*), worktree `../lean_wt/TQG-06`
nhánh `codex/TQG-06`, chưa có người duyệt độc lập. `BoChonKy` thôi dùng `BoChonLocCham`, thành lưới ba nút `ghost` trên nền
`bg-muted` (nút chọn `bg-card`, tối thì `bg-primary`), giữ nhãn nhóm *Chọn kỳ tổng kết* và `aria-pressed`. `dongKy` ghép một
dòng: kỳ một ngày *Thứ Tư 16/12/2026 · so với 15/12/2026*, kỳ dài *01/12/2026 – 16/12/2026 (16 ngày) · so với …*; thứ đọc từ
chuỗi `SaleDate` theo UTC. Lệch nhỏ so với bản thiết kế: kỳ trước ghi đủ năm (*so với 15/12/2026*, bản thiết kế *16/12*) vì kỳ
tháng có thể khác năm. `TomTatKy` thành ba ô; số đơn rời khỏi tóm tắt (vẫn ở khối Doanh thu), câu *Doanh thu kỳ chưa chắc*
thành ô *Chưa đối soát* (danh sách ngày và câu ở khối Đối soát vẫn giữ). Tăng không tô màu vì ADR-152 chỉ có `--brand` và
`--destructive`. Test: câu kiểm *Kỳ: …* / *Kỳ trước: …* của TQ-09 đổi sang dòng mới (lời 3), ca bốn câu của TQ-12 thay bằng hai
ca ba ô (đúng dấu %, kỳ trước không doanh thu thì không %). Ảnh 390 px sáng/tối, kỳ ngày và tháng: nút 44 px, ô rộng 117 px;
lần đầu tiền *5.414.000 đ* bị tách chữ *đ* xuống dòng — sửa bằng khoảng trắng không ngắt và `text-sm`.

<a id="tqg-07"></a>
### TQG-07 — Doanh thu trong kỳ gom thành một thẻ

**Mức** L1. **Ai** Codex làm, Claude duyệt.
**Làm** `khoi-doanh-thu-ky.tsx`: một thẻ `DoanhThuKy` — *Doanh thu trong kỳ*, dòng *Sau hoàn · {N} đơn*, bốn nhóm kênh mỗi
dòng tên · số tiền · thanh so sánh (cách đọc 5), rồi *Món bán chạy* trong cùng thẻ. So kỳ trước từng kênh rút về một chữ phụ.
Danh sách ngày chưa đối soát giữ, ngay dưới ô *Chưa đối soát* hoặc trong thẻ, có nhãn *Cần chú ý* như hôm nay (cách đọc 2).
**Acceptance** test TQ-10 xanh (câu kiểm bố cục đổi thì ghi lại); `check-fe-rules` xanh.
**Nhận việc**
2026-12-16: Claude tự thi công (Codex hết hạn mức tới 2027-01-10, chủ repo *"bạn hãy làm tiếp"*), worktree `../lean_wt/TQG-07`
nhánh `codex/TQG-07`, chưa có người duyệt độc lập. `KhoiDoanhThuKy` thành một `Card` chứa bốn `PhanKy` (vùng có id
`ky-doanh-thu`, `ky-kenh`, `ky-doi-soat`, `ky-ban-chay` và nhãn *Cần chú ý* riêng, nhãn đặt ngoài `h3` để tên vùng không đổi).
**Không vẽ thanh so sánh kênh** — cách đọc 5 chỉ bảo bỏ khi gate bắt, nhưng thanh phải chia tiền kênh cho kênh lớn nhất, là
phép trên tiền ngoài % đổi mà ADR-149 điểm 3 giao; Claude chọn bỏ và ghi lý do ở dòng §2. Dòng tổng *Sau hoàn · N đơn (kỳ trước
M đơn)* (hợp đồng: bill − hoàn); kênh: tên · tiền, chữ phụ *kỳ trước … · %*; ngày chưa đối soát thành link 44 px xếp hàng. Test:
hai câu kiểm TQ-10 đổi theo bố cục (*Sau hoàn ·* trước số đơn, chữ phụ kênh tách khỏi số tiền), thêm ca TQG-07. Ảnh 390 px
sáng/tối, kỳ ngày và tháng: `scrollWidth` 390, link thấp nhất 44 px.

<a id="tqg-08"></a>
### TQG-08 — Nguyên liệu đã dùng và Cần mua thêm thành danh sách gập

**Mức** L1. **Ai** Codex làm, Claude duyệt.
**Làm** `khoi-nguyen-lieu-ky.tsx`: bảng *Nguyên liệu trong kỳ* thành `NguyenLieuDaDung` gập, mỗi dòng tên · *{nhập} / {dùng}*
kèm đơn vị, số còn và ước còn dùng thành chữ phụ, nhãn *Nhắc POS kiểm tra* giữ; không cuộn ngang. *Cần mua thêm* thành
`CanMuaThem` gập **mở sẵn**, nhãn *chờ quyết*, mỗi dòng tên · *còn ~N ngày* · lượng gợi ý · *≈ tiền* (hoặc *chưa có giá*), nút
*Đặt số ngày muốn đủ* giữ trong dòng (≥ 44 px); phần *đã đủ* gom lại như TQ-13.
**Acceptance** test TQ-11 · TQ-13 xanh; ca mới: không phần tử nào rộng hơn 390 px; hộp thoại số ngày vẫn mở từ dòng.
**Nhận việc**
2026-12-16: Claude tự thi công (Codex hết hạn mức tới 2027-01-10, chủ repo *"bạn hãy làm tiếp"*), worktree `../lean_wt/TQG-08`
nhánh `codex/TQG-08`, chưa có người duyệt độc lập. `KhoiGap` trong `khoi-nguyen-lieu-ky.tsx` (cùng kiểu khối gập Lúc này, giữ
id `ky-nguyen-lieu` · `ky-can-mua`, luôn mở khi có cờ R3); bảng `Table` sáu cột bỏ. Ước tính viết ngắn (*còn ~2,5 ngày*, *hết
theo sổ*…). Giữ chữ *Lượng gợi ý: … · gợi ý, chủ quán quyết* ở **từng** dòng dù bản thiết kế không có, vì
`quality/invariants.md` đòi ghi rõ ở mỗi lượng gợi ý. Ước tiền lên phải dạng *≈ …*, giá gần nhất thành dòng chữ phụ riêng; phần
*Xem các thứ đã đủ* (TQ-13) giữ. Test: ca TQ-11 đổi từ đọc hàng bảng sang đọc dòng danh sách, câu *Muốn đủ* → *muốn đủ*, *Ước
tiền: …* → *≈ …* / *Chưa có giá* + *Giá mua gần nhất …*; thêm ca TQG-08. Ảnh 390 px sáng/tối: `scrollWidth` 390, không phần tử
nào vượt 390 px; nút *Đặt số ngày muốn đủ* 44 px trong dòng.

<a id="tqg-09"></a>
### TQG-09 — Người làm, Hiệu quả, Đề xuất theo bản thiết kế

**Mức** L1. **Ai** Codex làm, Claude duyệt.
**Làm** `khoi-nguoi-lam-ky.tsx`: `NguoiLamTrongKy` gập, đầu có *{N} người*, dòng tên · vai · *{N} công*; bảng *Số người từng
ngày* (TQ-14) giữ trong khối, dưới danh sách. `HieuQuaCongViec`: hai dòng *Doanh thu / ngày công*, *Đơn / người* số bên phải,
**không** nhãn *công thức chờ chốt* (cách đọc 4). `khoi-de-xuat-ky.tsx`: mỗi đề xuất một dòng mã `R{n}` ở ô nhỏ + câu + link
*Xem số căn cứ* tới khối căn cứ.
**Acceptance** test TQ-10 · TQ-12 · TQ-14 xanh; ca mới: link *Xem số căn cứ* của R4 · R5 mở khối Người làm và tới bảng từng
ngày.
**Nhận việc**
2026-12-16: Claude tự thi công (Codex hết hạn mức tới 2027-01-10, chủ repo *"bạn hãy làm tiếp"*), worktree `../lean_wt/TQG-09`
nhánh `codex/TQG-09`, chưa có người duyệt độc lập. `KhoiNguoiLamKy` dùng `KhoiGap` (xuất từ `khoi-nguyen-lieu-ky.tsx`), bảng sáu
cột theo người thành danh sách tên · *N công* + chữ phụ bốn lần đếm; **không có vai** vì hợp đồng `SummaryStaff` không trả (lời
4). Bảng *Số người từng ngày* giữ dạng bảng (test TQ-14 đọc hàng/ô) nhưng bỏ `min-w-[28rem]`, cho chữ ô xuống dòng, link ngày
44 px — ảnh đầu tiên lộ cột *Đề xuất* bị cắt và link 17 px, test không bắt. `HieuQuaCongViec` hai dòng nhãn · số phải, bỏ câu
*Cách tính đề xuất, chờ chủ quán chốt.* (cách đọc 4). Đề xuất: mã trong ô `code` nhỏ, link 44 px; giữ tên link riêng từng luật
thay chữ chung *Xem số căn cứ* của entry — dải *Cần chú ý* dùng chung `canCu`. Test: ca TQ-10 người làm/hiệu quả đổi từ hàng bảng
và câu *nhãn: số* sang dòng danh sách; thêm ca TQG-09 (R4 mở khối, có bảng; không R4 · R5 thì đóng). Ảnh 390 px sáng/tối, kỳ ngày
và tháng: `scrollWidth` 390, không phần tử nào vượt 390 px, link thấp nhất 44 px.

<a id="tqg-10"></a>
### TQG-10 — Nghiệm thu trang Tổng quan so với bản thiết kế

**Mức** L1. **Ai** Claude.
**Làm** chụp trang thật cạnh [bản thiết kế][html] ở 390 px sáng và tối và 1440 px, ba kỳ; bảng *Khối → Kết quả* như
[VH-11](backlog-van-hanh.md); đo `scrollWidth`, vùng chạm ≥ 44 px; chạy checklist `fe-nhat-quan`; chỗ lệch có lý do thì ghi ở
dòng §2 của `/chu-quan`, chỗ lệch là lỗi thì mở bước mới.
**Acceptance** bảng kết quả trong *Nhận việc*; `./scripts/gate.sh` xanh.
**Nhận việc**
2026-12-16: Claude (worktree `../lean_wt/TQG-10`, nền `636f4fc` sau TQG-09). Chụp trang thật cạnh [bản thiết kế][html] ở 390 px
sáng/tối (kỳ ngày, tuần, tháng) và 1440 px (kỳ tháng), ảnh ngoài repo ở `../lean_wt/_claude_logs/TQG-10/`. Đo bằng Playwright, mở
hết khối gập: `scrollWidth` = `clientWidth` ở cả sáu cấu hình, không phần tử nào vượt bề rộng khung, **0** link · nút · `summary`
· ô nhập nào thấp hơn 44 px; `check-fe-rules` xanh. Dữ liệu dev: kỳ ngày trống đơn, kỳ tháng có số.

| Khối bản thiết kế | Kết quả |
|---|---|
| `DauTrang` | Đạt (TQG-01). |
| `LoiVaoQuanLyNgay` | **Thiếu** — QLN-10 đã tick nhưng không có thẻ; mở **T-507**, không làm ở lane này (cách đọc 6). |
| `DaiCanDeY` | Đạt có lệch có lý do: mỗi mục vẫn là link 44 px (T-408, T-416), nên chín mục cao hơn dải chữ nhỏ của bản thiết kế; dải đứng trên tiêu đề *Lúc này* vì gom cả hai nhóm *Lúc này* · *Kỳ* (TQG-02). |
| `TheSo` ×4 | Đạt (TQG-03); không *“/ 12 bàn”* (lời 4); thẻ nhấn dùng `--brand`, không xanh dương (lời 1). |
| `BangDuLieu` ×3 | Đạt (TQG-04); không *Bàn N*, không số thứ tự dòng (lời 4). |
| `NguyenLieuCanDeY` · `FormToiThieu` | Đạt (TQG-05); không nhãn *đủ*, nhãn *Số bánh tối thiểu* giữ. |
| `BoChonKy` · `TomTatKy` | Đạt (TQG-06); kỳ trước ghi đủ năm. |
| `DoanhThuKy` | Đạt có lệch có lý do: không thanh so sánh kênh (ADR-149 điểm 3, TQG-07). |
| `NguyenLieuDaDung` · `CanMuaThem` | Đạt (TQG-08); giữ *gợi ý, chủ quán quyết* từng dòng (invariants). |
| `NguoiLamTrongKy` · `HieuQuaCongViec` · `DeXuatCaiThien` | Đạt (TQG-09); không vai, không nhãn *công thức chờ chốt*, tên link căn cứ riêng từng luật. |
| `ThanhDieuHuong` tab đáy | Không làm (lời 1) — giữ thanh trên. |
| Màu xanh dương · cam | Không chép (lời 1) — chỉ trung tính, `--brand`, `--destructive`. |

Checklist `fe-nhat-quan` (mắt người, trên diff TQG-01…09): L1 dữ liệu giữ `du-lieu-tong-quan.ts` · `du-lieu-tong-ket-ky.ts`, không
đường gọi mới; L3 tiền chỉ định dạng, phép duy nhất là `phanTramDoi` — FE chỉ cộng `quantity` để đếm món (TQG-04) và chia hai số
bánh cho bề rộng thanh tiến độ (TQG-03), đều là số đếm, không phải tiền; L4–L5 form và hộp thoại không đổi; L8 thứ trong tuần đọc
từ chuỗi `SaleDate` theo UTC; U2 chỉ primitive shadcn + `<details>` gốc; U4 token, xem cả sáng/tối; U6 vùng có nhãn, khối gập
mở được bằng bàn phím (phần tử gốc), câu gợi ý nối `aria-describedby`; U8 khối sát mép ở 390 px bằng `theSatMep`; U9 điều khiển
≥ 44 px (đo). **Chưa kiểm:** thử mất mạng thật (L7) — các bước không đổi đường đọc; người duyệt độc lập cho TQG-05…09 (Claude tự
làm khi Codex hết hạn mức).

[html]: ../docs/product/4-fe/thiet_ke/styke/tong-quan-ui-ux-pro-max.html
[khung]: ../docs/product/4-fe/01-khung-fe.md
[api]: ../docs/product/3-be/openapi.yaml
