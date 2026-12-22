<a id="top"></a>
# Sổ mô tả — sửa trang Yêu thích của khách theo bản thiết kế mới (`YEUTHICHMOI-01`…`YEUTHICHMOI-14`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ; sổ này không giữ trạng thái. Mở **2026-12-20 bởi T-513**.
Lane **YEUTHICHMOI** (*yêu thích mới*, tên đủ chữ như lane `YEUTHICH` trước — chủ repo 2026-12-09; mã viết liền vì các
gate chỉ nhận mã dạng `CHỮ-số`). Mỗi entry là mô tả để giao bước, không phải lời cho phép làm ngay; **Nhận việc** để
trống tới lúc nhận.

## Bản thiết kế — nguồn duy nhất để so

**[docs/product/4-fe/thiet_ke/styke/yeu-thich-ui-ux-pro-max-v2.html][html]** — dựng 2026-12-20 bằng skill ui-ux-pro-max,
bốn commit: `e561efc4` (trang), `fbc4c60b` (màn *Tạo món yêu thích*), `0f77aaa9` (bước *Chọn canh*, ảnh bộ món), `49a48291`
(tổng thành phần, chia nhân từng cái). Mở bằng:

```bash
open -a "Google Chrome" docs/product/4-fe/thiet_ke/styke/yeu-thich-ui-ux-pro-max-v2.html
```

Thanh công cụ trên đầu file chuyển năm trạng thái (*Có dữ liệu · Chưa lưu món nào · Chưa đăng nhập · Đang tải · Lỗi đọc*),
nút *Tối*, và nút **Tên khối** hiện tên `data-khoi` của từng khối — **mọi bước dưới đây gọi khối bằng đúng tên ấy**. Banner
đầu file liệt kê từng điểm đổi so với trang cũ và lý do; bước nào lệch banner thì banner là đề xuất, owner ở **Đứng trên** thắng.

**Lời chủ repo 2026-12-20 (nguyên văn):** *"hãy làm backlog để chuyển task trên thành code hãy cho file html thiết kế trong
backlog và đảm bảo code đúng theo theo thiết kế"* — "task trên" là bốn lượt dựng bản thiết kế trong cùng hội thoại, gồm lời:
*"bước 3 món ăn kèm bỏ giò chỉ để chọn canh đặt tên bước 3 là chọn canh"*, *"món yêu thích có ảnh có thể đem 1 số ảnh có sẵn
để cho khách chọn nếu không chọn dc hãy để mặc định ô trống và có hình biểu tượng"*, *"cần nút bấm để hiện chi tiết thông tin
về tổng số lượng từng sản phẩm trong suất yêu thích … ví dụ 12 bánh, 3 trứng"*, *"chọn nhân cụ thể hơn … có 12 bánh thì có 5
mộc nhĩ và 7 thịt"*.

## Cách Claude đọc lời ấy (suy ra, chưa phải lời — F-004)

1. *"Đúng theo thiết kế"* đo bằng **khối, chữ, thứ tự, trạng thái và số đo** của bản thiết kế, không bằng điểm ảnh: mỗi bước
   chụp 390 px sáng/tối cạnh khối cùng tên của bản thiết kế (bật *Tên khối*), lệch thì ghi lý do ở dòng `/khach/yeu-thich` §2
   của `docs/product/4-fe/01-khung-fe.md` (skill `fe-nhat-quan` U5, §6 *màn cố ý khác khuôn*). Không chép CSS của file HTML:
   CSS thật theo khuôn `yeu-thich.css`, token ở `fe/src/app/globals.css` (ADR-152).
2. Số trong bản thiết kế là **minh hoạ**. Giá, tổng và **số bánh, trứng, giò, canh** trên trang thật đến từ backend
   (`POST /price-quotes`, thành phần trong `PriceLine.components`, đếm bằng `fe/src/components/shared/dem-thanh-phan.ts`),
   tên món, nhóm lựa chọn và mặc định từ `GET /menu` — FE không tự nhân, cộng, không chép số bánh mỗi suất
   (`01-khung-fe.md` §6 *Số tiền*; QR-08).
3. Bản thiết kế đếm và rải *Hỗn hợp* bằng tay chỉ để minh hoạ; code thật đọc thành phần từ báo giá và rải theo luật T-271
   đã có ở `fe/src/app/ban/_components/lua-chon-the.tsx` (dùng lại, không viết lại).
4. Bước *Chọn canh* chỉ còn khung đếm bát canh (món đếm theo lựa chọn, `demTheoLuaChon`). Hệ quả: món không nhận nhân khác
   (Giò bán rời) chỉ còn thêm được qua ô *Từ món bạn đã thả tim* ở bước 1 — đúng lời chủ repo, ghi lại để khỏi tưởng lỗi.
5. Ảnh bộ món cần **trường mới** ở hợp đồng và lược đồ (hiện `FavouriteSet` không có): một lát DB · BE · FE có ADR, không
   làm tắt ở FE (ví dụ giữ ảnh trên máy) — chủ repo nói *chọn ảnh*, không nói *chỉ trên máy này*.
6. Chia nhân theo từng cái: hợp đồng đã cho (mỗi suất một mã lựa chọn, tổng suất một món = số phần × số combo —
   `docs/product/3-be/03-ham-gia.md` §1.1; bộ yêu thích lưu nguyên các suất — `be/internal/yeuthich/repository.go`
   `insertPortions`), nhưng luật 7 §4.6 của shop-facts nói *"Không chọn nhân riêng cho từng cái bánh"* và chủ quán mới duyệt
   *Hỗn hợp* nửa-nửa (T-271). Khách tự chia tự do là **câu hỏi kinh doanh** ⇒ `U-139`; bước 07 chờ lời.

**Chung cho mọi bước.** Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, nạp skill `fe-nhat-quan` trước lần sửa đầu dưới `fe/`,
đọc entry và các owner ở **Đứng trên**. Người làm: Codex trong worktree `../lean_wt/YEUTHICHMOI-XX`, nhánh
`codex/YEUTHICHMOI-XX` (khi Codex hết hạn mức thì Claude tự làm trong worktree cùng tên, ghi *chưa duyệt độc lập*); Claude
đọc diff thật, chạy lại gate, chụp và đo ở 390 px sáng/tối (skill `ui-ux-dien-thoai` §5), đưa về nhánh chung. Test ở
`fe/src/app/khach/yeu-thich/` (`yeu-thich.test.tsx`, `bo-mon.test.tsx`, `dung-dia.test.tsx`, `dung-dia-css.test.ts`) **giữ
xanh**; đổi nhãn hay vai thì sửa test cùng bước và nói lý do. Mọi bước FE có chung ba dòng Acceptance cuối:
- **Ax-1** — Ảnh 390 px sáng và tối của khối, đặt cạnh ảnh khối cùng tên của [bản thiết kế][html], lưu ở
  `../lean_wt/_claude_logs/YEUTHICHMOI-XX/`; lệch nào cố ý thì có dòng lý do ở `01-khung-fe.md` §2 dòng `/khach/yeu-thich`.
- **Ax-2** — Đo bằng Playwright: không cuộn ngang (`scrollWidth ≤ clientWidth`), mọi điều khiển của khối ≥ 44 px.
- **Ax-3** — `./scripts/check-fe-rules.sh`, `scripts/fe-check.sh` và `./scripts/gate.sh` xanh.

## Đối chiếu khối thiết kế ↔ code ↔ bước

| Khối (`data-khoi`) | Code hiện có | Đổi gì | Bước |
|---|---|---|---|
| `KhungKhach · tiêu đề`, `LoiMo`, `DemNhanh` | `yeu-thich.tsx` (`yt-hero`) | cỡ chữ thân 14–15 px; dải ba số đếm mới | 01 |
| `MoiDangNhap`, `LoiDocKhach`, rỗng, khung xương | `yeu-thich.tsx` | thêm hai dòng lợi ích ở thẻ mời; câu rỗng mới | 01 |
| `TheDong`, danh sách, gọn (`ChuyenDangXem`) | `yeu-thich/the.tsx` (`TheDong`, `DongMon`) | thẻ nằm ngang ảnh 88 px, nhãn lựa chọn, nút giỏ viền | 02 |
| `BoChonLocCham`, `MonYeuThich` | `yeu-thich.tsx`, `shared/bo-chon-loc-cham` | thanh chia ba ô có số đếm | 02 |
| `ThanhHanhDongDay · Thêm tất cả` | `yeu-thich.tsx` (`yt-footer`) | thành thanh dính ngay trên `ThanhTabKhach` | 03 |
| `TheBo`, `HoiXoaBo`, `NganDay · Bộ đã lưu` | `yeu-thich/the.tsx` (`TheBo`, `DongBo`), `yeu-thich.tsx` | ô ảnh, dòng mô tả nhân, hàng nút mới, hỏi lại khi xoá | 04 (ô ảnh: 10) |
| `DemThanhPhan` (thẻ bộ, phiếu bếp, bước Đặt tên) | `shared/dem-thanh-phan.ts` (đã có, QR-08) | nút *Xem tổng số bánh, giò, trứng* + khối đếm có nhân | 05 |
| `DungBoMon · đầu`, `· bốn bước`, `· lưới chọn`, `PhieuBep`, `KhungDemLuaChon` | `yeu-thich/dung-dia.tsx`, `the-chon.tsx`, `phieu-bep.tsx` | bước 3 *Chọn canh*, vạch tiến độ, ô chọn ảnh 4:3, lý do nút tắt | 06 |
| `DungBoMon` bước *Chọn nhân* — *Chia theo từng cái*, *Hỗn hợp* | `dung-dia.tsx`, `lua-chon.tsx` | chế độ chia số cái theo bốn loại nhân | 07 (chờ `U-139`) |
| `ChonAnhBo`, `NganDay · Chọn ảnh bộ`, `HopLuuBo` | — (chưa có trường) | chọn ảnh có sẵn, mặc định ô trống có biểu tượng | 08 → 09 → 10 |
| cả trang | — | nghiệm thu so với bản thiết kế | 11 |

| Bước | Việc | Mức | Ai | Đứng trên | Chặn bởi |
|---|---|:--:|---|---|---|
| YEUTHICHMOI-01 | Cỡ chữ, lời mở, dải ba số đếm và các trạng thái | L1 | Codex làm, Claude duyệt | — | — |
| YEUTHICHMOI-02 | Thẻ món nằm ngang, thanh lọc ba ô, dạng Danh sách · Gọn theo thiết kế | L1 | Codex làm, Claude duyệt | 01 | — |
| YEUTHICHMOI-03 | Tạm tính · *Lưu thành bộ* · *Thêm tất cả vào giỏ* thành thanh dính đáy | L1 | Codex làm, Claude duyệt | 01 | — |
| YEUTHICHMOI-04 | Thẻ bộ món: dòng mô tả nhân, hàng nút mới, hỏi lại trước khi xoá bộ | L1 | Codex làm, Claude duyệt | 01 | — |
| YEUTHICHMOI-05 | Nút *Xem tổng số bánh, giò, trứng* ở thẻ bộ, phiếu bếp và bước Đặt tên | L1 | Codex làm, Claude duyệt | 04 | — |
| YEUTHICHMOI-06 | Màn dựng: bước 3 *Chọn canh*, vạch tiến độ, ô chọn có ảnh, lý do nút tắt | L1 | Codex làm, Claude duyệt | 01 | — |
| YEUTHICHMOI-07 | Màn dựng: *Chia theo từng cái* và *Hỗn hợp* ở bước Chọn nhân | L1 | Codex làm, Claude duyệt | 06 | `U-139` |
| YEUTHICHMOI-08 | ADR ảnh bộ món: chọn từ ảnh có sẵn, lưu khoá ảnh, danh sách ở đâu | L3 | Claude thiết kế, chủ repo duyệt | — | chủ repo |
| YEUTHICHMOI-09 | Cột và trường API ảnh của bộ món | L2 | Claude test trước, Codex làm | 08 | — |
| YEUTHICHMOI-10 | FE chọn ảnh bộ: bước Đặt tên, *Lưu thành bộ*, ngăn *Ảnh cho bộ* trên thẻ | L1 | Codex làm, Claude duyệt | 04 · 09 | — |
| YEUTHICHMOI-11 | Nghiệm thu cả trang trên app chạy, so với bản thiết kế | L1 | Claude | 01…06 · 10 (07 khi `U-139` đóng) | — |
| YEUTHICHMOI-12 | Khối *Tạo món yêu thích* thiếu dải bốn bước của bản thiết kế | L1 | Codex làm, Claude duyệt | 11 | — |
| YEUTHICHMOI-13 | Dòng yêu thích rời thực đơn không hiện được tên món và lựa chọn | L2 | Claude thiết kế | 11 | — |
| YEUTHICHMOI-14 | Món yêu thích đã ngừng bán không hiện ảnh | L2 | Claude thiết kế và làm | 13 | — |

<a id="yeuthichmoi-01"></a>
## YEUTHICHMOI-01 — Cỡ chữ, lời mở, dải ba số đếm và các trạng thái

**Vì sao.** Trang thật đặt chữ thân 12 px (`.yt-theme`), dưới mức 14–16 px của ui-ux-pro-max (ưu tiên 6); bản thiết kế khối
`LoiMo` · `DemNhanh` có dải ba ô *N món yêu thích · N còn bán hôm nay · N bộ món*; khối `MoiDangNhap` thêm hai dòng lợi ích;
trạng thái rỗng có câu *Bấm tim ở món bất kỳ trong thực đơn…*.

**Acceptance.**
- A1 — Chữ thân ≥ 14 px trong `.yt-theme`; năm bậc chữ của bản thiết kế (12 · 13 · 15 · 18 · 24). Test CSS đọc `yeu-thich.css`.
- A2 — `DemNhanh` đếm từ `GET /customer-accounts/current/favourites`: số dòng, số dòng `available`, số bộ (`sets.length`);
  ẩn khi chưa đăng nhập và lúc tải lần đầu. Test: ba số đúng với dữ liệu giả có một dòng hết bán.
- A3 — `MoiDangNhap` có hai dòng lợi ích và nút *Đăng nhập*; rỗng có câu và nút *Xem thực đơn* như bản thiết kế. Test chữ.
- A4 — Ax-1…Ax-3 (khối `KhungKhach · tiêu đề`, `LoiMo`, `DemNhanh`, `MoiDangNhap`, `LoiDocKhach`).

**Scope.** `fe/src/components/khach/yeu-thich.tsx`, `fe/src/components/khach/yeu-thich/yeu-thich.css`,
`fe/src/app/khach/yeu-thich/`, `docs/product/4-fe/01-khung-fe.md`. **Đứng trên:** `01-khung-fe.md` §2 dòng `/khach/yeu-thich`,
§6 *Chỉ báo tải*, *Mất kết nối*; ADR-152. **Nhận việc** 2026-12-21 — Claude Code tự làm (chủ repo: *"hãy làm tiếp các task
trên"*; Codex hết hạn mức tới 2027-01-10), nhánh `YEUTHICHMOI`, worktree `../lean_wt/YEUTHICHMOI`, gốc `P4A-01`; **chưa duyệt
độc lập**. Đổi: `.yt-theme` 15 px, nút 14 px, mô tả 13 px, nhãn nhỏ 12 px; `DemNhanh` trong `yeu-thich.tsx`; hai dòng lợi ích ở
thẻ mời; rỗng thành tiêu đề + câu hướng dẫn. **Lệch Acceptance có lý do:** A1 nói *năm bậc 12 · 13 · 15 · 18 · 24* nhưng chính bản
thiết kế dùng chín cỡ (12…24), nên test đo điều đo được: thân ≥ 14 px và phần trang không cỡ nào dưới 12 px; màn dựng (còn 8–11 px)
để YEUTHICHMOI-06. Bằng chứng: `yeu-thich-css.test.ts`, ca `YEUTHICHMOI-01` ở `yeu-thich.test.tsx`, ca rỗng `bo-mon.test.tsx`;
ảnh `that-*` cạnh `mau-*` và `do.json` (`scrollWidth` 390, điều khiển của khối ≥ 44 px, không `pageerror`) ở
`../lean_wt/_claude_logs/YEUTHICHMOI-01/`. Còn lại ngoài bước: chữ 9 px *Chưa có ảnh* của `AnhSanPham` (dùng chung, chủ quán);
nút *Sửa · Xoá · Thêm vào giỏ* của thẻ bộ 32 px → YEUTHICHMOI-04; chân trang còn hiện khi rỗng → YEUTHICHMOI-03.

<a id="yeuthichmoi-02"></a>
## YEUTHICHMOI-02 — Thẻ món nằm ngang, thanh lọc ba ô, dạng Danh sách · Gọn

**Vì sao.** Khối `TheDong` của bản thiết kế: ảnh 88 px bên trái có nút tim 44 px, tên + nhãn *Món lẻ · Combo · Tạm hết*, lựa
chọn thành nhãn nhỏ (combo: *Thành phần* gập), giá + − số + cùng hàng, nút *Thêm vào giỏ* **viền** để chỉ *Thêm tất cả vào
giỏ* là nút cam đặc. `BoChonLocCham` là thanh chia ba ô *Tất cả (N) · Món lẻ (N) · Combo (N)*, nút dạng xem ngay dưới.
Dạng *Danh sách* ảnh 52 px, *Gọn* chia nhóm *Còn bán · Tạm hết*, nút + tròn 44 px.

**Acceptance.**
- A1 — Thẻ theo bố cục trên; dòng tạm hết ảnh xám, nhãn chữ *Tạm hết*, *Không tính giá*, nút *Tạm hết hôm nay* tắt. Test vai,
  nhãn và trạng thái nút.
- A2 — Đường gọi không đổi: tim gửi `POST …/favourites/{id}/removal`, − + gửi `PUT …/favourites/{id}`, giá từ
  `useGiaCacNhom`. Test hiện có xanh.
- A3 — Ba dạng cùng dữ liệu, cùng thứ tự, không bớt tín hiệu (`ChuyenDangXem`, `01-khung-fe.md` §4). Test đổi dạng.
- A4 — Ax-1…Ax-3 (khối `MonYeuThich`, `BoChonLocCham`, `ChuyenDangXem`, `TheDong`).

**Scope.** `fe/src/components/khach/yeu-thich.tsx`, `fe/src/components/khach/yeu-thich/the.tsx`,
`fe/src/components/khach/yeu-thich/yeu-thich.css`, `fe/src/app/khach/yeu-thich/`. **Đứng trên:** `01-khung-fe.md` §4 hàng
`ChuyenDangXem`, §6 *Danh sách*, *Số tiền*. **Nhận việc** 2026-12-21 — Claude Code tự làm, cùng nhánh và worktree với
YEUTHICHMOI-01; **chưa duyệt độc lập**. Đổi: thẻ 88 px bo 18, tim vùng 44 px vòng 30 px, nhãn *Món lẻ · Combo · Tạm hết* (viền
đứt), giá cam, − số + bo tròn, *Thêm vào giỏ* viền cam; thanh lọc chia ba ô trên nền muted; *Hiển thị* + ba nút liền viền (nút
chọn nền cam nhạt, chỉ CSS lớp `.yt-views` — `ChuyenDangXem` dùng chung không đổi); dòng 52 px, tên kèm ×số, nút + tròn cam nhạt;
lọc ra rỗng ghi *Không có món nào trong nhóm này.* **Lệch bản thiết kế có lý do:** món lẻ còn bán giữ nút đổi lựa chọn
(`LuaChonDanhSach`, T-367) thay vì nhãn chỉ xem — bản thiết kế không có đổi lựa chọn, bỏ đi là bớt tính năng; nhãn chỉ xem dùng
khi món hết bán hay không có nhóm lựa chọn. Bằng chứng: hai ca `YEUTHICHMOI-02` ở `yeu-thich.test.tsx`, ca YEUTHICH-04/05 cũ xanh;
ảnh và `do.json` (`scrollWidth` 390, không điều khiển < 44 px) ở `../lean_wt/_claude_logs/YEUTHICHMOI-02/`.

<a id="yeuthichmoi-03"></a>
## YEUTHICHMOI-03 — Thanh dính đáy: tạm tính · *Lưu thành bộ* · *Thêm tất cả vào giỏ*

**Vì sao.** Khối `ThanhHanhDongDay · Thêm tất cả` của bản thiết kế dính ngay trên `ThanhTabKhach`: dòng *N phần · N món còn
bán* + tổng `total_vnd`, hàng nút *Lưu thành bộ* (viền) · *Thêm tất cả vào giỏ* (cam, 48 px). Nội dung có đệm đáy bằng chiều
cao thanh để món cuối không bị che (ui-ux-pro-max *sticky không che nội dung*). Câu *Đã thêm … vào giỏ hàng* hiện trên thanh,
có *Xem giỏ hàng* chỉ khi vừa thêm giỏ.

**Acceptance.**
- A1 — Thanh dính khi cuộn; ẩn khi chưa đăng nhập, rỗng, đang tải lần đầu; hai nút tắt khi không có món còn bán. Test.
- A2 — Tổng là `total_vnd` của báo giá danh sách tim, *Đang tính giá…* khi đang tính; FE không cộng. Test.
- A3 — Đo: đáy thẻ món cuối cách mép trên thanh ≥ 16 px khi cuộn hết; thanh không che nút chat nổi (nút chat nâng lên như
  QR-15 nếu cần).
- A4 — Ax-1…Ax-3.

**Scope.** `fe/src/components/khach/yeu-thich.tsx`, `fe/src/components/khach/yeu-thich/yeu-thich.css`,
`fe/src/app/khach/yeu-thich/`; dùng `ThanhHanhDongDay` nếu khớp, không sửa nó. **Đứng trên:** `01-khung-fe.md` §4 hàng
`ThanhHanhDongDay`, `ThanhTabKhach`; ADR-152 điểm 10. **Nhận việc** 2026-12-21 — Claude Code tự làm, cùng nhánh và worktree;
**chưa duyệt độc lập**. Không dùng `ThanhHanhDongDay`: nó dính đáy vùng cuộn của hộp thoại, còn thanh này dính cửa sổ trên thanh
tab — dựng `.yt-bar` riêng trong `yeu-thich.tsx` (fixed, đáy = cao thanh tab 3.5rem + viền), không sửa component dùng chung. Câu
*Đã thêm … vào giỏ hàng* + *Xem giỏ hàng* nổi trên thanh rồi tự ẩn sau 5 giây. Nút sáng/tối nổi góc trái sẽ bị thanh che, nên
trang truyền bản `dau` của `ChuyenGiaoDien` vào `hanhDong` của `KhungKhach` (đầu trang, như bản thiết kế; nút nổi tự ẩn — T-230).
Bảng chat mở từ mục *Chat* của thanh tab là lớp phủ, không nâng. Đo 390 px: thẻ cuối cách mép trên thanh 29 px khi cuộn hết, đáy
thanh trùng mép trên thanh tab (787 px), không cuộn ngang. Bằng chứng: ba ca `YEUTHICHMOI-03` ở `yeu-thich.test.tsx`, ca đếm phần
ở `bo-mon.test.tsx` đổi chữ; ảnh, `that-*-cuoi.png`, `do.json` ở `../lean_wt/_claude_logs/YEUTHICHMOI-03/`.

<a id="yeuthichmoi-04"></a>
## YEUTHICHMOI-04 — Thẻ bộ món: dòng mô tả nhân, hàng nút, hỏi lại trước khi xoá

**Vì sao.** Khối `TheBo`: đầu thẻ ô ảnh 64 px (bước này chỉ dựng **ô trống viền đứt có biểu tượng**, chưa bấm được — ảnh thật
ở bước 10) + tên + nhãn *Bộ món riêng · Bộ đã lưu*; mỗi dòng *N× Tên* kèm một dòng mô tả lựa chọn (nhân, lượng nhân, trứng,
rau — đọc tên từ `GET /menu` như `MoTaDong`); chân *N phần* + giá; hàng nút *Thêm vào giỏ* (cả hàng) trên *Sửa* · *Xoá*.
Xoá một bộ là không lấy lại được nên hỏi lại kèm tên (`HoiXoaBo`: *Xoá bộ "…"?* · *Giữ bộ* · *Xoá bộ*), theo ui-ux-pro-max
*Confirmation Dialogs*; bỏ tim một món **giữ** như cũ (bấm là bỏ).

**Acceptance.**
- A1 — Bấm *Xoá* mở `Dialog` hỏi lại có tên bộ; *Giữ bộ* không gửi gì, focus về nút *Xoá*; *Xoá bộ* gửi đúng một
  `POST …/favourite-sets/{id}/removal`. Test cả hai nhánh và bấm lặp.
- A2 — Dòng bộ có mô tả lựa chọn; dòng hết bán gạch, nhãn *Tạm hết*; giá là số báo giá của bộ. Test.
- A3 — Dạng Danh sách · Gọn của bộ (`DongBo`) có ô ảnh 52 px (ô trống ở bước này).
- A4 — Ax-1…Ax-3 (khối `BoMonCuaBan`, `TheBo`, `HoiXoaBo`, `NganDay · Bộ đã lưu`).

**Scope.** `fe/src/components/khach/yeu-thich.tsx`, `fe/src/components/khach/yeu-thich/the.tsx`,
`fe/src/components/khach/yeu-thich/yeu-thich.css`, `fe/src/app/khach/yeu-thich/`. **Đứng trên:** `01-khung-fe.md` §4 hàng
`Dialog`, §6 *Gửi*, *Sau ghi*. **Nhận việc** 2026-12-21 — Claude Code tự làm, cùng nhánh và worktree; **chưa duyệt độc lập**.
`TheBo` viết lại: ô ảnh 64 px viền đứt *Thêm ảnh* (`aria-hidden`, chưa bấm được), tên + nhãn tim, dòng `N×` kèm `MoTaDong`, dòng hết
bán gạch + *Tạm hết*, chân *N phần* + giá báo giá (*Không có món còn bán* khi không còn gì), hàng *Thêm vào giỏ* (cam nhạt, cả hàng)
trên *Sửa · Xoá* (tên trợ năng *Sửa bộ …* · *Xoá bộ …*); *Xoá* là `DialogTrigger` mở `Dialog` `role="alertdialog"` *Xoá bộ "…"?*
— Radix trả tiêu điểm về nút *Xoá*; khoá gửi của `useGhiYeuThich` chặn bấm lặp. `DongBo` đổi tim thành ô 52 px viền đứt. Chân thẻ
bộ đã lưu giờ cũng có *N phần* như bộ riêng (bản thiết kế). Bằng chứng: ca xoá cũ của `bo-mon.test.tsx` đổi sang bấm qua hộp hỏi
(hai lần bấm *Xoá bộ* vẫn một lời gọi), ba ca `YEUTHICHMOI-04` mới; ảnh `that-*-thebo.png`, `that-*-hoixoa.png`, `do.json` (mọi nút
thẻ bộ và hộp hỏi 44 px) ở `../lean_wt/_claude_logs/YEUTHICHMOI-04/`.

<a id="yeuthichmoi-05"></a>
## YEUTHICHMOI-05 — Nút *Xem tổng số bánh, giò, trứng*

**Vì sao.** Lời chủ repo: cần nút hiện *tổng số lượng từng sản phẩm trong suất yêu thích, ví dụ 12 bánh, 3 trứng*. Khối
`DemThanhPhan` của bản thiết kế: nút viền đứt cùng chữ với trang QR (*Xem tổng số bánh, giò, trứng*, QR-08), mở bốn ô
*Bánh cuốn N cái* (chia theo nhân) · *Bánh trứng N quả* (theo loại chín/tái/vàng, theo nhân) · *Giò N chiếc* · *Canh bánh
cuốn N bát* (theo rau); dòng tạm hết không đếm (*Không đếm dòng tạm hết.*). Cùng khối hiện trong phiếu bếp và ở bước Đặt tên.

**Acceptance.**
- A1 — Số đếm từ **báo giá** của bộ (`useGiaCacNhom` → `PriceLine.components`, `portions`), bằng `demGio` của
  `fe/src/components/shared/dem-thanh-phan.ts`; phần *theo nhân* đọc `options` của từng suất trong báo giá — nếu cần hàm mới
  thì thêm vào cùng file tầng 2 (không chép logic đếm vào trang). Test: bộ *2 Suất trứng (4 Thịt + 4 Mộc nhĩ bánh) + 1 Suất
  giò (3 Thịt + 1 Mộc nhĩ)* ra *12 cái · Thịt 7 · Mộc nhĩ 5* — dữ liệu giả của báo giá, không phải FE tự nhân.
- A2 — Đang tính giá thì khối ghi *Đang tính…*, lỗi báo giá thì ghi không đếm được, không đoán. Test.
- A3 — Nút có `aria-expanded` + `aria-controls`; mở/đóng chỉ trong lần mở trang. Test.
- A4 — Ax-1…Ax-3 (khối `DemThanhPhan` ở `TheBo`, `PhieuBep`, bước 4).

**Scope.** `fe/src/components/khach/yeu-thich/`, `fe/src/components/shared/dem-thanh-phan.ts`,
`fe/src/app/khach/yeu-thich/`, `docs/product/4-fe/01-khung-fe.md` (dòng §4 nếu thêm hàm dùng chung). **Đứng trên:**
`01-khung-fe.md` §6 *Số tiền*; dòng `PhieuKhach` §4 (QR-08, DKL-06). **Nhận việc** 2026-12-21 — Claude Code tự làm, cùng
nhánh và worktree; **chưa duyệt độc lập**. Hàm mới `demChiTiet` ở `fe/src/components/shared/dem-thanh-phan.ts` (tầng 2, cùng file
`demGio`): chia bánh, trứng theo nhóm *Nhân* và canh theo nhóm *Rau* đọc từ `options` của từng suất trong báo giá; dòng §4 của
`01-khung-fe.md` thêm tên hàm và nơi dùng. Khối `DemThanhPhanBo` (`yeu-thich/dem-thanh-phan.tsx`) dùng ở thẻ bộ, cuối phiếu bếp và
bước *Đặt tên*; báo giá của nhóm chỉ gồm dòng còn bán nên dòng tạm hết không được đếm (*Không đếm dòng tạm hết.*). Bằng chứng:
`dem-thanh-phan.test.tsx` — ca A1 *12 cái · Thịt 7 · Mộc nhĩ 5* trên báo giá giả, mở/đóng `aria-expanded` · `aria-controls`, lỗi
báo giá không đếm, đang tính ghi *Đang tính…*; ảnh `that-*-thebo.png` (khối mở) ở `../lean_wt/_claude_logs/YEUTHICHMOI-05/`.

<a id="yeuthichmoi-06"></a>
## YEUTHICHMOI-06 — Màn dựng: bước 3 *Chọn canh*, vạch tiến độ, ô chọn có ảnh, lý do nút tắt

**Vì sao.** Lời chủ repo: *"bước 3 món ăn kèm bỏ giò chỉ để chọn canh đặt tên bước 3 là chọn canh"*. Khối `DungBoMon`:
bốn bước *Chọn bánh · Chọn nhân · Chọn canh · Đặt tên* với vạch 4 px trên chữ (bước đã qua bấm lùi được,
`aria-current="step"`); ô chọn ở bước 1 có ảnh 4:3, nút + 32 px trên ảnh, số đếm trên ô, ô hết bán xám *Tạm hết hôm nay*;
nút *Chỉ chọn món kèm* đổi *Chỉ chọn canh*; bước 3 chỉ có `KhungDemLuaChon` của canh; lý do nút *Tiếp* tắt hiện ngay trên
hàng nút (`aria-describedby`); bước 4 câu *Tên bộ cần từ 1 đến 60 ký tự* chỉ đỏ sau khi khách đã gõ. Bấm ô, ± bát canh,
− + phiếu bếp thì tiêu điểm giữ ở nút vừa bấm.

**Acceptance.**
- A1 — Bước 3 không có ô món nào ngoài khung đếm canh; tên bước *Chọn canh* ở thanh bước, tiêu đề, nút đi tiếp. Test
  (`dung-dia.test.tsx` đổi ca *Món kèm*).
- A2 — Lý do nút tắt nối `aria-describedby`; câu tên đỏ chỉ sau khi gõ. Test.
- A3 — Sau bấm ô chọn / ± canh, `document.activeElement` là nút ấy (hoặc tiêu đề bước khi nút tắt). Test.
- A4 — Luật lưu bộ (≤ 20 dòng · 1–99 · tên 1–60 · dòng hết bán phải bỏ) và đường gọi giữ nguyên; test cũ xanh.
- A5 — Ax-1…Ax-3 (khối `DungBoMon · đầu`, `· bốn bước`, `· lưới chọn`, `PhieuBep`, `KhungDemLuaChon`); cả bố cục ≥ 1024 px
  (lưới ba cột · phiếu dính phải) không vỡ.

**Scope.** `fe/src/components/khach/yeu-thich/` (`dung-dia.tsx`, `the-chon.tsx`, `phieu-bep.tsx`, `yeu-thich.css`),
`fe/src/app/khach/yeu-thich/`, `docs/product/4-fe/01-khung-fe.md`. **Đứng trên:** `01-khung-fe.md` §2 dòng `/khach/yeu-thich`
(T-508), §6 *Gửi*; ADR-152. **Nhận việc** 2026-12-21 — Claude Code tự làm, cùng nhánh và worktree; **chưa duyệt độc lập**.
Phần lớn khung đã có từ YEUTHICH-08 (vạch tiến độ, ô 4:3 có + và số đếm, phiếu gập, lý do nút tắt nối `aria-describedby`); bước
này đổi: bước 3 *Chọn canh* (thanh bước, tiêu đề, nút đi tiếp, câu mô tả), chỉ còn `KhungDemLuaChon`, *Chỉ chọn canh →*; câu tên
bộ chỉ đỏ và `role="alert"` sau khi gõ hay bấm Lưu (`data-loi`); khi nút vừa bấm tắt hay biến mất thì tiêu điểm về tiêu đề bước;
mọi cỡ chữ màn dựng ≥ 12 px (test CSS nay đọc cả file). Dòng §2 `/khach/yeu-thich` của `01-khung-fe.md` ghi luật bước 3. Test cũ
đổi theo: ca 20 dòng dùng món có nhân ở bước 1; ca *Miễn phí* của Giò đi qua ô thả tim; bộ soạn ở `bo-mon.test.tsx` chọn canh có
nhóm *Rau*; ca tên rỗng chưa gõ chỉ đòi câu lý do (không còn là alert). Bằng chứng: bốn ca `YEUTHICHMOI-06` ở `dung-dia.test.tsx`;
ảnh bốn bước 390 px sáng/tối và 1024 px, `do.json` (không cuộn ngang, không điều khiển < 44 px, tiêu điểm còn ở ô sau khi bấm) ở
`../lean_wt/_claude_logs/YEUTHICHMOI-06/`.

<a id="yeuthichmoi-07"></a>
## YEUTHICHMOI-07 — Màn dựng: *Chia theo từng cái* và *Hỗn hợp* ở bước Chọn nhân

**`U-139` đóng 2026-12-21** — chủ repo trả lời *"có nhé"*: cho chia tự do trong dòng combo (`master_plan/shop-facts.md`
§4.6 luật 7 *Sửa đổi*).

**Vì sao.** Lời chủ repo: *"chọn nhân cụ thể hơn … có 12 bánh thì có 5 mộc nhĩ và 7 thịt"*. Khối `DungBoMon` bước *Chọn
nhân*: với dòng **combo** (Suất trứng, Suất giò, Combo Đầy đủ — ADR-129), hai nút *Cùng một nhân* · *Chia theo từng cái*;
khi chia, mỗi thành phần nhận nhân (bánh cuốn, bánh trứng) một khung đếm bốn loại nhân đọc từ nhóm *Nhân* của `GET /menu`,
thanh tiến độ, *Đã chia đủ N/N* hay *Còn N cái chưa chọn nhân* (khi còn thiếu thì nút đi tiếp tắt, lý do nêu tên món); nút
*Hỗn hợp: nửa Thịt · nửa Mộc nhĩ* rải theo luật T-271. Món lẻ giữ một nhân một dòng (luật 7 §4.6).

**Acceptance.**
- A1 — Dòng gửi lên là `portions` tách theo lựa chọn, tổng mỗi món = số phần × số combo (`03-ham-gia.md` §1.1); số phần mỗi
  combo đọc từ `GET /menu` (`combo.items`), không viết cứng 4/5. Test: 2 Suất trứng chia *4 Thịt + 4 Mộc nhĩ* gửi đúng hai
  suất bánh cuốn ×4 khác lựa chọn.
- A2 — *Hỗn hợp* gọi cùng hàm rải của trang QR (`lua-chon-the.tsx`), nâng lên tầng 2 nếu dùng ở hai nơi (`01-khung-fe.md`
  §4 *Ba tầng*). Test 1 Suất trứng → 3 bánh Thịt, 1 bánh + trứng Mộc nhĩ.
- A3 — Đổi số lượng dòng đã chia: bớt thì gỡ từ cuối, thêm thì để khách chia phần mới (lý do nút tắt nói rõ). Test.
- A4 — Giá chỉ từ báo giá; lỗi `combo_portions_mismatch`, `option_combination_invalid` hiện lời tiếng Việt. Test.
- A5 — Ax-1…Ax-3.

**Scope.** `fe/src/components/khach/yeu-thich/`, `fe/src/app/ban/_components/lua-chon-the.tsx` (chỉ khi nâng hàm rải),
`fe/src/components/shared/`, `fe/src/app/khach/yeu-thich/`, `docs/product/4-fe/01-khung-fe.md`. **Đứng trên:**
`master_plan/shop-facts.md` §4.4 (*Hỗn hợp*), §4.6 luật 7; ADR-129; `U-139`. **Nhận việc:** Claude tự làm 2026-12-21 (Codex
hết hạn mức tới 2027-01-10), **chưa duyệt độc lập**; nhánh `YEUTHICHMOI` ở worktree `../lean_wt/YEUTHICHMOI`. Ghi lời `U-139`:
luật 7 §4.6 và câu §4.5 của shop-facts, `docs/product/0-ba/ban-hang/04-gia-thanh-toan.md`, câu dời xuống *Đã có lời giải*;
ba điểm còn là suy luận (món lẻ vẫn một nhân một dòng, bếp làm số lẻ, trang gọi món khác chưa chia) ghi ngay dưới luật 7.
Code: `chia-nhan.tsx` mới (`KhungChiaNhan` và các hàm đếm, dựng suất); `dung-dia.tsx` thêm hai nút chế độ, chip *Cùng một nhân*
gộp nhóm của mọi món trong combo, khung đếm, *Hỗn hợp*, *Lượng nhân* chung; bộ đã lưu có suất khác nhân mở sẵn ở chế độ chia;
`phieu-bep.tsx` chỉ đem dòng chia đủ đi tính giá. **Lệch có lý do:** A2 nói nâng hàm rải từ `lua-chon-the.tsx`, nhưng hàm thật
nằm ở `thuc-don-khach.tsx` — đã nâng `chiaNhan` · `coHonHop` · `nhanRieng` sang `components/shared/bo-soan-mon.tsx` (tầng 2) và
thêm file ấy vào scope. Chế độ chia mở ra từ lựa chọn hiện có (đủ số, mọi cái một nhân) thay vì từ 0 như bản thiết kế, để
khách không bị chặn ngay khi bấm; *Hỗn hợp* vẫn rải lại cả dòng. Lời `combo_portions_mismatch` đổi thành *"Số cái đã chia nhân
chưa khớp số lượng combo. Hãy chia lại nhân của combo."*. Nhóm *Nhân* so khớp đúng chữ như hàm rải của QR (fixture cũ tên
"NHÂN" giữ hành vi cũ). Bằng chứng: `fe/src/app/khach/yeu-thich/chia-nhan.test.tsx` 6 ca (A1 ba ca, A2, A3, A4); vitest thư mục
yêu thích 84 ca và `src/app/ban` 122 ca xanh; ảnh 390 px sáng/tối và 1024 px, `do.json` (không cuộn ngang, không điều khiển
< 44 px, lý do nút tắt) ở `../lean_wt/_claude_logs/YEUTHICHMOI-07/`.

<a id="yeuthichmoi-08"></a>
## YEUTHICHMOI-08 — ADR ảnh bộ món

**Vì sao.** Lời chủ repo: *"món yêu thích có ảnh có thể đem 1 số ảnh có sẵn để cho khách chọn nếu không chọn dc hãy để mặc
định ô trống"*. `FavouriteSet` (`docs/product/3-be/openapi.yaml`) và bảng bộ yêu thích chưa có trường ảnh.

**Việc.** Claude viết ADR, chủ repo duyệt, chốt: (a) lưu **khoá ảnh** (chuỗi trong danh sách cố định) hay mã món mà ảnh đại
diện; (b) danh sách ảnh hợp lệ sống ở đâu (hằng số backend · bảng · thư mục `fe/public/images/san-pham/`) và ai thêm ảnh;
(c) `null` = chưa chọn ⇒ FE vẽ ô trống có biểu tượng; (d) ảnh bị bỏ khỏi danh sách thì bộ cũ hiện gì; (e) đổi ảnh là `PUT`
bộ hiện có hay cửa riêng. **Acceptance.** A1 — ADR có lời chọn, ngày, người duyệt; dòng §2 `CLAUDE.md` không đổi nếu owner
không đổi. **Nhận việc:** Claude 2026-12-21. Chủ repo chọn trong câu hỏi có sẵn phương án: **danh sách cố định**, ảnh bị bỏ
thì **về ô trống**. Viết thành **ADR-168** (`docs/decisions.md`): cột `image_key` (null = ô trống), danh sách là enum
`FavouriteSetImageKey` của hợp đồng (chín khoá theo bản thiết kế), database chỉ kiểm dạng, đọc trả null cho khoá rời danh
sách, đổi ảnh qua `POST`/`PUT` bộ đang có. Dòng §2 `CLAUDE.md` không đổi (owner không đổi). Bước 09 và 10 đọc ADR này.

<a id="yeuthichmoi-09"></a>
## YEUTHICHMOI-09 — Cột và trường API ảnh của bộ món

**Acceptance** (chốt lại sau ADR ở bước 08).
- A1 — Migration thêm cột ảnh vào bảng bộ yêu thích (`null` được), ràng buộc theo ADR; file `docs/product/2-db/` của lát
  (thêm file mới, không ghi đè — `CLAUDE.md` §2 dòng *Schema*).
- A2 — `FavouriteSet` trả trường ảnh; thân `POST`/`PUT favourite-sets` nhận trường ảnh (thiếu = `null`); khoá ngoài danh sách
  bị từ chối bằng mã lỗi có trong bảng tên từ chối → mã; phiên bản hợp đồng tăng (Gate 1g).
- A3 — Test backend (test trước, Claude viết): lưu, đọc, đổi, bỏ ảnh; khoá lạ bị từ chối; bộ cũ không ảnh vẫn đọc được.
- A4 — `scripts/db-check.sh`, `scripts/be-check.sh`, `./scripts/gate.sh` xanh.

**Scope.** `db/migrations/`, `docs/product/2-db/`, `be/internal/yeuthich/`, `docs/product/3-be/openapi.yaml`,
`docs/product/3-be/01-hop-dong-api.md` (nếu thêm mã lỗi), `fe/src/lib/api/schema.d.ts` (sinh lại). **Đứng trên:** ADR bước
08; ADR-053, ADR-084. **Nhận việc:** Claude tự làm 2026-12-21 (Codex hết hạn mức), test viết trước: `db/tests/yt09_favourite_set_image_key.sql` và
`TestI045_AnhBoMonTheoADR168` · `TestI045_DanhSachAnhBoKhopHopDong` (`be/internal/yeuthich/http_test.go`); **chưa duyệt độc
lập**. Migration `20261221100000_anh_bo_mon` (bước 68), tài liệu `docs/product/2-db/43-luoc-do-anh-bo-mon.md`, dòng §2
`CLAUDE.md` thêm file ấy; hợp đồng `0.118.0` (enum `FavouriteSetImageKey`, `FavouriteSet.image_key`, thân `POST`/`PUT` nhận
`image_key`); `schema.ts` sinh lại. **Lệch có lý do:** (1) cột tên `image_code`, không phải `image_key` như ADR-168 viết lúc
đầu — `QD-61` buộc mã giá trị mang hậu tố `_code` (QD-60 · QD-62 đỏ khi cột là `image_key`); API giữ `image_key`, ADR-168
điểm 1 và 3 đã sửa tên cột cùng lượt. (2) Khoá ngoài danh sách trả `invalid_request` field `image_key` (lỗi hình), không thêm
mã lỗi nên `01-hop-dong-api.md` chỉ thêm dòng lịch sử phiên bản. (3) Tên test theo `QC-17` mang `I045`. (4) ADR-145 điểm 3
thêm *Sửa đổi* trỏ ADR-168; test YT-03 đọc lại danh sách cột kèm `image_code`; helper `doc` của test backend nay chỉ cấm
`image_url` · `image_code` (ảnh thực đơn). (5) File type FE là `fe/src/lib/api/schema.ts` (phiếu ghi `schema.d.ts`); hai
fixture test FE thêm `image_key: null` cho kiểu mới. Bằng chứng: `./scripts/db-check.sh` PASS (68 bước, 81 file test),
`./scripts/be-check.sh`, `./scripts/gate.sh`.

<a id="yeuthichmoi-10"></a>
## YEUTHICHMOI-10 — FE chọn ảnh bộ món

**Vì sao.** Khối `ChonAnhBo` (lưới bốn cột, ô đầu *Không ảnh* viền đứt có biểu tượng ảnh-thêm, chọn sẵn), ở ba chỗ: bước
*Đặt tên* của màn dựng (dưới ô tên, *không bắt buộc*), hộp *Lưu thành bộ* (`HopLuuBo`), và ngăn `NganDay · Chọn ảnh bộ` mở
từ ô ảnh của thẻ bộ (*Chọn ảnh cho bộ …* / *Đổi ảnh cho bộ …*, nút *Dùng ảnh này*). Bộ chưa có ảnh: ô 64 px viền đứt, biểu
tượng, chữ *Thêm ảnh*; có ảnh: ảnh + nút bút nhỏ.

**Acceptance.**
- A1 — Lưới là nhóm radio thật (`fieldset` + `legend`), mỗi ô có tên trợ năng, ô ≥ 44 px, ô đang chọn có dấu và viền. Test.
- A2 — Chọn ảnh ở ba chỗ gửi đúng trường ảnh của bước 09 qua `POST`/`PUT favourite-sets` một lần; sau ghi chỉ invalidate
  rồi đọc lại (ADR-102). Test.
- A3 — Danh sách ảnh lấy theo ADR bước 08 (không viết cứng chín ảnh của bản thiết kế nếu ADR chọn nguồn khác). Test.
- A4 — Ax-1…Ax-3 (khối `ChonAnhBo`, `NganDay · Chọn ảnh bộ`, `HopLuuBo`, ô ảnh của `TheBo`).

**Scope.** `fe/src/components/khach/yeu-thich/`, `fe/src/components/khach/yeu-thich.tsx`, `fe/src/app/khach/yeu-thich/`,
`docs/product/4-fe/01-khung-fe.md`. **Đứng trên:** ADR bước 08; `01-khung-fe.md` §6 *Sau ghi*. **Nhận việc:** Claude tự làm 2026-12-21 (Codex hết
hạn mức), **chưa duyệt độc lập**, nhánh `YEUTHICHMOI`. Khối mới `fe/src/components/khach/yeu-thich/anh-bo.tsx`: `ANH_BO`
(`Record<FavouriteSetImageKey, …>` khoá → tệp và tên trợ năng), `ChonAnhBo` (`fieldset` + `legend`, radio ẩn trong ô
`label` ≥ 44 px, ô đầu *Không dùng ảnh* = `null`), `OAnhBo` (ô ảnh đầu thẻ bộ, *Chọn ảnh cho bộ …* / *Đổi ảnh cho bộ …*) và
ngăn *Ảnh cho bộ* gửi `PUT` bộ với tên + dòng đang có rồi chỉ invalidate. Màn dựng (bước *Đặt tên*, giữ ảnh cũ khi sửa) và
`HopLuuBo` luôn gửi `image_key` (`null` khi không chọn), nên bốn test cũ so thân lệnh ghi thêm `image_key: null`; dạng
Danh sách của bộ hiện ảnh nếu có. Danh sách ô lấy từ `favouriteSetImageKeyValues` sinh từ hợp đồng (A3). Bóng nút bút dùng
`color-mix` trên `--foreground` vì `check-fe-rules` cấm mã màu thẳng như bản thiết kế viết. Bằng chứng: bảy ca
`YEUTHICHMOI-10 ảnh bộ món (ADR-168)` ở `bo-mon.test.tsx` (bỏ `image_key` khỏi PUT của ngăn thì hai ca đỏ); ảnh 390 px
sáng/tối thật cạnh mẫu và số đo (không cuộn ngang, không điều khiển dưới 44 px, không lỗi trang) ở
`../lean_wt/_claude_logs/YEUTHICHMOI-10/`; `./scripts/gate.sh`.

<a id="yeuthichmoi-11"></a>
## YEUTHICHMOI-11 — Nghiệm thu cả trang so với bản thiết kế

**Việc.** Claude chạy `make dev`, đăng nhập một khách có dữ liệu thật (món tim, bộ riêng, bộ đã lưu, một món hết bán), đi
từng khối của bảng *Đối chiếu* ở đầu sổ, chụp 390 và 430 px sáng/tối cạnh bản thiết kế, đo bằng Playwright, chạy một vòng
tạo bộ bốn bước (có ảnh, có canh), lưu, xem tổng, thêm giỏ, xoá bộ có hỏi lại.

**Acceptance.**
- A1 — Bảng đối chiếu khối ↔ ảnh thật ↔ đạt/lệch, mỗi lệch có lý do hoặc task mở; lưu ở `../lean_wt/_claude_logs/YEUTHICHMOI-11/`.
- A2 — Số đo: không cuộn ngang, điều khiển ≥ 44 px, thanh dính không che món cuối, ở cả hai bề rộng và hai chế độ.
- A3 — Dòng `/khach/yeu-thich` §2 của `01-khung-fe.md` trỏ bản thiết kế mới thay `yeu-thich-ui-ux-pro-max.html`.
- A4 — `./scripts/gate.sh` xanh. **Nhận việc:** Claude 2026-12-22, **chưa duyệt độc lập**. Chạy trên database riêng `yt11`
(cổng 5441) cùng backend 8091 và Next 3118 thay `make dev`, để không đổi thực đơn của database dev chung khi cho một món
ngừng bán; khách thử dựng qua API. Bảng đối chiếu, ảnh 390/430 px sáng/tối cạnh mẫu, số đo và vòng thật ở
`../lean_wt/_claude_logs/YEUTHICHMOI-11/` (`doi-chieu.md`, `do.json`). Kết quả: các khối đạt trừ ba chỗ — dải bốn bước
của `TaoMonYeuThich` thiếu (mở YEUTHICHMOI-12), dòng rời thực đơn không có tên (mở YEUTHICHMOI-13), nút đổi lựa chọn
trên thẻ món là lệch cố ý (lý do ở dòng `/khach/yeu-thich` §2 của `01-khung-fe.md`). A3: hai dòng `/khach/yeu-thich` của
`01-khung-fe.md` trỏ bản v2. Tab *Chat* vắng chỉ vì lần chạy không bật cờ chat.

<a id="yeuthichmoi-12"></a>
## YEUTHICHMOI-12 — Dải bốn bước ở khối Tạo món yêu thích

**Vì sao.** Bản thiết kế vẽ trong `TaoMonYeuThich`, trên nút *Tạo món yêu thích*, một dải bốn vòng số *1 Chọn bánh · 2 Chọn
nhân · 3 Chọn canh · 4 Đặt tên* (`<ol class="steps" aria-label="Bốn bước dựng bộ món">`). Bảng đối chiếu đầu sổ không có
dòng cho khối này nên bước 01 bỏ sót; nghiệm thu YEUTHICHMOI-11 bắt được 2026-12-22.

**Acceptance.**
- A1 — Danh sách có thứ tự có nhãn *Bốn bước dựng bộ món*, bốn mục đúng tên bốn bước của màn dựng (một nguồn tên với
  `nhanBuoc` của `dung-dia.tsx`, không chép chữ). Test.
- A2 — Ax-1…Ax-3 (khối `TaoMonYeuThich`).

**Scope.** `fe/src/components/khach/yeu-thich.tsx`, `fe/src/components/khach/yeu-thich/`, `fe/src/app/khach/yeu-thich/`.
**Nhận việc:** Claude 2026-12-22 (Codex hết hạn mức), **chưa duyệt độc lập**, worktree `../lean_wt/YEUTHICHMOI`
nhánh `YEUTHICHMOI`. `nhanBuoc` của `dung-dia.tsx` được xuất ra và `TaoMonYeuThich` (`yeu-thich.tsx`) vẽ
`<ol class="yt-create-steps" aria-label="Bốn bước dựng bộ món">` từ chính mảng ấy, trên nút *Tạo món yêu thích*; CSS
`.yt-create-steps` theo `.steps` của bản thiết kế, màu từ token (`--brand-soft-foreground`, `--card`, viền `color-mix`
trên `--brand`); câu mô tả có dải bước theo sau thì lề dưới 12 px như mẫu. Thẻ mời khi chưa đăng nhập không có dải. Bằng
chứng: hai ca `YEUTHICHMOI-12` ở `yeu-thich.test.tsx` (đỏ trước khi sửa, 93/93 ca của thư mục xanh sau); ảnh 390 px
sáng/tối thật cạnh mẫu và số đo (khối không cuộn ngang, không điều khiển dưới 44 px, không lỗi trang; ảnh thật thấp hơn
mẫu 2 px do chữ nút, không phải lệch cố ý) ở `../lean_wt/_claude_logs/YEUTHICHMOI-12/`; `check-fe-rules`, `fe-check`,
`./scripts/gate.sh` xanh.

**Prompt cho phiên làm YEUTHICHMOI-12 rồi YEUTHICHMOI-13** (2026-12-22, Claude viết theo yêu cầu chủ repo; dán nguyên
khối vào phiên mới):

```text
Tiếp tục lane YEUTHICHMOI (trang Yêu thích làm lại) — sổ mô tả: work/backlog-yeu-thich-moi.md. Làm trong worktree
/Users/monghoaivu/Desktop/code/lean_wt/YEUTHICHMOI (nhánh YEUTHICHMOI), commit ở đó rồi nhập về P4A-01 ở thư mục chính
(git merge --ff-only YEUTHICHMOI; nếu P4A-01 đã tiến thì gộp P4A-01 vào nhánh lane trước, subject commit gộp phải khác
các lần trước; hai lane cùng tăng phiên bản hợp đồng thì lấy số kế tiếp và ghi "đổi từ … khi gộp" như mục T-515 ở
docs/product/3-be/01-hop-dong-api.md §7).
Codex hết hạn mức tới 2027-01-10 nên Claude tự làm, ghi "chưa duyệt độc lập" ở mục Nhận việc.

ĐÃ XONG (đã commit, đã nhập P4A-01): YEUTHICHMOI-01→11. Gần nhất: 09 = cột image_code / trường API image_key (6f637c26,
hợp đồng 0.118.0), 10 = chọn ảnh bộ ở ba chỗ (75ceee59, khối mới fe/src/components/khach/yeu-thich/anh-bo.tsx),
11 = nghiệm thu cả trang (a8524fef; bảng đối chiếu, ảnh, số đo ở ../lean_wt/_claude_logs/YEUTHICHMOI-11/doi-chieu.md).
Nghiệm thu 11 mở hai bước mới, cả hai đang ở Ready trong work/backlog.md.

VIỆC 1 — YEUTHICHMOI-12 (L1, FE): khối TaoMonYeuThich thiếu dải bốn bước "1 Chọn bánh · 2 Chọn nhân · 3 Chọn canh ·
4 Đặt tên" của bản thiết kế (docs/product/4-fe/thiet_ke/styke/yeu-thich-ui-ux-pro-max-v2.html, dòng có
<ol class="steps" aria-label="Bốn bước dựng bộ món">). Acceptance ở mục YEUTHICHMOI-12 của sổ: danh sách có thứ tự,
nhãn "Bốn bước dựng bộ món", tên bước lấy từ một nguồn với nhanBuoc trong fe/src/components/khach/yeu-thich/dung-dia.tsx
(xuất ra dùng chung, không chép chữ), có test; cộng Ax-1…Ax-3 ở đầu sổ.
Cách làm: chuyển dòng sang In Progress (python3 ../_claude_logs/_cong-cu/mv.py YEUTHICHMOI-12, chạy từ gốc worktree),
khai work/scope/YEUTHICHMOI-12.txt theo Scope của mục, nạp skill fe-nhat-quan trước lần sửa đầu dưới fe/, viết test
trước. CSS theo khuôn yeu-thich.css và token trong fe/src/app/globals.css (check-fe-rules cấm mã màu viết thẳng, kể
cả oklch trong box-shadow — dùng color-mix trên token). Chụp/đo 390 px sáng/tối: chép script
../lean_wt/_claude_logs/YEUTHICHMOI-10/chup.js (API giả, chỉ cần dev server: cd fe && npx next dev -p 3117;
NODE_PATH=/Users/monghoaivu/.npm/_npx/e41f203b7505f1fb/node_modules,
CHROME=~/Library/Caches/ms-playwright/chromium_headless_shell-1259/*/chrome-headless-shell). Radio sr-only thì bấm
vào label, không check thẳng input. Xong: ./scripts/gate.sh xanh, tick dòng ("xong <ngày> (Claude tự làm, chưa duyệt
độc lập)"), ghi Nhận việc, commit một task một commit (liệt kê file từ git diff --name-only HEAD +
git ls-files --others, không gồm scope file), nhập về P4A-01.

VIỆC 2 — YEUTHICHMOI-13 (L2): món chủ quán đã ngừng bán biến khỏi GET /menu, còn FavouriteLine chỉ mang mã, nên thẻ
hiện "Món không còn trên thực đơn" / "Lựa chọn không còn trên thực đơn" thay cho tên (ảnh that-day-390-* trong log của
11). CHƯA LÀM CODE: hỏi chủ repo trước bằng AskUserQuestion, câu hỏi tự đứng một mình: (a) đổi hợp đồng — FavouriteLine
mang tên món/combo/lựa chọn, backend đọc từ bảng thực đơn kể cả dòng đã ngừng bán (L2, cần ADR mới, migration nếu cần,
test trước, tăng phiên bản hợp đồng) hay (b) giữ như cũ, chỉ đổi chữ; và chữ "Tạm hết hôm nay" cho món đã NGỪNG BÁN
(khác hết hàng trong ngày) có đúng nghĩa không — phần chữ này là câu hỏi kinh doanh, chưa có lời thì mở U-XXX ở
docs/product/99-unknowns.md (Đang mở), không tự quyết. Có lời rồi mới viết Acceptance và Scope vào mục YEUTHICHMOI-13,
rồi làm như việc 1 (backend: chạy ./scripts/be-check.sh và db-check riêng từng cái, đừng chạy song song — F-088).

Nếu cần nghiệm thu trên app thật với dữ liệu: đừng dùng make dev trên database chung khi phải đổi thực đơn. Dùng
database riêng yt11 (đã dừng, có thể chủ repo đã xoá): COMPOSE_PROJECT_NAME=yt11 DB_PORT=5441 docker compose up -d
--wait db (nếu đã xoá: make setup && make seed-thu với cùng biến, rồi make tai-khoan-dev trỏ BANHCUON_DATABASE_URL cổng
5441 và BANHCUON_BE_URL=http://127.0.0.1:8091); backend: cd be && BANHCUON_ADDR=127.0.0.1:8091
BANHCUON_ORIGIN=http://localhost:3118 BANHCUON_DATABASE_URL=postgres://shop_app:shop_app_dev@127.0.0.1:5441/banhcuon?sslmode=disable
+ các biến BE_ENV khác trong Makefile, go run ./cmd/server; frontend: BANHCUON_BE_URL=http://127.0.0.1:8091 npx next dev
-p 3118. Khách thử 0901234567 / khachthu123; chủ quán chu@quan.test / chuquan123. Script mẫu:
../lean_wt/_claude_logs/YEUTHICHMOI-11/chup.js. Gọi API bằng curl cần header Origin: http://localhost:3118.

Lệnh xoá (rm, docker compose down -v, xoá nhánh/worktree…) đưa cho chủ repo, không tự chạy. Scratchpad bị dọn khi mở
lại phiên — log để ở ../lean_wt/_claude_logs/<MÃ>/. Báo cáo cuối bằng tiếng Việt, văn xuôi; mỗi việc còn mở kèm link
tới dòng nơi nó được ghi.
```

<a id="yeuthichmoi-13"></a>
## YEUTHICHMOI-13 — Dòng yêu thích rời thực đơn không có tên

**Vì sao.** Món chủ quán ngừng bán biến khỏi `GET /menu`, còn `FavouriteLine` chỉ mang mã món và mã lựa chọn, nên thẻ món,
thẻ bộ và dòng bộ hiện *Món không còn trên thực đơn* và *Lựa chọn không còn trên thực đơn* thay vì tên như bản thiết kế
(*Suất bánh cuốn · Chay · Tạm hết hôm nay*). Khách không biết món nào để bỏ. Thấy 2026-12-22 ở YEUTHICHMOI-11 (ảnh
`that-day-390-*`).

**Cần quyết trước khi làm.** Cách đưa tên: (a) `FavouriteLine` thêm tên món · combo · lựa chọn backend đọc từ bảng thực
đơn kể cả dòng đã ngừng bán (đổi hợp đồng, L2); hay (b) giữ như cũ và chỉ đổi chữ. Đây là chọn thiết kế (ADR nếu chọn a),
không phải luật kinh doanh; chữ *Tạm hết hôm nay* cho món đã **ngừng bán** cũng cần chủ repo xem có đúng nghĩa không.

**Lời chủ repo (2026-12-22, câu hỏi có sẵn phương án, phiên Claude).** Chọn **(a) đổi hợp đồng**: dòng yêu thích mang tên
món · combo · lựa chọn, backend đọc từ bảng thực đơn kể cả dòng đã ngừng bán. Về chữ: **giữ *Tạm hết hôm nay*** cho cả món
đã ngừng bán lẫn món hết trong ngày — không đổi chữ, không mở câu hỏi U mới. Thiết kế chi tiết là của phiên (ADR-169), chủ
repo chưa duyệt từng điểm.

**Acceptance.**
- A1 — `FavouriteLine` (dòng gốc, cả trong bộ) có `item_name` (tên món, hoặc tên combo với dòng combo) và `option_names`
  (cùng thứ tự `option_ids`); mỗi suất của dòng combo có `item_name` và `option_names`. Tên đọc từ `menu_item` ·
  `menu_combo` · `menu_option` lúc đọc, **kể cả** món đã ngừng bán, combo ẩn, lựa chọn ẩn; không cất tên vào bảng yêu thích,
  không migration. Test Go `TestI045_*` ở `be/internal/yeuthich/http_test.go` viết trước: dòng món, dòng combo, và dòng
  có món đã ngừng bán vẫn đọc đúng tên.
- A2 — Hợp đồng tăng MINOR `0.118.0` → `0.119.0`, ghi ở `01-hop-dong-api.md` §7; type FE sinh lại; Gate 1g xanh.
- A3 — FE hiện tên từ dòng đọc ra thay cho tra `GET /menu`: thẻ món, thẻ bộ, dòng bộ, dạng Danh sách · Gọn, dải yêu thích ở
  `/ban/[ma]`, và dòng của bộ khi mở sửa ở màn dựng. Dòng ngừng bán hiện đúng tên và lựa chọn, nút vẫn *Tạm hết hôm nay*.
  Lệnh ghi và tính giá vẫn chỉ gửi hình dòng (không mang tên). Test Vitest viết trước.
- A4 — ADR-169 ở `docs/decisions.md`, kèm dòng *Sửa đổi* ở ADR-145 điểm 3.
- A5 — Ax-1…Ax-3 (thẻ món · thẻ bộ có dòng ngừng bán); `./scripts/be-check.sh` chạy riêng (F-088), `./scripts/gate.sh` xanh.

**Scope.** `be/internal/yeuthich/`, `docs/product/3-be/openapi.yaml`, `docs/product/3-be/01-hop-dong-api.md`,
`docs/decisions.md`, `docs/product/4-fe/01-khung-fe.md`, `fe/src/lib/api/schema.ts`, `fe/src/components/khach/yeu-thich.tsx`,
`fe/src/components/khach/yeu-thich/`, `fe/src/app/khach/yeu-thich/`, `fe/src/app/ban/`, `work/backlog.md`,
`work/backlog-yeu-thich-moi.md`, `quality/invariants.md` (dòng *Verification* của I-045), `fe/src/components/khach/nut-tim.test.tsx`
(fixture theo kiểu mới).
**Nhận việc:** Claude 2026-12-22 (Codex hết hạn mức), **chưa duyệt độc lập**, worktree `../lean_wt/YEUTHICHMOI` nhánh
`YEUTHICHMOI`. Backend: `DocDong` (`be/internal/yeuthich/sql/doc_dong.sql`) nối `menu_item` · `menu_combo` · `menu_option`
không lọc ngừng bán; `FavouriteLine` thêm `ItemName` · `OptionNames`, suất là `FavouriteLinePortion` (nhúng
`gia.SuatYeuCau`); `request()` vẫn chỉ đưa hình dòng vào `gia.Tinh`. Chốt *thân đọc không chứa* của test bỏ `item_name`
(giữ `_vnd`, `price`, `image_url`, `image_code`) theo ADR-169. FE: `hienDong` (du-lieu.ts) chỉ để hiện, lệnh ghi vẫn qua
`guiDong`; `tenDong` · `MoTaDong` · `moTaNgan` · `NhanLuaChon` ưu tiên tên dòng mang, dòng đang soạn tra `GET /menu`; màn dựng
gắn tên cho dòng hết bán của bộ đang sửa (dòng ấy chỉ bỏ được nên tên không cũ); dải yêu thích `/ban` dùng `hienDong`. Lệch
cố ý: món ngừng bán hiện khung *Chưa có ảnh* vì ảnh vẫn từ thực đơn (dòng `/khach/yeu-thich` của `01-khung-fe.md`).
Bằng chứng: `TestI045_DongMangTenKeCaNgungBan` (đỏ trước: tên rỗng), 12/12 ca gói `yeuthich`, `./scripts/be-check.sh` 41/41
gói (chạy riêng); Vitest: hai ca `YEUTHICHMOI-13` ở `yeu-thich.test.tsx` cùng năm ca cũ đổi sang tên backend (bảy ca đỏ trước),
một ca ở `qr-yeu-thich.test.tsx` và một ca ở `dung-dia.test.tsx` (đều đỏ khi đưa file sửa về HEAD); `fe-check` 1583 ca; ảnh
390 px sáng/tối thẻ món · thẻ bộ cạnh mẫu và số đo (không cuộn ngang, không điều khiển dưới 44 px, không lỗi trang, không
còn chữ *không còn trên thực đơn*) ở `../lean_wt/_claude_logs/YEUTHICHMOI-13/`; `./scripts/gate.sh` xanh.

## YEUTHICHMOI-14 — Món yêu thích đã ngừng bán không hiện ảnh

**Vì sao.** Lời chủ repo 2026-12-22: *"Món ngừng bán không hiện ảnh"*. Món ngừng bán và combo ẩn rời `GET /menu`, mà ảnh
thẻ yêu thích tra `image_url` của `GET /menu` (`TheDong`, `DongMon` ở `fe/src/components/khach/yeu-thich/the.tsx`; dải yêu
thích `/ban/[ma]`), nên thẻ hiện khung *Chưa có ảnh* thay vì ảnh làm xám như thẻ `data-khoi="TheDong" data-off="true"` của
[bản thiết kế][html]. YEUTHICHMOI-13 ghi đây là lệch cố ý (ADR-169 điểm 3).

**Điều tra trước khi chọn (2026-12-22, Claude).** Ảnh cất trong kho tệp (ADR-142), khoá ở cột `menu_item.image_code` ·
`menu_combo.image_code`. Hai cửa đọc ảnh `GET /menu-items/{id}/image` · `GET /menu-combos/{id}/image` là công khai và chỉ
đọc khoá theo mã, **không lọc** ngừng bán hay ẩn (`be/internal/menu/anh_mon.go` `DocAnh`, `be/internal/combo/anh_combo.go`
`DocAnh`). Vậy không cần mở cửa mới — chỉ còn một phương án: dòng yêu thích mang đường ảnh, như ADR-169 mang tên.

**Acceptance.**
- A1 — `FavouriteLine` (dòng gốc, cả trong bộ) có `image_url`: `/menu-items/{id}/image` hay `/menu-combos/{id}/image` khi
  món · combo có `image_code`, `null` khi chưa có ảnh. Đọc lúc đọc, **kể cả** món đã ngừng bán và combo ẩn; không cất, không
  migration. Suất của dòng combo không mang ảnh. Test Go `TestI045_*` ở `be/internal/yeuthich/http_test.go` viết trước:
  dòng món có ảnh đã ngừng bán vẫn có `image_url`, dòng chưa có ảnh là `null`. Chốt *thân đọc không chứa* của helper
  `doc` bỏ `image_url` (giữ `image_code`, `_vnd`, `price`), sửa dòng *Verification* của I-045 cùng lượt.
- A2 — Hợp đồng tăng MINOR `0.121.0` → `0.122.0` (đổi từ `0.120.0` → `0.121.0` khi gộp `P4A-01` sau TKK-04, 2026-12-22), ghi ở `01-hop-dong-api.md` §7; type FE sinh lại; Gate 1g xanh.
- A3 — FE ưu tiên ảnh dòng mang (thẻ món, dòng bộ, dạng Danh sách · Gọn, dải yêu thích `/ban/[ma]`), dòng đang soạn vẫn tra
  `GET /menu`; dòng hết bán hiện ảnh làm xám theo CSS có sẵn. Lệnh ghi và tính giá không mang ảnh. Test Vitest viết trước.
- A4 — ADR-171 (đổi từ ADR-170 khi gộp sau TKK-04) ở `docs/decisions.md`, kèm dòng *Sửa đổi* ở ADR-169 điểm 3 và ADR-145 điểm 3; bỏ câu lệch cố ý ở dòng
  `/khach/yeu-thich` của `01-khung-fe.md` §2.
- A5 — Ảnh 390 px sáng/tối thẻ món ngừng bán có ảnh xám; `./scripts/be-check.sh` chạy riêng (F-088), `./scripts/fe-check.sh`,
  `./scripts/gate.sh` xanh.

**Scope.** `be/internal/yeuthich/`, `docs/product/3-be/openapi.yaml`, `docs/product/3-be/01-hop-dong-api.md`,
`docs/decisions.md`, `docs/product/4-fe/01-khung-fe.md`, `fe/src/lib/api/schema.ts`, `fe/src/components/khach/`,
`fe/src/app/khach/yeu-thich/`, `fe/src/app/ban/`, `quality/invariants.md` (dòng *Verification* của I-045), `work/backlog.md`,
`work/backlog-yeu-thich-moi.md`.
**Nhận việc:** Claude 2026-12-22 (Codex hết hạn mức), **chưa duyệt độc lập**, worktree `../lean_wt/YEUTHICHMOI` nhánh
`YEUTHICHMOI`, gốc `414ef306` (đã kéo P4A-01 có T-525, nên hợp đồng đi `0.120.0` → `0.121.0`; khi gộp `P4A-01` sau TKK-04 — lane ấy đã lấy `0.121.0` và ADR-170 — đổi thành `0.122.0` và ADR-171, 2026-12-22). Backend: `DocDong`
(`be/internal/yeuthich/sql/doc_dong.sql`) dựng đường ảnh từ `image_code` của `menu_item` · `menu_combo`, chuỗi rỗng khi chưa
có ảnh, `duongAnh` ở `repository.go` đổi thành null; suất combo không mang ảnh. FE: `hienDong` (du-lieu.ts) mang `image_url`;
`anhDong` (the.tsx) ưu tiên ảnh dòng mang, null không tra thực đơn, dòng đang soạn tra `GET /menu`; dùng ở `TheDong`,
`DongMon` và dải yêu thích `/ban`. Bằng chứng: `TestI045_DongMangAnhKeCaNgungBan` (đỏ trước: dòng món ngừng bán `ImageURL`
nil), 13/13 ca gói `yeuthich`, `./scripts/be-check.sh` 41/41 gói (chạy riêng); Vitest: ba ca `YEUTHICHMOI-14` ở
`yeu-thich.test.tsx` và một ca ở `qr-yeu-thich.test.tsx` (bốn ca đỏ khi đưa ba file sửa về HEAD), fixture ba file test thêm
`image_url`; `./scripts/fe-check.sh` 1588 ca; ảnh 390 px sáng/tối thẻ món ngừng bán có ảnh xám cạnh mẫu, `do.json` (ảnh
tải 1200 px, không khung *Chưa có ảnh*, không cuộn ngang, không điều khiển dưới 44 px, không lỗi trang) ở
`../lean_wt/_claude_logs/YEUTHICHMOI-14/`; `./scripts/gate.sh` xanh.

[html]: ../../docs/product/4-fe/thiet_ke/styke/yeu-thich-ui-ux-pro-max-v2.html

[↑ đầu file](#top)
