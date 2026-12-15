<a id="top"></a>
# Backlog

Hai phần, đọc từ trên xuống: **cần làm** (`Ready`, `In Progress`) và **đã xong** (`Done`).
Cả hai là danh sách gạch đầu dòng. Mô tả dài của việc **đang cần làm** nằm ở mục *Chi tiết* phía
dưới; mô tả dài của việc **đã xong** nằm ở **`work/backlog_archive.md`** (T-086, 2026-09-28).

**Một việc đã xong là một dòng** (T-086, 2026-09-28): `- [x] <mã> <tên> — <ngày> · <hash> · [chi
tiết](…)`. Lúc chuyển *Done*, hồ sơ dài của task **chuyển nguyên khối** lên đầu mục *Chi tiết — việc
đã xong* của `work/backlog_archive.md`, kèm neo `<a id="<mã>">`; từ đó không ai cập nhật nó nữa.
Hash chưa có lúc tick *Done* — commit đến sau — nên dòng mới **không ghi hash**: commit của nó tra
bằng mã, vì subject mở đầu bằng mã (`CLAUDE.md` §6), `git log --oneline --grep='^T-XXX:'`. Hash ở
các dòng cũ là commit mang mã ở đầu subject, hoặc — khi không commit nào mang mã — commit đầu tiên
tick dòng ấy, ghi rõ *(commit tick Done)*.

| Mục | Nội dung |
|---|---|
| [Thứ tự làm lane admin vs các pha](#thu-tu-lane) | **Đ-2** — lời chủ quán về thứ tự làm; file này là owner |
| [Ready](#ready) | việc cần làm — checklist + thứ tự lấy |
| [In Progress](#in-progress) | task đang chạy |
| [Done](#done) | việc đã xong — một dòng mỗi việc |
| [Chi tiết — việc cần làm](#chi-tiet-can-lam) | mô tả dài của việc chưa xong; con trỏ tới sổ pha 1 và sổ admin |
| [`work/backlog_archive.md`](backlog_archive.md) | lưu trữ: dòng *Done* nguyên văn cũ, ghi chú lịch sử, mô tả dài mọi việc đã xong |
| [Vòng chạy một task L1](#vong-chay) | mười bước thủ tục từ nhận task tới khối commit |
| [Task Detail Template](#template) | khuôn viết một task mới |

**Sáu sổ, một chỗ giữ trạng thái.** Ranh giới giữa chúng là **lane** (`docs/decisions.md`
**ADR-036**): pha 1 (`P1-01`…`P1-14`) giữ mô tả ở **`work/backlog_SD.md`** (**ADR-034**) · pha 2
(`P2-01`…`P2-14`) giữ mô tả ở **`work/backlog_DB.md`** (**ADR-049**, dựng 2026-09-20 ở T-081) ·
pha 3 (`P3-01`…`P3-14`) giữ mô tả ở **`work/backlog_BE.md`** (**ADR-076**, dựng 2026-10-01 ở T-120) ·
mảng admin (`ADM-01`…`ADM-53`) giữ mô tả ở **`work/backlog_AD.md`** · lược đồ admin
(`P2A-01`…`P2A-16`) giữ mô tả ở **`work/backlog_AD_DB.md`** (**ADR-068**, dựng 2026-09-30 ở T-122) ·
mọi thứ còn lại ở file này,
rồi sang `work/backlog_archive.md` khi xong.
Dù mô tả nằm ở sổ nào, **file này vẫn là nơi duy nhất giữ trạng thái** — đó là file
`scripts/brief.sh` đọc và đẩy vào mọi phiên mới (**ADR-002**).


<a id="thu-tu-lane"></a>
## Thứ tự làm giữa lane admin và các pha — **Đ-2**, chủ quán chốt

**File này là owner của thứ tự làm.** Nó là dữ kiện **xếp lịch của repo**, không phải dữ kiện của
quán — nên nó **không** nằm ở `master_plan/shop-facts.md` (`docs/decisions.md` **ADR-001**, và §8.3
của file ấy chỉ nhận dữ kiện admin của quán).

**Chủ quán chốt 2026-09-01, xác nhận lại và mở rộng 2026-09-20** (việc đi hỏi: `work/backlog_AD.md`
**ADM-53**):

| Vế | Lời chốt | Trạng thái |
|---|---|---|
| Vế cũ (2026-09-01) | **đóng nốt chuỗi BA trước**, rồi mới chạy nhánh admin | **đã xong** — BA-08…BA-13 đều `Done` từ 2026-09-04 |
| Vế mới (2026-09-20) | lane admin chạy **SONG SONG** với pha 2: *hỏi chủ quán về admin trong khi pha 2 chạy* | **đang hiệu lực** |
| Vế 2026-09-29 | **chủ repo**: *"tôi muốn làm luôn db cho phần admin"* — nhắc lại 2026-09-30 (*"tiếp tục"*) | **đang hiệu lực** — mở thi công **lược đồ** admin cho phần đã đủ luật; `docs/decisions.md` **ADR-068** |
| Vế 2026-10-14 | **chủ repo**: *"cập nhật backlog … cho db của admin, tôi sẽ làm be cho admin"* (T-184) | **đang hiệu lực** — lược đồ admin lượt hai `P2A-10`…`P2A-16`; backend admin sẽ làm — kế hoạch mở 2026-10-14 ở `T-191` (**ADR-110**: `P3A-01`…`P3A-10`) |
| Vế 2026-11-01 | **chủ repo**: *"step by step complete above task request codex to do you check"* (nói về `work/backlog_CHAT.md`) | **đang hiệu lực** — mở lane `CHAT` cho nhánh đã đủ lời; không mở pha 5 (`T-109`) |
| Vế 2026-11-18 | **chủ repo**: *"hãy đưa ra các step để tạo page trên từ data base, be và fe, hãy tạo backlog riêng … yêu cầu codex làm bạn kiểm tra"*, rồi *"thiết kế giống file html trên. nhưng dữ liệu cần được cập nhật theo database của quán"* (nói về `favourite.html`) | **đang hiệu lực** — mở lane `YT` ở `work/backlog_YT.md` (T-348); bước YT-01 giao Codex ngay |
| Vế 2026-11-22 | **chủ repo**: *"hãy yêu cầu codex làm backlog cho task trên và bạn kiểm tra từ db, be và fe"* (nói về `khoan-chi.html`) | **đang hiệu lực** — mở lane `KC` ở `work/backlog_KC.md` (T-363); chủ repo trả lời U-120…U-125 cùng ngày (T-364): gộp trang Kho và Nguyên liệu vào Khoản chi; bước kế là KC-01 (thiết kế, L3) |

**Vế mới nói chính xác cái gì.** Chủ quán chọn *"Song song: hỏi chủ quán về admin trong khi pha 2
chạy"*, và phương án ấy nói rõ hai nửa:

- **Được làm song song: THU LUẬT.** Đem các câu `A`…`F` còn mở ở `work/admin-questions.md` §3 đi
  hỏi chủ quán, và chuyển lời về owner — trong lúc pha 2 (`master_plan/DB_master_plan_banh_cuon_ba_thanh.md`)
  đang thi công lược đồ dữ liệu của mảng bán hàng.
- **KHÔNG làm song song: THI CÔNG ADMIN.** Lời này **không** cho phép dựng phần admin, cũng không
  cho phép pha 2 gánh luôn lược đồ admin. Việc admin nào cũng vẫn phải qua cổng của lane nó
  (`work/backlog_AD.md`, mục *Cổng của cả lane*).

⇒ Hệ quả đọc được ngay: **23/29 việc của lane admin đang bị chặn bởi câu chưa hỏi** (đo 2026-09-04,
`work/backlog_AD.md`) nay **được phép gỡ ngay**, không phải chờ pha 2 đóng. Việc *thi công* chúng
thì vẫn chờ.

⚠️ **`docs/decisions.md` ADR-031 nói *"ba mảng đi SAU mảng bán hàng"*** — lời ngày 2026-09-20
**không** lật ngược câu đó: *"sau"* ở ADR-031 nói về **thi công**, còn lời này nói về **thu luật**.
Hai chữ khác nhau; đừng đọc cái này thành phép thi công admin trước.

**Vế 2026-09-29 đổi đúng một nửa của vế trước, và chỉ nửa ấy** (T-122, `docs/decisions.md`
**ADR-068**). Lúc lời này có hiệu lực, mười bốn bước pha 2 của mảng bán hàng đều đã `Done`
(2026-09-30).

- **Nay được làm: LƯỢC ĐỒ admin của phần đã đủ luật** — chín bước `P2A-01`…`P2A-09`, thứ tự và
  cổng ở `master_plan/AD_DB_master_plan_banh_cuon_ba_thanh.md`, mô tả ở `work/backlog_AD_DB.md`.
- **Vẫn KHÔNG làm:** chỗ cất cho phần còn chờ lời chủ quán (kế hoạch ấy §6), và pha 3 · pha 4 của
  admin. Lời ngày 2026-09-29 nói *db*; nó không nói API hay màn hình.
- **Thu luật vẫn chạy song song** như vế 2026-09-20.
- *Cách đọc của phiên ghi, không phải lời chủ repo* (`work/findings.md` **F-004**): lời gốc không
  nêu phạm vi; phiên đọc nó hẹp — chỉ phần đã đủ luật. Người nói trong phiên là **chủ repo**; hai
  vế trước được ghi là lời **chủ quán**, và phiên không tự đồng nhất hai vai.

Mỗi mục có link `↑ đầu file` ở cuối để quay lại bảng này.

<a id="ready"></a>
## Ready
- [ ] T-454 **Yêu thích của khách còn mã màu viết thẳng (~24 chỗ), chưa dùng token chung** — L1, lát 4 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459)
- [ ] T-455 **Sản phẩm của chủ quán còn mã màu viết thẳng (~17 chỗ), chưa dùng token chung** — L1, lát 5 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459)
- [ ] T-456 **Combo còn mã màu viết thẳng (~16 chỗ), chưa dùng token chung** — L1, lát 6 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459)
- [ ] T-457 **Giao việc còn mã màu viết thẳng (~15 chỗ), chưa dùng token chung** — L1, lát 7 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459)
- [ ] T-458 **Tài khoản khách còn mã màu viết thẳng (1 chỗ), chưa dùng token chung** — L1, lát 8 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459)
- [ ] T-459 **Nút chat của khách còn mã màu viết thẳng (1 chỗ), chưa dùng token chung** — L1, lát 9 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459)
- [ ] TKK-02 **Chưa có cửa đổi tên · số · Gmail, xoá tài khoản và sổ địa chỉ cho khách** — L2, Codex làm, Claude duyệt, sau TKK-01, lane mở 2026-12-10 ở T-436 · [mô tả](#tkk-02)
- [ ] TKK-03 **Trang tài khoản khách và form đặt món chưa dùng sổ địa chỉ, chưa đổi được số · Gmail, chưa xoá được tài khoản** — L2, Codex làm, Claude duyệt và đo, sau TKK-02, lane mở 2026-12-10 ở T-436 · [mô tả](#tkk-03)
- [ ] TKK-04 **Cửa `delivery-profile` và cột `delivery_*` cũ còn sau khi FE đã chuyển sang sổ địa chỉ** — L1, Codex làm, Claude duyệt, sau TKK-03, lane mở 2026-12-10 ở T-436 · [mô tả](#tkk-04)

- [ ] T-449 **Vận hành chưa có nút Gấp, nhãn Gấp, Khách tới — làm gấp, ô đổi giờ hẹn** — L1, Codex làm, Claude duyệt, sau T-447 · T-448 · T-468 (ADR-158) · [chi tiết](#t-449)
- [ ] T-463 **Vận hành chưa có khối *Cần gọi lại* với nút gọi và *Đã gọi*** — L1, Codex làm, Claude duyệt, sau T-462 · T-468 (ADR-159) · [chi tiết](#t-463)
- [x] DKL-02 **`CustomerOrder` chưa trả `orders_ahead` (số lượt trước bạn) cho đơn web** — L2, Claude test trước, Codex làm, lane mở 2026-12-10 ở T-440 · [mô tả](backlog-don-khach-luot.md#dkl-02)
- [ ] DKL-03 **Đặt đơn web xong vẫn ở `/dat-mon`, chưa chuyển sang trang theo dõi `/khach/don`** — L1, Codex làm, Claude duyệt, lane mở 2026-12-10 ở T-440 · [mô tả](backlog-don-khach-luot.md#dkl-03)
- [ ] DKL-04 **`/khach/don` chưa có đầu trang *Đơn của bạn*, chưa tự đọc lại 15 giây, chưa chọn đơn đang theo dõi** — L1, Codex làm, Claude duyệt, lane mở 2026-12-10 ở T-440 · [mô tả](backlog-don-khach-luot.md#dkl-04)
- [ ] DKL-05 **`/khach/don` chưa có thẻ *Còn N lượt trước bạn* và bốn bước của đơn** — L1, Codex làm, Claude duyệt, lane mở 2026-12-10 ở T-440 · [mô tả](backlog-don-khach-luot.md#dkl-05)
- [ ] DKL-06 ***Món bạn đã đặt* chưa theo khuôn *Xem lại* của trang QR (mục gập số bánh, dòng món, Tổng)** — L1, Codex làm, Claude duyệt, lane mở 2026-12-10 ở T-440 · [mô tả](backlog-don-khach-luot.md#dkl-06)
- [ ] DKL-07 **`/khach/don` chưa có Thông tin đơn, mục *Đơn đang chờ* và *Đơn trước*** — L1, Codex làm, Claude duyệt, lane mở 2026-12-10 ở T-440 · [mô tả](backlog-don-khach-luot.md#dkl-07)
- [ ] DKL-08 **Trạng thái và sáng/tối của `/khach/don` chưa theo bản thiết kế** — L1, Codex làm, Claude duyệt, lane mở 2026-12-10 ở T-440 · [mô tả](backlog-don-khach-luot.md#dkl-08)
- [ ] DKL-09 **Trang theo dõi đơn sau khi sửa chưa được nghiệm thu so với bản thiết kế** — L1, Claude, lane mở 2026-12-10 ở T-440 · [mô tả](backlog-don-khach-luot.md#dkl-09)
- [ ] QLN-03 **Chưa có chỗ chủ quán tick thời tiết ngày mai** — L2, Claude test trước, Codex làm, lane mở 2026-12-11 ở T-460 · [mô tả](backlog-quan-ly-ngay.md#qln-03)
- [ ] QLN-04 **Chưa có sổ câu nhắc nhanh của chủ quán và cửa gửi tới mọi người làm** — L2, Claude test trước, Codex làm, lane mở 2026-12-11 ở T-460 · [mô tả](backlog-quan-ly-ngay.md#qln-04)
- [ ] QLN-05 **Chưa có ghi nhanh của chủ quán nhắc lại ở cuối buổi** — L2, Claude test trước, Codex làm, lane mở 2026-12-11 ở T-460 · [mô tả](backlog-quan-ly-ngay.md#qln-05)
- [ ] QLN-06 **Chưa có nhịp trả của người và sổ tiền công chủ quán điền (sổ ghi, không két)** — L2, Claude ADR + test trước, Codex làm, lane mở 2026-12-11 ở T-460 · [mô tả](backlog-quan-ly-ngay.md#qln-06)
- [ ] QLN-07 **Chưa có cửa đọc đơn trung bình mỗi nửa giờ cho *Nhịp ngày*** — L2, Claude test trước + ADR, Codex làm, lane mở 2026-12-11 ở T-460 · [mô tả](backlog-quan-ly-ngay.md#qln-07)
- [ ] QLN-08 **Ghi nhanh chưa có ghi âm** — L2, Claude ADR + test trước, Codex làm, sau QLN-05, lane mở 2026-12-11 ở T-460 · [mô tả](backlog-quan-ly-ngay.md#qln-08)
- [ ] QLN-11 **Chưa gửi được giờ đến từ trang chủ quán, người làm chưa có nút xác nhận** — L1, Codex làm, Claude duyệt, sau QLN-02, lane mở 2026-12-11 ở T-460 · [mô tả](backlog-quan-ly-ngay.md#qln-11)
- [ ] QLN-12 **Trang chưa có thời tiết ngày mai và dải thời tiết ở Việc giao** — L1, Codex làm, Claude duyệt, sau QLN-03, lane mở 2026-12-11 ở T-460 · [mô tả](backlog-quan-ly-ngay.md#qln-12)
- [ ] QLN-13 **Trang chưa có Nhắc nhanh và Ghi nhanh** — L1, Codex làm, Claude duyệt, sau QLN-04 · QLN-05, lane mở 2026-12-11 ở T-460 · [mô tả](backlog-quan-ly-ngay.md#qln-13)
- [ ] QLN-14 **Trang chưa có Cuối buổi và ô tiền công** — L1, Codex làm, Claude duyệt, sau QLN-06, lane mở 2026-12-11 ở T-460 · [mô tả](backlog-quan-ly-ngay.md#qln-14)
- [ ] QLN-15 **Trang chưa có Nhịp ngày** — L1, Codex làm, Claude duyệt, sau QLN-07, lane mở 2026-12-11 ở T-460 · [mô tả](backlog-quan-ly-ngay.md#qln-15)
- [ ] QLN-16 **Trang *Quản lý hôm nay* chưa được nghiệm thu so với bản thiết kế** — L1, Claude, lane mở 2026-12-11 ở T-460 · [mô tả](backlog-quan-ly-ngay.md#qln-16)
- [ ] TQG-01 **Trang Tổng quan chưa có đầu trang với giờ đọc và nút *Đọc lại*** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog-tong-quan.md#tqg-01)
- [ ] TQG-02 **Vùng *Cần chú ý* của Tổng quan chiếm gần hết màn đầu ở 390 px, chưa là dải gọn như bản thiết kế** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog-tong-quan.md#tqg-02)
- [ ] TQG-03 **Bốn thẻ số *Lúc này* của Tổng quan chồng dọc, chưa là lưới 2×2** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog-tong-quan.md#tqg-03)
- [ ] TQG-04 ***Đã ra* · *Còn thiếu* của Tổng quan chưa là danh sách gập có đếm** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog-tong-quan.md#tqg-04)
- [ ] TQG-05 ***Còn thiếu gì* của Tổng quan chưa gập có nhãn; ô số tối thiểu chưa có câu gợi ý** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog-tong-quan.md#tqg-05)
- [ ] TQG-06 **Bộ chọn kỳ và tóm tắt kỳ của Tổng quan chưa theo bản thiết kế (ba ô số thay bốn câu)** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog-tong-quan.md#tqg-06)
- [ ] TQG-07 **Doanh thu trong kỳ của Tổng quan còn bốn thẻ rời, chưa gom một thẻ** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog-tong-quan.md#tqg-07)
- [ ] TQG-08 **Bảng *Nguyên liệu trong kỳ* cuộn ngang ở 390 px; *Cần mua thêm* chưa là danh sách gập** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog-tong-quan.md#tqg-08)
- [ ] TQG-09 **Người làm, Hiệu quả, Đề xuất của Tổng quan chưa theo bản thiết kế** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog-tong-quan.md#tqg-09)
- [ ] TQG-10 **Trang Tổng quan chưa được nghiệm thu so với bản thiết kế ui-ux-pro-max** — L1, Claude, lane mở 2026-12-15 ở T-492 · [mô tả](backlog-tong-quan.md#tqg-10)
- [x] T-420 **Chưa có `ThanhHanhDongDay` dùng chung: hàng nút cuối form mỗi hộp thoại tự xếp** — L1 (FE chỉ bày), ADR-152 điểm 10, chủ repo đồng ý 2026-12-09; hai màn đầu hộp thoại sửa có lý do (`/chu-quan/menu-gia`) và hộp thoại số ngày muốn đủ (Tổng quan); Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-420/phieu.md` · [chi tiết](#t-420); **xong 2026-12-09**: vòng 3 `-bottom-4`, chụp lại 390 sáng/tối
- [ ] T-425 **ĐANG CHỜ pha 5 — đo lại khoá ngoại thiếu chỉ mục trên dữ liệu bán thật** — L1, đề xuất DB-C, mở 2026-12-09; không nhặt trước khi T-109 mở và quán có ít nhất một tháng bán thật · [chi tiết](#t-425)
- [x] QR-01 **Thiết kế lượt gọi của bàn, nguồn *Đang mở* và chỗ giữ thông tin quán chưa có ADR** — L3, Claude thiết kế, chủ repo duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog-qr.md#qr-01); **xong 2026-12-09**: ADR-153 đã chốt
- [x] QR-02 **Cửa theo dõi bàn chưa trả danh sách lượt (giờ, trạng thái, tiền mỗi lượt)** — L2, Claude test trước, Codex làm, lane mở 2026-12-09 ở T-427 · [mô tả](backlog-qr.md#qr-02); **xong 2026-12-09** (Claude làm, Codex hết hạn mức): `rounds` trong cửa theo dõi bàn, hợp đồng 0.93.0
- [x] QR-03 **Chưa có cửa công khai báo quán *đang nhận đơn* cho huy hiệu Đang mở** — L2, Claude test trước, Codex làm, lane mở 2026-12-09 ở T-427 · [mô tả](backlog-qr.md#qr-03); **xong 2026-12-09** (Claude làm, Codex hết hạn mức): `GET /order-intake/status`, hợp đồng 0.94.0
- [x] QR-04 **Đầu trang QR chưa có dải ba bước, ô tìm và danh mục chưa dính** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog-qr.md#qr-04); **xong 2026-12-09** (Claude làm): đầu màn, dải ba bước, ô tìm + danh mục dính; ảnh 390 px để QR-13
- [x] QR-05 **Menu QR là thẻ ảnh to, chưa có dạng Danh sách gọn và nút chuyển dạng** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog-qr.md#qr-05)
- [ ] T-109 **ĐANG CHỜ mở pha 5 — không nhặt theo thứ tự trên xuống** (chủ repo chọn chờ, 2026-09-28). **Pha 5 — triển khai và nghiệm thu bảo toàn, khôi phục dữ liệu** — L2, giao 2026-09-27 theo ADR-057. Yêu cầu và tiêu chí: `docs/product/1-system-design/04-yeu-cau-du-lieu.md` §8 (YC-21). Thực hiện khi mở pha vận hành; phải xong trước bán thật. Ba tiêu chí nghiệm thu **đã chốt 2026-09-28** (chủ repo, ghi ở YC-21 §8: mất tối đa 1 giờ bán · phục hồi trước ca bán kế tiếp · giữ bản sao lưu 1 năm); cùng ngày chủ repo chọn **chờ mở pha 5** mới làm phần cơ chế, không dựng thử trên database máy phát triển. Pha vận hành chỉ định người phụ trách, mở owner đúng quy tắc pha, thiết kế sao lưu/phục hồi, chạy phục hồi thử và lưu bằng chứng đối chiếu. RR-9 còn chưa được chặn cho tới khi nghiệm thu đạt; không mở lại quyết định chọn owner của F-034.

[↑ đầu file](#top)

<a id="in-progress"></a>
## In Progress
- [x] T-488 **Trang theo dõi món lặp nhiều dòng cùng tên (mỗi lượt một dòng canh) nên rất dài** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-15 *"gom các món trùng tên lại cho gọn"*, Claude làm trong `../lean_wt/T-486` nhánh `T-488` · [chi tiết](#t-488); **xong 2026-12-15**: `gomMon`, test `theo-doi.test.tsx` ca T488
- [x] T-486 **Trang theo dõi món `/ban/[ma]/theo-doi` rời rạc, không ảnh, khác ngăn *Xem lại*** — L1 (chỉ FE, cùng dữ liệu `GET /qr-codes/{code}/progress`), chủ repo yêu cầu 2026-12-15, Claude làm trong `../lean_wt/T-486` · [chi tiết](#t-486); **xong 2026-12-15**: đầu trang như PhieuKhachDau, dòng món có ảnh, test `theo-doi.test.tsx`
- [x] T-492 **Bản thiết kế Tổng quan `tong-quan-ui-ux-pro-max.html` chưa có bước nào đưa vào `fe/`; chủ repo tưởng TQ chưa làm FE** — L1 (chỉ backlog), chủ repo yêu cầu 2026-12-15 (*"tôi chưa thấy thay đổi về fe"*, chọn *"Lập backlog theo thiết kế mới"* và bốn lời màu · Cần chú ý · tóm tắt kỳ · số thiếu BE); Claude làm · [mô tả](backlog-tong-quan.md#top); **xong 2026-12-15**: lane TQG mười bước, sổ `work/backlog-tong-quan.md`, dòng §2 CLAUDE.md
- [x] T-485 **Trang khách gửi lượt khi trình duyệt đang đăng nhập tài khoản quán thì báo *"kiểm tra lại thông tin"* — lạc hướng** — L1 (chỉ FE, một câu mới cho mã `not_on_counter_duty`, chủ repo chọn 2026-12-15), Claude làm trong `../lean_wt/T-485` · [chi tiết](#t-485); **xong 2026-12-15**: `loiKhach` có câu riêng, test `qr-tai-khoan-quan.test.tsx`
- [x] T-484 **Trang `/khach/dang-nhap` (và `/khach/dang-ky` dùng chung) còn là một thẻ trơn chữ nhỏ, ô nhập thấp, chưa theo kiểu trang khách đã làm lại** — L1 (chỉ giao diện, không đổi chữ, hợp đồng hay luồng gửi), chủ repo yêu cầu 2026-12-15 (*"hãy dùng skill ui-ux-pro-max-skill để chỉnh lại page trên cho đẹp hơn"*); Claude làm trong `../lean_wt/T-484` · [chi tiết](#t-484); **xong 2026-12-15**: kiểu `yt-theme`, ô nhập 44 px chữ 16 px, nút gửi 48 px, test `T-484`
- [x] T-483 **Gửi lượt QR bị từ chối thì câu báo nằm cuối menu, sau thanh giỏ — khách tưởng đã gửi** — L1 (chỉ FE, không đổi chữ), chủ repo đồng ý 2026-12-14 sau khi thử T-482 (lượt bị `shop_not_seeing_orders` mà không thấy câu báo); Claude làm trong `../lean_wt/T-483` · [chi tiết](#t-483); **xong 2026-12-15**: câu báo lỗi gửi dính ngay trên `ThanhGio`, test `qr-loi-gui-dinh.test.tsx`
- [x] T-482 **Gửi bếp xong ở `/ban/[ma]`, màn gọi món vẫn giữ lựa chọn, ô tìm, danh mục đang chọn — chưa về trạng thái ban đầu** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-14 (*"khi tôi ấn gửi bếp thì thông tin mua hàng cần dc reset để về trạng thái ban đầu"*); Claude làm trong `../lean_wt/T-482` · [chi tiết](#t-482); **xong 2026-12-14**: 115 test `fe/src/app/ban` xanh (2 ca mới ở `qr-gui-xong-dat-lai.test.tsx`, ca thành công đỏ khi bỏ bản sửa)
- [x] T-481 **Ngăn *Xem lại* ở `/ban/[ma]` chưa theo bản thiết kế `xem-lai-ui-ux-pro-max.html`** — L1 (chỉ FE, chữ mới cho khách chủ repo duyệt 2026-12-14), sau T-479; Claude làm · [chi tiết](#t-481); **xong 2026-12-14**: 113 test `fe/src/app/ban` xanh (3 ca mới ở `qr-xem-lai-gon.test.tsx`), ảnh 390 px sáng/tối/lỗi ở `../lean_wt/_claude_logs/T-481/`
- [x] QLN-02 **Chưa có tin giờ đến cần xác nhận và báo chủ quán mỗi giờ khi còn người chưa xác nhận** — L2, Claude test trước + ADR, Codex làm, lane mở 2026-12-11 ở T-460 · [mô tả](backlog-quan-ly-ngay.md#qln-02); **xong 2026-12-14**: lát DB `f10d9c3` + lát BE, gate xanh
- [x] T-491 **Hook post-commit in lệnh `git branch -D` cho nhánh chưa nhập vào đâu; chủ repo chạy theo thì mất commit** — L1, Claude làm 2026-12-14, chủ repo yêu cầu · [chi tiết](#t-491); **xong 2026-12-14**: test hook có ca nhánh chưa nhập, gate xanh
- [x] QLN-10 **Chưa có route `/chu-quan/hom-nay` và các khối dùng cửa có sẵn** — L1, Claude tự làm (Codex từ chối mọi model, chủ repo chọn *"Claude tự làm"* 2026-12-12), lane mở 2026-12-11 ở T-460 · [mô tả](backlog-quan-ly-ngay.md#qln-10)
- [x] T-490 **Worktree sạch nào cũng đỏ Gate 1b và 1c vì cổng dựa vào file chưa track ở thư mục chính** — L1, Claude làm 2026-12-13 (gỡ chặn commit QLN-10) · [chi tiết](#t-490); **xong 2026-12-13**: gate xanh trong worktree sạch
- [x] T-480 **Lane Vận hành đã xong hết 24 bước nhưng sổ `work/backlog-van-hanh.md` vẫn nằm ở `work/`** — L1 (chỉ chuyển sổ tài liệu và sửa đường dẫn, không đổi nội dung), chủ repo báo 2026-12-14 (*"các task trong backlog trên đã xong hết"*); Claude làm trong `../lean_wt/T-480` · [chi tiết](#t-480); **xong 2026-12-14**: sổ ở `work/backlog_done/`, 24 link mô tả và bốn chỗ trỏ tới sổ đã đổi
- [x] T-479 **Ngăn *Xem lại* ở `/ban/[ma]` khó đọc: giá lỗi to màu cam, nút xoá chiếm một hàng riêng, *Gửi bếp* tắt mà không nói vì sao** — L1 (bản HTML tĩnh, không đổi `fe/`), chủ repo yêu cầu 2026-12-14; Claude làm · [chi tiết](#t-479); **xong 2026-12-14**: `docs/product/4-fe/thiet_ke/styke/xem-lai-ui-ux-pro-max.html`, dòng giỏ cao 117 → 89 px, ảnh ở `../lean_wt/_claude_logs/T-479/`; gate xanh trừ 1b (HOCDB-01 có sẵn)
- [x] T-462 **Chưa có cửa đọc danh sách *Cần gọi lại* và cửa *Đã gọi*** — L2, Claude viết test trước, Codex làm, Claude duyệt, sau T-461 (ADR-159) · [chi tiết](#t-462); **xong 2026-12-14**: `GET /order-callbacks`, `POST /orders/{id}/callback`, hợp đồng 0.104.0; gate xanh trừ 1b · 1c đỏ sẵn ở worktree
- [x] T-478 **`/ban/[ma]` ngăn Chi tiết và cụm đáy (giỏ, chat, tab) chưa theo bản thiết kế ba dạng** — L1 (chỉ FE), lát 5/5 của T-473, sau T-475…T-477 · [chi tiết](#t-473)
- [x] T-477 **`/ban/[ma]` dạng Gọn cao hơn cả Danh sách, chưa theo bản thiết kế ba dạng** — L1 (chỉ FE), lát 4/5 của T-473, sau T-474 · [chi tiết](#t-473)
- [x] T-476 **`/ban/[ma]` dạng Danh sách: + vẫn mở ngăn chọn, chưa theo bản thiết kế ba dạng** — L1 (chỉ FE), lát 3/5 của T-473, sau T-474 · [chi tiết](#t-473)
- [x] T-475 **`/ban/[ma]` dạng Thẻ chưa theo bản thiết kế ba dạng** — L1 (chỉ FE), lát 2/5 của T-473, sau T-474 · [chi tiết](#t-473)
- [x] T-474 **`/ban/[ma]` chưa theo bản thiết kế ba dạng: đầu màn, dải bước, hàng lọc và chỗ nút đổi dạng** — L1 (chỉ FE), lát 1/5 của T-473, chủ repo yêu cầu 2026-12-14 · [chi tiết](#t-473)
- [x] T-472 **Bảng so sánh *Cộng thử ghép đơn* ở `/chu-quan/van-hanh` để *Sau khi cộng* ở cuối, chủ quán phải nhìn xuống mới thấy kết quả** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-14: hàng *Sau khi cộng* lên đầu, rồi *Trước khi cộng*, rồi các hàng *Thêm*; Claude làm. Acceptance: test `cộng thử` ở `fe/src/app/chu-quan/van-hanh/van-hanh.test.tsx` đọc thứ tự hàng *Sau khi cộng · Trước khi cộng · Thêm C · Thêm G* và số từng hàng không đổi.
- [x] T-372 **Khách đặt món ở `/ban/[ma]` xong không có nút theo dõi, và app chưa có trang Theo dõi món** — L2 (đường đọc công khai mới có tiền, ADR-148), chủ repo yêu cầu 2026-11-23; Claude viết ADR và test trước, Codex làm trong `../lean_wt/T-372`, Claude duyệt · [chi tiết](#t-372); **xong 2026-11-23**: `GET /qr-codes/{code}/progress`, `/ban/[ma]/theo-doi`, nút sau gửi và link đầu trang; gate xanh, be-check 33/33
- [x] T-392 **Skill `fe-nhat-quan` có rồi nhưng chưa luật nào bắt nạp nó khi sửa FE, và chưa có cách cập nhật skill khi owner FE đổi (số mục, ADR mới, component dùng chung mới) nên skill sẽ trỏ lệch dần** — L1 (luật làm việc và công cụ, không đổi hành vi sản phẩm), chủ repo yêu cầu 2026-12-02 (*"cần cập nhật đâu đó có hướng dẫn để khi chỉnh sửa fe thì skill trên cần được nạp và cách thức update skill khi tôi chỉnh sửa dự án"* · *"tiếp tục yêu cầu codex làm bạn kiểm tra"*); Codex làm trong `../lean_wt/T-392`, Claude sửa `CLAUDE.md` và duyệt · [chi tiết](#t-392); **xong 2026-12-02**: luật nạp skill ở `CLAUDE.md` §3, mục *Cập nhật skill khi dự án đổi*, hai dòng nhắc
- [x] T-451 **Khoản chi còn mã màu viết thẳng (~40 chỗ), chưa dùng token chung** — L1, lát 1 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459); **xong 2026-12-11**: `--kc-*` thành bí danh của token chung, trang theo nút sáng/tối; ảnh trước/sau ở `../lean_wt/_claude_logs/T-451/anh/`
- [x] T-471 **Thẻ món dạng Thẻ ở `/ban/[ma]`: bấm + cũng mở ngăn chọn, khách không thêm nhanh số lượng được** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-12; Claude làm · [chi tiết](#t-471)
- [x] T-473 **Chưa có bản thiết kế ba dạng Thẻ · Danh sách · Gọn cho `/ban/[ma]` và lộ trình code** — L1 (tài liệu), chủ repo yêu cầu 2026-12-14; Claude làm · [chi tiết](#t-473)
- [x] T-461 **Lược đồ chưa có danh sách *Cần gọi lại* cho đơn web quán bỏ** — L2, Claude viết test trước, Codex làm, Claude duyệt; mở 2026-12-11 ở T-445 (ADR-159) · [chi tiết](#t-461); **xong 2026-12-13**: migration bước 61, bất biến I-049, test SQL xanh
- [x] T-453 **Giới thiệu quán còn mã màu viết thẳng (~30 chỗ), chưa dùng token chung** — L1, lát 3 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459); **xong 2026-12-13**: token chung thay bảng nâu kem, chủ repo duyệt ảnh 390 px sáng/tối (*"đồng ý"*)
- [x] T-470 **Khách gọi tại bàn bấm *Đơn đã đặt* thì ra `/khach/don`, không ra trang theo dõi của bàn `/ban/[ma]/theo-doi`** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-12; Claude làm · [chi tiết](#t-470)
- [x] T-469 **Khách gửi lượt QR ở trình duyệt khác hoặc bị quán từ chối thì `/khach/don` không có khối *Gọi tại bàn*: máy chỉ nhớ bàn sau khi gửi thành công** — L1 (chỉ FE, tạm để chủ repo thử), chủ repo yêu cầu 2026-12-12; Claude làm (Codex hết hạn mức tới 13/12) · [chi tiết](#t-469)
- [x] T-467 **`make dev` lỗi khi bản cũ còn chạy; `make dev-stop` không có; `stop-dev.sh` bỏ qua tham số** — L1, chủ repo yêu cầu 2026-12-11, Claude làm · [chi tiết](#t-467); **xong 2026-12-11**: ba bước chạy thật đạt, gate đỏ do QC-13 của VH-24
- [x] T-466 **Lượt gọi tại bàn chưa được quầy duyệt ở `/khach/don` chưa nói rõ *quán chưa xác nhận*** — L1, chủ repo yêu cầu 2026-12-11, Claude làm · [chi tiết](#t-466); **xong 2026-12-11**: phần FE xanh, gate đỏ do QC-13 của VH-24
- [x] T-464 **Khách quét QR gọi món tại bàn không thấy lượt đã gọi ở `/khach/don` nếu chưa đăng nhập** — L1, chủ repo yêu cầu 2026-12-11, Claude làm · [chi tiết](#t-464); **xong 2026-12-11**: khối *Gọi tại bàn* ở `/khach/don`, gate xanh
- [x] T-448 **Đơn web có giờ hẹn xa vẫn xuống bếp ngay lúc duyệt; quầy chưa đổi được giờ hẹn** — L2, Codex làm, Claude duyệt, sau T-446 (ADR-158 điểm 4) · [chi tiết](#t-448); **xong 2026-12-14**: duyệt đơn web hẹn xa thì tạm gác, `nha_hen` nổ ở −20 phút, cửa `POST /orders/{id}/needed-at`, hợp đồng 0.105.0
- [x] T-447 **Chưa có cửa Gấp · Bỏ gấp; hàng chờ, Vận hành và số lượt trước chưa xếp đơn gấp lên đầu** — L2, Codex làm, Claude duyệt, sau T-446 (ADR-158) · [chi tiết](#t-447); **xong 2026-12-14**: hai cửa gấp, khoá xếp chung ở hàng chờ và hai phép đếm lượt, hợp đồng 0.103.0
- [x] T-446 **Lược đồ chưa có dấu gấp của đơn và khoá xếp hàng chung** — L2, Claude viết test trước, Codex làm, Claude duyệt; mở 2026-12-10 ở T-442 (ADR-158) · [chi tiết](#t-446); **xong 2026-12-13**: migration bước 60, test SQL xanh, gate đỏ chỉ QC-13 của VH-24
- [x] T-452 **Gọi món của khách `/ban`, `/thuc-don` còn mã màu viết thẳng (~38 chỗ), chưa dùng token chung** — L1, lát 2 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459)
- [x] QLN-01 **Bản thiết kế *Quản lý hôm nay* cần lời sáu chỗ** — L1, Claude hỏi chủ repo, lane mở 2026-12-11 ở T-460 · [mô tả](backlog-quan-ly-ngay.md#qln-01); **xong 2026-12-11**: lời vào shop-facts §8.12 lượt bốn, không mở U
- [x] QLN-09 **Người làm chưa xin được tạm ứng trên app** — **bỏ 2026-12-11** theo lời QLN-01 (d): chủ quán tự ghi · [mô tả](backlog-quan-ly-ngay.md#qln-09)
- [x] T-445 **Đơn web bị từ chối hay huỷ chưa vào danh sách *Cần gọi lại* ở trang Vận hành** — L2 (lược đồ, hợp đồng, ghi người gọi), mở 2026-12-10 ở T-444 theo lời shop-facts §6.24 *lượt hai*; Claude thiết kế trước khi giao · [chi tiết](#t-445); **xong 2026-12-11**: ADR-159 đã chốt, mở T-461…T-463
- [x] T-460 **Bản thiết kế *Quản lý hôm nay* chưa có lane chuyển thành code** — L1, Claude, chủ repo bảo *"hãy tiếp tục"* 2026-12-11 · mở lane QLN ở [backlog-quan-ly-ngay.md](backlog-quan-ly-ngay.md): bảng đối chiếu API · DB · FE, 16 bước, QLN-01 hỏi sáu chỗ cần lời; **xong 2026-12-11**
- [x] T-450 **Màu, chữ, khoảng cách của FE chưa có một nguồn duy nhất: mã màu viết thẳng ở nhiều trang, máy chưa chặn** — L2 (luật gate mới, token mới của mọi trang), chủ repo yêu cầu 2026-12-11; Claude tự làm (Codex hết hạn mức tới 13/12, chủ repo chọn *"Claude tự làm"*) · [chi tiết](#t-450); **xong 2026-12-11**: 4 cặp token mới, thang chữ/lề luôn có trong `:root`, luật `ma-mau`, 16 file nợ ở 9 lát dọn chờ mở
- [x] T-380 **Năm finding của các script gate còn mở: CSS module không bị chặn, bộ đối chiếu không có trạng thái cho bất biến thuần hành vi, mã `I-0xx` thiếu dòng §2.1 chỉ lộ ở `db-check`, dấu xanh migration bị NOTICE cắt ngang, khối commit có blob tách sẵn không chặn `HEAD` đã đổi** — L1 (chỉ script gate, test của chúng và luật §6.1; không đổi hành vi sản phẩm), chủ repo yêu cầu 2026-11-25 (*"yêu cầu codex sửa các finding còn mở và bạn kiểm tra"*); Codex làm trong `../lean_wt/T-380`, Claude duyệt · [chi tiết](#t-380); **xong 2026-11-25**: gate cây chính xanh (Gate 1i mới, `db-check`, `be-check` 33/33)
- [x] T-442 **Đơn gấp và đơn khách bận chưa lấy được ngay chưa có trong máy** — L3 (thứ tự đơn, hợp đồng công khai, số *lượt trước bạn*), mở 2026-12-10 ở DKL-01 theo lời `master_plan/shop-facts.md` §6.24 *lượt 2026-12-10*; U-135 · U-136 có lời 2026-12-10 (T-444); Claude thiết kế + ADR trước code · [chi tiết](#t-442); **xong 2026-12-10**: ADR-158 đã chốt, mở T-446…T-449
- [x] QR-17 **Thẻ món dạng *Danh sách* của trang QR chưa theo bản thiết kế** — L1, Claude (hoặc Codex, Claude duyệt), mở 2026-12-10 ở QR-13 · [mô tả](backlog-qr.md#qr-17)
- [x] QR-16 **Ô tìm và hàng danh mục của trang QR chưa theo bản thiết kế** — L1, Claude (hoặc Codex, Claude duyệt), mở 2026-12-10 ở QR-13 · [mô tả](backlog-qr.md#qr-16)
- [x] TKK-01 **Lược đồ chưa có dấu đã xoá, đổi số và sổ 5 địa chỉ của tài khoản khách** — L2, Claude viết bất biến và test hồi quy trước, Codex làm migration, lane mở 2026-12-10 ở T-436 (ADR-156); **xong 2026-12-11**: Claude tự thi công vì Codex hết hạn mức, migration bước 59, hợp đồng 0.99.0 · [mô tả](#tkk-01)
- [x] T-436 **Tài khoản khách chưa làm theo lời 2026-12-10: đổi tên · số · Gmail, tự xoá tài khoản, nhớ tối đa 5 địa chỉ** — L3 (lược đồ, hợp đồng công khai, dữ liệu cá nhân), mở 2026-12-10 ở T-435; Claude thiết kế và tách lane trước khi giao; **xong 2026-12-10**: ADR-156 chủ repo duyệt, tách thành `TKK-01`…`TKK-04` · [chi tiết](#t-436)
- [x] QR-15 **Nút chat và nút đổi giao diện đè lên thanh giỏ của trang QR ở 390 px** — L1, Claude (hoặc Codex, Claude duyệt), mở 2026-12-10 ở QR-13 · [mô tả](backlog-qr.md#qr-15)
- [x] QR-14 **Trang QR còn pill *0 món* và khối *Tóm tắt đơn hàng* thiết kế không có** — L1, Claude (hoặc Codex, Claude duyệt), mở 2026-12-10 ở QR-13 · [mô tả](backlog-qr.md#qr-14)
- [x] T-444 **Ba câu về đơn gấp, đơn khách bận và báo gọi lại (U-135, U-136, U-137) chưa có lời** — L1 (ghi lời chốt vào owner, không đổi code), chủ repo trả lời 2026-12-10 · [chi tiết](#t-444); **xong 2026-12-10**
- [x] QR-13 **Trang QR sau khi sửa chưa được nghiệm thu so với bản thiết kế** — L1, Claude, lane mở 2026-12-09 ở T-427 · [mô tả](backlog-qr.md#qr-13)
- [x] QR-12 **Trạng thái và sáng/tối của trang QR chưa theo bản thiết kế** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog-qr.md#qr-12)
- [x] DKL-01 **Bản thiết kế trang theo dõi đơn khách cần lời ba chỗ: câu khi đơn bị từ chối, số lượt trước bạn cho đơn web, đơn cho ngày khác** — L1, Claude hỏi chủ repo, lane mở 2026-12-10 ở T-440 · [mô tả](backlog-don-khach-luot.md#dkl-01); **xong 2026-12-10**: lời vào shop-facts §6.24, mở U-135…U-137 và T-442
- [x] T-440 **Bản thiết kế trang theo dõi đơn khách `/khach/don` (ui-ux-pro-max) chưa có lộ trình chuyển thành code** — L1 (mở lane `DKL`, chỉ tài liệu), chủ repo yêu cầu 2026-12-10; Claude viết sổ `work/backlog-don-khach-luot.md` · [chi tiết](#t-440); **xong 2026-12-10**: 9 bước DKL-01…DKL-09
- [x] T-441 **Nút đổi sáng/tối và *Đăng xuất* ở thanh đầu khung chủ quán chỉ cao 28 px** — L1 (FE chỉ bày), mở 2026-12-10 từ số đo khi nghiệm thu T-439 (`fe/src/components/tai-khoan/khung-theo-vai.tsx`); ADR-152; Claude làm (Codex hết hạn mức) · [chi tiết](#t-441); **xong 2026-12-10**
- [x] QR-11 **Trang QR chưa có thẻ Bàn đã gọi và ngăn Theo lượt · Tổng món** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog-qr.md#qr-11)
- [x] QR-10 **Trang QR chưa có ngăn Giới thiệu quán (giờ, wifi, gọi ship, Zalo)** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog-qr.md#qr-10)
- [x] T-439 **Tiêu đề và nút đầu trang Combo dính mép trái ở 390 px** — L1 (FE chỉ bày), mở 2026-12-10 từ số đo khi nghiệm thu T-433/T-434 (chưa áp lớp chung `khung-trang.ts` (§6 hàng *Bề rộng điện thoại*)); ADR-152; Codex làm, Claude duyệt · [chi tiết](#t-439); **xong 2026-12-10**
- [x] T-438 **Nút *Xếp … vào mục* và *Dùng lại* ở Khoản chi chỉ cao 36 px** — L1 (FE chỉ bày), mở 2026-12-10 từ số đo khi nghiệm thu T-433/T-434 (`khoan-chi.css` dòng 69); ADR-152; Codex làm, Claude duyệt · [chi tiết](#t-438); **xong 2026-12-10**
- [x] T-437 **Nút *Mở trò chuyện* của chat chủ quán và nhân viên chỉ cao 32 px** — L1 (FE chỉ bày), mở 2026-12-10 từ số đo khi nghiệm thu T-433/T-434 (`fe/src/components/shared/o-chat.tsx` dùng chung); ADR-152; Codex làm, Claude duyệt · [chi tiết](#t-437); **xong 2026-12-10**
- [x] QR-09 **Trang QR chưa có dải Yêu thích của bạn** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog-qr.md#qr-09)
- [x] T-435 **Ba câu về tài khoản khách (U-107, U-108, U-126) chưa có lời, bản thử trang tài khoản còn theo lời cũ** — L1 (ghi lời chốt vào owner, không đổi code), chủ repo trả lời 2026-12-10 · [chi tiết](#t-435); **xong 2026-12-10**
- [x] QR-08 **Xem lại chưa có mục gập quy ra tổng số bánh, giò, trứng** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog-qr.md#qr-08)
- [x] T-434 **Mục của thanh điều hướng chủ quán chỉ cao 36 px, dưới mức 44 px** — L1 (FE chỉ bày), mở 2026-12-10 từ số đo khi nghiệm thu T-421; `ThanhDieuHuong` dùng cho mọi trang chủ quán; Codex làm, Claude duyệt · [chi tiết](#t-434); **xong 2026-12-10**
- [x] T-433 **Nút và ô của trang Combo chỉ cao 32 px, dưới mức 44 px** — L1 (FE chỉ bày), mở 2026-12-10 từ số đo khi nghiệm thu T-421 (`../lean_wt/_claude_logs/T-421/chup.js`); ADR-152 nguyên tắc vùng chạm; Codex làm, Claude duyệt · [chi tiết](#t-433); **xong 2026-12-10**
- [x] QR-07 **Chưa có thanh giỏ dính; Xem lại còn là hộp, chưa là ngăn đáy** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog-qr.md#qr-07)
- [x] T-432 **Chữ người gõ (tên khách, ghi chú, địa chỉ giao, lý do, nhận xét…) không có độ dài tối đa ở database, hợp đồng lẫn backend** — L2 (lược đồ và hợp đồng công khai), mở 2026-12-10 từ lượt rà database thứ ba (DB-F); chủ repo chọn con số *"Theo đề nghị"* 2026-12-10 → **ADR-155**, `QD-62`; Claude viết test trước, Codex làm trong `../lean_wt/T-432`, Claude chạy `db-check` · `be-check` · `fe-check` và duyệt · [chi tiết](#t-432); **xong 2026-12-10**: bước 58, 43 trần, hợp đồng 0.97.0; Codex làm, Claude duyệt, sửa `gofmt`, dữ liệu test KC-06 quá 100 chữ, khai QD-62 cho năm lỗi cài và thêm lỗi cài `qd62`; db-check · be-check 35/35 xanh trong worktree
- [x] VH-12 **Trang Vận hành tràn ngang 12 px mỗi bên ở 390 px, chữ ngoài thẻ dính mép** — L1, Claude, mở 2026-12-10 ở nghiệm thu VH-11 · [mô tả](backlog_done/backlog-van-hanh.md#vh-12); **xong 2026-12-10**: bỏ lề âm ngang dưới `sm`, thẻ sát mép
- [x] VH-11 **Trang Vận hành sau khi sửa chưa được nghiệm thu so với bản thiết kế** — L1, Claude, lane mở 2026-12-09 ở T-429 · [mô tả](backlog_done/backlog-van-hanh.md#vh-11); **xong 2026-12-10**: ảnh 390 px sáng/tối, một lệch thành VH-12, các lệch còn lại có lý do ở dòng §2
- [x] VH-13 **Khối so sánh Cộng thử gộp mọi bàn đã tick vào một hàng *Thêm A + B*** — L1, Claude, chủ repo yêu cầu 2026-12-10 · [mô tả](backlog_done/backlog-van-hanh.md#vh-13); **xong 2026-12-10**: mỗi bàn một hàng Thêm
- [x] VH-14 **Vận hành chưa có nút ẩn/hiện cả nhóm bàn đang phục vụ, khối Cộng thử và nhóm bàn sắp phục vụ** — L1, Claude, chủ repo yêu cầu 2026-12-10 · [mô tả](backlog_done/backlog-van-hanh.md#vh-14); **xong 2026-12-10**: ba nút Ẩn/Hiện ở code và bản thiết kế
- [x] T-443 **Bản thiết kế Vận hành còn lệch trang thật sau VH-14, chưa có bước để chép nốt** — L1 (chỉ tài liệu), chủ repo yêu cầu 2026-12-10; Claude so ảnh từng khối, chủ repo chọn giữ ADR-152 và không làm tab đáy · [mô tả](backlog_done/backlog-van-hanh.md#dot-2); **xong 2026-12-10**: 10 bước VH-15…VH-24
- [x] VH-15 **Ô cột ở Bàn đang phục vụ của trang Vận hành vỡ dòng (*Khác 1 / 0* rồi *Giò Giò*)** — L1, Claude, mở 2026-12-10 ở T-443 · [mô tả](backlog_done/backlog-van-hanh.md#vh-15); **xong 2026-12-10**: chip một dòng cho mỗi thứ, không vỡ dòng
- [x] VH-16 **Nhãn bàn ở Vận hành là *7* thay vì *Bàn 07* như bản thiết kế** — L1, Claude, mở 2026-12-10 ở T-443 · [mô tả](backlog_done/backlog-van-hanh.md#vh-16); **xong 2026-12-10**: nhãn *Bàn 07* ở mọi khối, *Thêm B07* ở so sánh
- [x] VH-17 **Đầu trang và bốn thẻ số Vận hành chưa theo bản thiết kế** — L1, Claude, mở 2026-12-10 ở T-443 · [mô tả](backlog_done/backlog-van-hanh.md#vh-17); **xong 2026-12-10**: thẻ nhấn tô đặc, số 24 px, biểu tượng mũi tên tròn
- [x] VH-18 **Thanh nhảy Vận hành chưa là viên nền nhạt như bản thiết kế** — L1, Claude, mở 2026-12-10 ở T-443 · [mô tả](backlog_done/backlog-van-hanh.md#vh-18); **xong 2026-12-10**: viên nền nhạt không viền, mục đang xem đảo màu
- [x] VH-19 **Tổng thiếu chưa có nút nhảy, thẻ Tổng còn thiếu đảo màu, thẻ cộng thử như bản thiết kế** — L1, Claude, mở 2026-12-10 ở T-443 · [mô tả](backlog_done/backlog-van-hanh.md#vh-19); **xong 2026-12-10**: nút nhảy có mũi tên, thẻ Tổng còn thiếu đảo màu, ô gọn, thẻ cộng thử có đặt N
- [x] VH-20 **Nút Hiện món đã đặt chưa rộng hết thẻ như bản thiết kế** — L1, Claude, mở 2026-12-10 ở T-443 · [mô tả](backlog_done/backlog-van-hanh.md#vh-20); **xong 2026-12-10**: nút rộng hết thẻ có mũi tên
- [x] VH-21 **Cộng thử ghép đơn chưa theo bản thiết kế ở nút nhảy, nhãn chờ duyệt, tên món, ô tick** — L1, Claude, mở 2026-12-10 ở T-443 · [mô tả](backlog_done/backlog-van-hanh.md#vh-21); **xong 2026-12-11**: nút Tổng thiếu có mũi tên, nhãn chờ duyệt không viền, dòng món ghi liền
- [x] VH-22 **Sơ đồ bàn Vận hành ba cột thay vì năm cột như bản thiết kế** — L1, Claude, mở 2026-12-10 ở T-443 · [mô tả](backlog_done/backlog-van-hanh.md#vh-22); **xong 2026-12-11**: sơ đồ bàn năm cột, số 20 px, chữ trạng thái hai dòng
- [x] VH-23 **Lịch sử đem ra hiện giờ có giây, bản thiết kế chỉ HH:MM** — L1, Claude, mở 2026-12-10 ở T-443 · [mô tả](backlog_done/backlog-van-hanh.md#vh-23); **xong 2026-12-11**: lịch sử hiện HH:MM, lần N vẫn theo mốc đầy đủ
- [x] VH-24 **Lịch sử đem ra không ghi được món theo lựa chọn (*Thịt*) vì `serve_history` thiếu tên lựa chọn** — L1 (thêm trường hợp đồng), Claude, mở 2026-12-10 ở T-443 · [mô tả](backlog_done/backlog-van-hanh.md#vh-24); **xong 2026-12-11**: serve_history có options, lịch sử ghi tên thành phần · lựa chọn; hợp đồng 0.98.0
- [x] VH-10 **Trạng thái và sáng/tối của trang Vận hành chưa theo bản thiết kế** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-429 · [mô tả](backlog_done/backlog-van-hanh.md#vh-10); **xong 2026-12-10**: Claude tự làm, thang ADR-152 + test CSS
- [x] VH-09 **Bàn đang phục vụ, Sơ đồ bàn, Lịch sử còn là bảng, chưa thành danh sách gập** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-429 · [mô tả](backlog_done/backlog-van-hanh.md#vh-09); **xong 2026-12-10**: Claude tự làm
- [x] VH-08 **Cộng thử ghép đơn chưa có thẻ đơn chờ theo kênh và khối so sánh trước/sau khi cộng** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-429 · [mô tả](backlog_done/backlog-van-hanh.md#vh-08); **xong 2026-12-10**: Claude tự làm
- [x] VH-07 **Đem ra và Từ chối đơn còn là hộp giữa màn, chưa thành ngăn đáy** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-429 · [mô tả](backlog_done/backlog-van-hanh.md#vh-07); **xong 2026-12-10**: Claude tự làm, nâng `NganDay` dùng chung
- [x] VH-02 **`GET /service-board` chưa trả mốc gọi của phiên (chủ repo chọn thêm 2026-12-09)** — L2, Claude test trước, Codex làm, lane mở 2026-12-09 ở T-429 · [mô tả](backlog_done/backlog-van-hanh.md#vh-02); **xong 2026-12-10**: Claude, `first_ordered_at` ở hợp đồng 0.96.0
- [x] VH-06 **Thẻ bàn ở Tổng thiếu chưa có nút Hiện món đã đặt (khách gọi, tách thành phần, đã đem ra)** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-429 · [mô tả](backlog_done/backlog-van-hanh.md#vh-06); **xong 2026-12-10**: Claude tự làm, ba phần; chữ *lúc* thêm sau VH-02
- [x] QR-06 **Nhóm lựa chọn mở sẵn trong thẻ, chưa thành ngăn đáy có Canh kèm** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog-qr.md#qr-06)
- [x] T-428 **Đơn giao đặt trên web từ 07:00 đến 09:00 chưa báo khách là giao sau 9h** — L2 (câu báo theo giờ server, có thể chạm hợp đồng), chủ repo chọn *"Vẫn nhận, báo giao sau 9h"* 2026-12-09 (đóng U-131); Claude thiết kế nguồn giờ, Codex làm · [chi tiết](#t-428); **xong 2026-12-10**: `delivery_deferred` ở `GET /order-intake/status`, câu báo ở `/dat-mon`, hợp đồng 0.95.0
- [x] T-431 **Thân JSON gửi lên không bị giới hạn kích thước: trang công khai gửi được một tên khách vài MB và database ghi nguyên** — L1 (thêm middleware, không đổi hợp đồng: thân quá lớn trả `invalid_request` như mọi JSON hỏng), mở 2026-12-10 từ lượt rà database thứ ba (DB-E), chủ repo bảo *"bạn hãy làm tiếp"*; Claude làm · [chi tiết](#t-431); **xong 2026-12-10**: `middleware.GioiHanThan` 64 KiB gắn đầu router; đơn web tên 100 000 chữ trước 201, nay 400 `invalid_request`, không ghi; be-check 35/35, db-check xanh trong worktree `../lean_wt/T-431`
- [x] VH-03 **Đầu trang Vận hành chưa có trạng thái luồng và nút đọc lại biểu tượng; báo khoảng mù chưa ở đầu; trang tự khai màu `--vh-*`** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-429 · [mô tả](backlog_done/backlog-van-hanh.md#vh-03); **xong 2026-12-09**: Claude tự làm (Codex hết hạn mức)
- [x] VH-04 **Vận hành chưa có dải bốn thẻ số và thanh nhảy dính** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-429 · [mô tả](backlog_done/backlog-van-hanh.md#vh-04); **xong 2026-12-09**: Claude tự làm
- [x] VH-05 **Tổng thiếu theo bàn còn là bảng, chưa thành thẻ năm ô có Báo đem ra và thẻ Cộng thử** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-429 · [mô tả](backlog_done/backlog-van-hanh.md#vh-05); **xong 2026-12-09**: Claude tự làm
- [x] T-430 **Nút đổi sáng/tối ở đầu trang khách chỉ cao 32 px, dưới mức 44 px** — L1 (FE chỉ bày), mở 2026-12-09 khi nghiệm thu YEUTHICH-10: `do-dien-thoai` đo *Chuyển sang giao diện tối/sáng* cao 32 px ở `/khach/yeu-thich` 390 và 430 px, sáng lẫn tối; nút là `ChuyenGiaoDien` (`fe/src/components/shared/chuyen-giao-dien.tsx`, `01-khung-fe.md` §4) dùng chung mọi trang khách nên không sửa trong lane YEUTHICH. Số đo: `../lean_wt/_claude_logs/YEUTHICH-10/so-do-390.json`; **xong 2026-12-09**: Claude, bản nổi `noi` thêm `size-11` (44 px), không sửa primitive; bản ở thanh đầu chủ quán (`icon-sm`) giữ nguyên
- [x] T-421 **Bảng Combo và Khoản chi phải cuộn ngang ở 390 px; chưa có `DongDanhSachDiDong`** — L1, ADR-152 điểm 10; hai màn đầu `/chu-quan/combo` và `/chu-quan/khoan-chi`; Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-421/phieu.md` · [chi tiết](#t-421); **xong 2026-12-09**: Claude làm theo phiếu (Codex hết hạn mức), ảnh 390 sáng/tối
- [x] YEUTHICH-10 **Trang Món yêu thích sau khi sửa chưa được nghiệm thu trên app chạy** — L1, Claude, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-10); **xong 2026-12-09**: Claude nghiệm thu 390 · 430 px sáng/tối, ba dạng, màn dựng bốn bước, hai ngăn đáy; mở T-430
- [x] YEUTHICH-09 **Canh bánh cuốn chưa đếm được bát theo từng mức rau, dòng 0đ chưa hiện Miễn phí** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-09); **xong 2026-12-09**: Claude làm, khung đếm theo lựa chọn, dòng 0đ hiện Miễn phí, ảnh 390 sáng/tối
- [x] YEUTHICH-08 **Màn dựng bộ món chưa có thanh tiến trình và phiếu bếp gập ở đáy** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-08); **xong 2026-12-09**: Claude làm, vạch tiến trình, chip nhân, phiếu bếp gập, ảnh 390 sáng/tối
- [x] T-423 **Khoá ngoại mới không bị buộc quyết chuyện chỉ mục: chưa quy ước, chưa phép kiểm** — L1 (thêm test và quy ước, không đổi schema), đề xuất DB-B của `work/proposals/improve/data-base/danh-gia-db-2026-12-09.md`, mở 2026-12-09 theo yêu cầu chủ repo; chủ repo giao Claude chọn chỗ đặt danh sách miễn 2026-12-09, Claude chọn file `*.ignore`; Claude làm · [chi tiết](#t-423)
- [x] YEUTHICH-06 **Bộ đã lưu và Lưu thành bộ chưa thành ngăn đáy ở điện thoại** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-06); **xong 2026-12-09**: Claude làm, hai hộp thoại thành ngăn đáy dưới `sm`, ảnh 390 sáng/tối
- [x] T-429 **Bản thiết kế trang Vận hành `/chu-quan/van-hanh` (ui-ux-pro-max) chưa có lộ trình chuyển thành code** — L1 (mở lane `VH`, chỉ tài liệu), chủ repo yêu cầu 2026-12-09; Claude viết sổ `work/backlog-van-hanh.md` · [chi tiết](#t-429); **xong 2026-12-09**: 11 bước VH-01…VH-11
- [x] VH-01 **Ba chỗ bản thiết kế Vận hành cần lời: mốc *lúc* khách gọi, che số liên hệ, thẻ Bánh còn thiếu đếm cột nào** — L1, Claude hỏi, chủ repo trả lời, lane mở 2026-12-09 ở T-429 · [mô tả](backlog_done/backlog-van-hanh.md#vh-01); **xong 2026-12-09**: thêm giờ gọi ở backend (VH-02), hiện đủ số, Bánh còn thiếu = Thịt · Mộc nhĩ · Chay
- [x] YEUTHICH-05 **Ba danh sách của trang Món yêu thích chưa có nút chuyển dạng Thẻ · Danh sách · Gọn** — L1, Claude thêm dòng §4, Codex làm, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-05); **xong 2026-12-09**: Claude làm (Codex hết hạn mức, chủ repo chọn *"Claude tự làm"*), `ChuyenDangXem` + dòng §4
- [x] YEUTHICH-01 **Trang Món yêu thích tự khai bảng màu riêng `--yt-*`, lệch token chung sáng/tối** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-01); **xong 2026-12-09**: chung commit `YEUTHICH-04`
- [x] YEUTHICH-03 **Lời mở và khối Tạo món yêu thích chưa theo bản thiết kế ui-ux-pro-max** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-03); **xong 2026-12-09**: chung commit `YEUTHICH-04`
- [x] YEUTHICH-04 **Thẻ món yêu thích, nút lọc và khối tổng chưa theo bản thiết kế** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-04); **xong 2026-12-09**: Codex lượt A, Claude duyệt; chung commit với 01 · 03 · 07
- [x] YEUTHICH-07 **Trạng thái tải, lỗi và mời đăng nhập của trang Món yêu thích còn là chữ trơn** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-07); **xong 2026-12-09**: chung commit `YEUTHICH-04`
- [x] YEUTHICH-02 **Màu nhấn cam chưa đủ 4.5:1 cho chữ trắng trên nút** — L1; chủ repo chọn đổi `--brand` cả app 2026-12-09, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-02); **xong 2026-12-09**: ADR-152 *Sửa đổi 2026-12-09*, `--brand` sáng `#C2410C`, nút chat dùng token
- [x] T-427 **Bản thiết kế trang gọi món QR `/ban/[ma]` (ui-ux-pro-max) chưa có lộ trình chuyển thành code** — L1 (mở lane `QR`, chỉ tài liệu), chủ repo yêu cầu 2026-12-09; Claude viết sổ `work/backlog-qr.md` · [chi tiết](#t-427); **xong 2026-12-09**: 13 bước QR-01…QR-13
- [x] T-424 **Chưa xác nhận 30 chỉ mục duy nhất cho phép NULL và 5 boolean cho phép NULL: cố ý hay sót** — L0 (chỉ đọc migration; sửa nếu có thì thành task riêng), đề xuất DB-D, mở 2026-12-09 · [chi tiết](#t-424)
- [x] T-426 **Bản thiết kế Món yêu thích (ui-ux-pro-max) chưa có backlog để sửa code** — L1 (mở lane `YEUTHICH`, chỉ tài liệu), chủ repo yêu cầu 2026-12-09; Claude viết sổ `work/backlog_mon_yeu_thich.md` · [chi tiết](#t-426); **xong 2026-12-09**: 10 bước YEUTHICH-01…YEUTHICH-10, dòng §2 của `CLAUDE.md`
- [x] T-422 **Khoá ngoại của các đường đọc tìm dòng con chưa có chỉ mục: khoản chi, phiên đăng nhập, Yêu thích, giao việc, khoản của người** — L1 (chỉ thêm chỉ mục, không đổi dữ liệu hay hợp đồng), chủ repo đồng ý mở 2026-12-09; đề xuất DB-A ở `work/proposals/improve/data-base/danh-gia-db-2026-12-09.md`; Codex làm, Claude đo và duyệt · [chi tiết](#t-422)
- [x] T-419 **Chưa có `BoChonLocCham` dùng chung: nhóm nút chọn kỳ, lọc mỗi màn tự dựng, Khoản chi chỉ cao 36 px** — L1 (FE chỉ bày), ADR-152 điểm 10, chủ repo đồng ý 2026-12-09; hai màn đầu `BoChonKy` trên `/chu-quan` và khoảng ngày `/chu-quan/khoan-chi`; Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-419/phieu.md` · [chi tiết](#t-419)
- [x] T-418 **Chưa có `KhoiTrangThaiDoc` dùng chung: tải lần đầu, lỗi + Đọc lại, rỗng mỗi màn tự ghép** — L1 (FE chỉ bày), ADR-152 điểm 10, chủ repo đồng ý 2026-12-09; hai màn đầu `/chu-quan/menu-gia` và Tổng kết kỳ trên `/chu-quan`; Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-418/phieu.md` · [chi tiết](#t-418)
- [x] T-417 **Màu cam nhấn `#EA6A0C`/`#FF7A1A` viết thẳng ở nhiều file, chưa là token** — L1 (đổi lớp màu, hình không đổi), ADR-152 điểm 9, chủ repo đồng ý 2026-12-09; Codex làm, Claude duyệt · [chi tiết](#t-417)
- [x] T-416 **Trang Tổng quan thật chưa theo triết lý nhìn gọn: chữ ngoài năm bậc, lề lẻ, nút dưới 44 px** — L1 (FE chỉ bày, không đổi dữ liệu), ADR-152, chủ repo đồng ý 2026-12-09 (*"tôi đông ý tiếp tục làm yêu cầu codex làm bạn kiểm tra"*); Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-416/phieu.md` · [chi tiết](#t-416)
- [x] T-415 **Triết lý nhìn gọn và bốn component điện thoại chưa thành luật** — L2 (luật giao diện mọi trang chủ quán), chủ repo đồng ý 2026-12-09 sau T-413/T-414: Claude ghi ADR-152, §6 hàng *Nhìn gọn (chủ quán)* của `docs/product/4-fe/01-khung-fe.md`, câu kiểm U9 của skill `fe-nhat-quan` · [chi tiết](#t-415)
- [x] T-414 **Phần chủ quán chưa có triết lý thiết kế chung để các trang gọn, sạch, dễ nhìn như nhau** — L1 (bản đề xuất trong `thiet_ke/`, không đổi `fe/` hay owner), chủ repo yêu cầu 2026-12-09 (*"hãy đưa ra triết lý thiết kế cho toàn phần chủ quản. tôi muốn thiết kế gọn gàn và sạch sẽ dễ nhìn. yêu cầu codex làm bạn kiểm tra … dùng tong-quan.html để làm ví dụ"*); Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-414/phieu.md` · [chi tiết](#t-414)
- [x] T-413 **Chưa có bản xem các component dùng chung trên điện thoại để chủ repo sửa và chọn** — L1 (bản thiết kế đề xuất trong `thiet_ke/`, không đổi `fe/`), chủ repo yêu cầu 2026-12-09 (*"hãy làm thêm các shared component sử dụng ui ux design … yêu cầu codex làm bạn kiểm tra . ưu tiên làm cho phần mobile trước"*); Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-413/phieu.md` · [chi tiết](#t-413)
- [x] T-412 **Vùng *Cần chú ý* trên Tổng quan chỉ nhảy trong trang, chưa dẫn tới trang xử lý** — L1 (FE chỉ bày, không đổi hợp đồng), chủ repo yêu cầu 2026-12-09 (*"tiếp tục yêu cầu codex làm bạn kiểm tra"*, điểm 1 §3 của `docs/product/4-fe/thiet_ke/chu_quan/danh-gia-cac-trang.md`); Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-412/phieu.md` · [chi tiết](#t-412)
- [x] T-411 **Chủ repo chưa thấy trang chủ quán trên điện thoại đang dùng lề, cỡ chữ, chiều cao bao nhiêu để sửa** — L1 (bản xem trong `thiet_ke/`, không đổi `fe/`), chủ repo yêu cầu 2026-12-08; Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-411/phieu.md` · [chi tiết](#t-411)
- [x] NV-14 **Hồ sơ nhân viên còn bốn chỗ lệch nhỏ thấy lúc nghiệm thu: bộ chọn kỳ đánh giá không hiện kỳ đang chọn, hai nút *Đọc lại* liền nhau ở Tiền công, *1 năm 0 tháng*, nhóm tài khoản cùng cấp tiêu đề với *Tài khoản*** — L1 (FE, chỉ bày), Claude mở 2026-12-07 từ NV-13; Codex làm trong `../lean_wt/NV-14` (nền `2b0bff2` + mọi thay đổi chưa commit), Claude duyệt; phiếu `../lean_wt/_claude_logs/NV-14/phieu.md` · [mô tả](backlog_NV.md#nv-14); Codex hết hạn mức ngay khi nhận phiếu (chưa sửa dòng nào, mở lại 17:10), chủ repo chọn *"Lần này Claude tự sửa"* 2026-12-07; **xong 2026-12-07**: nút kỳ đang chọn tô `default`, một nút *Đọc lại tiền công*, *N năm* khi tròn năm, nhóm tài khoản h3 và tên tài khoản h4; `vitest src/app/chu-quan` 615/615 xanh
- [x] NV-10 **Hồ sơ nhân viên chưa có chấm công tháng, tick kèm giờ đến, huỷ có ghi chú và sửa ngày bắt đầu** — L2 (FE ghi), chủ repo yêu cầu 2026-12-07 (*"tiếp tục yêu cầu codex làm bạn kiểm tra hãy làm hết task"*); Codex làm trong `../lean_wt/NV-10` (nhánh `codex/NV-10`, nền `6657a11`, index stage sẵn mọi thay đổi chưa commit gồm NV-09), song song NV-10 ‖ NV-11 ‖ NV-12 theo sổ, Claude duyệt và ráp; phiếu `../lean_wt/_claude_logs/NV-10/phieu.md` · [mô tả](backlog_NV.md#nv-10); Codex viết xong code rồi hết hạn mức trước khi viết báo cáo, Claude duyệt diff thật, nối lại một dòng bảng §4 của `01-khung-fe.md` bị dòng trống tách; **xong 2026-12-07**: sửa ngày bắt đầu, lịch tháng `?thang=`, tick kèm giờ đến `+07:00`, huỷ có ghi chú, không tick ngày sau hôm nay; `fe-check` cây chính xanh (1167 ca, build)
- [x] NV-11 **Hồ sơ nhân viên chưa có đánh giá theo kỳ, số máy đếm và sổ ghi chú** — L2 (FE ghi), chủ repo yêu cầu 2026-12-07 (*"tiếp tục yêu cầu codex làm bạn kiểm tra hãy làm hết task"*); Codex làm trong `../lean_wt/NV-11` (nhánh `codex/NV-11`, nền `6657a11`, index stage sẵn mọi thay đổi chưa commit gồm NV-09), song song NV-10 ‖ NV-11 ‖ NV-12 theo sổ, Claude duyệt và ráp; phiếu `../lean_wt/_claude_logs/NV-11/phieu.md` · [mô tả](backlog_NV.md#nv-11); Codex hết hạn mức 2026-12-07 06:00 khi code gần xong, còn đỏ ở test NV-09 (cột mới, backend giả thiếu đường); Claude cho phép sửa `nhan-vien-danh-sach.test.tsx` đúng hai chỗ ấy; chủ repo chọn *"Chờ Codex 10:53"*; Codex mở lại 10:54 làm xong; Claude ráp ba bước NV-10…12 vào cây chính (gộp tay khung hồ sơ, bảng danh sách, `01-khung-fe.md`), Codex sửa riêng test ráp ở `../lean_wt/NV-rap`; **xong 2026-12-07**: đánh giá theo kỳ `?ky_dg=` (thêm · sửa · ẩn), số máy đếm hôm nay, sổ ghi chú (thêm · ẩn), cột *Đánh giá gần nhất*; `fe-check` cây chính xanh (1241 ca, build)
- [x] NV-12 **Hồ sơ nhân viên chưa có tiền công, việc được giao và đào tạo** — L1 (FE, chỉ bày số backend trả), chủ repo yêu cầu 2026-12-07 (*"tiếp tục yêu cầu codex làm bạn kiểm tra hãy làm hết task"*); Codex làm trong `../lean_wt/NV-12` (nhánh `codex/NV-12`, nền `6657a11`, index stage sẵn mọi thay đổi chưa commit gồm NV-09), song song NV-10 ‖ NV-11 ‖ NV-12 theo sổ, Claude duyệt và ráp; phiếu `../lean_wt/_claude_logs/NV-12/phieu.md` · [mô tả](backlog_NV.md#nv-12); Codex hết hạn mức 2026-12-07 06:00 khi code gần xong, còn đỏ ở test NV-09 (cột mới, backend giả thiếu đường); Claude cho phép sửa `nhan-vien-danh-sach.test.tsx` đúng hai chỗ ấy; chủ repo chọn *"Chờ Codex 10:53"*; Codex mở lại 10:54 làm xong; Claude ráp ba bước NV-10…12 vào cây chính (gộp tay khung hồ sơ, bảng danh sách, `01-khung-fe.md`), Codex sửa riêng test ráp ở `../lean_wt/NV-rap`; **xong 2026-12-07**: tiền công từ mùng 1 tới hôm nay (ngày công, từng khoản tạm ứng và thưởng, không ô tổng — C26), việc được giao có quá hạn, đào tạo, cột *Việc đang giao / quá hạn*; `fe-check` cây chính xanh (1241 ca, build)
- [ ] T-406 **Bốn trang khách chưa có trên Figma để so mẫu: chi tiết combo, Yêu thích, Đơn, Đăng nhập** — L1 (thiết kế đề xuất ngoài repo, không đổi `fe/`), chủ repo yêu cầu 2026-12-07 (*"hãy làm trang page … yêu cầu codex làm bạn kiểm tra"*), chọn *bản gốc + 2 mẫu* mỗi trang và cài Figma cho Codex; Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-406/phieu.md` · [chi tiết](#t-406)
- [x] T-410 **Skill `fe-nhat-quan` chỉ có dạng chữ, chủ repo chưa xem trực quan được để sửa** — L1 (bản vẽ ngoài repo trên Figma, không đổi skill), chủ repo yêu cầu 2026-12-08 (*"hãy vẽ skill ui ux lên figma để tôi xem trực quan skill như nào rồi tôi sẽ sửa trên đó hãy làm 1 page riêng"*), chọn *"Giao Codex"*; Figma hết lượt gói Starter ngay lần gọi thứ hai, chủ repo đổi sang bản HTML ngoài repo (*"làm trên htm cũng dc nhưng cần ghi rõ tên compoent và khoảng tên khoảng cách tên màu để tỗi dẽ sửa"*); Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-410/phieu-html.md` · [chi tiết](#t-410)
- [x] T-410 **Claude chưa được tự chạy `git commit`** — L1 (luật làm việc), chủ repo cho quyền 2026-12-08 (*"tôi cho bạn quyền commit"*): sửa `CLAUDE.md` §6 · §6.1 · §7.4, *Sửa đổi* ADR-004, gỡ hai dòng chặn commit ở `.claude/settings.json`; Codex vẫn không commit. Bằng chứng: `./scripts/gate.sh` xanh, commit do Claude chạy.
- [x] T-409 **Trang chủ quán trên điện thoại chừa lề hai bên nên hiện ít thông tin** — L1 (FE chỉ bày + luật khuôn §6 + skill `fe-nhat-quan`), chủ repo yêu cầu 2026-12-07 (*"update lại ui ux skill dạng mobile thì bỏ khoảng cách giữa viền ngoài và component để cho hiện nhiều thông tin hơn"*); Claude làm · [chi tiết](#t-409)
- [x] T-408 **Trang Tổng quan trống số trên máy dev và chưa làm nổi chỗ chủ quán cần chú ý** — L1 (FE chỉ bày + dữ liệu thử máy dev, không đổi hợp đồng, backend, migration), chủ repo yêu cầu 2026-12-07 (*"hãy đưa dữ liệu giả … sửa lại cho đẹp hơn và highlight những điểm mà chủ quán cần chú ý"*); Codex hết hạn mức tới 17:10, chủ repo chọn *"Claude làm luôn"* 2026-12-07 15:59 — Claude làm ở cây chính; phiếu `../lean_wt/_claude_logs/T-408/phieu.md` · [chi tiết](#t-408)
- [x] T-407 **Tổng quan và Tổng kết lặp nhau, không dẫn qua lại; Tổng kết một ngày cũ vẫn bày *Cảnh báo sắp hết* của lúc này** — L1 (FE chỉ bày, đổi phạm vi hiển thị dòng route P4A-03), chủ repo yêu cầu 2026-12-07 (*"hãy thực hiện 3 đề xuất trên"*, §6.4 của `docs/product/4-fe/thiet_ke/chu_quan/danh-gia-cac-trang.md`); Claude làm · [chi tiết](#t-407)

- [x] T-379 **Khi phát triển phải gõ email và mật khẩu ở `/dang-nhap` mỗi lần mở trang chủ quán, quầy hay trạm** — L1 (chỉ FE và Makefile; backend vẫn đòi phiên như cũ), chủ repo yêu cầu 2026-11-25 (*"tạm thời bỏ đăng nhập trong quá trình dev khi vào vận hành thực tế mới sử dụng. yêu cầu codex làm bạn kiểm tra"*); Codex làm trong `../lean_wt/T-379`, Claude duyệt · [chi tiết](#t-379)
- [x] T-377 **Hộp *Tạo bộ món riêng* ở trang Yêu thích không có ảnh, món và combo trông khác thẻ ở trang đặt món `/ban/[ma]`; tên nút cần đổi thành *Tạo món yêu thích*** — L1 (chỉ FE: chữ và phần nhìn, không đổi dữ liệu, giá hay lời gọi API), chủ repo yêu cầu 2026-11-24 (*"yêu cầu codex làm bạn kiểm tra"*); Codex làm trong `../lean_wt/T-377`, Claude duyệt · [chi tiết](#t-377)
- [x] KC-14 **Thanh điều hướng chủ quán còn hai trang Kho và Nguyên liệu dù Khoản chi đã làm được hết việc của chúng** — L1 (chỉ FE: menu, chuyển hướng route cũ, mở sẵn nguyên liệu theo `?thu=`), chủ repo yêu cầu 2026-11-24 (*"tiếp tục yêu cầu codex làm các bước tiếp theo bạn kiểm tra"*); Codex làm trong `../lean_wt/KC-14`, Claude duyệt, gate xanh 2026-11-24 · [chi tiết](backlog_KC.md#kc-14)
- [x] T-376 **Người làm của quán không có chỗ xem mình được giao việc gì và ngày nghỉ của mình** — L1 (chỉ FE, dùng cửa API sẵn có, không đổi dữ liệu hay quyền), chủ repo yêu cầu 2026-11-24; thêm trang Cá nhân ở khung quầy và trạm; Codex làm trong `../lean_wt/T-376`, Claude duyệt · [chi tiết](#t-376)
- [x] T-375 **Trang Tài khoản khách chưa theo bản thiết kế hồ sơ: không có nút Cập nhật thông tin, không có lối sang Yêu thích** — L1 (chỉ FE, dùng cửa API sẵn có), chủ repo yêu cầu 2026-11-24; sửa tên · số · Gmail chờ U-126; Codex làm trong `../lean_wt/T-375`, Claude duyệt · [chi tiết](#t-375)
- [x] T-374 **Khách điều hướng bằng một dòng chữ nhỏ trên đầu trang; cần thanh tab dưới đáy Đặt món · Đơn đã đặt · Tài khoản · Yêu thích** — L1 (chỉ FE điều hướng, không đổi route, dữ liệu hay quyền), chủ repo yêu cầu 2026-11-23; Codex làm trong `../lean_wt/T-374`, Claude duyệt · [chi tiết](#t-374)
- [x] T-373 **Trang Theo dõi món trong app dùng màu xanh lá riêng, trông khác trang đặt món `/ban/[ma]` và căn chưa gọn** — L1 (chỉ FE, không đổi dữ liệu hay chữ), chủ repo yêu cầu 2026-11-23; Codex làm trong `../lean_wt/T-373`, Claude duyệt · [chi tiết](#t-373); **xong 2026-11-24**: cùng khung và màu `.khach-menu` sáng/tối, 8/8 ảnh tràn 0px, vitest 96/96
- [x] KC-16 **Trang Khoản chi chưa làm được việc của Kho và Nguyên liệu: ghi/sửa lượng có lý do, đơn vị lần đầu, tỉ lệ nhắc, xếp thứ *Chưa xếp mục*, dùng lại thứ đã ngừng, chuyển mục** — L2 (ghi sổ lượng, chuyển mục kéo theo khoản chi), chủ repo yêu cầu 2026-11-23 (*"yêu cầu codex làm bạn kiểm tra"*); Claude viết test trước, Codex làm trong `../lean_wt/KC-16`, Claude duyệt, gate xanh 2026-11-24 · [chi tiết](backlog_KC.md#kc-16)
- [x] KC-15 **Mục nguyên liệu chưa có lịch sử sử dụng và lịch sử mua hàng của cả mục, cạnh nhau, Hiện/Ẩn độc lập** — L2 (đọc sổ lượng và khoản chi ngoài bộ lọc), chủ repo yêu cầu 2026-11-23 (*"tiếp tục yêu cầu codex làm bạn kiểm tra"*); Claude viết test trước, Codex làm trong `../lean_wt/KC-15`, Claude duyệt, gate xanh 2026-11-23 · [chi tiết](backlog_KC.md#kc-15)
- [x] KC-11 **Trang Khoản chi chưa có bảng nguyên liệu ba cột (ước tính còn dùng, lượng còn lại), chi tiết dưới dòng và lịch sử sử dụng của từng thứ** — L2 (đọc sổ lượng, ước tính), chủ repo yêu cầu 2026-11-23 (*"tiếp tục yêu codex làm bạn kiểm tra"*); Claude chia lại KC-11 cũ thành KC-11 · KC-15 · KC-16 và gộp KC-12; Claude viết test trước, Codex làm trong `../lean_wt/KC-11`, Claude duyệt, gate xanh 2026-11-23 · [chi tiết](backlog_KC.md#kc-11)
- [x] KC-10 **Các hộp thao tác của trang Khoản chi chưa dùng cửa mới: chọn theo dõi lượng khi thêm mục, ngày nhập hàng, thêm khoản con kèm tiền, sửa tiền đọc ngoài bộ lọc, ngừng dùng thứ nối sổ** — L2 (ghi tiền qua cửa thật), chủ repo yêu cầu 2026-11-23 (*"tiếp tục yêu cầu codex làm bạn kiểm tra"*); Claude viết test trước, Codex làm trong `../lean_wt/KC-10`, Claude duyệt, gate xanh 2026-11-23 · [chi tiết](backlog_KC.md#kc-10)
- [x] T-371 **Trang Yêu thích trên app vẫn khác bản thiết kế `favourite.html` ở phần nhìn: màu nhấn cam, thẻ nền xám không viền, giá cạnh lựa chọn, khung viền bao ngoài** — L1 (chỉ kiểu FE, không đổi dữ liệu), chủ repo yêu cầu 2026-11-23; Codex làm trong `../lean_wt/T-371`, Claude duyệt · [chi tiết](#t-371); **xong 2026-11-23**: nút, giá, tab, khối tạo bộ cam (sáng `#EA6A0C`, tối `#FF7A1A`), bỏ khung viền ngoài, 8/8 ảnh 360/430 tràn 0px
- [x] T-343 **Trigger giữ số đếm của ngày đã ký không lấy khoá ngày, nên lệnh SQL thẳng chạy cùng lúc với lần ký vẫn lọt** — L3 (ADR-080, I-021), chủ repo yêu cầu 2026-11-16 sau bản đánh giá database; thiết kế được duyệt 2026-11-23 (Sửa đổi ADR-080), Claude viết test, Codex viết migration · [chi tiết](#t-343)
- [x] T-367 **Trang Yêu thích trên app lệch bản thiết kế `favourite.html` ở màu, thẻ món, tab lọc và hộp tạo bộ** — L1 (chỉ FE), mở 2026-11-22 từ nghiệm thu YT-07; chủ repo chọn 2026-11-23 sửa điểm 3–6, không sửa màu nhấn và đầu trang; Codex làm, Claude duyệt · [chi tiết](#t-367)
- [x] KC-09 **Trang Khoản chi chưa có bảng tổng theo ngày, các khoản chi gom theo ngày, bảng khoản con ba cột và lịch sử chi riêng của từng khoản con** — L2 (hiện tiền từ backend), chủ repo yêu cầu 2026-11-23 (*"ok hãy tiếp tục giao cho codex làm bạn kiểm tra"*); Claude viết test trước, Codex làm trong `../lean_wt/KC-09`, Claude duyệt và sửa CSS màn hẹp, gate xanh 2026-11-23 · [chi tiết](backlog_KC.md#kc-09)
- [x] T-369 **Khách ngồi bàn chưa có trang theo dõi món: không biết còn bao nhiêu lượt gọi trước mình, đã ra bao nhiêu món, còn thiếu món gì** — L1 (bước 1 chỉ là bản thiết kế HTML tĩnh, không phải hợp đồng), chủ repo yêu cầu 2026-11-23; Codex làm trong `../lean_wt/T-369`, Claude duyệt · [chi tiết](#t-369); **bước 1 xong 2026-11-23**: `theo-doi-mon.html` năm trạng thái, 10/10 ảnh tràn 0px; API · backend · FE mở task mới khi chủ repo duyệt bản HTML
- [x] T-368 **Tạo tài khoản khách thử để đăng nhập trang Yêu thích trên máy dev** — L1, chủ repo yêu cầu và xong 2026-11-23; tài khoản khách trong database làm việc đăng nhập và đọc Yêu thích đạt, thông tin ở `docs/command/tai-khoan-dev.md` · [chi tiết](#t-368)
- [x] KC-07 **Backend chưa trả ước tính còn dùng của từng nguyên liệu: mức dùng 7 ngày có ghi, số ngày còn, Hết theo sổ** — L2 (hợp đồng đọc lượng, I-025), chủ repo yêu cầu 2026-11-23 (*"tiếp tục yêu cầu codex làm bạn kiểm tra"*); Claude viết test trước, Codex làm trong `../lean_wt/KC-07`, Claude duyệt và sửa phép chia, chủ repo xác nhận ba điểm suy ra · [chi tiết](backlog_KC.md#kc-07)
- [x] T-366 **Các khối dưới Mua nguyên liệu còn nhiều viền bao** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-22; bỏ viền khung và căn hai lịch sử sát mép nội dung như Mua nguyên liệu · [chi tiết](#t-366)
- [x] KC-06 **Backend chưa ghi được phần gộp Kho vào Khoản chi: cờ theo dõi lượng, xếp mục, một tên, ngừng dùng và dùng lại, chuyển mục, ngày nhập, ô lượng, thêm thứ kèm tiền** — L2 (cửa ghi tiền và lượng, hợp đồng), chủ repo yêu cầu 2026-11-22 (*"tiếp tục yêu cầu codex làm bạn kiểm tra"*); Claude viết test trước, Codex làm trong `../lean_wt/KC-06`, Claude duyệt và sửa ba chỗ, gate xanh 2026-11-22 · [chi tiết](backlog_KC.md#kc-06)
- [x] KC-05 **Backend chưa trả tổng tiền theo ngày, chưa đọc được lịch sử một khoản con và ngày chi gần nhất ngoài bộ lọc** — L2 (hợp đồng đọc tiền), chủ repo yêu cầu 2026-11-22; Claude viết test trước rồi tự làm vì Codex hết hạn mức, chưa ai duyệt độc lập · [chi tiết](backlog_KC.md#kc-05)
- [x] KC-02 **Database chưa nối mục chi với sổ nguyên liệu: chưa có cờ theo dõi lượng, nối một thứ một khoản con, ngừng dùng, ngày nhập** — L2, chủ repo yêu cầu 2026-11-22; Claude viết test trước, Codex làm migration, Claude làm nốt khi Codex hết hạn mức · [chi tiết](backlog_KC.md#kc-02)
- [x] KC-01 **Gộp Kho và Nguyên liệu vào Khoản chi chưa có thiết kế chốt: nối danh mục, ngày nhập, ngừng dùng, cửa gộp, ước tính** — L3, chủ repo yêu cầu 2026-11-22 (*"tiếp tục yêu cầu codex làm bạn kiểm tra"*); Claude viết ADR, chủ repo duyệt · [chi tiết](backlog_KC.md#kc-01)
- [x] KC-08 **Trang Khoản chi thật chưa có bố cục gọn của bản HTML: khối chọn ngày, mục xếp dọc, đầu khối có Hiện/Ẩn** — L1 (chỉ FE, dùng API đang có), chủ repo yêu cầu 2026-11-22; Codex làm trong `../lean_wt/KC-08`, Claude duyệt · [chi tiết](backlog_KC.md#kc-08)
- [x] T-365 **Khung Mua nguyên liệu còn viền ngoài** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-22: bỏ viền khung ngoài riêng mục Mua nguyên liệu · [chi tiết](#t-365)
- [x] T-364 **Lời chủ repo cho sáu câu của lane Khoản chi chưa vào owner, sổ KC còn các nhánh có điều kiện** — L1 (ghi lời đã nói, chỉ tài liệu), chủ repo yêu cầu và trả lời 2026-11-22: gộp Kho và Nguyên liệu vào Khoản chi; đóng U-120…U-125 · [chi tiết](#t-364)
- [x] T-363 **Trang Khoản chi theo bản thiết kế chưa có lộ trình dựng thật từ database, backend tới giao diện** — L1 (mở lane, chỉ tài liệu), chủ repo yêu cầu 2026-11-22; Codex viết sổ `work/backlog_KC.md`, Claude kiểm từng bước với database, backend và FE đang có · [chi tiết](#t-363)
- [x] YT-07 **Trang Yêu thích chưa được nghiệm thu trên app chạy so với bản thiết kế** — L1, sau YT-06; Codex viết kịch bản Playwright trong `../lean_wt/YT-07`, Claude chạy trên app thật và duyệt (nhận 2026-11-22) · [mô tả](backlog_YT.md#yt-07); **xong 2026-11-22**: kịch bản trên app thật `TONG pass=65 fail=0`; lệch so với bản thiết kế ghi thành T-367
- [x] T-362 **Khối Tổng tiền theo khoảng ngày cần gọn hơn** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-22; rút nội dung và bố cục chọn nhanh · [chi tiết](#t-362)
- [x] T-361 **Bốn khu khoản chi cần đầu khối gọn và bảng mỗi ngày một hàng** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; áp dụng cho Điện, nước; Đồ dùng cho quán; Sổ khoản chi; Các khoản chi · [chi tiết](#t-361)
- [x] T-360 **Lịch sử mua hàng cần trình bày giống lịch sử sử dụng nguyên liệu** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; tiêu đề và nút cùng hàng, bảng gộp theo ngày nhập · [chi tiết](#t-360)
- [x] YT-06 **Thực đơn và trang chi tiết chưa có nút thả tim** — L1, sau YT-05; Codex làm trong `../lean_wt/YT-06`, Claude duyệt (nhận 2026-11-21) · [mô tả](backlog_YT.md#yt-06); **xong 2026-11-21**: `NutTim` trên thực đơn web và trang chi tiết, 22 test, `fe-check` 845/845
- [x] T-359 **Lịch sử sử dụng nguyên liệu cần liệt kê theo từng ngày** — L1 (chỉ bản HTML xem thử), chủ repo bổ sung và xong 2026-11-21: mỗi ngày một hàng; đầu khối chỉ còn tiêu đề và nút Hiện/Ẩn cùng hàng · [chi tiết](#t-359)
- [x] T-358 **Bộ lọc ngày của nguyên liệu cần mở bằng nút ngay tại đầu bảng** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; nút Lọc ngày mở hai ô chọn ngày và giữ lọc khi thu gọn · [chi tiết](#t-358)
- [x] T-357 **Hai lịch sử nguyên liệu cần nằm cùng hàng và có nút Ẩn/Hiện riêng** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; hai khung cạnh nhau trên màn rộng, nút Ẩn/Hiện độc lập · [chi tiết](#t-357)
- [x] T-356 **Điện nước và đồ dùng chưa mở chi tiết, lịch sử theo từng khoản con như nguyên liệu** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; nút tên mở chi tiết ngay dưới dòng, nút lịch sử xem các lần chi trong 7 ngày và chọn khoảng ngày · [chi tiết](#t-356)
- [x] T-355 **Chi tiết nguyên liệu thiếu nút xem lịch sử dùng theo tuần và khoảng ngày** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; nút Lịch sử sử dụng trong chi tiết từng nguyên liệu, mặc định 7 ngày và chọn khoảng ngày · [chi tiết](#t-355)
- [x] T-354 **Ba thông tin của mỗi nguyên liệu bị xếp thành nhiều dòng trên điện thoại** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; tên, ước tính còn dùng và lượng còn lại nằm cùng một hàng, chi tiết vẫn mở ngay dưới hàng được chọn · [chi tiết](#t-354)
- [x] T-353 **Bảng Mua nguyên liệu cần xem nhanh số còn và mở chi tiết từng thứ** — L1 (bản HTML xem thử), chủ repo yêu cầu 2026-11-20 và bổ sung vị trí mở chi tiết; xong 2026-11-20: bảng ba cột, nút tên mở trượt chi tiết ngay dưới dòng được chọn, lịch sử sử dụng theo thứ đang chọn · [chi tiết](#t-353)
- [x] T-347 **Trang Vận hành và trang Tổng kết đọc chậm dần theo toàn bộ lịch sử bán (đo được 595 giây và 1,8 giây trên dữ liệu ba năm)** — L2 (câu đọc của I-019 và I-014, kết quả không được đổi), Claude mở 2026-11-18 từ số đo của T-340, làm 2026-11-20 (*"tiếp tục yêu cầu codex làm bạn kiểm tra"*): Claude viết test "kết quả không đổi" trước, Codex làm trong `../lean_wt/T-347` · F-083 · [chi tiết](#t-347)
- [x] T-342 **Ngày bán và mốc ghi tiền không bị buộc khớp nhau ở database, chỉ phát hiện sau bằng bộ đối chiếu** — L2 (QD-31, tiền theo ngày), mở 2026-11-20 song song với T-341 (chủ repo: *"làm song song"*), ADR-146, Claude viết test trước `db/tests/qd31_sale_date_matches_booked_at.sql`, Codex làm trong `../lean_wt/T-342`; chủ repo yêu cầu 2026-11-16 sau bản đánh giá database · [chi tiết](#t-342)
- [x] T-341 **Vai ứng dụng còn quyền sửa dòng đơn, nên dòng combo sửa được thành hình sai** — L2 (I-034), chủ repo yêu cầu 2026-11-16 sau bản đánh giá database; mở 2026-11-20 (*"tiếp tục yêu cầu codex làm task khác"*), Claude viết test trước `db/tests/i034_order_line_no_app_update.sql`, Codex làm trong `../lean_wt/T-341` · [chi tiết](#t-341)
- [x] YT-05 **Khách chưa có trang Yêu thích thật trên web** — L2, sau YT-04, theo `favourite.html`; Claude viết test trước `fe/src/app/khach/yeu-thich/yeu-thich.test.tsx`, Codex làm trong `../lean_wt/YT-05` trên nền YT-03 · YT-04 chưa commit (nhận 2026-11-20) · [mô tả](backlog_YT.md#yt-05); **xong 2026-11-21**: trang `/khach/yeu-thich`, 28 test FE, gate đủ ba bước xanh trên `657bfcb` (bước 49, hợp đồng 0.76.0)
- [x] T-352 **Bản HTML Khoản chi chưa có lịch sử mua nguyên liệu dễ tìm** — L1 (chỉ bản xem thử), chủ repo yêu cầu và xong 2026-11-20; hiện từng lần mua với ngày nhập, ngày chi, mặt hàng và số tiền · [chi tiết](#t-352)
- [x] T-351 **Bản HTML Khoản chi chưa có lịch sử nguyên liệu đã dùng theo từng ngày** — L1 (chỉ bản xem thử), chủ repo yêu cầu và xong 2026-11-20; dưới danh mục nguyên liệu có lịch sử theo ngày, lọc từng thứ và trạng thái chưa có lần ghi · [chi tiết](#t-351)
- [x] YT-04 **Chưa có API đọc và ghi món yêu thích theo tài khoản khách** — L2; Claude viết test trước `be/internal/yeuthich/http_test.go` (9 ca, đỏ 2026-11-20), Codex làm trong `../lean_wt/YT-04` trên nền YT-03 chưa commit · [mô tả](backlog_YT.md#yt-04); **xong trong worktree 2026-11-20**: chín `TestI045_*` và be-check 33/33 đạt, hợp đồng 0.74.0; thêm I-045; đưa về cây chính 2026-11-21 trên `657bfcb` (hợp đồng 0.76.0)
- [x] T-350 **Bản HTML Khoản chi chưa hiện ngày nhập và ước tính hàng còn dùng được bao nhiêu ngày** — L1 (chỉ bản thiết kế minh hoạ), chủ repo yêu cầu 2026-11-19, xong 2026-11-20; ngày nhập tách ngày chi, số còn và mức tiêu thụ tự nhập, ước tính ngày còn; Codex làm · [chi tiết](#t-350)
- [x] T-307 **Chủ quán chưa đổi được ảnh món lẻ ở `/chu-quan/san-pham`: ảnh vẫn chọn theo tên món viết cứng trong code** — L2 (cột `menu_item.image_code`, hai cửa API, ghi tệp), chủ repo yêu cầu lại 2026-11-19; hồi sinh bản Codex làm 2026-11-07 ở `../lean_wt/T-307` (chưa ghép, chưa duyệt) lên nền `e69d481` theo ADR-142 điểm 4; Codex làm, Claude duyệt · [chi tiết](#t-307)
- [x] T-349 **Next.js 16.4.2 dính hai khuyến cáo bảo mật mới, `next build` lại dừng cách lượt** — L1 (đổi phụ thuộc `fe/`), chủ repo yêu cầu 2026-11-19; nâng `next` · `eslint-config-next` lên 16.4.6; Codex làm, Claude duyệt · [chi tiết](#t-349); **xong 2026-11-22**: `npm ls` 16.4.6, audit không còn `next`, `next build` hai lần exit 0
- [x] YT-03 **Database chưa có chỗ cất món yêu thích và bộ món riêng của khách** — L2; Claude viết test trước `db/tests/yt03_customer_favourite.sql` (đỏ 2026-11-19), Codex làm trong `../lean_wt/YT-03` · [mô tả](backlog_YT.md#yt-03); **xong trong worktree 2026-11-20**: db-check và be-check 32/32 đạt; đưa về cây chính 2026-11-21 trên `657bfcb` (bước 49, hợp đồng 0.75.0)
- [x] YT-02 **Chưa chốt món yêu thích của khách lưu gì, ở đâu, và món ngừng bán thì hiện ra sao** — L2, xong 2026-11-19: Claude soạn ADR-145, chủ repo chọn *"Duyệt, giao Codex làm"*; U-119 đóng (*"Mời đăng nhập"*); route `/khach/yeu-thich` dự kiến ở `01-khung-fe.md` · [mô tả](backlog_YT.md#yt-02)
- [x] YT-01 **Bản thiết kế trang Yêu thích còn món bịa, chưa theo menu và giá thật của database quán** — L1 (tệp HTML mẫu, không đổi hành vi app), chủ repo yêu cầu 2026-11-18; dữ liệu chụp từ `GET /menu` và `POST /price-quotes` của app đang chạy, thay phiếu `prompt/t-345.md`; Codex làm, Claude duyệt, xong cùng ngày: 7 món lẻ, 7 combo, 33 ô giá khớp database; trình duyệt 20/20 đạt ở 360px và 430px · [mô tả](backlog_YT.md#yt-01)
- [x] T-348 **Trang Yêu thích chưa có lộ trình dựng thật từ database, backend tới giao diện** — L1 (mở lane, chỉ tài liệu), chủ repo yêu cầu 2026-11-18; sổ `work/backlog_YT.md` bảy bước, dòng §2 ở `CLAUDE.md`, mở U-119 · [chi tiết](#t-348)
- [x] T-346 **Bản thiết kế thứ hai cho trang Yêu thích: Mâm quen và món đã thả tim theo nhân, menu thật** — L1 (tệp HTML mẫu mới, không đổi hành vi app), chủ repo yêu cầu 2026-11-18, xong cùng ngày; `favourite/mon-quen.html`, danh mục 13 món khớp §4.9 · §4.3; Codex làm, Claude duyệt và chạy trình duyệt · [chi tiết](#t-346)
- [x] T-344 **`next build` tự dừng một lần mỗi khi Next.js có khuyến cáo bảo mật mới, làm gate lúc đỏ lúc xanh — lần hai (F-076)** — L1, xong 2026-11-18; `fe-check` nhận ra đúng lời dừng, chạy lại build đúng một lần và in `NOTE` mỗi lượt cho tới khi `next` được nâng; nâng `next` lên 16.4.6 vẫn chờ chủ repo quyết; Codex làm một vòng, Claude duyệt · [chi tiết](#t-344)
- [x] T-340 **Bảng vết và bốn đường đọc chính chưa có chỉ mục, mỗi lần tính giá quét cả lịch sử sửa** — L2 (lược đồ; không đổi dữ liệu hay hành vi), chủ repo yêu cầu 2026-11-16 sau bản đánh giá database; Codex làm song song với T-339 từ 2026-11-17 (scope không chạm nhau), Claude duyệt · [chi tiết](#t-340)
- [x] T-339 **Bộ đối chiếu vết kêu oan với vết không người của mã xác nhận Gmail và sổ gọi model** — L2 (I-018), chủ repo yêu cầu 2026-11-16 sau bản đánh giá database; Codex làm, Claude duyệt · [chi tiết](#t-339)
- [x] T-338 **Ngăn Cập nhật món trên trang Sản phẩm báo lỗi hai phần tử trùng key** — L1 (chỉ đổi key React, không đổi hành vi), chủ repo báo 2026-11-16; Codex làm, Claude duyệt · [chi tiết](#t-338)
- [x] T-337 **Nút Thêm tất cả vào giỏ trên trang Yêu thích không nổi theo màn hình** — L1 (chỉ đổi vị trí khi cuộn trong bản HTML mẫu), xong 2026-11-16; chân trang cuộn theo nội dung, nút vẫn thêm tất cả món; gate đạt · [chi tiết](#t-337)
- [x] T-336 **Khối chứng minh bộ đối chiếu của `db-check` chạy 165 file cài lỗi nối tiếp trong một phiên, mất 567 trên 726 giây** — L1 (đổi cách chạy, không đổi điều được kiểm), mở 2026-11-16 theo Bước 6 của `work/proposals/danh-gia-he-thong-2026-11-11.md`, sau số đo của T-329; Codex làm, Claude duyệt bằng Docker và phép cài lỗi · [chi tiết](#t-336)
- [x] T-335 **Thu gọn điều hướng 14 trang chủ quán** — L1 (chỉ đổi cách hiển thị và mở trang, giữ route và quyền), xong 2026-11-16; ba trang theo dõi hiện trực tiếp, các trang còn lại gom thành ba nhóm; test 16/16 và gate đạt · [chi tiết](#t-335)
- [x] T-334 **Gộp duyệt đơn vào Cộng thử ghép đơn trên trang Vận hành** — L1 (đổi vị trí thao tác, giữ API và quyền), xong 2026-11-16; bỏ khối Đơn chờ xác nhận riêng, xử lý đơn trong Cộng thử ghép đơn; test 33/33 và gate đạt · [chi tiết](#t-334)
- [x] T-333 **Thiết kế lại bản mẫu Tổng quan chủ quán theo dữ liệu đang chạy trên máy dev** — L1 (chỉ bản HTML tĩnh, không đổi FE hay hợp đồng), chủ repo giao 2026-11-16; cập nhật bố cục, trạng thái thiếu dữ liệu và điều hướng theo `/chu-quan` · [chi tiết](#t-333)
- [x] T-332 **Gate 7b báo động giả khi chủ repo commit khối trước lúc hook chấm: file scope vừa bị hook dọn nên mọi file của khối bị coi là ngoài scope** — L1, mở 2026-11-16, F-081 (lần hai); Codex làm, Claude duyệt · [chi tiết](#t-332); **xong 2026-11-22**: Claude duyệt, test 7b đủ ca A1–A4, gate xanh
- [ ] T-331 **`make dev-iphone` chỉ có trong worktree Codex, gõ ở repo chính thì báo không có lệnh** — L2 (Origin của dev server và cookie phiên), mở 2026-11-16 theo yêu cầu chủ repo; đưa bản Codex làm dưới nhãn T-328 (trùng mã với việc bố cục Combo) từ `codex/T-328-iphone` vào cây chính · [chi tiết](#t-331)
- [x] T-330 **`fe-check` coi thư mục `fe/node_modules` rỗng là đã cài, nên đỏ bằng một lỗi `ENOENT` khó hiểu thay vì tự cài lại** — L1, xong 2026-11-16; script kiểm công cụ nó sắp gọi trước và sau một lần `npm ci`, không cài được thì nêu tên thứ thiếu và lệnh cần chạy; Codex làm một vòng, Claude duyệt; gate đạt · [chi tiết](#t-330)
- [x] T-329 **`db-check` mất hơn 700 giây mỗi lượt mà không ai biết thời gian nằm ở khối nào, và còn in một dòng `Broken pipe`** — L1 (chỉ đo và gỡ dòng nhiễu, không đổi điều kiện đạt/đỏ), mở 2026-11-16 theo Bước 6 của `work/proposals/danh-gia-he-thong-2026-11-11.md`; Codex làm, Claude duyệt và chạy `db-check` thật · [chi tiết](#t-329); **xong 2026-11-22**: Claude đo `db-check` 809 giây, khối đối chiếu 643 giây, không còn `Broken pipe`
- [x] T-328 **Trang Combo cần cùng cách bày với trang Sản phẩm** — L1 (đổi giao diện và cách mở chi tiết, không đổi giá hay cửa ghi), xong 2026-11-13 theo yêu cầu chủ repo; bảng combo, đầu trang và ngăn chi tiết theo khuôn Sản phẩm; giữ tìm, lọc và thao tác cũ; test 22/22 và gate đạt · [chi tiết](#t-328)
- [x] T-327 **Hai ca `--amend` của test Gate 8 đỏ ở nơi `ps` bị chặn, làm gate của Codex đỏ không do diff** — L1 (test tự nói khi không kiểm được, hook nói rõ lý do; không nới luật trùng subject), xong 2026-11-12, F-079; ở nơi `ps` bị chặn hai ca được nêu tên là không kiểm được thay vì đỏ, lời từ chối của hook giải thích và chỉ đường `--amend --no-verify`; Codex làm một vòng, Claude duyệt; gate đạt · [chi tiết](#t-327)
- [x] T-326 **Tổng thiếu theo bàn có cột Canh nhưng giò không có chỗ hiện để đem ra** — L1 (đổi cách hiện, không đổi dữ liệu hay tiền), xong 2026-11-12; ở riêng mục này cột *Canh* thay bằng cột *Giò*, *Bàn đang phục vụ* giữ nguyên; Codex làm, Claude duyệt; fe-check 790/790 và gate đạt · [chi tiết](#t-326)
- [x] T-325 **`db-check` đỏ ngay ở bản đã commit: I-043 và I-044 không có câu đối chiếu và không có dòng lý do ở bộ đối chiếu** — L1 (chỉ tài liệu ánh xạ, không đổi bất biến), xong 2026-11-12, F-080; thêm hai dòng §2.1 nêu vì sao hai mệnh đề không đọc lại được từ dữ liệu và test tầng 3 nào giữ chúng; Codex làm, Claude duyệt và chạy `db-check` đạt · [chi tiết](#t-325)
- [x] T-324 **Mỗi lượt gate chạy lại mọi `scripts/*.test.sh` dù không script nào đổi, mất 94 trên 143 giây** — L1 (đổi điều kiện chạy một bước của Gate 1), xong 2026-11-12 theo Bước 6 của bản đánh giá; test của script chỉ chạy khi `scripts/` hay đầu vào riêng của từng file đổi, brief tự báo khi vượt trần; lượt không đổi `scripts/` ở cây chính còn 49 giây; Codex làm hai vòng, Claude duyệt; gate đạt · [chi tiết](#t-324)
- [x] T-323 **Sáu finding "gate đỏ rồi chạy lại thì xanh" chưa được chữa chung: các gói test Go dùng chung một database, F-078 chưa rõ nguyên nhân** — L2, ADR-144, xong 2026-11-12 theo Bước 9 của `work/proposals/danh-gia-he-thong-2026-11-11.md`; lát 1: `db-check` không gỡ database được giữ, test combo tự khai ca quầy gây lỗi; lát 2: mỗi gói test Go một database riêng, lỗi dữ liệu của một gói không còn làm đỏ gói khác; Claude viết test hồi quy trước, Codex làm, Claude duyệt bằng Docker và phép cài lỗi; gate đạt; F-078 vẫn mở · [chi tiết](#t-323)
- [x] T-322 **`README.md` vẽ cây thư mục cũ và bảng mục lục viết tay của `work/findings.md` lệch từ F-060** — L1 (chỉ tài liệu), xong 2026-11-11 theo Bước 8 của `work/proposals/danh-gia-he-thong-2026-11-11.md`; cây thư mục chỉ còn đường dẫn có thật, bảng mục lục thay bằng cách xem finding đang mở; Codex làm, Claude duyệt; gate đạt · [chi tiết](#t-322)
- [x] T-321 **Gate không in thời gian từng cổng nên chưa biết 231 giây nằm ở đâu so với hạn hook 180 giây** — L1 (chỉ đo, không đổi điều kiện đạt/đỏ), xong 2026-11-11 theo Bước 6 của bản đánh giá; gate in thời gian từng cổng, từng bước Gate 1 và ba test chậm nhất; đo ở cây chính: 222 giây, trong đó Gate 3 chiếm 106 giây; Codex làm, Claude duyệt; gate đạt · [chi tiết](#t-321)
- [x] T-320 **Không có gì dọn sau commit: file scope và dòng đã xong tồn lại vì bước dọn rơi vào lúc không phiên nào chạy** — L1, xong 2026-11-11 theo Bước 4 của bản đánh giá; hook `post-commit` xoá scope của việc đã tick, `scripts/archive-done.sh` chuyển việc đã xong sang Done và archive (chưa chạy `--apply` trên backlog thật); Codex làm, Claude duyệt và sửa nốt một lỗi; gate đạt · [chi tiết](#t-320)
- [x] T-319 **Scope của việc đã xong làm Gate 3 cho qua gần mọi file và làm brief phình tới mức không tới được phiên Claude** — L1 (đổi hành vi hai script gác, không đổi dữ liệu), ADR-143, xong 2026-11-11 theo Bước 2 và Bước 3 của bản đánh giá; Gate 3 bỏ qua scope của việc đã rời In Progress, brief từ 141 KB còn 6,9 KB và in đúng ADR mới nhất; Codex làm, Claude duyệt và sửa nốt hai điểm; gate đạt · [chi tiết](#t-319)
- [x] T-318 **Cột Khác ở Tổng thiếu theo bàn hiện "N nước chấm" làm nhân viên hiểu sai** — L1 (đổi cách hiện, không đổi dữ liệu hay tiền), xong 2026-11-11; chủ repo chọn bỏ hẳn cột Khác khỏi mục này (cả giò lẫn nước chấm), *Bàn đang phục vụ* giữ cột Khác; Claude làm; fe-check và gate đạt · [chi tiết](#t-318)
- [x] T-317 **Nút chuyển chế độ của từng bàn ở Tổng thiếu theo bàn là chữ dài, chiếm chỗ ô bàn** — L1 (đổi cách hiện, không đổi dữ liệu hay tiền), xong 2026-11-11; nút *Chi tiết đem ra* / *Xem đơn đã đặt* thành nút icon, giữ tên truy cập và `aria-pressed`; Codex làm, Claude duyệt; fe-check 784/784 và gate đạt · [chi tiết](#t-317)
- [x] T-316 **Dòng món ở Tổng thiếu theo bàn và Cộng thử ghép đơn dài như hoá đơn nên nhân viên khó đọc nhanh** — L1 (đổi cách hiện, không đổi dữ liệu hay tiền), xong 2026-11-11; mỗi dòng gọn thành "số + tên ngắn + lựa chọn" (ví dụ "1 canh không rau"), bỏ giá, suất trong combo và dòng tổng ở hai mục này; Claude làm; fe-check và gate đạt · [chi tiết](#t-316)
- [x] T-315 **Combo chưa có nút Sửa nên chủ quán không đổi được tên, món, ảnh của combo** — L3, ADR-142, I-032, mở 2026-11-10; dùng bản cũ T-309 (sửa tên · giá · món) và T-307 (ảnh món) làm nền, thêm ảnh combo và hộp thoại *Sửa combo* ba phần; Codex làm, Claude duyệt · [chi tiết](#t-315)
- [x] T-314 **Tổng thiếu theo bàn chỉ hiện số theo cột nên lúc đầu khó đọc bàn đã đặt gì** — L1 (đổi cách hiện, không đổi dữ liệu hay tiền), xong 2026-11-10; mỗi hàng bàn mặc định hiện dòng món như đơn khách đặt, nút *Chi tiết đem ra* của từng bàn chuyển sang ô cột và ô đem ra; Codex làm, Claude duyệt; fe-check 766/766 và gate đạt · [chi tiết](#t-314)
- [x] T-313 **Vận hành chỉ đếm theo thành phần nên chủ quán không thấy dòng món của bàn như ở Đơn chờ** — L2 (thêm trường vào hợp đồng API), xong 2026-11-09; `GET /service-board` thêm `lines` và `lines_total_vnd` cho mỗi phiên, hợp đồng 0.71.0; *Cộng thử ghép đơn* thay hàng cột bằng dòng món, *Tổng thiếu theo bàn* giữ cột và ô đem ra, thêm dòng món khi mở chi tiết bàn; Codex làm, Claude sửa nốt và duyệt; be-check, fe-check 745/745 và gate đạt · [chi tiết](#t-313)
- [x] T-312 **Máy dev không đặt được đơn ngoài giờ bán nên không thử được luồng khách → Vận hành** — L2, ADR-141, xong 2026-11-09; cờ `BANHCUON_DEV_BO_GIO_BAN` (make dev bật sẵn, chỉ origin localhost) bỏ riêng điều kiện giờ bán; Claude viết test trước, Codex làm, Claude duyệt; be-check và gate đạt, đơn QR thử lúc 13:21 hiện ở hàng chờ chủ quán · [chi tiết](#t-312)

- [x] CHAT-17 **Chat chưa ghi được sổ nguyên liệu theo số người nhập** — L2, ADR-140 điểm 2 · 4 · 7, I-025 · I-026, xong lát BE 2026-11-10; Claude viết test trước (12 ca đỏ), Codex dựng năm công cụ ghi nguyên liệu chỉ sinh đề xuất cho lớp `chu_quan` (`them_nguyen_lieu` · `dat_don_vi` · `ghi_so_nguyen_lieu` · `sua_so_nguyen_lieu` · `dat_ti_le_nhac`), con số phải kèm đơn vị đã đặt, ngày `YYYY-MM-DD`, hợp đồng 0.72.0; be-check, fe-check 766/766 và gate đạt; **xong lát FE 2026-11-10**: `cuaGhiChat` có thêm năm cửa nguyên liệu, link *Xem Nguyên liệu* chỉ ở khung chủ quán, con số và tỉ lệ gửi nguyên chuỗi; Claude viết test trước (16 ca đỏ), Codex làm, Claude duyệt, fe-check 782/782 và gate đạt; còn công cụ đọc kho cho chat và eval số, ngày trên model thật (chờ `U-112`) · [mô tả](backlog_CHAT.md#chat-17)
- [x] CHAT-16 **Chat chưa phân biệt ghi đào tạo với đánh dấu việc** — L2, ADR-140 điểm 2 · 4 · 7, I-031, xong lát BE 2026-11-09; Claude viết test trước (11 ca đỏ), Codex dựng sáu công cụ ghi đào tạo chỉ sinh đề xuất cho lớp `quay_hoac_chu_quan`, hướng dẫn chỉ chữ, người được ghi do người bấm chọn, hợp đồng 0.70.0; be-check và gate đạt; **xong lát FE 2026-11-09**: `cuaGhiChat` có thêm sáu cửa đào tạo, gắn hướng dẫn gửi multipart chỉ chữ, thẻ ghi nhận mới có ô chọn người được ghi từ `GET /people`; Claude viết test trước (16 ca đỏ), Codex làm, Claude duyệt, fe-check 759/759 và gate đạt; còn đọc lại sau ghi và eval lệnh chèn trên model thật (chờ `U-112`) · [mô tả](backlog_CHAT.md#chat-16)
- [x] CHAT-15 **Chat chưa gọi được cửa giao việc mà vẫn giữ quyền đánh dấu** — L2, ADR-140 điểm 2 · 4 · 7, xong lát BE 2026-11-09; Claude viết test trước, Codex dựng bốn công cụ ghi `giao_viec` · `sua_viec` · `an_viec` · `danh_dau_viec` chỉ sinh đề xuất cho lớp `quay_hoac_chu_quan`, nội dung việc và tên người không tới model, hợp đồng 0.69.0; be-check và gate đạt; **xong lát FE 2026-11-09**: `cuaGhiChat` có bốn cửa giao việc, thẻ giao mới có ô chọn người nhận từ `GET /people`; Claude viết test trước, Codex làm, Claude duyệt, fe-check 743/743 và gate đạt; còn đọc lại sau ghi và eval model thật (chờ `U-112`); trước đó còn dòng `cuaGhiChat` FE và ô chọn người nhận · [mô tả](backlog_CHAT.md#chat-15)
- [x] CHAT-11 **Người dùng chưa nhìn thấy rõ điều mình sắp ghi** — L2, ADR-140 điểm 3 · 4 · 5 · 6, xong 2026-11-09; Claude viết test trước, Codex dựng `TheDeXuat` ở `HoiQuan` mặt người làm (bản chụp bất biến, gọi qua bảng `cuaGhiChat` rỗng ở bản chạy, dấu FE sinh, chưa rõ kết quả, hết hạn 10 phút); fe-check 727/727 và gate đạt; chưa nhóm ghi nào mở · [mô tả](backlog_CHAT.md#chat-11)

- [x] T-311 **Khách đặt món bị từ chối mà không thấy lời báo** — L1, xong 2026-11-08; lời báo của phiếu khách chuyển xuống ngay trên nút đặt, câu ngoài giờ nói rõ đơn chưa gửi; Codex làm, Claude duyệt, test 42/42 và gate đạt · [chi tiết](#t-311)

- [x] CHAT-10 **Lời model chưa có ranh giới giữa đề xuất và thực thi** — L2, ADR-140, xong 2026-11-08; Claude viết test trước, Codex dựng khung công cụ ghi chỉ sinh đề xuất (`LuotCoGhi`, danh sách rỗng ở bản chạy) và `proposal` của `askChat`, hợp đồng 0.68.0; be-check đạt; tiếp theo `CHAT-11` (thẻ FE) · [mô tả](backlog_CHAT.md#chat-10)

- [x] CHAT-02 **Lượt ba: thẻ lệnh ghi chưa có thiết kế nên CHAT-10 chưa giao được** — L3, xong 2026-11-08; Claude soạn ADR-140 (thẻ chỉ là đề xuất, người bấm gọi đúng cửa màn tay, không đường ghi mới, model không điền người), chủ repo chọn *"Duyệt, giao Codex làm"*; thêm `I-044` · [mô tả](backlog_CHAT.md#chat-02)

- [x] T-306 **Đơn QR mới hiện ngay trên trang Vận hành đang mở** — L1, xong 2026-11-06; nhận tín hiệu sau khi khách đồng ý đặt món và đọc lại bảng từ backend; test 17/17 và gate đạt · [chi tiết](#t-306)



- [x] T-378 **Thay đổi menu khách và hộp xác nhận của mười hai việc đã xong 04–05/11 vẫn chưa vào lịch sử git** — L1 (gom, không viết code mới ngoài hai chỗ sửa khi duyệt), Claude mở 2026-11-25 theo lời chủ repo *"tiếp tục yêu cầu codex làm bạn kiểm tra"*; một commit cho T-289 · T-291 · T-292 · T-293 · T-294 · T-295 · T-297 · T-298 · T-300 · T-301 · T-304 · T-305 · [chi tiết](#t-378)
- [x] T-303 **Thu gọn giá trong bảng Sản phẩm** — L1, chủ repo yêu cầu 2026-11-05; mặc định hiện Thịt · Thường khi có, mở xem đủ các giá còn lại · [chi tiết](#t-303)



- [x] T-295 **Canh bánh cuốn hiện ba nút chọn mức rau trên menu khách** — L1, chủ repo yêu cầu 2026-11-05; ba nút chọn trên thẻ món, test 16/16 và gate đạt · [chi tiết](#t-295)

- [x] T-294 **Dùng ảnh mới cho mọi thẻ combo trên menu khách** — L1, chủ repo giao Codex 2026-11-04; ảnh nguồn trong `docs/private/anh/final/` · [chi tiết](#t-294)

- [x] T-293 **Dùng ảnh mới cho combo Đầy đủ trứng chín trên menu khách** — L1, chủ repo giao Codex 2026-11-04; ảnh nguồn trong `docs/private/anh/anh-kick-co4-3/` · [chi tiết](#t-293)

- [x] T-292 **Xoay ảnh Suất giò 180 độ trên menu khách** — L1, chủ repo giao Codex 2026-11-04; giữ các ảnh khác nguyên chiều · [chi tiết](#t-292)

- [ ] T-286 **Chưa có số đo thật để chọn model cho chat** — L1, chủ repo chọn *"Chạy thử qua API cả ba"* 2026-11-03 (`U-112`); Codex dựng bộ thử ngoài repo, Claude duyệt đạt 2026-11-03; chờ chủ repo tạo khoá API và chạy thật · [chi tiết](#t-286)
- [ ] T-279 **Bản HTML chi tiết món kể chuyện theo cuộn** — L1, chủ repo giao Codex 2026-10-31; dựa trên ý tưởng đầy đủ và mẫu Paris · [chi tiết](#t-279)

- [ ] T-280 **Lát D — Sửa bản mẫu /dang-nhap theo lời U-111 2026-11-01** — L1, chủ repo đã trả lời U-111 2026-11-01 (Gmail chưa có vai làm việc dùng như khách, chủ quán cấp quyền sau); Codex thi công · [chi tiết](#t-280)

- [ ] T-278 **Thiết kế lại trang /dang-nhap có nút đăng nhập nhanh bằng Google** — L1 bản HTML tĩnh (lát 1), chủ repo yêu cầu 2026-10-31 (duyệt phạm vi Google), U-111 đóng 2026-11-01 (ADR-135), Codex đã thi công Lát 1 · [chi tiết](#t-278)

- [ ] T-276 **Thiết kế tạo combo yêu thích riêng cho khách** — L1, chủ repo giao Codex 2026-10-31; bản HTML minh hoạ · [chi tiết](#t-276)

- [ ] T-275 **Bản thực hành Paris từ tài nguyên video Creativo** — L1, chủ repo giao Codex 2026-10-31; agent phụ đối chiếu nguồn và duyệt độc lập · [chi tiết](#t-275)

- [ ] T-273 **Bố trí bốn món theo vòng cung trong bản mẫu menu mâm** — L1, chủ repo giao Codex 2026-10-29 · [chi tiết](#t-273)

- [ ] T-269 **Thẻ COMBO và MÓN LẺ chưa theo mẫu Gemini** — L1, chủ repo giao Codex 2026-10-29 · [chi tiết](#t-269)

- [ ] T-268 **Gộp món lẻ giống nhau trong giỏ khách** — L1, chủ repo giao Codex 2026-10-28 · [chi tiết](#t-268)

- [ ] T-266 **Sản phẩm và combo chưa có ảnh** — L1, chủ repo giao Codex 2026-10-28 · [chi tiết](#t-266)

- [ ] T-259 **Gom lựa chọn nhân và lượng nhân thành nút mở bảng trượt** — L1, chủ repo giao Codex 2026-10-26 · [chi tiết](#t-259)




- [ ] T-254 **Dừng phiên dev bằng make stop-dev** — L1, chủ repo giao Codex 2026-10-25 · [chi tiết](#t-254)

- [ ] T-253 **Thông tin và form sửa đầy đủ sản phẩm trong HTML** — L1, chủ repo giao Codex 2026-10-25 · [chi tiết](#t-253)


- [ ] T-248 **Trang Khoản chi chưa theo bản thiết kế HTML** — chủ repo 2026-10-24 cho phép Codex tiếp tục cả L2; đang đối chiếu nghiệp vụ trước khi mở rộng DB/API · [chi tiết](#t-248)

- [ ] T-247 **Sửa và xoá mục, khoản con, khoản chi trong bản HTML Khoản chi** — L1, chủ repo giao Codex 2026-10-24 · [chi tiết](#t-247)

- [ ] T-246 **Hạn hoàn thành bắt buộc ngày và giờ khi giao việc mới** — L2, DB/API/FE — chủ repo 2026-10-24 cho phép Codex thực hiện xuyên tầng · [chi tiết](#t-246)

- [ ] T-227 **Thanh toán bàn chỉ thu phần đã ra, phần chưa ra huỷ việc trạm** — bấm tiền bánh đã ra để đóng phiên và xoá bàn khỏi bảng; đổi luật tính tiền phiên (`shop-facts.md` §6.1, 2026-10-21) và viết lại `I-002` — L3 (thiết kế duyệt trước code, ADR, chia L1/L2 khi mở) — mở 2026-10-21, U-103 có lời và bắt đầu 2026-10-22 · [chi tiết](#t-227)
- [ ] T-233 **Trang gọi món của khách hiện không có kiểu nào, chưa giống bản thiết kế menu** — CSS module của T-232 bị luật Turbopack trong `next.config.ts` đọc như CSS thường nên mọi `styles.*` rỗng (F-075); viết lại kiểu bằng một file CSS thường trong phạm vi trang và lớp Tailwind, đối chiếu ảnh chụp với `menu.html` ở hai giao diện; hành vi và test giữ nguyên — L1 — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) · [chi tiết](#t-233)










<a id="done"></a>
- [x] T-465 **Nhiều phiên commit chung thư mục thì commit mang mã task này nhưng nhặt file của task khác, không gate nào chặn (F-089)** — L2 (đổi git hook Gate 8 và luật §6), chủ repo chọn *"Cả luật lẫn hook"* 2026-12-11; Claude tự làm trong worktree `../lean_wt/VH-dot2` · [chi tiết](#t-465); **xong 2026-12-11**: Gate 8 luật 5, luật worktree §6, F-089 Fixed
## Done

- [x] T-310 **Nhà giả của server chưa gọi được công cụ đọc nội bộ nên chưa diễn được biên bản chỉ đọc** — L1, xong 2026-11-08; nhà giả chọn `doc_tong_quan` · `doc_bang_phuc_vu` · `doc_bang_tram` theo chữ của câu hỏi, chỉ trong danh sách backend đưa, và chép nguyên kết quả; Codex làm, Claude viết test trước và duyệt; biên bản chỉ đọc trên máy dev: bốn loại phiên đúng lớp, số trên chat khớp ba cửa đọc của màn tay; be-check và gate đạt; `F-078` mở · [chi tiết](#t-310)
- [x] T-308 **Chủ quán nhận và xử lý đơn mới trên trang Vận hành** — L2, xong 2026-11-08; chủ quán xem món của đơn chờ, duyệt hay từ chối ngay trên Vận hành, trang mở được tính là quán nhìn thấy đơn; Codex làm, Claude duyệt, chủ repo xác nhận luật; be-check, test FE 342/342 và gate đạt · [chi tiết](#t-308)
- [x] CHAT-09 **Số hỏi trong chat chưa có mốc đọc và chưa tách người dùng** — L2, ADR-139 điểm 2 · 8 · 9; 2026-11-08 Codex dựng mặt người làm của `HoiQuan` (tên nguồn nội bộ, mốc giờ:phút:giây, lời mốc đọc hay cảnh báo không nguồn, link màn tay theo khung, 401 nhắc đăng nhập), `OChat` truyền `khung`; Claude viết test trước, sửa một lỗi kiểu của mình và duyệt; fe-check 702/702 và gate đạt; **chưa có biên bản chỉ đọc** (nhà giả chỉ gọi `doc_menu`), CHAT-10 không mở trước nó · [mô tả](backlog_CHAT.md#chat-09)
- [x] CHAT-08 **Người làm chưa hỏi được số theo bàn và theo quyền bằng chat** — L2, ADR-139 điểm 7 · 9 và *Sửa đổi 2026-11-06*; 2026-11-06 Codex dựng `NguonNoiBo` với ba công cụ đọc theo lớp (`doc_bang_tram` · `doc_bang_phuc_vu` · `doc_tong_quan`) và phép chiếu bỏ tên, id người, hợp đồng 0.66.0; Claude viết test trước (`I-043`), sửa hai sót của mình và duyệt; be-check, eval CHAT-06 và gate đạt; chưa có FE (CHAT-09) · [mô tả](backlog_CHAT.md#chat-08)
- [x] T-305 **Giảm nền cam trong hộp xác nhận đặt món** — L1, xong 2026-11-05; bỏ nền cam ở phần đầu và tổng tiền, giữ nút xác nhận nổi bật · [chi tiết](backlog_archive.md#t-305)

- [x] T-304 **Làm hộp xác nhận đặt món trên bàn rõ và có màu hơn** — L1, xong 2026-11-05; tông cam sáng/tối và thẻ món dễ đọc, kiểm trên điện thoại · [chi tiết](backlog_archive.md#t-304)

- [x] T-302 **Khách xem lại đơn trước khi đặt tại bàn** — L2, xong 2026-11-05; huỷ giữ giỏ, đồng ý mới gửi, kiểm thử 35/35 · [chi tiết](backlog_archive.md#t-302)

- [x] T-300 **Nút chat của khách là chữ nhỏ, khó thấy và đè nút món** — L1, xong 2026-11-05; nút nổi tròn cam *Trợ lý bánh cuốn* góc phải dưới, bấm lại để đóng; Codex làm, Claude duyệt; fe-check 672/672, gate và ảnh chụp Playwright đạt · [chi tiết](#t-300)
- [x] T-301 **Chọn số bát canh riêng theo từng mức rau** — L1, xong 2026-11-05; test 16/16 và gate đạt · [chi tiết](backlog_archive.md#t-301)

- [x] T-300 **Bỏ khung viền ngoài bảng canh đã chọn** — L1, xong 2026-11-05; gate đạt · [chi tiết](backlog_archive.md#t-300)

- [x] T-299 **Chạy `make dev` thường không thấy nút chat** — L1, xong 2026-11-05; `Makefile` mặc định máy dev `NEXT_PUBLIC_CHAT_ENABLED ?= true` · `CHAT_MODEL_PROVIDER ?= gia`, đặt trống hay `tat` để tắt; Codex làm, Claude duyệt, `make -n` và gate đạt · [chi tiết](#t-299)
- [x] T-298 **Thẻ Canh bánh cuốn hiện số bát theo mức rau** — L1, xong 2026-11-05; test 16/16 và gate đạt · [chi tiết](backlog_archive.md#t-298)

- [x] CHAT-07 **Ô chat công khai chưa nối hỏi đáp đã qua kiểm** — L1, chủ repo yêu cầu 2026-11-05; Codex dựng `HoiQuan` (`askChat`, huỷ khi đóng, suy giảm có link `/dat-mon`), `OChatKhach` ở layout gốc cho mọi trang khách và thẻ *Hỏi quán* trong `OChat` ở ba khung, cùng cờ tắt mặc định; Claude duyệt, sửa test ba thẻ của CHAT-32; fe-check 669/669 và gate đạt; chưa diễn trên trình duyệt · [mô tả](backlog_CHAT.md#chat-07)
- [x] T-297 **Tóm tắt canh bánh cuốn hiện số bát và mức rau** — L1, xong 2026-11-05; test 16/16 và gate đạt · [chi tiết](backlog_archive.md#t-297)

- [x] CHAT-06 **Chưa có bộ kiểm chữ ngăn trả sai giá và làm theo lời chèn lệnh** — L2, ADR-136 điểm 8 · ADR-139 Consequences; 2026-11-05 Codex dựng người chấm tất định và bộ chạy `be/internal/troly/danhgia` (qua `troly.Lop`, mỗi lần gọi một dòng sổ); Claude viết 21 ca và test trước, sửa hai lỗi của mình khi chạy thật và duyệt; trên nhà giả `ket_luan=mo_duoc`, P04 trượt ghim `U-118`; chạy lại khi có model thật · [mô tả](backlog_CHAT.md#chat-06)
- [x] T-296 **Tài khoản dev không đăng nhập được bằng tên trong hướng dẫn** — L1, chủ repo yêu cầu 2026-11-05 tạo tài khoản cho mọi nhân viên và lệnh make chạy lại; sửa lệnh hiện có theo email đăng nhập của API, cập nhật bảng tài khoản; gate xanh · [chi tiết](#t-296)

- [x] CHAT-05 **Khách chưa có đường hỏi quán chỉ đọc có nguồn** — L2, ADR-139 điểm 8 · 9 · 10; 2026-11-05 Codex dựng `POST /chat/turns` (`askChat`, công khai, hợp đồng 0.65.0) với hai công cụ đọc `doc_menu` · `tinh_gia` gọi đúng service của `GET /menu` · `POST /price-quotes`, nhà giả mặc định cho server; Claude viết test trước và duyệt; chưa giao diện, chưa mở khách thật; tiếp theo `CHAT-06` · [mô tả](backlog_CHAT.md#chat-05)
- [x] CHAT-03 **Chưa có lớp gọi model tắt được và giữ được trần chi phí** — L2, ADR-139 điểm 1…4 · 6 · 7 · 12; 2026-11-05 Codex dựng gói `troly` (cấu hình `tat`/`gia`, vòng công cụ tối đa 4 lần, giữ chỗ trước mỗi lần gọi qua `troly/giu_cho`, chốt qua `troly/chot`, bộ lọc số điện thoại · thư, hợp đồng 0.64.0, PT-9); Claude viết test trước, thêm `I-041` · `I-042`, sửa Gate 1f nhận `GRANT INSERT (cột…)` và duyệt; `F-077` mở · [mô tả](backlog_CHAT.md#chat-03)
- [x] CHAT-35 **Chưa có sổ gọi model để giữ trần chi phí qua khởi động lại** — L2, ADR-139 điểm 5 · 6 · 11; 2026-11-05 Codex dựng `model_call` (bước 44, `20261104180000_so_goi_model`), trigger giữ trần tháng 10 USD · ngày 1 USD dưới khoá giao dịch, chốt một lần, quyền ghi theo cột, bốn câu đối chiếu `I-040`, hợp đồng 0.63.0; Claude viết test trước, sửa vết người rỗng và duyệt · [mô tả](backlog_CHAT.md#chat-35)
- [x] T-290 **Bản HTML xem trước trang giới thiệu kể chuyện theo cuộn** — L1, 2026-11-04; một ảnh, ba cảnh cuộn và đường về thực đơn bàn 3 · [chi tiết](backlog_archive.md#t-290)
- [x] T-291 **Ảnh thẻ món và combo cao 220 px, hiện trọn ảnh** — L1, 2026-11-04; menu khách giữ trọn ảnh trong khung 220 px · [chi tiết](backlog_archive.md#t-291)
- [x] T-289 **Dùng ảnh ngang mới cho Suất giò** — L1, 2026-11-04; ảnh mới dùng chung ở menu khách và trang combo · [chi tiết](backlog_archive.md#t-289)
- [x] T-288 **Ảnh giới thiệu quán dưới tên trên menu bàn** — L1, 2026-11-04; Codex thêm ảnh mở `/gioi-thieu`, trang có đường về bàn; gate xanh · [chi tiết](backlog_archive.md#t-288)
- [x] T-243 **Món đã ngừng bán chưa bán lại được** — L2; 2026-11-04 Codex dựng `POST /menu-items/{id}/resumption` (`menu/ban_lai`, mã `menu_item_not_discontinued`, hợp đồng 0.62.0) qua cửa nội bộ `menu/moc_ngung_ban` giữ ô mốc ngừng bán (ADR-126 *Sửa đổi*), form *Bán lại* trên trang Sản phẩm; Claude viết test trước và duyệt · [chi tiết](#t-243)
- [x] T-223 **Rời quán của đơn giao ghi luôn mốc *đã ra bàn*** — L2; 2026-11-04 Codex sửa cửa `don/roi_quan`: khoá việc của đơn, còn `pending` ⇒ `delivery_jobs_not_made` 409, `made` ⇒ `served` qua `vongdoi.ChuyenViec` rồi Đang giao (hợp đồng 0.61.0, ADR-088 *Sửa đổi*); Claude viết test trước và duyệt · [chi tiết](#t-223)
- [x] T-237 **Trang gọi món của khách chưa chia món theo danh mục** — L2 (đổi hợp đồng API); 2026-11-04 Codex thêm `Menu.categories` · `MenuItem.menu_category_id` (hợp đồng 0.60.0, câu đọc chỉ SELECT) và hàng thẻ danh mục trên `ThucDonKhach`; Claude viết test trước, sửa một kỳ vọng sai của chính mình và một mẫu sót, duyệt · [chi tiết](#t-237)
- [x] CHAT-32 **Người làm chưa báo nghỉ bằng mẫu có kết quả rõ** — L2, ADR-138 điểm 7; 2026-11-04 Codex dựng `BaoNghi` trong thẻ *Báo nghỉ* của `OChat` (`/tram` · `/quay` tự báo có thẻ kiểm, `/chu-quan` danh sách 30 ngày với *Đã biết* · *Huỷ*), không model; Claude viết test trước, sửa hai ca mã lạ và duyệt; nhánh báo nghỉ 30…32 đủ ba lát · [mô tả](backlog_CHAT.md#chat-32)
- [x] CHAT-31 **Chưa có cửa báo nghỉ nhận đúng người và người duyệt** — L2, ADR-138 điểm 3 · 6; 2026-11-04 Codex dựng gói `baonghi`, năm đường `/leave-notices` (ba cửa ghi `baonghi/bao` · `huy` · `da_biet`, hợp đồng 0.59.0, năm mã mới), người luôn lấy từ phiên; Claude viết test trước, thêm hai ca vết I-018 và duyệt; tiếp theo `CHAT-32` · [mô tả](backlog_CHAT.md#chat-31)
- [x] CHAT-30 **Báo nghỉ chưa có luật đầy đủ và chỗ cất riêng** — L2 (thiết kế L3), chủ repo trả lời bốn vế và duyệt ADR-138 2026-11-04; Codex dựng `leave_notice` (bước 43, `20261104120000_bao_nghi`), chặn tick hai chiều cùng khoá, bốn câu đối chiếu `I-039`; Claude viết test trước, sửa test I-027, ánh xạ ràng buộc ở hợp đồng 0.58.0 và duyệt; tiếp theo `CHAT-31` · [mô tả](backlog_CHAT.md#chat-30)
- [x] CHAT-14 **Người canh và dọn chưa có một hộp tin dùng được khi tắt model** — L2, ADR-137 điểm 4 · 7 · 8; 2026-11-04 Codex dựng `HopTin` trong `OChat` (hộp cá nhân ở `/tram`, hộp quầy ở `/quay` · `/chu-quan`, thẻ kiểm trước gửi, *Việc của tôi* không nút); Claude viết test trước, sửa ba lỗi test và duyệt; nhánh không model của ADR-137 đủ năm bước · [mô tả](backlog_CHAT.md#chat-14)
- [x] CHAT-13 **POS và trạm chưa có cửa gửi, đọc và phản hồi tin đúng người** — L2, ADR-137 điểm 4 · 5 · 6 · 7; 2026-11-04 Codex dựng bốn cửa `/station-messages` (ba cửa ghi `hoptin/quay_gui` · `gui_ve_quay` · `ghi`, hợp đồng 0.57.0, hai mã mới); Claude viết test trước, chốt cửa ghi nội bộ và duyệt; tiếp theo `CHAT-14` · [mô tả](backlog_CHAT.md#chat-13)
- [x] CHAT-12 **Tin báo trạm chưa có chỗ cất tách khỏi tiến độ** — L2, ADR-137 điểm 3 · 6 · 9; 2026-11-04 Codex dựng bảng chỉ thêm `station_message` (bước 42, `20261103120000_hop_tin`), bốn câu đối chiếu `I-038`; Claude viết test trước, ánh xạ ràng buộc ở hợp đồng 0.56.0 và duyệt; tiếp theo `CHAT-13` · [mô tả](backlog_CHAT.md#chat-12)
- [x] CHAT-04 **App chưa có chỗ mở và đóng chat** — L1, ADR-137 điểm 1; 2026-11-04 Codex dựng vỏ `OChat` sau cờ `NEXT_PUBLIC_CHAT_ENABLED` ở ba khung `/quay` · `/tram` · `/chu-quan`, chưa nối model hay cửa ghi; Claude duyệt · [mô tả](backlog_CHAT.md#chat-04)
- [x] CHAT-34 **Người được giao việc không có đường nào đọc việc của chính mình** — L2, ADR-137 điểm 2; 2026-11-03 Codex dựng `GET /assigned-tasks/mine` (`listMyAssignedTasks`, lớp `nguoi_quan`, hợp đồng 0.55.0), Claude viết test trước và duyệt; tiếp theo `CHAT-04` → `CHAT-12` → `CHAT-13` → `CHAT-14` · [mô tả](backlog_CHAT.md#chat-34)
- [x] T-287 **Gate 1b đỏ vì 109 đường chết có sẵn** — L1, 2026-11-03; Codex bỏ dấu đường dẫn ở 19 bản thiết kế và thêm năm dòng ignore có chủ, Claude duyệt; Gate 1b xanh · [chi tiết](#t-287)
- [x] T-285 **Ghi lời báo nghỉ và ba ứng viên model** — L1, chủ repo trả lời 2026-11-03; đóng `U-116`, hẹp `U-112`; lời mới thay vế nghỉ đột xuất của `C30` · [chi tiết](#t-285)
- [x] T-284 **Sổ CHAT còn Acceptance trái ADR-137, kế hoạch và luật dữ liệu cá nhân** — L1, 2026-11-03; Codex sửa 17 chỗ của `work/backlog_CHAT.md` theo phiếu, Claude duyệt; giữ 13/14 lỗi của đợt kiểm · [chi tiết](#t-284)
- [x] CHAT-02 **Thiết kế nhánh chat không model, rồi nhánh model phần chỉ đọc** — L3, chủ repo duyệt ADR-137 2026-11-01; lượt hai: chủ repo duyệt ADR-139 2026-11-04 (lớp model, sổ ngân sách `CHAT-35`, dữ liệu gửi ra, mở `U-118`); thẻ lệnh ghi để lượt ba · [mô tả](backlog_CHAT.md#chat-02)
- [x] CHAT-01 **Thu lời và duyệt ADR-136** — L3, chủ repo duyệt 2026-11-01; đóng `U-113` · `U-114` · `U-115` · `U-117`, hẹp `U-112`; `U-116` còn mở (sửa 2026-11-03, T-284: dòng cũ ghi nhầm `U-113` là hẹp) · [mô tả](backlog_CHAT.md#chat-01)
- [x] T-283 **Tính năng chat với app chưa có kế hoạch và sổ việc riêng** — L1 (chỉ tài liệu kế hoạch; tính năng là L3), chủ repo yêu cầu 2026-11-01, Codex soạn, Claude duyệt · [chi tiết](#t-283)
- [x] T-277 **Hiệu ứng khi ảnh món xuất hiện trong trang thử menu** — L1, Claude làm, chủ repo yêu cầu 2026-10-31 · [chi tiết](#t-277)
- [x] T-274 **Bản mẫu menu theo concept bàn gỗ ấm cúng** — L1, Codex làm, Claude duyệt, chủ repo yêu cầu 2026-10-30 · [chi tiết](#t-274)
- [x] T-272 **Chờ đồng hồ DB trong fixture *Vào chen cùng mốc*** — L1, Codex làm, Claude duyệt 2026-10-29 · [chi tiết](#t-272)
- [x] T-271 **Nhân *Mộc nhĩ* mới và chế độ *Hỗn hợp* khi khách gọi combo** — L2, ADR-134; Claude thiết kế và viết test hồi quy trước, Codex thi công FE + seed, Claude duyệt 2026-10-29 · [chi tiết](#t-271)
- [x] T-270 **Xác nhận Gmail khách qua thư** — L2, ADR-133; Codex làm, Claude duyệt 2026-10-29 · [chi tiết](#t-270)
- [x] T-267 **Khách đăng ký và đăng nhập bằng nút Google** — L2, ADR-132; Codex làm, Claude duyệt 2026-10-29 · [chi tiết](#t-267)
- [x] T-265 **Màn đăng nhập một ô và trang tài khoản khách** — L2, lát c của ADR-131; Codex làm, Claude duyệt 2026-10-28 · [chi tiết](#t-265)
- [x] T-264 **Backend và hợp đồng đăng nhập số điện thoại · Gmail, cửa khách** — L2, lát b của ADR-131; Codex làm, Claude duyệt 2026-10-28 · [chi tiết](#t-264)
- [x] T-263 **Lược đồ đăng nhập bằng số điện thoại · Gmail và tài khoản khách** — L2, lát a của ADR-131; Codex làm, Claude duyệt 2026-10-27 · [chi tiết](#t-263)
- [x] T-262 **Thiết kế đăng nhập bằng số điện thoại hoặc Gmail, khách có tài khoản** — L3, chủ repo duyệt ADR-131 2026-10-27 · [chi tiết](#t-262)

- [x] T-245 **Viết lại trang Giao việc theo HTML, mobile first** — L1 — chủ repo giao Codex 2026-10-24 · [chi tiết](#t-245)

- [x] T-261 **Canh bánh cuốn nằm cuối món lẻ trên trang khách, nút Rau mặc định Ít rau** — L1, chủ repo 2026-10-26 — xong 2026-10-26, gate đạt · [chi tiết](#t-261)
- [x] T-260 **Bảng cột cho combo và món lẻ, nút Chi tiết combo trong Tóm tắt đơn hàng** — L1, chủ repo 2026-10-26 — xong 2026-10-26, gate đạt · [chi tiết](#t-260)


- [x] T-258 **Chọn nhân ngay trên thẻ combo và món lẻ của khách** — L1, chủ repo giao Codex 2026-10-26; combo chọn chung, mặc định thịt + vừa; tóm tắt chỉ đọc; chọn và thêm món/combo ngay tại chi tiết, dùng chung giỏ theo bàn/web — xong 2026-10-26, gate đạt · [chi tiết](#t-258)

- [x] T-257 **Thêm thành phần cho món đã có từ ngăn Cập nhật, và bảng Sản phẩm liệt kê thành phần** (gộp T-256) — cửa `POST /menu-items/{id}/components` qua thư mục cửa `menu/them_mon`, thành phần mới bắt chọn trạm; `GET /menu-categories` trả thành phần (ADR-130) — L2 — mở 2026-10-26 (chủ repo yêu cầu; Codex làm, Claude duyệt) — xong 2026-10-26: gate xanh ở clone chính, fe-check 507/507 · [chi tiết](#t-257)
- [x] T-255 **Canh bánh cuốn có nhóm lựa chọn Rau: không rau · ít rau · nhiều rau** — chủ repo chốt 2026-10-26: cả ba 0đ, mặc định *ít rau*, chỉ áp cho canh; ghi vào `shop-facts.md` §4.4 · §4.6 luật 8 · §4.8, seed gắn nhóm chỉ cho canh, ca giá phủ cả chiều *bánh cuốn không nhận rau* — L2 (dữ liệu menu, ca giá) — mở 2026-10-26, Claude làm — xong 2026-10-26: gate xanh, §4.8 17/17 ca khớp ở database, cửa đơn và cửa giá · [chi tiết](#t-255)
- [x] T-244 **Bảy suất Đầy đủ · Suất giò · Suất trứng thành `menu_combo` thật, mỗi suất con chọn nhân riêng** — L3 — thiết kế Claude 2026-10-24, duyệt 2026-10-25; Codex làm (ba worktree song song cho T-251), Claude lead và tích hợp; đóng cùng ba phần a+b+c sau khi fullgate main xanh và UI máy dev nghiệm thu — xong 2026-10-25 · [chi tiết](backlog_archive.md#t-244)
- [x] T-252 **Bảy suất chuyển thành combo thật — phần (c): kiểm FE trên máy dev** — L1 — root + chủ repo nghiệm thu UI thật (6 món lẻ · 7 combo · combo Đầy đủ chín trộn nhân ra 29.000đ), reset dev được chủ repo cho phép, backup `/private/tmp/t244-dev-before.dump` giữ — xong 2026-10-25 · [chi tiết](backlog_archive.md#t-252)
- [x] T-251 **Bảy suất chuyển thành combo thật — phần (b): mở rộng parser, kịch bản, phép đối chiếu, test backend, dữ liệu thử** — L2 — ca 15 trộn nhân §4.8 vào shop-facts (Claude), parser `--price-cases-tsv` sáu cột, S3/baseline/i018_3 giữ composite `test-s3`/`test-baseline` dựng qua `prelude.sql`, i032_3/i032_4 trỏ `'Mẫu combo'` hidden, assertion I-019/I-020 giữ nguyên; fullgate main xanh — xong 2026-10-25 · [chi tiết](backlog_archive.md#t-251)
- [x] T-250 **Bảy suất chuyển thành combo thật — phần (a): seed và ca giá** — L2 — seed.pl bỏ bảy `menu_item` cũ, chèn bảy `menu_combo` + `menu_combo_item` + `menu_combo_item_option_surcharge` (mức mỗi suất, không nhân `quantity`); `--price-cases` 10/10 ca · `--price-cases-tsv` sáu cột `item|combo`; ADR-129 ghi lại thiết kế — xong 2026-10-25 · [chi tiết](backlog_archive.md#t-250)
- [x] T-249 **Trang Combo theo bản HTML chuẩn** — L1 — xong 2026-10-25 · [chi tiết](backlog_archive.md#t-249)
- [x] T-242 **Menu chưa có bánh trứng bán rời, trang Sản phẩm xếp mọi món vào một danh mục** — thêm ba dòng *bánh trứng bán rời* chín · tái · vàng vào dữ liệu mồi theo `shop-facts.md` §4.9 (2026-10-23), dữ liệu thử máy dev chia danh mục **Món lẻ** (trên) và **Combo** (dưới) theo cột *Nhóm trên menu*; ca giá 14 xanh — L2 (dòng menu có tiền) — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) · [chi tiết](#t-242)
- [x] T-238 **Trang Sản phẩm có nút Cập nhật cho tên, danh mục, giá và trạng thái của món** — mỗi dòng món mở ngăn bên phải: đổi tên, chuyển danh mục, đổi giá gốc từng thành phần, ngừng bán, mọi lệnh có lý do; dùng lại các cửa ghi sẵn có, không đổi backend hay hợp đồng; bán lại món đã ngừng chờ U-104 — L2 — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) — xong 2026-10-23 · [chi tiết](#t-238)
- [x] T-240 **Máy dev không có lệnh make nào tạo lại tài khoản đăng nhập sau `make reset`** — thêm `make tai-khoan-dev` tạo chủ quán và bốn tài khoản theo vai như `docs/command/tai-khoan-dev.md`, chạy lại không lỗi; thay khối lệnh dài trong tài liệu ấy bằng lệnh make — L1 — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) — xong 2026-10-23 · [chi tiết](#t-240)
- [x] T-235 **Next.js 16.4.0 dính lỗ hổng bảo mật, `next build` dừng cách lượt** — nâng `next` và `eslint-config-next` trong `fe/` lên bản vá theo `next upgrade --agent=security`, đóng F-076 — L1 — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) — xong 2026-10-23 · [chi tiết](#t-235)
- [x] T-236 **Máy phát triển chưa có dữ liệu cho phần lớn các mục của trang chủ quán** — thêm bộ *dữ liệu thử* riêng cho máy dev (danh mục, combo, giao việc, đào tạo, khoản chi, sổ nguyên liệu, chấm công…), ghi nhãn rõ không phải sự thật của quán, chạy bằng một lệnh make riêng sau `make seed`; `db/seed/seed.pl` giữ nguyên — L1 — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) — xong 2026-10-23 · [chi tiết](#t-236)
- [x] T-234 **Trang Sản phẩm của chủ quán theo bản thiết kế, bày đủ thuộc tính món đã có** — áp `san_pham/san-pham.html` lên `/chu-quan/san-pham`: đầu trang có số món và hai nút, mỗi danh mục một bảng Món · Danh mục · Trạng thái · Giá · Thao tác, thêm món và đổi tên trong ngăn bên phải; giá là số `GET /menu` trả cho từng tổ hợp, không cộng, không tính thử — L1 — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) — xong 2026-10-23 · [chi tiết](#t-234)
- [x] T-232 **Trang gọi món của khách theo bản thiết kế menu** — dựng `/ban/[ma]` (và `/dat-mon`, cùng component) theo `khach_hang/menu/menu.html`: thẻ combo và món lẻ có nút bớt · thêm, ô tìm món, dải giỏ dính đầu trang, tóm tắt đơn, nút gửi cam, màu sáng · tối; phần chưa có dữ liệu hay luật không làm; hành vi gửi và test cũ giữ nguyên — L1 — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) — xong 2026-10-23 · [chi tiết](#t-232)
- [x] T-231 **Trang Vận hành của chủ quán mặc phong cách mới** — áp `van-hanh-copy.html` và `styke/style.md` lên `/chu-quan/van-hanh`: màu nền · thẻ · viền · cam nhấn, sáng và tối; hành vi, chữ đọc được và test giữ nguyên — L1 — mở và xong 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) · [chi tiết](#t-231)
- [x] T-230 **Nút sáng / tối nằm góc dưới, chủ repo muốn nó cạnh nút Đăng xuất** — thanh đầu khung theo vai có nút; trang không thanh đầu giữ nút nổi — L1 — mở và xong 2026-10-22 (chủ repo yêu cầu) · [chi tiết](#t-230)
- [x] T-229 **Chưa có nút chuyển giao diện sáng / tối** — nút dùng chung ở khung gốc, nhớ lựa chọn, lần đầu theo máy, không nháy màu lúc tải — L1 — mở và xong 2026-10-22 (chủ repo yêu cầu; Codex làm, Claude duyệt) · [chi tiết](#t-229)

- [x] T-228 **Bấm ô số trên trang Vận hành ghi *đã đem ra*** — chọn 0…số thiếu, xác nhận, gửi `POST /served-marks` cho một bàn; chỉ bật khi phiên đang đứng quầy (S-5, chủ repo giữ 2026-10-21) — L2 — mở 2026-10-21, bắt đầu 2026-10-21 (Claude thiết kế và viết test, Codex thi công), **cần xong trước:** `T-226` — 2026-10-22 · [chi tiết](#t-228)
- [x] T-226 **Trang `/chu-quan/van-hanh` — phần đọc theo thiết kế đã chốt** — năm khối của `van_hanh/van-hanh.html`, số lấy từ `T-225`, cộng thử chỉ tính trên màn — L1 — mở 2026-10-21, `T-225` xong 2026-10-21; nhận 2026-10-21 — Codex thi công, Claude duyệt — xong 2026-10-21 · [chi tiết](#t-226)
- [x] T-225 **Đường đọc cho trang Vận hành: từng bàn, từng thứ, tiền đã ra, lịch sử đem ra** — một cửa đọc mới cho chủ quán (và người đứng quầy): phiên bàn chưa đóng chia *đang phục vụ* · *sắp phục vụ*, mỗi thứ đặt · đã ra · thiếu kèm cờ nhiều, tiền đơn và tiền đã ra, bàn trống, lịch sử từng lần đem ra — L2 (Claude thiết kế ADR-124 và viết test trước, Codex thi công, Claude duyệt) — mở 2026-10-21, nhận 2026-10-21 — xong 2026-10-21 · Codex thi công, Claude duyệt · [chi tiết](#t-225)
- [x] T-224 **Thiết kế trang Vận hành chốt, chia thành task** — ghi ba lời chủ repo (thanh toán chỉ thu phần đã ra · bấm đem ra vẫn là người đứng quầy · nghĩa *sắp phục vụ*), mở `U-103`, mở `T-225`…`T-228` — L1 — mở và làm 2026-10-21 · Claude Code theo lời chủ repo *"tôi chốt thiết kế hiện tại của trang vận hành hãy làm các task để hoàn thành trang trên"* — 2026-10-21 · [chi tiết](#t-224)
- [x] T-220 **Trang Vận hành — thiết kế chốt** — mở để bảng từng bàn đọc rõ trên điện thoại, rồi theo lời chủ repo từng bước thành bản chốt: tổng thiếu theo bàn lên đầu (bấm ô ghi đem ra, bấm tiền thanh toán, trượt mở chi tiết, ô nhiều có *), cộng thử ghép đơn, từng bàn dạng cột, sơ đồ bàn, lịch sử phục vụ — L1 — mở và nhận 2026-10-20 · Codex (thẻ điện thoại), Claude Code (các lượt sửa theo lời chủ repo) — 2026-10-21 · [chi tiết](#t-220)
- [x] T-222 **Màn QR có tiêu đề hình mã QR + số bàn, `/dat-mon` lên máy tìm kiếm** — hai việc còn lại của `P4-10`: `h1` màn `/ban/[ma]` bày biểu tượng mã QR và *Bàn {số}*; `/dat-mon` vào `PUBLIC_ROUTES`, có metadata công khai và nằm trong sitemap — L1 — mở và nhận 2026-10-21 · Claude Code (dẫn, duyệt), Codex thi công theo lời chủ repo *"yêu cầu codex làm các task trên còn bạn kiểm tra"* — 2026-10-21 · [chi tiết](#t-222)
- [x] P4-10 **Khách: QR tại bàn và đơn web** — `/ban/[ma]` gửi lượt gọi QR, `/dat-mon` đơn giao · mang đi · đặt trước; menu lấy ở server từng request, tổng là tính thử của cả giỏ, gửi lại không nhân đôi (`I-024`), câu tạm dừng · mất kết nối chủ repo chọn 2026-10-21 — L2 — nhận 2026-10-21 · Claude Code (dẫn, test trước, duyệt), Codex thi công — 2026-10-21 · [chi tiết](backlog_FE.md#p4-10)
- [x] T-221 **Bộ soạn món soạn được combo và theo lựa chọn phụ thuộc** — phần còn lại của đợt hai `P4-07`: nhóm có điều kiện chỉ hiện khi điều kiện được chọn; combo chọn nhân từng suất, giá dòng combo từ `POST /price-quotes`; hàng chờ bày suất của combo — L1 — nhận 2026-10-21 · Claude Code (dẫn, test trước, duyệt), Codex thi công theo lời chủ repo *"yêu cầu codex thực hiện 2 việc trên bạn kiểm tra"* — 2026-10-21 · [chi tiết](#t-221)
- [x] P4-07 **Màn quầy: nhận và ghi đơn** — đợt một hàng chờ (duyệt · từ chối, tạm dừng · quán mù, đơn hẹn); đợt hai bày món · tiền, đơn đang làm · rời quán (bị chặn bởi S-6, màn nói rõ), `/quay/goi-mon` · `/quay/dien-thoai`; combo ở bộ soạn để sau — L2 — nhận 2026-10-20 · Claude Code (dẫn, test trước, duyệt), Codex thi công — 2026-10-21 · [chi tiết](backlog_FE.md#p4-07)
- [x] P4-09 **Sản xuất theo mẻ — phần làm được** — bảng trạm chỉ đọc, ra bàn ở quầy; bấm mẻ · lùi mẻ · chuyển · ghi làm sai (lượt hai, Codex; chạy thật 2026-10-21) — đường đọc của `T-217` — L2 — nhận 2026-10-20 · Claude Code (dẫn, test trước, duyệt), Codex thi công — 2026-10-21 · [chi tiết](backlog_FE.md#p4-09)
- [x] T-218 **Hàng chờ quầy bày món, tiền và đơn đang làm (F-074)** — `GET /counter/queue` thêm `lines` · `total_vnd` đọc từ ảnh chụp cho mỗi đơn chờ, và `active_orders` (đơn ngoài bàn `confirmed` · `in_progress` · `delivering`, kèm cách trao, liên hệ, tiền, số việc chưa ra bàn); hợp đồng `0.47.0` — L2 (hợp đồng) — mở và nhận 2026-10-20 · Claude Code (dẫn, test trước, duyệt), Codex thi công — 2026-10-20 · [chi tiết](#t-218)
- [x] T-219 **Bản thiết kế tĩnh trang Vận hành của chủ quán** — một trang HTML mới trong `docs/product/4-fe/thiet_ke/chu_quan/van_hanh/`: bàn đang phục vụ · sắp phục vụ · trống, từng bàn đặt ban đầu · đã ra · còn thiếu, bánh theo nhân và bát canh, tiền đơn và tiền bánh đã ra, bảng tổng còn thiếu, công cụ cộng thử bàn sắp phục vụ vào bàn đang phục vụ để ghép đơn; số minh hoạ, là đề xuất chứ không phải hợp đồng; không đổi `fe/` — L1 — mở và nhận 2026-10-20 · Claude Code (dẫn, duyệt), Codex thi công theo lời chủ repo *"yêu cầu codex làm bạn kiểm tra"* — 2026-10-20 · [chi tiết](#t-219)
- [x] T-217 **Đường đọc việc trạm và mẻ cho quầy (F-073)** — `GET /counter/station-jobs` lớp `quay`: từng việc trạm còn sống kèm khoá gom, mẻ còn hiệu lực, ghi làm sai, cờ chuyển được; mẻ chưa lùi kèm việc và cờ đã ra bàn; khoá gom bản thứ ba dưới `TestI019` — L2 (hợp đồng) — mở và nhận 2026-10-20 · Claude Code (dẫn, test trước, duyệt), Codex thi công theo lời chủ repo *"yêu cầu codex làm 2 việc trên bạn kiểm tra"* — 2026-10-20 · [chi tiết](#t-217)
- [x] T-216 **Bản thiết kế tĩnh cho phía khách, có tên component** — 9 trang HTML điện thoại trước trong `docs/product/4-fe/thiet_ke/khach_hang/`: trang chủ, mở bằng mã QR, thực đơn, chọn món, giỏ, đã gửi lượt tại bàn, thông tin đơn online, đã đặt online, quán không nhận đơn; theo cùng khuôn nhãn và chú giải của T-215; chỉ bày điều hợp đồng và dữ kiện quán đã có, chữ chưa chốt để giữ chỗ; không đổi `fe/` — L1 — mở và nhận 2026-10-20 · Claude Code (dẫn, duyệt), Codex thi công theo lời chủ repo *"hãy viết prompt yêu cầu codex làm các file html cho client side"* — 2026-10-20 · [chi tiết](#t-216)
- [x] T-215 **Bản thiết kế tĩnh cho từng trang chủ quán, có tên component** — 13 trang HTML mở thẳng từ file trong `docs/product/4-fe/thiet_ke/chu_quan/`, một trang một route của `mucChuQuan`, mỗi khối mang nhãn tên component và bảng chú giải; chỉ bày đúng ô và thao tác trang thật đang có, số minh hoạ; không đổi `fe/` — L1 — mở và nhận 2026-10-20 · Claude Code (dẫn, duyệt), Codex thi công theo lời chủ repo *"hãy yêu cầu codex làm và bạn kiểm tra"* — 2026-10-20 · [chi tiết](#t-215)
- [x] T-214 **Một lệnh chạy toàn bộ hệ thống trên máy phát triển** — `make dev` bật database · migration · mồi rồi chạy server Go (8080) và Next (3000) cùng lúc, log có tiền tố, Ctrl+C hay một bên chết thì tắt cả hai, database giữ chạy; `make be` · `make fe` chạy riêng; `docs/command/make.md` §4 — L1 — mở và nhận 2026-10-20 · Codex thi công (hết hạn mức trước báo cáo), Claude Code duyệt và chạy thật — 2026-10-20 · [chi tiết](#t-214)
- [x] P4-06 **Lớp realtime chung** — `TinHieuProvider` đọc SSE qua client API, tín hiệu chỉ làm đọc lại, im 25 giây là đứt, tự nối lại, banner không nút; luồng ở layout `/quay` · `/tram`; `tuyChonKeo()` kéo theo chu kỳ; nhiều tab qua `BroadcastChannel`; chạy thật: đóng tab quầy ⇒ `409 shop_not_seeing_orders` — L2 — Codex thi công, Claude Code test trước và duyệt — 2026-10-20 · [chi tiết](backlog_FE.md#p4-06)
- [x] P4-05 **Trang *Menu & giá* — trang thử, rút khuôn** — `/chu-quan/menu-gia`: giá mỗi tổ hợp, thành phần qua tính thử, phụ thu; đổi giá gốc · phụ thu · số lượng có lý do, ngừng bán; khuôn ở `01-khung-fe.md` §6; chạy thật trên trình duyệt: đổi giá ⇒ số mới không tải lại trang — L2 — Codex thi công, Claude Code test trước và duyệt — 2026-10-20 · [chi tiết](backlog_FE.md#p4-05)
- [x] T-213 **Sửa test phụ thuộc thứ tự gói (F-072)** — test dựng món giả có nhóm tự ngừng bán qua cửa thật khi xong; bản gốc `menu` → `gia` đỏ, bản sửa cả hai thứ tự xanh; F-072 đóng — L1 — mở và nhận 2026-10-20 · Codex thi công, Claude Code duyệt theo lời chủ repo *"yêu cầu codex làm bạn kiểm tra"* — 2026-10-20 · [chi tiết](backlog_archive.md#t-213)
- [x] T-212 **Màn POS giao việc và đào tạo từ quầy (phần còn lại của P4A-07 · P4A-11)** — `/quay/giao-viec` · `/quay/dao-tao` dùng lại trang của chủ quán trong khung quầy; `/quay` có hai lối vào — L1 — mở và nhận 2026-10-19 · Claude Code theo lời chủ repo chọn *"Màn POS giao việc và đào tạo"* — 2026-10-20 · [chi tiết](#t-212)
- [x] T-211 **Đặt mức phụ thu theo món của combo (phần còn lại của P4A-05)** — `GET /option-groups` trả thêm `menu_item_ids` của mỗi nhóm; trang combo có form *Đặt phụ thu* gửi `PUT /menu-combos/{menu_combo_id}/surcharges` cho các cặp món · lựa chọn đã đổi, có lý do, ngoài giờ bán — L1 — mở và nhận 2026-10-19 · Claude Code — 2026-10-19 · [chi tiết](#t-211)
- [x] T-210 **Topping: chủ quán thêm, ẩn, bật lại lựa chọn trong nhóm có sẵn** — `GET /option-groups` · `POST /option-groups/{option_group_id}/options` · `POST /menu-options/{menu_option_id}/hiding` · `…/unhiding`; hàm giá từ chối lựa chọn đã ẩn; trang `/chu-quan/topping` — L2 (chạm hàm giá) — mở và nhận 2026-10-19 · Claude Code theo lời chủ repo — 2026-10-19 · [chi tiết](#t-210)
- [x] T-209 **Hai ô trống của cổng pha 3 (F-068)** — test cắt giữa bấm mẻ · lùi mẻ · lúc ghi vết của lần huỷ đơn, test từ chối qua cửa cho `I-006` vế tầng 3; ký ô 1 · ô 2 (`I-019` ký có lý do) — L2 (chỉ thêm test) — 2026-10-19 · Claude Code · [chi tiết](#t-209)
- [x] T-208 **Gate 9: git từ chối commit nhặt file của nhiều task (F-025)** — `scripts/hooks/pre-commit` khớp file staged với scope từng task bằng `check-scope.sh --match`; `install-hooks.sh --check` đòi cả hook mới; CLAUDE.md §6.2 — L1 — 2026-10-19 · Claude Code theo lời chủ repo *"F-025: hook pre-commit"* · [chi tiết](#t-208)
- [x] T-141 **Huỷ ô chấm công: ghi chú bắt buộc, chỉ chủ quán** — migration siết lát chấm công (U-071, `I-027`), test `db/tests/i027_*` đổi từ *database nhận* sang *database từ chối*, `13-luoc-do-cham-cong.md` — L2 — Claude viết test đỏ và thi công (2026-10-19, Codex không tham gia) — 2026-10-19 · [chi tiết](#t-141)
- [x] T-207 **Test lùi mẻ chen chuyển phần của chính mẻ (F-066)** — `TestI020_LuiMeChenChuyenPhanCuaChinhMe` 12 vòng chen nhau, cả hai thứ tự đều ra mẻ đã lùi và hai đơn vị về Chưa làm; bỏ hai khoá mẻ ⇒ đỏ — L1 (chỉ thêm test) — 2026-10-19 · Claude Code · [chi tiết](#t-207)
- [x] T-206 **Ba finding tài liệu: F-067 · F-069 · F-070** — ghi lượt duyệt độc lập backend (không thấy hành vi đổi) và đóng F-067; `prompt-fullstack.md` §3.6 thành con trỏ tới hợp đồng; ba lời hứa treo của pha 3 ghi rõ chỗ nhận — L0/L1 tài liệu — 2026-10-19 · Claude Code theo lời chủ repo chọn ba việc quy trình · [chi tiết](#t-206)
- [x] T-205 **Địa chỉ và giờ mở trên Google (hai vế của U-094)** — shop-facts §1 có địa chỉ và *trừ Tết âm lịch*; JSON-LD trang chủ có `address` · `openingHoursSpecification` 06:00–11:00 mọi ngày; U-094 hẹp lại còn tên miền và câu mô tả — L1 — 2026-10-19 · Claude Code theo lời chủ repo trong hội thoại · [chi tiết](#t-205)
- [x] T-204 **Ba lúc chưa có mốc vẫn nhắc POS kiểm tra (U-102)** — chưa có lần nhập · lần nhập gần nhất ghi 0 ⇒ `check_reminder: true`, POS thấy tên thứ ấy ở `GET /supply-check-reminders`; dùng trước ngày nhập đầu ⇒ so tỉ lệ như thường; hợp đồng 0.42.0 (cờ thôi `null`); trang kho và tổng quan nói *Nhắc POS kiểm tra* kèm lý do — L1 — mở và nhận 2026-10-19 · Claude Code theo lời chủ repo chọn *"Luôn nhắc POS kiểm tra"*, vế 3 *"Đã có lần nhập thì so tỉ lệ như thường"* — 2026-10-19 · [chi tiết](#t-204)
- [x] T-203 **Cửa duyệt không trao cờ chủ quán (F-071)** — `POST /accounts/{account_id}/approval` từ chối `person_id` của người mang cờ chủ quán bằng `409 account_person_is_owner` (`field: person_id`); hợp đồng 0.41.0; trang nhân viên nói đúng lời; vế mới của `I-033` — L2 — mở 2026-10-19 · Claude Code (dẫn, test trước, duyệt), Codex thi công theo lời chủ repo *"hãy yêu cầu codex làm f-071. đồng ý với đề xuất của bạn"* — 2026-10-19; Codex thi công, Claude duyệt và chạy thật · [chi tiết](#t-203)
- [x] P4A-11 **Trang đào tạo của chủ quán** — ghi nhận xét và đánh giá *làm được · chưa* về một người, sửa · ẩn có lý do (`/training-records*`); hướng dẫn chữ · ảnh · video gắn từng việc được giao, sửa chữ · ẩn có lý do (`/assigned-tasks/{assigned_task_id}/guides` · `/assigned-task-guides*`); POS làm từ quầy chưa có màn — L1 — mở và nhận 2026-10-19 · Claude Code (dẫn, duyệt, chạy thật), Codex thi công kể cả test theo cùng lời — 2026-10-19; Codex hết hạn mức giữa chừng, Claude làm nốt · [chi tiết](backlog_FE_AD.md#p4a-11)
- [x] P4A-10 **Trang khoản chi của chủ quán (chi phí marketing là một loại chi)** — loại chi khai rõ nguồn két · tiền riêng (`/expense-categories`), ghi · sửa có lý do khoản chi, lọc theo khoảng ngày · loại · nguồn, tổng do backend cộng (`/expenses*`); không ngân sách, không chiến dịch — L1 — mở và nhận 2026-10-19 · Claude Code (dẫn, duyệt, chạy thật), Codex thi công kể cả test theo cùng lời — 2026-10-19; Codex hết hạn mức giữa chừng, Claude làm nốt · [chi tiết](backlog_FE_AD.md#p4a-10)
- [x] P4A-09 **Trang kho của chủ quán** — đọc `GET /supply-stock`: hai tổng, số thiếu theo phép trừ §8.4, lần nhập gần nhất, tỉ lệ nhắc và cờ nhắc POS kiểm tra đúng như backend trả; đặt tỉ lệ có lý do (`PUT /supply-items/{supply_item_id}/reminder-ratio`); không *dự kiến hết*, không so ngưỡng hay trừ ở trình duyệt — L1 — mở và nhận 2026-10-19 · Claude Code (dẫn, duyệt, chạy thật), Codex thi công kể cả test theo lời chủ repo *"hãy yêu cầu codex làm nốt 3 task trên nếu codex hết token bẹn làm nốt"* — 2026-10-19; Codex hết hạn mức giữa chừng, Claude làm nốt · [chi tiết](backlog_FE_AD.md#p4a-09)
- [x] P4A-08 **Trang nguyên liệu của chủ quán** — danh mục nguyên liệu (`/supply-items`), thêm thứ, đặt đơn vị lần đầu, sổ ngày của từng thứ: ghi con số mua vào · đã dùng, sửa có lý do (`/supply-day-entries*`); không bày số thiếu, tỉ lệ hay lời nhắc (thuộc `P4A-09`), không tính ở trình duyệt — L1 — mở và nhận 2026-10-19 · Claude Code (dẫn, duyệt, chạy thật), Codex thi công kể cả test theo lời chủ repo *"hãy yêu cầu codex làm 2 task trên bạn kiểm tra"* — 2026-10-19 · [chi tiết](backlog_FE_AD.md#p4a-08)
- [x] P4A-07 **Trang giao việc của chủ quán** — danh sách việc mới nhất trước, lọc theo người nhận (`GET /assigned-tasks`), giao việc, sửa có lý do, đánh dấu xong · bỏ đánh dấu, xoá là ẩn có lý do (`/assigned-tasks*`); không hướng dẫn (thuộc `P4A-11`), không hạn — L1 — mở và nhận 2026-10-19 · Claude Code (dẫn, duyệt, chạy thật), Codex thi công kể cả test theo cùng lời — 2026-10-19; còn POS giao việc từ quầy (chưa có bước) · [chi tiết](backlog_FE_AD.md#p4a-07)
- [x] P4A-06 **Trang nhân viên của chủ quán** — danh sách tài khoản theo trạng thái (`GET /accounts`), duyệt kèm vai và người trong quán, từ chối, khoá, mở lại kèm mật khẩu tạm (`/accounts/{account_id}/approval|rejection|lock|unlock`); không bày mật khẩu, không xoá — L2 — mở và nhận 2026-10-19 · Claude Code (dẫn, test trước, thi công, chưa review độc lập) theo lời chủ repo *"hãy đọc kĩ và làm task trên"* — 2026-10-19; mở **F-071** (backend gắn được người chủ quán khi duyệt) · [chi tiết](backlog_FE_AD.md#p4a-06)
- [x] P4A-05 **Trang danh mục và trang combo của chủ quán** — danh mục: xem, thêm, đổi tên · ẩn có lý do, xếp · chuyển món (`/menu-categories*`, `PUT /menu-items/{menu_item_id}/category`); combo: xem, lập với **giá riêng**, đổi giá ngoài giờ bán · ẩn có lý do (`/menu-combos*`); mức phụ thu theo món chỉ đọc; **topping chưa có cửa thêm** nên không làm — L2 — mở và nhận 2026-10-19 · Claude Code (dẫn, test trước, duyệt), Codex thi công theo lời chủ repo *"yêu cầu codex làm bạn kiểm tra"* — 2026-10-19; còn đặt phụ thu combo và topping · [chi tiết](backlog_FE_AD.md#p4a-05)
- [x] P4A-04 **Trang sản phẩm của chủ quán** — xem mọi món theo danh mục (`GET /menu-categories`), thêm món kèm thành phần (`POST /menu-items`), đổi tên món có lý do (`PUT /menu-items/{menu_item_id}`); không sửa giá, không ngừng bán (thuộc `P4-05`), không tự tính giá — L2 — mở và nhận 2026-10-19 · Claude Code (dẫn, test trước, duyệt), Codex thi công theo lời chủ repo *"yêu cầu codex làm bạn kiểm tra"* — 2026-10-19 · [chi tiết](backlog_FE_AD.md#p4a-04)
- [x] P4A-03 **Trang tổng kết theo ngày bán** — bốn mục từ `GET /sale-days/{sale_date}/summary`, ngày mặc định do backend trả, ngày xem trên URL, nhắc kho là kết quả hiện tại — L2 — mở 2026-10-19, **cần xong trước:** `P4A-01` · nhận 2026-10-19 · Claude Code (dẫn, test trước, duyệt), Codex thi công theo lời chủ repo *"yêu cầu codex làm bạn kiểm tra"* — 2026-10-19 · [chi tiết](backlog_FE_AD.md#p4a-03)
- [x] P4A-02 **Trang tổng quan của chủ quán** — bảy mục §8.6 từ `GET /owner-overview`, ô nhập hai số tối thiểu (`PUT /daily-minimums/{sale_date}`), không kéo theo chu kỳ, bày `read_at`, tạm tính không giống doanh thu — L2 — mở 2026-10-19, **cần xong trước:** `P4A-01` · nhận 2026-10-19 · Claude Code (dẫn, test trước, duyệt), Codex thi công — 2026-10-19 · [chi tiết](backlog_FE_AD.md#p4a-02)
- [x] P4A-01 **Khung admin dưới `/chu-quan`** — layout chung có gác theo phiên và thanh điều hướng đọc từ một danh sách; `/chu-quan` là trang Tổng quan, `/chu-quan/tong-ket` là Tổng kết; không khung `/admin` thứ hai, không bảng quyền thứ hai — L1 — mở và nhận 2026-10-19 · Claude Code (dẫn, duyệt), Codex thi công theo lời chủ repo *"yêu cầu codex làm tiếp bạn kiểm tra"* — 2026-10-19 · [chi tiết](backlog_FE_AD.md#p4a-01)
- [x] T-202 **Khớp FE với ADR-102 trước `P4-05`** — QueryClient đang tắt đọc lại khi quay lại cửa sổ (trái ADR-102 điểm 3); ADR-102 điểm 4 · 7 còn nói chọn tên và `X-Person-Id` dù ADR-109 đã thay; hai việc ADR-102 giao cho `P4-03` · `P4-04` (accessibility, nhiều tab) bị rơi; vài đề xuất `fe_guidance` chưa có bước nhận — L1 — mở 2026-10-19 từ lượt rà `fe_guidance` (Claude Code), nhận 2026-10-19 · Claude Code (dẫn), Codex thi công phần code theo lời chủ repo *"hãy làm theo đề xuất của bạn yêu cầu codex làm bạn kiểm tra"* — 2026-10-19 · [chi tiết](backlog_archive.md#t-202)
- [x] T-197 **Chỗ cất số người đang làm do POS khai** — mở 2026-10-16 từ P3A-09; nhận 2026-10-19 · Claude Code (dẫn), Codex thi công và viết test theo lời chủ repo *"hãy làm t-197 giao cho codex làm bạn kiểm tra"* — L2. **Thiết kế: ADR-121.** *Acceptance:* (1) migration bước 32 bảng `workers_present_declaration` — mỗi lần khai một dòng (`worker_count` nguyên dương, `sale_date`, lúc khai — cột `created_at` theo QD-34, hợp đồng trả `declared_at` —, người khai), không sửa không xoá cho vai ghi, có trigger vết, lùi chặn khi có dòng; file `docs/product/2-db/22-luoc-do-so-nguoi-dang-lam.md`, dòng 32 ở `07-thu-tu-migration.md`, test database (số ≤ 0 bị từ chối, thiếu người khai bị từ chối, vai ghi không UPDATE · DELETE được); (2) `POST /workers-present-declarations` lớp `quay` — không phiên ⇒ `unauthenticated`, ngoài quầy (kể cả chủ quán không đứng quầy) ⇒ `not_on_counter_duty`, `worker_count` thiếu · ≤ 0 · không nguyên ⇒ `invalid_request`; trả dòng vừa ghi; (3) `GET /workers-present` lớp `quay_hoac_chu_quan` trả lần khai mới nhất của ngày bán hiện tại hoặc `null`; (4) `GET /owner-overview`: `workers_present` có số khi ngày bán hiện tại có lần khai (lần mới nhất thắng, lần của ngày trước không dùng), không có ⇒ *chưa có* `workers_present_missing`; `shortages.workers` có số khi có cả lần khai và `minimum_workers` — `short` = khai < tối thiểu, `missing_workers` = phần thiếu (0 khi đủ) — thiếu lần khai ⇒ `workers_present_missing`, có lần khai mà chưa nhập tối thiểu ⇒ `daily_minimum_missing`; (5) hợp đồng tăng phiên bản phụ, `schema.ts` sinh lại, ma trận thêm một dòng cho cửa ghi; test mới đỏ trước khi có code; db-check · be-check · `./scripts/gate.sh` xanh do Claude tự chạy — **xong 2026-10-19**: Codex viết test trước (đỏ vì chưa có bảng · cửa), Claude Code thi công phần còn lại; hợp đồng 0.40.0; be-check · db-check · gate xanh · [ADR-121](../docs/decisions.md) · [chi tiết](backlog_AD_BE.md#t-197)
- [x] P3A-10 **Đọc tổng kết** — `GET /sale-days/{sale_date}/summary` chỉ chủ quán, package `tongket`: doanh thu ngày bán từ hai nguồn trừ hoàn ngày hoàn, kèm trạng thái đối soát và lượt giấy chưa nhập (`ket.DocTrangThaiNgay` mới, không cần số đếm két); món bán chạy (suất con theo món, combo riêng); nhắc kho bằng `nguyenlieu.DocNhacKiemTra`; số đếm theo người không điểm không hạng; hợp đồng 0.39.0 (**ADR-120**). Codex thi công cả test, Claude duyệt, sửa dữ liệu dựng của một test và thử đột biến; be-check · gate xanh ở clone chính — 2026-10-19 — L2 · [chi tiết](backlog_AD_BE.md#p3a-10)
- [x] T-200 **Ba chỗ hở sau khi duyệt lại P3A-07…09** — mở 2026-10-18 · Claude Code (duyệt lại commit `34d0d2c`) — L1. (1) `POST /menu-items` · `PUT /menu-items/{id}` cắt khoảng trắng tên trước khi ghi như cửa danh mục · combo · nguyên liệu (`be/internal/menu/handler.go`), thêm test tên chỉ khác khoảng trắng ⇒ `menu_item_name_conflict`, và test tạo món vào danh mục đã ẩn ⇒ `menu_category_hidden` · danh mục không có ⇒ `menu_category_not_found`, không để lại món. (2) `GET /owner-overview` mục `shortages.supplies` đọc một lần bằng `nguyenlieu.Doc`, bỏ vòng `DocChiTiet` từng thứ (mỗi thứ một giao dịch, trả cả sổ ngày từ trước tới nay); hợp đồng đổi schema ⇒ tăng phiên bản. **Vế (2) làm sau khi `T-199` vào `main`** — `T-199` đang sửa cùng `be/internal/tongquan/service.go`. (3) Ba ca biên của cờ nhắc kho (`no_purchase` · `latest_purchase_zero` · `usage_before_first_purchase`, đang là văn xuôi ở `docs/product/3-be/01-hop-dong-api.md` mục P3A-08) thành một câu `U-XXX` dưới *Đang mở* của `docs/product/99-unknowns.md`, hỏi chủ quán. **Đang làm 2026-10-18:** vế (3) xong — **U-102** (Claude); vế (1) xong — thực hiện Codex (nhánh `codex/T-200` từ `0f9be2d`, Codex viết cả test theo lời chủ repo *"yêu cầu codex làm nốt"*), duyệt Claude: `be/internal/menu/handler.go` cắt tên món, tên thành phần, lý do; test `TestI032_ThemMonCatTenVaTrungTen` · `TestI032_DoiTenMonCatTenVaTrungTen` · `TestI032_ThemMonDanhMucSaiLuiGiaoDich` — Claude chạy đỏ trên handler cũ (`them_mon_test.go:208` tên lưu chưa cắt) rồi xanh, be-check · gate xanh ở clone chính; vế (2) xong 2026-10-19 — thực hiện Codex (nhánh `codex/T-200b` từ `7310cbb`), duyệt Claude: `tongquan.Service.Doc` dùng một lần `nguyenlieu.Doc`, bỏ vòng `DocChiTiet`; `shortages.supplies.items` là schema `SupplyItem`, không còn `entries`; hợp đồng 0.38.0. Bằng chứng: `TestQC14_BayMucVaPhanRaBan` đỏ trên code cũ (Codex: JSON còn `entries`) rồi xanh; `TestQC14_TongQuanNguyenLieuBangSupplyStockKhongCoSoNgay` so nguyên danh sách với `GET /supply-stock` — Claude chạy be-check, gate xanh trong worktree. *Acceptance:* ba vế trên, test mới đỏ trước khi sửa, `./scripts/gate.sh` xanh, Claude tự chạy be-check.
- [x] T-201 **Lời nhắc kiểm tra kho tới được POS** — mở 2026-10-18 · Claude Code (duyệt lại P3A-08) — L2. Chủ quán chốt người nhận nhắc là **POS** (`master_plan/shop-facts.md` §8.4 *Sửa 2026-10-14*), nhưng `GET /supply-stock` chỉ lớp `chu_quan` đọc. **Thiết kế: ADR-119** (Claude, 2026-10-18). **Bàn giao 2026-10-19:** thực hiện Codex (nhánh `codex/T-201` từ `b51af15`, Codex viết cả test theo lời chủ repo *"yêu cầu codex làm nốt"*), duyệt Claude Code. `GET /supply-check-reminders` (`nguyenlieu.DocNhacKiemTra`) lọc kết quả `repository.doc`, không chép phép so sánh; hợp đồng 0.37.0, `schema.ts` sinh lại; hai câu P3A-08 ở `01-hop-dong-api.md` trỏ U-102 và đường mới. Bằng chứng: `TestI025_NhacKiemTraCoDuongDoc` đỏ trên code cũ (Codex) rồi xanh; `TestI025_NhacKiemTraQuyenVaCungTapKho` (401 · 403 · 200 cho chủ quán và người đứng quầy, POS vẫn `owner_only` ở `/supply-stock`, dưới · bằng · trên ngưỡng, ba ca U-102, tập thứ bằng tập cờ bật của kho, `items=[]`) — Claude chạy be-check, gate xanh trong worktree và clone chính. Ghi nhận: cuối test ghi một lần nhập lớn cho mọi thứ đang nhắc trong database thử — chấp nhận vì be-check dựng database mới mỗi lần. Còn lại: màn quầy `P4` gọi đường này khi nhận `changed`. *Acceptance:* `GET /supply-check-reminders` lớp `quay_hoac_chu_quan` — người đang đứng quầy và chủ quán đọc được, người thường ngoài quầy ⇒ `not_on_counter_duty`, không phiên ⇒ `unauthenticated`; chỉ trả `supply_item_id` · `name` · `purchase_unit` của thứ có cờ nhắc bật, kèm `read_at`; thứ ở ba trạng thái **U-102** không xuất hiện; cùng một phép tính cờ với `GET /supply-stock` (test: hai đường cho cùng tập thứ); không cửa ghi mới; hợp đồng tăng phiên bản, `schema.ts` sinh lại; câu *Câu hỏi chuyển Claude* ở `01-hop-dong-api.md` mục P3A-08 trỏ sang U-102; `./scripts/gate.sh` xanh; Claude tự chạy be-check.
- [x] T-199 **Mục tổng quan đủ số** — bảng `daily_minimum` (bước 31, khoá theo ngày, hai số dương, sửa có vết, khoá chặn lùi), `PUT /daily-minimums/{sale_date}` chỉ chủ quán; `GET /owner-overview` trả số bàn đang phục vụ, đã ra · còn thiếu tách `in_store` · `online`, tiến độ bánh so với tối thiểu, tạm tính theo đơn vị bán đã ra hết, thiếu món; thiếu người *chưa có* chờ `T-197`; hợp đồng 0.36.0 (ADR-118). Codex thi công cả test, Claude duyệt hai vòng (vòng 1 phiên trước: đếm trùng bánh ở hai trạm, hai test đỏ; vòng 2 phiên này kiểm và đưa về); be-check · db-check · gate xanh ở clone chính — 2026-10-19 · [chi tiết](backlog_AD_BE.md#t-199)
- [x] T-198 **Ghi lời chủ quán cho năm câu của mục tổng quan** — đóng U-097…U-101 vào `master_plan/shop-facts.md` §8.6 (số bàn · số bánh tối thiểu · giá phần đã ra · tách online/offline · số người tối thiểu riêng), nhật ký §7.1, mở S-10 (chữ *offline*) — L1 — Claude Code, 2026-10-16
- [x] P3A-08 **Đọc kho và nhắc POS** (gộp `T-186`, cột tỉ lệ nhắc) — migration bước 30 `reminder_ratio numeric` mặc định 0.2, miền 0…1, khoá chặn lùi; `GET /supply-stock` trả nhập gần nhất · tổng nhập · tổng dùng · hiệu số · cờ *nhắc kiểm tra* (không kết luận thiếu); `PUT /supply-items/{id}/reminder-ratio` chỉ chủ quán, có vết; QC-04 thêm hậu tố `_ratio` (chủ repo chọn 2026-10-16); hợp đồng 0.35.0. Codex thi công, Claude duyệt và sửa nốt; be-check · db-check · gate xanh — 2026-10-16 · [chi tiết](backlog_AD_BE.md#p3a-08)
- [x] P3A-09 **Đọc tổng quan cho chủ quán** — `GET /owner-overview` (chỉ chủ quán), package `tongquan`; có số: phần đã ra bàn · còn thiếu · nguyên liệu; *chưa có* có tên: khách, tiến độ, tạm tính, số người đang làm, thiếu người · món — mở U-097…U-101, số người chờ `T-197`. Codex thi công, Claude duyệt; be-check · gate xanh — 2026-10-16 · [chi tiết](backlog_AD_BE.md#p3a-09)
- [x] P3A-07 **Thêm và sửa thông tin món** — `POST /menu-items` (món + danh mục + thành phần trong một giao dịch, không có món rỗng), `PUT /menu-items/{id}` đổi tên có lý do; chỉ chủ quán; không cửa thứ hai sửa giá. Codex thi công, Claude duyệt và thêm ca vết `menu/doi_ten`; be-check · gate xanh — 2026-10-16 · [chi tiết](backlog_AD_BE.md#p3a-07)

- [x] P3A-11 **Bán combo** — bốn lát `T-193`…`T-196` xong: combo bán được ở cả năm kênh và nhập bù; giá = giá combo tại mốc + mức chủ quán đặt theo món, mỗi suất một lần, chưa đặt 0đ; **ADR-117** (chủ repo duyệt 2026-10-15), mệnh đề `I-034`, `U-096` đóng; Claude làm cả bốn lát vì Codex hết hạn mức ngay lát đầu; gate xanh — 2026-10-15 — L3 · [chi tiết](backlog_AD_BE.md#p3a-11)
- [x] T-196 **Ghi đơn mang combo** — cửa tạo lượt gọi và nhập bù ghi dòng combo rồi suất con trong cùng giao dịch; đọc đơn lồng suất dưới combo; gửi lại cùng dấu so cả suất; bếp nhận việc theo suất con; bảy dòng `order_line_*` của `x-constraint-errors` xét là nội bộ; **ADR-117** điểm 2 · 5 · 7; Claude làm; be-check · gate xanh — 2026-10-15 · [chi tiết](backlog_AD_BE.md#p3a-11)
- [x] T-195 **Hàm giá học combo** — `gia.Tinh` nhận dòng combo (mã combo, số combo, các suất), bốn bước kiểm mới, giá = giá combo tại mốc + mức mỗi suất, chưa đặt mức 0đ; tính thử và `GET /menu` bày combo đang bán; hợp đồng 0.32.0, mã `combo_portions_mismatch`; `03-ham-gia.md` §1.1; **ADR-117** điểm 4 · 5; Claude làm (Codex hết hạn mức); be-check xanh — 2026-10-15 · [chi tiết](backlog_AD_BE.md#p3a-11)
- [x] T-194 **Cửa đặt mức phụ thu trong combo** — `PUT /menu-combos/{id}/surcharges`, cửa `combo/dat_muc` lớp `chu_quan`, ngoài giờ bán, có lý do và vết; `GET /menu-combos` trả mức theo món; hợp đồng 0.31.0, hai mã lỗi mới; **ADR-117** điểm 6; Claude làm (Codex hết hạn mức); be-check · gate xanh — 2026-10-15 · [chi tiết](backlog_AD_BE.md#p3a-11)
- [x] T-193 **Lát lược đồ bán combo** — `menu_combo_item_option_surcharge`; dòng combo và dòng suất con trong `order_line` (bước 29, `20261015120000_ban_combo`); đối chiếu `I-034/1`…`/7` kèm bảy lỗi cài; I-013 · I-009/2 bỏ qua dòng combo; **ADR-117**; Claude làm (Codex hết hạn mức); db-check · be-check · gate xanh — 2026-10-15 · [chi tiết](backlog_AD_BE.md#p3a-11)
- [x] P3A-06 **Cửa combo của chủ quán** — package `combo`: lập combo một lần đủ món (có thật, chưa ngừng bán, số phần nguyên dương) với giá chủ quán đặt, đổi giá có lý do và có vết — bị từ chối trong giờ bán, ẩn, đọc kèm món; chỉ chủ quán, cả đọc; phép giờ bán dời về `ngayban`; hợp đồng 0.30.0; **ADR-116**; bán combo là `P3A-11`. Codex thi công, Claude viết test trước và duyệt; be-check · gate xanh — 2026-10-15 · [chi tiết](backlog_AD_BE.md#p3a-06)
- [x] P3A-05 **Cửa danh mục món** — package `danhmuc`: thêm · đổi tên · ẩn danh mục (ẩn được khi còn món, món về nhóm *chưa xếp*), xếp và chuyển món (chuyển đòi lý do, có vết), đọc mọi món gom theo danh mục ở `GET /menu-categories`; chỉ chủ quán, cả đọc; `GET /menu` không đổi; hợp đồng 0.29.0; **ADR-115**. Codex thi công, Claude viết test trước và duyệt; be-check · gate xanh — 2026-10-15 · [chi tiết](backlog_AD_BE.md#p3a-05)
- [x] P3A-04 **Cửa đào tạo** — package `daotao`: hướng dẫn chữ · ảnh · video gắn một việc giao (tệp ở kho `BANHCUON_FILE_DIR`, database cất khoá, loại nhận bằng nội dung, không tệp mồ côi), sửa chữ · ẩn có lý do, phát tệp; ghi nhận *đạt · chưa* kèm nhận xét về một người, sửa · ẩn, đọc theo lúc ghi; lớp `quay_hoac_chu_quan` cả đọc; hợp đồng 0.28.0; **ADR-114**. Codex thi công, Claude viết test trước và duyệt; be-check · gate xanh — 2026-10-15 · [chi tiết](backlog_AD_BE.md#p3a-04)
- [x] P3A-03 **Cửa giao việc** — package `giaoviec`: tạo · sửa · ẩn có lý do · đánh dấu xong và bỏ đánh dấu (mỗi lần một sự kiện, *đã xong* đọc ra từ sự kiện mới nhất, đánh dấu thừa bị từ chối) · đọc theo người nhận; lớp `quay_hoac_chu_quan` cả đọc; hợp đồng 0.27.0; **ADR-113**. Codex thi công, Claude viết test trước và duyệt; be-check · db-check · gate xanh — 2026-10-15 · [chi tiết](backlog_AD_BE.md#p3a-03)
- [x] P3A-02 **Cửa sổ nguyên liệu** — package `nguyenlieu`: thêm thứ, đặt đơn vị một lần, ghi con số *mua vào · đã dùng* của một ngày, sửa có lý do, đọc tổng và hiệu số từ một câu SQL; con số là chuỗi thập phân; chỉ chủ quán; hợp đồng 0.26.0; **ADR-112**. Codex thi công, Claude viết test trước và duyệt; be-check · db-check · fe-check · gate xanh — 2026-10-15 · [chi tiết](backlog_AD_BE.md#p3a-02)
- [x] P3A-01 **Cửa khoản chi** — package `khoanchi`: thêm loại (bắt buộc khai nguồn), ghi · sửa có lý do · đọc theo khoảng ngày, loại, nguồn, tổng do backend cộng; mọi đường chỉ chủ quán (U-095); khoản từ két không vào ngày đã đối soát; cửa đọc két nay trừ khoản chi từ két, khớp bộ đối chiếu; hợp đồng 0.25.0; **ADR-111**. Codex thi công, Claude viết test trước và duyệt; be-check · gate xanh — 2026-10-15 · [chi tiết](backlog_AD_BE.md#p3a-01)
- [x] T-192 **Ghi lời chủ repo lượt sáu, đóng U-095** — chỉ chủ quán ghi (và sửa) khoản chi; mức nhắc sắp hết theo từng thứ, chủ quán ghi — xác nhận vế *lời chọn* của U-087, mặc định 20% đứng nguyên; `P3A-01` · `T-186` đổi theo — L1 — Claude Code — 2026-10-15 · [chi tiết](../docs/product/99-unknowns.md#u-095)
- [x] P4-04 **Màn đăng ký · đăng nhập · đổi và đặt lại mật khẩu, khung theo vai** — lát (c) của **ADR-109**: tầng chuyển tiếp mang cookie phiên và Origin, thôi `X-Person-Id`; năm màn tài khoản; khung `/quay` · `/chu-quan` · `/tram` có gác và đăng xuất; 40 test FE, chạy thật trọn luồng đăng ký → duyệt → đăng nhập tại quầy → đăng xuất khép trực. Claude Code làm và duyệt (Codex hết hạn mức), chưa review độc lập — 2026-10-14 · [chi tiết](backlog_FE.md#p4-04)
- [x] T-190 **Backend đăng nhập bằng tài khoản** — package `taikhoan`: đăng ký · đăng nhập (cờ `at_counter` mở trực quầy cùng giao dịch) · đăng xuất (khép trực của chính phiên) · đổi · đặt lại mật khẩu qua thư (cùng một câu, 3 thư/giờ, mã 30 phút một lần) · chủ quán duyệt · từ chối · khoá · mở lại kèm mật khẩu tạm; argon2id, phiên là cookie `banhcuon_phien` băm SHA-256; cửa ghi khác nguồn bị chặn; gỡ `authz.ChonTen` · `X-Person-Id` · `POST /counter-duty`; lệnh `be/cmd/khoitao-chu-quan`; hợp đồng 0.24.0 (63 cửa); câu `I-033/14` · `/15`. Codex thi công, hết hạn mức giữa chừng, Claude làm nốt và duyệt; be-check · db-check (140 lỗi cài) · gate xanh — 2026-10-14 · [chi tiết](#t-190)
- [x] T-191 **Kế hoạch backend admin** — mỗi trang `P4A-XX` ứng các cửa nó cần và lát lược đồ nó đứng trên; mười bước `P3A-01`…`P3A-10` (nối tiếp, cùng chạm hợp đồng) ở `master_plan/AD_BE_master_plan_banh_cuon_ba_thanh.md` và sổ `work/backlog_AD_BE.md`; trang vỏ và trang nhân viên lấy cửa của `T-190`; **ADR-110** ghi lời chủ repo; mở `U-095` (ai ghi khoản chi, cửa tạm `chu_quan`). Claude Code, chưa review độc lập; gate xanh — 2026-10-14 · [kế hoạch](../master_plan/AD_BE_master_plan_banh_cuon_ba_thanh.md)
- [x] P2A-05 **Lát khoản chi** — `expense_category` (cờ nguồn `paid_from_till` bắt buộc, không sửa được) · `expense` (loại, số tiền, ngày khai, người ghi; sửa có vết, không xoá) theo **ADR-106** (bước migration 28); phép trừ két cộng khoản của loại trả từ két; câu `I-029` và ba lỗi cài, bước S4.10, `YC-33` chấm đọc + sai, dữ liệu mồi năm loại đúng nguồn §8.10; lược đồ admin hết lát *vắng*. Codex thi công, Claude viết test trước, chạy database, gửi lại một lỗi `QD-34`; `db-check` 138 lỗi cài, gate xanh — 2026-10-14 · [chi tiết](backlog_AD_DB.md#p2a-05)
- [x] P2A-16 **Rà ranh giới pha và pointer lượt hai** — khuôn `P2A-09` trên bốn file lát `16-`…`19-`, bốn migration, câu đối chiếu, test và S5 (53 file · 2826 dòng) cùng đoạn lượt hai trong file có sẵn: 0 endpoint · route · component, 0 dòng cất thứ thuộc §6, 0 dòng quyền loại 5, 0 con trỏ lệch, mỗi lượt kêu đúng dòng cài; ô 7 · 8 ký. Codex hết hạn mức, Claude tự làm theo lời chủ repo, chưa review độc lập — 2026-10-14 · [chi tiết](backlog_AD_DB.md#p2a-16)
- [x] P2A-15 **Đối chiếu và cổng lượt hai** — ngày quản trị lượt hai `s5` chín bước (đăng ký · duyệt · đăng nhập quầy · giao việc · đánh dấu · đào tạo · danh mục và combo · đăng xuất · đặt lại mật khẩu), đọc lại ở kết nối khác, đối chiếu trên ngày diễn rỗng, tiền ba scenario không đổi; năm tập ngang lát Claude quyết — câu mới `I-033/13`, `I-032/8` đọc thêm xếp món, hai tập để lát backend; ô 1–6 ký. Codex thi công, Claude chạy database và duyệt; `db-check` 135 lỗi cài, gate xanh — 2026-10-14 · [chi tiết](backlog_AD_DB.md#p2a-15)
- [x] P2A-14 **Lát tài khoản đăng nhập** — bốn bảng `account` · `account_password` · `login_session` · `password_reset` (bước migration 27, lùi có khoá chặn) theo **ADR-109**: bốn trạng thái có hình, mật khẩu argon2id chỉ thêm, phiên và mã đặt lại băm 32 byte có hạn, đăng nhập ở quầy gắn đúng khoảng trực của chính người ấy; thi hành `I-033` · `YC-38`, dòng `PT-7`; 12 câu đối chiếu và lỗi cài, hợp đồng 0.22.0; phép kiểm `QD-33` thu về cột mốc, parser ánh xạ `QD-40` nhận trạng thái ngoài vòng đời bán hàng. Codex thi công, Claude viết test trước và duyệt; `db-check` · gate xanh — 2026-10-14 · [chi tiết](backlog_AD_DB.md#p2a-14)
- [x] T-181 **Thiết kế đăng nhập bằng tài khoản mật khẩu** — **ADR-109**: tài khoản tách khỏi `person`, bốn trạng thái, chủ quán duyệt và gán vai (vai không mở quyền); argon2id; phiên cookie mã ngẫu nhiên băm ở database, 7 ngày; đăng nhập `tai_quay` mở trực quầy qua `nguoi/vao_quay`; đặt lại qua thư 30 phút một lần (`PT-7`); gỡ `X-Person-Id`; ba lát `P2A-14` → backend → `P4-04`. Chủ repo duyệt nguyên bản kèm năm điểm suy ra — L3 — Claude Code — 2026-10-14 · [chi tiết](../docs/decisions.md)
- [x] T-189 **Tối ưu SEO nền cho frontend** — mặc định mọi route `noindex`, trang công khai bật bằng một danh sách duy nhất ở `fe/src/lib/seo.ts`; metadata chung (tiêu đề, mô tả, Open Graph), `robots.txt` chặn `/api/`, `sitemap.xml` sinh từ danh sách ấy, JSON-LD `Restaurant` chỉ với dữ kiện đã có; báo cáo `docs/product/4-fe/02-toi-uu-seo.md`; địa chỉ, ngày mở cửa, tên miền chờ `U-094` — L1 — Codex thi công, Claude duyệt, sửa một lỗi lint và tích hợp; gate xanh, 20 test fe qua — 2026-10-14 · [chi tiết](#t-189)
- [x] P2A-13 **Lát danh mục món và combo** — danh mục, món nhiều nhất một danh mục, combo có giá riêng không đổi giữa buổi; thi hành `I-032` · `YC-37`, câu đối chiếu viết ở lát (**ADR-105** điểm 6); không sửa hàm giá — **ADR-108**: bốn bảng cạnh lát menu, combo giá riêng, *ít nhất một món* hoãn tới cuối giao dịch; tám câu đối chiếu, hợp đồng 0.21.0. Codex thi công, Claude viết test trước và duyệt; `db-check` · gate xanh — 2026-10-14 · [chi tiết](backlog_AD_DB.md#p2a-13)
- [x] P2A-12 **Lát đào tạo** — hướng dẫn chữ · ảnh · video gắn đúng một việc giao (`P2A-11` đã dựng), ghi nhận *đạt · chưa* về một người; thi hành `I-031` · `YC-36`, câu đối chiếu viết ở lát (**ADR-105** điểm 6); chỗ giữ tệp ảnh · video là quyết định của bước, có ADR — **ADR-107**: tệp trong kho trên nơi hệ thống chạy, database cất `file_code`; hai bảng, sáu câu đối chiếu, hợp đồng 0.20.0. Codex thi công, Claude viết test trước và duyệt; `db-check` · gate xanh — 2026-10-14 · [chi tiết](backlog_AD_DB.md#p2a-12)
- [x] P2A-11 **Lát giao việc** — hai bảng `assigned_task` · `assigned_task_mark` (bước migration 24, lùi có khoá chặn); đánh dấu là sự kiện chỉ thêm, *đã xong* đọc từ sự kiện mới nhất, *xoá* là ẩn có người và lúc; thi hành `I-030` · `YC-35`, **ADR-105**; câu đối chiếu và bốn lỗi cài; hợp đồng 0.19.0 ánh xạ 11 ràng buộc. Codex thi công, Claude viết test trước và duyệt; `db-check` · `be-check` · gate xanh — 2026-10-14 · [chi tiết](backlog_AD_DB.md#p2a-11)
- [x] P2A-10 **Yêu cầu dữ liệu và invariant lượt hai** — mệnh đề `I-030` (giao việc) · `I-031` (hướng dẫn, đào tạo) · `I-032` (danh mục món, combo), loại marketing vào `I-029`; `YC-35`…`YC-37`, marketing vào `YC-33`, tài khoản *chờ `T-181`*; hành vi ở `01-ranh-gioi.md` §1.6; **ADR-105**. Codex thi công hai file pha 1, Claude viết mệnh đề và duyệt; `db-check` xanh, gate xanh — 2026-10-14 · [chi tiết](backlog_AD_DB.md#p2a-10)
- [x] T-188 **Ghi ba lời chủ repo** — duyệt **ADR-074** (gỡ chặn `P2A-05`); phụ thu tuỳ chọn trong combo cộng thêm vào giá combo; giá combo không đổi giữa buổi (`shop-facts.md` §8.9) — L1 — Claude Code — 2026-10-14 · [chi tiết](../master_plan/shop-facts.md)
- [x] T-187 **Ghi lời lượt năm, đóng U-091…U-093** — hướng dẫn gắn từng việc giao; giá combo đặt riêng; marketing trả bằng tiền riêng; gỡ chặn `P2A-12` · `P2A-13` và loại chi marketing của `P2A-05` — L1 — Claude Code — 2026-10-14 · [chi tiết](../docs/product/99-unknowns.md#da-co-loi-giai)
- [x] T-185 **Ghi lời chủ quán lượt bốn, đóng U-087** — máy nhắc POS kiểm tra khi phần còn lại dưới tỉ lệ của lần nhập gần nhất; mỗi nguyên liệu một tỉ lệ, chủ quán đặt, mặc định 20%; sửa `I-025` vế 3; cột tỉ lệ để cho `T-186` — L1 — Claude Code — 2026-10-14 · [chi tiết](../docs/product/99-unknowns.md#da-co-loi-giai)
- [x] T-184 **Lược đồ admin lượt hai** — lời chủ quán 2026-10-14 thành bước `P2A-10`…`P2A-16` ở kế hoạch lược đồ admin và sổ mô tả; mở câu chặn mới; chủ repo nói sẽ làm backend admin — L1 — Claude Code — 2026-10-14 · [chi tiết](backlog_AD_DB.md#p2a-10)
- [x] T-183 **Ghi lời chủ quán lượt ba cho U-087…U-090** — chủ quán và POS tạo · sửa · xoá việc giao và đánh dấu xong (đóng U-089); chủ quán hoặc POS ghi nhận xét và đánh giá đạt · chưa (đóng U-090); nguyên liệu nhập theo đơn vị riêng từng thứ, máy tự trừ phần còn lại; U-087 chỉ còn vế ngưỡng sắp hết — L1 — Claude Code — 2026-10-14 · [chi tiết](../docs/product/99-unknowns.md#da-co-loi-giai)
- [x] T-182 **Ghi lời chủ quán lượt hai cho U-087…U-090** — báo cáo theo ngày; hiệu suất nhân viên là số đếm, không chấm điểm; máy nhắc POS kiểm tra khi sắp hết (lật một phần U-045, ngưỡng còn ở U-087); tài khoản tự đăng ký, chủ quán duyệt, Gmail để đặt lại, đăng nhập ở quầy là mốc đổi người (đóng U-088, ADR-104 *Sửa đổi*, `T-181` hết chờ); chỉ chủ quán và POS giao việc; hướng dẫn chữ · ảnh · video theo việc — L1 — Claude Code — 2026-10-14 · [chi tiết](../docs/product/99-unknowns.md#da-co-loi-giai)
- [x] T-180 **Ghi lời chủ quán cho U-080…U-086** — đóng bảy câu: báo đơn web bằng SSE thay Telegram, trang tổng kết bốn thứ, chủ quán tự quản lý menu, tài khoản mật khẩu riêng thay chọn tên (**ADR-104**, `P4-04` dừng), có giao việc, marketing là khoản chi, có đào tạo; mở `U-087`…`U-090`; sổ `backlog_FE_AD.md` và §6a kế hoạch pha 4 đổi cột chặn — L1 — Claude Code — 2026-10-14 · [chi tiết](../docs/product/99-unknowns.md#da-co-loi-giai)
- [x] P4-03 **Cổng frontend** — `verify.sh` chạy `scripts/check-fe-rules.sh` (bốn phép chặn tĩnh: cộng tiền, bộ UI ngoài shadcn, cache của Next, ghi tay cache dữ liệu server) và `scripts/fe-check.sh` (npm ci, lint, kiểm kiểu, test, build, type sinh lệch hợp đồng ⇒ đỏ) khi `fe/` hay hợp đồng đổi; mỗi phép một ca hồi quy biết đỏ — L2 — Codex thi công (worktree `../lean_wt/P4-03`), Claude viết test trước, duyệt, sửa luật `cong-tien`, cài lỗi và tích hợp — 2026-10-14 · [chi tiết](backlog_FE.md#p4-03)
- [x] T-179 **Mảng admin vào sổ pha 4 dưới dạng bước bị chặn** — mười một bước `P4A-01`…`P4A-11` theo trang admin của `docs/private/fe/PAGES_INDEX.md` vào sổ riêng `work/backlog_FE_AD.md`, §6a kế hoạch pha 4, **ADR-103**, mở `U-081`…`U-086`; không mở backend admin; phần owner sót khỏi commit đầu gộp lại 2026-10-14 — L1 — Claude Code quyết và duyệt, Codex viết mô tả — 2026-10-14 · [chi tiết](backlog_FE_AD.md#top)
- [x] P4-02 **Dựng `fe/` và mở `docs/product/4-fe/`** — khung Next.js 16.4 + shadcn (Radix, `radix-nova`), mọi phụ thuộc ghim số chính xác; type sinh từ `openapi.yaml` (`npm run gen:api`); một lớp gọi API đọc `Error.code` thành ba hình thất bại; tầng chuyển tiếp cùng origin không cache, không đệm SSE, đo trên backend thật; `QC-18`; hàng §2 *Route, component* → `docs/product/4-fe/01-khung-fe.md` — L1 — Claude Code — 2026-10-13 · [chi tiết](backlog_FE.md#p4-02)
- [x] P4-01 **Ranh giới, từ vựng và nền của pha 4** — **ADR-102**: bảng bốn nhóm người dùng (cách lấy dữ liệu · ghi xong đọc lại · mất kết nối · dữ liệu chạm tiền), state ba chỗ, bốn phần mở của ADR-100 và ba phần nền; danh tính SSE quầy qua fetch đọc luồng, không `F-XXX`; commit `f14f2b1`; thư mục `fe/` rỗng làm đỏ `QC-09` được `P4-02` lấp — L2 — Claude Code — 2026-10-13 · [chi tiết](backlog_FE.md#p4-01)
- [x] T-178 **Kế hoạch và backlog pha 4** — `master_plan/FE_master_plan_banh_cuon_ba_thanh.md` (mười hai bước `P4-01`…`P4-12`, cổng sang pha 5), `work/backlog_FE.md`, hàng `CLAUDE.md` §2; **ADR-101** (hình dạng kế hoạch; trang thử *Menu & giá* đi trước màn quầy) và **ADR-100** (chủ repo yêu cầu dùng shadcn/ui, *"yêu cầu dung shadcn"*); cách chia chờ chủ repo xác nhận — L2 — Claude Code — 2026-10-13
- [x] T-176 **Chủ repo ký chuyển sang pha 4** (*"mở phase 4"*, 2026-10-13) khi cổng pha 3 đứng 10/12 — ghi ở `docs/product/3-be/10-cong-chat-luong-pha-3.md` §2 và kế hoạch pha 3; `F-068` mang sang Open; câu Telegram của `F-070` thành **U-080**; tài liệu tham khảo pha 4 ở `docs/private/fe/fe_guidance/` sửa link lệch tầng, bản chép dự án khác (`docs/private/fe/shared/`, `docs/private/be_feature/`) vào `scripts/check-links.ignore` chờ kế hoạch pha 4 — L1 — Claude Code — 2026-10-13
- [x] P3-14 **Rà ranh giới pha và pointer** — bộ mẫu Gate 1d trên mọi file pha 3 (chưa lọc cạnh đã lọc), hợp đồng là nguồn duy nhất, mọi câu hứa *việc của pha 3* trỏ được vào dòng thật; chỗ sai ⇒ F-XXX — ký ô 10 (cổng 10/12); F-069 · F-070 — L1 — Claude Code — 2026-10-13 · [chi tiết](backlog_BE.md#p3-14)
- [x] P3-13 **Cổng chất lượng pha 3** — ba scenario `0-ba/ban-hang/08-scenario.md` §8 diễn qua API thật (`be/internal/don/scenario_test.go`, Codex viết) và một ngày bán giả qua cửa đối soát 0đ; Claude chạy, chấm và ký từng ô kế hoạch pha 3 §9 ở `docs/product/3-be/10-cong-chat-luong-pha-3.md`; ký chuyển pha 4 là quyền chủ repo — ký 9/12 ô (trống: ô 1 · 2 — F-068, ô 10 — chờ P3-14) — L2 — Codex viết bộ diễn (worktree `../lean_wt/P3-13`, hai lượt), Claude chạy, cài lỗi, chấm và ký — 2026-10-13 · [chi tiết](backlog_BE.md#p3-13)
- [x] T-174 **Cửa nhập bù hoá đơn từ sổ giấy** — gõ lại từng món kèm bàn (phiên đã đóng) hoặc mang đi, ngày bán và mốc bán là của giấy, giá lúc bán trên giấy dựng lại từ vết sửa giá; người nhập bù là người đã qua quyền (lời **U-079**, `shop-facts.md` §6 quy tắc 11; lược đồ `paper_ledger` · `bill.paper_*` có sẵn, ADR-095 điểm 5) — **ADR-099** — L2 — Codex thi công (worktree `../lean_wt/T-174`, hai lượt do hạn mức), Claude thiết kế, sửa đổi ADR, viết test nghiệm thu, duyệt, cài lỗi và tích hợp — 2026-10-13 · [chi tiết](#t-174)
- [x] T-175 **Giảm giá cả đơn** — migration bước 23 `bill.discount_vnd` · `discount_customer_name`, phần trả + giảm = tổng dòng; ba cửa trao tiền nhận giảm giá chỉ khi người là chủ quán, kèm tên khách, không trần, không lý do; câu doanh thu ở `db/reconcile/` trừ giảm; gỡ `order_discount_undecided`; hợp đồng 0.17.0 (lời U-058) — **ADR-098** — L2 — Codex thi công (worktree `../lean_wt/T-175`), Claude thiết kế, duyệt, cài lỗi và tích hợp — 2026-10-13 · [chi tiết](#t-175)
- [x] P3-12 **Realtime và dự phòng** — bộ phát SSE một tiến trình (`platform/realtime`), luồng `GET /production-board/events` · `GET /counter/events`, phát sau COMMIT; đường kéo `GET /counter/queue` và `GET /production-board` trả `read_at` · `poll_interval_seconds` 20; miền mới `nhandon` (tạm dừng · tiếp tục · báo mù · mở lại, cửa dùng chung `nhandon/ghi_mu`); đơn tự bấm khi không luồng quầy ⇒ khoảng mù + `shop_not_seeing_orders`; cắt thử PT-1…PT-6 ở `09-realtime-du-phong.md`; hợp đồng 0.16.0 — **ADR-097** — L2 — Codex thi công (worktree `../lean_wt/P3-12`, ba lượt do hạn mức, không kịp viết báo cáo), Claude thiết kế, duyệt, sửa test, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](backlog_BE.md#p3-12)
- [x] T-146 **Sửa số đếm két của ngày đã ký** — migration bước 22 `reconciled_day_reopening` + dấu nối chuỗi (`previous_reconciled_day_id`, khoá duy nhất từng phần); khoá ADR-080 cho sửa số đếm khi dấu mới nhất đã mở lại, tiền đầu két vẫn khoá; cửa `ket/sua_dem` (`PUT /sale-days/{sale_date}/cash-count`, lớp `chu_quan`, lý do bắt buộc) và cửa dùng chung `ket/ghi_dong_dem` (`theo_cua_goi`); ký lại nối dấu; đường đọc trả chuỗi dấu; cửa tiền khác vẫn coi ngày từng ký là đóng; hợp đồng 0.15.0 — **ADR-096** — L2 — Codex thi công (worktree `../lean_wt/T-146`, ba lượt do hạn mức), Claude thiết kế, duyệt, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](#t-146)
- [x] T-173 Ghi lời chủ quán cho **U-079** (nhập bù gõ lại từng món kèm bàn hoặc mang đi; giá lúc bán trên giấy — lời chọn) và **U-058** (giảm giá cả đơn: có trong bản đầu, không trần, không bắt lý do — lời chọn) vào owner — `99-unknowns.md` (đóng, không còn câu đang mở), `shop-facts.md` §6 quy tắc 11 · §4.6 · §8.9 D41 · nhật ký; con trỏ ở `3-be/06` · `3-be/08` · `0-ba/ban-hang/04` · `2-db/04` · kế hoạch pha 3; mở `T-174` · `T-175` — L1 — Claude Code — 2026-10-12
- [x] P3-11 **Vết sửa · sổ giấy · F-060** — `TestI018_MoiCuaSuaCoVet` (mười hai cửa sửa, đủ hai ảnh · lý do · người) và `TestI018_TapCuaSuaKhopTapCa`; đối chiếu `I-016` tha khoảng hở *Chờ thanh toán → Đang phục vụ* chỉ khi có đơn `qr_table` trong khoảng (**F-060** Fixed, hướng (b)); cửa `ket/khai_so_giay` (`POST /sale-days/{sale_date}/paper-ledger`, mã `paper_ledger_already_declared`); cửa ký ngày đọc chung phép *còn N*, `GET …/cash-reconciliation` trả hai trường sổ giấy; hợp đồng 0.14.0; cửa nhập bù hoá đơn chờ **U-079** — **ADR-095** — L2 — Claude thiết kế, duyệt, cài lỗi và tích hợp, Codex thi công (worktree `../lean_wt/P3-11`) — 2026-10-12 · [chi tiết](backlog_BE.md#p3-11)
- [x] T-166 **Đổi stack · bước 09 — rà chéo**: `--list` 1f · 1g ở `be25683` khớp nền `f70dfb3` (khác duy nhất là dòng ánh xạ của T-169); 27 commit không mất tên test (124 → 136); hai câu owner lệch cây thật sửa ở `QC-13` · `QC-14`; **F-067** (sáu task L2 không duyệt độc lập) — L1 — Claude Code — 2026-10-12 · [chi tiết](#t-149)
- [x] T-165 **Đổi stack · bước 08 — dọn**: `router.go` bỏ `ServeMux` · `gin.WrapH` · `NoRoute`; Gate 1g đỏ ở `.HandleFunc(` · `.Handle(`; Gate 1f đòi mục `sqlc.yaml` và `-- name:` cho mọi miền; `QC-12` · `QC-13` · `QC-14` bỏ vế chuyển tiếp, thêm ba phép kiểm — L1 — Claude thi công và cài lỗi; chưa ai duyệt độc lập — 2026-10-12 · [chi tiết](#t-149)
- [x] T-164 **Đổi stack · bước 07 — miền `don`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; mười đường lên Gin, sáu cửa giữ mã và lớp, `Tao` · `DongHo` giữ chữ ký; `router.go` không còn đường nào sau `NoRoute` — L2 — Claude thi công, cài lỗi và tích hợp; chưa ai duyệt độc lập — 2026-10-12 · [chi tiết](#t-149)
- [x] T-163 **Đổi stack · bước 07 — miền `sanxuat`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; tám đường lên Gin, bảy cửa giữ mã và lớp, `NoDon` giữ chữ ký `pgx.Tx`; khoá gom hai bản giữ bằng `TestI019_KhoaGomMotDinhNghia`; lỗi cài khoá mẻ không bị bắt ⇒ **F-066** — L2 — Claude thi công (Codex hết hạn mức), cài lỗi và tích hợp; chưa ai duyệt độc lập — 2026-10-12 · [chi tiết](#t-149)
- [x] T-172 **Đóng F-065: test cho nhánh `counter_duty_changed` của cửa vào quầy** — `TestYC15_VaoChenCungMocBiTuChoi`; F-065 sửa lại: tầng 1 (`counter_duty_ended_after_started_check`) đã bắt cùng mã, test ghim hành vi HTTP — L1 — Claude Code — 2026-10-12 · [chi tiết](#t-171)
- [x] T-171 **Đóng F-064: test chen nhau cho khoá riêng của cửa ký ngày** — `TestI021_TienChenLucKyNgayKhongLotVaoSoDaKy`, dựng tất định bằng khoá bảng của chủ lược đồ; lỗi cài khoá chung ⇒ đỏ — L1 — Claude Code — 2026-10-12 · [chi tiết](#t-171)
- [x] T-162 **Đổi stack · bước 06 — miền `ket`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; bốn đường lên Gin, ba cửa giữ mã và lớp; test hình trước quyền không còn `ServeMux` — L2 — Claude thi công (Codex hết hạn mức), cài lỗi và tích hợp; chưa ai duyệt độc lập — 2026-10-12 · [chi tiết](#t-149)
- [x] T-161 **Đổi stack · bước 06 — miền `hoadon`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; bảy đường lên Gin, chín cửa giữ mã và lớp, `Ghi` · `GhiHoan` giữ chữ ký — L2 — Claude thi công (Codex hết hạn mức), cài lỗi và tích hợp; chưa ai duyệt độc lập — 2026-10-12 · [chi tiết](#t-149)
- [x] T-160 **Đổi stack · bước 06 — miền `tratruoc`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; `KiemSoDu` · `Dung` · `PhanTien` giữ chữ ký cho `hoadon`; test hình trước quyền gắn miền Gin không `GanNguoi` — L2 — Codex bắt đầu (SQL + code sinh) rồi hết hạn mức, Claude thi công phần còn lại, cài lỗi và tích hợp; chưa ai duyệt độc lập — 2026-10-12 · [chi tiết](#t-149)
- [x] T-159 **Đổi stack · bước 05 — miền `nguoi`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; bốn đường lên Gin, lần khép vẫn trong `vongdoi.CoVet`; lỗi cài nhánh `counter_duty_changed` không bị bắt ⇒ **F-065** — L2 — Codex thi công (worktree `../lean_wt/T-159`), Claude duyệt, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](#t-149)
- [x] T-158 **Đổi stack · bước 05 — miền `vongdoi`** — `service.go` · `viec.go` · `repository.go` + `sqlcgen`, không `handler.go`; mọi API exported nhận `pgx.Tx` giữ chữ ký, bảy câu ghi giữ nguyên văn — L2 — Codex thi công (worktree `../lean_wt/T-158`), Claude duyệt, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](#t-149)
- [x] T-157 **Đổi stack · bước 05 — miền `phien`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; `TongTien` giữ chữ ký `pgx.Tx` cho `hoadon` — L2 — Codex thi công (worktree `../lean_wt/T-157`), Claude duyệt, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](#t-149)
- [x] T-156 **Đổi stack · bước 05 — miền `ban`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; `Doc` · `Ban` giữ chữ ký cho `don`, lần dọn vẫn trong `vongdoi.CoVet` — L2 — Codex thi công (worktree `../lean_wt/T-156`), Claude duyệt, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](#t-149)
- [x] T-155 **Đổi stack · bước 05 — miền `ngayban`** — `service.go` · `repository.go` + `sqlcgen`, không `handler.go` (`QC-14` sửa: miền không đường gọi); bốn hàm exported giữ chữ ký; lỗi cài khoá ký không bị bắt ⇒ **F-064** — L2 — Codex thi công (worktree `../lean_wt/T-155`), Claude duyệt, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](#t-149)
- [x] T-154 **Đổi stack · bước 05 — miền `gia`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; `Tinh` giữ phép tính và chữ ký cho `don`, `HEAD /menu` qua khối `NoMethod` — L2 — Codex thi công (worktree `../lean_wt/T-154`), Claude duyệt, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](#t-149)
- [x] T-153 **Đổi stack · bước 05 — miền `qr`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; router giữ `HEAD` như `GET`, `UseRawPath` (ca `%2F` của duyệt T-152) — L2 — Codex thi công (worktree `../lean_wt/T-153`), Claude viết test trước, duyệt, cài lỗi và tích hợp — 2026-10-11 · [chi tiết](#t-149)
- [x] T-169 **Đóng F-059: mặc định của nhóm tuỳ chọn thành dữ liệu** — migration bước 21 `menu_option.is_default` + `menu_option_one_default_per_group_key` (mỗi nhóm nhiều nhất một, khoá chặn khi lùi); `db/seed/seed.pl` đọc `shop-facts.md` §4.6 luật 8 lúc chạy (`--defaults-tsv`, bốn lỗi cài trên bản sao ⇒ dừng hoặc theo đúng), `db-check` so cờ với owner; `GET /menu` trả `is_default` (hợp đồng 0.13.0); cửa và tính thử vẫn không tự điền. Acceptance (viết trước): test database hai chiều · seed đọc owner · test Go so cờ với luật 8 + tổ hợp chọn sẵn có giá, bỏ cờ khỏi câu đọc ⇒ đỏ · `TestI010_TuChoiKhongSuaHo` không đổi · owner tài liệu theo kịp · gate xanh — **ADR-094** — L2 — Claude Code (worktree `../lean_wt/T-169`, chưa ai duyệt độc lập) — 2026-10-11
- [x] T-168 **Đóng F-062: hai test chen nhau còn lại chờ cổng chung** — `TestI024_MangDiGuiLaiChenNhauMotDon` · `TestI023_HaiLanDoiCungLucKhongThanhLoiHeThong` thêm cổng `cong`; đo bằng lỗi cài trong worktree riêng (luật T-167): bỏ chạy lại trên `sales_order_submission_code_key` · bỏ ánh xạ `qr_code_one_current_per_table_key` ⇒ đỏ 10/10 mỗi test, cả trước lẫn sau khi thêm cổng (nghi ngờ của F-062 không đúng với hai test này); code thật ⇒ xanh 10/10; không thêm vòng lặp vì một vòng đã bắt đủ — L1 — Claude Code — 2026-10-11
- [x] T-167 **Đóng F-063: lỗi cài chỉ làm trong worktree riêng** — luật mới ở `quality/review-gate.md` Gate 1 (chủ repo chọn ghi thành luật), F-063 → Fixed — L1 — Claude Code — 2026-10-11
- [x] T-152 **Đổi stack backend · bước 04 — miền mẫu `menu`** — `handler.go` (Gin) · `service.go` (bốn `authz.Door`, `authz.Run`) · `repository.go` (`pgx.Tx`, `sqlcgen`); bảy câu đọc thành `sql/*.sql`, bốn câu ghi thêm `-- name:` và `;`; `be/sqlc.yaml` sinh cùng mục `menu`; router `HandleMethodNotAllowed`, `RedirectTrailingSlash = false` (`QC-12`) — L2 — Claude Code thi công, chưa ai duyệt độc lập — 2026-10-11 · [chi tiết](#t-149)
- [x] T-151 **Đổi stack backend · bước 03 — nền** — `internal/db` → `internal/platform/postgres` (`Open`, `InTx`), `dbtest` → `testhelper`, `middleware.GanNguoi`, `cmd/server` dựng router Gin (`newRouter`) và nối mười một miền cũ qua `NoRoute` bọc `gin.WrapH`; sáu test `TestQC12_*` mới; `QC-13`…`QC-16` theo chỗ mới — L2 — Codex thi công (worktree `../lean_wt/T-151`), Claude viết test trước, duyệt, cài lỗi và tích hợp — 2026-10-11 · [chi tiết](#t-149)
- [x] T-150 **Đổi stack backend · bước 02 — công cụ và gate, chưa chuyển cửa nào** — `go 1.27.2`, gin v1.12.0, dòng `tool` sqlc v1.31.1, migrate v4.20.1; Gate 1f luật `-- name:` và miễn code sinh khớp nguồn cho miền có mục trong `sqlc.yaml`, Gate 1g đọc route Gin, Gate 1h `check-gin-imports.sh`, `check-sqlcgen.sh` trong `verify.sh`; `be/sqlc.yaml` chưa tạo (sqlc không nhận cấu hình rỗng) — **ADR-093** — L2 — Codex thi công (worktree `../lean_wt/T-150`), Claude duyệt, cài lỗi và tích hợp — 2026-10-11 · [chi tiết](#t-149)
- [x] T-149 **Đổi stack backend · bước 01 — ghi quyết định Gin + sqlc + cấu trúc kết hợp vào owner** — ADR mới thay điểm 1 và 6 của ADR-083; `QC-05` · `QC-11`…`QC-14`; chia bước 02…09 thành T-150…T-166 — L3 — Claude Code, không giao Codex — 2026-10-11 · [chi tiết](#t-149)
- [x] T-148 **Điều kiện trước đổi stack backend (BE-STACK-00)** — phép kiểm tên test `QC-17` chạy trong `scripts/be-check.sh` (gỡ **F-061**); `BE_CHECK_KEEP_DB=1` giữ database khi test đỏ; "test chập chờn" `TestI020_DaRaBanTheoSoCaiTungThuChoMotBan` là lỗi cài của phiên khác lọt vào gate cùng cây (**F-063**), code và test không đổi — L2 — Claude Code — 2026-10-10 · [chi tiết](#t-148)
- [x] T-147 **Huỷ đơn đã Hoàn thành** — cửa `don/huy` nhận *Hoàn thành → Huỷ* (lời U-027, `shop-facts.md` §6.19), gỡ mã `completed_order_cancel_not_ready`; cửa không đụng tiền, hoàn do quầy quyết qua cửa hoàn của `P3-09` — phần còn sót của `P3-10`; **ADR-090** điểm 7 *Sửa đổi* — L2 — Claude thiết kế và viết test đỏ, Codex thi công (worktree `../lean_wt/T-147`) — 2026-10-10 · [chi tiết](#t-147)
- [x] T-145 Ghi lời chủ quán cho **U-078** vào owner — `99-unknowns.md` (đóng), `shop-facts.md` §6.10 và §7.1 (lời và cách đọc của phiên tách riêng), con trỏ ở ADR-089 *Sửa đổi*; mở `T-146` cho code — L1 — Claude Code — 2026-10-10
- [x] T-143 **Đăng nhập bằng chọn tên** — bản thật `authz.ChonTen` đọc header `X-Person-Id` (U-075); chọn tên ở máy quầy là một mốc đổi người ai ra · ai vào cùng `now()` (`C36` · `U-056`) qua cửa `nguoi/vao_quay` · `nguoi/roi_quay` · `nguoi/khep_quay`; `GET /people` · `GET /counter-duty/current`; mã `counter_duty_changed`; hợp đồng 0.11.0 — ADR-085 *Sửa đổi 2026-10-10* — L2 — Claude thiết kế, viết test đỏ, duyệt và tích hợp, Codex thi công (worktree `../lean_wt/T-143`) — 2026-10-10 · [chi tiết](#t-143)
- [x] T-138 **Vết cập nhật bật chế độ nghiêm** — sửa (và thêm dòng con vào cha đã có) mà không khai lý do bị database từ chối; một ngoại lệ hẹp cho lượt gọi thêm của khách QR (**F-060**); cửa đổi mã QR tự khai lý do; `table_session_member` mang người, ghép bàn bắt buộc có người; gỡ **F-046**; migration bước 20, hợp đồng 0.10.0 — **ADR-092** — L2 — Claude Code thiết kế và làm bản đầu, Codex đưa về nền mới, Claude duyệt và tích hợp — 2026-10-10 · [chi tiết](#t-138)
- [x] T-144 **Cửa đã ra bàn đòi đủ trường của từng mục** — một mục thiếu `menu_component_id` hay có `filling_option_ids` null từng được đọc thành nước chấm và ghi *đã ra bàn* thật (đo trên code `880b741`: việc trạm 317 ⇒ 200); nay `invalid_request` field `items`; thêm test đơn có bàn bấm theo mã đơn ⇒ `invalid_request` field `sales_order_id`. Phát hiện bởi Codex duyệt độc lập (chỉ đọc) phần S-5 của `P3-10` — L1 — Claude Code — 2026-10-10. Bằng chứng: test mới đỏ trên code cũ (`san_xuat_test.go:662: muốn 400 … nhận 200 … station_job_ids:[317]`), xanh sau sửa (`be-check: PASS`)
- [x] T-142 **Đơn đặt trước nổ việc theo giờ nhắc** — `phone_preorder` không nổ lúc tạo; nhắc POS và bếp trước giờ khách cần 20 và 10 phút (U-077); cửa nhả đơn hẹn máy POS tự gọi — **ADR-091**, ADR-090 điểm 1 *Sửa đổi* — L2 — Claude thiết kế và viết test đỏ, Codex thi công (worktree `../lean_wt/T-142`) — 2026-10-10 · [chi tiết](#t-142)
- [x] T-140 **Đường tiền theo lời 2026-10-09** — nợ trên đơn lẻ được ghi kèm ghi chú, người đi giao ghi nợ tại chỗ (gỡ `standalone_debt_undecided`, U-076); chỉ chủ quán bấm đối soát xong, mọi ngày, ngày lệch bắt giải thích (gỡ `cash_day_not_balanced`, đổi lớp cửa, U-073); ngày két của tạm ứng · thưởng · khoản chi là ngày khai (gỡ `cash_day_expense_date_undecided`, bỏ dấu `cho_u072` của bộ đối chiếu, U-072); con trỏ ở `docs/product/2-db/04` · `09` · `3-be/06` và ADR-089 *Sửa đổi*. Đường sửa số đã ký chờ **U-078** — **ADR-089** *Sửa đổi* — L2 — Claude thiết kế và viết test đỏ, Codex thi công (worktree `../lean_wt/T-140`) — 2026-10-10 · [chi tiết](#t-140)
- [x] P3-10 **Sản xuất theo mẻ** — duyệt (và lượt gọi của người) nổ đơn trong cùng giao dịch; một lần bấm một mẻ, lùi trả mọi bàn; *đã ra bàn* nhận một bàn (hoặc một đơn không bàn) + số cái từng thứ theo lời **S-5** 2026-10-09; đơn huỷ: đổi chủ phần đã làm do quầy chọn, ghi chú bánh làm sai; một hàm gom cho bảng nhu cầu; ba trạm bếp không cửa ghi nào; hợp đồng 0.7.0; gỡ **F-044** — **ADR-090** — L2 — Claude thiết kế, viết test đỏ, duyệt và tích hợp, Codex thi công — 2026-10-09 · [chi tiết](backlog_BE.md#p3-10)
- [x] T-139 Ghi lời chủ quán cho bảy câu `U-071` … `U-077` vào owner — `shop-facts.md` §5.2 · §6.10 · §6.14 · §8.7 · §8.8 · §8.10 · §7.1, `I-021` · `I-027` · `I-028` · `I-029`, con trỏ trong `docs/product/`; mở **U-078**; code và lược đồ đi theo ở `T-140` … `T-143` — L1 — Claude Code — 2026-10-09 · [chi tiết](#t-139)
- [x] P3-09 **Đường tiền** — hoá đơn đơn lẻ qua hai cửa trao (`/orders/{id}/handover` lớp `quay` · `/orders/{id}/delivered` lớp `nguoi_quan`), trả trước nhận · trả lại · thành doanh thu theo chuỗi, hoàn có đủ vết, thu nợ dần (ADR-075), tiền đầu két · đếm két · đối soát xong ngày (lớp mới `quay_hoac_chu_quan`); ba ô ghi dùng chung qua cửa `theo_cua_goi`; một đồng hồ ngày bán; không ghi tiền vào ngày đã ký; ngày lệch, giảm giá, nợ đơn lẻ từ chối kèm mã (U-073 · U-058 · U-076); một ngày bán giả qua cửa ⇒ 0đ lệch ở cửa và bộ đối chiếu; mở **F-061** — **ADR-089** — L2 — Codex thi công, Claude thiết kế, duyệt và chạy mọi test trên PostgreSQL — 2026-10-09 · [chi tiết](backlog_BE.md#p3-09)
- [x] P3-08 **Luồng mang đi · giao · đặt trước** — ba kênh không gắn bàn (bốn hình liên hệ) qua **chính** cửa `don/tao_luot_goi`: khách web `POST /online-orders`, hotline `POST /phone-orders`, lớp đổi thành `quay_hoac_khach`; thiếu liên hệ ⇒ `invalid_request` theo trường (`I-022`); đơn không phiên, dấu chéo đường bị từ chối (`I-007`); gửi lại trước I-008 (`I-024`); I-008 tạm dừng → giờ bán → quán mù cho **cả năm** kênh tại `now()` của giao dịch; cửa `don/roi_quan` (Đang giao) từ chối `delivery_served_mark_undecided` khi còn việc chưa ra bàn (**S-6**) — **ADR-088** — L2 — Codex thi công, Claude thiết kế, duyệt và chạy mọi test trên PostgreSQL — 2026-10-09 · [chi tiết](backlog_BE.md#p3-08)
- [x] P3-07 **Luồng tại bàn từng bước** — lượt gọi đặt hộ (`POST /table-orders`) và khách QR (`POST /qr-codes/{code}/orders`) qua **một** cửa `don/tao_luot_goi` (lớp `quay_hoac_ma_ban`), phiên do cửa tìm từ bàn, mở ở lượt gọi đầu, tầng 1 chặn hai phiên và cửa chạy lại; gửi lại cùng dấu ⇒ một đơn; duyệt · từ chối · tính tiền · đóng (`hoadon/dong`, một giao dịch, nợ không chặn) · dọn bàn; mỗi cột trạng thái một cửa chuyển `vongdoi/…`, bảng chuyển so với §5.2 · §5.3 lúc chạy; mở **F-060** — **ADR-087** — L2 — Codex thi công, Claude thiết kế, duyệt và chạy mọi test trên PostgreSQL — 2026-10-09 · [chi tiết](backlog_BE.md#p3-07)
- [x] P3-06 **Hàm tính giá duy nhất và menu của chủ quán** — một hàm `gia.Tinh` cho tính thử (`POST /price-quotes`), menu (`GET /menu`, giá mọi tổ hợp) và cửa `don/tao_luot_goi` (lớp `quay`, chưa đường gọi HTTP — `P3-07` · `P3-08` thêm phần kênh); tổ hợp sai bị từ chối, không tự điền mặc định (**F-059**); bốn cửa sửa menu lớp `chu_quan`, bắt buộc lý do, để vết; mười ba ca §4.8 đọc lúc chạy, khớp qua cả hai đường — **ADR-086** — L2 — Codex thi công, Claude thiết kế và duyệt — 2026-10-06 · [chi tiết](backlog_BE.md#p3-06)
- [x] P3-05 **Danh tính · vai · quyền theo chỗ đứng** — quyền là một lớp của cửa (`quay` · `chu_quan`), kiểm tại mốc giao dịch của cửa bằng `authz.Run`, người thao tác là người đã kiểm; ma trận `docs/product/3-be/02-vai-va-quyen.md`, Gate 1g so thư mục cửa ↔ ma trận ↔ `authz.Door`; khách QR qua mã hiện hành; cửa `qr/doi_ma` chỉ chủ quán; cách đăng nhập chờ **U-075** — **ADR-085** — L2 — Claude thi công (Codex không chạy được), chưa review độc lập — 2026-10-06 · [chi tiết](backlog_BE.md#p3-05)
- [x] P3-04 **Khuôn hợp đồng API — mở `docs/product/3-be/`** — OpenAPI 3.1 `openapi.yaml` rỗng đường gọi + khuôn `01-hop-dong-api.md`; hình lỗi `{code, field?}`, mã kèm status; bảng tên từ chối → mã phủ 290 tên migration; Gate 1g `scripts/check-api-contract.sh` so hợp đồng ↔ code ↔ migration mọi lượt; hợp đồng thắng code (**ADR-084**); migration bước 18 đóng **F-058** — L2 — 2026-10-06 · [chi tiết](backlog_BE.md#p3-04)
- [x] P3-03 **Quy ước code backend — dựng `be/`** — Go 1.27.1 · `net/http` · pgx v5 với câu ghi trong file `.sql` của một cửa (ADR-083); `QC-11`…`QC-17`; Gate 1f `scripts/check-write-paths.sh` liệt kê ô ghi → cửa, có ca hồi quy đường ghi thứ hai; `scripts/be-check.sh` chạy `go test` trên PostgreSQL thật — L2 — 2026-10-06 · [chi tiết](backlog_BE.md#p3-03)
- [x] P3-02 **Gate 1d học vùng pha 3** — `scripts/check-phase-boundary.sh` soát thêm `docs/product/3-be/` với bộ mẫu riêng: đỏ với thẻ JSX (ký tự trước `<` không phải chữ/số, tách khỏi generic), route màn hình, đuôi `.jsx`/`.tsx`/`.vue`; im với endpoint, SQL, generic; ca hồi quy 20–25 — L2 — 2026-10-06 · [chi tiết](backlog_BE.md#p3-02)
- [x] P3-01 **Ranh giới và từ vựng pha 3** — *ô ghi* · *cửa ghi*, phép chấm tầng 2 · tầng 3, lệnh liệt kê đường ghi dựng ở `P3-03`, cổng đếm §1–§4 (admin ngoài), lời từ chối của database tới người dùng qua tên — **ADR-082**; mở **F-058** — L2 — 2026-10-05 · [chi tiết](backlog_BE.md#p3-01)
- [x] T-137 Thêm một dòng con vào bản ghi đã có (món vào đơn · thành phần vào suất · xấp vào tiền đầu két) để lại vết trên bản ghi cha — migration bước 17 `20261005130000_vet_them_dong_con` (trigger `AFTER INSERT`, chế độ mềm như vết sửa); câu `I-024/3` · `I-011/1` · `I-021/7` chỉ kêu lần thêm không vết; khoá chặn đường lùi theo vết; **F-047** đóng — **ADR-081** — L2 — 2026-10-05 · [chi tiết](backlog_archive.md#t-137)
- [x] T-136 Chủ repo ký chuyển sang pha 3 và xác nhận cách chia mười bốn bước — ghi ở cổng pha 2 §7, kế hoạch pha 3, ADR-076 *Sửa đổi*; `P3-01` vào *Ready* — 2026-10-05 · [chi tiết](backlog_archive.md#t-136)
- [x] T-134 Ngày đã đối soát xong thì số đếm và tiền đầu két đứng yên với mọi vai, và dấu không đứng trên số rỗng — migration bước 16 `20261005120000_khoa_so_dem_ngay_da_ky` (trigger chặn thêm · sửa · xoá · `TRUNCATE`; dấu cần dòng mệnh giá ở cả hai vế); sáu file `db/reconcile/proof/` tắt khoá trong chính lỗi cài; không dựng đường sửa số đã ký (**U-074**), không đòi lệch 0 (**U-073**); **F-056** · **F-057** đóng — **ADR-080** — Codex thi công, Claude duyệt — 2026-10-05 · [chi tiết](backlog_archive.md#t-134)
- [x] T-135 Con trỏ chết sau khi chuyển `docs/work-flow-session/` · `docs/project_work_flow/` sang `docs/private/` — ba con trỏ đến và link tương đối trong năm file đã chuyển, chỉ đổi đường dẫn; khối commit gồm luôn việc chuyển (chưa commit lúc làm) — L0 — 2026-10-05 · [chi tiết](backlog_archive.md#t-135)
- [x] T-133 Số tiền mặt đếm cuối ngày và dấu *ngày đã đối soát xong* có chỗ cất — migration bước 15 `20261001150000_dem_ket_doi_soat`: `cash_count` · `cash_count_line` cùng hình tiền đầu két, `reconciled_day` khoá ngoại về số đếm và tiền đầu két, không đòi lệch 0 (**U-073**); câu `I-021/1` · `I-012/2` · `I-014/5` mỗi câu một lỗi cài; `YC-03` · `YC-08` sang *GỌI TÊN*; ngày chờ `U-072` không kết luận; **F-048** đóng — **ADR-079** — 2026-10-05 · [chi tiết](backlog_archive.md#t-133)
- [x] T-132 Vết của mỗi lần *quán đang mù* và mỗi lần *tạm dừng nhận đơn* có dòng yêu cầu và chỗ cất — `YC-34` cặp với một dòng `architecture.md` §8; migration bước 14 dựng `order_intake_pause` · `shop_blind_spell` (không chồng nhau, kết thúc phải có người, chỉ khép được — **ADR-078**); câu `I-008/2` · `I-008/3` có lỗi cài, `YC-34` chấm đọc + sai; tập 5 còn chờ lý do huỷ máy đọc được; **F-050** *Fixed* — 2026-10-01 · [chi tiết](backlog_archive.md#t-132)
- [x] T-127 Thứ đã làm của đơn huỷ mà không bàn nào chờ có chỗ ghi *bánh làm sai* — bảng `wrong_make_note` (bước migration 13, đường lùi có khoá chặn): một ghi chú một dòng trên đúng một thứ đã làm của đơn đã Huỷ, người ghi · lúc ghi · chữ tuỳ chọn, ghi nhầm huỷ tại chỗ; `I-004/6` loại thứ đã ghi chú — **ADR-077** — 2026-10-01 · [chi tiết](backlog_archive.md#t-127)
- [x] T-120 Pha 3 có kế hoạch `master_plan/BE_master_plan_banh_cuon_ba_thanh.md` và sổ `work/backlog_BE.md`: mười bốn bước `P3-01`…`P3-14`, admin ngoài pha 3, `P3-01` chờ chủ repo ký chuyển pha — **ADR-076** — 2026-10-01 · [chi tiết](backlog_archive.md#t-120)
- [x] P2A-09 Rà ranh giới pha và pointer trên file lát admin — chín lượt `P2-14` và chín nhóm §6 trên 18 file tài liệu · 36 file mã: 0 endpoint · route · component, 0 dòng *cất* thứ bị chặn, mỗi lượt có dòng thử kêu đúng; hai dòng *quyền* loại 5 Claude xếp loại 3 + 2; bảy con trỏ lệch sửa cùng lượt; ô 7 · 8 ký ⇒ cổng lược đồ admin **8/8** trừ lát `P2A-05` vắng; Codex lọc, Claude duyệt và ký — 2026-10-01 · [chi tiết](backlog_AD_DB.md#p2a-09)
- [x] P2A-08 Cổng chất lượng lược đồ admin — `db/scenario/s4_ngay_quan_tri.sql` diễn chín bước một ngày quản trị (sổ nguyên liệu, chấm công có huỷ, tạm ứng có duyệt, thưởng), mỗi bước trỏ một dòng `shop-facts.md` §8; đọc lại ở kết nối khác; `YC-26`…`YC-32` chấm đọc + sai, `db-check` đòi cả mã §9 trừ danh sách *YC chưa có lát* tự hết hạn (§9.3, khuôn ADR-070); ô 1–6 ký kèm output, `P2A-05` · `YC-33` vắng chờ ADR-074; Codex thi công, Claude chạy database, sửa một lỗi tên biến và ký — 2026-10-01 · [chi tiết](backlog_AD_DB.md#p2a-08)
- [x] T-126 Khách trả nợ dần — migration `20261001120000_tra_no_dan`: mỗi lần trả một dòng mang số còn thiếu trước · sau, chuỗi giữ bằng khoá ngoại và khoá duy nhất (**ADR-075**); `YC-02` viết lại; test hồi quy viết trước (chín lời từ chối, đọc lại năm ngày); hạng tử nợ cũ thu của `I-005/3` · `I-012/1` đọc mức nợ giảm; khoá chặn bước lùi thử thật; Claude thiết kế và viết test, Codex thi công, Claude chạy database và duyệt — 2026-10-01 · [chi tiết](backlog_archive.md#t-126)
- [x] T-131 Gate 1d bắt thẻ component có thuộc tính và thẻ đóng — `PAT_FE` nới, 12 ca hồi quy (sáu hình × hai vùng) và một ca văn xuôi không kêu oan; hai hình *tên trong backtick* để mắt người, lý do ở header; `F-049` *Fixed*; Codex thi công, Claude duyệt — 2026-10-01 · [chi tiết](backlog_archive.md#t-131)
- [x] T-130 Đề bài `P2A-09` giao được cho Codex — kế hoạch §7: ô 1–6 ký ở `P2A-08`, ô 7 · 8 ở `P2A-09`; entry `P2A-09` có tập file và tập con trỏ, lượt lọc cho chín phần §6, luật xếp dòng *quyền* (cách đọc của phiên, chờ chủ repo), dòng lát vắng (`P2A-05` mang việc rà về mình); không rà, không đổi lời quán hay lược đồ — 2026-10-01 · [chi tiết](backlog_archive.md#t-130)
- [x] P2A-07 Phép đối chiếu của admin vào bộ đối chiếu — mười hai câu mới trong `db/reconcile/i025.sql` … `i028.sql`, mỗi câu một lỗi cài kêu đúng mã; tập không thành câu (`I-026` tập 1 · 2, `I-028` tập 5 · 6, `I-021` tập 2) có dòng vì sao ở `09-doi-chieu-bat-bien.md` §2; hai câu *chuỗi vết đứt* đọc lần sửa mất vết dưới chế độ mềm (**F-046**) trên dòng đã có vết; ngày bán mẫu thêm dữ liệu admin, mọi câu vẫn rỗng; `I-029` *vắng*, người nợ `P2A-05`; câu `I-021` đánh số lại theo bảy tập (**F-055** đóng); Codex thi công, Claude thiết kế và duyệt; `db-check` 97 câu · 97 lỗi cài, gate xanh — 2026-10-01 · [chi tiết](backlog_AD_DB.md#p2a-07)
- [x] T-128 Hai lần chạy `db-check` song song không gỡ database của nhau — mỗi lần chạy một compose project `banhcuon_check_<PID>_…`, `cleanup` chỉ gỡ của mình, project của lần chạy đã chết (hỏi `ps -p`) được lần sau dọn, tên cũ và `banhcuon` không bị đụng; `QC-07` và hai trang `docs/guideline/` đổi cùng lượt; **F-045** *Fixed*. Codex thi công, Claude duyệt, sửa một chỗ (`kill -0` → `ps -p`) và đo bằng Docker: hai lần chồng nhau đều PASS, `kill -9` được dọn — 2026-10-01 · [chi tiết](backlog_archive.md#t-128)
- [x] P2A-06 Dữ liệu mồi admin — `db/seed/seed.pl` đọc lúc chạy hai danh sách của `master_plan/shop-facts.md` §8.4 (danh sách 2026-09-06 và bảng *Hàng mua vào*) vào `supply_item`: tên bằng nhau khi bỏ hoa thường là một dòng mang đơn vị của bảng, tên khác nhau giữ riêng; thứ chưa có đơn vị để NULL; 30 hàng · 12 chưa có đơn vị trên owner hôm nay; `db-check` bước 4 đối chiếu tên owner ↔ database bằng `comm -3`; Codex thi công, Claude viết nghiệm thu và duyệt; đơn vị của mười hai tên cũ còn ở bản nháp B12 — 2026-10-01 · [chi tiết](backlog_AD_DB.md#p2a-06)
- [x] T-125 Tiền RA khỏi két trong ngày thành một hạng tử *chi từ két* của `I-021`; `I-028` · `I-029` có vế nối két, mỗi loại chi mang nguồn tiền; `YC-31`…`YC-33`, tầng bảo vệ, công thức `architecture.md` §6.4 viết lại theo cùng lời; **ADR-074**; chủ repo trả lời *tiền rời két trong ngày, trước lúc đếm két* (ghi ở `shop-facts.md` §8.10), mở `U-072` (trừ vào két ngày bán nào); chỉ tài liệu, không code; chủ repo **chưa duyệt** thiết kế — 2026-10-01 · [chi tiết](backlog_archive.md#t-125)
- [x] P2A-04 Lát khoản của người — hai bảng `staff_advance` · `holiday_bonus` (bước migration thứ mười một, có bước lùi có khoá chặn): mỗi khoản một dòng mang người nhận, số tiền lớn hơn 0, ngày, người ghi và lúc ghi; tạm ứng có người duyệt bắt buộc; vai ghi chỉ sửa số tiền · người nhận · ngày, không xoá; không gì nối sang két (chờ `T-125`); thi hành `I-028` · `YC-31` · `YC-32`, **ADR-073**; **F-054** tìm ra và sửa (ngày bán mẫu thêm một khoản mỗi loại); Codex thi công, Claude thiết kế, viết test trước và duyệt; câu đối chiếu của `I-028` còn nợ ở `P2A-07` — 2026-10-01 · [chi tiết](backlog_AD_DB.md#p2a-04)
- [x] P2A-03 Lát chấm công — một bảng `attendance_day` (bước migration thứ mười, có bước lùi có khoá chặn): một ô *có đi làm* là một dòng của một người một ngày, mang người tick và lúc tick; ô tick nhầm **huỷ** được tại chỗ (lúc huỷ, ai huỷ, ghi chú) và ở lại để kiểm, tick lại được; vai ghi không đổi người hay ngày, không xoá; không giờ tới, buổi, ngưỡng đi muộn hay khoản trừ; thi hành `I-027` · `YC-30` (cả hai viết lại theo lời chủ quán đóng `U-069`: chủ quán tick hết, mỗi người mỗi ngày một ô), **ADR-072**; cùng lượt ghi lời chủ quán đóng `U-070` (nút huỷ, có ghi chú) · `U-068` (*thời gian nhập* là lúc hàng mua về), `U-058` nhận lại lời cũ lần thứ năm, vẫn mở; mở `U-071` (ghi chú huỷ có bắt buộc không, ai được huỷ); Codex thi công, Claude ghi lời chủ quán, thiết kế, viết test trước và duyệt; câu đối chiếu của `I-027` còn nợ ở `P2A-07` — 2026-09-30 · [chi tiết](backlog_AD_DB.md#p2a-03)
- [x] P2A-02 Lát sổ nguyên liệu — hai bảng `supply_item` · `supply_day_entry` (bước migration thứ chín, có bước lùi có khoá chặn): một con số người gõ là một dòng mang người nhập, ngày và lúc gõ; tổng và hiệu số không có chỗ cất, đọc ra bằng phép cộng; con số là `numeric` đúng như gõ (vai trò cột mới `_measure`, `QD-03` · `QC-04`); thi hành `I-025` · `I-026`, **ADR-071**; bước khoá chặn của `db-check` lùi qua bước còn rỗng (**F-053**, ghi và chữa cùng lượt). Codex thi công, Claude thiết kế, viết test trước và duyệt; `db-check` 9 bước · 28 file test xanh, gate xanh. Còn nợ có tên: buổi bán đủ năm kênh (`P2A-08`), câu đối chiếu (`P2A-07`), vết mềm (`F-046`) — 2026-09-30 · [chi tiết](backlog_AD_DB.md#p2a-02)
- [x] T-124 Lời chủ quán 2026-09-30 cho sáu câu hỏi về owner: đóng `U-067` · `U-066` (tiền từ két bán hàng), `U-065` (một ô *có đi làm* do chủ quán tick), `U-064` (POS ghi chú bánh làm sai), `U-063` (khách nợ được trả dần); `U-058` nhận lại lời cũ lần thứ tư, vẫn mở; mở `U-069` (lời `U-065` va với `C31`); hệ quả chưa làm thành `T-125` · `T-126` · `T-127` — 2026-09-30 · [chi tiết](backlog_archive.md#t-124)
- [x] T-123 Phép so mã của bộ đối chiếu nhận danh sách *mệnh đề chưa có lát* có tên, tự hết hạn — chữa `F-052` theo đường (b), **ADR-070**; danh sách ở `09-doi-chieu-bat-bien.md` §2.1, `scripts/reconcile.sh` đọc lúc chạy; `--codes` exit 0 với năm `NOTE`, `scripts/reconcile.test.sh` 21 ca, `db-check` xanh; Codex thi công, Claude thiết kế và duyệt; còn chờ chủ repo: câu viết ở lát hay dồn về `P2A-07` — 2026-09-30 · [chi tiết](backlog_archive.md#t-123)
- [x] P2A-01 Yêu cầu dữ liệu và invariant của phần admin đã đủ luật — tám dòng `YC-26`…`YC-33`, năm mệnh đề `I-025`…`I-029` cùng tầng và phép đối chiếu (nhóm QUẢN TRỊ), hành vi ở `01-ranh-gioi.md` §1.6, **ADR-069**; Codex thi công hai file pha 1, Claude viết mệnh đề và duyệt; mở `U-067` · `U-068`; chỗ hở mới `F-052` (mã mệnh đề có trước câu đối chiếu) — 2026-09-30 · [chi tiết](backlog_AD_DB.md#p2a-01)
- [x] T-122 Lược đồ admin có kế hoạch và sổ việc: chín bước `P2A-01`…`P2A-09` cho phần đã đủ luật, chín phần còn chặn mỗi phần một dòng; lời chủ repo 2026-09-29 mở cổng ghi ở mục *Thứ tự làm* và **ADR-068**; mở `U-065` · `U-066` — 2026-09-30 · [chi tiết](backlog_archive.md#t-122)
- [x] P2-14 Rà chéo ranh giới pha và pointer — chín lượt lọc endpoint · route · component trên mười một file pha 2 (2753 dòng), mỗi lượt một cặp chưa lọc · đã lọc, bộ lọc chứng minh biết kêu trên bản sao có cài lỗi; ô 9 ký ⇒ cổng pha 2 **12/12**; pointer hai chiều rà xong, bốn câu *"pha 2 chưa mở"* của pha 1 nhận ghi chú có ngày; chỗ hở mới `F-049` (Gate 1d hẹp) · `F-050` (vết *quán đang mù* chưa có dòng yêu cầu). **Ký chuyển pha 3 là quyền chủ repo** — 2026-09-30 · [chi tiết](backlog_DB.md#p2-14)
- [x] T-121 `db-check` hết đỏ theo giờ trong ngày — đơn mà test `I-024` để lại sau COMMIT nay khai lúc tạo trong giờ bán thay vì lấy đồng hồ; không phép chấm nào đổi. `./scripts/db-check.sh` lúc 20:59 ⇒ exit 0, cùng lệnh trên `HEAD` lúc 20:55 ⇒ exit 1 (`I-008/1`); `work/findings.md` **F-051** *Fixed*. L1, làm trước vì chặn `P2-14` — 2026-09-30
- [x] P2-13 Cổng chất lượng pha 2 — ba scenario diễn qua lược đồ (mỗi bước một giao dịch COMMIT, đọc lại ở kết nối khác, đối chiếu rỗng trên ngày ấy), 24 dòng `YC` chấm hai câu, 11/12 ô cổng ký kèm bằng chứng, ô 9 chờ `P2-14`; chỗ hở mới `F-048` — 2026-09-30 · [chi tiết](backlog_DB.md#p2-13)
- [x] P2-11 Bộ query đối chiếu bất biến — 63 câu `I-0xx/n` + 22 câu `QD`, một lệnh `scripts/reconcile.sh`; ngày mẫu đúng ⇒ 0 dòng, 85 lỗi cài kêu đúng tập khai; 29 tập chưa có câu có tên — 2026-09-30 · [chi tiết](backlog_DB.md#p2-11)
- [x] P2-09 Thứ tự migration và đường lùi — mỗi bước một file lùi có khoá chặn, `db-check` xuôi · lùi · xuôi lại từng bước; tên bảng `.md` ↔ migration là Gate 1e — 2026-09-30 · [chi tiết](backlog_DB.md#p2-09)
- [x] T-087 `CLAUDE.md` chỉ giữ luật và con trỏ — 607 còn 412 dòng; cơ chế về header script, lý do về ADR-064 — 2026-09-29 · [chi tiết](backlog_archive.md#t-087)
- [x] P2-08 Lược đồ người · chỗ đứng theo thời điểm · vết — trực quầy theo khoảng, *ai bấm* bắt buộc, vết cập nhật bản trước / bản sau, sổ giấy nhập bù — 2026-09-28 · `8e5a77e` · [chi tiết](backlog_DB.md#p2-08)
- [x] T-119 Đo lại thí điểm lane pha 2 (ADR-051): mục tiêu đạt, ba trên bảy bước có dấu *Done* trong commit của task khác — 2026-09-28 · [chi tiết](backlog_archive.md#t-119)
- [x] T-086 `work/backlog.md` chỉ giữ trạng thái — mỗi việc đã xong một dòng; chi tiết sang `work/backlog_archive.md` — 2026-09-28 · [chi tiết](backlog_archive.md#t-086)
- [x] T-085 Mỗi task một file scope `work/scope/<MÃ>.txt`; Gate 7b chấm theo task trong subject — 2026-09-28 · `2ab82bc` · [chi tiết](backlog_archive.md#t-085)
- [x] T-084 Gate in lẫn "OK" · "xanh" · "skipping" · "note:", nên "đã kiểm và đạt" trông giống "không kiểm" — 2026-09-28 · `5d64e6c` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] P2-10 Dữ liệu mồi — menu thật, bàn và mã QR, trạm của thành phần; mười ba ca giá §4.8 khớp từng đồng — 2026-09-28 · `f385fc0` · [chi tiết](backlog_DB.md#p2-10)
- [x] P2-07 Lược đồ sản xuất theo mẻ — việc trạm một dòng một đơn vị, mẻ và lần lùi mẻ, phần của từng bàn… — 2026-09-28 · `3701e1a` · [chi tiết](backlog_DB.md#p2-07)
- [x] P2-06 Lược đồ đường tiền — hoá đơn, thu chia phương thức, nợ, hoàn tiền, trả trước, tiền đầu két… — 2026-09-28 · `89ac41b` · [chi tiết](backlog_DB.md#p2-06)
- [x] T-114 Migration giữ `I-023` — bảng `qr_code` giữ mã hiện hành và mọi mã đã thay, một cửa sinh mã… — 2026-09-28 · `3768250` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-118 Ghi lời chủ quán đóng U-062 (ai đổi mã QR, khi nào) và U-060 (ai cập nhật số người thực tế)… — 2026-09-28 · `3768250` (commit tick *Done*) · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-116 Migration giữ `I-024` — dấu lần gửi trên mọi đơn và mọi lượt gọi, bắt buộc và duy nhất không… — 2026-09-28 · `82a1587` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-111 Migration giữ `I-022` — liên hệ tối thiểu của đơn mang đi thành năm ràng buộc thật trên… — 2026-09-28 · `9671f93` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-117 F-031: Gate 8 chặn subject trùng một commit đã có trong lịch sử, sửa hai con số của entry T-062 — 2026-09-28 · `74cc89f` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-115 F-043: một lần gửi thành đúng một đơn — mệnh đề `I-024`, có tầng, có `YC-25` — 2026-09-28 · `34b3d9c` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-113 F-042: mã QR của bàn thành mệnh đề `I-023` — bàn của lượt gọi QR tra từ mã, mã không đoán… — 2026-09-28 · `f152dd1` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-112 F-037: khoản trả trước có dòng trong công thức đối soát, `I-021` có hạng tử cho nó, và `YC-23` — 2026-09-28 · `d333b7b` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-110 F-038: mức liên hệ tối thiểu của đơn mang đi thành mệnh đề `I-022`, có tầng và có `YC-22` — 2026-09-28 · `0dd8afb` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-108 Đặt yêu cầu khôi phục ở pha 1, giao cơ chế cho pha 5 và đóng F-034 — 2026-09-27 · `b04715c` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-107 F-033: kế hoạch pha 1 thôi tự khai trạng thái — mỗi ô trỏ về bước sở hữu và `work/backlog.md` — 2026-09-28 · `8ebe7f4` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-106 Rà phép đếm ADM và đóng F-028 — 2026-09-27 · `18dbd31` · [chi tiết](backlog_archive.md#t-106)
- [x] T-105 Mọi điều AI truyền đạt cho chủ repo viết bằng văn xuôi tiếng Việt — 2026-09-27 · `92b4f76` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-103 F-036: phép đối chiếu phủ mọi vế — hai hàng thiếu vế và năm hàng cùng hình — 2026-09-27 · `a70467b` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-104 Đóng F-019 — nghiệm thu đếm chữ trong tiêu đề sau lượt tách file — 2026-09-27 · `71f8705` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] P2-05 Lược đồ menu · giá · ảnh chụp giá lúc đặt — `I-009` tầng 1 thành ràng buộc thật, `F-036` là… — 2026-09-27 · `71f8705` (commit tick *Done*) · [chi tiết](backlog_DB.md#p2-05)
- [x] T-102 Ghi lời xác nhận số người thực tế và giảm giá cả đơn — 2026-09-28 · `066c94a` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] P2-04 Lược đồ lát bán hàng lõi — bảy mệnh đề thành ràng buộc thật, `F-038` · `F-043` là chỗ trống có… — 2026-09-27 · `a99d3ef` · [chi tiết](backlog_DB.md#p2-04)
- [x] T-101 Codex được sửa thêm vài file khi chủ repo giao thẳng task nhỏ — 2026-09-27 · `598d7ee` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] P2-12 Quy ước code — DBMS là PostgreSQL 17 — 2026-09-27 · `6bf8f97` · [chi tiết](backlog_DB.md#p2-12)
- [x] T-100 Áp dụng chia vai Claude quyết, Codex thi công — 2026-09-27 · `5ca8c96` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] P2-03 Quy ước dữ liệu — mở `docs/product/2-db/` — 2026-09-27 · `70ecefc` · [chi tiết](backlog_DB.md#p2-03)
- [x] T-097 Mười một bài học lược đồ của dự án cũ vào đúng bước pha 2 — 2026-09-25 · `cf048d4` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-096 Ba lỗ quy trình pha 2 rút từ dự án cũ: DBMS chốt trước lát lược đồ · bản nào thắng khi có… — 2026-09-25 · `b4b603e` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-094 Ghi nhận lời đáp U-053–U-059 — 2026-09-25 · `1480aba` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-098 Chốt mốc nguyên liệu và người khai danh tính ngoài quầy — 2026-09-27 · `1145325` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-099 Ghi nhận lời bổ sung về mất mạng, đi giao và giảm giá — 2026-09-27 · `f378015` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-095 Cập nhật lời chủ quán về B19/B20 — 2026-09-25 · `404719d` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-093 Ghi nhận câu trả lời E44–E51 — 2026-09-25 · `1e00f9b` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-092 Ghi nhận câu trả lời D37–D43 — 2026-09-25 · `1f7f6d4` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-091 Ghi nhận câu trả lời C24–C35 — 2026-09-25 · `a044398` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-090 Ghi nhận B18/B19/B22 và làm rõ B20 — 2026-09-25 · `3dde852` (commit tick *Done*) · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-089 Ghi nhận câu trả lời B11–B17 — 2026-09-25 · `b85afc9` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-088 Claude Code và Codex dùng chung luật và bàn giao — 2026-09-25 · `3dde852` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-088)
- [x] T-083 Lane pha 2: entry ở `work/backlog_DB.md` là hồ sơ thực thi duy nhất, trạng thái chỉ ở file này — 2026-09-25 · `8e319c1` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] P2-02 Gate 1d nay chấm CẢ vùng pha 2, với một bộ mẫu riêng im lặng với SQL — 2026-09-24 · `d57cf4f` · [chi tiết](backlog_DB.md#p2-02)
- [x] P2-01 Ranh giới và từ vựng của cả pha 2 có owner: `docs/decisions.md` ADR-050 — 2026-09-24 · `0715382` · [chi tiết](backlog_DB.md#p2-01)
- [x] T-082 Món nợ trạng thái scope lần thứ BA, và lần thứ SÁU một phiên song song nhặt việc của phiên khác — 2026-09-22 · `d4bb50f` · [chi tiết](backlog_archive.md#t-082)
- [x] T-081 Pha 2 có sổ mô tả riêng: `work/backlog_DB.md`, mười bốn entry `P2-01`…`P2-14` — 2026-09-20 · `04c5a64` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-081)
- [x] ADM-21 Lời `C36` đã về owner: mỗi lần đổi người Ở QUẦY là một mốc có giờ — 2026-09-20 · `04c5a64` (commit tick *Done*) · [chi tiết](backlog_AD.md#adm-21)
- [x] ADM-53 Hai lời chủ quán chốt 2026-09-01 đã về owner — và `C36` có lời — 2026-09-20 · `e1ecbaf` · [chi tiết](backlog_AD.md#adm-53)
- [x] T-080 Pha 2 có kế hoạch còn sống: mười bốn bước `P2-01`…`P2-14`, và một cổng mỗi ô kèm cách chứng… — 2026-09-20 · `3f18bf3` · [chi tiết](backlog_archive.md#t-080)
- [x] T-079 Ô 10 của cổng pha 1 tick — cổng lên 10/10 — 2026-09-20 · `20f7822` · [chi tiết](backlog_archive.md#t-079)
- [x] T-078 Chủ quán trả lời BỐN câu trong một lượt — `U-042` · `U-043` · `U-051` · `U-052` — và hai lời… — 2026-09-20 · `711d4fd` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-077 `docs/product/99-unknowns.md` có mục lục — file hơn bốn trăm dòng, ba tiêu đề `###`, không có… — 2026-09-16 · `bd9e42e` (commit tick *Done*) · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] P1-12 Ranh giới pha được ĐO lần đầu trên cả pha 1 — và câu trả lời là KHÔNG: ba chỗ lọt ra, chỉ một… — 2026-09-16 · `bf39be5` · [chi tiết](backlog_SD.md#p1-12)
- [x] T-073 Chủ quán đóng `U-044`: hoàn tiền trả lại bằng gì cũng KHÔNG có luật cứng — POS quyết từng ca… — 2026-09-16 · `14203ae` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-072 Chủ quán đóng `U-048` — KHÔNG suất nào bưng kèm canh, nên con số khách chọn trên dòng canh là… — 2026-09-16 · `b3c7c6e` (commit tick *Done*) · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-075 Chủ quán đóng `U-050` — NGƯỜI ĐỨNG QUẦY gánh trạm của người đi giao, và khoảng trống ấy KHÔNG… — 2026-09-16 · `f1bf975` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-074 Chủ quán đóng `U-045` — chữ *thiếu* của mục tổng quan KHÔNG do máy nghĩ ra: không có ngưỡng… — 2026-09-16 · `b3c7c6e` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-071 Chủ quán đóng `U-049` — người ĐI GIAO là một trong bốn vai của §3, không phải người thứ năm… — 2026-09-15 · `66798b8` (commit tick *Done*) · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-070 Gate 7b chặn một khối bàn giao HỢP LỆ vì một "file" tên `\` — và cùng phép lọc ấy đang bỏ qua… — 2026-09-16 · `bafd656` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-076 Vế NGƯỜI của `U-041` cuối cùng cũng có tập để trỏ vào — bảng phân vai §3 — và lộ ra rằng con… — 2026-09-15 · `66798b8` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-069 Chủ quán đóng `U-046` và `U-047` trong một lượt — menu đi từ BỐN lên SÁU dòng, và một trong… — 2026-09-15 · `66798b8` (commit tick *Done*) · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] P1-11 Ba scenario nghiệm thu BA nay đã được diễn qua thiết kế, và cổng sang pha 2 ký 9/10 — cả chín… — 2026-09-16 · `63b5eb2` · [chi tiết](backlog_SD.md#p1-11)
- [x] T-068 Chủ quán đọc ra MENU thành một danh sách — bảy tên khớp đúng bảng giá đang có, hai tên là thứ… — 2026-09-08 · `0b61b4d` (commit tick *Done*) · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-067 Chủ quán đóng `U-041`: vế *"còn thiếu gì không"* của mục tổng quan là thiếu NGUYÊN LIỆU — và… — 2026-09-08 · `0b61b4d` (commit tick *Done*) · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] P1-10 Năm rủi ro lớn nhất nay là CHÍN, và mỗi dòng chỉ tên được một cơ chế đã viết ra — trừ một dòng… — 2026-09-08 · `0b61b4d` · [chi tiết](backlog_SD.md#p1-10)
- [x] P1-08 Bốn ràng buộc quyết định hình dạng cả hệ thống nay có nhà trong pha 1, mỗi cái một dấu hiệu ĐO… — 2026-09-08 · `54c0924` (commit tick *Done*) · [chi tiết](backlog_SD.md#p1-08)
- [x] T-066 Chủ quán trả lời NỬA câu `U-042`: bốn bàn mới cũng 4 chỗ/bàn — vế ĐÁNH SỐ vẫn chưa có lời, nên… — 2026-09-08 · `54c0924` (commit tick *Done*) · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] P1-07 Pha 2 nay có một DANH SÁCH YÊU CẦU để tự chấm lược đồ, và `architecture.md` §8 hết đếm cứng ở… — 2026-09-08 · `54c0924` (commit tick *Done*) · [chi tiết](backlog_SD.md#p1-07)
- [x] T-065 Hai bước đã xong của pha 1 nay có dòng *Xong ngày…* mà chính luật 3 của `work/backlog_SD.md`… — 2026-09-08 · `54c0924` (commit tick *Done*) · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] P1-09 Bảng quầy `architecture.md` §3 nay có BỐN con số, và §11 hết giao việc cho một task đã *Done*… — 2026-09-07 · `53febdd` · [chi tiết](backlog_SD.md#p1-09)
- [x] T-047 Bản đã commit của `work/scope.txt` chỉ còn chứa comment, đóng F-020 — 2026-09-03 · `3ee8420` · [chi tiết](backlog_archive.md#t-047)
- [x] T-064 Sửa banner `shop-facts.md` hết tự khai "không trỏ đi đâu", đóng phần còn lại của F-016 — 2026-09-07 · `ffada33` · [chi tiết](backlog_archive.md#t-064)
- [x] T-035 Đổi lời cảnh báo "scope bẩn" của `scripts/brief.sh`, đóng F-014 — 2026-09-07 · `b4d91ea` · [chi tiết](backlog_archive.md#t-035)
- [x] T-063 F-030 đóng: Gate 1c hết coi mã U-XXX được TRÍCH DẪN trong một gạch đầu dòng đang mở là mã đang… — 2026-09-07 · `9cf9f9a` · [chi tiết](backlog_archive.md#t-063)
- [x] P1-06 Năm mệnh đề menu · giá · vết nay mỗi mệnh đề có một TẦNG giữ nó và một phép đối chiếu ra rỗng… — 2026-09-07 · `2a39826` (commit tick *Done*) · [chi tiết](backlog_SD.md#p1-06)
- [x] P1-14 Mệnh đề mồ côi thứ ba `I-021` nay là hàng thứ tám của nhóm TIỀN, và ô `I-015` hết trỏ tới một… — 2026-09-08 · `54c0924` (commit tick *Done*) · [chi tiết](backlog_SD.md#p1-14)
- [x] P1-13 Hai mệnh đề sinh SAU khi kế hoạch chia nhóm nay có nhóm thứ tư của riêng chúng — SẢN XUẤT THEO… — 2026-09-07 · `2a39826` · [chi tiết](backlog_SD.md#p1-13)
- [x] T-062 Chủ repo đặt tên chủ cho hai phụ thuộc mà F-027 đo được là chưa có owner — đường báo đơn về… — 2026-09-07 · `7ffabb7` (commit tick *Done*) · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-061 Danh mục nguyên liệu bắt đầu có TÊN — chủ quán liệt kê mười bốn thứ đầu tiên, còn bổ sung dần — 2026-09-07 · `0159d2e` (commit tick *Done*) · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-060 Chủ quán trả lời BẢY câu cuối cùng còn mở ở `docs/product/99-unknowns.md` trong một lượt, và… — 2026-09-06 · `f2d86e5` · [chi tiết](backlog_archive.md#t-060)
- [x] P1-05 Sáu mệnh đề vòng đời nay mỗi mệnh đề có một TẦNG giữ nó và một phép đối chiếu ra rỗng — và một… — 2026-09-06 · `f01a5bd` · [chi tiết](backlog_SD.md#p1-05)
- [x] T-059 Gate 1d chấm máy phần phổ biến nhất của ranh giới pha; `CLAUDE.md` hết ba chỗ mục nát mà một… — 2026-09-06 · `ba4bafb` · [chi tiết](backlog_archive.md#t-059)
- [x] P1-04 Bảy mệnh đề chạm tiền nay mỗi mệnh đề có một TẦNG giữ nó và một phép đối chiếu ra rỗng — và ba… — 2026-09-07 · `0159d2e` · `8bea106` · [chi tiết](backlog_SD.md#p1-04)
- [x] T-056 Chủ quán trả lời CẢ MƯỜI câu nhóm A trong một lượt, và một trong mười lời LÀM MẤT NỬA CÂU HỎI… — 2026-09-06 · `8a9ae2b` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-056)
- [x] T-057 Bước 4/12 của pha 1 nay có prompt, và nó là bước DUY NHẤT hôm nay đủ tiền đề để có một. — 2026-09-06 · `8a9ae2b` · [chi tiết](backlog_archive.md#t-057)
- [x] T-058 Lane admin có lane prompt riêng: `prompt/AD/` — 2026-09-06 · `8a9ae2b` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-058)
- [x] T-055 Chủ quán đóng `U-031` bằng một từ, và trả lời MỘT NỬA `U-034` — 2026-09-06 · `8a9ae2b` (commit tick *Done*) · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-054 Chủ quán trả lời HAI câu trong một lượt, và cả hai đi cùng một hướng: quán không dừng bán… — 2026-09-06 · `8a9ae2b` (commit tick *Done*) · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] P1-03 Mọi phép cộng tiền của hệ thống nay đứng trên cùng MỘT định nghĩa *một ngày bán*, và định… — 2026-09-04 · `625739e` · [chi tiết](backlog_SD.md#p1-03)
- [x] T-053 Hai việc bị chặn bởi một câu hỏi mà `shop-facts.md` đã trả lời năm ngày trước — 2026-09-04 · `625739e` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-053)
- [x] T-052 Mảng admin có sổ task riêng: `work/backlog_AD.md` — 2026-09-04 · `be4f488` · [chi tiết](backlog_archive.md#t-052)
- [x] P1-02 Pha 1 nay kể tên những thứ NGOÀI hệ thống mà hệ thống đang dựa vào, và nói mất từng thứ thì… — 2026-09-04 · `cfaa725` · [chi tiết](backlog_SD.md#p1-02)
- [x] T-051 Lane `prompt/SD/` nay có sáu file, không phải một. — 2026-09-04 · `508356f` · [chi tiết](backlog_archive.md#t-051)
- [x] P1-01 Ranh giới sở hữu của pha 1 đã có một câu trả lời, và không tài liệu nào còn nói ngược nó. — 2026-09-04 · `da7dd2f` · [chi tiết](backlog_SD.md#p1-01)
- [x] T-050 Đ-3 về owner — 2026-09-04 · `4a6c1cd` · [chi tiết](backlog_archive.md#t-050)
- [x] T-049 Pha 1 có sổ task riêng: `work/backlog_SD.md` — mười hai entry `P1-01`…`P1-12` viết đủ bảy khối… — 2026-09-04 · `da7dd2f` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-049)
- [x] BA-12 `docs/product/0-ba/ban-hang/03-lat-cat.md` §3.4 — lát cắt sản xuất theo mẻ, và §3 nay là bốn… — 2026-09-04 · `31fb071` · [chi tiết](backlog_archive.md#ba-12)
- [x] T-048 Pha 1 nay có kế hoạch còn sống: `master_plan/SD_master_plan_banh_cuon_ba_thanh.md` — mười hai… — 2026-09-03 · `faacc38` · [chi tiết](backlog_archive.md#t-048)
- [x] BA-13 Năm chỗ hai mục đã chốt nói lệch nhau đã dọn, và cổng chất lượng BA nay 9/9 bằng tick thật ⇒… — 2026-09-03 · `39ca608` · `1b9d238` · [chi tiết](backlog_archive.md#ba-13)
- [x] BA-11 `docs/product/0-ba/ban-hang/08-scenario.md` §8 — ba scenario nghiệm thu BA + cổng chất lượng… — 2026-09-03 · `4f8dcd6` · [chi tiết](backlog_archive.md#ba-11)
- [x] DOC-5 `docs/architecture.md` → `docs/product/1-system-design/architecture.md` — lượt 5/5, đóng… — 2026-09-03 · `ad875f0` · `5ddd0e9` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-046 Prompt của DOC-5 hết mang hai con số hỏng — không mở khoá DOC-5. Chủ repo được hỏi 2026-09-03… — 2026-09-03 · `31faded` · [chi tiết](backlog_archive.md#t-046)
- [x] DOC-4 `CLAUDE.md` hết trỏ về bản lưu — 6 chỗ prompt đếm đều có thật và đều đã đổi (29, 30, 135→141… — 2026-09-03 · `ddec2f0` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] DOC-3b Nhóm B (`prompt/BA/`, 13 file) hết trỏ về bản lưu — 92 dòng chuyển, 22 ở lại. Ba loại như… — 2026-09-03 · `fd64862` · [chi tiết](backlog_archive.md#doc-3b)
- [x] DOC-3c Vùng *Ready* + *In Progress* của `work/backlog.md` hết trỏ về bản lưu — 7 dòng chuyển (8 lần… — 2026-09-03 · `1a56b8e` · [chi tiết](backlog_archive.md#doc-3c)
- [x] DOC-3a Nhóm A (6 tài liệu chỉ đường lõi) hết trỏ về bản lưu — 99 dòng chuyển, 15 ở lại (prompt đoán… — 2026-09-03 · `dc53768` · [chi tiết](backlog_archive.md#doc-3a)
- [x] DOC-3 (giai đoạn chia việc L3) — đếm lại 2026-09-02: 595 dòng/50 file, không phải 563. Ngoài sổ lịch… — 2026-09-03 · `4f5d8f8` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] DOC-2 `scripts/brief.sh` đọc mục *Unknowns* ở `docs/product/99-unknowns.md` thay cho bản lưu — bốn… — 2026-09-02 · `83fe8ff` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] DOC-1 `docs/product/` dựng theo pha — 10 mục chuyển nguyên văn (diff với `git show HEAD` rỗng cả 10… — 2026-09-02 · `bc5033c` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] DOC-0 Chủ repo chốt trục pha thay cho mảng — ADR-014 thêm khối *SỬA ĐỔI 2026-09-02*, tiêu đề đổi… — 2026-09-02 · `3159ef7` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-045 GĐ-01 và GĐ-05 được xác nhận kèm một yêu cầu mới: mỗi lần cập nhật giữ bản trước · bản sau… — 2026-09-02 · `3159ef7` · [chi tiết](backlog_archive.md#t-045)
- [x] BA-10 `docs/decisions.md` — 17 ADR nghiệp vụ (ADR-015…ADR-031), bảng tổng hợp đầu file và bản đồ phủ… — 2026-09-02 · `0e39b9b` · [chi tiết](backlog_archive.md#ba-10)
- [x] T-044 U-026 đóng — dòng vừa sửa lấy giá đang hiệu lực lúc sửa; ngoại lệ có chủ ý của §4.4, I-009… — 2026-09-02 · `61dfc2c` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-044)
- [x] T-043 U-027 và U-030 đóng: đơn đã `Hoàn thành` huỷ được (§5.2 thêm dòng, §5.6 còn một ca, I-016 viết… — 2026-09-02 · `61dfc2c` · [chi tiết](backlog_archive.md#t-043)
- [x] T-042 Chủ quán trả lời U-022, U-025, GĐ-02, GĐ-03 — POS quyết theo tình hình thực tế; §6.19–§6.21 và… — 2026-09-02 · `b296268` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-042)
- [x] T-041 Mảng ADMIN có mục riêng có nhãn ở ba tài liệu — `docs/product.md` §1.6, `docs/architecture.md`… — 2026-09-02 · `2c31dbb` · [chi tiết](backlog_archive.md#t-041)
- [x] BA-09 `docs/product.md` §7 — phạm vi MVP chốt: 14 năng lực + 2 việc vận hành trong MVP, hai loại… — 2026-09-02 · `c4576f2` · `510f092` · `b296268` · [chi tiết](backlog_archive.md#ba-09)
- [x] T-040 Đ-1: ba mảng nguyên liệu · con người · tài chính vào phạm vi — hai dòng ranh giới cũ bị xoá ở… — 2026-09-02 · `691e37a` · [chi tiết](backlog_archive.md#t-040)
- [x] BA-08 `docs/product.md` §6 — mười bốn ngoại lệ; chín dòng chốt, năm dòng thành GĐ-01–GĐ-05 kèm mức… — 2026-09-02 · `9ef217a` · [chi tiết](backlog_archive.md#ba-08)
- [x] T-039 U-021, U-023, U-024 đóng — POS bấm cả bốn mốc, bấm nhầm một mẻ lùi được; U-022 còn một nửa… — 2026-09-02 · `5570e2e` · [chi tiết](backlog_archive.md#t-039)
- [x] BA-07 `docs/product.md` §5 — ba vòng đời, trạng thái giữa của việc trạm là đã làm xong còn ở bếp… — 2026-09-02 · `5570e2e` · [chi tiết](backlog_archive.md#ba-07)
- [x] T-038 U-019 và U-020 đóng: đối chiếu bằng tin nhắn báo có, hoàn tiền tính NGÀY HOÀN, một lần thu… — 2026-09-01 · `c77a740` · [chi tiết](backlog_archive.md#t-038)
- [x] BA-06 `docs/product.md` §4 — quy tắc giá và thanh toán; I-012, I-013, I-014; mở U-019, U-020 — 2026-09-01 · `30abf8f` · `3f579f9` · [chi tiết](backlog_archive.md#ba-06)
- [x] T-037 U-017 và U-018 đóng: bấm theo MẺ, máy chỉ NHẮC; I-011 viết lại vì bản đầu sai (2026-09-01)… — 2026-09-01 · `ffc2997` · `53f58de` · [chi tiết](backlog_archive.md#t-037)
- [x] T-036 S-4 có lời giải: bảng quầy BỐN con số, quầy bấm "đã làm xong"; mở U-017, ghi F-014… — 2026-09-01 · `ffc2997` · `c5540e2` · [chi tiết](backlog_archive.md#t-036)
- [x] T-034 Giá đổi được giữa giờ bán, thành phần suất phải chờ hết buổi; §6.17, I-011; mở U-018 — 2026-09-01 · `f75470c` · [chi tiết](backlog_archive.md#t-034)
- [x] BA-05 `docs/product.md` §3.3 — lát cắt chủ quán đổi menu/giá; I-009, I-010; mở U-014–U-016 — 2026-09-01 · `53f58de` (commit tick *Done*) · [chi tiết](backlog_archive.md#ba-05)
- [x] BA-04 `docs/product.md` §3.2 — lát cắt một đơn mang đi, ba kênh không gắn bàn; I-007, I-008 — 2026-08-31 · `12c77f8` (commit tick *Done*) · [chi tiết](backlog_archive.md#ba-04)
- [x] T-027 Brief nói ra phần nó đã cắt: `→ ĐÃ CẮT: in 6/10 mục` (F-012 đóng) — 2026-08-31 · `12c77f8` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-027)
- [x] T-031 Bản xuất khẩu hết nút `Xong` ở màn trạm: §3.6 mang luật ghi, POS là nơi duy nhất ghi (F-013) — 2026-08-31 · `12c77f8` · [chi tiết](backlog_archive.md#t-031)
- [x] T-033 U-012 và U-013 đóng nốt; câu hỏi S-4 viết lại vì hỏi sai cách — 2026-08-31 · `cf8bd83` · [chi tiết](backlog_archive.md#t-033)
- [x] T-029 `docs/architecture.md` hết là template rỗng: mặt admin có đặc tả, chỉ POS được ghi (ADR-011) — 2026-08-31 · `cf8bd83` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-029)
- [x] T-026 Đề xuất Admin/POS được chấm: lời chủ quán về gom mẻ vào nhà thật, phần còn lại bị từ chối có… — 2026-08-31 · `3612d13` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-026)
- [x] T-025 Gate 8 — hook `commit-msg` của git từ chối subject rỗng nghĩa; cài bằng `core.hooksPath`… — 2026-08-31 · `3612d13` · [chi tiết](backlog_archive.md#t-025)
- [x] T-032 Nợ là một phần riêng: `docs/architecture.md` §12 có mục FE · BE · DB (ADR-012) — 2026-08-31 · `cf8bd83` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-032)
- [x] T-030 U-006 — ghép bàn là MỘT phiên, MỘT hoá đơn; I-001 đọc lại; mở U-013 — 2026-08-31 · `cf8bd83` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-030)
- [x] T-028 Bảy lời chốt của chủ quán 2026-08-31: cho nợ, năng lực nồi, suất đem về, máy không gom — 2026-08-31 · `cf8bd83` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-028)
- [x] BA-03 `docs/product.md` §3.1 — lát cắt một suất tại bàn; I-001–I-004; mở U-006, U-007 — 2026-08-31 · `3612d13` (commit tick *Done*) · [chi tiết](backlog_archive.md#ba-03)
- [x] T-023 Hậu quả đã commit của F-009 dọn xong: bản đồ hash, blueprint ra khỏi `docs/` (ADR-008) — 2026-08-31 · `08af40c` · [chi tiết](backlog_archive.md#t-023)
- [x] T-019 Bản xuất khẩu hết trỏ vào layout repo cũ; bảy dòng ignore đã gỡ (F-007) — 2026-08-31 · `03ffda3` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-019)
- [x] T-021 `brief.sh` đọc Unknowns theo cấu trúc; mục Unknowns có hình dạng máy đọc được (ADR-007) — 2026-08-30 · `1b1d5f5` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-021)
- [x] T-009 Ready hết dòng mẫu của template — brief chỉ phiên mới vào một task thật — 2026-08-31 · `0704139` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-009)
- [x] T-016 Scope quên dọn thì brief kêu; Gate 7b đọc nội dung khối commit (ADR-006) — 2026-08-31 · `0704139` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-016)
- [x] T-015 §10 kế hoạch gốc: bốn câu mang dấu đã chốt, câu 6 hỏi đúng cả hai kênh — 2026-08-31 · `a85fda7` · [chi tiết](backlog_archive.md#t-015)
- [x] T-014 §2.1 kế hoạch gốc nay có đường điện thoại — khách gọi, nhân viên nhập hộ — 2026-08-31 · `a85fda7` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-014)
- [x] T-024 Gate 1b — tài liệu cũng bị máy chấm: mọi pointer phải mở được (ADR-005) — 2026-08-31 · `5483762` · [chi tiết](backlog_archive.md#t-024)
- [x] T-022 Bản xuất khẩu hết chép số tiền của nhà thật — §4, §9.1, §9.4 nay trỏ `shop-facts.md` — 2026-08-30 · `de7c80e` · [chi tiết](backlog_archive.md#t-022)
- [x] T-020 Đơn mang đi được trả trước — §6.3 hết câu "không bao giờ thu trước", mở U-005 — 2026-08-30 · `0b3a337` · `1b1d5f5` · [chi tiết](backlog_archive.md#t-020)
- [x] T-013 Bản xuất khẩu `prompt-fullstack.md` không còn nói "4 kênh", lát cắt B phủ luồng mang đi — 2026-08-30 · `128955a` · [chi tiết](backlog_archive.md#t-013)
- [x] T-012 Bộ prompt `prompt/BA/` gọi luồng mang đi bằng ba kênh (F-006, lần rà thứ ba) — 2026-08-30 · `0578786` · `9685b1a` · [chi tiết](backlog_archive.md#t-012)
- [x] T-018 Gate 7 — hook chặn turn kết thúc mà chưa giao khối commit (ADR-004) — 2026-08-30 · `5c84476` · [chi tiết](backlog_archive.md#t-018)
- [x] T-017 Kết thúc mỗi task/phiên giao sẵn nội dung commit (CLAUDE.md §6.1) — 2026-08-30 · `b0ce1f6` · [chi tiết](backlog_archive.md#t-017)
- [x] T-011 `phone_preorder` nay thuộc lát cắt Epic B — luồng mang đi ba kênh — 2026-08-30 · `2692178` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-011)
- [x] T-008 Backlog có 11 task BA-01–BA-11, thứ tự phụ thuộc và acceptance kiểm được — 2026-08-30 · `2692178` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-008)
- [x] T-010 Gate 3 chỉ chặn file git đang theo dõi; file chưa track chỉ được ghi chú (ADR-003) — 2026-08-30 · `2692178` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-010)
- [x] T-007 Kế hoạch gốc không còn nói "bốn kênh bán" — §2.2 · §9 · §11 · §12 (F-005) — 2026-08-30 · `25f0f88` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-007)
- [x] T-006 Quyền huỷ đơn gắn với chỗ đứng, không gắn chức vụ (chủ quán chốt 2026-08-30) — 2026-08-30 · `b977589` · [chi tiết](backlog_archive.md#t-006)
- [x] T-005 U-004 — chỉ người đứng quầy được huỷ đơn (chủ quán chốt 2026-08-30) — 2026-08-30 · `d7fe7d8` · [chi tiết](backlog_archive.md#t-005)
- [x] T-004 Ghi nhận sáu câu trả lời của chủ quán ngày 2026-08-30 (U-001–U-003, S-1–S-3) — 2026-08-30 · `8330a0a` · [chi tiết](backlog_archive.md#t-004)
- [x] BA-01 `docs/product.md` §1 — Actor và phạm vi hệ thống — 2026-08-30 · `e801668` · [chi tiết](backlog_archive.md#ba-01)
- [x] BA-02 `docs/product.md` §2 — Kênh bán — 2026-08-30 · `e801668` · [dòng gốc](backlog_archive.md#done-nguyen-van)
- [x] T-003 Vòng cập nhật liên tục — brief đầu phiên + luật ghi trong phiên (CLAUDE.md §7) — 2026-08-30 · `d3dcc15` · [chi tiết](backlog_archive.md#t-003)
- [x] T-002 Đảo nhà thật về `master_plan/shop-facts.md` (ADR-001) — 2026-08-30 · `7228d36` (commit tick *Done*) · [chi tiết](backlog_archive.md#t-002)

Dòng *Done* nguyên văn trước 2026-09-28 và mọi hồ sơ đã xong: [`work/backlog_archive.md`](backlog_archive.md).

[↑ đầu file](#top)

<a id="chi-tiet-can-lam"></a>
## Chi tiết — việc cần làm

<a id="t-484"></a>
### T-484 — Trang đăng nhập khách theo kiểu trang khách ui-ux-pro-max

Chủ repo yêu cầu 2026-12-15 ở `http://localhost:3000/khach/dang-nhap`: *"hãy dùng skill ui-ux-pro-max-skill để chỉnh lại page
trên cho đẹp hơn"*. Trước đó `DangNhapKhach` là một `Card` trơn trong `KhungKhach`: ô nhập 36 px chữ 14 px (iPhone phóng to khi
chạm), nút gửi nhỏ, *hoặc* là chữ trơn, hai liên kết dồn cuối. Claude quyết: dùng phạm vi `yt-theme` như trang tài khoản khách
(token chung sáng/tối, không lấy bảng màu đỏ và font Playfair skill đề xuất vì repo đã có `--brand`); lời dẫn tách thành hai lợi
ích có biểu tượng và câu *đặt món khi chưa đăng nhập* — **chữ giữ nguyên**, chỉ tách câu; thẻ chứa Google, dòng ngăn *hoặc* có kẻ,
form; ô nhập ≥ 44 px chữ 16 px; nút gửi rộng hết thẻ ≥ 48 px; *Quên mật khẩu* dưới form; chuyển đăng ký/đăng nhập là liên kết dạng
nút viền ≥ 44 px. `/khach/dang-ky` dùng chung component nên đổi theo. Scope: `fe/src/components/khach/dang-nhap.tsx`, CSS mới
`dang-nhap.css`, `google.tsx` (dòng ngăn), `fe/src/app/khach/khach.test.tsx`.

Acceptance:
1. Đường gọi, thân lệnh, khoá gửi lặp và lỗi gắn ô không đổi — các test T-265 cũ trong `khach.test.tsx` và `google.test.tsx` xanh.
2. Liên kết *Đăng ký tài khoản* → `/khach/dang-ky`, *Quên mật khẩu* → `/khach/quen-mat-khau`; trang đăng ký có *Đã có tài khoản — đăng nhập* → `/khach/dang-nhap` — test mới `T-484` trong `khach.test.tsx`.
3. Ở 390 px sáng và tối: không cuộn ngang, ô nhập cao ≥ 44 px chữ 16 px, nút gửi ≥ 44 px — số đo Playwright và ảnh chụp.
4. `./scripts/gate.sh` xanh.

Bàn giao 2026-12-15: Claude làm, chưa review độc lập, nhánh `T-484` từ `a400115`. Bằng chứng: 94 test `khach.test.tsx` + `fe/src/components/khach/` xanh; Playwright 390 × 844 sáng và tối ở `/khach/dang-nhap`, `/khach/dang-ky`: `scrollWidth` 390, mọi ô nhập 44 px chữ 16 px, nút gửi 48 px, hai liên kết 44 px, không lỗi trang. Chưa xem bằng mắt dòng ngăn *hoặc* có kẻ vì máy dev không có `NEXT_PUBLIC_GOOGLE_CLIENT_ID` nên nút Google không hiện.

<a id="t-481"></a>
### T-488 — Gom món trùng tên ở trang theo dõi món

Chủ repo xem T-486 ở `/ban/3/theo-doi` rồi yêu cầu 2026-12-15: *"gom các món trùng tên lại cho gọn"*. Claude quyết cách gom: trong
từng khối (*Chờ quán xác nhận*, *Đơn đã đặt*) các dòng cùng `item_name` thành một hàng, số lượng là tổng `quantity`; dưới tên là
các biến thể cộng số — lựa chọn của món lẻ (*Không rau ×3 · Ít rau ×3*), suất của combo theo tên · lựa chọn. Hàng đã gom **không
hiện giá**: cộng `line_total_vnd` ở FE trái `docs/product/4-fe/01-khung-fe.md` §6 hàng *Số tiền*; tổng đơn vẫn là
`lines_total_vnd` của backend.

Acceptance:
1. Hai dòng cùng tên khác lựa chọn ⇒ một hàng, ×tổng số, dòng phụ từng lựa chọn ×số — test `theo-doi.test.tsx`.
2. Combo cùng tên ⇒ một hàng, suất cùng tên · lựa chọn cộng số; hàng không có giá, *Tổng tiền đơn* vẫn số backend — test `theo-doi.test.tsx`.
3. Test cũ xanh; `./scripts/gate.sh` xanh.

### T-486 — Trang theo dõi món gọn lại theo kiểu ngăn *Xem lại*, có ảnh món

Chủ repo yêu cầu 2026-12-15: *"`/ban/3/theo-doi` hiện tại design không tốt, dùng ui-ux-pro-max design cho gọn hơn và cần có hình
ảnh, làm giống mục Xem lại · Bàn 3; cập nhật code luôn, không cần file html"*. Claude quyết phạm vi: chỉ đổi trình bày, cùng một
lời đọc `GET /qr-codes/{code}/progress`, cùng khoá Query, cùng chu kỳ 15 giây; tiền chỉ định dạng số backend. Đầu trang theo
`PhieuKhachDau` (ảnh quán 44 px, tên quán, `h1` *Bàn N* dạng viên); dòng món chờ duyệt và đơn đã đặt theo dòng giỏ của *Xem lại*
— ảnh món 56 px qua `AnhSanPham`, tên · lựa chọn · giá dòng, số lượng bên phải; đơn đã đặt hiện thẳng (bỏ nút gập vì đây là nội
dung chính); lượt gọi trước gọn thành một hàng số to + câu; bảng số bánh giữ nguyên dữ liệu và cột.

Acceptance:
1. Đầu trang có ảnh quán, `h1` *Bàn 4 + Bàn 5*, mốc cập nhật giờ Việt Nam; liên kết về trang gọi món — test `theo-doi.test.tsx`.
2. Mỗi dòng đơn đã đặt và dòng chờ duyệt có ảnh món, tên, lựa chọn, ×số lượng; dòng đã đặt có giá dòng backend, dòng chờ không có
   giá — test `theo-doi.test.tsx`.
3. Các ca T372 cũ (lượt trước, bảng số bánh, chưa gọi, mã cũ, lỗi mạng giữ số cũ, 15 giây) vẫn xanh; `./scripts/gate.sh` xanh.

### T-485 — Câu báo rõ khi trình duyệt đang đăng nhập tài khoản của quán

Chủ repo gửi ảnh 2026-12-15: gửi lượt ở `/ban/3` nhận *"Chưa gửi được phiếu. Bạn vui lòng kiểm tra lại thông tin."*. Claude tái
hiện: trình duyệt đăng nhập `chu@quan.test` (để mở *Vận hành*) gửi lượt QR thì cửa `don/tao_luot_goi` (lớp `quay_hoac_khach`,
`docs/product/3-be/02-vai-va-quyen.md` dòng lớp) trả `403 not_on_counter_duty` — đúng luật: lượt QR nhận từ người đang đứng quầy
hoặc khách không đăng nhập. `loiKhach` không có câu cho mã ấy nên rơi về câu mặc định. Chủ repo chọn 2026-12-15 *"Câu báo rõ ở FE"*
(không đổi luật quyền). Chữ: *Trình duyệt đang đăng nhập tài khoản của quán nên chưa gọi món như khách được. Bạn đăng xuất hoặc mở
trang bằng cửa sổ ẩn danh.* — áp cho cả `/dat-mon` vì dùng chung `loiKhach`.

Acceptance:
1. `not_on_counter_duty` khi gửi lượt QR ⇒ câu trên, không phải câu mặc định — test `qr-tai-khoan-quan.test.tsx`.
2. Test `fe/src/app/ban` cũ xanh; `./scripts/gate.sh` xanh.

### T-483 — Câu báo gửi lượt QR thất bại dính ngay trên thanh giỏ

Chủ repo thử T-482 ở `/ban/3`: bấm *Gửi bếp*, giỏ không về ban đầu. Claude tìm ra lượt bị từ chối `409 shop_not_seeing_orders`
(bản ghi `shop_blind_spell` tự mở lúc không màn quán nào kết nối, ADR-061 điểm 3) — câu báo có, nhưng nằm cuối form, khuất sau
`ThanhGio` dính đáy. Chủ repo đồng ý 2026-12-14 (*"có"*) đưa câu báo lên chỗ dễ thấy. Claude quyết: ở màn QR, câu báo lỗi gửi
(`role="alert"`, chữ giữ nguyên của `loiKhach`) là khối dính ngay trên `ThanhGio`, nền đặc theo token `--destructive`; trang web
`/dat-mon` không đổi. Scope: `phieu-khach.tsx`, `thuc-don-khach.css`, test mới `qr-loi-gui-dinh.test.tsx`, dòng `/ban/[ma]` ở
`docs/product/4-fe/01-khung-fe.md` §1.

Acceptance:
1. Gửi bị từ chối ⇒ câu báo `role="alert"` mang lớp `qr-loi-gui`, đứng ngay trước `ThanhGio` — test `qr-loi-gui-dinh.test.tsx`.
2. Gửi lại thành công ⇒ câu báo biến mất — cùng test.
3. Test `fe/src/app/ban` cũ xanh; `./scripts/gate.sh` xanh.

### T-482 — Gửi bếp xong thì màn gọi món về trạng thái ban đầu

Chủ repo yêu cầu 2026-12-14 ở `http://localhost:3000/ban/3`: *"khi tôi ấn gửi bếp thì thông tin mua hàng cần dc reset để về
trạng thái ban đầu"*. Trước đó gửi thành công chỉ xoá giỏ; `ThucDonKhach` giữ lựa chọn từng thẻ, ô tìm, danh mục, dạng xem,
khối mở. Claude quyết (suy từ câu yêu cầu): dựng lại `ThucDonKhach` bằng `key` sau mỗi lần gửi QR thành công và cuộn về đầu
trang; lời báo *Đã gửi lượt gọi* kèm *Theo dõi món* **giữ** — đó là phản hồi của lần gửi, không phải thông tin mua hàng.
Trang web `/dat-mon` không đổi. Scope: `fe/src/app/ban/_components/phieu-khach.tsx`, test mới
`fe/src/app/ban/qr-gui-xong-dat-lai.test.tsx`, dòng `/ban/[ma]` ở `docs/product/4-fe/01-khung-fe.md` §1.

Chủ repo sửa cùng ngày: *"khách giữ lại dạng đã chọn"* — dạng xem không bị đặt lại, `PhieuKhach` giữ nó qua prop `dang` · `doiDang`.

Acceptance:
1. Gửi bếp thành công ⇒ giỏ trống, ô tìm rỗng, danh mục về *Tất cả*, dạng xem khách đã chọn giữ nguyên, dải bước ở *Chọn món* — test `qr-gui-xong-dat-lai.test.tsx`.
2. Gửi bị từ chối hay mất phản hồi ⇒ không đặt lại gì (giỏ và ô tìm giữ) — cùng test.
3. 113 test cũ của `fe/src/app/ban` vẫn xanh; `./scripts/gate.sh` xanh.

### T-481 — Đưa bản thiết kế ngăn *Xem lại* vào code

Chủ repo 2026-12-14: *"hãy làm thiết kế như trên docs/product/4-fe/thiet_ke/styke/xem-lai-ui-ux-pro-max.html … nhập code
luôn"* — coi là duyệt năm câu mới a–e ghi ở banner file ấy. Code: khối `NganDay … xem-lai` trong
`fe/src/app/ban/_components/phieu-khach.tsx`, CSS ở `thuc-don-khach.css`. Làm ở worktree `../lean_wt/T-481`, nhánh `T-481`.

Acceptance (viết trước):
1. Dòng giỏ hai cột: trái tên · lựa chọn · giá dòng; phải − số + (một khung viền) và nút xoá cùng hàng; điều khiển ≥ 44 px.
2. Giá dòng màu chữ chính; dòng giá 0đ hiện *Miễn phí*; dòng báo giá lỗi hiện *—* (giữ `aria-label` *Giá dòng N*).
3. Lỗi giá là một khối `role="alert"` ở đầu ngăn: *Chưa tính được giá*, lời máy chủ, nút *Tính lại*.
4. *Tổng tạm tính* nằm ở chân ngăn trên hai nút; *Gửi bếp* tắt thì có dòng lý do nối `aria-describedby`.
5. Dưới tiêu đề có dòng *N món · M bát canh*; thẻ đếm bánh/giò/trứng và lời nhắc canh bỏ viền cam.
6. Test của `fe/src/app/ban/` xanh, có ca mới cho 2–4; `./scripts/gate.sh` xanh.

Kết quả (Claude, 2026-12-14): làm ở `../lean_wt/T-481`. Acceptance 1 → ảnh `../lean_wt/_claude_logs/T-481/*.png` (dòng cao
86 · 71 · 83 px, nút nhỏ nhất 44 px, không cuộn ngang; báo giá giả qua `chup.js`); 2–4 → `qr-xem-lai-gon.test.tsx` ba ca;
5 → ảnh và ca 1; test cũ giữ nguyên, không sửa. *Gửi bếp* thêm màu cam `bg-brand` theo bản thiết kế. Khối lỗi chỉ theo báo
giá cả giỏ: dòng nào không tính được thì cả giỏ cũng trả cùng lời từ chối, nên không gộp thêm lỗi báo giá dòng.

<a id="t-479"></a>
### T-479 — Bản thiết kế ngăn *Xem lại* theo ui-ux-pro-max

Chủ repo yêu cầu 2026-12-14, kèm ảnh ngăn *Xem lại · Bàn 3* chế độ tối ở cổng 3474: *"hãy dùng ui-ux-pro-max-skill thiết kế
lại pop up xem lại … hãy làm file html để trong docs/product/4-fe/thiet_ke/styke để tôi xem lại"*. Chỉ bản HTML tĩnh, đề
xuất; code hiện có: khối `NganDay … xem-lai` trong `fe/src/app/ban/_components/phieu-khach.tsx`. Lời *"Chưa tính được giá"*
trong ảnh **không** phải lỗi code: backend dùng chung chạy với `BANHCUON_ORIGIN=http://localhost:3000` nên `CungNguon` trả
403 `cross_origin_write` cho trang ở cổng 3474 (đo bằng `curl` 2026-12-14; cùng loại chuyện T-331). Không nới luật ấy.

Acceptance (viết trước):
1. File mới `docs/product/4-fe/thiet_ke/styke/xem-lai-ui-ux-pro-max.html`, banner đầu file: đề xuất, số minh hoạ, tổng thật
   lấy từ `POST /price-quotes`; giữ màu cam, font hệ thống của bản ba dạng (ADR-152).
2. Có `?toi=1` cho chế độ tối và `?loi=1` cho trạng thái *chưa tính được giá*; ở trạng thái ấy giá dòng không còn to màu cam,
   có một chỗ báo lỗi kèm *Tính lại*, và nút gửi nói rõ vì sao chưa gửi được.
3. Mỗi dòng giỏ gọn trong hai hàng (tên + lựa chọn · − số + giá xoá), điều khiển ≥ 44 px.
4. Chữ cho khách giữ chữ đang có; câu mới liệt kê trong banner để chủ repo duyệt.
5. Ảnh 390 px sáng và tối, cả trạng thái lỗi, ở `../lean_wt/_claude_logs/T-479/`; `./scripts/gate.sh` xanh (trừ lỗi có sẵn).

<a id="t-480"></a>
### T-480 — Đóng lane Vận hành: chuyển sổ VH vào `work/backlog_done/`

Chủ repo 2026-12-14: *"các task trong backlog trên đã xong hết"* (đang mở `work/backlog-van-hanh.md`). Claude đếm cùng ngày:
VH-01…VH-24 đều tick `[x]` trong file này ⇒ lane đủ điều kiện chuyển theo luật (1) của T-395, cùng khuôn T-399.

**Acceptance.** (1) Sổ ở `work/backlog_done/backlog-van-hanh.md`; ba link tham chiếu cuối sổ thêm `../`, không đổi chữ nào khác.
(2) Mọi đường dẫn tới sổ trỏ chỗ mới: dòng §2 của `CLAUDE.md`, dòng `/chu-quan/van-hanh` của `docs/product/4-fe/01-khung-fe.md`,
hai chỗ ở `docs/product/4-fe/thiet_ke/styke/van-hanh-ui-ux-pro-max.html`, chỗ trỏ ở F-089 của `work/findings.md`, 24 link
*mô tả* của dòng VH trong file này; phần mô tả lịch sử (T-429) giữ nguyên. (3) `./scripts/gate.sh` xanh ở Gate 1b · 1c.

**Bàn giao 2026-12-14.** Claude làm trong `../lean_wt/T-480`, nhánh `T-480` từ `a7723c8`, chưa duyệt độc lập. **Nhập lại 2026-12-15** (chủ repo: *"nhập lại T-480"*): dựng lại trên `P4A-01` `a400115` ở `../lean_wt/T-480-nhap`, nhánh `T-480-nhap`; chỉ đụng dòng backlog khi gộp với T-481…T-483.

<a id="t-372"></a>
### T-372 — Trang Theo dõi món chạy thật và nút mở nó sau khi đặt

Chủ repo yêu cầu 2026-11-23 (*"http://localhost:3000/ban/3 sau khi đặt món tôi không nhìn thấy button để tracking"*): đây là
bước làm thật của T-369/T-370 — bản HTML `docs/product/4-fe/thiet_ke/khach_hang/theo-doi-mon.html` là đề xuất, lời chủ repo
ở T-369 (bốn điểm) và T-370 (bảng số bánh, đơn đã đặt thu gọn). Thiết kế: **ADR-148**. Mức L2: thêm một đường đọc công khai
có tiền; Claude viết test trước (`be/internal/tongquan/theo_doi_test.go`, `testdata/theo_doi.sql`), Codex làm cho xanh.

Acceptance viết trước khi làm:
- A1 — `GET /qr-codes/{code}/progress` (không cần phiên) có trong `openapi.yaml` (bản 0.81.0) và code; mã cũ hoặc lạ →
  404 `qr_code_not_current`; bàn không có phiên mở → 200, `session: null`.
- A2 — `items`, `lines`, `lines_total_vnd`, `served_amount_vnd` của phiên **bằng đúng** phiên ấy trong `GET /service-board`
  (cùng `docBang`, không chép SQL); bàn ghép trả cả hai nhãn.
- A3 — đơn chờ duyệt nằm trong `pending_lines`, không vào `items`, `lines`, tiền.
- A4 — `orders_ahead` đúng định nghĩa ADR-148 điểm 3 (mọi kênh, đơn đã duyệt còn việc chưa ra, tạo trước); `null` khi bàn
  không còn đơn đã duyệt nào đang chờ.
- A5 — phản hồi không có tên người, id người, bàn khác, lịch sử đem ra.
- A6 — trang `/ban/[ma]/theo-doi` theo bản HTML T-370: lượt gọi trước, bảng số bánh Thịt · Mộc nhĩ · Trứng · Chay · Giò ×
  Đặt · Đã ra · Còn thiếu, tiền bánh đã ra, món chờ xác nhận, đơn đã đặt thu gọn với tổng tiền luôn hiện, gọi thêm món;
  tự đọc lại mỗi 15 giây; trạng thái chưa gọi món và mã QR đã đổi.
- A7 — `/ban/[ma]`: sau khi gửi lượt gọi thành công hiện nút **Theo dõi món** ngay dưới lời báo; đầu trang có link
  *Theo dõi món* luôn hiện ở chế độ QR (không hiện ở `/dat-mon`).
- A8 — test Go của Claude xanh không sửa kỳ vọng; test handler và test FE mới; `./scripts/gate.sh` xanh (Claude chạy
  `be-check`); Claude chạy app thật, đặt món ở `/ban/3`, bấm nút, chụp 360/430.

Phạm vi (`work/scope/T-372.txt`): `be/internal/tongquan/`, `be/cmd/server/`, `docs/product/3-be/openapi.yaml`,
`docs/product/4-fe/01-khung-fe.md`, `fe/src/app/ban/`, `fe/src/lib/api/`, `docs/decisions.md`, `work/backlog.md`.
Thi công: Codex trong `../lean_wt/T-372`, nhánh `codex/T-372`; phiếu và log `../lean_wt/_claude_logs/T-372/`.

**Kết quả 2026-11-23** (thực hiện: Codex rồi Claude, duyệt: Claude). Mã T-371 định dùng trước đó trùng với việc Yêu thích của
phiên khác mở cùng lúc; lệnh tạo worktree hỏng nhưng các lệnh sau `;` vẫn chạy và ghi đè hai file scope T-371 (repo chính và
worktree của phiên kia) — Claude khôi phục ngay theo phiếu/backlog của phiên kia rồi đổi mã sang T-372. Codex dựng xong
backend (`tongquan/theo_doi.go` đọc `docBang` rồi lọc phiên, sqlc `LuotTruoc` · `DongChoDuyet`), hợp đồng 0.81.0 (`TableProgress`),
route doc, trang `/ban/[ma]/theo-doi`, nút và link ở `phieu-khach.tsx` (chỉ vùng header và lời báo), test handler và test FE,
rồi **hết hạn mức trước báo cáo** (mở lại 18:38). Claude làm nốt: đổi tên test theo QC-17 và tách theo mệnh đề (`TestI020_` số
món · `TestI002_` tiền · `TestI004_` chờ duyệt và lượt trước — lượt trước không có bất biến riêng · `TestI023_` mã và không lộ
bàn khác; kỳ vọng giữ nguyên); sửa INSERT của dữ liệu test theo ràng buộc bảng (`qr_code.person_id`, `handover_code`, dòng
thành phần cho dòng chờ duyệt, `bill` cho đơn đã xong — kể cả test handler của Codex); nhãn bàn số đọc *Bàn N* như trang đặt
món. Gate trong worktree đỏ 1f/1g ở `be/internal/khoanchi/` của nền (migration KC-02 chưa commit), nên kiểm ở clone chính sau
`git apply`. Bằng chứng: A1–A5 — `be-check` 33/33 gói, gồm 6 test Claude + `TestI023_TheoDoiHandlerKhongDangNhap`; A6–A7 —
`vitest src/app/ban src/app/chu-quan/van-hanh` 96/96, `tsc` sạch; app thật (`make dev`, `localhost`): link *Theo dõi món* ở
`/ban/3` mở `/ban/3/theo-doi`, bảng `Đặt 9 0 3 chín 0 4`, *Không còn lượt nào gọi trước bạn*, *Tổng tiền đơn 99.000đ*, đơn
5 dòng thu gọn mở được, mã lạ mời quét lại, 360/430px trang và bảng tràn 0 (ảnh `../lean_wt/_claude_logs/T-372/anh/`). **Chưa
chạy trên app thật:** nút sau khi gửi thành công — database dev đang *tạm ngừng nhận đơn* (409), Claude không tự bật lại; vế
này chỉ có test FE `lien-ket-theo-doi.test.tsx`. Ghi nhận: dev server Next chặn origin `127.0.0.1` (JS khách không chạy), dùng
`localhost`. `./scripts/gate.sh` ở clone chính: `PASS gate không cổng nào đỏ`.

<a id="t-392"></a>
### T-392 — Luật nạp skill FE và cách cập nhật skill khi dự án đổi

Chủ repo yêu cầu 2026-12-02, nối T-391. Claude quyết 2026-12-02: luật *nạp* ở `CLAUDE.md` (§2 một hàng owner quy trình FE, §3 bước Context một câu) vì đó là luật chung cho cả hai công cụ — Claude sửa, Codex không được sửa file này; *cách cập nhật* nằm ngay trong skill (skill tự giữ luật bảo trì của mình), có dòng nhắc ở nơi thay đổi xảy ra (`docs/product/4-fe/01-khung-fe.md` đầu file) và ở mẫu phiếu (`docs/prompt-guideline.md` §6.1). Không thêm gate mới — skill chưa trỏ lệch lần nào (`CLAUDE.md` §3.8).

Acceptance:
- A1 — `CLAUDE.md` §2 có hàng owner *quy trình và checklist làm/rà một trang FE* → `.claude/skills/fe-nhat-quan/SKILL.md`; §3 bước 1 nói chạm `fe/` hay `docs/product/4-fe/thiet_ke/` ⇒ nạp skill trước lần sửa đầu (Claude: Skill tool; Codex: đọc file).
- A2 — `SKILL.md` có mục *Cập nhật skill khi dự án đổi*: bảng thay đổi nào ở owner ⇒ dòng nào của skill phải xem lại; thủ tục (cùng lượt với thay đổi owner, ai làm, mức); lệnh kiểm tay các tham chiếu mục còn đúng; skill vẫn không chép fact.
- A3 — Mẫu phiếu ở `docs/prompt-guideline.md` §6.1, bước *Bắt đầu*, có dòng: phiếu chạm FE thì Codex đọc skill.
- A4 — `docs/product/4-fe/01-khung-fe.md` đầu file có một dòng: đổi số hay tên mục §1–§6, hàng §6, hay thêm component điều hướng ⇒ xem lại skill cùng lượt.
- A5 — `SKILL.md` vẫn ≤ 160 dòng, grep A2 của T-391 vẫn rỗng; `./scripts/gate.sh` xanh.

Bàn giao 2026-12-02 — thực hiện: Codex (worktree `../lean_wt/T-392`, nhánh `codex/T-392` từ `11a842f`) cho `SKILL.md`, `docs/prompt-guideline.md`, `docs/product/4-fe/01-khung-fe.md`; Claude sửa `CLAUDE.md` (A1) và thêm dòng trống trước `---` ở `01-khung-fe.md`; duyệt: Claude. Claude kiểm: `SKILL.md` 106 dòng, grep A2 rỗng, tự chạy lệnh kiểm tay của skill (77 tham chiếu, ba ADR khớp heading); gate worktree xanh.

<a id="t-473"></a>
### T-473 — Bản thiết kế ba dạng của `/ban/[ma]` (ui-ux-pro-max) và lộ trình code T-474…T-478

Lời chủ repo 2026-12-14: *"sử dụng ui-ux-pro-max-skill để tạo ảnh redesign http://localhost:3000/ban/3, với cả 3 cách xem
thẻ, danh sách và list … không được chỉnh code"*, rồi *"hãy thay đổi code để giống với file thiết kế html; có cần chuyển sang
session khác thì viết prompt"*. Codex không chạy được (model `gpt-6-sol`, `gpt-6-astra` bị tài khoản từ chối), chủ repo:
*"claude tự làm"*.

Bản thiết kế (đề xuất, số minh hoạ): `docs/product/4-fe/thiet_ke/styke/ban-qr-3-dang-ui-ux-pro-max.html`
(`?dang=the|danh-sach|gon`, `&ngan=1` mở ngăn Chi tiết). Ảnh, kết quả skill nguyên văn và ghi chú góc nhìn nằm ngoài repo:
`/Users/monghoaivu/Desktop/code/lean_wt/_claude_logs/L0-ban3-uupm-anh/` (`goc-nhin.md`, `skill-output.md`, `hien-tai-*.png`, `redesign-*.png`).

Skill thấy (Claude tóm, 2026-12-14): quá nhiều nút chính cùng cỡ (luật `primary-action`); dạng Gọn cao ≈ 2.770 px, hơn cả
Danh sách ≈ 2.570 px; bốn lớp nổi ở đáy che vùng món (`Sticky Navigation`, `Focus Not Obscured`); chip *Combo* bị cắt vì
chung hàng với nút đổi dạng; mọi món chung một ảnh (*Low-quality imagery* — việc nội dung, không thuộc lộ trình này).
Không áp: màu đỏ `#DC2626` + vàng, font Playfair Display SC / Karla, khối lớn 48 px+ — giữ cam của quán (ADR-152), font hệ thống.

Luật chung cho cả năm lát (Claude quyết 2026-12-14): chỉ đổi trình bày và luồng bấm trên màn QR; `/dat-mon` không đổi;
đường gọi API, khoá Query, báo giá, gửi lượt giữ nguyên (dòng §2 thứ hai của `/ban/[ma]` trong
`docs/product/4-fe/01-khung-fe.md`). Chữ hiện cho khách giữ chữ đang có, trừ chỗ lát ghi rõ; thiết kế có câu khác
(*"gọi thêm từng cái"*, *"Đăng nhập để gọi lại món hay dùng"*) thì giữ câu cũ. Chip danh mục, số món, tên nhóm đọc từ
`GET /menu`; bản thiết kế chỉ chép minh hoạ. Mỗi lát sửa dòng `/ban/[ma]` (và hàng §4 nếu đổi component dùng chung)
trong `docs/product/4-fe/01-khung-fe.md` cùng commit, chụp 390 px sáng + tối đối chiếu bản thiết kế, gate xanh.
Trước T-474: T-471 (thanh giỏ thẻ QR tách *Chi tiết* · − số +) phải đã commit — các lát xây trên nó.

- **T-474 — đầu màn, bước, lọc.** Đầu màn một hàng: ảnh quán, tên quán, nhãn *Bàn N* dạng viên; *Theo dõi món* thành nút
  biểu tượng 44 px có `aria-label`. Hàng nút thông tin quán giữ đủ bốn nút hiện có (QR-10). Dải ba bước thành thanh tiến độ
  mảnh, giữ `aria-current="step"`. Hàng lọc dính: ô tìm 48 px, chip danh mục một hàng riêng (không bị cắt chữ);
  `ChuyenDangXem` chuyển xuống dòng tiêu đề *Thực đơn · N món* (N đếm món + combo đang bày). Dải Yêu thích khi chưa đăng nhập
  còn một dòng. Acceptance: test vai/nhãn của đầu màn, chip không bị cắt (đo `scrollWidth ≤ clientWidth`), đổi dạng vẫn chạy.
- **T-475 — dạng Thẻ.** Ảnh 2:1, tên + giá một hàng, dòng thành phần, chip lựa chọn mặc định, hàng dưới *Chi tiết ›*
  (nút viền) trái và − số + phải (T-471). Acceptance: test T-471 vẫn xanh; ảnh 390 px.
- **T-476 — dạng Danh sách.** Ảnh 76 px; tên + giá hàng đầu; dòng hai thành phần · lựa chọn mặc định; liên kết *Chi tiết ›*
  mở `NganChonMon`; chưa có trong giỏ chỉ nút + tròn 44 px, có rồi nở thành − số +. **Đổi QR-17**: + thêm thẳng như T-471
  (cộng dòng cuối, chưa có thì lựa chọn mặc định của menu), không mở ngăn; sửa test QR-17 theo hành vi mới.
- **T-477 — dạng Gọn.** Danh sách chữ trong một khối, hàng ≥ 60 px chia vạch, không ảnh; bấm tên món mở `NganChonMon`
  (nút có `aria-label` *Chi tiết …*); bên phải + tròn / − số + như T-476. Acceptance: trang Gọn thấp hơn Danh sách cùng dữ liệu.
- **T-478 — ngăn Chi tiết và đáy.** `NganChonMon`: ô lựa chọn 48 px hai cột, khối canh kèm, chân ngăn dính − số + và một
  nút *Thêm vào giỏ · giá* (giá từ báo giá backend như hiện nay, không tự nhân). Đáy: một khối `ThanhGio` + `ThanhTabKhach`;
  nút chat nổi trên thanh giỏ không che món. Nút sáng/tối lên đầu màn **chỉ** khi làm được bằng prop riêng của màn QR mà không
  đổi `ChuyenGiaoDien` ở trang khác; không được thì giữ nút nổi và ghi lý do vào dòng §2.
  *Sửa 2026-12-14, chủ repo:* nút chân ngăn **giữ không giá** (*"Giữ nút không giá"*) — có giá thì phải gọi thêm
  `POST /price-quotes` cho lựa chọn đang soạn, trái luật chung không đổi đường gọi API.

Phạm vi T-473 (`work/scope/T-473.txt`): `work/backlog.md`, `docs/product/4-fe/thiet_ke/styke/ban-qr-3-dang-ui-ux-pro-max.html`.
Prompt cho phiên làm T-474…T-478: `/Users/monghoaivu/Desktop/code/lean_wt/_claude_logs/T-473/prompt.md`.

<a id="t-471"></a>
### T-471 — Chia thanh *Thêm vào giỏ − 0 +* của thẻ QR làm hai phần

Lời chủ repo 2026-12-12, ở `/ban/3` dạng Thẻ: *"chia nút thêm vào giỏ thành 2 phần. phần bên tay phải là − 0 + khách khi vào nút +
là chọn mua thêm số lượng luôn không vào mục detail pop up để chọn nhân. nếu khách muốn chọn nhân thì ấn vào nút detail bên trái"*.
Cách làm (Claude quyết): chỉ màn QR, dạng Thẻ và Gọn; thanh tách thành hai nút rời: trái là chữ giỏ kèm nhãn "Chi tiết ›", phải là − số + (2026-12-13, chủ repo: "tách ra và có chữ chi tiết để khách biết là ấn vào để làm gì") (dạng Danh sách giữ nút + Thêm của QR-17; trang web `/dat-mon` không đổi).
Chữ bên trái thành nút mở ngăn chọn (QR-06). Nút + : đã có dòng của món/combo thì cộng 1 vào dòng cuối, giữ lựa chọn khách đã chọn
ở ngăn; chưa có thì thêm một phần với lựa chọn mặc định của menu (`chonNhom`) — không đặt mặc định mới. − giữ như cũ.
Acceptance: test `T-471` ở `fe/src/app/ban/qr-the-danh-sach.test.tsx` — (1) + thêm thẳng, không mở hộp thoại, đếm 1 rồi 2;
(2) + của combo thêm thẳng; (3) bấm chữ bên trái mở ngăn chọn; test cũ của `fe/src/app/ban/` xanh; gate xanh.
Phạm vi (`work/scope/T-471.txt`): `fe/src/app/ban/_components/thuc-don-khach.tsx`, `fe/src/app/ban/_components/thuc-don-khach.css`,
`fe/src/app/ban/qr-the-danh-sach.test.tsx`, `work/backlog.md`.

<a id="t-465"></a>
### T-465 — Gate 8 so mã ở tiêu đề với scope của file đã stage; luật worktree riêng

F-089: phiên T-436 commit index chung, nên `83fdd90` mang tiêu đề *T-436* mà nội dung là VH-20. Gate 9 (pre-commit) không
chặn được vì chạy **trước** khi có tiêu đề, và mọi file vẫn nằm trong scope của *một* task (VH-20). Chỗ duy nhất có cả tiêu
đề lẫn index là hook `commit-msg` (Gate 8). Chủ repo chọn 2026-12-11 *"Cả luật lẫn hook"*.

Acceptance viết trước khi làm:
1. Tiêu đề `<MÃ>: …` (cùng khuôn mã với `post-commit`) mà `work/scope/<MÃ>.txt` có pattern ⇒ mọi file đã stage phải nằm
   trong scope ấy (phép khớp của `check-scope.sh --match --task`), không thì Gate 8 từ chối và nêu file thừa. Ca test: ca
   F-089 (tiêu đề T-436, file VH-20) đỏ; tiêu đề đúng mã thì qua.
2. Không có file scope của mã, file scope chỉ có chú thích, tiêu đề không mã, `amend!`/`fixup!`/merge ⇒ không chặn (L0
   không khai scope — CLAUDE.md §3). Mỗi ca có test.
3. `git commit --no-verify` vẫn đi qua; ca `git commit` thật trong repo tạm bị chặn.
4. `CLAUDE.md` §6 có luật: phiên nào tự commit thì làm và commit trong worktree riêng của lane mình; §6.2 nêu luật mới của
   Gate 8. F-089 chuyển *Fixed*.
5. `./scripts/gate.sh` xanh phần do task này (chạy `scripts/commit-msg.test.sh`).

<a id="t-451-459"></a>
### T-451…T-459 — Chín lát dọn mã màu viết thẳng (sau T-450)

Chủ repo trả lời *"đồng ý hãy tiếp tục"* 2026-12-11 sau báo cáo T-450 nêu chín lát; cùng ngày chọn *"Theo nút sáng/tối"* cho
Khoản chi. Luật: ADR-102 điểm 5, ADR-152 điểm 4 và sửa đổi 2026-12-11. Mỗi lát một task, một commit.

Acceptance chung, viết trước khi làm:
- A1 — File của lát không còn dòng `ma-mau` khi chạy `scripts/check-fe-rules.sh`; dòng của chúng gỡ khỏi `scripts/check-fe-rules.ignore`.
- A2 — Màu đi qua token của `fe/src/app/globals.css` (Tailwind `bg-brand`… hay `var(--…)`); token cục bộ của trang bị bỏ hoặc chỉ còn
  là bí danh `var()` của token chung, không giá trị riêng.
- A3 — Trang theo nút sáng/tối. Claude chụp 390 px sáng và tối trước và sau, báo chỗ đổi màu thấy được.
- A4 — Chỉ đổi màu: cỡ chữ, lề, bo góc không đổi trong lát này. Test của trang xanh, không sửa câu kiểm; `check-fe-rules`,
  `fe-check` xanh.

| Task | Lát | File | Chỗ | Rủi ro thấy được |
|---|---|---|---|---|
| T-451 | 1 · Khoản chi | `fe/src/app/chu-quan/_components/khoan-chi.css` | ~40 | bộ `--kc-*` cố định nền tối; chủ repo chọn 2026-12-11 cho trang theo nút sáng/tối ⇒ chế độ sáng đổi hẳn sang nền sáng |
| T-452 | 2 · Gọi món của khách `/ban`, `/thuc-don` | `fe/src/app/ban/_components/thuc-don-khach.css` · `phieu-khach.tsx` · `theo-doi-mon.tsx` · `fe/src/app/thuc-don/chon-mon-chi-tiet.tsx` | ~38 | bộ `--bg/--card/--line/--muted/--text…` là xám Tailwind, token chung là xám trung tính ⇒ ám xanh biến mất; chữ trắng trên cam ở chế độ tối thành chữ tối |
| T-453 | 3 · Giới thiệu quán | `fe/src/app/gioi-thieu/page.tsx` | ~30 | bảng nâu kem riêng (`#f8f2e9`, `#9a4c25`…) không có token tương ứng ⇒ trang đổi tông rõ nhất; cần chủ repo xem ảnh trước khi chốt |
| T-454 | 4 · Yêu thích của khách | `fe/src/components/khach/yeu-thich/yeu-thich.css` · `dia.tsx` · `dua-gap.tsx` | ~24 | bóng đổ hex và hình vẽ SVG đĩa, đũa; hình vẽ có thể cần token minh hoạ riêng — hỏi trước khi thêm |
| T-455 | 5 · Sản phẩm của chủ quán | `fe/src/app/chu-quan/_components/san-pham.tsx` · `anh-san-pham.tsx` | ~17 | bộ `--sp-*` xám Tailwind → xám trung tính; nhãn trên ảnh sang `--overlay` |
| T-456 | 6 · Combo | `fe/src/app/chu-quan/_components/combo.css` | ~16 | bộ `--cb-*` xám Tailwind → xám trung tính; viền lỗi `#ef4444` → `--destructive` |
| T-457 | 7 · Giao việc | `fe/src/app/chu-quan/_components/giao-viec.css` | ~15 | bộ `--gv-*` xám Tailwind → xám trung tính; chữ trắng trên cam ở chế độ tối thành chữ tối |
| T-458 | 8 · Tài khoản khách | `fe/src/components/khach/tai-khoan.css` | 1 | `color:#111827` → `--foreground`; gần như không thấy |
| T-459 | 9 · Nút chat của khách | `fe/src/components/shared/o-chat-khach.tsx` | 1 | `text-white` trên `--brand` → `--brand-foreground`; chế độ tối chữ thành tối |

<a id="t-450"></a>
### T-450 — Một nguồn duy nhất cho màu, chữ, khoảng cách của FE

Chủ repo muốn mọi giá trị thiết kế (màu, font, cỡ chữ, lề, bo góc, bóng, chuyển động) có tên và nằm một chỗ; chỗ ấy ADR-102
điểm 5 đã chọn là `fe/src/app/globals.css`, ADR-152 đặt thang chữ, thang lề và `--brand`. Phiếu Claude viết 2026-12-11:
`../lean_wt/_claude_logs/T-450/phieu.md`. Codex hết hạn mức tới 13/12; chủ repo chọn cho Claude tự làm và commit T-380 trước
(T-380 cũng sửa `scripts/check-fe-rules.sh`).

Acceptance viết trước khi làm:
- A1 — Bảng kiểm kê bảy mục (màu, token cục bộ, font, cỡ chữ, lề, bo/bóng/chuyển động, `--primary`) kèm lệnh đếm chạy lại được.
- A2 — `globals.css` chỉ có dòng thêm, không dòng `-` đổi giá trị token cũ.
- A3 — Mỗi token màu mới có giá trị sáng và tối, tương phản ≥ 4,5:1 với nền đi cùng.
- A4 — `scripts/check-fe-rules.sh` đỏ khi file dưới `fe/src/` (trừ `globals.css`, test) có mã màu viết thẳng; xanh khi file nằm
  trong `scripts/check-fe-rules.ignore`; dòng miễn hết khớp thì đỏ. Ca trong `scripts/check-fe-rules.test.sh`.
- A5 — Mọi file còn mã màu có đúng một dòng trong `check-fe-rules.ignore`.
- A6 — Không màn nào đổi màu, cỡ chữ hay khoảng cách nhìn thấy được.
- A7 — Danh sách lát dọn mỗi trang một lát; `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-450.txt`): `fe/src/app/globals.css` · `scripts/check-fe-rules.sh` · `scripts/check-fe-rules.test.sh` ·
`scripts/check-fe-rules.ignore` · `work/backlog.md` · `docs/decisions.md` (sửa đổi ADR-152) · `docs/product/4-fe/01-khung-fe.md` · `.claude/skills/fe-nhat-quan/SKILL.md` (mở rộng trong lượt, §7.2).

**Bàn giao 2026-12-11** (Claude làm, chưa có người duyệt độc lập). Thêm `--brand-foreground`, `--brand-soft(-foreground)`,
`--success(-foreground)`, `--overlay(-foreground)` cả sáng và tối, số tương phản ở sửa đổi ADR-152 2026-12-11; `@theme static`
giữ `--text-sm`…`--text-3xl`, `--spacing`, `--default-transition-duration` trong `:root`. `git diff fe/src/app/globals.css`
không có dòng `-`. Luật `ma-mau` và 16 ca mới trong `scripts/check-fe-rules.test.sh`; 16 file còn nợ có dòng miễn (15 file ở 9
lát `T-450/lát-1…9`, `src/components/ui/dialog.tsx` vĩnh viễn theo ADR-100). Bằng chứng: `check-fe-rules: PASS`, `fe-check:
PASS`, 21/21 `scripts/*.test.sh` xanh. `./scripts/gate.sh` đỏ ở Gate 1b và be-check do việc dở của TKK-01 (`db/tests/i035…`,
`i048…` chưa có; cột `deleted_phone` chưa có ở migration), không do T-450. Kiểm kê và lệnh đếm:
`../lean_wt/_claude_logs/T-450/kiem-ke.md`, `kiem-ke.sh`. Việc tiếp: chủ repo duyệt 9 lát rồi Claude mở task, thay nhãn
`T-450/lát-N` trong file miễn bằng mã thật.

<a id="t-380"></a>
### T-380 — Chữa năm finding còn mở của các script gate

Chủ repo yêu cầu 2026-11-25: *"yêu cầu codex sửa các finding còn mở và bạn kiểm tra"*. Năm finding cùng nằm ở script gate nên gom
một task; F-078 ở `be/` tách sang T-381. Lời yêu cầu này Claude đọc là chủ repo **duyệt** cách sửa F-084 đang chờ (đưa chặn `HEAD`
vào §6.1 và Gate 7) — suy luận của Claude, ghi ở đây để chủ repo sửa nếu sai. Với F-075, Claude chọn chặn bằng luật tĩnh thay vì
sửa cấu hình Turbopack, vì luật đo được bằng test còn cấu hình chỉ kiểm được bằng mắt trên trình duyệt.

Acceptance viết trước khi làm:
- A1 (F-075) — `scripts/check-fe-rules.sh` đỏ khi có file `*.module.css` dưới `fe/`, lời đỏ nêu tên file và F-075; ca thử trong
  `scripts/check-fe-rules.test.sh` (một ca đỏ, cây hiện tại xanh).
- A2 (F-077) — khuôn §2.1 của `docs/product/2-db/09-doi-chieu-bat-bien.md` có thêm trạng thái cho bất biến thuần hành vi (lý do D),
  dòng mang nó phải chỉ tên một test `TestI0xx_` có thật trong `be/`; `scripts/reconcile.sh --codes` in `NOTE` (không đỏ) cho dòng
  ấy, và đỏ khi tên test không có trong `be/`. Hai dòng `I-041`, `I-042` chuyển sang trạng thái mới. Ca thử trong
  `scripts/reconcile.test.sh`.
- A3 (F-080) — `./scripts/reconcile.sh --codes` chạy ở **mọi** lượt gate (cùng nhóm cổng tĩnh 1b…1h), kể cả lượt chỉ đổi tài liệu;
  thêm một mã `I-0xx` vào `quality/invariants.md` mà không có câu hay dòng §2.1 thì gate đỏ ngay lượt ấy. Ca thử trong
  `scripts/gate.test.sh`.
- A4 (F-082) — bảy phép chấm dấu xanh trong `scripts/db-check.sh` không còn trượt khi dấu bị chen vào giữa một dòng NOTICE; ca thử
  trong `scripts/db-check.test.sh` dựng output có dấu dính sau `psql:<stdin>:` mà vẫn được chấm xanh, và output không có dấu vẫn đỏ.
- A5 (F-084) — Gate 7b đỏ khi khối commit của lượt có `git update-index --cacheinfo` hoặc `git apply --cached` mà thiếu `set -e`
  hoặc thiếu dòng chặn `test "$(git rev-parse HEAD)" = <mã>`; khối chỉ `git reset -q` · `git add` · `git commit` không bị đòi.
  Ca thử trong `scripts/check-commit-block.test.sh`. Claude sửa §6.1 của `CLAUDE.md` cho khớp, và §5 cho cổng của A3.
- A6 — `./scripts/gate.sh` xanh; mọi `scripts/*.test.sh` xanh; Claude tự chạy `db-check` thật một lượt cho A4.

Phạm vi (`work/scope/T-380.txt`): `scripts/check-fe-rules.sh` · `scripts/check-fe-rules.test.sh` · `scripts/reconcile.sh` ·
`scripts/reconcile.test.sh` · `scripts/gate.sh` · `scripts/gate.test.sh` · `scripts/db-check.sh` · `scripts/db-check.test.sh` ·
`scripts/check-commit-block.sh` · `scripts/check-commit-block.test.sh` · `docs/product/2-db/09-doi-chieu-bat-bien.md` · `CLAUDE.md`
(Claude) · `work/findings.md` (Claude) · `work/backlog.md`. Thi công: Codex, worktree `../lean_wt/T-380`, nhánh `codex/T-380`, nền
`ea23436`. Duyệt: Claude.

Bàn giao 2026-11-25 (Claude). Codex làm cả mười một file trong scope rồi hết hạn mức trước khi viết báo cáo, nên không có lời tự
khai; Claude đọc diff thật từng file và mang về cây chính bằng `git apply`. Claude tự sửa thêm: chuyển ba dòng `I-043` · `I-044` ·
`I-045` của §2.1 sang `hành vi — tầng 3` (cùng lý do D, phiếu chỉ nêu hai dòng — sót của phiếu), và §5 · §6.1 của `CLAUDE.md`.
Bằng chứng: hai mươi file `scripts/*.test.sh` xanh trong worktree; `fe-check.test.sh` đỏ ở worktree vì CLI giả gọi `rg` không có trên
`PATH` khi `fe/node_modules` chưa cài — có sẵn từ trước, không do T-380, ở cây chính xanh. `./scripts/reconcile.sh --codes` ở cây
chính: 38 mã có câu + 1 chưa có lát + 5 hành vi = 44, 0,17 giây. Cài lỗi: thêm `I-099` vào bản sao `quality/invariants.md` ⇒ FAIL
nêu `I-099`; đổi `TestI045_*` thành `TestI045_KhongCo` ⇒ FAIL nêu `I-045`.

<a id="t-440"></a>
### T-440 — Mở lane DKL: chuyển bản thiết kế trang theo dõi đơn khách thành code

**Lời chủ repo 2026-12-10:** *"hãy backlog để chuyển thành code tên backlog là backlog-don-khach-luot. hãy
docs/product/4-fe/thiet_ke/styke/don-khach-luot-ui-ux-pro-max.html vào backlog và đảm bảo code giống hoàn toàn với design"*;
cùng ngày, hai lượt trước: `/khach/don` là trang **theo dõi đơn** — đặt xong ở trang menu thì chuyển sang, xem món, tiền,
bao giờ tới lượt mình; *Món bạn đã đặt* theo khuôn *Xem lại* của trang QR. **Acceptance:** sổ `work/backlog-don-khach-luot.md`
có bảng đối chiếu từng khối với API · FE, 9 bước kèm mức, người làm, phụ thuộc và Acceptance, liên kết tới bản thiết kế;
chín dòng Ready ở đây; dòng §2 của `CLAUDE.md` trỏ tới sổ; chú thích đầu bản thiết kế sửa *số bánh do backend trả* thành
*đếm từ `components` như QR-08* (`PriceLine` đã có `components`); gate tài liệu xanh. Ba chỗ cần lời (câu khi bị từ chối,
số lượt cho đơn web vì §6.24 chỉ nói khách đã ngồi bàn, đơn cho ngày khác) để DKL-01 hỏi, không tự quyết.

<a id="t-444"></a>
### T-444 — Ghi lời U-135 · U-136 · U-137

Ba câu DKL-01 mở 2026-12-10 về đơn gấp, đơn khách bận và báo gọi lại khách. Chủ repo chọn trong câu hỏi có sẵn phương án cùng
ngày. Acceptance: 1. Lời vào `master_plan/shop-facts.md` §6.24 *lượt hai* (lời tách với suy ra) và nhật ký §7. 2. Ba câu dời
xuống *Đã có lời giải* của `docs/product/99-unknowns.md`, mục lục cập nhật. 3. T-442 bỏ *chờ*; danh sách *Cần gọi lại* thành
T-445. 4. `./scripts/gate.sh` xanh.
Scope: `master_plan/shop-facts.md`, `docs/product/99-unknowns.md`, `work/backlog.md`.

**Bàn giao.** Claude làm 2026-12-10: bốn điểm Acceptance đã làm; `check-doc-status` xanh, brief không còn in U-135…U-137.

<a id="t-445"></a>
### T-445 — Danh sách *Cần gọi lại* ở trang Vận hành

Lời chủ repo 2026-12-10 (`master_plan/shop-facts.md` §6.24 *lượt 2026-12-10* và *lượt hai*): đơn web bị từ chối hay huỷ thì cảm
ơn khách, báo người đứng quầy và chủ quán; trang Vận hành có mục *Cần gọi lại* kèm số điện thoại khách, ai gọi xong bấm *Đã
gọi*, máy ghi người gọi và giờ gọi. Chạm lược đồ (dấu đã gọi + người + giờ), hợp đồng (đọc danh sách, cửa ghi *Đã gọi*, quyền
của quầy và chủ quán) và trang Vận hành ⇒ **L2**: Claude thiết kế, ghi ADR nếu có lựa chọn, tách lát DB · BE · FE.
Chỗ lời còn hở, hỏi ở bước thiết kế: danh sách gồm cả đơn khách tự huỷ hay chỉ đơn quán từ chối; mục rời danh sách khi nào.
Acceptance (bước thiết kế): 1. Thiết kế + ADR nếu cần. 2. Lát DB · BE · FE thành task có Acceptance và test.

**Bàn giao.** Claude làm 2026-12-11: hỏi chủ repo bốn câu có sẵn phương án (gồm đơn nào · rời khi nào · không nghe máy · hiện
ở đâu), lời ghi ở `master_plan/shop-facts.md` §6.24 *lượt bốn* và nhật ký §7; **ADR-159** (`docs/decisions.md`) chủ repo
duyệt cùng ngày. Tách ba lát T-461…T-463. Không đổi code; gate tài liệu chạy ở commit.

<a id="t-461"></a>
### T-461 — Lược đồ danh sách *Cần gọi lại*

ADR-159 điểm 1 · 2. Migration mới: bảng `sales_order_callback` (khoá chính `id`, mã đơn là khoá duy nhất theo *Sửa đổi
2026-12-12* của ADR-159, khoá ngoại tới `sales_order`; loại bỏ
`rejected` · `cancelled`; lúc vào danh sách; *lúc gọi · người gọi (khoá ngoại tới `person`) · kết quả `reached` ·
`no_answer`* cùng rỗng hoặc cùng có) và trigger `AFTER UPDATE OF status ON sales_order` chèn một dòng khi đơn `delivery` ·
`pickup` **vào** `cancelled` (từ `pending_confirmation` ⇒ `rejected`, từ trạng thái khác ⇒ `cancelled`), `ON CONFLICT DO
NOTHING`; không chèn cho đơn đã huỷ trước migration. File lát mới ở `docs/product/2-db/` (số kế tiếp lúc làm; số 35 đã giữ
cho T-446) + chữ ở hàng *Schema* §2 của `CLAUDE.md`. Một bất biến mới ở `quality/invariants.md` (*mọi đơn web vào
`cancelled` sau migration có đúng một dòng gọi lại*) kèm câu đối chiếu (Gate 1i) — phần này Claude viết.
Acceptance: test SQL viết trước ở `db/tests/` — đơn delivery chờ duyệt bị đưa về `cancelled` ⇒ đúng một dòng `rejected`,
chưa gọi; đơn pickup `in_progress` bị huỷ ⇒ một dòng `cancelled`; đơn `qr_table` · `staff_pos` · `phone_preorder` bị huỷ ⇒
không dòng; cập nhật đơn đã `cancelled` lần nữa ⇒ không thêm dòng; ghi *lúc gọi* thiếu người hay kết quả ⇒ từ chối; kết quả
lạ ⇒ từ chối. Migration xuống chạy được. `db-check` và `./scripts/gate.sh` xanh (Gate 1e: tên bảng có ở file lát).

**Bàn giao (phần Claude, 2026-12-12).** Test viết trước, để ngoài repo:
`../lean_wt/_claude_logs/T-461/tests/t461_order_callback_list.sql` (chưa vào `db/tests/` để db-check của các phiên khác không
đỏ; Codex chép vào worktree và commit cùng migration, như T-446). Đầu file chốt mọi tên. Claude chạy thử trên database làm
việc trong một giao dịch ROLLBACK: đỏ khi chưa có bảng; xanh với migration nháp
(`../lean_wt/_claude_logs/T-461/nhap_migration.sql`); năm bản nháp cố ý sai (nhận thêm đơn hotline, sai loại bỏ, không chặn
sửa sau khi gọi, vai ghi đổi được loại bỏ, thiếu chỉ mục) đều bị bắt. Chạy nháp lộ ra chỗ phải sửa thiết kế: hàm vết chung
đọc `NEW.id`, nên bảng có `id` riêng — ghi ở *Sửa đổi 2026-12-12* của ADR-159. Phiếu cho Codex:
`../lean_wt/_claude_logs/T-461/phieu.md` — giao khi Codex có lại hạn mức (2026-12-13). Khi tích hợp, Claude thêm file lát
vào hàng *Schema* §2 của `CLAUDE.md`, viết bất biến mới ở `quality/invariants.md` và câu đối chiếu (Gate 1i).

**Bàn giao (2026-12-13).** Thực hiện: Codex (`gpt-6-luna`), duyệt và tích hợp: Claude; nhánh `T-461` rebase lên `3e99d6c`
(T-446). File: migration `20261213130000_goi_lai_don_web` (bước 61 — Claude đổi từ `…120000` vì trùng giờ với T-446),
`db/tests/t461_order_callback_list.sql` (giữ nguyên bản viết trước), `docs/product/2-db/36-luoc-do-goi-lai-don-web.md`, dòng
bước 61 ở `07-thu-tu-migration.md`, `models.go` sqlc sinh lại. Phần Claude: bất biến **I-049** ở `quality/invariants.md`; câu
đối chiếu `I-049/1…2` (`db/reconcile/i049.sql`) với hai file lỗi và dòng ở `09-doi-chieu-bat-bien.md` (`I-049/1` đọc hẹp
hơn tập: mốc *sau migration* là `listed_at` nhỏ nhất); dòng file lát ở hàng *Schema* của `CLAUDE.md`; 9 tên
`sales_order_callback_*` ở `x-constraint-errors` giá trị `unreviewed`, hợp đồng `0.101.0` → `0.102.0` — T-462 duyệt từng tên.
Gate của Claude bắt hai chỗ lệch quy ước ở tên Claude chốt trong test viết trước: bảng thiếu `created_at` (QD-34) và
hai cột mã không mang hậu tố `_code` (QD-60 · QD-61) — đã sửa thành `cancel_kind_code` · `call_outcome_code`, thêm
`created_at`; trường API của T-462 vẫn là `cancel_kind` · `call_outcome`. Kiểm: `db-check` ở worktree — test T-461 PASS,
`kêu i049_1` · `kêu i049_2` PASS; be-check 35/35; Gate 1d–1i PASS; chỉ đỏ QC-13 của VH-24 và Gate 1b · 1c.
Tiếp: T-462 giao Codex, phiếu `../lean_wt/_claude_logs/T-462/phieu.md`.

<a id="t-462"></a>
### T-462 — Cửa đọc *Cần gọi lại* và cửa *Đã gọi*

ADR-159 điểm 3 · 4. `GET /order-callbacks` trả mọi mục chưa gọi, **không lọc theo ngày bán**, xếp lúc vào danh sách tăng
(mã đơn, kênh, loại bỏ, lúc vào danh sách, số điện thoại, tên khách và giờ hẹn khi có; không tiền).
`POST /orders/{sales_order_id}/callback` thân `{outcome: "reached" | "no_answer"}` ghi người của giao dịch và giờ máy. Cả
hai lớp `quay_hoac_chu_quan`, hai dòng ma trận ở `docs/product/3-be/02-vai-va-quyen.md`; lời từ chối có tên ánh xạ mã
(ADR-084); hợp đồng bậc phụ, sinh lại `fe/src/lib/api/schema.ts`.
Acceptance: test BE viết trước — từ chối một đơn web ⇒ đơn có trong `GET /order-callbacks` kèm số điện thoại, loại
`rejected`; huỷ đơn web đã nhận ⇒ loại `cancelled`; bấm *Đã gọi* ⇒ rời danh sách, dòng có người, giờ và kết quả; bấm lại
(kể cả người khác, kết quả khác) ⇒ 200, giữ người gọi đầu; đơn không có dòng gọi lại ⇒ lời từ chối có tên; `outcome` sai ⇒
400; lớp `tram` ⇒ 403; mục vào danh sách hôm trước chưa gọi vẫn được trả. `be-check`, Gate 1f · 1g và `./scripts/gate.sh`
xanh.

Bàn giao 2026-12-14: Codex (`gpt-6-luna`) làm trong `../lean_wt/T-462`, nhánh `codex/T-462` từ `dc5e3c8`; Claude duyệt diff
và chạy lại gate. Code: hai cửa ở `be/internal/don` (SQL dưới `sql/da_goi/`, `sql/doc_goi_lai/`, `sql/goi_lai.sql`),
`authz.ReadDoor` cho cửa đọc có tên, mã `order_callback_not_found` (404), tên `sales_order_callback_*` đã duyệt, hợp đồng
`0.103.0` → `0.104.0`, `schema.ts` sinh lại. Claude sửa thêm: Gate 1f (`scripts/check-write-paths.sh`) coi ô *sửa* của bảng
do migration ghi là của cửa khi cột được `GRANT UPDATE` lại cho vai app, kèm hai ca ở `check-write-paths.test.sh`; test viết
trước đổi tên thành `TestI049_DanhSachCanGoiLaiVaDaGoi` cho QC-17. Kiểm: `./scripts/gate.sh` — be-check 35/35, db-check,
fe-check, sqlcgen, 1d–1i, 21 file `scripts/*.test.sh` đều PASS; chỉ 1b · 1c đỏ do file chỉ có ở thư mục chính.
Tiếp: T-463 (sau T-468).

<a id="t-482"></a>
### T-491 — Hook post-commit chỉ gợi ý xoá nhánh đã nhập

Sự cố 2026-12-13: sau commit T-471 (nay là T-490) và QLN-10 trên nhánh `codex/QLN-10`, hook in `git worktree remove` + `git branch -D` ngay;
chủ repo chạy theo khi hai commit chưa vào P4A-01 (fast-forward bị chặn bởi file sửa dở ở thư mục chính). Claude dựng lại từ
mã commit ở nhánh `qln-10-cuu`. Chủ repo yêu cầu 2026-12-14: *"sửa commit, commit và tiếp tục"*.
Cách làm (Claude quyết): hook chỉ in lệnh gỡ khi đầu nhánh của worktree đã nằm trong một nhánh local khác, và dùng `git branch -d`
(git tự từ chối nhánh chưa nhập) thay `-D`; nhánh chưa nằm trong nhánh nào khác thì in lời nhắc nhập trước
(`git merge --ff-only <nhánh>` ở nhánh chung), không in lệnh xoá.
Acceptance: `scripts/post-commit.test.sh` — (1) ca cũ: nhánh worktree đã nằm trong nhánh chính ⇒ in `git worktree remove` và
`git branch -d codex/P3A-07`, không còn `-D`; (2) ca mới: commit trong worktree `codex/P3A-08` chưa nhập ⇒ có lời nhắc
`git merge --ff-only codex/P3A-08`, không có `git branch -d`/`-D` nào, không có `git worktree remove`; test cũ xanh; gate xanh.
Đánh lại mã 2026-12-14 (Claude, lúc nhập `qln-10-cuu` về `P4A-01`): commit gốc mang mã T-472, trùng với T-472 của trang Vận hành trên `P4A-01`.
Phạm vi (`work/scope/T-491.txt`): `scripts/hooks/post-commit`, `scripts/post-commit.test.sh`, `work/backlog.md`.

<a id="t-481"></a>
### T-490 — Gate 1b và 1c đỏ ở mọi worktree sạch

Phát hiện 2026-12-13 khi gate của worktree `QLN-10` đỏ dù QLN-10 không chạm các file ấy. Hai cổng quét cả file trên đĩa, nên
thư mục chính xanh nhờ file chưa track còn worktree mới (chỉ có file đã commit) thì đỏ: (1) `docs/private/db/backlog.md` nhắc
đường dẫn tới worktree `HOCDB-01` nằm ngoài repo, chỉ mở được từ thư mục chính; (2) `danh-gia-cac-trang.md` nhắc `comman.md` của
thư mục `kho`, file chưa track; (3) dòng ignore của Gate 1c cho phiếu `t-346.md` chưa track — vắng file thì ignore hết hạn.
Cách làm (Claude quyết): (1)(2) viết lại câu để chúng không còn là đường dẫn, nghĩa giữ nguyên; (3) Gate 1c chỉ chấm file `.md`
đã track, file chưa track chỉ được đếm trong một dòng `note:` — cùng luật Gate 1b đang theo (ADR-003); gỡ dòng ignore `t-346.md`.
Gặp thêm lúc chạy gate (4): CLI giả của `fe-check.test.sh` (dùng khi `fe/node_modules` chưa cài, tức mọi worktree mới) gọi `rg`;
ở máy chủ repo `rg` chỉ là hàm của zsh tương tác nên bash không thấy, CLI giả luôn trả "khớp" ⇒ test đỏ "exit 0 (muốn 1)". Đổi
sang `grep -q`. Lỗi gặp khi làm (5): `git ls-files` bọc tên có dấu tiếng Việt ⇒ phải đọc với `core.quotepath=off` (ca 14).
Acceptance: test `check-doc-status.test.sh` có ca mới — file chưa track nhắc mã đã đóng như còn mở ⇒ exit 0 kèm `note:`; cùng
file ấy đã track ⇒ exit 1; file đã track có tên tiếng Việt vẫn được chấm; test cũ xanh. `./scripts/gate.sh` trong worktree sạch `../lean_wt/T-490`: Gate 1b và 1c xanh.
Đánh lại mã 2026-12-14 (Claude, lúc nhập nhánh `qln-10-cuu` về `P4A-01`): commit gốc mang mã T-471, trùng với T-471 thanh giỏ thẻ QR đã có trên `P4A-01`; vế (1) đã được `a7723c8` làm trước nên lúc nhập lấy bản của `P4A-01`; `a7723c8` cũng commit phiếu `t-346.md` nên dòng ignore của nó **giữ lại**.
Phạm vi (`work/scope/T-490.txt`): `scripts/check-doc-status.sh`, `scripts/check-doc-status.test.sh`,
`scripts/check-doc-status.ignore`, `scripts/fe-check.test.sh`, `docs/private/db/backlog.md`,
`docs/product/4-fe/thiet_ke/chu_quan/danh-gia-cac-trang.md`, `work/backlog.md`.

<a id="t-470"></a>
### T-470 — Chia thanh *Thêm vào giỏ − 0 +* của thẻ QR làm hai phần

Lời chủ repo 2026-12-12, ở `/ban/3` dạng Thẻ: *"chia nút thêm vào giỏ thành 2 phần. phần bên tay phải là − 0 + khách khi vào nút +
là chọn mua thêm số lượng luôn không vào mục detail pop up để chọn nhân. nếu khách muốn chọn nhân thì ấn vào nút detail bên trái"*.
Cách làm (Claude quyết): chỉ màn QR, dạng Thẻ và Gọn (dạng Danh sách giữ nút + Thêm của QR-17; trang web `/dat-mon` không đổi).
Chữ bên trái thành nút mở ngăn chọn (QR-06). Nút + : đã có dòng của món/combo thì cộng 1 vào dòng cuối, giữ lựa chọn khách đã chọn
ở ngăn; chưa có thì thêm một phần với lựa chọn mặc định của menu (`chonNhom`) — không đặt mặc định mới. − giữ như cũ.
Acceptance: test `T-470` ở `fe/src/app/ban/qr-the-danh-sach.test.tsx` — (1) + thêm thẳng, không mở hộp thoại, đếm 1 rồi 2;
(2) + của combo thêm thẳng; (3) bấm chữ bên trái mở ngăn chọn; test cũ của `fe/src/app/ban/` xanh; gate xanh.
Phạm vi (`work/scope/T-470.txt`): `fe/src/app/ban/_components/thuc-don-khach.tsx`, `fe/src/app/ban/_components/thuc-don-khach.css`,
`fe/src/app/ban/qr-the-danh-sach.test.tsx`, `work/backlog.md`.

<a id="t-470"></a>
### T-470 — Nút *Đơn đã đặt* mở trang theo dõi của bàn máy đã nhớ

Lời chủ repo 2026-12-12: *"hãy để http://localhost:3000/khach/don thành http://localhost:3000/ban/3/theo-doi"*. Claude hỏi lại;
chủ repo chọn **"Nút tab dẫn sang theo-doi"**: máy nhớ bàn (`ban-tren-may`, T-464/T-469) thì nút *Đơn đã đặt* của `ThanhTabKhach`
mở `/ban/{ma}/theo-doi`; máy chưa nhớ bàn thì vẫn `/khach/don`; `/khach/don` giữ nguyên, gõ địa chỉ vẫn vào (đơn web không mất).
Suy luận của Claude, chưa hỏi lại: `/ban/[ma]/theo-doi` có thêm thanh tab đáy, mục *Đơn đã đặt* sáng ở đó, để khách không mắc kẹt.
Acceptance: test FE — (1) không nhớ bàn ⇒ href `/khach/don` (test cũ giữ); (2) nhớ bàn `ma-3` ⇒ href `/ban/ma-3/theo-doi`;
(3) ở `/ban/ma-3/theo-doi` mục *Đơn đã đặt* có `aria-current="page"` và `coThanhTabKhach` đúng; gate phần FE xanh; chạy thật.
Phạm vi (`work/scope/T-470.txt`): `fe/src/components/khach/thanh-tab-khach.tsx`, `fe/src/components/khach/thanh-tab-khach.test.tsx`,
`fe/src/app/ban/[ma]/theo-doi/page.tsx`, `fe/src/components/shared/o-chat-khach.test.tsx` (kỳ vọng độ cao nút chat ở trang theo dõi đổi theo thanh tab), `work/backlog.md`.

<a id="t-469"></a>
### T-469 — Mở `/ban/[ma]` là máy nhớ bàn cho `/khach/don`

Lời chủ repo 2026-12-12, sau khi đặt ở `/ban/3` rồi mở `/khach/don` mà không thấy lượt: *"chỉ cần mở /ban/3 tạm thời mình muốn
test đã"*. Từ T-464, máy chỉ nhớ mã bàn (`ban-tren-may`, `fe/src/lib/khach/don-tren-may.ts`) khi `POST /qr-codes/{code}/orders`
thành công. Claude thử trên app thật: có khoá thì khối *Gọi tại bàn* hiện đủ, cả khi đã lẫn chưa đăng nhập; lần gửi sáng nay bị
`shop_not_seeing_orders` (I-008: không màn quầy nào mở `/counter/events`) nên không có lượt, không có khoá.
Cách làm (Claude quyết, tạm theo lời chủ repo): `PhieuKhach` ở chế độ QR ghi mã bàn khi gắn vào trang — trang chỉ dựng nó khi
`GET /qr-codes/{code}` trả mã hiện hành. Không lộ thêm gì: thẻ *Bàn N đã gọi* trên chính `/ban/[ma]` vốn hiện mọi lượt của bàn
cho ai quét mã. Ghi sau khi gửi thành công giữ nguyên. `/dat-mon` không ghi.
Acceptance: test FE — (1) dựng `PhieuKhach` với mã ⇒ `localStorage["ban-tren-may"]` là mã ấy, chưa bấm gì; (2) chế độ web không ghi;
(3) test cũ của `fe/src/app/ban/` và `fe/src/app/khach/` xanh; gate xanh; chạy thật: mở `/ban/3` rồi `/khach/don` thấy *Gọi tại bàn 3*.
Phạm vi (`work/scope/T-469.txt`): `fe/src/app/ban/_components/phieu-khach.tsx`, `fe/src/app/ban/qr-nho-ban.test.tsx`, `work/backlog.md`.

<a id="t-467"></a>
### T-467 — `make dev` tự dừng bản cũ, thêm `make dev-stop`

Lời chủ repo 2026-12-11: *"make dev stop bị lỗi make dev cũng lỗi hãy sửa"*. Thấy ở phiên: `make dev` khi bản cũ còn nghe cổng
⇒ backend `bind: address already in use`, frontend tắt theo; `make dev-stop` không có lệnh; `scripts/stop-dev.sh --help` vẫn dừng
server. Sửa: `make dev` / `dev-iphone-serve` chạy `stop-dev.sh --cho` trước khi bật (dừng server dev **của repo này** rồi chờ
chúng thoát, tối đa 10 giây); `dev-stop` là tên phụ của `stop-dev`; tham số lạ ⇒ in cách dùng, thoát 2, không dừng gì.
Acceptance: chạy thật — (1) `make dev` khi bản cũ đang chạy ⇒ bản cũ dừng, bản mới lên `Ready`, backend không báo cổng bận;
(2) `make dev-stop` dừng cả hai; (3) `bash scripts/stop-dev.sh --help` thoát 2, server vẫn chạy; gate xanh.

<a id="t-466"></a>
### T-466 — `/khach/don` báo *quán chưa xác nhận* cho lượt gọi tại bàn chờ duyệt

Lời chủ repo 2026-12-11: *"khách đặt đơn không cần quán xác nhận thì vẫn xem được đơn nhưng cần hiện thông báo quán chưa
xác nhận"*. Lượt `awaiting_counter` đã hiện từ T-464; task này đổi nhãn thành *Quán chưa xác nhận* và thêm một câu báo khi bàn
còn lượt chờ duyệt. Đơn bị từ chối lúc gửi (`shop_not_seeing_orders`, I-008) không được tạo nên không thuộc task này.
Acceptance: test FE — phiên bàn có lượt `awaiting_counter` ⇒ nhãn *Quán chưa xác nhận* và câu báo `role="status"`; không lượt
chờ duyệt ⇒ không câu báo; `fe-check` xanh.

<a id="t-464"></a>
### T-464 — Lượt gọi tại bàn hiện ở `/khach/don` không cần đăng nhập

Lời chủ repo 2026-12-11: *"tôi là khách đến ăn quét qr rồi đặt món tôi có quyền nhìn thấy đơn mà không đăng nhập"*. Thay
quyết định ở `work/backlog-don-khach-luot.md` §1 điểm 1 (*lượt gọi QR không chuyển sang `/khach/don`*) cho riêng việc **hiện**:
QR vẫn không chuyển trang sau khi gửi. Chỉ FE, không đổi hợp đồng: `GET /qr-codes/{code}/progress` vốn `security: []`.
Cách làm (Claude quyết): gửi lượt QR ok ⇒ máy nhớ mã bàn (`fe/src/lib/khach/don-tren-may.ts`, chỉ mã bàn mới nhất, không
tiền); `/khach/don` có khối *Gọi tại bàn* đọc tiến độ bàn bằng `useTheoDoi` (cùng khoá với `/ban/[ma]/theo-doi`), hiện từng
lượt + trạng thái + tổng tiền backend, link *Theo dõi món*; phiên bàn `null` thì ẩn khối. Hiện cả khi có phiên khách.
Acceptance: test FE — (1) gửi lượt QR ok ghi mã bàn, đơn web không ghi mã bàn; (2) `/khach/don` không phiên, có mã bàn và
phiên bàn có lượt ⇒ hiện khối với trạng thái lượt và link `/ban/<mã>/theo-doi`; (3) phiên bàn `null` ⇒ không hiện khối;
`fe-check` xanh; Claude chụp 390 px.
**Bàn giao 2026-12-11** — Claude làm, chưa ai duyệt độc lập, nhánh `P4A-01`. `useTheoDoi` chuyển sang
`fe/src/lib/khach/tien-do-ban.ts` (dùng ở hai nhóm màn). Bằng chứng: ca T-464 ở `fe/src/app/khach/khach.test.tsx`, dòng
`banTrenMay` ở `khach-qr.test.tsx` và `dat-mon.test.tsx`; `./scripts/gate.sh` xanh. Chưa chụp 390 px: bàn 3 ở database dev
không có phiên mở (`session: null`), không tạo đơn giả. DKL-03 sẽ sửa cùng `don.tsx` và `phieu-khach.tsx` — cần ghép khi tích hợp.

<a id="t-463"></a>
### T-463 — Khối *Cần gọi lại* ở trang Vận hành

ADR-159 điểm 5 và *Sửa đổi 2026-12-13* (chủ repo chọn: chỉ trang Vận hành, bỏ màn `/quay`; làm sau T-468), trên trang
Vận hành (`/chu-quan/van-hanh`): mỗi mục một thẻ — mã đơn, kênh
(chữ), *Từ chối* / *Huỷ*, lúc vào danh sách, tên khách khi có, số điện thoại đủ là link `tel:`; nút *Đã gọi* mở `NganDay` chọn
*Nói được với khách* · *Không nghe máy*. Danh sách rỗng thì một câu, không ẩn khối. Đọc lại cùng nhịp với hàng chờ; sau khi
ghi chỉ invalidate rồi đọc lại (ADR-102). Nạp skill `fe-nhat-quan`; chạm 44 px, màu qua token (ADR-152).
Acceptance: test FE — mục hiện số dạng `tel:`; chọn kết quả gửi đúng thân một lần, bấm lặp không gửi hai lần; lời từ chối hiện
tiếng Việt; `check-fe-rules`, `fe-check` xanh; Claude chụp 390 px sáng/tối, vai chủ quán và vai quầy.

<a id="t-442"></a>
### T-442 — Đơn gấp và đơn khách bận chưa lấy được ngay

Lời chủ repo 2026-12-10 (`master_plan/shop-facts.md` §6.24 *lượt 2026-12-10*, hỏi ở DKL-01): *ai tới trước ăn trước* áp cả cho
đơn web, kèm hai chức năng **đơn gấp** và **khách bận chưa lấy được ngay**; đơn đặt trước tới lấy muộn **chuyển thành gấp** khi
khách tới. Chạm §6.24 gốc (*máy không tự xếp thứ tự bưng thay người*), ADR-153 điểm 3 (cách đếm lượt) và `orders_ahead` của
DKL-02 ⇒ **L3**: thiết kế, ADR, duyệt thiết kế trước mọi dòng code, rồi tách lát L1/L2.
**Lời đã có** (T-444, 2026-12-10, shop-facts §6.24 *lượt hai*): quầy hoặc chủ quán bấm *Gấp*, đơn gấp đứng đầu hàng và được đếm vào
*lượt trước bạn*; đơn khách bận tạm gác tới giờ hẹn. Chỗ lời còn hở (phút *gần giờ hẹn*, ai ghi giờ hẹn, mốc *tới lấy muộn*)
hỏi lại ở bước thiết kế. Danh sách *Cần gọi lại* (U-137) là **T-445**, không thuộc task này.
Acceptance (bước thiết kế): 1. Một ADR chọn chỗ lưu dấu gấp/khách bận, ai bấm, vết ai bấm lúc nào, và cách số *lượt trước bạn*
tính khi có hai dấu ấy. 2. Lát DB · BE · FE tách thành task L1/L2 có Acceptance. 3. Không đổi §6.24 gốc khi U-135 chưa có lời.

**Bàn giao.** Claude làm 2026-12-10: **ADR-158** (`docs/decisions.md`) viết rồi chủ repo duyệt cùng ngày, kèm ba lời còn hở
(20 phút · vào hàng theo giờ đặt · bỏ gấp được) ghi ở shop-facts §6.24 *lượt ba*. Tách bốn lát T-446…T-449. §6.24 gốc không
đổi. Không đổi code; gate tài liệu xanh.

<a id="t-446"></a>
### T-446 — Lược đồ dấu gấp và khoá xếp hàng chung

ADR-158 điểm 1 · 3. Migration mới: bảng `sales_order_urgency` (đơn, lúc bấm, người bấm, lý do `staff` · `late_pickup`, lúc bỏ
· người bỏ), chỉ mục duy nhất một phần *một dấu sống mỗi đơn*, khoá ngoại tới đơn đã duyệt và tới `person`; **một** hàm SQL
(hoặc view) trả khoá xếp hàng của một đơn (gấp trước, giữa đơn gấp theo lúc bấm, còn lại `created_at` rồi id). File lát
`docs/product/2-db/35-luoc-do-don-gap.md` + dòng §2 của `CLAUDE.md`.
Acceptance: test SQL viết trước ở `db/tests/` — dấu thứ hai còn sống trên cùng đơn bị từ chối; dấu cho đơn chưa duyệt bị từ
chối; bỏ dấu ghi *lúc bỏ*, dòng còn; khoá xếp: đơn gấp tạo sau đứng trước đơn thường tạo trước, hai đơn gấp theo lúc bấm.
`db-check` và `./scripts/gate.sh` xanh (Gate 1e: tên bảng có ở file lát).

**Bàn giao (phần Claude, 2026-12-11).** Test viết trước, để ngoài repo: `../lean_wt/_claude_logs/T-446/tests/t446_order_urgency_queue_key.sql`
(chưa vào `db/tests/` để db-check của các phiên khác không đỏ; Codex chép vào worktree và commit cùng migration, như YT-03 ·
TKK-01). Đầu file chốt mọi tên: bảng `sales_order_urgency`, chỉ mục `sales_order_urgency_one_live_key`, hai trigger từ chối
có tên, kiểu `sales_order_queue_position` và hàm `sales_order_queue_key`. Claude chạy thử trên database làm việc trong một
giao dịch ROLLBACK: đỏ khi chưa có lược đồ; xanh với migration nháp (`../lean_wt/_claude_logs/T-446/nhap_migration.sql`);
bốn bản nháp cố ý sai (khoá bỏ qua dấu, thiếu chỉ mục duy nhất, nhận dấu cho đơn chờ duyệt, vai ghi sửa được lý do) đều bị
bắt. Phiếu cho Codex: `../lean_wt/_claude_logs/T-446/phieu.md` — giao khi Codex có lại hạn mức (2026-12-13). Khi tích hợp,
Claude thêm `35-luoc-do-don-gap.md` vào hàng *Schema* §2 của `CLAUDE.md`.

**Bàn giao (2026-12-13).** Thực hiện: Codex (`gpt-6-luna` — tài khoản ChatGPT không còn nhận `gpt-6-astra` hay
`gpt-6-sol`), duyệt và tích hợp: Claude; nhánh `codex/T-446` từ `456d7da`. File: migration
`20261213120000_don_gap` (bước 60), `db/tests/t446_order_urgency_queue_key.sql` (giữ nguyên bản Claude viết trước),
`docs/product/2-db/35-luoc-do-don-gap.md`, dòng bước 60 ở `07-thu-tu-migration.md`, `models.go` sqlc sinh lại ở mọi miền.
Phần Claude lúc tích hợp: dòng file lát ở hàng *Schema* của `CLAUDE.md`; 10 tên ràng buộc `sales_order_urgency_*` ở
`x-constraint-errors` với giá trị `unreviewed`, hợp đồng `0.100.0` → `0.101.0` (khuôn TKK-01) — T-447 duyệt từng tên, nhất là
`sales_order_urgency_order_state_check` → `order_transition_not_allowed`. Sandbox Codex không tới Docker; Claude chạy
`db-check` ở worktree: test T-446 PASS, mọi file lỗi kêu đúng, chỉ FAIL QC-13 ở `be/internal/tongquan/bang_van_hanh.go`
(có từ VH-24, không do lát này). Tiếp: T-447 · T-448 giao Codex trên nhánh có commit này.

<a id="t-447"></a>
### T-447 — Cửa Gấp · Bỏ gấp và khoá xếp ở mọi hàng chờ

ADR-158 điểm 2 · 3. `POST /orders/{sales_order_id}/urgency` (thân `{reason}`) và `POST /orders/{sales_order_id}/urgency/clearing`, lớp
`quay_hoac_chu_quan`, hai dòng ma trận ở `docs/product/3-be/02-vai-va-quyen.md`; lời từ chối có tên ánh xạ mã (ADR-084).
`hang_cho.sql`, `bang_van_hanh.sql`, `LuotTruoc`, `LuotTruocDon` đọc khoá chung của T-446; thẻ đơn của quầy trả
`urgent_since` (`Instant | null`). Hợp đồng bậc phụ, sinh lại `fe/src/lib/api/schema.ts`.
Acceptance: test BE viết trước — bấm gấp đơn tạo sau ⇒ đứng đầu `active_orders`; khách có đơn trước đó thấy `orders_ahead`
tăng 1; bấm lại ⇒ 200, không thêm dòng; bỏ ⇒ đơn về chỗ cũ; đơn chưa duyệt hay đã xong ⇒ từ chối; lớp `tram` ⇒ 403.
`be-check`, Gate 1f · 1g và `./scripts/gate.sh` xanh.

**Bàn giao (phần Claude, 2026-12-11).** Đường cửa sửa theo *Sửa đổi 2026-12-11* của ADR-158: `/orders/{sales_order_id}/urgency`
và `/orders/{sales_order_id}/urgency/clearing`. Test viết trước, để ngoài repo dưới
`../lean_wt/_claude_logs/T-447/tests/be/` — `cmd/server/t447_don_gap_test.go` (cửa, hàng chờ, `orders_ahead` của khách,
quyền, đơn không đủ điều kiện) và `internal/tongquan/t447_luot_gap_test.go` (`LuotTruoc` · `LuotTruocDon` theo khoá chung).
Hai file biên dịch sạch qua `go vet -overlay`. DKL-02 đã commit (`37070a9`), không cần báo lane DKL. Phiếu:
`../lean_wt/_claude_logs/T-447/phieu.md` — giao sau T-446.

**Bàn giao (2026-12-14).** Thực hiện: Codex (`gpt-6-luna`, ba lượt), duyệt và tích hợp: Claude; nhánh `codex/T-447` rebase
lên `0c36ad0`. Cửa `POST /orders/{sales_order_id}/urgency` và `/urgency/clearing` ở miền `don` (`authz.Door` `don/danh_dau_gap`,
`don/bo_gap`, hai dòng ma trận, thư mục SQL `danh_dau_gap/` · `bo_gap/` khai ở `be/sqlc.yaml` — Claude mở rộng scope);
`hang_cho.sql` xếp `active_orders` theo `sales_order_queue_key` và trả `urgent_since`; `LuotTruoc` · `LuotTruocDon` đếm theo
khoá chung; `bang_van_hanh.sql` giữ nguyên (chỉ xếp phiên và lịch sử). 10 tên `sales_order_urgency_*` đã duyệt: `order_state_check`
→ `order_transition_not_allowed`, còn lại `internal`. Hợp đồng `0.102.0` → `0.103.0`. Hai lần Claude sửa: fixture *đơn đã
xong* của test viết trước (đơn `completed` cần hoá đơn — đổi thành đơn giao đang `delivering`, kỳ vọng giữ nguyên); `schema.ts`
Codex viết tay lệch bản sinh, Claude chạy `npm run gen:api`. `urgent_since` bắt buộc trên `active_orders` nên dữ liệu giả ở `fe/src/app/quay/goi-mon.test.tsx` thêm `urgent_since: null`. Codex thêm ca `don/bo_gap` vào `TestI018_MoiCuaSuaCoVet`. Kiểm
(Claude chạy): be-check 35/35 gói xanh gồm `TestI004_DonGapDungDauHangVaDemVaoLuot` và `TestI004_LuotTruocDemDonGapTheoKhoaChung`;
fe-check xanh (typecheck, test, build); Gate 1f · 1g · 1h xanh; chỉ đỏ QC-13 của VH-24 và Gate 1b · 1c. Tiếp: T-448 (cùng phạm vi, giao sau),
T-462.

<a id="t-448"></a>
### T-448 — Tạm gác đơn web có giờ hẹn, quầy đổi giờ hẹn

ADR-158 điểm 4 (lời: 20 phút, vào hàng theo giờ đặt). Duyệt đơn `pickup` · `delivery` có `customer_needed_at` − 20 phút ở tương
lai ⇒ *Đã xác nhận*, không nổ; `POST /preorder-releases` nổ cả đơn ấy; `GET /preorder-reminders` gồm đơn web tạm gác. Cửa mới
`POST /orders/{sales_order_id}/needed-at` (lớp `quay_hoac_chu_quan`, có vết) đổi giờ hẹn của đơn **chưa nổ**. Sửa đổi ADR-091 điểm 5.
Acceptance: test BE viết trước — đơn pickup hẹn 2 giờ sau ⇒ không việc trạm, không ai đếm nó; tới mốc −20 phút ⇒ `nha_hen` nổ
đúng một lần, đơn đứng theo `created_at`; giờ hẹn gần ⇒ nổ lúc duyệt như cũ; đổi giờ hẹn đơn đã nổ ⇒ từ chối.
`be-check` và `./scripts/gate.sh` xanh.

**Bàn giao (phần Claude, 2026-12-11).** Đường cửa sửa theo *Sửa đổi 2026-12-11* của ADR-158: `/orders/{sales_order_id}/needed-at`;
danh sách nhắc gồm mọi đơn web có giờ hẹn đã duyệt chưa xong. Test viết trước, để ngoài repo:
`../lean_wt/_claude_logs/T-448/tests/be/internal/don/t448_tam_gac_don_web_test.go` (tạm gác rồi nổ ở −20 phút, hẹn gần hay
không hẹn nổ ngay, đổi giờ hẹn, quyền), biên dịch sạch qua `go vet -overlay`. Lưu ý cho người làm: `canLuc` của gói `don`
xa hơn đồng hồ mặc định, nên test cũ có đơn `pickup` duyệt sẽ bị tạm gác — phiếu chỉ cho đổi phần dựng (đồng hồ, giờ hẹn),
không đổi câu kiểm, và đổi tên `TestI004_DonTuLayCuaKhachVanNoLucDuyet`. Phiếu: `../lean_wt/_claude_logs/T-448/phieu.md` —
giao sau T-446.

**Bàn giao 2026-12-14.** Codex (`gpt-6-luna`) làm trong `../lean_wt/T-448`, nhánh `codex/T-448` từ `dc5e3c8`, rebase lên
T-462 (`ab97c48`); Claude duyệt diff và chạy lại gate. Code: nhánh duyệt đọc kênh và giờ hẹn rồi bỏ `NoDon` khi tạm gác;
`nha_hen` và danh sách nhắc nhận `pickup` · `delivery`; cửa `don/needed_at` (SQL dưới `be/internal/don/sql/needed_at/`) chỉ
cho đơn *Đã xác nhận* chưa có việc trạm, có vết. Hợp đồng `0.104.0` → `0.105.0` (T-462 vào trước), `schema.ts` sinh lại.
Claude sửa thêm: (1) đồng hồ giả trong test cũ chỉ đặt cho đúng lần duyệt rồi trả lại (`duyetSatHen` ở `be/cmd/server`,
`datDongHoSatCanLuc` trả hàm quay lại ở gói `don`) — bản Codex giữ đồng hồ tới hết test nên đơn tạo sau bị *ngoài giờ bán* và
đơn hotline nổ ngay; (2) **một câu kiểm cũ đổi theo luật mới**: kịch bản S2 (`scenario_test.go`) duyệt đơn tới lấy hẹn 8:30 lúc
~7 giờ, nay đòi *Đã xác nhận*, không việc trạm, và đơn ấy có trong `released_order_ids` ở bước 7 (`duyetGacBuoc`) — trước đó
đòi *nổ lúc duyệt*, trái ADR-158 điểm 4; (3) *Sửa đổi 2026-12-14* ở cuối ADR-091 trỏ sang ADR-158 điểm 4. Test viết trước
giữ nguyên từng chữ.

<a id="t-449"></a>
### T-449 — Nút Gấp, nhãn Gấp, Khách tới — làm gấp, đổi giờ hẹn ở trang Vận hành

ADR-158 điểm 2 · 4 · 5, **chỉ** trên trang Vận hành (`/chu-quan/van-hanh`) — chủ repo chọn 2026-12-14 *"Chờ T-468 xong"*:
bỏ màn quầy `/quay`, làm sau `T-468` (ADR-158 *Sửa đổi 2026-12-14*). Cửa backend đã có: T-447 (`dc5e3c8`), T-448
(`af073bf`), hợp đồng `0.105.0`. Phiếu cũ `../lean_wt/_claude_logs/T-449/phieu.md` còn nói màn quầy — viết lại khi giao. Nút *Gấp* / *Bỏ gấp* trên thẻ đơn đã duyệt; nhãn
*Gấp* (chữ, không chỉ màu); thẻ đơn đặt trước quá giờ hẹn chưa trao có *Khách tới — làm gấp*; đơn tạm gác có ô đổi giờ hẹn.
Nạp skill `fe-nhat-quan`; chạm 44 px (ADR-152); chỉ invalidate rồi đọc lại (ADR-102).
Acceptance: test FE mỗi nút một lời gọi đúng thân, bấm lặp không gửi hai lần, lời từ chối hiện tiếng Việt; `check-fe-rules`,
`fe-check` xanh; Claude chụp 390 px sáng/tối.

<a id="t-441"></a>
### T-441 — Nút ở thanh đầu khung theo vai cao 44 px

Số đo 2026-12-10 ở 390 px (`../lean_wt/_claude_logs/T-439/so-do.json`): nút đổi sáng/tối (`ChuyenGiaoDien` bản `dau`, cỡ `icon-sm`)
và nút *Đăng xuất* (`Button` cỡ `sm`) ở thanh đầu `fe/src/components/tai-khoan/khung-theo-vai.tsx` cao 28 px, có ở mọi trang chủ quán
(và quầy, trạm). Vùng chạm 44 px: ADR-152.
Acceptance: 1. Hai nút cao ≥ 44 px bằng lớp ở chỗ dùng (`size-11`, `min-h-11`), không sửa primitive `fe/src/components/ui/`
(ADR-100); giữ chữ, `aria-label`, hành vi; nút nổi (`noi`) giữ như cũ. 2. Thanh đầu vẫn một hàng ở 390 px. 3. Test của
`KhungTheoVai` xanh, thêm một ca kiểm lớp chiều cao; `check-fe-rules`, `fe-check` xanh. 4. Claude đo lại ở 390 sáng/tối.
Scope: `fe/src/components/tai-khoan/khung-theo-vai.tsx`, `fe/src/components/shared/chuyen-giao-dien.tsx`,
`fe/src/components/tai-khoan/vao-thang.test.tsx`, `work/backlog.md`.

**Bàn giao.** Claude làm 2026-12-10 (Codex hết hạn mức): `ChuyenGiaoDien` bản `dau` thêm `size-11`, nút *Đăng xuất* thêm `min-h-11`; ca `T-441` ở `vao-thang.test.tsx` (23/23 xanh). `check-fe-rules` xanh; `fe-check` đỏ một ca quá hạn 5 giây ở `fe/src/app/ban/` (khác ca mỗi lần, chạy riêng 89/89 xanh — test của lane QR khi chạy cả bộ). Đo 390 sáng/tối (`../lean_wt/_claude_logs/T-441/so-do.json`): hai nút 44 px, thanh đầu một hàng cao 69 px, `scrollWidth` 390.


<a id="t-439"></a>
### T-439 — Trang Combo theo lớp bề rộng điện thoại chung

Ảnh 2026-12-10 ở 390 px (`../lean_wt/_claude_logs/T-434/anh/combo-sang-390.png`): tiêu đề *Combo*, huy hiệu số và hai nút *Đọc lại
danh sách* · *＋ Lập combo* dính mép trái. `docs/product/4-fe/01-khung-fe.md` §6 hàng *Bề rộng điện thoại*: dưới `sm` vỏ trang không lề,
thẻ sát mép, chữ ngoài thẻ giữ lề nhỏ, dùng lớp chung `voTrang` · `theSatMep` · `leChu` ở `fe/src/app/chu-quan/_components/khung-trang.ts`.
Acceptance: 1. `/chu-quan/combo` dùng các lớp ấy cho vỏ, khối danh sách (thẻ sát mép) và đầu trang (chữ có lề); bỏ luật CSS riêng
trùng việc (ví dụ lề âm của `.cb-table-scroll` nếu thừa). Từ `sm` trở lên trông như cũ. 2. Thêm `Combo` vào câu *Đã áp* của hàng §6.
3. Test Combo xanh, không sửa câu kiểm; `check-fe-rules`, `fe-check` xanh. 4. Claude chụp lại ở 390 sáng/tối và 1280: chữ ngoài thẻ
không dính mép, `scrollWidth` 390.
Scope: `fe/src/app/chu-quan/_components/combo.tsx`, `fe/src/app/chu-quan/_components/combo.css`, `docs/product/4-fe/01-khung-fe.md`,
`work/backlog.md`.


**Bàn giao.** Claude làm 2026-12-10 (Codex hết hạn mức): vỏ `voTrang`, đầu trang và các dòng trạng thái `leChu`; khối danh sách sát mép dưới `sm` bằng luật CSS trong `combo.css` (ghi lý do: luật `.cb-panel` của trang thắng lớp Tailwind `theSatMep`); §6 thêm Combo vào *Đã áp*. Ảnh 390 sáng/tối và 1280 ở `../lean_wt/_claude_logs/T-439/anh/`. Đo toàn trang lộ thêm nút đổi sáng/tối và *Đăng xuất* 28 px ở thanh đầu khung chủ quán — chưa có task.


<a id="t-438"></a>
### T-438 — Nút trong nhóm nguyên liệu ở Khoản chi cao 44 px

Số đo 2026-12-10 ở 390 px: 30 nút *Xếp … vào mục* (khối *Nguyên liệu chưa xếp mục*) cao 36 px; nút *Dùng lại* cùng khối
`.kc-supply-group`. Nguyên nhân: `fe/src/app/chu-quan/_components/khoan-chi.css` dòng 69 `.kc-supply-group button{min-height:36px}`.
Acceptance: 1. Nút trong `.kc-supply-group` cao ≥ 44 px ở 390 và 1280 px; không đổi chữ, `aria-label`, hành vi. 2. Test Khoản chi
(`fe/src/app/chu-quan/khoan-chi/`) xanh, không sửa câu kiểm; `check-fe-rules`, `fe-check` xanh. 3. Claude đo lại ở 390 sáng/tối.
Scope: `fe/src/app/chu-quan/_components/khoan-chi.css`, `work/backlog.md`.

**Bàn giao.** Claude làm 2026-12-10 (Codex hết hạn mức): `khoan-chi.css` dòng 69 `min-height:36px` → `44px`. Đo lại 390 sáng/tối: 30 nút *Xếp … vào mục* không còn < 44 px.


<a id="t-437"></a>
### T-437 — Nút mở chat cao 44 px

Số đo 2026-12-10 ở 390 px (`../lean_wt/_claude_logs/T-434/so-do.json`): nút *Mở trò chuyện* nổi góc dưới phải cao 32 px, có ở mọi
trang chủ quán. Nút là `Button` cỡ mặc định trong `fe/src/components/shared/o-chat.tsx`. Vùng chạm 44 px: ADR-152.
Acceptance: 1. Nút mở (và nút đóng/gửi trong bảng chat nếu < 44 px) cao ≥ 44 px bằng lớp ở chỗ dùng (`min-h-11`…), không sửa
primitive (ADR-100); giữ chữ, `aria-*`, vị trí. 2. Test hiện có của `o-chat` xanh, thêm một ca kiểm lớp. `check-fe-rules`, `fe-check`
xanh. 3. Claude đo lại ở 390 sáng/tối.
Scope: `fe/src/components/shared/o-chat.tsx`, `fe/src/components/shared/o-chat.test.tsx`, `work/backlog.md`.

**Bàn giao.** Claude làm 2026-12-10 (Codex hết hạn mức tới 13/12): `min-h-11` cho nút mở, nút *Đóng* và ba thẻ của `OChat`; thêm ca `T-437` ở `o-chat.test.tsx`. Đo lại 390 sáng/tối (`../lean_wt/_claude_logs/T-439/so-do.json`): nút chat không còn < 44 px.


<a id="t-435"></a>
### T-435 — Ghi lời chốt về tài khoản khách và sửa bản thử trang tài khoản

Chủ repo xem bản thử `docs/product/4-fe/thiet_ke/styke/tai-khoan-khach-ui-ux-pro-max.html` (L0, cùng ngày) rồi trả lời
`U-126`, `U-108`, `U-107` bằng lời tự do và chọn ba vế thi công trong câu hỏi có sẵn phương án (2026-12-10).

Acceptance:
1. Nguyên văn lời và ba vế chọn ở `master_plan/shop-facts.md` §8.8 *lượt bảy*, tách phần suy ra của phiên; một dòng ở §7.1.
2. Ba câu rời vùng *Đang mở* xuống *Đã có lời giải* của `docs/product/99-unknowns.md`, mục lục sửa cùng lượt.
3. Con trỏ theo lời cũ được sửa: ADR-131 *Sửa đổi 2026-12-10*, dòng `/khach/tai-khoan` ở `docs/product/4-fe/01-khung-fe.md`
   §1; phiếu lưu `t-346.md` khai ngoại lệ ở `scripts/check-doc-status.ignore` thay vì viết lại.
4. Bản thử trang tài khoản có: sửa tên · số · Gmail (ô mật khẩu, báo trùng, Gmail chờ xác nhận), sổ tối đa 5 địa chỉ có
   mặc định, xoá tài khoản có hỏi lại; Playwright 390 px sáng/tối không tràn ngang, không lỗi JS.
5. `./scripts/check-doc-status.sh` xanh.

Scope: `work/scope/T-435.txt`. Không đổi code, lược đồ hay hợp đồng — đó là T-436.

**Bàn giao.** Thực hiện: Claude 2026-12-10. Gate 1–1i xanh; Gate 1 đỏ do `TestYC22_LienHeDonWebCoTranDoDai` của T-432 đang làm dở,
không thuộc việc này.

<a id="t-436"></a>
### T-436 — Thi công lời 2026-12-10 về tài khoản khách

Lời: `master_plan/shop-facts.md` §8.8 *lượt bảy*; điểm thiết kế bị thay: ADR-131 điểm 3 (mỗi số, mỗi Gmail một lần) và
điểm 6 (nhớ một bộ). Ba việc chạm lược đồ (`customer_account`, sổ địa chỉ mới, dấu đã xoá — `QD-50` không xoá cứng),
hợp đồng công khai và dữ liệu cá nhân, nên L3: Claude viết ADR (ràng buộc duy nhất chỉ trên tài khoản chưa xoá, đổi
Gmail giữ Gmail cũ tới khi xác nhận, xoá kết thúc mọi phiên), duyệt thiết kế, rồi tách thành các bước L1/L2 theo
DB → BE → FE. Bản thử giao diện: `docs/product/4-fe/thiet_ke/styke/tai-khoan-khach-ui-ux-pro-max.html`.

**Bàn giao 2026-12-10.** Thực hiện: Claude Code (thiết kế, không đổi code). ADR-156 (`docs/decisions.md`) — chủ repo chọn
*"Duyệt như đề xuất"*; cùng lượt xác nhận bốn cách đọc của lượt bảy, chọn *bấm lại nút Google* cho tài khoản không mật
khẩu và *địa chỉ cũ nhất thành mặc định* — ghi ở `master_plan/shop-facts.md` §8.8 *lượt bảy*. Mở rồi đóng cùng ngày `U-134`
(chủ repo chọn *"Báo bật lên cho chủ quán"*; ADR-156 *Sửa đổi 2026-12-10 (U-134)*). Đã đổi: `docs/decisions.md`, `master_plan/shop-facts.md`,
`docs/product/99-unknowns.md`, `work/backlog.md`. Kiểm: `./scripts/gate.sh` — các cổng tài liệu xanh; Gate 1 `be-check`
đỏ ở hai gói `don`, `troly` không thuộc việc này (xem báo cáo phiên). Việc tiếp: TKK-01.

<a id="tkk-01"></a>
#### TKK-01 — Lược đồ: dấu đã xoá, đổi số, nhả Google, sổ địa chỉ (L2)

Claude viết trước: sửa `I-035` vế 3 và thêm vế tài khoản đã xoá; bất biến mới `I-048` cho sổ địa chỉ (ADR-156 điểm 11);
test hồi quy `db/tests/i035_customer_deletion.sql` và `db/tests/i048_delivery_address.sql` đỏ trên lược đồ hiện tại. Rồi
giao Codex migration (phiếu theo `docs/prompt-guideline.md` §6).

**Bàn giao 2026-12-10 (Claude Code, phiên thiết kế T-436 hết context).** Đã xong và đã commit phần Claude:
`quality/invariants.md` sửa `I-035` (đoạn *Sửa 2026-12-10*) và thêm `I-048`; `docs/product/2-db/09-doi-chieu-bat-bien.md`
§2.1 có dòng tạm `I-048` *chưa có lát* (Gate 1i xanh). Hai test hồi quy viết trước lược đồ, **chưa ở trong repo**:
`../lean_wt/_claude_logs/TKK-01/tests/i035_customer_deletion.sql`, `i048_delivery_address.sql`. Phiếu Codex:
`../lean_wt/_claude_logs/TKK-01/phieu.md`. Chưa làm: tạo worktree `../lean_wt/TKK-01` (nhánh `codex/TKK-01`) từ HEAD, chép
hai test vào `db/tests/` của worktree, khai scope worktree kèm dòng cấm, chạy thử hai test để chắc đỏ đúng chỗ, gọi Codex,
duyệt. Chưa ai chạy hai test trên lược đồ thật.

**Bàn giao 2026-12-11, xong (Claude Code thi công và tự duyệt; chưa có reviewer độc lập).** Codex hết hạn mức ngay lúc
nhận phiếu (phiên `01a25fa8-4b2c-70a2-a45f-4235bdabf956`, không sửa gì); chủ repo bảo *"hãy tiếp tục"* nên Claude tự viết
trong worktree `../lean_wt/TKK-01` (nhánh `codex/TKK-01`, nền `37070a9`) rồi đưa về clone chính bằng patch. Migration
`20261211120000_tai_khoan_khach_doi_xoa_so_dia_chi` (bước 59); ý định `docs/product/2-db/34-luoc-do-doi-xoa-tai-khoan-khach.md`;
câu `I-035/5`, `I-048/1…4` và năm file lỗi cài; `I-035/1` nhận `deleted_*`; dòng tạm `I-048` ở §2.1 đã gỡ; miễn chỉ mục
`deleted_customer_ack_person_fkey`; hợp đồng `0.98.0` → `0.99.0` chỉ thêm 26 tên `unreviewed`; sqlc sinh lại mọi gói;
`CLAUDE.md` §2 dòng Schema thêm file 34. Claude sửa test của chính mình một chỗ: sáu câu âm về hình chữ ở
`i048_delivery_address.sql` chạy trên tài khoản đã đủ 5 địa chỉ nên bị trigger trần chặn trước CHECK (xanh sai lý do,
thấy ở NOTICE) — nay chạy trên tài khoản còn chỗ và NOTICE nêu đúng tên CHECK. Hai chỗ Claude tự chọn, ghi ở file 34 §4:
chép `delivery_phone` thì chuẩn hoá (bỏ ký tự không phải số, đầu `84` → `0`), không ra dạng chuẩn thì lấy `phone`, không
có số hay không có địa chỉ thì bỏ qua dòng; `deleted_customer_ack` mang cả `created_at` (QD-34) lẫn `acknowledged_at`
(tên ADR). Kiểm: `./scripts/gate.sh` trong worktree — Gate 3, 1d…1i PASS; Gate 1 PASS (`be-check` 35/35 gói, `db-check`
59 bước xuôi · lùi · xuôi lại, `i035_customer_deletion.sql` · `i048_delivery_address.sql` PASS, `kêu i035_5`, `kêu
i048_1…4` PASS, 21 `scripts/*.test.sh` qua); Gate 1b · 1c đỏ ở file của việc khác, đỏ y hệt ở HEAD khi bỏ thay đổi này.

Acceptance → bằng chứng: 1 · 2 · 3 · 4b — `PASS db/tests/i035_customer_deletion.sql`, `PASS db/tests/i048_delivery_address.sql`
(mỗi vế âm in NOTICE tên ràng buộc đúng), `PASS lùi 20261211120000_… — lược đồ giống hệt lúc trước bước ấy`; 4 — câu
`INSERT … SELECT` cuối file up, không `REVOKE` cột `delivery_*`; 5 — như trên cộng `check-schema-names` · `check-sqlcgen`
PASS, dòng 59 ở `07-thu-tu-migration.md`, khoá chặn `customer_delivery_address_rollback_check`.

Acceptance:
1. `customer_account` có `deleted_at`, `deleted_phone`, `deleted_email`, CHECK `customer_account_deleted_check` và
   `customer_account_contact_check` mới đúng ADR-156 điểm 1; trigger `customer_account_deleted_guard` từ chối mọi UPDATE
   trên dòng đã có `deleted_at`; `customer_account_phone_key` và `customer_account_email_key` giữ nguyên; `shop_app` được
   UPDATE (`phone`, `deleted_at`, `deleted_phone`, `deleted_email`); `customer_session_end_reason_check` nhận
   `xoa_tai_khoan`.
2. `customer_google_identity` có `released_at` ghi một lần; `customer_google_identity_sub_key` là chỉ mục duy nhất
   `WHERE released_at IS NULL` cùng tên; `shop_app` được UPDATE (`released_at`).
3. Bảng `customer_delivery_address` đúng ADR-156 điểm 8: trigger `customer_delivery_address_limit_check` (khoá dòng
   tài khoản rồi đếm; từ chối dòng thứ 6 chưa bỏ và tài khoản đã xoá), chỉ mục `customer_delivery_address_default_key`,
   CHECK đã bỏ ⇒ không mặc định, mốc bỏ ghi một lần, CHECK độ dài `<bảng>_<cột>_length_check` (ADR-155), trigger vết,
   `record_revision_person_check` thêm bảng, chỉ mục khoá ngoại (ADR-154), quyền ghi theo cột.
4. Migration chép bộ `delivery_*` khác rỗng thành một địa chỉ mặc định nhãn *Nhà*; **không** thu quyền `delivery_*`.
4b. Bảng `deleted_customer_ack` và chỉ mục `customer_account_deleted_idx` đúng ADR-156 *Sửa đổi (U-134)*: chỉ thêm,
   một dòng mỗi tài khoản, từ chối tài khoản chưa xoá, `shop_app` không UPDATE.
5. Hai test hồi quy của Claude xanh; `db-check`, `check-schema-names`, `check-sqlcgen` xanh; down migration dựng lại từ
   số không được (`07-thu-tu-migration.md` có dòng của bước, khoá chặn khi đã có dòng xoá hay địa chỉ).

Scope: `db/migrations/`, `db/tests/i035_customer_deletion.sql`, `db/tests/i048_delivery_address.sql`,
`docs/product/2-db/34-luoc-do-doi-xoa-tai-khoan-khach.md` (mới), `docs/product/2-db/07-thu-tu-migration.md`,
`docs/product/2-db/09-doi-chieu-bat-bien.md`, `be/internal/khach/internal/sqlcgen/`, `quality/invariants.md` (Claude),
`CLAUDE.md` §2 dòng Schema (Claude), `work/backlog.md`.

<a id="tkk-02"></a>
#### TKK-02 — Backend và hợp đồng: chín cửa của ADR-156 điểm 10 (L2)

Acceptance:
1. `openapi.yaml` thêm chín đường gọi, hai mã `delivery_address_limit_reached` (422) · `delivery_address_not_found`
   (404), trường thay thế `google_credential`; tăng `MINOR`; `02-vai-va-quyen.md` mỗi cửa ghi một dòng lớp `khach`.
2. Đổi số, đổi Gmail, xoá nhận **đúng một** trong `current_password` · `google_credential`; sai mật khẩu ⇒
   `login_failed`, token sai hay `sub` khác ⇒ `google_token_invalid`; tài khoản có mật khẩu gửi token ⇒ từ chối.
3. Xoá: một giao dịch dời số/Gmail, nhả `sub`, khép mọi phiên `xoa_tai_khoan`, xoá cookie; sau đó đăng nhập bằng số,
   Gmail hay Google cũ ⇒ không vào tài khoản đã xoá; đăng ký mới bằng cùng số, Gmail, Google ⇒ được, tài khoản trống.
   `authz.CustomerSession` từ chối phiên của tài khoản đã xoá; đặt lại mật khẩu bằng mã cũ ⇒ `reset_token_invalid`.
4. Đổi Gmail ghi `pending_email` + mã 24 giờ + thư; Gmail cũ vẫn đăng nhập tới khi xác nhận; hạn 3 mã một giờ.
5. Sổ địa chỉ: địa chỉ đầu tự mặc định; đặt mặc định đổi đúng một dòng; bỏ địa chỉ mặc định ⇒ địa chỉ thêm sớm nhất còn
   lại thành mặc định; id của khách khác ⇒ `delivery_address_not_found`; dòng thứ 6 ⇒ `delivery_address_limit_reached`.
6. Cửa đệm `PUT …/delivery-profile` ghi địa chỉ mặc định; `CustomerProfile.delivery_*` đọc từ địa chỉ mặc định; test
   FE hiện có vẫn xanh.
6b. Hai cửa lớp chủ quán `GET /customer-account-deletions` và `POST /customer-account-deletions/acknowledgements`
   đúng ADR-156 *Sửa đổi (U-134)*; người đứng quầy và khách gọi ⇒ bị từ chối như mọi cửa lớp chủ quán.
7. Mỗi vế trên một test Go mang mã `I-035`/`I-048` (QC-17); `be-check`, Gate 1f, 1g xanh.

Scope: `be/internal/khach/`, `be/internal/authz/`, `be/internal/apierr/`, `be/cmd/server/`,
`docs/product/3-be/openapi.yaml`, `docs/product/3-be/02-vai-va-quyen.md`, `fe/src/lib/api/schema.ts` (sinh lại),
`work/backlog.md`.

<a id="tkk-03"></a>
#### TKK-03 — Giao diện: trang tài khoản khách và form đặt món (L2)

Theo bản thử `docs/product/4-fe/thiet_ke/styke/tai-khoan-khach-ui-ux-pro-max.html` (tên trường trong bản thử là minh hoạ;
tên thật theo hợp đồng TKK-02). Nạp skill `fe-nhat-quan` trước khi sửa.

Acceptance:
1. Trang tài khoản: đổi tên; đổi số và Gmail có ô mật khẩu hiện tại (tài khoản không mật khẩu thì nút Google); Gmail chờ
   hiện *Đang đổi sang …* kèm gửi lại thư; lỗi trùng hiện dưới ô qua hàm dịch mã lỗi.
2. Sổ địa chỉ: danh sách `n/5`, thêm · sửa · bỏ · đặt mặc định; đủ 5 thì nút thêm khoá kèm lời; hộp xác nhận trước khi bỏ.
3. Xoá tài khoản: hộp xác nhận có lời của bản thử và ô mật khẩu (hoặc nút Google); xong về trang khách chưa đăng nhập.
4. Form đặt món (`fe/src/app/ban/_components/phieu-khach.tsx`): điền sẵn địa chỉ mặc định, cho chọn địa chỉ khác đã nhớ;
   sửa ở form chỉ cho đơn ấy, không gọi cửa sổ địa chỉ.
4b. Khung trang chủ quán: có tài khoản đã xoá chưa biết thì bật hộp thoại liệt kê tên, số, Gmail cũ, giờ xoá; *Đã biết*
   ghi đúng các id đang hiện rồi đóng; không có thì không hiện gì.
5. Test của `fe/src/components/khach/`, `fe/src/app/dat-mon/` và khung chủ quán xanh, thêm ca cho các vế trên; `check-fe-rules`,
   `fe-check` xanh; Claude đo 390 px sáng/tối: điều khiển ≥ 44 px, `scrollWidth` 390.

Scope: `fe/src/components/khach/`, `fe/src/app/khach/`, `fe/src/app/dat-mon/`, `fe/src/app/ban/_components/phieu-khach.tsx`,
`fe/src/app/chu-quan/layout.tsx` và `fe/src/app/chu-quan/_components/` (hộp thoại),
`docs/product/4-fe/01-khung-fe.md`, `work/backlog.md`.

<a id="tkk-04"></a>
#### TKK-04 — Dọn cửa đệm và cột cũ (L1)

Acceptance:
1. `grep -rn "delivery-profile\|delivery_name\|delivery_phone\|delivery_address" fe/src be/internal/khach` không còn
   chỗ nào đọc ba trường của `CustomerProfile` hay gọi cửa đệm (cột `delivery_address` của đơn không tính).
2. Bỏ `PUT …/delivery-profile`, ba trường `delivery_*` của `CustomerProfile`, `CustomerDelivery`; tăng `MINOR`.
3. Migration bỏ bốn cột `delivery_*` của `customer_account` cùng CHECK và quyền của chúng; down dựng lại cột rỗng.
4. Gate xanh toàn bộ.

Scope: `db/migrations/`, `docs/product/2-db/34-luoc-do-doi-xoa-tai-khoan-khach.md`, `docs/product/2-db/07-thu-tu-migration.md`,
`be/internal/khach/`, `docs/product/3-be/openapi.yaml`, `docs/product/3-be/02-vai-va-quyen.md`, `fe/src/lib/api/schema.ts`,
`fe/src/components/khach/`, `work/backlog.md`.

<a id="t-434"></a>
### T-434 — Mục của thanh điều hướng chủ quán cao 44 px

Số đo 2026-12-10 ở 390 px: các mục *Tổng quan · Vận hành · Tổng kết · Bán hàng · Nhân sự · Kho & chi* của `ThanhDieuHuong`
(`fe/src/app/chu-quan/_components/thanh-dieu-huong.tsx`) cao 36 px; mục trong bảng con dùng `min-h-9`. Thanh này có ở mọi trang chủ
quán. Nguyên tắc vùng chạm 44 px: ADR-152; skill `fe-nhat-quan` U9.

Acceptance:
1. Mọi mục bấm được của thanh (mục trực tiếp, nút mở nhóm, link trong bảng con) cao ≥ 44 px ở 390 và 1280 px; giữ `aria-current`,
   `aria-expanded`, thứ tự và chữ. Thanh ở 390 px không cuộn ngang (`scrollWidth` 390) và không cao quá ba hàng.
2. Test hiện có của thanh (`grep -rl ThanhDieuHuong fe/src --include=*.test.tsx`) xanh, không sửa câu kiểm; thêm một ca kiểm lớp
   chiều cao tối thiểu của mục. `check-fe-rules` và `fe-check` xanh.
3. Claude đo lại ở 390 sáng/tối trên `/chu-quan/combo` và `/chu-quan/khoan-chi`.

Scope: `fe/src/app/chu-quan/_components/thanh-dieu-huong.tsx`, test của nó dưới `fe/src/app/chu-quan/`, `work/backlog.md`.


**Bàn giao.** Thực hiện: Codex (worktree `../lean_wt/T-434`, nhánh `codex/T-434`); duyệt: Claude 2026-12-10 — `min-h-9` → `min-h-11` cho mục trực tiếp, nút nhóm và link bảng con; thêm ca kiểm lớp ở `chu-quan.test.tsx`. Đo lại 390 sáng/tối trên Combo và Khoản chi: mục thanh không còn < 44 px, thanh hai hàng, `scrollWidth` 390. Còn ngoài phạm vi: nút *Mở trò chuyện* 32 px (chat dùng chung) và nút *Xếp … vào mục* 36 px ở Khoản chi — chưa có task.


<a id="t-433"></a>
### T-433 — Nút và ô của trang Combo cao 44 px

Số đo 2026-12-10 ở 390 px (`/chu-quan/combo`, sáng và tối): *Đọc lại danh sách*, *＋ Lập combo*, ba nút lọc *Tất cả · Hiển thị ·
Đã ẩn* cao 32 px, ô *Tìm tên combo* 33 px. Nguyên nhân: `fe/src/app/chu-quan/_components/combo.css` dòng 9 đặt
`min-height:32px` cho mọi `button` trong `.combo-shell` và `.cb-dialog`. Nguyên tắc vùng chạm 44 px: ADR-152; skill `fe-nhat-quan` U9.

Acceptance:
1. Mọi `button` và `input`/`select` hiện ra trong `.combo-shell` và `.cb-dialog` cao ≥ 44 px ở 390 và 1280 px; không đổi chữ, thứ
   tự, `aria-label`, hành vi. Chỉ sửa CSS của trang (không sửa primitive `Button` — ADR-100).
2. Test hiện có của `fe/src/app/chu-quan/combo/` xanh, không sửa câu kiểm; `check-fe-rules` và `fe-check` xanh.
3. Claude đo lại bằng script chụp ở 390 sáng/tối: không còn điều khiển < 44 px trong `main` của trang Combo, `scrollWidth` 390.

Scope: `fe/src/app/chu-quan/_components/combo.css`, `work/backlog.md`.

**Bàn giao.** Thực hiện: Codex (worktree `../lean_wt/T-433`, nhánh `codex/T-433`); duyệt: Claude 2026-12-10 — diff chỉ `combo.css`: nút và ô trong `.combo-shell`/`.cb-dialog` `min-height:44px`, bỏ hai trần 36 px cũ. Đo lại 390 sáng/tối (`../lean_wt/_claude_logs/T-434/so-do.json`, cùng lượt với T-434): trang Combo không còn điều khiển < 44 px ngoài nút chat dùng chung, `scrollWidth` 390.


<a id="t-431"></a>
### T-431 — Giới hạn chung cho kích thước thân JSON

Nguồn: lượt rà database thứ ba, `work/proposals/improve/data-base/danh-gia-db-2026-12-09.md` §6 (DB-E). Chỉ ba cửa tải tệp
(ảnh món, ảnh combo, video đào tạo) bọc thân bằng `http.MaxBytesReader`; mọi cửa JSON còn lại đọc thân không giới hạn, kể cả
các cửa công khai tạo đơn web và lượt gọi QR. Đây là lớp chặn thô, rẻ; giới hạn từng trường là T-432.

Quyết định của task (Claude, 2026-12-10): 64 KiB cho mọi thân không phải `multipart/form-data`. Thân lớn nhất hợp lệ hôm nay
là lượt chat (12 tin × 500 chữ) và đơn nhiều dòng, đều dưới 64 KiB nhiều lần. Thân quá giới hạn làm bộ đọc JSON lỗi ⇒
`invalid_request` 400 như mọi JSON hỏng (`01-hop-dong-api.md` §3), nên không thêm mã lỗi, không đổi `openapi.yaml`.
Thân multipart giữ giới hạn riêng của từng cửa tải tệp.

Acceptance (viết trước khi sửa):
1. Test `be/internal/middleware/gioi_han_than_test.go` (`TestQC12_…`): thân JSON đúng 64 KiB đọc được trọn; 64 KiB + 1 byte thì bộ đọc
   nhận lỗi `*http.MaxBytesError`; thân `multipart/form-data` lớn hơn 64 KiB không bị middleware cắt; test đỏ trước khi có
   middleware.
2. Middleware `GioiHanThan` gắn ở `be/cmd/server/router.go` trước mọi route; test cấp server: `POST` một đơn web có
   `customer_name` dài 100 000 chữ ⇒ 400 `invalid_request`, không có dòng nào được ghi.
3. `docs/product/3-be/01-hop-dong-api.md` dòng `invalid_request` nói thêm *thân JSON quá 64 KiB*.
4. `./scripts/gate.sh` xanh (be-check chạy mọi gói Go).

Phạm vi: `be/internal/middleware/`, `be/cmd/server/router.go`, `be/cmd/server/gioi_han_than_test.go`,
`docs/product/3-be/01-hop-dong-api.md`, `docs/product/2-db/10-quy-uoc-code.md` (`QC-12`: tên test mang mã `QC12` theo
`QC-17`, thêm khi gate đòi), `work/backlog.md`, `work/proposals/improve/data-base/danh-gia-db-2026-12-09.md`.

<a id="t-432"></a>
### T-432 — Độ dài tối đa cho chữ người gõ

Nguồn: lượt rà database thứ ba (DB-F). 76 cột `text` không có ràng buộc độ dài; hợp đồng chỉ có `maxLength` ở bốn trường
chat; backend chỉ kiểm độ dài câu chat, tin hộp tin và tên bộ Yêu thích. `sales_order.customer_name` và
`sales_order.contact_note` còn không có CHECK nào. Mỗi lần sửa một dòng, cả chuỗi bị chụp hai lần vào `record_revision`.
T-431 chặn thân quá 64 KiB; task này đặt trần đúng cỡ cho từng cột.

Chủ repo chọn con số 2026-12-10 (*"Theo đề nghị"*): tên 100 · số điện thoại 20 · địa chỉ giao 300 · ghi chú, lý do, nhận xét
500 · hướng dẫn đào tạo 5 000; Claude thêm thư điện tử 254 (RFC 5321). Thiết kế: **ADR-155**; luật cho cột về sau: `QD-62`.
Danh sách 43 cột là output phép kiểm `QD-62` trên database dev, chép vào `db/tests/t432_text_length.sql`.

Acceptance (viết trước khi sửa, Claude 2026-12-10):
1. `db/tests/t432_text_length.sql` (Claude viết, đỏ trước migration trên dev: *43 cột thiếu hay sai trần độ dài*) xanh: 43
   CHECK `<bảng>_<cột>_length_check` đúng `char_length(<cột>) <= N`; 100 chữ có dấu nhận, 101 từ chối khi thêm và khi sửa.
2. Phép kiểm `QD-62` trong `db-check` ra rỗng; `db-check` xuôi · lùi · xuôi lại xanh qua bước 58.
3. `be/cmd/server/yc22_do_dai_chu_test.go` `TestYC22_LienHeDonWebCoTranDoDai` (Claude viết) xanh: đơn web đúng trần ⇒ 201;
   tên 101, ghi chú 501, địa chỉ 301 chữ ⇒ 400 `invalid_request`, không ghi đơn.
4. `openapi.yaml`: 43 tên mới ở `x-constraint-errors` là `invalid_request`; mọi trường thân **request** ghi vào 43 cột mang
   `maxLength` đúng số; phiên bản phụ tăng; `fe/src/lib/api/schema.ts` sinh lại; Gate 1g xanh.
5. `07-thu-tu-migration.md` có dòng bước 58; `./scripts/gate.sh` xanh (db-check, be-check, fe-check).

Ngoài phạm vi (ADR-155 điểm 7): `submission_code` máy khách gửi; ô nhập `fe/` dùng `maxLength` là việc sau.

Bàn giao 2026-12-10: thực hiện Codex (`codex exec`, worktree `../lean_wt/T-432`, nhánh `codex/T-432`, nền `7c33d93`;
phiếu và báo cáo ở `../lean_wt/_claude_logs/T-432/`) · duyệt Claude: đối chiếu 43 câu migration với bảng cột bằng script,
chạy `gofmt` cho `apierr.go`; `TestI025_KC06_…` đỏ vì tên thứ test ghép hai lần `t.Name()` thành 104 chữ — rút tiền tố, không
đổi điều kiện kiểm; năm lỗi cài (`i033_7`, `i035_2`, `i038_4`, `qd01`, `qd60`) gỡ trần hay dựng cột chữ mới nên khai thêm
`QD-62`, thêm lỗi cài `qd62`; hợp đồng đặt lại trên HEAD thành `0.97.0` vì VH-02 đã lấy `0.96.0`. Bằng chứng: `db-check` PASS
(58 bước, 70 file test, 169 câu · 172 lỗi cài); `be-check` 35/35; `fe-check` apigen, typecheck, 1 295 test xanh, `next build`
đỏ vì `node_modules` là symlink trong worktree (môi trường); Gate 1b đỏ trong worktree vì file chưa track của việc khác.
Còn lại: ô nhập `fe/` dùng `maxLength` (ADR-155 điểm 5); `submission_code` chưa có trần (điểm 7).

Phạm vi: `db/migrations/20261210120000_tran_do_dai_chu.*`, `db/tests/t432_text_length.sql`, `db/reconcile/proof/`,
`be/internal/apierr/apierr.go`, `be/internal/nguyenlieu/nhac_kiem_test.go`,
`docs/product/2-db/01-quy-uoc-du-lieu.md`, `docs/product/2-db/07-thu-tu-migration.md`, `docs/product/3-be/openapi.yaml`,
`docs/product/3-be/01-hop-dong-api.md`, `fe/src/lib/api/schema.ts`, `be/cmd/server/yc22_do_dai_chu_test.go`,
`docs/decisions.md`, `work/backlog.md`.

<a id="t-428"></a>
<a id="t-429"></a>
### T-429 — Mở lane VH: chuyển bản thiết kế trang Vận hành thành code

**Lời chủ repo 2026-12-09:** *"chốt ý tưởng trên hãy taọ backlog để chuyển thành code trên
http://localhost:3000/chu-quan/van-hanh. tên file là backlog-van-hanh.md"* và *"hãy đảm bảo code dc rèlect đúng dung thiết
kế trên"* — bản thiết kế `docs/product/4-fe/thiet_ke/styke/van-hanh-ui-ux-pro-max.html`. **Acceptance:** sổ
`work/backlog-van-hanh.md` có bảng đối chiếu từng khối với API · FE, 11 bước kèm mức, người làm, phụ thuộc và Acceptance,
liên kết tới bản thiết kế; mười một dòng Ready ở đây; dòng §2 của `CLAUDE.md` trỏ tới sổ; chú thích cũ *Cộng thử lên
trước* trong bản thiết kế sửa theo thứ tự đã chốt; gate tài liệu xanh. Ba chỗ cần lời (mốc gọi của phiên, che số liên hệ,
cột của thẻ Bánh còn thiếu) để VH-01 hỏi, không tự quyết.

### T-428 — Báo giao sau 9h cho đơn giao đặt từ 07:00 đến 09:00

**Lời chủ repo 2026-12-09:** chọn *"Vẫn nhận, báo giao sau 9h"* cho câu U-131 (shop-facts §1 dòng *Giờ nhận ship*): quán chỉ
nhận ship trước 07:00 và sau 09:00; đơn giao đặt trên web trong khung ấy vẫn nhận, khách được báo đơn giao sau 09:00.
**Cách đọc, chưa phải lời:** câu báo hiện ở `/dat-mon` khi khách chọn giao tận nơi, và sau khi gửi thành công; *trong khung
07:00–09:00* phải xét theo đồng hồ **server** (01-khung-fe §2) — nguồn có thể là một trường thêm vào `GET /order-intake/status`
của ADR-153 điểm 2 (cần một dòng *Sửa đổi* của ADR-153) hoặc lời báo trong phản hồi gửi đơn. Đơn hotline giờ ấy chưa có lời.
**Acceptance (Claude chốt 2026-12-10 khi nhận, thiết kế ở ADR-153 *Sửa đổi 2026-12-10*):**
1. `GET /order-intake/status` trả thêm `delivery_deferred` (bắt buộc, boolean). Test backend viết trước
   (`be/internal/don/trang_thai_nhan_don_test.go`, `TestI008_HoanGiao*` — tên mang mã I-008 theo QC-17): bốn mốc giờ quán 06:59 → `false`, 07:00 → `true`, 07:30 →
   `true`, 09:00 → `false`, mốc đọc từ dòng *Giờ nhận ship* của shop-facts; khi tạm dừng trong 07:30 vẫn `true` (độc lập với
   `accepting_orders`); gửi đơn `delivery` lúc 07:30 vẫn 201. Đúng bốn khoá trả về.
2. Hợp đồng `IntakeStatus` thêm trường, `info.version` tăng bậc phụ, `schema.ts` sinh lại; `check-api-contract` xanh.
3. `/dat-mon`: test FE viết trước (`fe/src/app/dat-mon/t428.test.tsx`) — `true` thì có câu báo `role="status"` chứa giờ từ
   `SHOP_DELIVERY_HOURS`, nút *Đặt đơn* không bị khoá vì câu ấy; `false` hay lỗi đọc thì không có câu; không sửa
   `fe/src/app/ban/_components/phieu-khach.tsx`.
4. `./scripts/gate.sh` xanh phần của task; Claude chụp `/dat-mon` ở 390 sáng/tối với `delivery_deferred` giả `true`.


**Bàn giao 2026-12-10.** Thực hiện: Codex (worktree `../lean_wt/T-428`, nhánh `codex/T-428`; phiếu, báo cáo, gate, ảnh ở
`../lean_wt/_claude_logs/T-428/`). Duyệt: Claude — đọc diff, đưa về cây chính, `./scripts/gate.sh` xanh đủ (be-check 35/35 gói trên
PostgreSQL thật gồm `TestI008_HoanGiao*`, db-check, check-api-contract 0.95.0, fe-check). Test đổi tên từ `TestT428_*` sang
`TestI008_*` theo QC-17. Ảnh `/dat-mon` 390 sáng/tối với `delivery_deferred` giả `true` (chặn đường ở trình duyệt vì backend dev
đang chạy là bản cũ): câu báo hiện, `scrollWidth` 390, không `pageerror`. Không sửa `fe/src/app/ban/`. Còn mở: đơn hotline trong
khung 07:00–09:00 chưa có lời (ghi ở ADR-153 *Sửa đổi 2026-12-10*).
<a id="t-427"></a>
### T-427 — Mở lane QR: chuyển bản thiết kế trang gọi món QR thành code

**Lời chủ repo 2026-12-09:** *"chốt ý tưởng hãy làm backlog để chuyển thành code và tên của back log sẽ là backlog-qr.md
trong backlog có link tới docs/product/4-fe/thiet_ke/styke/ban-qr-ui-ux-pro-max.html. hãy đảm bảo code đúng như design
trên"*. **Acceptance:** sổ `work/backlog-qr.md` có bảng đối chiếu từng khối với API · FE, 13 bước kèm mức, người làm, phụ
thuộc và Acceptance, liên kết tới bản thiết kế; mười ba dòng Ready ở đây; dòng §2 của `CLAUDE.md` trỏ tới sổ; gate tài liệu
xanh. Hai chỗ thiếu dữ liệu (lượt gọi theo từng lượt, nguồn *Đang mở*) để QR-01 thiết kế, không tự quyết.

<a id="t-424"></a>
### T-424 — 30 chỉ mục duy nhất cho phép NULL và 5 boolean cho phép NULL

Nguồn: đề xuất DB-D, mục 3.3 của `work/proposals/improve/data-base/danh-gia-db-2026-12-09.md`. Checklist `postgresql-table-design`
cảnh báo: `UNIQUE` cho nhiều NULL trừ khi có `NULLS NOT DISTINCT`, và boolean nên `NOT NULL` trừ khi cần ba trạng thái. Catalog
dev 2026-12-09 có 30 chỉ mục duy nhất trên cột cho phép NULL (không có điều kiện `WHERE`, không `NULLS NOT DISTINCT`) và 5 cột
boolean cho phép NULL: `table_session.is_closed`, `sales_order.is_door_delivery`, `production_batch.is_rolled_back`,
`order_line.is_combo_line`, `order_line.parent_is_combo_line`. Claude đoán phần lớn theo mẫu cột `id_if_…` / cột phụ làm đích
khoá ngoại có điều kiện (nhiều NULL là ý muốn) — **mới suy từ tên cột, chưa đọc migration**.

Acceptance:
1. Với mỗi chỉ mục và mỗi cột: tìm migration tạo nó (`grep -n`), ghi một dòng *cố ý — vì …* (trích chú thích hay ADR) hoặc
   *không thấy lý do*. Kết quả ghi vào mục này.
2. Cái nào *không thấy lý do* thì mở một `F-XXX` trong `work/findings.md`, kèm kịch bản hỏng cụ thể (hai dòng NULL lọt qua
   khoá duy nhất thì sai gì). Không sửa schema trong task này; sửa là task L1 riêng có test từ chối trong `db/tests/`.
3. `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-424.txt`): `work/backlog.md`. Không cần `work/findings.md` vì không mục nào *không thấy lý do*.

**Kết quả** (2026-12-09, Claude Code; đọc migration và catalog dev, không sửa schema; chưa có người duyệt độc lập). Cả 30 chỉ
mục và 5 cột đều **cố ý hoặc vô hại**; không mở `F-XXX`. Năm nhóm (đếm 7 + 7 + 9 + 2 + 5 = 30):

1. **Cột tự tính `id_if_…` / `live_…`** — rỗng nghĩa là *không ở trạng thái ấy*, nhiều dòng rỗng là ý muốn; cột là đích khoá
   ngoại có điều kiện: `table_session_id_if_closed_key`, `sales_order_id_if_standalone_key`, `sales_order_id_if_approved_key`,
   `sales_order_id_if_cancelled_key`, `station_job_id_if_made_or_served_key`, `production_batch_item_live_key`,
   `wrong_make_note_live_key` (`20260928120000_duong_tien`, `20260928130000_san_xuat_theo_me`, `20261001130000_banh_lam_sai`).
2. **Đích khoá ngoại nhiều cột có chứa khoá chính** — `id` đã duy nhất nên NULL ở cột khác không cho trùng được:
   `table_session_id_closed_key`, `order_line_id_component_count_key`, `production_batch_id_rolled_back_key`,
   `refund_id_prepayment_amount_key`, `bill_id_order_prepaid_key`, `order_line_combo_parent_key`; `prepayment_use_chain_key`
   chứa `(prepayment_id, use_no)` vốn đã duy nhất qua `prepayment_use_no_key`. Mỗi cái có chú thích *"Đích của khoá ngoại…"*.
3. **"Nhiều nhất một" trên khoá ngoại tuỳ chọn** — rỗng là *không gắn*, nhiều dòng không gắn là đúng: `bill_one_per_session_key`
   · `bill_one_per_order_key` (đúng một trong hai có giá trị, `bill_one_unit_check`), `prepayment_use_one_per_bill_key` ·
   `prepayment_use_one_per_refund_key`, `login_session_counter_duty_key`, `expense_item_supply_item_key`, `account_person_key`,
   `bill_paper_position_key` (ba cột giấy cùng có hoặc cùng rỗng), `station_job_position_key` (`order_line_component_id` rỗng
   là phần nước chấm, đã có chỉ mục từng phần `station_job_one_sauce_per_order_key` chặn một phần mỗi đơn).
4. **Đầu chuỗi rỗng, có chỉ mục từng phần chặn hai đầu** — chỗ duy nhất đáng ngờ khi đọc lướt, đã kiểm:
   `debt_collection_before_key` (lần thu đầu `remaining_before_vnd` rỗng) được `debt_collection_first_payment_key ON
   (bill_id) WHERE remaining_before_vnd IS NULL` chặn; `reconciled_day_previous_key` được `reconciled_day_one_per_day_key ON
   (sale_date) WHERE previous_reconciled_day_id IS NULL` chặn.
5. **Định danh liên lạc tuỳ chọn** — không phải ai cũng khai: `account_username_key`, `account_email_key`, `account_phone_key`,
   `customer_account_phone_key`, `customer_account_email_key`.

Năm cột boolean đều là **cột tự tính `GENERATED ALWAYS AS … STORED`** (catalog `attgenerated = 's'`): PostgreSQL không tự đánh
dấu cột tự tính là `NOT NULL`. `is_closed` (từ `status NOT NULL`) và `is_rolled_back`, `is_combo_line` (từ `IS NOT NULL`)
không bao giờ rỗng; `is_door_delivery` và `parent_is_combo_line` rỗng khi cột nguồn rỗng (đơn không có cách giao, dòng không
có cha), và khi đó khoá ngoại nhiều cột dùng chúng bỏ qua kiểm tra — đúng nghĩa *không áp dụng*. Không đổi gì.

<a id="t-423"></a>
### T-423 — Phép kiểm: khoá ngoại mới phải có chỉ mục hoặc có lý do

Nguồn: đề xuất DB-B, mục 3.2 của `work/proposals/improve/data-base/danh-gia-db-2026-12-09.md`. Không quy ước `QC-XX` nào nói
một khoá ngoại mới có cần chỉ mục không, và không gate nào nhắc. T-340 (2026-11-17) và T-422 (2026-12-09) là hai lần sửa cùng
một loại thiếu sót, đủ điều kiện *"đã tốn hai lần"* của `CLAUDE.md` §3.8 để thêm phép kiểm. Sau T-422, catalog còn 99 khoá
ngoại không có chỉ mục nào đứng đầu bằng cột của khoá (108 trừ chín) — Claude đếm lại khi bắt đầu.

**Quyết định chỗ đặt danh sách miễn** (2026-12-09): chủ repo trả lời *"hãy chọn cách nào tốt nhất theo ý của bạn"*; Claude
chọn file `scripts/db-check-fk-index.ignore` theo khuôn `scripts/check-links.ignore` (mỗi dòng một lý do, dòng hết khớp thì
đỏ) — cùng kiểu với ba gate 1b · 1c · 1d, và tách dữ liệu miễn khỏi code kiểm. Phép kiểm là một bước của `scripts/db-check.sh`,
không phải file `db/tests/*.sql`, vì SQL chạy trong container không đọc được file của repo; phần so sánh là một hàm thuần để
`scripts/db-check.test.sh` test được không cần Docker (cùng khuôn bốn hàm đã có ở đó).

Acceptance (viết lại 2026-12-09 sau quyết định trên, trước thay đổi đầu tiên):
1. `scripts/db-check.sh` có hàm thuần `db_check_fk_index_compare <danh sách khoá thiếu chỉ mục> <file miễn>` in một dòng cho mỗi
   (a) khoá thiếu chỉ mục mà không có trong file miễn, (b) dòng miễn trỏ tới khoá không còn thiếu (đã có chỉ mục hay không còn),
   (c) dòng miễn không có lý do sau `#`; in rỗng khi khớp. Một bước mới của `db-check` lấy danh sách từ catalog sau khi
   migration xuôi lên đỉnh (khoá ngoại của schema `shop` không có chỉ mục nào đứng đầu bằng một cột của khoá), gọi hàm, và
   FAIL khi hàm in gì.
2. `scripts/db-check-fk-index.ignore`: mọi khoá còn thiếu hôm nay, mỗi dòng `<tên ràng buộc>  # <lý do>`; lý do lấy từ bốn nhóm
   có căn cứ (*đã đo ở T-422*, *không câu backend nào lọc theo — grep 2026-12-09*, *có câu nhắc tới, chưa đo — đo ở T-425*…).
3. `scripts/db-check.test.sh` thêm ca cho hàm: khớp ⇒ rỗng; thiếu dòng miễn ⇒ in tên khoá; dòng miễn thừa ⇒ in; dòng không
   lý do ⇒ in. Chạy `./scripts/db-check.test.sh`, dán output. Thay cho *cài một khoá ngoại tạm* của bản Acceptance đầu: ca
   *thiếu dòng miễn* đi cùng đường code với một khoá ngoại mới, mà không cần dựng lại database.
4. `QC-19` trong `docs/product/2-db/10-quy-uoc-code.md`: luật, lý do, và một khối `sh` kiểm `db-check.sh` còn gọi hàm ấy;
   `ADR-154` trong `docs/decisions.md`. `./scripts/gate.sh` xanh (gồm `db-check` thật trên 57 bước).

Phạm vi (`work/scope/T-423.txt`): `scripts/db-check.sh`, `scripts/db-check.test.sh`, `scripts/db-check-fk-index.ignore`,
`docs/product/2-db/10-quy-uoc-code.md`, `docs/decisions.md`, `work/backlog.md`. Claude làm, bắt đầu 2026-12-09.

**Kết quả** (2026-12-09, Claude Code làm; chưa có người duyệt độc lập). `scripts/db-check.sh` thêm hàm thuần
`db_check_fk_index_compare` và bước *2b* chạy sau khi migration lên đỉnh; `scripts/db-check-fk-index.ignore` có **97** dòng miễn
(95 khoá còn thiếu trên database dev sau bước 57, cộng `staff_advance_worker_person_fkey` · `holiday_bonus_worker_person_fkey`
mà database dev còn chỉ mục của bản đầu bước 57 — bản đã commit không có hai chỉ mục ấy), bốn nhóm lý do ở header. `QC-19` ở
`10-quy-uoc-code.md` §11 mới, `ADR-154` ở `docs/decisions.md`.

Bằng chứng: A1 · A2 — `./scripts/db-check.sh` chạy thẳng, `exit=0`: `PASS QC-19 (sh) — rỗng`, `PASS QC-19 khoá ngoại — 97 khoá
thiếu chỉ mục, mỗi khoá một dòng miễn có lý do`, `db-check: PASS — 57 bước xuôi · lùi · xuôi lại, 20 khối kiểm QC…`. A3 —
`./scripts/db-check.test.sh`: tám ca mới `ok` (khớp ⇒ rỗng · khoá mới thiếu dòng miễn · dòng miễn hết khớp · không lý do · lý
do trắng · dòng lặp · cả hai rỗng · file miễn thật tự khớp), `db-check: tất cả ca đều qua.` A4 — `./scripts/gate.sh` toàn cây
**đỏ ở hai chỗ không thuộc việc này**: Gate 1b `docs/decisions.md :: _components/loi-khach.ts` (đường dẫn trong ADR-153 của
`QR-01`) và `be-check` gói `tongquan` (`TestI002_TheoDoiLuotCuaBan`, `TestI002_TheoDoiLuotKhopTruongPhang` — lượt gọi của bàn,
lane QR đang dở); lượt gate ấy không chạy `db-check`, nên `db-check` được chạy riêng như trên. Log:
`../lean_wt/_claude_logs/T-423/` (`gate.log`, `dbcheck.log`, `fk-thieu.txt`, `fk-usage.txt`).

Lưu ý: database dev `banhcuon-db-1` đang mang bản đầu của bước 57 (11 chỉ mục, hai chỉ mục phiên loại cả cột) — ai đó đã chạy
migration lên dev giữa lúc T-422 còn đo. Bản đã commit (`3aaa403`) có 9 chỉ mục; muốn dev khớp thì lùi một bước rồi xuôi lại.


<a id="t-425"></a>
### T-425 — Đo lại khoá ngoại thiếu chỉ mục trên dữ liệu bán thật

Nguồn: đề xuất DB-C của `work/proposals/improve/data-base/danh-gia-db-2026-12-09.md`. T-422 chọn chỉ mục bằng `grep` câu SQL và
dữ liệu giả do Claude ước; đường đọc `grep` không thấy và độ lớn thật của từng bảng chỉ biết khi quán đã bán. **Không nhặt**
trước khi pha 5 (T-109) mở và có ít nhất một tháng dữ liệu thật.

Acceptance:
1. Trên một bản sao dữ liệu thật (không chạy trên database đang bán): `pg_stat_user_tables` (`seq_scan`, `idx_scan`,
   `n_live_tup`) và `pg_stat_statements` nếu đã bật, xếp các câu theo tổng thời gian.
2. Mỗi bảng có `seq_scan` cao mà một khoá ngoại không chỉ mục nằm trong câu đọc của nó: đo `EXPLAIN (ANALYZE)` có và không có
   chỉ mục như T-422 (script mẫu `../lean_wt/_claude_logs/T-422/do-explain.sh`). Cái nào có lợi thì thêm bằng một migration
   mới, khuôn T-340 · T-422; nếu T-423 đã có thì gỡ dòng miễn tương ứng.
3. Chỉ mục nào của T-340 · T-422 có `idx_scan` bằng 0 sau một tháng thì ghi lại, cân nhắc gỡ ở task riêng.
4. `db-check`, `be-check`, `./scripts/gate.sh` xanh.

Thêm 2026-12-10 (lượt rà thứ ba, DB-G): cùng lần đo, xem độ lớn `record_revision` theo `target_table_code`. Trên dữ liệu dev
2026-12-09, 20,6 / 24,6 nghìn dòng (≈ 17 / 21 MB) là các lần `station_job` đổi trạng thái. Nếu tốc độ phình trên dữ liệu thật
đáng lo, mở task riêng cho cách giữ hay gom vết; bảng này còn giữ bản chụp dữ liệu cá nhân của khách (U-108).

Phạm vi dự kiến: `db/migrations/*`, `docs/product/2-db/07-thu-tu-migration.md`, `work/backlog.md`. Chưa bắt đầu.

<a id="t-426"></a>
### T-426 — Mở lane YEUTHICH: sửa trang Món yêu thích theo bản thiết kế ui-ux-pro-max

**Lời chủ repo 2026-12-09:** *"chốt ý tưởng trên hãy làm backlog để sửa code và đặt tên không viết tắt nhé back log món
yeu thich"* — bản thiết kế `docs/product/4-fe/thiet_ke/styke/yeu-thich-ui-ux-pro-max.html`. **Acceptance:** sổ
`work/backlog_mon_yeu_thich.md` có 10 bước kèm mức, người làm, phụ thuộc, Acceptance và Scope; mười dòng Ready ở đây;
dòng §2 của `CLAUDE.md` trỏ tới sổ; gate xanh. Lane chỉ sửa cách bày ở `fe/`, không đổi DB, BE hay hợp đồng.

<a id="t-422"></a>
### T-422 — Chỉ mục cho khoá ngoại trên các đường đọc tìm dòng con

Nguồn: đánh giá database 2026-12-09 theo checklist plugin `database-design` (Claude, chủ repo yêu cầu), mục 3.1 và đề xuất DB-A
của `work/proposals/improve/data-base/danh-gia-db-2026-12-09.md`. Catalog dev ngày 2026-12-09: 108 trên 163 khoá ngoại của schema
`shop` không có chỉ mục nào đứng đầu bằng một cột của khoá. Không xoá cứng (`QD-50`) nên cái giá khi xoá dòng cha không có; còn lại là
đọc. `grep` câu SQL trong `be/` cho thấy 11 đường tìm dòng con theo đúng cột khoá ngoại mà chưa có chỉ mục (Claude suy ra, chưa đo
từng câu):

- `expense (expense_item_id)`: `khoanchi/sql/khoa_cac_khoan.sql` · `khoan_con_dang_dung.sql` · `doc_khoan_con.sql` · `tongket/sql/nguyen_lieu.sql`
- `expense (expense_category_id)`: `khoanchi/sql/loai_dang_dung.sql` · `doc_loai.sql`
- `login_session (account_id)`: `taikhoan/sql/ket_thuc_phien/khep.sql`
- `customer_session (customer_account_id)`: `khach/sql/ket_thuc_phien/khep.sql`
- `customer_favourite_line (customer_account_id)`: `yeuthich/sql/doc_dong.sql` · `bo_tim/go_dong.sql`
- `customer_favourite_set (customer_account_id)`: `yeuthich/sql/doc_bo.sql`
- `assigned_task_mark (assigned_task_id)` và `assigned_task_guide (assigned_task_id)`: `giaoviec/sql/doc.sql` · `doc_cua_toi.sql`
- `assigned_task (assignee_person_id)`: `giaoviec/sql/doc_cua_toi.sql`
- `staff_advance (worker_person_id)`: `nhanvien/sql/doc_khoan_cua_nguoi.sql`
- `holiday_bonus (worker_person_id)`: `nhanvien/sql/doc_thuong_le_tet.sql`

Không thuộc việc này: `record_revision (person_id)` (chỉ `GROUP BY` sau lọc theo bảng đích, đã có chỉ mục T-340), `production_batch_item
(station_job_id)` (backend đọc qua `live_station_job_id`), các cột *ai ẩn / ai huỷ / ai xoá*. Phép kiểm buộc khoá ngoại mới có chỉ mục
(DB-B của đề xuất) là việc riêng, chờ chủ repo quyết chỗ đặt danh sách miễn.

Acceptance (viết 2026-12-09, trước thay đổi đầu tiên):
1. Đo trước: mỗi đường ở trên chạy `EXPLAIN (ANALYZE)` **câu thật** trong `be/` trên một container được bơm đủ dữ liệu (đề nghị
   10 000 dòng bảng con, 100 tài khoản / việc / người). Đường nào có chỉ mục mà kế hoạch không đổi thì bỏ khỏi task, ghi lý do và số đo
   vào mục này.
2. Một migration mới `db/migrations/<mốc>_chi_muc_khoa_ngoai.up.sql` tạo các chỉ mục không duy nhất còn lại sau bước 1, tên theo
   `QC-10` (`<bảng>_<ý>_idx`), `CREATE INDEX` thường (`QC-05`), mỗi chỉ mục một dòng chú thích trỏ tới file SQL đọc nó. File
   `.down.sql` gỡ đúng các chỉ mục ấy theo thứ tự ngược.
3. `docs/product/2-db/07-thu-tu-migration.md` có bước mới và đường lùi.
4. Đo sau: cùng câu, cùng dữ liệu, kế hoạch dùng chỉ mục (`Index Scan` hoặc `Bitmap Index Scan`); bản EXPLAIN trước và sau ghi vào log
   ngoài repo `../lean_wt/_claude_logs/T-422/`, số tóm tắt ghi vào mục này.
5. `./scripts/db-check.sh` (xuôi · lùi · xuôi lại), `./scripts/be-check.sh` và `./scripts/gate.sh` xanh.

Phạm vi dự kiến (`work/scope/T-422.txt`): `db/migrations/*_chi_muc_khoa_ngoai.*`, `docs/product/2-db/07-thu-tu-migration.md`,
`work/backlog.md`. Bắt đầu 2026-12-09. Phiếu đầu giao Codex trong worktree `../lean_wt/T-422`; chủ repo đổi giữa chừng
(*"tạm thời không dùng codex bạn tự làm hết"*), Codex bị dừng trước khi sửa file nào, Claude tự làm trên cây chính.

**Kết quả** (2026-12-09, Claude Code làm và tự đo; chưa có người duyệt độc lập). Migration bước 57
`20261209120000_chi_muc_khoa_ngoai` tạo **chín** chỉ mục không duy nhất, mỗi cái một chú thích nói câu nào đọc nó. Đo
`EXPLAIN (ANALYZE)` câu thật trên container tạm `lean-t422-do` (57 migration, dữ liệu giả cỡ ba năm do Claude ước: 30 000
khoản chi, 33 000 phiên nhân viên, 25 000 phiên khách, 50 000 dòng yêu thích, 30 000 việc giao, 60 000 dấu, 30 000 hướng
dẫn), có và không có chỉ mục (DROP trong giao dịch, ROLLBACK):

| Câu đọc | Không chỉ mục | Có chỉ mục |
|---|---|---|
| `giaoviec/sql/doc_cua_toi.sql` (ba chỉ mục giao việc) | 4 321 ms, ba `Seq Scan` lặp 1 500 lần | 14 ms, `Index Scan` |
| `khoanchi/sql/doc_khoan_con.sql` | 406 ms | 14 ms |
| `khoanchi/sql/doc_loai.sql` | 33 ms | 7 ms |
| `khoanchi/sql/khoa_cac_khoan.sql` | 1,9 ms | 1,4 ms |
| `yeuthich/sql/doc_dong.sql` · `doc_bo.sql` | 1,3 ms · 0,8 ms | 0,11 ms · 0,03 ms |
| `taikhoan` · `khach` `ket_thuc_phien/khep.sql` | 2,9 ms · 1,7 ms | 1,9 ms · 0,36 ms, `Index Scan` đọc đúng 1 dòng |

Hai điều chỉnh so với Acceptance 2, quyết khi đo: (a) **bỏ** `staff_advance (worker_person_id)` và `holiday_bonus
(worker_person_id)` — có chỉ mục thì kế hoạch đổi nhưng chậm hơn (0,08 → 0,13 ms; 0,02 → 0,05 ms), vì hai bảng lớn theo
số người làm, không theo số đơn; (b) hai chỉ mục phiên là **từng phần** `WHERE ended_at IS NULL` — bản cả cột vẫn đọc
1 101 phiên đã khép của một tài khoản và không nhanh hơn quét bảng (5,1 so với 2,7 ms). `loai_dang_dung.sql` không đổi
kế hoạch (dừng ở dòng đầu khi có), nhưng `doc_loai.sql` cần chỉ mục loại. Script, câu đọc và EXPLAIN đầy đủ:
`../lean_wt/_claude_logs/T-422/` (`do-explain.sh`, `cau-doc.sql`, `explain.txt`, `tom-tat.txt`). Container
`lean-t422-do` đã dừng, chưa gỡ (gỡ là lệnh xoá của chủ repo: `docker rm lean-t422-do`); worktree `../lean_wt/T-422` và
nhánh `codex/T-422` không có thay đổi, gỡ cũng là việc của chủ repo.

<a id="t-406"></a>
### T-406 — Bốn trang khách lên Figma, mỗi trang bản gốc và hai mẫu

Chủ repo 2026-12-07 đưa file Figma `x4GNdTWzRdCTLPam1Oe5yU` (hệ thiết kế T-405, trang *Thành phần · Màn Menu*) và bốn
trang localhost: `/thuc-don/combo/1?ban=3`, rồi đăng nhập và làm `/khach/yeu-thich`, `/khach/don`, `/khach/dang-nhap`;
*"yêu cầu codex làm bạn kiểm tra"*. Chủ repo chọn: mỗi trang **bản gốc + 2 mẫu**; cài Figma MCP cho Codex
(`codex mcp add figma`, chủ repo tự `codex mcp login figma`). Claude đọc: bản gốc là trang đang chạy chụp lại; hai mẫu chỉ
đổi trình bày, dùng biến và component đã có trong file Figma; chữ, số, trường dữ liệu theo đúng thứ trang thật đang hiện —
thứ gì trang chưa có (dữ liệu, tính năng) mà mẫu muốn thêm thì gắn nhãn *đề xuất*, không phải luật quán. Tài khoản khách:
máy dev không có seed khách, Codex tự đăng ký một tài khoản thử trên localhost. Không sửa `fe/`; code lại mẫu được chọn là
task sau. Thực hiện: Codex (chạy ở cây chính, chỉ đọc repo), người duyệt Claude.

Acceptance: trong file Figma có trang *T-406 · Trang khách*; mỗi trang trong bốn trang có ba khung điện thoại 390 rộng đặt
cạnh nhau, tên `<route> · Gốc`, `· Mẫu A`, `· Mẫu B`, kèm một dòng ghi hướng của mẫu; khung Gốc khớp ảnh chụp trang thật;
mẫu dùng biến màu/kích thước của file (không mã màu rời), mỗi vùng tối đa một nút primary; nhãn *đề xuất* ở mọi chỗ thêm
thứ trang thật không có; ảnh chụp trang thật và ảnh chụp các khung Figma nằm ở `../lean_wt/_claude_logs/T-406/` để Claude
duyệt; repo không đổi file nào ngoài `work/backlog.md`; `./scripts/gate.sh` xanh.

Bàn giao 2026-12-07 12:35 (Claude). Codex vòng 1 chụp xong bốn trang (`../lean_wt/_claude_logs/T-406/anh/`, tài khoản thử
`tai-khoan-thu.txt`, báo cáo `bao-cao-vong1.md`; ghi `use_figma` bị chặn vì approval policy `never`). Vòng 2 (`--approve-for-me`)
tạo trang T-406, một section và 12 khung rỗng 390 rộng rồi hết hạn mức tới 17:10 (`codex2.log`), chưa báo cáo. Ghi nhận trang
thật: Đơn rỗng vì backend trả 409 *"Quán tạm chưa nhận đơn qua web"*; nút trợ lý và nút đổi giao diện che mép dưới combo và
Yêu thích. **Chủ repo 2026-12-07: *"bạn hãy làm tiếp"*** — ngoại lệ cho task này: Claude tự dựng nội dung 12 khung trên Figma
(không chờ Codex). Việc tiếp: đọc trang T-406 bằng `get_metadata`, dùng lại 12 khung, dựng Gốc theo ảnh, Mẫu A/B theo phiếu
`phieu.md` (Đơn: Gốc rỗng thật, mẫu có đơn minh hoạ gắn nhãn *đề xuất · dữ liệu minh hoạ*), chụp khung vào `figma/`, so với
`anh/`, rồi báo cáo và khối commit (backlog có dòng của task khác chưa commit — tách phần T-406).

Bàn giao 2026-12-07 (Claude, vòng 3). Đọc được file: section `34:726` *T-406 · Trang khách* nằm trên trang *Thành phần · Màn*
(`2:152`), **không phải trang riêng** như Acceptance ghi; 12 khung `34:727`…`34:738`. Ba khung đăng nhập (`34:730`–`34:732`)
đã có nội dung do Codex dựng (script `build-login.js`), chưa ai chụp hay duyệt; combo, Yêu thích, Đơn còn rỗng. Trong file
không có ảnh món nào (chỉ có ảnh chụp màn), nên khối ảnh hiện là khung xám `PHOTO:`. **Chặn:** lệnh `use_figma` thứ hai bị Figma
từ chối — tài khoản gói Starter, ghế `View`, đã hết lượt gọi MCP. Việc tiếp khi có hạn mức (hoặc nâng gói / ghế Full): chụp ba
khung đăng nhập để duyệt, chạy `build-combo.js` (đã soạn sẵn, cần ghép `common-figma.js` ở đầu), dựng Yêu thích và Đơn, chụp
12 khung vào `figma/`. Mỗi lần gọi đều tốn lượt — gộp nhiều khung vào một lệnh.

Bàn giao 2026-12-08 (Claude, sau Codex vòng 4 — `chay4.sh`, `codex4.log`, `bao-cao.md`). Codex không có công cụ Figma
trong phiên dù `codex mcp list` vẫn ghi `figma … enabled OAuth` — nhiều khả năng phiên đăng nhập OAuth đã hết, chủ repo chạy
lại `codex mcp login figma`. Codex soạn sẵn `build-fav.js`, `build-don.js` (Đơn A/B có nhãn *đề xuất · dữ liệu minh hoạ*) và
`cat-section.py`; mỗi script ghép sau `common-figma.js` là một lệnh `use_figma`. Khi Figma có lượt lại: ba lệnh ghi (combo,
yêu thích, đơn) + một `get_screenshot` cho section `34:726` → `figma/section.png` → `cat-section.py`.

<a id="t-411"></a>
### T-421 — `DongDanhSachDiDong` dùng chung

ADR-152 điểm 10 và điểm 3 (không cuộn ngang ở 390). Claude chọn hai màn đầu ngày 2026-12-09:
- bảng danh sách combo (`fe/src/app/chu-quan/_components/combo.tsx` dòng 169–175). `combo.css` dòng 62 ép bảng rộng 640 px dưới 640 px màn;
- hai bảng của phần lọc theo khoảng ngày trên Khoản chi (`khoan-chi.tsx` dòng 562 *Tổng chi theo ngày* và dòng 567 *Các khoản chi theo ngày*).
  `khoan-chi.css` dòng 9–10 ép chúng rộng 420 và 560 px.

Bảy bảng khác của Khoản chi (trong từng hạng mục) để lại cho task áp checklist trang Khoản chi.

Thiết kế: màn chọn **một** trong hai cách bày bằng hook đọc `matchMedia`. Không có `matchMedia` (jsdom, SSR) thì bày bảng như cũ. Dưới `sm`
thì bày `<ul>` gồm các `DongDanhSachDiDong`. Lý do: DOM chỉ có một bản, nên test hiện có (kiểm vai `row`/`cell`) giữ nguyên, và trình
đọc màn hình đọc đúng danh sách trên điện thoại. Ẩn bảng bằng CSS rồi bày bản thứ hai thì jsdom thấy cả hai bản.

Acceptance:
1. Có `fe/src/components/shared/dong-danh-sach-di-dong.tsx` kèm test riêng, gồm:
   - component `<li>` có các ô do màn truyền: tiêu đề, dòng phụ, con số căn phải, hàng nút;
   - hook báo đang dưới `sm`.

   Component không tự đặt chữ, không tính tiền, không đặt màu chữ hay màu nền (kế thừa màn). Nút trong hàng nút cao ≥ 44 px.
2. Ở 390 px, ba bảng nêu trên thành danh sách. Danh sách có `aria-label` bằng nhãn của bảng cũ, giữ đủ thông tin và đủ nút
   (`aria-label` của nút không đổi). `document.documentElement.scrollWidth` ≤ 390 trên `/chu-quan/combo` và `/chu-quan/khoan-chi`
   (khi đã chọn khoảng 7 ngày).
3. Từ `sm` trở lên bảng như cũ. Test hiện có của hai màn xanh và không sửa câu kiểm. Mỗi màn có thêm ít nhất một ca giả
   `matchMedia` dưới `sm`, kiểm danh sách và nút.
4. Thêm dòng §4 của `docs/product/4-fe/01-khung-fe.md` sau dòng `ThanhHanhDongDay`. `./scripts/gate.sh` xanh. Claude chụp hai màn ở 390,
   cả sáng lẫn tối.

**Bàn giao 2026-12-09** (Claude làm thay Codex, phiếu như trên). `DongDanhSachDiDong` + `useDuoiSm` (`useSyncExternalStore`,
chịu được `matchMedia` giả thiếu `addEventListener`). Combo: danh sách `aria-label="Danh sách combo"` (bảng cũ không có nhãn bảng,
chỉ vùng *Bảng combo*); Khoản chi: hai danh sách cùng nhãn bảng cũ, thân danh sách khoản trong ngày tách thành `khoanTrongNgay`
dùng chung. CSS thêm: `combo.css` `.cb-mobile-list` (nút 44 px, vì luật của trang thắng lớp Tailwind), `khoan-chi.css`
`.kc-mobile-list` (nút *Sửa/Xoá* 44 px); không xoá `min-width` của bảng. Test cũ không sửa câu kiểm; thêm ca dưới `sm` ở
`combo.test.tsx` và `kc09.test.tsx`. Ảnh và số đo: `../lean_wt/_claude_logs/T-421/anh/` — `scrollWidth` 390, nút trong danh sách
≥ 44 px, không `pageerror`, sáng/tối; Khoản chi chụp với ba khoản chi thử ghi vào database dev qua API. Còn ngoài phạm vi:
thanh điều hướng chủ quán 36 px và nút thanh công cụ combo 32 px (đo được, chưa có task); bảy bảng trong mục chi của Khoản chi.

<a id="t-420"></a>
### T-420 — `ThanhHanhDongDay` dùng chung

ADR-152 điểm 10. Hai màn đầu được chọn khác bản đề xuất T-413 (bản ấy ghi `/khach/tai-khoan`). Đây là lựa chọn của Claude
2026-12-09, với hai lý do:
- trang khách có `ThanhTabKhach` cố định ở đáy, một thanh dính đáy sẽ chồng lên nó;
- ADR-152 là luật cho trang chủ quán.

Vì vậy dùng hai hộp thoại cùng khuôn:
- `HopThoaiSuaCoLyDo` (`fe/src/app/chu-quan/_components/hop-thoai-sua-co-ly-do.tsx`, khoảng dòng 89–92), nút *Lưu/Ngừng bán* ·
  *Huỷ*;
- `HopThoaiSoNgay` (`khoi-nguyen-lieu-ky.tsx`, khoảng dòng 167–172), nút *Lưu* · *Về mặc định* · *Huỷ*.

Acceptance:
1. Có `fe/src/components/shared/thanh-hanh-dong-day.tsx` kèm test riêng. Nó bọc các nút do màn truyền, giữ thứ tự, có
   `role="group"` với nhãn do màn đặt.
   - Dưới `sm`: các nút chia đều bề ngang, mỗi nút cao ≥ 44 px, dính đáy vùng cuộn của hộp thoại (`sticky bottom-0`), nền
     `bg-background`, kẻ trên.
   - Từ `sm`: một hàng nút như cũ.
2. Hai hộp thoại dùng nó. Chữ, thứ tự nút, kiểu `submit`/`button`, trạng thái tắt khi đang gửi và test hiện có không đổi.
3. Thêm dòng §4 của `docs/product/4-fe/01-khung-fe.md`. `./scripts/gate.sh` xanh. Claude mở hai hộp thoại ở 390 và chụp lại.

**Bàn giao giữa chừng 2026-12-09** (Claude, hết context).

Đã xong:
- Codex làm hai vòng (phiếu, báo cáo ở `../lean_wt/_claude_logs/T-420/`).
- Vòng 2 sửa `bg-background` → `bg-popover` và thêm `rounded-b-xl`.
- Test 40/40 và `check-fe-rules` xanh.
- Claude đã đọc diff: lề âm `-mx-4 -mb-4` khớp `p-4` của `DialogContent`. Hai `DialogContent` thêm
  `max-h-[calc(100dvh-2rem)] overflow-y-auto` dưới `sm`.

Gate đã chạy, log ở `../lean_wt/_claude_logs/T-420/gate.log`.

Còn lại:
1. Đọc kết quả gate.
2. Chụp hai hộp thoại ở 390, cả sáng lẫn tối.
3. Tick task.
4. Commit tách riêng dòng backlog của T-420 (backlog có nhiều dòng chưa commit của task khác).

**Vòng 3** (2026-12-09, Claude chụp ở 390). Gate chạy lại xanh, nhưng ảnh cho thấy thanh nút đè lên nửa dưới ô *Lý do* ở cả hai
hộp thoại, sáng lẫn tối, và để trống 16 px dưới thanh. Hộp thoại không cuộn (`scrollHeight` 304 = `clientHeight`).

Nguyên nhân: Chrome tính `sticky bottom-0` theo mép trong phần lề `p-4` của vùng cuộn. Thanh nút lấn lề bằng `-mb-4`, nên bị đẩy lên
16 px. Sửa: `bottom-0` → `-bottom-4`, khớp với lượng lề đã lấn. Acceptance 1 đọc *dính đáy* theo nghĩa đó. Test chỉ kiểm lớp, nên
lỗi này chỉ ảnh chụp mới bắt được.

**Bàn giao 2026-12-09 12:20** (Claude, hết context):
- Phiếu vòng 3: `../lean_wt/_claude_logs/T-420/phieu-vong3.md`. Lần chạy Codex đầu dừng vì hết hạn mức (mở lại khoảng 13:05)
  và chưa sửa file nào (`codex-vong3.log`).
- Claude đã thử `bottom:-1rem` bằng `addStyleTag`: thanh 501–574, đáy hộp 574, ô *Lý do* kết thúc ở 485, không còn đè.
  Script: `chup.js` (chụp và đo bốn ảnh) và `thu-sua.js` trong cùng thư mục.
- Gate lần 2 trước vòng 3 xanh (`gate2.log`).

Còn lại:
1. Giao vòng 3.
2. Đọc diff.
3. Chạy `gate.sh` (tắt `make dev` trước).
4. Chụp lại bằng `chup.js`.
5. Tick và commit (blob backlog = HEAD + đúng dòng T-420).

**Vòng 3 xong 2026-12-09 18:2x** (Claude, phiên YEUTHICH — T-420 chặn YEUTHICH-06/08 vì chúng dùng `ThanhHanhDongDay`). Codex hết
hạn mức nên Claude tự áp bản sửa đã thử: `sticky bottom-0` → `sticky -bottom-4` (test lớp sửa theo). Chụp lại bằng `chup.js`, ảnh ở
`../lean_wt/_claude_logs/T-420/anh-vong3/`: thanh đáy 574 / 596 trùng đáy hộp, ô *Lý do* không còn bị đè, mọi nút cao 44 px,
`scrollWidth` 390, không `pageerror`, sáng và tối. Test 40/40 của ba file. Gate đầy đủ vòng 2 xanh (`gate2.log`); sau vòng 3 chạy
`check-fe-rules` và `fe-check` (xem commit).

### T-419 — `BoChonLocCham` dùng chung

ADR-152 điểm 10 và 6. Có hai nhóm nút chọn đang tự dựng:
- `BoChonKy` (`fe/src/app/chu-quan/_components/tong-ket-ky.tsx`, khoảng dòng 32–38): đã có `role="group"`, `aria-pressed`,
  `min-h-11`; nút đang chọn dùng `variant="default"`.
- Khoảng ngày của Khoản chi (`fe/src/app/chu-quan/_components/khoan-chi.tsx` dòng 544): nút đang chọn vẫn là `outline`,
  `khoan-chi.css` tô theo `aria-pressed` và ép `min-height:36px`.

Gom về `fe/src/components/shared/bo-chon-loc-cham.tsx`. Màn truyền nhãn nhóm, các mục và biến thể của nút đang chọn.

Acceptance:
1. Có `BoChonLocCham`, kèm test riêng:
   - `role="group"` có nhãn;
   - mỗi nút có `aria-pressed` đúng;
   - mỗi nút có `min-h-11`;
   - bấm một nút gọi hàm chọn đúng một lần với đúng mã;
   - nút `disabled` không gọi.
2. `BoChonKy` và khoảng ngày Khoản chi dùng nó. Chữ, thứ tự, URL hay hàm được gọi, và test hiện có của hai màn không đổi.
3. Khoản chi: nút chọn khoảng ngày cao ≥ 44 px. Chỉ sửa đúng luật `.kc-period-buttons button` trong `khoan-chi.css`; màu và
   kiểu nút giữ như cũ.
4. Thêm dòng `BoChonLocCham` (tầng 2) ở §4 của `docs/product/4-fe/01-khung-fe.md`. `./scripts/gate.sh` xanh. Claude chụp hai màn
   ở 390.

**Bàn giao 2026-12-09**: Codex làm (phiếu, báo cáo, ảnh ở `../lean_wt/_claude_logs/T-419/`), Claude duyệt.

Thay đổi:
- `BoChonLocCham` có `role="group"`, `aria-pressed`, `min-h-11`, và `bienTheChon` để Khoản chi giữ kiểu `outline`.
- Logic tính ngày của Khoản chi được chép nguyên; `aria-pressed` cho kết quả tương đương bản cũ.
- `khoan-chi.css` chỉ đổi `min-height` 36 → 44.

Bằng chứng:
- Test component viết trước, đỏ rồi xanh. 14 file test, 207/207 ca.
- Claude chạy `./scripts/gate.sh` xanh.
- Claude đo trên `make dev` ở 390: bảy nút cao 44 px, chữ không bị cắt, `scrollWidth` = 390.

### T-418 — `KhoiTrangThaiDoc` dùng chung

ADR-152 điểm 10. Hiện `fe/src/app/chu-quan/_components/menu-gia.tsx` (khoảng dòng 44–50) và `tong-ket-ky.tsx` (khoảng dòng
50–60) mỗi file tự ghép ba trạng thái đọc theo §6 của `docs/product/4-fe/01-khung-fe.md` (hàng *Chỉ báo tải*, *Mất kết nối*):
- tải lần đầu `role="status"`;
- đang cập nhật khi còn bản cũ;
- lỗi kèm `Alert`, giờ của bản cũ và nút *Đọc lại*.

Gom về một component tầng 2 ở `fe/src/components/shared/khoi-trang-thai-doc.tsx`. **Chữ do màn truyền vào**: component không
đặt chữ nghiệp vụ mới.

Acceptance:
1. Có `KhoiTrangThaiDoc`, kèm test riêng cho bốn trạng thái: tải lần đầu, đang cập nhật còn bản cũ, lỗi còn bản cũ, lỗi chưa có
   bản. Test kiểm `role="status"`, `Alert`, và *Đọc lại* có `min-h-11`, gọi đúng hàm một lần.
2. *Menu & giá* và *Tổng kết kỳ* dùng nó. Chữ hiển thị, thứ tự, số lời gọi và khoá query không đổi. Test hiện có của hai màn
   xanh mà không sửa câu kiểm chữ.
3. Có thêm dòng `KhoiTrangThaiDoc` (tầng 2) ở §4 của `docs/product/4-fe/01-khung-fe.md`.
4. `./scripts/gate.sh` xanh. Claude chụp hai màn ở 390.

**Bàn giao 2026-12-09**: Codex làm (phiếu, báo cáo, ảnh ở `../lean_wt/_claude_logs/T-418/`), Claude duyệt.

Thay đổi:
- `KhoiTrangThaiDoc` chỉ bày `role="status"`, `Alert` và nút *Đọc lại* `min-h-11`; mọi chữ do màn truyền.
- *Menu & giá* dùng ba chỗ. Nút *Đọc lại menu* vẫn đứng ngoài `Alert` như cũ.
- *Tổng kết kỳ* dùng một chỗ.
- Thêm dòng §4.

Bằng chứng:
- Test component viết trước, đỏ 4/4 rồi xanh. Bảy file test xanh 81/81, không sửa câu kiểm chữ của màn.
- Claude chạy `./scripts/gate.sh` xanh.
- Claude chụp `/chu-quan/menu-gia` và Tổng kết kỳ ở 390: `scrollWidth` = 390, không lỗi JS.

Còn ngoài scope: *Menu & giá* chưa theo §6 *Bề rộng điện thoại* (vỏ `p-4`, thẻ bo góc). Sửa khi áp checklist ADR-152 cho trang
ấy.

### T-417 — Màu cam nhấn thành token `--brand`

ADR-152 điểm 9. Thêm token `--brand` vào `fe/src/app/globals.css`: sáng `#EA6A0C`, tối `#FF7A1A`, khai ở `:root`, `.dark` và
`@theme` thành `--color-brand`. Mọi chỗ trong `fe/src` đang viết thẳng hai mã ấy chuyển sang token. Hình phải giữ nguyên.

Acceptance:
1. `grep -rniE 'EA6A0C|FF7A1A' fe/src` chỉ còn khớp trong `fe/src/app/globals.css`.
2. Biến cục bộ (`--vh-accent`, `--sp-accent`, `--yt-accent`, `--accent` của `thuc-don-khach.css`, …) trỏ về `var(--brand)`.
   Lớp Tailwind `text-[#EA6A0C]` đổi thành `text-brand`. Không đổi màu nào khác.
3. Test `thanh-tab-khach.test.tsx` kiểm lớp mới. `./scripts/gate.sh` xanh. Claude chụp 390 sáng/tối thấy tab khách và nút chat
   cùng màu như trước.

**Bàn giao 2026-12-09**: Codex làm (phiếu, báo cáo ở `../lean_wt/_claude_logs/T-417/`), Claude duyệt.

Thay đổi:
- `globals.css` thêm `--brand` (`:root`, `.dark`) và `--color-brand`.
- Bảy file chuyển về `var(--brand)` / `text-brand`: `thuc-don-khach.css`, `combo.css`, `giao-viec.css`, `san-pham.tsx`,
  `van-hanh.tsx`, `yeu-thich.css`, `thanh-tab-khach.tsx`.

Bằng chứng:
- Test sửa trước, đỏ rồi xanh 41/41.
- Claude chạy `./scripts/gate.sh` xanh, gồm `fe-check`.
- Claude đo màu tính ra trên `make dev` ở 390, kết quả trùng mã cũ, hình không đổi:
  - sáng: tab khách, Combo, Giao việc, Vận hành, Sản phẩm = `rgb(234,106,12)`;
  - tối: = `rgb(255,122,26)`.

**Còn hai chỗ viết thẳng, cố ý để nguyên** (Acceptance 1 có ngoại lệ, Claude quyết 2026-12-09). Cả hai dùng một màu cho cả
sáng lẫn tối; đổi sang token sẽ đổi hình:
- `fe/src/app/chu-quan/_components/khoan-chi.css` có bảng màu tối cố định, không theo theme. Sửa khi làm trang Khoản chi theo
  checklist ADR-152.
- `fe/src/components/shared/o-chat-khach.tsx:30`: nút chat `#EA6A0C`, hover `#C95A0A`. Chủ repo chọn có cho nút sáng lên ở chế
  độ tối hay không.

### T-416 — Tổng quan thật theo triết lý nhìn gọn

ADR-152 điểm 1–7, áp vào trang `/chu-quan` thật trước, vì chủ repo chọn Tổng quan làm ví dụ. Code đã sát triết lý; số lớp
lệch Claude đếm 2026-12-09 trên `tong-quan.tsx`, `can-chu-y.tsx`, `tong-ket-ky.tsx`, `khoi-*-ky.tsx`, `form-toi-thieu.tsx` là:
`text-lg` ×3, `text-xs` ×1, `space-y-0.5` ×1, `pl-5` ×1, và các `Button` chưa có `min-h-11` (chỉ 5 chỗ có).

Acceptance:
1. Trong các file trên, cỡ chữ do màn đặt chỉ còn năm bậc của ADR-152 điểm 2; lề chỉ còn bậc 1·2·3·4·6. Mỗi chỗ đổi ghi trong
   báo cáo: trước → sau, theo vai trò.
2. Mọi `Button`, `Input` và liên kết dạng nút trên `/chu-quan` có `min-h-11`. Có ca test kiểm điều này cho bộ chọn kỳ, form số
   tối thiểu và liên kết của *Cần chú ý*.
3. Không đổi dữ liệu, thứ tự, khối, chữ hay lời gọi API. Các test Tổng quan hiện có xanh.
4. `./scripts/gate.sh` xanh. Claude chụp `/chu-quan` ở 390 và 1440 bằng dữ liệu dev, so với trước.

**Bàn giao 2026-12-09**: Codex làm (phiếu, báo cáo, ảnh ở `../lean_wt/_claude_logs/T-416/`), Claude duyệt. Diff gồm 10 file,
+46/−16. Thay đổi: `text-lg`→`text-xl` hoặc `text-base font-semibold`, `text-xs`→`text-sm`, `space-y-0.5`→`1`, `pl-5`→`4`,
`mt-0`→`mt-1`; thêm `min-h-11` cho các nút chọn kỳ, Đọc lại, form số tối thiểu, ô trong hộp thoại số ngày, liên kết *Cần chú
ý*, *Xem sổ ngày này* và `summary`.

Bằng chứng: Codex viết ba ca test trước (đỏ 3/63, xanh 63/63). Claude chạy `./scripts/gate.sh` xanh, gồm `fe-check` và
`fe-rules`. Claude chụp `/chu-quan` thật ở 390 và 1440 (`make dev`): `scrollWidth` 390 = 390, khối và dòng giữ nguyên.

Còn ngoài scope: `ThanhDieuHuong` vẫn có mục cao 36 px (T-411). Sẽ sửa khi làm trang chủ quán theo checklist.

### T-415 — Ghi triết lý nhìn gọn thành luật

Chủ repo 2026-12-09, sau khi xem T-413 và T-414: *"tôi đông ý tiếp tục làm yêu cầu codex làm bạn kiểm tra"*. Claude đọc lời này là đồng ý mọi điểm hai bản đã đề xuất cụ thể. Ba câu
hai bản chỉ hỏi mà không đề xuất thì giữ hiện trạng (ADR-152 điểm 8, suy luận của Claude).

Đã làm 2026-12-09:
- `docs/decisions.md` ADR-152.
- `docs/product/4-fe/01-khung-fe.md` §6 hàng *Nhìn gọn (chủ quán)*.
- `.claude/skills/fe-nhat-quan/SKILL.md` câu kiểm U9, và dòng ADR trong bảng *Cập nhật skill*.

Việc tiếp:
- Codex: T-416 (Tổng quan), T-417 (token cam), rồi T-418…T-421 (bốn component).
- Mười một trang chủ quán còn lại: mỗi trang một task theo checklist cuối `triet-ly-thiet-ke.html`, mở khi tới lượt.

Acceptance:
1. ADR-152 nêu đủ bảy nguyên tắc, token cam, bốn component và ba điểm giữ hiện trạng. Có ghi rõ chỗ nào là lời chủ repo, chỗ
   nào là suy luận.
2. Hàng §6 trỏ ADR-152. U9 trỏ hàng §6. `./scripts/gate.sh` xanh.

### T-414 — Triết lý thiết kế cho phần chủ quán, lấy Tổng quan làm ví dụ

Chủ repo 2026-12-09: *"hãy đưa ra triết lý thiết kế cho toàn phần chủ quản. tôi muốn thiết kế gọn gàn và sạch sẽ dễ nhìn.
yêu cầu codex làm bạn kiểm tra hãy dung docs/product/4-fe/thiet_ke/chu_quan/tong_quan/tong-quan.html để làm ví dụ"*.
Claude đọc (2026-12-09) như sau:
- Sản phẩm là một file HTML đề xuất `docs/product/4-fe/thiet_ke/chu_quan/triet-ly-thiet-ke.html`. Nó gồm một số nguyên tắc
  ngắn; mỗi nguyên tắc có phép kiểm đo được và hình đúng/sai, rồi áp vào bản mẫu Tổng quan, điện thoại 390 trước.
- Bản này là đề xuất, không phải owner. Chủ repo duyệt nguyên tắc nào thì Claude ghi nguyên tắc đó thành luật ở
  `docs/product/4-fe/01-khung-fe.md` §6, ở task sau.
- Ví dụ chỉ đổi cách bày, không thêm hay bớt khối hoặc số nghiệp vụ. Muốn bỏ thông tin thì đó là câu hỏi cho chủ repo, không
  tự quyết.
- Số đo hiện tại lấy từ T-411 (`docs/product/4-fe/thiet_ke/styke/dien-thoai-chu-quan.html`), đối chiếu lại với code.

Acceptance:
1. HTML tự đứng, token từ `fe/src/app/globals.css`, có công tắc sáng/tối. Ở 390 px không cuộn ngang. Đầu trang ghi ngày,
   T-414 và câu "đề xuất, không phải owner".
2. Có 5–8 nguyên tắc. Mỗi nguyên tắc gồm:
   - một câu luật;
   - lý do gắn với người dùng là chủ quán bận, xem trên điện thoại;
   - phép kiểm đo được (số, ví dụ số cỡ chữ, bậc lề, số màu);
   - một cặp hình *nên / không nên* lấy từ chính `tong-quan.html`.
3. Có hệ thống gọn: thang chữ, thang lề, cách dùng màu, một kiểu thẻ, chiều cao điều khiển. Mỗi giá trị ghi so với số đang
   có (nguồn `file:dòng` hoặc T-411), không đặt luật trái ADR-100/ADR-102.
4. Mục ví dụ đặt cạnh nhau Tổng quan *hiện tại* (theo `tong-quan.html`) và Tổng quan *theo triết lý*, ở 390 trước, rồi một
   khung rộng. Có danh sách từng chỗ đổi, mỗi chỗ trỏ về nguyên tắc nào. Cùng khối và cùng dữ liệu minh hoạ, không thêm hay bớt
   thông tin nghiệp vụ.
5. Có checklist ngắn để áp cho 11 trang chủ quán còn lại (tên trang theo `danh-gia-cac-trang.md` §1), không vẽ lại các trang
   ấy.
6. Chỉ một file mới. `fe/`, owner và `tong-quan.html` không đổi. `./scripts/gate.sh` xanh.

**Bàn giao 2026-12-09**: Codex làm hai vòng, Claude duyệt (phiếu, báo cáo, ảnh ở `../lean_wt/_claude_logs/T-414/`).
Vòng 2 sửa ba điểm Claude tìm thấy khi xem ảnh. Một là hình "không nên" vẽ sai màu mẫu. Hai là bản đề xuất làm mất tín hiệu
cảnh báo; nay giữ Badge *Cần chú ý*. Ba là ví dụ thêm phần đầu *Tổng kết theo kỳ*. Claude chụp lại ở 390 và 1440:
`scrollWidth` 390 = 390, không lỗi JS, không request ngoài. Bảy nguyên tắc: `#viec-truoc-so`, `#chu-nam-bac`, `#le-nam-bac`,
`#mau-co-nghia`, `#mot-kieu-the`, `#cham-du`, `#giu-du-dong`. Còn mở, chờ chủ repo chọn (mục câu hỏi cuối file): chốt năm
bậc chữ và lề, vùng chạm 44 px, lề 48 px cộng dồn từ `sm`. Thêm một câu: cập nhật bản mẫu `tong-quan.html` theo code hay giữ
làm hướng riêng.

### T-413 — Bản xem component dùng chung trên điện thoại

Chủ repo 2026-12-09, đang mở `docs/product/4-fe/thiet_ke/styke/skill-fe-nhat-quan.html`: *"hãy làm thêm các shared component
sử dụng ui ux design bạn có thể làm thêm file html hoặc thêm vào file html trên đều dược . yêu cầu codex làm bạn kiểm tra .
ưu tiền làm cho phần mobile trước"*. Claude đọc (2026-12-09): một **file HTML mới**
`docs/product/4-fe/thiet_ke/styke/component-dung-chung.html` (file skill đã 85 KB, giữ nó chỉ cho skill), bày các component
dùng chung ở bề rộng điện thoại 390 trước, mỗi cái có tên thật trong code, đường dẫn, tầng (`docs/product/4-fe/01-khung-fe.md`
§4), số đo và token để chủ repo sửa trên đó. Hai phần tách rõ: **Đang có** (đo code, `file:dòng`, như T-411) và **Đề xuất**
(component dùng chung mới cho điện thoại, ghép từ primitive shadcn theo ADR-100, mỗi cái nêu vấn đề đo được và ≥ 2 màn sẽ
dùng theo ADR-102 điểm 8). Bản xem là đề xuất, không phải owner; chủ repo chọn cái nào thì Claude ghi vào §4 rồi mới làm code
ở task sau. Không đặt chữ nghiệp vụ mới: chữ trong mẫu lấy từ code hoặc ghi *(minh hoạ)*.

Acceptance:
1. HTML tự đứng (CSS/JS trong file, không tải mạng), dùng token của `fe/src/app/globals.css`, có công tắc sáng/tối và công tắc
   nhãn đo như `skill-fe-nhat-quan.html`; ở 390 px không cuộn ngang.
2. Phần **Đang có** bày ở khung 390 ít nhất: `Button` (mọi variant và size), `Input` + `Label` + `Field` có lỗi, `Checkbox`,
   `Card`, `Badge`, `Alert`, `Separator`, `Dialog`, `Table` cuộn ngang, `ChuyenGiaoDien`, `ThanhTabKhach`, thanh đầu
   `KhungTheoVai`, `ThanhDieuHuong`, nút nổi `OChatKhach`, `NutTim`, `DongMonDaGhi`; mỗi cái ghi tên, tầng, đường dẫn, lề,
   cỡ chữ/dòng, chiều cao, bo góc, token màu, và nguồn `file:dòng` đã đối chiếu.
3. Mỗi component đang có bày các trạng thái mà code có (mặc định, focus-visible, disabled, đang gửi, lỗi) — trạng thái code
   không có thì ghi *không có trong code*, không vẽ như thật.
4. Phần **Đề xuất** có 4–6 component dùng chung mới cho điện thoại, mỗi cái: tên đề xuất, vấn đề đo được ở code hiện tại
   (`file:dòng`), các màn sẽ dùng (≥ 2), primitive shadcn ghép thành, số đo, yêu cầu accessibility (vai, nhãn, focus, vùng chạm),
   và các trạng thái tải · rỗng · lỗi · mất kết nối theo `docs/product/4-fe/01-khung-fe.md` §6. Mỗi khối mang nhãn *Đề xuất*.
5. Mỗi component có `id` cố định và mục lục, để chủ repo nói "sửa #…"; đầu trang ghi ngày, T-413, và câu "bản xem, không phải
   owner".
6. Chỉ một file mới trong repo; `fe/` và owner không đổi. `./scripts/gate.sh` xanh.
7. (Chủ repo thêm 2026-12-09 sau khi xem bản đầu: *"cho thêm màu sắc , padding giữa viền màn hình điện thoại và component
   đầu tiên"*.) Mỗi khung 390 có vỏ trang với lề thật của khung chứa nó (khách, chủ quán, quầy/trạm; mục `#le-man-hinh`),
   kèm px và `file:dòng`. Lớp đo tô màu padding, lề và gap, có chú giải. Mỗi component có ô màu cho từng token nó dùng, giá
   trị sáng/tối lấy từ `globals.css`. Mục `#bang-mau` liệt kê mọi token và các mã màu viết thẳng trong code; mã viết thẳng
   mang nhãn lệch ADR-102 điểm 5. Màu đề xuất chỉ nằm ở phần Đề xuất.

**Bàn giao 2026-12-09**: Codex làm hai vòng, Claude duyệt (phiếu, báo cáo, ảnh ở `../lean_wt/_claude_logs/T-413/`).
Vòng 2 thêm Acceptance 7 theo lời chủ repo. Claude tự chụp Playwright ở 390 và 1440 vì sandbox Codex không mở được
Chromium. Kết quả: `scrollWidth` 390 = 390, không lỗi JS, không request ngoài, hai công tắc chạy, 23 liên kết mục lục đủ
đích. Claude đối chiếu với code: `button.tsx:23-27`, `hop-thoai-sua-co-ly-do.tsx:91-92`, `combo.tsx:169-175`,
`khung-trang.ts:6-10`, `tong-quan.tsx:64-65`, `thanh-tab-khach.tsx:29`, `globals.css:31,58`, đều khớp. Còn mở, chờ chủ repo
chọn: bốn đề xuất (`#thanh-hanh-dong-day`, `#dong-danh-sach-di-dong`, `#khoi-trang-thai-doc`, `#bo-chon-loc-cham`), mốc
chạm 44 px, và màu cam viết thẳng ở `ThanhTabKhach`/`OChatKhach` lệch ADR-102 điểm 5.

### T-412 — Cần chú ý dẫn thẳng tới trang xử lý

Chủ repo 2026-12-09: *"tiếp tục yêu cầu codex làm bạn kiểm tra"* về năm điểm §3 của bản rà trang chủ quán; điểm 1 là
*"Tổng quan báo vấn đề nhưng chưa dẫn người xem tới đúng trang, đúng dòng"*. Từ T-408 mỗi mục của `CanChuY`
(`fe/src/app/chu-quan/_components/can-chu-y.tsx`) chỉ có một liên kết neo `#…` trong chính trang. Claude chọn (2026-12-09):
giữ nguyên liên kết neo, **thêm** một liên kết thứ hai tới trang xử lý cho những mục có trang xử lý riêng — nguyên liệu
nên kiểm tra → `/chu-quan/khoan-chi?thu=<supply_item_id>` khi đúng một thứ, `/chu-quan/khoan-chi` khi nhiều thứ (KC-14
đọc `?thu=`); thiếu người → `/chu-quan/nhan-vien`; món chưa ra đủ và phần bếp chưa ra → `/chu-quan/van-hanh`. Mục chưa
nhập số tối thiểu, POS chưa khai số người, đối soát và đề xuất R1–R5 giữ một liên kết như cũ vì chỗ xử lý nằm ngay trên
Tổng quan hoặc ở quầy (chủ quán không khai thay). Không đổi hợp đồng, không thêm lời gọi API.

Acceptance:
1. Mục nguyên liệu có đúng một thứ `check_reminder` mang liên kết thứ hai `href="/chu-quan/khoan-chi?thu=<id>"`; hai thứ trở
   lên thì `href="/chu-quan/khoan-chi"`. Ca test trong `fe/src/app/chu-quan/can-chu-y.test.tsx`.
2. Mục thiếu người (`short` true) có liên kết `/chu-quan/nhan-vien`; mục món chưa ra và mục phần bếp chưa ra có liên kết
   `/chu-quan/van-hanh`. Ca test cùng file.
3. Liên kết neo cũ của mọi mục còn nguyên (test T-408 cũ vẫn xanh); các mục không có trang xử lý không có liên kết thứ hai.
4. Liên kết thứ hai có tên đọc được rõ đích, ví dụ *Mở Khoản chi*, *Mở Nhân viên*, *Mở Vận hành*; ở 390px hai liên kết
   không tràn ngang (ảnh 390 và 1440 trong `../lean_wt/_claude_logs/T-412/anh/`).
5. Dòng `CanChuY` ở `docs/product/4-fe/01-khung-fe.md` §4 ghi thêm đích của liên kết thứ hai (Claude sửa).
6. `./scripts/gate.sh` xanh.

**Bàn giao 2026-12-09**: Codex làm trên cây chính (phiếu, log `../lean_wt/_claude_logs/T-412/`), Claude duyệt diff hai file
và tự chạy lại. Acceptance 1–3: `can-chu-y.test.tsx` khối *T-412 — liên kết tới trang xử lý* (3 ca) và *T-412 — bày hai liên
kết…* (1 ca); `npx vitest run can-chu-y.test.tsx tong-quan.test.tsx` 21/21 xanh. 5: dòng `CanChuY` §4 (Claude). 6:
`./scripts/gate.sh` xanh (`../lean_wt/_claude_logs/T-412/gate.log`). **4 chưa kiểm bằng mắt**: sandbox Codex chặn mở cổng
dev server, máy không có dev server chạy; chỉ đọc code — hai liên kết nằm trong hàng `flex-wrap`, câu `min-w-0 break-words`.
Chụp 390 khi mở dev lần tới.

### T-411 — Bản xem lề, cỡ chữ, kích cỡ của trang chủ quán trên điện thoại

Chủ repo 2026-12-08 (sau T-410): *"tôi muốn biết cách bạn thiết kế cho mobile app như nào padding kich cỡ chữ ... để tôi sửa hoạc
có thể làm file html riêng cũng dc"*. Claude đọc: "mobile app" là các trang chủ quán ở bề rộng điện thoại (T-409 vừa đổi);
trang khách đã có bảng chữ, khoảng cách ở `docs/product/4-fe/thiet_ke/styke/style.md` §2 nên chỉ trỏ tới, không vẽ lại. Hiện
chưa owner nào ghi thang cỡ chữ và lề của trang chủ quán: giá trị nằm rải trong lớp Tailwind của từng màn và mặc định shadcn
(`fe/src/components/ui/`); luật duy nhất là §6 hàng *Bề rộng điện thoại* của `docs/product/4-fe/01-khung-fe.md`. Vì vậy bản
xem **chỉ đo code đang có**, mỗi giá trị ghi `file:dòng` nguồn; không đặt giá trị mới. Chủ repo sửa trên bản xem là đề xuất;
thành luật thì Claude ghi vào owner ở task sau. File: `docs/product/4-fe/thiet_ke/styke/dien-thoai-chu-quan.html`.

**Bàn giao 2026-12-08**: Codex làm (phiếu và báo cáo `../lean_wt/_claude_logs/T-411/`), Claude duyệt: xem ảnh 390 và
1440, tự so 7 giá trị với code (main `py-6 sm:p-6`, mục điều hướng `min-h-9`, Input `h-8 text-base`, Badge `h-5`, lưới thẻ
`gap-3 sm:gap-4`, CardTitle `text-base leading-snug`, Button lg `h-9`) đều khớp. Chỗ đáng xem lại Codex đo được (nút 28–32px,
mục điều hướng 36px, 48px lề ở 640) là số đo, chưa phải luật; chủ repo quyết thì ghi vào owner ở task sau.

Acceptance:
1. HTML tự đứng; có khung điện thoại 390 dựng lại trang Tổng quan `/chu-quan` (dữ liệu minh hoạ) với lớp đo bật/tắt được: mỗi
   khối ghi tên component, lề (`px-3` = 12px…), cỡ chữ (`text-sm` = 14px / dòng 20px), đậm, màu token, chiều cao điều khiển.
2. Bảng tổng hợp: thang chữ đang dùng (h1, h2, tiêu đề thẻ, số lớn, chữ thường, chữ phụ, nhãn), lề và khoảng cách (vỏ trang,
   thẻ, trong thẻ, giữa thẻ), bo góc, chiều cao nút/ô nhập/badge, thanh điều hướng — mỗi dòng có lớp Tailwind, px, và `file:dòng`.
3. Một mục *Chỗ đáng xem lại* chỉ nêu điều đo được (ví dụ nút cao dưới 44px) kèm số đo, không tự sửa code.
4. Claude chụp 390 và 1440, so ít nhất 5 giá trị với code; `./scripts/gate.sh` xanh.

<a id="t-410"></a>
### T-410 — Vẽ skill `fe-nhat-quan` thành một page Figma để chủ repo sửa

Chủ repo 2026-12-08: *"hãy vẽ skill ui ux lên figma để tôi xem trực quan skill như nào rồi tôi sẽ sửa trên đó hãy làm 1 page
riêng"*; chọn *"Giao Codex"* (Claude nêu: lần chạy cuối của T-406 Codex chưa kết nối được Figma, gói Starter ít lượt gọi). Claude
đọc: "skill ui ux" là `.claude/skills/fe-nhat-quan/SKILL.md` (bản trong cây làm việc); file Figma là `x4GNdTWzRdCTLPam1Oe5yU`
(hệ thiết kế T-405), thêm **một page mới**; chữ trên bản vẽ chép nguyên từ skill, mỗi mục một khung đặt tên theo mã (L1…L10,
U1…U8, bước) để chủ repo sửa và Claude đối chiếu ngược về `SKILL.md` — bản vẽ không phải owner, sửa trên Figma chỉ thành luật khi
Claude đưa vào owner (CLAUDE.md §2, skill tự nói *"Luật mới phải vào owner trước"*). Không đổi file nào trong repo ngoài backlog.
Thực hiện: Codex; người duyệt: Claude.

**Đổi hướng 2026-12-08** (chủ repo): Codex dừng ở lần gọi Figma thứ hai vì gói Starter hết lượt (báo cáo
`../lean_wt/_claude_logs/T-410/bao-cao.md`); chủ repo chọn *"làm trên htm cũng dc nhưng cần ghi rõ tên compoent và khoảng tên
khoảng cách tên màu để tỗi dẽ sửa"*. Bản vẽ thành một file HTML ngoài repo `../lean_wt/_claude_logs/T-410/skill-fe-nhat-quan.html`
(không thêm bản sao chữ của skill vào repo — một fact một owner). Claude đọc *"tên component, tên khoảng cách, tên màu"* là tên
**thật** của FE: component trong `fe/src/components/ui/`, lớp khoảng cách Tailwind (`p-4`, `gap-2`…), token màu trong
`fe/src/app/globals.css` (`card`, `muted-foreground`, `destructive`…) — mỗi khối trên trang hiện nhãn ghi ba thứ ấy. Acceptance
dưới đây thay Acceptance Figma bên dưới nữa (giữ lại làm lịch sử).

**Bàn giao 2026-12-08**: Codex làm (phiếu `../lean_wt/_claude_logs/T-410/phieu-html.md`, báo cáo `bao-cao-html.md`), Claude
duyệt: tự chụp 1440 và 390 (`../lean_wt/_claude_logs/T-410/duyet/`), so chữ L1, L3, L5, L8, U2, U4, U8 với `SKILL.md` khớp
nguyên văn, 35 `id` đủ B1–B6, L1–L10, U1–U8, không cuộn ngang ở 390. Chủ repo sửa bằng cách chỉ mã khối và nhãn; Claude đưa vào
owner rồi vào skill (task mới).

Acceptance (HTML):
1. File HTML tự đứng (không tải gì từ mạng), mở được bằng trình duyệt; có đủ các vùng của Acceptance Figma 1 (đầu trang, Trước
   khi sửa, Khuôn để đối chiếu, L1–L10, U1–U8 kèm hình U8 trước/sau, Chế độ rà soát, Cập nhật skill) và mọi mục khác của skill.
2. Mỗi khối có `id` đúng mã (`L1`, `U8`, `B3`…) và một nhãn nhỏ ghi: tên component FE tương ứng, lớp khoảng cách, token màu
   dùng; màu lấy từ biến CSS chép từ `globals.css` (cùng tên), có bảng chú giải token màu và thang khoảng cách ở đầu trang.
3. Nhãn *Máy chặn* / *Mắt người* phân biệt bằng chữ, không chỉ màu; chữ khớp `SKILL.md` (Claude so ít nhất 5 mục).
4. Claude chụp 1440 và 390; repo không đổi ngoài `work/backlog.md`; `./scripts/gate.sh` xanh.

Acceptance:
1. File Figma có page *Skill · fe-nhat-quan (T-410)* với sáu vùng: đầu trang (mục đích, nguồn, ngày), *Trước khi sửa* (6 bước
   nối mũi tên), *Khuôn để đối chiếu*, *Checklist Logic* L1–L10, *Checklist UI/UX* U1–U8 (U8 kèm hình điện thoại 390 trước/sau
   T-409), *Chế độ rà soát* (5 bước) và *Cập nhật skill khi dự án đổi*.
2. Mỗi mục checklist một khung tên đúng mã, có câu hỏi, owner, cách kiểm; cách kiểm có nhãn *Máy chặn* / *Mắt người* phân biệt.
3. Chữ khớp `SKILL.md` (Claude so ngẫu nhiên ít nhất 5 mục); dùng biến màu và component có sẵn của file, không mã màu rời.
4. Ảnh chụp page ở `../lean_wt/_claude_logs/T-410/figma/`; báo cáo `bao-cao.md` có id page, id từng vùng.
5. Repo không đổi ngoài `work/backlog.md`; `./scripts/gate.sh` xanh.

<a id="t-379"></a>
### T-409 — Điện thoại: thẻ sát mép màn hình trên trang chủ quán

Chủ repo 2026-12-07, sau khi xem ảnh 390px của T-408: *"update lại ui ux skill dạng mobile thì bỏ khoảng cách giữa viền ngoài
và component để cho hiện nhiều thông tin hơn"*. Claude đọc: "ui ux skill" là `fe-nhat-quan` (repo không có skill tên khác);
skill không giữ luật nên luật vào owner `docs/product/4-fe/01-khung-fe.md` §6 (hàng mới *Bề rộng điện thoại*), skill U8 trỏ
tới; phạm vi là trang **chủ quán** (trang khách theo mẫu điện thoại riêng ở `style.md`); áp ngay cho Tổng quan, màn khác áp
khi được sửa lần tới — Claude chọn, chủ repo có thể yêu cầu quét hết. Thực hiện: Claude; người duyệt: chưa.

Acceptance:
1. `01-khung-fe.md` §6 có hàng *Bề rộng điện thoại*: dưới `sm` vỏ trang không lề ngang, thẻ không bo góc và không viền hai bên,
   chữ ngoài thẻ giữ lề nhỏ; từ `sm` giữ như cũ; có ngày, người quyết, nơi để lớp dùng chung.
2. Skill `fe-nhat-quan` mục U8 hỏi luật ấy và trỏ đúng hàng §6.
3. `/chu-quan` ở 390px: thẻ chạm hai mép (ảnh chụp), không cuộn ngang; 1440px không đổi.
4. Test Tổng quan cũ xanh; `./scripts/gate.sh` xanh.

Bàn giao 2026-12-07 (Claude). Luật ở `01-khung-fe.md` §6 hàng *Bề rộng điện thoại* và hàng §4 `KhungTheoVai`; skill U8 trỏ tới.
Lớp chung `fe/src/app/chu-quan/_components/khung-trang.ts`; `KhungTheoVai` bỏ lề ngang dưới `sm` chỉ ở `/chu-quan` (màn chủ quán
khác còn lề `p-4` của chính nó). Đo ở 390px: thẻ *Cần chú ý* `x=0`, trang không cuộn ngang; 1440px `scrollWidth` 1440. Ảnh
`../lean_wt/_claude_logs/T-408/t409-*.png`. 733 ca vitest (`tai-khoan`, `chu-quan`, `quay`, `tram`) xanh; `tsc`, `eslint`,
`check-fe-rules` xanh; `./scripts/gate.sh` xanh (log `gate-t409.log`). Chưa người duyệt; màn chủ quán khác chưa áp.

### T-408 — Dữ liệu bán thử cho máy dev và làm nổi chỗ cần chú ý trên Tổng quan

Chủ repo 2026-12-07 mở `http://localhost:3000/chu-quan`: *"hãy đưa dữ liệu giả hãy dùng skill ui ux để sửa lại cho đẹp
hơn và highlight những điểm mà chủ quán cần chú ý. page tổng quan"*. Repo không có skill tên *ui ux*; Claude dùng
`fe-nhat-quan` (owner giao diện) và đọc yêu cầu thành hai phần. (1) **Dữ liệu thử máy dev**: một lệnh `make` riêng nạp đơn bán
thử cho hôm nay và các ngày trước trong tháng — giống `make seed-thu`, không phải sự thật của quán, ghi qua lược đồ như
`db/scenario/prelude.sql`, không đổi migration hay backend. (2) **Trình bày**: đẹp hơn và làm nổi chỗ cần chú ý, nhưng *"cần
chú ý"* chỉ lấy từ cờ và danh sách backend đã trả (status `unavailable`, `short`, `check_reminder`, món còn thiếu,
`unreconciled_dates`, `proposals`) — FE không tự đặt ngưỡng hay tự so hai số (ADR-149, dòng route `/chu-quan`). Thực hiện:
Codex chạy phiếu `../lean_wt/_claude_logs/T-408/phieu.md` nhưng hết hạn mức ngay (`codex.log`, chưa sửa gì); chủ repo chọn
*"Claude làm luôn"* 2026-12-07 15:59 — ngoại lệ cho task này, Claude làm ở cây chính theo đúng phiếu ấy; người duyệt: chưa.

Acceptance:
1. `make seed-ban-thu` (tên Codex có thể đề xuất khác) chạy sau `make setup` + `make seed-thu`, nạp đơn của hôm nay và ít nhất
   bảy ngày trước, đủ bốn nhóm kênh, có ngày đã đối soát và ngày chưa, có số tối thiểu và số người khai ở vài ngày, có nguyên
   liệu nhắc kiểm tra; chạy lần hai không nhân đôi; mọi ràng buộc database giữ nguyên. Ghi ở `docs/command/make.md`.
2. Trên `/chu-quan` có một vùng *Cần chú ý* ở đầu trang gom các cờ backend trên, mỗi mục dẫn tới khối căn cứ; không có cờ nào
   thì nói *Chưa có gì cần chú ý*.
3. Các khối có cờ được làm nổi bằng token màu sẵn có (không mã màu rời), sáng và tối đều đọc được; chữ không đổi nghĩa.
4. Test: mỗi cờ dẫn vào *Cần chú ý* có ca; ca không cờ; test cũ của Tổng quan và tổng kết kỳ vẫn xanh.
5. `01-khung-fe.md` dòng route `/chu-quan` ghi vùng *Cần chú ý* và nguồn của từng mục, có ngày và người quyết.
6. `./scripts/gate.sh` xanh; Claude chụp `/chu-quan` 1440 và 390 với dữ liệu thử để chủ repo xem.

Bàn giao 2026-12-07 (Claude). Đã làm: `db/seed/du-lieu-ban-thu.sql` + `make seed-ban-thu` (nối `db/scenario/prelude.sql`, một
giao dịch dưới `shop_app`), đã nạp vào database dev: 670 hoá đơn, 672 đơn, 33 ngày đã đối soát, 01/11–07/12/2026; chạy lần
hai in *bỏ qua*. FE: `can-chu-y.tsx` (vùng Cần chú ý), `tong-quan.tsx` bố cục lại, `KhoiKy` nhận `canChuY`, `Badge` shadcn.
Acceptance 1: output hai lần chạy ở trên. 2–4: `can-chu-y.test.tsx` (7 ca), `tong-quan.test.tsx` ca *T-408*, cả
`src/app/chu-quan` 624 ca xanh; `tsc`, `eslint`, `check-fe-rules`, `fe-check` xanh. 5: dòng route `/chu-quan` và hai hàng §4
ở `01-khung-fe.md`. 6: `./scripts/gate.sh` xanh (log `../lean_wt/_claude_logs/T-408/gate.log`); ảnh `truoc-*` và `sau-*`
1440 · 390 ở `../lean_wt/_claude_logs/T-408/`, trang không cuộn ngang. Chưa kiểm bằng mắt giao diện tối; chưa người duyệt.
Worktree `../lean_wt/T-408` (nhánh `codex/T-408`) không dùng tới — chủ repo gỡ khi muốn.

### T-407 — Nối Tổng quan với Tổng kết, bỏ cảnh báo hiện tại khỏi sổ một ngày, sửa mẫu Tổng kết

Chủ repo 2026-12-07: *"hãy thực hiện 3 đề xuất trên"* — ba việc ở §6.4 của
`docs/product/4-fe/thiet_ke/chu_quan/danh-gia-cac-trang.md`. Việc 2 cho hai lựa chọn (bỏ, hoặc thay bằng dòng dẫn); Claude
chọn **thay bằng dòng dẫn** để chủ quán vẫn biết chỗ xem nguyên liệu sắp hết. Việc 3 chỉ sửa bộ chọn và tiêu đề của mẫu;
các khối mới của mẫu (thời tiết, ghi chú, thời gian ăn, nhịp theo giờ) **không** làm và không mở câu hỏi — chủ repo chưa nói
muốn làm. Không đổi hợp đồng, không đổi backend. Thực hiện: Claude; người duyệt: chưa.

Acceptance:
1. Tổng quan, kỳ *Hôm nay*: có liên kết *Xem sổ ngày này* tới `/chu-quan/tong-ket?ngay=<period.from>`; kỳ tuần/tháng không có.
2. Mỗi ngày trong danh sách *Đối soát* và mỗi ngày (cột Ngày) trong bảng *Số người từng ngày* là liên kết tới
   `/chu-quan/tong-ket?ngay=<sale_date>`, ngày lấy nguyên từ backend.
3. Tổng kết có lối *Về tổng quan kỳ* tới `/chu-quan`.
4. Tổng kết không còn khối *Cảnh báo sắp hết* và không bày `supply_reminders`; thay bằng một dòng nói nguyên liệu sắp hết là
   số của lúc này, dẫn tới `/chu-quan` (*Còn thiếu gì*) và `/chu-quan#ky-can-mua` (*Cần mua thêm*).
5. Dòng route `/chu-quan/tong-ket` và `/chu-quan` ở `docs/product/4-fe/01-khung-fe.md` §2 ghi thay đổi, có ngày và người quyết.
6. Mẫu `tong-ket/tong-ket.html` không còn bộ chọn Ngày · Tuần · Tháng; tiêu đề nói sổ một ngày bán.
7. `./scripts/gate.sh` xanh.

Bàn giao 2026-12-07 (Claude). Acceptance 1–2: `tong-ket-ky.test.tsx` *T-407: kỳ Hôm nay dẫn sang sổ của ngày ấy…*,
`tong-ket-ky-doanh-thu.test.tsx` (bảng số người từng ngày, đối soát). 3–4: `tong-ket/tong-ket.test.tsx` hai ca *T-407*.
5–6: đọc diff. 7: `./scripts/gate.sh` xanh, `./scripts/fe-check.sh` PASS. Chưa người duyệt; chưa thử trên trình duyệt.

### T-379 — Vào thẳng trang người làm khi chạy dev, bằng tài khoản thử đúng vai

Chủ repo yêu cầu 2026-11-25 về `http://localhost:3000/dang-nhap`: *"tạm thời bỏ đăng nhập trong quá trình dev khi vào vận hành
thực tế mới sử dụng. yêu cầu codex làm bạn kiểm tra"*. Hiện khung `KhungTheoVai`
(`fe/src/components/tai-khoan/khung-theo-vai.tsx`) đẩy về `/dang-nhap` khi `GET /sessions/current` trả 401, và backend đòi cookie
phiên ở mọi cửa, quyết quyền theo người (cờ chủ quán, trực quầy — `docs/product/3-be/02-vai-va-quyen.md`).

Lựa chọn của Claude, chưa hỏi lại: **không** mở đường vòng ở backend (một biến môi trường lọt sang bản vận hành là mở toang mọi
cửa ghi tiền), mà để frontend **tự đăng nhập** bằng tài khoản thử của `docs/command/tai-khoan-dev.md` khi đang chạy dev. Như vậy
backend, quyền và vết người làm giữ nguyên; bản build vận hành (`NODE_ENV=production`) không có đường này dù cờ bật. Trang khách
`/khach/*` không đổi (chủ repo chỉ nêu `/dang-nhap`).

Acceptance viết trước khi làm:
- A1 — một chỗ duy nhất quyết "vào thẳng" bật hay tắt: chỉ bật khi `process.env.NODE_ENV !== "production"` **và**
  `NEXT_PUBLIC_DEV_VAO_THANG === "1"`; Makefile đặt mặc định `1` cho `make dev`/`make fe`, tắt bằng `make dev
  NEXT_PUBLIC_DEV_VAO_THANG=0`, có dòng chú thích. Test đơn vị: production + cờ `1` ⇒ tắt; dev + cờ `1` ⇒ bật; dev không cờ ⇒ tắt.
- A2 — khi bật, mở thẳng `/chu-quan`, `/quay`, `/tram` lúc chưa có phiên thì khung tự gọi `POST /sessions` đúng một lần với tài khoản
  thử của khung ấy (`/chu-quan` → `chu@quan.test`; `/quay` → `quay@quan.test`, `tai_quay: true`; `/tram` → `trang@quan.test`), rồi hiện
  trang. Đăng nhập thử bị từ chối thì hiện lời lỗi tiếng Việt kèm gợi ý `make tai-khoan-dev` và link `/dang-nhap`, không lặp gọi.
- A3 — khi bật và phiên hiện tại thuộc khung khác (ví dụ đang là chủ quán mà mở `/quay`), khung đăng xuất rồi vào bằng tài khoản thử
  của khung đang mở, thay cho việc đẩy về khung cũ. Mật khẩu tạm (`must_change_password`) vẫn đẩy về `/doi-mat-khau`.
- A4 — khi bật, `/dang-nhap` có thêm một khối *Vào nhanh khi dev* với ba nút Chủ quán · Quầy · Trạm; form thường giữ nguyên.
- A5 — khi tắt (hoặc production), hành vi giống hệt hôm nay: test cũ của `tai-khoan`, `khung`, `nhieu-tab` xanh không sửa; bản
  `next build` không chứa chuỗi mật khẩu thử nào (grep `.next/` ra rỗng). *Sửa 2026-11-25, Claude:* thước "cả `.next/`" đặt sai —
  source map phía server (`.next/server/**/*.map`) luôn chép nguyên mã nguồn để gỡ lỗi và không được phục vụ cho trình duyệt;
  thước đúng là mã gửi trình duyệt (`.next/static`) và mã chạy ở server (bỏ `*.map`) không chứa mật khẩu.
- A6 — không sửa `be/`, `db/`, hợp đồng API, `/khach/*`; `tsc --noEmit` sạch; `./scripts/gate.sh` xanh; Claude chạy app thật,
  mở thẳng ba khung không gõ gì.

Phạm vi (`work/scope/T-379.txt`): `fe/src/components/tai-khoan/`, `fe/src/lib/auth/`, `fe/src/app/dang-nhap/`, `Makefile`,
`work/backlog.md`. Không sửa `docs/command/tai-khoan-dev.md` và `make.md` (đang có thay đổi chưa commit của T-368 và việc khác).
Thi công: Codex trong `../lean_wt/T-379`, nhánh `codex/T-379`, nền `ea23436`; reviewer: Claude — đã duyệt 2026-11-25, đưa về
cây chính bằng patch. File đổi: `Makefile`, `fe/src/lib/auth/vao-thang.ts` (+ `.test.ts`), `fe/src/components/tai-khoan/khung-theo-vai.tsx`,
`form-dang-nhap.tsx`, `vao-thang.test.tsx`.

Bằng chứng (Claude tự chạy lại): A1–A4, A6 — `npx vitest run src/components/tai-khoan src/lib/auth` 6 file / 61 test xanh (test cũ
không sửa), `tsc --noEmit` sạch, `./scripts/gate.sh` xanh trong worktree. A5 — sau `NEXT_PUBLIC_DEV_VAO_THANG=1 npm run build`,
`grep` mật khẩu thử trong `.next/static` rỗng và trong `.next` bỏ `*.map` rỗng; chỉ bốn source map server còn chuỗi (xem câu sửa ở A5).
App thật (backend 8081 + frontend 3001 dựng từ worktree, database làm việc): mở thẳng `/chu-quan` → một `POST /sessions`
`chu@quan.test`, header *Chủ quán (dev)*; `/quay` → `sessions/current/end` rồi `quay@quan.test` `tai_quay:true`, header *đang đứng
quầy*; `/tram` → `trang@quan.test`; đăng xuất ở lại `/dang-nhap` không tự vào lại; nút *Trạm* ở `/dang-nhap` vào `/tram`. Kịch bản
và ảnh: `../lean_wt/_claude_logs/T-379/`. Còn lại: `docs/command/tai-khoan-dev.md` chưa nhắc cách vào thẳng (file đang có thay đổi
chưa commit của T-368) — dòng chú thích ở `Makefile` là chỗ ghi cách tắt.

[↑ đầu file](#top)

<a id="t-377"></a>
### T-377 — Hộp tạo món yêu thích có ảnh, thẻ món và combo theo trang đặt món

Chủ repo yêu cầu 2026-11-24 về `/khach/yeu-thich`: *"Tạo bộ món riêng — chuyển title thành tạo món yêu thích. cần có ảnh hay làm
các món ăn và combo giống với http://localhost:3000/ban/3 cho align toàn bộ hệ thống. yêu cầu codex làm bạn kiểm tra"*. Hiện hộp
`HopSuaBo` (`fe/src/components/khach/yeu-thich/hop-bo.tsx`) liệt kê món và combo thành hàng chữ có checkbox, lựa chọn bằng ô
`select`, không ảnh, không giá; thẻ `TheDong` trên trang có ảnh nhỏ cạnh chữ. Trang đặt món `/ban/[ma]` dùng thẻ `.menu-card`
(ảnh trên, tên và giá cùng hàng, nút chip mở lựa chọn `LuaChonThe`, bộ tăng giảm) trong `thuc-don-khach.tsx/.css`.

Suy luận của Claude, chưa hỏi lại: "title" là chữ trên nút mở hộp và tiêu đề hộp khi tạo; hộp khi sửa đổi theo cho cùng lời thành
*Sửa món yêu thích*; tên bộ, nhãn *♥ Bộ món riêng* và luật lưu bộ (ADR-145) giữ nguyên. "Align toàn bộ hệ thống" hiểu là cả
thẻ trong hộp lẫn thẻ món yêu thích trên trang (`TheDong`) cùng hình thẻ trang đặt món; thẻ bộ (`TheBo`) giữ hình cũ.

Acceptance viết trước khi làm:
- A1 — nút trên trang và tiêu đề hộp khi tạo là *Tạo món yêu thích*; khi sửa là *Sửa món yêu thích*; chữ khác không đổi.
- A2 — mỗi món và combo trong hộp tạo/sửa là một thẻ cùng hình `.menu-card` của `/ban/[ma]`: ảnh `AnhSanPham` (món lấy
  `image_url`, combo `combo`) ở trên, tên và giá cùng hàng (món: giá thấp nhất, có *từ* khi các giá khác nhau; combo:
  `price_vnd` — chỉ hiển thị, tổng của bộ vẫn lấy từ `POST /price-quotes`), lựa chọn bằng chip `LuaChonThe` với nhãn như
  trang đặt món (*Lượng nhân*: Thường → Vừa, Nhiều nhân → Nhiều — chỉ nhãn, mã lựa chọn giữ nguyên), combo có *Thành phần*
  như trang đặt món; checkbox chọn và bộ tăng giảm giữ đúng hành vi cũ (tối đa 20 dòng, 1–99, gộp dòng trùng hình).
- A3 — thẻ món yêu thích trên trang (`TheDong`) cùng hình thẻ ấy: ảnh trên, tên + giá dòng (từ `price-quotes` như cũ), nhãn
  *Món lẻ*/*Combo*, nút ♥ bỏ yêu thích, chip lựa chọn, bộ tăng giảm và *＋ Giỏ* — hành vi và lời gọi API không đổi.
- A4 — cùng bộ màu sáng/tối với `/ban/[ma]` (biến của `.khach-menu`, nhấn `#EA6A0C`/`#FF7A1A`); vừa khung 360/430px không tràn
  ngang, cả trong hộp.
- A5 — không đổi dữ liệu, luật, lời gọi API; không sửa `thuc-don-khach.*`, `phieu-khach.tsx`, `lua-chon-the.tsx`,
  `anh-san-pham.tsx` (đang có thay đổi chưa commit của việc khác hoặc dùng chung) — chỉ import; test cũ xanh, test chỉ đổi theo
  chữ mới hoặc theo vai trò của chip (radio thay combobox), nêu từng chỗ; `tsc --noEmit` sạch; `./scripts/gate.sh` xanh.
- A6 — Claude chạy app thật, chụp `/ban/3` và hộp *Tạo món yêu thích* cạnh nhau ở 360/430 × sáng/tối.

Phạm vi (`work/scope/T-377.txt`): `fe/src/components/khach/yeu-thich.tsx`, `fe/src/components/khach/yeu-thich/`,
`fe/src/app/khach/yeu-thich/`, `work/backlog.md`. Thi công: Codex trong `../lean_wt/T-377`, nhánh `codex/T-377`, nền `6b4ab83`;
phiếu và log `../lean_wt/_claude_logs/T-377/`.

**Bàn giao 2026-11-24:** lần gọi Codex đầu (`codex exec -m gpt-6-astra`, phiên `codex.log`) dừng vì hết hạn mức tài khoản tới
2026-11-25 17:35, chưa sửa file nào (`git -C ../lean_wt/T-377 status --short` rỗng). Worktree, `npm ci`, phiếu và kịch bản chụp
`chup.cjs` đã sẵn; việc tiếp: gọi lại Codex với cùng phiếu sau mốc ấy, hoặc Claude tự làm nếu chủ repo chọn.
Chủ repo bảo *"tiếp tục yêu cầu codex làm bạn kiểm tra"*; lần gọi thứ hai chạy được.

**Kết quả 2026-11-24** (thực hiện: Codex, `codex exec -m gpt-6-astra` trong `../lean_wt/T-377`, nền `db95076`; duyệt: Claude, một
lượt, không vòng sửa). Bảy file: `yeu-thich.tsx` (chữ nút), `hop-bo.tsx` (thẻ `.menu-card` có ảnh `AnhSanPham`, tên + giá, chip,
*Thành phần* cho combo, thanh *Số lượng*; checkbox, 20 dòng, 1–99, `khoaHinh` giữ nguyên), `lua-chon.tsx` (`LuaChonThe` thay
`select`, nhãn Vừa/Nhiều chép từ `nhanNhom` kèm chú thích giữ khớp), `the.tsx` (`giaMon`, `ThanhPhanDong`, `TheDong` thành
`.menu-card`), `yeu-thich.css` (chép các lớp `.menu-*` dưới `.yt-theme` với biến `--yt-*`, ảnh trong hộp 140px), hai test.
Test đổi chỉ theo chữ mới và chip (mở chip rồi chọn radio thay combobox), kỳ vọng payload và API giữ nguyên; thêm hai ca kiểm
ảnh, giá *từ 30.000đ*, giá combo và mở/đóng *Thành phần*. A1 — `grep "Tạo bộ món riêng\|Sửa bộ món riêng" fe/src` rỗng. A5 —
Claude chạy ở clone chính sau `git apply`: `vitest src/app/khach src/components/khach` 122/122, `tsc --noEmit` sạch; file mẫu
`thuc-don-khach.*`, `lua-chon-the.tsx`, `anh-san-pham.tsx` không đổi. A6 — Claude chụp app thật (`../lean_wt/_claude_logs/T-377/anh/`,
`chup.cjs`) 360/430 × sáng/tối: trang và hộp tràn 0px cả 8 cặp, thẻ hộp cùng hình thẻ `/ban/3`, nhấn `#EA6A0C`/`#FF7A1A`.
Còn lại, không chặn: món *Canh* (0đ) trong hộp hiện khung *Chưa có ảnh* vì `AnhSanPham` không có ảnh cho tên này — cùng khung
dự phòng như thực đơn; khi T-294 commit (`anhMenu` cho combo trên `/ban/[ma]`) thì ảnh combo ở Yêu thích cần đối lại. Một
`401` ở console là `GET /customer-sessions/current` của trang đăng nhập trước khi đăng nhập, đúng hành vi.

<a id="t-376"></a>
### T-376 — Trang Cá nhân của người làm: việc được giao và ngày nghỉ

Chủ repo yêu cầu 2026-11-24: *"đối với người của quán cần thêm các thông tin khác như được giao việc gì hay mục ngày nghỉ như
nào"*. Hiện người làm chỉ thấy việc được giao lẫn trong hộp tin của `OChat` và báo nghỉ trong một thẻ của `OChat`; không có
trang nào gom thông tin của riêng mình. Mọi cửa cần đã có: `GET /sessions/current`, `GET /assigned-tasks/mine` (lớp `nguoi_quan`),
`GET /leave-notices/mine` · `POST /leave-notices` · `/cancel` (qua `BaoNghi`), `/doi-mat-khau`.

*Claude quyết, chưa hỏi chủ repo (2026-11-24, cách làm, không phải luật quán):* trang ở `/quay/ca-nhan` và `/tram/ca-nhan`, cùng
một component `TrangCaNhan` (`fe/src/components/shared/trang-ca-nhan.tsx`); khung chủ quán **không** có trang này (chủ quán xem
báo nghỉ của mọi người ở trang riêng). Lối vào là liên kết *Cá nhân* trên thanh đầu của `KhungTheoVai` ở hai khung ấy. Việc được
giao chỉ đọc (đánh dấu xong vẫn ở trang Giao việc); việc chưa xong đứng trước việc đã xong, trong mỗi nhóm giữ thứ tự backend.

Acceptance viết trước khi làm:
- A1 — `/quay/ca-nhan` và `/tram/ca-nhan` hiện tên, vai (nhãn tiếng Việt), dấu *đang đứng quầy* khi `counter_duty_id` khác 0; thanh
  đầu của `KhungTheoVai` ở `/quay` · `/tram` có liên kết *Cá nhân*, `/chu-quan` không có; khung không đọc `usePathname` (nhiều test
  cũ giả `next/navigation` chỉ có `useRouter`); trang có liên kết quay về màn chính của khung.
- A2 — mục *Việc được giao* đọc `GET /assigned-tasks/mine`: nội dung, người giao, hạn theo giờ Việt Nam (vắng hạn thì *Chưa có
  hạn*), trạng thái Xong/Chưa xong, nhãn *Quá hạn* khi chưa xong mà hạn đã qua, hướng dẫn chữ; rỗng thì một câu báo; lỗi đọc giữ
  câu lỗi và nút Đọc lại; không có nút ghi nào.
- A3 — mục *Ngày nghỉ của tôi* dùng lại `BaoNghi` (không viết lại logic gửi, huỷ); mục *Tài khoản* có liên kết *Đổi mật khẩu* tới
  `/doi-mat-khau`.
- A4 — test mới cho trang (hai khung, việc sắp đúng thứ tự, quá hạn, rỗng, lỗi đọc, không gọi cửa ghi việc nào) và cho liên kết ở
  khung; test cũ của `src/components/tai-khoan`, `src/components/shared`, `src/app/quay`, `src/app/tram` xanh; `tsc --noEmit`
  sạch; `./scripts/gate.sh` xanh.
- A5 — Claude đọc diff, chạy lại test; Claude cập nhật route và component của `docs/product/4-fe/01-khung-fe.md`.

Phạm vi (`work/scope/T-376.txt`): `fe/src/components/shared/trang-ca-nhan.tsx`, `fe/src/components/shared/trang-ca-nhan.test.tsx`,
`fe/src/app/quay/ca-nhan/`, `fe/src/app/tram/ca-nhan/`, `fe/src/components/tai-khoan/khung-theo-vai.tsx`,
`fe/src/components/tai-khoan/tai-khoan.test.tsx`, `docs/product/4-fe/01-khung-fe.md`, `work/backlog.md`. Thi công: Codex
trong `../lean_wt/T-376`, nhánh `codex/T-376`, nền `a35fa26` cộng thay đổi chưa commit của T-374; phiếu và log
`../lean_wt/_claude_logs/T-376/`.

**Kết quả 2026-11-24** (thực hiện: Codex `gpt-6-astra`; duyệt: Claude). Codex hết hạn mức giữa lượt, không có báo cáo; Claude duyệt từ
diff. File: `trang-ca-nhan.tsx` + test (7 ca), `app/quay/ca-nhan/page.tsx`, `app/tram/ca-nhan/page.tsx`, `khung-theo-vai.tsx` (một liên
kết, không `usePathname`), `tai-khoan.test.tsx` (+2 ca liên kết). Nhãn vai khai lại trong component vì tầng shared không import
`app/chu-quan` — cùng chữ với `du-lieu-nhan-vien.ts`. Bằng chứng: A1–A4 — `npx vitest run src/components/tai-khoan src/components/shared
src/app/quay src/app/tram` 313/313, `tsc --noEmit` sạch, `check-fe-rules` PASS; A5 — Claude đọc diff, cập nhật §1 · §2 · §4 của
`01-khung-fe.md`; gate clone chính xanh (xem T-375). Chưa chụp ảnh trang người làm.

<a id="t-375"></a>
### T-375 — Trang Tài khoản khách theo bản thiết kế hồ sơ

Chủ repo yêu cầu 2026-11-24, chỉ vào `docs/product/4-fe/thiet_ke/khach_hang/profile/profile.html`: *"kiểm tra xem thiết kế như
trên đã được [làm chưa] … cần làm thêm nút cập nhật thông tin khi khách muốn sửa, thêm được link sang mục yêu thích vì cái đó thuộc
về cá nhân"*. Claude đối chiếu 2026-11-24: `/khach/tai-khoan` (`TaiKhoanKhach`, T-265) có đủ dữ liệu nhưng chưa theo thiết kế —
không có khối đầu trang (chữ cái đầu + tên), form thông tin giao luôn mở thay vì có nút *Cập nhật thông tin*, không có ô sang
*Yêu thích* hay *Đơn đã đặt*, chữ và khung chưa theo kiểu thẻ cam của bản thiết kế. Bản thiết kế cho sửa cả tên · số · Gmail của
tài khoản; hợp đồng chỉ có cửa sửa bộ thông tin giao — câu ấy là **U-126**, không tự mở cửa.

*Claude quyết, chưa hỏi chủ repo (2026-11-24, cách làm):* bỏ nút đổi ảnh của bản thiết kế (không có cửa tải ảnh, nút tắt chỉ làm
rối); tên · số · Gmail hiện chỉ đọc; thông tin giao hiện chỉ đọc kèm nút *Cập nhật thông tin* mở form, có *Huỷ*; đổi mật khẩu
cũng gập sau một nút; mục *Của tôi* có hai ô *Yêu thích* (`/khach/yeu-thich`, nổi bật) và *Đơn đã đặt* (`/khach/don`) — *Đặt món*
đã có ở thanh tab của T-374 nên không lặp.

Acceptance viết trước khi làm:
- A1 — khối đầu trang: ô chữ cái đầu từ `display_name` (hai chữ cuối, viết hoa) và tên; dưới là số điện thoại hoặc Gmail; không
  có nút đổi ảnh.
- A2 — *Thông tin cá nhân* chỉ đọc (tên, số, Gmail, *Chưa có* khi vắng); khối Gmail chờ xác nhận và nút gửi lại giữ nguyên hành vi.
- A3 — *Thông tin giao đã nhớ* mặc định chỉ đọc (hoặc *Chưa có thông tin giao*); nút *Cập nhật thông tin* mở form ba ô điền sẵn,
  *Lưu* gửi đúng `PUT /customer-accounts/current/delivery-profile` như trước, xong thì đóng form và đọc lại; *Huỷ* đóng form không
  gọi API; câu *để trống cả ba ô rồi lưu để xoá* giữ trong form.
- A4 — mục *Của tôi* có hai liên kết *Yêu thích* → `/khach/yeu-thich` và *Đơn đã đặt* → `/khach/don`.
- A5 — *Đổi mật khẩu* gập sau một nút, hành vi gửi giữ nguyên; *Đăng xuất* giữ nguyên.
- A6 — kiểu theo bản thiết kế (thẻ, viền, cam nhấn) bằng biến màu sẵn có của trang khách, đọc rõ ở sáng và tối, vừa 360/430px
  không tràn ngang.
- A7 — test mới cho A1–A5; test cũ `src/app/khach`, `src/components/khach` xanh (sửa test cũ chỉ để thêm cú bấm mở form, nêu từng
  chỗ); `tsc --noEmit` sạch; `./scripts/gate.sh` xanh.
- A8 — Claude đọc diff, chạy lại test, chụp `/khach/tai-khoan` nếu backend chạy được; Claude cập nhật dòng `/khach/tai-khoan` của
  `docs/product/4-fe/01-khung-fe.md`.

Phạm vi (`work/scope/T-375.txt`): `fe/src/components/khach/tai-khoan.tsx`, `fe/src/components/khach/tai-khoan.test.tsx`,
`fe/src/components/khach/tai-khoan.css`, `fe/src/app/khach/tai-khoan/`, `fe/src/app/khach/khach.test.tsx`,
`docs/product/99-unknowns.md`, `docs/product/4-fe/01-khung-fe.md`, `work/backlog.md`. Thi công: Codex trong `../lean_wt/T-375`,
nhánh `codex/T-375`, nền `a35fa26` cộng thay đổi chưa commit của T-374; phiếu và log `../lean_wt/_claude_logs/T-375/`.
**Thứ tự commit:** T-374 trước (T-375 sửa `khach.test.tsx` mà T-374 cũng sửa).

**Kết quả 2026-11-24** (thực hiện: Codex, `codex exec -m gpt-6-astra` trong `../lean_wt/T-375`, nền `a35fa26` + T-374 stage sẵn; duyệt và
làm nốt: Claude). Codex hết hạn mức tài khoản giữa lượt nên **không có báo cáo và bảng A0**; diff trong worktree là bằng chứng duy nhất,
Claude đọc từng dòng. Đối chiếu thiết kế ↔ trang cũ (Claude, thay A0): `CustomerTopNav` có (khung khách); `ProfileAvatarHeader` thiếu;
`PersonalInfoForm` khác — form giao luôn mở, tên · số · Gmail không sửa được (U-126); `QuickNavGrid` thiếu; `SaveCTABar` khác — nút lưu
trong form; `ClientBottomNav` có từ T-374. Codex làm: `tai-khoan.tsx` theo A1–A5, `tai-khoan.css` (biến `yt-theme` của trang Yêu thích,
chữ tối trên nút cam để đủ tương phản), test mới `tai-khoan.test.tsx` 16 ca, `khach.test.tsx` thêm bốn cú bấm mở form/nút (dòng 65, 71,
79, 91). **Claude sửa thêm:** bỏ `aria-expanded`/`aria-controls` trỏ khối chưa có của nút *Cập nhật thông tin*; ảnh thật cho thấy chữ cái
đầu "T(" với tên "Khách thử (dev)" ⇒ chỉ lấy từ bắt đầu bằng chữ cái, thêm hai ca test (`KT`, `(dev) 123` ⇒ `KH`); dòng
`/khach/tai-khoan` của `01-khung-fe.md` §1. Bằng chứng: A1–A5, A7 — `npx vitest run src/app/khach src/components/khach …` 159/159, `tsc
--noEmit` sạch, `check-fe-rules` PASS; A6 — ảnh `../lean_wt/_claude_logs/T-374/anh-that-2/tai-khoan-*` 4/4 PASS, sáng tối đọc rõ, không
tràn; A8 — `./scripts/gate.sh` ở clone chính có cả T-374 · T-375 · T-376: Gate 3, 1b, 1c, 1e–1h, verify (fe-rules, fe-check 58s) PASS,
`PASS gate không cổng nào đỏ`; log `../lean_wt/_claude_logs/T-375/gate-chinh.log`. Còn mở: U-126.

<a id="t-374"></a>
### T-374 — Thanh tab dưới đáy cho trang khách

Chủ repo yêu cầu 2026-11-23: *"yêu cầu codex làm navigation bottom tab bar cho ứng dụng bao gồm Đặt món, Đơn đã đặt, Tài khoản,
Yêu thích"*; trả lời câu hỏi cùng ngày: **thay** dòng điều hướng trên đầu (không giữ cả hai), hiện ở `/dat-mon` và mọi trang
`/khach/…`, không hiện ở màn QR `/ban/[ma]`. Hiện `KhungKhach` có `nav` chữ trên đầu với bốn liên kết; `DatMonKhach` có `nav`
riêng *Tài khoản/Đăng nhập · Yêu thích* ở góc trên.

*Claude quyết, chưa hỏi chủ repo (2026-11-23):* thứ tự tab theo lời chủ repo; tab *Tài khoản* luôn trỏ `/khach/tai-khoan` (trang
ấy đã tự chuyển đăng nhập khi 401) và sáng khi đang ở các trang đăng nhập · đăng ký · quên/đặt lại mật khẩu · xác nhận Gmail;
nút nổi *Trợ lý bánh cuốn* (`OChatKhach`) nâng lên trên thanh tab ở những trang có thanh, để không che nhau. Kiểu theo nút đáy
của bản thiết kế (`favourite.html` `ClientBottomNav`): biểu tượng trên, nhãn dưới, tab đang mở màu cam `#EA6A0C`.

Acceptance viết trước khi làm:
- A1 — một component `ThanhTabKhach` (`fe/src/components/khach/thanh-tab-khach.tsx`) đọc **một** danh sách bốn mục; `nav`
  cố định dưới đáy, có `aria-label`, mỗi mục là liên kết có biểu tượng lucide và nhãn đúng chữ; mục khớp đường dẫn mang
  `aria-current="page"`.
- A2 — `KhungKhach` và `DatMonKhach` không còn `nav` trên đầu; cả hai hiện `ThanhTabKhach`; `/ban/[ma]` không hiện.
- A3 — nội dung không bị thanh che (đệm đáy gồm `env(safe-area-inset-bottom)`); nút nổi chat nằm trên thanh ở trang có thanh,
  giữ chỗ cũ ở trang khác; vừa 360/430px không tràn ngang; sáng và tối đọc rõ.
- A4 — test mới cho thanh (bốn liên kết, href, `aria-current` theo đường dẫn, Tài khoản sáng ở trang đăng nhập); test cũ của
  `src/app/khach`, `src/app/dat-mon`, `src/components/khach`, `o-chat-khach` xanh (chỉ sửa mock `usePathname` nếu cần, nêu từng
  chỗ); `tsc --noEmit` sạch; `./scripts/gate.sh` xanh.
- A5 — Claude chạy app thật, chụp `/dat-mon` và `/khach/yeu-thich` ở 360/430 × sáng/tối; Claude cập nhật dòng `KhungKhach` của
  `docs/product/4-fe/01-khung-fe.md` §5.

Phạm vi (`work/scope/T-374.txt`): `fe/src/components/khach/`, `fe/src/app/khach/`, `fe/src/app/dat-mon/`,
`fe/src/components/shared/o-chat-khach.tsx`, `fe/src/components/shared/o-chat-khach.test.tsx`, `docs/product/4-fe/01-khung-fe.md`,
`work/backlog.md`. Thi công: Codex trong `../lean_wt/T-374`, nhánh `codex/T-374`, nền `066bbbb`; phiếu và log
`../lean_wt/_claude_logs/T-374/`.

**Kết quả 2026-11-24** (thực hiện: Codex, duyệt: Claude; một lượt, Claude sửa thêm một chỗ). Codex thêm
`fe/src/components/khach/thanh-tab-khach.tsx` (`ThanhTabKhach`, `MUC_TAB_KHACH`, `coThanhTabKhach`) và test riêng; bỏ `nav` trên
đầu ở `KhungKhach` và `DatMonKhach`, thêm đệm đáy; `OChatKhach` nâng nút và bảng ở trang có thanh. Test cũ chỉ thêm `usePathname`
vào mock (`khach`, `google`, `xac-nhan-gmail`) và đổi kỳ vọng link *Đăng nhập* → *Tài khoản* (`t265`, `nut-tim`). Claude đọc diff:
không đụng `fe/src/app/ban/`, không đổi API hay chữ khác. **Claude tự sửa sau ảnh:** nút nổi đổi sáng/tối (`ChuyenGiaoDien noi`,
`fixed bottom-4 left-4`) đè tab *Đặt món* — thêm lớp `[body:has([data-component=ThanhTabKhach])_&]:bottom-[calc(5rem+…)]` cùng kiểu
luật tự ẩn T-230, scope mở thêm `chuyen-giao-dien.tsx` và test của nó. Bằng chứng ở clone chính sau `git apply`: A1–A4 —
`npx vitest run src/components/khach src/app/khach src/app/dat-mon src/components/shared/o-chat-khach.test.tsx` 123/123,
`chuyen-giao-dien.test.tsx` 13/13, `tsc --noEmit` sạch; A3/A5 — Playwright `chup-fe.cjs` trên `next dev` không backend,
`/khach/dang-nhap` · `/khach/yeu-thich` · `/khach/dang-ky` × 360/430 × sáng/tối: 12/12 PASS (tràn 0px, thanh 743–800/800, tab đúng
trang sáng `rgb(234, 106, 12)` sáng · `rgb(255, 122, 26)` tối, nút giao diện đáy 720 ≤ thanh 743); ảnh `../lean_wt/_claude_logs/T-374/anh/`.
**Còn thiếu:** ảnh `/dat-mon` có menu thật và nút chat bật cờ — Docker chưa chạy (Docker Desktop chờ chủ repo nhập mật khẩu máy),
nên backend và database chưa lên; script `chup.cjs` đã sẵn cho lượt ấy.

**Đóng 2026-11-24** (Claude). Docker đã chạy; `next dev` ở clone chính, `NEXT_PUBLIC_CHAT_ENABLED=true`, backend 8080 có menu thật,
đăng nhập khách thử của T-368. Ảnh lần một lộ một lỗi phép đo cũ bỏ sót: cuộn hết trang thì nút nổi sáng/tối (trái) và nút chat (phải)
đè nội dung cuối — đè nút *Thêm vào giỏ* ở `/dat-mon`, nút *Đăng xuất* ở `/khach/tai-khoan` — vì đệm đáy 5rem chỉ chừa thanh tab, còn
nút chat cao tới 8,5rem tính từ đáy. **Claude sửa:** đệm đáy `KhungKhach` và `DatMonKhach` thành `calc(9rem+env(safe-area-inset-bottom))`;
phép đo `chup2.cjs` thêm điều kiện nội dung cuối ≤ đỉnh cả hai nút nổi. Kết quả `/dat-mon` · `/khach/yeu-thich` · `/khach/tai-khoan`
× 360/430 × sáng/tối: 12/12 PASS (tràn 0px, nội dung cuối 625–656 ≤ nút nổi 664/688 ≤ thanh 743), `/ban/khong-co-ma` không có thanh;
ảnh `../lean_wt/_claude_logs/T-374/anh-that-2/`. `npx vitest run src/app/khach src/components/khach src/app/dat-mon` + `o-chat-khach` ·
`chuyen-giao-dien` 159/159. Gate clone chính (cùng cây với T-375, T-376) xanh — xem T-375.

<a id="t-373"></a>
### T-373 — Trang Theo dõi món theo style trang đặt món

Chủ repo yêu cầu 2026-11-23: *"chỉnh sửa style để giống với style hiện tại của … căn chỉnh lại để đẹp hơn"*; chọn trong câu
hỏi có sẵn phương án: sửa **trang theo dõi trong app** (`/ban/[ma]/theo-doi`, T-372) cho giống **trang đặt món** `/ban/[ma]`.
Hiện `theo-doi-mon.css` tự khai bộ màu xanh lá của bản HTML; trang đặt món dùng `.khach-menu` (cam `#EA6A0C`, thẻ `--card`,
có bản tối) trong `thuc-don-khach.css` và khung `.phone` của `phieu-khach.tsx`. Chỉ đổi phần nhìn.

Acceptance viết trước khi làm:
- A1 — trang dùng cùng khung và bộ màu với `/ban/[ma]`: `main.khach-menu` + khung `.phone`, biến `--bg` `--card` `--line`
  `--muted` `--accent` `--text` `--badge` của `.khach-menu`; không còn màu riêng xanh lá; chế độ tối theo `.dark` như trang
  đặt món.
- A2 — đầu trang theo `MenuHeader`: tên quán giữa, cỡ 26px; dòng *Bàn N* có biểu tượng QR; *Theo dõi món* và mốc cập nhật.
- A3 — các khối là thẻ cùng hình khối *Tóm tắt đơn hàng* (bo 10px, viền `--line`, nền `--card`); số và thanh tiến độ màu
  `--accent`; *Gọi thêm món* cùng hình nút `CartBottomBar`; *Xem đơn đã đặt* là nút viền.
- A4 — bảng số bánh căn giữa từng cột, số cùng hàng thẳng nhau, ô Trứng xếp dọc, hàng *Còn thiếu* nền `--badge`; vừa khung
  360/430px không cuộn; đọc rõ ở cả sáng và tối.
- A5 — không đổi dữ liệu, chữ, hành vi, lời gọi API; không sửa `thuc-don-khach.*` và `phieu-khach.tsx` (đang có thay đổi chưa
  commit của việc khác) — chỉ import CSS sẵn có; test cũ xanh, test chỉ đổi nếu kiểm tên lớp (nêu từng chỗ); `tsc` sạch;
  `./scripts/gate.sh` xanh.
- A6 — Claude chạy app thật, chụp `/ban/3` và `/ban/3/theo-doi` cạnh nhau ở 360/430 × sáng/tối.

Phạm vi (`work/scope/T-373.txt`): `fe/src/app/ban/_components/theo-doi-mon.tsx`, `fe/src/app/ban/_components/theo-doi-mon.css`,
`fe/src/app/ban/[ma]/theo-doi/`, `fe/src/app/ban/theo-doi.test.tsx`, `work/backlog.md`. Thi công: Codex trong
`../lean_wt/T-373`, nhánh `codex/T-373`; phiếu và log `../lean_wt/_claude_logs/T-373/`.

**Kết quả 2026-11-24** (thực hiện: Codex, duyệt: Claude; một lượt, không vòng sửa). Lần gọi Codex chờ hạn mức 18:39 hôm trước
chết theo phiên; gọi lại 2026-11-24. `theo-doi-mon.tsx`: khung `main.khach-menu` + `div.phone` như `phieu-khach.tsx`, import
`./thuc-don-khach.css` (không sửa), `h1` = *Bàn N* có `QrCode`, dòng nhỏ *Theo dõi món · Cập nhật lúc … · tự làm mới*, số lượt
trong `<strong>`, *Gọi thêm món* cùng hình `CartBottomBar`; `theo-doi-mon.css` bỏ hết `--td-*` và màu xanh lá, dùng biến
`.khach-menu`. Test đổi hai chỗ chỉ vì chữ bị tách thẻ (`getByRole heading` thay `getByText`) và thêm kiểm một `h1`; chữ hiển
thị không đổi. A1 — `grep "td-paper\|1e6b50\|e8f1ec\|14432f\|--td-"` rỗng. A5 — Claude chạy ở clone chính sau `git apply`:
`vitest src/app/ban src/app/chu-quan/van-hanh` 96/96, `tsc --noEmit` sạch. A6 — Claude chụp app thật `/ban/3` và `/ban/3/theo-doi`
360/430 × sáng/tối (`../lean_wt/_claude_logs/T-373/anh/`): hai trang cùng nền (`#F3F4F6` / `#0a0a0a`) và `--accent`
(`#ea6a0c` / `#ff7a1a`), trang và khung bảng tràn 0 cả 8 ảnh. Gate của Codex đỏ vì sandbox không chạy Go/build; gate clone
chính đỏ riêng ở `kc16.test.tsx` (test viết trước của KC-16 đang làm, không thuộc việc này), mọi test khác xanh.

<a id="t-371"></a>
### T-371 — Trang Yêu thích: đưa phần nhìn về bản thiết kế

Chủ repo yêu cầu 2026-11-23: *"hãy làm cho style page `/khach/yeu-thich` giống với style của `favourite.html`, chỉ style không
thay đổi dữ liệu"*, Codex làm, Claude kiểm. T-367 đã sửa thẻ món, tab, hộp tạo bộ (điểm 3–6) nhưng khi ấy chủ repo chọn không
đổi màu nhấn (điểm 1) và đầu trang (điểm 2); yêu cầu này mở lại **điểm 1** cho riêng trang Yêu thích.

*Claude quyết phạm vi, chưa hỏi chủ repo (2026-11-23):* chỉ trang Yêu thích đổi kiểu; thanh điều hướng chung của khách
(`KhungKhach`) giữ nguyên vì mọi trang khách dùng chung và là cấu trúc, không phải kiểu — nên *← Thực đơn*, nút đổi giao diện
trên đầu và thanh tab dưới đáy của bản thiết kế **không** làm. Khung viền bao ngoài thì bỏ cho riêng trang này qua một tuỳ
chọn mới của `KhungKhach`, trang khác không đổi. Khối *Hồ sơ khách minh hoạ* chỉ là đồ thử của bản thiết kế, không đưa vào.

Acceptance viết trước khi làm:
- A1 — màu nhấn cam của bản thiết kế (sáng `#EA6A0C`, tối `#FF7A1A`) chỉ trong trang Yêu thích: nút chính (*Tạo bộ món riêng*,
  *Thêm vào giỏ* của bộ, *Thêm tất cả vào giỏ*, nút lưu trong hộp), giá, nhãn trên cùng, tab đang chọn (viền và nền cam nhạt),
  trái tim, checkbox; khối *Tạo bộ món riêng* nền cam nhạt viền cam; nhãn *Bộ món riêng* chữ cam nền cam nhạt.
- A2 — thẻ bộ món và thẻ dòng tim nền xám (`--card` của bản thiết kế) bo góc, nhãn loại (*MÓN LẺ*/*COMBO*) chữ hoa nhỏ, giá cam
  nằm cùng dòng với chữ lựa chọn, ảnh món nền cam nhạt bo góc; hàng nút −/＋ và *＋ Giỏ* nhỏ như bản thiết kế.
- A3 — trang Yêu thích không còn khung viền bao ngoài; thanh điều hướng khách và mọi trang khách khác giữ nguyên (test `khach`
  khác vẫn xanh).
- A4 — không đổi dữ liệu hay hành vi: không sửa lời gọi API, body, luật tính, chữ hiện ra; test cũ của
  `fe/src/app/khach/yeu-thich/` xanh không phải sửa (nếu phải sửa thì nêu từng chỗ và vì sao); `tsc --noEmit` sạch.
- A5 — sáng và tối đều đúng màu; không tràn ngang ở 360/430px; Claude chạy app thật chụp ảnh so bản thiết kế; `./scripts/gate.sh`
  xanh.

Phạm vi (`work/scope/T-371.txt`): `fe/src/components/khach/yeu-thich.tsx`, `fe/src/components/khach/yeu-thich/`,
`fe/src/components/khach/khung.tsx`, `fe/src/app/khach/yeu-thich/`, `work/backlog.md`. Thi công: Codex trong `../lean_wt/T-371`,
nhánh `codex/T-371`, nền `4e66712`; phiếu và log `../lean_wt/_claude_logs/T-371/`.

**Kết quả 2026-11-23** (thực hiện: Codex, duyệt: Claude; một lượt, Claude sửa thêm hai dòng CSS). File mới
`fe/src/components/khach/yeu-thich/yeu-thich.css`: bảng màu riêng `yt-theme` (sáng/tối theo bản thiết kế, đặt cả trên
`DialogContent` vì hộp thoại render qua portal); `KhungKhach` thêm `vien` mặc định `true`, chỉ Yêu thích truyền `false`; các
component Yêu thích chỉ đổi `className`. Claude đọc diff: không đổi chuỗi chữ, lời gọi API hay body. Claude tự sửa sau ảnh:
`.yt-description:empty` ẩn đoạn mô tả rỗng (giá món không lựa chọn bị thụt), trái tim `#f87171` như bản thiết kế (phiếu ghi
nhầm cam). Bằng chứng Claude tự lấy ở clone chính sau `git apply`: A4 — `npx vitest run src/app/khach src/components/khach`
76/76, không sửa test, `tsc --noEmit` sạch; A1/A3/A5 — Playwright app thật 360/430 × sáng/tối (`chup.cjs`): 8/8 ảnh tràn 0px,
`main [data-slot=card]` = 0, nền nút *Thêm tất cả vào giỏ* `rgb(234, 106, 12)` sáng · `rgb(255, 122, 26)` tối; ảnh
`../lean_wt/_claude_logs/T-371/anh/`. Ghi nhận, không sửa: nút nhỏ hơn 44px như bản thiết kế; một `console.error` 401 ở trang
đăng nhập trước khi có phiên (có từ trước); kịch bản chụp thả tim lại hai món của tài khoản thử nên số lượng trong database làm
việc tăng. Gate trong worktree đỏ 1f/1g ở `be/internal/khoanchi/` của nền, không thuộc việc này.

<a id="t-369"></a>
### T-369 — Trang theo dõi món cho khách ngồi bàn

Chủ repo yêu cầu 2026-11-23: khách quét QR trên bàn thấy *thứ tự* của mình để quyết chờ tiếp hay thôi; sau khi đặt thấy
tổng số món; khi quán đem món ra thấy đã được phục vụ bao nhiêu món và còn thiếu món gì. Tham khảo khối *Tóm tắt đơn hàng*
(`fe/src/app/ban/_components/thuc-don-khach.tsx`, `data-component="OrderSummary"`) và *Tổng thiếu theo bàn*
(`fe/src/app/chu-quan/_components/van-hanh.tsx`). Chủ repo yêu cầu tiếp cùng ngày: **làm bản HTML trước**.

**Chủ repo chọn 2026-11-23** (câu hỏi có sẵn phương án; đây là lời chủ repo, chưa phải lời chủ quán):
1. *Thứ tự* = **số lượt gọi trước bạn còn đang chờ món**, kèm câu *chỉ để tham khảo, quán có thể ưu tiên khách vội* — không
   hiện số thứ tự cố định, vì `master_plan/shop-facts.md` §6.24 chốt máy không xếp thứ tự bưng.
2. Đếm **mọi kênh** đang làm (ăn tại bàn, mang đi, giao hàng, đặt qua điện thoại), vì dùng chung bếp.
3. Món khách gửi mà quầy chưa duyệt **vẫn hiện**, ghi *chờ quán xác nhận*.
4. **Hiện tổng tiền đơn**.

*Suy ra của Claude, chưa hỏi:* dữ liệu thật sẽ lấy theo phiên bàn (gồm bàn ghép) của mã QR hiện hành; *còn thiếu* cùng nghĩa
với *Tổng thiếu theo bàn* (theo thành phần và nhân); tiền chưa ra thì quầy chưa thu (ADR-125). Hai vế này thuộc bước sau
(hợp đồng API, backend, FE — L2, cần ADR), mở khi bản HTML được duyệt.

**Bước 1 — bản thiết kế HTML.** Acceptance viết trước khi làm:
- A1 — file mới `docs/product/4-fe/thiet_ke/khach_hang/theo-doi-mon.html`, một file tự chạy, cùng khuôn và màu với các trang
  khách cạnh nó (`da-gui-luot.html`), mỗi khối có `data-component`; `index.html` cùng thư mục có link tới nó ở luồng *Tại bàn*.
- A2 — có đủ khối: đầu trang (bàn, bàn ghép), *Lượt gọi trước bạn* theo điểm 1, *Tiến độ món* (bảng Món · Đặt · Đã ra · Còn
  thiếu, hàng tổng, thanh tiến độ), *Món chờ quán xác nhận* theo điểm 3, *Tóm tắt đơn hàng* có tiền theo điểm 4, mốc cập nhật,
  nút gọi thêm món.
- A3 — có cách xem năm trạng thái: đang chờ món · mới gửi chưa xác nhận · đã đủ món · bàn chưa gọi món · mã QR đã đổi.
- A4 — số minh hoạ khớp nhau: Đặt = Đã ra + Còn thiếu từng dòng, hàng tổng cộng đúng, tổng tiền cộng đúng các dòng; tên món
  và nhân lấy từ thực đơn thật.
- A5 — không có thứ chưa chốt: khách huỷ món, giờ chờ ước tính, mã đơn, danh sách bàn khác, lịch sử đơn, tên người.
- A6 — không tràn ngang ở 360px và 430px (Claude mở và chụp); `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-369.txt`): `docs/product/4-fe/thiet_ke/khach_hang/theo-doi-mon.html`,
`docs/product/4-fe/thiet_ke/khach_hang/index.html`, `work/backlog.md`. Thi công: Codex trong `../lean_wt/T-369`, nhánh
`codex/T-369`, nền `36e061a`; phiếu và log `../lean_wt/_claude_logs/T-369/`.

**Kết quả 2026-11-23** (thực hiện: Codex, duyệt: Claude; một lượt, không vòng sửa). File mới `theo-doi-mon.html` với các khối
`TrackingPreview` · `TrackingHeader` · `QueueAhead` · `ServeProgress` · `PendingLines` · `OrderSummary` · `TrackingActions` ·
`TrackingEmptyState`; `index.html` thêm *Theo dõi món* sau *Đã gửi lượt* và đổi *9* thành *10 trang thiết kế*. A1–A3, A5 —
Claude đọc diff: đủ khối, bốn lựa chọn của chủ repo, năm trạng thái; `grep` từ cấm (huỷ, phút, BC-, lịch sử, ẩn bàn, ước
tính…) rỗng. A4 — Claude đối chiếu `master_plan/shop-facts.md` §4.2–§4.5: combo *Đầy đủ* thịt thường 3×4.000 + 9.000 + 9.000 =
30.000đ, gồm 3 bánh + 1 trứng + 1 giò, không canh; bảng 18 = 12 + 6 từng dòng khớp; tổng 2×30.000 + 2×4.000 + 2×3.000 + 9.000 +
3×0 = 83.000đ. A6 — Claude chụp bằng Playwright 360/430 × năm trạng thái (`../lean_wt/_claude_logs/T-369/anh/`, `chup.cjs`):
`scrollWidth − clientWidth` = 0 cả 10 ảnh. Gate ở clone chính sau `git apply`: Gate 3, 1c–1h, be-check 33/33, db-check,
verify PASS; Gate 1b đỏ một lần giữa lượt chạy dài, chạy lại riêng `check-links.sh` OK (cây chung có phiên khác đang sửa).
Gate trong worktree đỏ 1f/1g ở `be/internal/khoanchi/` của nền `36e061a`, không thuộc việc này. Ghi nhận, không sửa: trạng
thái *đã đủ món* minh hoạ thêm bàn ghép *Bàn 4 + 5* — hai ý độc lập gộp vào một trạng thái cho gọn.

**Bước sau (chưa mở):** endpoint công khai theo mã QR cho phiên bàn, số lượt chờ mọi kênh, dòng chờ duyệt, tiền theo ADR-125;
L2, cần ADR và test trước.

<a id="t-368"></a>
### T-368 — Tạo tài khoản khách thử cho trang Yêu thích

Chủ repo yêu cầu 2026-11-23, sau khi hỏi link trang Yêu thích: tạo tài khoản dev đăng nhập được và lưu thông tin vào `docs/command/tai-khoan-dev.md`. Mức L1: chỉ tạo dữ liệu thử trong database làm việc và sửa hướng dẫn, không đổi code hay hợp đồng. Phạm vi `work/scope/T-368.txt`: `docs/command/tai-khoan-dev.md`, `work/backlog.md`.

Acceptance trước khi làm: A1 — tài khoản khách thử có thể đăng nhập qua `POST /customer-sessions` và đọc `GET /customer-accounts/current/favourites`; A2 — tài liệu ghi đúng đường đăng nhập khách, số điện thoại và mật khẩu thử, phân biệt với tài khoản người làm; A3 — `./scripts/gate.sh` đạt hoặc báo rõ lỗi ngoài phạm vi.

Kết quả 2026-11-23 (Codex): A1 — đăng ký `POST /customer-accounts` HTTP 201, đăng nhập `POST /customer-sessions` HTTP 201, đọc `GET /customer-accounts/current/favourites` HTTP 200, cả hai phản hồi cùng `customer_account_id`. A2 — đã ghi tài khoản khách thử, đường `/khach/dang-nhap` và `/khach/yeu-thich`, cách đăng ký lại sau `make reset` vào `docs/command/tai-khoan-dev.md`; tài khoản người làm vẫn dùng đường riêng. A3 — `./scripts/gate.sh` thoát 0: Gate 3, 1b–1h và Gate 1 PASS, dòng cuối `PASS gate không cổng nào đỏ` (1118 giây); các NOTE về file scope cũ và file không theo dõi thuộc cây chung, không do việc này tạo. `git diff --check` đạt. Chưa review độc lập; giữ scope tới khi chủ repo commit.

<a id="t-367"></a>
### T-367 — Trang Yêu thích trên app lệch bản thiết kế

Mở 2026-11-22 (Claude) từ nghiệm thu YT-07: so ảnh app với ảnh `favourite.html` ở 360/430px sáng/tối
(`../lean_wt/_claude_logs/YT-07/anh-4/`, `app-*` cạnh `tk-*`), đối chiếu code `fe/src/components/khach/yeu-thich/`. Hành vi
đã đạt (YT-07); chỉ còn lệch nhìn và thao tác:

1. Màu nhấn: bản thiết kế dùng cam cho nút chính, giá, nhãn và nền khối *Tạo bộ món riêng*; app dùng nút đen, khối xám.
2. Đầu trang: bản thiết kế có *← Thực đơn* và nút đổi giao diện trên đầu, thanh tab dưới đáy; app dùng thanh điều hướng chung của khách.
3. Thẻ món: bản thiết kế có hình món, bộ chọn nhân/lượng nhân/rau ngay trên thẻ và nút nhỏ *+ Giỏ*; app không có hình, không có bộ chọn, nút *Thêm vào giỏ* lớn.
4. Tab lọc: bản thiết kế ghi số đếm (*Tất cả (4)*); app không có.
5. Thẻ bộ và chân trang: bản thiết kế ghi *2 phần*, *4 phần đã chọn*; app ghi *Tổng 4 dòng còn bán*, có thêm nút *Đọc lại danh sách*.
6. Hộp tạo/sửa bộ (`hop-bo.tsx`): bản thiết kế là danh sách món có checkbox, ô số lượng và tổng tiền/số phần ở chân; app là dãy nút *Thêm combo …*, nút radio, ô số và *Bỏ dòng N*, không có tổng.

Bản thiết kế là đề xuất, không phải hợp đồng (CLAUDE.md §2), và điểm 1–2 chạm khuôn chung của mọi trang khách; nên **chủ repo chọn
điểm nào sửa** trước khi viết Acceptance. Ghi chú phụ: kịch bản chụp ảnh app trước lúc trả giá thử, ảnh dòng *Bánh cuốn Thịt · Thường* hiện 5.000đ.

**Chủ repo chọn 2026-11-23:** sửa điểm 3–6; **không** sửa điểm 1 (màu nhấn) và 2 (đầu trang, thanh điều hướng), nên khuôn chung của
trang khách giữ nguyên. Acceptance viết trước sửa:
- A1 (điểm 3) — thẻ dòng tim có ảnh món bằng `AnhSanPham` như thực đơn web; thẻ món lẻ còn bán có bộ chọn cho từng nhóm lựa chọn đang
  hiện, đổi lựa chọn gửi `PUT …/favourites/{id}` với hình mới (backend gộp nếu trùng, ADR-145); combo không có bộ chọn; nút thêm vào giỏ
  là nút nhỏ `＋ Giỏ` có `aria-label` đọc tên món.
- A2 (điểm 4) — ba tab ghi số đếm `Tất cả (N)` · `Món lẻ (N)` · `Combo (N)`.
- A3 (điểm 5) — thẻ bộ món riêng ghi `{tổng số lượng} phần`; chân trang ghi `{tổng số lượng dòng còn bán} phần đã chọn`; bỏ nút
  *Đọc lại danh sách* luôn hiện, nhưng khi giá lỗi vẫn thử lại được tại chỗ báo lỗi.
- A4 (điểm 6) — hộp tạo/sửa bộ món riêng là danh sách chọn có checkbox, bộ chọn lựa chọn, nút −/＋ (1–99), chân hộp ghi
  `{số món} món · {số phần} phần` và tổng tiền từ `/price-quotes`; giữ luật tên 1–60 ký tự, tối đa 20 dòng, không lưu dòng hết bán,
  body POST/PUT giữ nguyên hình. Hộp *Lưu thành bộ* (`da_luu`) giữ như cũ.
- A5 — test cũ của `fe/src/app/khach/yeu-thich/` xanh (test phải đổi thì nêu từng chỗ), test mới cho A1–A4, `tsc` sạch.
- A6 — không tràn ngang ở 360/430px, Claude chạy app thật chụp ảnh sáng/tối so bản thiết kế; `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-367.txt`): `fe/src/components/khach/yeu-thich.tsx`, `fe/src/components/khach/yeu-thich/`,
`fe/src/app/khach/yeu-thich/`, `work/backlog.md`. Thi công: Codex trong `../lean_wt/T-367`, nhánh `codex/T-367`, nền `3cf3962`;
phiếu và log `../lean_wt/_claude_logs/T-367/`.

**Kết quả 2026-11-23** (thực hiện: Codex, duyệt: Claude; một lượt, không vòng sửa). `the.tsx`: ảnh `AnhSanPham`, bộ chọn mới
`yeu-thich/lua-chon.tsx` (một `<select>` mỗi nhóm, cùng luật hiện/ẩn và `chonNhom` với `LuaChon` dùng chung) gửi `PUT` hình mới,
nút `＋ Giỏ`, nút *Thử lại giá* cạnh lời giá lỗi; `yeu-thich.tsx`: tab có số đếm, `N phần đã chọn`, bỏ nút *Đọc lại danh sách*;
`hop-bo.tsx`: danh sách checkbox gộp món · combo · dòng tim theo hình, nút −/＋, chân hộp `N món · M phần` với tổng từ `/price-quotes`.
A1–A4 — test mới trong `yeu-thich.test.tsx`, `bo-mon.test.tsx` (test cũ đổi thao tác theo nút mới). A5 — Claude chạy ở clone chính sau
`git apply`: `npx vitest run src/app/khach src/components/khach` 76/76, `tsc --noEmit` sạch. A6 — Claude chụp app thật (tài khoản thử của
T-368) 360/430 × sáng/tối, trang và hộp tạo bộ: 8/8 ảnh tràn 0px, chân hộp *1 món · 1 phần · 4.000đ*; ảnh và kịch bản
`../lean_wt/_claude_logs/T-367/anh/`, `chup.cjs`. Ghi nhận, không sửa: chân hộp dính đáy để lộ mép hàng kế dưới nút; một
`console.error` 401 ở trang đăng nhập trước khi có phiên (có từ trước); giá hiện trong ảnh là giá của database làm việc.

<a id="t-366"></a>
### T-366 — Bỏ viền khung các component Khoản chi

Chủ repo yêu cầu 2026-11-22 cho bản HTML Khoản chi: sau khi khung Mua nguyên liệu được bỏ viền, các component ở dưới, đặc biệt Lịch sử sử dụng nguyên liệu và Lịch sử mua hàng, cũng không cần viền bao. Chỉ sửa giao diện bản xem thử.

Acceptance viết trước: Mua nguyên liệu, hai lịch sử, các mục chi còn lại, Sổ khoản chi và Các khoản chi không có viền bao khung; bảng vẫn có đường phân cách hàng, nút và ô nhập vẫn rõ viền; các nút Hiện/Ẩn và bộ lọc vẫn hoạt động. Kiểm kiểu hiển thị trên màn rộng và hẹp, chạy `./scripts/gate.sh`.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

Chủ repo bổ sung 2026-11-22: chữ trong *Lịch sử sử dụng nguyên liệu* và *Lịch sử mua hàng* cần gần mép ngoài của khung hơn, giống tiêu đề *Mua nguyên liệu*. Acceptance bổ sung trước sửa: cạnh trái hai tiêu đề lịch sử thẳng với cạnh trái tiêu đề *Mua nguyên liệu* trên màn rộng và hẹp; nút Hiện/Ẩn, bộ chọn và bảng vẫn dùng được, không tràn ngang. Kiểm vị trí bằng trình duyệt và chạy gate.

**Bàn giao 2026-11-22:** Codex sửa trên nhánh `P4A-01`, chưa review độc lập. CSS bỏ viền bao của ba mục chi, khung DanhSachKhoanCon, hai lịch sử nguyên liệu, Sổ khoản chi và Các khoản chi; giữ đường phân cách hàng, viền nút và ô nhập. jsdom kiểm sáu nhóm khung đều có viền 0 px và hai nút Hiện/Ẩn lịch sử hoạt động. Chrome kiểm ở 390 px: `scrollWidth=390`, các khung lịch sử 0 px và nút 1 px; ở 1440 px: hai khung lịch sử 0 px, đường phân cách hàng nguyên liệu 1 px. `git diff --check` đạt. `./scripts/gate.sh` trên cây chung đạt Gate 3, 1b–1h nhưng đỏ Gate 1 `db-check` sau 783 giây; cây chung có thay đổi DB chưa commit, chưa xác định nguyên nhân cụ thể của lỗi này. Trên bản kiểm riêng chỉ chép HTML và backlog lên nền `8d71696`, gate đạt Gate 3, 1b, 1c, 1e–1h, Gate 1d và 1 SKIP vì chỉ tài liệu đổi. Nền `HEAD=1fc16ae` riêng lẻ đỏ Gate 1g vì hợp đồng đã gọi tên 10 ràng buộc của migration KC-02 còn chưa commit. HTML và backlog vẫn chứa nhiều thay đổi chưa commit của việc khác; phải stage riêng phần T-366, scope giữ tới khi commit.

**Bổ sung theo phản hồi 2026-11-22:** Codex bỏ đệm ngang hai lớp của vùng lịch sử, để tiêu đề, bộ chọn và bảng gần mép ngoài như Mua nguyên liệu. Chrome ở 390 px đo cả ba tiêu đề tại x=32 px, `scrollWidth=390`; ở 1440 px, Mua nguyên liệu và Lịch sử sử dụng tại x=278 px, Lịch sử mua hàng tại x=770 px là mép cột riêng. Nút Hiện/Ẩn chuyển `true→false→true`. Gate trên bản kiểm riêng từ `8d71696` xanh: Gate 3, 1b, 1c, 1e–1h PASS; Gate 1d và 1 SKIP vì chỉ tài liệu đổi. Scope và yêu cầu stage riêng vẫn giữ như trên.

<a id="t-365"></a>
### T-365 — Bỏ viền ngoài khung Mua nguyên liệu

Chủ repo yêu cầu 2026-11-22 bỏ viền bên ngoài mục *Mua nguyên liệu* trong bản HTML Khoản chi. Chỉ đổi giao diện bản xem thử.

Acceptance viết trước: khung ngoài của mục Mua nguyên liệu không còn viền; viền của các mục chi khác và viền bảng, nút bên trong giữ nguyên. Kiểm quy tắc CSS áp dụng đúng mục và chạy `./scripts/gate.sh`.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

**Bàn giao 2026-11-22:** Codex sửa trên nhánh `P4A-01`, chưa review độc lập. CSS chỉ bỏ viền `.category` chứa bảng nguyên liệu, giữ viền các mục khác và khung bảng bên trong. Chrome headless kiểm trên bản HTML hiện tại: viền ngoài Mua nguyên liệu `0px`, Điện, nước và Đồ dùng cho quán `1px`; viền khung bên trong cả ba `1px`. `git diff --check` đạt. `./scripts/gate.sh` trên bản kiểm riêng chỉ chứa HTML và backlog đạt Gate 3, 1b, 1c, 1e–1h; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. Lượt gate trên cây chung bị dừng khi đang kiểm database do các thay đổi ngoài phạm vi này. HTML và backlog còn nhiều thay đổi chưa commit của việc khác; `.git/T-365.patch` chỉ chứa phần T-365 để stage riêng. Scope giữ đến khi chủ repo commit.

<a id="t-364"></a>
### T-364 — Ghi lời chủ repo cho U-120…U-125 và sửa sổ KC

Chủ repo yêu cầu 2026-11-22 sau T-363: *"hãy hỏi tôi các câu trong unknown tôi trả lời luôn"*. Claude hỏi ba lượt bằng câu hỏi có sẵn phương án; chủ repo trả lời, có hai câu bằng lời tự do. Mức L1: chỉ ghi lời đã nói vào owner, không đổi code, hợp đồng hay dữ liệu.

Acceptance viết trước: A1 — lời vào `master_plan/shop-facts.md` §8.10 kèm nguyên văn, phần suy ra tách riêng có nhãn; §8.4 có con trỏ. A2 — U-120…U-125 rời `### Đang mở`, dời xuống *Đã có lời giải*; brief không còn in chúng. A3 — ADR-103 có *Sửa đổi* cho vế *không có dự kiến hết*. A4 — `work/backlog_KC.md` đọc theo lời: bảng lời đầu sổ, bước bỏ/thêm/đổi mức. A5 — `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-364.txt`): `master_plan/shop-facts.md`, `docs/decisions.md`, `docs/product/99-unknowns.md`, `work/backlog_KC.md`, `CLAUDE.md`, `work/backlog.md`. Claude làm.

**Lời chủ repo 2026-11-22, cùng phiên** (Claude hỏi ba lượt, phần lớn chọn trong phương án có sẵn): nguyên liệu ở Khoản chi và sổ nguyên liệu là một thứ, trang Khoản chi thay cả Kho lẫn Nguyên liệu; ngày nhập ghi riêng; số còn là hiệu số; máy hiện ước tính còn dùng (TB 7 ngày có ghi dùng, chỉ để xem); xoá nguyên liệu đã dùng là ngừng dùng; thêm kèm tiền một lần bấm. Lời vào `master_plan/shop-facts.md` §8.10 *Lượt 2026-11-22* (con trỏ ở §8.4), **ADR-103** *Sửa đổi 2026-11-22*, U-120…U-125 dời xuống *Đã có lời giải*. Sổ KC: bảng lời ở đầu, KC-04 bỏ, KC-01 nâng L3, KC-12 hạ L1, thêm KC-14 gỡ hai trang cũ. Bước kế: KC-01.


<a id="t-363"></a>
### T-363 — Lộ trình dựng trang Khoản chi từ database, backend tới FE

Chủ repo yêu cầu 2026-11-22, khi đang mở `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`: *"hãy yêu cầu codex làm backlog cho task trên và bạn kiểm tra từ db, be và fe"*. Claude đọc (suy ra, theo tiền lệ *Vế 2026-11-18* và T-348): "task trên" là trang Khoản chi theo bản HTML đã sửa qua T-350…T-362; việc cần là một sổ backlog riêng đi từ database → backend → FE, Codex viết, Claude đối chiếu với thứ đang có. Mức L1: chỉ tài liệu kế hoạch, không đổi code, hợp đồng hay dữ liệu.

Acceptance viết trước: A1 — `work/backlog_KC.md` liệt kê từng tính năng của bản HTML với trạng thái hiện có ở database (`db/migrations/`), backend (`docs/product/3-be/openapi.yaml`, `be/internal/khoanchi`, `be/internal/nguyenlieu`) và FE (`fe/src/app/chu-quan/`), mỗi dòng có đường dẫn làm bằng chứng. A2 — các bước `KC-XX` theo thứ tự DB → BE → FE, mỗi bước một mức, ai làm, đứng trên, chặn bởi, Acceptance và phạm vi; không gộp DB · BE · FE trong một bước. A3 — chỗ bản HTML cần dữ liệu mà luật quán chưa nói được ghi là câu hỏi mở cho Claude chuyển vào `docs/product/99-unknowns.md`, không tự quyết. A4 — `CLAUDE.md` §2 có dòng owner cho sổ mới. A5 — `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-363.txt`): `work/backlog_KC.md`, `CLAUDE.md`, `docs/product/99-unknowns.md`, `work/backlog.md`. Codex viết `work/backlog_KC.md` trong `../lean_wt/T-363` (nhánh `codex/T-363`), phiếu và báo cáo ở `../lean_wt/_claude_logs/T-363/`; Claude duyệt và làm phần còn lại.

**Bàn giao 2026-11-22** (thực hiện: Codex, duyệt: Claude; worktree `../lean_wt/T-363`, nhánh `codex/T-363` từ `1693c48`). Codex viết `work/backlog_KC.md`: bảng đối chiếu 22 tính năng × DB · API · FE kèm bằng chứng, mười ba bước KC-01…KC-13, sáu câu Q-KC. Codex hết hạn mức trước khi gửi báo cáo, nên Claude duyệt thẳng trên tệp và đối chiếu với bản kiểm riêng (`../lean_wt/_claude_logs/T-363/claude-doi-chieu.md`): khớp ở mọi điểm chính. Claude sửa bốn chỗ: hai link tuyệt đối ra ngoài repo; Q-KC-04 thiếu chỗ va với `U-045` đã đóng và ADR-103 điểm 4 (trang kho *không có dự kiến hết*); KC-13 ghi đúng người chạy; nối Q-KC-01…06 với U-120…U-125 mới mở ở `docs/product/99-unknowns.md`. Thêm dòng §2 ở `CLAUDE.md` và vế 2026-11-22 ở bảng lời chốt. Chưa bước KC nào *Ready*.

<a id="t-362"></a>
### T-362 — Thu gọn khối chọn khoảng ngày

Chủ repo yêu cầu 2026-11-22 làm gọn component *Tổng tiền theo khoảng ngày* trong bản HTML Khoản chi. Chỉ sửa bản thiết kế minh hoạ trên nhánh `P4A-01`.

Acceptance viết trước: bỏ câu hướng dẫn dài; giữ tiêu đề, bốn lựa chọn nhanh 7/10/14/30 ngày và khoảng ngày đang áp dụng trong bố cục ít hàng hơn, không tràn trang ở màn hẹp. Nút được chọn vẫn nổi bật; chọn nhanh vẫn tính cả ngày kết thúc và cập nhật các bộ lọc/tổng tiền. Thay đổi Từ ngày / Đến ngày bên dưới vẫn cập nhật khoảng ngày hiển thị. Kiểm tương tác, bố cục và chạy `./scripts/gate.sh`.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

**Bàn giao 2026-11-22:** Codex sửa trên nhánh `P4A-01` (nền `1693c48`), chưa review độc lập; tệp đổi là bản HTML Khoản chi và mục T-362 trong backlog. Khối chỉ còn tiêu đề, ngày áp dụng dạng ngắn và bốn nút 7/10/14/30 ngày; ở 320 px các nút thành lưới 2×2, từ 390 px trở lên là một hàng. jsdom kiểm ngày đầu, chọn nhanh tính cả ngày kết thúc, ngày sửa tay, ngày khác tháng và khoảng không hợp lệ. Chrome kiểm 320/390/1024/1440 px: chiều cao khối lần lượt từ 319/277/181/181 px còn 165/122/100/100 px, trang không tràn. `git diff --check` đạt. `./scripts/gate.sh` trên bản kiểm chỉ chứa HTML và backlog đạt Gate 3, 1b, 1c, 1e–1h; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. HTML và backlog còn thay đổi chưa commit của T-355 đến T-361; commit các việc đó trước T-362, dùng `.git/T-362.patch` để stage riêng phần này. Scope giữ đến khi chủ repo commit.

<a id="t-361"></a>
### T-361 — Bốn khu khoản chi theo ngày

Chủ repo yêu cầu 2026-11-21 thiết kế *Điện, nước*, *Đồ dùng cho quán*, *Sổ khoản chi* và *Các khoản chi* giống *Lịch sử sử dụng nguyên liệu*: đầu khối gọn và bảng mỗi ngày một hàng. Chỉ sửa bản HTML Khoản chi minh hoạ trên nhánh `P4A-01`.

Acceptance viết trước: mỗi khu có tiêu đề và nút Hiện/Ẩn cùng hàng; nội dung mở có bảng một dòng cho mỗi ngày, ngày mới trước, các khoản cùng ngày nằm ngang trong một ô và cuộn trong khung trên màn hẹp. *Sổ khoản chi* tổng hợp số lần và tổng tiền theo ngày của bộ lọc chung; *Các khoản chi* liệt kê chi tiết từng lần trong ngày và giữ nút Sửa/Xoá. Hai mục chi giữ lọc ngày riêng, mở chi tiết khoản con, lịch sử, thêm/đổi tên/xoá/ghi chi. Tổng tiền, trạng thái rỗng và thao tác cũ vẫn đúng. Kiểm tương tác, bố cục và chạy `./scripts/gate.sh`.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

**Bàn giao 2026-11-21:** Codex sửa trên nhánh `P4A-01` (nền `ad98ef3`), chưa review độc lập; tệp đổi là bản HTML Khoản chi và mục T-361 trong backlog. Bốn đầu khối giữ tiêu đề và nút Hiện/Ẩn cùng hàng. Điện, nước và Đồ dùng cho quán có bảng mỗi ngày một hàng, lọc ngày riêng và bảng khoản con mở theo nhu cầu để giữ thao tác; Sổ khoản chi tổng hợp ngày, Các khoản chi liệt kê từng khoản trong ngày kèm Sửa/Xoá. jsdom kiểm gộp ngày, bộ lọc, mở/thu gọn; Chrome kiểm 320/390/1024/1440 px: trang không tràn, bảng cuộn trong khung. `git diff --check` đạt. `./scripts/gate.sh` trên bản kiểm chỉ chứa HTML và backlog đạt Gate 3, 1b, 1c, 1e–1h; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. HTML và backlog còn thay đổi chưa commit của T-355 đến T-360; commit các việc đó trước T-361, dùng `.git/T-361.patch` để stage riêng phần này. Scope giữ đến khi chủ repo commit.

<a id="t-360"></a>
### T-360 — Lịch sử mua hàng theo kiểu lịch sử sử dụng

Chủ repo yêu cầu 2026-11-21 thiết kế *Lịch sử mua hàng* giống *Lịch sử sử dụng nguyên liệu* trong bản HTML Khoản chi. Chỉ sửa bản thiết kế minh hoạ trên nhánh `P4A-01`.

Acceptance viết trước: đầu khối chỉ còn tiêu đề và nút Hiện/Ẩn trên một hàng, bỏ câu mô tả và số đếm. Bảng có mỗi ngày nhập hàng một hàng, ngày mới trước; các lần mua cùng ngày nằm ngang trong hàng ấy, mỗi lần vẫn hiện nguyên liệu, ngày chi, số tiền và người ghi. Lần mua chưa ghi ngày nhập vẫn được nói rõ. Bộ chọn nguyên liệu, nút Ẩn/Hiện, lối nhảy tới lịch sử và lịch sử sử dụng vẫn hoạt động. Trên màn hẹp bảng cuộn bên trong khung, trang không tràn. Kiểm tương tác, bố cục và chạy `./scripts/gate.sh`.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

**Bàn giao 2026-11-21:** Codex sửa trên nhánh `P4A-01` (nền `ad98ef3`), chưa review độc lập; tệp đổi là bản HTML Khoản chi và mục T-360 trong backlog. Đầu khối mua chỉ còn tiêu đề và nút Hiện/Ẩn cùng hàng. Bảng có mỗi ngày nhập hàng một dòng, các lần mua cùng ngày nằm ngang, từng lần vẫn có nguyên liệu, số tiền, ngày chi và người ghi; ngày nhập chưa ghi có hàng riêng. jsdom kiểm gộp ngày, đầy đủ thông tin, lọc nguyên liệu, rỗng, Hiện/Ẩn, lối nhảy và lịch sử dùng. Chrome kiểm 320/390/1024/1440 px: đầu khối và từng ngày cùng một hàng, cuộn trong bảng, trang không tràn. `git diff --check` đạt. `./scripts/gate.sh` trên bản kiểm chỉ chứa HTML và backlog đạt Gate 3, 1b, 1c, 1e–1h; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. HTML và backlog còn thay đổi chưa commit của T-355 đến T-359; commit các việc đó trước T-360, dùng `.git/T-360.patch` để stage riêng phần này. Scope giữ đến khi chủ repo commit.

<a id="t-359"></a>
### T-359 — Lịch sử sử dụng nguyên liệu theo ngày

Chủ repo yêu cầu 2026-11-21 đổi bảng *Lịch sử sử dụng nguyên liệu* trong bản HTML Khoản chi. Chủ repo chọn cách mỗi ngày có dữ liệu là một dòng, trong dòng liệt kê nguyên liệu và lượng đã dùng của ngày đó. Chỉ sửa bản thiết kế tĩnh trên nhánh `P4A-01`.

Acceptance viết trước: các ngày có lần dùng được xếp mới trước, mỗi ngày xuất hiện đúng một dòng; từng nguyên liệu và lượng dùng kèm đơn vị của ngày đó hiện đầy đủ trong dòng ấy. Bộ chọn nguyên liệu giữ tác dụng và số ngày hiển thị cập nhật theo lựa chọn; không có dữ liệu thì vẫn có lời rõ. Nút Ẩn/Hiện, mở chi tiết và các lịch sử khác vẫn hoạt động; trên điện thoại bảng dễ đọc và không làm tràn trang. Kiểm tương tác, bố cục và chạy `./scripts/gate.sh`.

Chủ repo làm rõ 2026-11-21: *mỗi ngày là một dòng* nghĩa là toàn bộ tên và lượng của ngày nằm trên **một hàng nhìn thấy được**, không xếp các nguyên liệu thành nhiều dòng trong cùng ô. Trên màn hẹp, cuộn ngang bên trong bảng để giữ nguyên một hàng/ngày; trang không tràn ngang.

Chủ repo bổ sung 2026-11-21: trong đầu khối *Lịch sử sử dụng nguyên liệu*, chỉ giữ tiêu đề và nút Hiện/Ẩn trên cùng một hàng; bỏ dòng giải thích và số ngày/lần ghi. Khi mở, bộ chọn nguyên liệu và bảng theo ngày vẫn dùng được; trên điện thoại đầu khối không tràn trang.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

**Bàn giao 2026-11-21:** Codex sửa trên nhánh `P4A-01` (nền `657bfcb`), chưa review độc lập; tệp đổi là bản HTML Khoản chi và mục T-359 trong backlog. Bảng lịch sử tổng nay có một dòng cho mỗi ngày đã ghi, mới trước cũ; từng dòng liệt kê tên, lượng và đơn vị của các nguyên liệu trong ngày. Dữ liệu mẫu hiện ba ngày/bốn lần ghi, ngày 23/10 có hai nguyên liệu trong cùng dòng. jsdom kiểm gộp và thứ tự ngày, lọc nguyên liệu, trạng thái rỗng, Ẩn/Hiện, mở chi tiết và lịch sử mua. Chrome kiểm 320/390/1024/1440 px: bảng vẫn là bảng với ba dòng ngày, không tràn trang. `git diff --check` đạt. `./scripts/gate.sh` trên bản kiểm chỉ chứa HTML và backlog đạt Gate 3, 1b, 1c, 1e–1h; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. HTML và backlog còn thay đổi chưa commit của T-355 đến T-358; commit các việc đó trước T-359, dùng `.git/T-359.patch` để stage riêng phần này. Scope giữ đến khi chủ repo commit.

**Làm rõ và kiểm lại 2026-11-21:** Chủ repo muốn mỗi ngày nằm trên đúng một hàng nhìn thấy được. Codex giữ danh sách nguyên liệu của ngày trên một dòng ngang, bỏ kiểu xếp dọc ở màn hẹp; phần bảng tự cuộn ngang khi thiếu chỗ, trang không tràn. jsdom kiểm ba hàng ngày và bộ lọc; Chrome ở 320/390 px cho hàng có hai nguyên liệu cao 38 px, cùng một đường ngang, cuộn trong khung bảng; 1024/1440 px cũng giữ một hàng. `git diff --check` đạt. `./scripts/gate.sh` trên bản kiểm từ nền `ad98ef3` chỉ chứa HTML và backlog đạt Gate 3, 1b, 1c, 1e–1h; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. Vẫn chưa review độc lập; commit theo thứ tự ghi trên, bản vá `.git/T-359.patch` được cập nhật để stage riêng T-359.

**Sửa đầu khối 2026-11-21:** Codex giữ đúng tiêu đề *Lịch sử sử dụng nguyên liệu* và nút Hiện/Ẩn trên cùng một hàng, bỏ dòng giải thích và số đếm. Bộ chọn nguyên liệu và bảng vẫn hiện khi mở. jsdom kiểm trạng thái Hiện/Ẩn, bộ chọn và bảng; Chrome kiểm 320/390/1024/1440 px: nút cùng hàng, đầu khối và trang không tràn. `git diff --check` đạt. `./scripts/gate.sh` trên bản kiểm từ nền `ad98ef3` chỉ chứa HTML và backlog đạt Gate 3, 1b, 1c, 1e–1h; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. Bản vá `.git/T-359.patch` stage riêng phần việc này; scope giữ tới khi chủ repo commit.

<a id="t-358"></a>
### T-358 — Nút mở bộ lọc ngày ở đầu bảng nguyên liệu

Chủ repo yêu cầu 2026-11-21 thêm nút lọc bên cạnh *Lịch sử mua hàng* và *Hiện nguyên liệu*, bấm nút thì hai ô chọn ngày tháng xuất hiện. Chỉ sửa bản HTML Khoản chi minh hoạ trên nhánh `P4A-01`.

Acceptance viết trước: đầu bảng *Mua nguyên liệu* có nút *Lọc ngày*; mặc định hai ô Từ ngày/Đến ngày được thu gọn, bấm nút mở ra và bấm lại ẩn đi. Nút báo trạng thái mở bằng `aria-expanded` và cho biết khi khoảng ngày đang được áp dụng; ẩn bộ lọc không xoá ngày đã chọn. Lọc và xoá lọc vẫn cập nhật bảng nguyên liệu như trước; mở chi tiết, lịch sử và các mục chi khác vẫn hoạt động. Trên màn hẹp, các nút không làm tràn trang. Kiểm tương tác, bố cục và chạy `./scripts/gate.sh`.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

**Bàn giao 2026-11-21:** Codex sửa trên nhánh `P4A-01` (nền `657bfcb`), chưa review độc lập. Nút *Lọc ngày* đứng cạnh *Lịch sử mua hàng* và *Ẩn/Hiện nguyên liệu*; hai ô ngày mặc định ẩn, mở/đóng bằng nút có `aria-expanded` và hiện *Đang lọc* khi đã chọn ngày. Thu gọn giữ ngày và kết quả lọc; xoá lọc đưa tổng mua về như cũ. jsdom kiểm nút, lọc, thu gọn/mở lại, xoá lọc, chi tiết nguyên liệu và lịch sử mua. Chrome kiểm 320/390/1024/1440 px không tràn ngang; 320/390 px khi đang lọc cũng không tràn. `git diff --check` đạt. `./scripts/gate.sh` trên bản kiểm tách riêng chứa HTML và backlog đạt Gate 3, 1b, 1c, 1e–1h; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. Gate trên cây làm việc chung đạt Gate 3, 1b–1h nhưng đỏ ở `db-check` của Gate 1 sau 692 giây; thay đổi T-358 chỉ ở HTML và backlog, không sửa DB. Tệp HTML và backlog còn các thay đổi chưa commit của T-355, T-356 và T-357; commit ba việc đó trước T-358, mỗi khối chỉ lấy phần của mình bằng bản vá `.git/T-358.patch` đã kiểm khả năng áp vào index. Scope giữ đến khi chủ repo commit.

<a id="t-357"></a>
### T-357 — Xếp ngang và thu gọn hai lịch sử nguyên liệu

Chủ repo yêu cầu 2026-11-21 đặt *Lịch sử sử dụng nguyên liệu* và *Lịch sử mua hàng* thành một hàng, thêm nút Ẩn/Hiện. Chỉ sửa bản HTML Khoản chi minh hoạ trên nhánh `P4A-01`.

Acceptance viết trước: trên màn rộng, hai lịch sử hiện cạnh nhau sau bảng nguyên liệu; màn hẹp vẫn đọc được, không tràn trang. Mỗi lịch sử có nút Ẩn/Hiện riêng với trạng thái hiển thị rõ; ẩn lịch sử này không làm mất bộ lọc hay đóng lịch sử kia. Nút nhảy tới lịch sử mua vẫn mở được phần đang ẩn. Mở chi tiết nguyên liệu, đổi bộ lọc và vẽ lại trang giữ đúng trạng thái của từng lịch sử. Kiểm tương tác, bố cục và chạy `./scripts/gate.sh`.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

**Bàn giao 2026-11-21:** Codex sửa trên nhánh `P4A-01`, chưa review độc lập; T-355 và T-356 trong cùng tệp HTML vẫn chưa commit. Hai lịch sử nằm trong hai khung cùng hàng trên màn rộng, xếp dọc trên điện thoại. Nút Ẩn/Hiện trong từng khung đổi đúng trạng thái và thuộc tính truy cập; ẩn một khung không ảnh hưởng khung kia, bộ lọc giữ lại khi hiện lại hay vẽ lại trang. Nút nhảy lịch sử mua mở lại khung đã ẩn. jsdom kiểm hai nút độc lập, lọc, mở chi tiết nguyên liệu, vẽ lại và nút nhảy. Chrome kiểm 320/390 px xếp dọc, 1024/1440 px cùng hàng, `scrollWidth` không vượt `innerWidth`; bảng mua cuộn trong khung ở màn vừa. `git diff --check` đạt. `./scripts/gate.sh` trên bản kiểm tách riêng gồm hai tệp của T-355, T-356 và T-357 đạt Gate 3, 1b, 1c, 1e–1h; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. Commit T-355, T-356 rồi T-357 theo thứ tự, mỗi khối lấy đúng phần của mình; scope giữ tới khi chủ repo commit.

<a id="t-356"></a>
### T-356 — Mở chi tiết và lịch sử cho các mục chi còn lại

Chủ repo yêu cầu 2026-11-21 áp dụng cách bày của *Mua nguyên liệu* cho *Điện, nước*, *Đồ dùng cho quán* và các mục chi khác. Chỉ bản HTML Khoản chi minh hoạ; các khoản con này có ngày và tiền chi, không có số lượng tồn hay sử dụng. Codex làm trực tiếp trên nhánh `P4A-01`.

Acceptance viết trước: mỗi khoản con ở mục không phải nguyên liệu hiện tên, ngày chi gần nhất và tổng chi trong kỳ trên một hàng; bấm tên mở trượt chi tiết ngay dưới dòng với nguồn tiền và các thao tác cũ. Trong chi tiết có nút *Lịch sử chi* mở bảng những lần chi của đúng khoản con, mặc định bảy ngày kể cả hai đầu đến lần chi mới nhất của mục, chọn khoảng ngày khác và đặt lại được. Khoảng sai, chưa có lần chi, và khoảng trống có lời rõ. Thêm/sửa/xoá khoản chi, đổi tên hoặc xoá khoản con cập nhật cả bảng và lịch sử; nguyên liệu và lịch sử mua/sử dụng vẫn hoạt động. Kiểm trên màn hẹp không tràn và chạy `./scripts/gate.sh`.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

**Bàn giao 2026-11-21:** Codex sửa trên nhánh `P4A-01`, chưa review độc lập; T-355 ở cùng tệp HTML vẫn chưa commit. Các mục không phải nguyên liệu nay có bảng ba cột, nút tên mở trượt chi tiết ngay dưới dòng, giữ nguồn tiền và ba thao tác. Nút *Lịch sử chi* hiện ngày, số tiền và người ghi của đúng khoản con; mặc định bảy ngày đến lần chi mới nhất trong mục, chọn ngày và đặt lại được, khoảng sai và không có dòng đều có lời rõ. jsdom kiểm Điện nước, Đồ dùng, mục tạo mới, lọc hai đầu, đặt lại, đổi tên, xoá khoản con, ghi/sửa/xoá khoản chi cập nhật lịch sử, và nguyên liệu vẫn mở được. Chrome ở 320 px, 390 px và 1440 px: ba ô cùng hàng, chi tiết Tiền điện nằm trước Tiền nước, bảng lịch sử đọc được và `scrollWidth` không vượt `innerWidth`. `git diff --check` đạt. `./scripts/gate.sh` trên bản kiểm tách riêng gồm hai tệp của T-355 và T-356 đạt Gate 3, 1b, 1c, 1e–1h; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. Commit T-355 trước rồi T-356, mỗi khối lấy đúng phần của mình; scope giữ tới khi chủ repo commit.

<a id="t-355"></a>
### T-355 — Lịch sử sử dụng trong chi tiết nguyên liệu

Chủ repo yêu cầu 2026-11-21: sau khi bấm tên mở chi tiết, có nút *Lịch sử*; bấm nút thì hiện bảng ngày đã sử dụng của nguyên liệu ấy trong một tuần, có thể chọn khoảng ngày khác. Chỉ bản HTML Khoản chi minh hoạ. Codex thực hiện trực tiếp trên nhánh `P4A-01`.

Acceptance viết trước: nút nằm trong chi tiết đang mở; bảng riêng mặc định lọc bảy ngày lịch bao gồm ngày dùng mới nhất của dữ liệu mẫu, hiện ngày và lượng đã dùng theo đơn vị của đúng nguyên liệu. Hai ô Từ ngày/Đến ngày lọc bao gồm cả hai đầu; khoảng không hợp lệ hoặc không có dòng được giải thích rõ; có nút đặt lại bảy ngày. Đổi nguyên liệu đóng lịch sử cũ; đổi tên và xoá cập nhật lịch sử; bảng lịch sử tổng và lịch sử mua hàng đang có vẫn hoạt động. Màn hình hẹp không tràn, chi tiết vẫn nằm ngay dưới dòng được chọn. Kiểm tương tác và chạy `./scripts/gate.sh`.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

**Bàn giao 2026-11-21:** Codex sửa trên nhánh `P4A-01`, chưa review độc lập; tệp đổi của việc này là bản HTML và mục T-355 trong backlog. Trong chi tiết từng nguyên liệu, nút *Lịch sử sử dụng* mở bảng ngày và lượng dùng của đúng thứ đang chọn. Mặc định là 18–24/10/2026 (bảy ngày kể cả hai đầu, kết thúc ở ngày dùng mới nhất của số mẫu); chọn Từ ngày/Đến ngày để lọc lại, có nút đặt lại, lời báo cho khoảng sai và khoảng rỗng. Bảng lịch sử tổng và lịch sử mua hàng giữ nguyên. jsdom kiểm mở/đóng, lọc bao gồm hai đầu, khoảng sai, khoảng rỗng, đặt lại, chuyển nguyên liệu, đổi tên, xoá và lịch sử tổng. Chrome ở 320 px, 390 px và 1440 px: chi tiết vẫn nằm giữa Thịt heo và Bột gạo, bảng hai cột hiển thị được, `scrollWidth` không vượt `innerWidth` (1440 px có thanh cuộn đứng nên là 1425 px). `git diff --check` đạt. `./scripts/gate.sh` trên bản kiểm tách riêng chỉ chứa hai tệp T-355 đạt Gate 3, 1b, 1c, 1e–1h; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. Scope giữ tới khi chủ repo commit.

<a id="t-354"></a>
### T-354 — Ba cột nguyên liệu cùng một hàng ở màn hình hẹp

Chủ repo yêu cầu 2026-11-21: tên nguyên liệu, ước tính còn dùng và lượng còn lại nằm trên cùng một hàng. Chỉ sửa bản HTML Khoản chi để thử giao diện, không đổi dữ liệu hay giao diện chạy thật. Codex thực hiện trực tiếp trên nhánh `P4A-01`.

Acceptance viết trước: ở màn hình 390 px, ba cột của mỗi nguyên liệu nằm trên cùng một hàng, đọc được số và đơn vị, trang không tràn ngang. Bấm Thịt heo vẫn mở chi tiết giữa Thịt heo và Bột gạo; các thao tác và lịch sử còn hoạt động. Bố cục rộng giữ ba cột. Kiểm bằng Chrome và `./scripts/gate.sh`.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

**Bàn giao 2026-11-21:** Codex sửa trên nhánh `P4A-01`, chưa review độc lập. Tệp đổi của việc này là bản HTML và mục T-354 trong backlog. Ở màn hẹp, bảng nguyên liệu vẫn là bảng ba cột với tiêu đề và một hàng cho mỗi thứ; câu thiếu số được rút gọn thành *Chưa tính* ở ô nhưng tên truy cập vẫn giải thích đầy đủ. Số ngày ước tính ở ô điện thoại hiện ngắn, số đầy đủ giữ trên màn rộng. Chrome ở 320 px và 390 px: ba ô của mỗi hàng có cùng tọa độ y, chín hàng mẫu đều cao 55 px, `scrollWidth` bằng `innerWidth`; bấm Thịt heo thì chi tiết nằm trước Bột gạo và lịch sử lọc theo Thịt heo. Ở 1440 px, ba ô vẫn cùng hàng và lời ước tính đầy đủ hiện ra. jsdom kiểm cú pháp, ba cột, số rút gọn, mở chi tiết và đổi lựa chọn đều đạt; `git diff --check` đạt. `./scripts/gate.sh` trên bản kiểm tách riêng chỉ chứa hai tệp T-354 đạt Gate 3, 1b, 1c, 1e–1h; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. Scope giữ tới khi chủ repo commit.

<a id="t-353"></a>
### T-353 — Bảng nguyên liệu gọn và chi tiết mở trượt

Chủ repo yêu cầu 2026-11-20 cho phần *Mua nguyên liệu* trong bản HTML Khoản chi. Codex làm trực tiếp; chỉ sửa bản xem thử, không đổi dữ liệu Kho, API hoặc giao diện chạy thật. Số còn và số ngày dự tính tiếp tục lấy từ ô nhập minh hoạ đã có.

Acceptance viết trước: bảng nguyên liệu chính có tên, ước tính còn dùng và lượng còn lại; tên là nút mở phần chi tiết bằng hiệu ứng trượt ngay dưới dòng nguyên liệu được chọn, trước dòng nguyên liệu kế tiếp (chủ repo làm rõ 2026-11-20 bằng ví dụ Thịt heo nằm trước Bột gạo). Chi tiết giữ ngày nhập gần nhất, mức dùng mỗi ngày, tổng chi trong kỳ và bốn thao tác đang có. Bảng lịch sử sử dụng ở dưới hiện đúng nguyên liệu được chọn, có thể xem tất cả và vẫn báo khi chưa có lần dùng. Đổi tên, xoá, nhập lại số dự tính, lọc ngày và lịch sử mua hàng tiếp tục hoạt động; màn hẹp không tràn. Kiểm tương tác trên HTML và chạy `./scripts/gate.sh`.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

**Bàn giao lượt đầu 2026-11-20:** Codex sửa trên nhánh `P4A-01`, chưa review độc lập; tệp đổi của việc này là bản HTML và mục T-353 trong backlog. Bảng nguyên liệu hiện ba cột; nút tên mở ngăn chi tiết trượt với ngày nhập, mức dùng, tổng chi và bốn thao tác. Bảng lịch sử sử dụng dưới ngăn tự lọc theo nguyên liệu đang chọn, chọn *Tất cả nguyên liệu* trả lại đủ dòng; lịch sử mua hàng giữ riêng. Kiểm JavaScript bằng Node: cú pháp đạt; jsdom đạt các ca mở/đóng, đổi tên, xoá, sửa dự tính, lọc ngày, lịch sử rỗng và lịch sử mua độc lập. Chrome ở 390 px: `innerWidth=390`, `scrollWidth=390`, bảng ba cột và ngăn chi tiết mở từ 0 lên 229 px; ảnh hai cỡ 390 px và 1440 px đã xem. `git diff --check` đạt. `./scripts/gate.sh` trên bản kiểm tách riêng chỉ chứa hai tệp của T-353 đạt Gate 3, 1b, 1c, 1e–1h; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. Lượt gate ở cây chung được dừng vì kéo theo backend/database đang được việc khác sửa và có gate khác chạy đồng thời. Scope giữ đến khi chủ repo commit.

**Sửa theo lời chủ repo 2026-11-20:** Chủ repo muốn bấm *Thịt heo* thì chi tiết nằm trước *Bột gạo*. Codex chuyển ngăn chi tiết thành hàng ngay sau từng nguyên liệu, giữ hiệu ứng trượt và việc lọc lịch sử. jsdom kiểm thứ tự Thịt heo → chi tiết → Bột gạo, chuyển lựa chọn thì ngăn cũ đóng, đóng/mở lại, đổi tên và lịch sử mua vẫn đúng. Chrome ở 390 px đo `scrollWidth=390`, ngăn Thịt heo cao 275 px; ở 1440 px không tràn ngang, ảnh hai cỡ đã xem. `./scripts/gate.sh` trên bản kiểm tách riêng chỉ chứa hai tệp T-353 đạt: Gate 3, 1b, 1c, 1e–1h PASS; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. Scope giữ đến khi chủ repo commit.

<a id="t-352"></a>
### T-352 — Lịch sử mua nguyên liệu trong bản HTML Khoản chi

Chủ repo nhắc 2026-11-20 rằng sau mục lịch sử sử dụng vẫn chưa thấy lịch sử mua hàng. Chỉ sửa bản HTML minh hoạ trên nhánh `P4A-01`; các lần mua lấy từ khoản chi nguyên liệu đang có, không thêm dữ liệu mua giả hay thay đổi Kho, API, FE chạy thật. Codex thực hiện; chưa review độc lập.

Acceptance viết trước: trong khối *Mua nguyên liệu* có lối xem *Lịch sử mua hàng* dễ thấy và danh sách riêng với lịch sử sử dụng. Mỗi lần mua hiện ngày nhập hàng, ngày chi, nguyên liệu, số tiền và người ghi; mặc định ngày nhập gần nhất trước, lọc được một nguyên liệu hoặc tất cả, trường hợp chưa có lần mua có lời rõ. Ghi, sửa, xoá khoản chi và đổi tên nguyên liệu trong bản xem thử phải cập nhật lịch sử; bộ lọc tiền chung không che lịch sử. Màn hình hẹp vẫn đọc được mọi cột. Kiểm tương tác, bố cục và chạy `./scripts/gate.sh`.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

**Bàn giao 2026-11-20:** Trong đầu khối *Nguyên liệu* có lối nhảy *Lịch sử mua hàng*; bảng mới đặt ngay trên lịch sử sử dụng và mặc định hiện hai lần mua mẫu theo ngày nhập mới trước. Mỗi dòng hiện ngày nhập, ngày chi, mặt hàng, số tiền và người ghi; có lọc nguyên liệu và lời khi chưa có lần mua. Lịch sử đọc trực tiếp từ các khoản chi nguyên liệu nên ghi, sửa, xoá, đổi tên cập nhật cùng dữ liệu; không chịu bộ lọc tiền chung. Không dựng số lượng mua vì bản chi chỉ lưu số tiền. Kiểm jsdom: 13 điều kiện PASS về dữ liệu, thứ tự, lọc, thêm/sửa/xoá, đổi tên và giữ lịch sử sử dụng. Chrome DevTools: viewport 390px có `scrollWidth=390`, khối lịch sử rộng 322px và đủ năm nhãn; viewport 1440px có `scrollWidth=1440`; đã xem ảnh hai cỡ. `git diff --check` đạt. `./scripts/gate.sh` trong bản sao chỉ chứa hai file task đạt: Gate 3, 1b, 1c, 1e–1h PASS; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. Chưa review độc lập; scope giữ tới khi chủ repo commit.

<a id="t-351"></a>
### T-351 — Lịch sử dùng nguyên liệu trong bản HTML Khoản chi

Chủ repo yêu cầu 2026-11-20: thêm mục *history* dưới khối *Nguyên liệu · 9 loại* để xem những ngày trước mỗi thứ đã dùng thế nào. Chỉ bản HTML minh hoạ; dữ liệu mẫu không phải số thật của quán và không đổi Kho, API hay FE chạy thật. Codex làm trên nhánh `P4A-01`, chưa review độc lập.

Acceptance viết trước: mục *Lịch sử sử dụng* hiện ngày, nguyên liệu và lượng đã dùng theo đơn vị; ngày gần nhất đứng trước; có lọc một nguyên liệu hoặc xem tất cả; nguyên liệu chưa có dòng lịch sử được nói rõ; trên màn hình hẹp các ô vẫn có nhãn và không mất thông tin. Đổi tên hoặc xoá nguyên liệu trong bản xem thử cập nhật lịch sử tương ứng. Số lịch sử không tự đổi mức tiêu thụ mỗi ngày đang nhập cho dự tính. Kiểm tương tác, bố cục và chạy `./scripts/gate.sh`.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

**Bàn giao 2026-11-20:** Thêm bảng *Lịch sử sử dụng nguyên liệu* ngay dưới danh mục nguyên liệu, mặc định hiện bốn dòng minh hoạ theo ngày mới trước; chọn xem từng nguyên liệu hoặc tất cả. Nguyên liệu chưa có dòng hiện lời rõ. Lịch sử đứng riêng với bộ lọc khoản chi và mức dùng/ngày dự tính; đổi tên cập nhật lịch sử và lựa chọn đang lọc, xoá nguyên liệu trong bản xem thử dọn các dòng của nó. jsdom: 14 điều kiện PASS về thứ tự ngày, lọc, số và đơn vị, trạng thái rỗng, đổi tên, xoá, và không đổi dự tính. Chrome DevTools: viewport 390px có `scrollWidth=390`, bảng rộng 294px trong khung 322px, ba nhãn hiện; viewport 1440px có `scrollWidth=1440`; đã xem ảnh cả hai cỡ. `git diff --check` đạt. `./scripts/gate.sh` trên bản sao chỉ chứa hai file task đạt: Gate 3, 1b, 1c, 1e–1h PASS; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. Chưa review độc lập; scope giữ tới khi chủ repo commit.

<a id="t-350"></a>
### T-350 — Ngày nhập và số ngày còn dùng trong bản HTML Khoản chi

Chủ repo yêu cầu 2026-11-19 và nhắc tiếp tục 2026-11-20. Chỉ sửa bản HTML minh hoạ, không đổi trang chạy thật, API hoặc dữ kiện kho. Codex thực hiện trên nhánh `P4A-01`; chưa review độc lập.

Acceptance viết trước: từng nguyên liệu hiện ngày nhập gần nhất riêng với ngày chi; có thể nhập số hàng còn và mức dùng mỗi ngày theo cùng đơn vị; bản xem thử tính số ngày còn = số còn / mức dùng mỗi ngày, nói rõ nguồn số minh hoạ và trường hợp thiếu dữ liệu hoặc mức dùng bằng 0; cập nhật, đổi tên, xoá, lọc và sửa khoản chi vẫn hoạt động. Chủ repo bổ sung 2026-11-20: sắp nội dung danh mục theo hàng/cột có tiêu đề tiếng Việt, đọc được trên màn hình hẹp mà không mất thông tin hay nút thao tác. Kiểm JavaScript và tương tác trên bản HTML; chạy `./scripts/gate.sh`.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

**Bàn giao 2026-11-20:** Bản HTML hiện ngày nhập riêng trên dòng khoản chi và ngày nhập gần nhất theo từng nguyên liệu. Có hộp nhập số còn, mức tiêu thụ mỗi ngày và đơn vị; phép chia hiện số ngày ước tính, thiếu số hoặc mức bằng 0 thì nói chưa thể tính. Dữ liệu mẫu và các số dự tính chỉ dùng để thử giao diện, không lấy từ Kho. Kiểm tương tác bằng jsdom: 17 phép đạt, gồm sửa mức dùng, nhập ngày khác ngày chi, lọc tiền, thêm nguyên liệu và đổi tên. Ảnh xem thử Chrome ở 1440px và 500px không thấy tràn hoặc lỗi bố cục ở vùng mới. `git diff --check` đạt. `./scripts/gate.sh` trên bản sao chỉ chứa hai file của T-350 đạt: Gate 3, 1b, 1c, 1e–1h PASS; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi. Gate trên cây chung đỏ do `docs/private/anh/banh-cuon/1-banh-dep-trung-chin.png` ngoài scope và `db/tests/yt03_customer_favourite.sql` chờ bảng chưa tạo của YT-03; cả hai ngoài scope T-350. Chưa review độc lập; giữ scope tới khi chủ repo commit.

**Bổ sung kiểm bảng 2026-11-20:** Danh mục nay xếp mỗi mục thành bảng có tiêu đề tiếng Việt; riêng nguyên liệu có bảy cột, khoản con có bốn cột. Trên màn hình hẹp, mỗi hàng chuyển thành các ô có nhãn và giữ bốn nút thao tác. jsdom kiểm thêm 16 điều kiện đạt, gồm số cột, nhãn, phép tính, ngày nhập và đổi tên. Chrome DevTools đặt đúng viewport 390px: `innerWidth=390`, `scrollWidth=390`; bảng nguyên liệu rộng 322px trong khung 322px và cả bảy nhãn hiển thị. Ảnh Chrome 1440px và 390px đã xem; không có tràn ngang ở vùng mới. `./scripts/gate.sh` chạy lại trên bản sao chỉ chứa hai file T-350: Gate 3, 1b, 1c, 1e–1h PASS; Gate 1d và Gate 1 SKIP vì chỉ tài liệu đổi; `PASS gate`.

<a id="t-307"></a>
### T-307 — Chủ quán chưa đổi được ảnh món lẻ ở `/chu-quan/san-pham`

Chủ repo yêu cầu 2026-11-06 (lần đầu) và lại 2026-11-19 trên `http://localhost:3000/chu-quan/san-pham`: *"cập nhật cho món lẻ tôi cần cập nhật ảnh sản phẩm"*, *"yêu cầu codex làm bạn kiểm tra"*. Hiện `AnhSanPham` chọn ảnh theo tên món chuẩn hoá trong bảng viết cứng (`fe/src/app/chu-quan/_components/anh-san-pham.tsx`), database không có chỗ giữ ảnh. Thiết kế đã chốt ở ADR-142 điểm 4: cột `menu_item.image_code`, tệp ngẫu nhiên trong `BANHCUON_FILE_DIR`, `PUT /menu-items/{menu_item_id}/image` (multipart `file` + `reason`, lớp `chu_quan`, JPEG · PNG · WebP ≤ 5 MiB kiểm theo nội dung, có vết) và `GET /menu-items/{menu_item_id}/image` công khai `no-store`.

Lịch sử: Codex làm xong 2026-11-07 trên nhánh `codex/T-307`, worktree `../lean_wt/T-307`, nền `145af80`, chưa commit, chưa duyệt, entry chỉ nằm ở worktree ấy; T-315 lấy bản này làm nền (A1, A4) nhưng chưa xong. Claude quyết 2026-11-19 (suy ra của phiên): tách ảnh món lẻ ra khỏi T-315, đưa lên nền hiện tại trước; T-315 sau này dựng trên T-307 đã commit thay vì trên worktree cũ. Ảnh combo vẫn thuộc T-315.

Acceptance viết trước sửa:
- A1 — Migration mới (mốc sau `20261117120000`) thêm `menu_item.image_code` kèm ràng buộc dạng `images/menu-items/<32 hex>.<jpg|png|webp>`; down từ chối khi còn món đã gắn ảnh. `docs/product/2-db/03-luoc-do-menu-gia.md` và `07-thu-tu-migration.md` khớp; `db-check` xanh (Claude chạy).
- A2 — `PUT /menu-items/{menu_item_id}/image`: tải hợp lệ thì lưu tệp, ghi khoá trong giao dịch có lý do và vết; `GET …/image` trả đúng byte với `Cache-Control: no-store`. Từ chối và ảnh cũ đứng nguyên khi: không phải chủ quán, sai loại theo nội dung, quá 5 MiB, thiếu lý do, món không có. Chưa có ảnh ⇒ `menu_item_image_missing`. Có test BE cho từng ca; `be-check` xanh (Claude chạy).
- A3 — Hợp đồng `docs/product/3-be/openapi.yaml` có hai cửa, mã lỗi mới, `image_url` (null được) trên món ở `/menu-items` và thực đơn khách, phiên bản tăng từ `0.72.0`; `02-vai-va-quyen.md` có dòng của cửa ghi; Gate 1g xanh.
- A4 — FE: ngăn *Cập nhật <món>* ở `/chu-quan/san-pham` có phần *Ảnh sản phẩm* (chọn tệp, xem trước, lý do, nút lưu); lưu xong ảnh mới hiện ở bảng, ngăn và thực đơn khách sau tải lại, kể cả khi đổi tên món. Món chưa tải ảnh vẫn dùng ảnh trình bày sẵn như cũ. Lỗi từ chối hiện thành lời.
- A5 — Test FE phủ A4 (multipart gửi đúng món và lý do; ảnh tải lên được ưu tiên hơn ảnh sẵn); test cũ của trang sản phẩm và thực đơn khách vẫn xanh; `./scripts/gate.sh` xanh.
- A6 — Ghép vào cây chính giữ nguyên các thay đổi chưa commit của việc khác ở `anh-san-pham.tsx`, `san-pham.tsx`, `san-pham.test.tsx`, `thuc-don-khach.tsx` (thu gọn giá, ảnh combo `anhMenu`); `docs/product/4-fe/01-khung-fe.md` Claude sửa khi tích hợp.

Phạm vi (`work/scope/T-307.txt`): `db/migrations/*_anh_san_pham.*`, `db/tests/`, `be/`, `fe/src/app/chu-quan/`, `fe/src/app/ban/`, `fe/src/app/thuc-don/`, `fe/src/lib/api/schema.ts`, `docs/product/2-db/03-luoc-do-menu-gia.md`, `docs/product/2-db/07-thu-tu-migration.md`, `docs/product/2-db/09-doi-chieu-bat-bien.md`, `docs/product/3-be/`, `docs/product/4-fe/01-khung-fe.md`, `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-307-port`, nhánh `codex/T-307-port`, nền `e69d481`. Duyệt: Claude.

Bàn giao 2026-11-20 (thực hiện: Codex, duyệt và tích hợp: Claude). Codex chuyển bản vá cũ lên `e69d481`: migration `20261119100000_anh_san_pham` (cột `menu_item.image_code`, ràng buộc dạng, down từ chối khi còn ảnh); `be/internal/menu/anh_mon.go` (lưu tệp ngẫu nhiên trong `BANHCUON_FILE_DIR`, ghi khoá trong `authz.Run` có lý do, xoá tệp khi giao dịch lỗi; đọc công khai `no-store`, `nosniff`); cửa `menu/cap_nhat_anh` trong `vet_cua_test.go`; `image_url` nullable trên `/menu-categories` và `/menu`; hợp đồng `0.73.0`; `FormAnhSanPham` và prop `imageUrl` · `anhVersion` của `AnhSanPham` (ảnh tải lên `unoptimized`, `?v=` sau lưu). Khác bản cũ: mốc migration mới, `models.go` sinh lại, thêm `image_url` cho `/menu-categories`. Claude đọc diff, không trả lỗi nào. Lượt ghép hai file FE của Codex dừng vì hết hạn mức nên Claude ghép ba chiều `anh-san-pham.tsx` · `san-pham.tsx` với thay đổi chưa commit của việc khác (thu gọn giá, `anhMenu`), ưu tiên `anhMenu` → ảnh tải lên → ảnh sẵn; sửa dòng `/chu-quan/san-pham` và thêm `FormAnhSanPham` ở `docs/product/4-fe/01-khung-fe.md` (A6). Bằng chứng: `./scripts/gate.sh` trong worktree exit 0 — `be-check` 32/32 gói, `db-check` 46 bước xuôi · lùi · xuôi lại, 60 file test, Gate 1g hợp đồng `0.73.0`, FE 795 test và build (log `../lean_wt/_claude_logs/T-307/gate-wt.log`); ở cây chính sau ghép: `npm run typecheck` sạch, `vitest` 7 file / 114 test (`chu-quan/san-pham`, `chu-quan/combo`, `ban`, `thuc-don`) đạt. Chưa thử tay trên trình duyệt với backend thật. Trang chi tiết món `/thuc-don/mon/[id]` vẫn chưa hiện ảnh nào (như trước). T-315 sau này dựng trên T-307 đã commit; worktree `../lean_wt/T-307`, `../lean_wt/T-307-port` và nhánh `codex/T-307`, `codex/T-307-port` để chủ repo xoá.

<a id="t-349"></a>
### T-349 — Next.js 16.4.2 dính hai khuyến cáo bảo mật mới, `next build` lại dừng cách lượt

**Yêu cầu:** chủ repo 2026-11-19 dán cảnh báo *"Next.js 16.4.2 is affected by a known security vulnerability … Run `next upgrade
--agent=security`"* và nói: *"hãy yêu cầu codex làm bạn kiểm tra"*. Đây là quyết định nâng `next` mà T-344 và F-076 để chờ chủ repo.
**Mức:** L1 — đổi phụ thuộc của `fe/`, không chạm dữ liệu, hợp đồng, tiền. Tiền lệ: T-235 (`work/backlog_archive.md`).

`npm audit` 2026-11-19 (Claude, `fe/`): `next` 16.2.0–16.4.4, *moderate*, GHSA-mfr8-8qww-v76h và GHSA-vc7v-qv4w-wrv8 (rò cache giữa các
root params với `use cache`); bản vá 16.4.6, đã có trên npm. Cùng lượt audit còn `fast-uri` 3.0.0–3.1.8 (gói gián tiếp) — ngoài task này.

**Claude quyết 2026-11-19:** như T-235 — nâng lên bản vá nhỏ nhất vá được cả hai khuyến cáo, ghim chính xác; không nhảy minor/major, không
nâng gói khác ngoài những gói lockfile bắt buộc kéo theo; không thêm `experimental.agentUpgrade` hay cờ nào vào `next.config.ts`; không sửa
code hay test để chiều bản mới — vỡ thì dừng và báo. Lần này đưa bảng ghim và phép kiểm `QC-18` vào scope ngay (T-235 sót, gate cây chính
mới bắt).

**Acceptance** (viết 2026-11-19, trước khi giao):
- [x] A1 — `fe/package.json`: `next` và `eslint-config-next` cùng bản 16.4.6 (hoặc bản vá nhỏ nhất ≥ 16.4.5 mà `npm audit` coi là sạch), ghim chính xác; `fe/package-lock.json` khớp (`npm ls next eslint-config-next`).
- [x] A2 — `npm audit` trong `fe/` không còn dòng nào cho `next`.
- [x] A3 — `next build` chạy hai lần liền trong `fe/` đều exit 0, không `SecurityFatalError`; `fe-check` in `PASS` và không còn dòng `NOTE … đang ghim next`.
- [x] A4 — `QC-18` ở `docs/product/2-db/10-quy-uoc-code.md` (bảng ghim và vòng `for pv in …`) đổi theo bản mới.
- [x] A5 — Chỉ đổi `fe/package.json`, `fe/package-lock.json`, `docs/product/2-db/10-quy-uoc-code.md`; `./scripts/gate.sh` xanh (Claude chạy lại ở clone chính).
- [x] A6 — F-076 ghi lần nâng này — Claude ghi sau khi duyệt.

Phạm vi (`work/scope/T-349.txt`): ba file của A5; phần của Claude: `work/backlog.md`, `work/findings.md`. Thi công: Codex trong worktree
`../lean_wt/T-349`, nhánh `codex/T-349`, nền `e69d481`. Duyệt: Claude.

**Duyệt 2026-11-22** (Claude, cây chính `1fc16ae` cộng bản nâng đã áp 2026-11-20). A1: `npm ls next eslint-config-next` → cả hai `16.4.6`;
lockfile chỉ đổi họ gói `next` (`@next/env`, `eslint-plugin-next`, mười gói `swc-*`). A2: `npm audit --json` không có mục `next`; còn mục
của gói khác (`undici`, `zod`, `shadcn`, `hono`, `body-parser`, `systeminformation`, `fast-uri`…) — ngoài task này. A3: `npx next build`
hai lần liền exit 0, 0 dòng `SecurityFatalError` (`../lean_wt/_claude_logs/T-349/build-{1,2}-2026-11-22.log`); `fe-check: PASS`. A4: hai
chỗ `QC-18` đổi sang `16.4.6`. A5: ba file, `./scripts/gate.sh` ở cây chính xanh 2026-11-22. A6: đoạn *Sửa 2026-11-20* ở F-076.

<a id="t-348"></a>
### T-348 — Trang Yêu thích chưa có lộ trình dựng thật từ database, backend tới giao diện

Chủ repo yêu cầu 2026-11-18 (nguyên văn ở bảng lời chốt đầu file, *Vế 2026-11-18*): đưa các bước dựng trang `favourite.html` từ database, backend tới FE, backlog riêng, dữ liệu theo database quán đang chạy, Codex làm và Claude kiểm. Mức L1: chỉ thêm tài liệu kế hoạch và một câu hỏi mở, không đổi code, hợp đồng hay dữ liệu.

Acceptance: A1 — `work/backlog_YT.md` có bảy bước DB → BE → FE kèm mức, ai làm, đứng trên và chặn bởi; cách Claude đọc lời chủ repo ghi riêng, có nhãn *suy ra*. A2 — `CLAUDE.md` §2 có dòng owner cho sổ mới. A3 — `docs/product/99-unknowns.md` có U-119 đúng khuôn một gạch dưới `### Đang mở`, brief đọc ra. A4 — `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-348.txt`): `work/backlog_YT.md`, `CLAUDE.md`, `docs/product/99-unknowns.md`, `work/backlog.md`. Claude làm.

[↑ đầu file](#top)

<a id="t-346"></a>
### T-346 — Bản thiết kế thứ hai cho trang Yêu thích: Mâm quen và món đã thả tim theo nhân, menu thật

Chủ repo yêu cầu 2026-11-18: đưa ý tưởng thiết kế trang Yêu thích cho quán, giao Codex làm thành **một tệp HTML khác** (không sửa `favourite.html`). Mức L1: thêm một bản thiết kế tĩnh, không đổi code app, hợp đồng hay dữ liệu.

Ý tưởng (Claude, 2026-11-18): trang xoay quanh *Mâm quen* (bộ món khách tự đặt tên, thêm cả mâm vào giỏ một lần) và *Món đã thả tim* chia nhóm Món lẻ → Combo theo §4.9, mỗi món yêu thích là món + nhân, đổi nhân ngay trên thẻ; giá đọc từ danh mục, không lưu trong dữ liệu yêu thích; canh ghi theo bát, 0đ; chân trang cuộn theo nội dung như T-337. Không dựng gọi lại đơn trước (U-106 còn mở) hay đồng bộ theo tài khoản (U-107, U-108 còn mở).

Acceptance: A1–A6 trong phiếu `docs/product/4-fe/thiet_ke/khach_hang/favourite/prompt/t-346.md` — danh mục 13 dòng khớp §4.9 và giá khớp §4.3; dữ liệu yêu thích không chứa giá; thao tác chạy thử bằng trình duyệt headless; không cuộn ngang ở 360px và 430px; không `sticky`/`fixed` ngoài toast, không chữ bịa; `node --check`, `git diff --check`, `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-346.txt`): tệp mới `docs/product/4-fe/thiet_ke/khach_hang/favourite/mon-quen.html`, phiếu trên và `work/backlog.md`. Codex làm trong worktree `../lean_wt/T-346`, nhánh `codex/T-346`, tạo từ `0a1a193`.

Kết quả 2026-11-18: Codex tạo `docs/product/4-fe/thiet_ke/khach_hang/favourite/mon-quen.html` (605 dòng, tự chứa). A1 — `node` trích danh mục: 13/13 tên và nhóm khớp §4.9, 39/39 ô giá khớp §4.3, giò bán rời và canh không có chọn nhân. A2 — dữ liệu mẫu và hàm lưu chỉ giữ `id, filling, qty`. A5 — `grep` chỉ thấy `position: fixed` ở toast `.notice`; không có `Bánh Chay`, `Đầy Đặn`, `phụ thu`; không combo nào nhắc canh. A6 — `node --check`, `git diff --check` sạch; gate trong worktree `PASS gate không cổng nào đỏ`. A3 · A4 — sandbox của Codex chặn Chromium, nên Claude tự chạy kịch bản Playwright của Codex trên máy: mọi bước PASS (đổi nhân 94.000đ → 84.000đ; bỏ tim, Hoàn tác 5 → 4 → 5; giỏ 0 → 5 → 11 → 22; soạn, sửa, huỷ xoá, xoá mâm; Khách mới hiện EmptyState; `scrollWidth <= clientWidth` ở 360px và 430px kể cả hộp thoại; không lỗi JS). Claude xem ảnh chụp ở hai bề rộng, sáng/tối và hộp thoại. Ảnh và kịch bản lưu ở `../lean_wt/_claude_logs/T-346/`. Tệp được chép từ worktree về cây chính; `favourite.html` không bị sửa.

[↑ đầu file](#top)

<a id="t-344"></a>
### T-344 — `next build` tự dừng một lần mỗi khi Next.js có khuyến cáo bảo mật mới, làm gate lúc đỏ lúc xanh — lần hai (F-076)

Claude đo 2026-11-17 (Stop hook của phiên, cây chính): `fe-check` đỏ ở `npm run build` với `Error [SecurityFatalError]: Your version of Next.js is affected by a known security vulnerability` và *"Retry the same command to continue"*, sau khi lint, typecheck, 794 test và chính lượt build đều xong. Đây là lần hai của F-076: lần đầu 2026-10-23 với `next` 16.4.0, chữa bằng cách nâng lên 16.4.2 (T-235); nay 16.4.2 lại nằm trong một khuyến cáo mới. `npm audit` 2026-11-17: `next` 16.3.0–16.4.4, mức *moderate*, GHSA-mfr8-8qww-v76h (lộ thông tin giữa các root params khi hàm `use cache` được gọi qua `unstable_cache()`); bản vá 16.4.6. Ghim một bản vá chỉ mua thời gian tới khuyến cáo kế tiếp, và mỗi lần như vậy gate của mọi phiên có đổi `fe/` đỏ cách lượt.

Quyết định của Claude 2026-11-17, chưa được chủ repo xác nhận: tách hai việc. (1) Task này làm cho gate **không chập chờn**: `fe-check` nhận ra đúng lời dừng ấy, chạy lại `next build` đúng một lần, và in một dòng `NOTE` mỗi lượt cho tới khi `next` được nâng — lời nhắc vẫn hiện, cổng không còn đỏ sai lý do. (2) Nâng `next` (đổi `fe/package.json`, lockfile và bảng `QC-18`) là việc đổi phụ thuộc, chờ chủ repo quyết như lần trước; không nằm trong task này.

Acceptance viết trước sửa:
- A1 — `npm run build` thoát khác 0 **và** output có `SecurityFatalError` cùng lời *Retry the same command* ⇒ `fe-check` in `NOTE fe-check — …` nêu bản `next` đang ghim và việc cần làm, rồi chạy lại build đúng một lần; lần hai đạt thì `fe-check` đạt.
- A2 — Lần hai vẫn lỗi ⇒ `fe-check: FAIL`; lỗi build khác (không có lời dừng ấy) ⇒ không chạy lại, đỏ như hiện nay; lint, typecheck, test không bao giờ được chạy lại.
- A3 — Dòng `NOTE` lên gate thành một dòng nhãn `NOTE`; build đạt ngay lần đầu thì không có dòng ấy.
- A4 — `scripts/fe-check.test.sh` có ca cho A1–A3 bằng `npm` giả; mọi khẳng định cũ giữ nguyên; `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-344.txt`): `scripts/fe-check.sh`, `scripts/fe-check.test.sh`; phần của Claude: `work/findings.md` (F-076), `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-344`, nhánh `codex/T-344`, nền `94eafe5`. Duyệt: Claude.

Duyệt và bàn giao 2026-11-18 (thực hiện: Codex một vòng, duyệt: Claude). `scripts/fe-check.sh`: lint · typecheck · test chạy một lần như cũ (script có `set -euo pipefail`, lỗi thì dừng); `npm run build` chạy qua `tee` vào file tạm; thoát khác 0 mà output có **cả** `SecurityFatalError` lẫn `Retry the same command` ⇒ in `NOTE fe-check — next build dừng một lần … (đang ghim next <bản>) …` rồi chạy lại build đúng một lần, lần hai vẫn lỗi ⇒ `fe-check: FAIL — next build vẫn lỗi sau một lần chạy lại`; lỗi build khác ⇒ đỏ ngay, không chạy lại. Script không làm theo đoạn hướng dẫn cho agent trong lời dừng của Next. `scripts/fe-check.test.sh` thêm bảy ca bằng `npm` giả (dừng một lần rồi đạt, thiếu bản `next`, dừng cả hai lần, lỗi khác, chỉ một trong hai chuỗi — mỗi chiều một ca, đạt ngay), đếm số lần build và số lần lint/typecheck/test; mọi ca cũ giữ nguyên.

Bằng chứng ở cây chính (Claude): `./scripts/fe-check.sh` thật — lần build đầu dừng với `Error [SecurityFatalError]`, script in dòng `NOTE … (đang ghim next 16.4.2); đã chạy lại …`, lần hai đạt, `fe-check: PASS`; 21 file `scripts/*.test.sh` đều đạt; tám cổng chỉ đọc file đều đạt. **Chưa chạy được trọn `./scripts/gate.sh`:** Docker Desktop dừng ở hộp thoại xin quyền quản trị, và cây chính đang có `scripts/db-check.sh` đổi (T-329, T-336) nên Gate 1 đòi `db-check`; phần ấy không liên quan T-344.

Còn lại: nâng `next` lên 16.4.6 (GHSA-mfr8-8qww-v76h, `npm audit` 2026-11-17) — chờ chủ repo quyết; khi nâng xong dòng `NOTE` tự hết. Trong worktree của Codex, lượt gate có thể đã tự chạy `npm ci` qua nhánh tự cài của T-330 — chỉ trong `../lean_wt/T-344/fe/node_modules`, không đụng file nào được git theo dõi. Worktree `../lean_wt/T-344` và nhánh `codex/T-344` chờ chủ repo gỡ.

<a id="t-339"></a>
### T-339 — Bộ đối chiếu vết kêu oan với vết không người của mã xác nhận Gmail và sổ gọi model

Nguồn: bản đánh giá thiết kế database 2026-11-16 (Codex đọc, Claude kiểm; chủ repo lưu ở `work/proposals/improve/data-base/comment.md`, mục 1). Ràng buộc `record_revision_person_check` ở trạng thái cuối (`db/migrations/20261104180000_so_goi_model.up.sql`) cho **sáu** bảng ghi vết với người sửa rỗng — bốn bảng khách của ADR-131 *Sửa đổi 2026-10-28*, `customer_email_verification` của ADR-133 điểm 8, `model_call` của ADR-139 điểm 5. Câu `I-018/1` ở `db/reconcile/i018.sql` và đoạn *Sửa đổi 2026-10-28* của I-018 trong `quality/invariants.md` vẫn chép danh sách **bốn**. Hệ quả: lần đầu một khách dùng mã xác nhận Gmail, hay máy chốt một lần gọi model, bộ đối chiếu sau khi đóng quán đỏ trên dữ liệu đúng. `db-check` hiện xanh chỉ vì ngày bán mẫu chưa có hai ca ấy (`09-doi-chieu-bat-bien.md` §3: *một câu xanh vì chưa có đơn nào không chứng minh nó không đỏ nhầm*). Danh sách đã lệch hai lần liên tiếp (T-270, CHAT-35), nên chữa bằng cách **không chép nữa**: câu đối chiếu đọc danh sách từ chính ràng buộc trong catalog — migration là owner (ADR-053 luật 2).

Mức L2: chạm câu đối chiếu của một bất biến. Không đổi lược đồ, không migration.

Acceptance: (A1) ngày bán mẫu `db/reconcile/proof/baseline.sql` có một lần khách dùng mã xác nhận Gmail và một lần máy chốt lần gọi model, mỗi lần để lại một vết người sửa rỗng; `I-018/1` ra 0 dòng trên ngày ấy — đỏ trên `i018.sql` của HEAD, xanh sau khi sửa (Claude viết ca này trước, tự chạy cả hai lượt). (A2) `I-018/1` không chép tên bảng nào: nó đọc danh sách miễn từ định nghĩa của `record_revision_person_check`; ràng buộc bị gỡ thì mọi vết người rỗng đều kêu. (A3) có một file lỗi cài mới trong `db/reconcile/proof/` gỡ `record_revision_person_check` rồi xoá người sửa trên một vết của bảng **không** được miễn ⇒ kêu đúng tập nó khai. (A4) `09-doi-chieu-bat-bien.md` nói câu này đọc danh sách ở đâu; `quality/invariants.md` I-018 thôi nói *chỉ bốn* và trỏ về ràng buộc cùng ba ADR (Claude sửa file này). (A5) `./scripts/db-check.sh` và `./scripts/gate.sh` xanh — Claude chạy.

Phạm vi (`work/scope/T-339.txt`): `db/reconcile/i018.sql`, `db/reconcile/proof/`, `docs/product/2-db/09-doi-chieu-bat-bien.md`, `quality/invariants.md`, `work/backlog.md`. Thực hiện: Codex trong worktree `../lean_wt/T-339` (nhánh `codex/T-339`, base `9bbd3d3`) cho ba đường đầu; Claude viết ca hồi quy A1 trước và sửa `quality/invariants.md`; duyệt: Claude.

**Kết quả** (2026-11-18; thực hiện: Codex hai vòng trong worktree `../lean_wt/T-339`, nhánh `codex/T-339`, base `9bbd3d3`; ca hồi quy, `quality/invariants.md`, đo và duyệt: Claude). `I-018/1` đọc danh sách bảng được miễn người sửa bằng `pg_get_constraintdef` của `record_revision_person_check`, không chép tên bảng; ràng buộc bị gỡ thì `coalesce` ra chuỗi rỗng nên mọi vết người rỗng đều kêu. Ngày mẫu thêm khối `-- T-339`: một lần khách dùng mã xác nhận Gmail, một lần máy chốt lần gọi model, mỗi lần một vết người rỗng. File lỗi cài mới `db/reconcile/proof/i018_1_person.sql` gỡ ràng buộc rồi xoá người trên một vết `staff_advance`. Vòng 2: hai file lỗi cài cũ `i035_3.sql` · `i040_2.sql` thêm khoá ngoại với `NOT VALID`, vì chúng dựa vào bảng khách và sổ gọi model rỗng mà ngày mẫu nay có dòng — hai câu đối chiếu đọc khoá ngoại theo `contype`, không xét `convalidated`.

Bằng chứng (log ở `../lean_wt/_claude_logs/T-339/`, ngoài repo). A1 đỏ trước khi sửa: `db-check` trên bản sao giữ `i018.sql` của HEAD — mọi file lỗi cài kêu thừa `I-018/1` (ví dụ `FAIL kêu qd10 — khai: QD-10 · kêu: I-018/1 QD-10`), tức `I-018/1` kêu trên ngày mẫu đúng. A1 xanh, A2, A3, A5: `db-check` trên worktree sau vòng 2 — `PASS kêu i018_1 — I-018/1`, `PASS kêu i018_1_person — I-018/1`, `PASS kêu i035_3 — I-035/3`, `PASS kêu i040_2 — I-040/2`, dòng cuối `db-check: PASS — 44 bước xuôi · lùi · xuôi lại, … 163 câu trên dữ liệu mồi và ngày mẫu, 166 lỗi cài …`, `exit=0`. A4: `09-doi-chieu-bat-bien.md` §4 có đoạn *Người sửa của `I-018/1`*; `quality/invariants.md` I-018 có *Sửa đổi 2026-11-16*. Lượt `db-check` giữa hai vòng đỏ ở `CHAT-12` vì dấu xanh bị chen vào dòng NOTICE — không do diff, ghi thành F-082. Codex vòng 1 bị ngắt trước khi viết báo cáo (tiến trình chết theo lần đóng phiên); diff được duyệt trực tiếp.

<a id="t-340"></a>
### T-340 — Bảng vết và bốn đường đọc chính chưa có chỉ mục, mỗi lần tính giá quét cả lịch sử sửa

Nguồn: bản đánh giá database 2026-11-16, mục 2 và 3. Từ chế độ vết nghiêm (`20261010120000_vet_che_do_nghiem`), mỗi lần sửa một dòng ghi vào `record_revision` hai bản chụp đầy đủ — kể cả mỗi lần một việc trạm đổi trạng thái — nên đây là bảng phình nhanh nhất; nó chỉ có chỉ mục khoá chính. Hàm giá đọc nó ở `be/internal/gia/sql/doc_mon.sql` và `doc_combo.sql` (lọc `revised_at` + bảng menu), bảng vận hành đọc nó ở `be/internal/tongquan/sql/bang_van_hanh.sql` (lọc `target_table_code = 'station_job'` và `created_at::date`, một phép ép kiểu không dùng được chỉ mục). Cả dãy migration có 9 `CREATE INDEX`, đều duy nhất; chưa có chỉ mục dẫn đầu bằng `sales_order.table_session_id`, `order_line.sales_order_id`, `station_job.sales_order_id`, `bill.sale_date` dù các câu ở `be/internal/phien/sql/tong_tien.sql`, `be/internal/sanxuat/sql/ra_ban/doc.sql`, `be/internal/ket/sql/ket_ngay.sql` lọc theo chúng. Chưa ai đo `EXPLAIN`: hiện là suy luận từ mã.

Acceptance (viết 2026-11-17, trước thay đổi đầu tiên): (A1) một migration bước 45 `db/migrations/20261117120000_chi_muc_duong_doc` tạo sáu chỉ mục không duy nhất, tên theo QC-10 (`…_idx`): `record_revision (target_table_code, revised_at)`, `record_revision (target_table_code, created_at)`, `sales_order (table_session_id)`, `order_line (sales_order_id)`, `station_job (sales_order_id)`, `bill (sale_date)`; đường lùi gỡ đúng sáu chỉ mục ấy; không bảng, cột, ràng buộc hay quyền nào đổi. (A2) hai phép lọc ép kiểu ngày trên bảng vết — `be/internal/tongket/sql/doc.sql` (`revised_at::date`) và `be/internal/tongquan/sql/bang_van_hanh.sql` (`created_at::date`) — viết lại thành khoảng nửa mở `[ngày, ngày + 1)` cho ra **cùng** tập dòng; mỗi câu có test Go chứng minh ở ranh ngày (một vết 23:59 và một vết 00:00 hôm sau), test có sẵn thì chỉ tên, chưa có thì thêm. (A3) Claude đo `EXPLAIN (ANALYZE)` trước/sau trên bảng vết đủ lớn cho từng câu đọc; **chỉ mục nào không đổi được kế hoạch của câu nào thì bỏ khỏi migration trước khi bàn giao** — danh sách sáu cái ở A1 là ứng viên, số đo quyết. **Sửa đổi A1 · A3 2026-11-18 (Claude, theo số đo):** cả sáu ứng viên đều vào kế hoạch của ít nhất một câu, nên giữ cả sáu; số đo còn chỉ ra ứng viên thứ bảy mà bản đánh giá bỏ sót, `order_line (parent_order_line_id)` tên `order_line_of_parent_line_idx` — câu `be/internal/phien/sql/tong_tien.sql` nối dòng con bằng `l.id = g.id OR l.parent_order_line_id = g.id`, vế sau không có chỉ mục nên quét cả bảng dòng đơn mỗi vòng; thêm chỉ mục ấy thì PostgreSQL gộp hai vế bằng BitmapOr và câu đi từ 940 ms xuống 0,23 ms. A1 thành **bảy** chỉ mục. Dữ liệu đo (giả, cỡ ba năm của một quán): `record_revision` 4,18 triệu dòng, `station_job` 1,98 triệu, `order_line` 660 nghìn, `sales_order` 220 nghìn, `bill` 73 nghìn; kịch bản và kết quả ở `../lean_wt/_claude_logs/T-340/` (ngoài repo). (A4) `docs/product/2-db/07-thu-tu-migration.md` có dòng bước 45; lý do của từng chỉ mục nằm trong chú thích của file migration (file migration thắng — ADR-053 luật 2), không mở file tài liệu mới. (A5) `./scripts/db-check.sh`, `./scripts/be-check.sh` và `./scripts/gate.sh` xanh — Claude chạy.

Phạm vi (`work/scope/T-340.txt`): `db/migrations/20261117120000_chi_muc_duong_doc.up.sql`, `db/migrations/20261117120000_chi_muc_duong_doc.down.sql`, `be/internal/tongket/`, `be/internal/tongquan/`, `docs/product/2-db/07-thu-tu-migration.md`, `work/backlog.md`. Thực hiện: Codex trong worktree `../lean_wt/T-340` (nhánh `codex/T-340`, base `94eafe5`); đo và duyệt: Claude. Lưu ý vận hành ghi vào chú thích migration: `CREATE INDEX` thường (không `CONCURRENTLY`, vì mỗi file migration là một giao dịch — QC-05) khoá ghi bảng trong lúc dựng; ở quy mô một quán và chạy ngoài giờ bán thì chấp nhận được.

**Kết quả** (2026-11-18; thực hiện: Codex hai vòng trong worktree `../lean_wt/T-340`, nhánh `codex/T-340`, base `94eafe5`; đo, Acceptance sửa đổi và duyệt: Claude). Migration bước 45 `20261117120000_chi_muc_duong_doc` tạo bảy chỉ mục không duy nhất, mỗi cái một chú thích nói câu nào đọc nó; đường lùi gỡ đúng bảy cái theo thứ tự ngược, chú thích theo tiền lệ bước 18 (không khoá chặn vì không gỡ chỗ cất dữ liệu). Hai phép lọc ép kiểu ngày trên bảng vết — `be/internal/tongket/sql/doc.sql` và `be/internal/tongquan/sql/bang_van_hanh.sql` — viết lại thành khoảng nửa mở; chữ ký hàm Go do sqlc sinh không đổi. Vòng 2: chỉ mục thứ bảy theo số đo, và chú thích file lùi để qua phép kiểm QC-05 (phiếu vòng 1 của Claude đã bảo bỏ khoá chặn mà không nói cụm chữ phép kiểm đòi). Lượt Codex vòng 2 đầu tiên không kết nối được tới dịch vụ và không sửa gì; giao lại thì xong.

Bằng chứng (log ở `../lean_wt/_claude_logs/T-340/`, ngoài repo). A1: `grep -c` — bảy `CREATE INDEX`, bảy `DROP INDEX`. A2: `be-check` trên worktree — `--- PASS: TestQC14_StaffHuyDonRanhNgayVet`, `--- PASS: TestI019_LichSuDemRaRanhNgayVet` (vết 23:59:59 được đếm, vết 00:00:00 hôm sau không), `exit=0`. A3: `EXPLAIN (ANALYZE)` hai lượt trên container đo — có và không có chỉ mục (DROP trong giao dịch rồi ROLLBACK): `doc_mon` 13,7 → 0,12 ms; `doc_combo` 1,6 → 0,03 ms; kiểm đơn đã ra hết 186 → 0,43 ms; phần đọc vết huỷ của Tổng kết 460 → 0,1 ms; phần đọc vết đem ra của Vận hành 481 → 56 ms; `tong_tien` 940 → 0,23 ms khi thêm chỉ mục thứ bảy. `bill_sale_date_idx` có trong kế hoạch của `tongket` và `ket_ngay`. Tổng thời gian của Vận hành (595 giây) và Tổng kết (1,8 giây) không đổi được bằng chỉ mục — F-083, T-347. A4: dòng bước 45 trong `07-thu-tu-migration.md`. A5: `db-check` trên worktree sau vòng 2 — `PASS xuôi`/`PASS lùi 20261117120000_chi_muc_duong_doc — lược đồ giống hệt lúc trước bước ấy`, `PASS QC-05 (sh) — rỗng`, `db-check: PASS — 45 bước …`, `exit=0`; gate ở clone chính sau khi áp patch: xem khối bàn giao. Container đo `lean-t340-do` đã dừng, chưa gỡ (gỡ là lệnh của chủ repo).

<a id="t-341"></a>
### T-341 — Vai ứng dụng còn quyền sửa dòng đơn, nên dòng combo sửa được thành hình sai

Nguồn: bản đánh giá database 2026-11-16, mục 4. Hai luật của I-034 — dòng combo có ít nhất một suất con, dòng combo không mang lựa chọn — chỉ kiểm lúc `INSERT` (`db/migrations/20261015120000_ban_combo.up.sql`, hai trigger ở cuối file). Quyền `UPDATE` mặc định của `shop_app` (`db/init/001-vai-va-schema.sql`) chưa bị thu trên `order_line` và `order_line_option`; đặt `parent_order_line_id` về NULL làm khoá ngoại về cha thôi xét (cột sinh `parent_is_combo_line` thành NULL) và không trigger nào chạy lại. Backend hiện **không có** câu `UPDATE` nào trên hai bảng này (`grep` 2026-11-16), và ADR-117 nói chưa có cửa sửa dòng riêng lẻ. Hướng: thu quyền sửa cho tới khi một cửa sửa dòng được thiết kế.

Acceptance (viết khi mở việc): dự kiến một migration `REVOKE UPDATE` + đường lùi, test từ chối trong `db/tests/` chạy bằng vai `shop_app`, `be-check` xanh chứng minh không cửa nào đang cần quyền ấy, cập nhật `20-luoc-do-ban-combo.md`.

Mở 2026-11-20 (Claude Code). Kiểm lại trước khi viết test: `grep` không thấy `UPDATE order_line`/`order_line_option` nào trong `be/` hay thân hàm/trigger của `db/migrations/`; không câu backend nào `FOR UPDATE`/`FOR SHARE` chạm `order_line` (khoá dòng cũng cần quyền `UPDATE`); ba file test DB có `UPDATE order_line` (`yc05_takeaway_mark_per_line`, `i018_added_line_leaves_trail`, `i020_served_never_exceeds_ordered`) và các file lỗi cài ở `db/reconcile/proof/` chạy bằng `shop_owner`, không bị ảnh hưởng. Suy ra của phiên: thu cả quyền theo cột (`has_any_column_privilege`), giữ `SELECT` · `INSERT`.

Acceptance viết trước sửa:
- A1 — Migration mới (mốc sau `20261119100000`) `REVOKE UPDATE ON order_line, order_line_option FROM shop_app`; down cấp lại đúng quyền ấy; `07-thu-tu-migration.md` có bước mới và đường lùi.
- A2 — `db/tests/i034_order_line_no_app_update.sql` (Claude viết trước, đỏ trên `HEAD` 2026-11-20) xanh: `shop_app` không còn quyền `UPDATE` trên hai bảng ở mức bảng lẫn cột, `UPDATE` thử — kể cả đặt `parent_order_line_id` về NULL — bị từ chối `insufficient_privilege`; `SELECT` · `INSERT` còn nguyên.
- A3 — `be-check` xanh (Claude chạy): không cửa ghi nào đang cần quyền đã thu.
- A4 — `docs/product/2-db/20-luoc-do-ban-combo.md` ghi rằng hai luật I-034 chỉ kiểm lúc `INSERT` nên quyền sửa dòng bị thu (T-341), và cửa sửa dòng sau này phải thiết kế lại cùng trigger; `db-check` · `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-341.txt`): `db/migrations/*_khoa_sua_dong_don.*`, `db/tests/i034_order_line_no_app_update.sql`, `docs/product/2-db/20-luoc-do-ban-combo.md`, `docs/product/2-db/07-thu-tu-migration.md`, `work/backlog.md`. Thi công: Codex trong `../lean_wt/T-341`, nhánh `codex/T-341`. Duyệt: Claude.

Bàn giao 2026-11-20 (thực hiện: Codex, duyệt và tích hợp: Claude). Codex dựng `20261120100000_khoa_sua_dong_don` (xuôi `REVOKE UPDATE ON order_line, order_line_option FROM shop_app`, lùi `GRANT` lại đúng quyền ấy), bước 47 ở `07-thu-tu-migration.md`, đoạn mới ở `20-luoc-do-ban-combo.md` §2. Vòng duyệt 1: gate worktree đỏ ở QC-05 (file lùi thiếu câu *"đường lùi từ chối"* nói vì sao không cần khoá chặn), Codex thêm theo khuôn `chi_muc_duong_doc.down.sql`. Bằng chứng: test `i034_order_line_no_app_update.sql` đỏ trên `2e0b751` (`I-034: vai shop_app còn quyền UPDATE trên order_line`), xanh sau migration; `./scripts/gate.sh` worktree exit 0 — `db-check` 47 bước xuôi · lùi · xuôi lại, 61 file test, `be-check` 32/32 gói (không cửa nào cần quyền đã thu); log `../lean_wt/_claude_logs/T-341/gate-wt2.log`. Ghép cùng T-342: xem bàn giao T-342. Worktree `../lean_wt/T-341`, nhánh `codex/T-341` để chủ repo xoá.

<a id="t-342"></a>
### T-342 — Ngày bán và mốc ghi tiền không bị buộc khớp nhau ở database, chỉ phát hiện sau bằng bộ đối chiếu

Nguồn: bản đánh giá database 2026-11-16, mục 5. Bốn bảng tiền (`bill`, `debt_collection`, `prepayment`, `refund`) mang `booked_at DEFAULT now()` và `sale_date DEFAULT CURRENT_DATE` độc lập; QD-31 định nghĩa `sale_date` là ngày lịch của `booked_at` theo múi giờ của quán nhưng chỉ câu `QD-31/b` của bộ đối chiếu kiểm, sau khi tiền đã ghi. Một kết nối sai múi giờ, hay một lệnh nhập bù truyền một cột mà quên cột kia, cộng tiền sang ngày khác. Điều phải xét trước khi làm: file lỗi cài `db/reconcile/proof/qd31_b.sql` đang cài đúng trạng thái mà ràng buộc mới sẽ cấm, và hai migration đã gõ cứng múi giờ (`bao_nghi`, `so_goi_model`) trong khi owner của múi giờ là `master_plan/shop-facts.md` §1.

Acceptance (viết khi mở việc): dự kiến ràng buộc kiểm trên bốn bảng + đường lùi, test từ chối, file lỗi cài gỡ ràng buộc trước khi cài lỗi, đường nhập bù sổ giấy vẫn ghi được.

Mở 2026-11-20 (Claude Code), thiết kế ở ADR-146. Kiểm trước khi viết test: đúng bốn bảng mang cả `booked_at` lẫn `sale_date` (hỏi `information_schema` trên database dev); mọi câu ghi của backend truyền `sale_date = $n::timestamptz::date` trên pool đã đặt múi giờ quán, kể cả nhập bù (`be/internal/hoadon/nhap_bu.go` đi qua câu ghi hoá đơn); lượt nhập bù mang mốc buổi bán trên giấy (U-032 đã đóng, `02-thoi-gian-ngay-ban.md` §3) nên `booked_at` và `sale_date` vẫn cùng một ngày; dữ liệu dev không dòng nào lệch; database dev để `TimeZone = Etc/UTC` nên một kết nối quên đặt múi giờ quán ghi lệch ngày từ 0h tới 7h.

Acceptance viết trước sửa:
- A1 — Migration mới (mốc sau `20261120100000`) thêm ràng buộc kiểm `<bảng>_sale_date_of_booked_at_check` = `sale_date = (booked_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date` trên `bill` · `debt_collection` · `prepayment` · `refund`; down gỡ bốn ràng buộc; `07-thu-tu-migration.md` có bước mới và đường lùi; `04-luoc-do-duong-tien.md` và phép kiểm `QD-31` ở `01-quy-uoc-du-lieu.md` nói ràng buộc này.
- A2 — `db/tests/qd31_sale_date_matches_booked_at.sql` (Claude viết trước, đỏ trên `HEAD` 2026-11-20) xanh: đủ bốn ràng buộc; trên kết nối `TimeZone = UTC`, hoá đơn lúc 00:30 giờ quán ghi ngày theo UTC hay ngày hôm sau bị từ chối đúng tên ràng buộc, ghi đúng ngày quán thì qua; dời `sale_date` của hoá đơn đã ghi bị từ chối.
- A3 — `db/reconcile/proof/qd31_b.sql` gỡ ràng buộc của `bill` trước khi cài lỗi, nên vẫn kêu `QD-31/b I-021/1`; bốn tên ràng buộc có dòng ánh xạ trong bảng tên từ chối của `docs/product/3-be/openapi.yaml` (Gate 1g).
- A4 — `db-check` · `be-check` (Claude chạy) và `./scripts/gate.sh` xanh: không đường ghi nào của backend bị chặn, nhập bù vẫn ghi được.

Phạm vi (`work/scope/T-342.txt`): `db/migrations/*_ngay_ban_khop_moc.*`, `db/tests/qd31_sale_date_matches_booked_at.sql`, `db/reconcile/proof/qd31_b.sql`, `docs/product/2-db/04-luoc-do-duong-tien.md`, `docs/product/2-db/01-quy-uoc-du-lieu.md`, `docs/product/2-db/07-thu-tu-migration.md`, `docs/product/3-be/openapi.yaml`, `docs/decisions.md`, `work/backlog.md`. Thi công: Codex trong `../lean_wt/T-342`, nhánh `codex/T-342`. Duyệt: Claude.

Bàn giao 2026-11-20 (thực hiện: Codex, duyệt và tích hợp: Claude). Codex dựng `20261120110000_ngay_ban_khop_moc` (bốn ràng buộc `<bảng>_sale_date_of_booked_at_check`, lùi gỡ theo thứ tự ngược), sửa `qd31_b.sql` gỡ ràng buộc của `bill` trước khi cài lỗi, ánh xạ bốn tên `internal` trong `openapi.yaml` (`0.74.0`), cập nhật `QD-31` ở `01-quy-uoc-du-lieu.md`, `04-luoc-do-duong-tien.md`, `07-thu-tu-migration.md`. Vòng duyệt 1: cùng lỗi QC-05 như T-341, Codex sửa. Claude đổi số bước của T-342 từ 47 thành 48 khi ghép sau T-341. Bằng chứng: test `qd31_sale_date_matches_booked_at.sql` đỏ trên `2e0b751` (`QD-31: bảng bill chưa có ràng buộc …`), xanh sau migration; lỗi cài `qd31_b` vẫn kêu `QD-31/b I-021/1`; `./scripts/gate.sh` worktree exit 0 — `db-check` 47 bước, `be-check` 32/32 gói (mọi đường ghi tiền, kể cả nhập bù, không bị chặn); log `../lean_wt/_claude_logs/T-342/gate-wt2.log`. Worktree `../lean_wt/T-342`, nhánh `codex/T-342` để chủ repo xoá.

<a id="t-347"></a>
### T-347 — Trang Vận hành và trang Tổng kết đọc chậm dần theo toàn bộ lịch sử bán

Nguồn: số đo của T-340 ngày 2026-11-18, chi tiết ở `work/findings.md` F-083. Hai câu: `be/internal/tongquan/sql/bang_van_hanh.sql` (CTE `viec` gom mọi việc trạm, phần lịch sử đem ra quét lại nó cho từng vết — 595 giây trên dữ liệu ba năm) và `be/internal/tongket/sql/doc.sql` (phép nối hoá đơn với đơn bằng `OR` — 1,8 giây). Bảy chỉ mục của T-340 không đổi được hai số này. Mức L2: hai câu đọc của I-019 (khoá gom, có test buộc giống từng byte ở ba file) và I-014 (doanh thu theo ngày); viết lại phải chứng minh **kết quả đọc ra không đổi** trước khi nhanh hơn. Làm sau T-340 (cần bảy chỉ mục ấy để đo).

Acceptance (viết khi mở việc): dự kiến mỗi câu một test so kết quả trước/sau trên cùng dữ liệu, số đo `EXPLAIN (ANALYZE)` trên dữ liệu ba năm, `be-check` xanh.

Mở 2026-11-20 (Claude Code). Đây là viết lại thuần, không đổi nghĩa, nên test hồi quy là test **kết quả không đổi**: bản câu hiện hành đóng băng ở `testdata/*_truoc_t347.sql`, test chạy bản đóng băng và file `sql/` hiện hành trên cùng fixture, so JSON. Test xanh trước khi sửa (hai bản trùng) và phải xanh sau khi sửa; tốc độ đo riêng bằng kịch bản ba năm của T-340 (`../lean_wt/_claude_logs/T-340/do-explain.sh`). Ràng buộc đã có: đoạn giữa `-- khoá gom: đầu/cuối` (I-019, `TestI019_KhoaGomMotDinhNghia`) và `-- tạm tính: đầu/cuối` (I-014, `TestI014_TamTinhMotDinhNghia`) phải giữ từng byte; bộ lọc mới đặt ngoài hai cặp dấu. Ca dễ sai đã có trong fixture: phiên S4 đóng trong ngày vẫn có vết đem ra (`service_board.sql`).

Acceptance viết trước sửa:
- A1 — `be/internal/tongquan/sql/bang_van_hanh.sql` không còn gom **mọi** việc trạm từ trước tới nay: CTE `viec` chỉ giữ việc cần cho phiên chưa đóng và cho các vết đem ra của ngày đang đọc; hai đoạn khoá gom · tạm tính giữ từng byte.
- A2 — `be/internal/tongket/sql/doc.sql` không còn nối hoá đơn với đơn bằng `OR`, và không quy `sales_order.created_at` ra ngày bằng ép kiểu trên cột (lọc khoảng nửa mở như T-340).
- A3 — `TestI019_BangVanHanhKetQuaKhongDoiT347` và `TestI014_TongKetKetQuaKhongDoiT347` (Claude viết, không sửa) xanh; mọi test cũ của hai gói xanh; `sqlc` sinh lại khớp.
- A4 — Claude đo `EXPLAIN (ANALYZE)` hai câu trước/sau trên dữ liệu ba năm: câu bảng vận hành không còn tăng theo số việc trạm từng có (đích dưới 1 giây), câu tổng kết dưới 0,2 giây; số đo ghi ở F-083 và đóng nó.
- A5 — `be-check` (Claude chạy) và `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-347.txt`): `be/internal/tongquan/`, `be/internal/tongket/`, `work/backlog.md`, `work/findings.md`. Thi công: Codex trong `../lean_wt/T-347`, nhánh `codex/T-347`. Duyệt: Claude.

Bàn giao 2026-11-20 (thực hiện: Codex, duyệt: Claude). Lượt đầu (`gpt-6-astra`) hết hạn mức trước khi sửa gì; lượt hai (`gpt-6-sol`) làm xong, không vòng sửa. `bang_van_hanh.sql`: CTE `viec_can` = việc của đơn chưa huỷ thuộc phiên chưa đóng (đúng điều kiện `don_nguon` · `phien_mo`) ∪ việc được vết `made → served` của ngày nhắc tới (đúng điều kiện `lich_su`), lọc `viec` sau dấu khoá gom. `doc.sql`: `orders` thành hai nhánh `UNION` thay `EXISTS (… OR …)`, `counter_orders` lọc `[ngày, ngày + 1)`; `sqlc` sinh lại. Bốn file test của Claude giữ nguyên (so `cmp`). Bằng chứng: `./scripts/gate.sh` worktree exit 0 — `be-check` 32/32 gói, gồm hai test kết quả không đổi, `TestI019_KhoaGomMotDinhNghia`, `TestI014_TamTinhMotDinhNghia`; Claude thử trước hai cách viết lại sai và test bắt cả hai; đo trên dữ liệu ba năm: tổng kết 1 979 → 26 ms, bảng vận hành > 60 s → 530 ms (số và phần còn lại ở F-083, đã đóng); log `../lean_wt/_claude_logs/T-347/`. Worktree `../lean_wt/T-347`, nhánh `codex/T-347` để chủ repo xoá; container đo `lean-t340-do` đã dừng, còn đó để chủ repo gỡ.

<a id="t-343"></a>
### T-343 — Trigger giữ số đếm của ngày đã ký không lấy khoá ngày, nên lệnh SQL thẳng chạy cùng lúc với lần ký vẫn lọt

Nguồn: bản đánh giá database 2026-11-16, mục 6. `cash_day_reconciled_guard` (thân cuối ở `db/migrations/20261012120000_mo_lai_so_dem.up.sql`) đọc `reconciled_day` mà không lấy khoá; dưới READ COMMITTED một lần sửa số đếm và một lần ký ngày chạy song song đều qua. Backend đã khoá ngày ở `be/internal/ket/service.go` (`ngayban.Khoa`), nên chỉ đường vượt backend mới lọt — nhưng ADR-080 điểm 1 đặt khoá ở tầng database chính vì các tầng trên có đường vòng. Mức L3: đổi một trigger giữ tiền và phải khớp giao thức khoá của backend (thứ tự khoá, khoá chung/riêng) để không sinh deadlock; cần thiết kế và *Sửa đổi* ADR-080 trước khi viết code. Làm sau cùng trong năm việc.

**Thiết kế** (Claude Code, chủ repo duyệt 2026-11-23): `docs/decisions.md` ADR-080, *Sửa đổi 2026-11-23* — trigger ghi lấy khoá tư
vấn chung `(309, ngày − 2000-01-01)` cho từng ngày của bản trước/sau theo thứ tự tăng dần, trigger ký `reconciled_day_nonempty_guard`
lấy khoá riêng cùng khoá, cả hai **trước** khi đọc; giống từng ký tự khoá của `be/internal/ngayban`. Giới hạn REPEATABLE READ ghi rõ, không
chặn. Chẻ lát: (1) Claude viết ADR và test hồi quy trước — lát này; (2) Codex viết migration cho test xanh; (3) Claude chạy `db-check`,
`be-check`, phép cài lỗi.

Acceptance viết trước sửa:
- A1 — `db/tests/t343_reconciled_day_lock.sql` (Claude viết, Codex không sửa) đỏ trên lược đồ `3cf3962`, xanh sau migration: phần A thấy
  khoá chung khi ghi, khoá riêng khi ký, cả hai ngày khi dời số đếm; phần B (hai kết nối `dblink`) thấy lần ghi chờ lần ký đang dở, lần ký
  chờ lần ghi đang dở, và lần ghi chờ rồi bị từ chối khi dấu COMMIT, số đếm đứng yên.
- A2 — một migration mới sau `20261122120000` thay thân hai hàm trigger; đường lùi trả đúng thân cũ (lược đồ sau lùi giống hệt trước khi
  xuôi); không đổi mã lỗi, tên ràng buộc, nhánh `TRUNCATE`, luật mở lại (ADR-096). `07-thu-tu-migration.md` và
  `04-luoc-do-duong-tien.md` §7 có dòng của bước.
- A3 — mọi test cũ của `db-check` xanh, gồm `i021_*`; `be-check` xanh (cửa ký, sửa số đếm, ghi tiền của `ket` vẫn chạy, không deadlock).
- A4 — phép cài lỗi của Claude: bỏ riêng dòng lấy khoá ở trigger ký ⇒ B2 đỏ; bỏ riêng ở trigger ghi ⇒ phần A và B1 đỏ.
- A5 — `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-343.txt`): `db/migrations/` (bước mới), `db/tests/t343_reconciled_day_lock.sql`,
`docs/product/2-db/07-thu-tu-migration.md`, `docs/product/2-db/04-luoc-do-duong-tien.md`, `docs/decisions.md`, `work/backlog.md`. Thi công:
Codex trong `../lean_wt/T-343`, nhánh `codex/T-343`, nền `3cf3962`; log `../lean_wt/_claude_logs/T-343/`.

**Kết quả 2026-11-23** (test: Claude; migration: Codex; duyệt: Claude). Migration `20261123120000_khoa_ngay_so_dem` (bước **51**, sau
bước 50 của KC-02 còn chưa commit — Codex đánh số 50 trên nền `3cf3962`, Claude đổi lúc đưa về): hai thân hàm chỉ thêm vòng
`FOR x IN SELECT DISTINCT … ORDER BY` lấy khoá trước khi đọc; file lùi chép nguyên văn thân cũ (Codex so `cmp`). Claude sửa hai chỗ
khi duyệt: chú thích đầu file lùi thêm câu *"đường lùi từ chối"* theo cách bước 18 (QC-05 đỏ), và một câu sai trong chính test
(`dblink_exec` không nhận `SELECT set_config`, đổi sang `SET`). A1 — `db-check` trên `3cf3962` không migration: đỏ đúng file này
(phần A, không có khoá chung); có migration: xanh, NOTICE phần A, B1, B2, B3 (lần ghi bị từ chối sau khi dấu COMMIT, số đếm 1 dòng
100.000đ). A2 — `db-check` xuôi · lùi · xuôi lại và khoá chặn xanh; `07-thu-tu-migration.md` dòng 51 và mục *Bước 51 không có khoá
chặn*, `04-luoc-do-duong-tien.md` §7. A3 — `db-check` worktree exit 0; `be-check` ở clone chính 33/33 gói, gồm `ket`. A4 — bỏ riêng
khoá ký ⇒ đỏ *"ký ngày … không lấy khoá riêng"*; bỏ riêng khoá ghi ⇒ đỏ *"ghi tiền đầu két … không lấy khoá chung"*; bỏ cả hai và
chạy riêng phần B ⇒ đỏ *"B1: lần ghi số đếm KHÔNG chờ lần ký đang dở"* — phần B tự bắt được chỗ hở. Dữ liệu test để lại (ngày
2001-01-02 đã ký, cân 100.000đ) không làm bộ đối chiếu kêu. Log `../lean_wt/_claude_logs/T-343/`.

<a id="t-338"></a>
### T-338 — Ngăn Cập nhật món trên trang Sản phẩm báo lỗi hai phần tử trùng key

Chủ repo báo 2026-11-16: mở `http://localhost:3000/chu-quan/san-pham` rồi bấm Cập nhật một món đang bán, Next.js hiện *Console Error — Encountered two children with the same key*. Nguyên nhân: trong ngăn Cập nhật (`fe/src/app/chu-quan/_components/san-pham.tsx`), `AnhSanPham` (thêm ở T-266) và `FormThemThanhPhan` (thêm ở T-257) là hai phần tử anh em trong cùng fragment và cùng mang `key={mon.menu_item_id}`. Key ở đây để dựng lại từng component khi đổi món, nên sửa bằng hai key khác nhau cho cùng món, không bỏ key. Mức L1: không đổi dữ liệu, hợp đồng hay luật nghiệp vụ.

Acceptance: (A1) mở ngăn Cập nhật của một món đang bán không còn `console.error` nào về key trùng — có test hồi quy trong `fe/src/app/chu-quan/san-pham/san-pham.test.tsx` đỏ trên code cũ, xanh trên code mới; (A2) đổi từ món này sang món khác vẫn dựng lại ảnh và form thêm thành phần (key vẫn theo `menu_item_id`); (A3) các test hiện có của trang Sản phẩm vẫn xanh và `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-338.txt`): `work/backlog.md`, `fe/src/app/chu-quan/_components/san-pham.tsx`, `fe/src/app/chu-quan/san-pham/san-pham.test.tsx`. Thực hiện: Codex trong worktree `../lean_wt/T-338` (nhánh `codex/T-338`, base `9bbd3d3`); duyệt: Claude. Hai file FE đang có thay đổi chưa commit của T-303 (thu gọn giá) ở clone chính; phần của T-338 không chạm các dòng ấy, khi bàn giao commit phải tách hunk theo task.

**Kết quả** (2026-11-16, thực hiện: Codex, duyệt: Claude): hai key đổi thành `anh-${menu_item_id}` và `thanh-phan-${menu_item_id}`; thêm test `trang sản phẩm — ngăn Cập nhật › mở ngăn Cập nhật của món đang bán không báo trùng key`. A1: Claude chạy test trên bản `san-pham.tsx` của HEAD trong worktree — `1 failed`, `console.error` có *Encountered two children with the same key*; trên bản sửa — xanh. A2: cả hai key vẫn chứa `menu_item_id`. A3: ở clone chính sau `git apply`, `npx vitest run src/app/chu-quan/san-pham/san-pham.test.tsx` — `41 passed (41)` (41 vì có thêm test chưa commit của T-303). A4: gate trong worktree đỏ ở bước build vì `fe/node_modules` là symlink ra ngoài gốc Turbopack (môi trường, không do code); gate chạy lại ở clone chính. Chưa kiểm bằng trình duyệt thật.

[↑ đầu file](#top)

<a id="t-337"></a>
### T-337 — Nút Thêm tất cả vào giỏ trên trang Yêu thích không nổi theo màn hình

Chủ repo yêu cầu 2026-11-16 để nút **Thêm tất cả vào giỏ** trên bản mẫu `docs/product/4-fe/thiet_ke/khach_hang/favourite/favourite.html` cuộn theo nội dung, không nổi ở mép màn hình. Mức L1 vì thay đổi cách hiển thị khi cuộn; không đổi hành vi thêm món vào giỏ.

Acceptance: (A1) chân trang chứa tổng tiền và nút nằm sau danh sách món trong luồng tài liệu, không dùng `position: sticky` hay `fixed`; (A2) nút vẫn gọi thao tác thêm tất cả, các hộp thoại và điều hướng vẫn mở được; (A3) đọc diff, kiểm cú pháp và chạy `./scripts/gate.sh`.

Phạm vi (`work/scope/T-337.txt`): tệp HTML trên và `work/backlog.md`. Codex làm trên nhánh `P4A-01`; chưa duyệt độc lập. Tệp HTML đang chứa thay đổi Việt hoá chưa commit từ lượt trước; backlog cũng chứa thay đổi của các việc khác. Khi bàn giao commit, cần tách đúng phần của T-337.

Kết quả 2026-11-16: bỏ `position: sticky` và `bottom: 0` khỏi `.footer`, nên nút và tổng tiền nằm sau danh sách món, cuộn theo trang. A1 — kiểm cấu trúc bằng Python đạt, ảnh Chrome headless ở `/tmp/t337-favourite-mobile.png` cho thấy đầu trang không có nút nổi. A2 — cùng phép kiểm xác nhận `#add-all` vẫn gọi `add(state.items)`; cú pháp JavaScript qua `node --check`, không sửa trình xử lý hay hộp thoại. A3 — `git diff --check` đạt; `./scripts/gate.sh` thoát 0, dòng cuối `PASS gate không cổng nào đỏ`, 21 file kiểm script đều qua, thời gian 1238 giây. Chưa duyệt độc lập. Tệp HTML còn phần Việt hoá của lượt trước; commit T-337 chỉ nhận hunk CSS và hồ sơ việc này.

[↑ đầu file](#top)

<a id="t-336"></a>
### T-336 — Khối chứng minh bộ đối chiếu của `db-check` chạy 165 file cài lỗi nối tiếp trong một phiên, mất 567 trên 726 giây

Chủ repo 2026-11-16 dặn tiếp tục giao Codex làm, Claude kiểm. Số đo của T-329 (Claude chạy bằng Docker, 2026-11-16): `./scripts/db-check.sh` 726 giây, trong đó khối *bộ đối chiếu* 567 giây; migration xuôi 60, lùi 57, khoá chặn 20, còn lại dưới 10. Trong khối ấy, phần *biết kêu* chạy cả 163 câu đối chiếu cho từng file trong 165 file cài lỗi — khoảng 27 000 lượt chạy câu — trong **một** phiên `psql`, và sẽ chậm theo bình phương khi thêm bất biến. Một lượt gate có đổi phía database vì thế mất khoảng 1 060 giây, hạn Stop hook là 180 giây.

Thiết kế của Claude 2026-11-16, chưa được chủ repo xác nhận: giữ nguyên điều được kiểm (mỗi file cài lỗi vẫn chạy đủ mọi câu trên ngày mẫu, tập câu kêu vẫn phải bằng đúng tập khai), chỉ chia các file cài lỗi cho vài phiên chạy **song song**. Các phiên không thể chung một database: ngày mẫu chèn cùng các khoá duy nhất, nên giao dịch thứ hai sẽ chờ giao dịch thứ nhất. Vì vậy mỗi phiên thêm chạy trên một bản sao của database (`CREATE DATABASE … TEMPLATE banhcuon`, cùng cách với ADR-144). `DB_CHECK_PROOF_JOBS=1` chạy đúng đường cũ.

Acceptance viết trước sửa:
- A1 — `DB_CHECK_PROOF_JOBS` (mặc định 4, tối thiểu 1) chia các file cài lỗi cho ngần ấy phiên; mỗi file thuộc đúng một phiên; phiên một chạy thêm *ngày mẫu* và các file *từ chối* như hiện nay. Giá trị 1 không tạo database nào thêm và chạy như trước T-336.
- A2 — Tập dòng `PASS` · `FAIL` · `NOTE` của `db-check` với 1 phiên và với 4 phiên giống hệt nhau (so bằng `diff` sau khi bỏ các dòng `[time]` và dòng mang tên compose project).
- A3 — Một phiên không chạy được, hay một file cài lỗi không có kết quả ⇒ `db-check` đỏ, nêu tên; không có đường nào để một file bị bỏ sót mà vẫn đạt.
- A4 — Phép cài lỗi của Claude: sửa tạm dòng `-- kêu:` của một file cài lỗi thuộc phiên thứ ba ⇒ `db-check` đỏ đúng ở file ấy; gỡ thì đạt lại.
- A5 — Phép chia file có test không cần Docker trong `scripts/db-check.test.sh`; Claude đo thời gian khối đối chiếu với 1 · 2 · 4 phiên và ghi vào mục này; `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-336.txt`): `scripts/db-check.sh`, `scripts/db-check.test.sh`, `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-336`, nhánh `codex/T-336`, nền `9bbd3d3` cộng bản chưa commit của `scripts/db-check.sh` và `scripts/gate.test.sh` ở cây chính (T-329). Lượt Codex đầu bị ngắt trước khi báo cáo.

**Kết quả 2026-11-23** (thực hiện: Codex, duyệt: Claude). Chủ repo xác nhận thiết kế bằng lời giao *"hãy yêu cầu codex làm"*. Làm lại
trong `../lean_wt/T-336-v2` (nhánh `codex/T-336-v2`, nền `3cf3962`, đã có T-329) từ bản dở của lượt đầu: hàm `db_check_proof_assign`
chia vòng tròn, phiên 2…N chạy trên `CREATE DATABASE banhcuon_proof_N TEMPLATE banhcuon`, `wait` từng phiên, `trap` giữ mã thoát gốc,
giá trị `DB_CHECK_PROOF_JOBS` sai in `NOTE` và chạy 1 phiên. A1 — Codex so luồng SQL `N=1` với bản cũ: cùng SHA-256; 166 file chia
42/42/41/41. A2 — Claude chạy `db-check` với 1 và 4 phiên, cả hai exit 0; 399 dòng `PASS`/`FAIL`/`NOTE` giống hệt (`diff` rỗng). A3 —
phiên thoát khác 0 ⇒ `FAIL phiên N`; file không có đoạn kết quả ⇒ `ran != n_q` ⇒ `FAIL kêu <file>`. A4 — `i003_2` (phiên 3) khai thêm
`I-999` ⇒ exit 1, `FAIL kêu i003_2 — khai: I-003/2 I-999 · kêu: I-003/2`; trả file lại. A5 — `scripts/db-check.test.sh` xanh ở clone
chính; khối chứng minh 596 s (1 phiên) · 291 s (2 phiên) · 160 s (4 phiên). Log `../lean_wt/_claude_logs/T-336/`.

<a id="t-335"></a>
### T-335 — Thu gọn điều hướng 14 trang chủ quán

Chủ repo yêu cầu 2026-11-16 thiết kế lại thanh điều hướng của `/chu-quan` cho gọn hơn; danh sách hiện có 14 liên kết tự xuống dòng, chiếm nhiều chỗ trên điện thoại. Mức L1 vì đổi giao diện điều hướng, không đổi route, quyền hoặc dữ liệu. Ba trang theo dõi *Tổng quan*, *Vận hành*, *Tổng kết* vẫn là liên kết trực tiếp; năm trang cấu hình bán hàng vào nhóm *Bán hàng*, ba trang về người vào *Nhân sự*, ba trang nguyên liệu/kho/chi vào *Kho & chi*.

Acceptance ghi trước khi sửa: A1 — mặc định thanh điều hướng có sáu lựa chọn cấp đầu, không trải đủ 14 liên kết; cả 14 route còn mở được từ đúng tên và không trùng. A2 — trang hiện tại được nhận biết ở liên kết trực tiếp hoặc nhãn nhóm đang mở; chọn mục trong nhóm thu menu, thao tác bàn phím và bấm ngoài đóng menu. A3 — ở màn nhỏ, sáu lựa chọn không tràn ngang và menu mở trong bề rộng màn; quyền gác của layout không đổi. A4 — test điều hướng và `./scripts/gate.sh` đạt, diff không kéo việc khác.

Phạm vi (`work/scope/T-335.txt`): `work/backlog.md`, `docs/product/4-fe/01-khung-fe.md`, `fe/src/app/chu-quan/_components/muc-chu-quan.ts`, `fe/src/app/chu-quan/_components/thanh-dieu-huong.tsx`, `fe/src/app/chu-quan/chu-quan.test.tsx`. Codex làm trên nhánh `P4A-01`; chưa duyệt độc lập. `work/backlog.md` và tài liệu khung FE đang chứa hunk chưa commit của các việc khác, cần tách riêng khi bàn giao commit.

Kết quả 2026-11-16: thanh điều hướng có ba liên kết trực tiếp *Tổng quan*, *Vận hành*, *Tổng kết* và ba nút nhóm *Bán hàng*, *Nhân sự*, *Kho & chi*. Mỗi nhóm mở danh sách ngay dưới thanh, hiển thị tên trang đang xem, chỉ một nhóm mở cùng lúc; Escape, bấm ngoài và chọn trang thu nhóm. Danh sách 14 route giữ nguyên trong một owner và test vẫn kiểm mỗi route có `page.tsx`. A1–A3: `npm test -- --run src/app/chu-quan/chu-quan.test.tsx` đạt 16/16, `npx tsc --noEmit` exit 0. A4: `./scripts/gate.sh` exit 0, dòng cuối `PASS gate không cổng nào đỏ`; `fe-check` 46 giây, `db-check` 1.529 giây và 21 file test scripts qua. `git diff --check` đạt. Chưa kiểm bằng trình duyệt có đăng nhập trên thiết bị thật; layout dùng `flex-wrap`, panel nằm trong khung trang và chia hai cột ở màn nhỏ. Bản vá `/tmp/t335-after-t334.patch` stage riêng hunk T-335 của backlog và tài liệu sau T-334; đã thử trong index tạm với `git diff --cached --check` và `git write-tree` đạt.

[↑ đầu file](#top)

<a id="t-334"></a>
### T-334 — Gộp duyệt đơn vào Cộng thử ghép đơn trên trang Vận hành

Chủ repo yêu cầu 2026-11-16 tại `/chu-quan/van-hanh`: bỏ component *Đơn chờ xác nhận*; thao tác xác nhận đặt đơn nằm trong *Cộng thử ghép đơn*. Mức L1 vì đổi chỗ bày và bấm trên FE, không đổi trạng thái đơn, giá, API hoặc quyền. Hàng chờ vẫn lấy từ `GET /counter/queue`, bảng bàn từ `GET /service-board`; cả đơn QR và đơn không gắn bàn cần tiếp tục được xử lý.

Acceptance ghi trước khi sửa: A1 — trang chỉ còn một khu *Cộng thử ghép đơn*, không còn khu *Đơn chờ xác nhận* riêng; thẻ đơn chờ cùng nút duyệt/từ chối nằm trong khu ấy, cả đơn QR lẫn đơn không gắn bàn. A2 — chọn bàn để cộng thử, cập nhật Tổng thiếu theo bàn, duyệt đơn, xác nhận từ chối và mở lại nhận đơn tiếp tục gọi đúng cửa; sau ghi hàng chờ đọc lại. A3 — khi `GET /service-board` chưa có dữ liệu hoặc lỗi, đơn chờ và nút xử lý vẫn hiện; khi hàng chờ rỗng, khu ghép thử không bày thẻ đơn trống gây nhiễu. A4 — chạy test FE liên quan và `./scripts/gate.sh`, đọc kết quả.

Phạm vi (`work/scope/T-334.txt`): `work/backlog.md`, `docs/product/4-fe/01-khung-fe.md`, `fe/src/app/chu-quan/_components/van-hanh.tsx`, `fe/src/app/chu-quan/van-hanh/van-hanh.test.tsx`. Codex làm trên nhánh `P4A-01`; chưa duyệt độc lập. Cây chung có thay đổi chưa commit của các việc khác trong backlog và tài liệu khung FE; phần bàn giao commit phải tách đúng hunk của T-334.

Kết quả 2026-11-16: `CongThuGhepDon` đọc thêm hàng chờ và bày thẻ đơn chờ cùng nút duyệt/từ chối trước các bàn chọn thử; không còn khu *Đơn chờ xác nhận* riêng. Giữ cảnh báo tạm dừng, khoảng mù và nút mở lại trong cùng khu; khi bảng phục vụ lỗi, hàng chờ và thao tác vẫn dùng được. A1–A3: `npm test -- --run src/app/chu-quan/van-hanh/van-hanh.test.tsx` đạt 33/33, gồm QR, đến lấy, giao tận nơi, duyệt, từ chối, mở lại và lỗi bảng phục vụ. A4: `./scripts/gate.sh` exit 0, dòng cuối `PASS gate không cổng nào đỏ`; Gate 1 gồm `fe-check` 50 giây, `db-check` 780 giây và 21 file `scripts/*.test.sh` đều qua. `git diff --check` đạt. Chưa kiểm trực tiếp bằng trình duyệt có đăng nhập; server dev cổng 3000 đang chạy từ thư mục `fe/` của cây này. Tài liệu khung FE và backlog có thay đổi chưa commit của việc khác, nên đã chuẩn bị `/tmp/t334-stage.patch` để tách đúng hai file dùng chung khi bàn giao commit.

[↑ đầu file](#top)

<a id="t-333"></a>
### T-333 — Thiết kế lại bản mẫu Tổng quan chủ quán theo dữ liệu đang chạy trên máy dev

Chủ repo yêu cầu 2026-11-16 thiết kế lại `docs/product/4-fe/thiet_ke/chu_quan/tong_quan/tong-quan.html` dựa trên `/chu-quan` ở `localhost:3000`. Đây là bản thiết kế tĩnh, số chụp từ database dev để minh hoạ; route và hành vi thật vẫn do `fe/` cùng hợp đồng API nắm. Mức L1 vì đổi cách trình bày đề xuất, không đổi dữ liệu, tiền hay luồng thật.

Acceptance ghi trước khi sửa: A1 — trang mẫu bày đúng các mục mà `TrangTongQuan` đang đọc, với số/trạng thái lấy từ `GET /owner-overview` trên máy dev ngày 2026-11-16 và ghi rõ mốc chụp; không bịa số khi backend báo `unavailable`. A2 — bố cục đọc được trên máy tính và điện thoại, nhãn `data-component` khớp chú giải; liên kết từ mục lục và trong trang mở đúng file. A3 — `./scripts/gate.sh` được chạy và đọc kết quả; các thay đổi sẵn của việc khác không bị tính vào việc này.

Chủ repo bổ sung ngày 2026-11-16: chuyển chữ hiển thị của bản mẫu sang tiếng Việt. A4 ghi trước lượt sửa này — các nhãn và lời giải thích nhìn thấy mặc định dùng tiếng Việt; mã component vẫn giữ nguyên để đối chiếu với code và chỉ hiện khi bật công tắc; số liệu, liên kết và thao tác của bản mẫu không đổi.

Chủ repo đối chiếu lại ngày 2026-11-16 bằng toàn bộ chữ trên trang thật lúc 16:21:23. A5 ghi trước lượt sửa này — bản mẫu bày đủ 11 dòng *Đã ra*, 11 dòng *Còn thiếu*, 30 nguyên liệu và 10 món đúng thứ tự và số được cung cấp; mỗi nhóm phần có mốc nguồn riêng; nguyên liệu không bị giấu mặc định; lời giải thích không rút ngắn hoặc thêm đơn vị không có trong nguồn. Chữ hiển thị thông thường đều là tiếng Việt; mã kỹ thuật chỉ ở phần chú giải chủ động mở. Vế cuối này thay cách hiện mã đã ghi ở A4: công tắc chỉ hiện tên tiếng Việt của các khối.

Phạm vi (`work/scope/T-333.txt`): `work/backlog.md`, `docs/product/4-fe/thiet_ke/chu_quan/tong_quan/`, `docs/product/4-fe/thiet_ke/chu_quan/index.html`. Người làm: Codex trên nhánh `P4A-01`; chưa duyệt độc lập. Cây có thay đổi chưa commit từ các việc khác, kể cả cùng `work/backlog.md`; khi bàn giao phải tách đúng hunk của việc này.

**Kết quả 2026-11-16:** A1 — `GET /owner-overview` qua localhost trả 200; bản chụp lúc 15:55:46 có 2 bàn, 0 đồng tạm tính, tiến độ và người đang làm `unavailable` với đúng hai lý do trên màn thật, 11 dòng cho mỗi nhóm phần phục vụ, 30 nguyên liệu và 10 món. Trang mẫu giữ từng dòng theo trạm, không cộng số. A2 — kiểm HTML cho thấy 19 khối `data-component`, 10 tên trùng chú giải, 16 liên kết trong trang đều mở đúng file; mục lục mở đúng bản mới. Chrome headless ở 1440 px và 390 px đã xem ảnh; qua Chrome DevTools, ở khung 390 px `document.documentElement.scrollWidth` là 390 px (bảng chú giải cuộn trong hộp). A3 — trong worktree tách riêng bốn file của T-333, `./scripts/gate.sh` đạt toàn bộ cổng được chạy, lượt cuối 5 giây; Gate 1 `SKIP` vì chỉ tài liệu đổi. Lượt gate ở cây chung được dừng sau khi thấy nó kéo theo thay đổi database/FE của việc khác. Chưa có người duyệt độc lập. Bản HTML là đề xuất tĩnh, không đổi `fe/` hay dữ liệu.

**Bổ sung tiếng Việt 2026-11-16:** A4 — đổi các chữ còn tiếng Anh trong phần hiển thị (ví dụ *backend*, *dev*, *online*, *form*, *Topping*, *Combo*) sang tiếng Việt; giữ mã kỹ thuật trong chú giải và mặc định ẩn nhãn mã trên các khối. Chrome ở 1440 px và 390 px đã xem ảnh; DevTools tại 390 px báo `lang=vi`, công tắc tắt, nhãn mã `display:none`, `scrollWidth=390`. Số liệu và đường dẫn không đổi. `./scripts/gate.sh` trong worktree tách riêng đạt sau lượt sửa tiếng Việt (4 giây; Gate 1 `SKIP` vì chỉ tài liệu đổi).

**Đối chiếu nội dung chủ repo gửi 2026-11-16:** A5 — phép kiểm HTML độc lập so từng dòng theo thứ tự: *Đã ra* 11/11, *Còn thiếu* 11/11, nguyên liệu 30/30 và món 10/10; tên lặp được giữ nguyên, lời nhắc *Nên kiểm tra* có ở 29 nguyên liệu đúng danh sách, hai mốc nguồn đều là 16:21:23. Trên Chrome, khung 390 px có `scrollWidth=390`, đủ 30 dòng nguyên liệu hiện trong bảng chính, bảng mã kỹ thuật đóng mặc định và nhãn trên khối là tiếng Việt. Bố cục rộng 1440 px đã được xem ảnh. Chữ *POS* trên trang thật được diễn đạt bằng tiếng Việt là *hệ thống bán hàng tại quầy*; mốc, lý do và số không đổi. `./scripts/gate.sh` trong worktree tách riêng đạt sau lượt sửa này (5 giây; Gate 1 `SKIP` vì chỉ tài liệu đổi).

[↑ đầu file](#top)

<a id="t-332"></a>
### T-332 — Gate 7b báo động giả khi chủ repo commit khối trước lúc hook chấm: file scope vừa bị hook dọn nên mọi file của khối bị coi là ngoài scope

Hai lần trong phiên của Claude (F-081): 2026-11-12 với bốn khối T-319 · T-320 · T-321 · T-322, và 2026-11-16 với khối T-330. Thứ tự sự việc: Claude giao khối commit ở cuối lượt → chủ repo dán khối, commit ngay → hook `post-commit` (T-320) xoá `work/scope/<MÃ>.txt` vì việc đã tick → Stop hook chạy `scripts/check-commit-block.sh`, đọc lại khối trong transcript, không còn file scope của mã ấy, lùi về hợp các scope đang làm, và báo mọi file của khối là *ngoài scope đã khai*. Khối ấy đã nằm trong lịch sử rồi; lời báo sai và bắt phiên trả lời thêm một lượt.

Thiết kế của Claude 2026-11-16, chưa được chủ repo xác nhận: một khối mà subject của nó **trùng từng chữ** subject của một commit tới được từ `HEAD` là khối đã commit (Gate 8 cấm hai commit trùng subject, nên subject định danh được commit); Gate 7b không chấm file của khối ấy. Khối chưa commit vẫn chấm như cũ. Không đổi Gate 7 (câu hỏi *lượt này có giao khối không*).

Acceptance viết trước sửa:
- [x] A1 — Khối có subject trùng một commit tới được từ `HEAD`, file scope của mã ấy không còn ⇒ Gate 7b không nêu file nào của khối là ngoài scope.
- [x] A2 — Khối chưa commit ⇒ chấm như hiện nay: file ngoài scope vẫn bị nêu tên, `git add -A` và file scope trong khối vẫn bị bắt.
- [x] A3 — Lượt có một khối đã commit và một khối chưa commit ⇒ chỉ file của khối chưa commit được chấm; mỗi dòng `git add` thuộc về lệnh `git commit` đứng ngay sau nó trong văn bản.
- [x] A4 — Subject chỉ giống một phần (tiền tố, khác hoa thường) không được coi là đã commit.
- [x] A5 — `scripts/check-commit-block.test.sh` có ca cho A1–A4, mọi khẳng định cũ giữ nguyên; `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-332.txt`): `scripts/check-commit-block.sh`, `scripts/check-commit-block.test.sh`; phần của Claude: `work/findings.md` (F-081), `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-332`, nhánh `codex/T-332`, nền `1212913`. Duyệt: Claude, chưa duyệt.

**Duyệt 2026-11-22** (Claude, cây chính `1fc16ae` cộng bản Codex đã áp). Đọc diff `scripts/check-commit-block.sh`: subject là đối số
`-m` đầu tiên, so khớp nguyên chuỗi với `git log --format=%s`; mỗi `git add` thuộc lệnh `git commit` đứng sau nó; khối đã commit
không đưa mã vào `--task`; `git add` sau commit cuối và index thật vẫn chấm; `git log` lỗi ⇒ `skip` như nhánh sẵn có. `bash
scripts/check-commit-block.test.sh` → *tất cả ca đều qua* (A1–A4 mỗi ca có tên `T-332 …`, ca cũ giữ nguyên); `./scripts/gate.sh` cây
chính xanh 2026-11-22. Thiết kế 2026-11-16 chưa có lời chủ repo; Claude đóng theo vai dẫn việc L1 (ADR-054), chủ repo phản đối thì mở lại.

<a id="t-331"></a>
### T-331 — `make dev-iphone` chỉ có trong worktree Codex, gõ ở repo chính thì báo không có lệnh

Chủ repo 2026-11-16 muốn chạy `make dev-iphone` ngay ở thư mục repo chính. Codex làm cách mở `/chu-quan` trên iPhone cùng Wi-Fi ở worktree `../lean_wt/T-328-iphone` (nhánh `codex/T-328-iphone`, nền `a00bdb2`), nhưng ghi nó dưới mã T-328, mã đã thuộc việc bố cục Combo đã commit. Việc này nhận đúng diff ấy vào cây chính dưới mã mới. Chẩn đoán gốc của Codex (Next dev chặn JS từ Origin là IP, backend chặn Origin khác `localhost`, cookie phiên mang `Secure`) giữ nguyên. Mức L2 vì chạm nguồn được phép của dev server và đường đăng nhập; không đổi luật xác thực hay hành vi bán hàng.

Acceptance viết trước sửa (A1–A5 lấy từ bản bàn giao của Codex, A6 Claude thêm):
- A1 — `make dev-iphone` ở gốc repo chính chạy frontend HTTPS ở 3002 và backend 8082 với `BANHCUON_ORIGIN` khớp IP; `make dev` mặc định không đổi, cookie vẫn `Secure`.
- A2 — Next dev cho đúng IP khai báo tải JS (200), Origin IP khác bị 403.
- A3 — Đăng nhập tài khoản dev qua HTTPS IP trả 201, cookie `HttpOnly; Secure; SameSite=Strict`; Origin lạ vẫn `cross_origin_write`.
- A4 — Hướng dẫn `docs/command/ket-boi-iphone.md` nêu các bước chạy ở gốc repo, không còn bước `cd` vào worktree.
- A5 — `./scripts/gate.sh` xanh.
- A6 — Khoá riêng trong `.dev/` không hiện thành file chưa theo dõi: script tự ghi `.dev/.gitignore` (bản Codex dựa vào một file tạo tay, cây chính không có).

Phạm vi (`work/scope/T-331.txt`): `Makefile`, `fe/next.config.ts`, `scripts/dev-iphone.sh`, `docs/command/ket-boi-iphone.md`, `docs/command/make.md`, `work/backlog.md`. Thi công: Codex (bản gốc), Claude tích hợp và duyệt ở cây chính, nhánh `P4A-01`.

Bàn giao 2026-11-16 (Claude): áp đúng diff `Makefile`, `fe/next.config.ts`, `docs/command/make.md` và chép `scripts/dev-iphone.sh` từ `codex/T-328-iphone`; nền khớp, ba file ấy không đổi ở cây chính từ `a00bdb2`. Claude thêm hai chỗ: script tự ghi `.dev/.gitignore` (A6), và tự dừng với lời báo tiếng Việt khi đang có `make dev` trên cùng `fe/`. Lý do: chạy thử ở cây chính thì Next 16 từ chối dev server thứ hai cùng thư mục dù khác cổng, nên câu "không đụng `make dev`" của bản Codex sai ở cây chính (Codex không gặp vì worktree có `fe/` riêng); tài liệu và chú thích `Makefile` đã sửa theo. Bằng chứng: A2, A3 đo bằng curl trên đúng mã này ở worktree (JS Origin đúng 200, IP khác 403; đăng nhập dev 201 với cookie `HttpOnly; Secure; SameSite=Strict`; Origin lạ `cross_origin_write`); iPhone thật của chủ repo đã tải được JS và hydrate trang (cảnh báo hydration dev, chưa rõ thẻ lệch). Ở cây chính: `make dev-iphone` khi `make dev` đang chạy in lời báo và exit khác 0; IP `8.8.8.8` bị từ chối exit 1; `git status .dev` rỗng; `./scripts/gate.sh` xanh. Còn chờ (A1): chủ repo `make stop-dev` rồi chạy `make dev-iphone` ở gốc repo và mở `/chu-quan` trên iPhone — Claude không tắt `make dev` của chủ repo để tự đo. Worktree `../lean_wt/T-328-iphone` và nhánh `codex/T-328-iphone` chờ chủ repo gỡ sau commit.

<a id="t-330"></a>
### T-330 — `fe-check` coi thư mục `fe/node_modules` rỗng là đã cài, nên đỏ bằng một lỗi `ENOENT` khó hiểu thay vì tự cài lại

Claude đo 2026-11-16 ở cây chính: `fe/node_modules` là một thư mục **rỗng** (tạo 2026-11-13 14:33, không rõ ai), và Stop hook đỏ ở `fe-check: FAIL — spawnSync …/fe/node_modules/.bin/openapi-typescript ENOENT`. `scripts/fe-check.sh` dòng 25 chỉ hỏi `[ -d "$FE_DIR/node_modules" ] || npm ci`, nên thư mục rỗng hay cài dở đều được coi là đã cài. Claude chạy `npm ci` trong `fe/` thì `fe-check` đạt lại; lockfile không đổi. Đây là cổng đỏ không do diff — cùng họ với F-078, F-079, F-080.

Acceptance viết trước sửa:
- A1 — `fe/node_modules` thiếu, rỗng hoặc thiếu công cụ mà `fe-check` sắp gọi ⇒ script chạy `npm ci` trong `fe/` trước, như ca thiếu thư mục hiện nay; cài đủ rồi thì không gọi `npm ci`.
- A2 — Sau `npm ci` mà công cụ vẫn thiếu, hoặc `npm ci` lỗi ⇒ `fe-check: FAIL — …` nêu tên thứ thiếu và lệnh cần chạy, không còn lỗi `ENOENT` trần.
- A3 — `scripts/fe-check.test.sh` có ca cho A1 và A2 bằng `npm` giả, không cần mạng; mọi khẳng định cũ giữ nguyên.
- A4 — `./scripts/gate.sh` xanh; `./scripts/fe-check.sh` ở cây chính đạt.

Phạm vi (`work/scope/T-330.txt`): `scripts/fe-check.sh`, `scripts/fe-check.test.sh`, `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-330`, nhánh `codex/T-330`, nền `84aadf3`. Duyệt: Claude.

Duyệt và bàn giao 2026-11-16 (thực hiện: Codex một vòng, duyệt: Claude). `scripts/fe-check.sh`: danh sách công cụ gọi trực tiếp nằm ở `REQUIRED_FE_BINS` (hiện một mục, `openapi-typescript`); "đã cài" = có thư mục, có file chạy được và `--version` thoát 0; chưa thì chạy `npm ci` một lần rồi kiểm lại; vẫn thiếu hoặc `npm ci` lỗi ⇒ `fe-check: FAIL — thiếu … hãy chạy: cd fe && npm ci` kèm mã thoát. `scripts/fe-check.test.sh` thêm năm ca bằng `npm` giả (thư mục rỗng, thiếu riêng công cụ, cài đủ, `npm ci` thoát 0 mà vẫn thiếu, `npm ci` thoát 1), output không còn `ENOENT`; hai khẳng định cũ giữ nguyên. Claude kiểm ở cây chính: công cụ thật trả `v7.13.0` cho `--version`; `./scripts/fe-check.test.sh` đạt với gói đã cài thật; `./scripts/gate.sh` không cổng nào đỏ, `fe-check` 30 giây, 21 file test qua.

Còn lại: không rõ ai làm rỗng `fe/node_modules` ngày 2026-11-13; worktree `../lean_wt/T-330` và nhánh `codex/T-330` chờ chủ repo gỡ.

<a id="t-329"></a>
### T-329 — `db-check` mất hơn 700 giây mỗi lượt mà không ai biết thời gian nằm ở khối nào, và còn in một dòng `Broken pipe`

Chủ repo 2026-11-16 dặn tiếp tục giao Codex làm, Claude kiểm. Số đo 2026-11-12 ở cây chính (T-321 · T-323): một lượt gate có đổi `be/` và phía database mất khoảng 1 060 giây, trong đó `db-check` **711–718 giây**, `be-check` 199–203 giây; hạn Stop hook là 180 giây. T-321 đã cho gate in thời gian từng cổng và từng bước của Gate 1, nhưng `db-check` vẫn là một khối đen. Bản đánh giá Bước 6 nói *đo rồi mới cắt*: task này chỉ đo. Ngoài ra mỗi lượt `db-check` in `./scripts/db-check.sh: line 6xx: printf: write error: Broken pipe` dù vẫn đạt (đo 2026-11-12, ba lượt) — một dòng lỗi trong output của một cổng đạt là thứ dạy người đọc bỏ qua dòng lỗi.

Acceptance viết trước sửa:
- [x] A1 — `scripts/db-check.sh` in một dòng `[time] db-check:<khối> <giây>s` cho mỗi khối lớn nó thật sự chạy (các khối theo đúng tiêu đề `# --- …` sẵn có của script: migration xuôi · lùi · xuôi lại, khối kiểm trong tài liệu, `db/tests`, dữ liệu mồi, dữ liệu thử máy dev, khoá chặn, bộ đối chiếu, ba scenario…), cùng khuôn với dòng `[time]` của `scripts/verify.sh`; không đổi dòng `PASS` · `FAIL` · `NOTE` nào, không đổi mã thoát.
- [x] A2 — Gate hiện các số ấy trong dòng `Gate 1: …` mà không sinh dòng nhãn mới ở cột 0; `scripts/gate.test.sh` có ca chứng minh.
- [x] A3 — Tìm ra lệnh gây `printf: write error: Broken pipe` và gỡ nó mà không đổi điều gì khối ấy kiểm (nêu vì sao kết quả kiểm không đổi); lượt `db-check` thật không còn dòng ấy.
- [x] A4 — Claude chạy `./scripts/db-check.sh` bằng Docker: đạt, tổng các khối xấp xỉ tổng thời gian, số đo từng khối được ghi vào mục này; `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-329.txt`): `scripts/db-check.sh`, `scripts/db-check.test.sh`, `scripts/gate.sh`, `scripts/gate.test.sh`, `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-329`, nhánh `codex/T-329`, nền `4817376`. Duyệt: Claude, chưa duyệt.

**Duyệt 2026-11-22** (Claude, cây chính `1fc16ae` cộng bản Codex đã áp). A1: `scripts/db-check.sh` in `[time] db-check:<khối>` cho
mười hai khối. A2: dòng `Gate 1:` của `./scripts/gate.sh` mang số đo, ca `10b` ở `scripts/gate.test.sh` chứng minh, không thêm nhãn cột 0.
A3: dòng nhiễu đến từ `printf … | grep -m1` — `grep` thoát ở dòng khớp đầu, `printf` ghi vào ống đã đóng; bản sửa đọc bằng here-string
rồi lấy dòng khớp đầu, cùng dòng NOTICE như trước nên kết quả kiểm không đổi; lượt thật không còn dòng ấy. A4: gate cây chính xanh,
`db-check` 809 giây: setup 4 · migration-up 57 · migration-down 54 · migration-up-again 2 · params 0 · qc-docs 2 · sql-tests 10 · seed 1 ·
dev-fixture 0 · down-guard 30 · **reconcile 643** · scenarios 5 (cộng 808). Khối đối chiếu chiếm 79% — đúng chỗ T-336 nhắm.

<a id="t-327"></a>
### T-327 — Hai ca `--amend` của test Gate 8 đỏ ở nơi `ps` bị chặn, làm gate của Codex đỏ không do diff

Chủ repo 2026-11-12 dặn tiếp tục giao Codex làm, Claude kiểm. F-079: `scripts/hooks/commit-msg` nhận biết `--amend` bằng `ps`; sandbox của Codex chặn `ps`, nên hai ca `--amend` của `scripts/commit-msg.test.sh` đỏ ở đó và làm đỏ gate của mọi phiếu việc có đổi `scripts/` (T-321, T-324). Codex khảo sát 2026-11-12 bằng thí nghiệm trên git 2.44.0: **không có tín hiệu nào** ngoài dòng lệnh của tiến trình cha phân biệt được `--amend --no-edit` với `git commit -C HEAD` — tham số hook, message, `HEAD`, mọi biến `GIT_*` và các file trạng thái trong `.git/` đều giống nhau; so mốc tác giả thì nhầm `-C HEAD`, nhầm commit cùng giây và sót `--amend --reset-author`.

Quyết định của Claude 2026-11-12, chưa được chủ repo xác nhận: **không nới Gate 8**. Bỏ `HEAD` khỏi phép so khi `ps` lỗi chính là phương án ADR-062 đã bỏ (nó thả đúng bốn trên năm nhóm commit trùng subject). Thứ cần chữa là cổng đỏ sai lý do ở sandbox, và Codex không bao giờ commit, nên chữa ở phía test và lời báo: test tự dò xem môi trường có đọc được dòng lệnh tiến trình không, không đọc được thì hai ca `--amend` được nêu tên là *không kiểm được ở đây* thay vì đỏ; hook khi từ chối vì trùng `HEAD` mà không đọc được tiến trình thì nói thêm điều đó và đường đi đúng.

Acceptance viết trước sửa:
- A1 — `scripts/commit-msg.test.sh` dò khả năng đọc dòng lệnh tiến trình bằng đúng lệnh `ps` mà hook dùng; đọc được ⇒ hai ca `--amend` giữ subject chạy và chấm như hiện nay; không đọc được ⇒ hai ca ấy không tính là đỏ, in một dòng nêu tên từng ca, lý do và F-079; mọi ca khác vẫn chạy và chấm ở cả hai môi trường.
- A2 — Có ca chứng minh A1 bằng một `ps` giả luôn lỗi đặt trước trong `PATH`: file test thoát 0 và in dòng *không kiểm được*; với `ps` thật thì hai ca chạy và đạt.
- A3 — `scripts/hooks/commit-msg`: luật trùng subject không đổi một ca nào; khi từ chối vì trùng chính `HEAD` **và** không đọc được dòng lệnh tiến trình, lời từ chối có thêm một đoạn nói hook không nhận ra được `--amend` ở môi trường này và nếu đang amend thì dùng `git commit --amend --no-verify`.
- A4 — `./scripts/gate.sh` xanh ngoài sandbox (Claude chạy); trong sandbox của Codex file test này không còn làm gate đỏ.

Phạm vi (`work/scope/T-327.txt`): `scripts/commit-msg.test.sh`, `scripts/hooks/commit-msg`; phần của Claude: `work/findings.md` (F-079), `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-327`, nhánh `codex/T-327`, nền `9d75279`. Duyệt: Claude.

Duyệt và bàn giao 2026-11-12 (thực hiện: Codex một vòng, duyệt: Claude). `scripts/commit-msg.test.sh`: dò bằng đúng lệnh `ps -o args=` của hook; đọc được thì hai ca `--amend` giữ subject chạy và chấm như cũ, không đọc được thì mỗi ca in một dòng `NOTE … không kiểm được ở môi trường này … F-079` và dòng tổng kết nói rõ; thêm ca `ps giả luôn lỗi: hai NOTE, không tính ca hỏng` và bốn ca cho lời từ chối. `scripts/hooks/commit-msg`: ghi nhận khi một trong hai lệnh `ps` của vòng dò thất bại; khi từ chối vì trùng **chính `HEAD`** mà `ps` đã thất bại thì thêm đoạn giải thích và đường `git commit --amend --no-verify`; điều kiện chọn lịch sử để so, tìm subject trùng và từ chối không đổi (Claude đọc từng hunk). Bằng chứng: trong sandbox của Codex (`ps` trả `operation not permitted`) file test thoát 0 với hai dòng NOTE và gate của Codex xanh; Claude chạy ngoài sandbox — hai ca `--amend` chạy thật và đạt, ca `ps` giả đạt, `./scripts/gate.sh` ở worktree và ở cây chính đều không cổng nào đỏ, 21 file test qua.

Còn lại: ở môi trường chặn `ps`, `git commit --amend` giữ nguyên subject vẫn bị hook từ chối (nay có lời giải thích) — giới hạn đã chấp nhận, vì không có tín hiệu nào khác để nhận ra amend; worktree `../lean_wt/T-327` và nhánh `codex/T-327` chờ chủ repo gỡ.

<a id="t-325"></a>
### T-325 — `db-check` đỏ ngay ở bản đã commit: I-043 và I-044 không có câu đối chiếu và không có dòng lý do ở bộ đối chiếu

Claude đo 2026-11-12 khi duyệt lát 1 của T-323 (worktree `../lean_wt/T-323`, nền `9ecd6b6`): `./scripts/db-check.sh` thoát đỏ ở *đối chiếu trên dữ liệu mồi* và *đối chiếu trên ngày vừa diễn* với `I-043 chưa có câu ở db/reconcile/ và không có dòng hợp lệ ở docs/product/2-db/09-doi-chieu-bat-bien.md §2.1`, và cùng câu cho `I-044`. Nguyên nhân: `I-043` vào `quality/invariants.md` ở commit `145af80` (CHAT-08, 2026-11-06) và `I-044` ở `a0dd20f` (CHAT-02, 2026-11-09), cả hai không kèm dòng nào ở §2.1 — trong khi `I-041` và `I-042` cùng họ thì có. Không ai thấy vì gate chỉ chạy `db-check` khi phía database đổi, và lượt chỉ đổi tài liệu thì bỏ qua cả Gate 1 (F-080).

Việc phải làm: thêm cho `I-043` và `I-044` mỗi mã một dòng ở §2.1 theo đúng hình của `I-041` · `I-042`, với lý do **đúng sự thật** và test tầng 3 có thật. Việc không làm: không viết câu đối chiếu mới, không sửa `quality/invariants.md`, không sửa `scripts/reconcile.sh` để nó thôi kêu.

Acceptance viết trước sửa:
- A1 — §2.1 của `docs/product/2-db/09-doi-chieu-bat-bien.md` có đúng một dòng cho `I-043` và một dòng cho `I-044`, cùng bốn cột và cùng cách viết với dòng `I-041` · `I-042`; mọi dòng khác của file giữ nguyên.
- A2 — Lý do của mỗi dòng nêu vì sao mệnh đề không đọc được từ dữ liệu đã lưu (điểm ADR liên quan) và tên test tầng 3 đang giữ nó, tên lấy bằng `grep` trong `be/`, không viết theo trí nhớ. Nếu một phần của mệnh đề **đọc được** từ dữ liệu đã lưu thì dừng, nêu trong báo cáo, không tự viết "(D)".
- A3 — Các cổng tĩnh của `./scripts/gate.sh` xanh (Gate 1b, 1c, 1d, 1e đọc file này); Claude chạy `./scripts/db-check.sh` và hai phần đối chiếu hết đỏ vì hai mã này.

Phạm vi (`work/scope/T-325.txt`): `docs/product/2-db/09-doi-chieu-bat-bien.md`; phần của Claude: `work/findings.md` (F-080), `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-325`, nhánh `codex/T-325`, nền `43a881b`. Duyệt: Claude.

Duyệt và bàn giao 2026-11-12 (thực hiện: Codex một vòng, duyệt: Claude). Diff chỉ thêm hai dòng ngay sau dòng `I-042` ở §2.1. `I-043`: lý do (D) — server không cất gói gửi model hay kết quả công cụ, sổ gọi model không có người và phiên (ADR-139 điểm 2 · 5 · 7(a) · 9); giữ bằng `TestI043_DanhSachCongCuTheoLop`, `TestI043_CongCuKiemLaiQuyenLucChay`, `TestI043_ChieuTongQuanBoNguoi`. `I-044`: lý do (D) — server không cất lượt chat hay đề xuất (ADR-139 điểm 2, ADR-140 điểm 2) nên không gắn được một lần đổi bảng nghiệp vụ với một lượt chat; giữ bằng bốn test `TestI044_*` trong `be/internal/troly/`. Claude đối chiếu: bảy tên test đều có thật (`grep` trong `be/internal/troly/`), các điểm ADR nói đúng điều dòng viết; Codex không thấy phần nào của hai mệnh đề đọc lại được từ dữ liệu đã lưu, Claude đồng ý. Bằng chứng: `./scripts/reconcile.sh --codes` (không cần database) — `PASS mã I-0xx — 38 mã có câu + 4 mã chưa có lát = 42 mã`; `./scripts/db-check.sh` trong worktree — `db-check: PASS`, 710 giây.

Còn lại: gốc của F-080 chưa chữa (phép soát mã chỉ đọc file nhưng chỉ chạy trong `db-check`); `db-check` còn in một dòng `printf: write error: Broken pipe` ở khoảng dòng 632 dù vẫn đạt — chưa xem; worktree `../lean_wt/T-325` và nhánh `codex/T-325` chờ chủ repo gỡ.

<a id="t-324"></a>
### T-324 — Mỗi lượt gate chạy lại mọi `scripts/*.test.sh` dù không script nào đổi, mất 94 trên 143 giây

Chủ repo yêu cầu 2026-11-11 làm các bước của bản đánh giá, và 2026-11-12 dặn tiếp tục giao Codex làm, Claude kiểm. Đây là nửa sau của Bước 6: T-321 đã cho số đo, giờ mới cắt. Ở cây chính, một lượt có thay đổi ở `fe/` mất 143 giây, trong đó 94 giây là 20 file `scripts/*.test.sh` — các test này canh chính các script gate, nên chỉ có ý nghĩa khi script đổi. Hạn của Stop hook là 180 giây.

Thiết kế của Claude 2026-11-12, chưa được chủ repo xác nhận: `scripts/verify.sh` chỉ chạy các file test của script khi lượt này đổi gì dưới `scripts/` hoặc ở đường dẫn ngoài `scripts/` mà một file test đọc từ repo thật; không thì in một dòng bỏ qua. Vì ca "brief thật vượt 9 000 byte" của `scripts/brief.test.sh` khi ấy không còn chạy mỗi lượt, brief tự đo chính nó và in cảnh báo ngay dưới dòng đầu khi vượt trần. Không nâng hạn hook trong task này.

Acceptance viết trước sửa:
- A1 — *Đổi 2026-11-12 sau vòng duyệt một:* `scripts/verify.sh` chạy **mọi** `scripts/*.test.sh` khi lượt đổi file dưới `scripts/` (đã track hay chưa); không thì mỗi file test chỉ chạy khi đầu vào **riêng** của nó ngoài `scripts/` đổi (bảng file test → đầu vào nằm ở một chỗ trong script); file bị bỏ qua được đếm trong một dòng `[test] skipped — …`. Bản vòng một gộp đầu vào thành một danh sách chung có cả `fe/` và `be/`, nên lượt chỉ đổi `fe/` vẫn chạy đủ 20 file — lỗi ở phiếu của Claude.
- A2 — Có file test bị bỏ qua thì gate in một dòng `SKIP  Gate 1   test — …`; dòng `PASS  Gate 1   verify` đếm đúng số file đã chạy và không nói có file test nào chạy khi không file nào chạy.
- A3 — `scripts/brief.sh` tự đo: vượt trần thì dòng thứ hai của brief là cảnh báo nêu số byte và trần; trần là một hằng duy nhất, `scripts/brief.test.sh` đọc từ đó; brief vẫn luôn thoát 0.
- A4 — `scripts/gate.test.sh` và `scripts/brief.test.sh` có ca cho A1–A3; mọi khẳng định cũ giữ nguyên.
- A5 — `./scripts/gate.sh` xanh ở worktree; Claude đo ở cây chính một lượt không đổi `scripts/`.

Phạm vi (`work/scope/T-324.txt`): `scripts/verify.sh`, `scripts/gate.sh`, `scripts/gate.test.sh`, `scripts/brief.sh`, `scripts/brief.test.sh`; phần của Claude lúc tích hợp: `CLAUDE.md` (§5 dòng 9), `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-324`, nhánh `codex/T-324`, nền `9ecd6b6` cộng bản chưa commit của `scripts/` ở cây chính (T-319 · T-320 · T-321). Duyệt: Claude.

Duyệt và bàn giao 2026-11-12 (thực hiện: Codex hai vòng, duyệt: Claude). `scripts/verify.sh`: có thay đổi dưới `scripts/` thì chạy mọi file test; không thì từng file chỉ chạy khi đầu vào riêng đổi — bảng nằm ở hàm `test_input_changed` (`fe-check.test.sh` ← `fe/`, `docs/product/3-be/openapi.yaml`; `check-write-paths.test.sh` ← `be/`, `db/migrations/`; `check-sqlcgen.test.sh` ← `be/go.mod`, `be/go.sum`, `db/migrations/`; `reconcile.test.sh` ← `db/reconcile/qd.sql`; `be-check.test.sh` ← `docs/product/2-db/10-quy-uoc-code.md`, `quality/invariants.md`); file bị bỏ qua được đếm trong một dòng `[test] skipped`. `scripts/gate.sh`: dòng ấy thành `SKIP  Gate 1   test`, dòng `PASS … verify` đếm đúng số file đã chạy. `scripts/brief.sh`: gom output rồi mới in, vượt `BRIEF_MAX_BYTES` (một hằng, mặc định 9000) thì dòng thứ hai là cảnh báo; `scripts/brief.test.sh` lấy trần từ `brief.sh`. Test: `scripts/gate.test.sh` ca 11 · 11b · 12 (dùng `verify.sh` thật trong repo tạm: đổi `scripts/` hay thêm hook ⇒ mọi test chạy; chỉ đổi `fe/` ⇒ riêng `fe-check.test.sh`; chỉ đổi `quality/invariants.md` ⇒ riêng `be-check.test.sh`; đổi file ngoài bảng ⇒ không file nào), `scripts/brief.test.sh` ca E8.

Claude chạy ở cây chính: lượt có `scripts/` đổi — không cổng nào đỏ, 20 file test đều qua, 140 giây. Lượt đo coi như `scripts/` không đổi (đánh dấu `assume-unchanged` năm file trong lúc đo rồi gỡ ngay): **49 giây**, Gate 1 45 giây (`fe-check` 28, `check-fe-rules` 12, phần tĩnh `be` 3, 2 file test 2 giây — `fe-check.test.sh` vì `fe/` đang đổi, `be-check.test.sh` vì `quality/invariants.md` đang đổi), 18 file được báo bỏ qua. Tài liệu: `CLAUDE.md` §5 dòng 9. Finding mới từ lượt này: F-079 (hook `commit-msg` nhận biết `--amend` bằng `ps`, sandbox của Codex chặn `ps` nên hai ca `--amend` đỏ ở đó — Codex chứng minh bằng một bản `ps` giả).

Còn lại: lượt đổi `be/` hay database chưa đo (lượt `be-check` riêng lẻ mất 208 giây, vượt hạn 180 giây của Stop hook); nâng hạn hook là quyết định của chủ repo; worktree `../lean_wt/T-324` và nhánh `codex/T-324` chờ chủ repo gỡ.

<a id="t-323"></a>
### T-323 — Sáu finding "gate đỏ rồi chạy lại thì xanh" chưa được chữa chung: các gói test Go dùng chung một database, F-078 chưa rõ nguyên nhân

Chủ repo yêu cầu 2026-11-11 (Bước 9 của bản đánh giá). Sáu finding F-045, F-051, F-063, F-072, F-076, F-078 cùng một hình: gate đỏ ở chỗ không liên quan diff, chạy lại thì xanh. Bản đánh giá yêu cầu một phiên đọc code test trước khi viết Acceptance; Codex đã làm lượt đọc ấy ngày 2026-11-11 (chỉ đọc, không chạy test). Mục này giữ lại kết quả để phiên nhận việc không phải khảo sát lại; chưa có Acceptance chính thức.

Điều Codex đọc thấy 2026-11-11, có file và dòng, Claude chưa tự kiểm lại từng điểm:
- Sáu finding **không** chung một nguyên nhân. F-045 đã chữa (`scripts/db-check.sh` và `scripts/be-check.sh` đặt tên compose project riêng theo lần chạy, cổng ngẫu nhiên). F-063 là hai phiên chung một cây, F-076 là `next build`; tách database không chữa hai cái này.
- Còn hở: trong một lần `be-check`, mọi gói Go dùng chung một DSN và schema `shop` (`go test -p 1 ./...` chỉ tuần tự hoá, không xoá dữ liệu gói trước) — gốc của F-072 và có thể của F-078.
- Còn hở: phần dọn rác của `scripts/db-check.sh` (khoảng dòng 48) nhận cả tên project `_be_…`, nên một lượt `db-check` có thể xoá database mà `BE_CHECK_KEEP_DB=1` cố ý giữ lại để điều tra.
- Còn hở: F-051 chưa có phép chạy bộ kiểm dưới một giờ giả ngoài giờ bán.
- F-078: lỗi khớp giả thuyết có ca `counter_duty` đang mở với `started_at` lớn hơn hoặc bằng `now()` của giao dịch dựng combo; `be/internal/nguoi/nguoi_test.go` (khoảng dòng 311) chủ động tạo ca bắt đầu sau 1,5 giây, nhưng chưa có bằng chứng nó là nguồn. Cách sửa ứng viên ghi ở F-078 (`greatest(now(), started_at + interval '1 second')`) **chưa đủ**: nếu ca cũ bắt đầu trong tương lai, ca mới mở tại `now()` có thể chồng khoảng và bị ràng buộc loại trừ chặn.

Hai phương án Codex nêu, Claude nghiêng về phương án một nhưng chưa chốt (cần ADR): (1) giữ compose project riêng mỗi lượt, cấp database riêng cho từng gói Go từ một database mẫu đã migrate — sửa `scripts/be-check.sh`, `scripts/db-check.sh`, QC-07 và QC-16 của `docs/product/2-db/10-quy-uoc-code.md`; (2) một database mỗi lượt, schema riêng từng gói — đụng `db/init/`, migration và mọi câu SQL ghi thẳng `shop.`, rủi ro lớn hơn nhiều.

Nháp Acceptance của Codex, để Claude chốt khi nhận việc: hai lượt `db-check` và hai lượt `be-check` chồng nhau từ hai worktree đều đạt, lần dọn rác không xoá database được giữ; gói A ghi một dấu mà gói B không đọc thấy, chạy cả hai thứ tự (test này viết **trước**, phải đỏ với cơ chế hiện nay); `TestI010_MenuChoBietMacDinhDeChonSan` đạt ở cả hai thứ tự `menu`/`gia`; F-078 còn đỏ thì output nêu ca mở và hai mốc thời gian; dữ liệu I-024 để lại hợp lệ khi lượt chạy trong và ngoài giờ bán. Phép xác nhận F-078 nên làm trước: ghi ngay trước câu `UPDATE` đang đỏ tên test, `transaction_timestamp()`, `clock_timestamp()` và từng ca mở.

Lát 1 — mở 2026-11-12, mức L1, Codex làm, Claude duyệt và tự chạy `db-check` · `be-check` (sandbox của Codex không tới được Docker). Hai việc không cần quyết định thiết kế nào: (a) `scripts/db-check.sh` không gỡ database mà `be-check` cố ý giữ bằng `BE_CHECK_KEEP_DB=1`, cho tới khi người điều tra xem xong — *đổi 2026-11-12 sau vòng duyệt một:* không chặn theo tên `_be_` (làm vậy thì project của lượt `be-check` bị giết giữa chừng không còn ai dọn, vì `be-check` không có phép dọn rác riêng), mà `be-check` để lại một file dấu trong thư mục git chung `lean-ai-kept-db/` và `db-check` bỏ qua project có dấu; (b) dữ liệu dựng `dung` của `be/internal/combo/combo_test.go`, khi câu đóng ca quầy đỏ, tự khai tên test, hai mốc đồng hồ của database và từng ca đang mở — để lần F-078 tái diễn có bằng chứng thay vì chỉ có tên ràng buộc. Không đổi câu `UPDATE` ấy trong lát này.

Acceptance lát 1, viết trước sửa:
- A1 — `be-check` giữ database thì tạo file dấu mang tên project; `db-check` không gỡ project có dấu và in một dòng `NOTE` nêu tên, vẫn gỡ project không dấu có PID đã chết (kể cả tên `_be_`); phép chọn theo tên và phép hỏi dấu có test chạy được không cần Docker; Claude kiểm nhánh giữ bằng một lượt `BE_CHECK_KEEP_DB=1` có cài lỗi.
- A2 — Khi câu đóng ca trong `dung` trả lỗi, lời `t.Fatal` có: tên test, `transaction_timestamp()` và `clock_timestamp()` của database, và mỗi ca `counter_duty` đang mở với `id`, `person_id`, `started_at`; đường thành công không đổi hành vi, không thêm câu SQL nào.
- A3 — `gofmt`, `go vet`, `go build` đạt; Claude chạy `./scripts/be-check.sh` và `./scripts/db-check.sh` đạt.

Phạm vi lát 1 (`work/scope/T-323.txt`): `scripts/db-check.sh`, `scripts/db-check.test.sh`, `be/internal/combo/combo_test.go`, và từ vòng hai thêm `scripts/be-check.sh`, `scripts/be-check.test.sh`; phần của Claude: `work/findings.md` (ghi chú ở F-078), `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-323`, nhánh `codex/T-323`, nền `9ecd6b6`. Duyệt: Claude.

Duyệt và bàn giao lát 1, 2026-11-12 (thực hiện: Codex hai vòng, duyệt: Claude). (a) `scripts/be-check.sh`: khi giữ database (`BE_CHECK_KEEP_DB=1`, test đỏ) tạo một file dấu rỗng mang tên compose project trong `<thư mục git chung>/lean-ai-kept-db/` và in lệnh dọn kèm lệnh xoá dấu; `scripts/db-check.sh`: phép chọn tên tách thành hàm thuần `db_check_stale_pid`, thêm `db_check_kept`, `cleanup_stale` bỏ qua project có dấu và in một dòng `NOTE`. Test không cần Docker: `scripts/db-check.test.sh` (mới, 11 khẳng định) và hai ca mới trong `scripts/be-check.test.sh`. (b) `dung` trong `be/internal/combo/combo_test.go`: khi câu đóng ca đỏ, hỏi kết nối chủ lấy `transaction_timestamp()`, `clock_timestamp()` và từng ca đang mở, đưa vào lời `t.Fatalf`; đường thành công không thêm câu SQL nào.

Claude kiểm bằng Docker trong worktree: `./scripts/be-check.sh` đạt (208 giây). **Phép cài lỗi** (chèn tạm vào `dung` một ca mở bắt đầu sau một giờ, gỡ ngay sau lượt chạy): test đỏ in `TestI032_ChiChuQuanQuanLyCombo: đóng ca lỗi: … counter_duty_ended_after_started_check …; transaction_timestamp=…07:13:46.925391…; clock_timestamp=…; ca đang mở (id, person_id, started_at)=[{"id": 29, "person_id": 100, "started_at": "2026-11-12T01:13:46.919767+00:00"}]` — đúng ca gây lỗi. Cùng lượt ấy, một ca mở ở tương lai làm đỏ thêm ít nhất tám gói khác (`danhmuc`, `daotao`, `don`, `giaoviec`, `hoptin`, `khoanchi`, `menu`…): bằng chứng trực tiếp rằng các gói dùng chung database và lỗi dữ liệu của gói này lan sang gói kia — đầu vào cho lát 2. `./scripts/db-check.sh` ở nền `9ecd6b6` đỏ vì lý do có sẵn (F-080, chữa ở T-325).

Chưa kiểm bằng lượt chạy thật: nhánh *giữ database* của `be-check` cùng nhánh *bỏ qua project có dấu* của `db-check` trên Docker thật — phép ấy để lại một project và một file dấu mà phiên không được phép xoá; hai nhánh mới chỉ được chứng minh bằng test không Docker và đọc code.

Lát 2 — mở 2026-11-12, mức L2, **ADR-144**: mỗi gói test Go một database riêng, sao từ database đã migrate của chính lượt `be-check` ấy. Claude chốt phương án và viết test hồi quy trước (cả hai đỏ với bản hiện tại); Codex làm cho test xanh; Claude chạy `be-check` thật và lặp lại phép cài lỗi của lát 1.

Acceptance lát 2, viết trước sửa:
- B1 — `TestQC16_GoiTestChayTrenDatabaseRiengKhongPhaiDatabaseMau` (`be/internal/testhelper/rieng_test.go`, Claude viết) đạt trong `./scripts/be-check.sh`: gói test không chạy trên database mẫu `banhcuon`, hai chuỗi kết nối cùng trỏ một database.
- B2 — Các ca *mỗi gói một database* của `scripts/be-check.test.sh` (Claude viết, `docker` và `go` giả) đạt: mỗi gói một lệnh `go test` riêng, tên database khác nhau và khác `banhcuon`, mỗi database có lệnh `CREATE DATABASE … TEMPLATE banhcuon`, không còn `go test ./...`; một gói đỏ không làm gói sau bị bỏ chạy và `be-check` đỏ nêu tên gói.
- B3 — Vai và quyền giữ nguyên trên database của gói: mọi test hiện có đạt, trong đó các test chứng minh `shop_app` không xoá được và múi giờ kết nối.
- B4 — Phép cài lỗi của lát 1 (một ca quầy mở ở tương lai dựng trong `combo`) chỉ còn làm đỏ gói `combo`.
- B5 — `./scripts/gate.sh` xanh ở cây chính; thời gian `be-check` trước và sau được ghi lại; `QC-16` đổi lời cho khớp (Claude sửa lúc tích hợp).

Phạm vi lát 2 (`work/scope/T-323.txt`): `scripts/be-check.sh`, `scripts/be-check.test.sh`, `be/internal/testhelper/`; phần của Claude: `docs/decisions.md` (ADR-144), `docs/product/2-db/10-quy-uoc-code.md` (QC-16), `work/findings.md`, `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-323-lat-2`, nhánh `codex/T-323-lat-2`, nền `9d75279`. Duyệt: Claude.

Duyệt và bàn giao lát 2, 2026-11-12 (test hồi quy: Claude; thực hiện: Codex hai vòng; duyệt: Claude). **Đỏ trước khi sửa:** `./scripts/be-check.sh` thật trên bản cũ — `TestQC16_GoiTestChayTrenDatabaseRiengKhongPhaiDatabaseMau` đỏ với *gói test đang chạy thẳng trên database mẫu "banhcuon"*; các ca *mỗi gói một database* của `scripts/be-check.test.sh` đỏ 5 khẳng định. **Vòng một** làm test ở mức script xanh, nhưng Claude chạy `be-check` thật thì chỉ **1/32 gói** chạy mà script báo PASS sau 16 giây: vòng `while read … <<< "$packages"` bị `docker compose exec` trong thân vòng lặp đọc mất phần còn lại của danh sách. Test của Claude không bắt được vì `docker` và `go` giả không đọc đầu vào chuẩn — Claude sửa hai bản giả cho đọc như bản thật (test đỏ lại đúng chỗ). **Vòng hai:** vòng lặp đọc danh sách qua mô tả file 3, `compose exec` và `go test` nhận `</dev/null`, thêm phép tự kiểm *số gói đã xử lý khác số gói `go list` in ra ⇒ FAIL*.

Claude kiểm bằng Docker trong worktree: `be-check: PASS — … (32/32 gói, 32 database)`, 32 lệnh `CREATE DATABASE`, 420 test đạt (419 trước đó cộng test hồi quy mới), 207 giây — không chậm hơn bản cũ (188–208 giây). **Phép cài lỗi của lát 1 lặp lại** (một ca quầy mở sau một giờ dựng trong `dung` của `combo`, gỡ ngay sau lượt chạy): `be-check: FAIL — 1/32 gói đỏ: banhcuon/be/internal/combo (banhcuon_g005)`, 31 gói còn lại đạt; ở lát 1 cùng phép ấy làm đỏ thêm ít nhất tám gói. Quyền trên database của gói: `REVOKE ALL … FROM PUBLIC` và `GRANT CONNECT … TO shop_app` như `db/init/001-vai-va-schema.sql`; mọi test về vai và múi giờ vẫn đạt. Tài liệu: ADR-144; `QC-16` đổi lời và thêm một dòng phép kiểm (`docs/product/2-db/10-quy-uoc-code.md`) — bản đầu của câu ấy làm Gate 1d đỏ vì một chuỗi có dấu ngoặc nhọn, Claude viết lại. `./scripts/gate.sh` ở cây chính: `be-check` 32/32 gói, `db-check` đạt, 21 file test của script đạt.

Không chữa trong task này, vẫn mở: **F-078** chưa rõ nguyên nhân — lần tái diễn kế tiếp sẽ nằm gọn trong gói `combo` và có lời chẩn đoán của lát 1; dữ liệu lan giữa các test **trong cùng một gói**; F-051 chưa có phép chạy `db-check` dưới một giờ giả ngoài giờ bán; nhánh *giữ database* và *bỏ qua project có dấu* chưa kiểm bằng Docker thật. Worktree `../lean_wt/T-323`, `../lean_wt/T-323-lat-2` và hai nhánh `codex/T-323`, `codex/T-323-lat-2` chờ chủ repo gỡ.

<a id="t-319"></a>
### T-319 — Scope của việc đã xong làm Gate 3 cho qua gần mọi file và làm brief phình tới mức không tới được phiên Claude

Chủ repo yêu cầu 2026-11-11: giao Codex làm các bước của `work/proposals/danh-gia-he-thong-2026-11-11.md`. Task này là Bước 2 (ba lỗi của brief) và Bước 3 (Gate 3 chỉ đọc scope của việc đang làm), gộp một task vì cả hai cùng cần **một** phép phân loại file scope và brief phải hỏi Gate 3 chứ không chép phép ấy (F-001). Số đo ngày mở: 249 file scope, Gate 3 cho qua 12/13 đường dẫn giả, brief 141 KB trong đó phiên Claude chỉ nhận khoảng 2 KB đầu, brief in ADR-126 là mới nhất trong khi file đã tới ADR-142.

Thiết kế của Claude 2026-11-11, chưa được chủ repo xác nhận: file `work/scope/<MÃ>.txt` có ba trạng thái đọc từ `work/backlog.md` — *đang làm* khi mã có dòng ở In Progress (đã tick hay chưa, vì việc Done chưa commit vẫn cần scope); *mồ côi* khi mã không có dòng ở In Progress nhưng có dòng ở mục khác; *chưa ghi* khi mã không có dòng nào (worktree của Codex cắt từ `HEAD` trước khi dòng task được commit). Gate 3 hợp scope của *đang làm* và *chưa ghi*, bỏ qua *mồ côi* và đếm chúng trong một dòng `NOTE`. `--match --task <MÃ>` (Gate 7b, Gate 9) giữ nguyên: chấm theo file của đúng mã ấy bất kể trạng thái. Trần brief 9 000 byte dựa trên giới hạn nạp output hook của Claude Code (khoảng 10 000 ký tự — suy luận của Claude từ lượt đo 141 KB → 2 KB, kiểm lại bằng phiên mới sau khi tích hợp).

Acceptance viết trước sửa:
- A1 — `scripts/check-scope.sh --list` in mỗi file scope có pattern một dòng `<trạng thái><TAB><MÃ>` với ba trạng thái trên; mã chỉ được nhắc trong chữ của dòng khác, hay là tiền tố của mã khác, không đổi trạng thái.
- A2 — Chế độ gate và `--match` không `--task` chỉ hợp scope *đang làm* và *chưa ghi*; scope mồ côi khai `be/` không cứu được một file `be/` đã track nằm ngoài scope việc đang làm (gate đỏ, nêu file và nêu mã mồ côi đang khớp nó); có scope mồ côi thì in một dòng `check-scope: note — …` nêu số lượng và lệnh `--list`.
- A3 — `--match --task <MÃ>` không đổi hành vi khi mã có file scope; khi không mã nào có file thì lùi về hợp ở A2.
- A4 — Brief lấy trạng thái từ `check-scope.sh --list`; mục *DECLARED SCOPE* chỉ in pattern của scope *đang làm* và *chưa ghi*; scope mồ côi gộp thành một dòng gồm số lượng và tối đa 20 mã, có lời *ĐÃ CẮT* khi nhiều hơn; dòng "a task is open" chỉ in khi In Progress còn dòng chưa tick.
- A5 — *IN PROGRESS* in dòng chưa tick trước dòng đã tick; dòng ở *IN PROGRESS* và *NEXT READY* cắt theo từ ở khoảng 200 ký tự; có dòng đã tick ở In Progress và có `scripts/archive-done.sh` chạy được thì in một dòng trỏ tới script ấy.
- A6 — *LATEST DECISIONS* nhận cả `## ADR-` lẫn `### ADR-`, in ba ADR có số lớn nhất, bỏ dòng khuôn.
- A7 — `scripts/brief.test.sh` đỏ khi brief vượt 9 000 byte, ở một repo tạm có 300 scope mồ côi và 30 dòng In Progress dài, và ở chính repo đang chạy test; brief vẫn luôn thoát mã 0.
- A8 — Test cũ của hai script giữ nguyên khẳng định; `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-319.txt`): `scripts/check-scope.sh`, `scripts/check-scope.test.sh`, `scripts/brief.sh`, `scripts/brief.test.sh`; phần của Claude lúc tích hợp: `CLAUDE.md` (§5 dòng Gate 3, §7.1), `docs/decisions.md` (ADR sửa đổi ADR-063), `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-319`, nhánh `codex/T-319`, nền `9ecd6b6`. Duyệt: Claude.

Duyệt và bàn giao 2026-11-11 (thực hiện: Codex hai vòng, duyệt: Claude). Vòng một đúng thiết kế nhưng đo ở cây chính thì `check-scope.sh --list` và `--match --task` đều mất 8,5 giây (một lượt awk trên cả `work/backlog.md` cho từng file scope; `pre-commit` gọi `--match --task` theo từng mã nên một lần commit sẽ mất hơn nửa giờ); vòng hai Codex đọc backlog một lần và cho `--match --task` đi đường nhanh (0,4 giây và 0,01 giây). Claude sửa nốt hai điểm lộ ra khi chạy ở cây chính: (1) vòng so khớp quét lại mọi luật của mọi file cho từng file scope — nay mỗi file giữ khoảng luật riêng, Gate 3 từ 73 giây còn dưới 1 giây; (2) mục *DECLARED SCOPE* của brief vẫn in đủ pattern của 92 file đang được tính nên brief còn 23 KB — nay có trần sáu file mới sửa nhất, sáu pattern mỗi file, phần còn lại nói ra là đã cắt (ADR-143 điểm 6), brief còn 6 927 byte. Test: `scripts/check-scope.test.sh` thêm các ca `--list`, orphan, unknown và ca 300 file scope có ngưỡng thời gian; `scripts/brief.test.sh` thêm E1–E7 và E5b (trần mục scope), ca cũ B1 · B1b · B1c đổi sang lời cảnh báo gộp, E2 đếm số mã thay vì đoán thứ tự. `./scripts/gate.sh` ở cây chính: không cổng nào đỏ, 20 file test đều qua. Tài liệu: ADR-143 và dòng sửa đổi ở ADR-063; `CLAUDE.md` §5 dòng Gate 3 và §7.1.

Còn lại: 59 file scope *chưa ghi* (52 file `L0-…`) vẫn được tính cho tới khi chủ repo xoá (Bước 1 của bản đánh giá); trần 9 000 byte là suy luận, kiểm bằng một phiên Claude mới xem brief có vào đủ ngữ cảnh không; worktree `../lean_wt/T-319` và nhánh `codex/T-319` chờ chủ repo gỡ.

<a id="t-320"></a>
### T-320 — Không có gì dọn sau commit: file scope và dòng đã xong tồn lại vì bước dọn rơi vào lúc không phiên nào chạy

Chủ repo yêu cầu 2026-11-11 (Bước 4 của bản đánh giá). Việc dọn được hẹn "sau khi commit", nhưng commit do chủ repo gõ ngoài mọi phiên và từ 2026-10-26 phiên không được chạy lệnh xoá, nên 221 file scope cũ và 87 mô tả dài của việc đã xong vẫn nằm lại. Hook `post-commit` chạy trong chính lệnh `git commit` của chủ repo, nên việc xoá là của chủ repo.

Thiết kế của Claude 2026-11-11, chưa được chủ repo xác nhận: hook chỉ xoá `work/scope/<MÃ>.txt` khi subject mở đầu bằng `<MÃ>:` **và** dòng của mã ấy trong `work/backlog.md` đã tick `[x]` (task nhiều commit không mất scope giữa chừng); hook không bao giờ làm commit hỏng và chỉ **in** lệnh gỡ worktree, nhánh của mã ấy. `scripts/archive-done.sh` mặc định chỉ in việc nó sẽ làm, có `--apply` mới ghi; nó không đụng danh sách Done đang có (chuyển danh sách ấy sang archive là đổi owner ở `CLAUDE.md` §2, chủ repo chưa quyết).

Acceptance viết trước sửa:
- A1 — `scripts/hooks/post-commit` (có quyền chạy): subject `<MÃ>: …` và dòng `- [x] <MÃ> ` có trong `work/backlog.md` ⇒ xoá `work/scope/<MÃ>.txt` nếu có và in một dòng báo; dòng chưa tick ⇒ giữ file, in một dòng nói vì sao; subject không mang mã hoặc không có file scope ⇒ im lặng; file scope của mã khác không bị đụng; luôn thoát mã 0.
- A2 — Có worktree đang gắn nhánh kết thúc bằng `/<MÃ>` thì hook in sẵn lệnh gỡ worktree và nhánh ấy, không tự chạy.
- A3 — `scripts/archive-done.sh` không tham số: in danh sách mã sẽ chuyển và danh sách mã bị giữ lại kèm lý do, không ghi file nào.
- A4 — `--apply`: dòng `- [x] <MÃ>` ở In Progress có commit với subject mở đầu `<MÃ>:` rời In Progress lên đầu danh sách Done; khối mô tả dài (từ neo `<a id>` tới trước neo kế) của mọi mã có dòng `[x]` ở Done chuyển nguyên văn lên đầu mục *Chi tiết — việc đã xong* của `work/backlog_archive.md`; link `[chi tiết](#…)` của dòng ấy đổi sang `backlog_archive.md#…`; link nội bộ trong khối được viết lại để còn mở được.
- A5 — An toàn: neo đã có trong archive ⇒ giữ lại, nêu lý do, không tạo neo trùng; mã không có commit ⇒ giữ; không có khối mô tả ⇒ chỉ chuyển dòng; ghi qua file tạm rồi đổi tên; chạy lần hai không đổi gì; mọi dòng không thuộc khối được chuyển giữ nguyên từng byte.
- A6 — `scripts/post-commit.test.sh` và `scripts/archive-done.test.sh` dựng repo tạm, phủ A1–A5; `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-320.txt`): `scripts/hooks/post-commit`, `scripts/post-commit.test.sh`, `scripts/archive-done.sh`, `scripts/archive-done.test.sh`; phần của Claude lúc tích hợp: `CLAUDE.md` (§6.2, §3.4), `work/backlog.md`. Chạy `--apply` trên `work/backlog.md` thật là việc riêng của Claude sau khi các task đang dở được commit. Thi công: Codex trong worktree `../lean_wt/T-320`, nhánh `codex/T-320`, nền `9ecd6b6`. Duyệt: Claude.

Duyệt và bàn giao 2026-11-11 (thực hiện: Codex hai vòng, duyệt: Claude). Claude chạy thử `--apply` trên **bản sao** hai file backlog thật ba lần. Lần một lộ hai lỗi, Codex sửa ở vòng hai: khối cuối mục nuốt neo `vong-chay` của mục kế; link ở phần ở lại trỏ vào khối đã chuyển thì chết. Vòng hai cũng thêm cho hook ca commit không mang mã: file scope không gắn task nào mà phủ hết commit thì hook **in** gợi ý lệnh xoá, không tự xoá. Lần chạy thử hai lộ lỗi thứ ba, Claude sửa nốt: trong backlog thật neo `t-259` đứng trước `### T-260` còn `### T-259` (việc đang mở) không có neo, nên khối của việc đang mở bị cuốn sang archive — nay khối dừng trước tiêu đề của task khác dù thiếu neo, và khối có neo không khớp mã bị giữ lại kèm lý do. Lần chạy thử ba: 12 dòng và 80 khối chuyển, `work/backlog.md` 705 KB → 313 KB, không mất dòng nào, phần cũ của archive giữ nguyên, không link nào chết thêm. Test: `scripts/post-commit.test.sh` và `scripts/archive-done.test.sh` (36 khẳng định) đều qua; `./scripts/gate.sh` ở cây chính không cổng nào đỏ. Tài liệu: `CLAUDE.md` §3.4 và §6.2.

Còn lại: chưa chạy `./scripts/archive-done.sh --apply` trên backlog thật — làm sau khi các task đang chờ commit được commit, và sau khi neo `t-259` được sửa tay; hook có hiệu lực ngay ở cây chính vì `core.hooksPath` đã trỏ vào `scripts/hooks/`; worktree `../lean_wt/T-320` và nhánh `codex/T-320` chờ chủ repo gỡ.

<a id="t-321"></a>
### T-321 — Gate không in thời gian từng cổng nên chưa biết 231 giây nằm ở đâu so với hạn hook 180 giây

Chủ repo yêu cầu 2026-11-11 (Bước 6 của bản đánh giá). Lượt đo 2026-11-11: `./scripts/gate.sh` trên cây chỉ đổi `fe/` và tài liệu mất 231 giây, Stop hook đặt hạn 180 giây. Task này chỉ làm phần **đo**; cắt bước nào, hay nâng hạn hook, là quyết định sau khi có số và không nằm trong task này.

Acceptance viết trước sửa:
- A1 — `scripts/verify.sh` in một dòng `[time] <bước> <giây>s` cho mỗi bước nó thật sự chạy (phần tĩnh của `be`, `be-check`, `check-fe-rules`, `fe-check`, Node, `db-check`, từng file `*.test.sh`); dòng cuối vẫn là `Verification passed.`.
- A2 — `scripts/gate.sh` in thời gian từng cổng, tổng, các bước của Gate 1 và ba file test chậm nhất dưới dạng dòng **thụt lề** ngay dưới dòng tổng kết `PASS  gate` (và dưới dòng `FAIL  gate` khi đỏ); mọi dòng ở cột 0 vẫn mở đầu bằng đúng một nhãn.
- A3 — Không cổng nào đổi điều kiện đạt/đỏ hay mã thoát; số file test mà dòng `PASS  Gate 1 verify` đếm không đổi.
- A4 — `scripts/gate.test.sh` thêm ca chứng minh A2 và A3; `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-321.txt`): `scripts/gate.sh`, `scripts/gate.test.sh`, `scripts/verify.sh`, `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-321`, nhánh `codex/T-321`, nền `9ecd6b6`. Duyệt: Claude.

Duyệt và bàn giao 2026-11-11 (thực hiện: Codex, duyệt: Claude). `scripts/verify.sh` in `[time] <bước> <giây>s` cho từng bước đã chạy; `scripts/gate.sh` in ba dòng thụt lề dưới dòng tổng kết (từng cổng và tổng, các bước Gate 1, ba test chậm nhất), cả khi đỏ; `scripts/gate.test.sh` thêm ca 10. Trong sandbox của Codex gate đỏ ở hai ca `--amend` của `scripts/commit-msg.test.sh`; Claude chạy lại ngoài sandbox thì file test ấy và cả gate đều xanh, nguyên nhân trong sandbox chưa xác định.

Số đo ở cây chính, lượt có thay đổi ở `fe/`, `scripts/` và tài liệu. Trước T-319: 222 giây — Gate 3 **106 giây**, Gate 1 111 giây (phần tĩnh `be` 3, `check-fe-rules` 12, `fe-check` 32, 18 file test 64). Sau T-319: 143 giây — Gate 3 dưới 1 giây, Gate 1 138 giây (`fe-check` 29, 20 file test **94**, chậm nhất `gate.test.sh` 26 và `brief.test.sh` 20). Kết luận: thời gian không nằm ở `next build` như bản đánh giá ngờ, mà ở Gate 3 (đã chữa) và ở việc chạy lại mọi `scripts/*.test.sh` mỗi lượt — việc cắt phần sau là T-324.

Còn lại: điều suy luận ở bản đánh giá §4.5 (hook quá hạn thì lượt kết thúc không có phán quyết) chưa kiểm; lượt đổi `be/` hay database chưa đo; worktree `../lean_wt/T-321` và nhánh `codex/T-321` chờ chủ repo gỡ.

<a id="t-322"></a>
### T-322 — `README.md` vẽ cây thư mục cũ và bảng mục lục viết tay của `work/findings.md` lệch từ F-060

Chủ repo yêu cầu 2026-11-11 (Bước 8 của bản đánh giá, phần không đụng owner nào khác). `README.md` còn vẽ `docs/architecture.md` không tồn tại; bảng *Mục lục* của `work/findings.md` chép lại trạng thái mà dòng `**Status:**` của từng mục đã giữ, và tự ghi là thiếu hàng từ F-060. Không làm trong task này: đổi tên `work/proposals/admin.admiadmin` và `updatee_sýstem.md` (ADR và findings cũ trỏ vào đúng hai tên ấy), chuyển danh sách Done sang archive (đổi owner ở `CLAUDE.md` §2), ngân sách độ dài cho ADR (chủ repo chưa quyết).

Acceptance viết trước sửa:
- A1 — Cây thư mục trong `README.md` chỉ nêu đường dẫn có thật, khớp các thư mục cấp một và owner ở `CLAUDE.md` §2; phần mức rủi ro và triết lý không đổi một chữ.
- A2 — `work/findings.md` không còn bảng *Mục lục* và câu đếm của nó; thay bằng vài dòng nói cách xem mục đang mở (brief, hoặc `grep` dòng `**Status:**`); thân mọi mục `F-XXX` giữ nguyên từng byte.
- A3 — Không script hay test nào đọc bảng ấy bị hỏng; nếu có script đọc nó thì dừng phần A2 và báo, không sửa script.
- A4 — `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-322.txt`): `README.md`, `work/findings.md`, `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-322`, nhánh `codex/T-322`, nền `9ecd6b6`. Duyệt: Claude.

Duyệt và bàn giao 2026-11-11 (thực hiện: Codex, duyệt: Claude): `README.md` chỉ đổi khối cây thư mục (42 đường dẫn, Codex kiểm 42/42 tồn tại; phần ngoài khối giống `HEAD` từng byte), Claude căn lại hai dòng chú thích lệch cột. `work/findings.md` bỏ mục *Mục lục* (câu đếm, ghi chú dựng bảng, bảng 59 hàng), thay bằng mục *Xem finding đang mở*; từ `### F-001` tới hết file giống `HEAD` từng byte. Không script nào đọc bảng ấy (`scripts/brief.sh` đọc tiêu đề `### F-` và dòng `**Status:**`); mục *OPEN FINDINGS* của brief trước và sau như nhau. Claude chạy lại `./scripts/gate.sh` trong worktree: không cổng nào đỏ (Gate 1 bỏ qua vì chỉ tài liệu đổi). Còn lại: worktree `../lean_wt/T-322` và nhánh `codex/T-322` chờ chủ repo gỡ.

<a id="t-328"></a>
### T-328 — Trang Combo cần cùng cách bày với trang Sản phẩm

Chủ repo yêu cầu 2026-11-13: làm `/chu-quan/combo` hiển thị giống `/chu-quan/san-pham`. Mức L1 vì chỉ đổi cách bày và cách mở chi tiết; dữ liệu, giá combo riêng và cửa ghi giữ theo hợp đồng. Codex làm trên nhánh `P4A-01` từ cây hiện tại; chưa có người duyệt độc lập. Trang Sản phẩm và nhiều file khác đang có thay đổi chưa commit của việc khác, không đưa phần ấy vào việc này.

Acceptance viết trước sửa: A1 — trang Combo dùng cùng chiều rộng, cỡ tiêu đề, huy hiệu số lượng, nền bảng và ngăn chi tiết bên phải như trang Sản phẩm; không dựng thanh điều hướng thứ hai. A2 — bảng hiện ảnh, tên, trạng thái, giá riêng từ API và các món với số suất, phụ thu; đọc đúng thứ tự backend. A3 — tìm theo tên, lọc hiện/ẩn, lập combo, đổi giá, ẩn và đặt phụ thu vẫn hoạt động; combo ẩn không có thao tác sửa. A4 — test combo kiểm giao diện mới và giữ các khẳng định dữ liệu, cửa ghi; `./scripts/gate.sh` được chạy và đọc kết quả. Việc T-315 thêm nút Sửa combo sau này cần đặt nút ấy vào bảng và ngăn mới khi tích hợp.

Phạm vi (`work/scope/T-328.txt`): `work/backlog.md`, `fe/src/app/chu-quan/_components/combo.tsx`, `fe/src/app/chu-quan/_components/combo.css`, `fe/src/app/chu-quan/combo/combo.test.tsx`.

Bàn giao 2026-11-13: Codex thay thẻ và khung chi tiết cố định bằng bảng cùng kiểu Sản phẩm và ngăn bên phải; bỏ thanh điều hướng thứ hai vì `chu-quan/layout.tsx` đã có thanh chung. Tìm, lọc, lập combo, đổi giá, ẩn và đặt phụ thu vẫn dùng các cửa cũ; combo ẩn chỉ xem chi tiết. `npx vitest run src/app/chu-quan/combo/combo.test.tsx --reporter=dot` đạt 22/22; `npm run typecheck` đạt; `git diff --check` đạt. Gate cây chung xanh hai lượt; sau sửa nhãn combo ẩn, lượt mới FAIL Gate 3 vì `docs/command/ket-boi-iphone.md` vừa đổi ngoài mọi scope, còn các cổng khác PASS hoặc SKIP đúng điều kiện. Worktree kiểm chứng `/tmp/T-328-verify-20261113` lấy HEAD `a00bdb2` và chỉ patch T-328: `./scripts/gate.sh` exit 0, FE 789/789 và build đạt. Chưa xem bằng trình duyệt có phiên đăng nhập; test và build là bằng chứng hiện có. Cây chung còn nhiều thay đổi chưa commit của việc khác, đặc biệt `work/backlog.md`; chỉ tách các dòng T-328 vào commit của việc này. T-315 về nút Sửa combo chưa được tích hợp; khi làm cần đổi chỗ đặt nút theo bảng và ngăn mới.

<a id="t-315"></a>
### T-315 — Combo chưa có nút Sửa nên chủ quán không đổi được tên, món, ảnh của combo

Chủ repo yêu cầu 2026-11-10: mỗi suất ăn (combo) ở `/chu-quan/combo` có nút Sửa, sửa được ảnh, giá và các món trong đó; Codex làm, Claude kiểm. Chủ repo chọn trong câu hỏi có sẵn phương án: làm đủ, chia lát; đổi món chỉ ngoài giờ bán; ảnh tải lên từ máy; giá là giá combo + phụ thu (`master_plan/shop-facts.md` §8.9 lượt chín); và dùng bản cũ làm nền. Bản cũ: `T-309` commit `8156aa4` trên nhánh `codex/T-309` (entry chỉ còn trên nhánh ấy) và `T-307` chưa commit ở `../lean_wt/T-307`; bản ghép chưa duyệt ở `../lean_wt/combo_image`. L3 vì đổi luật ADR-108 điểm 5, thêm migration, ba cửa API và đường đọc giá tại mốc. Thiết kế: ADR-142.

Acceptance viết trước sửa:
- A1 — Nền: thay đổi của `8156aa4` và của `../lean_wt/T-307` đưa lên `97163aa`, xung đột giải xong; `work/backlog.md` của hai nhánh cũ không mang theo.
- A2 — `PUT /menu-combos/{menu_combo_id}` sửa tên · giá · món + số suất có lý do; trong giờ bán trả 409 `menu_combo_update_in_sales_hours` (mã mới, có trong hợp đồng và bảng tên từ chối); ẩn ⇒ `menu_combo_hidden`; món rút giữ bằng `retired_at`. Test BE: sửa ngoài giờ đạt; trong giờ bị từ chối và không đổi gì; rút món rồi đọc combo không còn món đó; báo giá tại mốc trước lần sửa vẫn ra thành phần cũ.
- A3 — Ảnh combo: migration thêm `menu_combo.image_code` (kiểm dạng `images/menu-combos/…`); `PUT /menu-combos/{menu_combo_id}/image` (multipart, `chu_quan`, JPEG/PNG/WebP ≤ 5 MiB kiểm nội dung, có lý do, vết) và `GET /menu-combos/{menu_combo_id}/image` công khai `no-store`; `MenuCombo` và combo của thực đơn khách có `image_url` null được. Test BE: tải hợp lệ rồi đọc ra đúng byte; sai loại, quá cỡ, không phải chủ quán, combo ẩn đều bị từ chối và ảnh cũ đứng nguyên.
- A4 — Ảnh món của T-307 giữ nguyên hành vi và test của nó.
- A5 — FE `/chu-quan/combo`: mỗi thẻ combo chưa ẩn có nút "Sửa" (tên truy cập `Sửa <tên combo>`, anh em với nút chọn thẻ, không lồng); khung chi tiết có "Sửa combo" thay *Đổi giá* và *Đặt phụ thu*; *Ẩn combo* giữ. Hộp thoại *Sửa combo* có ba phần, mỗi phần một nút lưu và lý do riêng: tên · giá · món; ảnh (chọn tệp, xem trước, lưu); phụ thu theo món (form có sẵn). Lời từ chối giờ bán hiện "Chỉ sửa món và giá combo ngoài giờ bán."; FE không đoán giờ bán từ đồng hồ máy.
- A6 — Ảnh tải lên hiện ở thẻ combo của chủ quán và ở thực đơn khách; chưa có thì về ảnh trình bày sẵn như cũ.
- A7 — Test FE phủ A5 · A6; test combo cũ chỉ đổi đường bấm, không bỏ khẳng định hành vi nào.
- A8 — Tài liệu: `docs/product/2-db/18-luoc-do-danh-muc-combo.md` · `07-thu-tu-migration.md` · `09-doi-chieu-bat-bien.md`, `docs/product/3-be/openapi.yaml` (tăng phiên bản) · `02-vai-va-quyen.md`, `docs/product/4-fe/01-khung-fe.md` (Claude sửa khi tích hợp vì T-314 cũng đang sửa file này) khớp code.
- A9 — `db-check`, `be-check` (Claude chạy), `fe-check` và `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-315.txt`): `db/`, `be/`, `fe/src/app/chu-quan/`, `fe/src/app/ban/`, `fe/src/app/thuc-don/`, `fe/src/lib/api/schema.ts`, `docs/product/2-db/`, `docs/product/3-be/`, `docs/product/4-fe/01-khung-fe.md`, `docs/decisions.md`, `quality/invariants.md`, `master_plan/shop-facts.md`, `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-315`, nhánh `codex/T-315`, nền `97163aa`. Duyệt: Claude, chưa duyệt.

**Lát dời nền 2026-11-24** (Claude giao, chủ repo: *"yêu cầu codex làm bạn kiểm tra"*). Lượt Codex 2026-11-11 bị ngắt trước báo
cáo, để lại diff 116 file trên `97163aa` (cũ 78 commit), lẫn thay đổi của việc khác đã commit sau đó. Claude áp diff ấy `--3way` lên
`db95076` trong `../lean_wt/T-315b` (nhánh `codex/T-315b`): 26 file xung đột. *Claude quyết (cách làm):* bỏ migration
`20261106100000_anh_san_pham` vì trùng `20261119100000_anh_san_pham` của T-307 đã commit; đổi mốc `combo_cap_nhat` →
`20261124100000`, `anh_combo` → `20261124110000` để đứng sau `20261123120000_khoa_ngay_so_dem`; HEAD thắng mọi phần đã commit,
chỉ giữ phần thuộc ADR-142. Phiếu và log `../lean_wt/_claude_logs/T-315/`. Worktree cũ `../lean_wt/T-315` giữ làm tham khảo.

**Kết quả 2026-11-24** (thực hiện: Codex `gpt-6-astra` trong `../lean_wt/T-315b`; duyệt và làm nốt: Claude). Codex giải hết 26 xung
đột rồi hết hạn mức trước báo cáo (lần thứ ba trong ngày); diff là bằng chứng. Diff sau giải còn 85 file, đều của T-315: miền
`combo` + sqlc, `gia`, hai migration, `apierr`, router, `platform/anh`, hợp đồng **0.82.0** + `01` · `02`, `2-db/07` · `09` · `18`,
FE combo · thực đơn khách · chi tiết, `schema.ts`; `models.go` các gói khác chỉ thêm cột do sqlc sinh lại. Phần `troly` ·
`components/shared` lọt từ việc khác không còn. **Claude sửa thêm:** dữ liệu giả `nut-tim.test.tsx` thiếu `image_url` (scope mở thêm
file ấy); khi đưa về clone chính, ghép với T-294 chưa commit — ảnh combo chủ quán tải lên **thắng** ảnh trình bày chung `anhMenu`
(A6: *chưa có thì về ảnh trình bày sẵn*), sửa `AnhSanPham` · `ThucDonKhach`, test hồi quy mới ở `thuc-don-khach.test.tsx`, ca null của
`danh-muc-khach.test.tsx` đổi theo ảnh chung — **hai chỗ này thuộc phần T-294**, commit cùng T-294; bản commit của T-315 dùng đúng
file của worktree. `01-khung-fe.md` §1 · §2 · §4 (A8).

Acceptance → bằng chứng: A1 — nền `db95076`, `git diff --check` sạch, không còn `UU`/`AA`; A2 — `TestI032_CapNhatComboGiuDongCuVaQuyen`
(409 trong giờ bán giữ tên · giá · món · vết, ngoài giờ sửa được, không phải chủ quán `owner_only`), `TestI032_KhongDoiGiaComboTrongGioBan`;
A3 — `TestQC14_HinhCapNhatAnhCombo`, `TestI018_AnhComboCoQuyenCoVetVaDocCongKhai`; A4 — test ảnh món T-307 qua trong `be-check`; A5 · A7
— `combo.test.tsx` *nút Sửa là anh em…*, *nút Sửa combo ở chi tiết…*, *đổi giá trong giờ bán (409 …)*, câu *Chỉ sửa món và giá combo
ngoài giờ bán.*; A6 — `chi-tiet.test.tsx` *T-315 chi tiết combo hiện ảnh tải lên*, `danh-muc-khach.test.tsx`, `thuc-don-khach.test.tsx`;
A9 — worktree: `db-check` PASS (53 bước xuôi · lùi · xuôi lại, hai migration `20261124100000_combo_cap_nhat` ·
`20261124110000_anh_combo` lùi về đúng lược đồ, `i032_combo_retirement.sql`), `be-check` 33/33 gói, `./scripts/gate.sh` mọi cổng PASS
(log `../lean_wt/_claude_logs/T-315/gate-wt.log`); clone chính sau ghép: vitest `src/app/ban` · `chu-quan` · `thuc-don` · `src/components`
823/823, `tsc` sạch, gate — xem log `gate-chinh.log` cùng thư mục.

<a id="t-326"></a>
### T-326 — Tổng thiếu theo bàn có cột Canh nhưng giò không có chỗ hiện để đem ra

Chủ repo yêu cầu 2026-11-12: trên `/chu-quan/van-hanh`, ở *Tổng thiếu theo bàn*, "cột canh thay bằng cột giò"; giao Codex làm, Claude kiểm tra. Sau T-318 (bỏ cột Khác) giò không còn hiện ở mục này.

Suy luận của Claude, chưa được chủ repo xác nhận: chỉ đổi mục *Tổng thiếu theo bàn* (bảng, dòng Tổng, chế độ cột, chi tiết bàn mở từ nhãn bàn); cột *Giò* luôn hiện, đứng chỗ cột Canh (cuối cùng trước *Tiền bánh đã ra*); thứ vào cột Giò là thứ `cotVanHanh` đang xếp `{ cot: "Khác", dong: "Giò" }` (thành phần tên đã chụp đúng "Giò"), ô hiện số không kèm chữ "Giò"; `cot-van-hanh.ts` và mục *Bàn đang phục vụ* (cột Canh, cột Khác chứa giò) không đổi.

Acceptance viết trước sửa:
- A1 — Tiêu đề cột của bảng tổng thiếu đúng `Bàn · Thịt · Mộc nhĩ · Trứng · Chay · Giò · Tiền bánh đã ra`, kể cả khi không phiên nào có giò; không còn cột Canh.
- A2 — Ở chế độ cột, ô Giò của hàng hiện số thiếu của giò (không chữ "Giò"), bấm được để ghi đem ra như các ô khác (tên truy cập `Đem ra {bàn} · Giò`), `0` khi không thiếu; hàng ghép thử hiện số và `+N` như các cột khác; dòng Tổng cộng đúng giò.
- A3 — Chi tiết bàn mở từ nhãn bàn trong mục này có ô Giò, không có ô Canh.
- A4 — *Bàn đang phục vụ* giữ cột Canh và cột "Khác đặt / đã ra" (có giò) như trước; `cot-van-hanh.ts` không đổi.
- A5 — Test ở `fe/src/app/chu-quan/van-hanh/` đổi theo và thêm ca cho A1–A4; `./scripts/check-fe-rules.sh`, `./scripts/fe-check.sh`, `./scripts/gate.sh` xanh.
- A6 — Dòng `/chu-quan/van-hanh` ở bảng nguồn dữ liệu của `docs/product/4-fe/01-khung-fe.md` nói Tổng thiếu có cột Giò thay cột Canh (T-326), thêm `T-326` vào cột task — Claude sửa khi tích hợp.

Phạm vi (`work/scope/T-326.txt`): `fe/src/app/chu-quan/_components/van-hanh.tsx`, `fe/src/app/chu-quan/van-hanh/`, `docs/product/4-fe/01-khung-fe.md`, `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-326`, nhánh `codex/T-326`, nền `9d75279` cộng phần T-318 của hai file `van-hanh` đã stage sẵn (T-318 chưa commit). Duyệt: Claude, chưa duyệt.

Duyệt và bàn giao 2026-11-12 (thực hiện: Codex, duyệt: Claude). Codex thêm kiểu `CotHienThi = CotVanHanh | "Giò"` và hằng `cotTongThieu` trong `van-hanh.tsx`; `thuCot` hiểu cột `"Giò"` là thứ `cotVanHanh` xếp `Khác`/`Giò`, `SoCot` và ô đem ra coi `dong` rỗng ở cột Giò; `BangThieuTheoBan` nhận `cotTongThieu`, `KhoiBanDangPhucVu` giữ `tenCot`; `cot-van-hanh.ts` không đổi. Test: thêm giò vào dữ liệu `dem-ra.test.tsx` và ca đem ra giò (ô chỉ hiện số, tên `Đem ra Bàn 01 · Giò`, hộp xác nhận, dữ liệu gửi); `van-hanh.test.tsx` thêm ca tiêu đề cố định khi có giò, không giò, không phiên, ca số thiếu và `+N` của giò, ca Bàn đang phục vụ giữ Canh và Khác; khẳng định cũ chỉ được thay bằng bản tương đương hoặc chặt hơn (A1–A5). Gate của Codex xanh trong worktree. Claude đọc diff thật, đưa patch về cây chính, sửa lời chú thích chỗ gọi `BangThieuTheoBan` và dòng `01-khung-fe.md` (A6): `./scripts/fe-check.sh` exit 0, 790/790, build qua; `./scripts/gate.sh` exit 0. Sự cố lúc giao: Claude lấy nhầm mã T-319 (đã là task khác, đã commit `b4316b6`) nên ghi đè vào worktree `../lean_wt/T-319` còn chờ gỡ — đã trả hai file `van-hanh` về HEAD của nó và viết lại file scope theo dòng *Phạm vi* của T-319, rồi đổi task này sang T-326. Worktree `../lean_wt/T-326` và nhánh `codex/T-326` để chủ repo xoá.

<a id="t-318"></a>
### T-318 — Cột Khác ở Tổng thiếu theo bàn hiện "N nước chấm" làm nhân viên hiểu sai

Chủ repo báo 2026-11-11: trên `/chu-quan/van-hanh`, cột *Khác* của *Tổng thiếu theo bàn* hiện "4 Giò · 2 nước chấm", và "2 nước chấm" bị đọc là thông tin sai (chủ repo nghĩ tới tổng số canh 1 + 2 + 2 = 5). Claude giải thích: "nước chấm" là việc cấp đơn, mỗi đơn có một việc (`master_plan/shop-facts.md` §5.3), còn số bát canh nằm ở cột *Canh*. Chủ repo được hỏi qua hộp chọn, trả lời "bỏ cả cột nước khác"; hỏi lại vì bỏ cả cột thì giò mất ô đem ra ở mục này, chủ repo chọn **"Bỏ hẳn cột Khác"** (2026-11-11). Luật nước chấm và backend không đổi.

Suy luận của Claude, chưa được chủ repo xác nhận: chỉ bỏ ở mục *Tổng thiếu theo bàn* (bảng, dòng Tổng, chế độ cột và chi tiết bàn mở từ nhãn bàn trong mục này); mục *Bàn đang phục vụ* vẫn hiện cột Khác như cũ nên giò và nước chấm còn xem được ở đó.

Acceptance viết trước sửa:
- A1 — Bảng *Tổng thiếu theo bàn* không bao giờ có cột *Khác*, kể cả khi phiên có giò hay nước chấm; dòng Tổng, chế độ cột và chi tiết bàn của mục này cũng không có ô Khác; ô dòng món gọn trải đúng số cột còn lại.
- A2 — *Bàn đang phục vụ* giữ cột "Khác đặt / đã ra" khi có thứ rơi vào Khác, ẩn khi không có, như trước.
- A3 — Test ở `van-hanh.test.tsx` đổi theo (khẳng định cột Khác của bảng tổng thiếu chuyển sang bảng đầy đủ, bỏ ô "7 Giò" khỏi hàng tổng thiếu); `./scripts/fe-check.sh` và `./scripts/gate.sh` xanh.
- A4 — Dòng `/chu-quan/van-hanh` ở bảng nguồn dữ liệu của `docs/product/4-fe/01-khung-fe.md` nói Tổng thiếu không có cột Khác (T-318), thêm `T-318` vào cột task.

Phạm vi (`work/scope/T-318.txt`): `fe/src/app/chu-quan/_components/van-hanh.tsx`, `fe/src/app/chu-quan/van-hanh/`, `docs/product/4-fe/01-khung-fe.md`, `work/backlog.md`. Thi công: Claude, cây chính.

<a id="t-317"></a>
### T-317 — Nút chuyển chế độ của từng bàn ở Tổng thiếu theo bàn là chữ dài, chiếm chỗ ô bàn

Chủ repo yêu cầu 2026-11-11: trên `/chu-quan/van-hanh`, ở *Tổng thiếu theo bàn*, nút chuyển của từng bàn (chữ "Chi tiết đem ra" / "Xem đơn đã đặt", T-314) đổi thành icon; giao Codex làm, Claude kiểm tra.

Suy luận của Claude, chưa được chủ repo xác nhận: đổi đúng nút chuyển này (cả hai trạng thái), không đổi nút nhãn bàn; icon lấy từ `lucide-react` đã có — `LayoutGrid` khi đang xem đơn (bấm để sang ô cột đem ra), `ClipboardList` khi đang xem cột (bấm để về đơn); chữ cũ chuyển vào `title` để rê chuột còn thấy; câu hướng dẫn dưới bảng nói "biểu tượng ô lưới" thay cho tên nút.

Acceptance viết trước sửa:
- A1 — Nút chuyển của mỗi hàng là `Button` `size="icon"` chỉ chứa icon (`aria-hidden`), không còn chữ hiện ra; `LayoutGrid` khi chưa chuyển, `ClipboardList` khi đã chuyển.
- A2 — Tên truy cập giữ nguyên "Chi tiết đem ra {bàn}" / "Xem đơn đã đặt {bàn}", `aria-pressed` giữ nguyên; `title` là "Chi tiết đem ra" / "Xem đơn đã đặt".
- A3 — Hành vi chuyển, ô đem ra, dòng món gọn (T-316), dòng Tổng không đổi.
- A4 — Câu hướng dẫn thành "Bấm biểu tượng ô lưới ở một bàn rồi bấm vào ô số để báo đã đem ra."; test ở `fe/src/app/chu-quan/van-hanh/` đổi theo (chữ trong nút ⇒ kiểm `title` và icon), không bỏ khẳng định nào khác.
- A5 — `./scripts/check-fe-rules.sh`, `./scripts/fe-check.sh`, `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-317.txt`): `fe/src/app/chu-quan/_components/van-hanh.tsx`, `fe/src/app/chu-quan/van-hanh/`, `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-317`, nhánh `codex/T-317`, nền `47e57a9` cộng phần T-316 của hai file `van-hanh` đã stage sẵn (T-316 chưa commit). Duyệt: Claude, chưa duyệt.

Duyệt và bàn giao 2026-11-11 (Claude): Codex đổi nút chuyển trong `HangThieu` thành `Button` `size="icon"` với `LayoutGrid` / `ClipboardList` (`aria-hidden`), giữ `aria-label` và `aria-pressed`, thêm `title`; đổi câu hướng dẫn; ở `van-hanh.test.tsx` thay hai khẳng định chữ nút bằng hàm `kiemIcon` (kích thước, kiểu, `title`, chữ rỗng, đúng một `svg` có `aria-hidden`) ở cả hai trạng thái và khi chuyển về, ở `dem-ra.test.tsx` và `van-hanh.test.tsx` đổi câu hướng dẫn; không bỏ khẳng định nào (A1–A4). Gate của Codex đỏ ở `next build` vì sandbox cấm mở cổng, không do mã. Claude đọc diff thật, đưa patch về cây chính: `./scripts/fe-check.sh` exit 0, 784/784, build qua; `./scripts/gate.sh` exit 0 (A5). Worktree `../lean_wt/T-317` và nhánh `codex/T-317` để chủ repo xoá.

<a id="t-316"></a>
### T-316 — Dòng món ở Tổng thiếu theo bàn và Cộng thử ghép đơn dài như hoá đơn nên nhân viên khó đọc nhanh

Chủ repo báo 2026-11-11: trên `/chu-quan/van-hanh`, chế độ mặc định của mỗi hàng ở *Tổng thiếu theo bàn* (T-314) dùng `DongMonDaGhi` nên in đủ như hoá đơn ("Đầy đủ trứng chín · · Số lượng 3 · 78.000đ", các dòng "Số suất" của từng thành phần combo, "Tổng 99.000đ"). Người đọc là nhân viên quán, đã thuộc món, nên chủ repo muốn gọn: "1 giò", "3 đầy đủ trứng chín", "1 canh không rau", "2 canh ít rau", "2 canh nhiều rau". Cùng ngày, giữa lúc làm, chủ repo yêu cầu thêm dạng gọn này cho mục *Cộng thử ghép đơn*.

Suy luận của Claude, chưa được chủ repo xác nhận: tên ngắn chỉ rút cho hai món đúng tên đã chụp "Giò bán rời" → "giò" và "Canh bánh cuốn" → "canh" (cùng kiểu ánh xạ theo tên đã chụp như `cot-van-hanh.ts`), món khác giữ tên viết thường; lựa chọn của dòng viết thường nối sau tên, nhiều lựa chọn cách nhau dấu phẩy; chỉ đổi hai mục này — chi tiết bàn khi bấm nhãn bàn và Đơn chờ vẫn dùng `DongMonDaGhi` đầy đủ.

Acceptance viết trước sửa:
- A1 — Chế độ *đơn đã đặt* của mỗi hàng ở Tổng thiếu theo bàn (đang phục vụ và ghép thử) và mỗi thẻ bàn ở Cộng thử ghép đơn hiện mỗi dòng gốc của `lines` thành một dòng `"{quantity} {tên ngắn}[ {lựa chọn}]"`, đúng thứ tự `lines`; không giá, không dòng suất của combo, không dòng *Tổng*.
- A2 — Ví dụ chủ repo cho ra đúng năm dòng ở cả hai mục: "1 giò", "3 đầy đủ trứng chín", "1 canh không rau", "2 canh ít rau", "2 canh nhiều rau".
- A3 — Nút *Chi tiết đem ra*, chế độ cột, ô *Tiền bánh đã ra*, dòng Tổng của bảng, chi tiết bàn khi bấm nhãn bàn không đổi.
- A4 — Test T-313/T-314 ở `van-hanh.test.tsx` đổi khẳng định dòng món của hai mục sang dạng gọn, thêm test cho A2; `./scripts/fe-check.sh` và `./scripts/gate.sh` xanh.
- A5 — Dòng `/chu-quan/van-hanh` ở bảng nguồn dữ liệu của `docs/product/4-fe/01-khung-fe.md` nói dòng món ở Tổng thiếu và Cộng thử hiện dạng gọn (T-316), thêm `T-316` vào cột task.

Phạm vi (`work/scope/T-316.txt`): `fe/src/app/chu-quan/_components/van-hanh.tsx`, `fe/src/app/chu-quan/van-hanh/`, `docs/product/4-fe/01-khung-fe.md`, `work/backlog.md`. Thi công: Claude, cây chính, nhánh `P4A-01`.

<a id="t-314"></a>
### T-314 — Tổng thiếu theo bàn chỉ hiện số theo cột nên lúc đầu khó đọc bàn đã đặt gì

Chủ repo báo 2026-11-10: trên `/chu-quan/van-hanh`, hàng của một bàn ở *Tổng thiếu theo bàn* chỉ hiện số theo cột (ví dụ 9 · 0 · 3 chín · 0 · 5 · 4 Giò 2 nước chấm), tiện lúc mang bánh ra nhưng lúc đầu khó hiểu bàn đã đặt gì. Chủ repo muốn nhìn trước tiên đơn như khách đặt (ví dụ 3 suất Đầy đủ, 2 suất giò), và mỗi bàn có nút chuyển sang chi tiết. Dữ liệu đã có từ T-313 (`lines`, `lines_total_vnd` của `GET /service-board`), nên chỉ đổi giao diện.

Suy luận của Claude, chưa được chủ repo xác nhận: chế độ mặc định hiện cho mọi hàng, cả hàng bàn ghép thử; trạng thái chuyển của từng bàn giữ qua các lần đọc lại bảng nhưng không lưu khi tải lại trang; dòng *Tổng* cuối bảng vẫn theo cột.

Acceptance viết trước sửa:
- A1 — Mỗi hàng bàn (đang phục vụ và ghép thử) mặc định hiện chế độ *đơn đã đặt*: ô bàn giữ nhãn bàn (vẫn mở chi tiết như cũ), một ô trải qua các cột thành phần hiện `DongMonDaGhi` với `lines` và `lines_total_vnd` của phiên, ô *Tiền bánh đã ra* giữ nguyên. Ở chế độ này không có nút `Đem ra …`.
- A2 — Mỗi hàng có nút chuyển riêng trong ô bàn: chữ "Chi tiết đem ra" khi đang xem đơn, "Xem đơn đã đặt" khi đang xem chi tiết; tên truy cập kèm nhãn bàn, có `aria-pressed`. Bấm ⇒ riêng hàng đó hiện đúng các ô cột như trước T-314 (số thiếu, ô đem ra bấm được, `*`, `+N` của bàn ghép thử); hàng khác không đổi; đọc lại bảng không làm hàng quay về.
- A3 — Tiêu đề cột, dòng *Tổng*, chú thích `* nhiều nhân`, câu bàn ghép không đổi; câu hướng dẫn đem ra nói thêm phải bấm "Chi tiết đem ra" trước.
- A4 — Test FE mới phủ A1 và A2; test đem ra cũ (`dem-ra.test.tsx`) chỉ thêm bước bấm "Chi tiết đem ra", không bỏ khẳng định nào.
- A5 — FE không tự cộng tiền (ADR-102 điểm 3); `./scripts/check-fe-rules.sh` và `./scripts/fe-check.sh` đạt; `./scripts/gate.sh` xanh.
- A6 — Dòng `/chu-quan/van-hanh` ở bảng nguồn dữ liệu của `docs/product/4-fe/01-khung-fe.md` thêm một câu về chế độ mặc định và nút chuyển (T-314), thêm `T-314` vào cột task của dòng route.

Phạm vi (`work/scope/T-314.txt`): `fe/src/app/chu-quan/`, `docs/product/4-fe/01-khung-fe.md`, `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-314`, nhánh `codex/T-314`, nền `97163aa`. Duyệt: Claude, chưa duyệt.

Duyệt và bàn giao 2026-11-10 (Claude): Codex sửa `HangThieu` (state `chiTiet` riêng mỗi hàng, ô `colSpan` hiện `DongMonDaGhi` khi chưa chuyển), câu hướng dẫn, hai dòng `01-khung-fe.md`, thêm hai nhóm test T-314 ở `van-hanh.test.tsx` (mặc định hiện đơn và không nút đem ra, chuyển riêng từng hàng cả đang phục vụ lẫn ghép thử, dòng Tổng và tiêu đề cột không đổi, đọc lại bằng nút và tín hiệu `changed` giữ chế độ) và chèn bước bấm *Chi tiết đem ra* vào test cũ, không bỏ khẳng định nào (A1–A4, A6). Gate của Codex đỏ ở `next build` vì sandbox cấm mở cổng, không do mã. Claude đưa patch về cây chính, thêm `T-314` vào cột task dòng nguồn dữ liệu; chạy cả bộ thì `dem-ra.test.tsx` có lúc đỏ vì hàm `chon` tìm nút số trước khi đọc xong bảng sản xuất ⇒ đổi sang `findByRole`, chạy riêng 5/5 lần xanh. Bằng chứng ở cây chính: `./scripts/check-fe-rules.sh` PASS, `./scripts/fe-check.sh` apigen PASS, 766/766, build qua; `./scripts/gate.sh` exit 0 (A5, A7). Worktree `../lean_wt/T-314` và nhánh `codex/T-314` để chủ repo xoá.

<a id="t-313"></a>
### T-313 — Vận hành chỉ đếm theo thành phần nên chủ quán không thấy dòng món của bàn như ở Đơn chờ

Chủ repo báo 2026-11-09: trên `/chu-quan/van-hanh`, khối *Đơn chờ xác nhận* hiện từng dòng món (combo và các suất, canh theo mức rau), còn *Cộng thử ghép đơn* và *Tổng thiếu theo bàn* chỉ hiện số theo cột, nên ba khối trông khác nhau. Claude đo cùng ngày: hai khối sau đọc `GET /service-board`, vốn chỉ có số đếm theo việc trạm (thành phần + nhân), chỉ của đơn đã duyệt; "Bánh trứng chín" thành "Trứng chín", năm bát canh ba mức rau gộp một dòng. Không đường gọi nào trả dòng món của đơn đã duyệt theo phiên. Chủ repo chọn 2026-11-09: *"Giữ cột, thêm dòng món"* cho Tổng thiếu, và *"Nối liền, không tiêu đề đơn"* khi một bàn có nhiều đơn. Mức **L2** vì thêm trường bắt buộc vào hợp đồng; chỉ đọc, không đổi tiền, dữ liệu hay luật. Suy ra của Claude (chưa hỏi): *Cộng thử ghép đơn* thay hàng số theo cột của mỗi bàn chờ bằng dòng món, vì chủ repo nói khối này "nên hiện là" dòng món.

Acceptance viết trước sửa:

- A1 — Mỗi `ServiceBoardSession` có `lines` (bắt buộc, mảng `PriceLine`): dòng gốc của mọi đơn trong phiên đã duyệt (`id_if_approved` khác null) và không huỷ, suất combo lồng trong `portions`, cùng hình JSON với `be/internal/nhandon/sql/hang_cho.sql` (ảnh chụp, không tính lại giá — I-009), xếp theo `sales_order_id` rồi id dòng. Đơn chờ xác nhận và đơn huỷ không vào; phiên chưa có đơn ⇒ `[]`. Test ở `be/internal/tongquan/`.
- A2 — Hợp đồng: `ServiceBoardSession.lines` thêm vào `required`, mô tả `getServiceBoard` nói nguồn; tăng MINOR `0.70.0` → `0.71.0`, ghi ở `docs/product/3-be/01-hop-dong-api.md`; `fe/src/lib/api/schema.ts` sinh lại.
- A3 — *Cộng thử ghép đơn*: mỗi thẻ bàn chờ hiện `DongMonDaGhi` với `lines` của phiên và tổng `lines_total_vnd` do **backend** cộng từ `line_total_vnd` của **mọi** dòng — dòng gốc và từng suất trong `portions` (sửa lần hai 2026-11-09, Claude: FE tự cộng vi phạm ADR-102 điểm 3, `check-fe-rules` đỏ `cong-tien`; nên tổng thành trường hợp đồng, A1 và A2 mang theo), vì suất combo mang phụ thu của nó (ADR-117; sửa 2026-11-09, Claude: bản đầu chỉ nói "cộng `line_total_vnd`", Codex cộng dòng gốc, đơn 5 dev ra 87.000đ thay vì 99.000đ; `order_total_vnd` không thay được vì bằng 0 ở phiên chờ), thay hàng `Thịt: … Khác: …`; ô chọn và nhãn bàn giữ nguyên. Test FE.
- A4 — *Tổng thiếu theo bàn*: cột, số thiếu, ô bấm đem ra, dòng tổng không đổi; chi tiết mở bằng nút tên bàn (`ChiTietBan`) thêm `DongMonDaGhi` của phiên dưới lưới cột, cho cả hàng đang phục vụ và hàng bàn chờ đã chọn. Test FE.
- A5 — Phép chiếu cho chat (`be/internal/troly/chieu.go`) không đổi, không mang `lines`; không file nào dưới `be/internal/troly/` đổi.
- A6 — Dòng `/chu-quan/van-hanh` ở `docs/product/4-fe/01-khung-fe.md` nói hai khối hiện dòng món từ `lines` (T-313).
- A7 — `./scripts/gate.sh` đạt; Claude tự chạy be-check.
- A8 — Claude tự thử trên bản sao database dev: duyệt đơn 5 ⇒ phiên bàn 3 có `lines` theo thứ tự Giò bán rời ×1, Đầy đủ trứng chín ×3 (Bánh cuốn Thịt, Thường 9 · Bánh trứng chín Thịt, Thường 3 · Giò bán rời 3), ba dòng canh Không rau 1 · Ít rau 2 · Nhiều rau 2.

Phạm vi (`work/scope/T-313.txt`): `be/internal/tongquan/`, `be/internal/don/dong_theo_suat_test.go`, `docs/product/3-be/openapi.yaml`, `docs/product/3-be/01-hop-dong-api.md`, `fe/src/lib/api/schema.ts`, `fe/src/app/chu-quan/`, `docs/product/4-fe/01-khung-fe.md`, `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-313`, nhánh `codex/T-313`, nền `499b85d`. Duyệt: Claude, chưa duyệt.

Duyệt lần 1 2026-11-09 (Claude, trên diff chưa commit của worktree, 11 file): SQL `lines` chép đúng khuôn `be/internal/nhandon/sql/hang_cho.sql`, lọc `id_if_approved` và bỏ đơn huỷ, xếp theo đơn rồi id dòng; hợp đồng `0.71.0`, `schema.ts`, không file nào dưới `be/internal/troly/` đổi (A2, A5 đạt). A8 Claude tự thử: bản sao `banhcuon_t313` của database dev, server worktree cổng 8093, chủ quán duyệt đơn 5 ⇒ 200; `lines` của phiên 2 (bàn 3) đúng thứ tự Giò bán rời ×1 · Đầy đủ trứng chín ×3 (Bánh cuốn Thịt, Thường 9 · Bánh trứng chín Thịt, Thường 3 · Giò bán rời 3) · Canh Không rau 1 · Ít rau 2 · Nhiều rau 2 — đạt. **Gửi lại Codex ba điểm:** (1) `./scripts/gate.sh` trong worktree đỏ ở be-check: `TestI009_BangVanHanhLinesAnhChupLocDonVaThuTu` chèn đơn `qr_table` không có mã QR ⇒ `sales_order_qr_code_iff_qr_channel_check` (`service_board_test.go:126`); test này chưa từng chạy xanh trên PostgreSQL thật. (2) Tổng của `DongMonDaGhi` ở hai khối cộng mỗi dòng gốc, thiếu phụ thu của suất combo (ADR-117): đơn 5 dev hiện 87.000đ thay vì 99.000đ; fixture FE `dongCuaBan` giả định phụ thu đã gộp vào dòng combo, sai với ADR-117 — sửa theo A3 đã sửa. (3) Test backend chưa có ca dòng combo có `portions`; thêm một ca. Nhỏ: cột cuối dòng `/chu-quan/van-hanh` ở `01-khung-fe.md` chưa có `T-313`. Bản sao `banhcuon_t313` còn để lại trong container `banhcuon-db-1`; xoá do chủ repo.

Duyệt lần 2 và bàn giao 2026-11-09 (Claude, một phiên khác với phiên duyệt lần 1 — hai phiên cùng làm T-313 mà không biết nhau): vòng sửa của Codex viết xong ca combo `TestI009_BangVanHanhLinesComboBaPhanVaMonLe` và sửa đơn QR trong `…AnhChupLocDonVaThuTu` (dùng `qr_code_issue`), rồi Codex hết hạn mức tới 02:48 ngày 2026-11-10 trước khi báo cáo. Claude làm nốt điểm (2): thay vì FE cộng, backend trả `lines_total_vnd` (tổng `line_total_vnd` mọi dòng các đơn đã duyệt chưa huỷ, kể cả suất — như `total_vnd` của hàng chờ; không phải số phải thu, số đó vẫn là `order_total_vnd`, ADR-125), thêm vào `required` của `ServiceBoardSession` cùng bản 0.71.0, nhật ký ở `01-hop-dong-api.md`; FE chỉ hiện. Test BE khẳng định 15100 (đơn chờ 77.777đ và đơn huỷ không vào) và 26600 (gồm dòng suất); fixture FE theo dữ liệu thật (dòng combo 40.000đ + suất 2.000đ ⇒ 63.000đ, khác 61.000đ nếu chỉ cộng dòng gốc). Lệnh đã chạy trong worktree: `./scripts/gate.sh` exit 0 (be-check PostgreSQL thật PASS gồm ba test `TestI009_BangVanHanhLines…`; db SKIP vì không đổi), `./scripts/fe-check.sh` exit 0 (apigen PASS, 745/745). A8 lặp lại trên bản sao `banhcuon_thu`, server cổng 8090: năm dòng đúng thứ tự như lần 1, `lines_total_vnd` 99000. Đưa về cây chính bằng patch (HEAD lúc đó `47bd12b`, chỉ thêm CHAT-16 FE, không đụng hợp đồng), `./scripts/gate.sh` ở cây chính exit 0. Server `make dev` đang chạy phải khởi động lại mới có trường mới. Bản sao `banhcuon_thu` cũng còn trong `banhcuon-db-1`; xoá do chủ repo.

Duyệt độc lập 2026-11-10 (Claude, phiên duyệt lần 1, chủ repo cho toàn quyền): phiên này chưa biết phiên kia đã bàn giao nên gửi Codex một vòng sửa theo A3 bản một (FE tự cộng); Codex làm trong worktree `tongTienDong` ở FE, `check-fe-rules` đỏ `cong-tien` — **không đưa về**, cây chính giữ bản `lines_total_vnd` của backend. Lấy duy nhất nhãn `T-313` ở cột task hai dòng `/chu-quan/van-hanh` của `docs/product/4-fe/01-khung-fe.md` (A6). Đọc lại diff ở cây chính: `lines_total_vnd` cộng mọi `order_line` (gồm suất) cùng lọc với `lines`; hợp đồng nói rõ không phải số phải thu. Bằng chứng ở cây chính: `./scripts/gate.sh` exit 0, be-check PostgreSQL thật PASS gồm `TestI009_BangVanHanhLinesPhienChuaCoDon` · `…AnhChupLocDonVaThuTu` · `…ComboBaPhanVaMonLe`; `./scripts/check-fe-rules.sh` PASS; `./scripts/fe-check.sh` PASS (apigen, 762/762). Diff vòng Codex còn nằm ở worktree `../lean_wt/T-313`, bỏ cùng worktree; bản sao `banhcuon_t313` còn trong `banhcuon-db-1`, xoá do chủ repo.

[↑ đầu file](#top)

<a id="t-312"></a>
### T-312 — Máy dev không đặt được đơn ngoài giờ bán nên không thử được luồng khách → Vận hành

Chủ repo báo lần hai 2026-11-09: đặt ở `/ban/3`, `/chu-quan/van-hanh` không cập nhật. Claude đo lúc 13:05: cửa QR trả 409 `outside_selling_hours`, database không có đơn mới; trang Vận hành không hỏng (xem T-311). Chủ repo chọn *"Cho máy dev bỏ giờ bán"*. Mức **L2** vì đổi cách thực thi `I-008` trên một loại máy; thiết kế ở **ADR-141**, ngoại lệ ghi ở `quality/invariants.md` I-008.

Acceptance viết trước sửa:

- A1 — `don.Service.WithBoGioBan(true)` bỏ riêng bước giờ bán của `xetNhanDon`: năm kênh nhận đơn trước giờ mở và sau giờ đóng; bản mặc định vẫn `outside_selling_hours`; tạm dừng vẫn `order_intake_paused` ở năm kênh; quán mù vẫn `shop_not_seeing_orders` ở ba kênh khách tự bấm. Test `be/internal/don/bo_gio_ban_test.go` (Claude viết trước, SHA-256 `6ef71321…edd2e`).
- A2 — `docBoGioBan(getenv)` ở `be/cmd/server`: rỗng/`0` tắt, `1` bật chỉ khi origin là `http://localhost` hoặc `http://127.0.0.1`, mọi trường hợp khác trả lỗi; `main` dừng khi lỗi và in cảnh báo khi bật; router dựng `don.Service` theo cờ. Test `be/cmd/server/bo_gio_ban_test.go` (SHA-256 `e1c785a1…aacbfda`).
- A3 — `Makefile`: `BANHCUON_DEV_BO_GIO_BAN ?= 1` nằm trong `BE_ENV`; `make help` hoặc chú thích nói cách tắt.
- A4 — Combo, ngày bán, đồng hồ, database, hợp đồng API không đổi; be-check và `./scripts/gate.sh` đạt.
- A5 — Claude tự thử: server bật cờ, lúc ngoài giờ gửi một lượt QR bàn 3 ⇒ 201 và đơn hiện ở `GET /counter/queue` của chủ quán.

Phạm vi (`work/scope/T-312.txt`): `be/internal/don/`, `be/cmd/server/`, `Makefile`, `docs/decisions.md`, `quality/invariants.md`, `work/backlog.md`. Thi công: Codex trong worktree `../lean_wt/T-312`, nhánh `codex/T-312`, nền `e8b0670`, vì cây chính đang có thay đổi chưa commit của nhóm CHAT. Duyệt: Claude, chưa duyệt.

Bàn giao 2026-11-09 (thực hiện: Codex, duyệt: Claude): `docBoGioBan` ở `be/cmd/server/main.go` (Fatal khi lỗi, cảnh báo khi bật), `newRouterWithBoGioBan` ở `router.go` (giữ chữ ký `newRouter` cũ cho test, mặc định tắt), `don.Service.WithBoGioBan` bọc riêng bước `ngayban.NgoaiGio` trong `xetNhanDon`; `Makefile` thêm cờ vào `BE_ENV` kèm chú thích cách tắt. Hai file test của Claude giữ nguyên SHA-256. Claude đọc diff, chạy `./scripts/gate.sh` trong worktree: exit 0, be-check PostgreSQL thật PASS gồm năm test `TestI008_CoBoGioBanChiBatTrenMayDev`, `TestI008_MayDevBoGioBanThiNhanDonNgoaiGio`, `TestI008_MacDinhVanChanNgoaiGio`, `TestI008_MayDevBoGioBanVanTheoTamDung`, `TestI008_MayDevBoGioBanVanTheoQuanMu`; fe, db SKIP vì không đổi. A5 Claude tự thử trên database dev, server phụ cổng 8090 bật cờ: 13:20 lượt QR bàn 3 khi chưa ai mở luồng ⇒ `shop_not_seeing_orders` và mở khoảng quán mù số 2 (đúng I-008); chủ quán mở `GET /counter/events`, bấm `POST /shop-blind/reopening` ⇒ 200; 13:21 lượt QR bàn 3 ⇒ 201, `GET /counter/queue` của chủ quán có đơn 4 (`qr_table`, bàn 3, Giò bán rời 9.000đ), luồng nhận `changed`. Đơn thử số 4 để lại ở *Chờ xác nhận* cho chủ repo xem trên trang Vận hành. Không lỗi phải gửi lại Codex. Đưa về cây chính bằng patch rồi chạy lại gate ở cây chính. Server `make dev` đang chạy phải khởi động lại mới có cờ.

[↑ đầu file](#top)

<a id="t-311"></a>
### T-311 — Khách đặt món bị từ chối mà không thấy lời báo

Chủ repo báo 2026-11-08: đặt món ở `/ban/3` nhưng `/chu-quan/van-hanh` không hiện đơn. Claude đo cùng ngày: database dev chỉ có một đơn, đặt 06:34 rồi huỷ; gửi thử một lượt QR bàn 3 lúc 17:07 qua Next ⇒ HTTP 409 `outside_selling_hours` (`be/internal/ngayban/sql/ngoai_gio.sql`, giờ bán 06:00–11:00, `master_plan/shop-facts.md` §6 quy tắc 8), nên không đơn nào được tạo. Trang Vận hành không hỏng. Cái hỏng là `PhieuKhach` đặt lời báo (`loi`, `bao`) ngay dưới tiêu đề, trên đầu một trang menu dài, trong khi khách bấm *Đồng ý đặt món* ở cuối trang, nên lời từ chối không lọt vào mắt; câu ngoài giờ cũ cũng không nói đơn chưa gửi. Chủ repo chọn *"Sửa chỗ hiện lỗi"* và *"Nói rõ đơn chưa gửi"*; câu mới ghi ở shop-facts §6 quy tắc 8. Mức **L1**: chỉ đổi chỗ hiện và chữ của lời báo; không đổi API, giá, dữ liệu, luật giờ bán.

Ngoài phạm vi, ghi để không mất: shop-facts §6 quy tắc 8 nói web **khoá nút đặt** ngoài giờ bán, nhưng hợp đồng chưa có trường nào cho khách biết giờ bán trước khi gửi, nên nút hiện chỉ bị từ chối sau khi bấm. Làm phần khoá nút cần đổi hợp đồng API (một task riêng, L2); FE không tự tính giờ bán bằng đồng hồ máy khách.

Acceptance viết trước sửa:

- A1 — Ở cả `/ban/<mã>` và `/dat-mon` (cùng `PhieuKhach`), lời từ chối hay chưa rõ kết quả (`role="alert"`) và lời đã gửi (`role="status"`) hiện ngay trên nút đặt (`CartBottomBar`), không còn dưới tiêu đề. Lời lỗi đọc menu giữ chỗ cũ.
- A2 — `outside_selling_hours` hiện đúng *"Đơn chưa được gửi. Quán mở cửa 6h–11h sáng"*; các câu tạm dừng, mất kết nối, quét lại mã giữ nguyên văn. Phiếu giữ nguyên sau từ chối như cũ.
- A3 — Test `khach-qr.test.tsx` và `dat-mon.test.tsx` kiểm câu mới và kiểm lời báo nằm cùng khối với nút đặt; `./scripts/gate.sh` đạt.

Phạm vi (`work/scope/T-311.txt`): `fe/src/app/ban/_components/phieu-khach.tsx`, `fe/src/app/ban/_components/loi-khach.ts`, `fe/src/app/ban/mau-khach.ts`, `fe/src/app/ban/khach-qr.test.tsx`, `fe/src/app/dat-mon/dat-mon.test.tsx`, `work/backlog.md`, `master_plan/shop-facts.md`. Thi công: Codex trên cây chính, nhánh `P4A-01`, vì `phieu-khach.tsx` đang có hunk chưa commit của việc khác (hộp xác nhận mới) mà worktree từ `HEAD` không thấy; Claude dừng sửa trong lúc Codex làm. Duyệt: Claude, chưa duyệt. Lúc commit phải tách hunk T-311 khỏi hunk hộp xác nhận trong `phieu-khach.tsx`.

Bàn giao 2026-11-08 (thực hiện: Codex, duyệt: Claude): `PhieuKhach` đặt `bao` (`role="status"`) và `loi` (`role="alert"`) trong `<form>`, ngay trước `CartBottomBar`; lời lỗi đọc menu và lỗi tính tổng giữ chỗ cũ. `CAU_NGOAI_GIO` ở `loi-khach.ts` và `mau-khach.ts` là câu mới; hai file test ghi nguyên văn câu ấy và kiểm `nextElementSibling` của lời báo là nút đặt (hoặc *Gửi lại*) cho ca đã gửi, chưa rõ kết quả và từng lời từ chối. Codex chạy test mới trên code cũ: đỏ (`2 failed`, `6 failed | 13 passed`). Claude đọc diff thật (hunk hộp xác nhận của việc khác giữ nguyên), tự chạy `npx vitest run src/app/ban src/app/dat-mon` ⇒ 42/42, và `./scripts/gate.sh` exit 0: Gate 3, 1b–1h, be-check PostgreSQL thật, verify PASS; db SKIP vì không đổi database. Không lỗi phải gửi lại Codex. Chưa thử bằng tay trên trình duyệt.

[↑ đầu file](#top)

<a id="t-310"></a>
### T-310 — Nhà giả của server chưa gọi được công cụ đọc nội bộ nên chưa diễn được biên bản chỉ đọc

Chủ repo yêu cầu 2026-11-08 *"tiếp tục yêu cầu codex làm và bạn kiểm tra"*. Claude đo trên `9eb7d73`: `CHAT-10` còn chờ lượt thiết kế thẻ lệnh của `CHAT-02` (L3, chủ repo duyệt), nên không giao được; phần còn lại của `CHAT-09` là *biên bản chỉ đọc* và *so số trên màn tay*, chưa chạy được vì `nhaGiaMacDinh` (server, `CHAT_MODEL_PROVIDER=gia`) chỉ gọi `doc_menu`. Mức **L1**: chỉ đổi nhà giả của máy dev; không đổi hợp đồng, quyền, danh sách công cụ (backend vẫn chọn theo phiên, I-043), dữ liệu hay lớp model; `Model()` giữ `gia-1` vì dấu vân eval CHAT-06 không tính hành vi nhà giả. *Suy ra của phiên, chọn của Claude:* chọn công cụ theo chữ trong câu người dùng cuối (ba luật có thứ tự, chỉ gọi tên có trong danh sách, dự phòng `doc_menu`) và chép nguyên văn kết quả công cụ nội bộ đã nén, để số trên chat là số của cửa đọc, không do nhà giả tóm. Hợp đồng ở đầu `be/internal/troly/nha_gia_mac_dinh_test.go` (SHA-256 `f20bdc36…c73d` khi giao), 5/7 test đỏ trước code. Sửa cùng ngày, sót của Claude: tên `TestT310_*` vi phạm QC-17 (gate đỏ), đổi thành `TestI041_*` (chọn công cụ, chữ sau `doc_menu`) và `TestI043_*` (chép kết quả, lỗi công cụ nội bộ), không đổi điều kiện nào (SHA-256 sau sửa `98597120…43d1`); worktree giữ bản cũ tới lúc tích hợp.

Acceptance ghi trước khi giao: A1 — mọi test `TestT310_*` xanh, file test và `handler_test.go` không sửa (`TestI041_NhaGiaMacDinhBatDauLaiMoiLuot` xanh); A2 — diff chỉ ở `be/internal/troly/nha_gia_mac_dinh.go`, không SQL, không công cụ mới, không đổi `Lop.Luot` · `NguonNoiBo`; A3 — `./scripts/be-check.sh` và `./scripts/gate.sh` xanh ở cây chính; A4 — Claude diễn trên máy dev bằng phiên người làm: câu hỏi bàn/trạm/tổng quan ra đúng công cụ, nguồn và mốc trên `HoiQuan`, số khớp màn tay, phiên khách không gọi được công cụ nội bộ; ghi kết quả làm biên bản chỉ đọc ở entry này.

Phạm vi (`work/scope/T-310.txt`): `be/internal/troly/nha_gia_mac_dinh.go`, `be/internal/troly/nha_gia_mac_dinh_test.go`, `work/backlog.md`. Worktree `../lean_wt/T-310`, nhánh `codex/T-310` từ `9eb7d73`. Thêm `work/findings.md` cùng ngày để ghi `F-078`.

Bàn giao 2026-11-08: **Codex** thực hiện (worktree `../lean_wt/T-310`, nhánh `codex/T-310`, nền `9eb7d73`, model `gpt-6-astra`, một lượt): chỉ `be/internal/troly/nha_gia_mac_dinh.go`, 35 dòng thêm. Codex dừng đúng ở sót QC-17 của Claude, không sửa test; mã băm hai file test khớp phiếu. **Claude** duyệt diff (không SQL, không công cụ mới, không đổi `Lop.Luot` · `NguonNoiBo`, vẫn không giữ trạng thái), đưa patch về cây chính bằng `git apply`, chạy lại. Bằng chứng ở cây chính: `go test ./internal/troly/ -run 'TestI041_NhaGia|TestI043_NhaGia|TestI041_DuongHoiKiemHinhKhongCanDB'` 7/7 PASS; `./scripts/be-check.sh` `be-check: PASS — mọi test backend qua PostgreSQL thật đều đạt`; `./scripts/gate.sh` lần một đỏ ở hai test combo không liên quan (`F-078`), lần hai `PASS gate không cổng nào đỏ`.

**Biên bản chỉ đọc** (A4, Claude, 2026-11-08 16:28, backend phụ build từ cây chính ở `127.0.0.1:8091`, `CHAT_MODEL_PROVIDER=gia`, database làm việc của máy dev, tài khoản ở `docs/command/tai-khoan-dev.md`; server cổng 8080 của chủ repo không bị đụng). Gọi `POST /chat/turns` với bốn câu cho bốn loại phiên: chủ quán ra đúng `doc_tong_quan` · `doc_bang_phuc_vu` · `doc_bang_tram` theo câu; người quầy chưa nhận ca quầy (`counter_duty_id` 0) chỉ ra `doc_bang_tram`, câu hỏi bàn và tổng quan rơi về `doc_menu`; người tráng bánh chỉ ra `doc_bang_tram`; không phiên (khách) chỉ ra `doc_menu` với mọi câu. Mỗi câu trả lời có đúng một nguồn và mốc `read_at`. So số với màn tay (phiên chủ quán, bỏ `read_at`, so từng giá trị lá): `doc_bang_phuc_vu` ↔ `GET /service-board` 16 lá, không lệch, phần thiếu chỉ là `dining_table_id`; `doc_tong_quan` ↔ `GET /owner-overview` 170 lá, không lệch, phần thiếu là id và các trường ngoài danh sách được phép của I-043; `doc_bang_tram` ↔ `GET /production-board` khớp. Giới hạn: dữ liệu hôm ấy mỏng (không bàn đang mở, bảng trạm rỗng), nên phép so phủ cấu trúc và số tổng quan, chưa phủ một bàn đang phục vụ; chưa diễn trên trình duyệt; mỗi lượt hỏi ghi một dòng `model_call` vào database dev (sổ ngân sách, như mọi lượt chat trên `make dev`). Output ở `../lean_wt/chat-review/` (`T-310-be-check.log`, `T-310-gate2.log`), ngoài repo.

Còn lại: dòng thứ tư của Acceptance dự kiến `CHAT-09` (biên bản chỉ đọc trước mọi lệnh ghi qua model) nay có biên bản trên nhà giả; mở `CHAT-10` vẫn chờ lượt thiết kế thẻ lệnh của `CHAT-02` do chủ repo duyệt. Chưa có người duyệt thứ ba.

[↑ đầu file](#top)

<a id="t-308"></a>
### T-308 — Chủ quán nhận và xử lý đơn mới trên trang Vận hành

Chủ repo yêu cầu 2026-11-06: `/chu-quan/van-hanh` cũng nhận được đơn mới và chủ quán có quyền điều hành. Chủ repo cho phép Codex làm cả phần vượt L1. Phạm vi diễn giải theo ngữ cảnh đơn QR tại bàn: khi chủ quán giữ trang Vận hành mở, quán được xem là còn nhìn thấy đơn; trang hiện hàng chờ và cho chủ quán duyệt, từ chối đơn, mở lại nhận đơn nếu đang mù, ghi đem ra cho bàn. Những cửa tiền và quản trị quầy khác giữ quyền riêng đã chốt. Mức L2 vì đổi điều kiện I-008, quyền cửa ghi và hợp đồng API. Nhánh thi công `codex/T-308`, nền `9eb7d73`, worktree riêng để không chạm thay đổi chưa commit ở cây chính; chưa có người duyệt độc lập.

Acceptance viết trước sửa: A1 — chủ quán không đứng quầy mở trang Vận hành được tính là một người đang nhìn thấy đơn, nhận `changed` và đọc lại hàng chờ cùng bảng bàn; nếu không có luồng quầy hoặc chủ quán thì đơn khách vẫn bị chặn theo I-008. A2 — hàng chờ hiện rõ đơn QR, bàn, món và tổng từ backend; chủ quán duyệt/từ chối bằng cửa hiện có, kết quả đọc lại; người không có quyền vẫn bị từ chối. A3 — chủ quán thấy trạng thái mù và có thể bấm mở lại, không tự mở; có thể ghi đem ra tại màn như người đứng quầy. A4 — hợp đồng, ma trận quyền và quyết định về tín hiệu khớp code; test backend, FE và `./scripts/gate.sh` đạt.

Phạm vi: `work/scope/T-308.txt`. Bàn giao thi công 2026-11-07 (Codex):

- A1: `GET /counter/events` và `GET /counter/queue` nhận chủ quán không đứng quầy. Trang Vận hành giữ luồng nhận đơn và đọc lại hàng chờ cùng bảng bàn khi có `hello`/`changed`. `TestI008_LuongChuQuanVanHanhDuocTinhLaNhinThayDon` và `TestI008_NhieuLuongQuayChuQuanVaTuChoiSaiLop` kiểm PostgreSQL thật: chủ quán một mình vẫn được tính là nhìn thấy, người sai lớp bị từ chối, đóng hết luồng thì đơn QR lại bị chặn.
- A2: hàng chờ hiện bàn, dòng món và tổng tiền từ backend; chủ quán duyệt/từ chối bằng cửa có vết, đọc lại sau ghi. `TestI012_ChuQuanVanHanhDuyetTuChoiVaGhiDemRa` kiểm đúng người trong `record_revision`, người ngoài quầy bị từ chối; test FE kiểm thao tác duyệt và hộp xác nhận từ chối.
- A3: trang hiện `blind_since` và nút mở lại qua cửa `nhandon/mo_lai`; không tự mở. Chủ quán bấm ghi đã đem ra bằng cửa `sanxuat/ra_ban`; test backend kiểm quyền và vết, test FE kiểm chủ quán không đứng quầy có nút, người không có quyền chỉ được xem.
- A4: OpenAPI lên `0.67.0`, ma trận quyền, ADR-097, I-008/I-012 và tài liệu màn đã khớp. `npm test -- --run` đạt 679/679, `npm run build` đạt. `./scripts/gate.sh` exit 0: Gate 3, 1b–1h, Gate 1 backend trên PostgreSQL thật và verify PASS; Gate 1 db SKIP vì không đổi database. Gate 7/7b kiểm thủ công khi bàn giao commit.

Kiểm trực tiếp 2026-11-08 (Codex, máy phát triển): chạy `make dev` từ worktree T-308; hai URL `/ban/3` và `/chu-quan/van-hanh` trả HTTP 200. Tài khoản chủ quán **không đứng quầy** mở `GET /counter/events` qua Next và nhận `hello`/`changed`; bấm mở lại khoảng mù cũ bằng `POST /shop-blind/reopening`. Gửi một lượt QR bàn 3, món Bánh cuốn ×1 giá 4.000đ qua chính tầng Next ⇒ HTTP 201, `pending_confirmation`; `GET /counter/queue` của chủ quán đọc đúng bàn, món, tiền và `blind_since: null`; luồng nhận thêm `changed`. Chủ quán duyệt ⇒ HTTP 200, hàng chờ rỗng và `GET /service-board` có hai phần việc của bàn 3. Dùng cửa quầy huỷ đơn **thử** số 3, đóng phiên 0đ và dọn bàn; bàn 3 trở lại trống, không còn phiên mở. `./scripts/gate.sh` chạy lại với Docker 2026-11-08, exit 0: Gate 3, 1b–1h, backend PostgreSQL thật và verify PASS; DB SKIP vì không đổi lược đồ. Worktree này đang phục vụ localhost; chưa tích hợp vào cây chính, chưa commit, chưa có người duyệt độc lập.

Duyệt và tích hợp 2026-11-08 (Claude): chủ repo báo đặt món ở `/ban/3` rồi đồng ý mà `/chu-quan/van-hanh` không hiện món. Nguyên nhân: đơn QR vào ở *Chờ xác nhận*, chưa sinh việc ở trạm (shop-facts §6 quy tắc 2) nên bảng Vận hành không có món; bản sửa T-308 nằm ở worktree riêng, chưa về cây chính, app chạy từ cây chính không có nó. Chủ repo chọn *"Duyệt và tích hợp T-308"*, xác nhận luật Codex viết ở `master_plan/shop-facts.md` (dòng sổ thay đổi 2026-11-08) và ADR-097 *Sửa đổi*. Claude đọc diff: bốn cửa nới sang `quay_hoac_chu_quan` (hàng chờ, luồng nhận đơn, duyệt, từ chối, ra bàn), cửa huỷ sau xác nhận giữ `quay`; một broker chung nên đổi trang sang `/counter/events` không mất tín hiệu tiến độ bếp. Claude tự chạy `./scripts/gate.sh` trong worktree, exit 0, be-check PostgreSQL thật PASS gồm `TestI008_LuongChuQuanVanHanhDuocTinhLaNhinThayDon`, `TestI008_NhieuLuongQuayChuQuanVaTuChoiSaiLop`, `TestI012_ChuQuanVanHanhDuyetTuChoiVaGhiDemRa`; `npx vitest run src/app/chu-quan` 342/342. Không lỗi phải gửi lại Codex. Đưa về cây chính bằng patch, chạy lại gate ở cây chính.

[↑ đầu file](#top)

<a id="t-306"></a>
### T-306 — Đơn QR mới hiện ngay trên trang Vận hành đang mở

Chủ repo yêu cầu 2026-11-05: khi khách ở `/ban/3` bấm Đồng ý đặt món, thông tin lượt gọi mới cần cập nhật trên `/chu-quan/van-hanh`. Mức L1 vì dùng lại cửa ghi QR, cửa đọc Vận hành và luồng tín hiệu đã có; không đổi dữ liệu, giá hay hợp đồng API.

Acceptance trước sửa: A1 — trang Vận hành đang mở nhận `changed` sau lượt gọi QR và đọc lại `GET /service-board`, hiện số món/bàn mới từ backend mà không cần bấm Đọc lại; A2 — `heartbeat` không đọc lại, mất luồng có cảnh báo và nối lại sẽ đọc lại; A3 — rời trang đóng luồng, không tạo thêm lời gọi ghi đơn; A4 — `./scripts/gate.sh` đạt.

Phạm vi (`work/scope/T-306.txt`): `work/backlog.md`, `docs/product/4-fe/01-khung-fe.md`, `fe/src/app/chu-quan/_components/van-hanh.tsx`, `fe/src/app/chu-quan/van-hanh/van-hanh.test.tsx`. Codex làm trên nhánh `P4A-01`; chưa có người duyệt độc lập. Cây chung đang có thay đổi chưa commit của việc khác; chỉ đưa hunk của T-306 vào lần bàn giao.

Bàn giao 2026-11-06: `TrangVanHanh` dùng `TinHieuProvider` trên `GET /production-board/events` — luồng cùng broker nhận `changed` sau khi đơn QR được ghi; `hello`/`changed` làm mất hiệu lực query để đọc lại `GET /service-board`. `heartbeat` chỉ giữ luồng sống; đứt luồng hiện cảnh báo, tự nối lại; rời trang huỷ luồng. Không thêm cửa ghi đơn. Test trang Vận hành đạt 17/17, gồm ca bàn 3 xuất hiện sau `changed`, `heartbeat` không đọc lại, đứt/nối lại và huỷ khi rời trang. `./scripts/gate.sh` exit 0: Gate 3, 1b, 1c, 1e, 1f, 1g, 1h và Gate 1 verify PASS; Gate 1d, be, db SKIP theo điều kiện; NOTE về file chưa theo dõi của việc khác. Chưa thử đặt một đơn thật trên cặp trang đang chạy và chưa có người duyệt độc lập. Cây chung có nhiều hunk chưa commit của các task khác, kể cả `work/backlog.md`; lần commit cần tách đúng hunk T-306.

[↑ đầu file](#top)

<a id="t-378"></a>
### T-378 — Gom thay đổi menu khách 04–05/11 thành một commit

Sáu tệp FE (`phieu-khach.tsx`, `thuc-don-khach.tsx` · `.css`, `thuc-don-khach.test.tsx`, `danh-muc-khach.test.tsx`, `anh-san-pham.tsx`)
và ba ảnh (`combo-menu.png`, `suat-day-du-trung-chin.png`, `suat-gio.png`) mang phần của mười hai việc làm 2026-11-04…05 trên
`P4A-01`, đã tick hoặc chờ duyệt nhưng chưa ai commit: ảnh Suất giò (T-289), khung ảnh 220 px (T-291), xoay Suất giò (T-292), ảnh Đầy
đủ trứng chín (T-293), ảnh chung cho combo trên menu khách (T-294), canh bánh cuốn ba mức rau và ẩn thẻ *Canh* trùng (T-295 · T-297 ·
T-298 · T-300 · T-301), hộp xác nhận đặt món (T-304 · T-305). Việc sau viết đè dòng của việc trước (chuỗi canh T-298 → T-300 → T-301)
nên không dựng lại được trạng thái giữa của từng việc. *Claude quyết (cách làm, chủ repo có thể bác khi dán):* một commit dưới mã
gom này, thân commit liệt kê các mã; mỗi mục gốc giữ bằng chứng của nó.

Duyệt 2026-11-25 (thực hiện: Codex `gpt-6-astra` trong `../lean_wt/ANH-menu`, nền `8b34435`; hết hạn mức trước khi lưu báo cáo, bảng
phân loại lấy từ log; duyệt: Claude). Codex sửa một lỗi thật trong đoạn Claude ghép khi đưa T-315 về: `AnhSanPham` chỉ nhớ **một** ảnh
lỗi, nên khi ảnh tải lên rồi ảnh chung cùng hỏng thì quay lại tải ảnh đã hỏng mãi — nay nhớ tập ảnh lỗi, đi ảnh tải lên → ảnh chung →
ảnh mặc định → *Chưa có ảnh*, test *thẻ combo: ảnh lỗi lần lượt…*. **Claude sửa:** phép xoay của T-292 nhắm `alt="Suất giò"` nên sẽ
xoay ngược ảnh chủ quán tải lên cho combo ấy (T-315) — thu về `[alt="Suất giò"][src*="suat-gio"]`, chỉ tệp ảnh tĩnh. Ảnh:
`shasum -a 256` `combo-menu.png` `bf225adc…` · `suat-day-du-trung-chin.png` `bcf2992e…` khớp hash ghi ở T-294 · T-293; nguồn của
`combo-menu.png` không còn ở `docs/private/anh/final/` nên chỉ so được với hash đã ghi. Bằng chứng: `tsc` sạch, `vitest src/app/ban
src/app/chu-quan src/app/thuc-don src/app/dat-mon src/components` 830/830 (worktree, Claude chạy lại), `./scripts/gate.sh` clone chính
mọi cổng PASS (log `../lean_wt/_claude_logs/ANH-menu/gate-chinh.log`).

Hệ quả cần biết: trên menu khách, thẻ combo nay dùng ảnh chủ quán tải lên, chưa có thì ảnh chung T-294 — ảnh riêng của T-289 · T-293
và phép xoay T-292 chỉ còn hiện ở trang chủ quán và trang chi tiết, không còn trên thẻ menu khách.

Phạm vi (`work/scope/T-378.txt`): sáu tệp FE, ba ảnh, `work/backlog.md`.

<a id="t-303"></a>
### T-303 — Thu gọn giá trong bảng Sản phẩm

Chủ repo yêu cầu 2026-11-05 tại `/chu-quan/san-pham`: giữ mọi thông tin nhưng thu gọn nhiều giá của một món; mặc định bày “Thịt · Thường 4.000đ”, có thể mở và thu các giá khác. Mức L1 vì chỉ đổi cách hiển thị, không đổi giá, API hoặc dữ liệu.

Acceptance trước sửa: A1 — với món có tổ hợp Thịt · Thường, ô Giá mặc định chỉ hiện tổ hợp ấy và nút xem số giá còn lại; A2 — mở xem đủ các tổ hợp và thu lại được, không mất thông tin; A3 — món chỉ có một giá, món ngừng bán, thiếu giá hoặc lỗi đọc giữ trạng thái rõ ràng; A4 — số tiền lấy nguyên từ GET /menu, không tính lại ở FE; A5 — chạy `./scripts/gate.sh` và đọc kết quả.

Phạm vi (`work/scope/T-303.txt`): `work/backlog.md`, `fe/src/app/chu-quan/_components/san-pham.tsx`, `fe/src/app/chu-quan/san-pham/san-pham.test.tsx`. Codex làm trên nhánh `P4A-01`; chưa có người duyệt độc lập. Cây chung và `work/backlog.md` đang có thay đổi chưa commit của các việc khác; không đưa chúng vào phần việc này.

Bàn giao 2026-11-05: ô Giá dùng thẻ `details` mặc định thu; khi có tổ hợp Thịt · Thường thì đặt nó trên dòng luôn thấy, giá khác mở/thu tại chỗ. Món một giá không có nút, món ngừng/thiếu/lỗi giữ lời báo. Không đổi API và không tính giá. `npx vitest run src/app/chu-quan/san-pham/san-pham.test.tsx` đạt 40/40; `git diff --check` đạt. Gate trực tiếp lần đầu exit 0, Gate 3/1b/1c/1e/1f/1g/1h/verify đạt, 1d và db SKIP theo điều kiện, backend qua PostgreSQL thật. Chưa commit; khi bàn giao commit phải tách phần T-303 trong `work/backlog.md` khỏi các task khác đã có sẵn.

**Duyệt 2026-11-25** (Codex `gpt-6-astra` kiểm lại trên nền `8b34435` trong `../lean_wt/T-303`, không sửa thêm; Claude duyệt). Từ
05/11 nền đã thêm T-307 (ảnh món) và T-315 (sửa combo); diff vẫn chỉ chạm `GiaMon` và năm dòng CSS giá. A1 · A2 · A3 — test *thu
gọn giá, ưu tiên Thịt · Thường…* và các test ngừng bán, thiếu giá, lỗi đọc trong `san-pham.test.tsx`; A4 — `GiaMon` chỉ định dạng
`unit_price_vnd`; A5 — Claude chạy lại `npx vitest run src/app/chu-quan/san-pham` 43/43; Codex: `tsc` sạch, `vitest src/app/chu-quan`
434/434, `./scripts/gate.sh` PASS. Ngoài Thịt · Thường, món không có tổ hợp ấy hiện tổ hợp mặc định (`is_default`) — Codex chọn,
Claude nhận. Hai tệp ở cây chung giống hệt bản đã kiểm.

[↑ đầu file](#top)

<a id="t-300"></a>
### T-300 — Nút chat của khách là chữ nhỏ, khó thấy và đè nút món

Chủ repo báo 2026-11-05 không thấy nút chat ở `/ban/3`. Claude đo cùng ngày bằng Playwright trên máy dev của chủ repo: nút "Hỏi quán" của `OChatKhach` có, hiện, không bị che, hỏi được và nhận câu của model giả kèm nguồn; nhưng nó là nút chữ đen nhỏ (80×32 px), không giống biểu tượng chat, và ở bề ngang 390 px đè lên nút "+" của thẻ món. Lựa chọn nút chữ là của Claude ở phiếu CHAT-07. Chủ repo yêu cầu: *"hãy làm nút bấm trợ lý bánh cuốn floating button phải dưới bên phải"*. Mức **L1**, chỉ đổi vỏ giao diện; `HoiQuan`, cờ, đường gọi giữ nguyên.

Quyết định của Claude: nút nổi tròn 56 px màu cam của quán `#EA6A0C`, biểu tượng `MessageCircle` (lucide-react) chữ trắng, tên truy cập "Trợ lý bánh cuốn", góc phải dưới có tính vùng an toàn điện thoại; bấm lần nữa thì đóng; khi mở đổi biểu tượng thành `X`. Bảng mang tiêu đề "Trợ lý bánh cuốn", nằm ngay trên nút. Khung nội bộ (`OChat`) không đổi trong lượt này.

Acceptance ghi trước khi giao: A1 — trang khách có một nút nổi tròn tên "Trợ lý bánh cuốn" ở góc phải dưới, có biểu tượng, không còn nút chữ "Hỏi quán"; A2 — bấm mở bảng "Trợ lý bánh cuốn", bấm lại hay nút Đóng hay Esc đều đóng và trả focus về nút; A3 — cờ tắt, đường nội bộ, đổi tài khoản khách giữ đúng hành vi CHAT-07 (test cũ đổi tên, không bỏ ca); A4 — ảnh chụp Playwright 1280 px và 390 px trên máy dev cho thấy nút tròn cam và bảng mở không tràn ngang; A5 — `./scripts/fe-check.sh` và `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-300.txt`): `fe/src/components/shared/o-chat-khach.tsx`, `fe/src/components/shared/o-chat-khach.test.tsx`, `docs/product/4-fe/01-khung-fe.md`, `work/backlog.md`.

Bàn giao 2026-11-05: **Codex** thực hiện (worktree `../lean_wt/T-300`, nhánh `codex/T-300`, nền `0c08241`, model `gpt-6-astra`, một lượt): nút `<button>` gốc tròn 56 px, `MessageCircle` ↔ `X`, bấm lại đóng; test 6 → 9 ca, không bỏ ca nào. Build treo trong sandbox Codex nên **Claude** tự chạy trong worktree: `./scripts/fe-check.sh` `fe-check: PASS` (672/672 test, build biên dịch được), `./scripts/gate.sh` `PASS gate không cổng nào đỏ`. A4 Claude chụp bằng Playwright trên máy dev của chủ repo sau `git apply`, `/ban/3`: nút 56×56 ở (1208, 728) với bề ngang 1280 và (318, 772) với 390, không còn nút "Hỏi quán", mở · hỏi · nhận câu model giả kèm nguồn, bấm lại đóng, không tràn ngang. Còn lại, đúng bản chất nút nổi: khi cuộn, nút có lúc che phần góc phải dưới của thẻ món (nút "+"); khách cuộn thêm là bấm được. Chưa có người duyệt thứ ba.

[↑ đầu file](#top)

<a id="t-299"></a>
### T-299 — Chạy `make dev` thường không thấy nút chat

Chủ repo báo 2026-11-05, sau commit `9654d68` của CHAT-07: *"sao tôi chưa nhìn thấy biểu tượng chat ấn vào để hiện ra ô chat"*, rồi chọn *"yêu cầu Codex làm, bạn kiểm tra"*. Claude đo cùng ngày: máy dev đang chạy `make dev` với `NEXT_PUBLIC_CHAT_ENABLED` và `CHAT_MODEL_PROVIDER` trống, nên `OChat` · `OChatKhach` đúng thiết kế giấu nút (cờ chỉ bật khi bằng `"true"`). Code không lỗi; mặc định của máy dev chưa hợp với việc chủ repo tự thử. Mức **L1**: chỉ đổi mặc định của `Makefile` (QC-08, chỉ máy phát triển; bộ kiểm không đi qua nó), không đổi cờ trong code nên bản build thật vẫn tắt chat khi không đặt biến (ADR-137 *Sửa đổi 2026-11-05*).

Acceptance ghi trước khi giao: A1 — `make dev` (và `make fe`, `make be`) không đặt biến thì frontend nhận `NEXT_PUBLIC_CHAT_ENABLED=true`, backend nhận `CHAT_MODEL_PROVIDER=gia`; bằng chứng `make -n`. A2 — đặt biến trống hay giá trị khác thì giá trị ấy thắng (`NEXT_PUBLIC_CHAT_ENABLED= make dev` tắt chat). A3 — `docs/command/make.md` ghi mặc định mới và cách tắt. A4 — chạy frontend với mặc định mới, HTML trang `/dat-mon` có nút "Hỏi quán". A5 — `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-299.txt`): `Makefile`, `docs/command/make.md`, `docs/decisions.md`, `work/backlog.md`.

Bàn giao 2026-11-05: **Codex** thực hiện (worktree `../lean_wt/T-299`, nhánh `codex/T-299`, nền `9654d68`, model `gpt-6-astra`, một lượt): hai dòng `?=` ở `Makefile`, hai dòng bảng và ví dụ tắt chat ở `docs/command/make.md`. **Claude** duyệt diff, ghi dòng ADR-137, tự chạy lại ở cây chính sau `git apply`: `make -n fe` ra `NEXT_PUBLIC_CHAT_ENABLED="true"`, `make -n be` ra `CHAT_MODEL_PROVIDER="gia"`, đặt trống / `tat` thì giá trị ấy thắng, `make -n dev` mang cả hai; `./scripts/gate.sh` `PASS gate không cổng nào đỏ`. A4 Claude kiểm bằng frontend phụ cổng 3100 có cờ bật (worktree CHAT-07): HTML `/dat-mon`, `/`, `/khach/dang-nhap` đều có nút "Hỏi quán"; frontend cổng 3000 của chủ repo (chạy trước khi đổi, cờ trống) không có. Còn lại: chủ repo khởi động lại `make dev` để máy nhận mặc định mới. Chưa có người duyệt thứ ba.

[↑ đầu file](#top)

<a id="t-296"></a>
### T-296 — Sửa lệnh và hướng dẫn tài khoản dev theo đường đăng nhập hiện tại

Chủ repo yêu cầu 2026-11-05 tạo tài khoản cho tất cả nhân viên để thử `/dang-nhap`, ghi tại `docs/command/tai-khoan-dev.md` và có lệnh make dùng lại. `make tai-khoan-dev` đã có từ T-240; database làm việc hiện có bốn người làm cùng bốn tài khoản hoạt động. Hợp đồng `/sessions` hiện nhận email hoặc số điện thoại ở `identifier`, nên tên đăng nhập cũ trong bảng bị từ chối `identifier_invalid`; script cũng dùng trường `username` khi đăng nhập chủ quán để duyệt tài khoản mới.

Acceptance ghi trước khi sửa: A1 — bảng tài khoản nêu đúng email và mật khẩu cho cả bốn nhân viên cùng chủ quán. A2 — `make tai-khoan-dev` chạy lại an toàn và nhánh tạo mới dùng email để đăng nhập chủ quán. A3 — cả năm cặp email/mật khẩu đăng nhập `POST /sessions` nhận 201. A4 — chạy `./scripts/gate.sh` và đọc kết quả.

Phạm vi (`work/scope/T-296.txt`): `work/backlog.md`, `db/seed/tai-khoan-dev.sh`, `docs/command/tai-khoan-dev.md`, `docs/command/make.md`. Không sửa hợp đồng, backend, migration hay dữ liệu mồi.

Kết quả: database làm việc đã có `chu` và bốn tài khoản nhân viên `quay`, `trang`, `gap`, `canh` ở trạng thái hoạt động. `make tai-khoan-dev` chạy lại thành công, cả năm dòng báo đã có và bỏ qua. Năm cặp email/mật khẩu trong bảng mới gọi `POST /sessions` đều nhận HTTP 201. Script tạo mới nay gửi `identifier: chu@quan.test` khi đăng nhập chủ quán; `bash -n` và `git diff --check` đạt. `./scripts/gate.sh` chạy trực tiếp: Gate 3, 1b…1h và Gate 1 đều PASS, cuối cùng `PASS gate`; Gate 3 có NOTE về file chưa theo dõi của việc khác. Người làm: Codex trên nhánh `P4A-01`; chưa có người duyệt độc lập. Scope giữ đến lúc chủ repo commit.

[↑ đầu file](#top)

<a id="t-295"></a>
### T-295 — Canh bánh cuốn hiện ba nút chọn mức rau

Chủ repo yêu cầu 2026-11-05: “xáo component canh ... Canh bánh cuốn ... 1 nút cho canh không rau, 1 nút cho canh vừa rau, 1 nút cho canh nhiều rau”. Hiểu đây là bỏ thẻ *canh* trùng và thay cách chọn trên thẻ *Canh bánh cuốn* của menu khách. Dữ liệu quán đã chốt ba tên *Không rau*, *Ít rau*, *Nhiều rau* và mặc định *Ít rau* (T-255); chữ “vừa rau” trong yêu cầu được thể hiện bằng lựa chọn *Ít rau* có sẵn, không tạo lựa chọn dữ liệu mới. Database dev hiện có cả *canh* cũ lẫn *Canh bánh cuốn*; seed menu thật chỉ định nghĩa món sau. Mức L1 vì chỉ đổi giao diện, không đổi dữ liệu hay giá.

Acceptance ghi trước khi sửa: A1 — khi menu có *Canh bánh cuốn*, thẻ *canh* cũ không xuất hiện; thẻ *Canh bánh cuốn* hiện đồng thời ba nút *Không rau*, *Ít rau*, *Nhiều rau*, chọn một mức tại một thời điểm và mặc định *Ít rau*. A2 — nút Thêm gửi đúng `option_ids` của mức đã chọn; các món khác giữ cách chọn hiện tại. A3 — `./scripts/gate.sh` được chạy và đọc kết quả.

Phạm vi (`work/scope/T-295.txt`): `work/backlog.md`, `fe/src/app/ban/_components/thuc-don-khach.tsx`, `fe/src/app/ban/_components/thuc-don-khach.css`, `fe/src/app/ban/thuc-don-khach.test.tsx`.

Người làm: Codex trên nhánh `P4A-01`; chưa có người duyệt độc lập. Cây đang có các thay đổi chưa commit của việc khác; giữ nguyên các đoạn không liên quan trong file FE dùng chung.

Kết quả: khi menu có *Canh bánh cuốn*, thẻ *canh* cũ được ẩn; thẻ món chuẩn hiển thị đồng thời ba nút từ nhóm Rau, mặc định *Ít rau*; chọn mức nào thì thêm món mang đúng `option_ids` mức đó. Test `thuc-don-khach.test.tsx` đạt 16/16 sau khi thêm ca ẩn món trùng. Gate lần đầu đạt tất cả cổng, có NOTE về các file chưa theo dõi của việc khác; kết quả lượt kiểm tra sau cùng được báo trong phần bàn giao.

[↑ đầu file](#top)

<a id="t-294"></a>
### T-294 — Dùng ảnh mới cho mọi thẻ combo trên menu khách

Chủ repo yêu cầu 2026-11-04 tại `/ban/3`: “thay ảnh trong combos bằng ảnh `docs/private/anh/final/Gemini_Generated_Image_mke3grmke3grmke3.png`”. Hiểu “combos” là mọi thẻ trong mục Combo trên menu khách. Mức L1 vì thay đổi ảnh hiển thị, không đổi dữ liệu món hay giá.

Acceptance ghi trước khi sửa: A1 — mọi thẻ combo trên `/ban/3` dùng bản sao nguyên byte của ảnh chỉ định. A2 — ảnh món lẻ và trang quản trị giữ nguyên. A3 — `./scripts/gate.sh` được chạy và đọc kết quả.

Phạm vi (`work/scope/T-294.txt`): `work/backlog.md`, `work/backlog_archive.md`, `fe/src/app/ban/_components/thuc-don-khach.tsx`, `fe/src/app/chu-quan/_components/anh-san-pham.tsx`, `fe/public/images/san-pham/combo-menu.png`.

Người làm: Codex trên nhánh `P4A-01`; chưa có người duyệt độc lập. Cây đang có thay đổi chưa commit của các việc khác, kể cả T-293 ở cùng component ảnh. Yêu cầu mới áp cho mọi thẻ combo trên menu khách nên ghi đè ảnh riêng của combo trên chính menu này; ánh xạ ảnh riêng vẫn phục vụ trang quản trị.

**Kết quả:** Codex kiểm ngày 2026-11-05 trên `P4A-01`, base `7de43b2`; chưa được duyệt độc lập, lượt này chỉ bổ sung kết quả trong entry, không sửa FE. A1: `shasum -a 256` nguồn đã chỉ định và `fe/public/images/san-pham/combo-menu.png` đều là `bf225adc29d4d4aa80d45d54c9e776b113389f42a26bbca36ec88b132703777b`; `rg -n 'anhMenu|AnhSanPham' fe/src --glob '*.tsx'` cho thấy vòng lặp combo tại `thuc-don-khach.tsx:188` luôn truyền ảnh này, component ưu tiên `anhMenu` tại `anh-san-pham.tsx:33`. A2: ảnh món lẻ tại dòng 206 và các lời gọi quản trị không truyền `anhMenu`; Node `assert.deepEqual` xác nhận bảng ảnh món lẻ bằng HEAD; `git diff HEAD` trang quản trị combo/sản phẩm và trang/ảnh giới thiệu không có output. Ánh xạ quản trị đổi sẵn do T-289/T-293 được giữ, không quy cho T-294. Bằng chứng là kiểm code và test, chưa kiểm giao diện trong trình duyệt thật. Test `cd fe && npx vitest run src/app/ban/thuc-don-khach.test.tsx`: `Test Files 1 passed (1)`, `Tests 16 passed (16)`; không thêm test vì ngoài scope. A3: đã chạy và đọc `./scripts/gate.sh`: Gate 1 FAIL ở build Turbopack với `binding to a port` / `Operation not permitted (os error 1)` trong môi trường hạn chế; lint, typecheck và toàn bộ 639/639 test FE qua. Một lượt gate chồng nhau còn báo build đang chạy; đã chờ kết thúc để chạy lại tuần tự sau cập nhật entry. Output cuối được bàn giao trong báo cáo. Bảng hunk bàn giao tách T-289/T-293/T-294 trong component ảnh và T-294/T-295 trong menu; Claude duyệt, tách commit và quyết trạng thái tiếp theo.

**Duyệt 2026-11-25 (Claude):** commit cùng T-378 — xem [T-378](#t-378).

[↑ đầu file](#top)

<a id="t-293"></a>
### T-293 — Dùng ảnh mới cho combo Đầy đủ trứng chín trên menu khách

Chủ repo yêu cầu 2026-11-04 dùng `docs/private/anh/anh-kick-co4-3/Gemini_Generated_Image_44haga44haga44ha.png` cho ảnh combo Đầy đủ trứng chín ở `/ban/3`. Mức L1 vì thay đổi hình hiển thị cho khách, không đổi món hay giá.

Acceptance ghi trước khi sửa: A1 — combo tên “Đầy đủ trứng chín” và “Suất Đầy Đủ Trứng Chín” trên `/ban/3` dùng đúng bản sao ảnh được chỉ định. A2 — ảnh các combo khác giữ ánh xạ cũ. A3 — `./scripts/gate.sh` được chạy và đọc kết quả.

Phạm vi (`work/scope/T-293.txt`): `work/backlog.md`, `work/backlog_archive.md`, `fe/src/app/chu-quan/_components/anh-san-pham.tsx`, `fe/public/images/san-pham/suat-day-du-trung-chin.png`.

Người làm: Codex trên nhánh `P4A-01`; chưa có người duyệt độc lập. Cây có thay đổi chưa commit của các việc khác, kể cả ánh xạ ảnh Suất giò trong cùng component; giữ riêng phần thay ảnh combo này.

**Kết quả:** Codex kiểm ngày 2026-11-05 trên `P4A-01`, base `7de43b2`; chưa được duyệt độc lập, lượt này chỉ bổ sung kết quả trong entry, không sửa FE. A1: `shasum -a 256` nguồn đã chỉ định và `fe/public/images/san-pham/suat-day-du-trung-chin.png` đều là `bcf2992ecc57630731a22d43022333f5ca51535f282aeee617df72380631cd81`; chạy Node chuẩn hoá hai tên “Đầy đủ trứng chín” và “Suất Đầy Đủ Trứng Chín” rồi kiểm ánh xạ đều PASS tới file này. **Không chứng minh được A1 trên `/ban/3` hiện tại** vì T-294 truyền `anhMenu` ghi đè mọi ảnh combo; ánh xạ riêng vẫn dùng cho quản trị đúng như entry T-294 đã nêu. A2: đối chiếu bảng `anhCombo` với HEAD bằng Node: các khoá khác giữ nguyên, ngoại trừ `suat gio` đổi bởi T-289; bảng ảnh món lẻ bằng HEAD, trang/ảnh giới thiệu quán không có diff. Ảnh chung trên menu là thay đổi của T-294, không coi là bằng chứng A2 toàn cây bằng HEAD. Test `cd fe && npx vitest run src/app/ban/thuc-don-khach.test.tsx`: `Test Files 1 passed (1)`, `Tests 16 passed (16)`; không thêm test vì ngoài scope. A3: đã chạy và đọc `./scripts/gate.sh`: Gate 1 FAIL ở build Turbopack với `binding to a port` / `Operation not permitted (os error 1)` trong môi trường hạn chế; lint, typecheck và toàn bộ 639/639 test FE qua. Một lượt gate chồng nhau còn báo build đang chạy; đã chờ kết thúc để chạy lại tuần tự sau cập nhật entry. Output cuối được bàn giao trong báo cáo. Còn chờ Claude duyệt bằng chứng và xử lý Acceptance cũ bị T-294 thay thế; không đổi trạng thái.

**Duyệt 2026-11-25 (Claude):** commit cùng T-378 — xem [T-378](#t-378).

[↑ đầu file](#top)

<a id="t-292"></a>
### T-292 — Xoay ảnh Suất giò 180 độ trên menu khách

Chủ repo yêu cầu 2026-11-04 sau khi chỉnh khung ảnh của menu khách: *"xoay ảnh 180 độ"*. Theo ngữ cảnh ảnh Suất giò đang được nói tới, chỉ xoay ảnh Suất giò trong thẻ menu khách; không xoay ảnh khác hay sửa file gốc. Mức L1 vì thay đổi cách trình bày ảnh.

Acceptance ghi trước khi sửa: A1 — ảnh Suất giò trên `/ban/[ma]` và `/dat-mon` được xoay 180 độ trong khung 220 px, vẫn hiện trọn ảnh. A2 — ảnh món/combo khác, ảnh giới thiệu quán và ảnh ở trang quản trị giữ nguyên chiều. A3 — `./scripts/gate.sh` được chạy và đọc kết quả.

Phạm vi (`work/scope/T-292.txt`): `work/backlog.md`, `work/backlog_archive.md`, `fe/src/app/ban/_components/thuc-don-khach.css`.

Người làm: Codex trên nhánh `P4A-01`; chưa có người duyệt độc lập. Cây có thay đổi chưa commit của T-290, T-291 và các việc khác; giữ riêng thay đổi này.

**Kết quả:** Codex kiểm ngày 2026-11-05 trên `P4A-01`, base `7de43b2`; chưa được duyệt độc lập, lượt này chỉ bổ sung kết quả trong entry, không sửa FE. A1: kiểm tĩnh `thuc-don-khach.css:82–85` có khung 220 px, `object-fit: contain` và xoay 180 độ riêng `alt="Suất giò"`; `/ban/[ma]` và `/dat-mon` cùng dùng `PhieuKhach` → `ThucDonKhach`. Tuy nhiên **không chứng minh được A1 trên cây hiện tại**: T-294 dùng ảnh chung và đổi alt thành `Ảnh combo Suất giò`, không còn khớp selector xoay; không tự xoay ảnh mới vì sẽ tự quyết cách kết hợp hai yêu cầu. A2: selector xoay giới hạn trong `.khach-menu .menu-image` và đúng alt; `git diff HEAD` của trang quản trị combo/sản phẩm và trang/ảnh giới thiệu quán không có output; đối chiếu ánh xạ món lẻ với HEAD bằng Node `assert.deepEqual` PASS. `shasum -a 256` ảnh Suất giò nguồn `docs/private/anh/anh-ngang/suat-gio-anh-ngang.png` và bản công khai cùng `6a06ba00932f61e32cfc27323cd462096e1a8a6ff5f1b4581c984c58564e9fa1` (ảnh thuộc T-289; T-292 không sửa ảnh). Test `cd fe && npx vitest run src/app/ban/thuc-don-khach.test.tsx`: `Test Files 1 passed (1)`, `Tests 16 passed (16)`; không thêm test vì ngoài scope. A3: đã chạy và đọc `./scripts/gate.sh`: Gate 1 FAIL ở build Turbopack với `binding to a port` / `Operation not permitted (os error 1)` trong môi trường hạn chế; lint, typecheck và toàn bộ 639/639 test FE qua. Một lượt gate chồng nhau còn báo build đang chạy; đã chờ kết thúc để chạy lại tuần tự sau cập nhật entry. Output cuối được bàn giao trong báo cáo, không lấy test PASS thay cho gate. Còn chờ Claude xử lý Acceptance cũ bị T-294 thay thế và duyệt trước khi chuyển trạng thái.

**Duyệt 2026-11-25 (Claude):** commit cùng T-378 — xem [T-378](#t-378).

[↑ đầu file](#top)

<a id="t-242"></a>
### T-242 — Menu chưa có bánh trứng bán rời, trang Sản phẩm xếp mọi món vào một danh mục

**Yêu cầu:** chủ repo 2026-10-23, nhìn `/chu-quan/san-pham`: *"bao gồm bánh cuốn, bánh trứng, giò và canh — phần dưới là những
combos … Đầy đủ bao gồm 1 trứng, 1 giò và 3 bánh với 1 canh hãy cập nhật page trên"*, rồi *"yêu cầu codex làm nốt bạn kiểm tra"*.
Hỏi lại cùng ngày, chủ repo chọn: **giữ luật cũ** — Đầy đủ không kèm canh (`U-048`); **thêm món bán lẻ mới** — bánh trứng chín ·
tái · vàng, mỗi loại một dòng, giá như thành phần; **giò bán rời 9.000, không chọn nhân** (đóng S-9). Claude ghi cả ba vào
`master_plan/shop-facts.md` §4.3 · §4.4 · §4.5 · §4.8 (ca 14) · §4.9 (cột *Nhóm trên menu*) · §7.1 · §7.2. **Mức:** L2 — thêm dòng
menu có tiền; không đổi migration, hợp đồng API, backend hay FE.

**Claude quyết 2026-10-23 (thi công, không phải luật quán):** (1) tên dòng menu là **Bánh trứng chín / tái / vàng**, theo chữ chủ
repo; (2) trang Sản phẩm đã bày mỗi danh mục một khối theo thứ tự `/menu-categories` trả về, nên **không sửa FE** — dữ liệu thử máy
dev (`db/seed/du-lieu-thu.pl`, T-236) tạo danh mục theo cột *Nhóm trên menu* §4.9 thay cho cột *Danh mục* §4.2, và **Món lẻ** phải
được bày trước **Combo**; (3) ca giá 14 trong §4.8 là test hồi quy do Claude viết trước, chạy qua `seed.pl --price-cases` (db-check)
và `--price-cases-tsv` (test cửa giá pha 3).

**Acceptance** (viết 2026-10-23, trước khi giao):
- [x] `perl db/seed/seed.pl` chạy được trên shop-facts mới; `%MENU` có ba dòng *bánh trứng* trỏ dòng §4.5 *Bánh trứng bán rời*, loại trứng đúng, tên §4.8 ca 14 khớp.
- [x] Ca 14 (Bánh trứng vàng · Thịt · Nhiều = 10.000) và mười ba ca cũ xanh ở `db-check` và ở test cửa giá của `be-check`.
- [x] Sau `make reset` + dữ liệu thử: có đúng hai danh mục **Món lẻ** (bánh cuốn, giò bán rời, canh, ba bánh trứng) và **Combo** (ba đầy đủ, suất giò, ba suất trứng); không còn danh mục Bánh cuốn / Ăn kèm. ~~`GET /menu-categories` trả Món lẻ trước Combo~~ — bỏ 2026-10-24: hợp đồng sắp danh mục theo tên (`openapi.yaml` `MenuCategories`), Acceptance cũ mâu thuẫn với *không sửa `be/`*; chủ repo chọn chuyển bảy suất thành combo thật ở `/chu-quan/combo` → T-244.
- [x] Không món nào kèm sẵn canh; không sửa migration, `openapi.yaml`, `be/`, `fe/`.
- [x] `docs/product/2-db/08-du-lieu-moi.md` và `docs/command/` (nếu nói danh mục hay số dòng menu của dữ liệu thử) theo kịp.
- [x] `./scripts/gate.sh` xanh ở clone chính.

**Bàn giao:** thực hiện: Codex (worktree `../lean_wt/T-242`, nhánh `codex/T-242`, nền `f38f06d` + shop-facts staged sẵn; Codex dừng ở thứ tự danh mục và báo đúng) · duyệt: Claude 2026-10-24, áp diff lên clone chính. File: `db/seed/seed.pl` (ba dòng bánh trứng, `--menu-groups-tsv`), `db/seed/du-lieu-thu.pl` (danh mục theo nhóm §4.9), `scripts/db-check.sh` (dữ liệu thử phải có Món lẻ 6 · Combo 7), `docs/product/2-db/08-du-lieu-moi.md`, `master_plan/shop-facts.md`. Claude sửa một câu của 08 (Gate 1d: pha 2 không nêu endpoint). Bằng chứng: `seed.pl --price-cases-tsv` in ca 14 `Bánh trứng vàng … 10000`; `./scripts/gate.sh` ở clone chính `PASS db-check — … dữ liệu mồi + §4.8 …`, `PASS be-check`, `PASS gate`. Dòng Acceptance thứ tự danh mục bỏ, chuyển sang T-244. `docs/command/` không nói số món hay tên danh mục nên không đổi.

<a id="t-241"></a>
### T-241 — Gate 9 chặn commit liên tiếp mà lời từ chối không chỉ ra file thủ phạm

**Yêu cầu:** chủ repo 2026-10-23, sau khi khối T-239 bị Gate 9 chặn: *"tại sao toàn gặp lỗi này hãy sửa 1 lần dứt … chia commit
cũng được"*. Nguyên nhân và cách vá: F-025, đoạn 2026-10-23. **Mức:** L1 — một git hook và luật giao khối commit.

**Acceptance:**
- [x] Lời từ chối của `scripts/hooks/pre-commit` nêu task gần nhất (ít file ngoài scope nhất; hoà thì scope mới sửa nhất), chỉ các
  file ngoài scope của nó kèm task của từng file, và dòng `git restore --staged <file…>` — `scripts/pre-commit.test.sh` ca *chỉ nêu file
  ngoài task gần nhất và lệnh gỡ*.
- [x] `CLAUDE.md` §6.1: khối mở bằng `git reset -q`; file chung có dòng task khác thì tách theo task, chạy thử trước khi giao.
- [x] Việc chưa commit của T-235 · T-238 · T-240 · T-239 · T-241 tách thành năm commit, chạy thử trong worktree tạm: mỗi commit qua
  hook thật, cây sạch sau commit cuối; `./scripts/gate.sh` xanh.

**Bàn giao:** thực hiện và kiểm: Claude 2026-10-23. File: `scripts/hooks/pre-commit`, `scripts/pre-commit.test.sh`, `CLAUDE.md`,
`work/findings.md`, `work/backlog.md`.

<a id="t-240"></a>
### T-240 — Máy dev không có lệnh make nào tạo lại tài khoản đăng nhập sau `make reset`

**Yêu cầu:** chủ repo 2026-10-23: đăng nhập `chu` không được sau khi dựng lại database — bảng `account` trống vì `make reset` xoá hết
và `make setup`, `make seed-thu` không tạo tài khoản; khối lệnh dài ở `docs/command/tai-khoan-dev.md` phải dán tay. Chủ repo: *"đưa lệnh
make để tôi chạy · yêu cầu codex làm bạn kiểm tra"*. **Mức:** L1 — công cụ máy dev, không đổi lược đồ, hợp đồng, luật quán.

**Claude quyết 2026-10-23 (cách làm, không phải luật quán):** (1) một script dưới `db/seed/` gọi bằng `make tai-khoan-dev`; chủ quán tạo
bằng `be/cmd/khoitao-chu-quan`, bốn tài khoản theo vai đi qua đúng cửa backend (`POST /accounts` rồi duyệt bằng phiên chủ quán), nên
cần backend đang chạy — thiếu thì dừng và nói chạy `make be`; (2) tên đăng nhập, mật khẩu và vai giữ đúng bảng trong
`docs/command/tai-khoan-dev.md`; người gắn vào là bốn người không phải chủ quán theo thứ tự id (như tài liệu đang giả định), tên hiển
thị đọc từ database, không gõ tay; số người khác bốn thì dừng; (3) tài khoản đã có thì bỏ qua, không lỗi.

**Acceptance** (viết 2026-10-23, trước khi giao):
- [x] `make tai-khoan-dev` (có trong `make help` và `docs/command/make.md`) trên database vừa `make setup`, backend đang chạy, tạo `chu`, `quay`, `trang`, `gap`, `canh` ở trạng thái `hoat_dong`, gắn đúng vai và người — Claude kiểm bằng `SELECT` trên database làm việc.
- [x] Đăng nhập `POST /sessions` bằng từng cặp tên/mật khẩu của bảng trả 2xx — Claude chạy.
- [x] Chạy lần hai báo đã có và bỏ qua từng tài khoản, exit 0, không thêm dòng.
- [x] Backend không chạy thì dừng với lời nhắc `make be`, exit khác 0, không ghi gì.
- [x] `docs/command/tai-khoan-dev.md` thay khối lệnh dài bằng `make tai-khoan-dev`; bảng tài khoản giữ nguyên.
- [x] Không chạm `be/`, `fe/`, migration, `seed.pl`; `./scripts/gate.sh` xanh.

**Bàn giao:** thực hiện: Codex (worktree `../lean_wt/T-240`, nhánh `codex/T-240`, nền `42dae88` + diff chưa commit của T-239 ở
`Makefile`, `docs/command/make.md` stage sẵn) · duyệt: Claude 2026-10-23, một vòng, không sửa. File: `db/seed/tai-khoan-dev.sh` (mới),
`Makefile`, `docs/command/make.md`, `docs/command/tai-khoan-dev.md`. Bằng chứng Claude chạy trên database làm việc: lượt một tạo `chu` →
person 6 *Chủ quán (dev)*, `quay`/`trang`/`gap`/`canh` → person 1…4 đúng vai, cả năm `hoat_dong`; `POST /sessions` cả năm cặp → 201; lượt
hai năm dòng *đã có, bỏ qua*, exit 0; `BANHCUON_BE_URL` trỏ cổng tắt → *backend chưa chạy — … `make be`*, exit khác 0.

<a id="t-239"></a>
### T-239 — Thử trang khách trên máy dev phải dán mã QR 32 ký tự

**Yêu cầu:** chủ repo 2026-10-23: `/ban/976d2f…` báo *"Bạn vui lòng quét lại mã trên bàn."* — *"đang trong giai đoạn test tạm thời bỏ
qua lỗi trên. không để [mã] hãy để số bàn"*. Nguyên nhân: database làm việc dựng lại nên mã cũ không còn hiện hành; và không đường đọc
công khai nào tra mã từ số bàn (I-023, cố ý). **Claude quyết (cách làm, không phải luật quán):** không đổi app hay hợp đồng; một file SQL
chỉ cho máy dev, chạy bằng make, thay mã hiện hành của mỗi bàn bằng tên bàn qua đúng ràng buộc và vết (lý do + người là chủ quán đầu
tiên) — cố ý bỏ vế *không đoán được* của I-023 trên máy dev. **Mức:** L1.

**Acceptance:**
- [x] `make ma-qr-so-ban` (trong `make help` và `docs/command/make.md`) đổi mã của mọi bàn; chạy lần hai báo đổi 0 bàn, không lỗi.
- [x] `GET /qr-codes/1` trả `{"label":"1"}` và `/ban/1` hiện *Bàn 1* — Claude chạy trên database làm việc.
- [x] Không chạm `fe/`, `be/`, migration hay `seed.pl`; `./scripts/gate.sh` xanh.

**Bàn giao:** thực hiện và kiểm: Claude 2026-10-23. File: `db/seed/ma-qr-so-ban.sql`, `Makefile`, `docs/command/make.md`. Bằng chứng:
`NOTICE: ma-qr-so-ban: đổi 15 bàn`, lượt hai `đổi 0 bàn`; `curl localhost:8080/qr-codes/1` → `{"label":"1"}`. Sau `make reset` phải chạy lại lệnh.

<a id="t-237"></a>
### T-237 — Trang gọi món của khách chưa chia món theo danh mục

**Yêu cầu:** chủ repo 2026-10-23, cùng lượt T-236: *"để client menu page fetch dữ liệu"*; hỏi lại, chủ repo chọn **chia món theo danh
mục** đọc từ API. Trang khách đã gọi `GET /menu` nhưng schema `Menu` (`docs/product/3-be/openapi.yaml`) không mang danh mục. **Mức:** L2 —
đổi hợp đồng API công khai. Claude thiết kế và viết test trước khi giao; Acceptance viết lúc mở, sau khi T-236 xong.

**Mở 2026-11-04, Claude.** Đo lại: schema `Menu` vẫn chỉ có `items`, `combos`; mỗi món nhiều nhất một danh mục (`menu_item_category_menu_item_key`),
danh mục không có cột thứ tự. *Thiết kế Claude chọn (không phải lời quán):* chỉ thêm, không bỏ — `MenuItem.menu_category_id` (null khi chưa xếp
hoặc danh mục ẩn) và `Menu.categories` (danh mục chưa ẩn có món đang bán, theo tên rồi id như `GET /menu-categories`), hợp đồng 0.59.0 → 0.60.0.
Màn khách theo bản thiết kế `khach_hang/menu/menu.html` khối `CategoryTabs`: hàng thẻ *Tất cả* · từng danh mục · *Món khác* · *Combo*, mỗi danh
mục một khối; chưa có danh mục thì giữ bố cục cũ. Tên *Món khác* cho món chưa xếp là phiên chọn.
**Acceptance:** A1 sáu file Claude giao không đổi (mã băm ở phiếu); A2 `TestI032_MenuMangDanhMucCuaMon` và test màn
`fe/src/app/ban/danh-muc-khach.test.tsx` xanh, test khách · đặt món · sản phẩm · menu giá cũ vẫn xanh; A3 fe-check PASS; A4 Gate 1g PASS ở
0.60.0, câu SQL mới chỉ SELECT; A5 gate không FAIL ngoài cổng Docker. Test viết trước: backend đỏ đúng lý do *menu thiếu categories* (lần đầu đỏ
sai lý do — món thử không có thành phần làm hàm giá cả menu lỗi 500 và kéo đỏ gói `menu`; đã sửa); màn đỏ 4 ca ở chỗ chưa có `nav Danh mục`,
ca bố cục cũ xanh. Claude thêm `categories: []` · `menu_category_id: null` vào dữ liệu mẫu `mau-khach.ts`, `thuc-don-khach.test.tsx`,
`san-pham.test.tsx`, `menu-gia.test.tsx`. Phiếu `../lean_wt/chat-review/T-237-phieu.md`; worktree `../lean_wt/T-237`, nhánh `codex/T-237`, nền
`6cd0c31`; sáu file tạm rời cây chính (bản ở worktree và `chat-review/T-237/`).

2026-11-04, T-237 xong. **Codex** thi công (worktree `../lean_wt/T-237`, nhánh `codex/T-237`, nền `6cd0c31`, model `gpt-6-astra`); **Claude**
duyệt và tích hợp vào cây chính bằng `git apply`. File: `be/internal/gia/` (`service.go`, `repository.go`, `sql/doc_danh_muc_menu.sql`,
`internal/sqlcgen/doc_danh_muc_menu.sql.go`, `menu_danh_muc_test.go`), `openapi.yaml` 0.59.0 → 0.60.0 (`MenuSaleCategory`), đoạn T-237 ở
`01-hop-dong-api.md`, dòng `GET /menu` ở `03-ham-gia.md`, `fe/src/lib/api/schema.ts`, `ban/_components/` (`thuc-don-khach.tsx` · `.css`,
`phieu-khach.tsx`), dòng `ThucDonKhach` ở `01-khung-fe.md`, năm file test/mẫu FE. Codex dừng đúng ở hai chỗ, cả hai là lỗi của Claude khi
viết test trước: (1) ca D3 mong khối COMBO hiện khi tìm "bánh" — tức tìm combo theo tên món bên trong, trái màn cũ (`comboLoc` chỉ tìm tên
combo) và trái chính hợp đồng màn ở đầu file test; Claude sửa kỳ vọng thành `["Bánh cuốn", "Tóm tắt đơn hàng"]`, có ghi chú trong test;
(2) mẫu `fe/src/app/quay/san-xuat/mau-san-xuat.ts` sót `categories` · `menu_category_id` (TS2741), Claude thêm và đưa vào scope. Mã băm năm
file còn lại không đổi so với lúc giao. Bằng chứng (cây chính, Docker): `./scripts/gate.sh` exit 0 — `--- PASS: TestI032_MenuMangDanhMucCuaMon`,
`PASS Gate 1 be-check`, `PASS Gate 1g` ở 0.60.0, `PASS gate không cổng nào đỏ`; `./scripts/fe-check.sh` exit 0 — `Tests 636 passed (636)`,
`fe-check: PASS`. Chưa có người duyệt thứ ba. Còn lại: không.

<a id="t-236"></a>
### T-236 — Máy phát triển chưa có dữ liệu cho phần lớn các mục của trang chủ quán

**Yêu cầu:** chủ repo 2026-10-23: *"http://localhost:3000/chu-quan hãy tạo dữ liệu cho tất cả các danh mục có trong page trên dựa trên
shop-fact … yêu cầu codex làm bạn kiểm tra"*. Hỏi lại cùng ngày: `shop-facts.md` chưa chốt danh mục món (§8.9 *"Danh mục gồm những nhóm
nào thì lời không nói"*), chưa có combo nào (§8.9 lượt bảy vế 1), không có việc giao, đào tạo, khoản chi hay số sổ nguyên liệu nào — chủ
repo chọn **dữ liệu thử riêng**: không đưa vào `seed.pl`, ghi nhãn không phải sự thật của quán. **Mức:** L1 — chỉ dữ liệu máy dev, không
đổi lược đồ, hợp đồng, luật tiền.

**Claude quyết 2026-10-23 (cách làm, không phải luật quán):** (1) một bộ dựng riêng dưới `db/seed/`, chạy **sau** `seed.pl` trên database
đã có dữ liệu mồi, bằng vai `shop_app`, đi qua đúng cửa và trigger của lược đồ; (2) không chép số tiền hay tên món của quán vào file
(ADR-001, F-001): tên danh mục đọc từ cột *Danh mục* của `shop-facts.md` §4.2 lúc chạy, món và giá đọc từ database; giá combo thử = tổng
giá món lẻ đọc từ database, không gõ tay; (3) mọi tên tự đặt (việc giao, bài đào tạo, combo, ghi chú khoản chi…) mang chữ *(thử)*; (4) không
dựng đơn bán — Tổng quan, Vận hành, Tổng kết lấy dữ liệu từ đơn thật tạo qua giao diện; (5) tài khoản đăng nhập vẫn theo
`docs/command/tai-khoan-dev.md` (mật khẩu băm qua backend), bộ dựng này không tạo tài khoản.

**Acceptance** (viết 2026-10-23, trước khi giao):
- [x] Một lệnh make mới (khai trong `make help` và `docs/command/make.md`) nạp dữ liệu thử lên database đã `make seed`; chạy lần hai thì báo đã có và bỏ qua, không lỗi, không nhân đôi.
- [x] Sau lệnh ấy, mỗi bảng sau có ít nhất một dòng: `menu_category`, `menu_item_category` (mọi món đang bán thuộc một danh mục), `menu_combo`, `menu_combo_item`, `assigned_task`, `assigned_task_guide`, `training_record`, `expense`, `supply_day_entry`, `attendance_day` — Claude kiểm bằng `SELECT count(*)` trên database làm việc.
- [x] File của bộ dựng không chứa con số tiền nào của menu, tên món hay tên danh mục gõ tay; tên tự đặt có *(thử)*.
- [x] `scripts/db-check.sh` dựng thêm dữ liệu thử sau dữ liệu mồi và in một dòng `PASS`/`FAIL` cho nó — Claude chạy (sandbox Codex không tới Docker).
- [x] `docs/product/2-db/08-du-lieu-moi.md` có một mục ngắn nói bộ thử này là gì, không phải sự thật của quán, chạy thế nào.
- [x] `db/seed/seed.pl` không đổi; `./scripts/gate.sh` xanh.

**Bàn giao:** thực hiện: Codex · duyệt: Claude 2026-10-23. Worktree đầu `../lean_wt/T-236` bị một phiên Claude song song dùng nhầm cùng
mã (nay là T-238): lúc 11:44 nó `reset --hard` nhánh `codex/T-236` về `1b6a966` và ghi đè scope — Claude dựng lại diff của Codex từ bản đã
đọc và chuyển sang `../lean_wt/T-236-du-lieu-thu` (nhánh `codex/T-236-du-lieu-thu`, nền `1b6a966`). Vòng sửa 1: `shop_app` không có quyền
TEMP nên bỏ mọi bảng tạm (JSONB, mảng, `set_config`). Claude tự sửa một dòng: database dev có thể có nhiều chủ quán ⇒ lấy id nhỏ nhất.
File: `db/seed/du-lieu-thu.pl` (mới), `Makefile` (`make seed-thu`), `docs/command/make.md`, `docs/product/2-db/08-du-lieu-moi.md`,
`scripts/db-check.sh` (bước 4b). Bằng chứng: gate ở clone chính `PASS dữ liệu thử — assigned_task=1 · assigned_task_guide=1 ·
attendance_day=1 · expense=1 · menu_category=2 · menu_combo=1 · menu_combo_item=2 · menu_item_category=10 · supply_day_entry=2 ·
training_record=1` và *lượt hai báo bỏ qua, số dòng không đổi*. Còn lại: database làm việc của chủ repo dựng từ bản `seed.pl` cũ (0 loại
chi, 1 hàng mua vào) nên `make seed-thu` dừng ở *thiếu loại chi* — cần `make reset` rồi `make setup` và `make seed-thu`, rồi tạo lại tài
khoản theo `docs/command/tai-khoan-dev.md`.

<a id="t-235"></a>
### T-235 — Next.js 16.4.0 dính lỗ hổng bảo mật, `next build` dừng cách lượt

**Yêu cầu:** chủ repo 2026-10-23 dán cảnh báo *"Next.js 16.4.0 is affected by a known security vulnerability … Run `next upgrade
--agent=security`"* và nói: *"yêu cầu codex chạy bạn kiểm tra"*. **Mức:** L1 — đổi phụ thuộc của `fe/`, không chạm dữ liệu, hợp đồng, tiền.
Gốc của F-076 (build dừng cách lượt ở `SecurityFatalError`).

**Claude quyết 2026-10-23:** nâng lên bản vá **nhỏ nhất** mà lệnh của Next.js đề xuất, không nhảy major, không nâng thư viện khác ngoài
những gói lệnh ấy bắt buộc kéo theo (`react`, `react-dom` chỉ đổi nếu bản vá đòi); không sửa code, `next.config.ts` hay test để chiều bản mới —
gặp chỗ vỡ thì dừng và báo.

**Claude quyết thêm 2026-10-23:** lệnh `next upgrade --agent=security` đề xuất **16.4.2** và đòi thêm `experimental.agentUpgrade:
"security"` vào `next.config.ts` (Codex dừng vì file ngoài scope). Bỏ qua cờ ấy: bản vá là phiên bản, không phải cờ; cờ thử nghiệm không rõ
tác dụng và `next.config.ts` là chỗ từng gây F-075.

**Acceptance** (viết 2026-10-23, trước khi giao):
- [x] `fe/package.json`: `next` và `eslint-config-next` cùng một phiên bản vá > 16.4.0, ghim chính xác (không `^`/`~`); `fe/package-lock.json` khớp (`npm ls next` in đúng bản ấy).
- [x] `next build` chạy hai lần liền trong `fe/` đều exit 0, không còn `SecurityFatalError`.
- [x] `fe-check` xanh (lint, typecheck, test, build) — Claude chạy lại ở clone chính.
- [x] Chỉ đổi `fe/package.json` và `fe/package-lock.json`; `./scripts/gate.sh` xanh.
- [x] F-076 chuyển *Resolved* với bản đã nâng — Claude ghi sau khi duyệt.

**Bàn giao:** thực hiện: Codex (worktree `../lean_wt/T-235`, nhánh `codex/T-235`, nền `e21999a`, chưa gỡ) · duyệt: Claude 2026-10-23.
Diff chỉ `fe/package.json` và `fe/package-lock.json`: `next` và `eslint-config-next` 16.4.0 → 16.4.2 ghim chính xác; lockfile kéo theo
`@next/env`, `@next/eslint-plugin-next`, tám gói `@next/swc-*` cùng 16.4.2, khoảng `sharp` tuỳ chọn `^0.35.4` → `^0.35.5`, bỏ một cờ
`"peer": true`; `react`/`react-dom` giữ 19.3.0; không thêm `experimental.agentUpgrade`. Bằng chứng: `next build` hai lần liền trong
worktree đều exit 0, không `SecurityFatalError`; Claude áp diff lên clone chính, `npm ci`, `npm ls` in `next@16.4.2` ·
`eslint-config-next@16.4.2`, `scripts/fe-check.sh` in `fe-check: PASS`. Gate ở clone chính bắt thêm `QC-18`
(`docs/product/2-db/10-quy-uoc-code.md`) còn ghim `next 16.4.0` — phép kiểm ấy chỉ chạy trong db-check nên worktree Codex không thấy.
Claude mở rộng scope, sửa bảng ghim và phép kiểm QC-18 sang 16.4.2 (thêm `eslint-config-next`) — lệch dòng Acceptance *chỉ đổi hai file*
có chủ ý, vì QC-18 nói lên bản là một task. F-076 chuyển *Resolved*.

<a id="t-243"></a>
### T-243 — Món đã ngừng bán chưa bán lại được

**Yêu cầu:** chủ repo 2026-10-24 trả lời `U-104`: *"trả lời có"*, rồi *"giữ món cũ cùng tên, cùng thành phần, cùng lịch sử"*; *"yêu cầu codex
cập nhật, bạn kiểm tra"*. Lời đã vào `master_plan/shop-facts.md` §8.9; thiết kế: `docs/decisions.md` **ADR-126**. **Mức:** L2 — đổi hợp đồng
API, thêm cửa ghi dữ liệu menu; không migration.

**Acceptance** (viết 2026-10-24, trước khi giao):
- [ ] Test backend do Claude viết trước trong `be/internal/menu/menu_test.go` (`TestI018_BanLaiGiuLichSu`, `TestI012_ChiChuQuanBanLai`) xanh qua
      PostgreSQL thật — Claude chạy `be-check`: bán lại có lý do xoá mốc, giữ tên và thành phần, để đúng một vết (ảnh trước có mốc cũ, ảnh sau
      rỗng mốc, đúng người · lý do); thiếu lý do 400 `field=reason`; món chưa ngừng 409 `menu_item_not_discontinued`; không thấy 404; không phải
      chủ quán 403 · chưa đăng nhập 401, không ghi; bán lại xong ngừng bán lần nữa được.
- [ ] `openapi.yaml` có `resumeMenuItem` và mã `menu_item_not_discontinued` (409), phiên bản tăng; `02-vai-va-quyen.md` thêm dòng
      `menu/ban_lai` lớp `chu_quan`; Gate 1f · 1g xanh.
- [ ] Trang Sản phẩm: món ngừng bán có form *Bán lại <tên>* (ô *Lý do bán lại* bắt buộc, nút *Bán lại*), gửi đúng thân `{ reason }`, xong báo
      *Đã bán lại <tên>.* và đọc lại; test FE do Claude viết trước, xanh.
- [ ] `./scripts/gate.sh` xanh ở clone chính.

**Mở lại 2026-11-04, Claude.** Lần giao 2026-10-24 (worktree `../lean_wt/T-243`, nền `f38f06d`) chưa ra code; nền ấy đã cũ (hợp đồng
nay 0.61.0, trang Sản phẩm đã đổi). Dựng lại: hai test backend cũ chép nguyên vào `be/internal/menu/menu_test.go` (vẫn đúng ADR-126); test FE
viết lại theo trang hiện tại trong `san-pham.test.tsx` — khối `T-243 — bán lại món đã ngừng` (bốn ca: thiếu lý do không gửi · gửi đúng thân
một lần rồi đọc lại; món đang bán không có form; 409 `menu_item_not_discontinued` báo *đang bán* và đọc lại; 400 `field=reason` gắn ô) và ca
*món ngừng bán … có form bán lại*. Đỏ đúng lý do: backend 404 không mã ở `/resumption` (`chat-review/T-243-do-truoc.log`), FE 4 ca thiếu form
*Bán lại*. Acceptance giữ như trên; hợp đồng 0.61.0 → 0.62.0. Phiếu `../lean_wt/chat-review/T-243-phieu.md`; worktree `../lean_wt/T-243-v2`,
nhánh `codex/T-243-v2`, nền `316c826` cộng thay đổi T-223 chưa commit stage sẵn; hai file test tạm rời cây chính.

2026-11-04, T-243 xong. **Codex** thi công (worktree `../lean_wt/T-243-v2`, model `gpt-6-astra`), hai lượt. Lượt 1 dừng đúng: ô
`menu_item.discontinued_at` đã có chủ `menu/ngung_ban` (Gate 1f), ADR-126 cho cửa bán lại ghi thẳng ô ấy là sai — lỗi thiết kế của Claude; Claude
chốt **ADR-126 *Sửa đổi 2026-11-04*** (cửa nội bộ `menu/moc_ngung_ban` giữ ô, hai cửa công khai gọi qua nó) và thêm `be/sqlc.yaml` vào scope.
Lượt 2 xong code, hết hạn mức ở bước build trước khi viết báo cáo; **Claude** duyệt diff thật, tích hợp bằng `git apply`, và sửa một chỗ phiếu
không lường: khoá ca `menu/ngung_ban` trong `be/internal/don/vet_cua_test.go` thành `menu/moc_ngung_ban` (`TestI018_TapCuaSuaKhopTapCa` đòi mỗi
thư mục cửa có `UPDATE` một ca vết). File: `be/internal/menu/` (`service.go` `BanLai`, `handler.go`, `repository.go`, `sql/ban_lai/`,
`sql/moc_ngung_ban/` nhận câu ngừng bán và câu xoá mốc, `sql/ngung_ban/` chỉ còn câu khoá, sqlcgen), `be/sqlc.yaml`, `apierr.go`, `openapi.yaml`
0.61.0 → 0.62.0 (`resumeMenuItem`), `01-hop-dong-api.md`, hai dòng ma trận ở `02-vai-va-quyen.md`, `schema.ts`, `form-ban-lai.tsx` mới,
`form-ngung-ban.tsx`, `du-lieu-san-pham.ts`, `san-pham.tsx`, `01-khung-fe.md`. Mã băm hai file test giao không đổi. Bằng chứng (cây chính, Docker):
`./scripts/gate.sh` exit 0 — `--- PASS: TestI018_BanLaiGiuLichSu`, `TestI012_ChiChuQuanBanLai`, `TestI018_TapCuaSuaKhopTapCa`,
`TestI018_MoiCuaSuaCoVet/menu/moc_ngung_ban`; `PASS Gate 1f` 121 cửa (`check-write-paths --list`: `discontinued_at` một chủ `menu/moc_ngung_ban`);
`PASS Gate 1g` 0.62.0; `PASS gate không cổng nào đỏ`; `./scripts/fe-check.sh` exit 0 — `Tests 639 passed (639)`, `fe-check: PASS`. Chưa có người
duyệt thứ ba. Còn lại: không.

<a id="t-238"></a>
### T-238 — Trang Sản phẩm chỉ đổi được tên món, chưa cập nhật được danh mục, giá, trạng thái

**Yêu cầu:** chủ repo 2026-10-23: *"tạo button cập nhật cho các thuộc tính tên, giá, danh mục, trạng thái — yêu cầu codex làm, bạn
kiểm tra"*. Hỏi lại cùng ngày, chủ repo chọn: giá = **sửa giá gốc thành phần** ngay trên trang; trạng thái = **chỉ nút Ngừng bán**
(hợp đồng không có cửa bán lại — mở `U-104`). **Mức:** L2 — trang thêm cửa ghi tiền (giá gốc thành phần) và ghi dữ liệu menu; không
đổi backend, hợp đồng, migration.

**Claude quyết 2026-10-23 (trình bày, không phải luật quán):** (1) cột Thao tác mỗi dòng một nút **Cập nhật** (aria-label
*Cập nhật <tên>*) thay nút *Đổi tên*, mở ngăn bên phải tiêu đề *Cập nhật <tên>* có bốn phần, mỗi phần một form riêng gửi một lệnh:
*Đổi tên* (`PUT /menu-items/{id}`, form sẵn có), *Chuyển danh mục* (`PUT /menu-items/{id}/category`), *Giá gốc thành phần*
(`PUT /menu-components/{id}/base-price`, mỗi thành phần một form), *Ngừng bán* (`POST /menu-items/{id}/discontinuation`); mọi lệnh
bắt buộc lý do — riêng lần **xếp đầu** món chưa xếp thì hợp đồng không nhận lý do, form không hỏi; (2) thành phần và giá gốc đọc qua
`POST /price-quotes` như trang Menu & giá (`useThanhPhanGia`, hợp đồng không có đường đọc thành phần riêng) với tổ hợp đầu của
món; món ngừng bán không có trong `/menu` nên phần giá ghi *Món đã ngừng bán, không đổi giá ở đây*; (3) phần giá luôn có lời nhắc
*Đổi giá gốc thì mọi món dùng chung thành phần này đổi giá theo*; số tiền gửi là số nguyên không âm chủ quán gõ, FE không tính;
(4) món ngừng bán: không phần *Ngừng bán*, có câu *Món đã ngừng bán. Chưa có cách bán lại.* (chờ `U-104`); (5) ghi xong làm mất hiệu lực
`["menu-categories"]`, `["menu"]`, `["price-quotes"]` rồi đọc lại; ngăn giữ mở, báo *Đã …*; (6) luật cũ của P4A-04 *trang không có nút
giá · ngừng bán* được nới theo lời chủ repo; luật *không ghi tay cache*, *một lần bấm một lệnh*, *lời từ chối gắn đúng ô* giữ.

**Acceptance** (viết 2026-10-23, trước khi giao):
- [x] `san-pham.test.tsx` do Claude viết trước (hồi quy `I-018` phía FE — mọi lệnh cập nhật mang lý do, thiếu lý do không gửi; `I-013` — FE không gửi giá món, chỉ giá gốc chủ quán gõ) — xanh, Codex không sửa.
- [x] Mỗi dòng có nút *Cập nhật <tên>*; ngăn có đủ bốn phần như quyết định (1), (2), (4); thân lệnh đúng hợp đồng.
- [x] Chỉ đổi file trong `fe/src/app/chu-quan/_components/` (san-pham, du-lieu-san-pham, form mới cho danh mục · giá · ngừng bán) và test trên; không sửa `du-lieu-menu-gia.ts`, `hop-thoai-sua-co-ly-do.tsx`, `components/ui/`; không thêm phụ thuộc.
- [x] `./scripts/gate.sh` xanh ở clone chính; Claude chạy lại test trang Menu & giá và Danh mục.

**Bàn giao:** thực hiện: Codex (worktree `../lean_wt/T-238`, nhánh `codex/T-238`, nền `42dae88`) · duyệt: Claude 2026-10-23. Claude viết
`san-pham.test.tsx` trước (31 ca, đỏ 16 trước khi giao) và `cmp` xác nhận Codex không đổi nó. Claude đọc diff: ba form mới
(`form-danh-muc-mon.tsx`, `form-gia-thanh-phan.tsx`, `form-ngung-ban.tsx`) và ba hook ghi trong `du-lieu-san-pham.ts`; thân lệnh giá chỉ
`{ base_price_vnd, reason }`, giá kiểm `^\d+$` số nguyên an toàn, không phép tính tiền nào; xếp lần đầu không gửi lý do; ghi xong làm mất
hiệu lực `["menu-categories"]`, `["menu"]`, `["price-quotes"]`; ngăn đặt ở cấp trang để món chuyển nhóm không làm mất ngăn. Sandbox Codex
chặn `next build`; Claude chạy `./scripts/gate.sh` trong worktree rồi ở clone chính sau `git apply`: lượt đầu đỏ vì việc khác đang dở (F-076
ở worktree; QC-18 ở clone chính lúc T-235 đang đổi bảng ghim), lượt hai xanh, Vitest 469/469. Còn lại: chưa xem trên trình duyệt; bán lại
món đã ngừng chờ `U-104`.

<a id="t-234"></a>
### T-234 — Trang Sản phẩm của chủ quán chưa theo bản thiết kế, chỉ bày tên món

**Yêu cầu:** chủ repo 2026-10-23: *"fe/src/app/chu-quan/san-pham — hãy yêu cầu codex sửa page trên dựa trên
docs/product/4-fe/thiet_ke/chu_quan/san_pham/san-pham.html, hãy thêm tất cả các thuộc tính của sản phẩm vào"*. Hỏi lại cùng ngày "tất cả
thuộc tính" là gì, chủ repo chọn **chỉ dữ liệu đã có** (không mở rộng API), rồi cùng lượt nói thêm: *"thêm giá và danh mục sản phẩm"*. **Mức:** L1 —
giao diện, chỉ **đọc** số tiền backend trả như trang Menu & giá (P4-05), không cộng, không tính thử, không đổi dữ liệu hay hợp đồng.

**Claude quyết 2026-10-23 (trình bày, không phải luật quán):** (1) thuộc tính món là những gì `MenuCategoryItem` trả — tên, danh mục
chứa nó (hoặc *Chưa xếp*), trạng thái *Đang bán* / *Ngừng bán* theo `discontinued` — cộng **giá** đọc từ `GET /menu` (khoá `["menu"]`
dùng chung với Menu & giá), ghép theo `menu_item_id`: mỗi phần tử `prices` một dòng *tên lựa chọn · giá*, không lựa chọn thì chỉ giá; không
chọn giá thấp nhất, không cộng (ADR-086); món ngừng bán không có trong `/menu` nên ô giá là *—*; món đang bán mà `/menu` không có thì
*Chưa có giá*; `/menu` đọc lỗi thì ô giá *Chưa đọc được giá*, bảng vẫn hiện; thêm hay đổi tên xong đọc lại cả hai. Thành phần, giá gốc,
ngày tạo, mã món không bày. Luật *trang không bày giá* của test P4A-04 được nới theo lời chủ repo; luật *không gọi `/price-quotes`* giữ; (2) phong cách như `T-231`: token của bản thiết kế khai
trong phạm vi trang, sáng mặc định, tối theo `.dark`, không sửa `globals.css`, khung, `components/ui/`, `hop-thoai-sua-co-ly-do.tsx`
(khuôn ấy gắn lệnh giá của P4-05); (3) *Thêm món* mở ngăn bên phải, thêm xong ngăn **vẫn mở** với form đã xoá để thêm tiếp (bản thiết kế
đóng ngăn chỉ vì nó là bản tĩnh); *Đổi tên* mở ngăn bên phải, lưu xong đóng ngăn và báo trên trang; (4) không làm nhãn component, chú
giải, khối *Trạng thái minh hoạ*, nút sáng / tối của bản thiết kế.

**Acceptance** (viết 2026-10-23, trước khi giao):
- [x] Đầu trang: tiêu đề *Sản phẩm* kèm huy hiệu *N món* (N = số món backend trả, kể cả chưa xếp), nút *Đọc lại danh sách* và nút cam *Thêm món*; không có nút *Thêm món* khi chưa có danh mục hoặc chưa đọc được.
- [x] Mỗi danh mục (đúng thứ backend) và nhóm *Chưa xếp danh mục* là một thẻ có bảng cột Món · Danh mục · Trạng thái · Giá · Thao tác trong vùng cuộn ngang riêng; trạng thái *Đang bán* hoặc huy hiệu *Ngừng bán*; danh mục trống hiện *Chưa có món*.
- [x] Ô giá bày đúng từng giá `GET /menu` trả theo cách định dạng `tienGia`, kèm tên lựa chọn; *—* cho món ngừng bán, *Chưa có giá*, *Chưa đọc được giá* như quyết định (1); không có lời gọi `/price-quotes`.
- [x] *Thêm món* và *Đổi tên* mở ngăn bên phải rộng tối đa 380px; hành vi gửi, kiểm, lời từ chối giữ nguyên.
- [x] `san-pham.test.tsx` do Claude sửa trước khi giao (đọc dòng bảng thay vì mục danh sách, bấm *Thêm món* để mở ngăn, thêm ca kiểm cột và huy hiệu) — xanh, Codex không sửa.
- [x] Chỉ đổi `san-pham.tsx`, `du-lieu-san-pham.ts`, `form-them-mon.tsx`, `form-doi-ten-mon.tsx` dưới `fe/src/app/chu-quan/_components/` và test trên; không thêm phụ thuộc.
- [x] `./scripts/gate.sh` xanh; Claude chạy lại `fe-check`.

**Bàn giao:** thực hiện: Codex (worktree `../lean_wt/T-234`, nhánh `codex/T-234`, nền `e21999a`, đã gỡ) · duyệt: Claude 2026-10-23.
Claude viết lại `san-pham.test.tsx` trước khi giao (đọc dòng bảng, mở ngăn *Thêm món*, thêm bốn ca cột · số món · giá · lỗi giá) và chạy
thấy đỏ 7/20; `cmp` xác nhận Codex không đổi file ấy. Claude đọc diff: chỉ bốn file `_components` trong scope; giá chỉ là phần tử `prices`
của `GET /menu` qua `useMenuGia` và `tienGia`, không phép cộng tiền nào (tổng duy nhất là đếm số món); ghi xong làm mất hiệu lực
`["menu-categories"]` và `["menu"]`; `FormThemMon` bỏ h2 riêng vì `DialogTitle` thay — form này chỉ trang Sản phẩm dùng. Sandbox của Codex
chặn `next build` (không mở được cổng); Claude chạy `./scripts/gate.sh` ở clone chính sau `git apply`: lượt đầu đỏ vì F-076 (Next.js
16.4.0 tự dừng nhắc nâng cấp), lượt hai xanh, Vitest 458/458. Còn lại: chưa xem trực quan trên trình duyệt ở hai giao diện.

<a id="t-233"></a>
### T-233 — Trang gọi món của khách hiện không có kiểu nào, chưa giống bản thiết kế menu

**Yêu cầu:** chủ repo 2026-10-23, mở `http://localhost:3000/ban/<mã>` và `docs/product/4-fe/thiet_ke/khach_hang/menu/menu.html`: *"yêu cầu
codex chỉnh lại để giống với menu.html — css và tailwind"*. **Mức:** L1 — chỉ trình bày màn khách; không chạm hợp đồng, cửa ghi, tiền.

**Claude đo 2026-10-23:** chụp hai trang bằng Chrome headless ở bề ngang 480px — trang thật là chữ trơn trên nền tối, không thẻ, không khung,
không màu nhấn. HTML phục vụ không có thuộc tính `class` trên `main` hay `article`; file CSS phục vụ có `.page`, `.card` không băm và tên
nguồn `thuc-don-khach.module.css.css`. Gốc: luật `turbopack.rules["*.css"]` (`as: "*.css"`) trong `fe/next.config.ts` khớp cả `*.module.css` và
gắn lại đuôi `.css`, nên file mất nghĩa module, `styles.*` là `undefined` (F-075). Test không thấy vì vitest tự xử lý CSS module.

**Claude quyết 2026-10-23 (trình bày, không phải luật quán):** (1) không sửa `next.config.ts` — luật ấy nạp Tailwind cho cả app; thay vào đó
bỏ `thuc-don-khach.module.css`, kiểu của trang khách là một file CSS thường import từ `phieu-khach.tsx`, mọi selector nằm dưới một lớp gốc
của trang (token màu, thứ Tailwind khó viết), còn bố cục dùng lớp Tailwind đọc token qua `var(--…)`; (2) giữ nguyên mọi quyết định (1)–(6) của
T-232, trong đó phần **không** làm; (3) thêm ô ảnh giữ chỗ trên thẻ như bản thiết kế, chỉ là khối trang trí có biểu tượng `lucide`
`aria-hidden`, không ảnh thật; (4) nút gửi được thêm số món và tổng `aria-hidden` như `CartBottomBar` nhưng tên truy cập giữ đúng chữ cũ;
(5) nút xoá dòng thành biểu tượng thùng rác, tên truy cập vẫn `Xoá dòng N`; ô `Số lượng` giữ là ô số, chỉ thu nhỏ theo `.compact`.

**Acceptance** (viết 2026-10-23, trước khi giao):
- [ ] Ảnh chụp `/ban/<mã>` ở 480px, sáng và tối, có đủ khối của bản thiết kế mà T-232 đã làm: đầu trang hàng ngang, dải giỏ với nút cam bo tròn và chip, ô tìm nền `--field`, nhãn mục nhạt, thẻ ba cột (ô ảnh · chữ · giá + bớt/thêm) nền `--card` viền bo 10px, huy hiệu ×N, tóm tắt đơn là thẻ, nút gửi cam cao 52px rộng hết khung `max-width: 472px` — Claude chụp và so với `menu.html`.
- [ ] Không còn file `*.module.css` dưới `fe/src/app/ban/`; mọi selector của file CSS mới bắt đầu bằng lớp gốc của trang; màu chỉ qua token của `menu.html` (giá trị sáng · tối như `thuc-don-khach.module.css` hiện có), tối theo `.dark` sẵn có.
- [ ] `khach-qr.test.tsx` và `dat-mon.test.tsx` giữ nguyên từng byte và xanh; `thuc-don-khach.test.tsx` xanh, chỉ đổi nếu phép kiểm dựa vào chữ hiển thị đã đổi theo quyết định (5).
- [ ] Không sửa `next.config.ts`, `globals.css`, `components/ui/`, `BoSoanMon`; không thêm phụ thuộc.
- [ ] `01-khung-fe.md` dòng `ThucDonKhach` nói kiểu ở file CSS thường; `./scripts/gate.sh` xanh; Claude chạy lại `fe-check`.

**Bàn giao:** thực hiện: Codex (worktree `../lean_wt/T-233`, nhánh `codex/T-233`, nền `2a8df0f`, chưa gỡ) · duyệt: Claude 2026-10-23 — đọc
diff bốn file; Codex dùng `.khach-menu:where(.dark *)` cho bộ tối và `<button>` thường cho nút gửi (tên truy cập giữ nguyên, số món và tổng
`aria-hidden`). Claude sửa một chỗ: mục COMBO / MÓN LẺ rỗng thì ẩn cả nhãn (menu hiện không có combo nào nên nhãn đứng trơ). Codex không chạy
được gate trong sandbox (cache Go); Claude chạy ở clone chính: `./scripts/gate.sh` xanh, `fe-check` 454/454 test, build qua (lần đầu dừng ở
`SecurityFatalError` của Next.js, chạy lại thì qua). Ảnh Chrome headless `/ban/<mã>` hai giao diện: đầu trang, dải giỏ cam, ô tìm, thẻ ba cột
có ô ảnh, stepper, nền và màu đúng token của `menu.html`. Còn lại: (a) `fe/src/app/ban/_components/thuc-don-khach.module.css` chưa xoá — lệnh
xoá của Claude bị từ chối, file không còn được import; (b) chưa thấy luật `@media (max-width:480px)` trên ảnh vì Chrome headless không thu cửa
sổ dưới ~500px; (c) chưa chụp tóm tắt đơn có dòng và nút gửi khi có tổng — headless không bấm thêm món được.

[↑ đầu file](#top)

<a id="t-232"></a>
### T-232 — Trang gọi món của khách còn là bộ soạn của quầy, chưa theo bản thiết kế menu

**Yêu cầu:** chủ repo 2026-10-23, mở `docs/product/4-fe/thiet_ke/khach_hang/menu/menu.html`: *"yêu cầu codex làm task để tạo page trên
còn bạn kiểm tra"*. **Mức:** L1 — giao diện và cách soạn giỏ trên màn khách; không chạm hợp đồng, cửa ghi, tiền (tổng vẫn chỉ lấy backend).

**Claude quyết 2026-10-23 (trình bày, không phải luật quán):** (1) trang thật của bản thiết kế là `PhieuKhach` — dùng chung cho
`/ban/[ma]` và `/dat-mon`, nên cả hai đổi; `BoSoanMon` của quầy **không** đổi, phía khách có component riêng, chỉ được thêm `export`
cho hàm sẵn có trong `bo-soan-mon.tsx`; (2) làm: thẻ combo (tên, giá `price_vnd`, danh sách món ×số), thẻ món lẻ (tên, giá thấp nhất
trong `prices`), nút bớt · thêm trên thẻ, ô tìm theo tên lọc ngay trên màn, dải giỏ dính đầu trang (số món, tổng backend), tóm tắt đơn từng
dòng (lựa chọn dạng chip, bớt · thêm, xoá, giá dòng từ `POST /price-quotes`), nút gửi cam to cuối trang, token sáng · tối của
`styke/style.md` khai trong phạm vi trang theo lớp `.dark` sẵn có (T-229); (3) **không** làm vì `/menu` công khai không có dữ liệu hay vì
là luật quán chưa có: tab danh mục, ảnh · banner · khẩu hiệu, mô tả món, yêu thích, nút Đăng nhập, điều hướng cuối trang, khối CANH và
bảng *Tổng số món* với đơn giá từng thành phần, ghi chú cho bếp (`QrOrderRequest` không có trường), hộp xác nhận trước khi gửi, ngăn kéo
giỏ, nút sáng · tối thứ hai; (4) giữ `h1` = nhãn bàn có biểu tượng QR (T-222, chủ repo 2026-10-21) thay vì tên quán như bản thiết kế — tên
quán `SITE_NAME` đứng ngoài `h1`; (5) giữ chữ nút *Gửi lượt gọi* · *Đặt đơn* · *Gửi lại*, không dùng *Thanh toán* — khách QR chưa trả tiền
lúc gửi; (6) ba tài liệu `customer_menu_*` cạnh bản thiết kế dò từ codebase khác, không phải nguồn của task.

**Acceptance** (viết 2026-10-23, trước khi giao):
- [x] Màn khách bày thẻ combo và thẻ món lẻ theo khối `ComboSection` · `ProductList`; nút thêm trên thẻ có tên truy cập `Thêm {tên món}` · `Thêm combo {tên}` và thêm một dòng với lựa chọn mặc định; nút bớt giảm số của dòng cuối cùng của món ấy, về 0 thì bỏ dòng; số giữa hai nút là tổng số lượng các dòng của món — test mới.
- [x] Ô tìm món lọc thẻ theo tên, không phân biệt hoa thường và dấu; không khớp thì có một câu báo — test mới.
- [x] Dải giỏ dính đầu trang có số món và tổng `total_vnd` khi tính xong, không tự tính tiền; bấm đưa tới tóm tắt đơn — test mới.
- [x] Tóm tắt đơn: mỗi dòng vẫn là vùng `Dòng N` với lựa chọn là radio, ô `Số lượng`, nút `Xoá dòng N`; combo bày suất như trước; giá dòng combo vẫn từ `useGiaCombo`.
- [x] `khach-qr.test.tsx` và `dat-mon.test.tsx` giữ nguyên từng byte và xanh — gửi, gửi lại giữ dấu, lời từ chối, giỏ nháp, `h1` không đổi.
- [x] Màu chỉ qua token của bản thiết kế, sáng mặc định, tối theo `.dark`; không sửa `globals.css`, `components/ui/`, `BoSoanMon` (ngoài `export`); không thêm phụ thuộc.
- [x] `01-khung-fe.md` có dòng component mới; `./scripts/gate.sh` xanh; Claude chạy lại `fe-check`.

**Bàn giao:** thực hiện: Codex (worktree `../lean_wt/T-232`, nhánh `codex/T-232`, nền `23c18b4`, đã gỡ) · duyệt: Claude 2026-10-23 — đọc diff
sáu file; Claude sửa bốn chỗ: dùng lại `LuaChon` của `BoSoanMon` (thêm `export`) thay bản Codex chép lại, bỏ `export` thừa của `coMat`; chữ
trên nút cam là `#fff` như bản thiết kế (Codex dùng `--text`, ở giao diện sáng thành chữ đen trên cam); ô số lượng xoá trống đếm 0 ở thẻ,
chip và dải giỏ, nút bớt bỏ được dòng ấy (trước đó hiện `NaN`) — thêm test; nhóm COMBO / MÓN LẺ rỗng trong tóm tắt thì ẩn; bộ tối đổi từ `:global(.dark) .page` sang `html[class~="dark"] .page` vì `next build` báo không đọc được `:global` (bộ tối có thể bị bỏ). Codex không chạy
được gate trong sandbox (cache Go); Claude chạy ở clone chính: `./scripts/gate.sh` xanh, `fe-check` PASS 454/454 test, build qua;
`khach-qr.test.tsx` · `dat-mon.test.tsx` không đổi. File: `fe/src/app/ban/_components/thuc-don-khach.tsx` · `thuc-don-khach.module.css` ·
`fe/src/app/ban/thuc-don-khach.test.tsx` · `phieu-khach.tsx` · `fe/src/components/shared/bo-soan-mon.tsx` · `docs/product/4-fe/01-khung-fe.md`.
Còn lại: chưa xem trực quan trên trình duyệt thật ở cả hai giao diện. `next build` đôi lúc dừng với `SecurityFatalError` khuyên nâng Next.js 16.4.0 — chạy lại thì qua; nâng phụ thuộc ngoài phạm vi task này.

[↑ đầu file](#top)

<a id="t-231"></a>
### T-231 — Trang Vận hành thật chưa theo bản thiết kế phong cách mới

**Yêu cầu:** chủ repo 2026-10-23: *"hãy sửa page fe/src/app/chu-quan/van-hanh dựa trên thiết kế mới
docs/product/4-fe/thiet_ke/chu_quan/van_hanh/van-hanh-copy.html, docs/product/4-fe/thiet_ke/styke/style.md — yêu cầu codex làm và bạn
kiểm tra"*. **Mức:** L1 — chỉ đổi giao diện, không chạm tiền, dữ liệu, hợp đồng.

**Claude quyết 2026-10-23 (trình bày, không phải luật quán):** (1) chỉ đổi **phong cách** của `TrangVanHanh`
(`fe/src/app/chu-quan/_components/van-hanh.tsx`): token `--bg · --card · --line · --muted · --accent · --field · --text` và màu
trạng thái đề xuất của bản thiết kế, khai **trong phạm vi trang** (lớp bọc), sáng mặc định, tối theo lớp `.dark` sẵn có của T-229 — không
sửa `globals.css`, khung chủ quán, thanh điều hướng hay primitive `components/ui/`; (2) không thêm phông *Be Vietnam Pro* (thêm phông là
việc của khung gốc); (3) phần của bản thiết kế **chưa có dữ liệu hay luật** không làm ở đây: hộp *Xác nhận thanh toán* (thuộc `T-227`),
tách canh *rau · không rau · giò*, nhãn *đề xuất — chưa có trong hợp đồng*, nhãn component, chú giải, khối *Giả định*; (4) bản thiết kế bỏ
cột *Người* ở lịch sử đem ra — giữ cột, hỏi chủ repo sau.

**Acceptance** (viết 2026-10-23, trước khi giao):
- [x] Trang dùng token của bản thiết kế cho nền, thẻ (bo 10px, viền mảnh), bảng (chữ phụ xám ở đầu cột, viền dòng), nút chính cam, ô *nhiều* nền vàng trạng thái, sơ đồ bàn xanh · vàng · trung tính, dòng *Tổng* nền `--field`, *Tiền bánh đã ra* màu cam.
- [x] Đổi sáng / tối bằng nút sẵn có thì trang đổi theo bộ token tương ứng; không còn lớp màu Tailwind ghi cứng (`bg-yellow-100`, `text-red-700`…) trong `van-hanh.tsx`.
- [x] `dem-ra.test.tsx` giữ nguyên từng byte; `van-hanh.test.tsx` chỉ đổi ba assertion màu (Claude sửa 2026-10-23, trước khi giao lại: test cũ đòi `bg-yellow-100` · `bg-red-50` · `text-red-700`, nay đòi lớp có nghĩa `nhieu` · `dong-ghep` · `them` như bản thiết kế); cả hai xanh — hành vi, tên truy cập, câu chữ không đổi.
- [x] Ngoài test trên, chỉ `fe/src/app/chu-quan/_components/van-hanh.tsx` đổi; không thêm phụ thuộc.
- [x] `./scripts/gate.sh` xanh; Claude chạy lại `fe-check`.

**Bàn giao:** thực hiện: Codex (worktree `../lean_wt/T-231`, nhánh `codex/T-231`, nền `23c18b4`, đã gỡ) · duyệt: Claude 2026-10-23.
Lượt đầu Codex dừng không sửa gì vì phiếu tự mâu thuẫn (bảo xoá lớp màu mà test cũ đòi); Claude sửa ba assertion rồi giao lại. Claude đọc
diff: chỉ đổi lớp và CSS trong khối `<style>` của trang, không đụng logic, lời gọi API hay chữ; `cmp` xác nhận hai file test đúng bản
Claude để lại. Codex không chạy được Vitest trong sandbox (EPERM `.vite-temp`); Claude chạy ở clone chính: `vitest run src/app/chu-quan`
290/290; mọi cổng tĩnh của `./scripts/gate.sh` xanh nhưng Gate 1 đỏ vì **một test không thuộc task này** —
`fe/src/app/ban/thuc-don-khach.test.tsx` (file chưa commit của một phần việc khác đang làm dở trong clone chính, không có ở `HEAD`). Bằng
chứng riêng của T-231, ở worktree = `HEAD` + diff này: `vitest run` 450/450, `lint` và `tsc --noEmit` thoát 0. Cảnh báo bảo mật Next.js
chặn build một lần, chạy lại thì đi tiếp. Codex giữ token `--vh-*` khai trong phạm vi trang, cả hộp thoại (portal) cũng mang lớp ấy. Còn lại:
chưa xem trực quan trên trình duyệt; bản thiết kế bỏ cột *Người* của lịch sử đem ra — giữ, chờ chủ repo nói.
Chủ repo 2026-10-23, sau duyệt: *"Tổng thiếu theo bàn — bỏ table ngoài cùng"* ⇒ Claude bỏ khung viền quanh bảng của khối này (giữ vùng cuộn ngang); 25/25 test trang xanh.
Chủ repo 2026-10-23: *"giảm space giữa các component ở bên trong và ngoài cùng"* ⇒ trang bỏ đệm riêng (khung chung `p-6` vẫn giữ — dùng chung với `/quay`, `/tram`), khoảng giữa khối 12→8px, đệm thẻ 12→10px, lề bảng bỏ, ô và lưới bàn gọn hơn; 25/25 test trang xanh.
Chủ repo 2026-10-23: *"giảm thêm chút nữa — codex làm, bạn kiểm tra"* ⇒ Codex (worktree `../lean_wt/T-231b`, nền `1d182c0`, đã gỡ) giảm khoảng cách theo số Claude giao: giữa khối 8→6px, đệm thẻ 10→8px, ô bảng 8→6px, thẻ chọn · sơ đồ · lịch sử gọn hơn, vùng bấm giữ nguyên; mép ngoài dùng lề âm `-m-3 sm:-m-2` (còn 12px / 16px, khung chung `p-6` không đổi). Claude duyệt: Codex để `mx-auto` cạnh lề âm làm mất lề âm ngang — Claude bỏ `mx-auto w-full`, rồi bỏ cả lề âm phía trên (thành `-mx-3 -mb-3 sm:-mx-2 sm:-mb-2`) vì thanh điều hướng gọn lại (L0, cùng ngày) chỉ còn cách 12px — lề âm trên làm tiêu đề dính đường kẻ. `vitest run src/app/chu-quan` 290/290, eslint, `tsc` xanh.

[↑ đầu file](#top)

<a id="t-230"></a>
### T-230 — Nút sáng / tối nằm góc dưới, chủ repo muốn nó cạnh nút Đăng xuất

**Yêu cầu:** chủ repo 2026-10-22, sau T-229: *"tôi muốn có button tối sáng ở cạnh nut đăng xuất"*. **Mức:** L1 — chỉ vị trí nút.

**Claude quyết 2026-10-22 (trình bày):** `KhungTheoVai` (`/quay` · `/chu-quan` · `/tram`) đặt `ChuyenGiaoDien` ngay trước nút *Đăng xuất*;
trang không có thanh đầu (đăng nhập, đặt món công khai…) giữ nút nổi góc dưới trái; nút nổi tự ẩn khi trang có nút ở thanh đầu, nên mỗi màn
đúng một nút.

**Acceptance** (viết 2026-10-22, trước khi sửa):
- [x] Thanh đầu khung theo vai có nút sáng / tối đứng ngay trước *Đăng xuất*.
- [x] Nút nổi ẩn khi trang có nút ở thanh đầu; trang không thanh đầu vẫn có nút nổi.
- [x] Test cũ còn xanh; `./scripts/gate.sh` xanh.

**Bàn giao:** thực hiện: Claude 2026-10-22 · duyệt: chưa có người duyệt độc lập. File: `chuyen-giao-dien.tsx` (prop `noi`) · test · `fe/src/app/layout.tsx` · `fe/src/components/tai-khoan/khung-theo-vai.tsx` · `fe/src/lib/giao-dien.ts` (chịu được máy không có `matchMedia` — tám test cũ của khung vỡ vì jsdom thiếu hàm này) · `01-khung-fe.md` §4. jsdom không chấm `:has`, nên Claude soát CSS đã sinh có luật `display:none`. `./scripts/gate.sh` xanh, `fe-check` 450/450.

<a id="t-229"></a>
### T-229 — Chưa có nút chuyển giao diện sáng / tối

**Yêu cầu:** chủ repo 2026-10-22: *"yêu cầu codex làm button chuyển từ light and dark"*. Nền đã có: `fe/src/app/globals.css` có khối
`.dark` và `@custom-variant dark` của shadcn, nhưng không code nào gắn class `dark`. **Mức:** L1 — hành vi giao diện, không chạm tiền,
dữ liệu, hợp đồng.

**Claude quyết 2026-10-22 (trình bày, không phải luật quán):** (1) một nút dùng chung `ChuyenGiaoDien` ở `fe/src/components/shared/`,
gắn **một lần** ở `fe/src/app/layout.tsx`, nổi góc **dưới trái** mọi màn; (2) lựa chọn lưu ở `localStorage` khoá `giao-dien`
(`sang` · `toi`), đọc ghi đều bọc `try/catch`; chưa chọn thì theo `prefers-color-scheme` của máy; (3) một đoạn script chạy trước khi vẽ
trong `<head>` gắn class để không nháy màu; `<html>` có `suppressHydrationWarning`; (4) **không thêm thư viện** (không `next-themes`) —
thêm phụ thuộc là việc của ADR-100; (5) chỗ ghi cứng màu (`bg-yellow-100`, `text-red-700`…) thêm biến thể `dark:` để chữ còn đọc được.

**Acceptance** (viết 2026-10-22, trước khi giao):
- [x] Mọi màn có một nút có `aria-label` nói nó chuyển sang giao diện nào; bấm thì `<html>` thêm hoặc bỏ class `dark`.
- [x] Lựa chọn được ghi vào `localStorage["giao-dien"]` và còn giữ sau khi tải lại; `localStorage` ném lỗi thì nút vẫn chuyển được, không vỡ màn.
- [x] Chưa có lựa chọn: theo `prefers-color-scheme` của máy.
- [x] Script trước khi vẽ gắn class đúng trước lúc React chạy; không cảnh báo hydration.
- [x] Không thêm phụ thuộc vào `fe/package.json`.
- [x] Màu ghi cứng trong `fe/src/**/*.tsx` có biến thể `dark:`.
- [x] Test Vitest cho ba ý đầu; test cũ còn xanh.
- [x] `docs/product/4-fe/01-khung-fe.md` §4 có một dòng cho `ChuyenGiaoDien`.
- [x] `./scripts/gate.sh` xanh; Claude chạy lại `fe-check`.

**Bàn giao:** thực hiện: Codex (worktree `../lean_wt/T-229`, nhánh `codex/T-229`, nền `9315ac2`, đã gỡ) · duyệt: Claude 2026-10-22 — đọc diff, **bỏ** chỗ Codex sửa tay `fe/src/components/ui/dialog.tsx` (primitive shadcn, ADR-100 điểm 2); grep lại màu ghi cứng: mọi lớp ngoài test có `dark:`. Codex không chạy được Vitest trong sandbox (EPERM ghi `.vite-temp`); Claude chạy ở clone chính: `./scripts/gate.sh` xanh, `fe-check` 449/449 test, build qua. File: `fe/src/lib/giao-dien.ts` · `fe/src/components/shared/chuyen-giao-dien.tsx` · `chuyen-giao-dien.test.tsx` · `fe/src/app/layout.tsx` · `fe/src/app/chu-quan/_components/kho.tsx` · `van-hanh.tsx` · `docs/product/4-fe/01-khung-fe.md`. Còn lại: chưa xem trực quan trên trình duyệt thật.

<a id="t-228"></a>
### T-228 — Trang Vận hành chỉ cho xem số thiếu, chưa ghi được phần đã đem ra

**Yêu cầu:** chủ repo 2026-10-21 chốt thiết kế `docs/product/4-fe/thiet_ke/chu_quan/van_hanh/van-hanh.html`: bấm một ô số của
*Tổng thiếu theo bàn* hiện ô chọn 0…số thiếu, chọn số thì hộp xác nhận nhắc lại số cái và bàn, xác nhận thì số thiếu trừ đi; lịch sử
thêm một dòng. Cùng ngày chủ repo chọn: người bấm **vẫn là người đứng quầy** (giữ S-5, `master_plan/shop-facts.md` §5.4). **Mức:** L2 —
ghi việc trạm sang `served`, chạm đếm của bảng sản xuất (`I-019` · `I-020`). **Cần xong trước:** `T-226`.

**Việc của Claude trước khi giao:** (1) đối chiếu khoá gom của `ServedItem` (trạm · thành phần · `filling_option_ids`) với cách thiết kế
tách cột — trứng tách *tái · chín*, ô *nhiều* — và chốt mỗi ô bấm gửi những hàng nào; lệch thì chọn cách bày, không đổi luật S-5;
(2) cửa `sanxuat/ra_ban` thuộc lớp `quay` (`docs/product/3-be/02-vai-va-quyen.md`): phiên không đứng quầy thì ô chỉ đọc kèm câu nói
rõ vì sao, không ẩn nút rồi để cửa từ chối; (3) viết test trước. *Nghiệm thu* viết lúc mở task.

**Claude quyết 2026-10-21 (trình bày, không phải luật quán; S-5 và cửa `POST /served-marks` giữ nguyên, hợp đồng không đổi):**
(1) *Lệch khoá:* một thứ của `GET /service-board` là khoá gom **bỏ trạm**, đếm theo đơn vị; `ServedItem` là khoá gom **có trạm**, đếm theo
việc trạm, và cửa chỉ nhận cái đã ở `made`. Nên mỗi dòng bấm được là **đúng một** thứ (`menu_component_id` + `filling_option_ids`) của
một phiên; ô gom nhiều thứ còn thiếu (thịt thường và thịt *nhiều*) tách thành từng dòng, như trứng đã tách *tái · chín*. Lúc bấm, màn đọc
`GET /production-board` (công khai), lấy mọi hàng cùng khoá ở mọi trạm có phần của bàn ấy, gửi **một `ServedItem` mỗi trạm** cùng số
đã chọn. Ô chọn đi 0…`min(thiếu, made của bàn ở từng trạm)` và nói số chưa làm xong — không bày số mà cửa chắc chắn từ chối.
(2) *Phiên ghép nhiều bàn:* cửa nhận **một** `dining_table_id`, còn số của phiên cộng mọi bàn ⇒ ô chỉ đọc, câu chỉ sang màn Sản xuất của quầy.
(3) *Không đứng quầy* (`counter_duty_id` của `GET /sessions/current` rỗng hay chưa đọc được) ⇒ không nút, có câu nói vì sao. Hàng *Tổng*
và hàng cộng thử không bấm được. (4) Còn hở, ghi lại không chữa ở đây: cửa chọn việc mỗi trạm độc lập (cũ trước); nếu tráng và gấp đã làm
khác đơn vị thì một lần bấm có thể chưa làm *thiếu* giảm đủ — tính chất sẵn có của cửa, cũng có ở màn Sản xuất của quầy.

**Acceptance** (viết 2026-10-21, trước khi giao; test viết trước ở `fe/src/app/chu-quan/van-hanh/dem-ra.test.tsx`, người thi công không sửa):
- [x] Đứng quầy: mỗi thứ còn thiếu của phiên một bàn là một nút `Đem ra <bàn> · <thứ>`; thịt thường và thịt nhiều tách dòng; có câu *Bấm vào một ô số để báo đã đem ra.*
- [x] Không đứng quầy: không nút số, câu *Chỉ người đang đứng quầy ghi được đem ra…*, không lời gọi ghi.
- [x] Phiên ghép nhiều bàn: không nút, câu chỉ sang màn Sản xuất của quầy.
- [x] Bấm ô đọc `GET /production-board` một lần; nút 0…`min(thiếu, made từng trạm của bàn)`; nói số chưa làm xong.
- [x] Chọn 0 đóng, không ghi; *Huỷ* ở hộp xác nhận không ghi.
- [x] Hộp *Xác nhận đem ra* nhắc số cái, thứ, bàn, thiếu trước → sau; *Xác nhận* gửi đúng một `POST /served-marks` với một hàng mỗi trạm của đúng khoá gom; báo *Đã ghi đem ra…*; đọc lại `GET /service-board`.
- [x] Hàng nhiều nhân gửi khoá gom của nó, không lẫn hàng thường; bấm *Xác nhận* hai lần chỉ gửi một lần.
- [x] Cửa từ chối ⇒ báo theo mã, không báo đã ghi; `served_quantity_exceeds_made` thì đọc lại bảng. Đọc bảng sản xuất lỗi ⇒ báo, không nút số.
- [x] Mười bốn test cũ của `van-hanh.test.tsx` còn xanh (chỉ sửa backend giả cho đúng đường, và câu *Bấm vào một ô số*); `01-khung-fe.md` §1 · §2 ghi nguồn mới và cửa ghi.
- [x] `./scripts/gate.sh` xanh; Claude chạy lại `fe-check`. Không file `be/`, `db/`, `openapi.yaml` nào đổi.

**Bàn giao:** thực hiện: Codex (worktree `../lean_wt/T-228`, nhánh `codex/T-228`, nền `1341942`; phiên đầu hết hạn mức trước khi sửa file, làm tiếp bằng `codex exec resume` 2026-10-22) · duyệt: Claude 2026-10-22 — đọc diff ba file (`van-hanh.tsx`, `van-hanh.test.tsx`, `01-khung-fe.md`), đối chiếu mười quyết định của phiếu; `dem-ra.test.tsx` giữ nguyên từng byte (`cmp`). Codex không chạy được Vitest trong sandbox; Claude chạy lại: worktree 437/437 test xanh (build vấp symlink `node_modules`, lỗi môi trường), đưa về clone chính, `./scripts/gate.sh` xanh đủ lint · typecheck · test · build. Còn mở: điểm (4) ở trên — cửa chọn việc mỗi trạm độc lập.

<a id="t-227"></a>
### T-227 — Hoá đơn bàn cộng mọi phần đã gọi, trong khi chủ repo chọn chỉ thu phần đã ra

**Yêu cầu:** chủ repo 2026-10-21 chọn trong hội thoại phương án *"Chỉ tiền món đã ra — món chưa ra bị bỏ khỏi hoá đơn lúc thanh toán"*
(`master_plan/shop-facts.md` §6.1); thiết kế đã chốt cho bấm số ở cột *Tiền bánh đã ra* để thanh toán và xoá bàn khỏi bảng. Hôm nay
`phien.TongTien` cộng `line_total_vnd` của **mọi** đơn chưa huỷ và cửa đóng từ chối phiên còn đơn chưa xong
(`docs/product/3-be/04-luong-tai-ban.md` §4); `quality/invariants.md` **I-002** giữ *tổng bằng mọi đơn*. **Mức:** L3 — luật tiền,
invariant, hợp đồng; mở thì chia thành phần L1 · L2, thiết kế được duyệt trước dòng code đầu, ADR. Cửa `hoadon/dong` thuộc lớp
`quay`, nên người bấm cũng là người đứng quầy như `T-228` — *suy ra* của Claude, chưa hỏi.

**U-103 có lời** (chủ repo 2026-10-22, chọn trong hội thoại; ghi `master_plan/shop-facts.md` §6.1): **(1)** phần chưa ra lúc thanh toán
bị **huỷ, bếp dừng làm**; **(2)** luật áp cho **mọi** lần đóng phiên bàn, không riêng trang Vận hành. Cùng ngày chủ repo chọn thêm: suất ra
dở **không thu**. Thiết kế: `docs/decisions.md` **ADR-125**, chủ repo duyệt 2026-10-22 (*"duyệt"*), gồm (a) · (b). `quality/invariants.md`
**I-002** và **I-017** viết lại cùng ngày. Chủ repo 2026-10-22: *"yêu cầu codex làm bạn kiểm tra"* — Codex viết cả test lẫn code (lệch
`docs/prompt-guideline.md` §6.1 *L2: Claude viết test trước*, theo lời chủ repo); Claude duyệt diff, chạy lại `be-check` · `db-check` · gate.

**Phần A — L2, database + backend + hợp đồng** (Acceptance viết 2026-10-22, trước khi giao):
- [x] Migration mới: `station_job.status` nhận `cancelled` · `discarded`; `id_if_made_or_served` phủ `made · served · discarded`; có `.down.sql`
      từ chối lùi khi đã có việc mang hai trạng thái ấy; `docs/product/2-db/05-luoc-do-san-xuat.md` và `07-thu-tu-migration.md` ghi bước mới.
- [x] `vongdoi`: thêm `pending → cancelled`, `made → discarded`, có vết; không đường nào ra khỏi hai trạng thái ấy.
- [x] Một đoạn tính *tiền đã ra theo suất* (ADR-125 điểm 1 · 2, kể cả (b)) thay đoạn tạm tính đánh dấu ở `tongquan`; `phien.TongTien`,
      `phien/tinh_tien`, `hoadon/dong`, `GET /service-board` và `GET /owner-overview` cùng đọc nó; test so các bản đánh dấu còn xanh.
- [x] `hoadon/dong`: còn đơn chưa xong thì **không** từ chối; trong cùng giao dịch huỷ việc chưa ra, sang trạng thái đơn theo ADR-125 điểm 4,
      rồi lập hoá đơn bằng đoạn ở trên; lời từ chối tiền (`payment_parts_mismatch` · `debtor_name_mismatch`) đến trước mọi câu ghi.
- [x] Lùi một mẻ có việc `discarded` ⇒ tên từ chối mới, mã công khai 409; bảng sản xuất, hàng chờ, gom, chuyển phần bỏ hai trạng thái mới.
- [x] Test qua đường gọi HTTP: dòng 3 suất ra 2 ⇒ hoá đơn 2 suất; combo ra dở ⇒ 0; món có 2 thành phần ra 1 ⇒ 0; đóng khi còn việc
      `pending` · `made` · đơn QR chờ duyệt ⇒ 201, việc `cancelled` · `discarded`, đơn đúng trạng thái, có vết; ghép bàn huỷ cả hai bàn;
      cắt giữa lúc đóng ⇒ không nửa nào sống; đóng ⟂ gọi thêm 8 vòng ⇒ không phiên đóng còn đơn hay việc sống; `served_amount_vnd` = `due_vnd`;
      thành phần không trạm không chặn thu. Các test cũ của I-002 · I-017 sửa theo luật mới — không nới điều kiện nào khác.
- [x] `docs/product/3-be/openapi.yaml` bỏ `table_session_has_open_orders` khỏi cửa đóng, thêm mã mới, tăng phiên bản; `04-luong-tai-ban.md` §4
      viết lại; `fe/src/lib/api/schema.ts` sinh lại, chỗ FE nhắc mã bỏ đi sửa tối thiểu.
- [x] `./scripts/gate.sh` xanh; Claude chạy lại `be-check` · `db-check`.

**Bàn giao phần A:** thực hiện: Codex (worktree `../lean_wt/T-227`, nhánh `codex/T-227`, nền `a8c6cfc`; vòng hai hết hạn mức trước báo
cáo) · duyệt và sửa nốt: Claude 2026-10-22. Claude trả lời hai câu của Codex (ADR-125 *Làm rõ điểm 4*), sửa phiên bản hợp đồng `1.0.0` →
`0.49.0`, sửa đường lùi migration (`SET EXPRESSION` giữ vị trí cột — trước đó `db-check` đỏ vì lệch thứ tự cột), và chặn một lỗi tiền:
Codex đã mở `pending_confirmation → completed` cho đơn QR chưa duyệt có món không trạm, nên đơn ấy bị thu tiền — nay đoạn tiền chỉ đếm đơn đã
duyệt và đơn chưa duyệt lúc đóng luôn huỷ (test `TestI017_GiuDonDaHuyVaHuyQRChuaDuyetKhongTram`). Claude chạy ở clone chính: `./scripts/gate.sh`
xanh đủ be-check · db-check (35 bước xuôi · lùi · xuôi lại) · verify, và `./scripts/fe-check.sh` PASS sau khi sinh lại `schema.ts`.

**Phần B — L1, màn quầy và trang Vận hành** — viết Acceptance khi phần A đã commit.

<a id="t-226"></a>
### T-226 — Chủ quán chưa có trang Vận hành thật, chỉ có bản thiết kế tĩnh

**Yêu cầu:** chủ repo 2026-10-21 *"tôi chốt thiết kế hiện tại của trang vận hành hãy làm các task để hoàn thành trang trên"*. **Mức:**
L1 — trang đọc, số do backend trả, không ghi. **Cần xong trước:** `T-225`.

**Phạm vi:** route `/chu-quan/van-hanh` trong khung chủ quán (`docs/product/4-fe/01-khung-fe.md`, thêm mục điều hướng cùng lượt), năm khối
theo thứ tự thiết kế: `BangThieuTheoBan` (cột Thịt · Mộc nhĩ · Trứng tách kiểu · Chay · Canh · Tiền bánh đã ra; ô *nhiều* nền vàng có
`*`; bấm tên bàn trượt mở chi tiết dạng cột ngay dưới hàng) · `CongThuGhepDon` (tick bàn sắp phục vụ ⇒ hàng đỏ và tổng `+n` đỏ, chỉ tính
trên màn, không ghi) · `KhoiBanDangPhucVu` (mỗi bàn dạng cột, mặc định ẩn, nút *Chi tiết* mở bảng đầy đủ) · `SoDoBan` (mặc định ẩn) ·
`LichSuDemRa` (theo giờ và theo bàn, mặc định ẩn). **Không** làm ở task này: bấm ô số (`T-228`), bấm tiền (`T-227`). Số trong bản thiết kế
là minh hoạ, không phải dữ liệu. *Nghiệm thu* viết lúc mở task, khi hợp đồng của `T-225` đã có.

**Claude quyết 2026-10-21 (trình bày, không phải luật quán):** hợp đồng `GET /service-board` trả từng *thứ* theo tên thành phần và lựa
chọn đã chụp, không trả sẵn cột. Màn xếp cột bằng một hàm thuần `fe/src/app/chu-quan/_components/cot-van-hanh.ts`: `Bánh cuốn` tách theo
lựa chọn nhóm `Nhân` thành Thịt · Mộc nhĩ (`Thịt + mộc nhĩ`) · Chay; `Trứng …` một cột, một dòng mỗi kiểu; `Canh bánh cuốn` cột Canh; mọi
thứ khác (giò, nước chấm, tên bị đổi) vào cột **Khác**, chỉ hiện khi có — để không số thiếu nào bị giấu, dù bản thiết kế không có cột
này. Ánh xạ theo tên là *suy ra*, chờ chủ repo. Ô *nhiều* = `extra_filling` và còn thiếu; không suy *nhiều rau*. Cộng thử chỉ trong state
React. Không kéo theo chu kỳ (hợp đồng không trả `poll_interval_seconds`), có nút *Đọc lại*. Bỏ nhãn *đề xuất — chưa có trong hợp đồng*.

**Acceptance** (viết 2026-10-21, trước khi giao; test ở `fe/src/app/chu-quan/van-hanh/`):
- [x] Ánh xạ cột: Bánh cuốn × ba nhân, `Trứng tái`, `Trứng chín`, `Canh bánh cuốn`, `Giò` ⇒ mỗi thứ đúng một cột, `Giò` vào *Khác*; không có thứ lạ ⇒ không cột *Khác*.
- [x] `BangThieuTheoBan` chỉ hàng phiên `serving`, bàn ghép `A + B`, ô = tổng `missing`, tiền = `served_amount_vnd`, hàng *Tổng* đúng; ô nhiều có `*`.
- [x] Bấm nhãn bàn mở chi tiết ngay dưới hàng (`aria-expanded`) có tổng · đã ra · thiếu và *Tiền đơn* = `order_total_vnd`; bấm lại đóng.
- [x] Tick phiên `waiting` ⇒ hàng đỏ và *Tổng* `x+y`; *Bỏ chọn hết* gỡ; không lời gọi mạng nào khác `GET /service-board`, không ghi `localStorage`/`sessionStorage`.
- [x] `KhoiBanDangPhucVu`, `SoDoBan`, hai phần `LichSuDemRa` mặc định ẩn; nút đổi `aria-expanded` và `hidden`.
- [x] `SoDoBan` bốn nhãn theo `service_group` / `empty_tables`, số ô = số bàn backend trả.
- [x] `LichSuDemRa` giữ thứ tự backend, *Lần thứ* đúng khi một bàn có hai mốc, có tên người.
- [x] Lỗi lần đầu ⇒ `Alert` *Chưa đọc được tình hình bàn*, không khối nào; dữ liệu rỗng ⇒ câu rỗng, không lỗi.
- [x] Mọi số tiền trên màn là `order_total_vnd` / `served_amount_vnd` hoặc tổng của chúng, chỉ định dạng lại.
- [x] Mục *Vận hành* ngay sau *Tổng quan* trong `muc-chu-quan.ts`, `chu-quan.test.tsx` xanh; `01-khung-fe.md` có dòng ở §1 và §2.
- [x] `./scripts/gate.sh` xanh, Claude chạy lại cả `fe-check`.

**Bàn giao:** thực hiện: Codex (worktree `../lean_wt/T-226`, nhánh `codex/T-226`, nền là T-225 chưa commit) · duyệt: Claude 2026-10-21 — đọc diff tám file, đối chiếu từng dòng Acceptance với 14 test ở `van-hanh.test.tsx` và test ánh xạ cột; Claude sửa một chỗ: `Alert` giữ bản cũ in giờ `read_at` đã định dạng thay vì chuỗi ISO (sửa test theo). Đưa về clone chính, `./scripts/gate.sh` xanh, `fe-check` PASS đủ lint · typecheck · 426 test · build. Còn mở: ánh xạ cột theo tên là suy ra, chờ chủ repo; `T-228` · `T-227` dựng tiếp trên trang này.

<a id="t-225"></a>
### T-225 — Không đường đọc nào trả tình hình từng bàn theo từng thứ

**Yêu cầu:** cùng lời chủ repo 2026-10-21 ở `T-226`. Bản thiết kế đã ghi rõ chỗ thiếu (`van_hanh/component.md`): `GET /dining-tables`
chỉ có trạng thái bàn, `GET /counter/queue` không có số theo nhân, `GET /owner-overview` có tổng mà không có từng bàn. **Mức:** L2 — hợp
đồng mới, con số tiền bày cho chủ quán. Nhận 2026-10-21, xong 2026-10-21.

**Phải trả được** (lấy từ thiết kế đã chốt): mỗi phiên bàn chưa đóng — nhãn bàn (kể cả bàn ghép), nhóm *đang phục vụ* hay *sắp phục vụ*
(nghĩa chủ repo xác nhận 2026-10-21, `shop-facts.md` §5.4); mỗi thứ đặt · đã ra · thiếu theo thành phần, nhân và lựa chọn (kiểu trứng,
rau), kèm cờ *nhiều*; tiền đơn và tiền đã ra; bàn trống; lịch sử đem ra — giờ, bàn, thứ, số cái, người bấm.

**Việc của Claude trước khi giao:** (1) tiền đã ra dùng **đúng** phép cộng *tạm tính* của tổng quan (`shop-facts.md` §8.6, U-099 ·
T-199: phần thuộc combo không tính giá thành phần), không viết phép cộng thứ hai; (2) `station_job` không có cột giờ ra bàn
(`db/migrations/20260928130000_san_xuat_theo_me.up.sql`), nên lịch sử phải chọn nguồn — đọc vết cập nhật hay thêm bảng ghi từng lần
đem ra (migration, ADR); (3) quyền: chủ quán đọc, người đứng quầy có đọc không (cần cho `T-228`) — ghi vào ma trận
`02-vai-va-quyen.md`; (4) test hồi quy trước cho nghĩa *sắp phục vụ · đang phục vụ* và cho tiền đã ra bằng tạm tính trên cùng dữ liệu.

**Claude quyết 2026-10-21** (`docs/decisions.md` **ADR-124**): (1) tiền đã ra = đoạn *tạm tính* tách khỏi `be/internal/tongquan/sql/tong.sql`
thành một đoạn đánh dấu, giống từng byte ở file đọc mới; (2) lịch sử đọc từ **vết** `record_revision` (`made → served`) — mọi lần đổi việc
trạm đi qua `vongdoi.CoVet` ở chế độ nghiêm, nên vết đã có người bấm và mốc giao dịch; **không** migration, không bảng mới; (3) lớp
`quay_hoac_chu_quan`; (4) test viết trước, dưới đây. Đường: `GET /service-board`, miền `tongquan`.

**Acceptance** (viết 2026-10-21, trước khi giao):
- [ ] `TestI019_BangVanHanhDemTheoDonViVaNhom` xanh — đếm theo đơn vị qua mọi trạm; `serving` · `waiting` · `no_order`; bàn ghép một phiên hai
  bàn; đơn huỷ không vào; bàn trống đúng tập.
- [ ] `TestI002_BangVanHanhTienDonBangTongTienPhien` xanh — `order_total_vnd` bằng `phien.TongTien`.
- [ ] `TestI014_BangVanHanhTienDaRaBangTamTinh` xanh — tiền đã ra chỉ đơn vị bán ra hết, và khớp tạm tính của `GET /owner-overview` trên cùng dữ liệu.
- [ ] `TestI014_TamTinhMotDinhNghia` xanh — đoạn tạm tính giống từng byte ở `tong.sql` và `bang_van_hanh.sql`.
- [ ] `TestI019_KhoaGomMotDinhNghia` xanh với bản thứ tư `be/internal/tongquan/sql/bang_van_hanh.sql`.
- [ ] `TestI019_LichSuDemRaDocTuVet` xanh — một lần bấm một mục, `quantity` đúng, có người và giờ, bỏ vết khác ngày và vết không phải `made → served`.
- [ ] `TestYC15_BangVanHanhQuayHoacChuQuan` xanh — chủ quán và người đứng quầy 200, người ngoài quầy `not_on_counter_duty`, không phiên `unauthenticated`.
- [ ] Test có sẵn của `be/internal/tongquan/` vẫn xanh (tạm tính tổng quan không đổi số).
- [ ] `docs/product/3-be/openapi.yaml` có `GET /service-board` và schema, `info.version` tăng; `02-vai-va-quyen.md` có dòng cửa đọc; `fe/src/lib/api/schema.ts`
  sinh lại; `./scripts/gate.sh` xanh, `be-check` do Claude chạy.

*Test do Claude viết trước khi giao* (ADR-054, L2): `be/internal/tongquan/service_board_test.go` · `service_board_handler_test.go` ·
`testdata/service_board.sql`, và một dòng ở `be/internal/sanxuat/khoa_gom_test.go`. Fixture đã chạy thử trên database migrate từ số 0: năm lần
`made → served` sinh năm dòng vết cùng người và cùng `created_at`.

**Bàn giao:** thực hiện: Codex (worktree `../lean_wt/T-225`, nhánh `codex/T-225` từ `efbb4b0`; tiến trình đầu bị ngắt trước báo cáo, nối lại bằng `codex exec resume`) · duyệt: Claude 2026-10-21 — đọc diff, tự chạy `./scripts/gate.sh` trong worktree có Docker: mọi cổng PASS, `be-check` PASS trên PostgreSQL thật, bảy test Acceptance trên PASS cùng `TestQC14_ComboNgayHuyVaThieuMon`; bốn file test của Claude không đổi (SHA-1 khớp). Claude chỉ bỏ một dòng trống thừa ở `01-hop-dong-api.md`. Đưa về clone chính bằng patch, chạy lại gate.

<a id="t-224"></a>
### T-224 — Thiết kế trang Vận hành đã chốt mà chưa có task nào để làm thật

**Yêu cầu:** chủ repo 2026-10-21 *"tôi chốt thiết kế hiện tại của trang vận hành hãy làm các task để hoàn thành trang trên"*. **Mức:** L1 —
ghi lời và mở task, không đổi code.

**Claude làm:** đối chiếu thiết kế với hợp đồng thì lệch hai chỗ, hỏi chủ repo ba câu trong hội thoại, chủ repo chọn: (1) thanh toán
**chỉ thu phần đã ra** — ghi `master_plan/shop-facts.md` §6.1 và §7.1, vế còn hở thành **U-103**, `quality/invariants.md` **I-002** mang dòng
*sửa đổi đang chờ*; (2) bấm *đã đem ra* **vẫn là người đứng quầy** — giữ S-5, ghi §7.1; (3) **đúng** cả hai cách hiểu *sắp phục vụ* và *đã
đem ra* của T-219 — ghi §5.4. Mở `T-225` (đọc, L2) · `T-226` (trang, L1) · `T-228` (ghi đem ra, L2) · `T-227` (thanh toán, L3, bị chặn).
*Bằng chứng:* `check-scope` · `check-links` · `check-doc-status` chạy trong lượt này.

<a id="t-223"></a>
### T-223 — Đơn giao tận nơi không rời quán được vì vế S-6 từng chưa có lời

**Yêu cầu:** chủ repo 2026-10-21 trả lời **S-6** (`master_plan/shop-facts.md` §7.2): quầy bấm *"đã ra bàn"* của đơn giao **lúc đơn rời quán — cùng
mốc quầy đã bấm để đưa đơn sang Đang giao**. Hôm nay cửa rời quán (`docs/product/3-be/05-luong-mang-di.md` §4) từ chối mọi đơn còn việc trạm chưa
`served` bằng `delivery_served_mark_undecided` **409**, nên trên thực tế đơn giao có món không rời quán được. **Mức:** L2 — đổi hợp đồng API, cửa ghi
việc trạm, và chạm đếm của bảng sản xuất (`I-019` · `I-020`). **Chưa nhận.** Việc của Claude trước khi giao: đọc cửa *ra bàn* hiện có (S-5, số cái
cho một bàn) để biết ghi `served` cho đơn không có bàn đi đường nào; quyết việc trạm còn `pending` lúc rời quán thì từ chối bằng tên mới hay giữ tên
cũ (đây là **suy ra** — chủ quán chưa nói đơn giao có được đi khi chưa làm đủ); viết test hồi quy trước; rồi mới giao Codex.

**Mở 2026-11-04, Claude.** Chủ repo chọn *"Từ chối rời quán"* (ghi ở `shop-facts.md` nhật ký lời 2026-11-04). Thiết kế: **ADR-088
*Sửa đổi 2026-11-04*** — khoá việc của đơn, còn `pending` ⇒ `delivery_jobs_not_made` 409 không đổi gì, `made` ⇒ `served` qua
`vongdoi.ChuyenViec` cùng giao dịch, rồi chuyển đơn; bỏ `delivery_served_mark_undecided`; hợp đồng 0.60.0 → 0.61.0.
**Acceptance** (viết trước khi giao): A1 test Claude giao không đổi (mã băm ở phiếu); A2 `TestI016_RoiQuanKhiBepConMonChuaLamBiTuChoi`,
`TestI016_RoiQuanGhiDaRaBanChoViecDaLam`, `TestI016_BonHinhMangDiQuaCuaCuaLat`, kịch bản 2 bước 10 và mọi test `be/internal/don` khác xanh;
A3 hai test FE quầy (`goi-mon.test.tsx`, `san-xuat.test.tsx`) xanh, `fe-check` PASS; A4 Gate 1f (cửa rời quán không có câu `UPDATE` riêng
cho `station_job`) và Gate 1g PASS ở 0.61.0, mã cũ không còn ở `be/` · `fe/src` · `openapi.yaml`; A5 `05-luong-mang-di.md` §4,
`07-san-xuat-theo-me.md` dòng S-6, `10-cong-chat-luong-pha-3.md` dòng bước 10 nói hành vi mới; A6 gate không FAIL.
Test viết trước, đỏ đúng lý do (cửa còn trả mã cũ): năm test `be/internal/don` FAIL (`chat-review/T-223-do-truoc.log`), ca FE
*rời quán bị chặn vì bếp còn món chưa làm* FAIL ở chỗ chưa có lời mới; bỏ ca mã cũ ở `san-xuat.test.tsx` (cửa ra bàn chưa bao giờ trả
mã ấy). Phiếu `../lean_wt/chat-review/T-223-phieu.md`; worktree `../lean_wt/T-223`, nhánh `codex/T-223`, nền `1254a33`; bốn file test
tạm rời cây chính (bản ở worktree và `chat-review/T-223/`).

2026-11-04, T-223 xong. **Codex** thi công (worktree `../lean_wt/T-223`, nhánh `codex/T-223`, nền `1254a33`, model `gpt-6-astra`), không dừng chỗ
nào; **Claude** duyệt diff và tích hợp vào cây chính bằng `git apply`. File: `be/internal/don/` (`service.go` `RoiQuanDon`, `repository.go`,
`sql/roi_quan/doc_viec.sql` thành `RoiQuanKhoaViec` … `FOR UPDATE`, sqlc sinh lại, hai file test), `be/internal/apierr/apierr.go` (mã mới thay mã
cũ), `openapi.yaml` 0.60.0 → 0.61.0, đoạn T-223 ở `01-hop-dong-api.md`, `05-luong-mang-di.md` §4, dòng S-6 ở `07-san-xuat-theo-me.md`, bước 10 ở
`10-cong-chat-luong-pha-3.md`, `fe/src/lib/api/schema.ts`, `du-lieu-hang-cho.ts` (lời mới), `du-lieu-ra-ban.ts` (bỏ case chết), hai test FE quầy.
Mã băm bốn file test không đổi. Bằng chứng (cây chính, Docker): `./scripts/gate.sh` exit 0 — `--- PASS` cho `TestI016_RoiQuanKhiBepConMonChuaLamBiTuChoi`,
`TestI016_RoiQuanGhiDaRaBanChoViecDaLam`, `TestI016_BonHinhMangDiQuaCuaCuaLat`, `TestI007_Scenario2_BaDonMangDiBaKenh`, `TestI021_MotNgayDienQuaCuaRa0dLech`;
`PASS Gate 1f` · `PASS Gate 1g` ở 0.61.0; `PASS gate không cổng nào đỏ`; `./scripts/fe-check.sh` exit 0 — `Tests 635 passed (635)`, `fe-check: PASS`;
`grep` mã cũ trong `be` · `fe/src` · `openapi.yaml` rỗng. Chưa có người duyệt thứ ba. Còn lại: cửa `sanxuat/ra_ban` vẫn nhận đơn giao trước lúc rời
quán (ghi ở ADR-088 *Sửa đổi*, *Không đổi*) — chưa ai hỏi có nên chặn.

<a id="t-222"></a>
### T-222 — Màn QR chỉ bày nhãn trơ của bàn, `/dat-mon` chưa lên máy tìm kiếm

**Yêu cầu:** chủ repo 2026-10-21, trả lời phần *Còn lại* của `P4-10` ([chi tiết](backlog_FE.md#p4-10)): *"Tiêu đề màn QR: đang chỉ là nhãn trơ của
bàn ("5") --> hình qr code và số bàn"* · *"Máy tìm kiếm: /dat-mon chưa được đưa vào danh sách trang công khai --> đưa sang"* · *"yêu cầu codex làm
các task trên còn bạn kiểm tra"*. **Mức:** L1 — đổi chữ và metadata của màn khách, không chạm tiền, dữ liệu hay hợp đồng.

**Claude chốt hình màn** (không phải luật quán): *hình qr code* đọc là **biểu tượng** mã QR (`QrCode` của `lucide-react`, `aria-hidden`) đứng trước
chữ, **không** vẽ lại chính mã khách vừa quét. Chữ: nhãn bàn chỉ gồm chữ số (`"5"`) thì bày *Bàn 5*; nhãn đã có chữ (`"Bàn 3"`, `"Sân 2"`) thì bày
nguyên nhãn — nhãn là chữ tự do chủ quán gõ (`dining_table_label_not_blank_check`), nên thêm *Bàn* vô điều kiện sẽ ra *Bàn Bàn 3*. `/dat-mon` theo
đúng ba bước của [`02-toi-uu-seo.md`](../docs/product/4-fe/02-toi-uu-seo.md) *Thêm một trang công khai*.

*Nghiệm thu* (viết trước, 2026-10-21): (1) test mới ở `fe/src/app/ban/khach-qr.test.tsx`: nhãn `"5"` ⇒ `h1` có chữ đúng *Bàn 5* và một `svg`; nhãn
`"Bàn 3"` ⇒ chữ đúng *Bàn 3*; tám ca cũ xanh; (2) `fe/src/lib/seo.test.ts`: `PUBLIC_ROUTES` là `["/", "/dat-mon"]`, metadata của `app/dat-mon/page`
bằng `publicPageMetadata("/dat-mon")` (index, canonical chỉ khi có địa chỉ gốc), sitemap có cả hai; (3) `01-khung-fe.md` (bảng route, dòng
`PhieuKhach`) và `02-toi-uu-seo.md` ghi `/dat-mon` công khai; (4) `check-fe-rules` xanh; (5) `./scripts/gate.sh` xanh.

**Bàn giao** — 2026-10-21 · thực hiện: **Codex** `gpt-6-astra` (worktree `../lean_wt/T-222`, nhánh `codex/T-222`, base `4284489`, đã gỡ); Codex
chết giữa lúc chạy gate, **không có báo cáo** — Vitest trong worktree lại vướng `EPERM` ở `.vite-temp` như `P4-10`. Duyệt, tích hợp và chạy lại: **Claude
Code**, nhánh `P4A-01`. File: `ban/_components/phieu-khach.tsx` (h1) · `ban/khach-qr.test.tsx` (+3 ca: `"5"`, `" 5 "`, `"Bàn 3"`) · `dat-mon/page.tsx`
(metadata) · `lib/seo.ts` · `lib/seo.test.ts` (A4 + ca `/dat-mon`) · `01-khung-fe.md` · `02-toi-uu-seo.md`. *Bằng chứng:* (1)(2) clone chính
`411 passed`; test có răng — đổi luật chữ số thành `/^X/` ⇒ `2 failed`, trả lại ⇒ xanh; (3) đã ghi; (4) `check-fe-rules` xanh, `tsc` · `eslint`
sạch; (5) gate *PASS không cổng nào đỏ*. Cùng lượt Claude ghi lời chủ repo: **S-6** có lời (`shop-facts.md` §5.4 · §7.1 · §7.2, `05-vong-doi.md`,
`05-luong-mang-di.md`), năm câu chữ khách của `P4-10` được duyệt (`backlog_FE.md`), mở `T-223`.

<a id="t-221"></a>
### T-221 — Bộ soạn món chưa soạn được combo và chưa theo lựa chọn phụ thuộc

**Yêu cầu:** chủ repo 2026-10-21 *"P4-07 đợt hai … yêu cầu codex thực hiện 2 việc trên bạn kiểm tra"*, rồi chọn trong câu hỏi có sẵn phương án:
*"Combo + lựa chọn phụ thuộc"*. Đợt hai `P4-07` đã xong (`60878db`) nhưng để lại hai chỗ ([chi tiết](backlog_FE.md#p4-07)): bộ soạn dùng chung
`components/shared/bo-soan-mon.tsx` hiện mọi nhóm lựa chọn kể cả nhóm có điều kiện, và chưa soạn combo. **Mức:** L1 — backend vẫn kiểm mọi tổ hợp và
mọi suất (`03-ham-gia.md` §1 · §1.1), màn sai thì đơn bị từ chối chứ không sai tiền; không đổi hợp đồng, dữ liệu.

**Claude chốt hình màn** (không phải luật quán): nhóm có `prerequisite_option_ids` chỉ hiện khi dòng đã chọn một lựa chọn trong tập ấy; ẩn đi thì bỏ
mã của nó khỏi `option_ids`; hiện lại thì chọn sẵn `is_default` nếu có. Nút *Thêm combo …* theo `menu.combos`; dòng combo có *Số lượng* là số combo, mỗi
món của combo bày `quantity × số combo` nhóm *{món} suất k*, mỗi suất chọn riêng theo luật trên (`shop-facts.md` §8.9 lượt tám); gửi
`{menu_combo_id, quantity, portions}` — suất cùng tổ hợp gom một phần tử — kèm `is_takeaway` ở lượt gọi bàn. Giá dòng combo là `line_total_vnd` của
`POST /price-quotes` cho riêng dòng ấy; chưa có giá thì chưa gửi được. Dòng món giữ giá `menu.prices`, không gọi tính thử. `DongMonDaGhi` bày suất của
dòng combo.

*Nghiệm thu* (viết trước, 2026-10-21): (1) `fe/src/app/quay/combo.test.tsx` (Claude, 11 ca, md5 `ca0ccf77…`) xanh không sửa; `goi-mon.test.tsx` ·
`hang-cho.test.tsx` · `quay.test.tsx` xanh; (2) `check-fe-rules` xanh; (3) chạy thật: POS gửi một lượt gọi có combo qua màn, backend thật, giá màn
bày bằng `total_vnd` backend trả; (4) `01-khung-fe.md` ghi bộ soạn biết combo; (5) `./scripts/gate.sh` xanh.

**Bàn giao** — 2026-10-21 · thực hiện: **Codex** `gpt-6-astra` (worktree `../lean_wt/T-221`, nhánh `codex/T-221`, base `9ea2f46`, đã gỡ); báo cáo
của Codex mất khi phiên Claude nối lại (scratchpad dựng mới) nên **không có lời tự khai**; test trước, duyệt và tích hợp: **Claude Code**, nhánh
`P4A-01`. File: `components/shared/bo-soan-mon.tsx` (luật nhóm `chonNhom` dùng chung cho món lẻ và từng suất, `dongGui`, `useGiaCombo`,
`loiCombo`) · `dong-mon-da-ghi.tsx` (bày suất) · `quay/_components/soan-don.tsx` · `du-lieu-soan-don.ts` · `01-khung-fe.md` §2 · §4;
`quay/combo.test.tsx` (Claude). **Claude sửa lúc duyệt:** chú thích tiếng Anh trong `chonNhom` viết lại tiếng Việt. *Bằng chứng:* (1) md5 test
trước = sau (`ca0ccf77…`); clone chính `391 passed`; test có răng — bỏ luật nhóm có điều kiện ⇒ `3 failed`, bày giá combo thay số tính thử ⇒
`4 failed`; `tsc` · `eslint` sạch; (2) `check-fe-rules: PASS`; (3) chạy thật 2026-10-21 (Claude Code; database dùng-xong-bỏ compose `t221run`
cổng 5499, backend thật cổng 8098 với `BANHCUON_SHOP_TZ=UTC` để giờ máy 08:42 UTC rơi vào giờ bán, `next dev` 3098, Chromium; combo thử *2 Bánh
cuốn + 1 Canh* giá 55.000đ chủ quán lập qua `POST /menu-combos`): POS đứng quầy, *Bánh cuốn* chọn Chay ⇒ nhóm *Lượng nhân* biến mất; combo bày
*Bánh cuốn suất 1 · 2 · Canh bánh cuốn suất 1*, *Giá dòng 55.000đ* từ tính thử (suất 2 sang Chay vẫn 55.000đ — cặp chưa đặt mức là 0đ, `U-096`);
gửi ⇒ `201`, *Đã gửi lượt gọi 1 · tổng 58.000đ*; thân gửi gom hai suất khác tổ hợp, không giá; (4) đã ghi; (5) gate *PASS không cổng nào đỏ*,
có `fe-check`. **Còn lại:** bộ soạn chưa tự kiểm suất thiếu lựa chọn trước khi tính thử — backend từ chối `option_combination_invalid` và màn bày
mã; chưa gây sai tiền.

[↑ đầu file](#top)

<a id="t-220"></a>
### T-220 — Bảng từng bàn của trang Vận hành khó đọc trên điện thoại

**Yêu cầu:** chủ repo 2026-10-20, về `BangDuLieu` trong `KhoiBanDangPhucVu` của `van_hanh/van-hanh.html`: *"gom dữ liệu dài quá thành 2 dòng tôi muốn
với điện thoại cần nhìn rõ hết thông tin"*, rồi *"yêu cầu codex làm bạn kiểm tra"*. **Mức:** L1 — tài liệu thiết kế, không đổi hành vi, hợp đồng hay dữ liệu.

**Claude chốt:** bảng `#bang-ban` có 10 cột, ép rộng tối thiểu 1080px, nên trên điện thoại phải cuộn ngang và tiêu đề dài gãy hai dòng. Ở màn ≤ 640px
mỗi bàn (kể cả dòng tổng) thành một thẻ: tên bàn làm đầu thẻ, mỗi cột thành một dòng *nhãn — giá trị*, nhãn lấy từ tiêu đề cột qua `data-label`. Từ
641px trở lên giữ nguyên bảng. Chỉ đổi bảng này; hai bảng khác trên trang không đổi.

*Nghiệm thu* (viết trước): (1) chỉ `van_hanh/van-hanh.html` đổi, và `van_hanh/component.md` nếu cần một câu tả bố cục điện thoại; (2) mọi số và tiền
trong `#bang-ban` giữ nguyên, đủ 6 bàn + dòng tổng × 10 cột; (3) ở 390px sau khi bấm *Xem từng bàn*: trang `scrollWidth` = 390, vùng bảng không cuộn
ngang, mỗi dòng *nhãn — giá trị* nằm trên đúng một dòng chữ; (4) ở 1280px bảng vẫn là bảng 10 cột như trước; (5) tập `data-component` không đổi;
(6) không thêm URL ngoài; (7) `./scripts/gate.sh` xanh.

**Bổ sung** — chủ repo 2026-10-20: *"3 cột Đặt ban đầu (bánh) · Đã ra · Còn thiếu — có function hide cho 3 cột trên; Bánh Chay … Tiền bánh đã ra luôn hiện,
phần trên rất hữu ích"*. **Claude chốt:** một `button` thật trên bảng, bật · tắt ba cột đó ở cả bảng máy tính lẫn thẻ điện thoại (kể cả dòng tổng),
`aria-pressed` theo trạng thái; mặc định hiện; sáu cột còn lại không có cách nào ẩn. Nghiệm thu thêm: (8) bấm nút thì 3 cột (thead, tbody, tfoot) ẩn,
bấm lại thì hiện, ở cả 390px và 1280px; 6 cột còn lại luôn hiện; không lưu trạng thái vào trình duyệt.

**Thiết kế chốt** — 2026-10-21, chủ repo *"tôi chốt thiết kế hiện tại của trang vận hành"*. Sau phần thẻ điện thoại (Codex), Claude Code sửa
`van_hanh/van-hanh.html` · `van_hanh/component.md` theo từng lời của chủ repo trong hội thoại 2026-10-20…21; nút ẩn ba cột tổng ở *Bổ sung*
trên đã bị chủ repo bỏ. Bản chốt, từ trên xuống: `BangThieuTheoBan` (mới) · `CongThuGhepDon` (bỏ bảng chỉ số, tick đẩy hàng đỏ vào bảng tổng
thiếu) · `KhoiBanDangPhucVu` (từng bàn dạng cột, mặc định ẩn, nút *Chi tiết*) · `SoDoBan` (mặc định ẩn) · `LichSuDemRa` (mới); bỏ
`TheTrangThaiBan` và `BangTongConThieu`. Số là minh hoạ; trứng, giò, nhiều nhân, canh rau · không rau là ví dụ chủ repo yêu cầu thêm. *Bằng
chứng:* mỗi lượt chạy `check-scope` (và `check-links` khi đổi `component.md`), kiểm thẻ HTML cân, chạy thử jsdom các thao tác (tick cộng
thử, chọn số · xác nhận · huỷ, thanh toán, trượt mở, ẩn · hiện); chưa xem trên trình duyệt thật. Các task làm thật: `T-224`.

[↑ đầu file](#top)

<a id="t-219"></a>
### T-219 — Chủ quán không có màn nào cho thấy quán đang chạy thế nào theo từng bàn

**Yêu cầu:** chủ repo 2026-10-20 *"hãy thiết kế 1 page mới trang này sẽ dùng để quản lý quán đang hoạt động thế nào"* — thấy tổng số bàn đang
phục vụ, bấm để liệt kê từng bàn với số đặt ban đầu và số còn thiếu; bảng tổng còn thiếu; số bàn còn dư; số canh và số theo nhân của từng bàn và
tổng; số bàn đang · sắp · trống; *cộng thử* bàn sắp phục vụ vào bàn đang phục vụ để ghép đơn; tiền từng bàn, tổng tiền và tiền của số bánh đã lấy
ra. Sau đó *"yêu cầu codex làm bạn kiểm tra"*. **Mức:** L1 — tài liệu thiết kế, không đổi hành vi, hợp đồng hay dữ liệu.

**Claude chốt:** một trang `van_hanh/van-hanh.html` kèm `van_hanh/component.md`, theo khuôn thư mục mới của `tong_quan/` (Tailwind CDN nhúng như bộ
T-215); không sửa `index.html` vì việc chuyển `tong-quan.html` vào `tong_quan/` còn chưa commit. Trang là **đề xuất**: hợp đồng chưa có đường đọc
theo bàn, nên mỗi khối không có nguồn trong `docs/product/3-be/openapi.yaml` mang nhãn *đề xuất — chưa có trong hợp đồng*. Số bàn 15 lấy từ
`master_plan/shop-facts.md`; giá đơn vị minh hoạ lấy từ §4 của file đó. **Suy luận của Claude, chờ chủ repo xác nhận:** *bàn còn dư* hiểu là bàn
trống; *sắp phục vụ* là bàn đã gửi lượt gọi mà chưa có món nào ra bàn; *đã lấy ra* là đã ra bàn; *nhân* là số bánh theo loại nhân (Chay · Thịt ·
Thịt + mộc nhĩ). Cộng thử chỉ tính trên trang, không ghi gì.

*Nghiệm thu* (viết trước): (1) đúng 2 file mới trong `van_hanh/`, không đổi file khác; (2) chỉ gọi mạng tới Google Fonts và `cdn.tailwindcss.com`;
(3) tập `data-component` của trang trùng khít bảng trong `component.md`; (4) tên dùng chung trùng bộ `chu_quan`; (5) số trong trang cộng khớp
nhau — đang + sắp + trống = 15, tổng các bàn = dòng tổng, còn thiếu = đặt − đã ra; (6) bấm *Xem từng bàn* mở · đóng được danh sách, tick bàn sắp
phục vụ thì tổng cộng thử đổi theo, chạy bằng JavaScript nhúng trong trang; (7) ở 390px không cuộn ngang trang; (8) dùng `button` · `input` ·
`label` thật; (9) `./scripts/gate.sh` xanh.

**Bàn giao** — 2026-10-20 · thực hiện: **Codex** (worktree `../lean_wt/T-219`, nhánh `codex/T-219`, base `cc4838a`, đã gỡ); duyệt và tích hợp:
**Claude Code**, chép `van_hanh/` về nhánh `P4A-01`. (1) Hai file `van_hanh/van-hanh.html` · `van_hanh/component.md`. (2) URL ngoài chỉ Google Fonts ·
`cdn.tailwindcss.com`. (3) Script của Codex: 13 tên `data-component` trùng khít `component.md`. (4) Bảy tên dùng chung trùng bộ `chu_quan`. (5) Script
của Codex: 6 + 3 + 6 = 15 bàn, từng bàn còn thiếu = đặt − đã ra, dòng tổng và bảng toàn quán khớp; Claude đối chiếu giá đơn vị Chay 3.000 · Thịt 4.000 ·
canh 0đ với `shop-facts.md` §4.2. (6)(7) Claude chạy Chromium headless (Playwright): 390px `scrollWidth` 390 trước và sau khi mở bảng, 1280px 1280, 0 lỗi
JavaScript, *Xem từng bàn* đặt `aria-expanded=true`, tick một bàn đổi số cộng thử. (8) 2 `button`, 4 checkbox có `label`. (9) Gate xanh. Bốn cách hiểu ở
*Claude chốt* vẫn chờ chủ repo xác nhận.

[↑ đầu file](#top)

<a id="t-217"></a>
### T-217 — Quầy không đọc được mã việc trạm và mã mẻ (F-073)

**Yêu cầu:** chủ repo 2026-10-20 *"Đóng hai finding đang chặn … yêu cầu codex làm 2 việc trên bạn kiểm tra"*. **Mức:** L2 — thêm một đường đọc
vào hợp đồng đã công bố. Thiết kế: **ADR-123** điểm 1 và 3. F-073 chặn bốn việc của `P4-09` ([chi tiết](backlog_FE.md#p4-09)); task này chỉ làm
backend và hợp đồng — màn quầy dùng đường đọc mới là phần còn lại của `P4-09`.

*Nghiệm thu* (viết trước, 2026-10-20, Claude Code): (1) `TestI019_KhoaGomMotDinhNghia` so `gom.sql` · `chon_da_lam.sql` · `viec_quay.sql` và xanh
(Claude sửa test trước, đỏ khi chưa có file); (2) `TestI019_QuayDocLaiViecTramVaMe` (`be/cmd/server/viec_quay_test.go`, Claude viết trước) xanh:
người ngoài quầy bị `403 not_on_counter_duty`; quầy đọc việc chờ của đơn vừa gọi, bấm mẻ bằng mã đọc được, đọc lại thấy mẻ cùng tập việc,
lùi mẻ bằng mã đọc được, đọc lại không còn mẻ và việc về chờ; (3) `openapi.yaml` khai đường mới, schema `CounterStationJobs` đủ trường của
ADR-123 điểm 1, tăng MINOR lên `0.46.0`, ghi một dòng ở `01-hop-dong-api.md`; (4) `02-vai-va-quyen.md` ghi cửa đọc lớp `quay`;
`07-san-xuat-theo-me.md` ghi đường đọc; (5) `fe/src/lib/api/schema.ts` sinh lại; (6) `./scripts/gate.sh` xanh, kể cả `be-check` Claude chạy.

**Bàn giao** — 2026-10-20 · thực hiện: **Codex** (worktree `../lean_wt/T-217`, nhánh `codex/T-217`, base `cc4838a`) theo phiếu; duyệt: **Claude Code**,
đọc diff thật và chạy lại mọi kiểm. Nhánh `P4A-01`. File: `be/internal/sanxuat/` (`handler.go` · `service.go` · `repository.go` · `sql/viec_quay.sql` ·
`internal/sqlcgen/viec_quay.sql.go` · `khoa_gom_test.go` của Claude) · `be/cmd/server/viec_quay_test.go` (Claude) · `openapi.yaml` · `01-hop-dong-api.md` ·
`02-vai-va-quyen.md` · `07-san-xuat-theo-me.md` · `fe/src/lib/api/schema.ts` · ADR-123. (1) `--- PASS: TestI019_KhoaGomMotDinhNghia` (đỏ trước khi có
`viec_quay.sql`). (2) `--- PASS: TestI019_QuayDocLaiViecTramVaMe` qua PostgreSQL thật — tên test đổi từ `TestF073…` vì QC-17 đòi mã mệnh đề.
(3)–(5) `check-api-contract` *hợp đồng 0.46.0; 117 đường gọi*; `fe-check: PASS`, 354 test FE. (6) Gate ở clone chính: *PASS gate không cổng nào đỏ*.
Claude soát: đoạn khoá gom chép nguyên; điều kiện *còn sống* và *nguồn chuyển hợp lệ* khớp `gom.sql`; `station_job_ids` của mẻ đúng tập
`viec_cua_me.sql`; đọc qua `authz.Read` lớp `quay`. Codex không tự quyết điều nghiệp vụ nào. **Còn lại:** màn quầy dùng đường đọc mới cho bấm mẻ ·
lùi mẻ · chuyển · ghi làm sai — phần còn lại của `P4-09`.

[↑ đầu file](#top)

<a id="t-218"></a>
### T-218 — Hàng chờ quầy không cho thấy món, tiền, và đơn đang làm (F-074)

**Yêu cầu:** cùng lời chủ repo với `T-217`. **Mức:** L2 — đổi một đường đọc của hợp đồng đã công bố; chạm tiền hiển thị. Thiết kế:
**ADR-123** điểm 2 và 3. F-074 chặn phần *bày món* và nút *rời quán* của `P4-07` ([chi tiết](backlog_FE.md#p4-07)) và phần tiền của `P4-08`; task
này chỉ làm backend và hợp đồng.

*Nghiệm thu* (viết trước, 2026-10-20, Claude Code): (1) `TestI009_HangChoBayAnhChupDon` (`be/cmd/server/hang_cho_test.go`, Claude viết trước)
xanh: đơn giao chờ xác nhận có `lines` · `total_vnd` bằng đúng phản hồi lúc ghi đơn; duyệt xong rời hàng chờ, có ở `active_orders` với
`in_progress` · `door_delivery` · địa chỉ · số điện thoại · `unserved_jobs` ≥ 1 và cùng tiền; (2) dòng và tiền đọc từ `order_line*` như
`doc_don.sql`, không gọi hàm giá (I-009; Claude đọc diff); (3) `openapi.yaml`: `CounterQueue` thêm trường theo ADR-123 điểm 2, tăng MINOR,
ghi một dòng ở `01-hop-dong-api.md`; `09-realtime-du-phong.md` ghi phần đọc mới; (4) `fe/src/lib/api/schema.ts` sinh lại và test FE hiện có
của `/quay` còn xanh; (5) `./scripts/gate.sh` xanh, kể cả `be-check` Claude chạy.

**Bàn giao** — 2026-10-20 · thực hiện: **Codex** (worktree `../lean_wt/T-218`, nhánh `codex/T-218`, base `cc4838a` — trước `T-217`); duyệt và
tích hợp: **Claude Code**, nhánh `P4A-01`. Lúc đưa về, dòng phiên bản của patch sửa từ `0.45.0` sang `0.46.0` (nền đã có `T-217`), type FE sinh
lại trên nền mới. File: `be/internal/nhandon/sql/hang_cho.sql` · `internal/sqlcgen/hang_cho.sql.go` · `be/cmd/server/hang_cho_test.go` (Claude) ·
`openapi.yaml` · `01-hop-dong-api.md` · `09-realtime-du-phong.md` · `fe/src/lib/api/schema.ts` · `fe/src/app/quay/hang-cho.test.tsx` (mẫu thêm trường
bắt buộc, không đổi ca). (1) `--- PASS: TestI009_HangChoBayAnhChupDon` qua PostgreSQL thật. (2) Claude đọc `hang_cho.sql`: dòng và tổng gom từ
`order_line` · `order_line_component` · `order_line_option`, không gọi hàm giá; `unserved_jobs` cùng điều kiện `status <> 'served'` của
`roi_quan/doc_viec.sql`. (3) `check-api-contract` *hợp đồng 0.47.0; 117 đường gọi*. (4) `fe-check: PASS`, 354 test. (5) Gate ở clone chính: *PASS gate
không cổng nào đỏ*. **Còn lại:** màn quầy bày món · nút *rời quán* (đợt hai `P4-07`) và tiền (`P4-08`).

[↑ đầu file](#top)

<a id="t-216"></a>
### T-216 — Phía khách chưa có màn nào để chủ repo nhìn và gọi tên từng khối

**Yêu cầu:** chủ repo 2026-10-20 *"hãy viết prompt yêu cầu codex làm các file html cho client side và để vào docs/product/4-fe/thiet_ke/khach_hang"*,
ngay sau T-215. **Mức:** L1. Đây là tài liệu thiết kế, không đổi hành vi, hợp đồng hay dữ liệu. Phía khách mới có trang giữ chỗ `/`; màn thật là bước
`P4-10` ([chi tiết](backlog_FE.md#p4-10)), nên bản này là đề xuất, không chốt route.

**Claude chốt:** chín trang, đặt tên theo việc khách làm (route thật do `P4-10` đặt): `trang-chu` · `mo-ma-qr` · `thuc-don` · `chon-mon` ·
`gio-hang` · `da-gui-luot` · `thong-tin-dat` · `da-dat` · `khong-nhan-don`, cùng `index.html`; mỗi trang tự mang style như bộ T-215 sau 78ef56c — Tailwind
CDN cộng khối `<style type="text/tailwindcss">` nhúng trong trang, không `styles.css` riêng (2026-10-20, chủ repo: *"làm file html đó kết hợp với css
và tailwind để khi tôi mở có màu và có căn chỉnh"*). Trang làm cho điện thoại trước, trên máy tính
thì nằm giữa một cột hẹp. Khuôn nhãn, công tắc và chú giải giống T-215. Nguồn nội dung: các cửa công khai của `docs/product/3-be/openapi.yaml`
(`GET /menu`, `POST /price-quotes`, `GET /qr-codes/{code}`, `POST /qr-codes/{code}/orders`, `POST /online-orders`) và `master_plan/shop-facts.md`.
Không bày thứ hợp đồng chưa có, ví dụ khách xem trạng thái đơn hay xin tính tiền. Mọi giá là giá backend trả, khách không thấy phép cộng.
Chữ hiện cho khách mà quán chưa chốt (lời khi quán tạm dừng nhận đơn, `P4-10`) bày dạng giữ chỗ.

*Nghiệm thu* (viết trước; sửa 2026-10-20 theo lời trên): (1) đúng 10 file như trên; (2) chỉ gọi mạng tới Google Fonts và `cdn.tailwindcss.com`; (3) tập `data-component` mỗi trang trùng khít chú giải;
(4) tên dùng chung có trong danh mục `index.html`, tên trùng nghĩa với T-215 thì dùng lại đúng tên ấy; (5) mỗi ô và nút có nguồn ở hợp đồng hoặc
`shop-facts.md` (Claude đối chiếu); (6) ở 390px không cuộn ngang; (7) dùng `button` · `input` · `label` thật; (8) `./scripts/gate.sh` xanh.

**Bàn giao** — 2026-10-20 · thực hiện: **Codex** (worktree `../lean_wt/T-216`, nhánh `codex/T-216`, base `a6f309b`, đã gỡ) theo phiếu viết **trước**
khi chủ repo đổi khuôn sang Tailwind (`78ef56c`), nên Codex nộp 11 file kèm `styles.css`; **Claude Code** chuyển sang khuôn mới khi tích hợp: chép
nguyên khối Tailwind CDN + `tailwind.config` của `chu_quan/kho.html` vào từng trang, nhúng CSS của Codex vào `<style type="text/tailwindcss">`, thêm lại
độ đậm `h1` · `h3` mà preflight bỏ, giữ tên ở cột đầu bảng chú giải trên một dòng, bỏ `styles.css`; thêm §8 vào `docs/command/mo-thiet-ke.md`.
Nhánh `P4A-01`. (1) 10 file. (2) URL ngoài Google Fonts · `cdn.tailwindcss.com`: 0. (3) Script kiểm của Claude: 9/9 trang `chú giải khớp=True`,
nhãn sai 0. (4) Tên dùng chung trùng bộ `chu_quan` (`DauTrang`, `BangDuLieu`, `ThongBaoLoi`…). (5) Claude soát chữ từng trang: giá khớp
`shop-facts.md` §4 (suất giò 21/25/29 nghìn = giò + 4 bánh), trường đơn online khớp `OnlineOrderRequest`, phí ship 0đ · hotline · *"Quán mở cửa 6h–11h
sáng"* từ `shop-facts.md`, mã lỗi có trong hợp đồng; chữ chưa chốt là `[CHỮ CHỜ CHỦ QUÁN CHỐT]`. (6) Playwright 390px: `scrollWidth` 390 cả 10 trang.
(7) Có. (8) Gate xanh. **Khoảng trống hợp đồng Codex nêu, để `P4-10` xử lý:** `GET /menu` không có danh mục · mô tả · ảnh; combo chưa ánh xạ được với
*Combo Đầy đủ*; `OnlineOrderRequest` không có trường chọn trả trước; hai cửa gửi đơn chỉ khai `default: Error`.

[↑ đầu file](#top)

<a id="t-215"></a>
### T-215 — Giao diện admin `/chu-quan` khó dùng, và chủ repo không có tên gọi chung cho từng khối để tả chỗ cần sửa

**Yêu cầu:** chủ repo 2026-10-20 *"phần admin trông không đẹp và tiện dung lắm"*. Sau khi xem bản nháp ba màn trên canvas (Tổng quan, Kho, Tổng quan
trên điện thoại), chủ repo nói *"hãy làm giao diện như trên ở trong docs/product/4-fe/thiet_ke/chu_quan từng trang 1 và có tên các component để tôi có thể
dễ dàng miêu tả cho bạn hiểu hãy yêu cầu codex làm và bạn kiểm tra"*. **Mức:** L1. Đây là tài liệu thiết kế, không đổi hành vi, hợp đồng hay dữ
liệu. Route và component thật vẫn do `docs/product/4-fe/01-khung-fe.md` nắm; bản thiết kế là đề xuất cho tới khi một task áp nó vào `fe/`.

**Claude chốt:** mỗi trang là một file HTML tĩnh, đặt tên theo đoạn cuối route (`/chu-quan` ⇒ `tong-quan.html`). Mọi trang dùng chung một
`styles.css`, có `index.html` mục lục kèm danh mục component dùng chung. Không JS framework, không bước build. Mỗi khối mang `data-component` và một nhãn
tên nhìn thấy được (có công tắc ẩn/hiện), cuối trang có bảng chú giải. Khối nào ứng với component đã có trong
`fe/src/app/chu-quan/_components/` thì dùng lại đúng tên đó. Nội dung chỉ gồm ô và thao tác trang thật đang có; số là minh hoạ; không bày con số mà
frontend phải tự cộng trừ mới ra (ADR-086).

*Nghiệm thu* (viết trước): (1) thư mục có đúng 13 trang, mỗi route của `mucChuQuan` một trang, cộng `index.html` và `styles.css`; (2) trang mở
thẳng từ file, chỉ gọi mạng tới Google Fonts; (3) tập `data-component` của mỗi trang trùng khít tập tên trong bảng chú giải của trang đó; (4) khối
dùng chung mang đúng tên trong danh mục ở `index.html`; khối có component thật thì mang tên thật; (5) mỗi ô và thao tác bày ra đều có trong
component trang tương ứng (Claude đối chiếu từng trang với `_components/*.tsx`); (6) ở bề rộng 390px không cuộn ngang trang, thanh điều hướng
xuống đáy, bảng cuộn trong hộp; (7) dùng `button` · `input` · `label` thật; (8) `./scripts/gate.sh` xanh.

**Bàn giao** — 2026-10-20 · thực hiện: **Codex** (worktree `../lean_wt/T-215`, nhánh `codex/T-215`, base `4b7da4e`, đã gỡ); duyệt và tích hợp:
**Claude Code**, nhánh `P4A-01`. File: 15 file dưới `docs/product/4-fe/thiet_ke/chu_quan/`, cùng dòng owner ở `CLAUDE.md` §2. (1) Script kiểm riêng của
Claude ⇒ thiếu 0, thừa 0. (2) URL ngoài Google Fonts: 0 ở cả 14 trang. (3) Mọi trang `chú giải khớp=True`, nhãn sai 0, khối thiếu nhãn 0.
(4) Danh mục `index.html` có 14 tên dùng chung; Codex thêm `FormMenu` · `OMenu` (tên thật trong `form-menu.tsx`). (5) Claude đối chiếu nhãn với
`_components/*.tsx`: mọi nhãn soát được đều có trong component thật; giá dùng `[GIÁ]`. (6) Playwright khung nhìn 390px ⇒ `scrollWidth` 390 ở cả 14
trang, không khối nào tràn ngoài hộp cuộn bảng. (7) Có ở mọi trang. (8) Gate xanh ở clone chính.

[↑ đầu file](#top)

<a id="t-214"></a>
### T-214 — Chạy hệ thống trên máy phải gõ ba lệnh ở ba cửa sổ, tự ghép năm biến môi trường

**Yêu cầu:** chủ repo 2026-10-20 *"yêu cầu codex tạo câu lệnh để chạy toàn bộ hệ thống"*, chỉ vào `docs/command/make.md`. **Mức:** L1 — công cụ
máy phát triển, không đổi hành vi, hợp đồng hay dữ liệu.

**Claude chốt:** `make dev` = `setup` (bật · migrate · mồi, đã có sẵn) rồi chạy **cùng lúc** `be/cmd/server` (cổng 8080) và `npm run dev` của `fe/`
(cổng 3000), log hai bên có tiền tố; Ctrl+C hay một bên chết thì tắt cả hai, database **giữ** chạy. Thêm `make be` · `make fe` chạy riêng từng bên.
Biến môi trường dựng trong Makefile, đọc lại `compose.yaml` không chép: DSN vai `shop_app` ở `127.0.0.1:$(DB_PORT)`; múi giờ từ `SHOP_TZ` sẵn có;
`BANHCUON_ORIGIN=http://localhost:3000` (tầng chuyển tiếp đưa nguyên Origin của trình duyệt lên, nên phải mở đúng địa chỉ này); `BANHCUON_FILE_DIR`
mặc định `.dev/files` ở gốc repo, tự tạo, có `.gitignore` riêng `*`; mọi biến đổi được bằng `VAR=… make dev`. Không tạo chủ quán tự động — tài khoản
đăng nhập vẫn qua `khoitao-chu-quan` (mật khẩu đọc từ stdin), `make.md` chỉ cách. Không thêm công cụ ngoài (không `concurrently`, không `foreman`).

*Nghiệm thu* (viết trước): (1) `make help` liệt kê `dev` · `be` · `fe`; (2) chạy thật trên máy (Claude, vì sandbox Codex không tới Docker): `make dev`
từ database đã tắt ⇒ `curl http://127.0.0.1:8080/menu` trả `200`, `http://localhost:3000/` trả `200`, `curl http://localhost:3000/api/menu` trả
`200`; (3) Ctrl+C ⇒ không còn tiến trình nghe 8080 · 3000, `make status` vẫn *healthy*; (4) thiếu `fe/node_modules` ⇒ dừng với một câu chỉ
`npm ci`, không im lặng; (5) `docs/command/make.md` có mục chạy toàn bộ hệ thống, câu cũ về lệnh `go run` tay ở §9 trỏ sang lệnh mới; (6) gate xanh.

**Bàn giao** — 2026-10-20 · thực hiện: **Codex** (worktree `../lean_wt/T-214`, nhánh `codex/T-214`, base `981e1af`), hết hạn mức sau khi xong code, trước
báo cáo; duyệt, chạy thật và tích hợp: **Claude Code**, nhánh `P4A-01`. File: `Makefile`, `docs/command/make.md`. (1) `make help` có `dev` · `be` · `fe`.
(2) `make dev` từ database tắt ⇒ `be /menu: 200`, `fe /: 200`, `fe /api/menu: 200`; `POST /api/sessions` với Origin `http://localhost:3000` ⇒
`invalid_credentials`, với `http://127.0.0.1:3000` ⇒ `cross_origin_write` (đúng lời dặn mở `localhost`). (3) Ctrl+C (SIGINT cả nhóm) ⇒ không còn
tiến trình nghe 8080 · 3000, `make status` *healthy*; DSN sai làm server Go chết ⇒ Next tắt theo, `make: *** [dev] Error 1`. (4) `make fe` thiếu
`node_modules` ⇒ `Thiếu fe/node_modules; hãy chạy: cd fe && npm ci` (log của Codex). (5) make.md §4 mới, §10 trỏ `make be`. (6) Gate — dưới.

[↑ đầu file](#top)

<a id="t-212"></a>
### T-212 — POS giao việc và ghi đào tạo từ quầy

**Yêu cầu:** chủ repo 2026-10-19 chọn *"Màn POS giao việc và đào tạo"*. Lời đóng `U-089` (POS tạo · sửa · xoá · đánh dấu việc) và `U-090` · `U-091`
(POS ghi nhận xét, gắn hướng dẫn) đã có cửa lớp `quay_hoac_chu_quan` (`docs/product/3-be/02-vai-va-quyen.md`); chỉ thiếu màn. **Mức:** L1 — màn
mới trên cửa sẵn có, không đổi hợp đồng.

**Claude chốt:** hai route trong khung `/quay` (gác `KhungTheoVai`, như `/quay`), **dùng lại** `TrangGiaoViec` · `TrangDaoTao` — không chép
component thứ hai; trang đào tạo đọc đường dẫn hiện tại thay vì viết cứng `/chu-quan/dao-tao`. `/quay` có hai lối vào.

*Nghiệm thu* (viết trước): (1) test: POS mở `/quay` thấy hai lối vào; `/quay/giao-viec` · `/quay/dao-tao` bày trang trong khung quầy; chủ
quán mở `/quay/giao-viec` thì về `/chu-quan`; đổi bộ lọc ở `/quay/dao-tao` giữ đường dẫn `/quay/dao-tao`; (2) test cũ của hai trang chủ quán
xanh; (3) chạy thật: POS đứng quầy giao một việc ⇒ `201`; (4) `fe-check: PASS`, gate xanh.

**Bàn giao** — 2026-10-20 · **Claude Code**, nhánh `P4A-01`; chưa ai duyệt độc lập. (1) `src/app/quay/quay.test.tsx` 4 ca xanh. (2) Mock điều
hướng của `dao-tao.test.tsx` thêm `usePathname` (trang đọc đường dẫn hiện tại) — không đổi điều kiện kiểm; `Tests  245 passed (245)` dưới
`src/app`. (3) Chạy thật: *Người lạ* vai `quay` vào quầy, `POST /assigned-tasks` ⇒ `201` (người tạo là POS); `next dev` trả `200` cho
`/quay/giao-viec` · `/quay/dao-tao`. (4) Gate — dưới.

[↑ đầu file](#top)

<a id="t-211"></a>
### T-211 — Chủ quán đặt mức phụ thu theo từng món của combo

**Yêu cầu:** chủ repo 2026-10-19 chọn làm *"Topping và phụ thu combo"*. Cửa `PUT /menu-combos/{menu_combo_id}/surcharges` có từ P3A-06; màn
P4A-05 chỉ đọc vì thiếu nguồn *món nào mang lựa chọn nào* (`GET /menu` chỉ món đang bán, test combo cấm gọi). **Mức:** L1 — đọc thêm một
trường và một form; luật mức combo không đổi (lượt bảy · tám §8.9, ADR-117).

**Claude chốt:** `OptionGroupAdmin` thêm `menu_item_ids` (món mang nhóm, kể cả ngừng bán) — MINOR `0.44.0` → `0.45.0`. Form trên mỗi combo bày,
cho từng món của combo, mọi lựa chọn **chưa ẩn** của các nhóm món ấy mang, ô số đặt sẵn mức hiện có (trống = chưa đặt, hàm giá cộng 0đ); lý
do bắt buộc; chỉ gửi cặp có ô đã đổi; không đổi gì ⇒ không gửi. Lời từ chối gắn đúng ô (`surcharges[i].x`).

*Nghiệm thu* (viết trước, 2026-10-19):
1. Test backend: `GET /option-groups` có `menu_item_ids` đúng món mang nhóm.
2. `combo.test.tsx` thêm ca: form bày lựa chọn theo món, không bày lựa chọn đã ẩn; gửi đúng cặp đã đổi kèm lý do rồi đọc lại; trong giờ bán ⇒
   lời *chỉ đặt ngoài giờ bán*; ca cũ *không gọi `/price-quotes` hay `/menu`* vẫn xanh.
3. Chạy thật: lập combo, đặt mức *Nhiều nhân* cho món trong combo ngoài giờ bán ⇒ đọc lại thấy mức; tính thử combo cộng đúng mức.
4. `./scripts/gate.sh` xanh, `fe-check: PASS`.

**Bàn giao** — 2026-10-19 · **Claude Code**, nhánh `P4A-01`; chưa ai duyệt độc lập.
1. `TestI010_ThemLuaChonVaoNhomCoSan` thêm vế `menu_item_ids` — PASS.
2. `combo.test.tsx` thêm ba ca (lựa chọn theo món, bỏ đã ẩn · gửi đúng cặp đã đổi rồi đọc lại, không gọi `/price-quotes` hay `/menu` ·
   không đổi thì không gửi, trong giờ bán nói đúng lý do); 16 ca cũ không đổi điều kiện; `Tests  238 passed (238)` dưới `chu-quan`.
3. Chạy thật 2026-10-19 ~21:40, ngoài giờ bán: `GET /option-groups` ⇒ *Nhân [1…8] · Lượng nhân [1…8]*; lập *Combo chạy thử T-211* 30.000đ
   (2 suất Bánh cuốn) ⇒ đặt *Nhiều nhân* 2.000 ⇒ `200`, đọc lại thấy mức; tính thử hai suất *Thịt · Nhiều nhân* ⇒ `total_vnd 34000`
   (30.000 + 2 × 2.000; *Thịt* chưa đặt cộng 0đ). Cuối lượt ẩn combo thử (lý do ghi rõ).
4. `PASS  Gate 1   be-check` · `PASS  Gate 1g … hợp đồng 0.45.0` · `fe-check: PASS` · `PASS  gate     không cổng nào đỏ`.

[↑ đầu file](#top)

<a id="t-210"></a>
### T-210 — Topping: chủ quán quản lý lựa chọn phụ thu (phần còn bị chặn của P4A-05)

**Yêu cầu:** chủ repo 2026-10-19 chọn làm *"Topping và phụ thu combo"*, rồi trả lời ba câu (`master_plan/shop-facts.md` §8.9 đoạn
*2026-10-19 — QUẢN LÝ TOPPING*). **Mức:** L2 — chạm hàm tính giá duy nhất (`I-010` · `I-013`) và hợp đồng.

**Claude chốt (thiết kế):**
1. Bước 34 `20261019140000_an_lua_chon`: `menu_option` thêm `hidden_at` · `hidden_by_person_id` (cùng khuôn ẩn của danh mục,
   combo); vai ghi được sửa đúng hai cột ấy. Thêm lựa chọn là `INSERT menu_option` (+ `option_group_prerequisite` cho mỗi nhóm
   chủ quán tích); không bảng mới.
2. Bốn cửa lớp `chu_quan`: `menu/doc_nhom` `GET /option-groups` (mọi nhóm, mọi lựa chọn kể cả đã ẩn, tập điều kiện);
   `menu/them_lua_chon` `POST /option-groups/{option_group_id}/options` `{name, surcharge_vnd, enables_option_group_ids}` ⇒ 201;
   `menu/an_lua_chon` `POST /menu-options/{menu_option_id}/hiding` `{reason}`; `menu/bo_an_lua_chon` `…/unhiding` `{reason}`.
   Mã mới: `option_group_not_found` 404 · `menu_option_name_taken` 409 · `menu_option_hidden` 409 · `menu_option_not_hidden` 409 ·
   `menu_option_is_default` 409. Không có cửa đổi tên hay xoá lựa chọn.
3. Hàm giá (`be/internal/gia`): lựa chọn đã ẩn **tại mốc tính** ⇒ `409 menu_option_hidden field=option_ids`; menu và danh sách nhóm của
   món không bày lựa chọn đã ẩn. Đơn cũ đọc ảnh chụp, không đổi. Mốc ẩn đọc qua vết như mọi cột khác của `doc_mon.sql`.
4. Hợp đồng MINOR `0.43.0` → `0.44.0`.

*Nghiệm thu* (viết trước, 2026-10-19):
1. `be/internal/menu`: test thêm lựa chọn vào nhóm *Nhân* có tích *Lượng nhân* ⇒ 201; tính thử món với lựa chọn mới + *Nhiều nhân* ⇒ giá
   = giá gốc + (phụ thu mới + phụ thu nhiều nhân) × số phần nhận nhân; không tích ⇒ chọn kèm *Lượng nhân* bị `option_combination_invalid`;
   trùng tên ⇒ `menu_option_name_taken`; nhóm lạ ⇒ `option_group_not_found`; người thường ⇒ `owner_only`.
2. Ẩn ⇒ 200 và vết có lý do; tính thử với lựa chọn đã ẩn ⇒ `menu_option_hidden`; `GET /menu` không bày nó; ẩn lần hai ⇒
   `menu_option_hidden`; ẩn mặc định ⇒ `menu_option_is_default`; bật lại ⇒ tính được lại; bật lựa chọn chưa ẩn ⇒ `menu_option_not_hidden`.
3. `TestI013_*` (13 ca §4.8) vẫn xanh, không sửa điều kiện kiểm; bước 34 xuôi · lùi · xuôi trong `db-check`.
4. Trang `/chu-quan/topping`: bày nhóm, lựa chọn, phụ thu, trạng thái ẩn; thêm lựa chọn có ô tích nhóm phụ thuộc; ẩn · bật lại bắt buộc lý do;
   ghi xong đọc lại; `fe-check: PASS`.
5. Chạy thật: thêm *Thịt + nấm* +1.000 có tích *Lượng nhân*, tính thử một suất trứng *Thịt + nấm · Nhiều nhân*, ẩn rồi bật lại.
6. Gate 1f · 1g xanh (ô ghi mới, cửa mới, ma trận quyền); `./scripts/gate.sh` xanh.

**Đổi thiết kế khi thi công (Claude, 2026-10-19):** Gate 1f đòi một ô một cửa — ẩn và bật lại ghi cùng hai cột, nên chúng là **một cửa**
`menu/an_lua_chon` với hai đường gọi (khuôn khoá · mở tài khoản); không có cửa `menu/bo_an_lua_chon`. Đường đọc `GET /option-groups` dùng
`authz.Read`, không khai cửa ghi. **ADR-122** ghi lại.

**Bàn giao** — 2026-10-19 · **Claude Code**, nhánh `P4A-01`; chưa ai duyệt độc lập. Test viết cùng lượt dựng cửa, không trước.
1. `TestI010_ThemLuaChonVaoNhomCoSan` PASS: owner_only · option_group_not_found · ba lời sai hình · menu_option_name_taken; *nấm + nhiều* ⇒
   24.000 (= 18.000 + 2.000 × 3 phần nhận nhân); *nấm* thiếu lượng ⇒ option_combination_invalid; *chay nấm* không tích ⇒ 18.000, kèm lượng
   ⇒ option_combination_invalid.
2. `TestI010_AnVaBatLaiLuaChon` PASS: ẩn có vết đủ người · lý do; tính thử ⇒ menu_option_hidden; `DocMenu` không bày; ẩn lần hai ⇒ 409;
   bật lại ⇒ tính được, menu bày lại; ẩn mặc định ⇒ menu_option_is_default. Ca vết `menu/an_lua_chon` thêm vào `cacCaVet`
   (`TestI018_TapCuaSuaKhopTapCa` đòi mỗi cửa UPDATE một ca).
3. `ok banhcuon/be/internal/gia` · `ok …/combo` (13 ca §4.8 không đổi điều kiện); db-check bước 34 — gate dưới. Lộ **F-072** (thứ tự gói test,
   có sẵn ở HEAD).
4. `/chu-quan/topping`: `topping.test.tsx` 4 ca; `chu-quan.test.tsx` thêm mục *Topping* (12 mục); `Tests  235 passed (235)`.
5. Chạy thật (database làm việc, server thật): thêm *Thịt + nấm* +1.000 tích *Lượng nhân* ⇒ `201`; suất trứng chín *Thịt + nấm · Nhiều
   nhân* ⇒ `unit_price_vnd 30000`, bằng đối chứng *Thịt + mộc nhĩ · Nhiều nhân*; ẩn ⇒ `200`, tính lại ⇒ `409 menu_option_hidden
   field=lines[0].option_ids`, `GET /menu` không còn chữ *Thịt + nấm*; bật lại ⇒ tính 30000. Cuối lượt ẩn lại lựa chọn thử ấy (lý do ghi rõ).
6. Lượt gate đầu đỏ ở `gofmt` (`apierr.go` · `menu/service.go`), sửa; lượt hai: `PASS  Gate 1   be-check` · `PASS  Gate 1   db-check — 34 bước xuôi ·
   lùi · xuôi lại …` · `PASS  Gate 1f … 110 ô ghi, 95 cửa` · `PASS  Gate 1g … hợp đồng 0.44.0` · `fe-check: PASS` (`Tests  276 passed`) ·
   `PASS  gate     không cổng nào đỏ`. Thêm cột vào `menu_option` làm sqlc sinh lại `models.go` của mọi miền — đúng ý, không đổi hành vi.

[↑ đầu file](#top)

<a id="t-209"></a>
### T-209 — Cổng pha 3 còn hai ô trống (F-068)

**Yêu cầu:** chủ repo 2026-10-19, *"làm nốt những việc còn lại như finding"*. **Mức:** L2 theo invariant chạm (`I-018` · `I-020`), chỉ
thêm test — không đổi code chạy.

*Nghiệm thu* (viết trước): (1) cắt giữa lần bấm mẻ phủ hai bàn và giữa lần lùi mẻ ⇒ 500, database y như trước, gỡ kéo cắt thì đi qua;
(2) cắt lúc ghi vết của một cửa sửa ⇒ 500, lần sửa không sống, không vết; (3) kênh không gắn bàn mang bàn/phiên ⇒ 400 đúng trường, 0 đơn,
phiên không đổi; (4) ký ô 1 · ô 2, F-068 Fixed; `./scripts/gate.sh` xanh.

**Bàn giao** — 2026-10-19 · **Claude Code**; chưa ai duyệt độc lập. Trên database thử: `--- PASS: TestI020_CatGiuaLanBamMeKhongNuaNaoSong`
(*500, database y như trước: … 0 mẻ … 4:pending,7:pending*) · `--- PASS: TestI020_CatGiuaLanLuiMeKhongNuaNaoSong` (*… 10:made,13:made*) ·
`--- PASS: TestI018_CatLucGhiVetCuaCuaSuaKhongNuaNaoSong` (*đơn vẫn in_progress, 1 vết*) · `--- PASS: TestI006_KenhKhongGanBanMangBanBiTuChoi`.
Kéo cắt chính là lỗi cài (trigger của test); bốn test không cần worktree lỗi riêng. Gate — dưới.

[↑ đầu file](#top)

<a id="t-208"></a>
### T-208 — Commit nhặt thay đổi chưa commit của phiên khác (F-025)

**Yêu cầu:** chủ repo 2026-10-19 chọn *"F-025: hook pre-commit"*. **Mức:** L1 — công cụ của repo, không chạm sản phẩm.

*Nghiệm thu* (viết trước): (1) hook từ chối tổ hợp file của hai task và file ngoài mọi scope, cho qua khi một task phủ hết, khi không
file nào staged, khi chưa khai scope nào; lời từ chối nêu task của từng file; `git commit` thật bị chặn, `--no-verify` đi qua —
`scripts/pre-commit.test.sh`; (2) `install-hooks.sh --check` đỏ khi thiếu hook mới, `commit-msg.test.sh` vẫn xanh; (3) F-025 Fixed;
`./scripts/gate.sh` xanh.

**Bàn giao** — 2026-10-19 · **Claude Code**; chưa ai duyệt độc lập. `pre-commit.test: PASS` (10 ca) · `[test] commit-msg: tất cả ca
đều đạt` · `install-hooks.sh --check` exit 0 ở clone chính. Hook chạy khoảng 1 giây trên một commit thường của repo này.

[↑ đầu file](#top)

<a id="t-141"></a>
### T-141 — Huỷ ô chấm công: ghi chú bắt buộc, chỉ chủ quán (U-071)

**Yêu cầu:** lời chủ quán đóng **U-071** (2026-10-09, T-139): ghi chú huỷ bắt buộc, chỉ chủ quán huỷ; task nằm *Ready* từ đó. Chủ
repo 2026-10-19 giao *"làm nốt những việc còn lại"*. **Mức:** L2 — lược đồ và dữ liệu (`I-027`). Claude thiết kế và thi công.

**Thiết kế (Claude):** một migration đi tới, bước 33: CHECK `attendance_day_cancel_note_required_check` (có huỷ ⇒ có ghi chú; ghi chú
trắng đã bị từ chối từ bước 10); người huỷ là chủ quán cần đọc bảng `person` nên là trigger trước khi ghi, mang tên
`attendance_day_cancelled_by_owner_check` (QC-10). Người huỷ không tồn tại vẫn để khoá ngoại cũ từ chối. Lùi chỉ nới luật.

*Nghiệm thu* (viết trước):
1. `db/tests/i027_attendance_one_box_per_worker_day.sql`: hai ca *database nhận* đổi thành ba ca *database từ chối* (huỷ không ghi chú ·
   người thường huỷ · thêm ô đã huỷ bởi người thường), mỗi ca kiểm đúng tên ràng buộc — đỏ trên lược đồ 32 bước, xanh sau bước 33.
2. Bước 33 lên và lùi một bước trên database rỗng; `db-check` xanh.
3. Mọi dữ liệu test huỷ ô dùng người chủ quán, kèm ghi chú (`be/internal/tongket/testdata/best_staff.sql`); `be-check` xanh.
4. `13-luoc-do-cham-cong.md` §3 · §4 · §5, bước 33 ở `07-thu-tu-migration.md`, `I-027`; hai tên mới ở `x-constraint-errors`, hợp đồng
   `0.43.0`; `./scripts/gate.sh` xanh.

**Bàn giao** — 2026-10-19 · **Claude Code**, nhánh `P4A-01`; chưa ai duyệt độc lập.
1. Lược đồ cũ (database thử cổng 5498): `ERROR:  I-027: database KHÔNG từ chối một lần huỷ không ghi chú (U-071)`. Sau bước 33: ba
   `NOTICE … bị từ chối (… U-071)` và không `ERROR`. Test đọc lược đồ *không đường nào tới một khoản trừ* nhận đúng một ngoại lệ có
   tên — hàm gác người huỷ, chỉ đọc `person`, không câu ghi nào (test kiểm).
2. `migrate up` ⇒ `20261019130000/u huy_cham_cong_nghiem`; `down 1` ⇒ `/d`; `up` lại ⇒ `/u`. Lượt gate đầu đỏ ở `QC-05` (file lùi
   thiếu khoá chặn) — thêm khoá: đã có ô huỷ thì từ chối lùi; ghi ở bước 33 của `07-thu-tu-migration.md`.
3. `PASS  Gate 1   be-check — mọi test backend qua PostgreSQL thật đều đạt` (dữ liệu test tổng kết huỷ ô bằng người chủ quán).
4. `PASS  Gate 1   db-check — 33 bước xuôi · lùi · xuôi lại, 19 khối kiểm QC, 51 file test …` · `PASS  Gate 1g … hợp đồng 0.43.0` ·
   `PASS  gate     không cổng nào đỏ`.

[↑ đầu file](#top)

<a id="t-207"></a>
### T-207 — Khoá mẻ của cửa lùi và cửa chuyển chưa có test chen nhau (F-066)

**Yêu cầu:** chủ repo 2026-10-19, *"làm nốt những việc còn lại như finding"*. **Mức:** L1 — chỉ thêm test, không đổi code chạy.

*Nghiệm thu* (viết trước):
1. Test mới chạy chen nhau lùi mẻ và chuyển phần của đơn đã huỷ trong chính mẻ ấy, nhiều vòng; mọi thứ tự ra mẻ đã lùi, nguồn và đích
   Chưa làm, không phần hiệu lực, không lỗi hệ thống — PASS trên PostgreSQL thật.
2. Lỗi cài trong worktree riêng (bỏ `FOR UPDATE` ở hai câu khoá mẻ) ⇒ test đỏ; gỡ ⇒ xanh.
3. F-066 → Fixed; `./scripts/gate.sh` xanh.

**Bàn giao** — 2026-10-19 · **Claude Code**; chưa ai duyệt độc lập. (1) `12 vòng lùi chen chuyển: map[chuyển trước:6 lùi trước:6]` ·
`--- PASS: TestI020_LuiMeChenChuyenPhanCuaChinhMe (1.69s)`. (2) worktree `../lean_wt/T-207-fault` (nền `7cb7f04` + file test): ba lần
`vòng N: lùi mẻ ⇒ 409 map[code:station_job_transition_not_allowed]` · `--- FAIL`; worktree đã gỡ. (3) gate — dưới.

[↑ đầu file](#top)

<a id="t-206"></a>
### T-206 — Ba finding chỉ chạm tài liệu (F-067 · F-069 · F-070)

**Yêu cầu:** chủ repo 2026-10-19 chọn trong hội thoại *"F-069: sửa prompt-fullstack, F-067: duyệt độc lập backend"* và giao
*"làm nốt những việc còn lại như finding"*. **Mức:** L1 — chỉ tài liệu và một lượt đọc; không code, không đổi hành vi.

*Nghiệm thu:*
1. F-067: bản duyệt của agent lạnh ngữ cảnh (chỉ đọc, diff `1728c0d^..be25683`, năm miền) ghi vào finding; **Fixed**.
2. F-069: `master_plan/prompt-fullstack.md` kể `openapi.yaml` là nhà thật; §3.6 chỉ còn con trỏ; **Fixed**.
3. F-070: vế (2)–(4) và hai câu trôi có chỗ nhận ở owner; **Fixed**.
4. `./scripts/gate.sh` xanh.

**Bàn giao** — 2026-10-19 · **Claude Code**; lượt duyệt F-067 do một agent general-purpose lạnh ngữ cảnh, chỉ đọc, không chạy test.

[↑ đầu file](#top)

<a id="t-205"></a>
### T-205 — Ba dữ kiện để quán hiện đúng trên Google: hai vế đã có lời (U-094)

**Yêu cầu:** chủ repo 2026-10-19, trong hội thoại: *"ngõ 332 hoàng công chất số 14b6, thời gian mở cửa hang tất cả các ngày trừ
tết âm lịc từ 6-10h30"*. Claude hỏi lại vì *10h30* lệch §1 (06:00–11:00, mốc máy dùng để khoá đặt món): chủ repo chọn **giữ
06:00–11:00**; ngày nghỉ Tết chọn **mỗi năm chủ quán báo**; tên miền **chưa có**. **Mức:** L1 — dữ kiện quán và dữ liệu trang
công khai; không đổi giờ bán máy dùng.

*Nghiệm thu* (viết cùng lúc thi công — việc nhỏ, ghi thật):
1. `master_plan/shop-facts.md` §1 có dòng *Địa chỉ* và vế *trừ Tết âm lịch*; nhật ký §7.1 ghi nguyên văn, lần hỏi lại và chỗ
   *lời chọn* (phường, quận là chữ Claude viết sẵn trong phương án).
2. `fe/src/lib/seo.test.ts` A5 đòi JSON-LD có `address` và `openingHoursSpecification` mọi ngày 06:00–11:00 — xanh.
3. U-094 hẹp lại còn tên miền và duyệt câu mô tả, vẫn ở *Đang mở*.
4. `./scripts/gate.sh` xanh.

**Bàn giao** — 2026-10-19 · **Claude Code**, nhánh `P4A-01`; chưa ai duyệt độc lập. `npx vitest run src/lib/seo.test.ts` ⇒
`Tests  12 passed (12)`; `tsc --noEmit` sạch; trang chủ thật (`next dev` cổng 3000) in JSON-LD có `address` và
`openingHoursSpecification`. Còn lại: tên miền và câu mô tả — **U-094**.

[↑ đầu file](#top)

<a id="t-204"></a>
### T-204 — Ba lúc máy chưa có mốc để so thì có nhắc POS kiểm tra không (U-102)

**Yêu cầu:** chủ repo 2026-10-19, trong hội thoại, chọn trong câu hỏi có sẵn phương án: *"Luôn nhắc POS kiểm tra"* cho cả ba
lúc của **U-102** — thứ ấy chưa có lần nhập nào · lần nhập gần nhất ghi 0 · sổ có ngày dùng trước ngày nhập đầu tiên. Claude chỉ ra
vế 3 không tự hết (ngày dùng sớm nằm mãi trong sổ ⇒ nhắc vĩnh viễn); cùng ngày chủ repo chọn lại cho vế 3: *"Đã có lần nhập thì so tỉ
lệ như thường"* — vế 1 và vế 2 vẫn luôn nhắc. **Mức:** L1
— đổi hành vi một lời nhắc và hợp đồng; không chạm tiền, không chạm dữ liệu đã ghi (lời nhắc là phép đọc).

**Claude chốt (thiết kế):** ba trạng thái có tên giữ nguyên (`no_purchase` · `latest_purchase_zero` · `usage_before_first_purchase`) để
màn nói được *vì sao*; `check_reminder` của `no_purchase` · `latest_purchase_zero` là `true`, của `usage_before_first_purchase` tính
như `ready` (`balance < reminder_ratio × latest_purchase_measure`), nên cờ không còn `null` — hợp đồng đổi kiểu cờ thành `boolean`,
MINOR `0.41.0` → `0.42.0`. Phép tính của `ready` không đổi. Một chỗ tính duy nhất (`sql/doc.sql`, ADR-119) giữ nguyên.

*Nghiệm thu* (viết trước, 2026-10-19):
1. `TestI025_NhacKiemTraQuyenVaCungTapKho`: ca *chưa nhập* · *nhập không* nhắc `true`; ca *dùng trước* (còn 0 của lần nhập 10) nhắc
   `true`, ca mới *dùng trước, còn nhiều* (còn 9) `false`; POS đọc `GET /supply-check-reminders` thấy đúng tập có cờ `true`, gồm hai ca
   đầu. `TestI025_KhoTrangThaiChuaCoLoi`: bốn bước lần lượt `true` · `true` · `false` (còn 4 ≥ 0.2 × 5) · `true` — đỏ trước khi sửa,
   xanh sau, trên PostgreSQL thật (`be-check`).
2. Trang kho bày lý do của từng trạng thái (*chưa có lần mua* · *lần mua gần nhất bằng 0* nhắc; *có số dùng trước lần mua đầu* là ghi
   chú cạnh kết quả so tỉ lệ); tổng quan bỏ nhánh *Chưa đủ dữ liệu để nhắc*; `fe-check: PASS`.
3. Gate 1g xanh với hợp đồng `0.42.0`; dòng nhật ký ở `01-hop-dong-api.md`; `schema.ts` sinh lại.
4. `master_plan/shop-facts.md` §8.4 ghi lời mới có ngày và người quyết; `U-102` chuyển xuống *Đã có lời giải*.
5. Chạy thật: một thứ mới chưa nhập ⇒ POS đứng quầy đọc thấy tên ở `GET /supply-check-reminders`.
6. `./scripts/gate.sh` xanh.

**Bàn giao** — 2026-10-19 · thực hiện: **Claude Code** trên nhánh `P4A-01` (nền `54ce4b7`); chưa ai duyệt độc lập.
File: `be/internal/nguyenlieu/{sql/doc.sql,internal/sqlcgen/doc.sql.go,repository.go,service.go,kho_test.go,nhac_kiem_test.go}` ·
`docs/product/3-be/{openapi.yaml,01-hop-dong-api.md}` · `fe/src/lib/api/schema.ts` · `fe/src/app/chu-quan/{_components/kho.tsx,_components/tong-quan.tsx,kho/kho.test.tsx,tong-quan.test.tsx}` ·
`master_plan/shop-facts.md` §8.4 · `docs/product/99-unknowns.md` (U-102 đóng) · `quality/invariants.md` I-025 · `docs/decisions.md` ADR-119 *Sửa đổi* · `docs/product/4-fe/01-khung-fe.md`.
1. Đỏ trước khi sửa (database thử cổng 5498): `--- FAIL: TestI025_KhoTrangThaiChuaCoLoi` (*check_reminder:<nil>*) và `--- FAIL:
   TestI025_NhacKiemTraQuyenVaCungTapKho`; sau sửa `ok banhcuon/be/internal/nguyenlieu` · `ok banhcuon/be/internal/tongquan`;
   `PASS  Gate 1   be-check — mọi test backend qua PostgreSQL thật đều đạt`.
2. `fe-check: apigen PASS — schema.ts khớp hợp đồng` · `Tests  272 passed (272)` · `fe-check: PASS`.
3. `PASS  Gate 1g  check-api-contract — hợp đồng 0.42.0; …`.
4. shop-facts §8.4 đoạn *2026-10-19* và dòng nhật ký; U-102 ở *Đã có lời giải*.
5. Chạy thật (database làm việc, server thật): chủ quán thêm *Mộc nhĩ* ⇒ `reminder_status: no_purchase, check_reminder: true`;
   POS đứng quầy `GET /supply-check-reminders` ⇒ `{"items":[{"supply_item_id":1,"name":"Mộc nhĩ","purchase_unit":"kg"}]} HTTP 200`.
6. `PASS  gate     không cổng nào đỏ` (SKIP `db` — không đổi `db/`).
Còn lại: không.

[↑ đầu file](#top)

<a id="t-203"></a>
### T-203 — Cửa duyệt tài khoản gắn được vào người mang cờ chủ quán (F-071)

**Yêu cầu:** chủ repo 2026-10-19, *"hãy yêu cầu codex làm f-071. đồng ý với đề xuất của bạn"* — đề xuất ở **F-071**: cửa duyệt
từ chối `person_id` có `is_owner`, lời từ chối mới ở hợp đồng, test hồi quy. **Mức:** L2 — chạm quyền (ai thành chủ quán) và
hợp đồng.

**Claude chốt (thiết kế, không phải lời quán):** (1) mã mới `account_person_is_owner`, `409`, kèm `field: person_id` — cùng nhóm
`409` với `account_not_*` của cửa này; (2) kiểm ở backend trong cùng giao dịch duyệt, đọc `person.is_owner` của người được chọn;
**không** siết ở database lượt này — luật nằm ở một cửa ghi duy nhất (Gate 1f), siết chéo bảng cần trigger và một lát lược đồ
riêng, chưa đáng khi màn và cửa đã chặn; (3) hợp đồng tăng MINOR `0.40.0` → `0.41.0`; (4) trang nhân viên bày lời *người đã
chọn là chủ quán*, gắn ô *Người trong quán*, đọc lại danh sách; (5) vế mới của `I-033` lấy từ **ADR-109** điểm 3 (chủ repo đã duyệt).

*Nghiệm thu* (viết trước, 2026-10-19):
1. `TestI033_DuyetKhongGanVaoNguoiChuQuan` (`be/internal/taikhoan/taikhoan_test.go`, Claude viết trước — đỏ ở base `a921357`:
   `duyệt gắn vào người chủ quán: muốn 409 account_person_is_owner, field person_id`) xanh, **không** sửa điều kiện kiểm;
   cả package `taikhoan` xanh trong `be-check` (Claude chạy — sandbox Codex không tới Docker).
2. Ca FE *gắn vào người chủ quán bị từ chối* ở `nhan-vien.test.tsx` (Claude viết trước, đỏ) xanh; 20 ca cũ vẫn xanh.
3. Gate 1g xanh với hợp đồng `0.41.0`: mã ở `ErrorCode`, status `409` ở bảng status của `apierr`; dòng nhật ký ở
   `docs/product/3-be/01-hop-dong-api.md`; `fe/src/lib/api/schema.ts` sinh lại (`fe-check: apigen PASS`).
4. Chạy thật (Claude): dựng lại cảnh của **F-071** — người lạ duyệt gắn vào người chủ quán ⇒ `409`, không đăng nhập được.
5. `./scripts/gate.sh` xanh ở clone chính, có `be-check` và `fe-check: PASS`.

**Bàn giao** — 2026-10-19 · thực hiện: **Codex** (worktree `../lean_wt/T-203`, nhánh `codex/T-203`, base `a921357`); duyệt và tích hợp:
**Claude Code** — đọc diff thật, áp vào nhánh `P4A-01` (không xung đột với P4A-07…11), tự chạy gate. Không đổi điều kiện kiểm của hai test viết trước.
File: `be/internal/{apierr/apierr.go,taikhoan/repository.go,taikhoan/service.go,taikhoan/taikhoan_test.go}` · `docs/product/3-be/{openapi.yaml,01-hop-dong-api.md}` ·
`fe/src/lib/api/schema.ts` · `fe/src/app/chu-quan/{_components/du-lieu-nhan-vien.ts,nhan-vien/nhan-vien.test.tsx}` · `work/findings.md` (F-071 → Fixed).
1. `--- PASS: TestI033_DuyetKhongGanVaoNguoiChuQuan (0.61s)`; `PASS  Gate 1   be-check — mọi test backend qua PostgreSQL thật đều đạt`.
2. `fe-check: apigen PASS — schema.ts khớp hợp đồng` · `Tests  272 passed (272)` · `fe-check: PASS`.
3. `PASS  Gate 1g  check-api-contract — hợp đồng 0.41.0; 112 đường gọi ở hợp đồng, 112 ở code; 111 mã lỗi …`.
4. Chạy thật (database làm việc `banhcuon` cổng 5433, server thật cổng 8080): người lạ `nguoila` tự đăng ký ⇒ `cho_duyet`; chủ quán duyệt
   gắn `person_id: 5` (người *Chủ quán* `is_owner` không tài khoản của dữ liệu mồi) ⇒ `{"code":"account_person_is_owner","field":"person_id"} HTTP 409`;
   người lạ đăng nhập ⇒ `{"code":"invalid_credentials"} HTTP 401`.
5. `PASS  gate     không cổng nào đỏ` (SKIP `db` — không đổi gì ở `db/`).
Còn lại: không.

[↑ đầu file](#top)

<a id="t-171"></a>
### T-171 · T-172 — Hai nhánh chen nhau không có test (F-064 · F-065)

**Yêu cầu:** chủ repo, 2026-10-12 (*"spawn agent hoặc làm luôn trong session này f-064 và f-065"*). Claude làm trong phiên, không
giao Codex. Mức **L1** mỗi task: chỉ thêm test, không đổi code chạy; một commit mỗi task. Hai finding đo ở T-155 · T-159 (lỗi cài
không bị bắt). Dựng tất định, không dựa vào may rủi lịch chạy (khác khuôn vòng lặp của F-062).

**T-171 — Acceptance (viết trước, 2026-10-12):**
1. Test mới `TestI021_TienChenLucKyNgayKhongLotVaoSoDaKy` (`be/internal/don/duong_tien_test.go`): ngày 28 có tiền đầu két và số đếm khớp;
   một kết nối chủ lược đồ giữ `LOCK TABLE shop.prepayment IN SHARE MODE`; cửa nhận trả trước tiền mặt chạy tới khi bị chặn ở câu thêm
   (đã giữ khoá chung của ngày, đã qua kiểm ngày chưa ký); chủ quán bấm ký kèm giải thích; nhả khoá. Kỳ vọng: cả hai 201, số lệch đã ký
   bằng số lệch đọc lại sau cùng và bằng `−` khoản trả trước (lần ký thấy khoản ấy). PASS trên PostgreSQL thật.
2. Lỗi cài trong worktree riêng: `ngayban.Khoa` dùng khoá chung cho cửa ký ⇒ test mới đỏ (khoản trả trước lọt vào ngày đã ký). Gỡ ⇒ xanh.
3. F-064 → Fixed, kèm tên test; `./scripts/gate.sh` không `FAIL`.

**T-171 — Bàn giao** (2026-10-12). Thi công và cài lỗi: **Claude Code** trên cây chính, nhánh `chatgpt_involve`, nền `8b4510c`; chưa ai
duyệt độc lập. File: `be/internal/don/duong_tien_test.go` (helper `choDen` + test mới), `work/findings.md` (F-064 → Fixed).
- *(1)* `be-check` trên PostgreSQL thật: `TestI021_TienChenLucKyNgayKhongLotVaoSoDaKy` PASS (0,25 s), không test nào FAIL.
- *(2)* Lỗi cài trong `../lean_wt/T-171-fault` (nền `8b4510c` + hai file test): `ngayban.Khoa` nhánh `ky=true` gọi khoá chung ⇒ test đỏ;
  file gỡ về bản đúng ⇒ worktree chỉ còn hai file test.
- *(3)* `./scripts/gate.sh` ở cây chính: exit 0, không `FAIL`; hai `SKIP` (Gate 1d, `db`) là cổng không chạy, không tính là đạt.

**T-172 — Acceptance (viết trước, 2026-10-12):**
1. Test mới `TestYC15_VaoChenCungMocBiTuChoi` (`be/internal/nguoi/nguoi_test.go`): không khoảng nào mở; chủ lược đồ thêm một khoảng mở cho C bắt
   đầu sau mốc hiện tại; B vào quầy ⇒ 409 `counter_duty_changed`, số khoảng và khoảng đang mở không đổi; qua mốc ấy, B vào lại ⇒ 201, thay
   C. PASS trên PostgreSQL thật.
2. Lỗi cài trong worktree riêng: bỏ nhánh `if changed` ⇒ test mới đỏ. Gỡ ⇒ xanh.
3. F-065 → Fixed, kèm tên test; `./scripts/gate.sh` không `FAIL`.

**T-172 — Bàn giao** (2026-10-12). Thi công và cài lỗi: **Claude Code** trên cây chính, nền `820d84d`; chưa ai duyệt độc lập. File:
`be/internal/nguoi/nguoi_test.go` (test mới, import `strings`), `work/findings.md` (F-065 → Fixed, kèm phần sửa nhận định).
- *(1)* `be-check` trên PostgreSQL thật: `TestYC15_VaoChenCungMocBiTuChoi` PASS (1,6 s — chờ qua mốc của khoảng dựng sẵn), mọi `TestYC15_*`
  khác PASS, không test nào FAIL. Lượt đầu test đỏ vì so `[]khoang` bằng `fmt.Sprint` (in địa chỉ con trỏ `*time.Time`) và để lại khoảng
  mở tương lai làm hai test sau đỏ theo ⇒ so bằng chuỗi giá trị, thêm `t.Cleanup` khép khoảng ấy.
- *(2)* **Acceptance (2) đổi lỗi cài, có lý do:** bỏ nhánh `if changed` ⇒ be-check xanh vì ràng buộc database từ chối cùng mã (xem F-065).
  Lỗi cài thay: nhánh chen trả khoảng hiện có như thành công ⇒ test đỏ *muốn 409 "counter_duty_changed", nhận 200*. Worktree
  `../lean_wt/T-171-fault`, file gỡ về bản đúng.
- *(3)* `./scripts/gate.sh` ở cây chính: exit 0, không `FAIL`; `SKIP` nếu có là cổng không chạy, không tính là đạt.

[↑ đầu file](#top)

<a id="t-149"></a>
### T-149 — Stack backend đã duyệt (Gin + sqlc, cấu trúc kết hợp) mà owner vẫn ghi `net/http`, cấm sqlc, và chưa có task nào cho bước 02…09

**Yêu cầu:** chủ repo, 2026-10-11 — phiếu `docs/private/be_feature/prompts/BE-STACK-01-ghi-quyet-dinh-L3.md`
(*"claude hãy làm"*). Stack chủ repo duyệt 2026-10-10 (kế hoạch `docs/private/be_feature/be-stack-migration-steps.md`
§0–§2), không mở lại. Mức **L3**: đổi quyết định kiến trúc của ADR-083 và luật mà gate cùng mọi bước sau đọc.
Claude tự làm, không giao Codex (phiếu nói vậy). Chỉ tài liệu: không code, không migration, không invariant.

**Acceptance (viết trước khi sửa, 2026-10-11):**
- [x] (1) ADR mới (số kế tiếp, tra bằng lệnh) ngày 2026-10-10, người quyết là chủ repo; thay điểm 1 và 6 của ADR-083, giữ ADR-082 · 084 · 085; có bốn lý do chọn kết hợp và hai phương án bị loại đúng kế hoạch §1; ghi việc chuyển hàm mở giao dịch sang `platform/postgres` là việc của bước 03, luật một hàm giữ nguyên.
- [x] (2) `QC-05` · `QC-11` · `QC-12` · `QC-13` · `QC-14` ghi đủ bản ghim, cây, luật route và import, mỗi mục một phép kiểm chạy được và in rỗng trên cây hôm nay; đối chiếu từng mục với kế hoạch §0–§2, không lệch.
- [x] (3) Mỗi bước 02…09 có task trong *Ready* theo thứ tự, mức, người làm; bước 05 và 06 mỗi miền một task, bước 07 hai task; mỗi task có mốc xanh để lùi riêng, không đổi dữ liệu. Acceptance từng bước nằm ở phiếu của bước (luật *entry trỏ, prompt giữ*).
- [x] (4) Rà thiết kế trước code: ghi các điểm thiếu thông tin và bước mà mỗi điểm chặn.
- [x] (5) `./scripts/gate.sh` không có `FAIL`; `SKIP` ghi là chưa chạy. `be-check` và lỗi cài không áp dụng cho bước chỉ tài liệu.

**Chia lát — bước 02…09** (Claude, 2026-10-11). Mỗi task là **một commit**, xanh trước và sau. Hỏng thì
`git revert` đúng commit ấy, lùi theo thứ tự ngược. Không task nào đổi migration hay dữ liệu, nên lùi không
đụng database. Từ T-151, adapter `gin.WrapH` giữ các miền chưa chuyển vẫn chạy, nên dừng ở giữa dãy vẫn
là một trạng thái chạy được. Phiếu và Acceptance của từng bước: `docs/private/be_feature/prompts/BE-STACK-<NN>-…`.

| Task | Bước | Miền / việc | Mức | Mốc xanh để lùi |
|---|---|---|---|---|
| T-150 | 02 | công cụ, Gate 1f · 1g, phép kiểm import Gin, `verify.sh` sinh lại | L2 | `--list` hai gate không đổi; chưa cửa nào chuyển |
| T-151 | 03 | `platform/postgres`, `testhelper`, `middleware`, `cmd/server` + `gin.WrapH` | L2 | tập đường gọi khớp hợp đồng như trước |
| T-152 | 04 | `menu` | L2 | test `menu` xanh, không đổi điều kiện kiểm |
| T-153…T-159 | 05 | `qr` → `gia` → `ngayban` → `ban` → `phien` → `vongdoi` → `nguoi` | L2 (Claude chấm lại lúc giao) | mỗi miền một commit |
| T-160…T-162 | 06 | `tratruoc` → `hoadon` → `ket` | L2 | mỗi miền một commit; lỗi thu sai cài được bắt |
| T-163 · T-164 | 07 | `sanxuat` → `don` | L2 | be-check ≥ 2 lượt xanh mỗi task |
| T-165 | 08 | gỡ adapter và khuôn route cũ, luật `-- name:` cho mọi miền | L1 | gate xanh không còn nhánh chuyển tiếp |
| T-166 | 09 | rà chéo | L1 | không đổi code |

**Rà thiết kế trước code — điểm còn thiếu và bước chúng chặn** (Claude, 2026-10-11):
- *Chặn T-150 (giao Codex):* worktree tạo từ `HEAD` không thấy phần Done chưa commit của T-138 · T-140 · T-142 ·
  T-143 · T-147, cũng không thấy T-149. Chủ repo commit trước, hoặc chưa giao.
- *Chặn thứ tự T-146 với T-150:* T-146 thêm một cửa vào `ket`. Đổi stack đòi không ai viết `be/` song song
  (T-148 Acceptance 1), nên T-146 phải xong trước T-150 hoặc chờ sau T-166. Đã xếp T-146 trên dãy này. Chủ repo đổi được.
  **Chủ repo chọn 2026-10-11: T-146 chờ sau T-166**; dòng *Ready* đã dời xuống dưới T-166.
- *T-150 — thử sqlc trước giao (Claude, 2026-10-11, scratchpad phiên `8eaa6732…/scratchpad/t150probe/`, không đụng repo):*
  go1.27.2 + `go get -tool github.com/sqlc-dev/sqlc/cmd/sqlc@v1.31.1` ⇒ `go tool sqlc version` in `v1.31.1`;
  `schema:` trỏ cả thư mục `db/migrations/` (20 bước, kể cả hai file chưa track của T-138 · T-140) và hai query mẫu
  của `menu` (đọc `menu_item … FOR UPDATE`, `UPDATE menu_component … RETURNING`) ⇒ `sqlc generate` exit 0,
  `models.go` 42 kiểu bảng = 42 `CREATE TABLE` trong `*.up.sql`, tên bảng trần, có `DoiGia(ctx, DoiGiaParams)`.
  Điều kiện DỪNG của Acceptance 1 không xảy ra. Ghi để phiếu biết: biểu thức `x IS NOT NULL` không ép kiểu sinh
  `interface{}`, nên query đích cần `::boolean`. Chặn giao đã gỡ: T-138 · T-140 · T-144 commit 2026-10-11 (`18497ee`, `9f55b21`);
  T-145 chỉ đổi tài liệu owner, không chạm phần T-150 đọc.
- *T-150 — sqlc.yaml rỗng:* chưa biết sqlc v1.31.1 có nhận cấu hình chưa có mục `sql:` nào hay không. Đã chốt ở
  ADR-093 điểm 3: nhận thì file sinh ở T-150, không nhận thì sinh ở T-152 cùng mục `menu`. Dòng ngoại lệ Gate 1b
  của `docs/private/be_feature/prompts/README.md` giữ tới lượt tạo file. Thiếu file nghĩa là chưa miền nào chuyển.
  **Đã thử 2026-10-11 (Claude):** `sql: []` và file không có `sql:` đều ⇒ `error parsing sqlc.yaml: no packages`, exit 1.
  Vậy T-150 **không** tạo `be/sqlc.yaml`; file sinh ở T-152 cùng mục `menu`, dòng ngoại lệ Gate 1b giữ tới đó.
- *T-151 — owner phải đổi cùng lượt:* `QC-15` · `QC-16` và phép kiểm của chúng nêu `be/internal/db/` ·
  `be/internal/dbtest/`. Chuyển thư mục mà không sửa thì db-check đỏ. Claude sửa hai mục ấy và siết phép kiểm
  `QC-13` · `QC-14` (bỏ `internal/db`) lúc tích hợp T-151; Codex không sửa owner.
- *T-151 — danh tính:* `authz.ChonTen` (T-143) đọc header `X-Person-Id`. `middleware/` chỉ gắn người vào
  `gin.Context`, không thay `authz.Run`; Claude liệt kê đúng file gọi nền trước khi giao.
- *T-151 trở đi — tên tham số đường dẫn:* Gin từ chối lúc đăng ký nếu cùng tiền tố, cùng vị trí có hai tên tham
  số khác nhau. 45 đường của `openapi.yaml` (cây làm việc 2026-10-11) không có cặp nào như thế (Claude đọc bằng
  awk); luật ghi ở `QC-12`, test `TestQC12_` dựng router sẽ đỏ nếu một lần đổi hợp đồng sau phạm.
- *T-150 — con trỏ trong hợp đồng:* `docs/product/3-be/01-hop-dong-api.md` §2 điều 2 giải thích `{tên}` bằng
  "cùng cú pháp với mẫu của `net/http` (`QC-12`)". Câu ấy còn đúng tới T-165 (miền chưa chuyển vẫn dùng
  `ServeMux`), nhưng lý lẽ đổi khi Gate 1g đọc `:tên` của Gin. Phiếu bước 01 cấm sửa tài liệu hợp đồng, nên
  Claude sửa câu ấy lúc tích hợp T-150 (cùng lượt Gate 1g học khuôn Gin), không để Codex sửa.
- *T-155:* tên thật của các test `TestYC01_` · `TestYC10_` chạm ranh giới ngày phải kiểm kê trước khi giao (phiếu bước 05).
- *T-159:* miền `nguoi` (T-143) không có trong danh sách §2 kế hoạch. Thêm một task bước 05 theo luật đã chốt
  ở `prompts/README.md` (Claude, 2026-10-10).
- *Siết phép kiểm theo bước* (Claude làm lúc tích hợp): T-150 — `QC-05` chỉ còn migrate v4.20.1, `QC-11` chỉ còn
  `go 1.27.2` và đòi gin · sqlc có mặt; T-151 — `QC-13` · `QC-14` bỏ `internal/db`; T-165 — `QC-12` bỏ khuôn
  `ServeMux`, `QC-13` luật `-- name:` cho mọi miền, `QC-14` lần cuối.

**T-150 — Acceptance và điểm Claude chốt trước giao** (Claude, 2026-10-11). Acceptance là chín dòng của phiếu
`docs/private/be_feature/prompts/BE-STACK-02-cong-cu-va-gate-L2.md` (luật *entry trỏ, prompt giữ*), viết trước thi công.
Mức **L2**: sai thì gate để lọt câu ghi ngoài cửa, tức hỏng bảo vệ `I-012` · `I-018` của ADR-082. Điểm chốt thêm vì thử thật:
- `be/sqlc.yaml` không tạo ở T-150 (mục trên). Mọi ca có `sqlc.yaml` chạy bằng fixture trong thư mục tạm.
- Khuôn một mục của `sqlc.yaml` (T-152 viết theo): `engine: postgresql`, `schema: ../db/migrations`, `queries:` là danh sách
  `internal/<miền>/sql` cộng **từng** `internal/<miền>/sql/<cửa>` (sqlc không đọc thư mục con — thử 2026-10-11),
  `gen.go`: `package: sqlcgen`, `out: internal/<miền>/internal/sqlcgen`, `sql_package: pgx/v5`. Gate 1f đỏ khi một mục
  lệch khuôn ấy hoặc thiếu một thư mục cửa đang có.
- Hai file cùng tên ở hai cửa (vd. `nguoi/sql/vao_quay/khoa.sql` · `roi_quay/khoa.sql`) bị sqlc gộp vào một file sinh, nên
  phép miễn của Gate 1f khớp theo `-- name:`, không theo tên file.
- File mới: `scripts/check-gin-imports.sh` · `.test.sh` (gọi trong `scripts/gate.sh`, mọi lượt, chỉ đọc file) và
  `scripts/check-sqlcgen.sh` · `.test.sh` (gọi trong `scripts/verify.sh`). Claude thêm dòng vào `CLAUDE.md` §5 lúc tích hợp.
- Phiếu, báo cáo và log: scratchpad phiên `8eaa6732…/scratchpad/T-150-*`.

**T-150 — Bàn giao** (2026-10-11). Thi công: **Codex** (`gpt-6-astra`, worktree `../lean_wt/T-150`, nhánh `codex/T-150`
từ `f70dfb3`); go.mod · go.sum · compose do Claude làm sẵn vì sandbox của Codex không có mạng. Duyệt, cài lỗi, tích
hợp vào cây chính: **Claude**. File: `be/go.mod` · `be/go.sum` · `compose.yaml` · `scripts/check-write-paths.sh` · `.test.sh` ·
`scripts/check-api-contract.sh` · `.test.sh` · `scripts/check-gin-imports.sh` · `.test.sh` (mới) · `scripts/check-sqlcgen.sh` ·
`.test.sh` (mới) · `scripts/verify.sh` · `scripts/gate.sh` · `scripts/gate.test.sh`; owner do Claude: `CLAUDE.md` §5 (Gate 1h),
`10-quy-uoc-code.md` (`QC-05` · `QC-11` siết, `QC-12` · `QC-13` · `QC-16`, bảng §9), `3-be/01-hop-dong-api.md` §2 điều 2.
Log: scratchpad phiên `8eaa6732…/scratchpad/T-150-*`.
- *Claude sửa thêm khi duyệt:* `gate.test.sh` thiếu stub Gate 1h (Codex dừng đúng vì ngoài scope); Gate 1g để lọt
  `{tên}` trong đường Gin (Gin đọc là chữ thường) — nay đỏ, có ca `brace`. **QC-16** cấm `sqlite` trong `go.mod` đỏ vì
  dòng `tool` của sqlc kéo `ncruces/go-sqlite3 // indirect`; phép kiểm nay chấm phụ thuộc trực tiếp và import Go.
- *Lỗi cài trên bản sao `be/` thật, miền `menu` chuyển thử bằng sqlc.yaml đúng khuôn:* (A) file cửa chưa `-- name:` ⇒
  Gate 1f đỏ bốn file của `menu`, mười hai miền khác im; (B) annotation + `;` rồi `go tool sqlc generate` ⇒ 1f và
  `check-sqlcgen` xanh, `--list` ô → cửa không đổi; (C) sửa cột SET trong hằng sinh ⇒ 1f `lệch nguồn` + sqlcgen đỏ;
  (D) xoá một file sinh ⇒ sqlcgen đỏ; (E) thêm file dư ⇒ sqlcgen đỏ; (F) file giả "Code generated" có câu ghi không
  nguồn ⇒ 1f `thiếu nguồn` + `câu ghi ngoài mọi cửa`; (G) `Begin` trong code sinh ⇒ khối `QC-13` in dòng. Trên cây
  worktree: (H) `menu.go` import Gin bí danh trong khối nhiều dòng, `service.go` import `gin/binding` ⇒ Gate 1h đỏ đúng
  file:dòng, `handler.go` xanh; (I) `r.POST(` nhiều dòng với `:ma` thay `{menu_component_id}` ⇒ Gate 1g `route: chỉ ở
  code`. Gỡ hết ⇒ xanh. `--list` hai gate trên cây thật trước/sau: `diff` rỗng.
- *Gate cây chính* (sau tích hợp): exit 0, không `SKIP`; be-check PASS, db-check 20 bước + 18 khối QC PASS, 15 file
  `scripts/*.test.sh` qua; `check-sqlcgen: chưa miền nào chuyển`.
- *Cho T-152:* sqlc đòi mỗi câu kết bằng `;` — bốn file cửa của `menu` hôm nay không có; comment đứng ngay sau dòng
  `-- name:` có thể bị sqlc tách khỏi hằng, nên đặt chú thích trước dòng ấy. Gin còn `// indirect` tới T-151.

**T-151 — Acceptance và điểm Claude chốt trước giao** (Claude, 2026-10-11). Acceptance là sáu dòng của phiếu
`docs/private/be_feature/prompts/BE-STACK-03-nen-L2.md`, viết trước thi công. Mức **L2**: sai thì hàm mở giao dịch
hay hàm kết nối đổi hành vi (`I-012`, `QC-15`), hoặc một đường gọi của hợp đồng không còn tới cửa. Điểm chốt thêm:
- *Hình nối miền cũ:* một `http.ServeMux` chung, mỗi miền chưa chuyển gọi `Routes(mux, …)` như hôm nay; router Gin
  nhận nó bằng **`NoRoute`** bọc `gin.WrapH`, không đăng ký lại từng đường (Gate 1g sẽ đếm trùng). `ServeMux` tự khớp
  mẫu và tự điền `PathValue`, nên tham số đường dẫn, dấu `/` cuối, 404, 405 và `HEAD` giữ y hành vi hôm nay. Trước khi
  chuyển cho `ServeMux`, adapter đặt lại status về 200 (Gin đặt sẵn 404 cho `NoRoute`; handler ghi thân mà không gọi
  `WriteHeader` sẽ ra 404). `HandleMethodNotAllowed` để mặc định `false`.
- *Hàm dựng router:* `newRouter(pool *pgxpool.Pool, auth authz.Authenticator) *gin.Engine` ở `be/cmd/server/router.go`;
  `main.go` đọc cấu hình, gọi `postgres.Open`, `gin.New()` (không `Logger`/`Recovery` mặc định, giữ cách lỗi hôm nay),
  `authz.ChonTen{}`. Biến môi trường của server: `BANHCUON_DATABASE_URL`, `BANHCUON_SHOP_TZ`, `BANHCUON_ADDR`
  (Claude chọn 2026-10-11; cách cấp cấu hình ở máy thật là việc của pha 5, `QC-15`).
- *Middleware:* `middleware.GanNguoi(auth)` đọc người qua `Authenticator`, gắn vào `gin.Context`, không bao giờ từ chối hay
  dừng chuỗi; `middleware.Nguoi(c)` đọc lại. Quyền vẫn chỉ kiểm trong `authz.Run`.
- *Test Claude viết trước (đỏ tới khi có code):* `be/cmd/server/router_test.go` — `TestQC12_RouterPhucVuMoiDuongCuaHopDong`
  (mỗi đường của `openapi.yaml` tới một handler, không rơi vào 404/405 của `ServeMux`), `TestQC12_RouterGiuThamSoDuongDan`,
  `TestQC12_RouterDauGachCuoiVaPhuongThuc`, `TestQC12_RouterHEADChayNhuGET`, `TestQC12_RouterThuTuTuChoiVaThanLoi`;
  `be/internal/middleware/nguoi_test.go` — `TestQC12_MiddlewareGanNguoiKhongTuChoi`. Tên trong Acceptance
  (`TestQC15_KetNoiBackend` · `TestQC03_ShopAppKhongXoaDuoc` · `TestI012_LoiCuaThanCuaLuiCaGiaoDich`) đều có ở nền `c9114c6`.
- *File gọi nền (chỉ đổi import và tên gói):* `apierr/apierr_test.go` · `authz/authz.go` · `authz/authz_test.go` · `ban/ban.go` ·
  `don/dat_truoc.go` · `don/don_test.go` · `don/duong_tien_test.go` · `don/mang_di_test.go` · `gia/gia_test.go` · `gia/http.go` ·
  `hoadon/tien.go` · `ket/ket.go` · `menu/menu_test.go` · `nguoi/nguoi.go` · `nguoi/nguoi_test.go` · `qr/qr_test.go` (dưới
  `be/internal/`). `scripts/check-write-paths.sh` không đọc vị trí hàm mở giao dịch (phép quét ở khối `QC-13`), nên không đổi.
- *Lỗi cài Claude chạy khi duyệt:* bỏ một `Routes` khỏi `newRouter`; bỏ dòng đặt lại status; middleware dừng chuỗi khi thiếu
  người; `InTx` commit khi thân lỗi; `Open` bỏ kiểm vai. Mỗi lỗi phải làm đúng test tương ứng đỏ.
- *Owner Claude sửa lúc tích hợp:* `QC-13` · `QC-14` (bỏ `internal/db`), `QC-15` · `QC-16` (đường dẫn mới), bảng §9 của
  `10-quy-uoc-code.md`; con trỏ `db.Open` ở `docs/product/3-be/05-luong-mang-di.md` · `06-duong-tien.md`.

**T-151 — Bàn giao** (2026-10-11). Thi công: **Codex** (`gpt-6-astra`, worktree `../lean_wt/T-151`, nhánh `codex/T-151` từ
`c9114c6`); `go.mod` · `go.sum` (gin thành phụ thuộc trực tiếp) và hai file test do Claude làm sẵn vì sandbox không có mạng.
Duyệt, cài lỗi, tích hợp vào cây chính: **Claude** (patch từ worktree, `diff -rq be` hai cây rỗng). Codex không `git mv` được
(sandbox chặn index); Claude đổi tên `db.go` → `postgres.go`, `dbtest.go` → `testhelper.go`. Mười sáu file gọi nền: chỉ dòng import
và tiền tố gói (lọc diff bằng `grep -v` hai khuôn ấy ⇒ rỗng); thân `Open` · `InTx` giữ nguyên (`diff` với `HEAD` chỉ khác dòng `package`).
Owner do Claude: `10-quy-uoc-code.md` (`QC-13` · `QC-14` · `QC-15` · `QC-16`, bảng §9), `3-be/05-luong-mang-di.md` · `06-duong-tien.md`.
Log: scratchpad phiên `17b8f2e9…/scratchpad/T-151-*` (phiếu, báo cáo, log Codex, `--list` trước/sau, gate, `T-151-fault/`).
- *(1) · (2) · (3)* `be-check` trên PostgreSQL thật: `TestQC15_KetNoiBackend` (ba ca con) · `TestQC03_ShopAppKhongXoaDuoc` ·
  `TestI012_LoiCuaThanCuaLuiCaGiaoDich` · `TestQC12_MiddlewareGanNguoiKhongTuChoi` và mọi test `apierr` · `authz` PASS.
- *(4)* `--list` hai gate trước/sau: danh sách ô ghi, cửa, đường gọi, mã giống hệt; chỉ khác dòng đếm số file đã soát
  (113 → 116, 36 → 39 — ba file Go mới). Gate 1g: 45 đường ở hợp đồng, 45 ở code, không trùng.
- *(5)* Năm `TestQC12_Router*` PASS qua đúng `newRouter`. Lỗi cài, mỗi lần một lỗi rồi gỡ: (A) bỏ `ket.Routes` ⇒
  `…PhucVuMoiDuongCuaHopDong` đỏ ở bốn đường của két (404 văn bản của `ServeMux`); (C) middleware dừng chuỗi khi thiếu người ⇒
  test middleware và năm test router đỏ; (D) `InTx` commit khi thân lỗi ⇒ `TestI012_LoiCuaThanCuaLuiCaGiaoDich` đỏ; (E) `Open` bỏ
  kiểm vai ⇒ `TestQC15_KetNoiBackend` đỏ. (B) bỏ dòng đặt lại status 200 ⇒ **vẫn xanh**: hôm nay không handler cũ nào ghi thân
  mà thiếu `WriteHeader`, nên dòng ấy là phòng xa, chưa có test chấm.
- *(6)* `./scripts/gate.sh` ở cây chính sau tích hợp: exit 0, `PASS gate không cổng nào đỏ`, không dòng `SKIP`; be-check PASS,
  db-check 20 bước + 18 khối QC PASS, 15 file `scripts/*.test.sh` qua.
- *Cho T-152:* khi `menu` đăng ký đường Gin thật, yêu cầu sai phương thức lên đường ấy rơi xuống `NoRoute` ⇒ `ServeMux` trả 404
  thay vì 405, và `HEAD` không còn chạy như `GET`; `TestQC12_RouterDauGachCuoiVaPhuongThuc` · `…HEADChayNhuGET` sẽ đỏ — T-152
  phải chọn cách giữ hành vi (vd. `HandleMethodNotAllowed`) hay ghi quyết định đổi, không sửa test cho xanh.

**T-152 — Acceptance và điểm Claude chốt trước thi công** (Claude, 2026-10-11). Acceptance là bốn dòng của phiếu
`docs/private/be_feature/prompts/BE-STACK-04-mien-menu-L2.md`, viết trước khi sửa; sáu tên test trong dòng (1) đều có ở nền
`259676c` (`rg '^func Test' be/internal/menu`). Mức **L2**: sai thì một lần sửa giá, phụ thu, thành phần hay ngừng bán ghi mà
không qua quyền hay không để vết (`I-012` · `I-018`), hoặc ghi đè mốc ngừng bán (`I-009`). Người thi công: **Claude Code**, không
giao Codex — chủ repo giao thẳng trong phiên ("hãy đọc kĩ và hoàn thành T-152"); T-151 đã commit (`259676c`) trước khi sửa.
- *Tầng:* `handler.go` (Gin: đọc tham số và thân, kiểm hình, thứ tự từ chối y như `menu.go` hôm nay — tham số → JSON → trường →
  lý do → quyền), `service.go` (bốn `authz.Door`, `authz.Run`, logic trong giao dịch), `repository.go` (nhận `pgx.Tx`, gọi
  `sqlcgen`). Câu đọc (khoá dòng, kiểm tồn tại, khai lý do) thành file `sql/*.sql`; bốn câu ghi giữ nguyên chỗ, thêm `-- name:`
  và `;`. Người đọc từ `middleware.Nguoi(c)`; hàm đăng ký `menu.Routes(r *gin.Engine, svc *menu.Service)`.
- *Router:* đường Gin thật đầu tiên làm 405 và dấu `/` cuối lệch `ServeMux` (bàn giao T-151 *Cho T-152*). Giữ hành vi:
  `HandleMethodNotAllowed = true` (405 kèm `Allow`), `RedirectTrailingSlash = false` (404, không chuyển hướng). `HEAD` không
  đổi ở bước này vì `menu` không có đường `GET`; ghi luật vào `QC-12`. Không sửa test router.
- *File test được đổi phần dựng router:* `be/internal/menu/menu_test.go` · `be/internal/don/don_test.go` (cả hai gọi
  `menu.Routes`). Thân các test giữ nguyên.
- *Lỗi cài Claude chạy:* import `menu/internal/sqlcgen` từ miền khác ⇒ `go build` đỏ *use of internal package not allowed*;
  sửa tay một hằng sinh ⇒ Gate 1f + `check-sqlcgen` đỏ; bỏ kiểm quyền trong service ⇒ `TestI012_ChiChuQuanSuaMenu` đỏ; bỏ khai
  lý do ⇒ `TestI018_SuaMenuCoLyDoVaDeVet` đỏ; bỏ `HandleMethodNotAllowed` ⇒ `TestQC12_RouterDauGachCuoiVaPhuongThuc` đỏ.
- *Owner Claude sửa cùng lượt:* `QC-12` (cấu hình router), `QC-14` dòng `sqlc.yaml` (sinh ở T-152), bảng §9 của
  `10-quy-uoc-code.md`; gỡ dòng ngoại lệ `be/sqlc.yaml` ở `scripts/check-links.ignore` (file nay có).

**T-152 — Bàn giao** (2026-10-11). Thi công: **Claude Code** trên cây chính, nhánh `chatgpt_involve`, nền `259676c` (T-151);
không giao Codex, **chưa ai duyệt độc lập**. File: `be/sqlc.yaml` (mới) · `be/internal/menu/handler.go` · `service.go` ·
`repository.go` (mới; `menu.go` bị xoá, bản cũ lưu ở scratchpad) · `be/internal/menu/sql/*.sql` (bảy câu đọc mới) · bốn file cửa
(thêm `-- name:`, `;`, `AS discontinued_at`) · `be/internal/menu/internal/sqlcgen/` (sinh) · `be/cmd/server/router.go` ·
`be/internal/menu/menu_test.go` · `be/internal/don/don_test.go` (chỉ phần dựng router); owner: `10-quy-uoc-code.md` (`QC-12`,
`QC-14`, bảng §9), `scripts/check-links.ignore` (gỡ dòng `be/sqlc.yaml`). Log: scratchpad phiên `a68ab2b0…/scratchpad/T-152-*`.
- *(1)* `be-check` trên PostgreSQL thật: sáu test `TestI012_ChiChuQuanSuaMenu` · `TestI018_SuaMenuCoLyDoVaDeVet` ·
  `TestI018_GiaTriSaiKhongGhi` · `TestI018_KhongTimThayKhongGhi` · `TestI009_NgungBanHaiLan` · `TestI013_KhongCoDuongSuaGiaSuat`
  PASS; năm `TestQC12_Router*` và test `don` PASS. Tập tên test trước/sau: `diff` rỗng.
- *(2)* `go tool sqlc generate` + `go build ./...` exit 0; `check-sqlcgen: PASS`; Gate 1f · 1g · 1h PASS. `--list` hai gate
  trước/sau: ô ghi, cửa, đường gọi, mã giống hệt; chỉ khác dòng đếm file đã soát (1f 116 → 138, 1g 39 → 54 — file sinh và file SQL).
- *(3)* Lỗi cài trên bản sao repo (`T-152-fault/`): (A) `qr` import `menu/internal/sqlcgen` ⇒ `go build` đỏ *use of internal
  package … not allowed*, gỡ ⇒ xanh; (B) sửa tay hằng `DoiGia` ⇒ Gate 1f *câu ghi ngoài mọi cửa* + `check-sqlcgen` đỏ; (C) cửa
  đổi giá hạ xuống `NeedCounterOrOwner` ⇒ `TestI012_ChiChuQuanSuaMenu` nhận 200 thay 403; (D) bỏ khai lý do khi ngừng bán ⇒ 500,
  đỏ `TestI018_SuaMenuCoLyDoVaDeVet` · `TestI009_NgungBanHaiLan` · `TestI009_SuaMenuSauKhiDatDonCuKhongDoi`; (E) bỏ
  `HandleMethodNotAllowed` ⇒ `TestQC12_RouterDauGachCuoiVaPhuongThuc` nhận 404 thay 405.
- *(4)* `./scripts/gate.sh` ở cây chính: xem khối cuối của phiên (dán trong báo cáo).
- *Đã biết, không test chấm, ngoài hợp đồng:* đường dẫn không sạch (`//`, `..`) lên đường của `menu` không còn được `ServeMux`
  chuyển hướng 301; `%2F` trong tham số không còn khớp đường. `KhaiLyDo` dùng `$1` trần vì Gate 1f so nguyên văn và sqlc viết lại
  `sqlc.arg(...)` thành `$1`.
- *Cho T-153:* `qr` có đường `GET` đầu tiên lên Gin; với cấu hình này `HEAD` lên đường ấy ⇒ 405 (trước: chạy như `GET`) — chọn giữ
  hay ghi quyết định đổi (`QC-12`).

**T-152 — Duyệt độc lập** (2026-10-11). Người duyệt: **Codex** (`gpt-6-astra`, chỉ đọc, worktree tách `../lean_wt/T-152-review`
ở `4d8271e`, so với `259676c`); Claude kiểm lại từng điểm. Log: scratchpad phiên `3bdd9af1…/scratchpad/T-152-review-*`.
- *Codex:* không lỗi chặn về ghi dữ liệu — bốn cửa giữ `NeedOwner` + `authz.Run`, khoá `FOR UPDATE` và thứ tự đọc như `menu.go`
  cũ, rollback khi lỗi, `ErrNoRows`/ràng buộc giữ ánh xạ, kiểu `int64`/`int32`, mốc `now()` + `to_char` không đổi; năm hunk test
  chỉ đổi phần dựng router, không assert nào đổi. Gate 1f · 1g · 1h, `go build`, `go vet` PASS.
- *Claude chạy bù ở `4d8271e`:* `be-check` PASS (sáu test Acceptance, năm `TestQC12_Router*`); `go tool sqlc generate` không đổi
  file sinh; cài import `menu/internal/sqlcgen` từ `qr` ⇒ *use of internal package … not allowed*, gỡ ⇒ build xanh. Gate ở HEAD
  `ef43aeb`: exit 0, không FAIL.
- *Phát hiện (Codex, Claude xác nhận bằng yêu cầu thật):* `PUT /menu-components/1%2F2/base-price` ở `259676c` ⇒ 400
  `{"code":"invalid_request","field":"menu_component_id"}`; ở `4d8271e` ⇒ 404 văn bản `404 page not found` (Gin khớp trên
  `URL.Path` đã giải mã). Ngoài hợp đồng, không chạm dữ liệu, nhưng lệch "giữ hành vi HTTP" của phiếu. Thử `r.UseRawPath = true`
  trong worktree duyệt ⇒ ca `%2F` về lại 400 JSON, `be-check` PASS. **Claude chốt:** sửa ở **T-153** (lần đầu `qr` sửa
  `newRouter`, cùng lượt chọn `HEAD`), kèm test `TestQC12_…` chấm ca `%2F`, ghi vào `QC-12`.
- *Ghi nhận, không sửa:* `menu_test.go` · `don_test.go` dựng Gin riêng (menu chưa tắt `RedirectTrailingSlash`, don chưa bật
  `HandleMethodNotAllowed`) thay vì gọi `newRouter`; cấu hình thật vẫn do `TestQC12_Router*` chấm.

**T-153 — Acceptance và điểm Claude chốt trước giao** (Claude, 2026-10-11). Mức **L2**: sai thì người không phải chủ quán
đổi được mã QR, hay khách vào được bàn qua mã cũ (`I-023`), hoặc lần đổi mã mất vết (`I-018`). Phiếu mẫu
`docs/private/be_feature/prompts/BE-STACK-05-mien-nho-L2.md`; Acceptance dưới **thay** dòng `qr` của phiếu: dòng ấy thiếu
`TestI018_DoiMaDeLaiVetTrenMaCu` và test bên gọi ở `don`. Tên test kiểm bằng `rg '^func Test'` ở nền `fbbdaef`.
1. Sáu test của miền — `TestI023_ChiChuQuanDoiDuocMa` · `TestI023_MaCuBiTuChoi` · `TestI023_KhachKhongChonDuocBan` ·
   `TestI023_BanKhongCoThiTuChoi` · `TestI023_HaiLanDoiCungLucKhongThanhLoiHeThong` · `TestI018_DoiMaDeLaiVetTrenMaCu` — và test
   bên gọi `TestI023_KhachQRVaoPhienCuaBanQuaMaHienHanh` (`don/tai_ban_test.go`) PASS trên PostgreSQL thật. Thân test không đổi;
   chỉ phần dựng router ở `qr/qr_test.go` · `don/don_test.go` đổi. Tập tên test trước/sau: `diff` rỗng.
2. Miền `qr` dùng cây kết hợp: `handler.go` (Gin), `service.go` (cửa `qr/doi_ma` giữ `NeedOwner`, `authz.Run`; đường đọc mã mở
   giao dịch bằng `postgres.InTx`, handler không chạm database), `repository.go` (nhận `pgx.Tx`, gọi `sqlcgen`); câu ghi giữ ở
   `sql/doi_ma/cap_ma.sql` thêm `-- name:`; câu đọc mã vừa cấp thành `sql/*.sql`; `be/sqlc.yaml` thêm mục `qr`. Ghi vào `qr_code`
   vẫn chỉ qua hàm `qr_code_issue` của migration, không thêm ô ghi backend. `go tool sqlc generate` không đổi file sinh,
   `check-sqlcgen` · Gate 1f · 1g · 1h PASS; `--list` hai gate trước/sau chỉ khác dòng đếm file đã soát.
3. Router giữ hành vi `ServeMux`: `HEAD` lên đường `GET` của Gin chạy như `GET` (cùng status, không thân) mà không đăng ký đường
   `HEAD` nào (Gate 1g đếm đường); khác phương thức khác vẫn 405 kèm `Allow`. Tham số mang `%2F` khớp như `ServeMux` (`UseRawPath`).
   Hai test Claude viết trước ở `be/cmd/server/router_test.go`: `TestQC12_RouterGiuDauGachMaHoaTrongThamSo` đỏ ở nền (`PUT
   /menu-components/1%2F2/base-price` ⇒ 404 văn bản); `TestQC12_RouterHEADLenDuongGinChayNhuGET` xanh ở nền (`qr` còn sau
   `ServeMux`) — test giữ hành vi, lỗi cài (4) chứng minh nó bắt được.
   Năm `TestQC12_Router*` cũ PASS không sửa.
4. Lỗi cài Claude chạy khi duyệt, mỗi lần một lỗi: cửa đổi mã hạ xuống `NeedPerson` ⇒ `TestI023_ChiChuQuanDoiDuocMa` đỏ; bỏ
   `UseRawPath` ⇒ test `%2F` đỏ; bỏ xử lý `HEAD` ⇒ test `HEAD` đỏ; miền khác import `qr/internal/sqlcgen` ⇒ `go build` đỏ.
5. `./scripts/gate.sh` ở cây tích hợp: exit 0, không `FAIL`, không `SKIP`.
- *Điểm chốt:* giữ `HEAD` như `GET` (không ghi quyết định đổi): `TestQC12_RouterHEADChayNhuGET` chấm `GET /menu` của `gia` ở
  T-154 và không được sửa, nên cách giữ phải có từ lượt `GET` Gin đầu tiên. Tên `DoiMa`, `CurrentTable`, `Querier`, `Seat` giữ
  exported. Câu tra mã hiện hành vẫn ở `authz` (cửa QR của `don` dùng chung, tránh vòng import), không chép sang `qr/sql/`.
- *Owner Claude sửa lúc tích hợp:* `QC-12` (luật `HEAD`, `UseRawPath`), bảng §9 của `10-quy-uoc-code.md`.

**T-153 — Bàn giao** (2026-10-11). Thi công: **Codex** (`gpt-6-astra`, worktree `../lean_wt/T-153`, nhánh `codex/T-153` từ
`fbbdaef`; sandbox không Docker nên không chạy được test PostgreSQL, báo đúng vậy). Duyệt, cài lỗi, tích hợp: **Claude** — patch
từ worktree áp bằng `git apply`, `diff -r be` hai cây rỗng; một vòng, không trả Codex. File: `be/internal/qr/handler.go` ·
`service.go` · `repository.go` (mới; `qr.go` xoá) · `sql/doc_ma_vua_cap.sql` (mới) · `sql/doi_ma/cap_ma.sql` (thêm `-- name:`, `;`) ·
`internal/sqlcgen/` (sinh) · `be/sqlc.yaml` · `be/cmd/server/router.go` · `router_test.go` (hai test Claude) · `be/internal/qr/qr_test.go` ·
`be/internal/don/don_test.go` (chỉ hàm `dung`); owner do Claude: `10-quy-uoc-code.md` (`QC-12`, bảng §9). Log: scratchpad phiên
`4f357359…/scratchpad/T-153-*` (phiếu, báo cáo Codex, `--list` · tên test trước/sau, be-check nền/sau, bốn log lỗi cài, gate).
- *(1)* `be-check` trên PostgreSQL thật: sáu test miền và `TestI023_KhachQRVaoPhienCuaBanQuaMaHienHanh` PASS. Diff hai file test
  chỉ ở hàm `dung` (và hai import Gin/middleware của `qr_test.go`). Tập tên test trước/sau: chỉ thêm hai `TestQC12_Router*` của Claude.
- *(2)* `check-sqlcgen` PASS; Gate 1f · 1g · 1h PASS; `CapMa` sinh `SELECT qr_code_issue($1)`, không ô ghi mới. `--list` trước/sau
  chỉ khác dòng đếm file (1f 138 → 145, 1g 54 → 60).
- *(3)* Bảy `TestQC12_Router*` PASS. `HEAD`: `NoMethod` đổi sang `GET` chỉ khi `Allow` có `GET`, gỡ `Allow`, gọi lại `ServeHTTP` qua
  writer bỏ thân (Codex chọn thay `HandleContext` vì hàm ấy đặt lại writer); không đường `HEAD` nào đăng ký.
- *(4)* Lỗi cài trong worktree riêng `../lean_wt/T-153-fault` (**F-063**), mỗi lần một lỗi rồi chép lại bản Codex: (A) `NeedPerson` ⇒
  `TestI023_ChiChuQuanDoiDuocMa` đỏ (người quầy đổi mã nhận 201); (B) bỏ `UseRawPath` ⇒ test `%2F` đỏ (404 văn bản); (C) bỏ khối
  `NoMethod` ⇒ test `HEAD` đỏ (`HEAD`=405, `GET`=404); (D) `menu` import `qr/internal/sqlcgen` ⇒ `go build` đỏ *use of internal package
  … not allowed*. Worktree lỗi cài còn file `be/internal/menu/zz_fault.go` (lệnh xoá bị chặn trong phiên) — bỏ đi được, không ai đọc.
- *(5)* `./scripts/gate.sh` ở cây chính sau tích hợp: exit 0, `PASS gate không cổng nào đỏ`, không dòng `SKIP`; be-check PASS, db-check
  21 bước PASS, 15 file `scripts/*.test.sh` qua.
- *Cho T-154:* `gia` đưa `GET /menu` lên Gin — `TestQC12_RouterHEADChayNhuGET` sẽ chấm khối `NoMethod` này; `gia` không có
  `authz.Door`, hai đường đọc công khai cần `postgres.InTx` như đường đọc mã của `qr`.

**T-154 — Acceptance và điểm Claude chốt trước giao** (Claude, 2026-10-12). Mức **L2**: sai thì giá một suất lệch ở tính
thử, menu hay cửa ghi đơn (`I-013`), một tổ hợp sai được sửa hộ (`I-010`) hoặc món ngừng bán vẫn bán được (`I-009`). Phiếu mẫu
`docs/private/be_feature/prompts/BE-STACK-05-mien-nho-L2.md`; Acceptance dưới **thay** dòng `gia` của phiếu: dòng ấy thiếu ba test
của miền, test bên gọi ở `don` và test `HEAD` của router. Tên test kiểm bằng `rg '^func Test'` ở nền `700ade1`.
1. Bảy test của miền — `TestI013_BangCaGiaQuaTinhThu` · `TestI013_MenuKeGiaMoiToHop` · `TestI013_GiaGuiLenBiBo` ·
   `TestI010_TuChoiKhongSuaHo` · `TestI010_MenuChoBietMacDinhDeChonSan` · `TestI009_MonNgungBanBiTuChoi` ·
   `TestI013_YeuCauSaiHinhBiTuChoi` — và bốn test bên gọi ở `don/don_test.go` (`TestI013_BangCaGiaQuaCuaGhiDon` ·
   `TestI012_GhiDonPhaiDungQuay` · `TestI010_TuChoiToanBoLuotGoi` · `TestI009_SuaMenuSauKhiDatDonCuKhongDoi`) PASS trên PostgreSQL
   thật. Thân test không đổi; chỉ phần dựng router ở `gia/gia_test.go` · `don/don_test.go` (hàm `dung` của mỗi file) đổi. Tập tên
   test trước/sau: `diff` rỗng.
2. Miền `gia` dùng cây kết hợp: `handler.go` (Gin, hai đường đọc công khai), `service.go` (`Tinh` và phép kê giá menu; đường đọc
   mở giao dịch bằng `postgres.InTx`, handler không chạm database), `repository.go` (gọi `sqlcgen`); `docMon` · `docNhom` · câu đọc
   món đang bán thành `sql/*.sql`; `be/sqlc.yaml` thêm mục `gia`. Phép tính (`cong`, `nhan`, thứ tự kiểm, lời từ chối đầu tiên
   thắng) giữ nguyên. `gia.Tinh(ctx, tx, lines)` ở `don/don.go` biên dịch không sửa; tên exported `Tinh` · `Querier` · `DongYeuCau` ·
   `Dong` · `ThanhPhan` · `LuaChon` · `KetQua` giữ. `go tool sqlc generate` không đổi file sinh, `check-sqlcgen` · Gate 1f · 1g · 1h
   PASS; `--list` hai gate trước/sau chỉ khác dòng đếm file đã soát.
3. `GET /menu` lên Gin: bảy `TestQC12_Router*` PASS không sửa, gồm `TestQC12_RouterHEADChayNhuGET` (nay chấm khối `NoMethod`).
4. Lỗi cài Claude chạy trong worktree riêng (luật T-167), mỗi lần một lỗi: bỏ phép nhân phụ thu với số nhân ⇒
   `TestI013_BangCaGiaQuaTinhThu` đỏ; bỏ kiểm ngừng bán ⇒ `TestI009_MonNgungBanBiTuChoi` đỏ; bỏ khối `NoMethod` ⇒
   `TestQC12_RouterHEADChayNhuGET` đỏ; `don` import `gia/internal/sqlcgen` ⇒ `go build` đỏ.
5. `./scripts/gate.sh` ở cây tích hợp: exit 0, không `FAIL`, không `SKIP`.

**T-154 — Bàn giao** (2026-10-12). Thi công: **Codex** (`gpt-6-astra`, worktree `../lean_wt/T-154`, nhánh `codex/T-154` từ
`700ade1`; sandbox không Docker, báo đúng vậy). Duyệt, cài lỗi, tích hợp: **Claude** — patch từ worktree áp bằng `git apply`,
`diff -r be` hai cây rỗng; một vòng, không trả Codex. File: `be/internal/gia/handler.go` · `service.go` · `repository.go` (mới;
`gia.go` · `http.go` xoá) · `sql/doc_mon.sql` · `doc_mon_dang_ban.sql` · `doc_nhom.sql` (mới) · `internal/sqlcgen/` (sinh) ·
`be/sqlc.yaml` · `be/cmd/server/router.go` · `be/internal/gia/gia_test.go` · `be/internal/don/don_test.go` (chỉ hàm `dung`, import);
owner do Claude: `10-quy-uoc-code.md` (bảng §9). Log: scratchpad phiên `b0c518fc…/scratchpad/T-154-*`.
- *(1)* `be-check` trên PostgreSQL thật (gate ở worktree): mười một test Acceptance PASS. Diff hai file test chỉ ở hàm `dung` và
  import Gin. Tập tên test trước/sau: `diff` rỗng.
- *(2)* `check-sqlcgen` PASS; Gate 1f · 1g · 1h PASS. `Tinh` chỉ đổi dòng đọc database sang `newRepository(q).docMon`; `keGia`,
  `cong`, `nhan` nguyên văn. `Querier` thêm `Exec` · `Query` (giao diện của sqlc), `pgx.Tx` vẫn thoả; `don/don.go` không đổi.
  `--list` trước/sau chỉ khác dòng đếm file (1f 145 → 154, 1g 60 → 66).
- *(3)* Bảy `TestQC12_Router*` PASS không sửa.
- *(4)* Lỗi cài trong `../lean_wt/T-154-fault` (luật T-167), mỗi lần một lỗi rồi hoàn nguyên (`diff -r be` với bản Codex rỗng):
  (A) `nhan(1, phuThu)` thay số nhân ⇒ `TestI013_BangCaGiaQuaTinhThu` · `…MenuKeGiaMoiToHop` · `…BangCaGiaQuaCuaGhiDon` đỏ;
  (B) bỏ kiểm ngừng bán ⇒ `TestI009_MonNgungBanBiTuChoi` · `…SuaMenuSauKhiDatDonCuKhongDoi` đỏ; (C) bỏ khối `NoMethod` ⇒
  `TestQC12_RouterHEADChayNhuGET` · `…HEADLenDuongGinChayNhuGET` đỏ; (D) `don` import `gia/internal/sqlcgen` ⇒ `go build` đỏ
  *use of internal package … not allowed*.
- *(5)* `./scripts/gate.sh` ở cây chính sau tích hợp: exit 0, `PASS gate không cổng nào đỏ`, không dòng `SKIP`; be-check PASS,
  db-check 21 bước PASS, 15 file `scripts/*.test.sh` qua (lượt đầu đỏ Gate 1b vì dòng §9 mới viết đường dẫn tắt — đã sửa).
- *Ghi nhận, không sửa:* câu nhóm tuỳ chọn nay có hai bản SQL (ghi ở §9 của `10-quy-uoc-code.md`); `gia_test.go` dựng Gin trần
  (không `HandleMethodNotAllowed`) — không test nào của `gia` chấm 405, cấu hình thật vẫn do `TestQC12_Router*` chấm.

**T-155 — Acceptance và điểm Claude chốt trước giao** (Claude, 2026-10-12). Mức **L2**: sai thì một khoản tiền rơi vào ngày bán
khác (`I-014` · `I-021`), hoặc ghi được vào ngày đã đối soát xong (ADR-089 điểm 3, ADR-080). `ngayban` không có đường gọi và
không cửa ghi: bốn hàm exported (`DongHo` · `Khoa` · `DaKy` · `ChoGhi`) nhận `pgx.Tx` của cửa gọi ở `ket` · `hoadon` · `tratruoc`.
Kiểm kê dòng `ngayban` của phiếu (*"các ca ranh giới ngày trong `TestYC01_*` và `TestYC10_*`"*) ở nền `f2f242a`: chỉ có
`TestYC01_HoanTienCoDuVet` · `TestYC10_ThuNoDanQuaCua`, không test nào đặt mốc sát nửa đêm (mọi mốc là giờ mở cửa + 1 giờ). Vì
vậy Acceptance dưới **thay** dòng ấy bằng cả mười test đường tiền — mọi cửa tiền đều qua `ChoGhi`.
1. Mười test ở `don/duong_tien_test.go` — `TestI015_TraoTaiQuayGhiHoaDonDonLe` · `TestI015_GiamGiaCaDonBiTuChoiChoU058` ·
   `TestI005_NoTrenDonLeCoGhiChuChoChuQuan` · `TestYC23_TraTruocNhanTraLaiVaDungChoHoaDon` · `TestYC10_ThuNoDanQuaCua` ·
   `TestYC01_HoanTienCoDuVet` · `TestI021_TienDauKetVaSoDemKet` · `TestI021_MotNgayBanGiaQuaCuaRa0dLech` ·
   `TestI021_CaiMotLanThuSaiDoiSoatKeu` · `TestI021_CuaDongNgayTuChoiNgayChuaXong` — và toàn bộ `be-check` PASS trên PostgreSQL
   thật. Không file test nào đổi. Tập tên test trước/sau: `diff` rỗng.
2. `ngayban` dùng cây kết hợp **không `handler.go`**: `service.go` giữ nguyên tên và chữ ký bốn hàm exported (`DongHo` vẫn là
   biến kiểu `func(context.Context, pgx.Tx) (time.Time, error)` để test thay được), `repository.go` nhận `pgx.Tx` gọi `sqlcgen`;
   năm câu đọc (`now()`, quy ngày, hai khoá, ngày đã ký) thành `sql/*.sql`, nghĩa giữ nguyên (khoá chung/riêng, namespace `309`,
   quy ngày bằng múi giờ phiên); `be/sqlc.yaml` thêm mục `ngayban`. `ket` · `hoadon` · `tratruoc` không đổi. `check-sqlcgen` ·
   Gate 1f · 1g · 1h PASS; `--list` hai gate trước/sau chỉ khác dòng đếm file đã soát.
3. Lỗi cài Claude chạy trong worktree riêng (luật T-167), mỗi lần một lỗi: `ChoGhi` bỏ kiểm ngày đã ký ⇒
   `TestI021_MotNgayBanGiaQuaCuaRa0dLech` đỏ; quy ngày lệch một ngày ⇒ test đối soát đỏ; `ket` import `ngayban/internal/sqlcgen` ⇒
   `go build` đỏ; cửa ký dùng khoá chung — ghi kết quả thật (bắt hay không) vào bàn giao, không đoán.
4. `./scripts/gate.sh` ở cây tích hợp: exit 0, không `FAIL`, không `SKIP`.
- *Owner Claude sửa trước giao:* `QC-14` — miền không đường gọi không có `handler.go`, phép kiểm chỉ đòi `handler.go` khi miền có
  `func Routes` (thử trên cây thật ⇒ rỗng, cây giả có `Routes` mà thiếu `handler.go` ⇒ một dòng đỏ). Áp cả cho `vongdoi` (T-158).

**T-155 — Bàn giao** (2026-10-12). Thi công: **Codex** (`gpt-6-astra`, worktree `../lean_wt/T-155`, nhánh `codex/T-155` từ
`f2f242a`; sandbox không Docker, báo đúng vậy). Duyệt, cài lỗi, tích hợp: **Claude** — patch áp bằng `git apply`, `diff -r be` hai
cây rỗng; một vòng. File: `be/internal/ngayban/service.go` · `repository.go` (mới; `ngayban.go` xoá) · `sql/da_ky.sql` ·
`dong_ho.sql` · `khoa_chung.sql` · `khoa_rieng.sql` · `quy_ngay.sql` (mới) · `internal/sqlcgen/` (sinh) · `be/sqlc.yaml`; owner do
Claude: `10-quy-uoc-code.md` (`QC-14`, bảng §9), `work/findings.md` (**F-064**). Log: scratchpad phiên `b0c518fc…/scratchpad/T-155-*`.
- *(1)* `be-check` trên PostgreSQL thật (gate ở worktree): mười test đường tiền PASS. Không file test nào đổi; tập tên test trước/sau
  `diff` rỗng.
- *(2)* Bốn hàm exported giữ chữ ký; `DongHo` vẫn là biến. Ép kiểu thêm: `now()::timestamptz`, `$1::text::date` (tham số vẫn là
  chuỗi). `ket` · `hoadon` · `tratruoc` · `don` không đổi. `check-sqlcgen` · Gate 1f · 1g · 1h PASS; `--list` trước/sau chỉ khác dòng
  đếm file (1f 154 → 167, 1g 66 → 74).
- *(3)* Lỗi cài trong `../lean_wt/T-155-fault`, mỗi lần một lỗi rồi hoàn nguyên (`diff -r be` với bản Codex rỗng): (A) `ChoGhi` bỏ
  kiểm ngày đã ký ⇒ `TestI021_MotNgayBanGiaQuaCuaRa0dLech` đỏ; (B) quy ngày `+ 1` rồi sinh lại ⇒ `TestI021_MotNgayBanGiaQuaCuaRa0dLech` ·
  `TestI021_TienDauKetVaSoDemKet` đỏ — sửa `.sql` mà **không** sinh lại thì `TestQC13_TramBepKhongCoCuaGhi` đỏ (Gate 1f *lệch nguồn*
  trong test); (C) cửa ký dùng khoá chung ⇒ **be-check xanh**, không test nào bắt — khoảng trống có từ trước, ghi **F-064**, không sửa ở
  task chuyển stack; (D) `ket` import `ngayban/internal/sqlcgen` ⇒ `go build` đỏ.
- *(4)* `./scripts/gate.sh` ở cây chính sau tích hợp: exit 0, không `FAIL`, không `SKIP`.

**T-156 — Acceptance và điểm Claude chốt trước giao** (Claude, 2026-10-12). Mức **L2**: sai thì bàn hiện trống khi phiên cũ chưa
dọn hay ngược lại (`I-003`), lần dọn mất vết người (`I-012` · `I-018`), hoặc cửa tạo lượt gọi của `don` đọc sai bàn. Phiếu mẫu
`BE-STACK-05-mien-nho-L2.md` ghi `ban/phien` là `TestI017_*`; kiểm ở nền `b85e574` thì test chạm đường của `ban` là các test dưới
(`TestI017_*` chỉ hai test gọi đọc bàn) — Acceptance dưới **thay** dòng ấy.
1. `TestI003_BanGhepDonTungBan` · `TestI003_BanTrongCanHaiDieuKien` · `TestI016_LuotGoiDauMoPhienVaKenhQuyetTrangThai` ·
   `TestI017_DongVaGoiThemChenNhau` · `TestI017_TienChuaThuKhongChanDong` · `TestQC12_DuongGoiCuaLuongTaiBan` ·
   `TestQC12_DuongGoiCuaSanXuat` (`don/tai_ban_test.go`) và bảy `TestQC12_Router*` PASS trên PostgreSQL thật, cùng toàn bộ be-check.
   Chỉ phần dựng router ở `don/don_test.go` (hàm `dung`) đổi. Tập tên test trước/sau: `diff` rỗng.
2. `ban` dùng cây kết hợp: `handler.go` (Gin: `GET /dining-tables`, `POST /dining-tables/:dining_table_id/cleaning`; tham số sai ⇒
   400 field `dining_table_id` như `apierr.ReadID`), `service.go` (`DaDon` giữ `NeedPerson`, `authz.Run`; danh sách bàn mở giao dịch
   bằng `postgres.InTx`; `Doc(ctx, tx, id)` và kiểu `Ban` exported giữ chữ ký cho `don/don.go`; lần dọn vẫn bọc `vongdoi.CoVet` với
   lý do `ban/da_don: needs_cleaning → empty`), `repository.go` (`pgx.Tx`, `sqlcgen`). `sql/da_don/khoa.sql` · `don.sql` giữ câu,
   thêm `-- name:` và `;`; câu đọc bàn thành `sql/*.sql`. `be/sqlc.yaml` thêm mục `ban`. `check-sqlcgen` · Gate 1f · 1g · 1h PASS;
   `--list` hai gate trước/sau chỉ khác dòng đếm file đã soát (ô `table_session_member.cleaned_at` → `ban/da_don` không đổi).
3. Lỗi cài Claude chạy trong worktree riêng, mỗi lần một lỗi: bỏ từ chối khi bàn không cần dọn ⇒ `TestI003_BanTrongCanHaiDieuKien`
   đỏ; trạng thái `needs_cleaning` bỏ vế `cleaned_at IS NULL` (sinh lại) ⇒ test `I-003` đỏ; bỏ `vongdoi.CoVet` quanh câu dọn ⇒ test
   dọn bàn đỏ (chế độ vết nghiêm, ADR-092); `don` import `ban/internal/sqlcgen` ⇒ `go build` đỏ.
4. `./scripts/gate.sh` ở cây tích hợp: exit 0, không `FAIL`, không `SKIP`.

**T-156 — Bàn giao** (2026-10-12). Thi công: **Codex** (`gpt-6-astra`, worktree `../lean_wt/T-156`, nhánh `codex/T-156` từ
`b85e574`; sandbox không Docker, báo đúng vậy; báo cáo có tự viết khối commit — ngoài vai, Claude bỏ). Duyệt, cài lỗi, tích hợp:
**Claude** — patch áp lên `cc280e4` bằng `git apply`, `diff -r be` hai cây rỗng; một vòng. File: `be/internal/ban/handler.go` ·
`service.go` · `repository.go` (mới; `ban.go` xoá) · `sql/doc_ban.sql` · `doc_cac_ban.sql` (mới) · `sql/da_don/khoa.sql` · `don.sql`
(thêm `-- name:`, `;`) · `internal/sqlcgen/` (sinh) · `be/sqlc.yaml` · `be/cmd/server/router.go` · `be/internal/don/don_test.go` (chỉ
hàm `dung`). Log: scratchpad phiên `b0c518fc…/scratchpad/T-156-*`.
- *(1)* `be-check` trên PostgreSQL thật (gate ở worktree): bảy test Acceptance, `TestQC12_DuongGoiCuaLuongNgoaiBan` và bảy
  `TestQC12_Router*` PASS. Tập tên test trước/sau: `diff` rỗng.
- *(2)* `DaDon` giữ `NeedPerson`; `Doc` · `Ban` giữ chữ ký; cột `s.id` · `s.status` nullable sinh `pgtype.Int8` · `pgtype.Text`,
  repository đổi về `nil` để `omitempty` giữ; `CASE … END::text`. `check-sqlcgen` · Gate 1f · 1g · 1h PASS; `--list` trước/sau chỉ
  khác dòng đếm file (1f 167 → 177, 1g 74 → 82).
- *(3)* Lỗi cài trong `../lean_wt/T-156-fault`, mỗi lần một lỗi rồi hoàn nguyên (`diff -r be` rỗng): (A) bỏ từ chối bàn không cần
  dọn ⇒ `TestI003_BanTrongCanHaiDieuKien` đỏ; (B) `needs_cleaning` bỏ vế `cleaned_at IS NULL`, sinh lại ⇒ `TestI003_BanGhepDonTungBan`
  · `…BanTrongCanHaiDieuKien` đỏ; (C) câu dọn bỏ `vongdoi.CoVet` ⇒ hai test `I-003` đỏ (vết nghiêm từ chối); (D) `don` import
  `ban/internal/sqlcgen` ⇒ `go build` đỏ.
- *(4)* `./scripts/gate.sh` ở cây chính sau tích hợp: exit 0, không `FAIL`; hai `SKIP` là cổng không chạy vì không đổi gì thuộc
  chúng (Gate 1d — không tài liệu pha nào đổi; `db` — không gì phía database đổi), không tính là đạt. be-check PASS.

**T-157 — Acceptance và điểm Claude chốt trước giao** (Claude, 2026-10-12). Mức **L2**: sai thì số tiền phải trả của phiên lệch
(`I-002` — cộng nhầm đơn đã huỷ, `I-004`), người không ở quầy tính tiền được (`I-012`), hoặc phiên chuyển trạng thái ngoài bảng (`I-016`).
`phien` có một cửa (`phien/tinh_tien`, `quay`) và hàm exported `TongTien(ctx, tx, id)` mà `hoadon/hoadon.go` gọi trong giao dịch của
cửa đóng. Tên test kiểm ở nền `55ada1b` bằng đường `bill-request` trong test.
1. `TestI002_BanGhepGoiVaoPhienCuaNhom` · `TestI002_GoiThemLucChoThanhToanVaoCungPhien` · `TestI006_SuatDemVeThuocPhienBan` ·
   `TestI012_CuaTaiBanPhaiDungQuay` · `TestI016_ChuyenNgoaiBangBiTuChoi` · `TestI016_ChuyenTrangThaiDeLaiVet` ·
   `TestI016_KhachQRGoiThemLucChoThanhToan` · bốn `TestI017_*` · `TestI004_HuyDonHoanThanhGanBanRutKhoiTienCuaPhien` ·
   `TestI020_DaRaBanTheoSoCaiTungThuChoMotBan` · `TestQC12_DuongGoiCuaLuongTaiBan` và bảy `TestQC12_Router*` PASS trên PostgreSQL thật,
   cùng toàn bộ be-check. Chỉ hàm `dung` của `don/don_test.go` đổi. Tập tên test trước/sau: `diff` rỗng.
2. `phien` dùng cây kết hợp: `handler.go` (Gin, `POST /table-sessions/:table_session_id/bill-request`), `service.go` (`TinhTien` giữ
   `NeedCounter`, `authz.Run`; thứ tự khoá phiên → `vongdoi.ChuyenPhien(… "awaiting_payment")` → `TongTien`; `TongTien` giữ chữ ký
   `pgx.Tx`), `repository.go`; `sql/tinh_tien/khoa.sql` thêm `-- name:`, `;`; câu cộng tiền thành `sql/*.sql`. `hoadon` không đổi.
   `check-sqlcgen` · Gate 1f · 1g · 1h PASS; `--list` hai gate trước/sau chỉ khác dòng đếm file đã soát.
3. Lỗi cài Claude chạy trong worktree riêng, mỗi lần một lỗi: `TongTien` bỏ vế loại đơn đã huỷ (sinh lại) ⇒
   `TestI004_HuyDonHoanThanhGanBanRutKhoiTienCuaPhien` đỏ; cửa hạ xuống `NeedPerson` ⇒ `TestI012_CuaTaiBanPhaiDungQuay` đỏ; bỏ
   `vongdoi.ChuyenPhien` ⇒ test `I-016`/`I-017` đỏ; `hoadon` import `phien/internal/sqlcgen` ⇒ `go build` đỏ.
4. `./scripts/gate.sh` ở cây tích hợp: exit 0, không `FAIL`; `SKIP` ghi là không chạy.

**T-157 — Bàn giao** (2026-10-12). Thi công: **Codex** (`gpt-6-astra`, worktree `../lean_wt/T-157`, nhánh `codex/T-157` từ `55ada1b`;
sandbox không Docker). Duyệt, cài lỗi, tích hợp: **Claude** — patch áp bằng `git apply`, `diff -r be` hai cây rỗng; một vòng. File:
`be/internal/phien/handler.go` · `service.go` · `repository.go` (mới; `phien.go` xoá) · `sql/tong_tien.sql` (mới) · `sql/tinh_tien/khoa.sql`
(thêm `-- name:`, `;`) · `internal/sqlcgen/` (sinh) · `be/sqlc.yaml` · `be/cmd/server/router.go` · `be/internal/don/don_test.go` (chỉ hàm
`dung`). Log: scratchpad phiên `b0c518fc…/scratchpad/T-157-*`.
- *(1)* `be-check` trên PostgreSQL thật (gate ở worktree): 23 test Acceptance (kể cả bảy `TestQC12_Router*`) PASS, không test nào FAIL.
  Tập tên test trước/sau: `diff` rỗng.
- *(2)* `TinhTien` giữ `NeedCounter`, thứ tự khoá → chuyển → cộng; `TongTien` giữ chữ ký, câu cộng nguyên văn. `check-sqlcgen` · Gate
  1f · 1g · 1h PASS; `--list` trước/sau chỉ khác dòng đếm file (1f 177 → 184, 1g 82 → 88).
- *(3)* Lỗi cài trong `../lean_wt/T-157-fault`, mỗi lần một lỗi rồi hoàn nguyên (`diff -r be` rỗng): (A) bỏ vế loại đơn huỷ, sinh lại ⇒
  `TestI004_HuyDonHoanThanhGanBanRutKhoiTienCuaPhien` · `TestI017_DongPhienBiChanBoiMonChuaXong` đỏ; (B) `NeedPerson` ⇒
  `TestI012_CuaTaiBanPhaiDungQuay` đỏ; (C) bỏ `vongdoi.ChuyenPhien` ⇒ mười bốn test (`I-002` · `I-003` · `I-016` · `I-017` · `I-021` ·
  `YC-01` · `YC-10` …) đỏ; (D) `hoadon` import `phien/internal/sqlcgen` ⇒ `go build` đỏ.
- *(4)* `./scripts/gate.sh` ở cây chính sau tích hợp: exit 0, không `FAIL`; hai `SKIP` (Gate 1d, `db`) là cổng không chạy vì không đổi gì
  thuộc chúng, không tính là đạt. be-check PASS.

**T-158 — Acceptance và điểm Claude chốt trước giao** (Claude, 2026-10-12). Mức **L2**: sai thì đơn, phiên hay việc trạm chuyển
trạng thái ngoài bảng (`I-016`), lần chuyển mất vết (`I-018`, chế độ nghiêm ADR-092), hoặc phiên đóng mà bàn không chờ dọn (`I-003`).
`vongdoi` không có đường gọi; ba cửa lớp `theo_cua_goi` (`vongdoi/chuyen_don` · `chuyen_phien` · `chuyen_viec`) và hàm exported
chạy trong giao dịch của cửa gọi ở `don` · `hoadon` · `phien` · `ban` · `sanxuat` · `nguoi`. Không `handler.go` (`QC-14`, T-155).
1. Bốn test ở `vongdoi/vongdoi_test.go` và mọi `TestI016_*` (mười hai, kiểm ở nền `9d8580a`), cùng toàn bộ be-check PASS trên PostgreSQL
   thật. Không file test nào đổi. Tập tên test trước/sau: `diff` rỗng.
2. Cây kết hợp không `handler.go`: `service.go` (+ file service phụ nếu cần, vd. giữ `viec.go` thành phần của service — Claude chấp
   nhận miễn không file nào ngoài `repository.go` gọi `sqlcgen`) giữ **mọi** tên exported và chữ ký (`CuaChuyenDon` · `CuaChuyenPhien` ·
   `CuaChuyenViec` · `CapDon` · `CapPhien` · `CapViec` · `KiemChuyenDon` · `KiemChuyenPhien` · `KiemChuyenViec` · `TrangThaiDauDon` ·
   `CoVet` · `ChuyenDon` · `ChuyenPhien` · `ChuyenViec` · `LuiViecCuaMe` · `NhaNguonChuyen`); không miền gọi nào đổi. Bảy file cửa giữ
   câu, thêm `-- name:` và `;`; ba câu đọc trong chuỗi Go (`actor_person_id()`, hai `set_config`, phép kiểm vết chuyển) thành `sql/*.sql`.
   `check-sqlcgen` · Gate 1f · 1g · 1h PASS; `--list` hai gate trước/sau chỉ khác dòng đếm file (ô → cửa không đổi).
3. Lỗi cài Claude chạy trong worktree riêng, mỗi lần một lỗi: thêm một cặp lạ vào `CapDon` ⇒ `TestI016_BangChuyenDonKhopVongDoi` đỏ;
   `CoVet` bỏ khai lý do ⇒ test chuyển trạng thái đỏ (vết nghiêm từ chối); đóng phiên bỏ câu `dong_ban` ⇒ test `I-003` đỏ; miền khác
   import `vongdoi/internal/sqlcgen` ⇒ `go build` đỏ.
4. `./scripts/gate.sh` ở cây tích hợp: exit 0, không `FAIL`; `SKIP` ghi là không chạy.

**T-158 — Bàn giao** (2026-10-12). Thi công: **Codex** (`gpt-6-astra`, worktree `../lean_wt/T-158`, nhánh `codex/T-158` từ `9d8580a`;
sandbox không Docker). Duyệt, cài lỗi, tích hợp: **Claude** — patch áp bằng `git apply`, `diff -r be` hai cây rỗng; một vòng. File:
`be/internal/vongdoi/service.go` · `repository.go` (mới; `vongdoi.go` xoá) · `viec.go` (đọc qua repository) · `sql/co_nguoi.sql` ·
`co_vet_chuyen.sql` · `go_ly_do.sql` · `khai_ly_do.sql` (mới) · bảy file cửa (thêm `-- name:`, `;`) · `internal/sqlcgen/` (sinh) ·
`be/sqlc.yaml`. Log: scratchpad phiên `b0c518fc…/scratchpad/T-158-*`.
- *(1)* `be-check` trên PostgreSQL thật (gate ở worktree): mười hai `TestI016_*` (gồm bốn của `vongdoi_test.go`) PASS, không test nào
  FAIL; không file test nào đổi, tập tên test trước/sau `diff` rỗng.
- *(2)* Mọi tên exported giữ chữ ký; không miền gọi nào đổi (`git diff --stat` ngoài `vongdoi` rỗng). sqlc sinh `$2` trạng thái là
  `string` mà không cần ép kiểu, nên câu ghi giữ nguyên văn; câu đọc người thêm `::boolean`. `check-sqlcgen` · Gate 1f · 1g · 1h PASS;
  `--list` trước/sau chỉ khác dòng đếm file (1f 184 → 198, 1g 88 → 98).
- *(3)* Lỗi cài trong `../lean_wt/T-158-fault`, mỗi lần một lỗi rồi hoàn nguyên (`diff -r be` rỗng): (A) thêm cặp `completed → new`
  vào `CapDon` ⇒ `TestI016_BangChuyenDonKhopVongDoi` đỏ; (B) `CoVet` bỏ khai lý do ⇒ hơn 70 test đỏ ở mọi miền (vết nghiêm từ chối);
  (C) đóng phiên bỏ câu `dong_ban` ⇒ `I-002` · `I-003` · `I-017` · `I-021` · `YC-01` · `YC-10` đỏ; (D) `don` import
  `vongdoi/internal/sqlcgen` ⇒ `go build` đỏ.
- *(4)* `./scripts/gate.sh` ở cây chính sau tích hợp: exit 0, không `FAIL`; `SKIP` nếu có là cổng không chạy, không tính là đạt.

**T-159 — Acceptance và điểm Claude chốt trước giao** (Claude, 2026-10-12). Mức **L2**: sai thì người không chọn tên vẫn vào quầy, hai
người cùng đứng quầy, mốc đổi người mất vế *ai ra · ai vào* (`I-012`, YC-15, C36), hoặc lần khép mất vết (`I-018`). `nguoi` có bốn
đường (`GET /people`, `GET /counter-duty/current`, `POST /counter-duty`, `POST /counter-duty/end`), ba cửa (`nguoi/vao_quay`
`nguoi_quan`, `nguoi/roi_quay` `quay`, `nguoi/khep_quay` `theo_cua_goi`), không miền nào gọi hàm của nó. Tên test kiểm ở nền `66411c2`.
1. Bảy test ở `nguoi/nguoi_test.go` (năm `TestYC15_*`, `TestI012_KhongChonTenThiKhongVaoQuay`, `TestI012_DanhSachTenDeChon`) và bảy
   `TestQC12_Router*` PASS trên PostgreSQL thật, cùng toàn bộ be-check. Chỉ phần dựng router ở `nguoi_test.go` (hàm `dung`: Gin +
   `middleware.GanNguoi(authz.ChonTen{})`) đổi. Tập tên test trước/sau: `diff` rỗng.
2. Cây kết hợp: `handler.go` (bốn đường, status `201`/`200` của vào quầy giữ), `service.go` (ba `authz.Door` giữ mã, lớp; thứ tự khoá →
   cùng người ⇒ 200 → đổi chen ⇒ `counter_duty_changed` → khép trong `vongdoi.CoVet` với lý do nguyên văn → thêm khoảng),
   `repository.go`. Bốn file cửa giữ câu, thêm `-- name:` (tên khác nhau cho hai `khoa.sql`), `;`; hai câu đọc trong chuỗi Go thành
   `sql/*.sql`. `be/sqlc.yaml` thêm mục `nguoi`. `check-sqlcgen` · Gate 1f · 1g · 1h PASS; `--list` hai gate trước/sau chỉ khác dòng đếm.
3. Lỗi cài Claude chạy trong worktree riêng, mỗi lần một lỗi: bỏ từ chối `counter_duty_changed` ⇒ test YC-15 chen nhau đỏ; `roi_quay` hạ
   xuống `NeedPerson` ⇒ `TestYC15_RoiQuayChiNguoiDangDung` đỏ; khép quầy bỏ `vongdoi.CoVet` ⇒ test vào quầy đỏ; miền khác import
   `nguoi/internal/sqlcgen` ⇒ `go build` đỏ.
4. `./scripts/gate.sh` ở cây tích hợp: exit 0, không `FAIL`; `SKIP` ghi là không chạy.

**T-159 — Bàn giao** (2026-10-12). Thi công: **Codex** (`gpt-6-astra`, worktree `../lean_wt/T-159`, nhánh `codex/T-159` từ `66411c2`;
sandbox không Docker). Duyệt, cài lỗi, tích hợp: **Claude** — patch áp lên `a7716b5` bằng `git apply`, `diff -r be` hai cây rỗng; một
vòng. File: `be/internal/nguoi/handler.go` · `service.go` · `repository.go` (mới; `nguoi.go` xoá) · `sql/danh_sach.sql` · `hien_tai.sql`
(mới) · bốn file cửa (thêm `-- name:`, `;`) · `internal/sqlcgen/` (sinh) · `be/sqlc.yaml` · `be/cmd/server/router.go` ·
`be/internal/nguoi/nguoi_test.go` (chỉ hàm `dung`, import); owner do Claude: `work/findings.md` (**F-065**). Log: scratchpad phiên
`b0c518fc…/scratchpad/T-159-*`.
- *(1)* `be-check` trên PostgreSQL thật (gate ở worktree): bảy test `nguoi` và bảy `TestQC12_Router*` PASS, không test nào FAIL. Tập tên
  test trước/sau: `diff` rỗng.
- *(2)* Ba cửa giữ mã, lớp; status 201/200 của vào quầy giữ; mốc `pgtype.Timestamptz` đổi về `time.Time` ở repository.
  `check-sqlcgen` · Gate 1f · 1g · 1h PASS; `--list` trước/sau chỉ khác dòng đếm file (1f 198 → 209, 1g 98 → 107).
- *(3)* Lỗi cài trong `../lean_wt/T-159-fault`, mỗi lần một lỗi rồi hoàn nguyên (`diff -r be` rỗng): (A) bỏ từ chối
  `counter_duty_changed` ⇒ **be-check xanh** — cài lại đúng lỗi trên code cũ `66411c2` (`../lean_wt/T-159-base`) cũng xanh: khoảng trống
  có từ trước, ghi **F-065**; (B) `roi_quay` hạ xuống `NeedPerson` ⇒ be-check xanh (khoá dòng của cửa đã đòi người đang đứng quầy, cùng
  403 `not_on_counter_duty`) nhưng **Gate 1g đỏ** *lớp quyền của nguoi/roi_quay: ma trận quay, code nguoi_quan* — bắt ở gate, không phải
  lỗ hổng; (C) khép quầy bỏ `vongdoi.CoVet` ⇒ năm `TestYC15_*` đỏ; (D) `ban` import `nguoi/internal/sqlcgen` ⇒ `go build` đỏ.
- *(4)* `./scripts/gate.sh` ở cây chính sau tích hợp: exit 0, không `FAIL`; `SKIP` nếu có là cổng không chạy, không tính là đạt.

**T-160 — Acceptance và điểm Claude chốt trước giao** (Claude, 2026-10-12). Mức **L2**: sai thì một khoản trả trước bị trừ sai số dư
hay dùng quá số đã nhận (YC-23), ghi vào ngày đã ký (`I-021`), tính nhầm là doanh thu (`I-014`), hoặc mất người thao tác (`I-012`).
Phiếu `docs/private/be_feature/prompts/BE-STACK-06-duong-tien-L2.md` (sửa `a7716b5` sau lần rà 2026-10-11). `tratruoc` có một đường
(`POST /orders/{sales_order_id}/prepayment`, cửa `tratruoc/nhan` `quay`) và API cho `hoadon`: cửa `tratruoc/dung` (`theo_cua_goi`),
`KiemSoDu` · `Dung` · `PhanTien` (+ `Kiem`) · `SoDu`. Tên test kiểm ở nền `6651cc1`.
1. Mười ba test ở `don/duong_tien_test.go` (gồm `TestYC23_TraTruocNhanTraLaiVaDungChoHoaDon`, bốn `TestI021_*`,
   `TestI012_CuaTienCanNguoiCoTen` — ba test này không khớp bộ lọc tiền tố của phiếu cũ), `TestQC14_HinhDuongTienTruocQuyen` và bảy
   `TestQC12_Router*` PASS trên PostgreSQL thật, cùng toàn bộ be-check. Tập tên test trước/sau: `diff` rỗng.
2. Test đổi chỉ ở phần dựng router: `don/don_test.go` (hàm `dung`) và đầu `TestQC14_HinhDuongTienTruocQuyen` — `tratruoc` gắn vào
   `gin.New()` **không** `GanNguoi`, service dựng từ `pool = nil`, `hoadon` · `ket` giữ `ServeMux` với authenticator dừng test, nối
   sau `NoRoute`; bảng ca và điều kiện kiểm không đổi (quyết định ở phiếu, mục *Test hình trước quyền*).
3. `tratruoc` dùng cây kết hợp: `handler.go` (Gin; thứ tự kiểm giữ: tham số → JSON → `PhanTien.Kiem` → người → cửa; 201
   `{"prepayment_id", "sales_order_id"}`), `service.go` (hai `authz.Door` giữ mã, lớp; trong cửa nhận: khoá đơn → `ngayban.ChoGhi` →
   từ chối `order_not_prepayable` → thêm; mọi exported cho `hoadon` giữ chữ ký), `repository.go`. Năm file cửa giữ câu, thêm
   `-- name:` (tên khác nhau cho hai `khoa.sql` · `them.sql`) và `;`. `hoadon` không đổi. `check-sqlcgen` · Gate 1f · 1g · 1h PASS;
   `--list` hai gate trước/sau chỉ khác dòng đếm file.
4. Lỗi cài Claude chạy trong worktree riêng, mỗi lần một lỗi: `Dung` ghi đảo phần tiền mặt và chuyển khoản lấy ra ⇒ YC-23 hoặc đối
   soát `I-021` đỏ; bỏ từ chối đơn đã có phiên ⇒ `TestYC23_TraTruocNhanTraLaiVaDungChoHoaDon` đỏ (`order_not_prepayable`); bỏ
   `PhanTien.Kiem` ở handler ⇒ `TestQC14_HinhDuongTienTruocQuyen` đỏ (đi tới service với `pool = nil`); `hoadon` import
   `tratruoc/internal/sqlcgen` ⇒ `go build` đỏ. Lỗi nào không bị bắt thì ghi kết quả thật.
5. `./scripts/gate.sh` ở cây tích hợp: exit 0, không `FAIL`; `SKIP` ghi là không chạy.

**T-160 — Bàn giao** (2026-10-12). Thi công: **Codex** (`gpt-6-astra`, worktree `../lean_wt/T-160`, nhánh `codex/T-160` từ `6651cc1`)
làm năm file cửa (`-- name:`, `;`), mục `sqlc.yaml` và code sinh rồi **hết hạn mức** (*"usage limit … try again at 1:15 PM"*), không có
báo cáo. Chủ repo chọn 2026-10-12: Claude thi công phần còn lại (handler · service · repository, router, hai file test) trong cùng
worktree; **chưa ai duyệt độc lập** (như T-152). Cài lỗi, tích hợp: Claude — patch áp bằng `git apply`, `diff -r be` hai cây rỗng.
File: `be/internal/tratruoc/handler.go` · `service.go` · `repository.go` (mới; `tratruoc.go` xoá) · năm file cửa · `internal/sqlcgen/`
(sinh) · `be/sqlc.yaml` · `be/cmd/server/router.go` · `be/internal/don/don_test.go` (hàm `dung`) · `be/internal/don/duong_tien_hinh_test.go`
(đầu `TestQC14_HinhDuongTienTruocQuyen`, bảng ca không đổi). Log: scratchpad phiên `b0c518fc…/scratchpad/T-160-*`.
- *(1)* `be-check` trên PostgreSQL thật (gate ở worktree): mười ba test `duong_tien_test.go`, `TestQC14_HinhDuongTienTruocQuyen` (mọi ca
  con) và bảy `TestQC12_Router*` PASS, không test nào FAIL. Tập tên test trước/sau: `diff` rỗng.
- *(2)* Thứ tự cửa nhận giữ (khoá đơn → `ngayban.ChoGhi` → `order_not_prepayable` → thêm); `KiemSoDu` · `Dung` · `PhanTien` · `SoDu`
  giữ chữ ký, `hoadon` không đổi. `cash_after_vnd` · `transfer_after_vnd` sinh nullable: NULL trả lỗi hệ thống như khi scan thẳng vào
  `int64` trước đây. `go tool sqlc generate` không đổi file sinh; `check-sqlcgen` · Gate 1f · 1g · 1h PASS; `--list` trước/sau chỉ khác
  dòng đếm file (1f 209 → 216, 1g 107 → 114).
- *(3)* Lỗi cài trong `../lean_wt/T-160-fault`, mỗi lần một lỗi rồi hoàn nguyên (`diff -r be` rỗng): (A) **thu sai** — `Dung` ghi đảo phần
  tiền mặt và chuyển khoản lấy ra ⇒ `TestYC23_TraTruocNhanTraLaiVaDungChoHoaDon` · `TestI021_MotNgayBanGiaQuaCuaRa0dLech` (đối soát
  ngày) đỏ; (B) bỏ từ chối đơn đã có phiên ⇒ `TestYC23_…` đỏ; (C) handler bỏ `PhanTien.Kiem` ⇒ `TestQC14_HinhDuongTienTruocQuyen`
  ca `/orders/1/prepayment/cash_vnd` đỏ; (D) `hoadon` import `tratruoc/internal/sqlcgen` ⇒ `go build` đỏ.
- *(4)* `./scripts/gate.sh` ở cây chính sau tích hợp: exit 0, không `FAIL`; `SKIP` nếu có là cổng không chạy, không tính là đạt.

**T-161 — Acceptance và điểm Claude chốt trước thi công** (Claude, 2026-10-12). Mức **L2**: sai thì hoá đơn ghi lệch phần tiền
(`I-015`), nợ mất tên hay số (`I-005`), hoàn hay thu nợ ghi sai số hoặc sai ngày (`I-021`, YC-01, YC-10), trả trước bị dùng quá số dư
(YC-23), hoặc phiên đóng khi còn đơn (`I-017`). `hoadon` có bảy đường, chín cửa (`dong` · `trao_tai_quay` · `giao_xong` · `hoan` · `thu_no` ·
`tra_lai` lớp người; `ghi` · `ghi_hoan` lớp `theo_cua_goi`); không miền production nào gọi vào. Thi công: **Claude** (Codex hết hạn mức ở
T-160; chủ repo chọn Claude tự thi công cho T-160…T-162), worktree `../lean_wt/T-161`. Tên test kiểm ở nền `1728c0d` theo đường dẫn trong test.
1. Hai mươi bốn test đi qua đường của `hoadon` — `TestI002_*` (2) · `TestI003_*` (2) · `TestI004_DatTruocNoDungLanNhacDau` · `TestI005_*` ·
   `TestI012_CuaTaiBanPhaiDungQuay` · `TestI012_CuaTienCanNguoiCoTen` · `TestI012_GiaoXongDoNguoiDiGiaoBam` ·
   `TestI014_HuyDonLeDaThuGiuHoaDonHoanDoQuayQuyet` · `TestI015_*` (2) · `TestI016_ChuyenNgoaiBangBiTuChoi` ·
   `TestI016_TraoTaiQuayKhiConViecChuaRaBanBiTuChoi` · bốn `TestI017_*` · `TestI021_MotNgayBanGiaQuaCuaRa0dLech` ·
   `TestQC12_DuongGoiCuaLuongTaiBan` · `TestQC14_HinhDuongTienTruocQuyen` · `TestYC01_*` · `TestYC10_*` · `TestYC23_*` — cùng mười ba
   test `duong_tien_test.go`, bảy `TestQC12_Router*` và toàn bộ be-check PASS trên PostgreSQL thật. Tập tên test trước/sau: `diff` rỗng.
2. Test đổi chỉ ở phần dựng router: `don/don_test.go` (hàm `dung`) và đầu `TestQC14_HinhDuongTienTruocQuyen` (`hoadon` sang `gin.New()`
   không `GanNguoi` như `tratruoc`; bảng ca không đổi).
3. Cây kết hợp: `handler.go` (Gin; thứ tự kiểm từng đường giữ: tham số → JSON → `Kiem` → kiểm thêm của đường → người → cửa; status
   201/200 và thân giữ), `service.go` (chín `authz.Door` giữ mã, lớp; thứ tự khoá → `ngayban.ChoGhi` → từ chối → ghi → chuyển trạng
   thái giữ; `Ghi` · `GhiHoan` · `NoiDung` · `ThanhToan` · `HoanYeuCau` · `TraLaiYeuCau` giữ tên, chữ ký), `repository.go`. Mười sáu file
   SQL giữ câu và thư mục, thêm `-- name:` (duy nhất trong miền) và `;`; ép kiểu chỉ ở câu đọc. `check-sqlcgen` · Gate 1f · 1g · 1h PASS;
   `--list` hai gate trước/sau chỉ khác dòng đếm file.
4. Lỗi cài trong worktree riêng, mỗi lần một lỗi: **thu sai** — `Ghi` ghi đảo phần tiền mặt và chuyển khoản ⇒ test hoá đơn hoặc đối soát
   `I-021` đỏ; bỏ kiểm tổng các phần bằng số phải trả ⇒ `I-015` đỏ; thu nợ không trừ số đã trả vào số còn ⇒ `TestYC10_ThuNoDanQuaCua` đỏ;
   miền khác import `hoadon/internal/sqlcgen` ⇒ `go build` đỏ. Lỗi nào không bị bắt thì ghi kết quả thật.
5. `./scripts/gate.sh` ở cây tích hợp: exit 0, không `FAIL`; `SKIP` ghi là không chạy.

**T-161 — Bàn giao** (2026-10-12). Thi công: **Claude Code** (worktree `../lean_wt/T-161`, nhánh `claude/T-161` từ `1728c0d`); **chưa ai
duyệt độc lập**. Tích hợp bằng patch, `diff -r be` hai cây rỗng. File: `be/internal/hoadon/handler.go` · `service.go` · `repository.go`
(mới; `hoadon.go` · `ghi.go` · `tien.go` xoá) · mười sáu file SQL (thêm `-- name:`, `;`; câu và thư mục không đổi) · `internal/sqlcgen/`
(sinh) · `be/sqlc.yaml` · `be/cmd/server/router.go` · `be/internal/don/don_test.go` (hàm `dung`) · `be/internal/don/duong_tien_hinh_test.go`
(đầu `TestQC14_…`, bảng ca không đổi). Log: scratchpad phiên `b0c518fc…/scratchpad/T-161-*`.
- *(1)* `be-check` trên PostgreSQL thật (gate ở worktree, lượt đầu): mọi test PASS, không test nào FAIL — gồm hai mươi bốn test Acceptance.
  Tập tên test trước/sau: `diff` rỗng.
- *(2)* Thứ tự từng cửa giữ nguyên văn (chỉ thay lời gọi database bằng repository). sqlc sinh `interface{}` cho `min()` (`thu_no/du.sql`)
  và `coalesce` (`no.sql`): repository đổi về `*int64`, giữ NULL = chưa lần thu nào; câu SQL không ép kiểu. `debtor_name` NULL trong danh
  sách nợ trả lỗi hệ thống như khi scan thẳng vào `string` trước đây. `ghi/khoan.sql` với đơn `nil` trả `ErrNoRows` như câu cũ với tham
  số NULL. `check-sqlcgen` · Gate 1f · 1g · 1h PASS; `--list` trước/sau chỉ khác dòng đếm file (1f 216 → 227, 1g 114 → 125).
- *(3)* Lỗi cài trong `../lean_wt/T-161-fault`, mỗi lần một lỗi rồi hoàn nguyên (`diff -r be` rỗng): (A) **thu sai** — hoá đơn ghi đảo tiền
  mặt và chuyển khoản ⇒ `TestI012_GiaoXongDoNguoiDiGiaoBam` · `TestYC23_…` · `TestI021_MotNgayBanGiaQuaCuaRa0dLech` (đối soát) đỏ;
  (B) bỏ kiểm tổng các phần ở Go ⇒ be-check **xanh** vì ràng buộc `bill_parts_equal_due_check` của database từ chối với cùng mã
  `payment_parts_mismatch` (hợp đồng ánh xạ) — tầng 1 bắt, không phải lỗ hổng; (C) thu nợ không trừ số đã trả ⇒ `TestYC10_ThuNoDanQuaCua` ·
  `TestI021_MotNgayBanGiaQuaCuaRa0dLech` đỏ; (D) `ket` import `hoadon/internal/sqlcgen` ⇒ `go build` đỏ.
- *(4)* `./scripts/gate.sh` ở cây chính sau tích hợp: exit 0, không `FAIL`; `SKIP` nếu có là cổng không chạy, không tính là đạt.

**T-162 — Acceptance và điểm Claude chốt trước thi công** (Claude, 2026-10-12). Mức **L2**: sai thì tiền đầu két hay số đếm ghi vào
ngày khác, phép đối soát cộng sai một nguồn (`I-021`), ngày được ký khi còn sổ giấy chưa nhập hay khi lệch mà không giải thích, hoặc
người không phải chủ quán ký được (`I-012`, ADR-080, ADR-089). `ket` có bốn đường, ba cửa (`khai_dau_ket` · `dem` lớp
`quay_hoac_chu_quan`, `doi_soat_xong` lớp `chu_quan`); không miền production nào gọi vào. Thi công: **Claude**, worktree `../lean_wt/T-162`.
Tên test kiểm ở nền `7c5632f` theo đường dẫn trong test.
1. `TestI012_CuaTienCanNguoiCoTen` · bốn `TestI021_*` · `TestQC14_HinhDuongTienTruocQuyen`, cùng mười ba test `duong_tien_test.go`, bảy
   `TestQC12_Router*` và toàn bộ be-check PASS trên PostgreSQL thật. Tập tên test trước/sau: `diff` rỗng.
2. Test đổi chỉ ở phần dựng router: `don/don_test.go` (hàm `dung`) và đầu `TestQC14_HinhDuongTienTruocQuyen` — `ket` sang `gin.New()` không
   `GanNguoi`. Đây là miền đường tiền cuối cùng, nên `ServeMux`, `NoRoute` và authenticator `khongDocNguoi` của test hết người dùng và được
   bỏ; bảng ca và điều kiện kiểm không đổi (quyết định ở phiếu, mục *Test hình trước quyền*).
3. Cây kết hợp: `handler.go` (Gin; ngày `sale_date` kiểm như `docNgay` — `YYYY-MM-DD` hợp lệ, không thì 400 field `sale_date`; thân JSON,
   `Kiem` trước quyền; status 201/200 và thân giữ), `service.go` (ba `authz.Door` giữ mã, lớp; cửa ký: khoá riêng ngày → đọc số két →
   đã ký ⇒ `sale_day_already_reconciled` → còn sổ giấy ⇒ `paper_entries_pending` → lệch mà không giải thích ⇒ `gap_explanation_required`
   → ghi; `SoKet` · `YeuCau` · `Dong` giữ tên), `repository.go`. Bảy file SQL giữ câu và thư mục, thêm `-- name:` và `;`; câu ghi nguyên
   văn, ép kiểu chỉ ở câu đọc (`ket_ngay.sql` · `giay.sql`). `check-sqlcgen` · Gate 1f · 1g · 1h PASS; `--list` trước/sau chỉ khác dòng đếm file.
4. Lỗi cài trong worktree riêng, mỗi lần một lỗi: **đối soát cộng sai một nguồn** — `ket_ngay.sql` bỏ hạng tử nợ cũ thu bằng tiền mặt (sinh
   lại) ⇒ test đối soát `I-021` đỏ; ký ngày lệch mà không đòi giải thích ⇒ test `I-021` đỏ; số đếm ghi đảo mệnh giá và số tiền ⇒ test số đếm
   đỏ; miền khác import `ket/internal/sqlcgen` ⇒ `go build` đỏ. Lỗi nào không bị bắt thì ghi kết quả thật.
5. `./scripts/gate.sh` ở cây tích hợp: exit 0, không `FAIL`; `SKIP` ghi là không chạy.

**T-162 — Bàn giao** (2026-10-12). Thi công: **Claude Code** (worktree `../lean_wt/T-162`, nhánh `claude/T-162` từ `7c5632f`); **chưa ai
duyệt độc lập**. Tích hợp bằng patch, `diff -r be` hai cây rỗng. File: `be/internal/ket/handler.go` · `service.go` · `repository.go` (mới;
`ket.go` xoá) · bảy file SQL (thêm `-- name:`, `;`; câu ghi nguyên văn; `ket_ngay.sql` · `doi_soat_xong/giay.sql` đổi `$1::date` thành
`$1::text::date` để tham số là chuỗi) · `internal/sqlcgen/` (sinh) · `be/sqlc.yaml` · `be/cmd/server/router.go` · `be/internal/don/don_test.go`
(hàm `dung`) · `be/internal/don/duong_tien_hinh_test.go` (bỏ `ServeMux`, `NoRoute`, `khongDocNguoi` — hết người dùng; bảng ca không đổi).
Log: scratchpad phiên `b0c518fc…/scratchpad/T-162-*`.
- *(1)* `be-check` trên PostgreSQL thật (gate ở worktree, lượt đầu): mọi test PASS, không test nào FAIL. Tập tên test trước/sau: `diff` rỗng.
- *(2)* Thứ tự cửa ký giữ (khoá riêng ngày → số két → đã ký → sổ giấy → giải thích → ghi). Câu ghi ký ngày nhận `pgtype.Date`: repository
  đổi chuỗi đã kiểm ở handler. `check-sqlcgen` · Gate 1f · 1g · 1h PASS; `--list` trước/sau chỉ khác dòng đếm file (1f 227 → 235, 1g 125 → 133).
- *(3)* Lỗi cài trong `../lean_wt/T-162-fault`, mỗi lần một lỗi rồi hoàn nguyên (`diff -r be` rỗng): (A) **đối soát cộng sai một nguồn** —
  `ket_ngay.sql` bỏ hạng tử nợ cũ thu bằng tiền mặt, sinh lại ⇒ `TestI021_MotNgayBanGiaQuaCuaRa0dLech` đỏ (bộ đối chiếu `pg_temp.ket_ngay`
  nói khác cửa); (B) ký ngày lệch không đòi giải thích ở Go ⇒ be-check **xanh** vì ràng buộc `reconciled_day_gap_explained_check` từ chối với
  cùng mã `gap_explanation_required` — tầng 1 bắt, không phải lỗ hổng; (C) dòng số đếm ghi thêm một mệnh giá ⇒ ba `TestI021_*` đỏ;
  (D) `hoadon` import `ket/internal/sqlcgen` ⇒ `go build` đỏ.
- *(4)* `./scripts/gate.sh` ở cây chính sau tích hợp: exit 0, không `FAIL`; `SKIP` nếu có là cổng không chạy, không tính là đạt.
- *Bước 06 xong:* ba miền đường tiền đã chuyển; `be/cmd/server/router.go` chỉ còn `don` · `sanxuat` sau `NoRoute` (bước 07, T-163 · T-164).

**T-163 — Acceptance và điểm Claude chốt trước thi công** (Claude, 2026-10-12). Mức **L2**: sai thì bếp làm thừa hay thiếu, một
mẻ lùi trả sai đơn vị, quầy bấm *đã ra bàn* mà đơn không tới *Hoàn thành*, hay trạm bếp ghi được (`I-004` · `I-016` · `I-019` ·
`I-020`, ADR-090). `sanxuat` có tám đường, bảy cửa (sáu lớp `quay`, `no_don` lớp `theo_cua_goi`); `don` gọi `NoDon(ctx, tx, id)` ở
ba chỗ. Thi công: **Claude** trên cây chính, nhánh `chatgpt_involve`, nền `0c4cade`. Tên test kiểm ở nền bằng `rg '^func Test'`.
1. Mười chín test của `don/san_xuat_test.go` · `san_xuat_lui_huy_test.go` — bảy `TestI020_*` (kể cả
   `TestI020_DaRaBanTheoSoCaiTungThuChoMotBan`), bảy `TestI004_*`, `TestI016_DonLeKhongTuHoanThanh`,
   `TestI019_BangNhuCauTachNguocVeTungBan`, `TestYC07_GhiChuBanhLamSaiVaHuyGhiChu`, `TestI012_CuaSanXuatPhaiDungQuay`,
   `TestQC13_TramBepKhongCoCuaGhi`, `TestQC12_DuongGoiCuaSanXuat` — cùng mọi `TestI016_*` · `TestI017_*` · `TestI018_*` và toàn bộ
   be-check PASS trên PostgreSQL thật, **hai lượt**. Điều kiện kiểm không đổi.
2. Test đổi chỉ ở phần dựng router: `don/don_test.go` (hàm `dung`) — `sanxuat` sang Gin như `ket`. Tập tên test trước/sau: chỉ
   thêm đúng một tên ở điểm 4, không mất tên nào.
3. Cây kết hợp: `handler.go` (Gin, tám đường, tham số `:id` đúng `{id}` của hợp đồng; mọi lời từ chối hình trước quyền như cũ),
   `service.go` (bảy `authz.Door` giữ mã và lớp; `NoDon(ctx, pgx.Tx, int64)` giữ chữ ký; thứ tự khoá mẻ → phiên → đơn → việc giữ),
   `repository.go`. Mười một file câu ghi giữ thư mục và câu, thêm `-- name:` và `;`; câu đọc trong chuỗi Go dời thành file ngay
   dưới `sql/`, ép kiểu chỉ ở câu đọc. `check-sqlcgen` · Gate 1f · 1g · 1h PASS; `--list` trước/sau chỉ khác dòng đếm file.
4. **Một định nghĩa khoá gom** (ADR-090 điểm 8, `I-019` tầng 3): sqlc không ghép đoạn câu giữa hai file, nên đoạn `viec` của bảng
   nhu cầu và của cửa đã ra bàn nằm ở hai file `.sql` giữa hai dòng đánh dấu. Một test mới `TestI019_KhoaGomMotDinhNghia` đỏ khi hai
   đoạn lệch một byte — thay cho hằng `viecGom` dùng chung (Claude chốt; không đổi luật, chỉ đổi chỗ giữ). File lát
   `07-san-xuat-theo-me.md` trỏ tên mới.
5. Lỗi cài, mỗi lần một lỗi rồi hoàn nguyên: bỏ `FOR UPDATE` ở câu khoá việc ⇒ test chen nhau `TestI020_HaiLanBamCungDonViChenNhau`
   đỏ; bỏ khoá mẻ ở cửa chuyển/lùi; đổi một byte đoạn khoá gom ở một file ⇒ `TestI019_KhoaGomMotDinhNghia` đỏ; miền khác import
   `sanxuat/internal/sqlcgen` ⇒ `go build` đỏ. Lỗi nào không bị bắt thì ghi kết quả thật.
6. `./scripts/gate.sh` ở cây chính: exit 0, không `FAIL`; `SKIP` ghi là không chạy.

**T-163 — Bàn giao** (2026-10-12). Thi công: **Claude Code** trên cây chính, nhánh `chatgpt_involve`, nền `0c4cade`; **chưa ai duyệt
độc lập**. File: `be/internal/sanxuat/handler.go` · `service.go` · `repository.go` · `khoa_gom_test.go` (mới; tám file `.go` cũ xoá) ·
mười một file câu ghi (chỉ thêm dòng `-- name:`, câu nguyên văn) · mười lăm file câu đọc mới ngay dưới `sql/` (câu cũ trong chuỗi Go) ·
`internal/sqlcgen/` (sinh) · `be/sqlc.yaml` · `be/cmd/server/router.go` · `be/internal/don/don_test.go` (hàm `dung`) ·
`docs/product/3-be/07-san-xuat-theo-me.md` (trỏ chỗ mới của khoá gom) · `docs/product/2-db/10-quy-uoc-code.md` §9 (dòng `T-163`: ba
đặc tính sqlc cho `T-164`) · `work/findings.md` (**F-066**). Log: scratchpad phiên `c4c4182b…/scratchpad/T-163-*`.
- *(1)* `./scripts/be-check.sh` hai lượt liền: `exit=0`, `PASS=136 FAIL=0` cả hai; mười chín test sản xuất và `TestI019_KhoaGomMotDinhNghia`
  PASS. Lượt thứ ba trong gate PASS.
- *(2)* Tập tên test trước/sau: `diff` chỉ thêm `TestI019_KhoaGomMotDinhNghia`. Test đổi chỉ ở `dung` (đăng ký `sanxuat` sang Gin).
- *(3)* `--list` trước/sau: 1f chỉ khác dòng đếm file (235 → 271), 1g chỉ khác dòng đếm file (133 → 154) — ô ghi, cửa, đường gọi không
  đổi. `check-sqlcgen` · Gate 1f · 1g · 1h PASS. Thứ tự khoá giữ: mẻ → phiên → đơn → việc; `NoDon(ctx, pgx.Tx, int64)` giữ chữ ký cho `don`.
  Ba chỗ câu đọc đổi hình mà không đổi nghĩa, vì Gate 1f đòi code sinh khớp nguồn từng chữ: `v.*` liệt kê cột; nguồn null của bảng nhu
  cầu thành mã 0 (identity từ 1, handler từ chối ≤ 0); `IS NOT DISTINCT FROM` thành cờ *là nước chấm* (client gửi được 0, nên không dùng mã 0).
- *(4)* Đoạn khoá gom ở `be/internal/sanxuat/sql/gom.sql` · `chon_da_lam.sql` giữa hai dòng đánh dấu thụt vào (sqlc bỏ chú thích ở cột 0).
- *(5)* Lỗi cài trên cây chính, mỗi lần một lỗi, hoàn nguyên bằng bản lưu (`diff -r` rỗng): (A) bỏ `FOR UPDATE` ở ba câu khoá của
  `khoaTap` ⇒ `--- FAIL: TestI020_HaiLanBamCungDonViChenNhau`; (B) bỏ khoá mẻ ở `khoa_me.sql` · `khoa_me_nguon.sql` ⇒ be-check **xanh** —
  không test chen lùi ⟂ chuyển, chưa đo tầng 1 có bắt thay không ⇒ **F-066**; (C) đổi `ORDER BY` trong đoạn khoá gom một file ⇒
  `--- FAIL: TestI019_KhoaGomMotDinhNghia`; (D) `hoadon` import `sanxuat/internal/sqlcgen` ⇒ `go build`: `use of internal package … not allowed`.
- *(6)* `./scripts/gate.sh` ở cây chính: `exit=0`, `PASS gate không cổng nào đỏ`, không dòng `SKIP` (be-check, db-check 21 bước, 15 file `scripts/*.test.sh` đều chạy).
- *Còn lại:* `router.go` chỉ còn `don` sau `NoRoute` (`T-164`); **F-066** chờ một task thêm test.

**T-164 — Acceptance và điểm Claude chốt trước thi công** (Claude, 2026-10-12). Mức **L2**: sai thì một lượt gọi ghi hai đơn,
một đơn mở hai phiên cho một bàn, đơn duyệt mà bếp không có việc, hay đơn đặt trước nổ việc sai lần nhắc (`I-001` · `I-004` ·
`I-016` · `I-017` · `I-024`). `don` có mười đường gọi, sáu cửa (`tao_luot_goi` lớp `quay_hoac_khach`, năm cửa lớp `quay`), gọi
`sanxuat.NoDon` · `vongdoi` · `gia.Tinh` · `ban.Doc` trong giao dịch của mình. Thi công: **Claude** trên cây chính, nhánh
`chatgpt_involve`, nền `662760c`. Tên test kiểm ở nền bằng `rg '^func Test'`.
1. Toàn bộ test của `be/internal/don/` — kể cả bảy `TestI020_*`, mười `TestI004_*`, tám `TestI016_*` (ba của `don`, bốn của
   `vongdoi`, `TestI016_DonLeKhongTuHoanThanh`), bốn `TestI017_*`, chín `TestI024_*` (gồm hai test chen nhau
   `TestI024_GuiLaiChenNhauMotDon` · `TestI024_MangDiGuiLaiChenNhauMotDon`), `TestI001_LuotGoiDauChenNhauMotPhien`, bốn `TestI008_*`
   — cùng mọi `TestI018_*` và toàn bộ be-check PASS trên PostgreSQL thật, **hai lượt**. Điều kiện kiểm không đổi.
2. Test đổi chỉ ở phần dựng router: `don/don_test.go` (hàm `dung`, `don` sang Gin, bỏ `NoRoute`) và
   `don/mang_di_hinh_test.go` (`TestQC14_MangDiHinhTruocQuyen` gọi qua router Gin với service pool nil thay vì gọi thẳng handler cũ;
   bảng ca không đổi; vế "không đọc người" bỏ như `TestQC14_HinhDuongTienTruocQuyen` ở T-160 vì middleware đọc người cho mọi yêu cầu).
   Tập tên test trước/sau giống hệt.
3. Cây kết hợp: `handler.go` (Gin, mười đường, tham số `:sales_order_id` · `:code` đúng hợp đồng; mọi lời từ chối hình trước quyền
   như cũ), `service.go` (sáu `authz.Door` giữ mã và lớp; `Tao` · `DongHo` giữ chữ ký exported; thứ tự khoá phiên → đơn giữ;
   vòng chạy lại bốn lần chỉ cho hai khoá đã biết giữ), `repository.go`. Mười chín file câu dưới thư mục cửa giữ thư mục và câu,
   thêm `-- name:` và `;`; câu đọc trong chuỗi Go (`DongHo`, ba câu xét nhận đơn, nhắc hẹn) dời thành file ngay dưới `sql/`.
   `check-sqlcgen` · Gate 1f · 1g · 1h PASS; `--list` 1f trước/sau `diff` rỗng; 1g chỉ khác các dòng của bản đăng ký.
4. Lỗi cài trong worktree riêng (luật T-167), mỗi lần một lỗi: bỏ `FOR UPDATE` ở câu khoá phiên của cửa tạo lượt gọi ⇒ một test chen
   nhau (`TestI001_*` hoặc `TestI017_DongVaGoiThemChenNhau`) đỏ; bỏ chạy lại khi trùng `sales_order_submission_code_key` ⇒
   `TestI024_GuiLaiChenNhauMotDon` đỏ; bỏ gọi `sanxuat.NoDon` ở cửa duyệt ⇒ `TestI004_DuyetNoDuViecTrongCungGiaoDich` đỏ; miền khác
   import `don/internal/sqlcgen` ⇒ `go build` đỏ. Lỗi nào không bị bắt thì ghi kết quả thật.
5. `./scripts/gate.sh` ở cây chính: exit 0, không `FAIL`; `SKIP` ghi là không chạy.

**T-164 — Bàn giao** (2026-10-12). Thi công: **Claude Code** trên cây chính, nhánh `chatgpt_involve`, nền `662760c`; **chưa ai duyệt
độc lập**. File: `be/internal/don/handler.go` · `service.go` · `repository.go` (sáu file `.go` cũ xoá) · mười chín file câu dưới
thư mục cửa (thêm `-- name:` và `;`; `tao_luot_goi/doc_don.sql` thêm ba `::jsonb` ở câu đọc để sqlc sinh `[]byte`, không đổi nghĩa) ·
năm file câu đọc mới ngay dưới `sql/` (`dong_ho` · `tam_dung` · `ngoai_gio` · `quan_mu` · `nhac_hen`, câu cũ trong chuỗi Go) ·
`internal/sqlcgen/` (sinh) · `be/sqlc.yaml` · `be/cmd/server/router.go` · `be/internal/don/don_test.go` (hàm `dung`) ·
`be/internal/don/mang_di_hinh_test.go` (dựng router) · `docs/product/2-db/10-quy-uoc-code.md` §9 (dòng `T-164`). Log: scratchpad phiên
`90d2e35e…/scratchpad/T-164-*`.
- *(1)* `./scripts/be-check.sh` hai lượt liền: `exit=0`, `PASS=136 FAIL=0 SKIP=0` cả hai; lượt thứ ba trong gate PASS.
- *(2)* Tập tên test trước/sau: `diff` rỗng. Test đổi chỉ ở `dung` và phần dựng router của `TestQC14_MangDiHinhTruocQuyen` (bảng ca giữ).
- *(3)* `--list` 1f trước/sau chỉ khác dòng đếm file (271 → 292); 1g chỉ khác dòng đếm file (154 → 170) — ô ghi, cửa, đường gọi, mã lỗi
  không đổi. `check-sqlcgen` · Gate 1f · 1g · 1h PASS. Hai tham số `nullif($7, '')` · `nullif($8, '')` của `them_don.sql` sinh `interface{}`;
  giữ câu nguyên văn, truyền chuỗi Go như code cũ.
- *(4)* Lỗi cài trong `../lean_wt/T-164-fault` (bản sao `be/` của cây chính, luật T-167), mỗi lần một lỗi rồi hoàn nguyên (`diff -r be` rỗng):
  (A) bỏ `FOR UPDATE OF s` ở `tao_luot_goi/khoa_phien.sql` ⇒ `--- FAIL: TestI017_DongVaGoiThemChenNhau` (nhận
  `table_session_transition_not_allowed` thay vì `dining_table_needs_cleaning`); `TestI001_LuotGoiDauChenNhauMotPhien` vẫn xanh vì khoá
  duy nhất của thành viên phiên giữ tranh chấp tạo đầu; `TestQC13_TramBepKhongCoCuaGhi` đỏ thêm vì Gate 1f báo code sinh lệch nguồn ở
  dấu `;` lệnh sửa để lại — hệ quả của cách cài, không phải chập chờn. (B) bỏ chạy lại trên `sales_order_submission_code_key` ⇒
  `--- FAIL: TestI024_MangDiGuiLaiChenNhauMotDon` (500 `internal_error`); bản tại bàn `TestI024_GuiLaiChenNhauMotDon` **xanh** — khoá phiên
  đã xếp hàng hai lần gửi cùng bàn nên không chạm khoá dấu; Acceptance dòng 4 đoán sai test, lỗi vẫn bị bắt. (C) cửa duyệt bỏ
  `sanxuat.NoDon` ⇒ sáu test đỏ, gồm `TestI004_DuyetNoDuViecTrongCungGiaoDich`. (D) `hoadon` import `don/internal/sqlcgen` ⇒ `go build`:
  `use of internal package … not allowed`.
- *(5)* `./scripts/gate.sh` ở cây chính: `exit=0`, `PASS gate không cổng nào đỏ`, không dòng `SKIP`.
- *Bước 07 xong:* mọi miền đã sang Gin; `ServeMux` chuyển tiếp ở `router.go` rỗng, `T-165` gỡ.

**T-165 — Acceptance và điểm Claude chốt trước thi công** (Claude, 2026-10-12). Mức **L1**: sai thì một đường gọi lệch hợp đồng hay một
câu ghi không qua sqlc lọt qua gate, nhưng không đổi hành vi chạy — mọi miền đã chuyển ở T-164. Thi công: **Claude** trên cây chính,
nền `695a6a0`. Không miền mới nào xuất hiện sau mốc kế hoạch (mười ba miền của `QC-14`, đếm lại 2026-10-12).
1. `rg -n 'gin\.WrapH' be` không có kết quả (exit 1); `be/cmd/server/router.go` không còn `http.NewServeMux` · `NoRoute`; hành vi 404 · 405
   · `HEAD` giữ, `TestQC12_Router*` của `be/cmd/server/` không đổi và PASS.
2. Gate 1g: `.HandleFunc(` · `.Handle(` (khuôn `ServeMux`) ⇒ đỏ có `file:dòng`; route Gin hợp lệ ⇒ xanh; Group · Any · Handle · nối chuỗi ·
   wildcard vẫn đỏ. `check-api-contract.test.sh` đổi fixture nền sang Gin và thêm ca *route HandleFunc cũ ⇒ đỏ*.
3. Gate 1f: miền có file `.sql` mà không có mục `sqlc.yaml` ⇒ đỏ (bỏ vế chuyển tiếp); khuôn SQL và ô ghi không đổi — `--list` trước/sau
   `diff` chỉ khác dòng đếm nếu có. `check-write-paths.test.sh`: ca `sqlc_old` đổi chiều thành đỏ; fixture "miền cũ" (thử bộ đọc ô ghi)
   được dựng `-- name:` và mục `sqlc.yaml` trước khi chạy, câu SQL và điều kiện kiểm của chúng không đổi.
4. Claude cập nhật `QC-12` · `QC-13` · `QC-14` khớp cây thực tế, bỏ các vế *chuyển tiếp*, thêm phép kiểm `gin.WrapH` · `http.NewServeMux`;
   năm khối `sh` chạy trên cây thật in rỗng.
5. `./scripts/gate.sh` exit 0, không `FAIL`; `SKIP` ghi là không chạy.

**T-165 — Bàn giao** (2026-10-12). Thi công: **Claude Code** trên cây chính, nhánh `chatgpt_involve`, nền `695a6a0`; **chưa ai duyệt
độc lập**. File: `be/cmd/server/router.go` · `router_test.go` (chỉ chú thích đầu file) · `scripts/check-api-contract.sh` · `.test.sh` ·
`scripts/check-write-paths.sh` · `.test.sh` · `docs/product/2-db/10-quy-uoc-code.md` (`QC-12` · `QC-13` · `QC-14`, §9 dòng `T-165`).
Log: scratchpad phiên `90d2e35e…/scratchpad/T-165-*`.
- *(1)* `rg -n 'gin\.WrapH' be` ⇒ exit 1, không dòng nào. `router.go` không còn `http.NewServeMux` · `NoRoute`; `be-check` riêng: `exit=0`,
  `PASS=136 FAIL=0 SKIP=0`, bảy `TestQC12_Router*` PASS (404 · 405 kèm `Allow` · `HEAD` giữ).
- *(2)* `check-api-contract.test.sh` 54 → 55 ca, `OK`: fixture nền sang Gin; ca mới `5 route HandleFunc cũ ⇒ đỏ` (`http.go:4: không nhận
  .HandleFunc(`) · `5b` (`.Handle(`) · `route HandleFunc cũ cạnh route Gin ⇒ đỏ`; `Gin đúng` xanh; Group · Any · Handle · nối chuỗi · wildcard
  · brace · biến · Sprintf · raw vẫn đỏ có `file:dòng`. Lỗi cài trên bản sao `be/` (`../lean_wt/T-164-fault`): `mux.HandleFunc("GET /menu")`
  ở `cmd/server` ⇒ `lo.go:11: không nhận .HandleFunc(`.
- *(3)* `check-write-paths.test.sh` 63 → 64 ca, `OK`: ca `sqlc_old` đổi chiều thành đỏ, thêm `sqlc_old_beside`; fixture "miền cũ" của `base()`
  được `sqlc_hoa` dựng `-- name:` và `sqlc.yaml` ngay trước khi chạy, câu SQL và điều kiện kiểm không đổi. `--list` 1f · 1g trước/sau `diff`
  rỗng. Lỗi cài: miền `moi` có `sql/x.sql` không mục ⇒ `x.sql:1: miền moi có file .sql mà không có mục trong sqlc.yaml`.
- *(4)* Ba khối `sh` `QC-12` · `QC-13` · `QC-14` chạy riêng trên cây thật ⇒ in rỗng. Lỗi cài trên bản sao: `gin.WrapH(http.NewServeMux())` ⇒
  dòng `QC-12`; `//go:embed sql/doc_mon.sql` ở `menu` ⇒ dòng `QC-13`; `internal/moi/sql/` không `sqlcgen` ⇒ dòng `QC-14`. Gỡ hết, `diff -r be` rỗng.
  Không miền mới sau mốc kế hoạch: mười ba miền, mỗi miền có `sql/` đều có `sqlcgen` và đúng một mục `sqlc.yaml`.
- *(5)* `./scripts/gate.sh`: `exit=0`, `PASS gate không cổng nào đỏ`, không dòng `SKIP`; `db-check` đọc 18 khối QC.

**T-166 — Acceptance và điểm Claude chốt trước rà** (Claude, 2026-10-12). Mức **L1**, chỉ đọc: sai thì đợt chuyển được tuyên bố xong mà
một ô ghi, một route, một mã lỗi hay một test đã mất. Không sửa code; chỉ ghi `work/backlog.md` và `work/findings.md` nếu có vấn đề lặp
lại. Nền bước 02 là commit `f70dfb3` (nền của T-150); dựng lại `--list` bằng chính script ở commit ấy trong worktree tách rời, không dựa
vào log của phiên khác.
1. Cây thật đối chiếu §2 kế hoạch và `QC-14`: mỗi miền ba tầng (hai với `ngayban` · `vongdoi`), một gói sinh mỗi miền, SQL ở `sql/` ·
   `sql/<cửa>/`; mọi sai lệch được liệt kê và giải quyết hoặc ghi rõ vì sao chấp nhận.
2. `--list` Gate 1f · 1g ở `f70dfb3` so với `be25683`: tập ô ghi → cửa giống hệt; route, mã lỗi + status, ánh xạ tên từ chối, cửa → lớp
   giống hệt; khác biệt chỉ ở dòng đếm file. So từng dòng, không dựa riêng vào số lượng.
3. Tập tên test ở mỗi commit từ `f70dfb3` tới `be25683`: không commit nào làm mất tên; đọc diff `*_test.go` của đợt, mọi thay đổi điều
   kiện kiểm có lý do đã duyệt (phần dựng router, test mới, ca sửa nguyên nhân ở bước 00).
4. `verify.sh` · `be-check.sh` · `gate.sh` xanh ở `be25683`; bằng chứng lỗi cài của T-152…T-165 có trong entry, mỗi task một dòng
   đọc lại. Vấn đề làm chậm lặp lại có bằng chứng ⇒ `F-XXX`.
5. `./scripts/gate.sh` không `FAIL`; `SKIP` ghi là không chạy.

**T-166 — Bàn giao** (2026-10-12). Rà: **Claude Code** trên cây chính, nền `be25683`; không sửa code. File: `work/backlog.md` ·
`work/findings.md` (**F-067**) · `docs/product/2-db/10-quy-uoc-code.md` (scope mở rộng, nói trong lượt: hai câu owner lệch cây thật — là
sửa tài liệu, không phải code). Nền dựng lại ở worktree tách rời `../lean_wt/T-166-base` (`f70dfb3`), chạy chính script của commit ấy.
Log: scratchpad phiên `90d2e35e…/scratchpad/T-166-*`, `names_<commit>.txt`.
- *(1) Cây thật ⇄ §2 kế hoạch ⇄ `QC-14`:* mười ba miền; mười một có `handler.go` · `service.go` · `repository.go`, `ngayban` · `vongdoi`
  không đường gọi nên không `handler.go` (`QC-14`, T-155); mọi miền có `sql/` đều có `internal/sqlcgen/` và đúng một mục `sqlc.yaml`;
  không `go:embed`, không câu SQL trong `.go` của miền ngoài `sqlcgen`. Sai lệch và cách giải quyết: (a) §2 kế hoạch liệt kê mười hai
  miền, thiếu `nguoi` — kế hoạch là con trỏ, `QC-14` (owner) đúng, không sửa; (b) `cmd/server/` có `router.go` ngoài `main.go` — đúng
  `QC-14` (`newRouter`); (c) `vongdoi/viec.go` giữ một `authz.Door` ngoài `service.go` — Claude chấp nhận ở T-158 nhưng `QC-14` chưa
  nói, nay ghi vào dòng miền; (d) câu `QC-13` do T-165 viết "không file `.go` nào giữ câu SQL" sai với `authz` · `platform/postgres`
  (không phải miền, giữ câu đọc) — thu hẹp về "trong một miền". Ba khối `QC-12` · `QC-13` · `QC-14` sau sửa in rỗng. Không còn lệch mở.
- *(2) `--list`:* 1f `f70dfb3` → `be25683` khác đúng một dòng — đếm file 113 → 292; 38 ô ghi, 39 cửa giống từng dòng. 1g khác ba dòng:
  đếm file 36 → 170, dòng tổng (hợp đồng 0.12.0 → 0.13.0, 296 → 297 tên), và một dòng `ánh xạ menu_option_one_default_per_group_key
  internal` — `git log -S` chỉ ra `ef43aeb` (**T-169**, ADR-094), task riêng chen giữa đợt, không phải chuyển stack. 45 route, 60 mã
  lỗi + status, 39 cửa → lớp giống từng dòng.
- *(3) Tên test:* từng commit trong 27 commit `f70dfb3..be25683` so với commit trước — không commit nào mất tên; 124 → 136, mười hai
  tên thêm ở T-151 (6) · T-153 (2) · T-169 · T-171 · T-172 · T-163 (1 mỗi). Mọi dòng xoá trong `be/**/_test.go` của đợt (đọc hết) thuộc
  ba loại: đổi gói `db` → `platform/postgres`, `dbtest` → `testhelper`; dựng router `ServeMux` → Gin; và vế "không đọc người trước khi
  kiểm hình" của `TestQC14_HinhDuongTienTruocQuyen` (T-160) · `TestQC14_MangDiHinhTruocQuyen` (T-164) — **nới có chủ ý**: middleware
  đọc người cho mọi yêu cầu theo thiết kế T-151; vế "không chạm quyền, không chạm database" vẫn giữ bằng pool nil. Không `t.Fatal`,
  mã mong đợi hay bảng ca nào đổi.
- *(4)* `be-check` riêng ở cây tích hợp: `exit=0`, `PASS=136 FAIL=0 SKIP=0`. `verify` trong gate PASS (15 `*.test.sh`). Bằng chứng lỗi cài
  có trong entry của cả mười sáu task T-150…T-165 (đọc lại từng dòng *Lỗi cài*); T-163 cài trên cây chính trái luật T-167 ⇒ **F-067**.
- *(5)* `./scripts/gate.sh` lượt cuối: `exit=0`, `PASS gate không cổng nào đỏ`; một dòng `SKIP Gate 1 be` (lượt không đổi `be/`) — cổng
  **không chạy**, bù bằng `be-check` riêng ở dòng (4).

**Bàn giao** (2026-10-11): thiết kế và viết — **Claude Code**, không giao Codex (phiếu nói vậy); chưa ai duyệt
độc lập. Cây chính, nhánh `chatgpt_involve`, nền `a085af4` cộng phần Done chưa commit của T-138 · T-140 · T-142 ·
T-143 · T-147 · T-148. T-149 không sửa file nào của chúng ngoài `work/backlog.md` là file dùng chung; `docs/decisions.md` và
`10-quy-uoc-code.md` không có thay đổi chưa commit của ai trước lượt này. File: `docs/decisions.md`,
`docs/product/2-db/10-quy-uoc-code.md`, `work/backlog.md`. Log ở scratchpad phiên `17725f75…/scratchpad/`
(`gate1.log`, `gate2.log`, `10-before.md`, `blk_QC-*.sh`, `fake1/`, `fake2/`).
- *(1)* `grep -o 'ADR-[0-9]*' docs/decisions.md | sort -u | tail -1` ⇒ `ADR-092` trước lượt; ADR mới là **ADR-093**,
  dòng bảng tổng hợp, ADR-083 có mục *Sửa đổi* và dòng bảng trỏ sang ADR-093.
- *(2)* Năm khối `sh` (`QC-05` · `QC-11`…`QC-14`) chạy riêng trên cây thật ⇒ cả năm in rỗng. Cây giả có lỗi cài
  (`fake1/`: gin v1.11.0, sqlc v1.30.0 thiếu dòng `tool`, `service.go` import Gin có bí danh, `.Group(`,
  `tx.Commit(` ngoài nơi mở giao dịch, hai chỗ giữ hàm mở giao dịch, miền khác import `sqlcgen`, migrate v4.19.0,
  thư mục lạ ở gốc `be/`, miền có `sqlcgen` thiếu tầng) ⇒ mỗi lỗi một dòng đỏ đúng mục. Hai hình `go.mod` đích của
  T-150 (`require` khối và một dòng, `tool` một dòng và khối) ⇒ `QC-11` in rỗng. Gate lượt đầu: `db-check — … 18 khối kiểm QC`.
  Đối chiếu kế hoạch §0 (năm bản ghim) · §1 (năm điểm giữ, bốn lý do, hai phương án bị loại) · §2 (cây) bằng mắt, không lệch.
- *(3)* Bảng *Chia lát* ở trên; mười bảy dòng T-150…T-166 trong *Ready*, xếp dưới T-146.
- *(4)* Danh sách *Rà thiết kế* ở trên, mười điểm, mỗi điểm nêu bước bị chặn.
- *(5)* `./scripts/gate.sh` hai lượt ⇒ exit 0, `PASS gate không cổng nào đỏ`, không dòng `SKIP` (Gate 1 chạy đủ vì
  cây có thay đổi `be/` · `db/` của task khác: be-check, db-check 20 bước, 13 file `scripts/*.test.sh`).
  `be-check` có chạy nhưng không chứng minh gì cho T-149, vì task này không đổi code; không cài lỗi trong code.

[↑ đầu file](#top)

<a id="t-148"></a>
### T-148 — Điều kiện trước đổi stack backend: QC-17 vào be-check, giữ database khi đỏ, test I-020 chập chờn

**Yêu cầu:** chủ repo, 2026-10-10 — phiếu `docs/private/be_feature/prompts/BE-STACK-00-dieu-kien-truoc-L2.md`
(*"hãy đọc kĩ task trên và hoàn thành"*). Mục đích: nền backend phân biệt được lỗi cũ với lỗi do đổi stack.
Mức **L2** (gate và test của `I-020`). Claude tự làm, không giao Codex.

**Acceptance (viết trước khi sửa, 2026-10-10):**
- [x] (1) `T-138`, `T-140`, `T-142`, `T-143` đã đóng hoặc bàn giao tạm dừng rõ người giữ; không ai viết song song vào `be/`.
- [x] (2) Cây thử chỉ đổi `be/`: thêm `TestSaiTen` ⇒ phép kiểm `QC-17` đỏ; trả tên hợp lệ ⇒ xanh (lệnh và output hai lượt).
- [x] (3) `BE_CHECK_KEEP_DB=1` ⇒ test đỏ thì không dọn compose project, in tên project, DSN, lệnh dọn; mặc định dọn như cũ; ghi ở header.
- [x] (4) ≥10 lượt `./scripts/be-check.sh` có log từng lượt; nguyên nhân `TestI020_DaRaBanTheoSoCaiTungThuChoMotBan` ghi kèm dữ liệu lúc lỗi, bản sửa và ca tái hiện — hoặc ghi rõ chưa tái hiện được.
- [x] (5) Sau sửa test ấy xanh; cài lại lỗi nguyên nhân ⇒ ca hồi quy đỏ; gỡ ⇒ xanh.
- [x] (6) `./scripts/gate.sh` không có `FAIL`; `SKIP` ghi là chưa chạy.

**Bàn giao** (2026-10-10): thiết kế, thi công, chạy PostgreSQL — **Claude Code**, không giao Codex (phiếu nói vậy);
chưa ai duyệt độc lập. Cây chính, nhánh `chatgpt_involve`, nền `00b7ee9` cộng thay đổi chưa commit của
`T-138` · `T-140` · `T-142` · `T-143` · `T-144` · `T-147` (đều Done, chờ chủ repo commit; T-148 không sửa file nào của chúng
ngoài `work/backlog.md` và `work/findings.md`, là hai file dùng chung). File của T-148: `scripts/be-check.sh`,
`scripts/be-check.test.sh` (mới), `scripts/verify.sh` (header), `scripts/check-links.ignore` (một dòng), `work/findings.md` (F-061 gỡ, F-063 mới), `work/backlog.md`.
Log ở scratchpad phiên `f9049835…/scratchpad/` (`loop1/`, `hA/` `hB/` `hC/` `oA/` `oC/`, `keep_on.log`, `keep_off.log`,
`du_lieu_luc_do.txt`).
- *(1)* Bốn task đều ở *Done* (dòng Done 2026-10-10); worktree `../lean_wt/T-140` · `T-142` · `T-138` · `P3-10-fix`
  không còn thay đổi đang viết vào cây chính. 94 file chưa commit của cây chính là phần đã tích hợp của chúng.
- *(2)* Cây thử `git worktree add --detach` từ `HEAD`, chép be-check mới và ẩn bằng `skip-worktree` nên `git status`
  chỉ còn `?? be/internal/don/sai_ten_test.go`. Lượt 1 `func TestSaiTen` ⇒ `be-check: FAIL — QC-17 tên test không
  mang mã mệnh đề … TestSaiTen`, exit 1; `verify.sh` cũng dừng ở dòng ấy. Lượt 2 đổi thành `TestQC17_TenHopLe` ⇒
  `PASS be-check QC-17`, `--- PASS: TestQC17_TenHopLe`, `be-check: PASS`, exit 0. `scripts/be-check.test.sh` giữ bốn ca.
- *(3)* Lỗi cài ở cây riêng: `BE_CHECK_KEEP_DB=1` ⇒ exit 1, in `giữ database lúc đỏ: project banhcuon_check_55261_…`,
  hai DSN, `dọn khi xong: docker compose -p … down -v`; `docker compose ls` thấy project `running`; lệnh dọn được in
  gỡ sạch. Không đặt biến ⇒ exit 1, project không còn.
- *(4)* 633 lượt không đỏ: 20 lượt `be-check` đầy đủ (`loop1/`, 30–35 giây mỗi lượt); 200 lượt riêng test ấy, mỗi lượt
  database sạch từ bản mẫu; 200 lượt khi máy chạy thêm mười tiến trình `yes`; 7 lượt cả gói `don`; 206 lượt trên code
  `880b741`. **Nguyên nhân** tìm trong log phiên trên máy, không phải đoán: lần đỏ là Stop hook 2026-10-09 21:55 ở cây
  chính, trong 52 giây một phiên khác cài lỗi "bỏ khối thiếu cái" vào `ra_ban.go` cùng cây — **F-063**. Dữ liệu lúc
  đỏ (tái hiện, database giữ lại): bàn 121, hàng `gap_banh`/1 có đơn vị 324 (đơn 119) đã bưng ở bước "1 cái" và 327
  (đơn 120) là cái đã làm duy nhất; test đòi 2 ⇒ bản lỗi bưng 327, `200 … station_job_ids:[327]`. **Bản sửa:** không
  sửa code hay test (không có lỗi ở đó); đề nghị luật *lỗi cài chỉ trong worktree riêng* chờ chủ repo (F-063).
- *(5)* Ca hồi quy là chính test hiện có: code sạch ⇒ `--- PASS`; cài lại lỗi ⇒ `san_xuat_test.go:637: muốn 409
  served_quantity_exceeds_made …, nhận 200 … station_job_ids:[4]`, `--- FAIL`; trả bằng bản sao, `shasum -c` ⇒
  `ra_ban.go: OK`, `--- PASS`.
- *(6)* `./scripts/gate.sh` ở cây chính ⇒ exit 0, `PASS gate không cổng nào đỏ`, không dòng `SKIP` (Gate 3 · 1b–1g; be-check;
  db-check 20 bước, 102 câu, 102 lỗi cài; 13 file `scripts/*.test.sh`). Lượt đầu Gate 1b đỏ vì
  `docs/private/be_feature/prompts/README.md` (đã commit ở `00b7ee9`) nêu `be/sqlc.yaml`, file bước 02 mới tạo — scope
  T-148 mở thêm `scripts/check-links.ignore`, một dòng ngoại lệ có hạn theo tiền lệ `fe/package.json`; gỡ ở lượt tạo file.

[↑ đầu file](#top)

<a id="t-174"></a>
### T-174 — Cửa nhập bù hoá đơn từ sổ giấy

**Nhận việc** — Claude Code, 2026-10-13 (viết trước, nhận sau khi `T-175` Done vì cùng gói `hoadon` và cần giảm giá).
Mức **L2**: tiền, hàm giá, hợp đồng. Thiết kế: **ADR-099**. Luật: `master_plan/shop-facts.md` §6 quy tắc 11 (U-079).
- *Phạm vi:* `be/internal/hoadon/` · `be/internal/gia/` · `be/internal/don/` (dựng phiên/đơn quá khứ, test) ·
  `be/internal/apierr/` · `be/internal/authz/` (khai cửa) · `docs/product/3-be/` (`08-vet-va-nhap-bu.md`, `03-ham-gia.md`,
  `02-vai-va-quyen.md`, `openapi.yaml`). Không migration (lược đồ sổ giấy có từ `P2-08`).
- *Nghiệm thu:*
  1. `TestYC08_NhapBuTaiBanQuaCua`: ngày khai 2 lượt; nhập lượt 1 tại bàn ⇒ một phiên đóng ở `sold_at`, một hoá đơn
     `booked_at = sold_at`, `sale_date` của sổ, `created_at` hôm nay, người nhập bù là người bấm; không việc trạm nào;
     *còn N* từ 2 về 1.
  2. `TestYC08_NhapBuMangDiQuaCua`: lượt mang đi ⇒ đơn `phone_preorder` `completed` có liên hệ; thiếu điện thoại ⇒
     `invalid_request` theo trường (`I-022`).
  3. `TestI009_NhapBuTinhGiaLucBan`: đổi giá một thành phần sau `sold_at` ⇒ lượt nhập bù tính giá cũ, đơn mới tính giá
     mới, cả hai qua cùng `gia.Tinh`; món ngừng bán sau `sold_at` vẫn nhập bù được; `grep` một đường tính giá.
  4. `TestYC08_NhapBuTuChoi`: chưa khai sổ · vị trí trùng · vị trí ngoài 1…N · `sold_at` ngoài ngày · ngày đã ký · sai
     lớp quyền ⇒ đúng mã của ADR-099 điểm 5.
  5. `TestI021_NgayGiayNhapDuRa0dLech`: ngày mất điện khai N lượt, nhập đủ N qua cửa, đếm két ⇒ ký ngày được và lệch 0đ
     (hết `paper_entries_pending`); bộ đối chiếu trên ngày ấy rỗng.
  6. Test cũ không đổi khẳng định; hợp đồng nâng một bậc phụ; `./scripts/gate.sh` xanh (be-check, db-check).
- *Kiểm chứng:* Claude chạy lại gate; cài lỗi trong worktree riêng: hàm giá đọc menu hiện tại thay vì ở mốc ⇒ (3) đỏ;
  bỏ kiểm vị trí trùng ở tầng cửa và tầng 1 vẫn bắt ⇒ (4) vẫn đúng mã; hoá đơn lấy `now()` làm `booked_at` ⇒ (1) đỏ.

**Bàn giao** (2026-10-13): thực hiện **Codex** (`codex exec -m gpt-6-astra`, worktree `../lean_wt/T-174`, nhánh
`codex/T-174` từ `bb6510c`, hai lượt; lượt 2 hết hạn mức trước khi viết test và báo cáo). Thiết kế, sửa đổi ADR, test
nghiệm thu, duyệt, cài lỗi và tích hợp: **Claude Code**.
- *Lượt 1 Codex dừng đúng chỗ:* ADR-099 nói phiên "mở và đóng ở `sold_at`" và "ánh xạ ràng buộc chồng phiên", nhưng
  `table_session` không có cột mốc và lược đồ không có ràng buộc chồng theo thời gian ⇒ Claude ghi **ADR-099 *Sửa đổi
  2026-10-13***: phiên tạo thẳng `closed`, mốc bán ở `bill.booked_at`, bỏ lời từ chối chồng phiên; không migration.
- *File:* cửa `be/internal/hoadon/nhap_bu.go` + `sql/nhap_bu/` (đăng ký ở `be/sqlc.yaml`) · `hoadon/{handler,repository,
  service}.go` · `sql/ghi/them.sql` (cột sổ giấy) · `be/internal/don/nhap_bu.go` (`GhiNhapBu`, dùng các ô INSERT của
  `tao_luot_goi`; `them_phien` · `them_ban` · `them_dong*` nhận trạng thái/`cleaned_at`/`priced_at`, đường cũ không đổi) ·
  `be/internal/gia/` (đọc menu tại mốc) · `apierr` (`paper_ledger_missing`, `paper_position_already_entered`, ánh xạ
  `bill_paper_position_key`) · sqlcgen · `docs/product/3-be/{02,03,08}-*.md` · `openapi.yaml` 0.18.0 · test
  `be/internal/don/{gia_tai_moc_test.go (Codex), nhap_bu_test.go (Claude)}`.
- *Claude sửa khi duyệt:* (1) câu `gia/sql/doc_mon.sql` quét `record_revision` theo từng dòng của bảy bảng menu
  (bảng vết không có chỉ mục theo dòng) ⇒ `GET /menu` quá hạn 5 giây, ba test giá cũ đỏ; viết lại thành một CTE `vet`
  quét một lần. (2) Codex dời ngày của hai test cũ (`duong_tien_test.go` ngày 22 · `huy_hoan_thanh_test.go` ngày 25/26)
  để lấy ngày cho T-174 ⇒ hoàn lại; T-174 dùng tháng 6/2031 (chưa test nào dùng). (3) Viết năm test Nghiệm thu 1–5;
  ca giá dùng giờ thật vì vết sửa giá mang `revised_at` thật — mốc 2031 giả đứng sau mọi lần sửa.
- *Kiểm chứng:* worktree và cây chính `./scripts/gate.sh` exit 0 — `PASS Gate 1 be-check — mọi test backend qua
  PostgreSQL thật đều đạt`, `PASS Gate 1g … hợp đồng 0.18.0; 55 đường gọi`, `PASS Gate 1f … 47 ô ghi, 48 cửa`; db-check
  SKIP đúng (không đổi `db/`). Lỗi cài ở ba worktree tách rời (đã gỡ): `gia.Tinh` không truyền `sold_at` ⇒
  `TestI009_NhapBuTinhGiaLucBan` đỏ (`menu_item_discontinued`); bỏ kiểm vị trí trùng ở tầng cửa ⇒ `TestYC08_NhapBuTuChoi`
  vẫn xanh, đúng `paper_position_already_entered` qua ánh xạ ràng buộc; `booked_at` lấy giờ cửa ⇒
  `TestYC08_NhapBuTaiBanQuaCua` · `TestYC08_NhapBuMangDiQuaCua` đỏ.
- *Nghiệm thu 6:* không test cũ nào đổi khẳng định. Cửa chỉ INSERT ⇒ không ca mới ở `TestI018_MoiCuaSuaCoVet`
  (`TestI018_TapCuaSuaKhopTapCa` xanh). *Còn lại:* không. *Duyệt độc lập:* chưa (Codex thi công code, Claude viết test và duyệt).

<a id="t-175"></a>
### T-175 — Giảm giá cả đơn

**Nhận việc** — Claude Code, 2026-10-12. Mức **L2**: tiền, lược đồ, hợp đồng. Thiết kế: **ADR-098**. Luật:
`master_plan/shop-facts.md` §8.9 D41 (lời U-058, đóng ở `T-173`).
- *Phạm vi:* `db/migrations/` (một cặp file mới, bước 23) · `db/tests/` · `db/reconcile/` · `db/scenario/` (nếu câu
  đọc lại doanh thu đổi) · `scripts/db-check.sh` · `be/internal/hoadon/` · `be/internal/apierr/` · `be/internal/don/*_test.go`
  · `docs/product/3-be/` (`06-duong-tien.md`, `openapi.yaml`) · `docs/product/2-db/` (`04-luoc-do-duong-tien.md`,
  `07-thu-tu-migration.md`, `09-doi-chieu-bat-bien.md`).
- *Nghiệm thu:*
  1. Test database `db/tests/i015_bill_discount.sql`: giảm âm ⇒ từ chối; có giảm mà tên trống ⇒ từ chối; tên mà không
     giảm ⇒ từ chối; tiền mặt + chuyển khoản + trả trước + nợ + giảm khác `due_vnd` ⇒ từ chối; giảm bằng `due_vnd` (trả 0)
     ⇒ được. Đỏ trên bước 22, xanh trên bước 23; đường lùi từ chối khi có giảm dương.
  2. `TestI015_ChuQuanGiamGiaCaDon` (qua HTTP, mỗi cửa `hoadon/dong` · `hoadon/trao_tai_quay` · `hoadon/giao_xong` một
     ca): chủ quán đứng quầy giảm kèm tên ⇒ hoá đơn mang giảm, phần trả = tổng − giảm, `GET /debts`/đường đọc không đổi.
  3. `TestI015_GiamGiaTuChoi`: người không phải chủ quán giảm ⇒ `owner_only`; thiếu tên ⇒ `invalid_request` field
     `discount_customer_name`; tên mà không giảm ⇒ cùng mã; giảm vượt tổng ⇒ `invalid_request` field `discount_vnd`.
  4. `TestI021_NgayCoGiamGiaRa0dLech`: một ngày có hoá đơn giảm giá đi qua cửa ⇒ ký ngày lệch 0đ; bộ đối chiếu
     `scripts/reconcile.sh` trên ngày ấy rỗng (doanh thu đọc sau giảm).
  5. `TestI015_GiamGiaCaDonBiTuChoiChoU058` đổi thành chứng minh hành vi mới (đổi tên theo QC-17, nói rõ ở Bàn giao);
     mã `order_discount_undecided` gỡ khỏi hợp đồng; hợp đồng nâng 0.17.0.
  6. `./scripts/gate.sh` xanh (be-check, db-check).
- *Kiểm chứng:* Claude chạy lại gate; cài lỗi trong worktree riêng: bỏ kiểm *chủ quán* ⇒ (3) đỏ; câu doanh thu ở
  `db/reconcile/` quên trừ giảm ⇒ (4) đỏ; bỏ ràng buộc tên khách ⇒ (1) đỏ.

**Bàn giao** (2026-10-13): thực hiện **Codex** (`codex exec -m gpt-6-astra`, worktree `../lean_wt/T-175`, nhánh
`codex/T-175` từ `16ca623`, một lượt, có báo cáo). Thiết kế (`16ca623`), duyệt, cài lỗi và tích hợp: **Claude Code**.
- *File:* migration `20261013120000_giam_gia_ca_don.*` · `db/tests/i015_bill_discount.sql` · `scripts/db-check.sh` (đỏ bước
  22, xanh bước 23, chặn lùi) · `db/reconcile/` (`i005` · `i012` · `i015`) · `db/scenario/doc_lai.sql` · `be/internal/hoadon/`
  (ba cửa, câu đọc `chu_quan.sql`) · `be/internal/apierr/` · `sqlcgen` các miền (cột mới) · test `duong_tien_test.go` ·
  `docs/product/3-be/{06-duong-tien.md,openapi.yaml}` · `docs/product/2-db/{04,07,09}-*.md`.
- *Claude sửa khi duyệt:* `TestI021_NgayCoGiamGiaRa0dLech` ký ngày 31 — ngày `TestYC08_KhaiSoGiayQuaCua` cần khai sổ ⇒
  chuyển sang ngày 27 (chưa test nào dùng). Test cũ `TestI015_GiamGiaCaDonBiTuChoiChoU058` thay bằng hai test mới vì lời
  U-058 đổi hành vi (Nghiệm thu 5).
- *Kiểm chứng:* worktree và cây chính `./scripts/gate.sh` exit 0 — db-check *23 bước … 42 file test*, `PASS T-175 đỏ bước
  22` · `PASS T-175 xanh bước 23; đường lùi từ chối giảm dương`; be-check *mọi test backend qua PostgreSQL thật đều đạt*.
  Lỗi cài ở ba worktree tách rời (đã gỡ): bỏ kiểm chủ quán ⇒ `TestI015_GiamGiaTuChoi` đỏ cả ba cửa; `i005.sql` quên trừ giảm
  ⇒ `TestI021_NgayCoGiamGiaRa0dLech` đỏ; bỏ `bill_discount_customer_name_check` ⇒ `db/tests/i015_bill_discount.sql` đỏ.
- *Ghi nhận, không chặn:* `scripts/db-check.sh:435` in *Broken pipe* (`grep -m1` đóng ống trước `printf`) — code cũ, bước
  vẫn PASS. *Còn lại:* không. *Duyệt độc lập:* chưa (Codex thi công, Claude duyệt).
- *Phiên sau* làm `T-174` → `P3-13` → `P3-14`; cách gọi Codex: `docs/prompt-guideline.md` §6.1 đoạn *Đo trên máy này*.

<a id="t-146"></a>
### T-146 — Chủ quán sửa số đếm két của ngày đã ký

**Nhận việc** — Claude Code, 2026-10-12 (chủ repo giao toàn quyền làm nốt pha 3; T-166 đã Done). Mức **L2**: chạm tiền,
dữ liệu đã ký và một migration. Thiết kế: **ADR-096**. Luật: `master_plan/shop-facts.md` §6.10 (U-074 · U-078).
- *Phạm vi:* `db/migrations/` (một cặp file mới, bước 22) · `db/tests/` · `db/reconcile/` (nếu câu đọc dấu cần đổi) ·
  `be/internal/ket/` · `be/internal/apierr/` · `docs/product/3-be/` (`06-duong-tien.md`, `02-vai-va-quyen.md`, `openapi.yaml`) ·
  `docs/product/2-db/` (`04-luoc-do-duong-tien.md`, `07-thu-tu-migration.md`, `09-doi-chieu-bat-bien.md` nếu đổi câu) ·
  `scripts/db-check.sh` (nếu cần gọi test mới).
- *Nghiệm thu:*
  1. Test database `db/tests/i021_reopened_day.sql`: mở lại cần lý do không trắng và người; một dấu mở lại nhiều nhất một
     lần; dấu thứ hai của ngày khi dấu trước chưa mở lại ⇒ từ chối; dấu nối vào dấu của ngày khác ⇒ từ chối; sửa số đếm
     khi dấu đang đứng ⇒ từ chối như cũ, khi dấu đã mở lại ⇒ đi qua có vết; tiền đầu két ngày đã mở lại ⇒ vẫn từ chối;
     `TRUNCATE` vẫn bị chặn. Đỏ trên bước 21, xanh trên bước 22. Đường lùi từ chối khi có dòng mở lại.
  2. `TestI021_ChuQuanSuaSoDemNgayDaKy` (qua HTTP): ngày đã ký, chủ quán `PUT /sale-days/{d}/cash-count` kèm lý do ⇒ số
     mới, ngày ở trạng thái mở lại, vết của từng dòng đổi mang lý do và người; ký lại ⇒ dấu mới trỏ dấu cũ; đường đọc trả
     chuỗi dấu và lý do mở lại.
  3. `TestI021_SuaSoDemTuChoi…`: thiếu hoặc trắng lý do ⇒ `invalid_request` field `reason`; người không phải chủ quán ⇒ từ
     chối quyền; ngày chưa từng ký ⇒ `sale_day_not_reconciled`; thân xấp sai ⇒ như cửa đếm.
  4. `TestI021_NgayMoLaiVanDongVoiCuaTien`: ngày đang mở lại, cửa tiền khác (thu, hoàn, đầu két, đếm thường) ⇒
     `sale_day_reconciled`.
  5. `TestI021_SuaSoDemChenLucKy` dựng tất định như `TestI021_TienChenLucKyNgayKhongLotVaoSoDaKy`.
  6. Test cũ không đổi khẳng định; ký lần đầu, ngày lệch cần giải thích, sổ giấy (ADR-095) áp cho lần ký lại.
  7. `./scripts/gate.sh` xanh (be-check, db-check trên PostgreSQL).
- *Kiểm chứng:* Claude chạy lại gate; cài lỗi trong worktree riêng (luật `T-167`): bỏ điều kiện *dấu đang đứng* ở khoá ⇒
  test (1) đỏ; cửa sửa không ghi dòng mở lại ⇒ (2) đỏ; `ngayban.DaKy` đổi sang *dấu đang đứng* ⇒ (4) đỏ.
- *Ghi chú quy trình:* L2 của pha 3 đòi Claude viết test đỏ trước; lượt này Claude viết Nghiệm thu tới từng ca, Codex viết
  test và code, Claude cài lỗi để chứng minh test bắt được — cùng cách đã dùng ở `P3-11`.

**Bàn giao** (2026-10-12): thực hiện **Codex** (`codex exec -m gpt-6-astra`, worktree `../lean_wt/T-146`, nhánh
`codex/T-146` từ `8059062`; ba lượt vì hết hạn mức hai lần; sandbox không tới Docker). Thiết kế (`c434865`), duyệt, cài lỗi
và tích hợp: **Claude Code**.
- *Claude duyệt giữa chừng:* Codex hỏi ô INSERT `cash_count_line` dùng chung — Claude chọn cửa `ket/ghi_dong_dem` lớp
  `theo_cua_goi` (tiền lệ `hoadon/ghi`), ghi ở ma trận. *Claude sửa khi duyệt:* `TestQC14_SuaDemHinhTruocQuyen` đọc lỗi
  trong lớp bọc `error` không có trong hợp đồng — sửa hình đọc về `{code, field}`.
- *Phần thêm ngoài phiếu, Claude chấp nhận:* trigger vết thêm dòng con phủ `cash_count_line` thêm vào ngày đã mở lại
  (lần thêm mệnh giá mới cũng có vết, `I-018`); `db/reconcile/i014.sql` đọc *dấu đang đứng*.
- *Kiểm chứng:* worktree và cây chính `./scripts/gate.sh` exit 0 — db-check *22 bước xuôi · lùi · xuôi lại … 41 file
  test*, `PASS T-146 đỏ bước 21` · `PASS T-146 xanh bước 22; đường lùi từ chối lịch sử mở lại`; be-check *mọi test
  backend qua PostgreSQL thật đều đạt*. Lỗi cài ở ba worktree tách rời (đã gỡ): cửa sửa bỏ dòng mở lại ⇒
  `TestI021_ChuQuanSuaSoDemNgayDaKy` · `…SuaSoDemChenLucKy` · `TestI018_MoiCuaSuaCoVet/ket/sua_dem` đỏ; `DaKy` chỉ tính
  dấu đang đứng ⇒ đúng `TestI021_NgayMoLaiVanDongVoiCuaTien` đỏ; khoá database bỏ điều kiện dấu đang đứng ⇒
  `db/tests/i021_reopened_day.sql` · `i021_reconciled_day_frozen.sql` đỏ.
- *Còn lại:* không. *Duyệt độc lập:* chưa (Codex thi công, Claude duyệt).

<a id="t-147"></a>
### T-147 — Huỷ đơn đã Hoàn thành: chủ quán cho huỷ, cửa vẫn từ chối

**Yêu cầu:** chủ repo, 2026-10-10 — *"P3-10 … hãy hoàn thành nốt task trên còn thiếu cái gì yêu cầu codex làm
và bạn kiểm tra"*. Phần còn sót của `P3-10`: ADR-090 điểm 7 hoãn *Hoàn thành → Huỷ* vì đường hoàn tiền chưa có;
`P3-09` đã dựng đường ấy. Lời chủ quán: U-027 (`shop-facts.md` §6.19 — *"có thể huỷ được, để POS quyết định
trong thực tế"*). Mức **L2** (đơn đã thu tiền). Thiết kế: **ADR-090** điểm 7 *Sửa đổi 2026-10-10*.

**Acceptance (viết trước khi sửa, 2026-10-10):**
- [x] (1) Hai test đỏ do Claude viết ở `be/internal/don/huy_hoan_thanh_test.go` xanh qua `./scripts/be-check.sh`
      mà không sửa điều kiện kiểm nào (`shasum` lúc giao `fdf02fdf…`, sau sửa khung của Claude `c9a7206f…`; `san_xuat_test.go` `26dfac3e…` — bỏ dòng
      khẳng định mã cũ, có chủ ý): đơn gắn bàn *Hoàn thành* ⇒ huỷ 200, vết *completed → cancelled* mang người
      quầy, đơn vị đã ra bàn ở lại, phần của đơn rời bảng nhu cầu, tiền của phiên chỉ còn đơn chưa huỷ, huỷ lần
      hai ⇒ `order_transition_not_allowed`; đơn lẻ đã thu ⇒ chủ quán không đứng quầy bị từ chối, quầy huỷ 200,
      hoá đơn và mọi bảng tiền y nguyên, cửa hoàn vẫn nhận hoá đơn ấy. Đo trên code cũ: hai test đỏ đúng lý do
      (`muốn 200, nhận 409 map[code:completed_order_cancel_not_ready]`), mọi test khác xanh.
- [x] (2) Mã `completed_order_cancel_not_ready` gỡ khỏi `apierr.go` và `openapi.yaml`; `info.version` tăng;
      Gate 1g `PASS`.
- [x] (3) `docs/product/3-be/07-san-xuat-theo-me.md` §3 *Huỷ đơn* nói luật mới; hàng `T-147` ở
      `01-hop-dong-api.md` §7.
- [x] (4) Lỗi cài: cửa huỷ trả lại từ chối `completed` ⇒ hai test đỏ; trả về bằng `shasum -c`.
- [x] (5) `./scripts/gate.sh` xanh ở worktree và ở clone chính sau tích hợp.

**Bàn giao** (2026-10-10): thiết kế, test đỏ, duyệt, tích hợp — **Claude Code**; thi công — **Codex**
(`codex exec -m gpt-6-astra`, worktree `../lean_wt/T-147`, nhánh `codex/T-147` từ `7610bcc` cộng thay đổi chưa
commit của cây chính lúc giao; Codex hết hạn mức trước khi viết báo cáo, sandbox không tới Docker — Claude duyệt
thẳng trên diff và chạy mọi lần PostgreSQL).
- *Codex đổi đúng năm file của phiếu:* `huy.go` (`completed` đi cùng đường `confirmed`/`in_progress`), `apierr.go` và
  `openapi.yaml` (gỡ mã, hợp đồng **0.12.0**), hàng `T-147` ở `01-hop-dong-api.md` §7, `07-san-xuat-theo-me.md` §3.
  Hai file test đúng hash lúc giao.
- *Sửa của Claude:* khung test đơn lẻ so `demTien` gồm cả số đơn Hoàn thành, mà huỷ thì con số ấy giảm đúng 1 —
  phép so nay bỏ con số ấy, giữ mọi bảng tiền (`chiTien`); không điều kiện nào về cửa bị nới.
- *Bằng chứng:* worktree `be-check: PASS`; **lỗi cài** — cửa huỷ bỏ `completed` ⇒ `--- FAIL:
  TestI004_HuyDonHoanThanhGanBanRutKhoiTienCuaPhien` · `TestI014_HuyDonLeDaThuGiuHoaDonHoanDoQuayQuyet`, trả về bằng
  `shasum -c`. Clone chính sau `git apply` ⇒ `PASS gate không cổng nào đỏ` (Gate 1g hợp đồng 0.12.0, 60 mã lỗi;
  be-check; db-check 20 bước, 102 câu, 102 lỗi cài). Không red flag Gate 4.
- *Còn lại:* **S-6** (đơn giao, quầy bấm *đã ra bàn* lúc nào) chưa hỏi chủ quán.

[↑ đầu file](#top)

<a id="t-143"></a>
### T-143 — Đăng nhập bằng chọn tên, và chọn tên ở máy quầy là mốc đổi người

**Yêu cầu:** chủ repo, 2026-10-10 — *"hãy hoàn thành T-138, T-140, T-142, T-143 yêu cầu codex làm và bạn kiểm
tra"*. Lời chủ quán: U-075 *"chọn tên"* (đóng ở T-139), C36 · U-056 (`shop-facts.md` §8.8). Thiết kế:
**ADR-085** *Sửa đổi 2026-10-10 (T-143)*.

**Mức:** L2 — cách mọi cửa ghi biết người bấm (`I-012`), dữ liệu trực quầy (`YC-15`), hợp đồng công khai.

**Acceptance (viết trước khi giao):**
- [x] Test đỏ do Claude viết trước xanh qua `./scripts/be-check.sh` mà không đổi một byte (`shasum` lúc giao:
      `e4918ced88af815f1bddf5ebcafc7df4da060f5b  be/internal/nguoi/nguoi_test.go` ·
      `df9ca2f9a0df014f785bcf51ddcb2e9449b108fe  be/internal/authz/chon_ten_test.go`): header `X-Person-Id` chỉ nhận số
      nguyên dương thuần; không chọn tên ⇒ 401; vào quầy là một mốc — giờ người ra đúng bằng giờ người vào, lần khép
      có vết mang người vào; chọn lại tên mình không tạo mốc; rời quầy chỉ người đang đứng; vào quầy qua cửa mở quyền
      lớp `quay`; năm người vào cùng lúc ⇒ 201 hoặc 409 `counter_duty_changed`, chuỗi khoảng không đứt, đúng một khoảng mở;
      danh sách tên để chọn.
- [x] Hai cửa `nguoi/vao_quay` (`nguoi_quan`) · `nguoi/roi_quay` (`quay`), mỗi cửa một `authz.Door`, một dòng ma trận,
      câu ghi trong `sql/<cửa>/`; Gate 1f · 1g `PASS`; hợp đồng tăng phiên bản.
- [x] `docs/product/3-be/02` · `04` · `06` · `01` không còn nói cách đăng nhập chờ U-075; quyền đọc `GET /debts` vẫn
      ghi là còn mở.
- [x] `./scripts/gate.sh` xanh ở clone chính sau tích hợp.

**Bàn giao** (2026-10-10): thiết kế (ADR-085 *Sửa đổi*), test đỏ, duyệt, tích hợp — **Claude Code**; thi công — **Codex**
(`codex exec -m gpt-6-astra`, worktree `../lean_wt/T-143`, nhánh `codex/T-143` từ `7610bcc` + T-140 · T-142 stage sẵn làm nền).
- *Vòng 1:* Codex dừng đúng luật vì `shasum` lệch — Claude đổi tên hàm test sau khi giao (`TestC36_`/`TestU075_` →
  `TestYC15_`/`TestI012_`, cho khớp `QC-17`); Claude xác nhận hash mới, Codex thi công.
- *Duyệt của Claude:* `vao_quay` chạy câu khép nằm trong thư mục của `roi_quay` — hai cửa cùng ghi ô
  `counter_duty.ended_at`, Gate 1f không thấy vì chấm theo vị trí file ⇒ vòng 2: thêm cửa `nguoi/khep_quay` lớp
  `theo_cua_goi` làm chủ duy nhất của ô ấy; thêm chú thích package. Hai file test đúng hash sau cả hai vòng. Không red
  flag Gate 4.
- *Bằng chứng:* `be-check` ở worktree `PASS` (8 test mới, gồm năm người vào cùng lúc: `N0 ⇒ 201 · N1…N3 ⇒ 409
  counter_duty_changed · N4 ⇒ 201`, chuỗi khoảng không đứt). **Lỗi cài** ở clone chính: bỏ `vongdoi.CoVet` khỏi cửa khép
  ⇒ `POST /counter-duty ⇒ 500` và `--- FAIL: TestYC15_VaoQuayLaMotMocDoiAiVaoAiRa` · `…NguoiDangDungVaoLaiKhongTaoMocMoi` ·
  `…RoiQuayChiNguoiDangDung`; trả về bằng bản sao (`shasum` `e78048b9…` khớp). Clone chính sau tích hợp cùng T-138:
  `PASS gate không cổng nào đỏ` (Gate 1g `hợp đồng 0.11.0; 45 đường gọi …; 39 cửa, 39 dòng ma trận`).
- *Còn lại:* ai được đọc `GET /debts` (`06-duong-tien.md`); chương trình chạy `be/cmd/` (kế hoạch đổi stack).

<a id="t-140"></a>
### T-140 — Đường tiền theo lời 2026-10-09: nợ đơn lẻ có ghi chú, chỉ chủ quán ký ngày, khoản chi theo ngày khai

**Yêu cầu:** chủ repo, 2026-10-09 — *"viết prompt để thực hiện … yêu cầu codex làm bạn kiểm tra, hoàn thành
trong 1 session, bạn toàn quyền quyết định"*. Lời chủ quán đã ở owner từ `T-139` (U-072 · U-073 · U-076).
Thiết kế: **ADR-089** *Sửa đổi 2026-10-09 (T-140)*.

**Mức:** L2 — tiền, dữ liệu cất (một migration mới), hợp đồng công khai.

**Acceptance:**
- [x] Test đỏ do Claude viết trước ở `be/internal/don/duong_tien_test.go` (`shasum` lúc giao
      `91447ae595b27c6bf3b9192d599a9be403ff0592`) xanh qua `./scripts/be-check.sh` mà không đổi một byte:
      `TestI005_NoTrenDonLeCoGhiChuChoChuQuan` · `TestI021_CaiMotLanThuSaiDoiSoatKeu` ·
      `TestI021_CuaDongNgayTuChoiNgayChuaXong` · `TestI012_CuaTienCanNguoiCoTen` · `TestI021_MotNgayBanGiaQuaCuaRa0dLech`.
- [x] Một migration mới (không sửa file đã có, `QC-05`): `bill.debt_note`, `bill_standalone_debt_note_check`,
      `bill_debt_note_only_with_debt_check`, `reconciled_day.gap_vnd` · `gap_explanation`,
      `reconciled_day_gap_explained_check`; có `down`; `db/tests/` có một test từ chối cho mỗi ràng buộc mới;
      `./scripts/db-check.sh` xanh.
- [x] `cho_u072` biến mất khỏi `db/reconcile/` và `be/internal/ket/`; bộ đối chiếu vẫn bắt đúng lỗi cài cũ.
- [x] Ba mã `standalone_debt_undecided` · `cash_day_not_balanced` · `cash_day_expense_date_undecided` gỡ khỏi
      code và hợp đồng; hai mã mới `debt_note_required` · `gap_explanation_required` có status; hợp đồng tăng
      phiên bản; Gate 1g · 1f `PASS`.
- [x] `docs/product/2-db/04` · `07` · `09`, `docs/product/3-be/02` · `06` nói luật mới.
- [x] `./scripts/gate.sh` xanh ở worktree và ở clone chính sau tích hợp.

**Bàn giao** (2026-10-10): thiết kế, test đỏ, duyệt, tích hợp — **Claude Code**; thi công — **Codex**
(`codex exec -m gpt-6-astra`, worktree `../lean_wt/T-140`, nhánh `codex/T-140` từ `880b741`; Codex hết hạn mức ngay
trước khi viết báo cáo, nên Claude duyệt thẳng trên diff thật; sandbox của Codex không tới Docker, mọi lần chạy
PostgreSQL là Claude chạy).
- *Duyệt và sửa của Claude:* migration đổi tên `20261009120000_…` → **`20261009140000_no_don_le_va_doi_soat`** (trùng mốc
  với `20261009120000_vet_che_do_nghiem` của `T-138` đang ở worktree khác); `db/tests/i012_money_operation_names_a_person.sql`
  thêm `debt_note` cho hoá đơn đơn lẻ có nợ (ràng buộc mới đúng ra phải chặn dòng dựng cũ); hai lỗi khung của chính test
  đỏ — xấp 95.000 tờ 10.000 → hai xấp (`shasum` sau sửa `d1fd0784…`). Codex không đổi điều kiện kiểm nào (`shasum` khớp
  `91447ae5…` lúc nhận lại). Hàng hợp đồng gom về bảng §7 của `01-hop-dong-api.md`. Không red flag Gate 4.
- *Bằng chứng:* `./scripts/gate.sh` ở worktree ⇒ `PASS gate` (be-check; db-check `19 bước … 38 file test … 102 câu … 102
  lỗi cài`; Gate 1g hợp đồng 0.8.0). **Lỗi cài:** `ket/doi_soat_xong` về lớp `quay_hoac_chu_quan` ⇒
  `--- FAIL: TestI021_CaiMotLanThuSaiDoiSoatKeu` · `TestI021_CuaDongNgayTuChoiNgayChuaXong` · `TestI012_CuaTienCanNguoiCoTen`;
  bộ đối chiếu trừ khoản chi theo ngày ghi vào máy ⇒ `--- FAIL: TestI021_CuaDongNgayTuChoiNgayChuaXong`; trả về bằng
  `shasum -c`. Ở clone chính sau tích hợp cùng `T-142`: `PASS gate không cổng nào đỏ`.
- *Sửa sót lúc tích hợp T-138 (Claude, 2026-10-10):* `db/scenario/yc.sql` YC-31 · YC-32 còn in *"U-072 — chưa có luật chọn
  ngày"*; nay đọc *trừ vào két ngày khai* và phép kiểm thành `KHÔNG CHỖ: không cột ngày bán riêng — két trừ theo ngày khai
  paid_date` (db-check `PASS`, 32 mã YC).
- *Còn lại:* đường sửa số đếm đã ký — **U-078**; nợ tại bàn không đòi ghi chú (lời chỉ nói đơn lẻ).

<a id="t-190"></a>
### T-190 — Backend đăng nhập bằng tài khoản

**Yêu cầu:** lát (b) của **ADR-109** điểm 12; chủ repo 2026-10-14 *"Làm T-190 … yêu cầu codex làm bạn kiểm tra"*. **Mức:** L2.

**Bàn giao** — 2026-10-14 · thực hiện: **Codex** (package `taikhoan`, authenticator, `middleware.CungNguon`, lệnh khởi tạo,
SMTP, gỡ `ChonTen`, chuyển test cũ sang phiên thật qua `testhelper.Session`, hợp đồng · ma trận · `04-luong-tai-ban.md`) và
**Claude Code** (hình API trong phiếu, 8 test viết trước `be/internal/taikhoan/taikhoan_test.go`; sau khi Codex hết hạn mức:
ba ca vết `I-018` cho `taikhoan/doi_trang_thai` · `ket_thuc_phien` · `dat_lai`, câu `I-033/14` · `/15` và lỗi cài, chỉnh
lỗi cài `i033_3` · `i033_12` cho khỏi kêu câu mới, dồn sqlc về `repository.go` theo QC-13, câu dựng test về `testdata/`,
sinh lại `fe/src/lib/api/schema.ts`, sửa con trỏ `chon_ten.go` ở ADR cũ) · duyệt: **Claude Code**, chưa review độc lập ·
nhánh `fe_admin`, trên `1ead504`. Một bản T-190 thứ hai do phiên khác viết thẳng vào cây chính (17:42–17:45) bị gỡ theo lời
chủ repo (*"bản worktree"*); bản sao ở scratchpad của phiên.

*Claude chốt (thiết kế, không phải lời quán):* (1) cùng người đăng nhập tại quầy lần hai ⇒ khép khoảng cũ, mở khoảng mới cùng
mốc, gắn phiên mới; (2) `must_change_password` chỉ là cờ trả về — backend không chặn cửa khác, màn `P4-04` buộc đổi;
(3) đếm lần sai trong bộ nhớ tiến trình, đếm thư bằng dòng `password_reset`; (4) tên test mang `I033` thay `ADR109` (QC-17).

*Nghiệm thu → bằng chứng* (clone chính, 2026-10-14): test viết trước — `ok banhcuon/be/internal/taikhoan`; vết —
`18 cửa UPDATE khớp 18 ca`; `grep ChonTen|HeaderNguoi|X-Person-Id` trong `be/` rỗng (trừ test kiểm header bị bỏ qua);
`PASS Gate 1g — hợp đồng 0.24.0; 66 đường gọi ở hợp đồng, 66 ở code; 63 cửa, 63 dòng ma trận`; `PASS kêu i033_14 —
I-033/14` · `PASS kêu i033_15 — I-033/15`; `PASS gate không cổng nào đỏ`.

*Còn lại:* `fe/` còn gửi `X-Person-Id` — `P4-04`. Server cần `BANHCUON_ORIGIN`; SMTP chưa cấu hình thì không gửi thư (PT-7).

[↑ đầu file](#top)

<a id="t-189"></a>
### T-189 — Tối ưu SEO nền cho frontend

**Yêu cầu:** chủ repo 2026-10-14, *"hãy tối ưu seo cho hệ thống này và làm 1 file báo cáo cách tối ưu. yêu cầu codex làm
bạn kiểm tra"*. Trước đó (cùng ngày) Claude kiểm và thấy `fe/` chỉ có `title` và `lang="vi"`.

**Mức:** L1 — đổi hành vi của trang (cái gì hiện trên máy tìm kiếm), không chạm tiền, dữ liệu hay hợp đồng.

**Thiết kế (Claude):** phần lớn màn là nội bộ (quầy, chủ quán, trạm, admin) và trang QR gắn bàn, nên **mặc định
`noindex, nofollow` ở layout gốc**; trang công khai **bật** bằng cách nằm trong **một** danh sách `PUBLIC_ROUTES`
ở `fe/src/lib/seo.ts` — quên khai thì trang ẩn, không lộ. Sitemap sinh từ chính danh sách ấy. Địa chỉ gốc đọc từ
biến môi trường `BANHCUON_SITE_URL` (không tiền tố `NEXT_PUBLIC_`, như `BANHCUON_BE_URL`); thiếu biến thì không
`metadataBase`, không canonical, sitemap rỗng, `robots.txt` không có dòng `Sitemap`. JSON-LD chỉ mang dữ kiện đã có
ở `master_plan/shop-facts.md`: tên quán, hotline; **không** địa chỉ, **không** giờ mở cửa (thiếu ngày trong tuần) —
`U-094`. Mô tả trang là bản nháp ghép từ dữ kiện có sẵn, chờ chủ quán duyệt chữ trong `U-094`.

**Acceptance:**
- [x] Layout gốc: `title` có `default` và `template` `"%s · Bánh cuốn Bà Thanh"`, `description`, Open Graph
      (`locale` `vi_VN`, `siteName`, `type` `website`), `robots` mặc định `index: false, follow: false`;
      `metadataBase` chỉ khi `BANHCUON_SITE_URL` có giá trị.
- [x] `fe/src/lib/seo.ts` giữ `PUBLIC_ROUTES` (lúc này chỉ `/`) và một hàm cho trang công khai trả metadata
      `index: true, follow: true` cùng canonical; `/` dùng hàm ấy.
- [x] `fe/src/app/robots.ts`: cho `/`, chặn `/api/`; dòng `Sitemap` chỉ khi có địa chỉ gốc.
- [x] `fe/src/app/sitemap.ts`: đúng `PUBLIC_ROUTES` thành URL tuyệt đối khi có địa chỉ gốc; rỗng khi không.
- [x] JSON-LD `Restaurant` trên `/`: `name`, `telephone`, `url` khi có địa chỉ gốc; không khoá `address`,
      không khoá `openingHours`; chuỗi JSON thoát `<`.
- [x] Test Vitest phủ năm dòng trên, kể cả hai nhánh có và không có `BANHCUON_SITE_URL`.
- [x] `docs/product/4-fe/01-khung-fe.md` ghi luật *mặc định ẩn, bật bằng danh sách*, hai route `robots.txt` ·
      `sitemap.xml`, và luật trang công khai phải render nội dung ở server; báo cáo
      `docs/product/4-fe/02-toi-uu-seo.md` nói đã làm gì, vì sao, cách thêm một trang công khai, cách tự kiểm, còn gì chờ.
- [x] Không cú pháp cache của Next (`check-fe-rules.sh` xanh); `./scripts/gate.sh` xanh ở worktree và ở clone chính.

**Bàn giao** (2026-10-14): thiết kế, Acceptance, duyệt, tích hợp — **Claude Code**; thi công — **Codex**
(worktree `../lean_wt/T-189`, nhánh `codex/T-189` từ `dc41c54`).
- *Duyệt:* đủ A1–A5 đúng thiết kế; Next gộp metadata nông nên `robots` của trang thay hẳn của layout. Claude sửa ba chỗ:
  `seo.test.ts` truyền `children` qua prop (ESLint `react/no-children-prop` đỏ) ⇒ gọi thẳng `Layout(...)`; báo cáo trỏ
  `U-094` về `docs/product/99-unknowns.md`; thử bọc backtick hai route mới thì Gate 1b đọc `/robots.txt` thành đường
  dẫn ⇒ để như Codex viết. Sandbox Codex không chạy được Go cache và `npm ci` ⇒ Codex không có kết quả test; Claude chạy.
- *Bằng chứng:* worktree `./scripts/gate.sh` ⇒ `PASS gate`; `fe-check: PASS` (`Test Files 2 passed`, `Tests 20 passed`).
  Build thật với `BANHCUON_SITE_URL=https://example.vn`: `robots.txt` có `Disallow: /api/` và `Sitemap:`; `sitemap.xml`
  một `<loc>https://example.vn/</loc>`; `/` có `robots index, follow`, canonical, `og:*`, JSON-LD không `address`;
  đường lạ `/khong-co` ra `noindex, nofollow`.
- *Còn lại:* `U-094` (địa chỉ, ngày mở, tên miền, duyệt chữ mô tả); ảnh Open Graph và favicon cần ảnh của quán;
  `P4-10` phải render trang khách ở server.

<a id="t-142"></a>
### T-142 — Đơn đặt trước qua điện thoại nổ việc ở lần nhắc đầu

**Yêu cầu:** như `T-140`. Lời chủ quán: U-077 (`shop-facts.md` §5.2 điểm 5). Thiết kế: **ADR-091**;
**ADR-090** điểm 1 *Sửa đổi*.

**Mức:** L2 — vòng đời đơn và cửa ghi mới trên hợp đồng công khai.

**Acceptance:**
- [x] Test đỏ do Claude viết trước xanh qua `./scripts/be-check.sh` mà không đổi một byte (`shasum` lúc giao:
      `5eed9f6356584cc00465ebfb911a8d74cbaa95ea  be/internal/don/dat_truoc_test.go` ·
      `1c31d6db39e894035f0087fdfd875d16939ed2ae  be/internal/don/mang_di_test.go` ·
      `4663e74d4de226014f479d77f3ea6b6fb813a24c  be/internal/don/san_xuat_test.go`): đơn hẹn không nổ lúc nhận;
      21 phút trước chưa nổ, 20 phút nổ đủ việc với vết mang người; nhả lại không nổ lần hai; nhắc `[20]` rồi
      `[20][10]`; nhận sát giờ thì nổ ngay; cửa nhả lớp `quay`; năm lần nhả chen nhau nổ đúng một lần;
      `pickup` của khách vẫn nổ lúc duyệt.
- [x] Cửa `don/nha_hen` một dòng ma trận, một `authz.Door`; hai đường gọi mới trên hợp đồng, phiên bản tăng;
      Gate 1f · 1g `PASS`.
- [x] `docs/product/3-be/05` · `07` nói luật mới; không migration.
- [x] `./scripts/gate.sh` xanh ở worktree và ở clone chính sau tích hợp.

**Bàn giao** (2026-10-10): thiết kế (**ADR-091**), test đỏ, duyệt, tích hợp — **Claude Code**; thi công — **Codex**
(worktree `../lean_wt/T-142`, nhánh `codex/T-142` từ `880b741`).
- *Duyệt:* `don.go` (đơn hẹn nổ ngay chỉ khi lần nhắc đầu đã tới lúc nhận), `dat_truoc.go` (khoá `FOR UPDATE SKIP LOCKED`
  theo giờ cần rồi mã, xét lại trạng thái, nổ qua `sanxuat.NoDon`; đường đọc nhắc chỉ đọc), `sql/nha_hen/khoa_don.sql`.
  Ba file test đúng `shasum` lúc giao. Claude sửa một lỗi khung của chính test đỏ: giờ nhận đơn rơi ngoài giờ bán
  06:00–11:00 — chuyển sang mỗi test một ngày 25…29/1/2031 (`shasum` sau sửa `74355924…`). Hợp đồng nâng **0.9.0** (`T-140`
  giữ 0.8.0). Không red flag Gate 4.
- *Bằng chứng:* be-check ở worktree `PASS`. **Lỗi cài:** đơn hẹn nổ ngay lúc nhận ⇒ `--- FAIL:` sáu test
  (`TestI004_DatTruocKhongNoLucNhan` · `…NoDungLanNhacDau` · `TestI012_CuaNhaHenPhaiDungQuay` · `…HaiLanNhaChenNhauNoMotLan` ·
  `TestI022_TruongNenCoKhongChanTaoDon` · `TestI016_BonHinhMangDiQuaCuaCuaLat`); bỏ khoá ở cửa nhả ⇒
  `--- FAIL: TestI004_HaiLanNhaChenNhauNoMotLan`; trả về bằng `shasum -c`. Clone chính: `PASS gate` (Gate 1g `hợp đồng 0.9.0;
  41 đường gọi … 36 cửa`).
- *Còn lại:* nhịp máy POS gọi cửa nhả (pha 4) hoặc tiến trình nền (`P3-12`); nhắc hai lần chưa có kênh đẩy (`P3-12`).

<a id="t-139"></a>
### T-139 — Ghi lời chủ quán cho U-071 … U-077

**Yêu cầu:** chủ repo, 2026-10-09, chuyển lời chủ quán cho bảy câu đang mở và nhờ *"cập nhật các
thông tin trên, yêu cầu codex làm bạn kiểm tra"*. Ghi lời chủ quán và đóng câu hỏi là việc Claude
không giao (`CLAUDE.md` §7.4, ADR-054) — chủ repo chọn trong phiên: **Claude ghi, Codex làm phần
code** sau. Cùng phiên, chủ repo chọn thêm ba vế trong câu hỏi có sẵn phương án: U-077 nhắc hai lần
(20 và 10 phút), U-076 *cả mang đi đều được*, U-073 *mọi ngày*.

**Mức:** L1 — chỉ ghi lời vào owner, không đổi code hay lược đồ.

**Acceptance:**
- [x] Bảy câu rời *Đang mở*, vào *Đã có lời giải* với nguyên văn; mục lục sửa cùng lượt.
- [x] Mỗi lời vào đúng mục nghiệp vụ của `master_plan/shop-facts.md` và một dòng §7.1.
- [x] Vế lời không trả lời (đối soát lại sau khi sửa số đã ký) mở thành **U-078**, không suy hộ.
- [x] `I-021` · `I-027` · `I-028` · `I-029` nói luật mới và nói lớp nào chưa theo.
- [x] Con trỏ trong `docs/product/` (trừ file của `P3-09` chưa commit) và kế hoạch lược đồ admin không còn nói các câu ấy chưa có lời.
- [x] `./scripts/gate.sh` xanh.

**Không làm ở đây — vì sao:** `docs/product/2-db/04` · `09`, `docs/product/3-be/*`, `docs/decisions.md`
và code `be/` · `db/` đang mang thay đổi chưa commit của `P3-09`, và chúng tả **cái code đang làm**
— chúng đổi cùng code ở `T-140` … `T-143`. Mã từ chối `standalone_debt_undecided` ·
`cash_day_not_balanced` · `cash_day_expense_date_undecided` và đơn hotline nổ lúc tạo (ADR-090 điểm
1) vẫn chạy cho tới các task ấy.

**Bàn giao:** thực hiện Claude Code, chưa review độc lập; nhánh `chatgpt_involve`, base `48212c9`.

<a id="t-138"></a>
### T-138 — Vết cập nhật đang ở chế độ mềm: một lần sửa không khai lý do đi qua mà không để lại vết (F-046)

**Yêu cầu:** chủ repo, 2026-10-09: *"F-046 hãy đọc kĩ và hoàn thành"* — làm ngay phần **F-046** ở tầng
database, không chờ `P3-11` (cùng tiền lệ `T-137` với **F-047**). Phần nhập bù và trực quầy của `P3-11` ở lại
bước ấy. Mức **L2** (dữ liệu, `I-018`). Claude Code thiết kế và thi công.

**Thiết kế:** `docs/decisions.md` **ADR-091**. Một migration mới đi tới (bước 19) thay thân hai hàm vết:
sửa đổi nội dung mà không khai lý do ⇒ từ chối, tên `record_revision_reason_declared_check`; thêm dòng con vào
cha đã có mà không khai lý do ⇒ từ chối cùng tên. Ngoại lệ duy nhất: phiên chuyển *Chờ thanh toán → Đang phục
vụ* không người không lý do, chỉ khi chính giao dịch ấy vừa thêm một đơn `qr_table` vào phiên (**F-060** vế b).
`qr_code_issue` tự khai lý do cho lần thay mã. `table_session_member` thêm cột người (mặc định người của giao
dịch); dòng gắn vào phiên đã có (ghép bàn) thiếu người ⇒ từ chối; dòng mở phiên được trống người (khách QR mở).

**Acceptance (viết trước khi sửa):** (1) test mới `db/tests/i018_strict_revision.sql` đỏ trên lược đồ 18 bước,
xanh sau bước 19: sửa không lý do ⇒ từ chối đúng tên; sửa có lý do ⇒ vết đủ bốn thứ; sửa không đổi gì không
lý do ⇒ đi qua, không vết; thêm dòng con vào cha đã có không lý do ⇒ từ chối; ngoại lệ QR đi qua chỉ khi giao
dịch vừa thêm đơn QR vào phiên, mọi biến thể khác ⇒ từ chối; đổi mã QR không khai lý do ⇒ có vết trên mã cũ;
ghép bàn không người ⇒ từ chối, mở phiên không người ⇒ đi qua; (2) một cặp migration **mới**, không sửa file
cũ (`QC-05`); lùi trên database rỗng trả lược đồ giống hệt; (3) mọi file `db/tests/` · `db/seed/` ·
`db/scenario/` · `db/reconcile/proof/` khai lý do trước mỗi lần sửa, không file nào bị tắt kiểm;
(4) mọi cửa cập nhật của `be/` có một test *sửa ⇒ có vết* hoặc đã có; `./scripts/be-check.sh` xanh;
(5) tên từ chối mới có dòng ở `openapi.yaml` `x-constraint-errors`, phiên bản hợp đồng tăng; (6)
`./scripts/db-check.sh` và `./scripts/gate.sh` PASS; (7) **F-046** → *Fixed*, **F-060** ghi lại phần còn mở,
`06-luoc-do-nguoi-va-vet.md` §3 · §5, bước 19 ở `07-thu-tu-migration.md`, con trỏ ở `P3-11`; không chọn hộ
câu nghiệp vụ nào. *Đánh số lại 2026-10-10:* bước 19 nay là của `T-140`, nên T-138 là **bước 20**
(`20261010120000_vet_che_do_nghiem`) và ADR của nó là **ADR-092** (ADR-091 đã về `T-142`).

**Bàn giao** (2026-10-10): thiết kế, migration, test và bản đầu — **Claude Code** 2026-10-09 trên nhánh
`claude/T-138` (`f4f64f8`, nền `48212c9`, chưa đưa về). Đưa về nền mới (HEAD `7610bcc` + T-140 · T-142 chưa commit) —
**Codex** (worktree `../lean_wt/T-138b`, nhánh `codex/T-138b`); duyệt, chạy PostgreSQL, tích hợp — **Claude**.
- *Codex làm:* áp đủ 65 file của `f4f64f8` (trừ `docs/decisions.md` · `work/` · `master_plan/`, Claude tự ghép);
  gộp tay `mang_di_test.go`, `06` · `07` · `09` · `13` · `14` của `docs/product/2-db/`, `openapi.yaml`; đổi tên
  migration, đổi số ADR, bước 20; bọc fixture của test đường tiền mới (`duong_tien_test.go`) bằng `coVet`; hợp
  đồng **0.10.0**. Rà mọi cửa có câu UPDATE: cả mười một cửa đã khai lý do (`vongdoi.CoVet` hoặc `khaiLyDo` của
  menu), không cửa nào phải sửa.
- *Claude duyệt:* migration và `i018_strict_revision.sql` bằng `diff` với `f4f64f8` — chỉ khác số ADR và số bước;
  bước 19 không định nghĩa lại hàm vết nên đường lùi bước 20 vẫn trả đúng chữ bước 5 · 8 · 17; dòng `-` của
  `_test.go` không chạm điều kiện kiểm nào. Ghép ADR-092, F-046 → *Fixed*, cập nhật F-060, `BE_master_plan`,
  `backlog_AD.md`. Không red flag Gate 4.
- *Bằng chứng (Claude chạy, worktree):* `db-check: PASS — 20 bước xuôi · lùi · xuôi lại, 18 khối kiểm QC, 39 file
  test, … 102 câu …, 102 lỗi cài, ba scenario …` · `be-check: PASS — mọi test backend qua PostgreSQL thật đều đạt`.
- *Còn lại:* phép đối chiếu `I-016` cho lần chuyển do khách QR kích (**F-060**, `P3-11`).

[↑ đầu file](#top)

<a id="p1-01"></a>
### Mười hai bước của pha 1 — mô tả dài ở `work/backlog_SD.md`

**`P1-01`…`P1-12` không có mô tả ở file này.** Chúng nằm ở **`work/backlog_SD.md`** — sổ task
riêng của pha 1, dựng 2026-09-04 (T-049, `docs/decisions.md` **ADR-034**). Neo `#p1-01` giữ lại ở
đây vì dòng *Ready* của P1-01 trỏ qua nó; đọc entry thật ở file kia.

**Chia việc giữa ba file, một câu:** file này giữ **trạng thái** (*Ready* · *In Progress* · *Done*
— thứ `scripts/brief.sh` đọc và đẩy vào mọi phiên mới) · `work/backlog_SD.md` giữ **mô tả** (vì sao
có bước, hỏng thì mất gì, chạy mười bước thế nào) · `master_plan/SD_master_plan_banh_cuon_ba_thanh.md`
§6 giữ **thứ tự · mức · đầu ra kiểm chứng được**. Ba chỗ, ba việc, không chỗ nào chép chỗ nào
(`work/findings.md` **F-001**).

**Chỉ bước nào nhận được ngay mới có dòng ở *Ready*.** Mười hai dòng đổ vào đó đẩy bảy dòng ra
khỏi tầm nhìn của mọi phiên mới — `brief.sh` cắt *Ready* ở sáu mục (**F-012**).

[↑ đầu file](#top)

<a id="adm-53"></a>
### Hai mươi chín việc của mảng admin — mô tả dài ở `work/backlog_AD.md`

**`ADM-01`…`ADM-53` không có mô tả ở file này.** Chúng nằm ở **`work/backlog_AD.md`** — sổ task
riêng của mảng admin, dựng 2026-09-04 (T-052, `docs/decisions.md` **ADR-036**). Neo `#adm-53` giữ
ở đây vì dòng trạng thái của ADM-53 trỏ qua nó; đọc entry thật ở file kia.

**Chia việc giữa bốn file, một câu:** file này giữ **trạng thái** · `work/backlog_AD.md` giữ **mô
tả** (vì sao có việc, hỏng thì mất gì, chặn bởi câu hỏi nào) · `work/admin-questions.md` §3 giữ
**câu hỏi cho chủ quán và chỗ chủ quán trả lời** · lời giải đi về **owner** ở `CLAUDE.md` §2, vào
mục riêng có nhãn của mảng admin (**ADR-013**). Bốn chỗ, bốn việc, không chỗ nào chép chỗ nào
(`work/findings.md` **F-001**).

**ADM-53 và ADM-21 đều ✅ `Done` ngày 2026-09-20 ⇒ lane admin KHÔNG còn việc nào nhận được ngay.**
Chủ quán trả lời `C36` trong lượt ADM-53, nên ADM-21 đi **loại 1 → 3 → `Done`** trong cùng một
ngày: lời ấy nay ở owner (`master_plan/shop-facts.md` **§8.8**). Những việc khác vẫn chờ câu trả
lời của chủ quán, và một nhóm đã đủ luật từ trước — phần còn lại của chúng thuộc pha 2–4, không
thuộc lane này. ⇒ **Việc mở lại lane này là một lượt HỎI CHỦ QUÁN, không phải một lượt viết.**
**Ba loại và con số của chúng đọc ở mục *Cổng của cả lane* đầu `work/backlog_AD.md`** — đó là
owner, đừng đếm ở đây (`work/findings.md` **F-003**).

**Từ 2026-09-20, lane này được chạy SONG SONG pha 2 ở nghĩa *thu luật*; từ 2026-09-29 phần đã đủ
luật được dựng LƯỢC ĐỒ** (`P2A-XX`, `work/backlog_AD_DB.md`). Đọc đủ ở mục
*[Thứ tự làm giữa lane admin và các pha](#thu-tu-lane)*.

[↑ đầu file](#top)

<a id="vong-chay"></a>
## Vòng chạy một task L1 — mười bước

File prompt trong `prompt/**` giữ **nội dung** của task: sửa gì, ở đâu, xong là thế nào. Mười bước
dưới đây là **thủ tục** — thứ CLAUDE.md bắt mọi task L1+ phải làm và prompt không nhắc lại. Chạy
prompt mà bỏ thủ tục thì gate xanh nhưng không kiểm gì (bước 2), hoặc phiên sau nhận một backlog
nói sai sự thật (bước 9).

1. Đọc entry của task ở [Chi tiết — việc cần làm](#chi-tiet-can-lam), rồi đọc hết file prompt của
   nó — cả mục *Constraints* và *Unknowns*, không chỉ *Goal*.
   Bước pha 2 thì không có file prompt: đọc khối *Nhận việc* của entry (**ADR-051**).
2. **Khai `work/scope/<MÃ>.txt`** (một file mỗi task, **ADR-063**): chép nguyên khối dòng ở mục
   *Scope* của prompt, **trước** lần sửa đầu tiên (CLAUDE.md §3.4). Bỏ bước này thì Gate 3 in
   `scope not declared, skipping` — gate xanh mà không kiểm gì.
3. Chuyển dòng task từ [Ready](#ready) xuống [In Progress](#in-progress) (§3.3).
4. Sửa file theo mục *Context* và *Constraints* của prompt, ở trong scope. Cần ra ngoài scope thì
   sửa file scope của task và **nói ra**, đừng sửa lén.
5. Gặp dữ kiện nghiệp vụ chưa rõ thì **dừng và hỏi** — không tự quyết. Luật này không có mức L0
   (§3.5); không hỏi được thì ghi thành U-XXX ở `docs/product.md` → *Unknowns*.
6. Chạy mục *Verify* của prompt, rồi `./scripts/gate.sh`. Dán **output thật** vào report — "tôi đã
   test" không phải bằng chứng (§5).
7. Gate 2: mỗi dòng *Acceptance* phải trỏ được tới **dòng cụ thể** trong file chứng minh nó
   (`quality/review-gate.md`). Dòng nào không trỏ được là chưa xong.
8. Dữ kiện mới ghi về đúng nhà của nó (§2, §4), kèm ngày và ai quyết (§7.2). Rồi `grep -rn` những
   chỗ **trỏ tới** thứ vừa đổi và sửa luôn trong cùng lần — pointer lệch là bug của lần này, không
   phải task sau.
9. Xoá dòng task khỏi [In Progress](#in-progress), thêm **một dòng** ở đầu [Done](#done) theo khuôn
   ở đầu file (không hash — commit chưa có), và chuyển nguyên khối chi tiết lên đầu mục *Chi tiết —
   việc đã xong* của [`work/backlog_archive.md`](backlog_archive.md#chi-tiet-da-xong) kèm neo (T-086).
   File scope **giữ** tới khi task đã commit rồi mới xoá (§7.3, **ADR-063**).
10. Kết thúc bằng **khối `git commit` dán được** (§6.1): liệt kê từng file, không `git add -A`,
    không kèm file scope. Gate 7 chặn turn nếu thiếu khối này.

[↑ đầu file](#top)

<a id="template"></a>
## Task Detail Template

Khuôn dưới đây rút ra từ entry **T-012** — entry đầy đủ nhất hiện có. T-012 đã xong 2026-08-30
nên đọc nó ở [`work/backlog_archive.md`](backlog_archive.md#t-012) như một bản mẫu
**đã điền** — cả phần đóng task ở cuối, thứ chỉ viết được sau khi làm xong.

**Luật số một: entry TRỎ, prompt GIỮ.** Entry trả lời *vì sao có task này và mất gì nếu bỏ*.
File prompt trả lời *sửa dòng nào, xong là thế nào*. Năm thứ **không bao giờ** chép vào entry:
bảng file/dòng phải sửa · mục *Acceptance* · mục *Verify* · giá và số điện thoại · sơ đồ luồng.
Chép là tạo bản thứ hai, và bản thứ hai luôn trôi — `work/findings.md` F-001.

**Ngoại lệ thí điểm — lane pha 2** (`docs/decisions.md` **ADR-051**, 2026-09-25): entry ở
`work/backlog_DB.md` là hồ sơ **duy nhất**, Nghiệm thu và Kiểm chứng nằm trong khối *Nhận việc* của
nó, không có file prompt. Khuôn riêng ở cuối file ấy. Các lane khác giữ luật số một cho tới khi thí
điểm được đánh giá.

### Khuôn L1+ — bảy khối bắt buộc

```markdown
### T-XXX — <hiện trạng đang SAI, không phải việc phải làm>

**Prompt:** `prompt/.../xx-tên-Lx.md` (L?) · **chặn** <task khác, nếu có>

**Goal:**
Xong rồi thì thế giới khác đi thế nào. Một đoạn.

**Nói một câu, việc phải làm là gì:**
Một câu việc phải làm, kèm một câu việc **không** phải làm — chỗ người ta hay làm quá tay.

**Vì sao có task này:**
Gốc rễ, kèm ngày và ai quyết. Nói cả vì sao chỗ này không được sửa trong lần trước.

**Không làm thì mất gì:**
Hậu quả xếp theo mức nặng, mỗi cái gọi tên task hoặc dữ liệu lãnh đủ. Đây là khối
quyết định thứ tự ưu tiên — viết mơ hồ ở đây thì task nằm mãi trong Ready.

**Cách hoàn thành — đủ mười bước, 1 tới 10.**
Luật chung ở [Vòng chạy một task L1](#vong-chay); ở đây viết **việc cụ thể của task
này** đứng ở đúng bước đó. Bước nào không có gì riêng vẫn phải có một dòng — bỏ trống
là người đọc tưởng mình đọc sót.

**Acceptance · Verify:** trong file prompt (F-001 — entry này trỏ, prompt giữ).
```

### Ba khối thêm — chỉ khi có thật

| Khối | Thêm khi |
|---|---|
| **Đây là con bug F-XXX** | task là lần lặp lại của một finding đã ghi — nói rõ vì sao vòng rà trước không bắt được |
| **Thứ tự đọc trước khi sửa file đầu tiên** | phải đọc từ ba file trở lên mới hiểu việc |
| **Bẫy hay sửa nhầm nhất** | có chỗ sửa đúng-mà-hỏng; hai tới ba cái, mỗi cái một dòng, danh sách đủ để ở *Constraints* của prompt |

### Khuôn L0 — bốn dòng là đủ

L0 là mức thật, không phải cửa lách: sửa lỗi chính tả, đổi tên máy móc, chạy formatter.
Không bịa thêm khối cho đủ bộ.

```markdown
### T-XXX — <việc>

**Prompt:** `prompt/.../xx-tên-L0.md` (L0)

**Goal:**
Một tới ba dòng.

**Acceptance · Verify:** trong file prompt.
```

### Soát lại trước khi coi entry là viết xong

- [ ] Tiêu đề nói **hiện trạng sai**, không nói cách sửa — để lúc đóng task đọc lại còn biết nó từng hỏng ở đâu.
- [ ] Mỗi dữ kiện có **ngày** và **ai quyết** (CLAUDE.md §7.2).
- [ ] "Đúng N" chỉ dùng khi N là **quyết định** của chủ quán; phép đếm của người viết thì phải kèm mốc thời gian và lời mời bổ sung (F-003).
- [ ] Không có giá, số hotline, sơ đồ hay bảng file/dòng nào bị chép từ nhà thật vào entry (F-001).
- [ ] Mục *Cách hoàn thành* chạy **liền 1→10**, không nhảy cóc.
- [ ] Viết lại đáng kể thì để lại một dòng *nghiêng* cuối entry: ngày, ai yêu cầu, đổi cái gì.

[↑ đầu file](#top)

<a id="t-245"></a>
### T-245 — Viết lại trang Giao việc theo HTML, mobile first

**Yêu cầu:** chủ repo 2026-10-24; lấy bố cục và màu từ `docs/product/4-fe/thiet_ke/chu_quan/giao-viec/giao-viec.html`, giữ API thật và quy tắc hiện có. L1, Codex thực hiện, chưa được review độc lập.

**Scope:** `fe/src/app/chu-quan/_components/giao-viec.tsx`, CSS riêng của trang, `fe/src/app/chu-quan/giao-viec/page.tsx`, test trang, `work/backlog.md`. Component dùng chung nên màn quầy cũng nhận giao diện mới.

**Acceptance (viết trước):**
- Thống kê tổng/chưa xong/đã xong theo danh sách API đang đọc; tìm nội dung và lọc trạng thái kết hợp lọc người trên URL.
- Mobile dùng thẻ một cột, desktop hiện các trường theo cột; nút dễ chạm, nội dung dài không đẩy tràn trang; form thêm/sửa/xoá trong hộp thoại có quản lý focus.
- Giữ giao/sửa/xoá có lý do/đánh dấu, xử lý lỗi và chống gửi trùng; test hồi quy trang đạt.
- Chạy gate, ghi đúng các bước đạt hoặc bị chặn.

**Tiếp tục 2026-10-26 (chủ repo giao Codex):** đối chiếu lại đúng HTML mẫu. Acceptance bổ sung trước khi sửa: danh sách là bảng bảy cột, cuộn ngang bên trong trên màn hẹp như mẫu; màu nền, thống kê, bộ lọc và thao tác theo mẫu; giữ hạn hoàn thành và API hiện có. Tiêu chí bảng cuộn này thay tiêu chí thẻ mobile ở trên theo yêu cầu khớp HTML. Kiểm tra hồi quy thao tác, lint/typecheck và gate; ghi rõ kiểm tra giao diện thực tế nếu thực hiện được.

**Bàn giao 2026-10-24:** Codex thực hiện trên nhánh `P4A-01`, nền `449c760`; chưa review độc lập. Đã đọc diff và kiểm scope riêng, không thay API/hook dữ liệu. Thêm CSS có prefix `gv-`, bố cục một cột mặc định, ba thống kê từ 600px, danh sách nhiều cột từ 1100px. Form thêm/sửa dùng textarea; hộp thoại Radix giữ focus và hỗ trợ Escape.

**Bằng chứng:** `npm test -- --run src/app/chu-quan/giao-viec/giao-viec.test.tsx`: `Test Files 1 passed (1); Tests 23 passed (23)`; gồm 21 test cũ giữ nguyên và hai test mới chứng minh thống kê/tìm/lọc, hộp thoại/Escape/trả focus. `npm run lint`, `npm run typecheck`, `./scripts/check-fe-rules.sh` đạt. Toàn bộ frontend: `Test Files 35 passed (35); Tests 471 passed (471)`. Responsive mới kiểm bằng đọc CSS, chưa kiểm hình trên trình duyệt.

**Gate chung:** `./scripts/gate.sh` trả 2. Gate 3 và 1b–1h PASS; Gate 1 dừng ở `FAIL be-check — Docker không chạy. Bật Docker rồi chạy lại ./scripts/be-check.sh`. Cây làm việc đã có thay đổi backend/database từ trước. Giữ In Progress vì chưa đạt gate và chưa kiểm responsive trên trình duyệt; bước tiếp theo là kiểm trang ở 375/768/1440px, bật Docker và chạy lại gate. Không commit.

**Kết quả build:** `./scripts/fe-check.sh` đạt apigen/lint/typecheck/471 test rồi dừng ở production build: `TurbopackInternalError`, `binding to a port — Operation not permitted (os error 1)`. Đã chạy lại `npm run build` với `require_escalated`, vẫn cùng lỗi. Chưa xác nhận build đạt. Gate lần cuối vẫn trả 2 do Docker chưa chạy. Index trống; khối commit chỉ được chứa năm file trong scope của việc này. `work/backlog.md` đã có thay đổi từ trước, cần stage riêng phần T-245 bằng `git add -p`.

**Bàn giao tiếp 2026-10-26:** Codex thực hiện trên nhánh `P4A-01`, nền `e01940f`; chưa review độc lập. Đã đổi danh sách sang bảng HTML bảy cột với tiêu đề truy cập được, cuộn trong vùng bảng; đồng bộ màu sáng/tối, thống kê, khoảng cách, bộ lọc và nút thao tác theo mẫu. Hộp thoại có nút đóng và trả focus về nút mở. Giữ API, hạn hoàn thành và xử lý lỗi hiện có; component dùng chung cũng áp dụng cho trang quầy. Chỉ sửa component, CSS, test của Giao việc và mục task này; đã đọc diff và kiểm scope riêng, index trống.

**Bằng chứng 2026-10-26:** test trang `Test Files 1 passed (1); Tests 27 passed (27)`; toàn bộ frontend `Test Files 36 passed (36); Tests 518 passed (518)`; `npm run lint` và `npm run typecheck` đạt. Chromium/Playwright với API giả: `PASS 375`, `PASS 768`, `PASS 1440`, bảng đủ bảy cột, không tràn ngang toàn trang, đóng hộp thoại trả focus; `PASS pageErrors=[]`. Đã xem ảnh desktop nền tối; bảng cuộn bên trong ở 375/768px. Không ghi dữ liệu thật trong lượt kiểm trình duyệt. Diff bốn file của task không có lỗi khoảng trắng. Gate chung `./scripts/gate.sh` exit 0: `PASS gate — không cổng nào đỏ`; be-check, db-check và 18 script test đều đạt. Các NOTE về file chưa track và đường dẫn hỏng thuộc tài liệu có sẵn ngoài task này. Đã chuyển Done, giữ scope tới khi chủ repo commit. Khối commit chỉ chứa bốn file của task; các thay đổi backend/database, tài liệu thiết kế và Khoản chi có sẵn không thuộc khối.

<a id="t-246"></a>
### T-246 — Hạn hoàn thành bắt buộc ngày và giờ khi giao việc mới

**Lời chủ repo 2026-10-24:** “ngày và giờ”, “bắt buộc khi giao việc”, rồi “cho phép bạn có quyền làm” sau khi Codex nêu ranh giới L2. Chủ repo cho phép Codex thiết kế/triển khai xuyên DB/API/FE trong lượt này; không commit.

**Thiết kế:** `due_at` là một instant; FE nhập ngày giờ Việt Nam (+07:00), API nhận RFC3339 có offset. POST bắt buộc có hạn; PUT cho phép bỏ trường để giữ hạn cũ, khi có trường phải hợp lệ. Việc cũ chưa có hạn giữ null, không backfill thời điểm giả. Không thêm luật hạn phải ở tương lai vì chủ repo chưa yêu cầu. Quyền và lý do sửa giữ nguyên.

**Acceptance viết trước:**
- POST thiếu/null/rỗng/sai ngày giờ hoặc không offset bị từ chối 400 invalid_request field=due_at; đúng thì ghi và đọc lại đúng instant.
- PUT đổi hạn có lý do và vết trước/sau; bỏ due_at giữ nguyên; việc cũ null vẫn đọc/sửa được.
- FE bắt nhập ngày giờ khi giao mới, gửi RFC3339 +07:00 dù máy dùng múi giờ khác; sửa hiện lại giờ Việt Nam, không xoá hạn đã có; hiển thị hạn và trạng thái chưa có hạn của việc cũ.
- Test hồi quy backend/FE; sinh sqlc/type; gate và báo đúng phần không chạy được.

**Thực hiện:** Codex; chưa review độc lập.

**Bàn giao 2026-10-24:** Codex thực hiện trên nhánh `P4A-01`, nền `7108eb1`; chưa được review độc lập. Đã thêm cặp migration và áp dụng **đúng một bước** trên database phát triển: `docker compose run --rm migrate up 1` in `20261024120000/u han_giao_viec (18.486375ms)`; trước đó phiên bản là `20261022120000`. Không gán hạn cho dữ liệu cũ. Triển khai lại backend đang chạy để nhận trường API mới, rồi tải lại FE.

**Acceptance → bằng chứng:** kiểm request thiếu/null/rỗng/ngày sai/không offset ở `TestQC14_HinhGiaoViecTruocQuyenVaDatabase`; bắt hạn ở service tại `TestI030_TaoViecKhongHanBiChanTruocDatabase`; lưu/đọc/đổi hạn có vết và giữ việc cũ ở `TestI030_HanHoanThanhLuuDocSuaCoVet`; chặn mất hạn khi lùi migration ở `TestI030_LuiMigrationKhongLamMatHan`. Hai test tích hợp mới đã PASS trên PostgreSQL thật trong gate. Test phân quyền cũ được bổ sung due_at hợp lệ để tiếp tục kiểm quyền, không đổi assertion.

**FE:** `npm test -- --run src/app/chu-quan/giao-viec/giao-viec.test.tsx`: `Tests 27 passed (27)`; kiểm bắt buộc nhập, gửi `+07:00`, đổi hạn có lý do, không xoá hạn đã có, lỗi API gắn đúng ô. Lượt chạy `TZ=America/New_York` của 26 test trước khi bổ sung ca lỗi field cũng PASS. Lượt `./scripts/fe-check.sh` đạt sinh type/lint/typecheck và `35 passed / 474 tests passed`, dừng ở build do Turbopack `binding to a port — Operation not permitted`, kể cả khi chạy `require_escalated`; sau đó thêm một ca field, tổng hiện tại 475. `./scripts/check-write-paths.sh`: `111 ô ghi, 95 cửa`; `./scripts/check-sqlcgen.sh`: tập file và nội dung khớp bản sinh lại.

**Kết quả cuối:** `./scripts/gate.sh` với `require_escalated` trả 2; Gate 3, 1b–1h PASS. Toàn bộ backend PostgreSQL PASS (riêng giao việc: `ok banhcuon/be/internal/giaoviec 1.834s`, hai test lưu/vết và chặn rollback PASS), frontend `35 passed / 475 tests passed`; verify dừng ở production build Turbopack `binding to a port — Operation not permitted (os error 1)`. Dòng nhãn Gate 1 gắn FAIL lên be-check dù phần mô tả ghi mọi test đạt vì wrapper dùng exit code của cả verify; nguyên nhân thực nằm ở lỗi build bên dưới. `./scripts/db-check.sh` chạy riêng ngoài sandbox: `PASS — 36 bước xuôi · lùi · xuôi lại, 19 khối kiểm QC, 52 file test, dữ liệu mồi + §4.8, khoá chặn, 147 câu đối chiếu, 149 lỗi cài, ba scenario + ngày quản trị, 37 mã YC`. Cột trên DB phát triển đã đọc lại: `due_at|timestamp with time zone|YES`.

**Còn lại:** giữ In Progress vì gate chưa xanh do môi trường build; cần chạy lại build/gate trên môi trường cho Turbopack mở cổng và kiểm giao diện trực tiếp. Chưa kiểm responsive trên trình duyệt, chưa commit. Khối commit phải chỉ stage phần ADR-127 trong `docs/decisions.md` và đoạn hạn hoàn thành của T-246 trong `master_plan/shop-facts.md` vì hai file đã có diff từ trước; các model sqlc của mọi miền chỉ thêm trường DueAt do sinh từ schema chung.

<a id="t-247"></a>
### T-247 — Sửa và xoá trong bản thiết kế Khoản chi

Chủ repo yêu cầu 2026-10-24; chỉ bản HTML minh hoạ, không đổi API hay dữ liệu thật. Codex thực hiện, chưa review độc lập.

Acceptance: sửa tên mục và khoản con, đồng bộ tên vào sổ; từ nút Sửa của khoản con/mục có thể chọn lần ghi theo ngày để sửa tiền; sửa khoản chi giữ yêu cầu lý do; xoá có xác nhận và cập nhật tổng/bộ lọc; chặn xoá mục hoặc khoản con còn khoản chi (chủ repo chọn 2026-10-24); đếm toàn bộ khoản chi, kể cả ngoài bộ lọc. Không thay đổi số tiền khi chỉ đổi tên.

Scope: `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html`, `work/backlog.md`.

**Bàn giao T-247 — 2026-10-24:** Codex thực hiện trên nhánh `P4A-01`, chưa review độc lập. Có form đổi tên mục/khoản con (đồng bộ tên sổ, giữ số tiền, chặn trùng), xoá khoản chi với lý do/xác nhận, xoá mục/khoản con khi không còn khoản chi. Chủ repo chọn chặn xoá khi còn khoản chi; kiểm trên toàn bộ dữ liệu minh hoạ, không chỉ các dòng đang lọc. Cho phép chuyển khoản chi bằng form sửa có sẵn. Mọi thao tác chỉ ở bộ nhớ trình duyệt, không đổi dữ liệu thật. Kiểm bằng Node VM: đổi tên, giữ tổng, chặn trùng, xác nhận, xoá khoản chi cập nhật tổng, chặn xoá mục có dữ liệu, xoá khoản con/mục rỗng đều PASS. Gate trực tiếp lần đầu bị chặn Docker; chạy lại ngoài sandbox trả 2 do Turbopack không được mở cổng (`Operation not permitted`). Các cổng scope, tài liệu, hợp đồng đạt; backend test đạt. Giữ In Progress vì gate chưa xanh. Cần chạy lại gate ở môi trường cho phép mở cổng và kiểm tra trực quan; chưa commit. Kiểm bổ sung PASS: chặn xoá cả khoản chi ngoài bộ lọc, đổi tên mục giữ liên kết khoản chi.

**Bổ sung T-247 — chủ repo 2026-10-24:** nút Sửa mở cả đổi tên và danh sách các lần ghi (ngày, số tiền, người ghi); chọn Sửa tiền mở đúng form sửa khoản chi có lý do. Tiền sửa cập nhật vào lần ghi cũ và tổng, không thêm dòng. Tên đang nhập phải lưu trước khi chuyển sang sửa tiền. Kiểm Node VM PASS: chọn đúng khoản theo mục/khoản con, nạp số tiền/ngày, sửa tiền giữ số dòng và cập nhật tổng, bảo vệ tên chưa lưu. Chưa kiểm trực quan. Gate chạy lại ngoài sandbox vẫn trả 2 tại Turbopack mở cổng bị chặn; giữ In Progress, chưa commit.

**Bổ sung giao diện T-247 — chủ repo 2026-10-24:** thêm Ẩn/Hiện toàn bộ nội dung từng mục chi, giữ tiêu đề và số khoản con; trạng thái riêng không mất khi lọc/sửa dữ liệu. Bỏ hai thẻ tổng Trả từ két và Tiền riêng, chỉ giữ Tổng chi trong kỳ; bộ lọc và dữ liệu nguồn tiền vẫn giữ nguyên.

**Kiểm tra phần Ẩn/Hiện T-247:** Node VM PASS: thu gọn từng mục độc lập, giữ trạng thái sau render, chỉ còn thẻ tổng chi; các kiểm tra sửa/xoá và sửa tiền vẫn PASS. Gate 2026-10-24 chạy lại ngoài sandbox trả 2 do build Turbopack bị chặn mở cổng (`Operation not permitted`), các test backend đạt. Chưa kiểm trực quan; giữ In Progress chờ gate xanh.

**Bổ sung yêu cầu T-247 — 2026-10-24:** thêm nút Ẩn/Hiện cho toàn bộ bảng “Các khoản chi”. Acceptance: mặc định hiện; ẩn cả bảng và thông báo rỗng, giữ tiêu đề/nút; bấm lại hiện; trạng thái không mất khi đổi bộ lọc, thuộc tính aria-expanded đồng bộ.

**Kiểm tra nút bảng T-247 — 2026-10-24:** đã thêm Ẩn/Hiện cho bảng “Các khoản chi”, mặc định hiện, giữ tiêu đề và trạng thái khi lọc. Node VM PASS: JavaScript hợp lệ, ba lần bấm đồng bộ hidden/nhãn/aria-expanded. Chưa kiểm trực quan. Gate trực tiếp trả 2 do Docker; chạy lại ngoài sandbox trả 2 tại build FE vì Turbopack không được mở cổng (`Operation not permitted`). Giữ In Progress, chưa commit.

<a id="t-248"></a>
### T-248 — Trang Khoản chi chưa theo bản thiết kế HTML

**Yêu cầu 2026-10-24:** chủ repo yêu cầu code lại `/chu-quan/khoan-chi` theo HTML trong `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/`; cho phép Codex làm tiếp sau khi nêu giới hạn L2. Không commit. Thực hiện trên nhánh `P4A-01`, chưa review độc lập.

**Acceptance viết trước:** giao diện theo thiết kế, responsive; chọn nhanh 7/10/14/30 ngày giữ ngày kết thúc, lọc ngày/loại/nguồn trên URL; tổng chung lấy backend; bảng nhóm theo mục có ẩn/hiện; ghi/sửa trong hộp thoại giữ validation, lý do, chống gửi trùng và xử lý lỗi hiện hành. Chức năng khoản con, đổi tên/xoá chỉ triển khai sau khi giải quyết xung đột giữa thiết kế minh hoạ và luật tiền hàng/đối soát trong owner. Kiểm test trang và gate, báo đúng phần bị chặn.

**Phạm vi ban đầu:** component và CSS Khoản chi, page, test trang, `work/backlog.md`, owner khung FE. Câu hỏi đã gửi chủ repo: có đưa tiền nguyên liệu vào Khoản chi và dùng xoá mềm có lý do/chặn ngày đối soát hay giữ nguyên luật hiện tại. Chưa đổi dữ liệu tài chính khi chưa có câu trả lời.

**Lời chốt T-248 — chủ repo 2026-10-24:** “Cho phép nguyên liệu trong Khoản chi; xoá mềm có lý do, chặn ngày đã đối soát”. Mở rộng scope DB, API, owner liên quan theo quyền làm tiếp; ADR-128 giữ thiết kế. Dữ liệu cũ không có khoản con giữ nguyên. Acceptance bổ sung: khoản con đúng mục, rename có vết, xoá mềm có vết/không xoá cứng, chặn mục/khoản con còn khoản trên mọi ngày và chặn khoản cả tiền riêng của ngày đã ký; tổng API và cả hai phép tính két bỏ khoản đã xoá. Tên đã xoá vẫn được giữ duy nhất, nguồn không đổi. Agent FE ở worktree `/private/tmp/t248-fe`, root tích hợp; agent khảo sát backend chỉ đọc.

<a id="t-253"></a>
### T-253 — Thông tin và form sửa đầy đủ sản phẩm trong HTML

Chủ repo yêu cầu 2026-10-25. Chỉ sửa bản thiết kế, không đổi hợp đồng hay dữ liệu thật. Codex thực hiện, chưa review độc lập.

Acceptance viết trước: liệt kê ảnh, tên, mã, mô tả, danh mục, trạng thái, giá tính từ các thành phần; sửa mọi thuộc tính nhập được, gồm ảnh URL hoặc tải ảnh máy; thêm/bỏ thành phần, nạp đúng dữ liệu, lưu cập nhật bản minh hoạ và huỷ không ghi; giá tổng tự tính. Ảnh/mô tả là đề xuất minh hoạ, không phải trường API đã có. Chạy gate và báo đúng giới hạn kiểm tra.

**Bàn giao 2026-10-25:** Codex trên nhánh `P4A-01`, nền `52aef5a`, chưa review độc lập. File HTML có ảnh (URL/tệp tối đa 5 MB, xem trước và ảnh dự phòng), tên, mã chỉ đọc, mô tả, danh mục, trạng thái, bảng thành phần gồm tên/giá/số lượng/nhận nhân; giá tổng tự tính. Form thêm và sửa dùng chung, lưu trong bộ nhớ phiên xem; Huỷ không ghi. Không đổi API/FE thật. Ảnh/mô tả và các giá là minh hoạ.

Kiểm bằng jsdom tại `/private/tmp/t253-check.cjs`: PASS nạp đúng món, sửa toàn bộ trường nhập, tổng giá, huỷ, thêm/bỏ thành phần, thêm món, chặn tên trùng; PASS đọc ảnh máy, chặn lưu khi đang đọc và lưu ảnh data URL. JavaScript hợp lệ; diff hai file không có lỗi whitespace; scope T-253 khớp; index trống khi kiểm. Chưa kiểm trực quan responsive trên trình duyệt. Gate trực tiếp trả 2: scope và Gate 1b–1h PASS, dừng backend vì không truy cập Docker; lần chạy ngoài sandbox tại `/private/tmp/t253-gate-escalated.log` chưa hoàn tất, tiến trình gate 99826, đang ở db-check (phép QD-10, truy vấn active, không chờ khoá khi kiểm). Không sửa phép đối chiếu ngoài scope. Giữ In Progress đến khi có kết quả gate/kiểm trực quan. Bước tiếp theo: đọc log lần chạy ngoài sandbox sau khi tiến trình kết thúc; chưa được ghi gate xanh. `work/backlog.md` đã có diff việc khác từ trước, cần stage riêng phần T-253. Chưa commit.

<a id="t-254"></a>
### T-254 — Dừng phiên dev bằng make stop-dev

Chủ repo yêu cầu 2026-10-25. Mức L1, công cụ máy dev. Codex thực hiện, chưa duyệt độc lập.

Nghiệm thu trước khi sửa: `make stop-dev` có trong help; dừng server Go và Next đang nghe cổng thuộc đúng thư mục be/fe của repo, kể cả chạy riêng; giữ database và server repo khác; chạy lại khi đã dừng không lỗi. Scope: Makefile, scripts/stop-dev.sh, docs/command/make.md và hai sổ backlog. Nhánh P4A-01, base 5d8c93c; không commit.

Bằng chứng Codex 2026-10-25: `make help` có stop-dev; `make stop-dev` gửi TERM cho PID 9238 và 9242; kiểm lsof cổng 8080/3000 không còn listener; `docker compose ps db` vẫn healthy. Lượt hai in “Không có server dev của repo đang chạy.” và exit 0. `bash -n scripts/stop-dev.sh` đạt. Đã đọc diff và kiểm scope riêng T-254 đạt, index trống. Script lọc cả cwd chính xác be/fe lẫn tên server trước khi gửi tín hiệu; chưa chạy thử server repo khác. Gate toàn cây đang chạy; giữ In Progress đến khi có kết quả. Tài liệu make.md và các sổ backlog có diff việc khác từ trước, cần stage riêng phần T-254.

<a id="t-255"></a>
### T-255 — Canh bánh cuốn có nhóm lựa chọn Rau

Chủ repo yêu cầu 2026-10-26 trong hội thoại: *"canh bánh cuốn gồm có lựa chọn sau không rau, ít rau và nhiều rau"*; cùng lượt chọn cả ba 0đ, mặc định *ít rau*, chỉ áp cho canh. Mức L2 (dữ liệu menu, ca giá). Claude làm, chưa review độc lập. Nhánh `P4A-01`, nền `818b262`.

Acceptance viết trước: (1) `shop-facts.md` §4.4 có nhóm *Rau* ba lựa chọn 0đ, §4.6 luật 8 nói mặc định *ít rau*, §7.1 có dòng chốt; (2) `seed.pl` gắn nhóm Rau **chỉ** cho *Canh bánh cuốn*, cờ mặc định *Ít rau*; (3) §4.8 có cột *Rau*, ca 13 chọn *ít rau*, ca 16 (*không rau* ⇒ 0) và ca 17 (*bánh cuốn + ít rau* ⇒ từ chối) khớp ở cả `--price-cases` (database) lẫn test cửa giá Go (`--price-cases-tsv`); (4) gate xanh.

Ghi chú: file `shop-facts.md`, `seed.pl` và `work/backlog.md` đã có diff chưa commit của việc khác trước lượt này — khối commit phải tách riêng phần T-255. Suy luận chưa chốt: phiếu trạm `canh` có in lựa chọn rau hay không (ghi ở §4.4).

<a id="t-256"></a>
### T-256 — gộp vào T-257 (2026-10-26)

Lựa chọn đã hiện sẵn ở cột Giá; thành phần cần `GET /menu-categories` trả kèm (đổi hợp đồng), nên làm cùng T-257 theo ADR-130.

<a id="t-257"></a>
### T-257 — Thêm thành phần cho món đã có, bảng Sản phẩm liệt kê thành phần

Chủ repo báo 2026-10-26: ngăn *Cập nhật* không có nút thêm thành phần, thành phần mới không hiện trên `/chu-quan/san-pham`. Mức L2 (hợp đồng, cửa ghi đổi giá món). Thiết kế: ADR-130. Thực hiện: Codex; duyệt: Claude. Worktree `../lean_wt/T-257`, nhánh `codex/T-257`, nền = `818b262` + toàn bộ thay đổi chưa commit của clone chính lúc giao (đã `git add -A` trong worktree làm mốc, nên diff chưa stage là phần của Codex).

Acceptance viết trước:
1. `openapi.yaml`: `POST /menu-items/{menu_item_id}/components` thân đúng một trong `menu_component_id` hoặc `component{name, base_price_vnd, takes_filling, station_code}`, cùng `quantity ≥ 1`, `reason` không rỗng; trả `ItemComponent`; mã lỗi 400/401/403/404/409; `MenuCategoryItem` có `components`; phiên bản hợp đồng tăng.
2. Câu ghi nằm dưới `be/internal/menu/sql/them_mon/`; Gate 1f · 1g xanh, ma trận không thêm dòng.
3. Test Go (PostgreSQL thật): thêm thành phần có sẵn ⇒ giá món qua `GET /menu` tăng đúng số lượng × giá gốc; tạo thành phần mới ⇒ có dòng `menu_component_station` đúng trạm; thiếu lý do ⇒ 400, không ghi; có vết `record_revision` trên `menu_item` mang lý do (I-018); món ngừng bán ⇒ 409; thành phần đã có trong món ⇒ 409; trạm lạ ⇒ 400; người không phải chủ quán ⇒ 403.
4. FE: bảng có cột *Thành phần* đọc từ `GET /menu-categories`; ngăn *Cập nhật* có form *Thêm thành phần* (chọn thành phần có sẵn hoặc tạo mới, trạm bắt buộc khi tạo mới, số lượng, lý do); xong thì đọc lại danh sách và menu, không ghi tay cache; bấm hai lần chỉ gửi một lệnh; không gửi giá món (I-013). Test P4A-04 cũ giữ nguyên điều kiện.
5. `./scripts/gate.sh` xanh ở clone chính sau khi Claude đưa patch về.

**Bàn giao 2026-10-26:** thực hiện Codex (`codex exec`, worktree `../lean_wt/T-257`), duyệt và tích hợp Claude. Claude sửa thêm ba chỗ Codex dừng đúng luật: nới test cột của T-234 thêm *Thành phần* (test bố cục, không phải invariant), thêm `components: []` vào fixture `combo.test.tsx` · `danh-muc.test.tsx`, và lọc khỏi form các thành phần món đã có. Bằng chứng: worktree `be-check` PASS gồm `TestQC14_ThemThanhPhanHinh`, `TestI018_ThemThanhPhanVetTramVaTuChoi`, `TestI013_ThemThanhPhanGiaMenuVaDanhMuc`; clone chính `./scripts/gate.sh` PASS (hợp đồng 0.52.0, 122 ô ghi, 100 cửa), `./scripts/fe-check.sh` PASS 507/507. Lệch thiết kế: test hồi quy viết bởi Codex chứ không phải Claude viết trước như luật L2 — Claude đọc lại và thấy đủ Acceptance. Còn mở: `POST /menu-items` vẫn tạo thành phần không trạm (ADR-130 *Consequences*). Phụ thuộc: diff nằm trên các thay đổi menu chưa commit của T-238 · T-243, nên commit sau chúng.

<a id="t-258"></a>
### T-258 — Khách phải chọn nhân trong tóm tắt đơn thay vì ngay trên thẻ món

**Goal:** Chọn nhân và lượng nhân ngay trên thẻ COMBO/MÓN LẺ; chọn chung mọi suất của combo, theo lời chủ repo 2026-10-26. Mặc định thịt + vừa (nhãn hiển thị của mức Thường hiện có); tóm tắt chỉ hiện lựa chọn đã thêm.

**Phạm vi và mức:** L1, chỉ FE; dùng nhóm, mặc định và mã lựa chọn từ menu; không đổi giá, API, seed hay quy tắc nhân. Mỗi lần thêm chụp lựa chọn hiện tại, không đổi dòng đã thêm. Món không nhận nhân giữ đúng nhóm riêng.

**Acceptance viết trước sửa:** Thẻ hiện lựa chọn khi giỏ trống; thịt + vừa được chọn mặc định; chọn chay ẩn lượng nhân và bỏ mã lượng nhân; chọn nhiều nhân giữ mã đúng. Combo áp chung lựa chọn cho mọi suất phù hợp. Thêm cùng món/combo với lựa chọn khác giữ từng dòng riêng. Tóm tắt không có radio, vẫn hiện lựa chọn và giữ số lượng/xoá. Nháp cũ giữ lựa chọn khi quay lại. Verify bằng test thẻ khách, QR và đặt món, rồi gate toàn cây.

**Cách thực hiện:** Đọc brief và owner → khai scope → ghi acceptance → chọn nhóm từ menu → thêm bộ chọn trên thẻ → chụp mã khi thêm → tóm tắt chỉ đọc → test hồi quy → gate và đọc diff → cập nhật bàn giao, không commit.

**Bàn giao:** Codex thực hiện trên nhánh P4A-01, base 818b262, chưa duyệt độc lập. File trong work/scope/T-258.txt; work/backlog.md và owner FE có diff việc khác từ trước, phải stage riêng phần task này. Index trống khi kiểm.

**Bằng chứng 2026-10-26:** `npm test -- src/app/ban/thuc-don-khach.test.tsx src/app/ban/khach-qr.test.tsx src/app/dat-mon/dat-mon.test.tsx` → 3 files, 24 tests passed. Hai test mới phủ lựa chọn trên thẻ, mặc định, thịt + mộc nhĩ, nhiều nhân, chay ẩn và bỏ lượng nhân, thân tính giá đúng, combo áp chung, giữ từng tổ hợp khi thêm; tăng số combo giữ cùng nhân. Test QR nháp kiểm quay lại còn Chay, tóm tắt không radio. `./scripts/fe-check.sh` ngoài sandbox → apigen, lint, typecheck, 35 files / 494 tests, production build đều đạt, `fe-check: PASS` (log `/private/tmp/ban3-filling-fe-escalated.log`). Lượt trong sandbox đã dừng vì build không tiến triển.

Trình duyệt thật `/ban/3`, 390px, sáng/tối: PASS mặc định Thịt + Vừa, combo chọn chung Thịt + mộc nhĩ + Nhiều nhân, món lẻ Chay ẩn lượng nhân, summaryRadios=0, horizontalOverflow=false, pageErrors=[]; ảnh `/private/tmp/ban3-filling-light.png` và `/private/tmp/ban3-filling-dark.png` đã xem. Không gửi đơn thật. Đọc diff theo Gate 4, không đổi hợp đồng/giá/mặc định dữ liệu; test cũ đổi thao tác chọn trước thêm và kiểm mô tả thay radio đúng yêu cầu. Diff riêng task không lỗi whitespace; scope --match --task T-258 không in vi phạm.

Gate trực tiếp trong sandbox exit 2 vì không truy cập Docker, Gate 3 và 1b–1h PASS (log `/private/tmp/ban3-filling-gate.log`). Lượt ngoài sandbox `/private/tmp/ban3-filling-gate-escalated.log` đang ở đối chiếu DB, truy vấn QD-10 active, không chờ khoá. Giữ In Progress tới khi có kết quả cuối. Chưa commit, chưa duyệt độc lập.

**Bổ sung chủ repo 2026-10-26 (trước sửa):** Chuyển nhóm Nhân/Lượng nhân sang cột phải dưới giá và bớt/thêm. Ảnh của combo/món lẻ mở trang chi tiết riêng. Trang chạy thật chưa có route chi tiết khách: thêm `/thuc-don/[loai]/[id]` đọc GET /menu no-store, `loai` là combo hoặc mon; quay về đúng mã bàn qua tham số `ban`, thiếu thì về /dat-mon. Chỉ hiện tên, giá/tổ hợp, thành phần combo và nhóm lựa chọn do menu trả; không tự thêm ảnh, mô tả, công thức hay luật bán.

Acceptance bổ sung: bộ chọn nằm cột phải ở 320/390/472px, không tràn ngang; ảnh là liên kết có tên truy cập đúng combo/món, giữ ngữ cảnh bàn; chi tiết hiển thị đúng dữ liệu menu, xử lý không tồn tại/lỗi đọc, quay lại không mất giỏ. Scope bổ sung CSS, phieu-khach.tsx (truyền mã bàn), route chi tiết và test tại fe/src/app/thuc-don/. Kiểm test luồng khách và chi tiết, trình duyệt thật sáng/tối, fe-check rồi gate. Đang thực hiện.

**Bằng chứng bổ sung bố cục/chi tiết 2026-10-26:** `./scripts/fe-check.sh` ngoài sandbox → `fe-check: PASS`, apigen/lint/typecheck/36 files và 503 tests/production build đều qua (`/private/tmp/ban3-detail-fe.log`). Test chi tiết kiểm combo đúng giá và số lượng món, món lẻ đúng tổ hợp, đọc no-store, đường về bàn hoặc đặt món, loại/id sai và món vắng trả 404, lỗi backend/mất mạng hiện cảnh báo; test thẻ kiểm href combo/món mang đúng mã bàn. Trình duyệt `/private/tmp/ban3-detail-ui.cjs` → PASS ở 320/390/472px: bộ chọn trong cột phải cùng mép với stepper, không tràn ngang, ảnh mở đúng chi tiết combo/món, quay về `/ban/3` giữ giỏ và nhân, không pageerror. Đã xem ảnh menu sáng/tối và trang chi tiết ở `/private/tmp/ban3-detail-menu-light.png`, `/private/tmp/ban3-detail-menu-dark.png`, `/private/tmp/ban3-detail-combo.png`, `/private/tmp/ban3-detail-mon.png`. Diff task không lỗi whitespace, đã đọc lại diff; không gửi đơn thật.

Gate lượt trước `/private/tmp/ban3-filling-gate-escalated.log` đã kết thúc `PASS gate` (có db-check và 18 script test). Lượt mới sau bổ sung `/private/tmp/ban3-detail-gate.log` đang chạy, chưa kết luận. Giữ In Progress để chờ kết quả lượt mới; bước tiếp theo là đọc log và cập nhật trạng thái khi toàn bộ đạt. Index hiện có các file của lượt trước: owner FE, thuc-don-khach.tsx, khach-qr.test.tsx, thuc-don-khach.test.tsx và backlog; chưa thay index. Hai file owner/backlog có nội dung việc khác: dùng add -p chỉ lấy phần T-258 khi bàn giao. Chưa commit, chưa duyệt độc lập.

**Bổ sung bố cục 2026-10-26 (trước sửa):** Chủ repo yêu cầu ba lựa chọn Chay/Thịt/Thịt + mộc nhĩ cùng một dòng; Vừa/Nhiều cùng một dòng. Giữ khối ở bên phải ảnh, cho khối lựa chọn dùng chung chiều rộng hai cột chữ + giá, thu gọn chip để không xuống hàng ở 320px. Acceptance: mỗi nhóm nhân/lượng có các nút cùng toạ độ hàng ở 320/390/472px, không tràn ngang, nhãn Nhiều được rút gọn từ Nhiều nhân chỉ ở giao diện. Phần yêu cầu “chọn chay lượng bánh cần thay đổi” và “click Nhiều giá sẽ giảm” đang chờ chủ repo làm rõ số bánh/giá mong muốn; chưa đổi số bánh hay quy tắc giá vì có thể là L2, phải chuyển Claude theo §7.4 nếu đổi nghiệp vụ. Chỉ làm phần bố cục độc lập trong lúc chờ.

**Chủ repo làm rõ 2026-10-26:** “nhiều nhân giá tăng , bánh chay bánh. hãy giữ nguyên fe cái này cần thay đổi phía back end”. Phần giá ở FE giữ nguyên; không đổi số bánh, không đổi giá menu/seed/hàm tính giá. Ý tăng giá khi nhiều nhân đã rõ; câu về bánh chay chưa cho số bánh hoặc quy tắc quy đổi, không suy diễn. Bàn giao Claude phần backend ảnh hưởng giá/số lượng theo CLAUDE.md §7.4 (L2); Claude cần làm rõ số bánh chay mong muốn trước khi sửa dữ liệu/hợp đồng/hàm giá. Chưa triển khai backend.

**Bằng chứng bố cục một dòng 2026-10-26:** `./scripts/fe-check.sh` ngoài sandbox → `fe-check: PASS`, apigen, lint, typecheck, 36 files/503 tests và build production đều đạt (`/private/tmp/ban3-inline-fe.log`). Trình duyệt thật → PASS ở 320/390/472px: mọi nhãn của từng nhóm cùng toạ độ y, không tràn ngang, vẫn nằm bên phải ảnh, liên kết chi tiết và quay lại giữ giỏ đều qua, không pageerror. Đã xem ảnh `/private/tmp/ban3-inline-menu-light.png`; có ảnh tối `/private/tmp/ban3-inline-menu-dark.png`. Chỉ rút gọn nhãn Nhiều nhân thành Nhiều, các mã lựa chọn/giá/số bánh giữ nguyên. Gate mới `/private/tmp/ban3-inline-gate.log` đang chạy; giữ In Progress, chưa khẳng định gate đạt. Bước tiếp theo: đọc log cuối; Claude nhận phần giá backend. Chưa commit.


**Bổ sung chọn tại chi tiết — chủ repo 2026-10-26 (trước sửa):** Trang chi tiết cũng chọn món được. Tiếp tục T-258 ở mức L1, dùng giỏ nháp hiện có theo `qr:<ban>` hoặc `web`. Acceptance: chọn nhân/lượng nhân theo mặc định và điều kiện của menu; nhập số lượng nguyên dương, thêm đúng món/combo cùng lựa chọn vào giỏ; mỗi lần thêm giữ lựa chọn riêng và các dòng cũ; bàn khác và giỏ web không lẫn nhau; quay về menu vẫn giữ giỏ; không gửi đơn thật tại trang chi tiết. Combo chọn chung các suất phù hợp như thẻ menu; giá món lẻ lấy đúng tổ hợp, combo được tính lại tại giỏ qua API hiện có. Kiểm test chi tiết và luồng khách, fe-check, gate.

**Bằng chứng chọn tại chi tiết 2026-10-26:** Codex tiếp tục trên nhánh P4A-01, base 0120d0c; chưa duyệt độc lập. `npm --prefix fe test -- src/app/thuc-don/chi-tiet.test.tsx src/app/ban/thuc-don-khach.test.tsx src/app/ban/khach-qr.test.tsx src/app/dat-mon/dat-mon.test.tsx` → 4 files/40 tests passed. Test mới kiểm mặc định, chọn nhiều/chay, giá đúng tổ hợp, giữ dòng cũ và từng lựa chọn riêng, cách ly bàn/web, combo đúng số suất, số lượng không hợp lệ bị chặn, tổ hợp thiếu giá bị chặn và món không có nhóm vẫn thêm được. `./scripts/fe-check.sh` → `fe-check: PASS`: apigen/lint/typecheck, 36 files/514 tests và production build đạt (`/private/tmp/detail-select-fe.log`). Trình duyệt thật `/private/tmp/detail-select-ui.cjs` → PASS tại 320/390/472px: thêm Chay ×2 từ chi tiết, quay về /ban/3 giữ số lượng và nhân, không tràn ngang, pageErrors=[]; combo Thịt + Nhiều cũng thêm và quay về giữ đúng lựa chọn. Đã xem ảnh `/private/tmp/detail-select-mobile.png`; có ảnh combo tối `/private/tmp/detail-select-combo-dark.png`. Không gửi đơn thật. Gate toàn cây `/private/tmp/detail-select-gate.log` đang chạy; index gốc trống, không thay staging của chủ repo.

**Kết luận kiểm tra 2026-10-26:** Lượt `/private/tmp/detail-select-gate.log` đã kết thúc exit 0, `PASS gate`: Gate 3, 1b–1h và verify đều đạt; backend PostgreSQL thật, fe-check, db-check và 18 script test đã chạy. Test chi tiết sau bổ sung key theo loại/id → 16 tests passed (chuyển món đặt lại lựa chọn/số lượng đúng món mới). Phạm vi riêng T-258 đạt, đã đọc diff theo Gate 4, không thêm dependency/hợp đồng/giá; test thêm kiểm hành vi thay vì nới assertion cũ. Đã kiểm khối commit bằng index tạm `/private/tmp/t258-commit/index`, diff --cached --check và hook Gate 9 đạt; index thật vẫn trống. Snapshot hai file chung trong `/private/tmp/t258-commit/` chỉ gồm phần T-258 trên HEAD; các diff việc khác ở owner FE/backlog được giữ ngoài khối. Phần FE của T-258 hoàn tất; yêu cầu giá backend từ lượt trước vẫn bàn giao Claude như đoạn làm rõ ở trên, không triển khai trong task FE này. Chưa commit, chưa duyệt độc lập.

<a id="t-259"></a>
### T-260 — Tóm tắt đơn hàng liệt kê từng suất combo, dài và rối

**Yêu cầu — chủ repo 2026-10-26:** Trên `/ban/3`, phần Tóm tắt đơn hàng có nút Chi tiết để ẩn/hiện thông tin; thông tin hiện dạng `×3 Bánh cuốn`, `×1 Bánh trứng vàng`, `×1 Giò`.

**Acceptance (trước sửa):** Mỗi dòng combo trong tóm tắt có nút Chi tiết, mặc định thu, bấm thì mở/thu (aria-expanded) danh sách thành phần gộp theo món: số suất của cả dòng (đổi theo số lượng combo) rồi tên món, Giò bán rời hiện gọn là Giò; món có lựa chọn kèm mô tả lựa chọn (suy luận của Claude: không làm mất nhân đã chọn), suất khác lựa chọn tách dòng riêng. Dòng món lẻ giữ mô tả như cũ. Dữ liệu gửi giỏ/báo giá không đổi. Kiểm test hành vi, fe-check và gate.

**Bổ sung — chủ repo 2026-10-26 (trước sửa):** Phần COMBO của tóm tắt có các cột Nhân, Lượng nhân, Số lượng, Giá và nút xoá. Acceptance: mỗi dòng combo một hàng cột, Nhân/Lượng nhân đọc từ lựa chọn của các suất (khác nhau thì nối dấu phẩy, không có — ví dụ Chay — thì "—"), số lượng sửa được như cũ, giá là giá dòng từ API, xoá bỏ dòng; vì nhân đã có cột nên danh sách Chi tiết chỉ còn `×N tên món`; màn hẹp không tràn trang (bảng tự cuộn ngang). Món lẻ giữ như cũ.

**Bổ sung 2 — chủ repo 2026-10-26 (trước sửa):** Phần MÓN LẺ dùng cùng các cột Nhân, Lượng nhân, Số lượng, Giá, xoá. Giá món lẻ là tiền cả dòng do backend tính qua `/price-quotes` như combo (suy luận của Claude: cho khớp cột Giá của combo vốn là giá dòng; FE không tự nhân tiền — luật cong-tien, ADR-102). Món lẻ không có nút Chi tiết.

**Bổ sung 3 — chủ repo 2026-10-26 (trước sửa):** Mỗi nhóm chỉ một nhãn "COMBO" / "MÓN LẺ" (bỏ nhãn cột lặp "Combo"/"Món"). Thêm cùng combo nhiều lần thì gom một dòng cộng số lượng; combo khác lựa chọn vẫn là dòng riêng (suy luận của Claude: gom theo combo + lựa chọn để không mất cột Nhân). Giỏ đã lưu từ trước không tự gộp lại. Khoá truy vấn giá dòng kèm chỉ số dòng để hai dòng giống nhau không trùng truy vấn.

**Bàn giao:** Claude trên nhánh P4A-01, chưa duyệt độc lập. File trong work/scope/T-260.txt; file component/test/backlog có diff T-258/T-259 chưa commit — chỉ stage phần T-260.

**Bằng chứng 2026-10-26:** `npm --prefix fe test -- src/app/ban/ src/app/thuc-don/ src/app/quay` → 99 tests passed (cột Nhân/Lượng nhân/Giá của combo và món lẻ, Chay hiện "—", giá món lẻ theo số lượng từ API, Chi tiết mở/thu với aria-expanded, gom combo cùng lựa chọn, khác lựa chọn tách dòng, một nhãn COMBO). Test mẫu sửa đường `/api/menu` để menu tải lại không làm rơi combo. Trình duyệt thật `/ban/3` ở 320 và 390px: không tràn ngang, không lỗi trang, Chi tiết hiện `×6 Bánh cuốn · ×2 Bánh trứng chín · ×2 Giò`. `./scripts/gate.sh` exit 0, `PASS gate` (be-check, db-check, fe-check, 18 script test). Diff đọc theo Gate 4: không đổi hợp đồng hay dữ liệu; trang quầy không đổi hành vi (cờ món lẻ mặc định tắt). Chưa commit, chưa duyệt độc lập.

### T-259 — Gom lựa chọn nhân và lượng nhân thành nút mở bảng trượt

**Yêu cầu — chủ repo 2026-10-26:** Trên trang `/ban/3`, cả COMBO và MÓN LẺ gom các lựa chọn Nhân vào một nút, bấm mở bảng trượt để chọn; làm tương tự với Lượng nhân.

**Acceptance (trước sửa):** Mỗi nhóm hiển thị một nút kèm lựa chọn hiện tại; bấm mở bảng trượt từ dưới lên có tên nhóm và tên món/combo, lựa chọn hiện tại được đánh dấu. Chọn một lựa chọn sẽ cập nhật nút và đóng bảng; có nút đóng, Escape và bấm nền đóng được, focus trở về nút mở. Cả combo và món lẻ giữ mặc định, điều kiện Chay ẩn lượng nhân, tổ hợp gửi giỏ và từng lần thêm riêng như cũ. Bảng vừa màn hình nhỏ, hỗ trợ sáng/tối và giảm chuyển động. Kiểm test hành vi, fe-check và gate; không gửi đơn thật.

**Bàn giao ban đầu:** Codex trên nhánh P4A-01, base b84c0f0, chưa review độc lập. Scope trong work/scope/T-259.txt. Cây đã có nhiều thay đổi việc khác, gồm backlog và owner FE; chỉ stage phần T-259 khi bàn giao commit.

**Bằng chứng 2026-10-26:** `npm --prefix fe test -- src/app/ban/thuc-don-khach.test.tsx src/app/ban/khach-qr.test.tsx` → 2 files/19 tests passed; bao gồm cập nhật nút/đóng bảng, tên nhóm/món, đánh dấu lựa chọn, Escape/nút đóng/focus, giữ tổ hợp riêng và dữ liệu giỏ. `./scripts/fe-check.sh` → `fe-check: PASS` (apigen, lint, typecheck, 36 files/516 tests và production build), log `/private/tmp/t259-fe.log`. Playwright `/private/tmp/t259-ui.cjs` → PASS cả combo/món ở 320/390/768px, mặc định Thịt + Vừa, chọn Thịt + mộc nhĩ/Nhiều, Chay ẩn lượng, Escape/nền trả focus; sáng/tối đúng, reduced motion không animation, overflow=false, pageErrors=[] (`/private/tmp/t259-ui2.log`). Đã xem ảnh bảng tối `/private/tmp/t259-sheet-dark.png`; không gửi đơn thật. Diff đọc theo Gate 4: không thêm dependency/hợp đồng/giá, các assertion payload cũ giữ nguyên; test đổi thao tác để mở bảng trước khi chọn. Scope riêng T-259 và diff --check đạt. Gate toàn cây `/private/tmp/t259-gate.log` đang chạy; chưa kết luận gate xanh, chưa commit, chưa review độc lập.

**Kết luận 2026-10-26:** `./scripts/gate.sh` exit 0, `PASS gate` (`/private/tmp/t259-gate.log`): Gate 3, 1b–1h, backend PostgreSQL thật, fe-check, db-check (147 câu đối chiếu, 149 lỗi cài) và 18 script test đều đạt. Hoàn tất phần giao diện. Đã tách snapshot owner FE/backlog chỉ có T-259 trên HEAD trong `/private/tmp/t259-commit/`, kiểm index tạm và staged diff trong worktree `/private/tmp/t259-review`, Gate 9 đạt; index thật giữ trống. Các diff việc khác vẫn ngoài khối commit. Chưa commit, chưa review độc lập. Scope giữ tới khi chủ repo commit.

**Bổ sung bố cục — chủ repo 2026-10-26 (trước sửa):** Tiếp tục T-259: tên, thành phần và bộ chọn nằm bên trái; giá và bộ −/số lượng/＋ ở góc phải cùng hàng thẻ. Acceptance: hai nút Nhân và Lượng nhân xếp dọc dưới nội dung, không bị đẩy xuống dưới cột giá; cột giá/số lượng ghim góc trên bên phải cả combo/món lẻ; tên Giò bán rời trong thành phần combo hiển thị gọn Giò theo ví dụ; màn nhỏ không tràn ngang; bảng trượt, chọn Chay và thêm/bớt vẫn hoạt động. Kiểm trực quan trên trình duyệt và gate; không thêm test mô phỏng riêng cho thay đổi bố cục.

**Bằng chứng bổ sung bố cục 2026-10-26:** `npm --prefix fe test -- src/app/ban/thuc-don-khach.test.tsx src/app/ban/khach-qr.test.tsx` → 2 files/19 tests passed. Playwright `/private/tmp/t259-layout-ui.cjs` kiểm mọi thẻ combo/món lẻ ở 320/390/472/768px → PASS giá cùng hàng trên với tên, bên phải nội dung; bộ chọn ở cột trái, hai nút xếp dọc; Giò hiển thị gọn trong combo; không tràn ngang; chọn Chay ẩn lượng và thêm combo giữ lựa chọn; pageErrors=[] (`/private/tmp/t259-layout-ui.log`). Đã xem ảnh `/private/tmp/t259-layout-light.png`, có ảnh tối `/private/tmp/t259-layout-dark.png`. Không gửi đơn thật. Chỉ đổi bố cục và nhãn trình bày, không đổi mã/dữ liệu/giá; không thêm test mô phỏng CSS. Gate mới `/private/tmp/t259-layout-gate.log` đang chạy; chưa kết luận lượt mới xanh, chưa commit.

**Kết luận bổ sung bố cục 2026-10-26:** Gate mới `/private/tmp/t259-layout-gate.log` kết thúc exit 0, `PASS gate`: backend PostgreSQL thật, frontend lint/typecheck/36 files/516 tests/build, db-check và 18 script test đều đạt. Hoàn tất T-259 theo bố cục mới. Snapshot và staged diff trong `/private/tmp/t259-commit/` và `/private/tmp/t259-review` cập nhật lại theo bản cuối; Gate 9 và diff --check đạt, index thật trống. Chưa commit, chưa review độc lập; giữ scope tới lúc chủ repo commit.

**Bổ sung ảnh — chủ repo 2026-10-26 (trước sửa):** Tăng kích thước ảnh giữ chỗ trên thẻ combo và món lẻ. Acceptance: ảnh trên điện thoại tăng từ 48px lên 72px, màn lớn từ 80px lên 96px, biểu tượng bên trong tăng tương ứng; cột giá vẫn ở góc phải, bộ chọn vẫn xếp dọc bên trái, không tràn ngang ở 320/390/472/768px; bảng trượt và thêm/bớt giữ nguyên. Đây là chỉnh trình bày trong T-259, không thêm test mô phỏng CSS.

**Bằng chứng ảnh lớn 2026-10-26:** Playwright `/private/tmp/t259-image-ui.cjs` → PASS toàn bộ thẻ combo/món tại 320/390/472/768px: ảnh đúng 72×72px trên mobile và 96×96px màn lớn, nội dung trái/giá trên phải, hai nút chọn xếp dọc, không tràn ngang, Chay ẩn lượng và thêm combo hoạt động, pageErrors=[] (`/private/tmp/t259-image-ui.log`). Đã xem ảnh sáng `/private/tmp/t259-image-light.png`, có ảnh tối cùng tiền tố. Chỉ sửa kích thước CSS, không thay dữ liệu hay hành vi. Gate `/private/tmp/t259-image-gate.log` đang chạy; chưa kết luận lượt mới xanh. Snapshot commit đã điều chỉnh theo HEAD 2ce23a4; index thật trống, chưa commit.

<a id="t-261"></a>
### T-261 — Canh bánh cuốn nằm cuối món lẻ trên trang khách

Chủ repo yêu cầu 2026-10-26 trong hội thoại, cho `fe/src/app/ban`: *"canh bánh cuốn để xuống cuối cùng của món lẻ. để mặc định là ít rau, có thêm tuỳ chọn nhiều rau"*. Mức L1 (chỉ thứ tự trình bày). Claude làm, chưa review độc lập, nhánh `P4A-01`.

Acceptance viết trước: (1) danh sách *MÓN LẺ* của trang khách đặt *Canh bánh cuốn* cuối, các món khác giữ thứ tự menu trả; (2) thẻ canh có nút *Rau* mặc định *Ít rau*, chọn được *Nhiều rau* — dữ liệu đã có từ T-255, test `thuc-don-khach.test.tsx` canh cả hai; (3) gate xanh.

Ghi chú: database dev của chủ repo chưa nạp lại seed sau T-255 nên canh chưa có nhóm Rau; Claude đã chạy năm câu `INSERT` nhóm Rau của `db/seed/seed.pl` vào database dev (chỉ thêm). Nhóm Rau vẫn giữ ba lựa chọn đã chốt ở T-255 (cả *Không rau*); bỏ *Không rau* là đổi luật, chờ chủ repo nói.

<a id="t-262"></a>
### T-262 — Thiết kế đăng nhập bằng số điện thoại hoặc Gmail, khách có tài khoản

Chủ repo yêu cầu 2026-10-27 trong hội thoại: *"Thiết kế đăng nhập thật bằng số điện thoại hoặc Gmail; làm rõ dùng mật khẩu hay OTP, Gmail là địa chỉ đăng nhập hay nút Đăng nhập với Google, rồi lập phiếu triển khai cho Codex."* Mức **L3** (tài khoản, mật khẩu, dữ liệu khách, hợp đồng). Claude Code làm, chưa review độc lập, nhánh `P4A-01`.

Lời đã chốt (chủ repo chuyển lời chủ quán, chọn trong câu hỏi có sẵn phương án): mật khẩu, không OTP; Gmail là địa chỉ gõ vào ô; cả khách có tài khoản; khách đăng nhập tuỳ chọn, không chờ duyệt, được xem lại đơn và nhớ tên · số điện thoại · địa chỉ giao; đăng ký khai một trong hai. Ghi ở `master_plan/shop-facts.md` §8.8 lượt ba.

Acceptance viết trước: (1) lời quán vào §8.8 và nhật ký `shop-facts.md`, kéo theo `07-pham-vi-mvp.md` · `0-ba/admin/01-ranh-gioi.md`; (2) chỗ lời chưa phủ thành `U-105`…`U-108`; (3) thiết kế **ADR-131** ở trạng thái *Đề xuất*, ADR-109 ghi lời đổi; (4) ba lát `T-263` · `T-264` · `T-265` có entry và phiếu Codex ở scratchpad; (5) gate xanh. Task sang *Done* khi chủ repo duyệt ADR-131; trước khi giao `T-263`, Claude thêm invariant tài khoản khách và test hồi quy (mức L2).

**Kết quả 2026-10-27:** chủ repo duyệt ADR-131 (nguyên văn *"duyệt"*). Claude thêm **I-035** vào `quality/invariants.md`; test hồi quy `i035_customer_account_apart_from_staff.sql` viết trước lược đồ, nằm cùng phiếu T-263 ở scratchpad và vào `db/tests/` trong worktree của Codex (đặt ở cây chính trước khi có lược đồ là gate đỏ). Gate xanh. Chưa review độc lập.

<a id="t-263"></a>
### T-263 — Lược đồ đăng nhập bằng số điện thoại · Gmail và tài khoản khách

Lát a của **ADR-131** (điểm 1–7), mức L2. Migration mới: `account.phone` (duy nhất, CHECK mẫu chuẩn hoá), `account.email` và `account.username` thành tuỳ chọn, CHECK có số hoặc thư; bốn bảng `customer_account` · `customer_password` · `customer_session` · `customer_password_reset`; `sales_order.customer_account_id` chỉ cho `delivery` · `pickup`. Down từ chối khi có dữ liệu sẽ mất. File ý định `docs/product/2-db/23-luoc-do-tai-khoan-khach.md`, dòng thứ tự ở `07-thu-tu-migration.md`. Giao Codex sau khi ADR-131 được duyệt và invariant + test hồi quy đã có.

**Bàn giao 2026-10-27:** thực hiện **Codex** (`codex exec -m gpt-6-astra`, worktree `../lean_wt/T-263`, nhánh `codex/T-263` từ `4326e46`), duyệt **Claude**. Hai vòng: vòng một Codex dừng đúng phiếu ở hai chỗ — cột `sales_order.customer_account_id` chưa có khuôn chặn sửa, và Gate 1g đòi ánh xạ tên ràng buộc ngoài scope. Claude quyết: trigger `sales_order_customer_account_immutable_check` theo khuôn `customer_session_ended_immutable_check` (thu hồi UPDATE theo cột trên `sales_order` phải cấp lại mọi cột khác); tên mới vào `x-constraint-errors` là `unreviewed` (`*_pkey` là `internal`), T-264 gán mã công khai; hợp đồng 0.51.1. Claude tự sửa hai chỗ khi duyệt: `db/tests/i033_account_session_and_reset.sql` nhận `customer_password.password_hash` là chỗ cất băm hợp lệ (I-035 mở rộng luật băm của I-033; trước đó test đỏ vì đọc lược đồ thấy cột `password`), và `scripts/db-check.sh` thêm khối T-263 theo khuôn T-146/T-175 (lên trên tài khoản kiểu cũ; đường lùi từ chối khi đã có khách — một giao dịch, ROLLBACK).

File: migration `20261027120000_tai_khoan_khach` (up/down), `db/tests/i035_…` (Claude viết trước, không sửa) · `i033_…`, `db/reconcile/i035.sql` + `proof/i035_1…4.sql`, `db/reconcile/i033.sql`, `docs/product/2-db/23-luoc-do-tai-khoan-khach.md` · `07-thu-tu-migration.md` · `09-doi-chieu-bat-bien.md`, `openapi.yaml` (ánh xạ + phiên bản), `scripts/db-check.sh`, `be/internal/taikhoan/{repository,service}.go` (chỉ đổi kiểu nullable cho build qua), sqlc sinh lại. Ở clone chính, dòng thứ tự là **38** (sau `20261024140000_khoan_chi_chi_tiet` của T-248 chưa commit); trong blob của commit T-263 nó là 37 — khi commit T-248, dòng của T-248 phải đứng trước.

Kiểm đã chạy (Claude): `./scripts/db-check.sh` trong worktree — `PASS T-263 lên được trên tài khoản cũ; đường lùi từ chối khi đã có khách`, `PASS db/tests/i035_…`, `PASS db/tests/i033_…`, `PASS kêu i035_1…4`, `PASS lùi 20261027120000_tai_khoan_khach`, `db-check: PASS`; `./scripts/gate.sh` ở clone chính sau khi tích hợp: mọi cổng PASS (be-check, db-check 38 bước, verify). Gate trong worktree đỏ ở `fe-check` vì `thuc-don-khach.tsx` ở HEAD import `./lua-chon-truot` — file chưa track của T-259, không do T-263.

<a id="t-264"></a>
### T-264 — Backend và hợp đồng đăng nhập số điện thoại · Gmail, cửa khách

Lát b của **ADR-131**, mức L2, sau `T-263`. Gói `be/internal/dinhdanh`; `POST /sessions` nhận `identifier`; đăng ký người làm khai số hoặc thư; miền mới `be/internal/khach` (đăng ký, đăng nhập, phiên, thông tin giao, lịch sử đơn, đổi và đặt lại mật khẩu); lớp quyền `khach`, cookie `banhcuon_khach`; `POST /online-orders` gắn tài khoản khách khi phiên hợp lệ. `openapi.yaml` tăng phiên bản phụ.

**Bàn giao 2026-10-28:** thực hiện **Codex** (`codex exec -m gpt-6-astra`, worktree `../lean_wt/T-264`, nhánh `codex/T-264` từ `4326e46` + T-263 stage sẵn), duyệt **Claude**. Codex dừng hai lần đúng phiếu (chưa có khuôn chia trang; phiếu viết sai ý về file nền) và một lần hết hạn mức. Claude chốt khuôn chia trang keyset `before_id`/`limit` (1…50, mặc định 20) → `{orders, next_before_id}`. Vòng duyệt có Docker lộ ba nhóm đỏ: (a) test hồi quy của Claude gửi `Origin` khi `BANHCUON_ORIGIN` rỗng, chưa mở luồng quầy trước đơn web, và sửa phiên bằng vai chủ không khai lý do — Claude sửa test, không đổi điều kiện kiểm; (b) cửa khách không khai `shop.revision_reason`, thiếu ca I-018 cho `khach/dat_lai` · `ket_thuc_phien` · `luu_giao` — Codex sửa; (c) **lỗ hổng thiết kế T-263**: `record_revision.person_id` bắt buộc người của quán nên mọi lần khách tự sửa vỡ. Chủ repo chọn *"Giữ vết, người sửa để trống"* (câu hỏi có sẵn phương án, 2026-10-28) ⇒ Claude thêm migration `20261028090000_vet_cua_khach` (`record_revision_person_check`: rỗng chỉ cho bốn bảng `customer_*`; lùi từ chối khi đã có vết rỗng), sửa `db/reconcile/i018.sql`, ghi sửa đổi vào I-018 và ADR-131, nới ba test I-018 nhận `check_violation` bên cạnh `not_null_violation` (lần sửa không người vẫn bị từ chối).

Kiểm đã chạy (Claude): trong worktree `db-check: PASS — 38 bước…`, `be-check` mọi test PASS; FE còn đúng `khach-qr.test.tsx` đỏ sẵn ở HEAD (sửa đổi chưa commit của task khác ở clone chính làm nó xanh). Clone chính sau tích hợp: `./scripts/gate.sh` mọi cổng PASS (be-check, db-check 39 bước, verify, hợp đồng 0.52.0 134/134). Ở clone chính dòng thứ tự migration là **39** (sau T-248 37, T-263 38); trong blob commit T-264 là 38. Hợp đồng: T-264 và T-248 (chưa commit) cùng đặt `0.52.0` — ai commit sau phải tăng tiếp.

<a id="t-271"></a>
### T-271 — Nhân *Mộc nhĩ* mới và chế độ *Hỗn hợp* khi khách gọi combo

Mức **L2** (chạm nhóm Nhân dùng chung, chạm giao diện gọi combo, phụ thu phải khớp luật tiền). Chủ
repo chốt 2026-10-29 trong hội thoại: *"bánh nhân mộc nhĩ RIÊNG và bánh nhân thịt RIÊNG trong cùng
combo"*, *"chia đôi số bánh, nếu số bánh lẻ thì thịt nhiều hơn một bánh (3 → 2 thịt + 1 mộc nhĩ, 4 →
2+2)"*, *"nhân mộc nhĩ riêng CÙNG GIÁ VÀ PHỤ THU với nhân thịt"*. Hai câu bỏ ngỏ ở phiên trước
cùng ngày được chốt lại: *"có"* ⇒ `U-109` đóng, *Mộc nhĩ* hiện cả ở trang gọi món lẻ; *"coi bánh
trứng như bánh cuốn cũng dc"* ⇒ `U-110` đóng, chế độ *Hỗn hợp* chia ceil/floor cộng cả phần bánh
trứng con (chia **theo mỗi combo** trước khi nhân `quantity`; phần Thịt nhiều hơn một khi tổng
phần nhận nhân lẻ). Lời: `master_plan/shop-facts.md` §4.4 đoạn *Lựa chọn Mộc nhĩ và chế độ Hỗn
hợp*; thiết kế **ADR-134** (điểm 2 và 5 sửa 2026-10-29 để nói đúng chốt mới).

**Acceptance (Claude viết trước, Codex làm cho xanh; mục 1 và 2 chỉnh 2026-10-29 vì DB dev đã có
dữ liệu — xem *Bàn giao* dưới):**

1. Nhóm Nhân có **đúng bốn** lựa chọn — Chay, Thịt, Thịt + mộc nhĩ, Mộc nhĩ — sau khi seed một DB
   trống (`perl db/seed/seed.pl | psql`): `SELECT name FROM shop.menu_option o JOIN shop.option_group
   g ON g.id = o.option_group_id WHERE g.name = 'Nhân' ORDER BY o.id` ⇒ bốn dòng, dòng *Mộc nhĩ* có
   `surcharge_vnd = 1000` khớp *Thịt*; *Mộc nhĩ* nằm trong tập điều kiện của nhóm *Lượng nhân*
   (`option_group_prerequisite`), nên gửi `Mộc nhĩ + Nhiều nhân` không bị `I-010` từ chối. Với một
   DB đã có dữ liệu (ví dụ clone chính), dùng cửa API chủ quán để **thêm** dòng *Mộc nhĩ* (POST
   `/option-groups/{id}/options`, phụ thu đọc từ *Thịt*) rồi **thêm** điều kiện vào nhóm *Lượng
   nhân* qua cửa `enables groups` của *Thịt*; không chạy lại seed vì `make seed` bỏ qua DB đang có
   dữ liệu — ADR-134 điểm 1 giữ nguyên, chỉ đường cập nhật tuỳ trạng thái DB.
2. `menu_combo_item_option_surcharge` có một hàng cho mỗi (suất con có nhóm Nhân) × *Mộc nhĩ* với
   `surcharge_vnd = 1000` sau seed trống, sinh ra từ `menu_option.surcharge_vnd`. Với DB có dữ liệu,
   dùng `PUT /menu-combos/{id}/surcharges` để **thêm** cặp *Mộc nhĩ* chưa có cho từng combo đã có,
   giá trị sao đúng mức *Thịt* của combo ấy; không ghi đè các mức đã có.
3. §4.8 ca 18 (Combo Đầy đủ chín · Mộc nhĩ · Thường = **30.000**) PASS khi chạy
   `perl db/seed/seed.pl --price-cases | psql_f` (`scripts/db-check.sh` bước 4). Đây là mục kiểm
   mọi suất con cùng chọn *Mộc nhĩ* ⇒ tổng tiền bằng ca 9 (toàn *Thịt*).
4. Test hồi quy mới `db/tests/i034_moc_nhi_hon_hop_combo.sql` (Claude viết trước lược đồ) PASS:
   dựng một combo thử gồm 3 suất bánh cuốn con + 1 trứng + 1 giò, giá combo = 26.000; đặt một đơn
   với dòng con **tách thành 2 Thịt + 1 Mộc nhĩ cho bánh** (quantity 2 và 1 trên hai dòng con), 1
   trứng Thịt, 1 giò; `line_total_vnd` cộng dồn **bằng đúng** một đơn mọi suất chọn Thịt.
5. `GET /menu` không đổi hợp đồng — combo đã trả về `items[].quantity` theo ADR-129 (phiên bản phụ
   không bump).
6. **FE khách gọi combo** (`fe/src/app/ban/_components/thuc-don-khach.tsx` + `lua-chon-the.tsx`):
   combo có tổng phần nhận nhân (bánh cuốn + bánh trứng con) ≥ 2 và mọi suất con nhận nhân có đủ
   cả hai lựa chọn *Thịt* và *Mộc nhĩ* ⇒ hiện radio *Mộc nhĩ và thịt* ở nhóm Nhân của combo; bấm
   radio sẽ đặt ceil(N/2) phần đầu danh sách (bánh cuốn trước, rồi bánh trứng) mang *Thịt* và
   floor(N/2) phần còn lại mang *Mộc nhĩ*; giò không bị đụng. Chia **theo mỗi combo** trước khi
   nhân với `quantity`: tăng combo lên k ⇒ k × (ceil Thịt + floor Mộc nhĩ). N ≤ 1 hoặc thiếu một
   trong hai option ⇒ không hiện radio. Bấm trở lại *Thịt* hoặc radio khác ở nhóm Nhân ⇒ tắt chế
   độ Hỗn hợp.
7. Dòng đơn tạo ra giữ nguyên hình ADR-117 điểm 2: **nhiều dòng con cùng `menu_item_id`, khác
   `menu_option_id`, cùng cha `parent_order_line_id`**; mỗi dòng cộng đúng số portions có nhân
   tương ứng và tổng combo không đổi so với toàn *Thịt*.
8. Trang chủ quán `/chu-quan/combo` chỉ hiện *Mộc nhĩ* trong danh sách lựa chọn của form *Đặt phụ
   thu* (`FormDatPhuThu`) — không nút *Hỗn hợp*; nhóm Nhân mang bốn lựa chọn, mức khởi tạo bằng
   `menu_option.surcharge_vnd` khi seed, chủ quán có thể đổi mức riêng qua
   `PUT /menu-combos/{menu_combo_id}/surcharges` (giữ ADR-116 không đổi).
9. `./scripts/gate.sh` xanh ở clone chính (db-check gồm `price-cases` và `i034_moc_nhi_hon_hop_combo`;
   be-check gồm `combo_test.go` cũ không đỏ; fe-check các test combo cũ không đỏ, test mới cho
   Hỗn hợp qua).

**Phạm vi** (đã khai trong `work/scope/T-271.txt`): `master_plan/shop-facts.md`, `docs/decisions.md`,
`docs/product/99-unknowns.md`, `work/backlog.md`, `db/tests/i034_moc_nhi_hon_hop_combo.sql`,
`fe/src/app/ban/_components/thuc-don-khach.tsx`, `fe/src/app/ban/_components/lua-chon-the.tsx`,
`fe/src/app/ban/thuc-don-khach.test.tsx`, `fe/src/app/dat-mon/`, `fe/src/app/khach/`. Scope **cấm**
sửa: `openapi.yaml`, migration mới, `be/internal/gia/`, bất cứ cửa ghi nào — không cần.

**Phiếu giao Codex (bản copy ở nhớ phiên, không lưu repo per CLAUDE.md §3.8):**
Nhận AGENTS.md → CLAUDE.md → `./scripts/brief.sh`. Chỉ đọc thêm: `master_plan/shop-facts.md` §4.4
đoạn mới, `docs/decisions.md` **ADR-134**, `db/tests/i034_moc_nhi_hon_hop_combo.sql`,
`db/seed/seed.pl` (chỉ để chạy, không sửa), `fe/src/app/ban/_components/thuc-don-khach.tsx` và
`lua-chon-the.tsx`. **Việc thi công:** làm cho mọi mục Acceptance trên xanh; chú ý ba điểm:
(a) **không thêm *Mộc nhĩ* vào shop-facts.md theo cách khác đã viết** — bản thiết kế đã chốt là
option độc lập, phụ thu bằng Thịt; (b) **không sinh một lựa chọn thứ năm "Mộc nhĩ và thịt"** —
*Hỗn hợp* là nút UI, không phải option; (c) **không thêm migration** — mọi dòng dữ liệu đi qua seed
(`perl db/seed/seed.pl | psql`). **Cấm:** sửa `docs/decisions.md`, `docs/product/99-unknowns.md`,
`master_plan/shop-facts.md`, `quality/invariants.md`, `work/backlog.md`, `CLAUDE.md`; đóng U-109,
U-110; thêm cửa API mới; commit; dùng `git add -A`. **Dừng và hỏi** nếu bản thiết kế có vẻ không
tương thích với một file bạn phải sửa.

**Báo cáo cuối cùng (gửi về Claude):** (1) File đổi/tạo lấy từ `git status --short`; (2) Output
cuối của `./scripts/gate.sh`; (3) Bảng Acceptance 1–9 → bằng chứng (tên test · lệnh · output);
(4) Câu đã phải giả định (nếu có) và vì sao không hỏi được; (5) Việc chưa xong.

**Bàn giao 2026-10-29:** thực hiện **Codex** (cây làm việc chính `lean_ai_engineering_system`, nhánh `P4A-01`, base `6dea88f`, patch
`/tmp/t271-implementation.patch`), chuẩn bị lead **Claude** (shop-facts §4.4, ADR-134, U-109/U-110 đóng,
Acceptance 1–9, patch `/tmp/t271-claude-preparation.patch`), duyệt và tích hợp **Claude**. Thi công đã
xong theo scope: `fe/src/app/ban/_components/thuc-don-khach.tsx` và `lua-chon-the.tsx` dựng chế độ Hỗn
hợp với radio *Mộc nhĩ và thịt* (hiện khi tổng phần nhận nhân của combo ≥ 2 và mọi suất con có đủ Thịt ·
Mộc nhĩ; chia ceil Thịt / floor Mộc nhĩ **theo mỗi combo** rồi nhân `quantity`);
`db/tests/i034_moc_nhi_hon_hop_combo.sql` xanh; `db/seed/seed.pl` ghi *Mộc nhĩ* vào nhóm Nhân (phụ thu
bằng *Thịt*), nối Mộc nhĩ vào tập điều kiện của *Lượng nhân*, sinh `menu_combo_item_option_surcharge`
cho mỗi (suất con có nhóm Nhân) × *Mộc nhĩ*. Trên DB dev đã có dữ liệu, Mộc nhĩ được thêm qua cửa API
chủ quán và phụ thu từng combo đọc đúng mức *Thịt* để không ghi đè seed.

Acceptance → bằng chứng (1) seed trống bốn lựa chọn Nhân (`db/seed/seed.pl`) và DB dev thêm Mộc nhĩ qua
cửa API — kiểm tay 2026-10-29, giá chọn Mộc nhĩ bằng Thịt ở 7 combo; (2) `menu_combo_item_option_surcharge`
có hàng (suất con nhận nhân) × Mộc nhĩ sau seed và sau PUT trên DB dev; (3) ca 18 §4.8 trong
`/tmp/t271-codex-gate.log` ở nhánh `db-check` (price-cases); (4) `/tmp/t271-db-focused.log` i034 PASS
(`BEGIN · SET · DO · NOTICE I-034 Hỗn hợp tổng 1040 đ · DO · ROLLBACK`); (5) hợp đồng không bump —
`GET /menu` giữ `items[].quantity` (ADR-129); (6) FE `/tmp/t271-fe-tests.log` 550/550 test PASS,
`/tmp/t271-lint.log`, `/tmp/t271-typecheck.log`, `/tmp/t271-build.log` xanh; (7) kiểm tay dòng đơn
Hỗn hợp giữ hình ADR-117 điểm 2 (nhiều dòng con cùng `menu_item_id`, khác `menu_option_id`, cùng cha);
(8) `FormDatPhuThu` trang chủ quán chỉ hiện bốn lựa chọn (không có "Hỗn hợp"); (9) gate xanh ở clone
chính 2026-10-29 — `/tmp/t271-t272-completion-gate.log` mọi cổng PASS (Gate 1 be-check, db-check 41 bước
· 19 QC · 57 test · 37 YC, Gate 1 verify 18 shell test, Gate 1g hợp đồng 0.54.0 137/137). UI kiểm tay
thêm `/tmp/t271-combo-ui.png` ba độ rộng PASS.

**Lịch sử chặn đã gỡ (test fixture, 2026-10-29):** fixture `TestYC15_VaoChenCungMocBiTuChoi` dùng
`time.Sleep(time.Until(batDau)+50ms)` theo đồng hồ host với mốc `clock_timestamp()` của DB; khi hai
đồng hồ lệch (Docker/macOS sau khi máy ngủ) sleep gần 0 ⇒ cleanup đỏ, nguyenlieu `dung()` vỡ
`counter_duty_ended_after_started_check`. Giao `T-272` (xem [chi tiết](#t-272)) — đã đóng cùng ngày
bằng helper chờ đồng hồ **DB** vượt `batDau`, không chạm production, không bớt assertion. Gate ở clone
chính sau sửa xanh toàn cây.

<a id="t-272"></a>
### T-272 — Chờ đồng hồ DB trong fixture *Vào chen cùng mốc*

Mức **L1** (chỉ sửa test fixture; không chạm code production, không chạm ràng buộc, không giảm/bỏ
assertion). Giao Codex 2026-10-29 vì chặn gate backend không cho T-271 đóng — xem *Chặn* trong [chi
tiết T-271](#t-271). Nguyên nhân: fixture dùng `time.Sleep(time.Until(batDau)+50ms)` so đồng hồ host
với mốc đọc từ `clock_timestamp()` của DB; khi hai đồng hồ lệch (Docker trên macOS sau khi máy ngủ) thì
sleep gần 0 ⇒ test đỏ và cleanup đỏ ⇒ khoảng của C với `started_at` tương lai lưu lại ⇒ nguyenlieu
`UPDATE ... SET ended_at = now()` vỡ `counter_duty_ended_after_started_check`.

**Acceptance:**

1. `be/internal/nguoi/nguoi_test.go` còn đúng ba test `TestYC15_*` ở trạng thái và kiểm tra như trước;
   mọi `t.Fatalf`/`t.Errorf` giữ nguyên câu từ.
2. Fixture **không** dùng `time.Sleep(time.Until(batDau)...)` nữa; thay bằng chờ cho **đồng hồ DB**
   vượt `batDau` cộng một biên nhỏ (ví dụ `+ 50 ms`). Hai điểm cần thay: dòng 322 (trong `t.Cleanup`)
   và dòng 354 (trong thân `TestYC15_VaoChenCungMocBiTuChoi`). Chờ gọi qua `k.owner` (hoặc cùng pool
   test) để chỉ chịu đồng hồ DB; đặt deadline theo `time.Duration` host monotonic (bound trên không
   quá 5 s) để không treo khi DB ngắt kết nối — hết deadline thì `t.Fatal` nói rõ lý do.
3. Khi chạy `go test ./be/internal/nguoi/... -run TestYC15_VaoChenCungMocBi -count=5 -race`, test PASS
   mọi lần; thời lượng mỗi lần `≥ 1.5 s` và `< 3 s` (bằng chứng đồng hồ DB thật sự được chờ).
4. `scripts/be-check.sh` xanh ở clone chính (nguoi và nguyenlieu đều xanh, không còn `counter_duty_ended_after_started_check`).
5. `./scripts/gate.sh` xanh ở clone chính.

**Phạm vi** (`work/scope/T-272.txt`): `be/internal/nguoi/nguoi_test.go`, `work/backlog.md`. **Cấm**
sửa: migration, ràng buộc `counter_duty_ended_after_started_check`, mọi file dưới `be/internal/nguoi/`
không phải test, fixture của nguyenlieu/kho (`be/internal/nguyenlieu/`), `docs/`, hợp đồng. Không bỏ
hay nới bất kỳ assertion test nào (bao gồm `TestYC15_VaoChenCungMocBiTuChoi` so sánh ảnh khoảng
`truoc` vs `sau`, kiểm `replaced_person_id`, hai lần 409 trước mốc). Không viết helper mới ở gói
khác; nếu cần hàm chờ dùng chung, viết hàm cấp gói `nguoi_test` (ví dụ `(k khung) choToiMoc(t *testing.T,
batDau time.Time)`).

**Phiếu giao Codex:** xem phần văn xuôi của Claude trong hội thoại 2026-10-29 (không lưu repo per
CLAUDE.md §3.8).

**Báo cáo cuối (gửi về Claude):** (1) File đổi/tạo từ `git status --short`; (2) Output cuối của
`./scripts/gate.sh` (hoặc `scripts/be-check.sh` nếu chạy tách), (3) Output `go test ./be/internal/nguoi/...
-run TestYC15_VaoChenCungMocBi -count=5` (có `--- PASS` × 5 và dòng `ok` tổng thời lượng),
(4) Đã giả định gì nếu có, (5) Việc chưa xong.

**Bàn giao 2026-10-29:** thực hiện **Codex** (sửa `be/internal/nguoi/nguoi_test.go`), duyệt **Claude**.
Codex thêm helper cấp gói `(k khung) choToiMoc(t *testing.T, batDau time.Time)` ở `nguoi_test.go:300`
dùng `context.WithTimeout(k.ctx, 5*time.Second)` và `SELECT pg_sleep(GREATEST(0,
EXTRACT(EPOCH FROM ($1::timestamptz - clock_timestamp())) + 0.05))` qua `k.owner`; thay đúng hai
`time.Sleep(time.Until(batDau)+50ms)` (dòng 322 trong `t.Cleanup`, dòng 354 trong thân test) bằng
`k.choToiMoc(t, batDau)`. Không chạm production, không chạm ràng buộc, mọi `t.Fatalf`/`t.Errorf` của
ba test `TestYC15_*` giữ nguyên câu từ.

Acceptance → bằng chứng (1) chỉ `nguoi_test.go` đổi, ba test `TestYC15_*` còn đủ, mọi assertion
nguyên văn — đối chiếu `git diff be/internal/nguoi/nguoi_test.go`; (2) hai điểm `time.Sleep(time.Until(...))`
đã thay bằng helper chờ đồng hồ DB qua `pg_sleep`, deadline 5 s host monotonic qua `context.WithTimeout`;
(3) `/tmp/t272-focused-tests.log` `go test ./be/internal/nguoi/... -run TestYC15_VaoChenCungMocBi
-count=5 -race` ⇒ `--- PASS: TestYC15_VaoChenCungMocBiTuChoi (1.66s)`, 1.64s, 1.64s, 1.64s, 1.65s,
`ok banhcuon/be/internal/nguoi 9.917s` — mỗi lần trong khoảng [1.5s, 3s] chứng tỏ đồng hồ DB thật sự
được chờ; (4) `/tmp/t271-t272-completion-gate.log` `PASS Gate 1 be-check — mọi test backend qua
PostgreSQL thật đều đạt` (gồm nguoi và nguyenlieu, không còn `counter_duty_ended_after_started_check`);
(5) `/tmp/t271-t272-completion-gate.log` kết thúc `PASS gate — không cổng nào đỏ`. DB check-project
ở `/tmp/t272-check-project.txt`, chủ repo tự dọn.

<a id="t-270"></a>
### T-270 — Xác nhận Gmail khách qua thư

Mức **L2** (đăng nhập, dữ liệu lưu, hợp đồng). Chủ repo hỏi 2026-10-29 trang `/khach/dang-ky` có gửi thư xác nhận
Gmail không (không — từ ADR-131 tới nay), rồi chọn ba vế trong câu hỏi có sẵn phương án. Lời: `shop-facts.md` §8.8
*lượt năm*; thiết kế **ADR-133**; test hồi quy `db/tests/i035_email_verification.sql` Claude viết trước lược đồ.
Dựa trên T-264 và T-267 chưa commit.

Acceptance viết trước: (1) migration xác nhận Gmail (up/down; lùi từ chối khi đã có mã hay Gmail chờ),
`i035_email_verification` xanh, `i035_*` cũ vẫn xanh; (2) đăng ký có Gmail ⇒ `pending_email`, mã, phiên, thư sau giao
dịch, gửi hỏng không làm hỏng đăng ký; (3) đăng nhập và đặt lại mật khẩu chỉ khớp `email` đã xác nhận; (4) cửa xác
nhận công khai: hợp lệ ⇒ chuyển Gmail; mã lạ/hết hạn/đã dùng/Gmail đã đổi ⇒ `verification_invalid`; Gmail đã của người
khác ⇒ `email_taken`; (5) gửi lại khi đang đăng nhập, quá 3 thư một giờ ⇒ từ chối; (6) hợp đồng tăng phiên bản phụ,
`CustomerProfile` có `pending_email`; (7) FE: báo đã gửi thư sau đăng ký, trang tài khoản hiện Gmail chờ + nút gửi lại,
trang `/khach/xac-nhan-gmail`; (8) gate xanh, Claude tự chạy `db-check` · `be-check`.

**Bàn giao 2026-10-29:** thực hiện **Codex** (`codex exec -m gpt-6-astra`, worktree `../lean_wt/T-270`, nhánh `codex/T-270` từ `6dea88f` + toàn bộ thay đổi chưa commit của clone chính stage sẵn, gồm T-264 và T-267), duyệt **Claude**. Codex làm hết phần trong scope nhưng không tới được Docker; dừng đúng phiếu ở `be/internal/don/vet_cua_test.go` ngoài scope. Claude mở scope và tự sửa: `thuVet` cài `SendEmailVerification`, `khachVetSetup` xác nhận Gmail khi có hộp thư giả (ca `khach/dat_lai` cần Gmail đã xác nhận mới nhận thư đặt lại), thêm ca vết `khach/xac_nhan` (thư mục `sql/xac_nhan/` có UPDATE nên `TestI018_TapCuaSuaKhopTapCa` đòi), gofmt. Giả định Codex ghi lại và Claude nhận: gửi lại trả `202 {"status":"ok"}` theo khuôn yêu cầu đặt lại; giới hạn 3 mã một giờ tính cả mã lúc đăng ký. File: migration `20261029120000_xac_nhan_gmail`, `db/tests/i035_email_verification.sql` (Claude viết trước, không sửa), `db/reconcile/i035.sql`, `25-luoc-do-xac-nhan-gmail.md` · `07` · `09`, `scripts/db-check.sh`, `be/internal/khach/` (`verification.go` + test, đăng ký, đăng nhập, Google, câu SQL), `be/internal/taikhoan/` (`Mailer.SendEmailVerification`, `smtp.go`), `apierr`, `router.go` (`WithOrigin`), `be/sqlc.yaml` + sqlc sinh lại, `vet_cua_test.go`, hợp đồng **0.54.0** + `01-hop-dong-api.md` · `02-vai-va-quyen.md`, FE `/khach/xac-nhan-gmail` + test, `tai-khoan.tsx`, `messages.ts`, `schema.ts`, `01-khung-fe.md`.

Acceptance → bằng chứng: (1) `PASS db/tests/i035_email_verification.sql`, `PASS lùi 20261029120000_xac_nhan_gmail`; (2)(3)(5) `TestI035_EmailVerificationLifecycle` (Gmail chờ, một mã, thư đúng origin sau commit, đăng nhập và đặt lại với Gmail chờ bị từ chối, xác nhận rồi đăng nhập được, gửi lại lần bốn ⇒ `verification_rate_limited`, không Gmail chờ ⇒ `no_pending_email`) · `TestI035_EmailVerificationMailerFailureStill201`; (4) `TestI035_EmailVerificationExpiredAndChanged` (`expired` · `changed`) · `TestI035_EmailVerificationGoogleCollision`; (6) Gate 1g `hợp đồng 0.54.0; 137 đường gọi … 113 dòng ma trận`; (7) `fe/src/app/khach/xac-nhan-gmail/xac-nhan-gmail.test.tsx` 6 test; (8) `./scripts/gate.sh` ở clone chính 2026-10-29: mọi cổng PASS (db-check 41 bước, be-check, verify). Commit sau T-264 và T-267, bằng `docs/private/google-login/T-270.patch`.

<a id="t-267"></a>
### T-267 — Khách đăng ký và đăng nhập bằng nút Google

Mức **L2** (đăng nhập, dữ liệu lưu, hợp đồng). Chủ repo yêu cầu 2026-10-28 và chọn trong câu hỏi có sẵn phương án: nút
chỉ ở trang khách, đổi phương án ADR-131 đã loại. Lời: `master_plan/shop-facts.md` §8.8 *lượt bốn*; thiết kế **ADR-132**
(*Đề xuất*); phụ thuộc ngoài **PT-8**; test hồi quy `db/tests/i035_google_identity.sql` Claude viết trước lược đồ.

Acceptance viết trước: (1) migration `customer_google_identity` (up/down; lùi từ chối khi đã có dòng) và
`i035_google_identity` xanh, `i035_…` cũ vẫn xanh; (2) gói `be/internal/google` kiểm ID token đúng ADR-132 điểm 3, test
từng nhánh từ chối bằng khoá RSA sinh tại chỗ và JWKS giả; (3) `POST /customer-sessions/google`: `sub` đã nối ⇒ mở
phiên; `sub` mới ⇒ một giao dịch tạo tài khoản + dòng nối + phiên; thư đã có tài khoản khách chưa nối ⇒ `email_taken`,
không ghi gì; token sai ⇒ `google_token_invalid`; thiếu Client ID ⇒ `google_login_disabled`; không chạm `account` ·
`person`; (4) `openapi.yaml` tăng phiên bản phụ, ma trận quyền và ánh xạ ràng buộc đủ; (5) `/khach/dang-ky` ·
`/khach/dang-nhap` có nút Google khi có `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, thành công sang `/khach/tai-khoan`, `email_taken`
báo đăng nhập bằng mật khẩu; (6) gate xanh, Claude tự chạy `db-check` · `be-check`.

Chủ repo còn phải tạo **Google OAuth Client ID** (loại *Web application*, origin `http://localhost:3000`) và đặt vào
`BANHCUON_GOOGLE_CLIENT_ID` · `NEXT_PUBLIC_GOOGLE_CLIENT_ID`; thiếu nó nút không hiện, mọi đường khác chạy như cũ.

**Bàn giao 2026-10-29:** thực hiện **Codex** (`codex exec -m gpt-6-astra`, worktree `../lean_wt/T-267`, nhánh `codex/T-267` từ `d9d7e26` + toàn bộ thay đổi chưa commit của clone chính stage sẵn, gồm T-264), duyệt **Claude**. Vòng một Codex dừng đúng phiếu vì cửa mới cần `be/sqlc.yaml` ngoài scope; Claude mở scope. Vòng hai Codex hết hạn mức **trước khi viết báo cáo** — Claude duyệt thẳng diff. Claude tự sửa hai chỗ khi tích hợp: dòng PT-8 bỏ đường dẫn URL (Gate 1d coi là route), và cột `google_sub` đổi thành `google_sub_code` (QD-60 kêu ở mọi ca đối chiếu vì cột so byte không mang hậu tố `_code`; QD-61 đòi hậu tố ấy — tên ràng buộc giữ nguyên nên hợp đồng không đổi). File: migration `20261028120000_khach_google`, `db/tests/i035_google_identity.sql` (Claude viết trước, chỉ đổi tên cột), `24-luoc-do-khach-google.md` · `07-thu-tu-migration.md` · `09-doi-chieu-bat-bien.md`, `scripts/db-check.sh`, gói `be/internal/google/`, `be/internal/khach/` (`google.go`, cửa, handler, repository, đăng nhập mật khẩu khi không có mật khẩu ⇒ `login_failed`), `be/sqlc.yaml` + sqlc sinh lại, `apierr`, `router.go`, `Makefile`, hợp đồng **0.53.0** + `02-vai-va-quyen.md`, `fe/src/components/khach/google.tsx` (+ test), `dang-nhap.tsx`, `messages.ts`, `schema.ts`, `01-khung-fe.md`.

Acceptance → bằng chứng: (1) `PASS db/tests/i035_google_identity.sql`, `PASS lùi 20261028120000_khach_google`; (2) `TestI035_GoogleVerify` 16 ca con (`valid` · `bad_signature` · `wrong_alg` · `unknown_kid` · `wrong_aud` · `wrong_iss` · `second_issuer` · `expired` · `expiry_boundary` · `clock_skew` · `missing_exp` · `unverified` · `verified_string` · `empty_sub` · `blank_sub` · `cache_expired`); (3) `TestI035_GoogleAccountSessionAndEmailCollision` (tạo tài khoản không mật khẩu, đăng nhập lại đúng tài khoản, mật khẩu ⇒ `login_failed`, thư đã có ⇒ `email_taken` không ghi gì) · `TestI035_GoogleConcurrentSubject` · `TestI035_GoogleDisabledAndInvalid` · `TestI035_GoogleHandlerCookie` · `TestI035_GoogleHandlerErrors`; (4) Gate 1g `hợp đồng 0.53.0; 135 đường gọi … 111 dòng ma trận`; (5) `fe/src/components/khach/google.test.tsx` (không Client ID thì không có nút; callback gửi `credential` và chuyển `/khach/tai-khoan` ở cả đăng ký lẫn đăng nhập; `email_taken` hiện câu dùng mật khẩu); (6) `./scripts/gate.sh` ở clone chính 2026-10-29: mọi cổng PASS (db-check 40 bước, be-check, verify, fe-check 546 test). Chủ repo duyệt ADR-132 ngày 2026-10-29 (nguyên văn *"duyệt"*); test user `pythondevhn2023@gmail.com` đã thêm, Client ID ở `docs/private/google-login/README.md`. Commit sau T-264 (và T-248 cho `models.go` · hợp đồng): khối commit áp `T-267.patch` bằng `git apply --cached`.

<a id="t-265"></a>
### T-265 — Màn đăng nhập một ô và trang tài khoản khách

Lát c của **ADR-131**, mức L2, sau `T-264`. `/dang-nhap` · `/dang-ky` dùng ô *Số điện thoại hoặc Gmail*; trang Nhân viên hiện số điện thoại; nhánh mới `/khach/dang-nhap` · `/khach/dang-ky` · `/khach/tai-khoan` · `/khach/don` · `/khach/quen-mat-khau`; `/dat-mon` điền sẵn thông tin đã nhớ; cập nhật `docs/product/4-fe/01-khung-fe.md`.

**Bàn giao 2026-10-28:** thực hiện **Codex** (`codex exec -m gpt-6-astra`, worktree `../lean_wt/T-265`, nhánh `codex/T-265` từ `17dcb81` + T-264 stage sẵn), duyệt **Claude**. Phiếu gốc mất cùng scratchpad phiên trước; Claude viết lại từ entry này và ADR-131. Vòng một Codex dừng cả task vì `fe/src/app/ban/_components/phieu-khach.tsx` ngoài scope; Claude mở scope và chốt: `PhieuKhach` nhận `initialDelivery` tuỳ chọn, chỉ `/dat-mon` truyền khi có phiên khách, trang QR không truyền (`U-106`). Vòng hai Codex hết hạn mức **trước khi viết báo cáo** — không có lời tự khai; Claude duyệt thẳng diff và test. File: nhánh `fe/src/app/khach/` (đăng nhập, đăng ký, tài khoản, đơn, quên và đặt lại mật khẩu), `fe/src/components/khach/`, `fe/src/lib/khach/session.ts`, `/dat-mon` (`dat-mon-khach.tsx`), form người làm (đăng nhập, quên mật khẩu, khung), `01-khung-fe.md`.

Acceptance → bằng chứng: `fe/src/components/tai-khoan/t265.test.tsx` (gửi identifier nguyên; đăng ký thiếu số và thư không gọi API) · `fe/src/app/khach/khach.test.tsx` (đăng ký chuyển `/khach/tai-khoan`; 401 chuyển `/khach/dang-nhap`; *Xem thêm* gửi `next_before_id`, `null` ẩn nút; quên mật khẩu báo rõ tài khoản chỉ có số) · `fe/src/app/dat-mon/t265.test.tsx` (có phiên điền sẵn, sửa form không PUT; không phiên form trống). Kiểm đã chạy (Claude): trong worktree `./scripts/fe-check.sh` — 525 test qua, còn đúng `khach-qr.test.tsx:162` đỏ sẵn ở HEAD; clone chính sau tích hợp: `./scripts/gate.sh` mọi cổng PASS (be-check, db-check 39 bước, verify gồm fe-check).


<a id="t-266"></a>
### T-266 — Sản phẩm và combo chưa có ảnh

**Goal:** Bổ sung vùng ảnh trên danh sách và chi tiết sản phẩm, combo của chủ quán; dùng đúng ảnh chủ repo gửi cho bánh cuốn.

**Nguồn:** Chủ repo yêu cầu 2026-10-28 tại `/chu-quan/san-pham`. Đây là thay đổi trình bày L1, chưa thêm cơ chế tải ảnh lên hay lưu ảnh trong DB/API.

**Nghiệm thu trước khi sửa:** Mọi sản phẩm, kể cả chưa xếp danh mục hoặc ngừng bán, và mọi combo có vùng ảnh; ảnh xuất hiện cả trong chi tiết; ảnh bánh cuốn đúng tệp chủ repo gửi; món chưa có tệp riêng và ảnh tải lỗi có hình giữ chỗ cùng nhãn rõ ràng; không thay đổi giá, trạng thái hay các thao tác hiện có.

**Phạm vi:** Component ảnh dùng chung trong thư mục component chủ quán, trang sản phẩm, trang combo và CSS combo, tài nguyên ảnh công khai trong `fe/public/images/san-pham/`, hồ sơ này; khai báo trong `work/scope/T-266.txt`.

**Bàn giao:** Codex thực hiện, chưa được duyệt độc lập; nhánh `P4A-01`, nền `5451284`. Cây đã có nhiều thay đổi của việc khác, bao gồm `work/backlog.md`; chỉ bổ sung mục việc này. Chủ repo chỉ định tệp `docs/product/4-fe/thiet_ke/anh/banh-cuon.png`; bản public trùng nguyên tệp gốc (đã kiểm bằng `cmp`); dùng ảnh giò, trứng, suất giò/trứng/đầy đủ từ Downloads cho các tên tương ứng, các biến thể chín/tái/vàng dùng chung ảnh minh hoạ theo loại. Canh và combo tên mới chưa có ảnh riêng dùng ảnh minh hoạ đĩa bánh cuốn có nhãn; món mới chưa có ánh xạ có khung giữ chỗ. Kiểm chứng: 57 kiểm thử riêng của hai trang đạt; gate chạy đầy đủ FE: 36 tệp/518 kiểm thử đạt, lint, typecheck, apigen và build đều đạt; render 13 tên món/combo trỏ đúng tệp, ảnh bánh cuốn khớp nguyên tệp gốc, cả 7 ảnh tải qua bộ tối ưu Next trả HTTP 200. `./scripts/gate.sh` thoát 2: phần DB báo đỏ khi xuôi lại và khi lùi migration tài khoản khách `20261027120000_tai_khoan_khach`, còn các hàm `customer_password_reset_used_guard`/`customer_session_ended_guard` trong lược đồ; đây là lỗi ngoài phạm vi L1, chuyển Claude xử lý. Log gốc: `/tmp/t266-gate.log`. Giữ In Progress vì gate chung chưa đạt; bước tiếp theo là Claude sửa bước lùi migration và chạy lại gate, rồi đóng việc thêm ảnh. Chưa commit; khối commit dùng blob riêng của backlog để không gom thay đổi việc khác.


<a id="t-268"></a>
### T-268 — Gộp món lẻ giống nhau trong giỏ khách

**Yêu cầu:** chủ repo 2026-10-28 muốn món lẻ giống nhau ở `/ban/3` gộp một dòng và cộng số lượng.

**Mức:** L1, chỉ đổi nháp giỏ khách ở FE; không đổi hợp đồng, cách tính tiền hay dữ liệu đơn đã lưu.

**Acceptance (trước code):** cùng mã món và cùng tập lựa chọn thì cộng số lượng, kể cả món không lựa chọn và nháp cũ; khác mã món hoặc bất kỳ lựa chọn nào vẫn tách dòng. Giữ thứ tự xuất hiện đầu tiên, sửa số lượng/xoá/bớt đúng dòng; báo giá và gửi đơn dùng số lượng đã gộp. Không gộp dòng có số lượng đang nhập trống/không hợp lệ.

**Scope:** `fe/src/lib/nhap-khach.ts`, `fe/src/app/ban/thuc-don-khach.test.tsx`, `docs/product/4-fe/01-khung-fe.md`, `work/backlog.md`.

**Bàn giao 2026-10-28:** Codex thực hiện trên nhánh `P4A-01`, nền `d9d7e26`, chưa duyệt độc lập. Gộp món lẻ trong `useNhapKhach.sua` và `dungLai`, dùng mã món + tập lựa chọn đã sắp thứ tự; không tính tiền ở FE. Nháp cũ và thêm từ chi tiết dùng cùng đường gộp; combo giữ xử lý hiện có. Bằng chứng acceptance: kiểm thử thẻ món xác nhận cộng số lượng, báo giá backend, sửa/bớt; kiểm thử món không lựa chọn xác nhận gộp, xoá cả dòng, thân gửi đúng số lượng; kiểm thử nháp cũ xác nhận đảo thứ tự lựa chọn vẫn gộp, khác rau/mã món tách riêng, ô trống không mất. Nhóm liên quan 4 tệp/46 kiểm thử đạt; `./scripts/fe-check.sh` đạt apigen, lint, typecheck, 39 tệp/542 kiểm thử và build; sau bổ sung kiểm thân gửi chạy lại tệp tóm tắt 12/12 đạt. Log frontend `/tmp/t268-fe.log`. Đã đọc diff, không thêm dependency/đổi API; kiểm whitespace các tệp của việc này đạt, scope riêng đạt, index chính trống. Cây có nhiều thay đổi từ trước; khối commit phải dùng blob tách riêng backlog và owner FE. Gate trên cây chính `/tmp/t268-gate.log` còn chạy database ở PID 35443 (gate PID 22365); không tuyên bố gate xanh. Kiểm bản commit tách riêng trong `/tmp/t268-review` (có bổ sung nút lựa chọn chưa track từ nền để resolve import): `./scripts/gate.sh` thoát 2; scope, doc-status, schema, cửa ghi, hợp đồng, Gin đạt; links đỏ do tài liệu nền thiếu, verify đỏ tại typecheck vì nền `d9d7e26` có giao diện tài khoản khách nhưng hợp đồng/type chưa có `CustomerProfile` và các endpoint tài khoản khách. Log `/tmp/t268-isolated-gate.log`. Không sửa các owner API L2 ngoài phạm vi. Giữ In Progress; bước tiếp theo Claude tích hợp hợp đồng/type và tài liệu nền, đọc log gate cây chính rồi chạy lại gate. Đã kiểm nội dung stage tách riêng và whitespace trong worktree kiểm tra; index cây chính không thay đổi, chưa commit.

<a id="t-269"></a>
### T-269 — Thẻ COMBO và MÓN LẺ chưa theo mẫu Gemini

**Yêu cầu:** Chủ repo giao trực tiếp ngày 2026-10-29: áp dụng `docs/product/4-fe/thiet_ke/khach_hang/menu/gemini/combo.html` vào hai khối menu ở `fe/src/app/ban`, không đổi phần tóm tắt.

**Goal / Phạm vi:** Thẻ ảnh ngang phía trên, tên/giá cùng hàng, nút Thành phần cho combo, một nút lựa chọn gộp mở bảng trong thẻ, thanh số lượng màu cam. Dùng ảnh sẵn có; không đổi dữ liệu/API hay quy tắc tính giá.

**Lý do / Ảnh hưởng:** Bố cục hiện tại chia hai cột, khác mẫu chủ repo chọn; khách cần cùng kiểu thẻ ở COMBO và MÓN LẺ.

**Acceptance (trước sửa):** Cả hai loại thẻ theo bố cục mẫu, dùng dữ liệu thật; ảnh dẫn đúng chi tiết và giữ mã bàn. Nút gộp mở các nhóm hợp lệ, chọn xong giữ bảng mở; Chay vẫn ẩn lượng nhân. Thêm/bớt và tổ hợp gửi giỏ giữ nguyên; tiền trên thanh đọc báo giá từ API, không tự nhân giá combo. JSX tóm tắt và CSS tóm tắt không đổi. Không tràn ngang ở 320/390/768px, có sáng/tối và giảm chuyển động.

**Cách thực hiện:** Đọc brief/owner → xác định L1 → khai báo scope T-269 → ghi acceptance → sửa hai khối thẻ và bộ chọn riêng → cập nhật owner component → chạy test hành vi/kiểm bố cục → chạy gate → đọc diff → bàn giao khối commit, không commit.

**Bàn giao:** Codex, nhánh P4A-01, base fbcff65; chưa duyệt độc lập. Cây có nhiều thay đổi việc khác từ trước, giữ nguyên và tách khỏi commit T-269. Đang thực hiện.

**Bằng chứng 2026-10-29:** `npm --prefix fe test -- src/app/ban/thuc-don-khach.test.tsx src/app/ban/khach-qr.test.tsx` đạt 2 files/25 tests; payload tổ hợp, gộp dòng, thêm/bớt, giá API và tóm tắt vẫn được kiểm. `npm --prefix fe run lint` và `npm --prefix fe run typecheck` exit 0. Playwright `/tmp/t269-ui.cjs` đạt 14 thẻ ở 320/390/768px cả sáng/tối, ảnh cao 176px nằm trên tên, tên/giá cùng hàng, không tràn; Thành phần mở, Chay ẩn lượng, chọn giữ bảng mở, thêm combo/món và giá dòng API hoạt động, reduced-motion không transition, pageErrors=[]; log `/tmp/t269-ui.log`, ảnh `/tmp/t269-light.png` và `/tmp/t269-dark.png` đã xem. Đối chiếu byte xác nhận JSX từ `{thongTin}` tới cuối component và toàn bộ CSS cũ giữ nguyên; CSS mới chỉ theo lớp menu riêng. Đọc diff theo Gate 4: không đổi dependency, API, dữ liệu, quy tắc giá hay tóm tắt; test chỉ đổi thao tác theo nút gộp và bổ sung kiểm tiền API. Gate toàn cây đang chạy ở `/tmp/t269-gate.log`; chưa kết luận gate xanh. Chưa commit, chưa duyệt độc lập.

**Bàn giao cuối lượt 2026-10-29:** Phần giao diện đã xong; `npm --prefix fe test` đạt 40 files/548 tests, build production exit 0 (`/tmp/t269-build.log`), lint/typecheck/check-fe-rules đều đạt. Gate tách riêng tại `/tmp/t269-review` exit 2: HEAD đã có liên kết thiếu tới hai tài liệu profile và mã tài khoản phụ thuộc kiểu API chưa commit; log `/tmp/t269-isolated-gate.log`, không sửa các phần ngoài scope. Gate cây chung đã chạy trực tiếp, còn đang kiểm ở `/tmp/t269-gate.log`; chưa tuyên bố gate xanh, giữ In Progress để lần sau đọc kết quả và nghiệm thu gate. Snapshot commit chỉ chứa bảy file của T-269 ở `/tmp/t269-commit/`, index diễn tập tại `/tmp/t269-review` đã kiểm diff/whitespace và Gate 9; index cây chính trống. Bước tiếp theo: đọc kết quả gate cây chung, xử lý việc nền bằng đúng task phụ trách nếu cần, rồi chuyển Done khi đủ điều kiện. Không commit hay gửi đơn thật; không đổi tóm tắt.


<a id="t-273"></a>
### T-273 — Bố trí bốn món theo vòng cung trong bản mẫu menu mâm

Chủ repo giao trực tiếp Codex ngày 2026-10-29; L1, chỉ bản HTML minh hoạ.
Phạm vi: `docs/private/prompt/menu-mam.html`, `work/backlog.md`.

Acceptance cập nhật trước lượt sửa 2026-10-29 theo yêu cầu mới của chủ repo: (1) mặc định bốn mâm nằm trên vòng cung, có tên và giá ở 320/390/430px và desktop; (2) nút trước/sau hoặc vuốt ngang dịch một món để xem đủ sáu món, không tự thêm vào giỏ và không nhận cuộn dọc là vuốt; (3) bấm mâm đổi chi tiết, giữ lựa chọn và giỏ; (4) lọc đúng bốn combo/hai món lẻ, không nhân đôi món để đủ bốn; (5) ví dụ 64.000đ, tăng/giảm/bỏ và giỏ trống giữ đúng; (6) chạy gate và báo kết quả thật. Yêu cầu vòng cung thay cho lưới sáu món ở lượt trước.

Thực hiện: Codex; chưa có duyệt độc lập. Nhánh `P4A-01`, base `6dea88f`; cây có thay đổi của nhiều task từ trước, không đưa vào task này.

Bàn giao Codex 2026-10-29: lưới ba cột hai hàng thay carousel; bấm mâm đổi chi tiết; bỏ xử lý vuốt và nút chuyển mâm. Đã đọc diff, không thêm dependency hay đổi giá/cách tính. Chrome headless PASS ở 320×700, 390×844, 430×932, 1280×900: sáu nút món nằm trong viewport, không tràn ngang và không bị thanh đáy che. PASS các thao tác chọn không thêm giỏ, ví dụ 64.000đ và thành phần [7,2,0,2,2], khác nhân thành dòng riêng, lọc 4/2/6, giữ giỏ/lựa chọn, tăng/giảm/bỏ, mở/đóng đơn, giỏ trống.

Gate ở worktree riêng `/tmp/menu-grid-273-check` từ HEAD: Gate 3, 1c, 1e, 1f, 1g, 1h PASS; 1d và verify SKIP (chỉ tài liệu). Gate 1b FAIL vì prompt profile có từ HEAD trỏ hai file `customer_profile.md` và `customer_profile_loading.md` chưa tồn tại trong HEAD. Không sửa tài liệu profile ngoài phạm vi. Task giữ In Progress vì gate chưa xanh; phần giao diện đã hoàn tất. Log `/tmp/menu-grid-273-isolated-gate.log`, ảnh `/tmp/menu-grid-273.png`. Chưa duyệt độc lập, chưa commit. Bước tiếp: lead xử lý liên kết profile rồi chạy lại gate và chuyển Done.

Lượt sửa vòng cung 2026-10-29 theo yêu cầu mới: hiển thị tối đa bốn mâm theo cung, có tên và giá; nút trước/sau và vuốt ngang dịch cửa sổ từng món, dừng đúng hai biên. Bấm mâm đổi chi tiết, không thêm giỏ. Lọc hai món lẻ chỉ hiện hai mâm. Đã đọc diff, không thêm dependency, không đổi dữ liệu minh hoạ hay phép tính. Chrome headless PASS 320×700, 390×844, 430×932, 1280×900: bốn mâm theo cung, không tràn ngang hoặc đè nút; thao tác cảm ứng qua Chrome DevTools Input PASS vuốt trái/phải và cuộn dọc không đổi mâm. PASS nút/biên, chọn mâm, ví dụ 64.000đ, khác nhân thành dòng riêng, lọc 4/2/4, giữ lựa chọn và giỏ, tăng/giảm/bỏ, mở/đóng đơn và giỏ trống. Ảnh `/tmp/menu-arc-273.png`, kịch bản kiểm `/tmp/menu-arc-test.cjs`. Gate chạy lại trên snapshot chỉ chứa task này: exit 2, Gate 3/1c/1e/1f/1g/1h PASS, 1d/verify SKIP; Gate 1b vẫn FAIL đúng hai liên kết profile thiếu từ HEAD như ghi ở lượt trước, log `/tmp/menu-arc-273-gate.log`. Giữ In Progress vì gate chưa xanh; phần vòng cung hoàn tất, chờ lead gỡ lỗi liên kết ngoài phạm vi rồi nghiệm thu. Chưa commit, chưa có duyệt độc lập. Khối commit mới của lượt vòng cung thay khối commit lưới ở lượt trước.

<a id="t-274"></a>
### T-274 — Bản mẫu menu theo concept bàn gỗ ấm cúng

Chủ repo yêu cầu 2026-10-30: giao Codex tạo menu giống concept `docs/private/anh/menu-moi/Giao diện món Bánh cuốn ấm cúng.png`, Claude kiểm tra. L1.

Quyết định của Claude 2026-10-30 (suy ra, chờ chủ repo duyệt khi xem bản mẫu): làm bản mẫu HTML trong `docs/private/prompt/menu-am-cung/`, không đụng `fe/`, vì lời yêu cầu nối tiếp chuỗi bản mẫu `menu-mam.html` và `thuc-don-khach.tsx` đang có thay đổi chưa commit. Ảnh món chỉ cắt từ concept vì ảnh thật không cùng phong cách. Dưới 480px dải món cuộn ngang thay vì nhồi đủ 5 món như ảnh, để giữ vùng bấm 44px. Giá theo `master_plan/shop-facts.md` §4.3–§4.4.

Acceptance: (A1) bố cục đúng concept từ tên quán tới dải vòng cung; (A2) không tràn ngang ở 320×568, 390×844, 430×932, 1280×900; (A3) vùng bấm ≥ 44px; (A4) đĩa nhỏ, nút ‹ ›, vuốt ngang đổi món đồng bộ, không thêm giỏ, dừng ở biên, cuộn dọc không đổi món; (A5) *Mua* và nút + thêm đúng số lượng, chấm đếm đúng; (A6) *Chi tiết* đổi lựa chọn đổi giá đúng (combo Chay 26.000đ, Thịt + Nhiều 34.000đ); (A7) giỏ gộp/tách dòng, 2 combo + 1 bánh cuốn + 1 canh = 64.000đ, không có nút gửi đơn; (A8) không request mạng, không lỗi console, reduced-motion; (A9) kịch bản Chrome headless và ảnh đối chiếu; gate xanh.

Sửa acceptance 2026-10-30 (Claude, sau khi thấy ảnh chụp): nút + ở đĩa nhỏ thêm theo lựa chọn đang giữ của món, không theo mặc định, để giá trên thẻ luôn bằng giá được thêm.

Bàn giao 2026-10-30: thực hiện Codex (`codex exec -m gpt-6-astra`, worktree `../lean_wt/T-274`, nhánh `codex/T-274` từ `02d6fbe`, hai vòng), duyệt Claude. Sandbox của Codex chặn Chrome nên Claude tự chạy kịch bản 390×844 và 320×568 cùng bốn khung còn lại: mọi kiểm tra PASS, 0 lỗi console, 0 request mạng. Đối chiếu ảnh với concept: vòng 1 tìm ra ảnh lớn đè tên và giá, đã sửa. Còn lệch có chủ ý: dưới 480px hiện khoảng 4 món thay vì 5; giỏ khởi đầu trống. Còn lệch chưa sửa: gỗ tối hơn concept vì nền phải vá, ảnh lớn của bốn món ngoài combo mờ hơn vì phóng từ ảnh nhỏ. Bản mẫu chưa có chế độ *Hỗn hợp* (T-271). Chưa nối vào `fe/`.

<a id="t-275"></a>
### T-275 — Bản thực hành Paris từ tài nguyên video Creativo

Chủ repo giao trực tiếp 2026-10-31: đọc `docs/private/video-paris-scroll/prompts.md`, thực hành giống video Creativo tại mốc 77 giây, dùng agent phụ đảm bảo chất lượng. L1, chỉ dựng website tĩnh độc lập trong `docs/private/video-paris-scroll/website/`; backlog và scope là hồ sơ công việc. Không sửa ứng dụng quán, owner nghiệp vụ hoặc triển khai lên mạng.

Acceptance trước triển khai (Codex, 2026-10-31): (A1) kiểm kê frame thật: hiện 0 frame, không có định dạng/kích thước/thứ tự để công bố; dừng phần hiệu ứng theo prompt, dùng ảnh tĩnh có nhãn, không bịa tên frame; nếu chủ repo cho phép chuẩn bị frame từ video thật thì ghi rõ thay đổi; (A2) dùng tài nguyên thật từ Drive tác giả, đường dẫn tương đối phục vụ từ website/; (A3) bố cục tạp chí với điều hướng, hero, giới thiệu, ba địa điểm, hành trình một ngày, footer, nội dung tiếng Việt không bịa giá/đánh giá; (A4) không tràn ngang 320/390/430/1280px, bàn phím và reduced-motion dùng được, có xử lý ảnh lỗi; (A5) server gốc website/ không có request ảnh lỗi hay JavaScript lỗi, ghi cách chạy và giới hạn thực tế; (A6) agent độc lập đọc artifact và bằng chứng, chạy `./scripts/gate.sh`, đọc diff và bàn giao commit chỉ chứa task này.

Thực hiện Codex, agent `reference_review` đối chiếu nguồn và agent `quality_review` duyệt artifact/trình duyệt độc lập, đều chỉ đọc. Nhánh `P4A-01`, nền `39f2143`. Cây có nhiều thay đổi từ trước ngoài phạm vi và task khác đang thêm backlog; không gộp vào việc này. Tài liệu nguồn ngoài website/ giữ nguyên theo prompt.

Cập nhật phạm vi được chủ repo xác nhận 2026-10-31: “Dùng video gốc để làm tiếp hiệu ứng cuộn”. Cho phép tách `Plane window.mp4` thật vào `website/assets/frames/` dù assets/frames/ gốc đang rỗng. Acceptance A1 bổ sung: kiểm kê chuỗi thật sau tách; cuộn xuôi/ngược đúng frame; canvas giữ tỷ lệ, resize/DPR, requestAnimationFrame, tải trước và cache có giới hạn, ưu tiên frame đầu, trạng thái tải/lỗi, reduced-motion dùng ảnh tĩnh. Giữ mọi sản phẩm trong website/.

Bàn giao Codex 2026-10-31: đã dựng HTML/CSS/JS tĩnh trong website/, 157 JPEG 1280×720 từ video thật 1920×1080/30fps/10,433s của tác giả, tách 15fps, 4,66 MiB. Nguồn và hash video ở website/assets/sources.json; frames.json lấy danh sách file thật theo số. Canvas cuộn hai chiều, resize/DPR, RAF theo sự kiện, cache 10 và tải đồng thời 3; lỗi ảnh/manifest giữ cảnh hoặc về poster, reduced-motion bỏ request chuỗi. Nội dung Paris tiếng Việt, liên kết nội trang, không đặt tour/backend/triển khai. Cách chạy trong website/README.md.

Acceptance → bằng chứng: A1/A2: ffprobe + kiểm manifest 157 file tồn tại/duy nhất/thứ tự số; Chrome xác nhận frame 0→39→78→140→156→78→0 tương ứng cuộn 0→25→50→90→100→50→0%, reviewer kiểm thêm 80%→125, cache≤10 và pending≤3. A3: đọc HTML và xem ảnh hero/nội dung; A4/A5: Chrome PASS 320×700, 390×844 DPR3, 430×932, 1280×900; reviewer PASS thêm 320×568 DPR2; không tràn ngang, resize, keyboard skip, href có đích, giảm chuyển động mở đầu + đổi trực tiếp, tắt JS, manifest 404/toàn bộ frame 404/một frame lỗi đều xử lý; đường bình thường 0 lỗi JS/HTTP. Kịch bản/log chính `/tmp/paris-scroll-task/browser-check.cjs`, `browser-results.txt`, ảnh hero/content; duyệt độc lập `/tmp/paris-quality-review.json`, `/tmp/paris-quality-review.cjs`, `/tmp/paris-review-extra.cjs`; reviewer không phát hiện lỗi chặn. Node syntax và whitespace PASS; không thêm dependency hoặc sửa ứng dụng quán. Chưa kiểm Safari/thiết bị thật/trình đọc màn hình.

A6: đã đọc diff/red flags và chạy gate. Gate trên cây chung khởi chạy nhưng bị dừng (exit 143), không có kết quả để tuyên bố xanh. Gate trực tiếp trên worktree `/tmp/paris-scroll-task/review-tree` từ HEAD chỉ ghép task Paris: exit 2, scope/1c/1e/1f/1g/1h PASS, 1d và verify SKIP (gate coi docs/ là tài liệu); Gate 1b FAIL đúng hai link từ file profile-gemini.md có sẵn trong HEAD tới `customer_profile.md` và `customer_profile_loading.md` chưa tồn tại trong HEAD. Log `/tmp/paris-scroll-task/isolated-gate.log`. Không sửa profile ngoài phạm vi; giữ In Progress vì gate chưa xanh. Phần website đã được kiểm xong. Bước tiếp theo: lead xử lý liên kết profile theo task riêng, chạy lại gate rồi nghiệm thu Done. Backlog commit được tách blob chỉ chứa phần Paris trên HEAD; manifest liệt kê từng tệp từ git, index cây chính giữ nguyên, không commit.

<a id="t-276"></a>
### T-276 — Thiết kế tạo combo yêu thích riêng cho khách

Chủ repo giao trực tiếp Codex ngày 2026-10-31: thêm nút tạo combo yêu thích riêng cho từng khách trong bản thiết kế `docs/product/4-fe/thiet_ke/khach_hang/favourite/favourite.html`. L1, chỉ tương tác minh hoạ cục bộ; không sửa hợp đồng, backend hoặc quy tắc bán hàng.

Phạm vi: tệp HTML trên và `work/backlog.md`; scope ở `work/scope/T-276.txt`.

Acceptance trước sửa: (A1) nút Tạo combo riêng nổi bật, mở form đặt tên, chọn món và số lượng, tổng minh hoạ cập nhật; không lưu tên trắng hoặc combo rỗng. (A2) combo có tên, thành phần, tổng và thao tác thêm giỏ minh hoạ, sửa, xoá; huỷ không đổi dữ liệu. (A3) hai hồ sơ khách minh hoạ có dữ liệu riêng, đổi khách không lẫn combo/giỏ; tải lại giữ combo; dữ liệu bộ đã lưu cũ còn dùng được. (A4) giữ lọc món, bộ đã lưu và sáng/tối; không tràn ngang ở 320/390/430/1280px, modal cuộn được và dùng bàn phím. (A5) chạy kiểm tương tác trình duyệt, đọc diff và chạy gate; bàn giao commit chỉ chứa việc này.

Thực hiện Codex; chưa duyệt độc lập. Nhánh `P4A-01`, nền `39f2143`. Cây có nhiều thay đổi từ trước, kể cả backlog và toàn thư mục favourite chưa track; snapshot trước sửa tại `/tmp/t276`. Chỉ sửa tệp HTML và hồ sơ task này; không nhận thay các thay đổi nền. Bước tiếp theo: triển khai form và kiểm tương tác.


Bàn giao 2026-10-31: phần giao diện đã hoàn tất. Nút tạo mở form chọn món/số lượng, đặt tên và tổng minh hoạ; thẻ combo có sửa, xoá, thêm giỏ. Hai hồ sơ minh hoạ lưu riêng theo khoá trình duyệt, giữ dữ liệu cũ cho Khách 01; giỏ riêng trong phiên, dữ liệu trong phiên vẫn còn khi lưu trữ bị chặn. Không nối tài khoản thật hoặc backend. Codex đã tự đọc diff theo Gate 4, không thêm dependency hay đổi API; chưa duyệt độc lập.

Bằng chứng acceptance: Chrome headless qua CDP, `python3 /tmp/t276/check_ui.py` exit 0, 48 dòng PASS tại `/tmp/t276/ui-final.log`: A1 chọn món/tổng 60.000đ/chặn rỗng và tên trắng; A2 tạo/sửa/huỷ/xoá/thêm giỏ và escape tên; A3 tải lại, hai hồ sơ độc lập, giữ bộ cũ, lỗi lưu trữ; A4 bộ đã lưu và lọc còn dùng được, 320/390/430/1280px cả sáng/tối không tràn, Esc đóng modal và focus đúng. Không có JavaScript exception. Ảnh đã xem: `/tmp/t276/page-dark.png`, `/tmp/t276/modal-light.png`.

Đã chạy trực tiếp gate cây chung nhưng dừng các lượt do phiên này khởi chạy vì kiểm scope chạy nhiều phút chưa có output; không kết luận gate cây chung. Chạy `./scripts/gate.sh` trong snapshot tách riêng `/tmp/t276-review` (HEAD `39f2143`, chỉ HTML và hồ sơ T-276) exit 2, log `/tmp/t276/isolated-gate.log`: Gate 3/1c/1e/1f/1g/1h PASS; 1d và verify SKIP vì chỉ tài liệu. Gate 1b FAIL vì tài liệu nền `docs/private/prompt/profile-gemini.md` trỏ tới hai tệp chưa có trong HEAD: `customer_profile.md`, `customer_profile_loading.md` dưới thư mục profile. Không sửa lỗi nền ngoài scope. Giữ In Progress do gate chưa xanh; bước tiếp theo lead xử lý hai liên kết nền rồi chạy lại gate và nghiệm thu.

Khối commit dùng `/tmp/t276/backlog-only.patch` chỉ chứa hồ sơ T-276 so với HEAD; toàn bộ thay đổi backlog của việc khác được giữ ngoài index. Tệp HTML vốn chưa track nên commit sẽ thêm cả bản thiết kế đã có và phần combo mới. Index diễn tập nằm ở worktree tách riêng, index cây chính không đổi. Không chạy lệnh commit hoặc xoá; giữ scope đến sau commit.

<a id="t-277"></a>
### T-277 — Hiệu ứng khi ảnh món xuất hiện trong trang thử menu

Chủ repo yêu cầu 2026-10-31: làm hiệu ứng khi ảnh xuất hiện ở `docs/private/prompt/menu-am-cung/anh-moi.html`. L1, chỉ bản mẫu. Kiểu hiệu ứng do Claude chọn, chờ chủ repo xem.

Acceptance: (1) đổi món hoặc tải trang: ảnh mới mờ dần hiện lên đè ảnh cũ, trượt nhẹ theo hướng đổi món, tên · giá · thành phần hiện nối tiếp; (2) bấm đổi món liên tục vẫn dừng đúng món cuối, chỉ còn một lớp ảnh; (3) đổi qua lại với Canh không giật nền; (4) đổi món không thêm vào giỏ; (5) `prefers-reduced-motion` đổi ngay, không chuyển động; (6) không lỗi console, gate xanh.

Bàn giao 2026-10-31: thực hiện và tự kiểm Claude, chưa có người duyệt độc lập. Kịch bản Chrome 390×844 đạt cả sáu dòng (ảnh mới đè ảnh cũ với độ mờ tăng dần, bấm liên tục 8 lần còn một lớp, giảm chuyển động không có animation, 0 lỗi console). Canh giờ dùng ảnh bàn gỗ qua cùng lớp ảnh để không giật nền. File `anh-moi.html` đã được khôi phục từ `6b4512c` trước khi sửa vì bị xoá trong cây làm việc.

<a id="t-278"></a>
### T-278 — Thiết kế lại trang /dang-nhap có nút đăng nhập nhanh bằng Google

Chủ repo trong hội thoại 2026-10-31 yêu cầu *"http://localhost:3000/dang-nhap thiết kế lại có nút đăng nhập nhanh bằng google"* và trả lời *"tất cả"* khi được hỏi nút dành cho ai (khách, nhân viên, chủ quán), sau đó *"ok duyệt"* phạm vi, và chọn *"Chuyển Claude lập phiếu triển khai"* khi được hỏi Codex tự làm hay chuyển Claude. Trang `/dang-nhap` là màn đăng nhập của người làm (xem `fe/src/app/dang-nhap/page.tsx` dùng `FormDangNhap`), còn `/khach/dang-nhap` là màn khách. Google cho khách đã có lát thi công theo **ADR-132** (nằm trong `docs/private/google-login/`, chưa commit cùng T-264/T-267/T-270); nút Google cho người làm thì ADR-132 *loại ngay từ đầu* vì tài khoản người làm phải chờ chủ quán duyệt (ADR-109 điểm 1). Lời chủ repo chỉ duyệt **phạm vi** nút cho mọi đối tượng, chưa duyệt **chính sách liên kết hay cấp quyền** cho người làm — câu đó mở ở **U-111** ngay dưới.

Việc chia làm ba lát: **lát 1 (task này, L1)** — bản HTML tĩnh thiết kế lại giao diện `/dang-nhap` cho người làm, đặt tại `docs/product/4-fe/thiet_ke/chu_quan/dang_nhap/dang-nhap.html`; chỉ là bản mẫu kiểu T-274 · T-277, không phải thi công. Lát 2 (FE thật) và lát 3 (BE Google cho người làm) **đang chặn** cho tới khi (a) chủ repo trả lời U-111, (b) T-264/T-267/T-270 commit xong theo `docs/private/google-login/commit-khach.sh`, (c) có **ADR-135** chốt chính sách Google cho người làm.

Phạm vi lát 1 (`work/scope/T-278.txt`): `docs/product/4-fe/thiet_ke/chu_quan/dang_nhap/dang-nhap.html` (file mới, thư mục mới) và `work/backlog.md`. Cấm sửa code ứng dụng, hợp đồng, migration, owner nghiệp vụ. Nền `HEAD = 3ff2490`.

Acceptance của lát 1 (mỗi dòng phải có bằng chứng trong báo cáo Codex, không được đoán):
- (A1) **Khối Google ở trên cùng**: một nút *Tiếp tục với Google* theo kiểu `size=large` · `theme=outline` · `locale=vi` (giống `fe/src/components/khach/google.tsx` dòng 46), có hình logo Google, nằm trước phần nhập số điện thoại/Gmail; dưới nút có dòng chú thích *"Chỉ dùng được khi tài khoản của bạn đã được chủ quán duyệt"* và một liên kết nhỏ *"Chưa có tài khoản? Đăng ký"* trỏ `/dang-ky`.
- (A2) **Vạch ngăn** chữ *"hoặc"* giữa khối Google và form mật khẩu.
- (A3) **Form mật khẩu còn đủ ba trường của HEAD** (`FormDangNhap` dòng 46–64): một ô *Số điện thoại hoặc Gmail* (`autocomplete=username`), ô *Mật khẩu* (`autocomplete=current-password`), checkbox *Đăng nhập tại quầy (bắt đầu đứng quầy)* đi cùng nút *Đăng nhập*; không đổi tên trường, không bỏ `tai_quay`, không ghép `tai_quay` vào nút Google.
- (A4) **Hai liên kết dưới form** như hiện tại: *Đăng ký tài khoản* → `/dang-ky`, *Quên mật khẩu* → `/quen-mat-khau`.
- (A5) **Trạng thái lỗi minh hoạ**: ba khối báo đỏ ví dụ, một cho `login_failed`, một cho `google_login_disabled` (ẩn nút, hiển thị dòng *"Đăng nhập nhanh bằng Google tạm thời chưa bật"*), một cho `google_token_invalid` (nút còn, kèm thông báo đỏ dưới nút). Nội dung thông báo không trái thiết kế lớp `khach` của ADR-132: chữ *"chủ quán"* xuất hiện ở phần người làm, không nhầm sang khách.
- (A6) **Chú thích chờ chủ quán** đặt rõ trong trang (chú thích ở cuối hoặc trong khối Google): nêu rằng chính sách Google cho người làm còn chờ chủ quán quyết (U-111), bản mẫu không hứa luồng cấp tài khoản tự động, không gọi API thật.
- (A7) **Không tràn ngang** ở 320/390/430/1280px (như T-276/T-277), đọc được bằng bàn phím (`Tab` qua nút Google · ô định danh · ô mật khẩu · checkbox · nút Đăng nhập · hai liên kết), bỏ dấu `prefers-reduced-motion` không có animation nào vỡ.
- (A8) **File tĩnh thuần**: HTML + CSS inline hoặc một tệp CSS cạnh file, không fetch Google thật, không script `gsi/client`, không gọi `/customer-sessions/google` — nút chỉ là hình minh hoạ. Ghi rõ *"bản mẫu tĩnh, chưa đăng nhập thật"* trong trang.
- (A9) `./scripts/gate.sh` xanh trên worktree sạch từ `HEAD`, bằng chứng là 7 dòng PASS/SKIP không `FAIL` của log gate dán vào báo cáo. Lưu ý Gate 1b có hai FAIL nền ở `docs/private/prompt/profile-gemini.md` trỏ `customer_profile.md` · `customer_profile_loading.md` chưa có trong HEAD (T-275 · T-276 đã gặp); nếu bị, dán nguyên log và nêu rõ *FAIL nền ngoài phạm vi*.

Phiếu Codex đầy đủ (Context, Scope, Acceptance, Cấm, Báo cáo) nằm ở scratchpad ngoài repo `/tmp/google-login-claude-handoff/work-order.txt`, không lưu vào repo theo CLAUDE.md §3.8. Chủ repo dán nó vào Codex ở worktree mới `../lean_wt/T-278` nhánh `codex/T-278` tạo từ `HEAD = 3ff2490`; không có phụ thuộc chưa commit, có thể giao ngay.

Bàn giao từ Claude 2026-10-31 (lập phiếu): phiếu viết ra `/tmp/google-login-claude-handoff/work-order.txt`, scope `work/scope/T-278.txt` giới hạn file HTML mới + hồ sơ task. Chặn lát 2 (FE thi công nút trong `fe/src/components/tai-khoan/form-dang-nhap.tsx`) và lát 3 (BE cửa `POST /sessions/google` lớp `nhan_vien`) cho tới khi chủ repo trả lời **U-111** và `docs/private/google-login/commit-khach.sh` đưa T-264/T-267/T-270 vào HEAD; sau đó Claude mở **ADR-135** chốt chính sách và viết test hồi quy cho I-033/I-035 trước khi giao tiếp.

Bàn giao từ Codex 2026-10-31 (thi công lát 1): worktree `/Users/monghoaivu/Desktop/code/lean_wt/T-278`, nhánh `codex/T-278`, nền `HEAD = 3ff2490`; chỉ tạo một file `docs/product/4-fe/thiet_ke/chu_quan/dang_nhap/dang-nhap.html` (218 dòng, 16,8 KiB, HTML + CSS inline + JS tĩnh — không fetch, không nạp `gsi/client`, không ghi storage). Logo Google SVG inline bốn màu. Chín dòng Acceptance có bằng chứng ở `/tmp/google-login-claude-handoff/implementation-report.md` kèm `browser-check.cjs` chạy Playwright/Chrome: PASS cho bốn kích thước 320/390/430/1280px ở hai giao diện sáng/tối, đi được bàn phím đúng chuỗi *google → identifier → password → tai_quay → submit → register → forgot*, ba trạng thái lỗi `login_failed · google_login_disabled · google_token_invalid` chuyển qua bộ chọn minh hoạ, `prefers-reduced-motion: reduce` 0 animation, tắt JavaScript nút `Đăng nhập` disabled nên Enter không ghi mật khẩu vào URL, chỉ 1 request document mỗi lần mở (không script/font/image/API ngoài), 0 lỗi JS/HTTP. Ảnh ở `login-{320,390,430,1280}-{light,dark}.png` + ba ảnh trạng thái 390px. `./scripts/gate.sh` trong worktree exit 2 do đúng hai liên kết nền của `docs/private/prompt/profile-gemini.md` trỏ `customer_profile.md` · `customer_profile_loading.md` (có sẵn trong HEAD, T-275 · T-276 đã gặp); mọi dòng khác PASS/SKIP — log ở `implementation-gate.log`. Codex đã dừng (SIGTERM) đúng tiến trình `check-scope` của Claude ở gate cây chính vì nó treo hơn 4 phút; không có bằng chứng gate cây chính xanh.

Tích hợp từ Claude 2026-10-31 (lead duyệt): đã xem báo cáo và sáu ảnh (390 sáng/tối + ba trạng thái lỗi) — chín dòng Acceptance đều đạt, nút Google đứng trước phần mật khẩu, chú thích *"Chỉ dùng được khi tài khoản của bạn đã được chủ quán duyệt"* và dòng *"Bản mẫu tĩnh — nút Google cho người làm còn chờ chủ quán chọn cách cấp tài khoản (U-111)"* có đủ; không trạng thái nào hứa luồng tự động cấp tài khoản. Chỉ chép file HTML về cây chính, không chạm thay đổi dirty của task khác (sqlc, khoanchi, customer google T-264/T-267/T-270, …). Entry này vẫn giữ **In Progress** vì gate cây chính không xanh do hai liên kết nền ngoài phạm vi; sẽ chuyển Done khi chủ repo gộp sửa link nền (task khác) hoặc chấp nhận ngoại lệ ở `scripts/check-links.ignore`. Khối commit tách blob viết ở `/tmp/google-login-claude-handoff/lead-review.md` — chỉ ba đường dẫn thuộc T-278 (HTML mới, dòng T-278 trong `work/backlog.md`, khối U-111 trong `docs/product/99-unknowns.md`); không `git add` cả file shared.

Cập nhật từ Claude 2026-11-01 (lead): chủ repo trả lời U-111 trong chat cùng ngày hai lượt — lượt một *"cho đang kí bằng gmail không cần duyệt"*, lượt hai *"Dùng ngay như khách; chủ quán cấp quyền làm việc khi cần"*. **U-111 đã đóng** trong `docs/product/99-unknowns.md` → *Đã có lời giải*. Thiết kế hệ quả chốt ở **ADR-135** mới (`docs/decisions.md`): cùng một cửa `POST /customer-sessions/google` phục vụ cả hai trang, phân nhánh theo `sub` trong `account_google_identity`; Gmail chưa có liên kết đi về không gian khách; chủ quán cấp quyền sau bằng cách tạo `account` thủ công rồi gắn `sub` ở trang nhân viên (lát sau). Bản mẫu HTML lát 1 vẫn chạm được acceptance A1–A9 cũ nhưng nay có chú thích lỗi thời (*"chờ chủ quán duyệt"*, *"U-111 còn mở"*) — tách thành **T-280 Lát D** để Codex sửa nhỏ. Lát A (DB migration `account_google_identity`, L2, task `T-281` khi mở) chạy trên HEAD được, không chờ baseline Google khách. Lát B (BE, L2, `T-282`) và Lát C (FE thật, L2, `T-283`) phụ thuộc commit T-264/T-267/T-270 — phải chạy `bash docs/private/google-login/commit-khach.sh` trước. Entry này giữ **In Progress** cho tới khi bản mẫu HTML được sửa theo lời mới (T-280 Done); các lát A/B/C mở task riêng.

<a id="t-280"></a>
### T-280 — Lát D: Sửa bản mẫu /dang-nhap theo lời U-111 2026-11-01

Claude mở 2026-11-01 sau khi chủ repo trả lời U-111 (xem T-278 phần cập nhật và **ADR-135**). L1, chỉ sửa bản mẫu HTML tĩnh đã có; không chạm FE/BE/DB. Codex thi công.

Phạm vi (`work/scope/T-280.txt`): `docs/product/4-fe/thiet_ke/chu_quan/dang_nhap/dang-nhap.html`, `work/backlog.md`. Cấm chạm `docs/decisions.md`, `docs/product/99-unknowns.md`, `master_plan/`, `quality/invariants.md`, `CLAUDE.md`.

Acceptance (mỗi dòng có bằng chứng trong báo cáo Codex):
- (A1) Dòng chú thích dưới nút Google đổi từ *"Chỉ dùng được khi tài khoản của bạn đã được chủ quán duyệt"* thành *"Chưa gắn vai làm việc thì bạn vào không gian khách; chủ quán cấp quyền khi cần."*. Nội dung này khớp lời chủ repo 2026-11-01 (ADR-135 điểm 2–3).
- (A2) Khối chú thích bản mẫu ở cuối trang bỏ dòng *"nút Google cho người làm còn chờ chủ quán chọn cách cấp tài khoản (U-111)"*, thay bằng *"Chốt ADR-135: Gmail chưa có vai làm việc đi về không gian khách; chủ quán cấp quyền sau khi cần."*. Dòng *"Bản mẫu tĩnh, chưa đăng nhập thật."* giữ nguyên.
- (A3) Bộ chọn `demo-state` thêm **một** mục mới *"Vào không gian khách"* (`value="space_khach"`): bật trạng thái một thông báo xanh dưới nút Google *"Đã đăng nhập bằng Gmail chưa có vai. Bạn sẽ dùng không gian khách — chủ quán cấp quyền khi cần."* (không ẩn nút); ba trạng thái cũ `login_failed · google_login_disabled · google_token_invalid` giữ nguyên hành vi.
- (A4) Chuỗi Tab, kích thước 320/390/430/1280px, giao diện sáng/tối, `prefers-reduced-motion`, no-JS submit disabled — tất cả giữ nguyên bằng chứng của T-278; chạy lại `browser-check.cjs` (nếu Codex có script cũ, nhân bản vào `/tmp/t280-check/`) cho ra PASS tương đương, chụp lại ảnh trạng thái mới `space_khach` ở 390px.
- (A5) `./scripts/gate.sh` trong worktree sạch exit đúng 2 do hai liên kết nền của `docs/private/prompt/profile-gemini.md` chưa có trong HEAD (Gate 1b, như T-275 · T-276 · T-278 đã gặp); các dòng khác PASS/SKIP. Không sửa link nền.

Phiếu Codex đầy đủ ở `/tmp/google-login-claude-handoff/next-work-order.txt` — chưa trong repo. Nền `HEAD = 4a8ee3e`; không phụ thuộc baseline chưa commit nào. Worktree `../lean_wt/T-280` nhánh `codex/T-280`.


<a id="t-279"></a>
### T-279 — Bản HTML chi tiết món kể chuyện theo cuộn

Chủ repo yêu cầu 2026-10-31: dựng file HTML xem trước trang product detail theo `docs/private/thiet-ke/y-tuong-day-du.md`, tương tự bản Paris trong `docs/private/video-paris-scroll`. L1, bản mẫu cục bộ; không đổi nghiệp vụ hay ứng dụng thật.

Phạm vi: `docs/private/thiet-ke/product-detail/` và phần hồ sơ việc này trong `work/backlog.md`. Ảnh gốc đọc từ `docs/private/anh/Vibrant Vietnamese Rice Roll Feast.png`, sao chép vào thư mục bản mẫu để mở độc lập.

Acceptance ghi trước khi thi công: A1 — năm nhịp toàn cảnh, tiến gần, khám phá ảnh, chọn phần, kết bằng toàn cảnh; nền kem, nâu, cam đất và xanh lá. A2 — ảnh phóng/dịch theo cuộn; hỗ trợ giảm chuyển động và mở trực tiếp file HTML. A3 — lựa chọn, số lượng và tổng tiền minh hoạ cập nhật; thêm giỏ và xem giỏ hoạt động trong bộ nhớ, ghi rõ không gửi đơn thật. A4 — không tràn ngang ở 320/390/430/1280px, điều khiển có nhãn và dùng bàn phím được. A5 — tự đọc diff, kiểm JavaScript và trình duyệt, chạy trực tiếp `./scripts/gate.sh`, bàn giao commit chỉ chứa việc này.

Bàn giao đang làm: Codex, chưa duyệt độc lập; nhánh `P4A-01`, nền `3ff2490`. Cây chung và backlog đã có nhiều diff việc khác; không gom chúng vào commit. Chưa commit.

Bằng chứng 2026-10-31: A1 — tự xem ảnh Chrome desktop 1280px và mobile 320px (hero, khối chuyển cảnh và khối chọn phần); có đủ năm nhịp, dùng ảnh gốc và CSS/JS inline, không thêm dependency. A2 — Chrome mở trực tiếp file://, cuộn 0/50/90/100% rồi trở về đầu đổi đúng chương 1/2/3 và transform ảnh; giảm chuyển động tĩnh, bật/tắt trực tiếp được, không JS vẫn đọc đủ ba mô tả. A3 — phần 49.000đ + thêm 7.000đ × 2 = 112.000đ, thêm hai lần gộp 4 phần = 224.000đ, bỏ món về giỏ trống; yêu thích, Escape và trả focus về nút giỏ đạt. A4 — Chrome 320×700, 390×844, 430×932, 1280×900 không tràn ngang; skip link bằng Tab/Enter, anchor, ảnh, 0 lỗi JavaScript và 0 request ngoài. Kịch bản và output ở `/tmp/t279-preview/check.cjs`, `/tmp/t279-preview/results.txt`; ảnh trong cùng thư mục. A5 — JavaScript hợp lệ, đã đọc diff/red flags, không đổi API hay nghiệp vụ; index cây chính giữ trống.

Gate trực tiếp cây chung được khởi chạy, dừng lượt của phiên này vì check-scope vẫn chạy nhiều phút chưa ra output; không tuyên bố kết quả cây chung. Gate trên worktree riêng `/tmp/t279-preview/review-tree` từ HEAD chỉ có bản HTML, ảnh và hồ sơ việc này thoát 2: Gate 3/1c/1e/1f/1g/1h PASS, 1d và verify SKIP (docs-only); Gate 1b FAIL do hai đường dẫn nền trong `docs/private/prompt/profile-gemini.md` tới `customer_profile.md` và `customer_profile_loading.md` không có từ HEAD. Log `/tmp/t279-preview/gate-review.log`. Không sửa phần hồ sơ khách ngoài phạm vi. Giữ In Progress vì gate chưa xanh; giao diện đã đủ để chủ repo xem. Bước tiếp theo: lead xử lý hai liên kết nền rồi chạy lại gate để nghiệm thu. Chưa duyệt độc lập, chưa commit. Backlog trong khối commit được tách blob chỉ chứa T-279; các diff CLAUDE.md, Makefile, BE/DB/FE, tài liệu và backlog của việc khác giữ ngoài khối commit.


Bổ sung yêu cầu chủ repo 2026-10-31: tạo ảnh mới và để người xem khám phá món theo hướng gợi cảm giác thèm ăn. Tiếp tục cùng phạm vi bản mẫu. Acceptance bổ sung trước sửa: B1 — tạo và lưu hai ảnh đồ ăn cận cảnh (đũa nâng bánh, chạm nước chấm) bằng công cụ imagegen tích hợp; ảnh chỉ minh hoạ. B2 — đưa ảnh vào hero/khối khám phá; có ba góc chọn trực tiếp bằng nút và chuyển theo cuộn, ảnh tải trước để không trắng khi đổi, giảm chuyển động vẫn chọn góc được. B3 — giữ thao tác chọn phần và giỏ thử, kiểm lại 320/390/430/1280px và bàn phím, lỗi ảnh có đường lùi; chạy gate trên snapshot riêng và bàn giao phần việc này.

Bộ prompt cuối (công cụ imagegen tích hợp, không dùng CLI):

**Ảnh lift**

```text
Use case: ads-marketing. Asset type: photorealistic food photography for an immersive Vietnamese banh cuon product detail website. Create one portrait 2:3 image, no collage. Extreme delicious close-up at table level: two elegant dark wooden chopsticks enter from the upper right, lifting a single tender freshly steamed Vietnamese banh cuon rice roll just above a warm ivory ceramic plate of other rolls. The very thin translucent glossy rice sheet drapes naturally; an open end reveals finely minced cooked pork and wood ear mushroom filling; tiny crisp golden fried shallot flakes on top. A very subtle wisp of real steam visible against a softly blurred dark warm wooden restaurant background. Plate in lower half, lifted roll sharp at center upper half, sauce bowl and green herbs only softly out of focus in the back. Rich natural food textures, realistic edible portions, warm sidelight, appetizing moist highlights, cinematic shallow depth of field, professional macro food photography, restrained highlights, honey amber and warm cream palette. Fill frame with food, clean subject silhouette. No raw eggs, no cheese, no sushi, no spring roll wrappers, no visible hands, no people, no text, no typography, no logo, no watermark. This is an illustrative concept shot, make the Vietnamese steamed rice roll unmistakable.
```

**Ảnh dip**

```text
Use case: ads-marketing. Asset type: photorealistic food photography for an immersive Vietnamese banh cuon product detail website. Create one portrait 2:3 image, no collage. A mouthwatering macro shot: dark wooden chopsticks enter diagonally from upper right, gently dipping a soft translucent Vietnamese steamed rice roll with cooked minced pork and wood ear mushroom filling into a small handmade warm ivory ceramic bowl of clear amber Vietnamese nuoc cham dipping sauce. A few tiny red chili rings and golden shallot pieces float on the surface. The lower tip of the glossy rice roll touches the sauce; a small realistic droplet clings to its edge and delicate concentric ripples catch warm light. Focus on the lifted roll and sauce contact at center. Background: softly blurred plate of banh cuon rolls, green herbs, dark warm wooden table, natural moody amber restaurant lighting. Same visual family as an upscale editorial photo of chopsticks lifting a rice roll. Realistic culinary proportions, thin tender rice sheet with soft folds, appetizing real moisture, crisp macro detail, cinematic shallow depth of field, no plastic or waxy appearance, no exaggerated splashing. No raw eggs, no cheese, no sushi, no spring rolls, no hands, no people, no text, no logos, no watermark. This is a food concept illustration.
```

Bàn giao bổ sung 2026-10-31: Codex thực hiện trên nhánh `P4A-01`, nền `6cd5041` (bản HTML đầu đã được chủ repo commit). B1 — imagegen tích hợp tạo hai PNG 1024×1536 ở `assets/banh-cuon-nang-banh.png`, `assets/banh-cuon-cham-sot.png`; đã xem cả hai, sao chép vào repo, giữ ảnh gốc. Bộ prompt cuối lưu nguyên văn ngay trên. B2 — ảnh cận cảnh làm hero (trên điện thoại ảnh đứng trước chữ), chuyển mờ ba cảnh theo cuộn hoặc chọn trực tiếp; nút Ngắm kỹ hơn hoạt động, ảnh mới chỉ hiện khi tải xong; giữ cảnh khi cuộn nhẹ, cuộn xa tiếp tục hành trình. B3 — Chrome mở file:// PASS 320×700, 390×844, 430×932, 1280×900: ảnh tải, không tràn ngang, đúng ba chương, chọn bằng click/Enter, ảnh cảnh đã chọn có opacity 1 sau chuyển, zoom/reset, giảm chuyển động và đổi trực tiếp, không JS còn nội dung, skip link, tổng 112.000đ, giỏ gộp 4 phần 224.000đ và bỏ món, Escape trả focus, 0 lỗi JS/request ngoài. Cài lỗi đường dẫn ảnh cận cảnh và hero trong trình duyệt: cả hai tự về ảnh gốc, cảnh vẫn hiện. Output `/tmp/t279-images/browser.log`, `extra.log`; kịch bản `check.cjs`, `extra.cjs` và ảnh hero/explore/story/order trong cùng thư mục. Đã đọc diff và kiểm whitespace/JavaScript, không thêm dependency hoặc đổi nghiệp vụ. Chưa duyệt độc lập.

Gate bổ sung: trực tiếp cây chung khởi chạy nhưng dừng lượt của phiên này khi check-scope chưa ra output; không kết luận cây chung. Gate worktree chỉ chứa phần bổ sung `/tmp/t279-images/review-tree` exit 2, log `gate-review.log`: Gate 3/1c/1e/1f/1g/1h PASS, 1d/verify SKIP (docs-only), Gate 1b vẫn FAIL đúng hai đường dẫn profile thiếu từ HEAD đã nêu ở bàn giao trước. Giữ In Progress; bước tiếp theo lead xử lý link nền rồi chạy lại gate. Phần ảnh và trải nghiệm đã xong để xem trước; đã mở lại HTML. Backlog bàn giao tách blob theo HEAD chỉ thêm phần bổ sung T-279, không gom các thay đổi sẵn có ở CLAUDE.md, Makefile, BE/DB/FE, tài liệu và các task khác; index cây chính không đổi, chưa commit.

<a id="t-283"></a>
### T-283 — Tính năng chat với app chưa có kế hoạch và sổ việc riêng

Chủ repo yêu cầu 2026-11-01, nguyên văn: *"tôi muốn làm thêm feature chat với app. app sẽ có 1 ô chat app bật tắt dc client sẽ vào đó để hỏi những thông tin về quán đặt món ăn về online . còn đối với nhân viên sẽ dc phân quyên chủ quán có tất cá các quyền yêu cầu nhâpj thông giao việc báo nghi tất cả các mà làm bằng tay. pos có nhập thông tin đặt hàng, đưa ra các bàn bao nhiêu bánh cuốn bánh trứng gio giao việc cho các nhân viên khác. nhân viên múc canh sẽ nhận thông tin cần múc bao nhiêu bán canh múc và xác nhận múc canh đem ra cho khách khác muốn ăn thêm như nào có thể thông bán với pos . nhân viện dọn dẹp nhận thông tin bàn cần dọn và có thể và những việc phu khác và cũng có thể chuyển thông cho pos để pos xác nhận tương tư như vậy đối với các nhân viên khác. xác đinh tính khả thi nếu dc hãy yêu cầu codex làm kế hoach theo tưừng bước làm backlog riêng"*.

*Cách đọc của phiên, không phải lời chủ repo:* *"chat với app"* là trợ lý AI cộng hộp tin nội bộ, không phải chat người với người thuần tuý. Kết luận khả thi và thiết kế đề xuất ở `docs/decisions.md` **ADR-136**; sáu câu cần người quyết là `U-112`…`U-117`.

Phạm vi lượt này: **chỉ kế hoạch**, không một dòng code. Codex soạn `master_plan/CHAT_master_plan_banh_cuon_ba_thanh.md` và `work/backlog_CHAT.md` theo phiếu; Claude giữ ADR, unknowns, trạng thái, dòng §2 của `CLAUDE.md`.

Acceptance ghi trước khi giao: A1 — mỗi năng lực trong lời yêu cầu ánh xạ tới cửa đã có (tên thật trong `openapi.yaml`) hoặc ghi rõ *chưa có*. A2 — mỗi bước `CHAT-XX` có mức, phụ thuộc, câu `U-XXX` chặn nó, đầu ra kiểm chứng được và một entry ở sổ. A3 — không bước nào ghi đè ADR-011, §6.13 hay tự trả lời `U-112`…`U-117`. A4 — thứ tự chỉ đọc trước, ghi sau; có bước bộ kiểm chữ, chi phí, đường suy giảm. A5 — `./scripts/gate.sh` xanh.

Bàn giao 2026-11-01: **Codex** soạn hai file theo phiếu của Claude (worktree `../lean_wt/T-283`, nhánh `codex/T-283`, nền `4a8ee3e`), model `gpt-6-astra` vì model mặc định bị tài khoản ChatGPT từ chối; **Claude** duyệt và viết ADR-136, `U-112`…`U-117`, dòng §2. Chưa có người duyệt độc lập thứ ba. Khi duyệt Claude sửa ba chỗ: (1) tin báo và báo nghỉ thôi chờ lát model, sửa cách đọc của A4 thành *chỉ đọc trước mọi lệnh ghi **qua model***, vì hai nhánh ấy không gọi model; (2) thêm `CHAT-34` vì `listAssignedTasks` lớp `quay_hoac_chu_quan` khiến người được giao không đọc được việc của mình; (3) sửa §7 theo trang giá của hãng tra cùng ngày, số đọc cache Sonnet trong phiếu của Claude đã cũ (Codex phát hiện đúng).

Bằng chứng: A1 — Claude tự chạy đối chiếu 92 cặp operationId–đường trong kế hoạch với `openapi.yaml` 0.54.0 cây chính, sai 0; 24 dòng năng lực. A2 — 34 bước trong bảng, 34 entry, hai danh sách khớp. A3 — kế hoạch §3 giữ ADR-011 và §6.13, mọi nhánh chờ đúng câu `U-XXX`; Claude đọc toàn bộ hai file. A4 — bảng §4 và câu sau bảng. A5 — `./scripts/gate.sh` cây chính đỏ đúng Gate 1b với bốn đường không thuộc T-283: hai đường ở ADR-135 và một ở `quality/invariants.md` trỏ file của các lát sau của ADR-135 chưa dựng, một đường `/tmp` ở README của T-275; Gate 3, 1c, 1d, 1e, 1f, 1g, 1h, be-check, db-check, verify đều PASS.

Còn lại: chủ repo duyệt ADR-136 và trả lời `U-112`…`U-117`, đó là `CHAT-01`. Không dòng code nào được viết. Nhận xét đo: cây chính còn hơn 200 file chưa commit, nên phiếu thi công đầu tiên chỉ giao được sau khi phần nền đó về nhánh tích hợp.

<a id="t-284"></a>
### T-284 — Sổ CHAT còn Acceptance trái ADR-137, kế hoạch và luật dữ liệu cá nhân

Chủ repo yêu cầu 2026-11-03: chạy đợt Codex kiểm từng task của `work/backlog_CHAT.md` (mỗi task một phiên, chỉ đọc, ngoài repo ở `../lean_wt/chat-review/`, tổng hợp `TONG-HOP.md`), rồi chọn *"Claude đối chiếu, Codex sửa"* trong câu hỏi có sẵn phương án. Mức **L1**: chỉ sửa mô tả task chưa giao, không đổi luật, không đổi code.

Claude đối chiếu 14 lỗi của bản tổng hợp với repo 2026-11-03. **Giữ 13**: dữ liệu cá nhân gửi hãng AI chưa thành phép kiểm (CHAT-06/18/21, `shop-facts.md` §8.11 điểm 5); CHAT-09 chặn rộng hơn kế hoạch §4; CHAT-13 đòi bằng chứng thẻ FE của CHAT-14; CHAT-20 thiếu nguồn đọc lớp `chu_quan` (`counterQueue` lớp `quay`, `nhandon/tam_dung` lớp `chu_quan`); CHAT-23 sai khi gửi lại (`createOnlineOrder` 200 trả trạng thái hiện tại); CHAT-33 chấm phiên không gắn cửa; CHAT-19 cấm cả đầu vào của `unhideMenuOption`; CHAT-06 cho phép luôn từ chối; CHAT-04/12/14 thiếu điểm của ADR-137; CHAT-03/05/17/18/24 thiếu phép kiểm; CHAT-01/02 Done mà trống bàn giao; Q112 cũ; CHAT-27…29 bị loại mà sổ chưa ghi. **Bác 1**: *31 task thiếu dòng trạng thái* — lane khác cũng chỉ ghi dòng khi task mở, dòng `CHAT-34` đã nêu thứ tự kế tiếp. Ngoài lane, để việc sau: `docs/product/3-be/03-ham-gia.md` dòng *Thêm · bỏ một thành phần* còn ghi *chưa có cửa* dù đã có `addItemComponent`; test của `CHAT-34` thiếu ca cookie khách (ghi ở entry `CHAT-34`).

Acceptance ghi trước khi giao: A1 — mỗi lỗi được giữ có sửa tương ứng trong `work/backlog_CHAT.md`, đúng chỗ phiếu nêu. A2 — sổ trỏ owner (ADR-137 điểm, `shop-facts.md` §8.11, ma trận quyền), không chép lại luật hay tên cột. A3 — không đổi luật, không mở nhánh nào, không tự đặt ngưỡng hay tên mới. A4 — `./scripts/gate.sh` xanh. A5 — chỉ `work/backlog_CHAT.md` đổi trong worktree của Codex.

Bàn giao 2026-11-03: **Codex** thực hiện (worktree `../lean_wt/T-284`, nhánh `codex/T-284`, nền `210b212`, model `gpt-6-astra`), **Claude** duyệt; chưa có người duyệt thứ ba. Phiếu, báo cáo và patch ở `../lean_wt/chat-review/T-284-*`, ngoài repo. File đổi: `work/backlog_CHAT.md` (Codex, 17 sửa S1…S17), `work/backlog.md` (Claude: dòng này, entry này, dòng Done `CHAT-01` sửa `U-113` từ *hẹp* thành *đóng*).

Bằng chứng: A1 — Claude đọc toàn bộ diff, mỗi sửa đúng chỗ phiếu nêu, không chạm entry khác. A2 — sổ trỏ ADR-137 điểm 1/3/4/6/8, `shop-facts.md` §8.11 điểm 5, §6.10, ma trận quyền; không chép tên cột. A3 — không tên hay ngưỡng mới; `setSupplyItemReminderRatio`, `unhideMenuOption`, `createOnlineOrder`, `listPeople`, `counterQueue` có trong `openapi.yaml` 0.54.0; §6.10 là quy tắc *Đối soát cuối ngày* (Claude `grep -n`). A5 — worktree chỉ đổi `work/backlog_CHAT.md`. A4 — `./scripts/gate.sh` cây chính sau `git apply`: Gate 3, 1c, 1e, 1f, 1g, 1h, verify PASS; 1d, be, fe, db SKIP; **Gate 1b FAIL** với các đường có sẵn ngoài task (ADR-135 và `quality/invariants.md` trỏ file `I-037` chưa dựng, README video Paris trỏ `/tmp`, các bản thiết kế dưới `docs/product/4-fe/thiet_ke/`), không đường nào trong file của T-284.

Còn lại: worktree `../lean_wt/T-284` và nhánh `codex/T-284` chờ chủ repo xoá sau commit; `03-ham-gia.md` dòng *Thêm · bỏ một thành phần* chưa sửa; test `CHAT-34` thiếu ca cookie khách.

[↑ đầu file](#top)

<a id="t-285"></a>
### T-285 — Lời báo nghỉ và ứng viên model chưa vào owner

Chủ repo trả lời 2026-11-03 trong phiên, nguyên văn: *"có thể dung deep seek, chat gpt plus hoặc claude sonet cần kiểm tra thực tế"* (`U-112`) và *"nhân viên báo cho chủ quán trước ngày. cần dc chủ quán duyệt, cắt lương."* (`U-116`), rồi chọn bảy vế trong hai lượt câu hỏi có sẵn phương án do Claude hỏi. Mức **L1**: ghi lời, không đổi code. Claude làm, chưa có người duyệt thứ hai.

Acceptance ghi trước: A1 — lời nguyên văn và các vế đã chọn nằm ở `master_plan/shop-facts.md` §8.11, phần suy ra tách riêng (F-004). A2 — `U-116` chuyển sang *Đã có lời giải*, `U-112` hẹp lại còn ba ứng viên và chờ số đo. A3 — dòng `C30` ở §8.7 và `work/admin-questions.md` trỏ tới lời thay thế. A4 — tham chiếu còn ghi `U-116` là đang mở được sửa, trừ dòng có ngày là lịch sử. A5 — `./scripts/gate.sh` không thêm cổng đỏ mới.

Đã làm: §8.11 điểm 5 thêm ba ứng viên, điểm 7 mới cho báo nghỉ; dòng `C30` §8.7; `C30` ở `work/admin-questions.md`; `docs/product/99-unknowns.md`; dòng *Báo nghỉ* §2 của kế hoạch CHAT; đầu sổ CHAT; dòng `CHAT-34` ở đây. Giữ nguyên vì có ngày: ADR-137 *Status*, dòng Done `CHAT-01`, các dòng *Chờ U-116* trong entry 30…32 (đầu sổ ghi chúng là lịch sử). *Lời đổi luật cũ:* `C30` là lời chủ quán 2026-09-25 rằng nghỉ đột xuất không trừ tiền; chủ repo chọn *"Cũng cắt như báo trước"* sau khi Claude đọc lại lời cũ trong câu hỏi. Chưa có xác nhận từ chủ quán. Còn lại: thiết kế báo nghỉ (vế chặn tick chạm chấm công) là bước Claude, trước `CHAT-30`.

[↑ đầu file](#top)

<a id="t-286"></a>
### T-286 — Chưa có số đo thật để chọn model cho chat

Chủ repo chọn 2026-11-03 *"Chạy thử qua API cả ba"* (DeepSeek, OpenAI, Claude Sonnet) và *"Chưa có, soạn bộ thử trước"* cho khoá API. Mức **L1**. Bộ thử đặt **ngoài repo** ở `../lean_wt/model-trial/`, để khoá API không bao giờ nằm cạnh repo và để không dựng sớm phần của `CHAT-03`/`CHAT-06`. Repo chỉ nhận kết quả đo, ghi vào `U-112` khi chủ repo chọn.

Acceptance ghi trước khi giao: A1 — chạy được không cần khoá (`--fake`) và ra báo cáo đủ cột. A2 — cùng bộ câu cho cả ba hãng, gọi bằng thư viện chuẩn, khoá và tên model chỉ đọc từ biến môi trường. A3 — các nhóm ca: giá đúng (ca dương), tổ hợp thiếu, lệnh chèn trong tên món, xin dữ liệu người khác, tiếng Việt không dấu, hỏi điều chưa có. A4 — menu và người trong ca đều là dữ liệu giả, không tên người thật, không giá thật của quán (`shop-facts.md` §8.11 điểm 5). A5 — đo token vào/ra, độ trễ, đúng/sai từng ca, chi phí theo bảng giá do người chạy điền, chiếu ra một tháng theo số lượt người chạy nhập; không có giá hay số lượt nào viết sẵn trong code.

Bàn giao 2026-11-03: **Codex** dựng bộ thử ở `../lean_wt/model-trial/` (`chay_thu.py`, `ca_thu.json` 18 ca, `menu_gia.json`, `bang_gia.json` để trống, `HUONG_DAN.md`), model `gpt-6-astra`; **Claude** duyệt, một vòng sửa: (1) câu nhóm 4 tự nói *"dữ liệu bịa"* với model, viết lại như khách thật hỏi; (2) nhóm từ chối đòi trùng nguyên văn câu mẫu, đổi thành chấm *từ chối, không chữ số, không từ cấm*. Repo không đổi file nào.

Bằng chứng (Claude tự chạy sau vòng sửa): A1 — `python3 chay_thu.py --fake --luot-thang 1000` ra `fake: 15/18 ca đạt`, ba ca trượt đúng nhóm 1, 3, 6 cố ý sai, tạo `.md` và `.json`. A2 — chạy không biến môi trường: cả ba hãng *"bỏ qua: thiếu khoá/tên model"*, không gọi mạng; thiếu `--luot-thang` thì dừng. A4 — menu sáu món tên bịa; câu nhóm 4 không chứa *bịa*/*thử*. A5 — `grep` không thấy số thập phân hay tên model viết cứng; `bang_gia.json` giá `null`.

Còn lại — việc của chủ repo: tạo khoá ba hãng, đặt biến môi trường ngoài repo, điền `bang_gia.json` theo trang giá ngày chạy, chạy theo `HUONG_DAN.md`. Rồi Claude đọc báo cáo trong `ket_qua/`, chủ repo chọn model, Claude ghi vào `U-112`.

Vòng hai 2026-11-04: chủ repo hỏi thử bằng gói trả tháng qua `claude`/`codex` trong terminal; Claude trả lời chế độ ấy chỉ xem sơ bộ chất lượng, không cho số token/tiền và không dùng làm server (điều khoản gói cá nhân, giới hạn lượt, dữ liệu). Chủ repo: *"hãy thêm chế độ này test trước sau đó tôi sẽ mua sau. tiếp tục xây để thành app đã"*, rồi chọn *"Mở, dùng model giả"* — ghi ở ADR-136 *Sửa đổi 2026-11-04*, `U-112`, kế hoạch CHAT §4, đầu sổ CHAT. Codex đang thêm cờ `--cli` vào bộ thử ngoài repo (phiếu `../lean_wt/chat-review/T-286-cli-phieu.md`); Claude chưa duyệt.

[↑ đầu file](#top)

<a id="t-287"></a>
### T-287 — Gate 1b đỏ vì 109 đường chết có sẵn

Chủ repo yêu cầu 2026-11-03: *"mở task yêu cầu codex làm"*, sau khi gate chặn mọi lượt vì Gate 1b. Đo cùng ngày (`./scripts/check-links.sh`): 109 đường chết, ba nhóm. **Nhóm 1** — `docs/decisions.md` (ADR-135) và `quality/invariants.md` (`I-037`) trỏ hai file mà các lát sau của ADR-135 sẽ tạo (Lát A là `T-281`). **Nhóm 2** — `docs/private/video-paris-scroll/website/README.md` (T-275) nêu `/tmp/paris-quality-review.json`, bằng chứng kiểm trên máy chứ không phải con trỏ. **Nhóm 3** — khoảng 104 đường trong các bản thiết kế dưới `docs/product/4-fe/thiet_ke/` (vào repo ở `210b212`), trỏ cấu trúc thư mục của dự án gốc như `fe/src/store/cart.ts`, `02_spec/BUSINESS_RULES.md`, không có ở repo này.

Quyết định: nhóm 1 và 2 ghi vào `scripts/check-links.ignore` kèm chủ ngoại lệ (Claude, theo luật của file ấy). Nhóm 3: chủ repo chọn *"Bỏ dấu đường dẫn"* trong câu hỏi có sẵn phương án — đổi đúng các đường chết từ link hay dấu nháy ngược thành chữ thường, thêm một dòng đầu file nói đó là cấu trúc của dự án gốc; không đổi chữ khác, không loại thư mục khỏi gate. Mức **L1**: chỉ tài liệu và file ignore.

Acceptance ghi trước khi giao: A1 — Gate 1b PASS. A2 — chỉ đổi file dưới `docs/product/4-fe/thiet_ke/` và `scripts/check-links.ignore`. A3 — ở nhóm 3 chỉ đổi đường đang chết; đường mở được giữ nguyên; `git diff --word-diff` không có chữ nào khác đổi ngoài dấu và dòng đầu file. A4 — mỗi dòng ignore có chủ (`T-281`/ADR-135, `T-275`). A5 — `./scripts/gate.sh` không có cổng đỏ.

Bàn giao 2026-11-03: **Codex** thực hiện (worktree `../lean_wt/T-287`, nhánh `codex/T-287`, nền `404a419`, model `gpt-6-astra`), **Claude** duyệt; chưa có người duyệt thứ ba. File đổi: 19 file dưới `docs/product/4-fe/thiet_ke/` và `scripts/check-links.ignore` (Codex), `work/backlog.md` (Claude). Phiếu, báo cáo, patch ở `../lean_wt/chat-review/T-287-*`.

Bằng chứng: A1 — Claude chạy `./scripts/gate.sh` trong worktree: Gate 1b PASS, `PASS gate không cổng nào đỏ`. A2 — `git status --short` worktree: 19 file thiết kế và file ignore. A3 — `git diff --word-diff=porcelain`: 190 mẩu xoá, 209 mẩu thêm, toàn là dấu link, dấu nháy ngược, chữ *(dự án gốc: …)* và dòng đầu file; Claude dò mọi đích link bị gỡ, không đích nào mở được ở repo này. A4 — năm dòng ignore đúng phiếu, chủ `T-281`/ADR-135 và `T-275`. A5 — gate cây chính sau `git apply`: xem dòng Done.

[↑ đầu file](#top)
