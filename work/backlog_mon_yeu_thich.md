<a id="top"></a>
# Sổ mô tả — sửa trang Món yêu thích của khách theo bản thiết kế ui-ux-pro-max (`YEUTHICH-01`…`YEUTHICH-10`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ; sổ này không giữ trạng thái. Mở **2026-12-09 bởi T-426**.
Lane **YEUTHICH** (tên đủ chữ, không viết tắt — chủ repo yêu cầu 2026-12-09; mã viết liền vì các gate chỉ nhận mã
dạng `CHỮ-số`). Mỗi entry là mô tả để giao bước, không phải lời cho phép làm ngay; **Nhận việc** để trống tới lúc nhận.

**Lời chủ repo 2026-12-09 (nguyên văn):** *"chốt ý tưởng trên hãy làm backlog để sửa code và đặt tên không viết tắt
nhé back log món yeu thich"* — "ý tưởng trên" là bản thiết kế
[yeu-thich-ui-ux-pro-max.html][html] (commit `38d51c0`, `1e9fa8e`). Cùng ngày, về canh: *"canh bánh cuốn miễn phí họ
có thể chọn nhiều bát canh và loại không rau có rau hoặc nhiều rau"*; hỏi lại thì chủ repo chọn **giữ tên *Ít rau*** như
[shop-facts §4][facts-rau] (không đổi luật quán).

## Cách Claude đọc lời ấy (suy ra, chưa phải lời — F-004)

1. Trang thật `/khach/yeu-thich` đã đọc và ghi thật từ lane `YT` (`work/backlog_done/backlog_YT.md`, ADR-145): đường
   đọc, đường ghi, giá qua `POST /price-quotes`, màn dựng đĩa 4 bước. Lane này **chỉ sửa cách bày ở `fe/`**: không
   đổi migration, backend, hợp đồng, quyền hay luật lưu bộ. Bước nào thấy cần đổi một trong số đó thì dừng và về Claude.
2. Bản thiết kế là **đề xuất**: số và ảnh trong đó là minh hoạ. Giá trên trang thật vẫn chỉ là số backend trả, FE
   không tự nhân, cộng (`docs/product/4-fe/01-khung-fe.md` §6 hàng *Số tiền*). Món, lựa chọn, mức rau và mặc định đọc
   từ `GET /menu`, không viết cứng theo bản thiết kế.
3. *"Miễn phí"* là cách **hiện** một dòng mà backend báo `0đ` (canh bánh cuốn — [shop-facts][facts-canh]: bát canh
   0đ, khách chọn số bát). Tổng của phiếu, bộ, giỏ vẫn hiện số tiền.
4. Không bớt khối nào của trang thật; thứ tự khối giữ như bản thiết kế (lời mở · tạo bộ · Bộ món của bạn · số món +
   Bộ đã lưu · lọc · danh sách tim · tổng · thanh tab khách).
5. Màu nhấn đủ tương phản (YEUTHICH-02) đụng token chung của mọi trang (ADR-152) nên tách riêng, chờ chủ repo chọn.

**Chung cho mọi bước.** Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, nạp skill `fe-nhat-quan` trước lần sửa đầu dưới
`fe/`, đọc entry và các owner ở **Đứng trên**. Codex làm từng phiếu trong worktree `../lean_wt/YEUTHICH-XX`, nhánh
`codex/YEUTHICH-XX`; Claude đọc diff thật, chạy lại gate, chụp và đo ở 390 px sáng/tối (skill `ui-ux-dien-thoai`
§5), đưa về cây chính. Test hiện có ở `fe/src/app/khach/yeu-thich/` (`yeu-thich.test.tsx`, `bo-mon.test.tsx`,
`dung-dia.test.tsx`, `dung-dia-css.test.ts`) **giữ xanh**; đổi nhãn hay vai thì sửa test cùng bước và nói lý do.

| Bước | Việc | Mức | Ai | Đứng trên | Chặn bởi |
|---|---|:--:|---|---|---|
| YEUTHICH-01 | Bỏ bảng màu riêng `--yt-*` của trang, về token chung sáng/tối | L1 | Codex làm, Claude duyệt | — | — |
| YEUTHICH-02 | Màu nhấn cam chưa đủ 4.5:1 cho chữ trắng trên nút | L1 | Claude, chủ repo chọn | — | chủ repo |
| YEUTHICH-03 | Lời mở và khối *Tạo món yêu thích* theo bản thiết kế | L1 | Codex làm, Claude duyệt | YEUTHICH-01 | — |
| YEUTHICH-04 | Thẻ món yêu thích, nút lọc có số đếm, khối tổng | L1 | Codex làm, Claude duyệt | YEUTHICH-01 | — |
| YEUTHICH-05 | Nút chuyển dạng xem Thẻ · Danh sách · Gọn cho ba danh sách | L1 | Claude thêm dòng §4, Codex làm | YEUTHICH-04 | — |
| YEUTHICH-06 | *Bộ đã lưu* và *Lưu thành bộ* thành ngăn đáy ở điện thoại | L1 | Codex làm, Claude duyệt | YEUTHICH-01 | — |
| YEUTHICH-07 | Trạng thái tải, lỗi giữ bản cũ, mời đăng nhập | L1 | Codex làm, Claude duyệt | YEUTHICH-01 | — |
| YEUTHICH-08 | Màn dựng bộ món: thanh tiến trình, phiếu bếp gập ở đáy, hàng nút | L1 | Codex làm, Claude duyệt | YEUTHICH-01 | — |
| YEUTHICH-09 | Canh bánh cuốn: đếm bát theo từng mức rau, dòng 0đ hiện *Miễn phí* | L1 | Codex làm, Claude duyệt | YEUTHICH-08 | — |
| YEUTHICH-10 | Nghiệm thu trên app chạy, so với bản thiết kế | L1 | Claude | YEUTHICH-03…09 | — |

<a id="yeuthich-01"></a>
## YEUTHICH-01 — Bỏ bảng màu riêng của trang, về token chung

**Vì sao.** `fe/src/components/khach/yeu-thich/yeu-thich.css` tự khai `--yt-bg`, `--yt-card`, `--yt-text`… với 32 mã
màu viết thẳng, có nhánh tối nền `#000000` riêng — đúng bẫy *CSS riêng của một màn có bảng màu cố định* (skill
`ui-ux-dien-thoai` §4.5): lệch sáng/tối với component dùng chung và đổi token một chỗ không ăn sang trang này.

**Acceptance.**
- A1 — `yeu-thich.css` không còn mã màu `#…`/`rgb(…)` viết thẳng (trừ bóng đổ trong suốt có ghi lý do); mọi màu trỏ
  về token ở `fe/src/app/globals.css` (`--background`, `--card`, `--muted`, `--border`, `--brand`…). Lệnh: `grep -c`.
- A2 — Sáng/tối đổi theo cơ chế `fe/src/lib/giao-dien.ts`, không theo lớp riêng của trang. Ảnh 390 px hai chế độ.
- A3 — Test hiện có xanh; `./scripts/gate.sh` xanh.

**Scope.** `fe/src/components/khach/yeu-thich/yeu-thich.css`, `fe/src/components/khach/yeu-thich/*.tsx` (chỉ tên lớp),
`fe/src/app/khach/yeu-thich/`. **Đứng trên:** `docs/decisions.md` ADR-102 điểm 5, ADR-152; `01-khung-fe.md` §6.
**Nhận việc:** xem YEUTHICH-04 (cùng commit).

<a id="yeuthich-02"></a>
## YEUTHICH-02 — Màu nhấn cam chưa đủ tương phản cho chữ trắng

**Vì sao.** Token `--brand` sáng là `#EA6A0C`; chữ trắng trên nền ấy chỉ khoảng 3.3:1, dưới mức 4.5:1 cho chữ thường
(skill ui-ux-pro-max, ưu tiên 1). Bản thiết kế dùng cam đậm `#C2410C` (≈ 5.2:1) cho nút và chữ nhấn. Token này của
mọi trang (ADR-152 *màu nhấn cam thành token*), nên không đổi riêng ở trang Yêu thích.

**Việc.** Claude đưa chủ repo hai cách: (a) đổi `--brand` sáng sang cam đậm cho cả app; (b) giữ `--brand`, thêm một
token chữ/nền nút đậm hơn dùng ở nút có chữ trắng. Ghi lựa chọn vào ADR-152 phần *Sửa đổi*; phần sửa code là task
riêng theo lựa chọn ấy. **Acceptance.** A1 — lời chọn của chủ repo, có ngày, ở ADR-152. **Nhận việc:** Claude
2026-12-09. Chủ repo chọn (a) *"Đổi --brand cả app"*; ghi ở ADR-152 *Sửa đổi 2026-12-09*. Vì phần code chỉ là một dòng token
cộng nút chat đang viết thẳng mã cũ, Claude làm luôn trong bước này thay vì mở task riêng. Còn mở: mã tối `#FF7A1A` với
chữ trắng ≈ 2.6:1, lời chọn chỉ nói chế độ sáng.

<a id="yeuthich-03"></a>
## YEUTHICH-03 — Lời mở và khối *Tạo món yêu thích*

**Acceptance.**
- A1 — Lời mở: dòng nhấn *MÓN QUEN, LUÔN Ở ĐÂY*, tiêu đề *Hôm nay ăn món mình thích* kèm **icon tim SVG**
  (`lucide-react` `Heart`, `aria-hidden`) thay ký tự `♥`; câu phụ giữ nguyên chữ.
- A2 — Khối tạo bộ: nền ấm theo token, bo lớn, nút *Tạo món yêu thích* rộng hết khối, cao ≥ 48 px, có icon `Plus`.
- A3 — Không đổi chữ, không đổi hành vi mở màn dựng đĩa; test hiện có xanh.

**Scope.** `fe/src/components/khach/yeu-thich.tsx`, `fe/src/components/khach/yeu-thich/yeu-thich.css`,
`fe/src/app/khach/yeu-thich/`. **Đứng trên:** bản thiết kế khối `LoiMoYeuThich`, `TaoMonYeuThich`. **Nhận việc:** xem YEUTHICH-04 (cùng commit).

<a id="yeuthich-04"></a>
## YEUTHICH-04 — Thẻ món yêu thích, nút lọc, khối tổng

**Acceptance.**
- A1 — Thẻ món (`TheDong` ở `the.tsx`): ảnh 96 px bên trái, **nút tim bỏ khỏi yêu thích** 44 px nằm góc ảnh với
  `aria-label="Bỏ <tên> khỏi yêu thích"`; tên, nhãn *Món lẻ* / *Combo* / *Tạm hết* (có chữ, không chỉ màu); món lẻ hiện
  lựa chọn, combo có nút *Thành phần* gập/mở (`aria-expanded`); bộ đếm 44 px; giá; nút *Thêm vào giỏ* rộng hết thẻ.
- A2 — Món hết bán: nhãn *Tạm hết*, nút thêm giỏ khoá với chữ *Tạm hết hôm nay*, giá hiện *Không tính giá*.
- A3 — Nút lọc *Tất cả (n) · Món lẻ (n) · Combo (n)* dùng `BoChonLocCham` (`01-khung-fe.md` §4), không cuộn ngang ở 390 px.
- A4 — Khối tổng: *n phần đã chọn* và tổng (số backend) cùng hàng, *Thêm tất cả vào giỏ* rộng hết, hàng *Giữ lại lựa
  chọn cho lần sau* + *Lưu thành bộ*.
- A5 — Đường gọi, khoá query, cách thêm giỏ không đổi; test ghi và đọc lại hiện có xanh.

**Scope.** `fe/src/components/khach/yeu-thich.tsx`, `fe/src/components/khach/yeu-thich/the.tsx`,
`fe/src/components/khach/yeu-thich/yeu-thich.css`, `fe/src/app/khach/yeu-thich/`. **Nhận việc:** Codex lượt A 2026-12-09 (worktree `../lean_wt/YEUTHICH`, nhánh `codex/YEUTHICH`, nền `410aeef`; phiếu, báo cáo,
diff gộp ở `../lean_wt/_claude_logs/YEUTHICH/`) · duyệt: Claude 2026-12-09, đọc diff thật, đưa về cây chính, chạy
`./scripts/gate.sh`. **Bốn bước 01 · 03 · 04 · 07 đi chung một commit** (subject `YEUTHICH-04`): bản vá tách từng bước
Codex ghi ở `/private/tmp` bị dọn khi phiên mở lại, chỉ còn diff gộp — lệch luật *một task một commit*, ghi để biết.
Ảnh 390 px sáng/tối (A2 của 01, A3 của 04) dồn sang YEUTHICH-10.

<a id="yeuthich-05"></a>
## YEUTHICH-05 — Nút chuyển dạng xem Thẻ · Danh sách · Gọn

**Vì sao.** Chủ repo yêu cầu 2026-12-09 mọi danh sách trong bản thiết kế điện thoại có nút chuyển dạng; *"chốt ý
tưởng trên"* mang yêu cầu ấy sang code của trang này. Chưa có component dùng chung nào ở `01-khung-fe.md` §4.

**Việc.** Claude thêm dòng §4 cho component tầng 2 `ChuyenDangXem` (nhóm ba nút `aria-pressed`, icon kèm chữ, 44 px;
dữ liệu và cách bày mỗi dạng do màn cấp) **trước** khi Codex làm. Áp cho *Bộ món của bạn*, danh sách tim và *Bộ đã lưu*.

**Acceptance.**
- A1 — Ba dạng cùng dữ liệu, cùng thứ tự: *Thẻ* (mặc định, như hiện nay) · *Danh sách* (ảnh nhỏ, tên, dòng phụ cho
  xuống hàng, giá, nút thêm giỏ 44 px có `aria-label` mang tên) · *Gọn* (tên, số lượng, giá, nút thêm giỏ; danh sách
  tim chia nhóm *Còn bán (n)* / *Tạm hết (n)*).
- A2 — Không bớt tín hiệu: *Tạm hết* vẫn hiện ở cả ba dạng. Dạng đang chọn chỉ giữ trong lần mở, không lưu máy.
- A3 — Test mới: đổi dạng giữ đủ số mục; nút thêm giỏ ở dạng Danh sách gọi đúng đường thêm giỏ như dạng Thẻ.
- A4 — 390 px sáng/tối mỗi dạng: `scrollWidth ≤ 390`, không điều khiển < 44 px.

**Scope.** `docs/product/4-fe/01-khung-fe.md` (Claude), `fe/src/components/shared/chuyen-dang-xem.tsx`,
`fe/src/components/khach/yeu-thich.tsx`, `fe/src/components/khach/yeu-thich/`, `fe/src/app/khach/yeu-thich/`.
**Đứng trên:** skill `ui-ux-dien-thoai` §3.1. **Nhận việc:** Claude 2026-12-09 (Codex hết hạn mức tới 20:44; chủ repo chọn *"Claude tự làm"*). Dòng §4
`ChuyenDangXem` thêm trước code; ghi ngoại lệ ADR-102 điểm 8 (một trang, ba danh sách). *Bộ món của bạn* và *Bộ đã lưu* dùng
chung một dạng như bản thiết kế. Test: `chuyen-dang-xem.test.tsx`, ba ca `YEUTHICH-05` ở `yeu-thich.test.tsx`. Ảnh 390 px
dồn sang YEUTHICH-10.

<a id="yeuthich-06"></a>
## YEUTHICH-06 — *Bộ đã lưu* và *Lưu thành bộ* thành ngăn đáy ở điện thoại

**Acceptance.**
- A1 — Dưới `sm` hai hộp thoại trượt lên từ đáy (bo trên 20 px, cao tối đa 85 dvh, thân cuộn riêng); từ `sm` giữ như cũ.
  Vẫn là `Dialog` shadcn: focus vào trong khi mở, giữ Tab, Esc đóng, trả focus về nút mở.
- A2 — *Lưu thành bộ*: ô *Tên bộ* có nhãn, lỗi trống hiện ngay dưới ô (`aria-describedby`, `aria-invalid`), danh sách
  món sẽ lưu; hàng nút *Huỷ · Lưu bộ* dùng `ThanhHanhDongDay`.
- A3 — Ngăn đóng không lộ ở đáy và không nhận Tab (skill `ui-ux-dien-thoai` §4.8); test hộp thoại hiện có xanh.

**Scope.** `fe/src/components/khach/yeu-thich.tsx`, `fe/src/components/khach/yeu-thich/hop-bo.tsx`,
`fe/src/components/khach/yeu-thich/yeu-thich.css`, `fe/src/app/khach/yeu-thich/`. **Nhận việc:** Claude 2026-12-09 (Codex hết hạn mức). Ngăn đáy bằng lớp `yt-sheet` của chính `DialogContent`
(CSS dưới 640 px); Radix gỡ hộp khỏi DOM khi đóng nên không có lỗi ngăn đóng lộ ra (§4.8). Nút *Bộ đã lưu* thành
`DialogTrigger` để trả focus; nút *Đóng* cuối hộp thành nút X 44 px ở đầu như bản thiết kế. Chờ T-420 commit trước (thanh
nút dùng chung). Ảnh và số đo: `../lean_wt/_claude_logs/YEUTHICH/anh-06/` — hộp sát đáy, bo 20 px, không điều khiển < 44 px,
`scrollWidth` 390, không `pageerror`, sáng và tối.

<a id="yeuthich-07"></a>
## YEUTHICH-07 — Trạng thái tải, lỗi giữ bản cũ, mời đăng nhập

**Acceptance.**
- A1 — Tải lần đầu: khung xương giữ chỗ các thẻ (không nhảy bố cục), chữ *Đang tải món yêu thích…* cho trình đọc màn
  hình — qua `KhoiTrangThaiDoc` (`01-khung-fe.md` §4).
- A2 — Lỗi đọc khi có bản cũ: dải cảnh báo có icon và chữ, mốc đọc, nút *Đọc lại* 44 px; danh sách cũ vẫn hiện
  (`LoiDocKhach` giữ hành vi, chỉ đổi cách bày).
- A3 — Chưa đăng nhập: khối mời có icon tim, câu *Đăng nhập để xem và lưu món yêu thích của bạn.* và nút *Đăng nhập*
  rộng hết khối (thay link gạch chân); không chuyển trang tự động, không lưu trên máy (ADR-145).
- A4 — Rỗng: icon tim, câu hiện có, nút *Xem thực đơn*. Test trạng thái hiện có xanh.

**Scope.** `fe/src/components/khach/yeu-thich.tsx`, `fe/src/components/khach/yeu-thich/yeu-thich.css`,
`fe/src/app/khach/yeu-thich/`. **Nhận việc:** xem YEUTHICH-04 (cùng commit).

<a id="yeuthich-08"></a>
## YEUTHICH-08 — Màn dựng bộ món: thanh tiến trình, phiếu bếp gập ở đáy

**Acceptance.**
- A1 — Đầu màn: dòng nhấn *THEO KHẨU VỊ CỦA BẠN*, tiêu đề *Tạo món yêu thích* / *Sửa món yêu thích*, nút đóng 44 px;
  bốn bước là **bốn vạch tiến trình** kèm chữ *1. Chọn bánh · 2. Chọn nhân · 3. Món kèm · 4. Đặt tên*, bước đang mở
  `aria-current="step"`, chỉ bấm được bước đã qua (giữ luật `daQua` hiện có).
- A2 — Ô chọn món: ảnh 4:3, tên, giá, huy hiệu số cái đã chọn, dấu `+`; combo nằm dưới *Hoặc lấy nguyên combo*.
- A3 — Chọn nhân / lượng nhân dạng chip `role="radio"` có dấu tick khi chọn (màu kèm dấu, không chỉ màu).
- A4 — Phiếu bếp **dính đáy**: một hàng *Phiếu bếp · n dòng · n phần* + tổng (số backend) + mũi tên gập/mở
  (`aria-expanded`); mở ra là danh sách dòng với bộ đếm và nút bỏ 44 px; dưới là dòng nhắc thiếu và hàng nút
  (quay lại dạng icon có `aria-label`, nút tiếp rộng) qua `ThanhHanhDongDay`. Ở bước 4: *Vào giỏ* · *Lưu*.
- A5 — Luật bước, luật lưu (≤ 20 dòng, 1–99, tên ≤ 60) và đường ghi không đổi; `dung-dia.test.tsx` xanh.

**Scope.** `fe/src/components/khach/yeu-thich/dung-dia.tsx`, `phieu-bep.tsx`, `the-chon.tsx`, `lua-chon.tsx`, `dia.tsx`,
`yeu-thich.css` (cùng thư mục), `fe/src/app/khach/yeu-thich/`. **Nhận việc:** Claude 2026-12-09 (Codex hết hạn mức). Giữ bố cục đáp ứng có sẵn (đĩa · lựa chọn · phiếu), chỉ đổi
các phần acceptance nêu. Chip nhân là `LuaChonChip` mới trong `lua-chon.tsx` (radio thật, ẩn khỏi mắt, tick + màu), không
sửa `LuaChonThe` dùng chung với `/ban`. Hàng nút dùng `ThanhHanhDongDay` nhưng tắt phần dính đáy của nó vì phiếu bếp đã
dính đáy. Nhãn đổi theo bản thiết kế, test sửa theo: bước *1. Chọn bánh*…*4. Đặt tên*, nút tiếp *Chọn nhân* (bỏ mũi tên
chữ), *Quay lại* thành icon có `aria-label`, *Lưu món yêu thích* → *Lưu*, *Thêm vào giỏ* ở bước 4 → *Vào giỏ*, hàng tổng
thành nút *Phiếu bếp · n dòng · n phần*. Ảnh: `../lean_wt/_claude_logs/YEUTHICH/anh-08/`.

<a id="yeuthich-09"></a>
## YEUTHICH-09 — Canh bánh cuốn: đếm bát theo từng mức rau, dòng 0đ hiện *Miễn phí*

**Vì sao.** Lời chủ repo 2026-12-09 (đầu sổ): canh miễn phí, khách chọn nhiều bát và mỗi bát một mức rau. Hiện bước
*Món kèm* bày canh như một ô món, chọn rau theo từng dòng — khó chọn "1 bát không rau, 2 bát ít rau".

**Acceptance.**
- A1 — Ở bước *Món kèm*, món có nhóm lựa chọn *Rau* (đọc từ `GET /menu`, không viết cứng tên món hay tên mức) bày
  thành một khung: tên món, nhãn *Miễn phí* (khi giá backend của món là 0), câu *Chọn bao nhiêu bát cũng được, mỗi bát
  một mức rau.*, rồi **mỗi lựa chọn rau một hàng có bộ đếm − / +** (44 px, `aria-label` *Thêm một bát canh ít rau*…);
  lựa chọn mặc định (`is_default`) ghi *(mặc định)*.
- A2 — Mỗi mức có số > 0 là **một dòng** trên phiếu bếp (món + `option_ids` của mức ấy + `quantity`); giảm về 0 thì
  bỏ dòng. Thứ tự hàng theo thứ tự lựa chọn của `GET /menu`. Tổng bát hiện dưới khung.
- A3 — Một dòng có giá backend bằng 0 hiện chữ *Miễn phí* thay cho *0đ* ở thẻ món, ô chọn và phiếu bếp; **tổng** của
  phiếu, bộ, giỏ vẫn là số tiền. Chỉ đổi cách hiện, không tự tính giá.
- A4 — Test mới: bấm +1 *Không rau*, +2 *Ít rau* ⇒ phiếu có hai dòng canh với đúng `option_ids` và số lượng; −1 về 0
  bỏ dòng; dòng 0đ hiện *Miễn phí*. Test hiện có xanh.

**Scope.** `fe/src/components/khach/yeu-thich/dung-dia.tsx`, `phieu-bep.tsx`, `the-chon.tsx`, `the.tsx`,
`yeu-thich.css`, `fe/src/app/khach/yeu-thich/`. **Đứng trên:** [shop-facts §4][facts-rau] nhóm *Rau*; `01-khung-fe.md`
§6 hàng *Số tiền*. **Nhận việc:** Claude 2026-12-09 (Codex hết hạn mức). **Suy ra của Claude, chưa phải lời chủ repo (F-004):** hợp đồng
không có cờ đánh dấu nhóm *Rau*, nên khung đếm áp cho món kèm có **đúng một** nhóm lựa chọn và nhóm ấy không có điều kiện
trước (`demTheoLuaChon`); trên `GET /menu` ngày 2026-12-09 chỉ *Canh bánh cuốn* khớp. Chữ *bát* lấy từ bản thiết kế và lời
chủ repo; tên mức trong câu đọc từ tên nhóm. Thêm món kèm mới có một nhóm lựa chọn thì nó cũng thành khung đếm — khi đó xem lại.
*Miễn phí* chỉ thay chữ của **giá dòng** bằng 0 (`tienDong`), tổng giữ `tien()`. Test: hai ca `YEUTHICH-09` ở
`dung-dia.test.tsx`. Ảnh: `../lean_wt/_claude_logs/YEUTHICH/anh-09/`.

<a id="yeuthich-10"></a>
## YEUTHICH-10 — Nghiệm thu trên app chạy

**Acceptance.**
- A1 — Claude chụp `/khach/yeu-thich` (đã đăng nhập, có dữ liệu mồi) ở 390 px và 430 px, sáng/tối, ba dạng xem, màn
  dựng bộ món đủ bốn bước, hai ngăn đáy; ảnh ở `../lean_wt/_claude_logs/YEUTHICH-10/`.
- A2 — Số đo `do-dien-thoai.js`: `scrollWidth ≤` bề rộng, không điều khiển < 44 px, không `pageerror`.
- A3 — So từng khối với bản thiết kế; chỗ lệch có lý do ghi vào dòng `/khach/yeu-thich` ở `01-khung-fe.md` §2, chỗ lỗi
  mở task mới. Checklist `fe-nhat-quan` U1–U8 ghi đạt/lệch kèm bằng chứng.

**Nhận việc:** Claude 2026-12-09, trên app `make dev` của cây chính. Kịch bản `../lean_wt/_claude_logs/YEUTHICH/chup.cjs`
(tạo tài khoản khách thử qua API, mồi ba dòng tim, một bộ riêng, một bộ đã lưu); ảnh và số đo ở
`../lean_wt/_claude_logs/YEUTHICH-10/` (24 khung mỗi bề rộng: trang, Danh sách, Gọn, hai ngăn đáy, bốn bước dựng, canh,
phiếu mở).

- A1, A2 — 390 và 430 px, sáng và tối: `scrollWidth` bằng bề rộng ở mọi khung, không `pageerror`, Esc trả focus về *Bộ
  đã lưu*. Điều khiển < 44 px: lần đo đầu bắt nút *Bộ đã lưu* 32 px (lỗi của YEUTHICH-06 — `DialogTrigger` đổi
  `data-slot` nên luật CSS không còn khớp), sửa trong bước này và đo lại sạch. Còn nút đổi sáng/tối 32 px của khung trang
  khách, ngoài lane ⇒ mở **T-430**.
- A3 — So từng khối với bản thiết kế: lời mở, tạo bộ, *Bộ món của bạn*, số món + *Bộ đã lưu*, lọc (đang chọn nền chữ đậm
  như mẫu), danh sách tim, tổng, thanh tab khớp thứ tự và cách bày. Lệch có chủ ý ghi ở dòng `/khach/yeu-thich` của
  `01-khung-fe.md` §2 (đĩa minh hoạ lớn của màn dựng; quy tắc khung đếm). Chế độ tối: nút cam `#FF7A1A` với chữ sáng còn
  dưới 4.5:1 — đã ghi *chưa quyết* ở ADR-152 *Sửa đổi 2026-12-09*.
- Checklist `fe-nhat-quan`: U1 đạt (`ChuyenDangXem`, `ThanhHanhDongDay`, `BoChonLocCham`, `KhoiTrangThaiDoc` đúng tầng 2) ·
  U2 đạt (chỉ primitive shadcn; chip nhân là radio thật) · U3 đạt (CSS thường, lớp gốc `yt-theme`) · U4 đạt (token, đổi
  theo `.dark`; mã viết thẳng chỉ còn bóng đổ trong suốt có ghi lý do) · U5 đạt (tải, lỗi giữ bản cũ, rỗng, mời đăng nhập có
  test) · U6 đạt (nhãn động từ + tên, `aria-pressed`, `aria-expanded`, `aria-current="step"`, focus vào/ra hộp thoại có
  test) · U7 đạt (`ThanhTabKhach` giữ, mục *Yêu thích* đang mở) · U8 lệch một chỗ ngoài lane (T-430), còn lại đạt.

[html]: ../docs/product/4-fe/thiet_ke/styke/yeu-thich-ui-ux-pro-max.html
[facts-rau]: ../master_plan/shop-facts.md
[facts-canh]: ../master_plan/shop-facts.md

[↑ đầu file](#top)
