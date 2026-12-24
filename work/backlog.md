<a id="top"></a>
# Backlog

Hai phần, đọc từ trên xuống: **cần làm** (`Ready`, `In Progress`) và **đã xong** (`Done`).
Cả hai là danh sách gạch đầu dòng. Mô tả dài của việc **đang cần làm** nằm ở mục *Chi tiết* phía
dưới; mô tả dài của việc **đã xong** nằm ở **`work/backlog_archive.md`** (T-086, 2026-09-28).
`Done` chỉ giữ 30 dòng mới nhất, dòng cũ hơn cũng nằm ở file ấy (T-552, 2026-12-24); `./scripts/archive-done.sh` chuyển cả hai.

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
| [Done](#done) | 30 việc xong gần nhất — một dòng mỗi việc |
| [Chi tiết — việc cần làm](#chi-tiet-can-lam) | mô tả dài của việc chưa xong; con trỏ tới sổ pha 1 và sổ admin |
| [`work/backlog_archive.md`](backlog_archive.md) | lưu trữ: dòng *Done* nguyên văn cũ, ghi chú lịch sử, mô tả dài mọi việc đã xong |
| [Vòng chạy một task L1](#vong-chay) | thứ tự các bước từ mở phiên tới nhập nhánh chung |
| [Task Detail Template](#template) | cách viết một task mới: entry là prompt |

**Nhiều sổ mô tả, một chỗ giữ trạng thái.** Lane nào có file mô tả riêng thì nằm ở mục lục `work/backlog_index.md`
(`docs/decisions.md` **ADR-034**, **ADR-036**, **ADR-179**); mọi thứ còn lại mô tả ở file này, rồi sang
`work/backlog_archive.md` khi xong. Dù mô tả nằm ở đâu, **file này vẫn là nơi duy nhất giữ trạng thái của việc chưa xong**: đó là file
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
- [ ] TQ3-05 **Phần tuần và tháng còn khối gập và lẫn kỳ một ngày** — L1 · Sonnet high, Codex làm, Claude duyệt, đủ API, sau TQ3-04, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-05)
- [ ] TQ3-06 **Chưa có cửa đọc số tối thiểu của một ngày bất kỳ** — L2 · Opus high (BE + hợp đồng), Claude test trước, Codex làm, song song được với TQ3-01, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-06)
- [ ] TQ3-07 **Backend chưa trả tổng tiền mua theo gợi ý** — L2 · Opus high (BE + hợp đồng), Claude test trước, Codex làm, sau TQ3-06, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-07)
- [ ] TQ3-08 **`GET /day-rhythm` chưa trả số đơn của chính ngày ấy theo nửa giờ** — L2 · Opus high (BE + hợp đồng), Claude test trước, Codex làm, sau TQ3-07, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-08)
- [ ] TQ3-09 **Backend chưa trả số bánh · trứng · giò đã bán, số đơn mỗi kênh và cờ suất hay món lẻ** — L2 · Opus high (BE + hợp đồng), Claude test trước, Codex làm, sau TQ3-08, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-09)
- [ ] TQ3-10 **Chưa có cửa đọc món nên chuẩn bị cho ngày mai** — L2 · Opus high (BE + hợp đồng), Claude test trước, Codex làm, sau TQ3-09, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-10)
- [ ] TQ3-11 **Chưa có cửa đọc đề xuất theo ngày, bảy luật N1–N7** — L2 · Opus high (BE + hợp đồng), Claude test trước, Codex làm, sau TQ3-08, TQ3-10, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-11)
- [ ] TQ3-12 **Doanh thu chưa có ba ô bánh · trứng · giò, số đơn mỗi kênh và chia suất · món lẻ** — L1 · Sonnet high, Codex làm, Claude duyệt, sau TQ3-02, TQ3-05, TQ3-09, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-12)
- [ ] TQ3-13 **Tổng quan chưa có khối *Giờ có khách*** — L1 · Sonnet high, Codex làm, Claude duyệt, sau TQ3-08, TQ3-12, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-13)
- [ ] TQ3-14 **Tổng quan chưa có khối *Chuẩn bị ngày mai*** — L1 · Sonnet high, Codex làm, Claude duyệt, sau TQ3-06, TQ3-07, TQ3-10, TQ3-13, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-14)
- [ ] TQ3-15 **Chưa có khối *Hiệu quả và đề xuất*, còn khối *N việc cần để ý*** — L1 · Sonnet high, Codex làm, Claude duyệt, sau TQ3-11, TQ3-14, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-15)
- [ ] TQ3-17 **Chưa có thiết kế cho giờ về, mức mỗi giờ, khoản tháng và công thức lời lãi** — L1 · Opus high, Claude, trước TQ3-16, mở 2026-12-23 ở T-533 · [mô tả](backlog-tong-quan-v3.md#tq3-17)
- [ ] TQ3-18 **Database chưa có giờ quán hẹn về, giờ thực về, mức mỗi giờ của từng người** — L2 · Opus high (DB), Claude test trước, Codex làm, sau TQ3-17, trước TQ3-16, mở 2026-12-23 ở T-533 · [mô tả](backlog-tong-quan-v3.md#tq3-18)
- [ ] TQ3-19 **Backend chưa ghi được giờ về, chưa gợi ý tiền công theo giờ** — L2 · Opus high (BE + hợp đồng), Claude test trước, Codex làm, sau TQ3-18, trước TQ3-16, mở 2026-12-23 ở T-533 · [mô tả](backlog-tong-quan-v3.md#tq3-19)
- [ ] TQ3-20 **Điện, nước, wifi chưa xem được theo ngày và theo tháng** — L2 · Opus high (DB + BE + hợp đồng), Claude test trước, Codex làm, sau TQ3-17, trước TQ3-16, mở 2026-12-23 ở T-533 · [mô tả](backlog-tong-quan-v3.md#tq3-20)
- [ ] TQ3-21 **Chưa có cửa đọc tiền nguyên liệu và lời lãi của một ngày** — L2 · Opus high (BE + hợp đồng), Claude test trước, Codex làm, sau TQ3-19, TQ3-20, trước TQ3-16, mở 2026-12-23 ở T-533 · [mô tả](backlog-tong-quan-v3.md#tq3-21)
- [ ] TQ3-22 **Con người chưa có giờ về, tiền công gợi ý và chỗ nhập** — L1 · Sonnet high, Codex làm, Claude duyệt, sau TQ3-04, TQ3-19, trước TQ3-16, mở 2026-12-23 ở T-533 · [mô tả](backlog-tong-quan-v3.md#tq3-22)
- [ ] TQ3-23 **Tổng quan chưa có tiền nguyên liệu và khối *Lời lãi trong ngày*** — L1 · Sonnet high, Codex làm, Claude duyệt, sau TQ3-21, TQ3-22, trước TQ3-16, mở 2026-12-23 ở T-533 · [mô tả](backlog-tong-quan-v3.md#tq3-23)
- [ ] TQ3-16 **Trang Tổng quan chưa được nghiệm thu so với v3** — L1 · Sonnet high, Claude, sau TQ3-15, TQ3-23, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-16)
- [x] TKK-02 **Chưa có cửa đổi tên · số · Gmail, xoá tài khoản và sổ địa chỉ cho khách** — L2, Claude làm (Codex hết hạn mức, chủ repo chọn 2026-12-11), sau TKK-01, lane mở 2026-12-10 ở T-436 · [mô tả](#tkk-02)

- [ ] T-463 **Vận hành chưa có khối *Cần gọi lại* với nút gọi và *Đã gọi*** — L1 · Sonnet high, Codex làm, Claude duyệt, sau T-462 · T-468 (ADR-159) · [chi tiết](#t-463)
- [ ] T-528 **Vai quầy bị máy dev vào thẳng đổi sang chủ quán thì trang chủ quán vẫn bày thanh *Về quầy*; `01-khung-fe.md` nói sai lớp quyền trang Vận hành** — L1 · Sonnet high (FE), mở 2026-12-23 từ nghiệm thu và duyệt T-468 · [chi tiết](#t-528)
- [x] DKL-02 **`CustomerOrder` chưa trả `orders_ahead` (số lượt trước bạn) cho đơn web** — L2, Claude test trước, Codex làm, lane mở 2026-12-10 ở T-440 · [mô tả](backlog_done/backlog-don-khach-luot.md#dkl-02)
- [x] T-420 **Chưa có `ThanhHanhDongDay` dùng chung: hàng nút cuối form mỗi hộp thoại tự xếp** — L1 (FE chỉ bày), ADR-152 điểm 10, chủ repo đồng ý 2026-12-09; hai màn đầu hộp thoại sửa có lý do (`/chu-quan/menu-gia`) và hộp thoại số ngày muốn đủ (Tổng quan); Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-420/phieu.md` · [chi tiết](#t-420); **xong 2026-12-09**: vòng 3 `-bottom-4`, chụp lại 390 sáng/tối
- [ ] T-425 **ĐANG CHỜ pha 5 — đo lại khoá ngoại thiếu chỉ mục trên dữ liệu bán thật** — L1, đề xuất DB-C, mở 2026-12-09; không nhặt trước khi T-109 mở và quán có ít nhất một tháng bán thật · [chi tiết](#t-425)
- [ ] T-539 **Chưa có máy nào khác chạy bộ kiểm: không có GitHub Actions** — L1 · Sonnet high, sau T-529 · T-536, mở 2026-12-23 · [chi tiết](#t-539)
- [ ] T-540 **Không có kịch bản trình duyệt nào trong repo; 128 file kịch bản nằm ngoài git** — L1 · Sonnet high, sau T-539, mở 2026-12-23 · [chi tiết](#t-540)
- [ ] T-546 **Bàn chỉ còn thiếu nước chấm hay canh thì thẻ ghi *còn thiếu* mà năm ô đều 0** — L1 · Sonnet medium, mở 2026-12-24 ở T-517 · [chi tiết](#t-546)
- [ ] T-548 **ĐANG CHỜ chủ repo — người làm chưa đăng nhập được bằng Google ở `/dang-nhap`, dù thiết kế đã chốt từ 2026-11-01** — L2 · Opus high (DB + BE + FE), ADR-135, mở 2026-12-24 ở T-545 · [chi tiết](#t-548)
- [x] QR-01 **Thiết kế lượt gọi của bàn, nguồn *Đang mở* và chỗ giữ thông tin quán chưa có ADR** — L3, Claude thiết kế, chủ repo duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-01); **xong 2026-12-09**: ADR-153 đã chốt
- [x] QR-02 **Cửa theo dõi bàn chưa trả danh sách lượt (giờ, trạng thái, tiền mỗi lượt)** — L2, Claude test trước, Codex làm, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-02); **xong 2026-12-09** (Claude làm, Codex hết hạn mức): `rounds` trong cửa theo dõi bàn, hợp đồng 0.93.0
- [x] QR-03 **Chưa có cửa công khai báo quán *đang nhận đơn* cho huy hiệu Đang mở** — L2, Claude test trước, Codex làm, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-03); **xong 2026-12-09** (Claude làm, Codex hết hạn mức): `GET /order-intake/status`, hợp đồng 0.94.0
- [x] QR-04 **Đầu trang QR chưa có dải ba bước, ô tìm và danh mục chưa dính** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-04); **xong 2026-12-09** (Claude làm): đầu màn, dải ba bước, ô tìm + danh mục dính; ảnh 390 px để QR-13
- [x] QR-05 **Menu QR là thẻ ảnh to, chưa có dạng Danh sách gọn và nút chuyển dạng** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-05)
- [ ] T-109 **ĐANG CHỜ mở pha 5 — không nhặt theo thứ tự trên xuống** (chủ repo chọn chờ, 2026-09-28). **Pha 5 — triển khai và nghiệm thu bảo toàn, khôi phục dữ liệu** — L2, giao 2026-09-27 theo ADR-057. Yêu cầu và tiêu chí: `docs/product/1-system-design/04-yeu-cau-du-lieu.md` §8 (YC-21). Thực hiện khi mở pha vận hành; phải xong trước bán thật. Ba tiêu chí nghiệm thu **đã chốt 2026-09-28** (chủ repo, ghi ở YC-21 §8: mất tối đa 1 giờ bán · phục hồi trước ca bán kế tiếp · giữ bản sao lưu 1 năm); cùng ngày chủ repo chọn **chờ mở pha 5** mới làm phần cơ chế, không dựng thử trên database máy phát triển. Pha vận hành chỉ định người phụ trách, mở owner đúng quy tắc pha, thiết kế sao lưu/phục hồi, chạy phục hồi thử và lưu bằng chứng đối chiếu. RR-9 còn chưa được chặn cho tới khi nghiệm thu đạt; không mở lại quyết định chọn owner của F-034.

[↑ đầu file](#top)

<a id="in-progress"></a>
## In Progress
- [x] T-553 **`npm ci` ở `fe/` cảnh báo hai gói có script cài chưa ai xét** — L1, Claude tự làm 2026-12-24 theo lời chủ repo · [chi tiết](#t-553); **xong 2026-12-24**: chặn script cài của `fsevents` và `unrs-resolver`, cả hai đã có bản dựng sẵn
- [x] T-551 **Trang Quản lý hôm nay chưa giống bản thử Tổng quan v3** — L1 · Opus (FE), Claude, chủ repo yêu cầu 2026-12-24, trên các khối TQ3-01…TQ3-04 · [chi tiết](#t-551); **xong 2026-12-24**: mười hai khối theo thứ tự v3, lane TQ3 đổi đích sang `/chu-quan/hom-nay`
- [x] TQ3-04 **Tổng quan chưa cho thấy ai đã đến và thời tiết hôm nay, ngày mai** — L1, Codex làm, Claude duyệt, đủ API, sau TQ3-03, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-04); **xong 2026-12-23**: khối Con người, khối Thời tiết, gỡ thẻ Người đang làm
- [x] TQ3-03 **Nguyên liệu ở Tổng quan chưa chia phải mua ngay · mua thêm · đủ dùng** — L1, Codex làm, Claude duyệt, đủ API, sau TQ3-02, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-03); **xong 2026-12-23**: khối Nguyên liệu ba nhóm, ngăn bốn lọc ba dạng
- [x] TQ3-02 **Tiền của ngày còn là một thẻ tạm tính và một kỳ, chưa thành khối đổi sang *Tổng kết ngày* khi hết giờ** — L1, Codex làm, Claude duyệt, đủ API, sau TQ3-01, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-02); **xong 2026-12-23**: khối Doanh thu hôm nay đổi thành Tổng kết ngày, ngăn Đã bán hôm nay
- [x] TQ3-01 **Tổng quan chưa có khối *Lúc này* với bàn đang ăn, bánh còn thiếu và ngăn từng bàn** — L1, Codex làm, Claude duyệt, đủ API, làm đầu tiên, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-01); **xong 2026-12-23**: khối Lúc này, ngăn ba tab, ngăn số tối thiểu, một nút đọc lại
- [x] T-550 **Frontend dùng thư viện có lỗ hổng đã công bố, `npm audit` báo 24** — L1, Claude tự làm 2026-12-24 theo lời chủ repo · [chi tiết](#t-550); **xong 2026-12-24**: `npm audit` còn 0, chỉ nâng bản ghim `shadcn` lên 4.24.1
- [ ] T-543 **Prompt không nói chạy model nào, effort nào; câu gõ tự do không qua bước xét việc nào** — L1 · Opus (luật và tài liệu), Claude, chủ repo yêu cầu 2026-12-24 · [chi tiết](#t-543)
- [ ] T-449 **Vận hành chưa có nút Gấp, nhãn Gấp, Khách tới — làm gấp, ô đổi giờ hẹn** — L1 · Sonnet high, **Claude làm** (chủ repo chọn 2026-12-22, Codex hết hạn mức), sau T-447 · T-448 · T-468 (ADR-158); bắt đầu 2026-12-23, phiếu mới; phần code chờ chỗ đặt (VH3-01 câu 6) · [chi tiết](#t-449); **xét lại 2026-12-24**: còn toàn bộ mã FE (*Gấp* / *Bỏ gấp*, nhãn *Gấp*, *Khách tới — làm gấp*, ô đổi giờ hẹn): code giao diện ở `fe/src` (trừ test và kiểu sinh tự động) chưa dùng `urgent_since`, nhánh `claude/T-449` không có commit nào ngoài `P4A-01`; chặn đã hết vì VH3-01 câu 6 trả lời 2026-12-22 (`work/backlog_done/backlog-van-hanh-v3.md`) và VH3-09 đã tick, đề nghị làm
- [x] T-470 **Khách gọi tại bàn bấm *Đơn đã đặt* thì ra `/khach/don`, không ra trang theo dõi của bàn `/ban/[ma]/theo-doi`** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-12; Claude làm · [chi tiết](#t-470)
- [ ] T-406 **Bốn trang khách chưa có trên Figma để so mẫu: chi tiết combo, Yêu thích, Đơn, Đăng nhập** — L1 (thiết kế đề xuất ngoài repo, không đổi `fe/`), chủ repo yêu cầu 2026-12-07 (*"hãy làm trang page … yêu cầu codex làm bạn kiểm tra"*), chọn *bản gốc + 2 mẫu* mỗi trang và cài Figma cho Codex; Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-406/phieu.md` · [chi tiết](#t-406); **xét lại 2026-12-24**: còn 12 khung Figma và ảnh duyệt (`../lean_wt/_claude_logs/T-406/figma/` rỗng, báo cáo vòng 4 ghi chưa dựng Combo · Yêu thích · Đơn); Yêu thích và Đơn đã làm lại bằng bản HTML rồi code (YEUTHICHMOI, DKL), chi tiết combo và đăng nhập khách chưa thấy việc thay, đề nghị bỏ
- [x] T-410 **Skill `fe-nhat-quan` chỉ có dạng chữ, chủ repo chưa xem trực quan được để sửa** — L1 (bản vẽ ngoài repo trên Figma, không đổi skill), chủ repo yêu cầu 2026-12-08 (*"hãy vẽ skill ui ux lên figma để tôi xem trực quan skill như nào rồi tôi sẽ sửa trên đó hãy làm 1 page riêng"*), chọn *"Giao Codex"*; Figma hết lượt gói Starter ngay lần gọi thứ hai, chủ repo đổi sang bản HTML ngoài repo (*"làm trên htm cũng dc nhưng cần ghi rõ tên compoent và khoảng tên khoảng cách tên màu để tỗi dẽ sửa"*); Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-410/phieu-html.md` · [chi tiết](#t-410)
- [x] T-410 **Claude chưa được tự chạy `git commit`** — L1 (luật làm việc), chủ repo cho quyền 2026-12-08 (*"tôi cho bạn quyền commit"*): sửa `CLAUDE.md` §6 · §6.1 · §7.4, *Sửa đổi* ADR-004, gỡ hai dòng chặn commit ở `.claude/settings.json`; Codex vẫn không commit. Bằng chứng: `./scripts/gate.sh` xanh, commit do Claude chạy.

- [ ] T-331 **`make dev-iphone` chỉ có trong worktree Codex, gõ ở repo chính thì báo không có lệnh** — L2 (Origin của dev server và cookie phiên), mở 2026-11-16 theo yêu cầu chủ repo; đưa bản Codex làm dưới nhãn T-328 (trùng mã với việc bố cục Combo) từ `codex/T-328-iphone` vào cây chính · [chi tiết](#t-331); **xét lại 2026-12-24**: còn bằng chứng A1 (chưa lần nào ghi `make dev-iphone` chạy ở gốc repo chính và mở `/chu-quan` trên iPhone); mã và tài liệu đã vào ở `a2949113`, đề nghị làm (chủ repo chạy thử một lần rồi tick)




- [x] CHAT-02 **Lượt ba: thẻ lệnh ghi chưa có thiết kế nên CHAT-10 chưa giao được** — L3, xong 2026-11-08; Claude soạn ADR-140 (thẻ chỉ là đề xuất, người bấm gọi đúng cửa màn tay, không đường ghi mới, model không điền người), chủ repo chọn *"Duyệt, giao Codex làm"*; thêm `I-044` · [mô tả](backlog_CHAT.md#chat-02)











- [ ] T-286 **Chưa có số đo thật để chọn model cho chat** — L1, chủ repo chọn *"Chạy thử qua API cả ba"* 2026-11-03 (`U-112`); Codex dựng bộ thử ngoài repo, Claude duyệt đạt 2026-11-03; chờ chủ repo tạo khoá API và chạy thật · [chi tiết](#t-286); **xét lại 2026-12-24**: còn khoá API, lượt chạy thật và chọn model (`U-112`): bộ thử có ở `../lean_wt/model-trial/`, mọi lượt chế độ API trong `ket_qua/` đều bỏ qua vì thiếu khoá, đề nghị trả về Ready, ghi *ĐANG CHỜ khoá API*





























<a id="done"></a>
## Done

- [x] T-552 **Sổ việc còn 560 KB dù chỉ có 47 việc chưa xong: mục *Done* chỉ có tăng, script lưu trữ giữ lại hàng chục khối cũ** — L1 · Sonnet high (script, test, sổ và một dòng luật), mở 2026-12-24, chủ repo đồng ý mở cùng ngày · [chi tiết](#t-552); **xong 2026-12-24** (Claude): sổ 564 → 122 KB, *Done* giữ 30 dòng mới nhất, 0 liên kết hụt, không mất dòng nào
- [x] T-525 **Chủ quán không nhận ca chưa lùi mẻ, chuyển, ghi bánh làm sai, tính tiền và thu tiền được** — L2 (quyền bốn cửa sản xuất và hai cửa tiền, I-012), chủ repo chọn 2026-12-22 sau T-515; Claude tự làm · [chi tiết](backlog_archive.md#t-525); **xong 2026-12-22** (Claude, worktree `T-525`, chưa duyệt độc lập): sáu cửa sang `quay_hoac_chu_quan`, hợp đồng 0.120.0
- [x] T-496 **Form `/khach/dang-ky` đặt câu *Khai ít nhất số điện thoại hoặc Gmail* dưới nút Đăng ký, hai ô ấy không thành nhóm, mật khẩu không xem lại được** — L1 (chỉ giao diện; thân lệnh và luật kiểm không đổi), chủ repo yêu cầu 2026-12-15 (*"dùng skill ui-ux-pro-max chỉnh lại trang /khach/dang-ky"*); Claude làm trong `../lean_wt/T-495` · [chi tiết](backlog_archive.md#t-496); **xong 2026-12-15**: nhóm số điện thoại · Gmail, ô *Hiện mật khẩu*, test `T-495`
- [x] T-488 **Trang theo dõi món lặp nhiều dòng cùng tên (mỗi lượt một dòng canh) nên rất dài** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-15 *"gom các món trùng tên lại cho gọn"*, Claude làm trong `../lean_wt/T-486` nhánh `T-488` · [chi tiết](backlog_archive.md#t-488); **xong 2026-12-15**: `gomMon`, test `theo-doi.test.tsx` ca T488
- [x] T-491 **Hook post-commit in lệnh `git branch -D` cho nhánh chưa nhập vào đâu; chủ repo chạy theo thì mất commit** — L1, Claude làm 2026-12-14, chủ repo yêu cầu · [chi tiết](backlog_archive.md#t-491); **xong 2026-12-14**: test hook có ca nhánh chưa nhập, gate xanh
- [x] T-490 **Worktree sạch nào cũng đỏ Gate 1b và 1c vì cổng dựa vào file chưa track ở thư mục chính** — L1, Claude làm 2026-12-13 (gỡ chặn commit QLN-10) · [chi tiết](backlog_archive.md#t-490); **xong 2026-12-13**: gate xanh trong worktree sạch
- [x] QLN-09 **Người làm chưa xin được tạm ứng trên app** — **bỏ 2026-12-11** theo lời QLN-01 (d): chủ quán tự ghi · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-09)
- [x] T-421 **Bảng Combo và Khoản chi phải cuộn ngang ở 390 px; chưa có `DongDanhSachDiDong`** — L1, ADR-152 điểm 10; hai màn đầu `/chu-quan/combo` và `/chu-quan/khoan-chi`; Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-421/phieu.md` · [chi tiết](backlog_archive.md#t-421); **xong 2026-12-09**: Claude làm theo phiếu (Codex hết hạn mức), ảnh 390 sáng/tối
- [x] YEUTHICH-01 **Trang Món yêu thích tự khai bảng màu riêng `--yt-*`, lệch token chung sáng/tối** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-01); **xong 2026-12-09**: chung commit `YEUTHICH-04`
- [x] YEUTHICH-03 **Lời mở và khối Tạo món yêu thích chưa theo bản thiết kế ui-ux-pro-max** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-03); **xong 2026-12-09**: chung commit `YEUTHICH-04`
- [x] YEUTHICH-07 **Trạng thái tải, lỗi và mời đăng nhập của trang Món yêu thích còn là chữ trơn** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-07); **xong 2026-12-09**: chung commit `YEUTHICH-04`
- [x] T-409 **Trang chủ quán trên điện thoại chừa lề hai bên nên hiện ít thông tin** — L1 (FE chỉ bày + luật khuôn §6 + skill `fe-nhat-quan`), chủ repo yêu cầu 2026-12-07 (*"update lại ui ux skill dạng mobile thì bỏ khoảng cách giữa viền ngoài và component để cho hiện nhiều thông tin hơn"*); Claude làm · [chi tiết](backlog_archive.md#t-409)
- [x] T-368 **Tạo tài khoản khách thử để đăng nhập trang Yêu thích trên máy dev** — L1, chủ repo yêu cầu và xong 2026-11-23; tài khoản khách trong database làm việc đăng nhập và đọc Yêu thích đạt, thông tin ở `docs/command/tai-khoan-dev.md` · [chi tiết](backlog_archive.md#t-368)
- [x] T-366 **Các khối dưới Mua nguyên liệu còn nhiều viền bao** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-22; bỏ viền khung và căn hai lịch sử sát mép nội dung như Mua nguyên liệu · [chi tiết](backlog_archive.md#t-366)
- [x] T-365 **Khung Mua nguyên liệu còn viền ngoài** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-22: bỏ viền khung ngoài riêng mục Mua nguyên liệu · [chi tiết](backlog_archive.md#t-365)
- [x] T-362 **Khối Tổng tiền theo khoảng ngày cần gọn hơn** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-22; rút nội dung và bố cục chọn nhanh · [chi tiết](backlog_archive.md#t-362)
- [x] T-361 **Bốn khu khoản chi cần đầu khối gọn và bảng mỗi ngày một hàng** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; áp dụng cho Điện, nước; Đồ dùng cho quán; Sổ khoản chi; Các khoản chi · [chi tiết](backlog_archive.md#t-361)
- [x] T-360 **Lịch sử mua hàng cần trình bày giống lịch sử sử dụng nguyên liệu** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; tiêu đề và nút cùng hàng, bảng gộp theo ngày nhập · [chi tiết](backlog_archive.md#t-360)
- [x] T-359 **Lịch sử sử dụng nguyên liệu cần liệt kê theo từng ngày** — L1 (chỉ bản HTML xem thử), chủ repo bổ sung và xong 2026-11-21: mỗi ngày một hàng; đầu khối chỉ còn tiêu đề và nút Hiện/Ẩn cùng hàng · [chi tiết](backlog_archive.md#t-359)
- [x] T-358 **Bộ lọc ngày của nguyên liệu cần mở bằng nút ngay tại đầu bảng** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; nút Lọc ngày mở hai ô chọn ngày và giữ lọc khi thu gọn · [chi tiết](backlog_archive.md#t-358)
- [x] T-357 **Hai lịch sử nguyên liệu cần nằm cùng hàng và có nút Ẩn/Hiện riêng** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; hai khung cạnh nhau trên màn rộng, nút Ẩn/Hiện độc lập · [chi tiết](backlog_archive.md#t-357)
- [x] T-356 **Điện nước và đồ dùng chưa mở chi tiết, lịch sử theo từng khoản con như nguyên liệu** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; nút tên mở chi tiết ngay dưới dòng, nút lịch sử xem các lần chi trong 7 ngày và chọn khoảng ngày · [chi tiết](backlog_archive.md#t-356)
- [x] T-355 **Chi tiết nguyên liệu thiếu nút xem lịch sử dùng theo tuần và khoảng ngày** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; nút Lịch sử sử dụng trong chi tiết từng nguyên liệu, mặc định 7 ngày và chọn khoảng ngày · [chi tiết](backlog_archive.md#t-355)
- [x] T-346 **Bản thiết kế thứ hai cho trang Yêu thích: Mâm quen và món đã thả tim theo nhân, menu thật** — L1 (tệp HTML mẫu mới, không đổi hành vi app), chủ repo yêu cầu 2026-11-18, xong cùng ngày; `favourite/mon-quen.html`, danh mục 13 món khớp §4.9 · §4.3; Codex làm, Claude duyệt và chạy trình duyệt · [chi tiết](backlog_archive.md#t-346)
- [x] T-337 **Nút Thêm tất cả vào giỏ trên trang Yêu thích không nổi theo màn hình** — L1 (chỉ đổi vị trí khi cuộn trong bản HTML mẫu), xong 2026-11-16; chân trang cuộn theo nội dung, nút vẫn thêm tất cả món; gate đạt · [chi tiết](backlog_archive.md#t-337)
- [x] T-295 **Canh bánh cuốn hiện ba nút chọn mức rau trên menu khách** — L1, chủ repo yêu cầu 2026-11-05; ba nút chọn trên thẻ món, test 16/16 và gate đạt · [chi tiết](backlog_archive.md#t-295)
- [x] T-294 **Dùng ảnh mới cho mọi thẻ combo trên menu khách** — L1, chủ repo giao Codex 2026-11-04; ảnh nguồn trong `docs/private/anh/final/` · [chi tiết](backlog_archive.md#t-294)
- [x] T-293 **Dùng ảnh mới cho combo Đầy đủ trứng chín trên menu khách** — L1, chủ repo giao Codex 2026-11-04; ảnh nguồn trong `docs/private/anh/anh-kick-co4-3/` · [chi tiết](backlog_archive.md#t-293)
- [x] T-292 **Xoay ảnh Suất giò 180 độ trên menu khách** — L1, chủ repo giao Codex 2026-11-04; giữ các ảnh khác nguyên chiều · [chi tiết](backlog_archive.md#t-292)
- [x] T-280 **Lát D — Sửa bản mẫu /dang-nhap theo lời U-111 2026-11-01** — L1, chủ repo đã trả lời U-111 2026-11-01 (Gmail chưa có vai làm việc dùng như khách, chủ quán cấp quyền sau); Codex thi công · [chi tiết](backlog_archive.md#t-280); **xét lại 2026-12-24**: xong — A1–A3 có trong `docs/product/4-fe/thiet_ke/chu_quan/dang_nhap/dang-nhap.html` (commit `210b2128`); A4 (chạy lại kiểm trình duyệt, ảnh 390 px) không có bằng chứng trong repo
- [x] T-278 **Thiết kế lại trang /dang-nhap có nút đăng nhập nhanh bằng Google** — L1 bản HTML tĩnh (lát 1), chủ repo yêu cầu 2026-10-31 (duyệt phạm vi Google), U-111 đóng 2026-11-01 (ADR-135), Codex đã thi công Lát 1 · [chi tiết](backlog_archive.md#t-278); **xét lại 2026-12-24**: xong lát 1 — bản mẫu `docs/product/4-fe/thiet_ke/chu_quan/dang_nhap/dang-nhap.html` (commit `210b2128`); A7 (bốn bề ngang, bàn phím) chỉ có lời kể, kịch bản và ảnh ở `/tmp` không còn; lát 2–3 (nút Google thật cho người làm, ADR-135) không nằm trong việc này và chưa thấy dòng việc nào

- [x] CHAT-02 **Thiết kế nhánh chat không model, rồi nhánh model phần chỉ đọc** — L3, chủ repo duyệt ADR-137 2026-11-01; lượt hai: chủ repo duyệt ADR-139 2026-11-04 (lớp model, sổ ngân sách `CHAT-35`, dữ liệu gửi ra, mở `U-118`); thẻ lệnh ghi để lượt ba · [mô tả](backlog_CHAT.md#chat-02)

Các dòng *Done* cũ hơn và mọi hồ sơ đã xong: [`work/backlog_archive.md`](backlog_archive.md).

[↑ đầu file](#top)

<a id="chi-tiet-can-lam"></a>
## Chi tiết — việc cần làm

<a id="t-552"></a>
### T-552 — Mục *Done* của sổ việc chỉ giữ các dòng mới nhất, phần cũ sang sổ lưu trữ

**Vì sao.** Chủ repo 2026-12-24 hỏi *"work/backlog.md có quá lớn không có cần làm archive không"*, rồi trả lời *"có, chạy script lưu trữ rồi commit, mở việc L1"*
cho đề nghị chuyển các dòng *Done* cũ sang `work/backlog_archive.md`. Đo 2026-12-24, ngay sau khi chạy `./scripts/archive-done.sh --apply`: sổ còn 560 KB, riêng
mục *Done* khoảng 290 KB (hơn 700 dòng), vì script chỉ chuyển khối mô tả còn dòng của việc thì ở lại. Script còn giữ lại nhiều việc đã xong vì *chưa có commit
mang mã*, *neo không khớp mã*, *mã có hai dòng Done* hoặc *hai khối mô tả*; và 30 liên kết *chi tiết* trong sổ trỏ tới neo không tồn tại (T-260, T-407, T-515…).
Không làm thì sổ tiếp tục phình và phiên nào cũng phải tìm từng đoạn trong một file không đọc hết được.

**Đọc:** `scripts/archive-done.sh` và `scripts/archive-done.test.sh` · phần đầu file này (quy ước một dòng mỗi việc, T-086) · `scripts/clean-up.sh` (`judge_scopes`),
`scripts/hooks/post-commit`, `scripts/check-scope.sh`, `scripts/check-doc-status.sh`, `scripts/next-id.sh`: những chỗ đọc sổ việc và có thể đang trông vào dòng đã tick.

**Được sửa:** `scripts/archive-done.sh`, `scripts/archive-done.test.sh`, `work/backlog.md`, `work/backlog_archive.md`, dòng *State of every task* ở `CLAUDE.md` §2, và script
đọc sổ nào thật sự hỏng khi dòng cũ rời đi, kèm test của nó. **Không đụng:** nội dung của mọi dòng và mọi khối (chỉ chuyển chỗ và sửa liên kết), việc chưa tick, thứ tự *Ready*.

**Giữ nguyên:** trạng thái của việc chưa xong chỉ nằm ở `work/backlog.md` (ADR-002). Sổ lưu trữ chỉ thêm, không sửa nội dung cũ. `CLAUDE.md` dưới 20 000 byte (cổng 1b).

**Suy ra, chủ repo chưa nói riêng:** giữ khoảng 30 dòng *Done* mới nhất là con số Claude đề nghị; để nó thành một hằng ở đầu script cho dễ đổi.

**Acceptance** (viết 2026-12-24, trước khi sửa):
- A1 — sổ có nhiều dòng *Done* hơn mức giữ → `--apply` chuyển các dòng cũ nhất sang mục riêng của sổ lưu trữ, giữ nguyên thứ tự và sửa liên kết để vẫn mở được; test ở `scripts/archive-done.test.sh`.
- A2 — chạy `--apply` lần thứ hai không đổi gì; không có `--apply` thì không ghi file nào; test cả hai.
- A3 — việc đã tick mà không có commit mang mã vẫn chuyển được khi dòng tick của nó đã nằm trong commit; dòng tick chưa commit thì vẫn bị giữ. Mỗi việc còn bị giữ có lý do in ra.
- A4 — so mọi dòng của hai sổ trước và sau: không mất, không lặp dòng nào, ngoài khác biệt ở liên kết; số liên kết trỏ hụt trong `work/backlog.md` từ 30 về 0.
- A5 — việc có dòng đã sang sổ lưu trữ: `clean-up.sh` vẫn dọn được file scope của nó, cổng 3 không báo *mã chưa có dòng*, `next-id.sh` không cấp lại mã; mỗi điều một test hoặc một lần chạy có dán kết quả.
- A6 — `work/backlog.md` dưới 300 KB; `./scripts/gate.sh --full` xanh.

**Bằng chứng** (Claude, 2026-12-24, nhánh `T-552`, chưa ai khác duyệt vì là L1):
- A1, A2, A3 — ca *Done dài* · *lượt sau* · *dòng tick chưa commit* ở `scripts/archive-done.test.sh`; trên sổ thật, lần chạy thứ hai in `0 dòng, 0 khối đã chuyển` và không đổi byte.
- A4 — so hai sổ đã sắp xếp trước và sau khi chạy: chỉ thêm tiêu đề và neo của mục mới. 27 khối được đặt lại đúng neo. Chín liên kết trỏ tới khối chưa từng có
  trong lịch sử git (T-289, T-290, T-291, T-297, T-298, T-300, T-301, T-304, T-305) thì gỡ liên kết, giữ câu chữ của dòng.
- A5 — `check-scope.sh` và hook `post-commit` đọc thêm sổ lưu trữ, có ca ở `check-scope.test.sh`, `post-commit.test.sh`; chạy trên file scope thật của thư mục chính, số mã *unknown* giữ
  nguyên 90. `clean-up.sh` và `next-id.sh` đã đọc sổ lưu trữ từ trước; `next-id.sh T` in `T-553`.
- A6 — 122 KB.

**Còn bị giữ, cần người xem:** T-410 và CHAT-02 có hai dòng tick cùng mã; T-470 có hai khối cùng mã; T-420 có khối và commit nhưng không có dòng nào trong sổ.

<a id="t-543"></a>
<a id="t-551"></a>
### T-551 — Quản lý hôm nay bày theo bản thử v3

**Vì sao.** Chủ repo 2026-12-24 thôi làm trang Tổng quan và muốn `/chu-quan/hom-nay` giống `tong-quan-ui-ux-pro-max-v3.html`.

**Acceptance.**
- A1 — Khối của v3 đã đủ API đứng đúng thứ tự ở cả ba pha; khối việc cũ còn đủ, phần kỳ ở cuối.
- A2 — Không mất thao tác nào: gửi giờ, tick công, báo nghỉ, việc giao, ghi nhanh, tiền công, thời tiết; ca chống gửi trùng vẫn xanh.
- A3 — Mỗi nguồn đọc một lần khi mở trang; một nút đọc lại mọi nguồn; lối nhảy trong trang dẫn tới khối có thật.
- A4 — 390 px sáng · tối, đang bán · hết giờ: không cuộn ngang, focus của ngăn đúng.
- A5 — Sổ lane TQ3, ADR-175 và dòng §2 của màn trỏ đích mới.

**Bằng chứng.** A1, A3: các ca *T-551* ở `fe/src/app/chu-quan/hom-nay/hom-nay.test.tsx`; A2: các ca `QLN-10`…`QLN-17` cùng file. A4: Playwright trên
`next dev` với API giả, ảnh ở `../lean_wt/_claude_logs/T-551/anh/`. Chưa có người khác duyệt.

### T-543 — Chọn model và effort theo điều prompt yêu cầu

**Vì sao.** Chủ repo 2026-12-24: *"tôi muốn mỗi prompt sẽ có yêu cầu dùng opus và sonnet với mỗi effort khác nhau, hãy làm guideline dựa trên yêu cầu của
mỗi prompt đầu vào, và nêu trong trường hợp tôi viết prompt thì hệ thống sẽ xử lý thế nào để chọn model và effort"*. Đo 156 phiên từ 2026-11-23: gần như mọi lượt gọi
chạy Opus, dù việc là đổi một câu chữ hay thiết kế một lane; phiên mở bằng địa chỉ trang kèm một ý muốn phải sửa lại ở 24 % số phiên, mở bằng phiếu hay mã việc thì
7–9 %; 70 % số phiên vượt 200 nghìn token. Claude Code không tự chọn model theo prompt, và không hook nào đổi được model hay effort (tài liệu Claude Code, đọc
2026-12-24), nên chỗ chọn phải nằm ở sổ việc và ở bước đầu của phiên.

**Đọc:** `docs/prompt-guideline.md` · `CLAUDE.md` §3, §7.4 · mục [Task Detail Template](#template) · ADR-051, ADR-179.

**Acceptance** (viết 2026-12-24, trước khi sửa):
- A1 — `docs/prompt-guideline.md` có một bảng chọn Opus hay Sonnet và effort theo điều prompt yêu cầu; mỗi hàng có cách nhận ra và ví dụ ở repo này; có luật khi nào
  nâng bậc.
- A2 — Có mục nêu từng bước khi chủ repo gõ một câu tự do: Claude Code tự làm gì, phiên làm gì, ba kết cục có thể xảy ra, chủ repo phải gõ gì.
- A3 — Entry trong sổ việc là prompt của việc ấy, dòng việc mang mức · model · effort. Khuôn ở sổ này và ADR nói cùng một điều; không còn câu nào đòi file prompt riêng.
- A4 — Phiên phụ thi công và phiên phụ duyệt có định nghĩa sẵn ở `.claude/agents/`, mang sẵn model và effort. Một lượt chạy thật của mỗi loại cho thấy đúng model và effort
  ấy trong bản ghi phiên.
- A5 — Cách gọi người duyệt ở `docs/prompt-guideline.md` §6.3 trả về báo cáo đủ. Câu gọi cũ chạy bằng `claude` 2.1.122 ở terminal đã duyệt T-541 bằng Opus 4.7 và chỉ
  để lại một câu.
- A6 — Có mục chấm một phiên: hỏi gì ở đầu vào, đo gì ở đầu ra, so với số nào.
- A7 — `CLAUDE.md` nêu luật bằng vài câu, vẫn dưới 20 000 byte; số mục giữ nguyên.

<a id="t-539"></a>
### T-539 — Chạy bộ kiểm trên GitHub mỗi khi đẩy code

Bước 7 của báo cáo ở T-535. Mọi phép kiểm hôm nay chạy trên đúng một máy Mac, nên thứ chỉ có ở máy ấy (gói đã cài, lệnh BSD, file git bỏ qua) không bao giờ
lộ ra. T-529 đã chữa `npm ci` trên máy sạch.

**Đọc:** header của `scripts/gate.sh`, `scripts/verify.sh`, `scripts/gate-stamp.sh`, `scripts/fe-check.sh`, `scripts/be-check.sh`, `scripts/db-check.sh` · `be/go.mod` ·
`fe/package.json` · entry T-529 ở `work/backlog_archive.md` (cách đã chạy frontend trên Linux).

**Biết trước:** repo trên GitHub đang công khai nên máy chạy của GitHub miễn phí; vì công khai nên workflow chỉ chạy theo `push`, chỉ có quyền đọc và không dùng
khoá bí mật nào. `be` và `db` cần Docker, `ubuntu-latest` có sẵn. Bản chép của GitHub Actions mặc định chỉ lấy một commit, trong khi vài cổng đọc lịch sử git.

**Được sửa:** `.github/workflows/`, `scripts/` (chỉ chỗ sai vì khác macOS), `.claude/commands/commands.md`. **Không đụng:** luật của cổng; không tắt phép kiểm nào để
CI xanh.

**Acceptance** (viết 2026-12-23; A3, A4 thêm 2026-12-24 trước khi sửa):
- A1 — Mỗi lần đẩy `P4A-01` hay `main`, GitHub Actions chạy `./scripts/gate.sh --full` trên máy sạch và kết quả hiện ở trang repo.
- A2 — Chạy thử một lần xanh, và một lần đỏ khi cài lỗi trên nhánh thử.
- A3 — Trước khi đẩy: các cổng tĩnh, phần `test` và phần `fe` chạy xanh trong một container Linux từ bản chép sạch của repo. Chỗ nào đỏ vì khác macOS thì script
  được sửa cho chạy ở cả hai, và test cũ vẫn xanh trên máy Mac.
- A4 — Workflow tự dừng lượt cũ khi có lượt đẩy mới, có giới hạn thời gian, giữ lại gói đã tải, và tách phần nặng để lượt đỏ nói được phần nào đỏ.

A1 và A2 cần chủ repo đẩy code: phiên AI không đẩy được.

<a id="t-540"></a>
### T-540 — Vài luồng chính chạy bằng trình duyệt, nằm trong repo

Bước 8 của báo cáo ở T-535. Mỗi lần nghiệm thu, một phiên lại viết kịch bản trình duyệt mới rồi để ngoài repo; đã có 128 file như vậy, không file nào chạy lại được ở
phiên sau. T-517 và T-518 đều là lỗi chỉ lộ ra khi đi trọn một luồng.

**Đọc:** `../lean_wt/_claude_logs/T-515/vong.js`, `sau-dong.js` (luồng QR đã chạy thật) · `../lean_wt/_claude_logs/VH3/du-lieu.js` (cách tạo đơn
qua API) · `Makefile` và `scripts/` phần `up`, `migrate`, `seed`, `seed-thu`, `tai-khoan-dev`, `ma-qr-so-ban` · `scripts/be-check.sh` (cách dựng PostgreSQL dùng một lần) · `docs/product/3-be/04-luong-tai-ban.md`.

**Đã chọn** (Claude, 2026-12-24): kịch bản nằm ở `e2e/`, có `package.json` và khoá gói riêng, chỉ một phụ thuộc là `playwright` ghim đúng bản. Không cài vào `fe/`, vì
`fe-check` sẽ phải tải trình duyệt mỗi lượt. Một lệnh là `./scripts/e2e.sh`. Lệnh này **không** nằm trong `./scripts/gate.sh`: nó chạy vài phút, và chỉ cần trước khi nhập
việc chạm luồng bán.

**Được sửa:** `e2e/`, `scripts/e2e.sh` và test của nó, `.gitignore`, `.claude/commands/commands.md`, `README.md` (cây thư mục). **Không đụng:** `fe/`, `be/`, `db/`, database
dev đang chạy ở cổng 5433, tiến trình `make dev` của chủ repo.

**Acceptance** (viết 2026-12-23; A3, A4 thêm 2026-12-24 trước khi sửa):
- A1 — Ba luồng chạy trên backend và database thật: khách quét QR gọi món tới lúc quầy thu tiền; đơn web giao tận nơi; bán tại quầy rồi đóng ngày.
- A2 — Một lệnh dựng môi trường riêng, chạy cả ba và dọn sạch; đỏ khi cài lại lỗi của T-517 hoặc T-518.
- A3 — Chạy được trong lúc `make dev` đang chạy: cổng và database riêng. Hỏng giữa chừng vẫn dọn hết tiến trình và container nó tạo.
- A4 — Bước nào hỏng thì in tên luồng, tên bước, điều mong đợi, điều thấy, và chỗ để ảnh chụp.

<a id="t-553"></a>
### T-553 — Xét script cài của `fsevents` và `unrs-resolver`

Chủ repo 2026-12-24 dán cảnh báo `install-scripts` của `npm ci`: *"hãy fix"*. Claude, worktree `../lean_wt/T-553`, nền `a8c981da`. Chưa có người duyệt độc lập.
Chọn chặn (`allowScripts: false` ở `fe/package.json`), không cho phép: hai gói đã kèm bản dựng sẵn, script chỉ dùng khi thiếu bản ấy.

Acceptance:
- A1 — `npm ci` không còn cảnh báo `install-scripts`, trên máy này và ở `node:24-slim`.
- A2 — Hai gói vẫn nạp được khi script bị chặn; `./scripts/gate.sh --full` xanh (có lint, test, build FE).

**Đã kiểm (2026-12-24).** A1 → `npm ci` thoát 0 ở cả hai nơi, không còn dòng `install-scripts`. A2 → `require` được `unrs-resolver` trên cả hai, `fsevents` trên
macOS; gate xanh. Còn lời báo `eslint@9.39.5` hết hỗ trợ: không thuộc việc này. Log: `../lean_wt/_claude_logs/T-553/`.

<a id="t-550"></a>
### T-550 — Vá thư viện frontend theo `npm audit`

Chủ repo 2026-12-24: *"sửa lỗi frontend báo"*, sau khi báo cáo code nói phần chạy thật của frontend còn 2 lỗ hổng. Claude, worktree
`../lean_wt/T-550`, nhánh `T-550`, nền `ff71b80a`. Chưa có người duyệt độc lập. Chỉ đổi phiên bản gói, không đổi code hay màn hình.

Acceptance:
- A1 — `npm audit` và `npm audit --omit=dev` trong `fe/` đều báo 0.
- A2 — Chỉ nâng bản ghim nào không nâng thì không vá được; `docs/product/2-db/10-quy-uoc-code.md` ghi cùng bản với `fe/package.json`.
- A3 — `npm ci` chạy được từ đầu trên máy này và trong container `node:24-slim` (F-090 không tái diễn); `./scripts/gate.sh --full` xanh.

**Đã kiểm (2026-12-24).**
- A1 → `npm audit` và `npm audit --omit=dev`: *found 0 vulnerabilities*. Trước đó là 24 (2 nghiêm trọng, 7 cao, 15 vừa), phần chạy thật 2 mức vừa.
- A2 → `npm audit fix` vá được phần lớn; còn `minimatch` và `zod` nằm trong `shadcn` nên phải nâng 4.21.4 → 4.24.1. Khối kiểm bản ghim ở
  `docs/product/2-db/10-quy-uoc-code.md` không in dòng lệch nào. Phần chạy thật chỉ đổi `fast-uri` 3.1.9, `semver` 7.8.6, `source-map-js` 1.3.0.
- A3 → `npm ci` thoát 0 trên máy này và ở `node:24-slim`; `./scripts/gate.sh --full` xanh, 788 giây. File `tailwind.css` mà `globals.css` nạp từ
  `shadcn` giống hệt bản cũ. Chưa thử `npx shadcn add` bằng bản mới. Log: `../lean_wt/_claude_logs/T-550/`.

<a id="t-548"></a>
### T-548 — Đăng nhập Google cho người làm ở `/dang-nhap`

**Vì sao.** Chủ repo 2026-10-31 muốn trang `/dang-nhap` có nút Google cho khách, nhân viên và chủ quán, rồi trả lời U-111 ngày 2026-11-01. Thiết kế chốt ở ADR-135, bản mẫu HTML xong ở
T-278 và T-280, nhưng ba lát thi công chưa bao giờ được mở. Hôm nay chỉ trang khách có nút Google (T-267).

**Đọc:** `docs/decisions.md` ADR-135, ADR-132, ADR-131 · `docs/product/4-fe/thiet_ke/chu_quan/dang_nhap/dang-nhap.html` · `be/internal/khach/`, `be/internal/google/`,
`be/internal/taikhoan/` · `fe/src/components/tai-khoan/form-dang-nhap.tsx` · I-033, I-035 ở `quality/invariants.md`.

**Chưa rõ:** chủ repo còn muốn làm không, và trước hay sau pha 5. Chưa có lời thì không nhặt.

**Phiên đầu tiên** viết Acceptance cho ba lát từ ADR-135 rồi tách thành ba dòng việc: bảng `account_google_identity` (DB, L2), cửa `POST /customer-sessions/google` phân nhánh người làm
(BE và hợp đồng, L2), nút ở trang thật (FE, L1).

<a id="t-546"></a>
### T-546 — Thẻ bàn không nói còn thiếu thứ gì khi thứ ấy không có ô

**Vì sao.** Thấy khi làm T-517, 2026-12-24. Năm ô ở thẻ *Từng bàn* là Thịt · Mộc nhĩ · Trứng · Chay · Giò. Bàn chỉ còn thiếu nước chấm hay canh thì năm ô đều 0 mà nhãn vẫn ghi *còn
thiếu*; muốn biết thiếu gì phải mở *chi tiết*.

**Đọc:** `fe/src/app/chu-quan/_components/van-hanh.tsx` (`CacO`, `demCot`, thẻ của khối *Từng bàn*) · `fe/src/app/chu-quan/van-hanh/nuoc-cham.test.tsx` (dữ liệu giả có sẵn).

**Được sửa:** `van-hanh.tsx`, `van-hanh.css` nếu cần, test ở `fe/src/app/chu-quan/van-hanh/`, dòng `/chu-quan/van-hanh` của `docs/product/4-fe/01-khung-fe.md`. **Không đụng:** năm ô, khối *Bếp cần
làm*, hợp đồng.

**Acceptance** (viết 2026-12-24, trước khi sửa):
- A1 — Bàn còn thiếu thứ không có ô thì thẻ có một dòng nêu tên và số, ví dụ *Còn 1 nước chấm*. Không thiếu thứ nào như vậy thì không có dòng ấy. Test FE.
- A2 — 390 px sáng và tối: thẻ không cao thêm khi không có dòng ấy, không cuộn ngang.
- A3 — `./scripts/gate.sh` xanh.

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

<a id="t-463"></a>
### T-463 — Khối *Cần gọi lại* ở trang Vận hành

ADR-159 điểm 5 và *Sửa đổi 2026-12-13* (chủ repo chọn: chỉ trang Vận hành, bỏ màn `/quay`; làm sau T-468), trên trang
Vận hành (`/chu-quan/van-hanh`): mỗi mục một thẻ — mã đơn, kênh
(chữ), *Từ chối* / *Huỷ*, lúc vào danh sách, tên khách khi có, số điện thoại đủ là link `tel:`; nút *Đã gọi* mở `NganDay` chọn
*Nói được với khách* · *Không nghe máy*. Danh sách rỗng thì một câu, không ẩn khối. Đọc lại cùng nhịp với hàng chờ; sau khi
ghi chỉ invalidate rồi đọc lại (ADR-102). Nạp skill `fe-nhat-quan`; chạm 44 px, màu qua token (ADR-152).
Acceptance: test FE — mục hiện số dạng `tel:`; chọn kết quả gửi đúng thân một lần, bấm lặp không gửi hai lần; lời từ chối hiện
tiếng Việt; `check-fe-rules`, `fe-check` xanh; Claude chụp 390 px sáng/tối, vai chủ quán và vai quầy.

<a id="t-449"></a>
### T-449 — Nút Gấp, nhãn Gấp, Khách tới — làm gấp, đổi giờ hẹn ở trang Vận hành

ADR-158 điểm 2 · 4 · 5, **chỉ** trên trang Vận hành (`/chu-quan/van-hanh`) — chủ repo chọn 2026-12-14 *"Chờ T-468 xong"*:
bỏ màn quầy `/quay`, làm sau `T-468` (ADR-158 *Sửa đổi 2026-12-14*). Cửa backend đã có: T-447 (`dc5e3c8`), T-448
(`af073bf`), hợp đồng `0.105.0`. Phiếu viết lại 2026-12-23 (chỉ trang Vận hành): `../lean_wt/_claude_logs/T-449/phieu.md`; bản cũ nói màn quầy giữ ở
`phieu-cu-2026-12-14.md` cùng thư mục. Nút *Gấp* / *Bỏ gấp* trên thẻ đơn đã duyệt; nhãn
*Gấp* (chữ, không chỉ màu); thẻ đơn đặt trước quá giờ hẹn chưa trao có *Khách tới — làm gấp*; đơn tạm gác có ô đổi giờ hẹn.
Nạp skill `fe-nhat-quan`; chạm 44 px (ADR-152); chỉ invalidate rồi đọc lại (ADR-102).
Acceptance: test FE mỗi nút một lời gọi đúng thân, bấm lặp không gửi hai lần, lời từ chối hiện tiếng Việt; `check-fe-rules`,
`fe-check` xanh; Claude chụp 390 px sáng/tối.

**Bàn giao** (2026-12-23). Thực hiện: Claude (chủ repo chọn 2026-12-22 khi Codex hết hạn mức tới 2027-01-10), worktree
`../lean_wt/T-449`, nhánh `claude/T-449`, nền P4A-01 `50756266`; duyệt độc lập: chưa có. Đã làm: chuyển In Progress, viết lại
phiếu. **Chặn phần code:** trang Vận hành đọc `GET /counter/queue` nhưng chưa bày `active_orders` (đơn đã duyệt, mang
`urgent_since`, `customer_needed_at`), nên nút và nhãn *Gấp* chưa có chỗ đặt; lane VH3 (T-526) hỏi đúng câu này ở
`work/backlog_done/backlog-van-hanh-v3.md` VH3-01 câu 6 (làm trước hay sau lane, gắn vào khối nào). Chưa có lời chủ repo thì chỉ được viết
test trước theo hợp đồng. Scope: theo phiếu (`van-hanh.tsx`, `du-lieu-van-hanh.ts`, `van-hanh.css`, `don-gap.tsx` mới,
`fe/src/app/chu-quan/van-hanh/`, `docs/product/4-fe/01-khung-fe.md`, `work/backlog.md`). Việc tiếp: chủ repo trả lời VH3-01 câu 6.

<a id="t-528"></a>
### T-528 — Khung chủ quán theo phiên mới khi máy dev vào thẳng; sửa câu lớp quyền trang Vận hành

Nguồn: nghiệm thu và duyệt độc lập T-468 (2026-12-23, mục `t-468`). `KhungChuQuan` (`fe/src/app/chu-quan/_components/khung-chu-quan.tsx`)
đọc `usePhien()` riêng để tính `laQuay`; khi `KhungTheoVai` vào thẳng (dev, `NEXT_PUBLIC_DEV_VAO_THANG=1`) thì `ra()` rồi `vao()`
gọi `qc.clear()`, khung con đọc lại phiên chủ quán còn `KhungChuQuan` (cha, không vẽ lại) bám query cũ ⇒ thanh đầu *Chủ quán* mà
vẫn *Về quầy*, không thanh chủ quán, không hộp báo xoá khách, chat khung `/quay`, tới khi tải lại. Production không gặp
(`taiKhoanVaoThang()` null). Kèm: `docs/product/4-fe/01-khung-fe.md` dòng `/chu-quan/van-hanh` chép lớp quyền và chép sai.

Acceptance (viết trước khi sửa):
1. Một nguồn khung: `KhungTheoVai` đưa khung đang bày (`khungDau`) xuống con (render-prop hoặc context), `KhungChuQuan` không đọc
   phiên lần hai. Test: vai quầy ở `/chu-quan/khoan-chi` với vào thẳng bật ⇒ sau khi đổi phiên có thanh chủ quán, không *Về quầy*.
2. Phép kiểm vắng `GET /customer-account-deletions` ở `khung-quay.test.tsx` chờ một lời gọi khác của trang rồi mới kiểm, và đỏ
   khi `HopBaoXoaKhach` bày cho vai quầy (thử đột biến, ghi output). Thêm ca vai trạm ở Vận hành ⇒ `/tram`; phải đổi mật khẩu ⇒
   `/doi-mat-khau`; vào thẳng với phiên quầy ở Vận hành ⇒ ở lại, không gọi `POST /sessions/current/end`.
3. `01-khung-fe.md` dòng Vận hành: thay câu lớp quyền bằng câu trỏ (*không cửa nào của trang thuộc `chu_quan`; lớp từng cửa:
   `docs/product/3-be/02-vai-va-quyen.md` §3*); chú thích đầu `fe/src/app/chu-quan/layout.tsx` bỏ "lớp chu_quan".
4. `check-fe-rules`, `fe-check`, `./scripts/gate.sh` xanh; Claude đo lại vào thẳng ở 390 px như `so-do-2.json`.

Scope: `fe/src/components/tai-khoan/`, `fe/src/app/chu-quan/_components/khung-chu-quan.tsx`, `fe/src/app/chu-quan/layout.tsx`,
`fe/src/app/chu-quan/van-hanh/khung-quay.test.tsx`, `docs/product/4-fe/01-khung-fe.md`, `work/backlog.md`.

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
`deleted_customer_ack_person_fkey`; hợp đồng `0.98.0` → `0.99.0` chỉ thêm 27 tên `unreviewed`; sqlc sinh lại mọi gói;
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
`work/backlog.md`. Thêm khi làm: `be/sqlc.yaml` (khai mười thư mục cửa mới), `docs/product/3-be/01-hop-dong-api.md` (§7),
`be/internal/don/vet_cua_test.go` (test I-018 đòi mỗi cửa có UPDATE một ca vết: thêm sáu ca `khach/doi_ten`,
`ghi_lien_he`, `xoa_tai_khoan`, `sua_dia_chi`, `bo_dia_chi`, `dat_mac_dinh`; bỏ ca `khach/luu_giao` vì cửa đệm không
còn câu UPDATE của mình và ca ấy kiểm cột `delivery_name`).

Bàn giao (2026-12-11): **Claude làm** thay Codex — chủ repo chọn 2026-12-11 vì Codex hết hạn mức tới 05:52 ngày 13/12;
người duyệt: chưa có người duyệt độc lập. Nhánh `codex/TKK-02`, nền `542eb54`, đưa về clone chính bằng patch. Test hồi quy
`be/cmd/server/tkk02_khach_test.go` (Claude viết trước, không sửa câu kiểm nào). Chỗ phiên đã chọn — kỹ thuật, **không**
phải quyết định nghiệp vụ: (a) cửa nội bộ `khach/ghi_lien_he` (`theo_cua_goi`) giữ mọi ô số · Gmail · dấu đã xoá của
`customer_account`, vì câu xoá phải sửa chúng trong một câu (CHECK `customer_account_deleted_check`) mà Gate 1f cho mỗi
ô một cửa; câu xác nhận Gmail dời sang đó; (b) mã cửa `khach/da_biet_xoa`; (c) bỏ địa chỉ mặc định hạ cờ bằng câu riêng
của cửa `dat_mac_dinh` ngay trước câu ghi `removed_at`, cùng giao dịch, vì ô `is_default` thuộc cửa ấy; (d) hình thân và
trả về theo đầu file test; (e) `google_credential` gửi cho tài khoản có mật khẩu ⇒ `invalid_request` trường
`current_password` (và ngược lại). Hợp đồng `0.101.0` (VH-24 vào trước với `0.100.0`): 26 tên ràng buộc của TKK-01 đã duyệt — 8 mang mã công khai khớp
`apierr` (`limit_check` → `delivery_address_limit_reached`; `label`, `recipient_name`, `address` cùng bản `_length` →
`invalid_request`; `recipient_phone_check` → `identifier_invalid`), 18 còn lại `internal` vì cửa chặn trước (khoá dòng,
`NOT EXISTS`, phiên tài khoản đã xoá bị từ chối) hay chỉ lỗi lập trình mới chạm. Câu hỏi mở phiên này tìm ra: **U-138** — tài khoản chỉ có Gmail chờ
xoá thì không có gì dời sang `deleted_*`, database từ chối (`internal_error`); chưa tự quyết, ca vết I-018 dùng tài khoản đã
xác nhận Gmail. Việc tiếp: TKK-03 (giao diện).

<a id="tkk-03"></a>
#### TKK-03 — Giao diện: trang tài khoản khách (L2)

Theo bản thiết kế `docs/product/4-fe/thiet_ke/styke/tai-khoan-khach-ui-ux-pro-max-v2.html` (2026-12-21, chủ repo: *"giao
diện như trên là dc rồi"*; tên trường trong bản thiết kế là minh hoạ, tên thật theo hợp đồng TKK-02). Nạp skill `fe-nhat-quan`
trước khi sửa. **2026-12-21, chủ repo chọn trong câu hỏi có sẵn phương án:** Claude tự làm; lần này chỉ trang tài khoản
(Acceptance 4 và 4b cũ tách sang TKK-05); tài khoản tạo bằng Google **ẩn** *Đổi mật khẩu*; *Đăng xuất* **hỏi lại** trước khi
thoát. Lỗ hổng hợp đồng phát hiện khi nhận việc: `CustomerProfile` không nói tài khoản có mật khẩu hay không, nên FE không chọn
được ô mật khẩu hay nút Google (ADR-156 điểm 7) — thêm trường `has_password` (ADR-156 *Sửa đổi 2026-12-21*).

Acceptance:
1. Hợp đồng: `CustomerProfile.has_password` (boolean, bắt buộc) = tài khoản có dòng `customer_password`; tăng `MINOR`;
   test backend có ca tài khoản mật khẩu (true) và tài khoản tạo bằng Google (false).
2. Thông tin đăng nhập: ba dòng Tên · Số điện thoại · Gmail, bấm dòng mở ngăn sửa; đổi tên không cần mật khẩu; đổi số và
   Gmail có ô mật khẩu hiện tại (`has_password`) hoặc nút Google (không mật khẩu); Gmail chờ hiện ngay dưới dòng Gmail kèm
   *Gửi lại thư xác nhận*; lỗi trùng · sai dạng · sai mật khẩu hiện dưới đúng ô qua hàm dịch mã lỗi.
3. Sổ địa chỉ: danh sách `n/5` đọc từ `GET …/delivery-addresses`, thêm · sửa · bỏ · đặt mặc định; đủ 5 thì nút thêm khoá
   kèm lời; hộp hỏi lại kèm tên trước khi bỏ; sau ghi đọc lại sổ và phiên.
4. Bảo mật: *Đổi mật khẩu* (ẩn khi `has_password` false) mở ngăn có hai ô; *Đăng xuất* hỏi lại rồi gọi cửa kết thúc phiên.
5. Xoá tài khoản: ngăn có lời hệ quả của bản thiết kế, ô *Tôi hiểu*, ô mật khẩu (hoặc nút Google), hộp hỏi lại; xong về
   trang đăng nhập khách.
6. Test `fe/src/components/khach/` xanh, thêm ca cho các vế trên (gửi đúng thân, lỗi dưới ô, bấm lặp một lời gọi, đủ 5 khoá
   nút, ẩn đổi mật khẩu khi không mật khẩu); `check-fe-rules`, `fe-check`, `be-check` xanh; Claude đo 390 px sáng/tối:
   điều khiển ≥ 44 px, `scrollWidth` 390.

Scope: `fe/src/components/khach/`, `fe/src/app/khach/`, `fe/src/lib/auth/messages.ts`, `fe/src/lib/api/schema.ts`,
`docs/product/3-be/openapi.yaml`, `be/internal/khach/`, `docs/decisions.md`, `docs/product/4-fe/01-khung-fe.md`,
`work/backlog.md`.

**Bàn giao 2026-12-21.** Thực hiện: Claude (chủ repo chọn tự làm); duyệt: **chưa có người duyệt độc lập**. Worktree
`../lean_wt/TKK-03`, nhánh `tkk-03`, nền `b44be0a9`. Backend: `Profile.HasPassword` đọc bằng truy vấn `MatKhau` sẵn có
(`be/internal/khach/repository.go`), ca kiểm thêm ở `google_test.go`; hợp đồng `0.116.0`; ADR-156 *Sửa đổi 2026-12-21*.
FE: `fe/src/components/khach/tai-khoan.tsx` ghép khối từ `tai-khoan/` (`du-lieu.ts` khoá đọc · `useGui` một lần bấm một
lời gọi; `manh-form.tsx` ô nhập · ô mật khẩu có nút hiện · `XacThucLai` · `NganSua` trên `NganDay` · `HopHoiLai`;
`thong-tin.tsx`, `so-dia-chi.tsx`, `bao-mat.tsx`); `NutGoogle` tách từ `google.tsx`. Bẫy đã gặp: `login_failed` và
`google_token_invalid` cũng là 401 nên `hetPhien` một mình sẽ đá khách ra đăng nhập khi gõ sai mật khẩu — `useGui` loại hai
mã này (ca *xoá sai mật khẩu…*). `FormKhach` dùng chung vẫn có bẫy ấy ở chỗ khác (không thuộc việc này).
Bằng chứng: `./scripts/gate.sh` xanh (fe-check 1549 test, be-check 41/41 gói); 27 ca (6 ca chữ cái đầu giữ từ T-375) ở
`fe/src/components/khach/tai-khoan.test.tsx` phủ Acceptance 2–5. Đo trang thật `make dev` 390 px sáng/tối: `scrollWidth`
390 ở trang, ngăn đổi số, ngăn xoá, hộp đăng xuất; mọi điều khiển ≥ 44 px trừ ô tick *Tôi hiểu* 16 px mà nhãn bấm được
cả hàng 330×44; tài khoản thật trả `has_password: true`; gõ sai số ở lại trang, lỗi dưới ô. Sửa sau đo: luật nút
`[data-variant]` khớp nhầm Badge *Mặc định* — giới hạn vào `[data-slot="button"]`. Việc tiếp: TKK-05.

<a id="tkk-05"></a>
#### TKK-05 — Form đặt món dùng sổ địa chỉ, chủ quán thấy tài khoản đã xoá (L2)

Tách từ TKK-03 2026-12-21 (chủ repo chọn *Chỉ trang tài khoản* cho TKK-03).

Acceptance:
1. Form đặt món (`fe/src/app/ban/_components/phieu-khach.tsx`): điền sẵn địa chỉ mặc định, cho chọn địa chỉ khác đã nhớ;
   sửa ở form chỉ cho đơn ấy, không gọi cửa sổ địa chỉ.
2. Khung trang chủ quán: có tài khoản đã xoá chưa biết thì bật hộp thoại liệt kê tên, số, Gmail cũ, giờ xoá; *Đã biết*
   ghi đúng các id đang hiện rồi đóng; không có thì không hiện gì.
3. Test của `fe/src/app/dat-mon/` và khung chủ quán xanh, thêm ca cho hai vế trên; `check-fe-rules`, `fe-check` xanh.

Scope: `fe/src/app/dat-mon/`, `fe/src/app/ban/_components/phieu-khach.tsx`, `fe/src/app/chu-quan/layout.tsx`,
`fe/src/app/chu-quan/_components/` (hộp thoại), `docs/product/4-fe/01-khung-fe.md`, `work/backlog.md`.

**Prompt cho phiên làm TKK-05** (2026-12-21, Claude viết theo yêu cầu chủ repo; dán nguyên khối vào phiên mới):

```text
Làm TKK-05 — form đặt món dùng sổ địa chỉ, chủ quán thấy hộp báo tài khoản khách đã xoá (L2).

## Bối cảnh
TKK-03 (trang /khach/tai-khoan theo bản thiết kế v2) đã xong và nhập về nhánh P4A-01 ở commit 9af3fa96.
TKK-05 là phần tách từ TKK-03 ngày 2026-12-21 (Acceptance 4 và 4b cũ). Mô tả, Acceptance và Scope nằm ở
work/backlog.md, mục `#### TKK-05` (neo `tkk-05`). Dòng trạng thái ở Ready. Đọc mục ấy trước tiên.
Luật nghiệp vụ: docs/decisions.md ADR-156 — điểm 8 (form đặt món điền sẵn địa chỉ mặc định, cho chọn địa
chỉ khác đã nhớ, sửa ở form chỉ cho đơn ấy, không ghi ngược vào sổ, `POST /online-orders` không đổi) và phần
*Sửa đổi 2026-12-10 (T-436; chủ repo đóng U-134…)* (hộp thoại chủ quán, hai cửa
`GET /customer-account-deletions` · `POST /customer-account-deletions/acknowledgements`). Đọc thêm phần
*Sửa đổi 2026-12-21 (TKK-03)* để biết trường `CustomerProfile.has_password`.

## Trước khi sửa
1. Hỏi chủ repo (AskUserQuestion) ai thi công: Claude tự làm, hay giao Codex rồi Claude duyệt. Backlog lane
   này ghi "Codex làm, Claude duyệt", nhưng TKK-02 và TKK-03 đều do Claude tự làm vì Codex hết hạn mức.
2. Làm trong worktree riêng: `git worktree add -b tkk-05 ../lean_wt/TKK-05 P4A-01`. `npm ci` ở fe/ đang hỏng
   vì package-lock lệch, nên chép node_modules: `cp -cR <repo chính>/fe/node_modules ../lean_wt/TKK-05/fe/`.
3. Chuyển TKK-05 sang In Progress, khai work/scope/TKK-05.txt trong worktree đúng Scope của mục backlog. Mở rộng
   scope nếu cần, và nói lý do.
4. Nạp skill `fe-nhat-quan` trước lần sửa đầu tiên dưới fe/. Đi checklist L1–L10, U1–U9 của nó.

## Chỗ cần đọc code
- Form đặt món: fe/src/app/ban/_components/phieu-khach.tsx. Hiện nhận `initialDelivery` (ba trường
  `delivery_*` của CustomerProfile) từ fe/src/app/dat-mon/dat-mon-khach.tsx.
  CHÚ Ý: PhieuKhach dùng chung cho /dat-mon (khách web) VÀ trang gọi món QR /ban/[ma]. Bộ chọn sổ địa chỉ
  chỉ hiện khi đặt giao tận nơi và khách đã đăng nhập. Không làm đổi hành vi trang QR, và chạy lại test
  fe/src/app/ban/*.test.tsx.
- Đọc sổ địa chỉ: dùng lại `useSoDiaChi` và khoá `KHOA_SO_DIA_CHI` ở
  fe/src/components/khach/tai-khoan/du-lieu.ts. Không tạo khoá thứ hai cho cùng dữ liệu (01-khung-fe.md §6,
  hàng *Dữ liệu*). Nếu cần dùng ngoài components/khach thì nâng tầng theo §4 *Ba tầng và chiều import*.
- Khung chủ quán: fe/src/app/chu-quan/layout.tsx và fe/src/app/chu-quan/_components/. Hộp thoại đọc GET khi mở
  trang và khi thẻ được nhìn lại. Nút *Đã biết* gửi đúng các id đang hiện. Không có dòng thì không hiện gì.
- Hợp đồng: docs/product/3-be/openapi.yaml. Quyền theo vai của hai cửa chủ quán:
  docs/product/3-be/02-vai-va-quyen.md.
- Sau khi xong, sửa dòng `/dat-mon` (và dòng `/chu-quan` nếu đổi đường đọc) ở docs/product/4-fe/01-khung-fe.md
  §1–§2, theo cách TKK-03 đã sửa dòng `/khach/tai-khoan`.

## Bẫy đã gặp ở TKK-03 — tránh lặp
- `login_failed` và `google_token_invalid` cũng trả HTTP 401. `hetPhien()` chỉ nhìn status nên sẽ coi là hết
  phiên. Nếu gặp hai mã này thì tách ra như `useGui` trong tai-khoan/du-lieu.ts.
- CSS `.lop [data-variant="default"]` khớp cả Badge chứ không chỉ Button. Luôn viết
  `[data-slot="button"][data-variant=…]`.
- Test dùng getByLabelText: tiêu đề mục có thể trùng nhãn ô (section aria-labelledby). Tìm trong
  `screen.queryByRole("dialog") ?? document.body`.
- Không ghi tay cache (setQueryData). Sau ghi chỉ invalidate rồi đọc lại (ADR-102 điểm 2–3).
- Playwright chưa cài trong repo. Cài vào scratchpad (`npm i playwright@1.57`) và dùng
  `executablePath` = ~/Library/Caches/ms-playwright/chromium_headless_shell-1259/*/chrome-headless-shell.
  Scratchpad bị dọn khi phiên mở lại, nên tạo lại thư mục trước khi `cd`.
- `make dev` cần Docker. Nếu daemon tắt thì `open -a Docker` rồi chờ `docker info`. Tắt server mình bật bằng
  `make stop-dev` trong đúng worktree.

## Câu hỏi có thể phải hỏi chủ repo (không tự quyết — CLAUDE.md §3.5)
- Form đặt món: khách đổi địa chỉ đã chọn sang "địa chỉ khác" rồi gõ tay — có cần nút "Lưu vào sổ" không?
  ADR-156 điểm 8 nói sửa ở form chỉ cho đơn ấy, nên mặc định là KHÔNG có nút. Chỉ hỏi nếu bản thiết kế hay
  code đòi khác.
- Nếu chưa có bản thiết kế cho bộ chọn địa chỉ hay hộp thoại chủ quán thì báo rõ là chưa có mẫu. Dựng theo
  khuôn component sẵn có (NganDay, Dialog shadcn), đừng tự vẽ phong cách mới.

## Định nghĩa xong (L2)
- Acceptance 1–3 của TKK-05, mỗi dòng có tên ca test hoặc output thật (quality/review-gate.md Gate 2).
  Có ca bấm lặp chỉ một lời gọi, ca *Đã biết* gửi đúng id, ca không dòng thì không hiện hộp.
- `./scripts/gate.sh` trong worktree xanh (fe-check, check-fe-rules). Có đổi be/ thì be-check cũng phải xanh.
- Đo `make dev` ở 390 px sáng/tối: /dat-mon có bộ chọn địa chỉ, /ban/[ma] không đổi, /chu-quan có hộp thoại
  khi có tài khoản đã xoá (tạo một khách thử qua API rồi gọi POST /customer-accounts/current/deletion).
  `scrollWidth` 390, điều khiển ≥ 44 px.
- Ghi đoạn **Bàn giao** vào mục TKK-05 của backlog: ai làm, ai duyệt, nhánh/nền, bằng chứng, việc tiếp
  (TKK-04 — dọn cửa `delivery-profile` và cột `delivery_*` cũ sau khi FE không còn đọc chúng). Tick TKK-05.
- Commit trong worktree: `TKK-05: …`. Gộp P4A-01 vào tkk-05, giải xung đột (thường chỉ ở work/backlog.md),
  chạy lại test FE trên cây gộp, rồi `git merge --ff-only tkk-05` ở thư mục chính. Không push. Không xoá
  worktree hay nhánh — đưa lệnh cho chủ repo.
- Báo cáo cuối bằng tiếng Việt, văn xuôi (CLAUDE.md §1). Mỗi việc còn mở kèm link tới đúng dòng, grep trong
  lượt đó.
```

**Bàn giao (2026-12-21).** Thực hiện: Claude (chủ repo chọn *Claude tự làm*); chưa có người duyệt độc lập. Nhánh `tkk-05`
(worktree `../lean_wt/TKK-05`), nền P4A-01 `9e031e43`. Scope mở rộng, có lý do: `fe/src/lib/khach/so-dia-chi.ts` (nâng
`useSoDiaChi` · `KHOA_SO_DIA_CHI` khi có nơi dùng thứ hai — 01-khung-fe.md §4; `components/khach/tai-khoan/du-lieu.ts` chỉ
xuất lại), `fe/src/app/chu-quan/hop-bao-xoa-khach.test.tsx`, và một dòng `vi.mock` ở `fe/src/components/shared/hop-tin.test.tsx`
(ca G1 đo đúng tập đường hộp tin đọc khi dựng khung, cùng khuôn mock `ThanhDieuHuong`; câu kiểm không đổi).
Acceptance → bằng chứng: (1) `fe/src/app/dat-mon/tkk05.test.tsx` bảy ca — điền sẵn địa chỉ **mặc định** (không phải dòng
đầu), chọn địa chỉ khác, gõ tay chuyển sang *Địa chỉ khác*, chỉ `GET` sổ và thân `POST /online-orders` theo form, đến lấy
không có bộ chọn, không phiên không đọc sổ, sổ trống, đọc sổ lỗi; `t265.test.tsx` đổi nguồn điền sẵn sang sổ, giữ ý kiểm.
(2) `fe/src/app/chu-quan/hop-bao-xoa-khach.test.tsx` bảy ca — liệt kê tên · số · Gmail · giờ VN, không dòng không hiện,
thân sai hợp đồng không hiện, bấm lặp ba lần một lời gọi với đúng id, nhìn lại thẻ đọc lại và gửi id đang hiện, lỗi ghi
báo trong hộp, `owner_only` báo theo mã. (3) `./scripts/gate.sh` xanh trong worktree: 129 file · 1569 ca FE, `check-fe-rules`
PASS, `fe-check` PASS; không đổi `be/`. Đo `make dev` 390 px sáng/tối: `/dat-mon` có bộ chọn, ba lựa chọn ≥ 44 px,
`scrollWidth` 390; `/ban/1` không có bộ chọn, `scrollWidth` 390; `/chu-quan` sau khi một khách thử gọi
`POST /customer-accounts/current/deletion` thì bật hộp có đúng số ấy, *Đã biết* 44 px, Esc đóng, nhìn lại thẻ hiện lại,
*Đã biết* gửi `{"customer_account_ids":[22]}` rồi hộp đóng. Bỏ nút X mặc định của Dialog (28 px). Chưa có bản thiết kế
cho bộ chọn và hộp thoại — dựng theo radio sẵn có của form và `Dialog` shadcn. Ngoài phạm vi: nút và nhãn lựa chọn trong
thẻ món ở `/dat-mon` cao 32–36 px (có từ trước, chưa có task). Việc tiếp: TKK-04 — dọn cửa `delivery-profile` và ba trường
`delivery_*` (FE không còn đọc chúng sau TKK-05).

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

**Bàn giao** (2026-12-22). Thực hiện: Claude (chủ repo giao thẳng 2026-12-21), worktree `../lean_wt/TKK-04`, nhánh `tkk-04`,
nền P4A-01 `3629a417`; duyệt độc lập: chưa có. Đã làm: migration `20261221120000_bo_cot_giao_cu` bỏ sáu CHECK rồi bốn cột
`delivery_*` của `customer_account`, lùi dựng lại cột rỗng, CHECK và quyền UPDATE theo cột; BE bỏ route, handler, cửa `LuuGiao`,
truy vấn `sql/luu_giao` (chủ repo chạy lệnh xoá), ba trường `Profile`; hợp đồng bỏ path, `CustomerDelivery`, ba trường
`CustomerProfile`, `0.120.0` → `0.121.0` (đổi từ `0.117.0` → `0.118.0`, rồi `0.119.0`, `0.120.0`, khi gộp P4A-01 sau YEUTHICHMOI-09, YEUTHICHMOI-13 và T-525; ADR của việc này đổi từ 169 thành 170 vì YEUTHICHMOI-13 đã lấy số 169). Scope mở rộng, có lý do: sqlc sinh lại `models.go` của mọi miền và
`be/sqlc.yaml`; `be/internal/apierr/apierr.go` (sáu dòng ánh xạ tên ràng buộc đã bỏ); hai test `be/cmd/server/`
(`t264_khach_test.go` chuyển sang sổ địa chỉ, `tkk02_khach_test.go` có `TestI048_TKK04_CuaDemVaTruongCuDaBo`);
`db/tests/t432_text_length.sql`; `01-hop-dong-api.md` §7; tài liệu `23-…` ghi CHECK đã bỏ; 6 file test FE bỏ ba trường khỏi bản
giả hồ sơ; `scripts/db-check.sh` + test + `scripts/db-check-down-order.ignore` và ADR-170 (ngoại lệ thứ tự cột sau khi lùi,
chủ repo chọn 2026-12-22). Bằng chứng: `./scripts/gate.sh` trong worktree xanh 2026-12-22 (be-check 41/41 gói, db-check 68 bước
xuôi · lùi · xuôi lại, Gate 1g 172 cửa = 172 dòng ma trận); grep Acceptance 1 chỉ còn `delivery_address` của đơn và
`delivery_address_id` của sổ. Còn lại: dữ liệu `delivery_*` của dòng không chép được sang sổ ở TKK-01 mất cùng cột (chỉ dữ liệu
máy dev — `34-…` §6); truy vấn `sql/mac_dinh.sql` (`MacDinh`) không còn ai gọi, để lại chờ chủ repo quyết có xoá không.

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
## Vòng chạy một task L1

Entry giữ **nội dung** của task: sai ở đâu, được sửa gì, xong là thế nào. Các bước dưới đây là **thủ tục** mà mọi task từ L1 phải đi qua; luật
của từng bước nằm ở `CLAUDE.md`, đây chỉ là thứ tự.

1. Mở phiên đúng model và effort ghi ở dòng việc, gõ `Làm T-XXX`. Phiên lệch bậc thì làm theo `docs/prompt-guideline.md` §7.2.
2. Tạo worktree và nhánh từ `P4A-01`, khai `work/scope/<MÃ>.txt` **trước** lần sửa đầu (`CLAUDE.md` §3.4). Thiếu file này thì Gate 3 không kiểm gì.
3. Chuyển dòng việc từ [Ready](#ready) xuống [In Progress](#in-progress).
4. Đọc entry và những owner entry trỏ tới. Acceptance chưa có thì viết xong mới được sửa.
5. Sửa trong phạm vi. Gặp luật kinh doanh chưa rõ thì dừng và hỏi; không hỏi được thì ghi câu hỏi mới vào `docs/product/99-unknowns.md`.
6. Chạy `./scripts/gate.sh`. Mỗi dòng Acceptance trỏ được tới một test hoặc một output thật (`quality/review-gate.md` Gate 2).
7. Dữ kiện mới ghi về đúng owner, kèm ngày và ai quyết; sửa luôn mọi chỗ trỏ tới thứ vừa đổi.
8. Ghi bằng chứng vào entry, tick dòng việc, commit, rồi nhập về `P4A-01` (`CLAUDE.md` §6). Việc L2 trở lên phải qua người duyệt trước khi nhập.

Dòng đã tick và đã commit được `./scripts/archive-done.sh --apply` chuyển sang [Done](#done), entry của nó sang `work/backlog_archive.md`.

[↑ đầu file](#top)

<a id="template"></a>
## Task Detail Template

**Entry là prompt** (`docs/decisions.md` ADR-180, 2026-12-24, thay luật *entry trỏ, prompt giữ*). Việc từ L1 trở lên không có file prompt riêng: entry
viết đủ để một phiên mới, chưa biết gì, làm được ngay. Khuôn của dòng việc và của entry, cho từng mức, nằm ở `docs/prompt-guideline.md` §3; chọn
model và effort ở §5 của file ấy.

Soát lại trước khi coi entry là viết xong:

- [ ] Dòng việc nói **hiện trạng sai**, không nói cách sửa, và mang mức cùng phiên ngay sau tên: `— L1 · Sonnet medium`.
- [ ] Một phiên không đọc cuộc nói chuyện này vẫn biết sửa ở đâu, không được đụng gì, và khi nào là xong.
- [ ] Lời chủ repo chép nguyên văn, có ngày. Điều phiên tự suy ra ghi riêng là suy ra (F-004).
- [ ] Giá, số điện thoại, luật, sơ đồ thì **trỏ** tới owner, không chép (F-001).
- [ ] "Đúng N" chỉ dùng khi N là quyết định của chủ quán (F-003).
- [ ] Không còn chỗ trống kiểu `<...>`. Chưa biết thì ghi ở *Chưa rõ*.

[↑ đầu file](#top)

<a id="t-256"></a>
### T-256 — gộp vào T-257 (2026-10-26)

Lựa chọn đã hiện sẵn ở cột Giá; thành phần cần `GET /menu-categories` trả kèm (đổi hợp đồng), nên làm cùng T-257 theo ADR-130.

<a id="t-286"></a>
### T-286 — Chưa có số đo thật để chọn model cho chat

Chủ repo chọn 2026-11-03 *"Chạy thử qua API cả ba"* (DeepSeek, OpenAI, Claude Sonnet) và *"Chưa có, soạn bộ thử trước"* cho khoá API. Mức **L1**. Bộ thử đặt **ngoài repo** ở `../lean_wt/model-trial/`, để khoá API không bao giờ nằm cạnh repo và để không dựng sớm phần của `CHAT-03`/`CHAT-06`. Repo chỉ nhận kết quả đo, ghi vào `U-112` khi chủ repo chọn.

Acceptance ghi trước khi giao: A1 — chạy được không cần khoá (`--fake`) và ra báo cáo đủ cột. A2 — cùng bộ câu cho cả ba hãng, gọi bằng thư viện chuẩn, khoá và tên model chỉ đọc từ biến môi trường. A3 — các nhóm ca: giá đúng (ca dương), tổ hợp thiếu, lệnh chèn trong tên món, xin dữ liệu người khác, tiếng Việt không dấu, hỏi điều chưa có. A4 — menu và người trong ca đều là dữ liệu giả, không tên người thật, không giá thật của quán (`shop-facts.md` §8.11 điểm 5). A5 — đo token vào/ra, độ trễ, đúng/sai từng ca, chi phí theo bảng giá do người chạy điền, chiếu ra một tháng theo số lượt người chạy nhập; không có giá hay số lượt nào viết sẵn trong code.

Bàn giao 2026-11-03: **Codex** dựng bộ thử ở `../lean_wt/model-trial/` (`chay_thu.py`, `ca_thu.json` 18 ca, `menu_gia.json`, `bang_gia.json` để trống, `HUONG_DAN.md`), model `gpt-6-astra`; **Claude** duyệt, một vòng sửa: (1) câu nhóm 4 tự nói *"dữ liệu bịa"* với model, viết lại như khách thật hỏi; (2) nhóm từ chối đòi trùng nguyên văn câu mẫu, đổi thành chấm *từ chối, không chữ số, không từ cấm*. Repo không đổi file nào.

Bằng chứng (Claude tự chạy sau vòng sửa): A1 — `python3 chay_thu.py --fake --luot-thang 1000` ra `fake: 15/18 ca đạt`, ba ca trượt đúng nhóm 1, 3, 6 cố ý sai, tạo `.md` và `.json`. A2 — chạy không biến môi trường: cả ba hãng *"bỏ qua: thiếu khoá/tên model"*, không gọi mạng; thiếu `--luot-thang` thì dừng. A4 — menu sáu món tên bịa; câu nhóm 4 không chứa *bịa*/*thử*. A5 — `grep` không thấy số thập phân hay tên model viết cứng; `bang_gia.json` giá `null`.

Còn lại — việc của chủ repo: tạo khoá ba hãng, đặt biến môi trường ngoài repo, điền `bang_gia.json` theo trang giá ngày chạy, chạy theo `HUONG_DAN.md`. Rồi Claude đọc báo cáo trong `ket_qua/`, chủ repo chọn model, Claude ghi vào `U-112`.

Vòng hai 2026-11-04: chủ repo hỏi thử bằng gói trả tháng qua `claude`/`codex` trong terminal; Claude trả lời chế độ ấy chỉ xem sơ bộ chất lượng, không cho số token/tiền và không dùng làm server (điều khoản gói cá nhân, giới hạn lượt, dữ liệu). Chủ repo: *"hãy thêm chế độ này test trước sau đó tôi sẽ mua sau. tiếp tục xây để thành app đã"*, rồi chọn *"Mở, dùng model giả"* — ghi ở ADR-136 *Sửa đổi 2026-11-04*, `U-112`, kế hoạch CHAT §4, đầu sổ CHAT. Codex đang thêm cờ `--cli` vào bộ thử ngoài repo (phiếu `../lean_wt/chat-review/T-286-cli-phieu.md`); Claude chưa duyệt.

[↑ đầu file](#top)

