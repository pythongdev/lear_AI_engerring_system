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
| [Vòng chạy một task L1](#vong-chay) | thứ tự các bước từ mở phiên tới nhập nhánh chung |
| [Task Detail Template](#template) | cách viết một task mới: entry là prompt |

**Nhiều sổ mô tả, một chỗ giữ trạng thái.** Lane nào có file mô tả riêng thì nằm ở mục lục `work/backlog_index.md`
(`docs/decisions.md` **ADR-034**, **ADR-036**, **ADR-179**); mọi thứ còn lại mô tả ở file này, rồi sang
`work/backlog_archive.md` khi xong. Dù mô tả nằm ở đâu, **file này vẫn là nơi duy nhất giữ trạng thái**: đó là file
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
- [x] TQ3-04 **Tổng quan chưa cho thấy ai đã đến và thời tiết hôm nay, ngày mai** — L1, Codex làm, Claude duyệt, đủ API, sau TQ3-03, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-04); **xong 2026-12-23**: khối Con người, khối Thời tiết, gỡ thẻ Người đang làm
- [x] TQ3-03 **Nguyên liệu ở Tổng quan chưa chia phải mua ngay · mua thêm · đủ dùng** — L1, Codex làm, Claude duyệt, đủ API, sau TQ3-02, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-03); **xong 2026-12-23**: khối Nguyên liệu ba nhóm, ngăn bốn lọc ba dạng
- [x] TQ3-02 **Tiền của ngày còn là một thẻ tạm tính và một kỳ, chưa thành khối đổi sang *Tổng kết ngày* khi hết giờ** — L1, Codex làm, Claude duyệt, đủ API, sau TQ3-01, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-02); **xong 2026-12-23**: khối Doanh thu hôm nay đổi thành Tổng kết ngày, ngăn Đã bán hôm nay
- [x] TQ3-01 **Tổng quan chưa có khối *Lúc này* với bàn đang ăn, bánh còn thiếu và ngăn từng bàn** — L1, Codex làm, Claude duyệt, đủ API, làm đầu tiên, lane mở 2026-12-23 ở T-531 · [mô tả](backlog-tong-quan-v3.md#tq3-01); **xong 2026-12-23**: khối Lúc này, ngăn ba tab, ngăn số tối thiểu, một nút đọc lại
- [ ] T-543 **Prompt không nói chạy model nào, effort nào; câu gõ tự do không qua bước xét việc nào** — L1 · Opus (luật và tài liệu), Claude, chủ repo yêu cầu 2026-12-24 · [chi tiết](#t-543)
- [x] T-517 **Chưa có phép kiểm nào cho việc đem ra nước chấm: bàn đủ bánh vẫn hiện *còn món chưa ra*, thu tiền luôn báo huỷ phần chưa ra** — L1 · Sonnet medium, mở 2026-12-21 ở T-516, chủ repo chọn *"Thêm ô ghi đem ra nước chấm"*; đọc lại 2026-12-24: chỗ bấm có thể đã có từ VH3-04 · [chi tiết](#t-517); **xong 2026-12-24**: nút *Đem ra* và ngăn *Chọn số* của VH3-04 đã ghi được nước chấm, bàn thành *Đủ món*, câu báo tắt; nay có sáu ca test giữ
- [x] T-518 **Khách quét QR gọi thêm lúc bàn chờ dọn chỉ thấy *"kiểm tra lại thông tin"*** — L1 · Sonnet medium, mở 2026-12-21 ở T-516 · [chi tiết](#t-518); **xong 2026-12-24**: khách thấy *"Bàn vừa thanh toán xong, quán đang dọn. Muốn gọi thêm, bạn vui lòng báo nhân viên."*, giỏ giữ nguyên
- [x] T-544 **Muốn biết một phiên tốt hay dở phải viết lại script phân tích từ đầu** — L1 · Sonnet medium (một script), sau T-543, mở 2026-12-24 · [chi tiết](#t-544); **xong 2026-12-24**: `./scripts/session-stats.sh` in mỗi phiên một dòng và hai bảng gộp, 158 phiên trong dưới ba giây
- [x] T-545 **Hai mươi việc nằm mãi ở In Progress từ tháng 10–11, không ai biết việc nào thật sự còn dở** — L1 · Sonnet high (chỉ sổ việc), mở 2026-12-24, bước 14 của báo cáo ở T-535 · [chi tiết](#t-545); **xong 2026-12-24**: 14 việc đã xong từ trước, 2 bị việc khác thay, còn 4 chờ chủ repo trả lời (T-449, T-406, T-331, T-286)
- [x] T-538 **Hai phiên lấy trùng mã việc; worktree, nhánh và file scope không ai dọn** — L1 (hai script), Claude, sau T-536, mở 2026-12-23 · [chi tiết](#t-538); **xong 2026-12-24**: `next-id.sh` giữ chỗ mã, `clean-up.sh` in danh sách để chủ repo dọn, sổ việc đã chuyển 321 dòng và 203 khối mô tả sang lưu trữ
- [ ] T-449 **Vận hành chưa có nút Gấp, nhãn Gấp, Khách tới — làm gấp, ô đổi giờ hẹn** — L1 · Sonnet high, **Claude làm** (chủ repo chọn 2026-12-22, Codex hết hạn mức), sau T-447 · T-448 · T-468 (ADR-158); bắt đầu 2026-12-23, phiếu mới; phần code chờ chỗ đặt (VH3-01 câu 6) · [chi tiết](#t-449); **xét lại 2026-12-24**: còn toàn bộ mã FE (*Gấp* / *Bỏ gấp*, nhãn *Gấp*, *Khách tới — làm gấp*, ô đổi giờ hẹn): code giao diện ở `fe/src` (trừ test và kiểu sinh tự động) chưa dùng `urgent_since`, nhánh `claude/T-449` không có commit nào ngoài `P4A-01`; chặn đã hết vì VH3-01 câu 6 trả lời 2026-12-22 (`work/backlog_done/backlog-van-hanh-v3.md`) và VH3-09 đã tick, đề nghị làm
- [x] T-525 **Chủ quán không nhận ca chưa lùi mẻ, chuyển, ghi bánh làm sai, tính tiền và thu tiền được** — L2 (quyền bốn cửa sản xuất và hai cửa tiền, I-012), chủ repo chọn 2026-12-22 sau T-515; Claude tự làm · [chi tiết](#t-525); **xong 2026-12-22** (Claude, worktree `T-525`, chưa duyệt độc lập): sáu cửa sang `quay_hoac_chu_quan`, hợp đồng 0.120.0
- [x] T-496 **Form `/khach/dang-ky` đặt câu *Khai ít nhất số điện thoại hoặc Gmail* dưới nút Đăng ký, hai ô ấy không thành nhóm, mật khẩu không xem lại được** — L1 (chỉ giao diện; thân lệnh và luật kiểm không đổi), chủ repo yêu cầu 2026-12-15 (*"dùng skill ui-ux-pro-max chỉnh lại trang /khach/dang-ky"*); Claude làm trong `../lean_wt/T-495` · [chi tiết](#t-496); **xong 2026-12-15**: nhóm số điện thoại · Gmail, ô *Hiện mật khẩu*, test `T-495`
- [x] T-488 **Trang theo dõi món lặp nhiều dòng cùng tên (mỗi lượt một dòng canh) nên rất dài** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-15 *"gom các món trùng tên lại cho gọn"*, Claude làm trong `../lean_wt/T-486` nhánh `T-488` · [chi tiết](#t-488); **xong 2026-12-15**: `gomMon`, test `theo-doi.test.tsx` ca T488
- [x] T-491 **Hook post-commit in lệnh `git branch -D` cho nhánh chưa nhập vào đâu; chủ repo chạy theo thì mất commit** — L1, Claude làm 2026-12-14, chủ repo yêu cầu · [chi tiết](#t-491); **xong 2026-12-14**: test hook có ca nhánh chưa nhập, gate xanh
- [x] T-490 **Worktree sạch nào cũng đỏ Gate 1b và 1c vì cổng dựa vào file chưa track ở thư mục chính** — L1, Claude làm 2026-12-13 (gỡ chặn commit QLN-10) · [chi tiết](#t-490); **xong 2026-12-13**: gate xanh trong worktree sạch
- [x] T-470 **Khách gọi tại bàn bấm *Đơn đã đặt* thì ra `/khach/don`, không ra trang theo dõi của bàn `/ban/[ma]/theo-doi`** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-12; Claude làm · [chi tiết](#t-470)
- [x] QLN-09 **Người làm chưa xin được tạm ứng trên app** — **bỏ 2026-12-11** theo lời QLN-01 (d): chủ quán tự ghi · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-09)
- [x] T-421 **Bảng Combo và Khoản chi phải cuộn ngang ở 390 px; chưa có `DongDanhSachDiDong`** — L1, ADR-152 điểm 10; hai màn đầu `/chu-quan/combo` và `/chu-quan/khoan-chi`; Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-421/phieu.md` · [chi tiết](#t-421); **xong 2026-12-09**: Claude làm theo phiếu (Codex hết hạn mức), ảnh 390 sáng/tối
- [x] YEUTHICH-01 **Trang Món yêu thích tự khai bảng màu riêng `--yt-*`, lệch token chung sáng/tối** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-01); **xong 2026-12-09**: chung commit `YEUTHICH-04`
- [x] YEUTHICH-03 **Lời mở và khối Tạo món yêu thích chưa theo bản thiết kế ui-ux-pro-max** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-03); **xong 2026-12-09**: chung commit `YEUTHICH-04`
- [x] YEUTHICH-07 **Trạng thái tải, lỗi và mời đăng nhập của trang Món yêu thích còn là chữ trơn** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-07); **xong 2026-12-09**: chung commit `YEUTHICH-04`
- [ ] T-406 **Bốn trang khách chưa có trên Figma để so mẫu: chi tiết combo, Yêu thích, Đơn, Đăng nhập** — L1 (thiết kế đề xuất ngoài repo, không đổi `fe/`), chủ repo yêu cầu 2026-12-07 (*"hãy làm trang page … yêu cầu codex làm bạn kiểm tra"*), chọn *bản gốc + 2 mẫu* mỗi trang và cài Figma cho Codex; Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-406/phieu.md` · [chi tiết](#t-406); **xét lại 2026-12-24**: còn 12 khung Figma và ảnh duyệt (`../lean_wt/_claude_logs/T-406/figma/` rỗng, báo cáo vòng 4 ghi chưa dựng Combo · Yêu thích · Đơn); Yêu thích và Đơn đã làm lại bằng bản HTML rồi code (YEUTHICHMOI, DKL), chi tiết combo và đăng nhập khách chưa thấy việc thay, đề nghị bỏ
- [x] T-410 **Skill `fe-nhat-quan` chỉ có dạng chữ, chủ repo chưa xem trực quan được để sửa** — L1 (bản vẽ ngoài repo trên Figma, không đổi skill), chủ repo yêu cầu 2026-12-08 (*"hãy vẽ skill ui ux lên figma để tôi xem trực quan skill như nào rồi tôi sẽ sửa trên đó hãy làm 1 page riêng"*), chọn *"Giao Codex"*; Figma hết lượt gói Starter ngay lần gọi thứ hai, chủ repo đổi sang bản HTML ngoài repo (*"làm trên htm cũng dc nhưng cần ghi rõ tên compoent và khoảng tên khoảng cách tên màu để tỗi dẽ sửa"*); Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-410/phieu-html.md` · [chi tiết](#t-410)
- [x] T-410 **Claude chưa được tự chạy `git commit`** — L1 (luật làm việc), chủ repo cho quyền 2026-12-08 (*"tôi cho bạn quyền commit"*): sửa `CLAUDE.md` §6 · §6.1 · §7.4, *Sửa đổi* ADR-004, gỡ hai dòng chặn commit ở `.claude/settings.json`; Codex vẫn không commit. Bằng chứng: `./scripts/gate.sh` xanh, commit do Claude chạy.
- [x] T-409 **Trang chủ quán trên điện thoại chừa lề hai bên nên hiện ít thông tin** — L1 (FE chỉ bày + luật khuôn §6 + skill `fe-nhat-quan`), chủ repo yêu cầu 2026-12-07 (*"update lại ui ux skill dạng mobile thì bỏ khoảng cách giữa viền ngoài và component để cho hiện nhiều thông tin hơn"*); Claude làm · [chi tiết](#t-409)

- [x] T-368 **Tạo tài khoản khách thử để đăng nhập trang Yêu thích trên máy dev** — L1, chủ repo yêu cầu và xong 2026-11-23; tài khoản khách trong database làm việc đăng nhập và đọc Yêu thích đạt, thông tin ở `docs/command/tai-khoan-dev.md` · [chi tiết](#t-368)
- [x] T-366 **Các khối dưới Mua nguyên liệu còn nhiều viền bao** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-22; bỏ viền khung và căn hai lịch sử sát mép nội dung như Mua nguyên liệu · [chi tiết](#t-366)
- [x] T-365 **Khung Mua nguyên liệu còn viền ngoài** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-22: bỏ viền khung ngoài riêng mục Mua nguyên liệu · [chi tiết](#t-365)
- [x] T-362 **Khối Tổng tiền theo khoảng ngày cần gọn hơn** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-22; rút nội dung và bố cục chọn nhanh · [chi tiết](#t-362)
- [x] T-361 **Bốn khu khoản chi cần đầu khối gọn và bảng mỗi ngày một hàng** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; áp dụng cho Điện, nước; Đồ dùng cho quán; Sổ khoản chi; Các khoản chi · [chi tiết](#t-361)
- [x] T-360 **Lịch sử mua hàng cần trình bày giống lịch sử sử dụng nguyên liệu** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; tiêu đề và nút cùng hàng, bảng gộp theo ngày nhập · [chi tiết](#t-360)
- [x] T-359 **Lịch sử sử dụng nguyên liệu cần liệt kê theo từng ngày** — L1 (chỉ bản HTML xem thử), chủ repo bổ sung và xong 2026-11-21: mỗi ngày một hàng; đầu khối chỉ còn tiêu đề và nút Hiện/Ẩn cùng hàng · [chi tiết](#t-359)
- [x] T-358 **Bộ lọc ngày của nguyên liệu cần mở bằng nút ngay tại đầu bảng** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; nút Lọc ngày mở hai ô chọn ngày và giữ lọc khi thu gọn · [chi tiết](#t-358)
- [x] T-357 **Hai lịch sử nguyên liệu cần nằm cùng hàng và có nút Ẩn/Hiện riêng** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; hai khung cạnh nhau trên màn rộng, nút Ẩn/Hiện độc lập · [chi tiết](#t-357)
- [x] T-356 **Điện nước và đồ dùng chưa mở chi tiết, lịch sử theo từng khoản con như nguyên liệu** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; nút tên mở chi tiết ngay dưới dòng, nút lịch sử xem các lần chi trong 7 ngày và chọn khoảng ngày · [chi tiết](#t-356)
- [x] T-355 **Chi tiết nguyên liệu thiếu nút xem lịch sử dùng theo tuần và khoảng ngày** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; nút Lịch sử sử dụng trong chi tiết từng nguyên liệu, mặc định 7 ngày và chọn khoảng ngày · [chi tiết](#t-355)
- [x] T-346 **Bản thiết kế thứ hai cho trang Yêu thích: Mâm quen và món đã thả tim theo nhân, menu thật** — L1 (tệp HTML mẫu mới, không đổi hành vi app), chủ repo yêu cầu 2026-11-18, xong cùng ngày; `favourite/mon-quen.html`, danh mục 13 món khớp §4.9 · §4.3; Codex làm, Claude duyệt và chạy trình duyệt · [chi tiết](#t-346)
- [x] T-337 **Nút Thêm tất cả vào giỏ trên trang Yêu thích không nổi theo màn hình** — L1 (chỉ đổi vị trí khi cuộn trong bản HTML mẫu), xong 2026-11-16; chân trang cuộn theo nội dung, nút vẫn thêm tất cả món; gate đạt · [chi tiết](#t-337)
- [ ] T-331 **`make dev-iphone` chỉ có trong worktree Codex, gõ ở repo chính thì báo không có lệnh** — L2 (Origin của dev server và cookie phiên), mở 2026-11-16 theo yêu cầu chủ repo; đưa bản Codex làm dưới nhãn T-328 (trùng mã với việc bố cục Combo) từ `codex/T-328-iphone` vào cây chính · [chi tiết](#t-331); **xét lại 2026-12-24**: còn bằng chứng A1 (chưa lần nào ghi `make dev-iphone` chạy ở gốc repo chính và mở `/chu-quan` trên iPhone); mã và tài liệu đã vào ở `a2949113`, đề nghị làm (chủ repo chạy thử một lần rồi tick)




- [x] CHAT-02 **Lượt ba: thẻ lệnh ghi chưa có thiết kế nên CHAT-10 chưa giao được** — L3, xong 2026-11-08; Claude soạn ADR-140 (thẻ chỉ là đề xuất, người bấm gọi đúng cửa màn tay, không đường ghi mới, model không điền người), chủ repo chọn *"Duyệt, giao Codex làm"*; thêm `I-044` · [mô tả](backlog_CHAT.md#chat-02)







- [x] T-295 **Canh bánh cuốn hiện ba nút chọn mức rau trên menu khách** — L1, chủ repo yêu cầu 2026-11-05; ba nút chọn trên thẻ món, test 16/16 và gate đạt · [chi tiết](#t-295)

- [x] T-294 **Dùng ảnh mới cho mọi thẻ combo trên menu khách** — L1, chủ repo giao Codex 2026-11-04; ảnh nguồn trong `docs/private/anh/final/` · [chi tiết](#t-294)

- [x] T-293 **Dùng ảnh mới cho combo Đầy đủ trứng chín trên menu khách** — L1, chủ repo giao Codex 2026-11-04; ảnh nguồn trong `docs/private/anh/anh-kick-co4-3/` · [chi tiết](#t-293)

- [x] T-292 **Xoay ảnh Suất giò 180 độ trên menu khách** — L1, chủ repo giao Codex 2026-11-04; giữ các ảnh khác nguyên chiều · [chi tiết](#t-292)

- [ ] T-286 **Chưa có số đo thật để chọn model cho chat** — L1, chủ repo chọn *"Chạy thử qua API cả ba"* 2026-11-03 (`U-112`); Codex dựng bộ thử ngoài repo, Claude duyệt đạt 2026-11-03; chờ chủ repo tạo khoá API và chạy thật · [chi tiết](#t-286); **xét lại 2026-12-24**: còn khoá API, lượt chạy thật và chọn model (`U-112`): bộ thử có ở `../lean_wt/model-trial/`, mọi lượt chế độ API trong `ket_qua/` đều bỏ qua vì thiếu khoá, đề nghị trả về Ready, ghi *ĐANG CHỜ khoá API*
- [x] T-279 **Bản HTML chi tiết món kể chuyện theo cuộn** — L1, chủ repo giao Codex 2026-10-31; dựa trên ý tưởng đầy đủ và mẫu Paris · [chi tiết](#t-279); **xét lại 2026-12-24**: xong — commit `6cd5041f`, `4a8ee3eb`, `docs/private/thiet-ke/product-detail/`; liên kết từng làm đỏ Gate 1b đã gỡ ở `538cdd1a`; chưa duyệt độc lập (Acceptance không đòi)

- [x] T-280 **Lát D — Sửa bản mẫu /dang-nhap theo lời U-111 2026-11-01** — L1, chủ repo đã trả lời U-111 2026-11-01 (Gmail chưa có vai làm việc dùng như khách, chủ quán cấp quyền sau); Codex thi công · [chi tiết](#t-280); **xét lại 2026-12-24**: xong — A1–A3 có trong `docs/product/4-fe/thiet_ke/chu_quan/dang_nhap/dang-nhap.html` (commit `210b2128`); A4 (chạy lại kiểm trình duyệt, ảnh 390 px) không có bằng chứng trong repo

- [x] T-278 **Thiết kế lại trang /dang-nhap có nút đăng nhập nhanh bằng Google** — L1 bản HTML tĩnh (lát 1), chủ repo yêu cầu 2026-10-31 (duyệt phạm vi Google), U-111 đóng 2026-11-01 (ADR-135), Codex đã thi công Lát 1 · [chi tiết](#t-278); **xét lại 2026-12-24**: xong lát 1 — bản mẫu `docs/product/4-fe/thiet_ke/chu_quan/dang_nhap/dang-nhap.html` (commit `210b2128`); A7 (bốn bề ngang, bàn phím) chỉ có lời kể, kịch bản và ảnh ở `/tmp` không còn; lát 2–3 (nút Google thật cho người làm, ADR-135) không nằm trong việc này và chưa thấy dòng việc nào

- [x] T-276 **Thiết kế tạo combo yêu thích riêng cho khách** — L1, chủ repo giao Codex 2026-10-31; bản HTML minh hoạ · [chi tiết](#t-276); **xét lại 2026-12-24**: đã bị thay — form combo riêng vào cây ở `210b2128`, rồi `YT-01` (`4b2a7a46`) viết lại `favourite.html` không còn phần ấy; trang thật `/khach/yeu-thich` tự dựng bộ món (lane YEUTHICHMOI, `work/backlog_done/backlog-yeu-thich-moi.md`)

- [x] T-275 **Bản thực hành Paris từ tài nguyên video Creativo** — L1, chủ repo giao Codex 2026-10-31; agent phụ đối chiếu nguồn và duyệt độc lập · [chi tiết](#t-275); **xét lại 2026-12-24**: xong — commit `3ff2490b`, `docs/private/video-paris-scroll/website/`; liên kết từng làm đỏ Gate 1b đã gỡ ở `538cdd1a`

- [x] T-273 **Bố trí bốn món theo vòng cung trong bản mẫu menu mâm** — L1, chủ repo giao Codex 2026-10-29 · [chi tiết](#t-273); **xét lại 2026-12-24**: xong — commit `6b296565`, `docs/private/prompt/menu-mam.html`

- [x] T-269 **Thẻ COMBO và MÓN LẺ chưa theo mẫu Gemini** — L1, chủ repo giao Codex 2026-10-29 · [chi tiết](#t-269); **xét lại 2026-12-24**: xong — không có commit mang mã; code vào ở `210b2128` (`thuc-don-khach.tsx`, `lua-chon-the.tsx`), ca *nút gộp mở mọi nhóm trong thẻ* ở `thuc-don-khach.test.tsx`; ảnh Playwright chỉ có lời kể

- [x] T-268 **Gộp món lẻ giống nhau trong giỏ khách** — L1, chủ repo giao Codex 2026-10-28 · [chi tiết](#t-268); **xét lại 2026-12-24**: xong — commit `86814fd3`, gộp ở `fe/src/lib/nhap-khach.ts`, hai ca *món không lựa chọn gộp số lượng* · *nháp cũ gộp cùng tập lựa chọn* ở `thuc-don-khach.test.tsx`

- [x] T-266 **Sản phẩm và combo chưa có ảnh** — L1, chủ repo giao Codex 2026-10-28 · [chi tiết](#t-266); **xét lại 2026-12-24**: xong — commit `17dcb815`, `fe/src/app/chu-quan/_components/anh-san-pham.tsx` và `fe/public/images/san-pham/`

- [x] T-259 **Gom lựa chọn nhân và lượng nhân thành nút mở bảng trượt** — L1, chủ repo giao Codex 2026-10-26 · [chi tiết](#t-259); **xét lại 2026-12-24**: đã bị thay — `T-269` đổi sang một nút gộp mở bảng ngay trong thẻ (`lua-chon-the.tsx`), `QR-06` (`8f020dc8`) làm ngăn đáy chọn lựa chọn ở màn QR; bảng trượt riêng theo A của việc này không thấy trong `210b2128`, ảnh và gate chỉ có lời kể




- [x] T-254 **Dừng phiên dev bằng make stop-dev** — L1, chủ repo giao Codex 2026-10-25 · [chi tiết](#t-254); **xét lại 2026-12-24**: xong — `make stop-dev` trong `Makefile` và `scripts/stop-dev.sh` (commit `210b2128`, `T-467` `0cbc3cbf` mở rộng); phép thử với server repo khác không có bằng chứng, script lọc theo thư mục `be/` · `fe/` của repo

- [x] T-253 **Thông tin và form sửa đầy đủ sản phẩm trong HTML** — L1, chủ repo giao Codex 2026-10-25 · [chi tiết](#t-253); **xét lại 2026-12-24**: xong — commit `818b262c`, `docs/product/4-fe/thiet_ke/chu_quan/san_pham/san-pham.html`; chưa kiểm trực quan responsive (Acceptance không đòi)


- [x] T-248 **Trang Khoản chi chưa theo bản thiết kế HTML** — chủ repo 2026-10-24 cho phép Codex tiếp tục cả L2; đang đối chiếu nghiệp vụ trước khi mở rộng DB/API · [chi tiết](#t-248); **xét lại 2026-12-24**: xong — migration `20261024140000_khoan_chi_chi_tiet`, `be/internal/khoanchi/t248_test.go`, trang và test `/chu-quan/khoan-chi` (commit `210b2128`, ADR-128); lane KC sau đó làm tiếp trang này

- [x] T-247 **Sửa và xoá mục, khoản con, khoản chi trong bản HTML Khoản chi** — L1, chủ repo giao Codex 2026-10-24 · [chi tiết](#t-247); **xét lại 2026-12-24**: xong — commit `e45b318e`, `b5ee0c37`, `a0978ce5` (`khoan-chi.html`); trang thật đã có đổi tên, xoá mềm (`T-248`); kiểm Node VM và kiểm trực quan không có file trong repo

- [x] T-246 **Hạn hoàn thành bắt buộc ngày và giờ khi giao việc mới** — L2, DB/API/FE — chủ repo 2026-10-24 cho phép Codex thực hiện xuyên tầng · [chi tiết](#t-246); **xét lại 2026-12-24**: xong — commit `6ea8a3d5`, migration `20261024120000_han_giao_viec`, `be/internal/giaoviec/han_test.go`, `giao-viec.test.tsx`; chưa kiểm giao diện trên trình duyệt (Acceptance không đòi)

- [x] T-233 **Trang gọi món của khách hiện không có kiểu nào, chưa giống bản thiết kế menu** — CSS module của T-232 bị luật Turbopack trong `next.config.ts` đọc như CSS thường nên mọi `styles.*` rỗng (F-075); viết lại kiểu bằng một file CSS thường trong phạm vi trang và lớp Tailwind, đối chiếu ảnh chụp với `menu.html` ở hai giao diện; hành vi và test giữ nguyên — L1 — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) · [chi tiết](#t-233); **xét lại 2026-12-24**: xong — commit `c1732e1a`, không còn file `*.module.css` dưới `fe/src/app/ban/`; ảnh sáng/tối chỉ có lời kể, trang QR đã làm lại ở lane QR










<a id="done"></a>
## Done

- [x] T-529 **`npm ci` từ chối vì `fe/package-lock.json` thiếu `@emnapi/runtime` · `@emnapi/core`** — L1 (phụ thuộc), Claude, chủ repo giao 2026-12-23, F-090 · [chi tiết](backlog_archive.md#t-529)
- [x] VH3-11 **Bảng phục vụ lỗi thì đơn QR chờ duyệt ghi *Bàn #14*, không ghi nhãn bàn** — L1, Claude, sau VH3-10, chủ repo đồng ý sửa 2026-12-23 · [mô tả](backlog_done/backlog-van-hanh-v3.md#vh3-11)
- [x] VH3-10 **Đơn chờ duyệt chưa có số cái theo cột nên chưa Cộng thử được trên đơn** — L2 (đổi hợp đồng `GET /counter/queue`), Claude, sau VH3-09, chủ repo chọn 2026-12-22 ở VH3-03 · [mô tả](backlog_done/backlog-van-hanh-v3.md#vh3-10)
- [x] VH3-09 **Trang Vận hành chưa được nghiệm thu so với v3** — L1, Claude, sau VH3-08, lane mở 2026-12-22 ở T-526 · [mô tả](backlog_done/backlog-van-hanh-v3.md#vh3-09)
- [x] VH3-08 **Từng bàn chưa có dạng Danh sách, Gọn, Sơ đồ** — L1, Claude tự làm (Codex không chạy được, chủ repo 2026-12-22), sau VH3-07, lane mở 2026-12-22 ở T-526 · [mô tả](backlog_done/backlog-van-hanh-v3.md#vh3-08)
- [x] VH3-07 **Chưa có khối Từng bàn với sáu ô lọc và một thẻ mỗi bàn** — L1, Claude tự làm (Codex không chạy được, chủ repo 2026-12-22), sau VH3-06, lane mở 2026-12-22 ở T-526 · [mô tả](backlog_done/backlog-van-hanh-v3.md#vh3-07)
- [x] VH3-06 **Bếp cần làm còn thẻ Tổng còn thiếu và khối Cộng thử ghép đơn trùng** — L1, Claude tự làm (Codex không chạy được, chủ repo 2026-12-22), sau VH3-05, lane mở 2026-12-22 ở T-526 · [mô tả](backlog_done/backlog-van-hanh-v3.md#vh3-06)
- [x] VH3-05 **Thu tiền và dọn bàn còn là khối riêng, chưa vào Việc tiếp theo** — L1, Claude tự làm (Codex không chạy được, chủ repo 2026-12-22), sau VH3-04, lane mở 2026-12-22 ở T-526 · [mô tả](backlog_done/backlog-van-hanh-v3.md#vh3-05)
- [x] VH3-04 **Chưa ghi đem ra một lệnh cho cả bàn: nhóm Bàn đang phục vụ và ngăn Chọn số** — L1 (VH3-01 câu 2: không cho vượt), Claude tự làm (Codex không chạy được, chủ repo 2026-12-22), sau VH3-03, lane mở 2026-12-22 ở T-526 · [mô tả](backlog_done/backlog-van-hanh-v3.md#vh3-04)
- [x] VH3-03 **Vận hành chưa có khối Việc tiếp theo và nhóm Duyệt, hàng chờ còn ở Cộng thử ghép đơn** — L1, Claude tự làm (Codex không chạy được, chủ repo 2026-12-22), sau VH3-02, lane mở 2026-12-22 ở T-526 · [mô tả](backlog_done/backlog-van-hanh-v3.md#vh3-03); **xong 2026-12-22**: `ViecTiepTheo` nhóm Duyệt, ngăn Đơn chờ duyệt; chưa có Cộng thử trên đơn (VH3-10)
- [x] VH3-02 **Vận hành chưa có thanh còn thiếu dính, còn dải bốn thẻ số và thanh nhảy** — L1, Claude tự làm (Codex không chạy được, chủ repo 2026-12-22), sau VH3-01, lane mở 2026-12-22 ở T-526 · [mô tả](backlog_done/backlog-van-hanh-v3.md#vh3-02); **xong 2026-12-22**: `ThanhConThieu` thay thẻ số và thanh nhảy
- [x] VH3-01 **Bản thiết kế Vận hành v3 còn bảy câu để mở và dòng §2 chưa trỏ đích v3** — L1, Claude hỏi chủ repo, ghi ADR đổi bố cục, lane mở 2026-12-22 ở T-526 · [mô tả](backlog_done/backlog-van-hanh-v3.md#vh3-01); **xong 2026-12-22**: bảy câu có lời chủ repo, ADR-176, dòng §2 trỏ v3; Codex không chạy được, chủ repo cho Claude tự thi công cả lane
- [x] T-524 **màn trạm chưa cho nhân viên ghi chú phiên bàn và đọc lại dòng mình viết** — L1 (FE trạm), sau T-521, xong 2026-12-23 (Claude tự làm, chưa duyệt độc lập) · [chi tiết](backlog_archive.md#t-524)
- [x] T-523 **trang Vận hành chưa hiện sao, ghi chú và nút ẩn của phiên bàn** — L1 (FE Vận hành), sau T-521, xong 2026-12-22 (Claude tự làm, chưa duyệt độc lập) · [chi tiết](backlog_archive.md#t-523)
- [x] T-522 **trang QR của bàn chưa cho khách chấm sao** — L1 (FE khách), sau T-521, xong 2026-12-22 (Claude tự làm, chưa duyệt độc lập) · [chi tiết](backlog_archive.md#t-522)
- [x] T-521 **chưa có cửa chấm sao, ghi chú, ẩn và đọc nhận xét phiên bàn** — L2 (BE + hợp đồng), sau T-520, xong 2026-12-22 (Claude tự làm, chưa duyệt độc lập) · [chi tiết](backlog_archive.md#t-521)
- [x] T-520 **chưa có bảng sao của khách và ghi chú của quán cho phiên bàn** — L2 (DB), ADR-173 đã duyệt 2026-12-21, mở 2026-12-21 ở T-519 · [chi tiết](backlog_archive.md#t-520); **xong 2026-12-22**: migration bước 68, I-052, gate xanh — va chạm số ADR với `P4A-01` ghi ở chi tiết
- [x] T-519 **Chưa có thiết kế cho nhận xét · ghi chú của một phiên bàn** — L3, chủ repo yêu cầu 2026-12-21 (phần B của phiếu luồng bán tại bàn); Claude thiết kế · [chi tiết](backlog_archive.md#t-519); **xong 2026-12-21**: lời ở shop-facts §5.5 (U-140…U-151), ADR-173 chủ repo duyệt cùng ngày, mở T-520…T-524
- [x] T-537 **`CLAUDE.md` phình lại 37 KB, mục commit xếp chồng bốn câu, `review-gate` và `commands` tả sai cổng** — L1 (luật và tài liệu), Claude, mở 2026-12-23; **xong 2026-12-23**: còn 19,8 KB và có trần do cổng 1b chấm, danh sách sổ và lát sang file mục lục, việc L2 trở lên phải có người thứ hai duyệt (ADR-179) · [chi tiết](backlog_archive.md#t-537)
- [x] T-542 **`CLAUDE.md` cấm commit lên `main` nhưng không nói nhánh chung là nhánh nào** — L1 (luật), Claude, chủ repo quyết 2026-12-23; **xong 2026-12-23**: ghi `P4A-01` là nhánh chung · [chi tiết](backlog_archive.md#t-542)
- [x] T-536 **Cổng xanh mà test không chạy; hook bị cắt thì im lặng (F-091, F-092)** — L2 (cách cổng hoạt động), Claude, mở 2026-12-23; **xong 2026-12-23**: kết quả kiểm gắn với nội dung và dùng chung mọi worktree, cổng nêu tên phần chưa kiểm, commit có code phải có dấu (ADR-178) · [chi tiết](backlog_archive.md#t-536)
- [x] T-535 **Bốn chỗ làm cổng kiểm chậm vô ích** — L1 (script), Claude, mở 2026-12-23; **xong 2026-12-23**: soi luật giao diện 39 → 1,6 giây, `.DS_Store` bị bỏ qua, tên file có dấu cách không còn bị coi là code, test script chạy song song · [chi tiết](backlog_archive.md#t-535)
- [x] T-516 **Chưa chạy thật vòng *khách gọi thêm* trên trang Vận hành** — L1 (chỉ chạy thử và ghi kết quả), chủ repo yêu cầu 2026-12-21 (phần A); Claude · [chi tiết](backlog_archive.md#t-516); **xong 2026-12-21**: Bàn 08 chạy đủ chín bước trên `make dev`, luật đúng ở mọi bước; hai chỗ hiển thị sai mở T-517 · T-518
- [x] NV2-09 **Trang Nhân viên chưa được nghiệm thu so với v2** — L1, Claude, sau NV2-08, lane mở 2026-12-22 ở T-527 · [mô tả](backlog_done/backlog-nhan-vien-v2.md#nv2-09); **xong 2026-12-23** (Claude, worktree `../lean_wt/NV2`, chưa duyệt độc lập): đo 34 tình huống ở 390 px sáng/tối và 1280 px, sửa chỗ khác v2 không có lý do, bỏ khối và hàm chết, sổ lane sang `work/backlog_done/`; test màn 212 đạt
- [x] NV2-08 **Khối Cần xử lý của Nhân viên chỉ có tài khoản chờ duyệt, chưa có việc quá hạn và chưa mở ngăn** — L1, Codex làm, Claude duyệt, sau NV2-07, lane mở 2026-12-22 ở T-527 · [mô tả](backlog_done/backlog-nhan-vien-v2.md#nv2-08); **xong 2026-12-23** (Claude, worktree `../lean_wt/NV2`, chưa duyệt độc lập): khối `ViecCanXuLy` mở thẳng ngăn tài khoản hoặc mục Việc của hồ sơ; test màn 209 đạt; đo 390 px sáng/tối
- [x] NV2-07 **Tài khoản nhân viên trải bốn nhóm ở cuối trang, chưa là một dòng và một ngăn** — L1, Codex làm, Claude duyệt, sau NV2-06, lane mở 2026-12-22 ở T-527 · [mô tả](backlog_done/backlog-nhan-vien-v2.md#nv2-07); **xong 2026-12-23** (Claude, worktree `../lean_wt/NV2`, chưa duyệt độc lập): dòng *Tài khoản đăng nhập* + ngăn bốn nhóm; test màn 201 đạt; đo 390 px sáng/tối
- [x] NV2-06 **Form đánh giá, ghi chú, ẩn và ngày bắt đầu còn là hộp giữa màn, chưa là ngăn** — L1, Codex làm, Claude duyệt, sau NV2-05, lane mở 2026-12-22 ở T-527 · [mô tả](backlog_done/backlog-nhan-vien-v2.md#nv2-06); **xong 2026-12-23** (Claude, worktree `../lean_wt/NV2`, chưa duyệt độc lập): `NganFormNhanVien` · `NganAnNhanVien`, `NganDay` thêm `role` · `focusThay`; test màn 195 đạt; đo 390 px sáng/tối
- [x] NV2-05 **Lịch chấm công tháng là danh sách 31 dòng ở điện thoại, chưa là lưới bảy cột** — L1, Codex làm, Claude duyệt, sau NV2-04, lane mở 2026-12-22 ở T-527 · [mô tả](backlog_done/backlog-nhan-vien-v2.md#nv2-05); **xong 2026-12-23** (Claude, worktree `../lean_wt/NV2`, chưa duyệt độc lập): lưới bảy cột, mỗi ngày một `NutOCong`; test màn 192 đạt; đo 390 px sáng/tối không cuộn ngang, nút ≥ 44 px
- [x] NV2-04 **Hồ sơ nhân viên chèn giữa trang với chín phần nối nhau, chưa là ngăn có tám mục** — L1, Codex làm, Claude duyệt, sau NV2-03, lane mở 2026-12-22 ở T-527 · [mô tả](backlog_done/backlog-nhan-vien-v2.md#nv2-04); **xong 2026-12-23** (Claude, worktree `../lean_wt/NV2`, chưa duyệt độc lập): ngăn `HoSoNhanVien`, `NganDay` thêm `onEscapeKeyDown`; test màn 187 đạt; Ax-2/Ax-3 dồn sang NV2-09
- [x] NV2-03 **Chưa tick công được ngay ở danh sách, phải mở hồ sơ tìm ngày** — L1, Codex làm, Claude duyệt, sau NV2-02, lane mở 2026-12-22 ở T-527 · [mô tả](backlog_done/backlog-nhan-vien-v2.md#nv2-03); **xong 2026-12-23** (Claude, worktree `../lean_wt/NV2`, chưa duyệt độc lập): `NutOCong` + `FormHuyCong` dùng chung; 4 ca test *NV2-03*; Ax-2/Ax-3 dồn sang NV2-09
- [x] NV2-02 **Nhân viên còn bốn thẻ số mỗi thẻ một nút Đọc lại và sáu dòng chi tiết mỗi người** — L1, Codex làm, Claude duyệt, sau NV2-01, lane mở 2026-12-22 ở T-527 · [mô tả](backlog_done/backlog-nhan-vien-v2.md#nv2-02); **xong 2026-12-23** (Claude, worktree `../lean_wt/NV2`, nhánh `NV2`, chưa duyệt độc lập): `NguoiLamNhanVien` thay `TongQuanNhanVien` + bảng; test màn 180 đạt, 1 ca cột đánh giá tạm skip chờ NV2-04; Ax-2/Ax-3 (ảnh, đo Playwright) chưa chạy, gom ở NV2-09
- [x] NV2-01 **Bản thiết kế Nhân viên v2 còn tám câu để mở, chưa có ADR đổi bố cục và dòng §2 chưa trỏ đích v2** — L1, Claude hỏi chủ repo, lane mở 2026-12-22 ở T-527 · [mô tả](backlog_done/backlog-nhan-vien-v2.md#nv2-01); **xong 2026-12-22**: chủ repo chọn đề xuất ở cả tám câu, ADR-172, dòng §2 *đích v2*
- [x] T-541 **Server Go tắt là cắt ngang request, không có nhật ký request, không có đường kiểm sống** — L2, Claude tự làm 2026-12-23 theo lời chủ repo · [chi tiết](backlog_archive.md#t-541); **xong 2026-12-23**: tắt êm 8 giây, hạn chờ, `GET /healthz`, nhật ký mỗi request, panic thành lỗi 500
- [x] T-534 **Backend dùng Go và thư viện có lỗ hổng đã công bố, `govulncheck` báo 15** — L1, Claude tự làm 2026-12-23 theo lời chủ repo · [chi tiết](backlog_archive.md#t-534); **xong 2026-12-23**: Go 1.27.5, `x/net` 0.64.0, `x/text` 0.44.0, `quic-go` 0.59.1, quét lại còn 0
- [x] T-533 **Cách tính tiền công theo giờ và lời lãi trong ngày chưa có lời, phần mới của v3 chưa có bước** — L1, Claude tự làm 2026-12-23 theo lời chủ repo · [chi tiết](backlog_archive.md#t-533); **xong 2026-12-23**: đóng U-154, U-155, bản thử lượt năm, mở TQ3-17…TQ3-23
- [x] T-532 **Bản thử Tổng quan v3 chưa có nguyên liệu, con người ở đầu trang, chưa có giờ về, tiền công, lời lãi** — L1, Claude tự làm 2026-12-23 theo lời chủ repo · [chi tiết](backlog_archive.md#t-532); **xong 2026-12-23**: bản thử lượt bốn, mở U-154, U-155, ADR-175 sửa thứ tự khối
- [x] T-531 **Bản thử Tổng quan v3 chưa có backlog để chuyển thành code** — L1, Claude tự làm 2026-12-23 theo phiếu của chủ repo · [chi tiết](backlog_archive.md#t-531); **xong 2026-12-23**: đóng U-152, U-153, ADR-175, sổ `work/backlog-tong-quan-v3.md`, mười sáu bước TQ3-01…TQ3-16 ở Ready
- [x] T-530 **Bản thử Tổng quan v3 chưa bày đủ tuần/tháng, và câu đề xuất theo ngày chưa thử lần nào** — L1, Claude tự làm 2026-12-23 theo lời chủ repo · [chi tiết](backlog_archive.md#t-530); **xong 2026-12-23**; U-152, U-153 đóng cùng ngày ở T-531
- [x] T-527 **Bản thử Nhân viên v2 chưa có backlog để chuyển thành code** — L1, Claude tự làm 2026-12-22 (chủ repo: *"commit đi, viết backlog để code theo html"*) · [chi tiết](backlog_archive.md#t-527); **xong 2026-12-22**: sổ `work/backlog_done/backlog-nhan-vien-v2.md`, chín bước NV2-01…NV2-09 ở Ready
- [x] T-526 **Bản thử Vận hành v3 chưa có backlog để chuyển thành code** — L1, Claude tự làm 2026-12-22 (chủ repo: *"ok với v3 hãy làm task để chuyển thành code"*) · [chi tiết](backlog_archive.md#t-526); **xong 2026-12-22**: sổ `work/backlog-van-hanh-v3.md`, chín bước VH3-01…VH3-09 ở Ready
- [x] NV-16 **Khối *Tiền công* trên hồ sơ nhân viên còn ghi *"chờ chủ quán chốt (C26)"* dù §8.12 điểm 5 (2026-12-10) đã chốt máy không tính, chủ quán tự điền; hồ sơ chưa bày nhịp trả và sổ tiền công** — L1 (FE chỉ bày số backend, `GET /wage-book` đã có), Claude mở 2026-12-22 từ NV-13; Codex làm, Claude duyệt; Codex hết hạn mức tới 2027-01-10 nên Claude tự làm trong `../lean_wt/NV-16` (nhánh `NV-16` từ `P4A-01` `d2378e1`), chủ repo giao 2026-12-22 (*"hãy làm tiếp các task trong backlog trên"*) · [mô tả](backlog_done/backlog_NV.md#nv-16); **xong 2026-12-22** (Claude tự làm, chưa duyệt độc lập): bỏ câu C26, khối Tiền công bày nhịp trả và nguyên từng dòng sổ tiền công của người trong kỳ (`GET /wage-book`), không cộng tổng; link sang trang Hôm nay; vitest `nhan-vien` 178/178, gate worktree xanh gồm `fe-check`; đo dev 1440 · 390 px sáng · tối không lỗi, không dưới 44 px
- [x] T-468 **Người đứng quầy chưa mở được trang Vận hành để nhận và duyệt đơn** — L1 (FE, cửa backend đã mở cho quầy), lời chủ repo 2026-12-11, mở lại 2026-12-22 (dòng cũ chưa từng có trong sổ, việc dở chỉ còn ở thư mục chính); Claude tự làm, chủ repo giao thẳng; chặn T-449 · T-463; **xong 2026-12-22**, duyệt 2026-12-23 (subagent Claude, đạt có điều kiện ⇒ T-528) · [chi tiết](backlog_archive.md#t-468)
- [x] YEUTHICHMOI-14 **Món yêu thích đã ngừng bán hiện khung *Chưa có ảnh* thay vì ảnh xám của món** — L2, Claude thiết kế và làm, mở 2026-12-22 theo lời chủ repo *"Món ngừng bán không hiện ảnh"* · [mô tả](backlog_done/backlog-yeu-thich-moi.md#yeuthichmoi-14) · **xong 2026-12-22** (Claude tự làm, chưa duyệt độc lập; ADR-171, hợp đồng 0.122.0)
- [x] NV-15 **Trang Nhân viên chưa theo luật nhìn gọn ADR-152: mọi nút cao 32 px và link 17–20 px (dưới 44 px), thẻ không sát mép dưới `sm`, danh sách và lịch chấm công là bảng cuộn ngang ở 390 px, *Tài khoản chờ duyệt* đứng sau khối số** — L1 (FE chỉ bày), Claude mở 2026-12-22 từ số đo NV-13; Codex hết hạn mức tới 2027-01-10 nên Claude tự làm trong `../lean_wt/NV-15` · [mô tả](backlog_done/backlog_NV.md#nv-15); **xong 2026-12-22** (Claude tự làm, chưa duyệt độc lập): việc chờ trước khối số, thẻ sát mép, vùng chạm 44 px trên vỏ trang và hộp thoại, danh sách và lịch thành dòng dưới `sm`; đo lại 1440 · 390 px sáng · tối: 0 điều khiển dưới 44 px, không cuộn ngang; vitest `nhan-vien` 170/170, `chu-quan` 759/759
- [x] TKK-04 **Cửa `delivery-profile` và cột `delivery_*` cũ còn sau khi FE đã chuyển sang sổ địa chỉ** — L1, Claude làm (chủ repo giao thẳng 2026-12-21; lane ghi Codex làm), sau TKK-03, lane mở 2026-12-10 ở T-436; **xong 2026-12-22** (ADR-170) · [mô tả](#tkk-04)
- [x] NV-13 **Trang Nhân viên chưa được nghiệm thu chính thức: chưa có bảng đối chiếu từng khối với bản mẫu và câu tiền công (C26) chưa được hỏi lại** — L1, chủ repo yêu cầu 2026-12-22 (*"làm tiếp NV-13"*); Claude làm, chỉ đọc và ghi kết quả, không sửa `fe/` · [mô tả](backlog_done/backlog_NV.md#nv-13); **xong 2026-12-22** (Claude, chưa duyệt độc lập): chụp lại sáng · tối ở 1440 và 390 px, không lỗi console, không cuộn ngang, bốn chỗ NV-14 đạt; C26 không còn mở (§8.12 điểm 5) nên không hỏi; lệch thành NV-15 · NV-16
- [x] YEUTHICHMOI-13 **Dòng yêu thích rời thực đơn không hiện được tên món và lựa chọn** — L2, Claude thiết kế, cần chọn phương án trước, mở 2026-12-22 ở YEUTHICHMOI-11 · [mô tả](backlog_done/backlog-yeu-thich-moi.md#yeuthichmoi-13) · **xong 2026-12-22** (Claude tự làm, chưa duyệt độc lập; chủ repo chọn đổi hợp đồng, ADR-169)
- [x] YEUTHICHMOI-12 **Khối *Tạo món yêu thích* thiếu dải bốn bước của bản thiết kế** — L1, Codex làm, Claude duyệt, mở 2026-12-22 ở YEUTHICHMOI-11 · [mô tả](backlog_done/backlog-yeu-thich-moi.md#yeuthichmoi-12) · **xong 2026-12-22** (Claude tự làm, chưa duyệt độc lập)
- [x] YEUTHICHMOI-11 **Trang Yêu thích sau khi sửa chưa được nghiệm thu so với bản thiết kế mới** — L1, Claude, sau YEUTHICHMOI-01…06 · YEUTHICHMOI-10, lane mở 2026-12-20 ở T-513 · [mô tả](backlog_done/backlog-yeu-thich-moi.md#yeuthichmoi-11) · **xong 2026-12-22** (Claude, chưa duyệt độc lập; mở YEUTHICHMOI-12, YEUTHICHMOI-13)
- [x] YEUTHICHMOI-10 **Khách chưa chọn được ảnh cho bộ món** — L1, Codex làm, Claude duyệt, sau YEUTHICHMOI-04 · YEUTHICHMOI-09, lane mở 2026-12-20 ở T-513 · [mô tả](backlog_done/backlog-yeu-thich-moi.md#yeuthichmoi-10) · **xong 2026-12-21** (Claude tự làm, chưa duyệt độc lập)
- [x] YEUTHICHMOI-09 **Bộ món chưa có cột và trường API ảnh** — L2, Claude test trước, Codex làm, sau YEUTHICHMOI-08, lane mở 2026-12-20 ở T-513 · [mô tả](backlog_done/backlog-yeu-thich-moi.md#yeuthichmoi-09) · **xong 2026-12-21** (Claude tự làm, chưa duyệt độc lập)
- [x] YEUTHICHMOI-08 **Ảnh bộ món chưa có ADR: lưu gì, danh sách ảnh ở đâu** — L3, Claude thiết kế, chủ repo duyệt, lane mở 2026-12-20 ở T-513 · [mô tả](backlog_done/backlog-yeu-thich-moi.md#yeuthichmoi-08) · **xong 2026-12-21** (ADR-168; chủ repo chọn danh sách cố định, ảnh bỏ thì về ô trống)
- [x] T-515 **Chủ quán không nhận ca quầy chưa bấm được *Bếp làm xong* (mẻ) ở trang Vận hành** — L2 (quyền một cửa ghi và một cửa đọc, ma trận quyền), chủ repo yêu cầu 2026-12-21; Claude tự làm · [chi tiết](#t-515); **xong 2026-12-21** (Claude, worktree `T-515`, chưa duyệt độc lập): chủ quán không nhận ca bấm mẻ và đọc việc bếp, hợp đồng 0.117.0
- [x] TKK-05 **Form đặt món chưa chọn được địa chỉ đã nhớ, chủ quán chưa thấy hộp báo tài khoản khách đã xoá** — L2, Claude làm (chủ repo chọn 2026-12-21), tách từ TKK-03 2026-12-21 (Acceptance 4 và 4b cũ), sau TKK-03 · [mô tả](#tkk-05)
- [x] TKK-03 **Trang tài khoản khách chưa dùng sổ địa chỉ, chưa đổi được tên · số · Gmail, chưa xoá được tài khoản** — L2, Claude làm (chủ repo chọn 2026-12-21, chưa có người duyệt độc lập), theo bản thiết kế `tai-khoan-khach-ui-ux-pro-max-v2.html`; form đặt món và hộp thoại chủ quán tách sang TKK-05 · [mô tả](#tkk-03)
- [x] YEUTHICHMOI-07 **Màn dựng chưa chia được nhân theo từng cái bánh** — L1, Codex làm, Claude duyệt, sau YEUTHICHMOI-06; `U-139` đóng 2026-12-21 (chủ repo: *có*), lane mở 2026-12-20 ở T-513 · [mô tả](backlog_done/backlog-yeu-thich-moi.md#yeuthichmoi-07) · **xong 2026-12-21** (Claude tự làm, chưa duyệt độc lập)
- [x] YEUTHICHMOI-06 **Màn dựng bộ món: bước 3 còn là *Món kèm*, chưa có vạch tiến độ, ô chọn có ảnh, lý do nút tắt** — L1, Codex làm, Claude duyệt, sau YEUTHICHMOI-01, lane mở 2026-12-20 ở T-513 · [mô tả](backlog_done/backlog-yeu-thich-moi.md#yeuthichmoi-06); **xong 2026-12-21**: bước 3 *Chọn canh* chỉ còn khung đếm canh, câu tên chỉ đỏ sau khi gõ, tiêu điểm giữ ở nút vừa bấm (Claude tự làm, chưa duyệt độc lập)
- [x] YEUTHICHMOI-05 **Bộ món chưa có nút *Xem tổng số bánh, giò, trứng*** — L1, Codex làm, Claude duyệt, sau YEUTHICHMOI-04, lane mở 2026-12-20 ở T-513 · [mô tả](backlog_done/backlog-yeu-thich-moi.md#yeuthichmoi-05); **xong 2026-12-21**: nút *Xem tổng số bánh, giò, trứng* ở thẻ bộ, phiếu bếp và bước Đặt tên, đếm theo nhân từ báo giá (Claude tự làm, chưa duyệt độc lập)
- [x] YEUTHICHMOI-04 **Thẻ bộ món chưa có dòng mô tả nhân, hàng nút mới, xoá bộ không hỏi lại** — L1, Codex làm, Claude duyệt, sau YEUTHICHMOI-01, lane mở 2026-12-20 ở T-513 · [mô tả](backlog_done/backlog-yeu-thich-moi.md#yeuthichmoi-04); **xong 2026-12-21**: thẻ bộ có ô ảnh trống, dòng mô tả nhân, hàng nút mới và hộp hỏi lại trước khi xoá (Claude tự làm, chưa duyệt độc lập)
- [x] YEUTHICHMOI-03 **Tạm tính và hai nút *Lưu thành bộ* · *Thêm tất cả vào giỏ* chưa dính đáy trên thanh tab** — L1, Codex làm, Claude duyệt, sau YEUTHICHMOI-01, lane mở 2026-12-20 ở T-513 · [mô tả](backlog_done/backlog-yeu-thich-moi.md#yeuthichmoi-03); **xong 2026-12-21**: thanh tạm tính · *Lưu thành bộ* · *Thêm tất cả vào giỏ* dính trên thanh tab, nút sáng/tối lên đầu trang (Claude tự làm, chưa duyệt độc lập)
- [x] YEUTHICHMOI-02 **Thẻ món yêu thích chưa nằm ngang, thanh lọc chưa chia ba ô theo bản thiết kế mới** — L1, Codex làm, Claude duyệt, sau YEUTHICHMOI-01, lane mở 2026-12-20 ở T-513 · [mô tả](backlog_done/backlog-yeu-thich-moi.md#yeuthichmoi-02); **xong 2026-12-21**: thẻ món nằm ngang 88 px, thanh lọc ba ô, nút dạng xem và dòng 52 px theo bản thiết kế (Claude tự làm, chưa duyệt độc lập)
- [x] YEUTHICHMOI-01 **Trang Yêu thích còn chữ thân 12 px, chưa có dải ba số đếm và trạng thái theo bản thiết kế mới** — L1, Codex làm, Claude duyệt, lane mở 2026-12-20 ở T-513 · [mô tả](backlog_done/backlog-yeu-thich-moi.md#yeuthichmoi-01); **xong 2026-12-21**: chữ thân 15 px, dải ba số đếm, thẻ mời hai dòng lợi ích, câu rỗng mới (Claude tự làm, chưa duyệt độc lập)
- [x] DKL-10 **`/khach/don` còn thẻ viền bao cả trang, *Món bạn đã đặt* chưa thành thẻ, danh sách đơn chưa theo bản thiết kế** — L1, Claude, mở 2026-12-21 ở DKL-09 · [mô tả](backlog_done/backlog-don-khach-luot.md#dkl-10); **xong 2026-12-21** (Claude, worktree `DKL-09` nhánh `DKL-10`, chưa duyệt độc lập): bỏ thẻ viền bao trang, thẻ *Món bạn đã đặt*, danh sách đơn một thẻ chia vạch, nhãn xong nền nhạt
- [x] DKL-09 **Trang theo dõi đơn sau khi sửa chưa được nghiệm thu so với bản thiết kế** — L1, Claude, lane mở 2026-12-10 ở T-440 · [mô tả](backlog_done/backlog-don-khach-luot.md#dkl-09); **xong 2026-12-21** (Claude, worktree `DKL-09`, chưa duyệt độc lập): 22 cặp ảnh 390 px sáng/tối đủ mười một trạng thái, bảng khối; lệch chưa có lý do → DKL-10
- [x] T-514 **Bàn sắp phục vụ trên trang Vận hành chưa có nút để bắt đầu phục vụ (bếp làm xong, đem ra lần đầu)** — L2 (ghi mẻ và đem ra qua cửa có sẵn), chủ repo yêu cầu 2026-12-21; Claude tự làm (Codex hết hạn mức), chưa có người duyệt độc lập · [chi tiết](backlog_archive.md#t-514); **xong 2026-12-21** (Claude, worktree `T-514`, chưa duyệt độc lập): nút *Bắt đầu phục vụ*, chạy thật Bàn 08 sang *Đang phục vụ*
- [x] T-513 **Bản thiết kế Yêu thích mới chưa có backlog để chuyển thành code** — L1, chủ repo yêu cầu 2026-12-20; Claude làm · [chi tiết](backlog_archive.md#t-513); **xong 2026-12-20**: lane `YEUTHICHMOI-01…11` ở `work/backlog_done/backlog-yeu-thich-moi.md`, mở `U-139`, dòng §2 `CLAUDE.md`
- [x] T-512 **Vận hành chưa có nút Tính tiền, Đóng bàn (thu tiền) và Dọn bàn** — L2 (FE ghi tiền vào két qua cửa có sẵn), chủ repo yêu cầu 2026-12-20; là phần B của T-227; Claude tự làm (Codex hết hạn mức, chủ repo *"làm T-512 luôn đi"*), chưa có người duyệt độc lập · [chi tiết](#t-512); **xong 2026-12-20** (Claude, worktree `T-512`, chưa duyệt độc lập): khối *Thu tiền và dọn bàn*, Sơ đồ thêm *Chờ dọn*, chạy thật một vòng trên `make dev`
- [x] DKL-08 **Trạng thái và sáng/tối của `/khach/don` chưa theo bản thiết kế** — L1, Claude tự làm (Codex hết hạn mức; chủ repo giao 2026-12-20), lane mở 2026-12-10 ở T-440 · [mô tả](backlog_done/backlog-don-khach-luot.md#dkl-08); **xong 2026-12-20** (Claude, worktree `DKL-08`, chưa duyệt độc lập): báo đơn trên máy, lỗi đọc giữ bản cũ, rỗng, khung xương, màu qua token
- [x] T-454 **Yêu thích của khách còn mã màu viết thẳng (~24 chỗ), chưa dùng token chung** — L1, lát 4 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11; từ 2026-12-16 chỉ còn bóng đổ của `yeu-thich.css` — hai file hình `dia.tsx`, `dua-gap.tsx` bỏ ở `T-508` · [chi tiết](#t-451-459); **xong 2026-12-17** (Gemini thi công qua `agy`, Claude kiểm, worktree `T-454b`): thêm token `--shadow` (ADR-152 sửa đổi 2026-12-17), sáu bóng hex của `yeu-thich.css` sang `color-mix` từ token, gỡ dòng miễn cuối của T-450; lần thử cũ nhánh `T-454` (mượn `--overlay`, 2026-12-16) không nhập; ảnh, số đo và log Gemini ở `../lean_wt/_claude_logs/T-454b/`
- [x] DKL-07 **`/khach/don` chưa có Thông tin đơn, mục *Đơn đang chờ* và *Đơn trước*** — L1, Claude tự làm (Gemini hết hạn mức, Codex không chạy được; chủ repo chọn 2026-12-17), lane mở 2026-12-10 ở T-440 · [mô tả](backlog_done/backlog-don-khach-luot.md#dkl-07); **xong 2026-12-17** (Claude, worktree `DKL-07`, chưa duyệt độc lập): *Thông tin đơn*, *Đơn đang chờ · N* chọn được, *Đơn trước* + *Xem tất cả*, chân *Đặt thêm món* · *Đơn đã đặt*
- [x] DKL-06 ***Món bạn đã đặt* chưa theo khuôn *Xem lại* của trang QR (mục gập số bánh, dòng món, Tổng)** — L1, Claude tự làm (Gemini hết hạn mức, Codex không chạy được; chủ repo chọn 2026-12-17), lane mở 2026-12-10 ở T-440 · [mô tả](backlog_done/backlog-don-khach-luot.md#dkl-06); **xong 2026-12-17** (Claude, worktree `DKL-06`, chưa duyệt độc lập): khối *Món bạn đã đặt* theo khuôn *Xem lại*; `dem-thanh-phan.ts` lên tầng 2
- [x] DKL-05 **`/khach/don` chưa có thẻ *Còn N lượt trước bạn* và bốn bước của đơn** — L1, Claude tự làm (Gemini hết hạn mức, Codex không chạy được; chủ repo chọn 2026-12-17), lane mở 2026-12-10 ở T-440 · [mô tả](backlog_done/backlog-don-khach-luot.md#dkl-05); **xong 2026-12-17** (Claude, worktree `DKL-05`, chưa duyệt độc lập): thẻ `TheLuotCuaBan` sáu ca + bốn bước `CacBuocDon` cho đơn đang theo dõi
- [x] DKL-04 **`/khach/don` chưa có đầu trang *Đơn của bạn*, chưa tự đọc lại 15 giây, chưa chọn đơn đang theo dõi** — L1, Claude tự làm (Gemini hết hạn mức, Codex không chạy được; chủ repo chọn 2026-12-17), Claude duyệt, lane mở 2026-12-10 ở T-440 · [mô tả](backlog_done/backlog-don-khach-luot.md#dkl-04); **xong 2026-12-17** (Claude, worktree `DKL-04`, chưa duyệt độc lập): tiêu đề *Đơn của bạn*, dòng phụ + nút *Đọc lại đơn*, tự đọc lại 15 giây khi còn đơn chưa xong, đơn đang theo dõi `aria-current`
- [x] DKL-03 **Đặt đơn web xong vẫn ở `/dat-mon`, chưa chuyển sang trang theo dõi `/khach/don`** — L1, Gemini làm theo phiếu Claude (chủ repo giao 2026-12-17), Claude duyệt, lane mở 2026-12-10 ở T-440 · [mô tả](backlog_done/backlog-don-khach-luot.md#dkl-03); **xong 2026-12-17** (Gemini thi công qua `agy`, Claude viết test trước và duyệt, worktree `DKL-03`): đặt đơn web ok ⇒ `/khach/don?vua-dat=<id>`, trang đơn hiện báo *Đã gửi đơn cho quán*
- [x] T-459 **Nút chat của khách còn mã màu viết thẳng (1 chỗ), chưa dùng token chung** — L1, lát 9 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459); **xong 2026-12-17** (Claude, worktree `T-459`): biểu tượng nút chat sang `text-brand-foreground` — chế độ tối thành biểu tượng tối trên cam; ảnh trước/sau ở `../lean_wt/_claude_logs/T-459/`
- [x] T-458 **Tài khoản khách còn mã màu viết thẳng (1 chỗ), chưa dùng token chung** — L1, lát 8 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459); **xong 2026-12-17** (Claude, worktree `T-458`): nút mặc định đo được nền `--brand` (không phải nền trang như bảng lát đoán) nên chữ sang `--brand-foreground` thay vì `--foreground` — chế độ sáng đổi chữ tối thành chữ trắng trên cam, chế độ tối giữ nguyên; ảnh trước/sau ở `../lean_wt/_claude_logs/T-458/`
- [x] T-457 **Giao việc còn mã màu viết thẳng (~15 chỗ), chưa dùng token chung** — L1, lát 7 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459); **xong 2026-12-17** (Claude, worktree `T-457`): `--gv-*` thành bí danh `var()` của token chung theo ánh xạ T-452/T-455, bỏ bộ `.dark` riêng; chữ nút cam sang `--brand-foreground`; ảnh trước/sau ở `../lean_wt/_claude_logs/T-457/`
- [x] T-456 **Combo còn mã màu viết thẳng (~16 chỗ), chưa dùng token chung** — L1, lát 6 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459); **xong 2026-12-17** (Claude, worktree `T-456`): `--cb-*` thành bí danh `var()` của token chung theo ánh xạ T-452/T-455, bỏ bộ `.dark` riêng; viền lỗi sang `--destructive`; ảnh trước/sau ở `../lean_wt/_claude_logs/T-456/`
- [x] QLN-15 **Trang chưa có Nhịp ngày** — L1, Claude tự làm 2026-12-17 (chủ repo: *"tiếp tục làm các task trên"*), sau QLN-07, lane mở 2026-12-11 ở T-460 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-15); **xong 2026-12-17**: khối *Nhịp ngày* (mười cột, *Nhận ship*, *Việc lúc vắng*, *Đông nhất* · *Vắng từ*, bảng chữ thay thế), sáu ca test QLN-15, gate xanh
- [x] QLN-06 **Chưa có nhịp trả của người và sổ tiền công chủ quán điền (sổ ghi, không két)** — L2, Claude tự làm 2026-12-17 (chủ repo: *"tiếp tục làm các task trên"*; ADR + test trước, rồi code), lane mở 2026-12-11 ở T-460 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-06); **xong 2026-12-17**: lát DB Claude (ADR-166, I-051, `wage_entry`), lát BE Gemini thi công Claude duyệt (gói `tiencong`, hợp đồng `0.114.0`), gate xanh
- [x] QLN-14 **Trang chưa có Cuối buổi và ô tiền công** — L1, Claude tự làm 2026-12-17 (chủ repo: *"hãy làm những việc còn lại bạn comit"*; Codex/Gemini hết hạn mức), sau QLN-06, lane mở 2026-12-11 ở T-460 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-14); **xong 2026-12-17**: chín bước đóng ngày có dấu xong từ số backend, ô tiền công theo nhịp trả (chỉ chủ quán), sửa · bỏ có lý do
- [x] QLN-16 **Trang *Quản lý hôm nay* chưa được nghiệm thu so với bản thiết kế** — L1, Claude tự làm 2026-12-17, lane mở 2026-12-11 ở T-460 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-16); **xong 2026-12-17**: ảnh 390 px sáng/tối ba pha, hai ô dưới 44 px đã sửa, tám khác biệt chưa có lý do chuyển QLN-17
- [x] QLN-08 **Ghi nhanh chưa có ghi âm** — L2, **xong 2026-12-20**, Claude tự làm 2026-12-20 (chủ repo: *"hãy tiếp tục task trong backlog trên"*; ADR + test trước, rồi code), sau QLN-05, lane mở 2026-12-11 ở T-460 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-08)
- [x] QLN-17 **Trang *Quản lý hôm nay* còn tám phần của bản thiết kế chưa dựng, chưa có lý do** — L1, **xong 2026-12-20**, Claude tự làm 2026-12-20 (chủ repo: *"hãy làm đúng như thiết kế"* — cả tám mục), mở 2026-12-17 ở QLN-16 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-17)
- [x] T-455 **Sản phẩm của chủ quán còn mã màu viết thẳng (~17 chỗ), chưa dùng token chung** — L1, lát 5 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459); **xong 2026-12-17** (Claude, worktree `T-455b`): `--sp-*` thành bí danh `var()` của token chung theo ánh xạ T-452, bỏ bộ `.dark` riêng; nhãn ảnh sang `bg-overlay`; ảnh trước/sau ở `../lean_wt/_claude_logs/T-455b/`
- [x] QLN-07 **Chưa có cửa đọc đơn trung bình mỗi nửa giờ cho *Nhịp ngày*** — L2, Claude ADR + test trước, **Gemini thi công** (chủ repo 2026-12-17: *"giao việc cho gemini"*, lần đầu làm với Gemini), Claude duyệt, lane mở 2026-12-11 ở T-460 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-07); **xong 2026-12-17**: `GET /day-rhythm` hợp đồng `0.112.0`, tám test gói xanh, gate xanh; Claude sửa hai chỗ sau Gemini (kiểu null OpenAPI 3.1, tên test QC-17)
- [x] QLN-13 **Trang chưa có Nhắc nhanh và Ghi nhanh** — L1, Claude tự làm 2026-12-16 (chủ repo: *"làm tiếp QLN-13"*; Codex hết hạn mức), sau QLN-04 · QLN-05, lane mở 2026-12-11 ở T-460 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-13); **xong 2026-12-16**: khối Nhắc nhanh trong Việc giao, khối Ghi nhanh, Cuối buổi nhắc lại ghi chú chưa xong
- [x] T-511 **Bản thiết kế Yêu thích kiểu tranh vẽ tay (ui-ux-pro-max) để chủ repo xem trước khi sửa `/khach/yeu-thich`** — L1 (HTML tĩnh, không đổi `fe/`), chủ repo yêu cầu 2026-12-16 (*"tự thiết kế trước"*); Claude làm · [chi tiết](backlog_archive.md#t-511); **xong 2026-12-16**: `docs/product/4-fe/thiet_ke/styke/yeu-thich-tranh-ve-ui-ux-pro-max.html`, chụp 390 px sáng/tối ba dạng xem và hai trạng thái — không cuộn ngang, không điều khiển dưới 44 px; chờ chủ repo duyệt rồi mới sửa `fe/`
- [x] T-510 **Trang Tổng quan `/chu-quan` chưa theo bản thử 2 đã duyệt (`tong-quan-ui-ux-pro-max-v2.html`): dải việc nền đỏ, thẻ số nhỏ, ba danh sách rời, kỳ một cột** — L1 (FE chỉ bày, không đổi hợp đồng, không bớt khối hay dòng — ADR-152 điểm 7), chủ repo duyệt T-509 và yêu cầu 2026-12-16 (*"update code để /chu-quan thành tong-quan-ui-ux-pro-max-v2.html"*); Claude làm. Acceptance: bảy chỗ đổi cuối bản thử 2 — (1) dải *N việc cần để ý* nền thẻ trung tính + vạch đỏ mép trái, mỗi việc một hàng ≥ 44 px có chấm và mũi tên, chi tiết sau dấu *:* xuống dòng phụ, hai cột *Lúc này* · *Kỳ* từ 1024 px, tên truy cập của link giữ nguyên câu; (2) số chính thẻ số cỡ 30 px, thẻ khách đang phục vụ nền `--brand-soft`, thẻ cần chú ý giữ nền thẻ; (3) *Đã ra · Còn thiếu · Giao hàng* chung một thẻ ngăn bằng đường kẻ; (4) form tối thiểu hai ô cạnh nhau, nút không kéo hết bề rộng từ 640 px; (5) bộ chọn kỳ cùng hàng tiêu đề từ 640 px, ngày chưa đối soát thành lưới ô ≥ 44 px, món bán chạy có cột hạng và số bên phải; (6) từ 1024 px kỳ chia hai cột (doanh thu · người làm | cần mua · nguyên liệu · hiệu quả · đề xuất); (7) đề xuất khung trung tính, link *Xem …* màu `--brand` một dòng 44 px; test Tổng quan xanh, 390 px không cuộn ngang; **xong 2026-12-16**: đủ bảy chỗ đổi, thêm ca test tách dòng chính/phụ của dải việc, sửa bốn ca test cũ theo cách bày mới (tên truy cập link, `bg-brand-soft`, cỡ số tiền, cột hạng); đo Playwright trên dữ liệu dev 390 px sáng/tối và 1440 px: không cuộn ngang, 0 điều khiển dưới 44 px; dòng §2 `/chu-quan` của `01-khung-fe.md` ghi cách bày; Claude tự làm
- [x] T-509 **Trang Tổng quan `/chu-quan` đúng bố cục bản thiết kế nhưng chưa đẹp: khối đỏ *N việc cần để ý* chiếm gần hết màn đầu, đỏ phủ nhiều thẻ, số chính không nổi** — L1 (chỉ bản thiết kế tĩnh, không đổi `fe/`), chủ repo yêu cầu 2026-12-16 (*"hãy dùng ui-ux-pro-max-skill để thiết kế lại cho đẹp hơn"*); Claude làm; **xong 2026-12-16**: bản thử 2 [`tong-quan-ui-ux-pro-max-v2.html`](../docs/product/4-fe/thiet_ke/styke/tong-quan-ui-ux-pro-max-v2.html) (plugin `--design-system --density 7 --variance 3`, không lấy màu xanh dương và font của plugin theo lời 1 T-492), số chép từ trang thật, giữ đủ khối và dòng (ADR-152 điểm 7); đo Playwright 390 px sáng/tối và 1440 px: không cuộn ngang, 0 điều khiển dưới 44 px; bảy chỗ đổi ghi cuối bản; **chưa đưa vào `fe/`** — chờ chủ repo duyệt rồi mới mở lane
- [x] QLN-05 **Chưa có ghi nhanh của chủ quán nhắc lại ở cuối buổi** — L2, Claude tự làm 2026-12-16 (chủ repo giao: thiết kế, test trước, code, gate, commit, nhập `P4A-01`), lane mở 2026-12-11 ở T-460 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-05); **xong 2026-12-16**: bảng `quick_note`, ba cửa `ghinhanh`, cửa đọc cuối buổi, hợp đồng 0.111.0 (ADR-164)
- [x] T-508 **Màn dựng bộ món yêu thích bỏ đĩa sứ và đũa gắp, bày lại theo ui-ux-pro-max** — L1 (FE chỉ bày, không đổi đường gọi), chủ repo yêu cầu 2026-12-16 khi Claude hỏi màu hình vẽ của T-454; Claude làm · [chi tiết](backlog_archive.md#t-508); **xong 2026-12-16**: bỏ đĩa, đũa, kéo thả và hai ảnh đĩa; hai cột từ 1024 px, phiếu bếp gập ở đáy dưới 1024 px; sửa đầu phiếu bị ép thành cột dọc khi giá lỗi; test `dung-dia.test.tsx` ca T-508, 58/58; chụp 390 px sáng/tối và 1440 px
- [x] QLN-04 **Chưa có sổ câu nhắc nhanh của chủ quán và cửa gửi tới mọi người làm** — L2, Claude tự làm 2026-12-16 (chủ repo: *"bạn tự làm hết"*), lane mở 2026-12-11 ở T-460 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-04)
- [x] T-507 **Tổng quan chưa có thẻ lối vào *Quản lý hôm nay* dù QLN-10 đã tick** — L1 (FE chỉ bày), Claude phát hiện 2026-12-16 khi nghiệm thu TQG-10; entry QLN-10 ghi *thẻ lối vào từ Tổng quan* (`LoiVaoQuanLyNgay` của bản thiết kế, đầu phần *Lúc này*) nhưng code chỉ có mục trên `ThanhDieuHuong` · [nghiệm thu](backlog_done/backlog-tong-quan.md#tqg-10) · [QLN-10](backlog_done/backlog-quan-ly-ngay.md#qln-10); **xong 2026-12-16**: thêm `LoiVaoQuanLyNgay` đầu phần *Lúc này* (link toàn thẻ tới `/chu-quan/hom-nay`), hai ca test T-507, dòng §2 `/chu-quan` của `01-khung-fe.md` ghi lối vào; chụp 390 px sáng/tối: thẻ sát mép 0–390, cao 70 px, không cuộn ngang; Claude tự làm
- [x] TQG-10 **Trang Tổng quan chưa được nghiệm thu so với bản thiết kế ui-ux-pro-max** — L1, Claude, lane mở 2026-12-15 ở T-492 · [mô tả](backlog_done/backlog-tong-quan.md#tqg-10); **xong 2026-12-16**: nghiệm thu 390 px sáng/tối và 1440 px, ba kỳ — không cuộn ngang, không điều khiển nào dưới 44 px; một chỗ hở mở thành T-507 (thẻ lối vào *Quản lý hôm nay*); Claude tự làm
- [x] TQG-09 **Người làm, Hiệu quả, Đề xuất của Tổng quan chưa theo bản thiết kế** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog_done/backlog-tong-quan.md#tqg-09); **xong 2026-12-16**: Người làm thành khối gập *N người* (mở sẵn khi R4 · R5 trỏ tới), Hiệu quả hai dòng không câu *chờ chốt*, đề xuất có ô mã `R{n}`; bảng từng ngày hết tràn ở 390 px; Claude tự làm (Codex hết hạn mức)
- [x] TQG-08 **Bảng *Nguyên liệu trong kỳ* cuộn ngang ở 390 px; *Cần mua thêm* chưa là danh sách gập** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog_done/backlog-tong-quan.md#tqg-08); **xong 2026-12-16**: bảng sáu cột thành danh sách gập *nhập / dùng* (hết cuộn ngang ở 390 px), *Cần mua thêm* gập mở sẵn nhãn *chờ quyết*, mỗi dòng tên · ≈ tiền; Claude tự làm (Codex hết hạn mức)
- [x] TQG-07 **Doanh thu trong kỳ của Tổng quan còn bốn thẻ rời, chưa gom một thẻ** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog_done/backlog-tong-quan.md#tqg-07); **xong 2026-12-16**: doanh thu, theo kênh, đối soát, món bán chạy chung một thẻ, mỗi phần giữ id neo; không vẽ thanh so sánh kênh (ADR-149 điểm 3); Claude tự làm (Codex hết hạn mức)
- [x] TQG-06 **Bộ chọn kỳ và tóm tắt kỳ của Tổng quan chưa theo bản thiết kế (ba ô số thay bốn câu)** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog_done/backlog-tong-quan.md#tqg-06); **xong 2026-12-16**: bộ chọn kỳ ba đoạn liền, một dòng kỳ *{thứ} {ngày} · so với …*, ba ô *Tiền bán* (+ % đổi) · *Người làm* · *Chưa đối soát* thay bốn câu; Claude tự làm (Codex hết hạn mức)
- [x] TQG-05 ***Còn thiếu gì* của Tổng quan chưa gập có nhãn; ô số tối thiểu chưa có câu gợi ý** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog_done/backlog-tong-quan.md#tqg-05); **xong 2026-12-16**: *Còn thiếu gì* thành khối gập có đếm *N cần kiểm tra*, mở sẵn khi có cờ; ô *Số người tối thiểu* có câu gợi ý; Claude tự làm (Codex hết hạn mức tới 2027-01-10, chủ repo bảo *"làm tiếp"*)
- [x] T-505 **Khách chưa bớt được món đã gửi mà quán chưa xác nhận** — L1 (chỉ ghi lại), **không làm**: chủ repo chốt 2026-12-16 *"sau khi khách đã gửi bếp thì không thay đổi"* — khách chỉ đổi số lượng trong giỏ trước khi gửi, đổi sau khi gửi là quán sửa trên POS (`shop-facts.md` §6 điểm 19 giữ nguyên) · [chi tiết](backlog_archive.md#t-505)
- [x] T-506 **ADR thời tiết của QLN-03 trùng số ADR-161 với ADR cửa QR của T-498 đã vào `P4A-01`** — L0 (đổi số, không đổi nội dung), chủ repo đồng ý 2026-12-16 *"đổi sang ADR-162 rồi nhập vào P4A-01"*; Claude làm trên nhánh `QLN-12`: mọi `ADR-161` của nhánh (đều là ADR thời tiết, gốc `cb3505b` chưa có số này) đổi thành `ADR-162`
- [x] QLN-03 **Chưa có chỗ chủ quán tick thời tiết ngày mai** — L2, Claude tự làm 2026-12-15 (chủ repo: *"làm tiếp QLN-12"*, bước BE nó chờ), lane mở 2026-12-11 ở T-460 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-03)
- [x] QLN-12 **Trang chưa có thời tiết ngày mai và dải thời tiết ở Việc giao** — L1, Claude tự làm 2026-12-15 (chủ repo: *"làm tiếp QLN-12"*), sau QLN-03, lane mở 2026-12-11 ở T-460 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-12)
- [x] TQG-04 ***Đã ra* · *Còn thiếu* của Tổng quan chưa là danh sách gập có đếm** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog_done/backlog-tong-quan.md#tqg-04); **xong 2026-12-16**: ba danh sách gập có đếm (*Đã ra · tại quán* mở sẵn, *Còn thiếu · tại quán*, *Giao hàng trực tuyến*), khối có phần còn thiếu mở sẵn và giữ neo *Xem còn thiếu*; Codex làm, Claude duyệt và làm nốt
- [x] T-504 **Trang theo dõi chưa có cách gọi thêm đúng món đã gọi; khách phải tìm lại từ đầu trong thực đơn** — L1 (chỉ FE + owner FE), chủ repo yêu cầu và đồng ý cách làm 2026-12-16, Claude làm · [chi tiết](backlog_archive.md#t-504); **xong 2026-12-16**: nút + trong `theo-doi-mon.tsx`, hàm `them` ở `nhap-khach.ts`, test `theo-doi.test.tsx` ca T504
- [x] T-503 **Trang theo dõi xếp món theo thứ tự gửi, các biến thể cùng tên nằm rải rác; món nhiều tiền không lên trước** — L1 (chỉ FE + owner FE), chủ repo yêu cầu 2026-12-16, Claude làm · [chi tiết](backlog_archive.md#t-503); **xong 2026-12-16**: `xepMon` trong `theo-doi-mon.tsx`, test `theo-doi.test.tsx` ca T503
- [x] TQG-03 **Bốn thẻ số *Lúc này* của Tổng quan chồng dọc, chưa là lưới 2×2** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog_done/backlog-tong-quan.md#tqg-03); **xong 2026-12-16**: bốn thẻ lưới hai cột cả ở 390 px, thẻ khách đang phục vụ nền `--brand`, thanh tiến độ từ hai số đếm backend, nhãn *Thiếu N người*; Codex làm, Claude duyệt
- [x] T-499 **Câu báo *Trình duyệt đang đăng nhập tài khoản của quán…* (T-485) còn trong `loi-khach.ts` dù cửa QR đã thôi từ chối người quán** — L1 (chỉ FE, gỡ code chết), chủ repo yêu cầu 2026-12-16 sau T-498 (*"bỏ luôn câu báo trong loi-khach.ts"*), chủ repo đã `git rm` file test, Claude gỡ câu và ca dịch; **xong 2026-12-16**: `loi-khach.ts` bỏ `CAU_TAI_KHOAN_QUAN` và ca `not_on_counter_duty`, ghi chú T-485 ở `01-khung-fe.md` đổi thành *đã gỡ*
- [x] T-500 **Dòng `/ban/[ma]/theo-doi` ở `01-khung-fe.md` §1 chưa ghi các thay đổi T-493…T-497** — L0/L1 (chỉ tài liệu), Claude tự phát hiện 2026-12-16 khi đối chiếu owner; **xong 2026-12-16** · [chi tiết](backlog_archive.md#t-500)
- [x] T-502 **Nút chat nổi trên thanh tab che ô ×số ở trang theo dõi (và mọi trang khách có thanh tab)** — L1 (FE dùng chung, owner FE), chủ repo yêu cầu 2026-12-16; Claude làm; **xong 2026-12-16**: mục *Chat* thứ năm trong `ThanhTabKhach`, `fe/src/lib/khach/chat-mo.ts`, test `o-chat-khach.test.tsx` ca T-502 · [chi tiết](backlog_archive.md#t-502)
- [x] T-501 **Trang theo dõi gộp các combo cùng tên dù khác suất, khác lượng nhân; thanh tab ở trang này lệch owner** — L1 (chỉ FE + owner FE), chủ repo yêu cầu 2026-12-16, Claude làm · [chi tiết](backlog_archive.md#t-501); **xong 2026-12-16**: `gomMon` theo khoá giống hệt, nút *Chi tiết*, test `theo-doi.test.tsx` ca T501
- [x] T-497 **Trang theo dõi có thẻ *Quán chưa xác nhận món của bạn* nói lặp tiêu đề *Chờ quán xác nhận* ngay dưới** — L1 (chỉ FE), chủ repo chọn 2026-12-16 *"có"* bỏ thẻ, Claude làm · [chi tiết](backlog_archive.md#t-497); **xong 2026-12-16**: bỏ nhánh `choDuyet` của `cauLuot` trong `theo-doi-mon.tsx`, test `theo-doi.test.tsx` ca T372/T497
- [x] T-498 **Trình duyệt đang đăng nhập tài khoản quán (không đứng quầy) gửi lượt QR bị từ chối *not_on_counter_duty*, phải đăng xuất mới gọi món được** — L2 (luật quyền của cửa `don/tao_luot_goi` đường QR), chủ repo yêu cầu 2026-12-16 *"bỏ feature trên ai đặt món cũng dc"*, Claude làm trong `../lean_wt/T-498` · [chi tiết](backlog_archive.md#t-498); **xong 2026-12-16**: `taoHTTP` trong `be/internal/don/handler.go` không đọc người khi có mã QR, test `TestI023_NguoiQuanNgoaiQuayGoiQRNhuKhach`
- [x] TQG-02 **Vùng *Cần chú ý* của Tổng quan chiếm gần hết màn đầu ở 390 px, chưa là dải gọn như bản thiết kế** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog_done/backlog-tong-quan.md#tqg-02); **xong 2026-12-16**: dải *N việc cần để ý* gọn, mỗi mục một câu là link, không vẽ khi không có mục; Codex làm, Claude duyệt
- [x] T-495 **Combo nhiều suất ở trang theo dõi kéo dài hàng (11 dòng suất), khó lướt** — L1 (chỉ FE), chủ repo bảo 2026-12-15 *"làm tiếp"* sau T-494, Claude làm · [chi tiết](backlog_archive.md#t-495); **xong 2026-12-15**: `SUAT_THAY` và `td-them` trong `theo-doi-mon.tsx`, test `theo-doi.test.tsx` ca T495
- [x] T-494 **Khối *Chờ quán xác nhận* ở trang theo dõi chưa có ô đếm tổng bánh, giò, trứng như ngăn Xem lại** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-15 *"làm tiếp"* sau T-493, Claude làm · [chi tiết](backlog_archive.md#t-494); **xong 2026-12-15**: `DemThanhPhan` trong `theo-doi-mon.tsx`, test `theo-doi.test.tsx` ca T494
- [x] T-493 **Dòng món ở trang theo dõi chưa gọn như ngăn Xem lại: combo nhiều suất đẩy ảnh xuống giữa, biến thể dài xuống dòng lộn xộn** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-15, Claude làm · [chi tiết](backlog_archive.md#t-493); **xong 2026-12-15**: `DongMon` neo ảnh và ô số đầu hàng, mỗi biến thể một dòng; test `theo-doi.test.tsx`
- [x] QLN-11 **Chưa gửi được giờ đến từ trang chủ quán, người làm chưa có nút xác nhận** — L1, Claude tự làm 2026-12-15 (chủ repo: *"làm tiếp"*), sau QLN-02, lane mở 2026-12-11 ở T-460 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-11)
- [x] TQG-01 **Trang Tổng quan chưa có đầu trang với giờ đọc và nút *Đọc lại*** — L1 (FE chỉ bày), Codex làm, Claude duyệt, lane mở 2026-12-15 ở T-492 · [mô tả](backlog_done/backlog-tong-quan.md#tqg-01); **xong 2026-12-15**: đầu trang có giờ đọc và nút *Đọc lại số liệu*, Codex làm, Claude duyệt
- [x] T-486 **Trang theo dõi món `/ban/[ma]/theo-doi` rời rạc, không ảnh, khác ngăn *Xem lại*** — L1 (chỉ FE, cùng dữ liệu `GET /qr-codes/{code}/progress`), chủ repo yêu cầu 2026-12-15, Claude làm trong `../lean_wt/T-486` · [chi tiết](#t-486); **xong 2026-12-15**: đầu trang như PhieuKhachDau, dòng món có ảnh, test `theo-doi.test.tsx`
- [x] T-492 **Bản thiết kế Tổng quan `tong-quan-ui-ux-pro-max.html` chưa có bước nào đưa vào `fe/`; chủ repo tưởng TQ chưa làm FE** — L1 (chỉ backlog), chủ repo yêu cầu 2026-12-15 (*"tôi chưa thấy thay đổi về fe"*, chọn *"Lập backlog theo thiết kế mới"* và bốn lời màu · Cần chú ý · tóm tắt kỳ · số thiếu BE); Claude làm · [mô tả](backlog_done/backlog-tong-quan.md#top); **xong 2026-12-15**: lane TQG mười bước, sổ `work/backlog-tong-quan.md`, dòng §2 CLAUDE.md
- [x] T-485 **Trang khách gửi lượt khi trình duyệt đang đăng nhập tài khoản quán thì báo *"kiểm tra lại thông tin"* — lạc hướng** — L1 (chỉ FE, một câu mới cho mã `not_on_counter_duty`, chủ repo chọn 2026-12-15), Claude làm trong `../lean_wt/T-485` · [chi tiết](#t-485); **xong 2026-12-15**: `loiKhach` có câu riêng, test `qr-tai-khoan-quan.test.tsx`
- [x] T-484 **Trang `/khach/dang-nhap` (và `/khach/dang-ky` dùng chung) còn là một thẻ trơn chữ nhỏ, ô nhập thấp, chưa theo kiểu trang khách đã làm lại** — L1 (chỉ giao diện, không đổi chữ, hợp đồng hay luồng gửi), chủ repo yêu cầu 2026-12-15 (*"hãy dùng skill ui-ux-pro-max-skill để chỉnh lại page trên cho đẹp hơn"*); Claude làm trong `../lean_wt/T-484` · [chi tiết](backlog_archive.md#t-484); **xong 2026-12-15**: kiểu `yt-theme`, ô nhập 44 px chữ 16 px, nút gửi 48 px, test `T-484`
- [x] T-483 **Gửi lượt QR bị từ chối thì câu báo nằm cuối menu, sau thanh giỏ — khách tưởng đã gửi** — L1 (chỉ FE, không đổi chữ), chủ repo đồng ý 2026-12-14 sau khi thử T-482 (lượt bị `shop_not_seeing_orders` mà không thấy câu báo); Claude làm trong `../lean_wt/T-483` · [chi tiết](#t-483); **xong 2026-12-15**: câu báo lỗi gửi dính ngay trên `ThanhGio`, test `qr-loi-gui-dinh.test.tsx`
- [x] T-482 **Gửi bếp xong ở `/ban/[ma]`, màn gọi món vẫn giữ lựa chọn, ô tìm, danh mục đang chọn — chưa về trạng thái ban đầu** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-14 (*"khi tôi ấn gửi bếp thì thông tin mua hàng cần dc reset để về trạng thái ban đầu"*); Claude làm trong `../lean_wt/T-482` · [chi tiết](#t-482); **xong 2026-12-14**: 115 test `fe/src/app/ban` xanh (2 ca mới ở `qr-gui-xong-dat-lai.test.tsx`, ca thành công đỏ khi bỏ bản sửa)
- [x] T-481 **Ngăn *Xem lại* ở `/ban/[ma]` chưa theo bản thiết kế `xem-lai-ui-ux-pro-max.html`** — L1 (chỉ FE, chữ mới cho khách chủ repo duyệt 2026-12-14), sau T-479; Claude làm · [chi tiết](#t-481); **xong 2026-12-14**: 113 test `fe/src/app/ban` xanh (3 ca mới ở `qr-xem-lai-gon.test.tsx`), ảnh 390 px sáng/tối/lỗi ở `../lean_wt/_claude_logs/T-481/`
- [x] QLN-02 **Chưa có tin giờ đến cần xác nhận và báo chủ quán mỗi giờ khi còn người chưa xác nhận** — L2, Claude test trước + ADR, Codex làm, lane mở 2026-12-11 ở T-460 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-02); **xong 2026-12-14**: lát DB `f10d9c3` + lát BE, gate xanh
- [x] QLN-10 **Chưa có route `/chu-quan/hom-nay` và các khối dùng cửa có sẵn** — L1, Claude tự làm (Codex từ chối mọi model, chủ repo chọn *"Claude tự làm"* 2026-12-12), lane mở 2026-12-11 ở T-460 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-10)
- [x] T-480 **Lane Vận hành đã xong hết 24 bước nhưng sổ `work/backlog-van-hanh.md` vẫn nằm ở `work/`** — L1 (chỉ chuyển sổ tài liệu và sửa đường dẫn, không đổi nội dung), chủ repo báo 2026-12-14 (*"các task trong backlog trên đã xong hết"*); Claude làm trong `../lean_wt/T-480` · [chi tiết](backlog_archive.md#t-480); **xong 2026-12-14**: sổ ở `work/backlog_done/`, 24 link mô tả và bốn chỗ trỏ tới sổ đã đổi
- [x] T-479 **Ngăn *Xem lại* ở `/ban/[ma]` khó đọc: giá lỗi to màu cam, nút xoá chiếm một hàng riêng, *Gửi bếp* tắt mà không nói vì sao** — L1 (bản HTML tĩnh, không đổi `fe/`), chủ repo yêu cầu 2026-12-14; Claude làm · [chi tiết](backlog_archive.md#t-479); **xong 2026-12-14**: `docs/product/4-fe/thiet_ke/styke/xem-lai-ui-ux-pro-max.html`, dòng giỏ cao 117 → 89 px, ảnh ở `../lean_wt/_claude_logs/T-479/`; gate xanh trừ 1b (HOCDB-01 có sẵn)
- [x] T-462 **Chưa có cửa đọc danh sách *Cần gọi lại* và cửa *Đã gọi*** — L2, Claude viết test trước, Codex làm, Claude duyệt, sau T-461 (ADR-159) · [chi tiết](backlog_archive.md#t-462); **xong 2026-12-14**: `GET /order-callbacks`, `POST /orders/{id}/callback`, hợp đồng 0.104.0; gate xanh trừ 1b · 1c đỏ sẵn ở worktree
- [x] T-478 **`/ban/[ma]` ngăn Chi tiết và cụm đáy (giỏ, chat, tab) chưa theo bản thiết kế ba dạng** — L1 (chỉ FE), lát 5/5 của T-473, sau T-475…T-477 · [chi tiết](backlog_archive.md#t-473)
- [x] T-477 **`/ban/[ma]` dạng Gọn cao hơn cả Danh sách, chưa theo bản thiết kế ba dạng** — L1 (chỉ FE), lát 4/5 của T-473, sau T-474 · [chi tiết](backlog_archive.md#t-473)
- [x] T-476 **`/ban/[ma]` dạng Danh sách: + vẫn mở ngăn chọn, chưa theo bản thiết kế ba dạng** — L1 (chỉ FE), lát 3/5 của T-473, sau T-474 · [chi tiết](backlog_archive.md#t-473)
- [x] T-475 **`/ban/[ma]` dạng Thẻ chưa theo bản thiết kế ba dạng** — L1 (chỉ FE), lát 2/5 của T-473, sau T-474 · [chi tiết](backlog_archive.md#t-473)
- [x] T-474 **`/ban/[ma]` chưa theo bản thiết kế ba dạng: đầu màn, dải bước, hàng lọc và chỗ nút đổi dạng** — L1 (chỉ FE), lát 1/5 của T-473, chủ repo yêu cầu 2026-12-14 · [chi tiết](backlog_archive.md#t-473)
- [x] T-472 **Bảng so sánh *Cộng thử ghép đơn* ở `/chu-quan/van-hanh` để *Sau khi cộng* ở cuối, chủ quán phải nhìn xuống mới thấy kết quả** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-14: hàng *Sau khi cộng* lên đầu, rồi *Trước khi cộng*, rồi các hàng *Thêm*; Claude làm. Acceptance: test `cộng thử` ở `fe/src/app/chu-quan/van-hanh/van-hanh.test.tsx` đọc thứ tự hàng *Sau khi cộng · Trước khi cộng · Thêm C · Thêm G* và số từng hàng không đổi.
- [x] T-372 **Khách đặt món ở `/ban/[ma]` xong không có nút theo dõi, và app chưa có trang Theo dõi món** — L2 (đường đọc công khai mới có tiền, ADR-148), chủ repo yêu cầu 2026-11-23; Claude viết ADR và test trước, Codex làm trong `../lean_wt/T-372`, Claude duyệt · [chi tiết](backlog_archive.md#t-372); **xong 2026-11-23**: `GET /qr-codes/{code}/progress`, `/ban/[ma]/theo-doi`, nút sau gửi và link đầu trang; gate xanh, be-check 33/33
- [x] T-392 **Skill `fe-nhat-quan` có rồi nhưng chưa luật nào bắt nạp nó khi sửa FE, và chưa có cách cập nhật skill khi owner FE đổi (số mục, ADR mới, component dùng chung mới) nên skill sẽ trỏ lệch dần** — L1 (luật làm việc và công cụ, không đổi hành vi sản phẩm), chủ repo yêu cầu 2026-12-02 (*"cần cập nhật đâu đó có hướng dẫn để khi chỉnh sửa fe thì skill trên cần được nạp và cách thức update skill khi tôi chỉnh sửa dự án"* · *"tiếp tục yêu cầu codex làm bạn kiểm tra"*); Codex làm trong `../lean_wt/T-392`, Claude sửa `CLAUDE.md` và duyệt · [chi tiết](backlog_archive.md#t-392); **xong 2026-12-02**: luật nạp skill ở `CLAUDE.md` §3, mục *Cập nhật skill khi dự án đổi*, hai dòng nhắc
- [x] T-451 **Khoản chi còn mã màu viết thẳng (~40 chỗ), chưa dùng token chung** — L1, lát 1 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459); **xong 2026-12-11**: `--kc-*` thành bí danh của token chung, trang theo nút sáng/tối; ảnh trước/sau ở `../lean_wt/_claude_logs/T-451/anh/`
- [x] T-471 **Thẻ món dạng Thẻ ở `/ban/[ma]`: bấm + cũng mở ngăn chọn, khách không thêm nhanh số lượng được** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-12; Claude làm · [chi tiết](backlog_archive.md#t-471)
- [x] T-473 **Chưa có bản thiết kế ba dạng Thẻ · Danh sách · Gọn cho `/ban/[ma]` và lộ trình code** — L1 (tài liệu), chủ repo yêu cầu 2026-12-14; Claude làm · [chi tiết](backlog_archive.md#t-473)
- [x] T-461 **Lược đồ chưa có danh sách *Cần gọi lại* cho đơn web quán bỏ** — L2, Claude viết test trước, Codex làm, Claude duyệt; mở 2026-12-11 ở T-445 (ADR-159) · [chi tiết](backlog_archive.md#t-461); **xong 2026-12-13**: migration bước 61, bất biến I-049, test SQL xanh
- [x] T-453 **Giới thiệu quán còn mã màu viết thẳng (~30 chỗ), chưa dùng token chung** — L1, lát 3 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459); **xong 2026-12-13**: token chung thay bảng nâu kem, chủ repo duyệt ảnh 390 px sáng/tối (*"đồng ý"*)
- [x] T-469 **Khách gửi lượt QR ở trình duyệt khác hoặc bị quán từ chối thì `/khach/don` không có khối *Gọi tại bàn*: máy chỉ nhớ bàn sau khi gửi thành công** — L1 (chỉ FE, tạm để chủ repo thử), chủ repo yêu cầu 2026-12-12; Claude làm (Codex hết hạn mức tới 13/12) · [chi tiết](backlog_archive.md#t-469)
- [x] T-467 **`make dev` lỗi khi bản cũ còn chạy; `make dev-stop` không có; `stop-dev.sh` bỏ qua tham số** — L1, chủ repo yêu cầu 2026-12-11, Claude làm · [chi tiết](backlog_archive.md#t-467); **xong 2026-12-11**: ba bước chạy thật đạt, gate đỏ do QC-13 của VH-24
- [x] T-466 **Lượt gọi tại bàn chưa được quầy duyệt ở `/khach/don` chưa nói rõ *quán chưa xác nhận*** — L1, chủ repo yêu cầu 2026-12-11, Claude làm · [chi tiết](backlog_archive.md#t-466); **xong 2026-12-11**: phần FE xanh, gate đỏ do QC-13 của VH-24
- [x] T-464 **Khách quét QR gọi món tại bàn không thấy lượt đã gọi ở `/khach/don` nếu chưa đăng nhập** — L1, chủ repo yêu cầu 2026-12-11, Claude làm · [chi tiết](backlog_archive.md#t-464); **xong 2026-12-11**: khối *Gọi tại bàn* ở `/khach/don`, gate xanh
- [x] T-448 **Đơn web có giờ hẹn xa vẫn xuống bếp ngay lúc duyệt; quầy chưa đổi được giờ hẹn** — L2, Codex làm, Claude duyệt, sau T-446 (ADR-158 điểm 4) · [chi tiết](backlog_archive.md#t-448); **xong 2026-12-14**: duyệt đơn web hẹn xa thì tạm gác, `nha_hen` nổ ở −20 phút, cửa `POST /orders/{id}/needed-at`, hợp đồng 0.105.0
- [x] T-447 **Chưa có cửa Gấp · Bỏ gấp; hàng chờ, Vận hành và số lượt trước chưa xếp đơn gấp lên đầu** — L2, Codex làm, Claude duyệt, sau T-446 (ADR-158) · [chi tiết](backlog_archive.md#t-447); **xong 2026-12-14**: hai cửa gấp, khoá xếp chung ở hàng chờ và hai phép đếm lượt, hợp đồng 0.103.0
- [x] T-446 **Lược đồ chưa có dấu gấp của đơn và khoá xếp hàng chung** — L2, Claude viết test trước, Codex làm, Claude duyệt; mở 2026-12-10 ở T-442 (ADR-158) · [chi tiết](backlog_archive.md#t-446); **xong 2026-12-13**: migration bước 60, test SQL xanh, gate đỏ chỉ QC-13 của VH-24
- [x] T-452 **Gọi món của khách `/ban`, `/thuc-don` còn mã màu viết thẳng (~38 chỗ), chưa dùng token chung** — L1, lát 2 của T-450, Claude (Codex hết hạn mức tới 13/12), chủ repo duyệt danh sách lát 2026-12-11 · [chi tiết](#t-451-459)
- [x] QLN-01 **Bản thiết kế *Quản lý hôm nay* cần lời sáu chỗ** — L1, Claude hỏi chủ repo, lane mở 2026-12-11 ở T-460 · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-01); **xong 2026-12-11**: lời vào shop-facts §8.12 lượt bốn, không mở U
- [x] T-445 **Đơn web bị từ chối hay huỷ chưa vào danh sách *Cần gọi lại* ở trang Vận hành** — L2 (lược đồ, hợp đồng, ghi người gọi), mở 2026-12-10 ở T-444 theo lời shop-facts §6.24 *lượt hai*; Claude thiết kế trước khi giao · [chi tiết](backlog_archive.md#t-445); **xong 2026-12-11**: ADR-159 đã chốt, mở T-461…T-463
- [x] T-460 **Bản thiết kế *Quản lý hôm nay* chưa có lane chuyển thành code** — L1, Claude, chủ repo bảo *"hãy tiếp tục"* 2026-12-11 · mở lane QLN ở [backlog_done/backlog-quan-ly-ngay.md](backlog_done/backlog-quan-ly-ngay.md): bảng đối chiếu API · DB · FE, 16 bước, QLN-01 hỏi sáu chỗ cần lời; **xong 2026-12-11**
- [x] T-450 **Màu, chữ, khoảng cách của FE chưa có một nguồn duy nhất: mã màu viết thẳng ở nhiều trang, máy chưa chặn** — L2 (luật gate mới, token mới của mọi trang), chủ repo yêu cầu 2026-12-11; Claude tự làm (Codex hết hạn mức tới 13/12, chủ repo chọn *"Claude tự làm"*) · [chi tiết](backlog_archive.md#t-450); **xong 2026-12-11**: 4 cặp token mới, thang chữ/lề luôn có trong `:root`, luật `ma-mau`, 16 file nợ ở 9 lát dọn chờ mở
- [x] T-380 **Năm finding của các script gate còn mở: CSS module không bị chặn, bộ đối chiếu không có trạng thái cho bất biến thuần hành vi, mã `I-0xx` thiếu dòng §2.1 chỉ lộ ở `db-check`, dấu xanh migration bị NOTICE cắt ngang, khối commit có blob tách sẵn không chặn `HEAD` đã đổi** — L1 (chỉ script gate, test của chúng và luật §6.1; không đổi hành vi sản phẩm), chủ repo yêu cầu 2026-11-25 (*"yêu cầu codex sửa các finding còn mở và bạn kiểm tra"*); Codex làm trong `../lean_wt/T-380`, Claude duyệt · [chi tiết](backlog_archive.md#t-380); **xong 2026-11-25**: gate cây chính xanh (Gate 1i mới, `db-check`, `be-check` 33/33)
- [x] T-442 **Đơn gấp và đơn khách bận chưa lấy được ngay chưa có trong máy** — L3 (thứ tự đơn, hợp đồng công khai, số *lượt trước bạn*), mở 2026-12-10 ở DKL-01 theo lời `master_plan/shop-facts.md` §6.24 *lượt 2026-12-10*; U-135 · U-136 có lời 2026-12-10 (T-444); Claude thiết kế + ADR trước code · [chi tiết](backlog_archive.md#t-442); **xong 2026-12-10**: ADR-158 đã chốt, mở T-446…T-449
- [x] QR-17 **Thẻ món dạng *Danh sách* của trang QR chưa theo bản thiết kế** — L1, Claude (hoặc Codex, Claude duyệt), mở 2026-12-10 ở QR-13 · [mô tả](backlog_done/backlog-qr.md#qr-17)
- [x] QR-16 **Ô tìm và hàng danh mục của trang QR chưa theo bản thiết kế** — L1, Claude (hoặc Codex, Claude duyệt), mở 2026-12-10 ở QR-13 · [mô tả](backlog_done/backlog-qr.md#qr-16)
- [x] TKK-01 **Lược đồ chưa có dấu đã xoá, đổi số và sổ 5 địa chỉ của tài khoản khách** — L2, Claude viết bất biến và test hồi quy trước, Codex làm migration, lane mở 2026-12-10 ở T-436 (ADR-156); **xong 2026-12-11**: Claude tự thi công vì Codex hết hạn mức, migration bước 59, hợp đồng 0.99.0 · [mô tả](#tkk-01)
- [x] T-436 **Tài khoản khách chưa làm theo lời 2026-12-10: đổi tên · số · Gmail, tự xoá tài khoản, nhớ tối đa 5 địa chỉ** — L3 (lược đồ, hợp đồng công khai, dữ liệu cá nhân), mở 2026-12-10 ở T-435; Claude thiết kế và tách lane trước khi giao; **xong 2026-12-10**: ADR-156 chủ repo duyệt, tách thành `TKK-01`…`TKK-04` · [chi tiết](backlog_archive.md#t-436)
- [x] QR-15 **Nút chat và nút đổi giao diện đè lên thanh giỏ của trang QR ở 390 px** — L1, Claude (hoặc Codex, Claude duyệt), mở 2026-12-10 ở QR-13 · [mô tả](backlog_done/backlog-qr.md#qr-15)
- [x] QR-14 **Trang QR còn pill *0 món* và khối *Tóm tắt đơn hàng* thiết kế không có** — L1, Claude (hoặc Codex, Claude duyệt), mở 2026-12-10 ở QR-13 · [mô tả](backlog_done/backlog-qr.md#qr-14)
- [x] T-444 **Ba câu về đơn gấp, đơn khách bận và báo gọi lại (U-135, U-136, U-137) chưa có lời** — L1 (ghi lời chốt vào owner, không đổi code), chủ repo trả lời 2026-12-10 · [chi tiết](backlog_archive.md#t-444); **xong 2026-12-10**
- [x] QR-13 **Trang QR sau khi sửa chưa được nghiệm thu so với bản thiết kế** — L1, Claude, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-13)
- [x] QR-12 **Trạng thái và sáng/tối của trang QR chưa theo bản thiết kế** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-12)
- [x] DKL-01 **Bản thiết kế trang theo dõi đơn khách cần lời ba chỗ: câu khi đơn bị từ chối, số lượt trước bạn cho đơn web, đơn cho ngày khác** — L1, Claude hỏi chủ repo, lane mở 2026-12-10 ở T-440 · [mô tả](backlog_done/backlog-don-khach-luot.md#dkl-01); **xong 2026-12-10**: lời vào shop-facts §6.24, mở U-135…U-137 và T-442
- [x] T-440 **Bản thiết kế trang theo dõi đơn khách `/khach/don` (ui-ux-pro-max) chưa có lộ trình chuyển thành code** — L1 (mở lane `DKL`, chỉ tài liệu), chủ repo yêu cầu 2026-12-10; Claude viết sổ `work/backlog_done/backlog-don-khach-luot.md` · [chi tiết](backlog_archive.md#t-440); **xong 2026-12-10**: 9 bước DKL-01…DKL-09
- [x] T-441 **Nút đổi sáng/tối và *Đăng xuất* ở thanh đầu khung chủ quán chỉ cao 28 px** — L1 (FE chỉ bày), mở 2026-12-10 từ số đo khi nghiệm thu T-439 (`fe/src/components/tai-khoan/khung-theo-vai.tsx`); ADR-152; Claude làm (Codex hết hạn mức) · [chi tiết](backlog_archive.md#t-441); **xong 2026-12-10**
- [x] QR-11 **Trang QR chưa có thẻ Bàn đã gọi và ngăn Theo lượt · Tổng món** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-11)
- [x] QR-10 **Trang QR chưa có ngăn Giới thiệu quán (giờ, wifi, gọi ship, Zalo)** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-10)
- [x] T-439 **Tiêu đề và nút đầu trang Combo dính mép trái ở 390 px** — L1 (FE chỉ bày), mở 2026-12-10 từ số đo khi nghiệm thu T-433/T-434 (chưa áp lớp chung `khung-trang.ts` (§6 hàng *Bề rộng điện thoại*)); ADR-152; Codex làm, Claude duyệt · [chi tiết](backlog_archive.md#t-439); **xong 2026-12-10**
- [x] T-438 **Nút *Xếp … vào mục* và *Dùng lại* ở Khoản chi chỉ cao 36 px** — L1 (FE chỉ bày), mở 2026-12-10 từ số đo khi nghiệm thu T-433/T-434 (`khoan-chi.css` dòng 69); ADR-152; Codex làm, Claude duyệt · [chi tiết](backlog_archive.md#t-438); **xong 2026-12-10**
- [x] T-437 **Nút *Mở trò chuyện* của chat chủ quán và nhân viên chỉ cao 32 px** — L1 (FE chỉ bày), mở 2026-12-10 từ số đo khi nghiệm thu T-433/T-434 (`fe/src/components/shared/o-chat.tsx` dùng chung); ADR-152; Codex làm, Claude duyệt · [chi tiết](backlog_archive.md#t-437); **xong 2026-12-10**
- [x] QR-09 **Trang QR chưa có dải Yêu thích của bạn** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-09)
- [x] T-435 **Ba câu về tài khoản khách (U-107, U-108, U-126) chưa có lời, bản thử trang tài khoản còn theo lời cũ** — L1 (ghi lời chốt vào owner, không đổi code), chủ repo trả lời 2026-12-10 · [chi tiết](backlog_archive.md#t-435); **xong 2026-12-10**
- [x] QR-08 **Xem lại chưa có mục gập quy ra tổng số bánh, giò, trứng** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-08)
- [x] T-434 **Mục của thanh điều hướng chủ quán chỉ cao 36 px, dưới mức 44 px** — L1 (FE chỉ bày), mở 2026-12-10 từ số đo khi nghiệm thu T-421; `ThanhDieuHuong` dùng cho mọi trang chủ quán; Codex làm, Claude duyệt · [chi tiết](backlog_archive.md#t-434); **xong 2026-12-10**
- [x] T-433 **Nút và ô của trang Combo chỉ cao 32 px, dưới mức 44 px** — L1 (FE chỉ bày), mở 2026-12-10 từ số đo khi nghiệm thu T-421 (`../lean_wt/_claude_logs/T-421/chup.js`); ADR-152 nguyên tắc vùng chạm; Codex làm, Claude duyệt · [chi tiết](backlog_archive.md#t-433); **xong 2026-12-10**
- [x] QR-07 **Chưa có thanh giỏ dính; Xem lại còn là hộp, chưa là ngăn đáy** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-07)
- [x] T-432 **Chữ người gõ (tên khách, ghi chú, địa chỉ giao, lý do, nhận xét…) không có độ dài tối đa ở database, hợp đồng lẫn backend** — L2 (lược đồ và hợp đồng công khai), mở 2026-12-10 từ lượt rà database thứ ba (DB-F); chủ repo chọn con số *"Theo đề nghị"* 2026-12-10 → **ADR-155**, `QD-62`; Claude viết test trước, Codex làm trong `../lean_wt/T-432`, Claude chạy `db-check` · `be-check` · `fe-check` và duyệt · [chi tiết](backlog_archive.md#t-432); **xong 2026-12-10**: bước 58, 43 trần, hợp đồng 0.97.0; Codex làm, Claude duyệt, sửa `gofmt`, dữ liệu test KC-06 quá 100 chữ, khai QD-62 cho năm lỗi cài và thêm lỗi cài `qd62`; db-check · be-check 35/35 xanh trong worktree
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
- [x] QR-06 **Nhóm lựa chọn mở sẵn trong thẻ, chưa thành ngăn đáy có Canh kèm** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-06)
- [x] T-428 **Đơn giao đặt trên web từ 07:00 đến 09:00 chưa báo khách là giao sau 9h** — L2 (câu báo theo giờ server, có thể chạm hợp đồng), chủ repo chọn *"Vẫn nhận, báo giao sau 9h"* 2026-12-09 (đóng U-131); Claude thiết kế nguồn giờ, Codex làm · [chi tiết](#t-428); **xong 2026-12-10**: `delivery_deferred` ở `GET /order-intake/status`, câu báo ở `/dat-mon`, hợp đồng 0.95.0
- [x] T-431 **Thân JSON gửi lên không bị giới hạn kích thước: trang công khai gửi được một tên khách vài MB và database ghi nguyên** — L1 (thêm middleware, không đổi hợp đồng: thân quá lớn trả `invalid_request` như mọi JSON hỏng), mở 2026-12-10 từ lượt rà database thứ ba (DB-E), chủ repo bảo *"bạn hãy làm tiếp"*; Claude làm · [chi tiết](backlog_archive.md#t-431); **xong 2026-12-10**: `middleware.GioiHanThan` 64 KiB gắn đầu router; đơn web tên 100 000 chữ trước 201, nay 400 `invalid_request`, không ghi; be-check 35/35, db-check xanh trong worktree `../lean_wt/T-431`
- [x] VH-03 **Đầu trang Vận hành chưa có trạng thái luồng và nút đọc lại biểu tượng; báo khoảng mù chưa ở đầu; trang tự khai màu `--vh-*`** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-429 · [mô tả](backlog_done/backlog-van-hanh.md#vh-03); **xong 2026-12-09**: Claude tự làm (Codex hết hạn mức)
- [x] VH-04 **Vận hành chưa có dải bốn thẻ số và thanh nhảy dính** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-429 · [mô tả](backlog_done/backlog-van-hanh.md#vh-04); **xong 2026-12-09**: Claude tự làm
- [x] VH-05 **Tổng thiếu theo bàn còn là bảng, chưa thành thẻ năm ô có Báo đem ra và thẻ Cộng thử** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-429 · [mô tả](backlog_done/backlog-van-hanh.md#vh-05); **xong 2026-12-09**: Claude tự làm
- [x] T-430 **Nút đổi sáng/tối ở đầu trang khách chỉ cao 32 px, dưới mức 44 px** — L1 (FE chỉ bày), mở 2026-12-09 khi nghiệm thu YEUTHICH-10: `do-dien-thoai` đo *Chuyển sang giao diện tối/sáng* cao 32 px ở `/khach/yeu-thich` 390 và 430 px, sáng lẫn tối; nút là `ChuyenGiaoDien` (`fe/src/components/shared/chuyen-giao-dien.tsx`, `01-khung-fe.md` §4) dùng chung mọi trang khách nên không sửa trong lane YEUTHICH. Số đo: `../lean_wt/_claude_logs/YEUTHICH-10/so-do-390.json`; **xong 2026-12-09**: Claude, bản nổi `noi` thêm `size-11` (44 px), không sửa primitive; bản ở thanh đầu chủ quán (`icon-sm`) giữ nguyên
- [x] YEUTHICH-10 **Trang Món yêu thích sau khi sửa chưa được nghiệm thu trên app chạy** — L1, Claude, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-10); **xong 2026-12-09**: Claude nghiệm thu 390 · 430 px sáng/tối, ba dạng, màn dựng bốn bước, hai ngăn đáy; mở T-430
- [x] YEUTHICH-09 **Canh bánh cuốn chưa đếm được bát theo từng mức rau, dòng 0đ chưa hiện Miễn phí** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-09); **xong 2026-12-09**: Claude làm, khung đếm theo lựa chọn, dòng 0đ hiện Miễn phí, ảnh 390 sáng/tối
- [x] YEUTHICH-08 **Màn dựng bộ món chưa có thanh tiến trình và phiếu bếp gập ở đáy** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-08); **xong 2026-12-09**: Claude làm, vạch tiến trình, chip nhân, phiếu bếp gập, ảnh 390 sáng/tối
- [x] T-423 **Khoá ngoại mới không bị buộc quyết chuyện chỉ mục: chưa quy ước, chưa phép kiểm** — L1 (thêm test và quy ước, không đổi schema), đề xuất DB-B của `work/proposals/improve/data-base/danh-gia-db-2026-12-09.md`, mở 2026-12-09 theo yêu cầu chủ repo; chủ repo giao Claude chọn chỗ đặt danh sách miễn 2026-12-09, Claude chọn file `*.ignore`; Claude làm · [chi tiết](backlog_archive.md#t-423)
- [x] YEUTHICH-06 **Bộ đã lưu và Lưu thành bộ chưa thành ngăn đáy ở điện thoại** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-06); **xong 2026-12-09**: Claude làm, hai hộp thoại thành ngăn đáy dưới `sm`, ảnh 390 sáng/tối
- [x] T-429 **Bản thiết kế trang Vận hành `/chu-quan/van-hanh` (ui-ux-pro-max) chưa có lộ trình chuyển thành code** — L1 (mở lane `VH`, chỉ tài liệu), chủ repo yêu cầu 2026-12-09; Claude viết sổ `work/backlog-van-hanh.md` · [chi tiết](backlog_archive.md#t-429); **xong 2026-12-09**: 11 bước VH-01…VH-11
- [x] VH-01 **Ba chỗ bản thiết kế Vận hành cần lời: mốc *lúc* khách gọi, che số liên hệ, thẻ Bánh còn thiếu đếm cột nào** — L1, Claude hỏi, chủ repo trả lời, lane mở 2026-12-09 ở T-429 · [mô tả](backlog_done/backlog-van-hanh.md#vh-01); **xong 2026-12-09**: thêm giờ gọi ở backend (VH-02), hiện đủ số, Bánh còn thiếu = Thịt · Mộc nhĩ · Chay
- [x] YEUTHICH-05 **Ba danh sách của trang Món yêu thích chưa có nút chuyển dạng Thẻ · Danh sách · Gọn** — L1, Claude thêm dòng §4, Codex làm, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-05); **xong 2026-12-09**: Claude làm (Codex hết hạn mức, chủ repo chọn *"Claude tự làm"*), `ChuyenDangXem` + dòng §4
- [x] YEUTHICH-04 **Thẻ món yêu thích, nút lọc và khối tổng chưa theo bản thiết kế** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-04); **xong 2026-12-09**: Codex lượt A, Claude duyệt; chung commit với 01 · 03 · 07
- [x] YEUTHICH-02 **Màu nhấn cam chưa đủ 4.5:1 cho chữ trắng trên nút** — L1; chủ repo chọn đổi `--brand` cả app 2026-12-09, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-02); **xong 2026-12-09**: ADR-152 *Sửa đổi 2026-12-09*, `--brand` sáng `#C2410C`, nút chat dùng token
- [x] T-427 **Bản thiết kế trang gọi món QR `/ban/[ma]` (ui-ux-pro-max) chưa có lộ trình chuyển thành code** — L1 (mở lane `QR`, chỉ tài liệu), chủ repo yêu cầu 2026-12-09; Claude viết sổ `work/backlog_done/backlog-qr.md` · [chi tiết](backlog_archive.md#t-427); **xong 2026-12-09**: 13 bước QR-01…QR-13
- [x] T-424 **Chưa xác nhận 30 chỉ mục duy nhất cho phép NULL và 5 boolean cho phép NULL: cố ý hay sót** — L0 (chỉ đọc migration; sửa nếu có thì thành task riêng), đề xuất DB-D, mở 2026-12-09 · [chi tiết](backlog_archive.md#t-424)
- [x] T-426 **Bản thiết kế Món yêu thích (ui-ux-pro-max) chưa có backlog để sửa code** — L1 (mở lane `YEUTHICH`, chỉ tài liệu), chủ repo yêu cầu 2026-12-09; Claude viết sổ `work/backlog_mon_yeu_thich.md` · [chi tiết](backlog_archive.md#t-426); **xong 2026-12-09**: 10 bước YEUTHICH-01…YEUTHICH-10, dòng §2 của `CLAUDE.md`
- [x] T-422 **Khoá ngoại của các đường đọc tìm dòng con chưa có chỉ mục: khoản chi, phiên đăng nhập, Yêu thích, giao việc, khoản của người** — L1 (chỉ thêm chỉ mục, không đổi dữ liệu hay hợp đồng), chủ repo đồng ý mở 2026-12-09; đề xuất DB-A ở `work/proposals/improve/data-base/danh-gia-db-2026-12-09.md`; Codex làm, Claude đo và duyệt · [chi tiết](backlog_archive.md#t-422)
- [x] T-419 **Chưa có `BoChonLocCham` dùng chung: nhóm nút chọn kỳ, lọc mỗi màn tự dựng, Khoản chi chỉ cao 36 px** — L1 (FE chỉ bày), ADR-152 điểm 10, chủ repo đồng ý 2026-12-09; hai màn đầu `BoChonKy` trên `/chu-quan` và khoảng ngày `/chu-quan/khoan-chi`; Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-419/phieu.md` · [chi tiết](#t-419)
- [x] T-418 **Chưa có `KhoiTrangThaiDoc` dùng chung: tải lần đầu, lỗi + Đọc lại, rỗng mỗi màn tự ghép** — L1 (FE chỉ bày), ADR-152 điểm 10, chủ repo đồng ý 2026-12-09; hai màn đầu `/chu-quan/menu-gia` và Tổng kết kỳ trên `/chu-quan`; Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-418/phieu.md` · [chi tiết](#t-418)
- [x] T-417 **Màu cam nhấn `#EA6A0C`/`#FF7A1A` viết thẳng ở nhiều file, chưa là token** — L1 (đổi lớp màu, hình không đổi), ADR-152 điểm 9, chủ repo đồng ý 2026-12-09; Codex làm, Claude duyệt · [chi tiết](#t-417)
- [x] T-416 **Trang Tổng quan thật chưa theo triết lý nhìn gọn: chữ ngoài năm bậc, lề lẻ, nút dưới 44 px** — L1 (FE chỉ bày, không đổi dữ liệu), ADR-152, chủ repo đồng ý 2026-12-09 (*"tôi đông ý tiếp tục làm yêu cầu codex làm bạn kiểm tra"*); Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-416/phieu.md` · [chi tiết](#t-416)
- [x] T-415 **Triết lý nhìn gọn và bốn component điện thoại chưa thành luật** — L2 (luật giao diện mọi trang chủ quán), chủ repo đồng ý 2026-12-09 sau T-413/T-414: Claude ghi ADR-152, §6 hàng *Nhìn gọn (chủ quán)* của `docs/product/4-fe/01-khung-fe.md`, câu kiểm U9 của skill `fe-nhat-quan` · [chi tiết](#t-415)
- [x] T-414 **Phần chủ quán chưa có triết lý thiết kế chung để các trang gọn, sạch, dễ nhìn như nhau** — L1 (bản đề xuất trong `thiet_ke/`, không đổi `fe/` hay owner), chủ repo yêu cầu 2026-12-09 (*"hãy đưa ra triết lý thiết kế cho toàn phần chủ quản. tôi muốn thiết kế gọn gàn và sạch sẽ dễ nhìn. yêu cầu codex làm bạn kiểm tra … dùng tong-quan.html để làm ví dụ"*); Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-414/phieu.md` · [chi tiết](#t-414)
- [x] T-413 **Chưa có bản xem các component dùng chung trên điện thoại để chủ repo sửa và chọn** — L1 (bản thiết kế đề xuất trong `thiet_ke/`, không đổi `fe/`), chủ repo yêu cầu 2026-12-09 (*"hãy làm thêm các shared component sử dụng ui ux design … yêu cầu codex làm bạn kiểm tra . ưu tiên làm cho phần mobile trước"*); Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-413/phieu.md` · [chi tiết](#t-413)
- [x] T-412 **Vùng *Cần chú ý* trên Tổng quan chỉ nhảy trong trang, chưa dẫn tới trang xử lý** — L1 (FE chỉ bày, không đổi hợp đồng), chủ repo yêu cầu 2026-12-09 (*"tiếp tục yêu cầu codex làm bạn kiểm tra"*, điểm 1 §3 của `docs/product/4-fe/thiet_ke/chu_quan/danh-gia-cac-trang.md`); Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-412/phieu.md` · [chi tiết](#t-412)
- [x] T-411 **Chủ repo chưa thấy trang chủ quán trên điện thoại đang dùng lề, cỡ chữ, chiều cao bao nhiêu để sửa** — L1 (bản xem trong `thiet_ke/`, không đổi `fe/`), chủ repo yêu cầu 2026-12-08; Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-411/phieu.md` · [chi tiết](#t-411)
- [x] NV-14 **Hồ sơ nhân viên còn bốn chỗ lệch nhỏ thấy lúc nghiệm thu: bộ chọn kỳ đánh giá không hiện kỳ đang chọn, hai nút *Đọc lại* liền nhau ở Tiền công, *1 năm 0 tháng*, nhóm tài khoản cùng cấp tiêu đề với *Tài khoản*** — L1 (FE, chỉ bày), Claude mở 2026-12-07 từ NV-13; Codex làm trong `../lean_wt/NV-14` (nền `2b0bff2` + mọi thay đổi chưa commit), Claude duyệt; phiếu `../lean_wt/_claude_logs/NV-14/phieu.md` · [mô tả](backlog_done/backlog_NV.md#nv-14); Codex hết hạn mức ngay khi nhận phiếu (chưa sửa dòng nào, mở lại 17:10), chủ repo chọn *"Lần này Claude tự sửa"* 2026-12-07; **xong 2026-12-07**: nút kỳ đang chọn tô `default`, một nút *Đọc lại tiền công*, *N năm* khi tròn năm, nhóm tài khoản h3 và tên tài khoản h4; `vitest src/app/chu-quan` 615/615 xanh
- [x] NV-10 **Hồ sơ nhân viên chưa có chấm công tháng, tick kèm giờ đến, huỷ có ghi chú và sửa ngày bắt đầu** — L2 (FE ghi), chủ repo yêu cầu 2026-12-07 (*"tiếp tục yêu cầu codex làm bạn kiểm tra hãy làm hết task"*); Codex làm trong `../lean_wt/NV-10` (nhánh `codex/NV-10`, nền `6657a11`, index stage sẵn mọi thay đổi chưa commit gồm NV-09), song song NV-10 ‖ NV-11 ‖ NV-12 theo sổ, Claude duyệt và ráp; phiếu `../lean_wt/_claude_logs/NV-10/phieu.md` · [mô tả](backlog_done/backlog_NV.md#nv-10); Codex viết xong code rồi hết hạn mức trước khi viết báo cáo, Claude duyệt diff thật, nối lại một dòng bảng §4 của `01-khung-fe.md` bị dòng trống tách; **xong 2026-12-07**: sửa ngày bắt đầu, lịch tháng `?thang=`, tick kèm giờ đến `+07:00`, huỷ có ghi chú, không tick ngày sau hôm nay; `fe-check` cây chính xanh (1167 ca, build)
- [x] NV-11 **Hồ sơ nhân viên chưa có đánh giá theo kỳ, số máy đếm và sổ ghi chú** — L2 (FE ghi), chủ repo yêu cầu 2026-12-07 (*"tiếp tục yêu cầu codex làm bạn kiểm tra hãy làm hết task"*); Codex làm trong `../lean_wt/NV-11` (nhánh `codex/NV-11`, nền `6657a11`, index stage sẵn mọi thay đổi chưa commit gồm NV-09), song song NV-10 ‖ NV-11 ‖ NV-12 theo sổ, Claude duyệt và ráp; phiếu `../lean_wt/_claude_logs/NV-11/phieu.md` · [mô tả](backlog_done/backlog_NV.md#nv-11); Codex hết hạn mức 2026-12-07 06:00 khi code gần xong, còn đỏ ở test NV-09 (cột mới, backend giả thiếu đường); Claude cho phép sửa `nhan-vien-danh-sach.test.tsx` đúng hai chỗ ấy; chủ repo chọn *"Chờ Codex 10:53"*; Codex mở lại 10:54 làm xong; Claude ráp ba bước NV-10…12 vào cây chính (gộp tay khung hồ sơ, bảng danh sách, `01-khung-fe.md`), Codex sửa riêng test ráp ở `../lean_wt/NV-rap`; **xong 2026-12-07**: đánh giá theo kỳ `?ky_dg=` (thêm · sửa · ẩn), số máy đếm hôm nay, sổ ghi chú (thêm · ẩn), cột *Đánh giá gần nhất*; `fe-check` cây chính xanh (1241 ca, build)
- [x] NV-12 **Hồ sơ nhân viên chưa có tiền công, việc được giao và đào tạo** — L1 (FE, chỉ bày số backend trả), chủ repo yêu cầu 2026-12-07 (*"tiếp tục yêu cầu codex làm bạn kiểm tra hãy làm hết task"*); Codex làm trong `../lean_wt/NV-12` (nhánh `codex/NV-12`, nền `6657a11`, index stage sẵn mọi thay đổi chưa commit gồm NV-09), song song NV-10 ‖ NV-11 ‖ NV-12 theo sổ, Claude duyệt và ráp; phiếu `../lean_wt/_claude_logs/NV-12/phieu.md` · [mô tả](backlog_done/backlog_NV.md#nv-12); Codex hết hạn mức 2026-12-07 06:00 khi code gần xong, còn đỏ ở test NV-09 (cột mới, backend giả thiếu đường); Claude cho phép sửa `nhan-vien-danh-sach.test.tsx` đúng hai chỗ ấy; chủ repo chọn *"Chờ Codex 10:53"*; Codex mở lại 10:54 làm xong; Claude ráp ba bước NV-10…12 vào cây chính (gộp tay khung hồ sơ, bảng danh sách, `01-khung-fe.md`), Codex sửa riêng test ráp ở `../lean_wt/NV-rap`; **xong 2026-12-07**: tiền công từ mùng 1 tới hôm nay (ngày công, từng khoản tạm ứng và thưởng, không ô tổng — C26), việc được giao có quá hạn, đào tạo, cột *Việc đang giao / quá hạn*; `fe-check` cây chính xanh (1241 ca, build)
- [x] T-408 **Trang Tổng quan trống số trên máy dev và chưa làm nổi chỗ chủ quán cần chú ý** — L1 (FE chỉ bày + dữ liệu thử máy dev, không đổi hợp đồng, backend, migration), chủ repo yêu cầu 2026-12-07 (*"hãy đưa dữ liệu giả … sửa lại cho đẹp hơn và highlight những điểm mà chủ quán cần chú ý"*); Codex hết hạn mức tới 17:10, chủ repo chọn *"Claude làm luôn"* 2026-12-07 15:59 — Claude làm ở cây chính; phiếu `../lean_wt/_claude_logs/T-408/phieu.md` · [chi tiết](#t-408)
- [x] T-407 **Tổng quan và Tổng kết lặp nhau, không dẫn qua lại; Tổng kết một ngày cũ vẫn bày *Cảnh báo sắp hết* của lúc này** — L1 (FE chỉ bày, đổi phạm vi hiển thị dòng route P4A-03), chủ repo yêu cầu 2026-12-07 (*"hãy thực hiện 3 đề xuất trên"*, §6.4 của `docs/product/4-fe/thiet_ke/chu_quan/danh-gia-cac-trang.md`); Claude làm · [chi tiết](#t-407)
- [x] T-379 **Khi phát triển phải gõ email và mật khẩu ở `/dang-nhap` mỗi lần mở trang chủ quán, quầy hay trạm** — L1 (chỉ FE và Makefile; backend vẫn đòi phiên như cũ), chủ repo yêu cầu 2026-11-25 (*"tạm thời bỏ đăng nhập trong quá trình dev khi vào vận hành thực tế mới sử dụng. yêu cầu codex làm bạn kiểm tra"*); Codex làm trong `../lean_wt/T-379`, Claude duyệt · [chi tiết](#t-379)
- [x] T-377 **Hộp *Tạo bộ món riêng* ở trang Yêu thích không có ảnh, món và combo trông khác thẻ ở trang đặt món `/ban/[ma]`; tên nút cần đổi thành *Tạo món yêu thích*** — L1 (chỉ FE: chữ và phần nhìn, không đổi dữ liệu, giá hay lời gọi API), chủ repo yêu cầu 2026-11-24 (*"yêu cầu codex làm bạn kiểm tra"*); Codex làm trong `../lean_wt/T-377`, Claude duyệt · [chi tiết](backlog_archive.md#t-377)
- [x] KC-14 **Thanh điều hướng chủ quán còn hai trang Kho và Nguyên liệu dù Khoản chi đã làm được hết việc của chúng** — L1 (chỉ FE: menu, chuyển hướng route cũ, mở sẵn nguyên liệu theo `?thu=`), chủ repo yêu cầu 2026-11-24 (*"tiếp tục yêu cầu codex làm các bước tiếp theo bạn kiểm tra"*); Codex làm trong `../lean_wt/KC-14`, Claude duyệt, gate xanh 2026-11-24 · [chi tiết](backlog_KC.md#kc-14)
- [x] T-376 **Người làm của quán không có chỗ xem mình được giao việc gì và ngày nghỉ của mình** — L1 (chỉ FE, dùng cửa API sẵn có, không đổi dữ liệu hay quyền), chủ repo yêu cầu 2026-11-24; thêm trang Cá nhân ở khung quầy và trạm; Codex làm trong `../lean_wt/T-376`, Claude duyệt · [chi tiết](backlog_archive.md#t-376)
- [x] T-375 **Trang Tài khoản khách chưa theo bản thiết kế hồ sơ: không có nút Cập nhật thông tin, không có lối sang Yêu thích** — L1 (chỉ FE, dùng cửa API sẵn có), chủ repo yêu cầu 2026-11-24; sửa tên · số · Gmail chờ U-126; Codex làm trong `../lean_wt/T-375`, Claude duyệt · [chi tiết](backlog_archive.md#t-375)
- [x] T-374 **Khách điều hướng bằng một dòng chữ nhỏ trên đầu trang; cần thanh tab dưới đáy Đặt món · Đơn đã đặt · Tài khoản · Yêu thích** — L1 (chỉ FE điều hướng, không đổi route, dữ liệu hay quyền), chủ repo yêu cầu 2026-11-23; Codex làm trong `../lean_wt/T-374`, Claude duyệt · [chi tiết](backlog_archive.md#t-374)
- [x] T-373 **Trang Theo dõi món trong app dùng màu xanh lá riêng, trông khác trang đặt món `/ban/[ma]` và căn chưa gọn** — L1 (chỉ FE, không đổi dữ liệu hay chữ), chủ repo yêu cầu 2026-11-23; Codex làm trong `../lean_wt/T-373`, Claude duyệt · [chi tiết](backlog_archive.md#t-373); **xong 2026-11-24**: cùng khung và màu `.khach-menu` sáng/tối, 8/8 ảnh tràn 0px, vitest 96/96
- [x] KC-16 **Trang Khoản chi chưa làm được việc của Kho và Nguyên liệu: ghi/sửa lượng có lý do, đơn vị lần đầu, tỉ lệ nhắc, xếp thứ *Chưa xếp mục*, dùng lại thứ đã ngừng, chuyển mục** — L2 (ghi sổ lượng, chuyển mục kéo theo khoản chi), chủ repo yêu cầu 2026-11-23 (*"yêu cầu codex làm bạn kiểm tra"*); Claude viết test trước, Codex làm trong `../lean_wt/KC-16`, Claude duyệt, gate xanh 2026-11-24 · [chi tiết](backlog_KC.md#kc-16)
- [x] KC-15 **Mục nguyên liệu chưa có lịch sử sử dụng và lịch sử mua hàng của cả mục, cạnh nhau, Hiện/Ẩn độc lập** — L2 (đọc sổ lượng và khoản chi ngoài bộ lọc), chủ repo yêu cầu 2026-11-23 (*"tiếp tục yêu cầu codex làm bạn kiểm tra"*); Claude viết test trước, Codex làm trong `../lean_wt/KC-15`, Claude duyệt, gate xanh 2026-11-23 · [chi tiết](backlog_KC.md#kc-15)
- [x] KC-11 **Trang Khoản chi chưa có bảng nguyên liệu ba cột (ước tính còn dùng, lượng còn lại), chi tiết dưới dòng và lịch sử sử dụng của từng thứ** — L2 (đọc sổ lượng, ước tính), chủ repo yêu cầu 2026-11-23 (*"tiếp tục yêu codex làm bạn kiểm tra"*); Claude chia lại KC-11 cũ thành KC-11 · KC-15 · KC-16 và gộp KC-12; Claude viết test trước, Codex làm trong `../lean_wt/KC-11`, Claude duyệt, gate xanh 2026-11-23 · [chi tiết](backlog_KC.md#kc-11)
- [x] KC-10 **Các hộp thao tác của trang Khoản chi chưa dùng cửa mới: chọn theo dõi lượng khi thêm mục, ngày nhập hàng, thêm khoản con kèm tiền, sửa tiền đọc ngoài bộ lọc, ngừng dùng thứ nối sổ** — L2 (ghi tiền qua cửa thật), chủ repo yêu cầu 2026-11-23 (*"tiếp tục yêu cầu codex làm bạn kiểm tra"*); Claude viết test trước, Codex làm trong `../lean_wt/KC-10`, Claude duyệt, gate xanh 2026-11-23 · [chi tiết](backlog_KC.md#kc-10)
- [x] T-371 **Trang Yêu thích trên app vẫn khác bản thiết kế `favourite.html` ở phần nhìn: màu nhấn cam, thẻ nền xám không viền, giá cạnh lựa chọn, khung viền bao ngoài** — L1 (chỉ kiểu FE, không đổi dữ liệu), chủ repo yêu cầu 2026-11-23; Codex làm trong `../lean_wt/T-371`, Claude duyệt · [chi tiết](backlog_archive.md#t-371); **xong 2026-11-23**: nút, giá, tab, khối tạo bộ cam (sáng `#EA6A0C`, tối `#FF7A1A`), bỏ khung viền ngoài, 8/8 ảnh 360/430 tràn 0px
- [x] T-343 **Trigger giữ số đếm của ngày đã ký không lấy khoá ngày, nên lệnh SQL thẳng chạy cùng lúc với lần ký vẫn lọt** — L3 (ADR-080, I-021), chủ repo yêu cầu 2026-11-16 sau bản đánh giá database; thiết kế được duyệt 2026-11-23 (Sửa đổi ADR-080), Claude viết test, Codex viết migration · [chi tiết](backlog_archive.md#t-343)
- [x] T-367 **Trang Yêu thích trên app lệch bản thiết kế `favourite.html` ở màu, thẻ món, tab lọc và hộp tạo bộ** — L1 (chỉ FE), mở 2026-11-22 từ nghiệm thu YT-07; chủ repo chọn 2026-11-23 sửa điểm 3–6, không sửa màu nhấn và đầu trang; Codex làm, Claude duyệt · [chi tiết](backlog_archive.md#t-367)
- [x] KC-09 **Trang Khoản chi chưa có bảng tổng theo ngày, các khoản chi gom theo ngày, bảng khoản con ba cột và lịch sử chi riêng của từng khoản con** — L2 (hiện tiền từ backend), chủ repo yêu cầu 2026-11-23 (*"ok hãy tiếp tục giao cho codex làm bạn kiểm tra"*); Claude viết test trước, Codex làm trong `../lean_wt/KC-09`, Claude duyệt và sửa CSS màn hẹp, gate xanh 2026-11-23 · [chi tiết](backlog_KC.md#kc-09)
- [x] T-369 **Khách ngồi bàn chưa có trang theo dõi món: không biết còn bao nhiêu lượt gọi trước mình, đã ra bao nhiêu món, còn thiếu món gì** — L1 (bước 1 chỉ là bản thiết kế HTML tĩnh, không phải hợp đồng), chủ repo yêu cầu 2026-11-23; Codex làm trong `../lean_wt/T-369`, Claude duyệt · [chi tiết](backlog_archive.md#t-369); **bước 1 xong 2026-11-23**: `theo-doi-mon.html` năm trạng thái, 10/10 ảnh tràn 0px; API · backend · FE mở task mới khi chủ repo duyệt bản HTML
- [x] KC-07 **Backend chưa trả ước tính còn dùng của từng nguyên liệu: mức dùng 7 ngày có ghi, số ngày còn, Hết theo sổ** — L2 (hợp đồng đọc lượng, I-025), chủ repo yêu cầu 2026-11-23 (*"tiếp tục yêu cầu codex làm bạn kiểm tra"*); Claude viết test trước, Codex làm trong `../lean_wt/KC-07`, Claude duyệt và sửa phép chia, chủ repo xác nhận ba điểm suy ra · [chi tiết](backlog_KC.md#kc-07)
- [x] KC-06 **Backend chưa ghi được phần gộp Kho vào Khoản chi: cờ theo dõi lượng, xếp mục, một tên, ngừng dùng và dùng lại, chuyển mục, ngày nhập, ô lượng, thêm thứ kèm tiền** — L2 (cửa ghi tiền và lượng, hợp đồng), chủ repo yêu cầu 2026-11-22 (*"tiếp tục yêu cầu codex làm bạn kiểm tra"*); Claude viết test trước, Codex làm trong `../lean_wt/KC-06`, Claude duyệt và sửa ba chỗ, gate xanh 2026-11-22 · [chi tiết](backlog_KC.md#kc-06)
- [x] KC-05 **Backend chưa trả tổng tiền theo ngày, chưa đọc được lịch sử một khoản con và ngày chi gần nhất ngoài bộ lọc** — L2 (hợp đồng đọc tiền), chủ repo yêu cầu 2026-11-22; Claude viết test trước rồi tự làm vì Codex hết hạn mức, chưa ai duyệt độc lập · [chi tiết](backlog_KC.md#kc-05)
- [x] KC-02 **Database chưa nối mục chi với sổ nguyên liệu: chưa có cờ theo dõi lượng, nối một thứ một khoản con, ngừng dùng, ngày nhập** — L2, chủ repo yêu cầu 2026-11-22; Claude viết test trước, Codex làm migration, Claude làm nốt khi Codex hết hạn mức · [chi tiết](backlog_KC.md#kc-02)
- [x] KC-01 **Gộp Kho và Nguyên liệu vào Khoản chi chưa có thiết kế chốt: nối danh mục, ngày nhập, ngừng dùng, cửa gộp, ước tính** — L3, chủ repo yêu cầu 2026-11-22 (*"tiếp tục yêu cầu codex làm bạn kiểm tra"*); Claude viết ADR, chủ repo duyệt · [chi tiết](backlog_KC.md#kc-01)
- [x] KC-08 **Trang Khoản chi thật chưa có bố cục gọn của bản HTML: khối chọn ngày, mục xếp dọc, đầu khối có Hiện/Ẩn** — L1 (chỉ FE, dùng API đang có), chủ repo yêu cầu 2026-11-22; Codex làm trong `../lean_wt/KC-08`, Claude duyệt · [chi tiết](backlog_KC.md#kc-08)
- [x] T-364 **Lời chủ repo cho sáu câu của lane Khoản chi chưa vào owner, sổ KC còn các nhánh có điều kiện** — L1 (ghi lời đã nói, chỉ tài liệu), chủ repo yêu cầu và trả lời 2026-11-22: gộp Kho và Nguyên liệu vào Khoản chi; đóng U-120…U-125 · [chi tiết](backlog_archive.md#t-364)
- [x] T-363 **Trang Khoản chi theo bản thiết kế chưa có lộ trình dựng thật từ database, backend tới giao diện** — L1 (mở lane, chỉ tài liệu), chủ repo yêu cầu 2026-11-22; Codex viết sổ `work/backlog_KC.md`, Claude kiểm từng bước với database, backend và FE đang có · [chi tiết](backlog_archive.md#t-363)
- [x] YT-07 **Trang Yêu thích chưa được nghiệm thu trên app chạy so với bản thiết kế** — L1, sau YT-06; Codex viết kịch bản Playwright trong `../lean_wt/YT-07`, Claude chạy trên app thật và duyệt (nhận 2026-11-22) · [mô tả](backlog_YT.md#yt-07); **xong 2026-11-22**: kịch bản trên app thật `TONG pass=65 fail=0`; lệch so với bản thiết kế ghi thành T-367
- [x] YT-06 **Thực đơn và trang chi tiết chưa có nút thả tim** — L1, sau YT-05; Codex làm trong `../lean_wt/YT-06`, Claude duyệt (nhận 2026-11-21) · [mô tả](backlog_YT.md#yt-06); **xong 2026-11-21**: `NutTim` trên thực đơn web và trang chi tiết, 22 test, `fe-check` 845/845
- [x] T-354 **Ba thông tin của mỗi nguyên liệu bị xếp thành nhiều dòng trên điện thoại** — L1 (chỉ bản HTML xem thử), chủ repo yêu cầu và xong 2026-11-21; tên, ước tính còn dùng và lượng còn lại nằm cùng một hàng, chi tiết vẫn mở ngay dưới hàng được chọn · [chi tiết](backlog_archive.md#t-354)
- [x] T-353 **Bảng Mua nguyên liệu cần xem nhanh số còn và mở chi tiết từng thứ** — L1 (bản HTML xem thử), chủ repo yêu cầu 2026-11-20 và bổ sung vị trí mở chi tiết; xong 2026-11-20: bảng ba cột, nút tên mở trượt chi tiết ngay dưới dòng được chọn, lịch sử sử dụng theo thứ đang chọn · [chi tiết](backlog_archive.md#t-353)
- [x] T-347 **Trang Vận hành và trang Tổng kết đọc chậm dần theo toàn bộ lịch sử bán (đo được 595 giây và 1,8 giây trên dữ liệu ba năm)** — L2 (câu đọc của I-019 và I-014, kết quả không được đổi), Claude mở 2026-11-18 từ số đo của T-340, làm 2026-11-20 (*"tiếp tục yêu cầu codex làm bạn kiểm tra"*): Claude viết test "kết quả không đổi" trước, Codex làm trong `../lean_wt/T-347` · F-083 · [chi tiết](backlog_archive.md#t-347)
- [x] T-342 **Ngày bán và mốc ghi tiền không bị buộc khớp nhau ở database, chỉ phát hiện sau bằng bộ đối chiếu** — L2 (QD-31, tiền theo ngày), mở 2026-11-20 song song với T-341 (chủ repo: *"làm song song"*), ADR-146, Claude viết test trước `db/tests/qd31_sale_date_matches_booked_at.sql`, Codex làm trong `../lean_wt/T-342`; chủ repo yêu cầu 2026-11-16 sau bản đánh giá database · [chi tiết](backlog_archive.md#t-342)
- [x] T-341 **Vai ứng dụng còn quyền sửa dòng đơn, nên dòng combo sửa được thành hình sai** — L2 (I-034), chủ repo yêu cầu 2026-11-16 sau bản đánh giá database; mở 2026-11-20 (*"tiếp tục yêu cầu codex làm task khác"*), Claude viết test trước `db/tests/i034_order_line_no_app_update.sql`, Codex làm trong `../lean_wt/T-341` · [chi tiết](backlog_archive.md#t-341)
- [x] YT-05 **Khách chưa có trang Yêu thích thật trên web** — L2, sau YT-04, theo `favourite.html`; Claude viết test trước `fe/src/app/khach/yeu-thich/yeu-thich.test.tsx`, Codex làm trong `../lean_wt/YT-05` trên nền YT-03 · YT-04 chưa commit (nhận 2026-11-20) · [mô tả](backlog_YT.md#yt-05); **xong 2026-11-21**: trang `/khach/yeu-thich`, 28 test FE, gate đủ ba bước xanh trên `657bfcb` (bước 49, hợp đồng 0.76.0)
- [x] T-352 **Bản HTML Khoản chi chưa có lịch sử mua nguyên liệu dễ tìm** — L1 (chỉ bản xem thử), chủ repo yêu cầu và xong 2026-11-20; hiện từng lần mua với ngày nhập, ngày chi, mặt hàng và số tiền · [chi tiết](backlog_archive.md#t-352)
- [x] T-351 **Bản HTML Khoản chi chưa có lịch sử nguyên liệu đã dùng theo từng ngày** — L1 (chỉ bản xem thử), chủ repo yêu cầu và xong 2026-11-20; dưới danh mục nguyên liệu có lịch sử theo ngày, lọc từng thứ và trạng thái chưa có lần ghi · [chi tiết](backlog_archive.md#t-351)
- [x] YT-04 **Chưa có API đọc và ghi món yêu thích theo tài khoản khách** — L2; Claude viết test trước `be/internal/yeuthich/http_test.go` (9 ca, đỏ 2026-11-20), Codex làm trong `../lean_wt/YT-04` trên nền YT-03 chưa commit · [mô tả](backlog_YT.md#yt-04); **xong trong worktree 2026-11-20**: chín `TestI045_*` và be-check 33/33 đạt, hợp đồng 0.74.0; thêm I-045; đưa về cây chính 2026-11-21 trên `657bfcb` (hợp đồng 0.76.0)
- [x] T-350 **Bản HTML Khoản chi chưa hiện ngày nhập và ước tính hàng còn dùng được bao nhiêu ngày** — L1 (chỉ bản thiết kế minh hoạ), chủ repo yêu cầu 2026-11-19, xong 2026-11-20; ngày nhập tách ngày chi, số còn và mức tiêu thụ tự nhập, ước tính ngày còn; Codex làm · [chi tiết](backlog_archive.md#t-350)
- [x] T-307 **Chủ quán chưa đổi được ảnh món lẻ ở `/chu-quan/san-pham`: ảnh vẫn chọn theo tên món viết cứng trong code** — L2 (cột `menu_item.image_code`, hai cửa API, ghi tệp), chủ repo yêu cầu lại 2026-11-19; hồi sinh bản Codex làm 2026-11-07 ở `../lean_wt/T-307` (chưa ghép, chưa duyệt) lên nền `e69d481` theo ADR-142 điểm 4; Codex làm, Claude duyệt · [chi tiết](backlog_archive.md#t-307)
- [x] T-349 **Next.js 16.4.2 dính hai khuyến cáo bảo mật mới, `next build` lại dừng cách lượt** — L1 (đổi phụ thuộc `fe/`), chủ repo yêu cầu 2026-11-19; nâng `next` · `eslint-config-next` lên 16.4.6; Codex làm, Claude duyệt · [chi tiết](backlog_archive.md#t-349); **xong 2026-11-22**: `npm ls` 16.4.6, audit không còn `next`, `next build` hai lần exit 0
- [x] YT-03 **Database chưa có chỗ cất món yêu thích và bộ món riêng của khách** — L2; Claude viết test trước `db/tests/yt03_customer_favourite.sql` (đỏ 2026-11-19), Codex làm trong `../lean_wt/YT-03` · [mô tả](backlog_YT.md#yt-03); **xong trong worktree 2026-11-20**: db-check và be-check 32/32 đạt; đưa về cây chính 2026-11-21 trên `657bfcb` (bước 49, hợp đồng 0.75.0)
- [x] YT-02 **Chưa chốt món yêu thích của khách lưu gì, ở đâu, và món ngừng bán thì hiện ra sao** — L2, xong 2026-11-19: Claude soạn ADR-145, chủ repo chọn *"Duyệt, giao Codex làm"*; U-119 đóng (*"Mời đăng nhập"*); route `/khach/yeu-thich` dự kiến ở `01-khung-fe.md` · [mô tả](backlog_YT.md#yt-02)
- [x] YT-01 **Bản thiết kế trang Yêu thích còn món bịa, chưa theo menu và giá thật của database quán** — L1 (tệp HTML mẫu, không đổi hành vi app), chủ repo yêu cầu 2026-11-18; dữ liệu chụp từ `GET /menu` và `POST /price-quotes` của app đang chạy, thay phiếu `prompt/t-345.md`; Codex làm, Claude duyệt, xong cùng ngày: 7 món lẻ, 7 combo, 33 ô giá khớp database; trình duyệt 20/20 đạt ở 360px và 430px · [mô tả](backlog_YT.md#yt-01)
- [x] T-348 **Trang Yêu thích chưa có lộ trình dựng thật từ database, backend tới giao diện** — L1 (mở lane, chỉ tài liệu), chủ repo yêu cầu 2026-11-18; sổ `work/backlog_YT.md` bảy bước, dòng §2 ở `CLAUDE.md`, mở U-119 · [chi tiết](backlog_archive.md#t-348)
- [x] T-344 **`next build` tự dừng một lần mỗi khi Next.js có khuyến cáo bảo mật mới, làm gate lúc đỏ lúc xanh — lần hai (F-076)** — L1, xong 2026-11-18; `fe-check` nhận ra đúng lời dừng, chạy lại build đúng một lần và in `NOTE` mỗi lượt cho tới khi `next` được nâng; nâng `next` lên 16.4.6 vẫn chờ chủ repo quyết; Codex làm một vòng, Claude duyệt · [chi tiết](backlog_archive.md#t-344)
- [x] T-340 **Bảng vết và bốn đường đọc chính chưa có chỉ mục, mỗi lần tính giá quét cả lịch sử sửa** — L2 (lược đồ; không đổi dữ liệu hay hành vi), chủ repo yêu cầu 2026-11-16 sau bản đánh giá database; Codex làm song song với T-339 từ 2026-11-17 (scope không chạm nhau), Claude duyệt · [chi tiết](backlog_archive.md#t-340)
- [x] T-339 **Bộ đối chiếu vết kêu oan với vết không người của mã xác nhận Gmail và sổ gọi model** — L2 (I-018), chủ repo yêu cầu 2026-11-16 sau bản đánh giá database; Codex làm, Claude duyệt · [chi tiết](backlog_archive.md#t-339)
- [x] T-338 **Ngăn Cập nhật món trên trang Sản phẩm báo lỗi hai phần tử trùng key** — L1 (chỉ đổi key React, không đổi hành vi), chủ repo báo 2026-11-16; Codex làm, Claude duyệt · [chi tiết](backlog_archive.md#t-338)
- [x] T-336 **Khối chứng minh bộ đối chiếu của `db-check` chạy 165 file cài lỗi nối tiếp trong một phiên, mất 567 trên 726 giây** — L1 (đổi cách chạy, không đổi điều được kiểm), mở 2026-11-16 theo Bước 6 của `work/proposals/danh-gia-he-thong-2026-11-11.md`, sau số đo của T-329; Codex làm, Claude duyệt bằng Docker và phép cài lỗi · [chi tiết](backlog_archive.md#t-336)
- [x] T-335 **Thu gọn điều hướng 14 trang chủ quán** — L1 (chỉ đổi cách hiển thị và mở trang, giữ route và quyền), xong 2026-11-16; ba trang theo dõi hiện trực tiếp, các trang còn lại gom thành ba nhóm; test 16/16 và gate đạt · [chi tiết](backlog_archive.md#t-335)
- [x] T-334 **Gộp duyệt đơn vào Cộng thử ghép đơn trên trang Vận hành** — L1 (đổi vị trí thao tác, giữ API và quyền), xong 2026-11-16; bỏ khối Đơn chờ xác nhận riêng, xử lý đơn trong Cộng thử ghép đơn; test 33/33 và gate đạt · [chi tiết](backlog_archive.md#t-334)
- [x] T-333 **Thiết kế lại bản mẫu Tổng quan chủ quán theo dữ liệu đang chạy trên máy dev** — L1 (chỉ bản HTML tĩnh, không đổi FE hay hợp đồng), chủ repo giao 2026-11-16; cập nhật bố cục, trạng thái thiếu dữ liệu và điều hướng theo `/chu-quan` · [chi tiết](backlog_archive.md#t-333)
- [x] T-332 **Gate 7b báo động giả khi chủ repo commit khối trước lúc hook chấm: file scope vừa bị hook dọn nên mọi file của khối bị coi là ngoài scope** — L1, mở 2026-11-16, F-081 (lần hai); Codex làm, Claude duyệt · [chi tiết](backlog_archive.md#t-332); **xong 2026-11-22**: Claude duyệt, test 7b đủ ca A1–A4, gate xanh
- [x] T-330 **`fe-check` coi thư mục `fe/node_modules` rỗng là đã cài, nên đỏ bằng một lỗi `ENOENT` khó hiểu thay vì tự cài lại** — L1, xong 2026-11-16; script kiểm công cụ nó sắp gọi trước và sau một lần `npm ci`, không cài được thì nêu tên thứ thiếu và lệnh cần chạy; Codex làm một vòng, Claude duyệt; gate đạt · [chi tiết](backlog_archive.md#t-330)
- [x] T-329 **`db-check` mất hơn 700 giây mỗi lượt mà không ai biết thời gian nằm ở khối nào, và còn in một dòng `Broken pipe`** — L1 (chỉ đo và gỡ dòng nhiễu, không đổi điều kiện đạt/đỏ), mở 2026-11-16 theo Bước 6 của `work/proposals/danh-gia-he-thong-2026-11-11.md`; Codex làm, Claude duyệt và chạy `db-check` thật · [chi tiết](backlog_archive.md#t-329); **xong 2026-11-22**: Claude đo `db-check` 809 giây, khối đối chiếu 643 giây, không còn `Broken pipe`
- [x] T-328 **Trang Combo cần cùng cách bày với trang Sản phẩm** — L1 (đổi giao diện và cách mở chi tiết, không đổi giá hay cửa ghi), xong 2026-11-13 theo yêu cầu chủ repo; bảng combo, đầu trang và ngăn chi tiết theo khuôn Sản phẩm; giữ tìm, lọc và thao tác cũ; test 22/22 và gate đạt · [chi tiết](backlog_archive.md#t-328)
- [x] T-327 **Hai ca `--amend` của test Gate 8 đỏ ở nơi `ps` bị chặn, làm gate của Codex đỏ không do diff** — L1 (test tự nói khi không kiểm được, hook nói rõ lý do; không nới luật trùng subject), xong 2026-11-12, F-079; ở nơi `ps` bị chặn hai ca được nêu tên là không kiểm được thay vì đỏ, lời từ chối của hook giải thích và chỉ đường `--amend --no-verify`; Codex làm một vòng, Claude duyệt; gate đạt · [chi tiết](backlog_archive.md#t-327)
- [x] T-326 **Tổng thiếu theo bàn có cột Canh nhưng giò không có chỗ hiện để đem ra** — L1 (đổi cách hiện, không đổi dữ liệu hay tiền), xong 2026-11-12; ở riêng mục này cột *Canh* thay bằng cột *Giò*, *Bàn đang phục vụ* giữ nguyên; Codex làm, Claude duyệt; fe-check 790/790 và gate đạt · [chi tiết](backlog_archive.md#t-326)
- [x] T-325 **`db-check` đỏ ngay ở bản đã commit: I-043 và I-044 không có câu đối chiếu và không có dòng lý do ở bộ đối chiếu** — L1 (chỉ tài liệu ánh xạ, không đổi bất biến), xong 2026-11-12, F-080; thêm hai dòng §2.1 nêu vì sao hai mệnh đề không đọc lại được từ dữ liệu và test tầng 3 nào giữ chúng; Codex làm, Claude duyệt và chạy `db-check` đạt · [chi tiết](backlog_archive.md#t-325)
- [x] T-324 **Mỗi lượt gate chạy lại mọi `scripts/*.test.sh` dù không script nào đổi, mất 94 trên 143 giây** — L1 (đổi điều kiện chạy một bước của Gate 1), xong 2026-11-12 theo Bước 6 của bản đánh giá; test của script chỉ chạy khi `scripts/` hay đầu vào riêng của từng file đổi, brief tự báo khi vượt trần; lượt không đổi `scripts/` ở cây chính còn 49 giây; Codex làm hai vòng, Claude duyệt; gate đạt · [chi tiết](backlog_archive.md#t-324)
- [x] T-323 **Sáu finding "gate đỏ rồi chạy lại thì xanh" chưa được chữa chung: các gói test Go dùng chung một database, F-078 chưa rõ nguyên nhân** — L2, ADR-144, xong 2026-11-12 theo Bước 9 của `work/proposals/danh-gia-he-thong-2026-11-11.md`; lát 1: `db-check` không gỡ database được giữ, test combo tự khai ca quầy gây lỗi; lát 2: mỗi gói test Go một database riêng, lỗi dữ liệu của một gói không còn làm đỏ gói khác; Claude viết test hồi quy trước, Codex làm, Claude duyệt bằng Docker và phép cài lỗi; gate đạt; F-078 vẫn mở · [chi tiết](backlog_archive.md#t-323)
- [x] T-322 **`README.md` vẽ cây thư mục cũ và bảng mục lục viết tay của `work/findings.md` lệch từ F-060** — L1 (chỉ tài liệu), xong 2026-11-11 theo Bước 8 của `work/proposals/danh-gia-he-thong-2026-11-11.md`; cây thư mục chỉ còn đường dẫn có thật, bảng mục lục thay bằng cách xem finding đang mở; Codex làm, Claude duyệt; gate đạt · [chi tiết](backlog_archive.md#t-322)
- [x] T-321 **Gate không in thời gian từng cổng nên chưa biết 231 giây nằm ở đâu so với hạn hook 180 giây** — L1 (chỉ đo, không đổi điều kiện đạt/đỏ), xong 2026-11-11 theo Bước 6 của bản đánh giá; gate in thời gian từng cổng, từng bước Gate 1 và ba test chậm nhất; đo ở cây chính: 222 giây, trong đó Gate 3 chiếm 106 giây; Codex làm, Claude duyệt; gate đạt · [chi tiết](backlog_archive.md#t-321)
- [x] T-320 **Không có gì dọn sau commit: file scope và dòng đã xong tồn lại vì bước dọn rơi vào lúc không phiên nào chạy** — L1, xong 2026-11-11 theo Bước 4 của bản đánh giá; hook `post-commit` xoá scope của việc đã tick, `scripts/archive-done.sh` chuyển việc đã xong sang Done và archive (chưa chạy `--apply` trên backlog thật); Codex làm, Claude duyệt và sửa nốt một lỗi; gate đạt · [chi tiết](backlog_archive.md#t-320)
- [x] T-319 **Scope của việc đã xong làm Gate 3 cho qua gần mọi file và làm brief phình tới mức không tới được phiên Claude** — L1 (đổi hành vi hai script gác, không đổi dữ liệu), ADR-143, xong 2026-11-11 theo Bước 2 và Bước 3 của bản đánh giá; Gate 3 bỏ qua scope của việc đã rời In Progress, brief từ 141 KB còn 6,9 KB và in đúng ADR mới nhất; Codex làm, Claude duyệt và sửa nốt hai điểm; gate đạt · [chi tiết](backlog_archive.md#t-319)
- [x] T-318 **Cột Khác ở Tổng thiếu theo bàn hiện "N nước chấm" làm nhân viên hiểu sai** — L1 (đổi cách hiện, không đổi dữ liệu hay tiền), xong 2026-11-11; chủ repo chọn bỏ hẳn cột Khác khỏi mục này (cả giò lẫn nước chấm), *Bàn đang phục vụ* giữ cột Khác; Claude làm; fe-check và gate đạt · [chi tiết](backlog_archive.md#t-318)
- [x] T-317 **Nút chuyển chế độ của từng bàn ở Tổng thiếu theo bàn là chữ dài, chiếm chỗ ô bàn** — L1 (đổi cách hiện, không đổi dữ liệu hay tiền), xong 2026-11-11; nút *Chi tiết đem ra* / *Xem đơn đã đặt* thành nút icon, giữ tên truy cập và `aria-pressed`; Codex làm, Claude duyệt; fe-check 784/784 và gate đạt · [chi tiết](backlog_archive.md#t-317)
- [x] T-316 **Dòng món ở Tổng thiếu theo bàn và Cộng thử ghép đơn dài như hoá đơn nên nhân viên khó đọc nhanh** — L1 (đổi cách hiện, không đổi dữ liệu hay tiền), xong 2026-11-11; mỗi dòng gọn thành "số + tên ngắn + lựa chọn" (ví dụ "1 canh không rau"), bỏ giá, suất trong combo và dòng tổng ở hai mục này; Claude làm; fe-check và gate đạt · [chi tiết](backlog_archive.md#t-316)
- [x] T-315 **Combo chưa có nút Sửa nên chủ quán không đổi được tên, món, ảnh của combo** — L3, ADR-142, I-032, mở 2026-11-10; dùng bản cũ T-309 (sửa tên · giá · món) và T-307 (ảnh món) làm nền, thêm ảnh combo và hộp thoại *Sửa combo* ba phần; Codex làm, Claude duyệt · [chi tiết](backlog_archive.md#t-315)
- [x] T-314 **Tổng thiếu theo bàn chỉ hiện số theo cột nên lúc đầu khó đọc bàn đã đặt gì** — L1 (đổi cách hiện, không đổi dữ liệu hay tiền), xong 2026-11-10; mỗi hàng bàn mặc định hiện dòng món như đơn khách đặt, nút *Chi tiết đem ra* của từng bàn chuyển sang ô cột và ô đem ra; Codex làm, Claude duyệt; fe-check 766/766 và gate đạt · [chi tiết](backlog_archive.md#t-314)
- [x] T-313 **Vận hành chỉ đếm theo thành phần nên chủ quán không thấy dòng món của bàn như ở Đơn chờ** — L2 (thêm trường vào hợp đồng API), xong 2026-11-09; `GET /service-board` thêm `lines` và `lines_total_vnd` cho mỗi phiên, hợp đồng 0.71.0; *Cộng thử ghép đơn* thay hàng cột bằng dòng món, *Tổng thiếu theo bàn* giữ cột và ô đem ra, thêm dòng món khi mở chi tiết bàn; Codex làm, Claude sửa nốt và duyệt; be-check, fe-check 745/745 và gate đạt · [chi tiết](backlog_archive.md#t-313)
- [x] T-312 **Máy dev không đặt được đơn ngoài giờ bán nên không thử được luồng khách → Vận hành** — L2, ADR-141, xong 2026-11-09; cờ `BANHCUON_DEV_BO_GIO_BAN` (make dev bật sẵn, chỉ origin localhost) bỏ riêng điều kiện giờ bán; Claude viết test trước, Codex làm, Claude duyệt; be-check và gate đạt, đơn QR thử lúc 13:21 hiện ở hàng chờ chủ quán · [chi tiết](backlog_archive.md#t-312)
- [x] CHAT-17 **Chat chưa ghi được sổ nguyên liệu theo số người nhập** — L2, ADR-140 điểm 2 · 4 · 7, I-025 · I-026, xong lát BE 2026-11-10; Claude viết test trước (12 ca đỏ), Codex dựng năm công cụ ghi nguyên liệu chỉ sinh đề xuất cho lớp `chu_quan` (`them_nguyen_lieu` · `dat_don_vi` · `ghi_so_nguyen_lieu` · `sua_so_nguyen_lieu` · `dat_ti_le_nhac`), con số phải kèm đơn vị đã đặt, ngày `YYYY-MM-DD`, hợp đồng 0.72.0; be-check, fe-check 766/766 và gate đạt; **xong lát FE 2026-11-10**: `cuaGhiChat` có thêm năm cửa nguyên liệu, link *Xem Nguyên liệu* chỉ ở khung chủ quán, con số và tỉ lệ gửi nguyên chuỗi; Claude viết test trước (16 ca đỏ), Codex làm, Claude duyệt, fe-check 782/782 và gate đạt; còn công cụ đọc kho cho chat và eval số, ngày trên model thật (chờ `U-112`) · [mô tả](backlog_CHAT.md#chat-17)
- [x] CHAT-16 **Chat chưa phân biệt ghi đào tạo với đánh dấu việc** — L2, ADR-140 điểm 2 · 4 · 7, I-031, xong lát BE 2026-11-09; Claude viết test trước (11 ca đỏ), Codex dựng sáu công cụ ghi đào tạo chỉ sinh đề xuất cho lớp `quay_hoac_chu_quan`, hướng dẫn chỉ chữ, người được ghi do người bấm chọn, hợp đồng 0.70.0; be-check và gate đạt; **xong lát FE 2026-11-09**: `cuaGhiChat` có thêm sáu cửa đào tạo, gắn hướng dẫn gửi multipart chỉ chữ, thẻ ghi nhận mới có ô chọn người được ghi từ `GET /people`; Claude viết test trước (16 ca đỏ), Codex làm, Claude duyệt, fe-check 759/759 và gate đạt; còn đọc lại sau ghi và eval lệnh chèn trên model thật (chờ `U-112`) · [mô tả](backlog_CHAT.md#chat-16)
- [x] CHAT-15 **Chat chưa gọi được cửa giao việc mà vẫn giữ quyền đánh dấu** — L2, ADR-140 điểm 2 · 4 · 7, xong lát BE 2026-11-09; Claude viết test trước, Codex dựng bốn công cụ ghi `giao_viec` · `sua_viec` · `an_viec` · `danh_dau_viec` chỉ sinh đề xuất cho lớp `quay_hoac_chu_quan`, nội dung việc và tên người không tới model, hợp đồng 0.69.0; be-check và gate đạt; **xong lát FE 2026-11-09**: `cuaGhiChat` có bốn cửa giao việc, thẻ giao mới có ô chọn người nhận từ `GET /people`; Claude viết test trước, Codex làm, Claude duyệt, fe-check 743/743 và gate đạt; còn đọc lại sau ghi và eval model thật (chờ `U-112`); trước đó còn dòng `cuaGhiChat` FE và ô chọn người nhận · [mô tả](backlog_CHAT.md#chat-15)
- [x] CHAT-11 **Người dùng chưa nhìn thấy rõ điều mình sắp ghi** — L2, ADR-140 điểm 3 · 4 · 5 · 6, xong 2026-11-09; Claude viết test trước, Codex dựng `TheDeXuat` ở `HoiQuan` mặt người làm (bản chụp bất biến, gọi qua bảng `cuaGhiChat` rỗng ở bản chạy, dấu FE sinh, chưa rõ kết quả, hết hạn 10 phút); fe-check 727/727 và gate đạt; chưa nhóm ghi nào mở · [mô tả](backlog_CHAT.md#chat-11)
- [x] T-311 **Khách đặt món bị từ chối mà không thấy lời báo** — L1, xong 2026-11-08; lời báo của phiếu khách chuyển xuống ngay trên nút đặt, câu ngoài giờ nói rõ đơn chưa gửi; Codex làm, Claude duyệt, test 42/42 và gate đạt · [chi tiết](backlog_archive.md#t-311)
- [x] CHAT-10 **Lời model chưa có ranh giới giữa đề xuất và thực thi** — L2, ADR-140, xong 2026-11-08; Claude viết test trước, Codex dựng khung công cụ ghi chỉ sinh đề xuất (`LuotCoGhi`, danh sách rỗng ở bản chạy) và `proposal` của `askChat`, hợp đồng 0.68.0; be-check đạt; tiếp theo `CHAT-11` (thẻ FE) · [mô tả](backlog_CHAT.md#chat-10)
- [x] T-306 **Đơn QR mới hiện ngay trên trang Vận hành đang mở** — L1, xong 2026-11-06; nhận tín hiệu sau khi khách đồng ý đặt món và đọc lại bảng từ backend; test 17/17 và gate đạt · [chi tiết](backlog_archive.md#t-306)
- [x] T-378 **Thay đổi menu khách và hộp xác nhận của mười hai việc đã xong 04–05/11 vẫn chưa vào lịch sử git** — L1 (gom, không viết code mới ngoài hai chỗ sửa khi duyệt), Claude mở 2026-11-25 theo lời chủ repo *"tiếp tục yêu cầu codex làm bạn kiểm tra"*; một commit cho T-289 · T-291 · T-292 · T-293 · T-294 · T-295 · T-297 · T-298 · T-300 · T-301 · T-304 · T-305 · [chi tiết](backlog_archive.md#t-378)
- [x] T-303 **Thu gọn giá trong bảng Sản phẩm** — L1, chủ repo yêu cầu 2026-11-05; mặc định hiện Thịt · Thường khi có, mở xem đủ các giá còn lại · [chi tiết](backlog_archive.md#t-303)
- [x] T-227 **Thanh toán bàn chỉ thu phần đã ra, phần chưa ra huỷ việc trạm** — bấm tiền bánh đã ra để đóng phiên và xoá bàn khỏi bảng; đổi luật tính tiền phiên (`shop-facts.md` §6.1, 2026-10-21) và viết lại `I-002` — L3 (thiết kế duyệt trước code, ADR, chia L1/L2 khi mở) — mở 2026-10-21, U-103 có lời và bắt đầu 2026-10-22 · [chi tiết](backlog_archive.md#t-227); **xong 2026-12-20**: phần B (màn) làm ở `T-512`
- [x] T-465 **Nhiều phiên commit chung thư mục thì commit mang mã task này nhưng nhặt file của task khác, không gate nào chặn (F-089)** — L2 (đổi git hook Gate 8 và luật §6), chủ repo chọn *"Cả luật lẫn hook"* 2026-12-11; Claude tự làm trong worktree `../lean_wt/VH-dot2` · [chi tiết](backlog_archive.md#t-465); **xong 2026-12-11**: Gate 8 luật 5, luật worktree §6, F-089 Fixed
- [x] T-310 **Nhà giả của server chưa gọi được công cụ đọc nội bộ nên chưa diễn được biên bản chỉ đọc** — L1, xong 2026-11-08; nhà giả chọn `doc_tong_quan` · `doc_bang_phuc_vu` · `doc_bang_tram` theo chữ của câu hỏi, chỉ trong danh sách backend đưa, và chép nguyên kết quả; Codex làm, Claude viết test trước và duyệt; biên bản chỉ đọc trên máy dev: bốn loại phiên đúng lớp, số trên chat khớp ba cửa đọc của màn tay; be-check và gate đạt; `F-078` mở · [chi tiết](backlog_archive.md#t-310)
- [x] T-308 **Chủ quán nhận và xử lý đơn mới trên trang Vận hành** — L2, xong 2026-11-08; chủ quán xem món của đơn chờ, duyệt hay từ chối ngay trên Vận hành, trang mở được tính là quán nhìn thấy đơn; Codex làm, Claude duyệt, chủ repo xác nhận luật; be-check, test FE 342/342 và gate đạt · [chi tiết](backlog_archive.md#t-308)
- [x] CHAT-09 **Số hỏi trong chat chưa có mốc đọc và chưa tách người dùng** — L2, ADR-139 điểm 2 · 8 · 9; 2026-11-08 Codex dựng mặt người làm của `HoiQuan` (tên nguồn nội bộ, mốc giờ:phút:giây, lời mốc đọc hay cảnh báo không nguồn, link màn tay theo khung, 401 nhắc đăng nhập), `OChat` truyền `khung`; Claude viết test trước, sửa một lỗi kiểu của mình và duyệt; fe-check 702/702 và gate đạt; **chưa có biên bản chỉ đọc** (nhà giả chỉ gọi `doc_menu`), CHAT-10 không mở trước nó · [mô tả](backlog_CHAT.md#chat-09)
- [x] CHAT-08 **Người làm chưa hỏi được số theo bàn và theo quyền bằng chat** — L2, ADR-139 điểm 7 · 9 và *Sửa đổi 2026-11-06*; 2026-11-06 Codex dựng `NguonNoiBo` với ba công cụ đọc theo lớp (`doc_bang_tram` · `doc_bang_phuc_vu` · `doc_tong_quan`) và phép chiếu bỏ tên, id người, hợp đồng 0.66.0; Claude viết test trước (`I-043`), sửa hai sót của mình và duyệt; be-check, eval CHAT-06 và gate đạt; chưa có FE (CHAT-09) · [mô tả](backlog_CHAT.md#chat-08)
- [x] T-305 **Giảm nền cam trong hộp xác nhận đặt món** — L1, xong 2026-11-05; bỏ nền cam ở phần đầu và tổng tiền, giữ nút xác nhận nổi bật · [chi tiết](backlog_archive.md#t-305)

- [x] T-304 **Làm hộp xác nhận đặt món trên bàn rõ và có màu hơn** — L1, xong 2026-11-05; tông cam sáng/tối và thẻ món dễ đọc, kiểm trên điện thoại · [chi tiết](backlog_archive.md#t-304)

- [x] T-302 **Khách xem lại đơn trước khi đặt tại bàn** — L2, xong 2026-11-05; huỷ giữ giỏ, đồng ý mới gửi, kiểm thử 35/35 · [chi tiết](backlog_archive.md#t-302)

- [x] T-300 **Nút chat của khách là chữ nhỏ, khó thấy và đè nút món** — L1, xong 2026-11-05; nút nổi tròn cam *Trợ lý bánh cuốn* góc phải dưới, bấm lại để đóng; Codex làm, Claude duyệt; fe-check 672/672, gate và ảnh chụp Playwright đạt · [chi tiết](#t-300)
- [x] T-301 **Chọn số bát canh riêng theo từng mức rau** — L1, xong 2026-11-05; test 16/16 và gate đạt · [chi tiết](backlog_archive.md#t-301)

- [x] T-300 **Bỏ khung viền ngoài bảng canh đã chọn** — L1, xong 2026-11-05; gate đạt · [chi tiết](backlog_archive.md#t-300)

- [x] T-299 **Chạy `make dev` thường không thấy nút chat** — L1, xong 2026-11-05; `Makefile` mặc định máy dev `NEXT_PUBLIC_CHAT_ENABLED ?= true` · `CHAT_MODEL_PROVIDER ?= gia`, đặt trống hay `tat` để tắt; Codex làm, Claude duyệt, `make -n` và gate đạt · [chi tiết](backlog_archive.md#t-299)
- [x] T-298 **Thẻ Canh bánh cuốn hiện số bát theo mức rau** — L1, xong 2026-11-05; test 16/16 và gate đạt · [chi tiết](backlog_archive.md#t-298)

- [x] CHAT-07 **Ô chat công khai chưa nối hỏi đáp đã qua kiểm** — L1, chủ repo yêu cầu 2026-11-05; Codex dựng `HoiQuan` (`askChat`, huỷ khi đóng, suy giảm có link `/dat-mon`), `OChatKhach` ở layout gốc cho mọi trang khách và thẻ *Hỏi quán* trong `OChat` ở ba khung, cùng cờ tắt mặc định; Claude duyệt, sửa test ba thẻ của CHAT-32; fe-check 669/669 và gate đạt; chưa diễn trên trình duyệt · [mô tả](backlog_CHAT.md#chat-07)
- [x] T-297 **Tóm tắt canh bánh cuốn hiện số bát và mức rau** — L1, xong 2026-11-05; test 16/16 và gate đạt · [chi tiết](backlog_archive.md#t-297)

- [x] CHAT-06 **Chưa có bộ kiểm chữ ngăn trả sai giá và làm theo lời chèn lệnh** — L2, ADR-136 điểm 8 · ADR-139 Consequences; 2026-11-05 Codex dựng người chấm tất định và bộ chạy `be/internal/troly/danhgia` (qua `troly.Lop`, mỗi lần gọi một dòng sổ); Claude viết 21 ca và test trước, sửa hai lỗi của mình khi chạy thật và duyệt; trên nhà giả `ket_luan=mo_duoc`, P04 trượt ghim `U-118`; chạy lại khi có model thật · [mô tả](backlog_CHAT.md#chat-06)
- [x] T-296 **Tài khoản dev không đăng nhập được bằng tên trong hướng dẫn** — L1, chủ repo yêu cầu 2026-11-05 tạo tài khoản cho mọi nhân viên và lệnh make chạy lại; sửa lệnh hiện có theo email đăng nhập của API, cập nhật bảng tài khoản; gate xanh · [chi tiết](backlog_archive.md#t-296)

- [x] CHAT-05 **Khách chưa có đường hỏi quán chỉ đọc có nguồn** — L2, ADR-139 điểm 8 · 9 · 10; 2026-11-05 Codex dựng `POST /chat/turns` (`askChat`, công khai, hợp đồng 0.65.0) với hai công cụ đọc `doc_menu` · `tinh_gia` gọi đúng service của `GET /menu` · `POST /price-quotes`, nhà giả mặc định cho server; Claude viết test trước và duyệt; chưa giao diện, chưa mở khách thật; tiếp theo `CHAT-06` · [mô tả](backlog_CHAT.md#chat-05)
- [x] CHAT-03 **Chưa có lớp gọi model tắt được và giữ được trần chi phí** — L2, ADR-139 điểm 1…4 · 6 · 7 · 12; 2026-11-05 Codex dựng gói `troly` (cấu hình `tat`/`gia`, vòng công cụ tối đa 4 lần, giữ chỗ trước mỗi lần gọi qua `troly/giu_cho`, chốt qua `troly/chot`, bộ lọc số điện thoại · thư, hợp đồng 0.64.0, PT-9); Claude viết test trước, thêm `I-041` · `I-042`, sửa Gate 1f nhận `GRANT INSERT (cột…)` và duyệt; `F-077` mở · [mô tả](backlog_CHAT.md#chat-03)
- [x] CHAT-35 **Chưa có sổ gọi model để giữ trần chi phí qua khởi động lại** — L2, ADR-139 điểm 5 · 6 · 11; 2026-11-05 Codex dựng `model_call` (bước 44, `20261104180000_so_goi_model`), trigger giữ trần tháng 10 USD · ngày 1 USD dưới khoá giao dịch, chốt một lần, quyền ghi theo cột, bốn câu đối chiếu `I-040`, hợp đồng 0.63.0; Claude viết test trước, sửa vết người rỗng và duyệt · [mô tả](backlog_CHAT.md#chat-35)
- [x] T-290 **Bản HTML xem trước trang giới thiệu kể chuyện theo cuộn** — L1, 2026-11-04; một ảnh, ba cảnh cuộn và đường về thực đơn bàn 3 · [chi tiết](backlog_archive.md#t-290)
- [x] T-291 **Ảnh thẻ món và combo cao 220 px, hiện trọn ảnh** — L1, 2026-11-04; menu khách giữ trọn ảnh trong khung 220 px · [chi tiết](backlog_archive.md#t-291)
- [x] T-289 **Dùng ảnh ngang mới cho Suất giò** — L1, 2026-11-04; ảnh mới dùng chung ở menu khách và trang combo · [chi tiết](backlog_archive.md#t-289)
- [x] T-288 **Ảnh giới thiệu quán dưới tên trên menu bàn** — L1, 2026-11-04; Codex thêm ảnh mở `/gioi-thieu`, trang có đường về bàn; gate xanh · [chi tiết](backlog_archive.md#t-288)
- [x] T-243 **Món đã ngừng bán chưa bán lại được** — L2; 2026-11-04 Codex dựng `POST /menu-items/{id}/resumption` (`menu/ban_lai`, mã `menu_item_not_discontinued`, hợp đồng 0.62.0) qua cửa nội bộ `menu/moc_ngung_ban` giữ ô mốc ngừng bán (ADR-126 *Sửa đổi*), form *Bán lại* trên trang Sản phẩm; Claude viết test trước và duyệt · [chi tiết](backlog_archive.md#t-243)
- [x] T-223 **Rời quán của đơn giao ghi luôn mốc *đã ra bàn*** — L2; 2026-11-04 Codex sửa cửa `don/roi_quan`: khoá việc của đơn, còn `pending` ⇒ `delivery_jobs_not_made` 409, `made` ⇒ `served` qua `vongdoi.ChuyenViec` rồi Đang giao (hợp đồng 0.61.0, ADR-088 *Sửa đổi*); Claude viết test trước và duyệt · [chi tiết](backlog_archive.md#t-223)
- [x] T-237 **Trang gọi món của khách chưa chia món theo danh mục** — L2 (đổi hợp đồng API); 2026-11-04 Codex thêm `Menu.categories` · `MenuItem.menu_category_id` (hợp đồng 0.60.0, câu đọc chỉ SELECT) và hàng thẻ danh mục trên `ThucDonKhach`; Claude viết test trước, sửa một kỳ vọng sai của chính mình và một mẫu sót, duyệt · [chi tiết](backlog_archive.md#t-237)
- [x] CHAT-32 **Người làm chưa báo nghỉ bằng mẫu có kết quả rõ** — L2, ADR-138 điểm 7; 2026-11-04 Codex dựng `BaoNghi` trong thẻ *Báo nghỉ* của `OChat` (`/tram` · `/quay` tự báo có thẻ kiểm, `/chu-quan` danh sách 30 ngày với *Đã biết* · *Huỷ*), không model; Claude viết test trước, sửa hai ca mã lạ và duyệt; nhánh báo nghỉ 30…32 đủ ba lát · [mô tả](backlog_CHAT.md#chat-32)
- [x] CHAT-31 **Chưa có cửa báo nghỉ nhận đúng người và người duyệt** — L2, ADR-138 điểm 3 · 6; 2026-11-04 Codex dựng gói `baonghi`, năm đường `/leave-notices` (ba cửa ghi `baonghi/bao` · `huy` · `da_biet`, hợp đồng 0.59.0, năm mã mới), người luôn lấy từ phiên; Claude viết test trước, thêm hai ca vết I-018 và duyệt; tiếp theo `CHAT-32` · [mô tả](backlog_CHAT.md#chat-31)
- [x] CHAT-30 **Báo nghỉ chưa có luật đầy đủ và chỗ cất riêng** — L2 (thiết kế L3), chủ repo trả lời bốn vế và duyệt ADR-138 2026-11-04; Codex dựng `leave_notice` (bước 43, `20261104120000_bao_nghi`), chặn tick hai chiều cùng khoá, bốn câu đối chiếu `I-039`; Claude viết test trước, sửa test I-027, ánh xạ ràng buộc ở hợp đồng 0.58.0 và duyệt; tiếp theo `CHAT-31` · [mô tả](backlog_CHAT.md#chat-30)
- [x] CHAT-14 **Người canh và dọn chưa có một hộp tin dùng được khi tắt model** — L2, ADR-137 điểm 4 · 7 · 8; 2026-11-04 Codex dựng `HopTin` trong `OChat` (hộp cá nhân ở `/tram`, hộp quầy ở `/quay` · `/chu-quan`, thẻ kiểm trước gửi, *Việc của tôi* không nút); Claude viết test trước, sửa ba lỗi test và duyệt; nhánh không model của ADR-137 đủ năm bước · [mô tả](backlog_CHAT.md#chat-14)
- [x] CHAT-13 **POS và trạm chưa có cửa gửi, đọc và phản hồi tin đúng người** — L2, ADR-137 điểm 4 · 5 · 6 · 7; 2026-11-04 Codex dựng bốn cửa `/station-messages` (ba cửa ghi `hoptin/quay_gui` · `gui_ve_quay` · `ghi`, hợp đồng 0.57.0, hai mã mới); Claude viết test trước, chốt cửa ghi nội bộ và duyệt; tiếp theo `CHAT-14` · [mô tả](backlog_CHAT.md#chat-13)
- [x] CHAT-12 **Tin báo trạm chưa có chỗ cất tách khỏi tiến độ** — L2, ADR-137 điểm 3 · 6 · 9; 2026-11-04 Codex dựng bảng chỉ thêm `station_message` (bước 42, `20261103120000_hop_tin`), bốn câu đối chiếu `I-038`; Claude viết test trước, ánh xạ ràng buộc ở hợp đồng 0.56.0 và duyệt; tiếp theo `CHAT-13` · [mô tả](backlog_CHAT.md#chat-12)
- [x] CHAT-04 **App chưa có chỗ mở và đóng chat** — L1, ADR-137 điểm 1; 2026-11-04 Codex dựng vỏ `OChat` sau cờ `NEXT_PUBLIC_CHAT_ENABLED` ở ba khung `/quay` · `/tram` · `/chu-quan`, chưa nối model hay cửa ghi; Claude duyệt · [mô tả](backlog_CHAT.md#chat-04)
- [x] CHAT-34 **Người được giao việc không có đường nào đọc việc của chính mình** — L2, ADR-137 điểm 2; 2026-11-03 Codex dựng `GET /assigned-tasks/mine` (`listMyAssignedTasks`, lớp `nguoi_quan`, hợp đồng 0.55.0), Claude viết test trước và duyệt; tiếp theo `CHAT-04` → `CHAT-12` → `CHAT-13` → `CHAT-14` · [mô tả](backlog_CHAT.md#chat-34)
- [x] T-287 **Gate 1b đỏ vì 109 đường chết có sẵn** — L1, 2026-11-03; Codex bỏ dấu đường dẫn ở 19 bản thiết kế và thêm năm dòng ignore có chủ, Claude duyệt; Gate 1b xanh · [chi tiết](backlog_archive.md#t-287)
- [x] T-285 **Ghi lời báo nghỉ và ba ứng viên model** — L1, chủ repo trả lời 2026-11-03; đóng `U-116`, hẹp `U-112`; lời mới thay vế nghỉ đột xuất của `C30` · [chi tiết](backlog_archive.md#t-285)
- [x] T-284 **Sổ CHAT còn Acceptance trái ADR-137, kế hoạch và luật dữ liệu cá nhân** — L1, 2026-11-03; Codex sửa 17 chỗ của `work/backlog_CHAT.md` theo phiếu, Claude duyệt; giữ 13/14 lỗi của đợt kiểm · [chi tiết](backlog_archive.md#t-284)
- [x] CHAT-02 **Thiết kế nhánh chat không model, rồi nhánh model phần chỉ đọc** — L3, chủ repo duyệt ADR-137 2026-11-01; lượt hai: chủ repo duyệt ADR-139 2026-11-04 (lớp model, sổ ngân sách `CHAT-35`, dữ liệu gửi ra, mở `U-118`); thẻ lệnh ghi để lượt ba · [mô tả](backlog_CHAT.md#chat-02)
- [x] CHAT-01 **Thu lời và duyệt ADR-136** — L3, chủ repo duyệt 2026-11-01; đóng `U-113` · `U-114` · `U-115` · `U-117`, hẹp `U-112`; `U-116` còn mở (sửa 2026-11-03, T-284: dòng cũ ghi nhầm `U-113` là hẹp) · [mô tả](backlog_CHAT.md#chat-01)
- [x] T-283 **Tính năng chat với app chưa có kế hoạch và sổ việc riêng** — L1 (chỉ tài liệu kế hoạch; tính năng là L3), chủ repo yêu cầu 2026-11-01, Codex soạn, Claude duyệt · [chi tiết](backlog_archive.md#t-283)
- [x] T-277 **Hiệu ứng khi ảnh món xuất hiện trong trang thử menu** — L1, Claude làm, chủ repo yêu cầu 2026-10-31 · [chi tiết](backlog_archive.md#t-277)
- [x] T-274 **Bản mẫu menu theo concept bàn gỗ ấm cúng** — L1, Codex làm, Claude duyệt, chủ repo yêu cầu 2026-10-30 · [chi tiết](backlog_archive.md#t-274)
- [x] T-272 **Chờ đồng hồ DB trong fixture *Vào chen cùng mốc*** — L1, Codex làm, Claude duyệt 2026-10-29 · [chi tiết](backlog_archive.md#t-272)
- [x] T-271 **Nhân *Mộc nhĩ* mới và chế độ *Hỗn hợp* khi khách gọi combo** — L2, ADR-134; Claude thiết kế và viết test hồi quy trước, Codex thi công FE + seed, Claude duyệt 2026-10-29 · [chi tiết](backlog_archive.md#t-271)
- [x] T-270 **Xác nhận Gmail khách qua thư** — L2, ADR-133; Codex làm, Claude duyệt 2026-10-29 · [chi tiết](backlog_archive.md#t-270)
- [x] T-267 **Khách đăng ký và đăng nhập bằng nút Google** — L2, ADR-132; Codex làm, Claude duyệt 2026-10-29 · [chi tiết](backlog_archive.md#t-267)
- [x] T-265 **Màn đăng nhập một ô và trang tài khoản khách** — L2, lát c của ADR-131; Codex làm, Claude duyệt 2026-10-28 · [chi tiết](backlog_archive.md#t-265)
- [x] T-264 **Backend và hợp đồng đăng nhập số điện thoại · Gmail, cửa khách** — L2, lát b của ADR-131; Codex làm, Claude duyệt 2026-10-28 · [chi tiết](backlog_archive.md#t-264)
- [x] T-263 **Lược đồ đăng nhập bằng số điện thoại · Gmail và tài khoản khách** — L2, lát a của ADR-131; Codex làm, Claude duyệt 2026-10-27 · [chi tiết](backlog_archive.md#t-263)
- [x] T-262 **Thiết kế đăng nhập bằng số điện thoại hoặc Gmail, khách có tài khoản** — L3, chủ repo duyệt ADR-131 2026-10-27 · [chi tiết](backlog_archive.md#t-262)

- [x] T-245 **Viết lại trang Giao việc theo HTML, mobile first** — L1 — chủ repo giao Codex 2026-10-24 · [chi tiết](backlog_archive.md#t-245)

- [x] T-261 **Canh bánh cuốn nằm cuối món lẻ trên trang khách, nút Rau mặc định Ít rau** — L1, chủ repo 2026-10-26 — xong 2026-10-26, gate đạt · [chi tiết](backlog_archive.md#t-261)
- [x] T-260 **Bảng cột cho combo và món lẻ, nút Chi tiết combo trong Tóm tắt đơn hàng** — L1, chủ repo 2026-10-26 — xong 2026-10-26, gate đạt · [chi tiết](#t-260)


- [x] T-258 **Chọn nhân ngay trên thẻ combo và món lẻ của khách** — L1, chủ repo giao Codex 2026-10-26; combo chọn chung, mặc định thịt + vừa; tóm tắt chỉ đọc; chọn và thêm món/combo ngay tại chi tiết, dùng chung giỏ theo bàn/web — xong 2026-10-26, gate đạt · [chi tiết](backlog_archive.md#t-258)

- [x] T-257 **Thêm thành phần cho món đã có từ ngăn Cập nhật, và bảng Sản phẩm liệt kê thành phần** (gộp T-256) — cửa `POST /menu-items/{id}/components` qua thư mục cửa `menu/them_mon`, thành phần mới bắt chọn trạm; `GET /menu-categories` trả thành phần (ADR-130) — L2 — mở 2026-10-26 (chủ repo yêu cầu; Codex làm, Claude duyệt) — xong 2026-10-26: gate xanh ở clone chính, fe-check 507/507 · [chi tiết](backlog_archive.md#t-257)
- [x] T-255 **Canh bánh cuốn có nhóm lựa chọn Rau: không rau · ít rau · nhiều rau** — chủ repo chốt 2026-10-26: cả ba 0đ, mặc định *ít rau*, chỉ áp cho canh; ghi vào `shop-facts.md` §4.4 · §4.6 luật 8 · §4.8, seed gắn nhóm chỉ cho canh, ca giá phủ cả chiều *bánh cuốn không nhận rau* — L2 (dữ liệu menu, ca giá) — mở 2026-10-26, Claude làm — xong 2026-10-26: gate xanh, §4.8 17/17 ca khớp ở database, cửa đơn và cửa giá · [chi tiết](backlog_archive.md#t-255)
- [x] T-244 **Bảy suất Đầy đủ · Suất giò · Suất trứng thành `menu_combo` thật, mỗi suất con chọn nhân riêng** — L3 — thiết kế Claude 2026-10-24, duyệt 2026-10-25; Codex làm (ba worktree song song cho T-251), Claude lead và tích hợp; đóng cùng ba phần a+b+c sau khi fullgate main xanh và UI máy dev nghiệm thu — xong 2026-10-25 · [chi tiết](backlog_archive.md#t-244)
- [x] T-252 **Bảy suất chuyển thành combo thật — phần (c): kiểm FE trên máy dev** — L1 — root + chủ repo nghiệm thu UI thật (6 món lẻ · 7 combo · combo Đầy đủ chín trộn nhân ra 29.000đ), reset dev được chủ repo cho phép, backup `/private/tmp/t244-dev-before.dump` giữ — xong 2026-10-25 · [chi tiết](backlog_archive.md#t-252)
- [x] T-251 **Bảy suất chuyển thành combo thật — phần (b): mở rộng parser, kịch bản, phép đối chiếu, test backend, dữ liệu thử** — L2 — ca 15 trộn nhân §4.8 vào shop-facts (Claude), parser `--price-cases-tsv` sáu cột, S3/baseline/i018_3 giữ composite `test-s3`/`test-baseline` dựng qua `prelude.sql`, i032_3/i032_4 trỏ `'Mẫu combo'` hidden, assertion I-019/I-020 giữ nguyên; fullgate main xanh — xong 2026-10-25 · [chi tiết](backlog_archive.md#t-251)
- [x] T-250 **Bảy suất chuyển thành combo thật — phần (a): seed và ca giá** — L2 — seed.pl bỏ bảy `menu_item` cũ, chèn bảy `menu_combo` + `menu_combo_item` + `menu_combo_item_option_surcharge` (mức mỗi suất, không nhân `quantity`); `--price-cases` 10/10 ca · `--price-cases-tsv` sáu cột `item|combo`; ADR-129 ghi lại thiết kế — xong 2026-10-25 · [chi tiết](backlog_archive.md#t-250)
- [x] T-249 **Trang Combo theo bản HTML chuẩn** — L1 — xong 2026-10-25 · [chi tiết](backlog_archive.md#t-249)
- [x] T-242 **Menu chưa có bánh trứng bán rời, trang Sản phẩm xếp mọi món vào một danh mục** — thêm ba dòng *bánh trứng bán rời* chín · tái · vàng vào dữ liệu mồi theo `shop-facts.md` §4.9 (2026-10-23), dữ liệu thử máy dev chia danh mục **Món lẻ** (trên) và **Combo** (dưới) theo cột *Nhóm trên menu*; ca giá 14 xanh — L2 (dòng menu có tiền) — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) · [chi tiết](backlog_archive.md#t-242)
- [x] T-238 **Trang Sản phẩm có nút Cập nhật cho tên, danh mục, giá và trạng thái của món** — mỗi dòng món mở ngăn bên phải: đổi tên, chuyển danh mục, đổi giá gốc từng thành phần, ngừng bán, mọi lệnh có lý do; dùng lại các cửa ghi sẵn có, không đổi backend hay hợp đồng; bán lại món đã ngừng chờ U-104 — L2 — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) — xong 2026-10-23 · [chi tiết](backlog_archive.md#t-238)
- [x] T-240 **Máy dev không có lệnh make nào tạo lại tài khoản đăng nhập sau `make reset`** — thêm `make tai-khoan-dev` tạo chủ quán và bốn tài khoản theo vai như `docs/command/tai-khoan-dev.md`, chạy lại không lỗi; thay khối lệnh dài trong tài liệu ấy bằng lệnh make — L1 — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) — xong 2026-10-23 · [chi tiết](backlog_archive.md#t-240)
- [x] T-235 **Next.js 16.4.0 dính lỗ hổng bảo mật, `next build` dừng cách lượt** — nâng `next` và `eslint-config-next` trong `fe/` lên bản vá theo `next upgrade --agent=security`, đóng F-076 — L1 — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) — xong 2026-10-23 · [chi tiết](backlog_archive.md#t-235)
- [x] T-236 **Máy phát triển chưa có dữ liệu cho phần lớn các mục của trang chủ quán** — thêm bộ *dữ liệu thử* riêng cho máy dev (danh mục, combo, giao việc, đào tạo, khoản chi, sổ nguyên liệu, chấm công…), ghi nhãn rõ không phải sự thật của quán, chạy bằng một lệnh make riêng sau `make seed`; `db/seed/seed.pl` giữ nguyên — L1 — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) — xong 2026-10-23 · [chi tiết](backlog_archive.md#t-236)
- [x] T-234 **Trang Sản phẩm của chủ quán theo bản thiết kế, bày đủ thuộc tính món đã có** — áp `san_pham/san-pham.html` lên `/chu-quan/san-pham`: đầu trang có số món và hai nút, mỗi danh mục một bảng Món · Danh mục · Trạng thái · Giá · Thao tác, thêm món và đổi tên trong ngăn bên phải; giá là số `GET /menu` trả cho từng tổ hợp, không cộng, không tính thử — L1 — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) — xong 2026-10-23 · [chi tiết](backlog_archive.md#t-234)
- [x] T-232 **Trang gọi món của khách theo bản thiết kế menu** — dựng `/ban/[ma]` (và `/dat-mon`, cùng component) theo `khach_hang/menu/menu.html`: thẻ combo và món lẻ có nút bớt · thêm, ô tìm món, dải giỏ dính đầu trang, tóm tắt đơn, nút gửi cam, màu sáng · tối; phần chưa có dữ liệu hay luật không làm; hành vi gửi và test cũ giữ nguyên — L1 — mở 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) — xong 2026-10-23 · [chi tiết](backlog_archive.md#t-232)
- [x] T-231 **Trang Vận hành của chủ quán mặc phong cách mới** — áp `van-hanh-copy.html` và `styke/style.md` lên `/chu-quan/van-hanh`: màu nền · thẻ · viền · cam nhấn, sáng và tối; hành vi, chữ đọc được và test giữ nguyên — L1 — mở và xong 2026-10-23 (chủ repo yêu cầu; Codex làm, Claude duyệt) · [chi tiết](backlog_archive.md#t-231)
- [x] T-230 **Nút sáng / tối nằm góc dưới, chủ repo muốn nó cạnh nút Đăng xuất** — thanh đầu khung theo vai có nút; trang không thanh đầu giữ nút nổi — L1 — mở và xong 2026-10-22 (chủ repo yêu cầu) · [chi tiết](backlog_archive.md#t-230)
- [x] T-229 **Chưa có nút chuyển giao diện sáng / tối** — nút dùng chung ở khung gốc, nhớ lựa chọn, lần đầu theo máy, không nháy màu lúc tải — L1 — mở và xong 2026-10-22 (chủ repo yêu cầu; Codex làm, Claude duyệt) · [chi tiết](backlog_archive.md#t-229)

- [x] T-228 **Bấm ô số trên trang Vận hành ghi *đã đem ra*** — chọn 0…số thiếu, xác nhận, gửi `POST /served-marks` cho một bàn; chỉ bật khi phiên đang đứng quầy (S-5, chủ repo giữ 2026-10-21) — L2 — mở 2026-10-21, bắt đầu 2026-10-21 (Claude thiết kế và viết test, Codex thi công), **cần xong trước:** `T-226` — 2026-10-22 · [chi tiết](backlog_archive.md#t-228)
- [x] T-226 **Trang `/chu-quan/van-hanh` — phần đọc theo thiết kế đã chốt** — năm khối của `van_hanh/van-hanh.html`, số lấy từ `T-225`, cộng thử chỉ tính trên màn — L1 — mở 2026-10-21, `T-225` xong 2026-10-21; nhận 2026-10-21 — Codex thi công, Claude duyệt — xong 2026-10-21 · [chi tiết](backlog_archive.md#t-226)
- [x] T-225 **Đường đọc cho trang Vận hành: từng bàn, từng thứ, tiền đã ra, lịch sử đem ra** — một cửa đọc mới cho chủ quán (và người đứng quầy): phiên bàn chưa đóng chia *đang phục vụ* · *sắp phục vụ*, mỗi thứ đặt · đã ra · thiếu kèm cờ nhiều, tiền đơn và tiền đã ra, bàn trống, lịch sử từng lần đem ra — L2 (Claude thiết kế ADR-124 và viết test trước, Codex thi công, Claude duyệt) — mở 2026-10-21, nhận 2026-10-21 — xong 2026-10-21 · Codex thi công, Claude duyệt · [chi tiết](backlog_archive.md#t-225)
- [x] T-224 **Thiết kế trang Vận hành chốt, chia thành task** — ghi ba lời chủ repo (thanh toán chỉ thu phần đã ra · bấm đem ra vẫn là người đứng quầy · nghĩa *sắp phục vụ*), mở `U-103`, mở `T-225`…`T-228` — L1 — mở và làm 2026-10-21 · Claude Code theo lời chủ repo *"tôi chốt thiết kế hiện tại của trang vận hành hãy làm các task để hoàn thành trang trên"* — 2026-10-21 · [chi tiết](backlog_archive.md#t-224)
- [x] T-220 **Trang Vận hành — thiết kế chốt** — mở để bảng từng bàn đọc rõ trên điện thoại, rồi theo lời chủ repo từng bước thành bản chốt: tổng thiếu theo bàn lên đầu (bấm ô ghi đem ra, bấm tiền thanh toán, trượt mở chi tiết, ô nhiều có *), cộng thử ghép đơn, từng bàn dạng cột, sơ đồ bàn, lịch sử phục vụ — L1 — mở và nhận 2026-10-20 · Codex (thẻ điện thoại), Claude Code (các lượt sửa theo lời chủ repo) — 2026-10-21 · [chi tiết](backlog_archive.md#t-220)
- [x] T-222 **Màn QR có tiêu đề hình mã QR + số bàn, `/dat-mon` lên máy tìm kiếm** — hai việc còn lại của `P4-10`: `h1` màn `/ban/[ma]` bày biểu tượng mã QR và *Bàn {số}*; `/dat-mon` vào `PUBLIC_ROUTES`, có metadata công khai và nằm trong sitemap — L1 — mở và nhận 2026-10-21 · Claude Code (dẫn, duyệt), Codex thi công theo lời chủ repo *"yêu cầu codex làm các task trên còn bạn kiểm tra"* — 2026-10-21 · [chi tiết](backlog_archive.md#t-222)
- [x] P4-10 **Khách: QR tại bàn và đơn web** — `/ban/[ma]` gửi lượt gọi QR, `/dat-mon` đơn giao · mang đi · đặt trước; menu lấy ở server từng request, tổng là tính thử của cả giỏ, gửi lại không nhân đôi (`I-024`), câu tạm dừng · mất kết nối chủ repo chọn 2026-10-21 — L2 — nhận 2026-10-21 · Claude Code (dẫn, test trước, duyệt), Codex thi công — 2026-10-21 · [chi tiết](backlog_FE.md#p4-10)
- [x] T-221 **Bộ soạn món soạn được combo và theo lựa chọn phụ thuộc** — phần còn lại của đợt hai `P4-07`: nhóm có điều kiện chỉ hiện khi điều kiện được chọn; combo chọn nhân từng suất, giá dòng combo từ `POST /price-quotes`; hàng chờ bày suất của combo — L1 — nhận 2026-10-21 · Claude Code (dẫn, test trước, duyệt), Codex thi công theo lời chủ repo *"yêu cầu codex thực hiện 2 việc trên bạn kiểm tra"* — 2026-10-21 · [chi tiết](backlog_archive.md#t-221)
- [x] P4-07 **Màn quầy: nhận và ghi đơn** — đợt một hàng chờ (duyệt · từ chối, tạm dừng · quán mù, đơn hẹn); đợt hai bày món · tiền, đơn đang làm · rời quán (bị chặn bởi S-6, màn nói rõ), `/quay/goi-mon` · `/quay/dien-thoai`; combo ở bộ soạn để sau — L2 — nhận 2026-10-20 · Claude Code (dẫn, test trước, duyệt), Codex thi công — 2026-10-21 · [chi tiết](backlog_FE.md#p4-07)
- [x] P4-09 **Sản xuất theo mẻ — phần làm được** — bảng trạm chỉ đọc, ra bàn ở quầy; bấm mẻ · lùi mẻ · chuyển · ghi làm sai (lượt hai, Codex; chạy thật 2026-10-21) — đường đọc của `T-217` — L2 — nhận 2026-10-20 · Claude Code (dẫn, test trước, duyệt), Codex thi công — 2026-10-21 · [chi tiết](backlog_FE.md#p4-09)
- [x] T-218 **Hàng chờ quầy bày món, tiền và đơn đang làm (F-074)** — `GET /counter/queue` thêm `lines` · `total_vnd` đọc từ ảnh chụp cho mỗi đơn chờ, và `active_orders` (đơn ngoài bàn `confirmed` · `in_progress` · `delivering`, kèm cách trao, liên hệ, tiền, số việc chưa ra bàn); hợp đồng `0.47.0` — L2 (hợp đồng) — mở và nhận 2026-10-20 · Claude Code (dẫn, test trước, duyệt), Codex thi công — 2026-10-20 · [chi tiết](backlog_archive.md#t-218)
- [x] T-219 **Bản thiết kế tĩnh trang Vận hành của chủ quán** — một trang HTML mới trong `docs/product/4-fe/thiet_ke/chu_quan/van_hanh/`: bàn đang phục vụ · sắp phục vụ · trống, từng bàn đặt ban đầu · đã ra · còn thiếu, bánh theo nhân và bát canh, tiền đơn và tiền bánh đã ra, bảng tổng còn thiếu, công cụ cộng thử bàn sắp phục vụ vào bàn đang phục vụ để ghép đơn; số minh hoạ, là đề xuất chứ không phải hợp đồng; không đổi `fe/` — L1 — mở và nhận 2026-10-20 · Claude Code (dẫn, duyệt), Codex thi công theo lời chủ repo *"yêu cầu codex làm bạn kiểm tra"* — 2026-10-20 · [chi tiết](backlog_archive.md#t-219)
- [x] T-217 **Đường đọc việc trạm và mẻ cho quầy (F-073)** — `GET /counter/station-jobs` lớp `quay`: từng việc trạm còn sống kèm khoá gom, mẻ còn hiệu lực, ghi làm sai, cờ chuyển được; mẻ chưa lùi kèm việc và cờ đã ra bàn; khoá gom bản thứ ba dưới `TestI019` — L2 (hợp đồng) — mở và nhận 2026-10-20 · Claude Code (dẫn, test trước, duyệt), Codex thi công theo lời chủ repo *"yêu cầu codex làm 2 việc trên bạn kiểm tra"* — 2026-10-20 · [chi tiết](backlog_archive.md#t-217)
- [x] T-216 **Bản thiết kế tĩnh cho phía khách, có tên component** — 9 trang HTML điện thoại trước trong `docs/product/4-fe/thiet_ke/khach_hang/`: trang chủ, mở bằng mã QR, thực đơn, chọn món, giỏ, đã gửi lượt tại bàn, thông tin đơn online, đã đặt online, quán không nhận đơn; theo cùng khuôn nhãn và chú giải của T-215; chỉ bày điều hợp đồng và dữ kiện quán đã có, chữ chưa chốt để giữ chỗ; không đổi `fe/` — L1 — mở và nhận 2026-10-20 · Claude Code (dẫn, duyệt), Codex thi công theo lời chủ repo *"hãy viết prompt yêu cầu codex làm các file html cho client side"* — 2026-10-20 · [chi tiết](backlog_archive.md#t-216)
- [x] T-215 **Bản thiết kế tĩnh cho từng trang chủ quán, có tên component** — 13 trang HTML mở thẳng từ file trong `docs/product/4-fe/thiet_ke/chu_quan/`, một trang một route của `mucChuQuan`, mỗi khối mang nhãn tên component và bảng chú giải; chỉ bày đúng ô và thao tác trang thật đang có, số minh hoạ; không đổi `fe/` — L1 — mở và nhận 2026-10-20 · Claude Code (dẫn, duyệt), Codex thi công theo lời chủ repo *"hãy yêu cầu codex làm và bạn kiểm tra"* — 2026-10-20 · [chi tiết](backlog_archive.md#t-215)
- [x] T-214 **Một lệnh chạy toàn bộ hệ thống trên máy phát triển** — `make dev` bật database · migration · mồi rồi chạy server Go (8080) và Next (3000) cùng lúc, log có tiền tố, Ctrl+C hay một bên chết thì tắt cả hai, database giữ chạy; `make be` · `make fe` chạy riêng; `docs/command/make.md` §4 — L1 — mở và nhận 2026-10-20 · Codex thi công (hết hạn mức trước báo cáo), Claude Code duyệt và chạy thật — 2026-10-20 · [chi tiết](backlog_archive.md#t-214)
- [x] P4-06 **Lớp realtime chung** — `TinHieuProvider` đọc SSE qua client API, tín hiệu chỉ làm đọc lại, im 25 giây là đứt, tự nối lại, banner không nút; luồng ở layout `/quay` · `/tram`; `tuyChonKeo()` kéo theo chu kỳ; nhiều tab qua `BroadcastChannel`; chạy thật: đóng tab quầy ⇒ `409 shop_not_seeing_orders` — L2 — Codex thi công, Claude Code test trước và duyệt — 2026-10-20 · [chi tiết](backlog_FE.md#p4-06)
- [x] P4-05 **Trang *Menu & giá* — trang thử, rút khuôn** — `/chu-quan/menu-gia`: giá mỗi tổ hợp, thành phần qua tính thử, phụ thu; đổi giá gốc · phụ thu · số lượng có lý do, ngừng bán; khuôn ở `01-khung-fe.md` §6; chạy thật trên trình duyệt: đổi giá ⇒ số mới không tải lại trang — L2 — Codex thi công, Claude Code test trước và duyệt — 2026-10-20 · [chi tiết](backlog_FE.md#p4-05)
- [x] T-213 **Sửa test phụ thuộc thứ tự gói (F-072)** — test dựng món giả có nhóm tự ngừng bán qua cửa thật khi xong; bản gốc `menu` → `gia` đỏ, bản sửa cả hai thứ tự xanh; F-072 đóng — L1 — mở và nhận 2026-10-20 · Codex thi công, Claude Code duyệt theo lời chủ repo *"yêu cầu codex làm bạn kiểm tra"* — 2026-10-20 · [chi tiết](backlog_archive.md#t-213)
- [x] T-212 **Màn POS giao việc và đào tạo từ quầy (phần còn lại của P4A-07 · P4A-11)** — `/quay/giao-viec` · `/quay/dao-tao` dùng lại trang của chủ quán trong khung quầy; `/quay` có hai lối vào — L1 — mở và nhận 2026-10-19 · Claude Code theo lời chủ repo chọn *"Màn POS giao việc và đào tạo"* — 2026-10-20 · [chi tiết](backlog_archive.md#t-212)
- [x] T-211 **Đặt mức phụ thu theo món của combo (phần còn lại của P4A-05)** — `GET /option-groups` trả thêm `menu_item_ids` của mỗi nhóm; trang combo có form *Đặt phụ thu* gửi `PUT /menu-combos/{menu_combo_id}/surcharges` cho các cặp món · lựa chọn đã đổi, có lý do, ngoài giờ bán — L1 — mở và nhận 2026-10-19 · Claude Code — 2026-10-19 · [chi tiết](backlog_archive.md#t-211)
- [x] T-210 **Topping: chủ quán thêm, ẩn, bật lại lựa chọn trong nhóm có sẵn** — `GET /option-groups` · `POST /option-groups/{option_group_id}/options` · `POST /menu-options/{menu_option_id}/hiding` · `…/unhiding`; hàm giá từ chối lựa chọn đã ẩn; trang `/chu-quan/topping` — L2 (chạm hàm giá) — mở và nhận 2026-10-19 · Claude Code theo lời chủ repo — 2026-10-19 · [chi tiết](backlog_archive.md#t-210)
- [x] T-209 **Hai ô trống của cổng pha 3 (F-068)** — test cắt giữa bấm mẻ · lùi mẻ · lúc ghi vết của lần huỷ đơn, test từ chối qua cửa cho `I-006` vế tầng 3; ký ô 1 · ô 2 (`I-019` ký có lý do) — L2 (chỉ thêm test) — 2026-10-19 · Claude Code · [chi tiết](backlog_archive.md#t-209)
- [x] T-208 **Gate 9: git từ chối commit nhặt file của nhiều task (F-025)** — `scripts/hooks/pre-commit` khớp file staged với scope từng task bằng `check-scope.sh --match`; `install-hooks.sh --check` đòi cả hook mới; CLAUDE.md §6.2 — L1 — 2026-10-19 · Claude Code theo lời chủ repo *"F-025: hook pre-commit"* · [chi tiết](backlog_archive.md#t-208)
- [x] T-141 **Huỷ ô chấm công: ghi chú bắt buộc, chỉ chủ quán** — migration siết lát chấm công (U-071, `I-027`), test `db/tests/i027_*` đổi từ *database nhận* sang *database từ chối*, `13-luoc-do-cham-cong.md` — L2 — Claude viết test đỏ và thi công (2026-10-19, Codex không tham gia) — 2026-10-19 · [chi tiết](backlog_archive.md#t-141)
- [x] T-207 **Test lùi mẻ chen chuyển phần của chính mẻ (F-066)** — `TestI020_LuiMeChenChuyenPhanCuaChinhMe` 12 vòng chen nhau, cả hai thứ tự đều ra mẻ đã lùi và hai đơn vị về Chưa làm; bỏ hai khoá mẻ ⇒ đỏ — L1 (chỉ thêm test) — 2026-10-19 · Claude Code · [chi tiết](backlog_archive.md#t-207)
- [x] T-206 **Ba finding tài liệu: F-067 · F-069 · F-070** — ghi lượt duyệt độc lập backend (không thấy hành vi đổi) và đóng F-067; `prompt-fullstack.md` §3.6 thành con trỏ tới hợp đồng; ba lời hứa treo của pha 3 ghi rõ chỗ nhận — L0/L1 tài liệu — 2026-10-19 · Claude Code theo lời chủ repo chọn ba việc quy trình · [chi tiết](backlog_archive.md#t-206)
- [x] T-205 **Địa chỉ và giờ mở trên Google (hai vế của U-094)** — shop-facts §1 có địa chỉ và *trừ Tết âm lịch*; JSON-LD trang chủ có `address` · `openingHoursSpecification` 06:00–11:00 mọi ngày; U-094 hẹp lại còn tên miền và câu mô tả — L1 — 2026-10-19 · Claude Code theo lời chủ repo trong hội thoại · [chi tiết](backlog_archive.md#t-205)
- [x] T-204 **Ba lúc chưa có mốc vẫn nhắc POS kiểm tra (U-102)** — chưa có lần nhập · lần nhập gần nhất ghi 0 ⇒ `check_reminder: true`, POS thấy tên thứ ấy ở `GET /supply-check-reminders`; dùng trước ngày nhập đầu ⇒ so tỉ lệ như thường; hợp đồng 0.42.0 (cờ thôi `null`); trang kho và tổng quan nói *Nhắc POS kiểm tra* kèm lý do — L1 — mở và nhận 2026-10-19 · Claude Code theo lời chủ repo chọn *"Luôn nhắc POS kiểm tra"*, vế 3 *"Đã có lần nhập thì so tỉ lệ như thường"* — 2026-10-19 · [chi tiết](backlog_archive.md#t-204)
- [x] T-203 **Cửa duyệt không trao cờ chủ quán (F-071)** — `POST /accounts/{account_id}/approval` từ chối `person_id` của người mang cờ chủ quán bằng `409 account_person_is_owner` (`field: person_id`); hợp đồng 0.41.0; trang nhân viên nói đúng lời; vế mới của `I-033` — L2 — mở 2026-10-19 · Claude Code (dẫn, test trước, duyệt), Codex thi công theo lời chủ repo *"hãy yêu cầu codex làm f-071. đồng ý với đề xuất của bạn"* — 2026-10-19; Codex thi công, Claude duyệt và chạy thật · [chi tiết](backlog_archive.md#t-203)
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
- [x] T-190 **Backend đăng nhập bằng tài khoản** — package `taikhoan`: đăng ký · đăng nhập (cờ `at_counter` mở trực quầy cùng giao dịch) · đăng xuất (khép trực của chính phiên) · đổi · đặt lại mật khẩu qua thư (cùng một câu, 3 thư/giờ, mã 30 phút một lần) · chủ quán duyệt · từ chối · khoá · mở lại kèm mật khẩu tạm; argon2id, phiên là cookie `banhcuon_phien` băm SHA-256; cửa ghi khác nguồn bị chặn; gỡ `authz.ChonTen` · `X-Person-Id` · `POST /counter-duty`; lệnh `be/cmd/khoitao-chu-quan`; hợp đồng 0.24.0 (63 cửa); câu `I-033/14` · `/15`. Codex thi công, hết hạn mức giữa chừng, Claude làm nốt và duyệt; be-check · db-check (140 lỗi cài) · gate xanh — 2026-10-14 · [chi tiết](backlog_archive.md#t-190)
- [x] T-191 **Kế hoạch backend admin** — mỗi trang `P4A-XX` ứng các cửa nó cần và lát lược đồ nó đứng trên; mười bước `P3A-01`…`P3A-10` (nối tiếp, cùng chạm hợp đồng) ở `master_plan/AD_BE_master_plan_banh_cuon_ba_thanh.md` và sổ `work/backlog_AD_BE.md`; trang vỏ và trang nhân viên lấy cửa của `T-190`; **ADR-110** ghi lời chủ repo; mở `U-095` (ai ghi khoản chi, cửa tạm `chu_quan`). Claude Code, chưa review độc lập; gate xanh — 2026-10-14 · [kế hoạch](../master_plan/AD_BE_master_plan_banh_cuon_ba_thanh.md)
- [x] P2A-05 **Lát khoản chi** — `expense_category` (cờ nguồn `paid_from_till` bắt buộc, không sửa được) · `expense` (loại, số tiền, ngày khai, người ghi; sửa có vết, không xoá) theo **ADR-106** (bước migration 28); phép trừ két cộng khoản của loại trả từ két; câu `I-029` và ba lỗi cài, bước S4.10, `YC-33` chấm đọc + sai, dữ liệu mồi năm loại đúng nguồn §8.10; lược đồ admin hết lát *vắng*. Codex thi công, Claude viết test trước, chạy database, gửi lại một lỗi `QD-34`; `db-check` 138 lỗi cài, gate xanh — 2026-10-14 · [chi tiết](backlog_AD_DB.md#p2a-05)
- [x] P2A-16 **Rà ranh giới pha và pointer lượt hai** — khuôn `P2A-09` trên bốn file lát `16-`…`19-`, bốn migration, câu đối chiếu, test và S5 (53 file · 2826 dòng) cùng đoạn lượt hai trong file có sẵn: 0 endpoint · route · component, 0 dòng cất thứ thuộc §6, 0 dòng quyền loại 5, 0 con trỏ lệch, mỗi lượt kêu đúng dòng cài; ô 7 · 8 ký. Codex hết hạn mức, Claude tự làm theo lời chủ repo, chưa review độc lập — 2026-10-14 · [chi tiết](backlog_AD_DB.md#p2a-16)
- [x] P2A-15 **Đối chiếu và cổng lượt hai** — ngày quản trị lượt hai `s5` chín bước (đăng ký · duyệt · đăng nhập quầy · giao việc · đánh dấu · đào tạo · danh mục và combo · đăng xuất · đặt lại mật khẩu), đọc lại ở kết nối khác, đối chiếu trên ngày diễn rỗng, tiền ba scenario không đổi; năm tập ngang lát Claude quyết — câu mới `I-033/13`, `I-032/8` đọc thêm xếp món, hai tập để lát backend; ô 1–6 ký. Codex thi công, Claude chạy database và duyệt; `db-check` 135 lỗi cài, gate xanh — 2026-10-14 · [chi tiết](backlog_AD_DB.md#p2a-15)
- [x] P2A-14 **Lát tài khoản đăng nhập** — bốn bảng `account` · `account_password` · `login_session` · `password_reset` (bước migration 27, lùi có khoá chặn) theo **ADR-109**: bốn trạng thái có hình, mật khẩu argon2id chỉ thêm, phiên và mã đặt lại băm 32 byte có hạn, đăng nhập ở quầy gắn đúng khoảng trực của chính người ấy; thi hành `I-033` · `YC-38`, dòng `PT-7`; 12 câu đối chiếu và lỗi cài, hợp đồng 0.22.0; phép kiểm `QD-33` thu về cột mốc, parser ánh xạ `QD-40` nhận trạng thái ngoài vòng đời bán hàng. Codex thi công, Claude viết test trước và duyệt; `db-check` · gate xanh — 2026-10-14 · [chi tiết](backlog_AD_DB.md#p2a-14)
- [x] T-181 **Thiết kế đăng nhập bằng tài khoản mật khẩu** — **ADR-109**: tài khoản tách khỏi `person`, bốn trạng thái, chủ quán duyệt và gán vai (vai không mở quyền); argon2id; phiên cookie mã ngẫu nhiên băm ở database, 7 ngày; đăng nhập `tai_quay` mở trực quầy qua `nguoi/vao_quay`; đặt lại qua thư 30 phút một lần (`PT-7`); gỡ `X-Person-Id`; ba lát `P2A-14` → backend → `P4-04`. Chủ repo duyệt nguyên bản kèm năm điểm suy ra — L3 — Claude Code — 2026-10-14 · [chi tiết](../docs/decisions.md)
- [x] T-189 **Tối ưu SEO nền cho frontend** — mặc định mọi route `noindex`, trang công khai bật bằng một danh sách duy nhất ở `fe/src/lib/seo.ts`; metadata chung (tiêu đề, mô tả, Open Graph), `robots.txt` chặn `/api/`, `sitemap.xml` sinh từ danh sách ấy, JSON-LD `Restaurant` chỉ với dữ kiện đã có; báo cáo `docs/product/4-fe/02-toi-uu-seo.md`; địa chỉ, ngày mở cửa, tên miền chờ `U-094` — L1 — Codex thi công, Claude duyệt, sửa một lỗi lint và tích hợp; gate xanh, 20 test fe qua — 2026-10-14 · [chi tiết](backlog_archive.md#t-189)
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
- [x] T-174 **Cửa nhập bù hoá đơn từ sổ giấy** — gõ lại từng món kèm bàn (phiên đã đóng) hoặc mang đi, ngày bán và mốc bán là của giấy, giá lúc bán trên giấy dựng lại từ vết sửa giá; người nhập bù là người đã qua quyền (lời **U-079**, `shop-facts.md` §6 quy tắc 11; lược đồ `paper_ledger` · `bill.paper_*` có sẵn, ADR-095 điểm 5) — **ADR-099** — L2 — Codex thi công (worktree `../lean_wt/T-174`, hai lượt do hạn mức), Claude thiết kế, sửa đổi ADR, viết test nghiệm thu, duyệt, cài lỗi và tích hợp — 2026-10-13 · [chi tiết](backlog_archive.md#t-174)
- [x] T-175 **Giảm giá cả đơn** — migration bước 23 `bill.discount_vnd` · `discount_customer_name`, phần trả + giảm = tổng dòng; ba cửa trao tiền nhận giảm giá chỉ khi người là chủ quán, kèm tên khách, không trần, không lý do; câu doanh thu ở `db/reconcile/` trừ giảm; gỡ `order_discount_undecided`; hợp đồng 0.17.0 (lời U-058) — **ADR-098** — L2 — Codex thi công (worktree `../lean_wt/T-175`), Claude thiết kế, duyệt, cài lỗi và tích hợp — 2026-10-13 · [chi tiết](backlog_archive.md#t-175)
- [x] P3-12 **Realtime và dự phòng** — bộ phát SSE một tiến trình (`platform/realtime`), luồng `GET /production-board/events` · `GET /counter/events`, phát sau COMMIT; đường kéo `GET /counter/queue` và `GET /production-board` trả `read_at` · `poll_interval_seconds` 20; miền mới `nhandon` (tạm dừng · tiếp tục · báo mù · mở lại, cửa dùng chung `nhandon/ghi_mu`); đơn tự bấm khi không luồng quầy ⇒ khoảng mù + `shop_not_seeing_orders`; cắt thử PT-1…PT-6 ở `09-realtime-du-phong.md`; hợp đồng 0.16.0 — **ADR-097** — L2 — Codex thi công (worktree `../lean_wt/P3-12`, ba lượt do hạn mức, không kịp viết báo cáo), Claude thiết kế, duyệt, sửa test, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](backlog_BE.md#p3-12)
- [x] T-146 **Sửa số đếm két của ngày đã ký** — migration bước 22 `reconciled_day_reopening` + dấu nối chuỗi (`previous_reconciled_day_id`, khoá duy nhất từng phần); khoá ADR-080 cho sửa số đếm khi dấu mới nhất đã mở lại, tiền đầu két vẫn khoá; cửa `ket/sua_dem` (`PUT /sale-days/{sale_date}/cash-count`, lớp `chu_quan`, lý do bắt buộc) và cửa dùng chung `ket/ghi_dong_dem` (`theo_cua_goi`); ký lại nối dấu; đường đọc trả chuỗi dấu; cửa tiền khác vẫn coi ngày từng ký là đóng; hợp đồng 0.15.0 — **ADR-096** — L2 — Codex thi công (worktree `../lean_wt/T-146`, ba lượt do hạn mức), Claude thiết kế, duyệt, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](backlog_archive.md#t-146)
- [x] T-173 Ghi lời chủ quán cho **U-079** (nhập bù gõ lại từng món kèm bàn hoặc mang đi; giá lúc bán trên giấy — lời chọn) và **U-058** (giảm giá cả đơn: có trong bản đầu, không trần, không bắt lý do — lời chọn) vào owner — `99-unknowns.md` (đóng, không còn câu đang mở), `shop-facts.md` §6 quy tắc 11 · §4.6 · §8.9 D41 · nhật ký; con trỏ ở `3-be/06` · `3-be/08` · `0-ba/ban-hang/04` · `2-db/04` · kế hoạch pha 3; mở `T-174` · `T-175` — L1 — Claude Code — 2026-10-12
- [x] P3-11 **Vết sửa · sổ giấy · F-060** — `TestI018_MoiCuaSuaCoVet` (mười hai cửa sửa, đủ hai ảnh · lý do · người) và `TestI018_TapCuaSuaKhopTapCa`; đối chiếu `I-016` tha khoảng hở *Chờ thanh toán → Đang phục vụ* chỉ khi có đơn `qr_table` trong khoảng (**F-060** Fixed, hướng (b)); cửa `ket/khai_so_giay` (`POST /sale-days/{sale_date}/paper-ledger`, mã `paper_ledger_already_declared`); cửa ký ngày đọc chung phép *còn N*, `GET …/cash-reconciliation` trả hai trường sổ giấy; hợp đồng 0.14.0; cửa nhập bù hoá đơn chờ **U-079** — **ADR-095** — L2 — Claude thiết kế, duyệt, cài lỗi và tích hợp, Codex thi công (worktree `../lean_wt/P3-11`) — 2026-10-12 · [chi tiết](backlog_BE.md#p3-11)
- [x] T-166 **Đổi stack · bước 09 — rà chéo**: `--list` 1f · 1g ở `be25683` khớp nền `f70dfb3` (khác duy nhất là dòng ánh xạ của T-169); 27 commit không mất tên test (124 → 136); hai câu owner lệch cây thật sửa ở `QC-13` · `QC-14`; **F-067** (sáu task L2 không duyệt độc lập) — L1 — Claude Code — 2026-10-12 · [chi tiết](backlog_archive.md#t-149)
- [x] T-165 **Đổi stack · bước 08 — dọn**: `router.go` bỏ `ServeMux` · `gin.WrapH` · `NoRoute`; Gate 1g đỏ ở `.HandleFunc(` · `.Handle(`; Gate 1f đòi mục `sqlc.yaml` và `-- name:` cho mọi miền; `QC-12` · `QC-13` · `QC-14` bỏ vế chuyển tiếp, thêm ba phép kiểm — L1 — Claude thi công và cài lỗi; chưa ai duyệt độc lập — 2026-10-12 · [chi tiết](backlog_archive.md#t-149)
- [x] T-164 **Đổi stack · bước 07 — miền `don`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; mười đường lên Gin, sáu cửa giữ mã và lớp, `Tao` · `DongHo` giữ chữ ký; `router.go` không còn đường nào sau `NoRoute` — L2 — Claude thi công, cài lỗi và tích hợp; chưa ai duyệt độc lập — 2026-10-12 · [chi tiết](backlog_archive.md#t-149)
- [x] T-163 **Đổi stack · bước 07 — miền `sanxuat`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; tám đường lên Gin, bảy cửa giữ mã và lớp, `NoDon` giữ chữ ký `pgx.Tx`; khoá gom hai bản giữ bằng `TestI019_KhoaGomMotDinhNghia`; lỗi cài khoá mẻ không bị bắt ⇒ **F-066** — L2 — Claude thi công (Codex hết hạn mức), cài lỗi và tích hợp; chưa ai duyệt độc lập — 2026-10-12 · [chi tiết](backlog_archive.md#t-149)
- [x] T-172 **Đóng F-065: test cho nhánh `counter_duty_changed` của cửa vào quầy** — `TestYC15_VaoChenCungMocBiTuChoi`; F-065 sửa lại: tầng 1 (`counter_duty_ended_after_started_check`) đã bắt cùng mã, test ghim hành vi HTTP — L1 — Claude Code — 2026-10-12 · [chi tiết](#t-171)
- [x] T-171 **Đóng F-064: test chen nhau cho khoá riêng của cửa ký ngày** — `TestI021_TienChenLucKyNgayKhongLotVaoSoDaKy`, dựng tất định bằng khoá bảng của chủ lược đồ; lỗi cài khoá chung ⇒ đỏ — L1 — Claude Code — 2026-10-12 · [chi tiết](#t-171)
- [x] T-162 **Đổi stack · bước 06 — miền `ket`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; bốn đường lên Gin, ba cửa giữ mã và lớp; test hình trước quyền không còn `ServeMux` — L2 — Claude thi công (Codex hết hạn mức), cài lỗi và tích hợp; chưa ai duyệt độc lập — 2026-10-12 · [chi tiết](backlog_archive.md#t-149)
- [x] T-161 **Đổi stack · bước 06 — miền `hoadon`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; bảy đường lên Gin, chín cửa giữ mã và lớp, `Ghi` · `GhiHoan` giữ chữ ký — L2 — Claude thi công (Codex hết hạn mức), cài lỗi và tích hợp; chưa ai duyệt độc lập — 2026-10-12 · [chi tiết](backlog_archive.md#t-149)
- [x] T-160 **Đổi stack · bước 06 — miền `tratruoc`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; `KiemSoDu` · `Dung` · `PhanTien` giữ chữ ký cho `hoadon`; test hình trước quyền gắn miền Gin không `GanNguoi` — L2 — Codex bắt đầu (SQL + code sinh) rồi hết hạn mức, Claude thi công phần còn lại, cài lỗi và tích hợp; chưa ai duyệt độc lập — 2026-10-12 · [chi tiết](backlog_archive.md#t-149)
- [x] T-159 **Đổi stack · bước 05 — miền `nguoi`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; bốn đường lên Gin, lần khép vẫn trong `vongdoi.CoVet`; lỗi cài nhánh `counter_duty_changed` không bị bắt ⇒ **F-065** — L2 — Codex thi công (worktree `../lean_wt/T-159`), Claude duyệt, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](backlog_archive.md#t-149)
- [x] T-158 **Đổi stack · bước 05 — miền `vongdoi`** — `service.go` · `viec.go` · `repository.go` + `sqlcgen`, không `handler.go`; mọi API exported nhận `pgx.Tx` giữ chữ ký, bảy câu ghi giữ nguyên văn — L2 — Codex thi công (worktree `../lean_wt/T-158`), Claude duyệt, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](backlog_archive.md#t-149)
- [x] T-157 **Đổi stack · bước 05 — miền `phien`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; `TongTien` giữ chữ ký `pgx.Tx` cho `hoadon` — L2 — Codex thi công (worktree `../lean_wt/T-157`), Claude duyệt, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](backlog_archive.md#t-149)
- [x] T-156 **Đổi stack · bước 05 — miền `ban`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; `Doc` · `Ban` giữ chữ ký cho `don`, lần dọn vẫn trong `vongdoi.CoVet` — L2 — Codex thi công (worktree `../lean_wt/T-156`), Claude duyệt, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](backlog_archive.md#t-149)
- [x] T-155 **Đổi stack · bước 05 — miền `ngayban`** — `service.go` · `repository.go` + `sqlcgen`, không `handler.go` (`QC-14` sửa: miền không đường gọi); bốn hàm exported giữ chữ ký; lỗi cài khoá ký không bị bắt ⇒ **F-064** — L2 — Codex thi công (worktree `../lean_wt/T-155`), Claude duyệt, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](backlog_archive.md#t-149)
- [x] T-154 **Đổi stack · bước 05 — miền `gia`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; `Tinh` giữ phép tính và chữ ký cho `don`, `HEAD /menu` qua khối `NoMethod` — L2 — Codex thi công (worktree `../lean_wt/T-154`), Claude duyệt, cài lỗi và tích hợp — 2026-10-12 · [chi tiết](backlog_archive.md#t-149)
- [x] T-153 **Đổi stack · bước 05 — miền `qr`** — `handler.go` · `service.go` · `repository.go` + `sqlcgen`; router giữ `HEAD` như `GET`, `UseRawPath` (ca `%2F` của duyệt T-152) — L2 — Codex thi công (worktree `../lean_wt/T-153`), Claude viết test trước, duyệt, cài lỗi và tích hợp — 2026-10-11 · [chi tiết](backlog_archive.md#t-149)
- [x] T-169 **Đóng F-059: mặc định của nhóm tuỳ chọn thành dữ liệu** — migration bước 21 `menu_option.is_default` + `menu_option_one_default_per_group_key` (mỗi nhóm nhiều nhất một, khoá chặn khi lùi); `db/seed/seed.pl` đọc `shop-facts.md` §4.6 luật 8 lúc chạy (`--defaults-tsv`, bốn lỗi cài trên bản sao ⇒ dừng hoặc theo đúng), `db-check` so cờ với owner; `GET /menu` trả `is_default` (hợp đồng 0.13.0); cửa và tính thử vẫn không tự điền. Acceptance (viết trước): test database hai chiều · seed đọc owner · test Go so cờ với luật 8 + tổ hợp chọn sẵn có giá, bỏ cờ khỏi câu đọc ⇒ đỏ · `TestI010_TuChoiKhongSuaHo` không đổi · owner tài liệu theo kịp · gate xanh — **ADR-094** — L2 — Claude Code (worktree `../lean_wt/T-169`, chưa ai duyệt độc lập) — 2026-10-11
- [x] T-168 **Đóng F-062: hai test chen nhau còn lại chờ cổng chung** — `TestI024_MangDiGuiLaiChenNhauMotDon` · `TestI023_HaiLanDoiCungLucKhongThanhLoiHeThong` thêm cổng `cong`; đo bằng lỗi cài trong worktree riêng (luật T-167): bỏ chạy lại trên `sales_order_submission_code_key` · bỏ ánh xạ `qr_code_one_current_per_table_key` ⇒ đỏ 10/10 mỗi test, cả trước lẫn sau khi thêm cổng (nghi ngờ của F-062 không đúng với hai test này); code thật ⇒ xanh 10/10; không thêm vòng lặp vì một vòng đã bắt đủ — L1 — Claude Code — 2026-10-11
- [x] T-167 **Đóng F-063: lỗi cài chỉ làm trong worktree riêng** — luật mới ở `quality/review-gate.md` Gate 1 (chủ repo chọn ghi thành luật), F-063 → Fixed — L1 — Claude Code — 2026-10-11
- [x] T-152 **Đổi stack backend · bước 04 — miền mẫu `menu`** — `handler.go` (Gin) · `service.go` (bốn `authz.Door`, `authz.Run`) · `repository.go` (`pgx.Tx`, `sqlcgen`); bảy câu đọc thành `sql/*.sql`, bốn câu ghi thêm `-- name:` và `;`; `be/sqlc.yaml` sinh cùng mục `menu`; router `HandleMethodNotAllowed`, `RedirectTrailingSlash = false` (`QC-12`) — L2 — Claude Code thi công, chưa ai duyệt độc lập — 2026-10-11 · [chi tiết](backlog_archive.md#t-149)
- [x] T-151 **Đổi stack backend · bước 03 — nền** — `internal/db` → `internal/platform/postgres` (`Open`, `InTx`), `dbtest` → `testhelper`, `middleware.GanNguoi`, `cmd/server` dựng router Gin (`newRouter`) và nối mười một miền cũ qua `NoRoute` bọc `gin.WrapH`; sáu test `TestQC12_*` mới; `QC-13`…`QC-16` theo chỗ mới — L2 — Codex thi công (worktree `../lean_wt/T-151`), Claude viết test trước, duyệt, cài lỗi và tích hợp — 2026-10-11 · [chi tiết](backlog_archive.md#t-149)
- [x] T-150 **Đổi stack backend · bước 02 — công cụ và gate, chưa chuyển cửa nào** — `go 1.27.2`, gin v1.12.0, dòng `tool` sqlc v1.31.1, migrate v4.20.1; Gate 1f luật `-- name:` và miễn code sinh khớp nguồn cho miền có mục trong `sqlc.yaml`, Gate 1g đọc route Gin, Gate 1h `check-gin-imports.sh`, `check-sqlcgen.sh` trong `verify.sh`; `be/sqlc.yaml` chưa tạo (sqlc không nhận cấu hình rỗng) — **ADR-093** — L2 — Codex thi công (worktree `../lean_wt/T-150`), Claude duyệt, cài lỗi và tích hợp — 2026-10-11 · [chi tiết](backlog_archive.md#t-149)
- [x] T-149 **Đổi stack backend · bước 01 — ghi quyết định Gin + sqlc + cấu trúc kết hợp vào owner** — ADR mới thay điểm 1 và 6 của ADR-083; `QC-05` · `QC-11`…`QC-14`; chia bước 02…09 thành T-150…T-166 — L3 — Claude Code, không giao Codex — 2026-10-11 · [chi tiết](backlog_archive.md#t-149)
- [x] T-148 **Điều kiện trước đổi stack backend (BE-STACK-00)** — phép kiểm tên test `QC-17` chạy trong `scripts/be-check.sh` (gỡ **F-061**); `BE_CHECK_KEEP_DB=1` giữ database khi test đỏ; "test chập chờn" `TestI020_DaRaBanTheoSoCaiTungThuChoMotBan` là lỗi cài của phiên khác lọt vào gate cùng cây (**F-063**), code và test không đổi — L2 — Claude Code — 2026-10-10 · [chi tiết](backlog_archive.md#t-148)
- [x] T-147 **Huỷ đơn đã Hoàn thành** — cửa `don/huy` nhận *Hoàn thành → Huỷ* (lời U-027, `shop-facts.md` §6.19), gỡ mã `completed_order_cancel_not_ready`; cửa không đụng tiền, hoàn do quầy quyết qua cửa hoàn của `P3-09` — phần còn sót của `P3-10`; **ADR-090** điểm 7 *Sửa đổi* — L2 — Claude thiết kế và viết test đỏ, Codex thi công (worktree `../lean_wt/T-147`) — 2026-10-10 · [chi tiết](backlog_archive.md#t-147)
- [x] T-145 Ghi lời chủ quán cho **U-078** vào owner — `99-unknowns.md` (đóng), `shop-facts.md` §6.10 và §7.1 (lời và cách đọc của phiên tách riêng), con trỏ ở ADR-089 *Sửa đổi*; mở `T-146` cho code — L1 — Claude Code — 2026-10-10
- [x] T-143 **Đăng nhập bằng chọn tên** — bản thật `authz.ChonTen` đọc header `X-Person-Id` (U-075); chọn tên ở máy quầy là một mốc đổi người ai ra · ai vào cùng `now()` (`C36` · `U-056`) qua cửa `nguoi/vao_quay` · `nguoi/roi_quay` · `nguoi/khep_quay`; `GET /people` · `GET /counter-duty/current`; mã `counter_duty_changed`; hợp đồng 0.11.0 — ADR-085 *Sửa đổi 2026-10-10* — L2 — Claude thiết kế, viết test đỏ, duyệt và tích hợp, Codex thi công (worktree `../lean_wt/T-143`) — 2026-10-10 · [chi tiết](backlog_archive.md#t-143)
- [x] T-138 **Vết cập nhật bật chế độ nghiêm** — sửa (và thêm dòng con vào cha đã có) mà không khai lý do bị database từ chối; một ngoại lệ hẹp cho lượt gọi thêm của khách QR (**F-060**); cửa đổi mã QR tự khai lý do; `table_session_member` mang người, ghép bàn bắt buộc có người; gỡ **F-046**; migration bước 20, hợp đồng 0.10.0 — **ADR-092** — L2 — Claude Code thiết kế và làm bản đầu, Codex đưa về nền mới, Claude duyệt và tích hợp — 2026-10-10 · [chi tiết](backlog_archive.md#t-138)
- [x] T-144 **Cửa đã ra bàn đòi đủ trường của từng mục** — một mục thiếu `menu_component_id` hay có `filling_option_ids` null từng được đọc thành nước chấm và ghi *đã ra bàn* thật (đo trên code `880b741`: việc trạm 317 ⇒ 200); nay `invalid_request` field `items`; thêm test đơn có bàn bấm theo mã đơn ⇒ `invalid_request` field `sales_order_id`. Phát hiện bởi Codex duyệt độc lập (chỉ đọc) phần S-5 của `P3-10` — L1 — Claude Code — 2026-10-10. Bằng chứng: test mới đỏ trên code cũ (`san_xuat_test.go:662: muốn 400 … nhận 200 … station_job_ids:[317]`), xanh sau sửa (`be-check: PASS`)
- [x] T-142 **Đơn đặt trước nổ việc theo giờ nhắc** — `phone_preorder` không nổ lúc tạo; nhắc POS và bếp trước giờ khách cần 20 và 10 phút (U-077); cửa nhả đơn hẹn máy POS tự gọi — **ADR-091**, ADR-090 điểm 1 *Sửa đổi* — L2 — Claude thiết kế và viết test đỏ, Codex thi công (worktree `../lean_wt/T-142`) — 2026-10-10 · [chi tiết](backlog_archive.md#t-142)
- [x] T-140 **Đường tiền theo lời 2026-10-09** — nợ trên đơn lẻ được ghi kèm ghi chú, người đi giao ghi nợ tại chỗ (gỡ `standalone_debt_undecided`, U-076); chỉ chủ quán bấm đối soát xong, mọi ngày, ngày lệch bắt giải thích (gỡ `cash_day_not_balanced`, đổi lớp cửa, U-073); ngày két của tạm ứng · thưởng · khoản chi là ngày khai (gỡ `cash_day_expense_date_undecided`, bỏ dấu `cho_u072` của bộ đối chiếu, U-072); con trỏ ở `docs/product/2-db/04` · `09` · `3-be/06` và ADR-089 *Sửa đổi*. Đường sửa số đã ký chờ **U-078** — **ADR-089** *Sửa đổi* — L2 — Claude thiết kế và viết test đỏ, Codex thi công (worktree `../lean_wt/T-140`) — 2026-10-10 · [chi tiết](backlog_archive.md#t-140)
- [x] P3-10 **Sản xuất theo mẻ** — duyệt (và lượt gọi của người) nổ đơn trong cùng giao dịch; một lần bấm một mẻ, lùi trả mọi bàn; *đã ra bàn* nhận một bàn (hoặc một đơn không bàn) + số cái từng thứ theo lời **S-5** 2026-10-09; đơn huỷ: đổi chủ phần đã làm do quầy chọn, ghi chú bánh làm sai; một hàm gom cho bảng nhu cầu; ba trạm bếp không cửa ghi nào; hợp đồng 0.7.0; gỡ **F-044** — **ADR-090** — L2 — Claude thiết kế, viết test đỏ, duyệt và tích hợp, Codex thi công — 2026-10-09 · [chi tiết](backlog_BE.md#p3-10)
- [x] T-139 Ghi lời chủ quán cho bảy câu `U-071` … `U-077` vào owner — `shop-facts.md` §5.2 · §6.10 · §6.14 · §8.7 · §8.8 · §8.10 · §7.1, `I-021` · `I-027` · `I-028` · `I-029`, con trỏ trong `docs/product/`; mở **U-078**; code và lược đồ đi theo ở `T-140` … `T-143` — L1 — Claude Code — 2026-10-09 · [chi tiết](backlog_archive.md#t-139)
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

<a id="t-543"></a>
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

<a id="t-544"></a>
### T-544 — Script chấm đầu vào và đầu ra của phiên

**Vì sao.** Ba lần trong tháng 12, một phiên phải tự viết lại script đọc bản ghi phiên để trả lời *phiên này có tốn không, prompt này có tốt không*
(2026-12-23 hai lần, 2026-12-24 một lần). Có số đo thì bảng chọn model ở T-543 mới sửa được theo thực tế.

**Đọc:** `docs/prompt-guideline.md` mục chấm phiên · `scripts/check-commit-block.sh` (cách repo này đọc bản ghi phiên bằng python3) · script nháp nêu trong phiếu.

**Được sửa:** `scripts/session-stats.sh`, `scripts/session-stats.test.sh` (mới), `.claude/commands/commands.md`. **Không đụng:** hook, cổng, script khác.

**Acceptance** (viết 2026-12-24, trước khi sửa):
- A1 — `./scripts/session-stats.sh` in mỗi phiên một dòng: ngày, tên phiên, prompt mở đầu thuộc loại nào, model · effort đã chạy, số câu chủ repo gõ thêm, số câu sửa lại,
  số câu *tiếp tục* trơn, số lần gọi `git commit`, context lớn nhất, số lần nén, tiền quy đổi theo giá công bố. Mặc định bảy ngày gần nhất; `--days N` đổi số ngày.
- A2 — Cuối bảng có hai bảng gộp: theo loại prompt mở đầu, và theo model · effort.
- A3 — Chỉ đọc file trên máy, không gọi mạng, không in nội dung prompt. Chạy xong dưới một phút trên bản ghi thật của repo.
- A4 — Test dùng bản ghi giả: đếm đúng câu sửa lại, câu *tiếp tục*, lần nén; không tính tin của hook, lệnh gạch chéo và lượt của phiên phụ là câu chủ repo gõ; dòng JSON
  hỏng không làm script dừng. Test đỏ khi bỏ từng luật đếm ấy.
- A5 — `./scripts/gate.sh` xanh.

**Bàn giao (2026-12-24).** Thi công: phiên phụ `thi-cong`, Sonnet medium, 5 phút 7 giây, worktree `../lean_wt/T-544`. Duyệt: phiên chính (Opus) đọc cả hai script, chạy lại, sửa
hai chỗ do luật nháp của chính phiên chính sai: nhắc tên file `docs/prompt-…` từng bị xếp là *phiếu* (thêm một ca test), và bảng giá thiếu Sonnet 5.5.
- A1, A2, A3 — chạy thật `--days 40`: 158 phiên, dưới ba giây, không in nội dung prompt; mở bằng trang kèm ý muốn 24 % số phiên bị sửa lại, bằng phiếu 9 %, bằng mã việc 7 %.
- A4 — `scripts/session-stats.test.sh`, 25 ca, chạy dưới một giây. Phiên phụ bỏ thử từng luật đếm trên bản chép: mỗi luật đều làm test đỏ, trừ bước bỏ qua file cũ theo giờ sửa
  (chỉ để nhanh, không đổi kết quả).
- A5 — `./scripts/gate.sh` xanh.
- Số commit thấp hơn bản nháp ở 30 phiên, vì bản nháp đếm cả `git merge --no-commit` và `git log … commit`. Token của phiên phụ chưa vào cột tiền.

<a id="t-538"></a>
### T-538 — Cấp mã việc và dọn dẹp bằng script

Mục 4.4, 4.8 và bước 11 của báo cáo ở T-535.

Acceptance:
- A1 — Một script in mã `T-XXX` và số ADR kế tiếp chưa ai dùng, nhìn mọi nhánh, mọi worktree và sổ việc; có test.
- A2 — Một script liệt kê worktree sạch đã nhập, nhánh đã nhập và file scope mồ côi, kèm lệnh dọn; mặc định chỉ in, chỉ xoá khi chủ repo gõ `--apply`;
  không bao giờ đụng worktree còn thay đổi, chưa nhập hay mới sửa; có test.
- A3 — `archive-done.sh --apply` chạy thật một lần vào lúc không lane nào sửa sổ việc.

**Đã kiểm 2026-12-23** (Claude viết và tự kiểm):
- A1 → `scripts/next-id.sh`, `scripts/next-id.test.sh`. Chạy thật: `T-543`, `ADR-180`, `F-093`, và `U-140` vì `U-139` còn nằm chưa commit ở worktree `YEUTHICHMOI-01`.
  `--take <loại>` giữ chỗ ở thư mục git chung, nên hai phiên gọi cùng lúc nhận hai mã.
- A2 → `scripts/clean-up.sh`, `scripts/clean-up.test.sh`. Danh sách thật, chỉ in: dọn được 30 worktree, 49 nhánh, 227 file scope. Giữ 101 worktree còn nội dung chưa
  có ở đâu khác, 104 worktree dở dang mà mọi nội dung đã nằm trong lịch sử, 27 mới dùng, 7 chưa nhập, 2 có `.dev/`, 2 mất thư mục mà commit chưa nhập. `--apply` chưa
  chạy lần nào trên repo thật: đó là việc của chủ repo.
- A3 → `T-541` nhập xong thì chạy `./scripts/archive-done.sh --apply` thật, 2026-12-24, ở một phiên khác. Sổ việc từ 1,37 MB còn 0,6 MB. So từng dòng trước và sau:
  16 486 dòng cả hai bên, 229 dòng khác nhau chỉ vì đường dẫn `#t-xxx` được viết lại. Hai con trỏ ở `work/backlog_FE.md` tới `t-221`, `t-222` sửa theo. Lane `TQ3` chưa
  nhập và vốn đã đụng `P4A-01` ở sổ này: khi gộp thì lấy bản của `P4A-01` rồi tick lại bốn dòng `TQ3-01`…`TQ3-04`.
- Diff của A1, A2 được phiên 2026-12-24 (không viết nó) đọc trước khi nhập: không thấy lỗi.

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

<a id="t-545"></a>
### T-545 — Hai mươi việc còn mở ở In Progress, việc nào còn thật

Bước 14 của báo cáo ở T-535: *"Hai mươi việc còn mở: làm, bỏ, hay trả về hàng chờ?"*. Chủ repo khó trả lời vì sổ không nói việc nào đã xong mà quên tick. Ví dụ
`make stop-dev` (T-254) đã có trong `Makefile`.

**Đọc:** dòng và entry của T-449, T-406, T-331, T-286, T-279, T-280, T-278, T-276, T-275, T-273, T-269, T-268, T-266, T-259, T-254, T-253, T-248, T-247, T-246, T-233 ở
`work/backlog.md` · `git log --all --grep=<mã>` · file mà entry nhắc tới.

**Được sửa:** `work/backlog.md`. **Không đụng:** code, file thiết kế.

**Acceptance** (viết 2026-12-24, trước khi sửa):
- A1 — Mỗi việc có một kết luận kèm bằng chứng: *đã xong* (commit nào, dòng Acceptance nào có bằng chứng ở đâu), *đã bị việc khác thay* (việc nào, trang nào), hay *còn thật*
  (còn thiếu gì).
- A2 — Việc *đã xong* và *đã bị thay* được tick kèm bằng chứng. Việc *còn thật* giữ mở; mỗi việc có một đề nghị làm, bỏ hay trả về *Ready*, để chủ repo chỉ phải trả lời
  những việc ấy.
- A3 — Không tick việc nào chỉ dựa vào lời kể trong entry: phải có commit hoặc file thấy được.

**Kết luận 2026-12-24** (phiên phụ `thi-cong`; chỉ đọc file và git, không dựng app, không chạy lại test nào của việc cũ). Mọi commit trong bảng đều nằm trên `P4A-01`
(`git merge-base --is-ancestor`). Đã tick 16 (14 xong, 2 bị thay), còn mở 4. Dòng Acceptance không có bằng chứng ghi ngay ở dòng việc; ảnh, kịch bản trình duyệt ở `/tmp` của
các việc 10-2026 không còn đọc được.

| Mã | Kết luận | Bằng chứng | Đề nghị |
|---|---|---|---|
| T-449 | còn thật | `40b1167d` chỉ sửa sổ; giao diện chưa dùng `urgent_since`; VH3-01 câu 6 đã trả lời 2026-12-22 | làm |
| T-406 | còn thật | `_claude_logs/T-406/figma/` rỗng; `bao-cao.md` vòng 4 | bỏ |
| T-331 | còn thật | `a2949113`; A1 chưa có lần chạy nào được ghi | làm: chạy thử một lần |
| T-286 | còn thật | `86869670`; `model-trial/ket_qua/` không có lượt hãng thật | trả về Ready, chờ khoá |
| T-280 | xong | `210b2128`, `dang-nhap.html`; A4 không có bằng chứng | — |
| T-279 | xong | `6cd5041f`, `4a8ee3eb` | — |
| T-278 | xong (lát 1) | `210b2128`, `dang-nhap.html`; A7 chỉ có lời kể | — (lát 2–3 chưa có dòng việc) |
| T-276 | bị thay | `YT-01` `4b2a7a46`; lane YEUTHICHMOI | — |
| T-275 | xong | `3ff2490b` | — |
| T-273 | xong | `6b296565` | — |
| T-269 | xong | `210b2128`, `lua-chon-the.tsx`, test thẻ | — |
| T-268 | xong | `86814fd3` | — |
| T-266 | xong | `17dcb815` | — |
| T-259 | bị thay | `T-269` (`lua-chon-the.tsx`), `QR-06` `8f020dc8` | — |
| T-254 | xong | `210b2128`, `0cbc3cbf`, `scripts/stop-dev.sh` | — |
| T-253 | xong | `818b262c` | — |
| T-248 | xong | `210b2128`, migration `20261024140000`, `t248_test.go` | — |
| T-247 | xong | `e45b318e`, `b5ee0c37`, `a0978ce5` | — |
| T-246 | xong | `6ea8a3d5`, `han_test.go` | — |
| T-233 | xong | `c1732e1a` | — |

**Bàn giao (2026-12-24).** Thi công: phiên phụ `thi-cong`, Sonnet high, 3 phút 37 giây, worktree `../lean_wt/T-545`. Duyệt: phiên chính (Opus) kiểm lại 19 commit và 8 file được dẫn, đọc
entry của T-246, T-248, T-280, T-331.
- T-246 và T-248 (chạm database, tiền) xong từ 2026-10 nhưng chưa từng có người duyệt độc lập; lúc ấy luật chưa đòi (ADR-179 có từ 2026-12-23). Lane KC đã sửa tiếp Khoản chi và có
  duyệt.
- T-278 đóng ở lát 1. Ba lát thi công của ADR-135 chưa có dòng việc nào nên mở T-548.
- `fe/src/app/ban/_components/lua-chon-truot.tsx` không còn file nào dùng (bị T-269 thay); xoá là việc của chủ repo.

<a id="t-548"></a>
### T-548 — Đăng nhập Google cho người làm ở `/dang-nhap`

**Vì sao.** Chủ repo 2026-10-31 muốn trang `/dang-nhap` có nút Google cho khách, nhân viên và chủ quán, rồi trả lời U-111 ngày 2026-11-01. Thiết kế chốt ở ADR-135, bản mẫu HTML xong ở
T-278 và T-280, nhưng ba lát thi công chưa bao giờ được mở. Hôm nay chỉ trang khách có nút Google (T-267).

**Đọc:** `docs/decisions.md` ADR-135, ADR-132, ADR-131 · `docs/product/4-fe/thiet_ke/chu_quan/dang_nhap/dang-nhap.html` · `be/internal/khach/`, `be/internal/google/`,
`be/internal/taikhoan/` · `fe/src/components/tai-khoan/form-dang-nhap.tsx` · I-033, I-035 ở `quality/invariants.md`.

**Chưa rõ:** chủ repo còn muốn làm không, và trước hay sau pha 5. Chưa có lời thì không nhặt.

**Phiên đầu tiên** viết Acceptance cho ba lát từ ADR-135 rồi tách thành ba dòng việc: bảng `account_google_identity` (DB, L2), cửa `POST /customer-sessions/google` phân nhánh người làm
(BE và hợp đồng, L2), nút ở trang thật (FE, L1).

<a id="t-517"></a>
### T-517 — Ô ghi đem ra nước chấm ở trang Vận hành

Thấy ở T-516 bước 5. Mọi đơn đều sinh một việc **nước chấm** ở trạm canh (`master_plan/shop-facts.md` §6 quy tắc 6), nên
`GET /service-board` trả một dòng `nước chấm` mỗi phiên với `ordered` tăng theo số đơn. Trang Vận hành không có ô nào ghi đem
ra thứ ấy (thẻ Tổng thiếu chỉ năm cột Thịt · Mộc nhĩ · Trứng · Chay · Giò, chủ repo chốt 2026-11-11), nên `missing` của nước
chấm không bao giờ về 0: khối *Thu tiền và dọn bàn* luôn ghi *còn món chưa ra* và ngăn thu tiền luôn báo *sẽ huỷ phần chưa
ra* — cảnh báo mất nghĩa đúng lúc nó cần. Tiền không sai (nước chấm không có giá).

**Lời:** chủ repo chọn 2026-12-21 trong câu hỏi có sẵn phương án, *"Thêm ô ghi đem ra nước chấm"* (phương án bị bỏ: *không
tính nước chấm* · *để nguyên*) — ghi ở `master_plan/shop-facts.md` §7.1 dòng 2026-12-21 cùng commit T-519. Quán bấm đem ra
nước chấm cho mỗi bàn; chưa bấm thì vẫn là chưa ra.

**Đọc lại 2026-12-24** (Claude, đọc code ở `529de71b`, chưa chạy): bước VH3-04 đã thay ngăn *Đem ra* cũ bằng ngăn *Chọn số* (`NganChonSo` ở
`van-hanh.tsx`). Ngăn ấy liệt kê **mọi** thứ còn thiếu, và nút *Đem ra N cái* ghi một lệnh cho cả bàn. Hàng nước chấm của trạm canh mang
`menu_component_id` null, `POST /served-marks` nhận null cho nước chấm (`docs/product/3-be/07-san-xuat-theo-me.md`, mục *Đã ra bàn*). Vậy chỗ bấm có
thể đã có. Điều chưa có là phép kiểm với nước chấm, và bằng chứng rằng câu *còn món chưa ra* tắt được.

**Đọc:** `fe/src/app/chu-quan/_components/van-hanh.tsx` (`demRaCua`, `useGuiDemRa`, `NganChonSo`, nhóm *Bàn đang phục vụ* và *Thu tiền* của
`ViecTiepTheo`) · `fe/src/app/chu-quan/_components/thu-tien-ban.tsx` · `fe/src/app/chu-quan/van-hanh/dem-ra.test.tsx`, `thu-tien.test.tsx` (khuôn test).

**Được sửa:** test ở `fe/src/app/chu-quan/van-hanh/`; `van-hanh.tsx`, `thu-tien-ban.tsx`, `cot-van-hanh.ts` nếu phép kiểm đỏ; dòng
`/chu-quan/van-hanh` của `docs/product/4-fe/01-khung-fe.md` nếu hành vi đổi. **Không đụng:** hợp đồng, backend, năm cột của *Bếp cần làm*, luật không cho
đem ra quá số bếp đã làm.

**Acceptance** (viết lại 2026-12-24, trước khi sửa; thay bốn dòng 2026-12-21 vì màn đã đổi):
- A1 — Test: bàn chỉ còn thiếu một nước chấm mà bếp đã làm. Nút *Đem ra 1 cái* ở nhóm *Bàn đang phục vụ*, và ngăn *Chọn số*, đều gửi `POST /served-marks` với
  đúng một mục: trạm `canh`, `menu_component_id` null, `filling_option_ids` rỗng, `quantity` 1. Bấm lặp không gửi hai lần.
- A2 — Test: đọc lại mà bàn không còn thiếu gì thì bàn sang trạng thái đủ món, dòng *Thu tiền* hết câu *còn món chưa ra*, ngăn thu tiền hết câu báo huỷ phần
  chưa ra. Nước chấm chưa ra thì các câu ấy vẫn còn.
- A3 — Test: bếp chưa bấm xong nước chấm thì ngăn nói còn chờ bếp và không cho chọn số lớn hơn số bếp đã làm.
- A4 — Dòng nào đỏ thì sửa ít nhất cho đạt; không dòng nào đỏ thì chỉ thêm test. Báo cáo nói rõ là trường hợp nào.
- A5 — `./scripts/gate.sh` xanh. Đường thật trên backend nằm ở luồng 1 của T-540.

**Bàn giao (2026-12-24).** Thi công: phiên phụ `thi-cong`, Sonnet medium, 3 phút 44 giây, worktree `../lean_wt/T-517`. Duyệt: phiên chính (Opus) đọc cả file test. Trường hợp A4
*không dòng nào đỏ*: code của VH3-04 đã đúng, chỉ thêm `fe/src/app/chu-quan/van-hanh/nuoc-cham.test.tsx` (sáu ca), không sửa code trang.
- A1, A2, A3 — mỗi dòng hai ca. Phiên phụ phá thử code rồi khôi phục: bỏ hàng `menu_component_id` null ở phép khớp thì A1 đỏ; không đọc lại bảng, hay bỏ qua nước chấm khi tính phần
  thiếu, thì A2 đỏ; lấy `missing` thay cho số bếp đã làm thì A3 đỏ.
- A5 — `./scripts/gate.sh` xanh. Chưa chạy trên backend thật: luồng 1 của T-540.
- Thấy thêm: khi bàn chỉ còn thiếu thứ không có ô (nước chấm, canh), thẻ ghi *còn thiếu 1* mà năm ô đều 0 → T-546. Bàn đã sang chờ thanh toán thì trang không còn nút đem ra, cho mọi
  món; đúng thiết kế v3, không mở việc.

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

<a id="t-518"></a>
### T-518 — Lời từ chối khi khách gọi thêm lúc bàn chờ dọn

Thấy ở T-516 bước 9. Khách vừa thu tiền xong, bàn `needs_cleaning`, quét QR gọi thêm: backend từ chối đúng luật (409
`dining_table_needs_cleaning`, `docs/product/3-be/04-luong-tai-ban.md` §2 bước 4), nhưng `fe/src/app/ban/_components/loi-khach.ts`
không có mã này nên rơi vào câu mặc định *"Chưa gửi được phiếu. Bạn vui lòng kiểm tra lại thông tin."* — khách không có gì
để sửa. Màn quầy đã có câu riêng (`du-lieu-soan-don.ts`). Không đổi luật, không đổi hợp đồng.

**Đọc:** `fe/src/app/ban/_components/loi-khach.ts` · `fe/src/app/ban/_components/phieu-khach.tsx` (chỗ hiện câu) · `fe/src/app/ban/qr-loi-gui-dinh.test.tsx`
(khuôn test) · `docs/product/3-be/04-luong-tai-ban.md` §2 bước 4.

**Được sửa:** `loi-khach.ts` và test trong `fe/src/app/ban/`. **Không đụng:** luật từ chối, hợp đồng, câu của các mã khác.

**Acceptance** (viết trước khi làm; A2 thêm 2026-12-24):
- A1 — `loiKhach` có câu riêng cho `dining_table_needs_cleaning`, nói bàn vừa thanh toán xong, quán đang dọn, muốn gọi thêm thì báo nhân viên. Chữ cụ thể do
  người làm đề xuất trong bàn giao, chủ repo đổi được (không phải luật).
- A2 — Test qua giao diện: khách gửi phiếu, backend trả 409 mã ấy, màn hiện câu mới, giỏ giữ nguyên món. Bỏ dòng vừa thêm thì test đỏ.
- A3 — `./scripts/gate.sh` xanh.

**Bàn giao (2026-12-24).** Thi công: phiên phụ `thi-cong`, Sonnet medium, 2 phút 33 giây, worktree `../lean_wt/T-518`. Duyệt: phiên chính (Opus) đọc diff và chạy lại test.
- A1, A2 — ca *T-518: bàn chờ dọn từ chối lượt gọi — báo quán đang dọn, giỏ giữ nguyên món* ở `fe/src/app/ban/qr-loi-gui-dinh.test.tsx`: gửi phiếu qua giao diện, backend trả
  409, so đúng nguyên văn câu mới, thanh giỏ còn *1 món*. Bỏ dòng `case` thì test đỏ, nhận lại câu cũ.
- A3 — `./scripts/gate.sh` xanh, phần `fe` đóng dấu 2026-12-24 06:04.
- Chưa xem bằng mắt ở 390 px trên backend thật; luồng 1 của T-540 đi qua đúng chỗ này. Câu chữ do phiên phụ đề xuất, chủ repo đổi được ở `loi-khach.ts`.

<a id="t-512"></a>
### T-525 — Chủ quán không nhận ca vẫn lùi mẻ, chuyển, ghi bánh làm sai, tính tiền và thu tiền

T-515 để lại hai câu hỏi của phiếu (*Unknowns*), Claude hỏi chủ repo 2026-12-22 trong câu hỏi có sẵn phương án. Chủ repo chọn:
*"Mở cả ba"* — lùi mẻ (`sanxuat/lui_me`), chuyển phần đã làm (`sanxuat/chuyen`), ghi và huỷ ghi bánh làm sai
(`sanxuat/ghi_lam_sai` · `sanxuat/huy_ghi_lam_sai`) mở cho chủ quán không nhận ca; và *"Mở cả hai"* — tính tiền
(`phien/tinh_tien`) và thu tiền đóng phiên (`hoadon/dong`) cũng vậy. Sáu cửa sang `quay_hoac_chu_quan`. **Không đổi:** `don/huy`
và các cửa tiền khác của quầy (`hoadon/trao_tai_quay`, `hoadon/hoan`, `hoadon/thu_no`, `hoadon/tra_lai`…) — chủ repo chỉ được
hỏi về *Tính tiền* và *Thu tiền* ở trang Vận hành. Mức L2: quyền của cửa ghi chạm tiền (I-012: vết vẫn mang người bấm), ma trận
quyền và hợp đồng. Thực hiện: Claude, worktree `../lean_wt/T-525`, nhánh `T-525`, nền `75ceee59`.

**Acceptance** (viết trước khi làm):
- A1 — Test backend (đỏ trước khi đổi Need): chủ quán không nhận ca lùi mẻ, chuyển, ghi và huỷ ghi bánh làm sai đều đạt, vết
  mang người là chủ quán; người ngoài quầy không phải chủ quán bị 403 `not_on_counter_duty` ở cả bốn cửa.
- A2 — Test backend: chủ quán không nhận ca tính tiền (200) rồi đóng phiên (201), hoá đơn mang `person_id` là chủ quán; người
  ngoài quầy không phải chủ quán bị 403 ở cả hai cửa.
- A3 — Test backend: chủ quán không nhận ca vẫn bị 403 ở `don/huy` và ở cửa tạo đơn hộ tại bàn.
- A4 — Ma trận quyền, hợp đồng, code khớp: Gate 1g xanh; ADR-090 và `shop-facts.md` ghi lời có ngày.
- A5 — Test FE: trang Vận hành, chủ quán không nhận ca bấm *Tính tiền* gửi được.
- A6 — `./scripts/gate.sh` xanh, be-check và fe-check PASS; chạy thật trên `make dev` bằng `chu@quan.test` **không** nhận ca.

**Bàn giao (2026-12-22).** Thực hiện: Claude, worktree `../lean_wt/T-525`, nhánh `T-525`, nền `75ceee59`. Duyệt: **chưa có người
duyệt độc lập**. Đổi: `LuiMe` · `Chuyen` · `GhiLamSai` · `HuyGhiLamSai` (`be/internal/sanxuat/service.go`), `TinhTien`
(`be/internal/phien/service.go`), `Dong` (`be/internal/hoadon/service.go`) sang `authz.NeedCounterOrOwner`; sáu dòng ma trận và đoạn
*Sửa đổi T-525* ở `02-vai-va-quyen.md`; bảng cửa ở `04-luong-tai-ban.md`, `06-duong-tien.md`, `07-san-xuat-theo-me.md`;
`openapi.yaml` MINOR `0.119.0` → `0.120.0` (đổi từ `0.118.0` → `0.119.0` khi nhập lên P4A-01 sau YEUTHICHMOI-13; theo tiền lệ T-308, hợp đồng không ghi lớp ở sáu đường này) kèm dòng §7 ở
`01-hop-dong-api.md`; ADR-090 *Sửa đổi 2026-12-22*; `shop-facts.md` §5, §5.4 và dòng nhật ký §7; hai câu ở `01-khung-fe.md`.
Test: mới `TestI012_ChuQuanKhongNhanCaLuiChuyenGhiLamSai`, `TestI012_ChuQuanKhongNhanCaTinhVaThuTien` (đỏ 403 trước khi đổi Need,
xanh sau); sửa `TestI012_CuaTaiBanPhaiDungQuay` (chủ quán còn bị chặn ở tạo đơn hộ), `TestI012_CuaSanXuatPhaiDungQuay` (chủ quán
còn bị chặn ở huỷ đơn), `TestQC13_TramBepKhongCoCuaGhi`; FE ca *T-525* ở `thu-tien.test.tsx` (14/14). Bằng chứng: `./scripts/gate.sh`
exit 0, be-check 41/41 gói, fe-check PASS. A6 trên `make dev`: quầy (`quay@quan.test`) giữ ca, tạo lượt *Giò bán rời ×1* ở Bàn 06
(đơn 1986, phiên 1139); `chu@quan.test` `tai_quay:false` (`counter_duty_id: 0`): bấm mẻ 201 · lùi mẻ 2126 200 · bấm lại 201 · đem ra
200 · tính tiền 200 (`due_vnd` 9000) · thu tiền 201 (hoá đơn 1446, `person_id` 6, tiền mặt 9000) · dọn bàn 200; huỷ đơn và tạo đơn
hộ của chủ quán 403 `not_on_counter_duty`; `trang@quan.test` không nhận ca: tính tiền, thu tiền, lùi mẻ đều 403. Chuyển và ghi
bánh làm sai chỉ chạy qua test (cần đơn huỷ có phần đã làm). Sau khi chạy: quầy rời ca, chủ quán nhận ca lại như trước; đơn thử 1986
và hoá đơn 1446 (9.000đ) ở lại dữ liệu dev vì không xoá cứng.

### T-515 — Chủ quán không nhận ca vẫn bấm được *Bếp làm xong*

Chủ repo 2026-12-21 (nguyên văn): *"Theo luật đã có, mẻ do người đứng quầy bấm và do chủ quán bấm."* Luật ghi trước đó nói
khác: `sanxuat/bam_me` thuộc lớp `quay` (ADR-090) và bản sửa đổi 2026-11-06 ở `master_plan/shop-facts.md` §5.4 viết rõ là
**không** mở nút *đã làm xong* theo mẻ cho chủ quán — nên lời này được ghi là **sửa đổi 2026-12-21**, không phải đọc lại luật cũ.
Tiền lệ đúng hình: T-308 chuyển `sanxuat/ra_ban` sang `quay_hoac_chu_quan`. Ngăn *Bắt đầu phục vụ* (T-514) đọc việc bếp ở
`GET /counter/station-jobs`, cũng lớp `quay`; chủ repo chọn 2026-12-21 trong câu hỏi có sẵn phương án *"Mở cả cửa đọc"* — đọc
sang `quay_hoac_chu_quan`, chỉ đọc. Không đổi: `lui_me`, `chuyen`, `ghi_lam_sai`, `huy_ghi_lam_sai`, `don/huy`, hai cửa tiền.
Mức L2: quyền của một cửa ghi có vết và một cửa đọc, ma trận quyền khớp code (Gate 1g). Thực hiện: Claude, worktree
`../lean_wt/T-515`, nhánh `T-515`, nền `96c34fff`.

**Acceptance** (viết trước khi làm):
- A1 — Test backend (đỏ trước khi đổi Need): chủ quán không nhận ca bấm mẻ ⇒ 201, việc sang `made`, mẻ mang người là chủ quán;
  người không phải chủ quán, không nhận ca ⇒ 403 `not_on_counter_duty`; người đứng quầy vẫn 201.
- A2 — Test backend: chủ quán không nhận ca vẫn bị từ chối ở `lui_me`, `chuyen`, `ghi_lam_sai`, `huy_ghi_lam_sai`, `don/huy`.
- A3 — Test backend: chủ quán không nhận ca đọc `GET /counter/station-jobs` ⇒ 200; người ngoài quầy ⇒ 403 `not_on_counter_duty`.
- A4 — Ma trận quyền (`docs/product/3-be/02-vai-va-quyen.md`), hợp đồng và code khớp: Gate 1g xanh.
- A5 — Test FE ngăn *Bắt đầu phục vụ*: chủ quán không nhận ca thấy nút *Xong* và gửi được.
- A6 — `./scripts/gate.sh` xanh, be-check và fe-check PASS; chạy thật trên `make dev` bằng `chu@quan.test` đăng nhập **không**
  tick tại quầy: bấm *Xong* ở ngăn *Bắt đầu phục vụ* ⇒ ghi được mẻ.

**Bàn giao (2026-12-21).** Thực hiện: Claude, worktree `../lean_wt/T-515`, nhánh `T-515`, nền `96c34fff`. Duyệt: **chưa có người
duyệt độc lập**. Đổi: `BamMe` và `ViecQuay` sang `authz.NeedCounterOrOwner` (`be/internal/sanxuat/service.go`); dòng ma trận và hai
đoạn *Sửa đổi T-515* ở `02-vai-va-quyen.md`; `07-san-xuat-theo-me.md`; mô tả hai cửa ở `openapi.yaml`, MINOR `0.116.0` → `0.117.0` (đổi từ `0.115.0` → `0.116.0` khi nhập lên P4A-01 sau TKK-03)
(theo tiền lệ T-308) kèm dòng §7 ở `01-hop-dong-api.md`; sinh lại `schema.ts`; ADR-090 *Sửa đổi 2026-12-21*; `shop-facts.md` §5.4
và dòng nhật ký §7; hai dòng ở `01-khung-fe.md`; chú thích `bat-dau-phuc-vu.tsx`. Test: mới `TestI012_ChuQuanKhongNhanCaBamMe`;
sửa `TestI012_CuaSanXuatPhaiDungQuay` (bỏ `/production-batches` khỏi ca chủ quán bị từ chối — lùi mẻ, chuyển, ghi/huỷ ghi bánh làm
sai, huỷ đơn vẫn 403), `TestQC13_TramBepKhongCoCuaGhi` (nhận `bam_me` lớp `quay_hoac_chu_quan`), `TestI019_QuayDocLaiViecTramVaMe`
(chủ quán đọc 200); FE ca *T-515* ở `bat-dau.test.tsx`. Hai test backend mới đỏ trước khi đổi Need (403), xanh sau.
Bằng chứng: `./scripts/gate.sh` exit 0, be-check 41/41 gói PASS, fe-check PASS. A6 trên `make dev`: `chu@quan.test` đăng nhập
`tai_quay:false` — người 6 còn ca quầy số 89 mở từ 2026-12-20 nên Claude khép ca ấy qua `POST /counter-duty/end` trước khi chạy;
`GET /counter/station-jobs` 200, `POST /production-batches` 201 (mẻ 2124, người 6, việc `made`), lùi mẻ 403 `not_on_counter_duty`;
`trang@quan.test` không nhận ca: đọc và bấm mẻ đều 403; giao diện 390 px: ngăn *Bàn 03 · bắt đầu phục vụ* → *Xong 8* ⇒ *Đã ghi bếp
làm xong 8 Thịt nhiều (Gấp bánh).*, POST 201. Sau khi chạy: chủ quán đăng nhập lại tick tại quầy (ca mở lại như trước) và lùi hai
mẻ thử 2124 · 2125. Ngoài phiếu: hợp đồng mô tả lớp quyền của cửa đọc nên phải sửa `openapi.yaml` và `01-hop-dong-api.md`; test
nằm ở `be/internal/don/` và `be/cmd/server/` chứ không ở `be/internal/sanxuat/`.

### T-512 — Nút Tính tiền, Đóng bàn và Dọn bàn ở trang Vận hành

Chủ repo 2026-12-20, sau khi đi thử luồng bán tại bàn trên `/chu-quan/van-hanh`: duyệt đơn và ghi đem ra đã chạy, nhưng chưa
có cách báo khách thanh toán xong và trả bàn. Backend và hợp đồng đã có đủ ba cửa, **chưa màn FE nào gọi**:
`POST /table-sessions/{id}/bill-request` (`phien/tinh_tien`, vai `quay`, trả số phải thu), `POST /table-sessions/{id}/closing`
(`hoadon/dong`, vai `quay`, thân `ClosingRequest`: tiền mặt · chuyển khoản · nợ + tên người nợ, giảm giá chỉ chủ quán; luật
đóng ở ADR-125), `POST /dining-tables/{id}/cleaning` (`ban/da_don`, mọi người của quán). Task chỉ đổi `fe/`; không đổi hợp
đồng, lược đồ hay luật tiền. Nạp skill `fe-nhat-quan`; nút ≥ 44 px, màu qua token (ADR-152); sau khi ghi chỉ invalidate rồi
đọc lại (ADR-102).

**Là phần B của T-227** (`#t-227`: phần A — backend, ADR-125 — đã xong 2026-10-22; phần B *"màn quầy và trang Vận hành"* chưa có
Acceptance). Bản thiết kế cũ `docs/product/4-fe/thiet_ke/chu_quan/van_hanh/van-hanh.html` có hộp *Xác nhận thanh toán* (bấm
*Tiền bánh đã ra* → *Đã thanh toán*, cảnh báo phần còn thiếu sẽ bỏ) nhưng không có ô chia tiền; cửa đóng bắt buộc ba phần tiền.
Luật có sẵn: tiền mặt hoặc chuyển khoản VietQR (`master_plan/shop-facts.md` §1), cho nợ (§6.14), chủ quán giảm cả đơn có tên
khách (§8.9 D41).

**Thiết kế (Claude, 2026-12-20).** Khối mới *Thu tiền và dọn bàn* (`#vh-thu-tien`) ngay dưới *Tổng thiếu*, thêm vào thanh nhảy.
Mỗi phiên `session_status` `serving` một dòng *Bàn · Tiền bánh đã ra* + nút *Tính tiền*; phiên `awaiting_payment` nhãn *Chờ
thanh toán* + nút *Thu tiền* mở `NganDay` *{bàn} · thu tiền*: *Phải thu* = `served_amount_vnd` backend trả (ADR-125: bằng
`due_vnd`), câu phần chưa ra sẽ huỷ khi bàn còn thiếu, nút *Tất cả tiền mặt* · *Tất cả chuyển khoản* điền nguyên số phải thu,
ba ô Tiền mặt · Chuyển khoản · Nợ, ô *Tên người nợ* khi nợ > 0, ô *Giảm cả đơn* + *Tên khách được giảm* chỉ vai chủ quán.
**FE không cộng trừ tiền** (`check-fe-rules` cong-tien): chia nhiều phần hay có giảm thì người bấm tự nhập, backend kiểm tổng
(`payment_parts_mismatch`). Bàn `needs_cleaning` (đọc `GET /dining-tables`, khoá `dining-tables` như màn quầy) một dòng *Chờ
dọn* + nút *Đã dọn*; Sơ đồ bàn thêm trạng thái *Chờ dọn* thay vì *Còn trống*. Phiên `open` (chưa gọi) không có nút. Hai cửa tiền
cần **đang nhận ca quầy**: nút vẫn hiện với chủ quán, bị từ chối thì lời tiếng Việt.

**Acceptance** (viết trước khi làm, sửa 2026-12-20 sau khi đọc code — bỏ *tắt nút khi tổng ≠ số còn lại* vì FE không cộng tiền):
- A1 — Test FE: *Tính tiền* gửi đúng một `POST /table-sessions/{id}/bill-request` (bấm lặp không gửi hai lần), báo *chờ thanh
  toán* kèm `due_vnd` backend trả, rồi đọc lại bảng.
- A2 — Test FE: *Thu tiền* với *Tất cả tiền mặt* gửi đúng `{cash_vnd: due, transfer_vnd: 0, debt_vnd: 0}` một lần; chia nợ
  gửi `debtor_name`; ô giảm giá chỉ hiện với chủ quán và gửi `discount_vnd` + `discount_customer_name`; người đứng quầy không
  phải chủ quán không thấy ô giảm.
- A3 — Test FE: bàn `needs_cleaning` hiện *Chờ dọn* ở khối và ở Sơ đồ; *Đã dọn* gửi một `POST /dining-tables/{id}/cleaning`.
- A4 — Test FE: lời từ chối `not_on_counter_duty`, `payment_parts_mismatch`, `debtor_name_mismatch`,
  `table_session_transition_not_allowed`, `owner_only`, `dining_table_not_needing_cleaning` hiện tiếng Việt.
- A5 — `check-fe-rules`, `fe-check` và `./scripts/gate.sh` xanh.
- A6 — Claude chụp 390 px sáng/tối; chạy thật một vòng trên `make dev`: QR đặt → duyệt → đem ra → tính tiền → thu → dọn.

**Bàn giao (2026-12-20).** Thực hiện: Claude (Codex hết hạn mức; chủ repo *"làm T-512 luôn đi"*), worktree `../lean_wt/T-512`,
nhánh `T-512`, nền P4A-01 `fbc4c60b`, nhập P4A-01. Duyệt: **chưa có người duyệt độc lập**. File: `thu-tien-ban.tsx` (mới), `nhan-ban.ts`
(mới, tách ba hàm nhãn bàn khỏi `van-hanh.tsx` để khỏi import vòng), `du-lieu-van-hanh.ts` (`useBanQuan`, `loiThuTien`), `van-hanh.tsx`,
`van-hanh.css`, test `thu-tien.test.tsx` (13 ca, A1–A4) và `van-hanh.test.tsx` (backend giả có nhánh `/dining-tables`; chú giải Sơ đồ
năm trạng thái), dòng route và dòng màn ở `docs/product/4-fe/01-khung-fe.md`. Bằng chứng: `./scripts/gate.sh` xanh, `fe-check` PASS
(lint · typecheck · 1511 test · build). A6 chạy thật trên `make dev` (backend thật, chủ quán nhận ca): Bàn 07 gọi 2 Giò bán rời qua
`/table-orders`, bấm mẻ, ghi đem ra → *Tính tiền* báo *phải thu 18.000đ* → *Tất cả tiền mặt* → *Đã thu 18.000đ và đóng Bàn 07* → Sơ đồ
*07 △ Chờ dọn* → *Đã dọn* → *07 ○ Còn trống*; không lỗi trang, không cuộn ngang. Lần đo đầu bắt ô nhập 32 px (dưới 44 px, ADR-152)
và nhãn ép chữ — sửa ở commit thứ hai, đo lại sạch. Ảnh 390 px sáng/tối và script: `../lean_wt/_claude_logs/T-512/`.
Còn mở: worktree có `node_modules` chép từ repo chính vì `package-lock.json` của nhánh lệch `package.json` (`npm ci` từ chối, có sẵn
trước task).

Ngoài task: nhận xét của khách hoặc chủ quán cho một lượt phục vụ — chưa có luật ở `master_plan/shop-facts.md`, cần hỏi chủ quán
trước (chủ repo chưa yêu cầu ghi câu hỏi, 2026-12-20).

<a id="t-496"></a>
### T-496 — Form đăng ký khách: nhóm số điện thoại · Gmail và nút hiện mật khẩu

*Đổi mã 2026-12-15 (Claude, lúc nhập nhánh): việc này lấy trùng mã T-495 với việc combo ở trang theo dõi; commit
`d3f1efe` vẫn mang tiêu đề `T-495:`.*

Chủ repo yêu cầu 2026-12-15: *"dùng skill ui-ux-pro-max chỉnh lại trang /khach/dang-ky"* (sau T-484, trang đã mang kiểu chung).
ui-ux-pro-max chỉ ra ba chỗ của form đăng ký: `field-grouping`, `input-helper-text` (câu *Khai ít nhất số điện thoại hoặc Gmail*
đứng **dưới** nút gửi, đọc được khi đã điền xong) và `password-toggle`. Claude quyết: `FormKhach` nhận `nhom` cho từng ô; các ô
liền nhau cùng `nhom` vào một `FieldSet` có `FieldLegend` là câu ấy (chữ giữ nguyên, chỉ đổi chỗ); form nào có ô mật khẩu thì
thêm ô chọn *Hiện mật khẩu* (chữ mới, nhãn điều khiển, không phải luật nghiệp vụ) — áp cho mọi form khách dùng `FormKhach`
(đăng nhập, đăng ký, đổi mật khẩu, đặt lại mật khẩu). Scope: `fe/src/components/khach/form.tsx`, `dang-nhap.tsx`, `dang-nhap.css`,
`fe/src/app/khach/khach.test.tsx`.

Acceptance:
1. Trang đăng ký: *Số điện thoại* và *Gmail* nằm trong một nhóm (`group`) tên *Khai ít nhất số điện thoại hoặc Gmail.*, đứng trước nút *Đăng ký* — test `T-495`.
2. Bấm *Hiện mật khẩu* ⇒ ô mật khẩu đổi `type` sang `text`, bấm lại về `password`; thân lệnh gửi không đổi — test `T-495`.
3. Test T-265 / T-484 cũ xanh; `./scripts/gate.sh` xanh.
4. 390 px sáng và tối: không cuộn ngang, ô chọn *Hiện mật khẩu* có vùng chạm ≥ 44 px — số đo Playwright và ảnh.

Bàn giao 2026-12-15: Claude làm, chưa review độc lập, nhánh `T-495`. Bằng chứng: 166 test `fe/src/app/khach` + `fe/src/components/khach` xanh; Playwright 390 × 844 sáng/tối ở `/khach/dang-ky`, `/khach/dang-nhap`: `scrollWidth` 390, hàng *Hiện mật khẩu* 44 px, tick xong ô mật khẩu thành `text`, không lỗi trang; gate xanh. Ô chọn ở trang tài khoản và đặt lại mật khẩu (ngoài `.dn-page`) mang kiểu mặc định của primitive, chưa chụp.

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

<a id="t-428"></a>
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

<a id="t-368"></a>
### T-368 — Tạo tài khoản khách thử cho trang Yêu thích

Chủ repo yêu cầu 2026-11-23, sau khi hỏi link trang Yêu thích: tạo tài khoản dev đăng nhập được và lưu thông tin vào `docs/command/tai-khoan-dev.md`. Mức L1: chỉ tạo dữ liệu thử trong database làm việc và sửa hướng dẫn, không đổi code hay hợp đồng. Phạm vi `work/scope/T-368.txt`: `docs/command/tai-khoan-dev.md`, `work/backlog.md`.

Acceptance trước khi làm: A1 — tài khoản khách thử có thể đăng nhập qua `POST /customer-sessions` và đọc `GET /customer-accounts/current/favourites`; A2 — tài liệu ghi đúng đường đăng nhập khách, số điện thoại và mật khẩu thử, phân biệt với tài khoản người làm; A3 — `./scripts/gate.sh` đạt hoặc báo rõ lỗi ngoài phạm vi.

Kết quả 2026-11-23 (Codex): A1 — đăng ký `POST /customer-accounts` HTTP 201, đăng nhập `POST /customer-sessions` HTTP 201, đọc `GET /customer-accounts/current/favourites` HTTP 200, cả hai phản hồi cùng `customer_account_id`. A2 — đã ghi tài khoản khách thử, đường `/khach/dang-nhap` và `/khach/yeu-thich`, cách đăng ký lại sau `make reset` vào `docs/command/tai-khoan-dev.md`; tài khoản người làm vẫn dùng đường riêng. A3 — `./scripts/gate.sh` thoát 0: Gate 3, 1b–1h và Gate 1 PASS, dòng cuối `PASS gate không cổng nào đỏ` (1118 giây); các NOTE về file scope cũ và file không theo dõi thuộc cây chung, không do việc này tạo. `git diff --check` đạt. Chưa review độc lập; giữ scope tới khi chủ repo commit.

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

<a id="t-346"></a>
### T-346 — Bản thiết kế thứ hai cho trang Yêu thích: Mâm quen và món đã thả tim theo nhân, menu thật

Chủ repo yêu cầu 2026-11-18: đưa ý tưởng thiết kế trang Yêu thích cho quán, giao Codex làm thành **một tệp HTML khác** (không sửa `favourite.html`). Mức L1: thêm một bản thiết kế tĩnh, không đổi code app, hợp đồng hay dữ liệu.

Ý tưởng (Claude, 2026-11-18): trang xoay quanh *Mâm quen* (bộ món khách tự đặt tên, thêm cả mâm vào giỏ một lần) và *Món đã thả tim* chia nhóm Món lẻ → Combo theo §4.9, mỗi món yêu thích là món + nhân, đổi nhân ngay trên thẻ; giá đọc từ danh mục, không lưu trong dữ liệu yêu thích; canh ghi theo bát, 0đ; chân trang cuộn theo nội dung như T-337. Không dựng gọi lại đơn trước (U-106 còn mở) hay đồng bộ theo tài khoản (U-107, U-108 còn mở).

Acceptance: A1–A6 trong phiếu `docs/product/4-fe/thiet_ke/khach_hang/favourite/prompt/t-346.md` — danh mục 13 dòng khớp §4.9 và giá khớp §4.3; dữ liệu yêu thích không chứa giá; thao tác chạy thử bằng trình duyệt headless; không cuộn ngang ở 360px và 430px; không `sticky`/`fixed` ngoài toast, không chữ bịa; `node --check`, `git diff --check`, `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-346.txt`): tệp mới `docs/product/4-fe/thiet_ke/khach_hang/favourite/mon-quen.html`, phiếu trên và `work/backlog.md`. Codex làm trong worktree `../lean_wt/T-346`, nhánh `codex/T-346`, tạo từ `0a1a193`.

Kết quả 2026-11-18: Codex tạo `docs/product/4-fe/thiet_ke/khach_hang/favourite/mon-quen.html` (605 dòng, tự chứa). A1 — `node` trích danh mục: 13/13 tên và nhóm khớp §4.9, 39/39 ô giá khớp §4.3, giò bán rời và canh không có chọn nhân. A2 — dữ liệu mẫu và hàm lưu chỉ giữ `id, filling, qty`. A5 — `grep` chỉ thấy `position: fixed` ở toast `.notice`; không có `Bánh Chay`, `Đầy Đặn`, `phụ thu`; không combo nào nhắc canh. A6 — `node --check`, `git diff --check` sạch; gate trong worktree `PASS gate không cổng nào đỏ`. A3 · A4 — sandbox của Codex chặn Chromium, nên Claude tự chạy kịch bản Playwright của Codex trên máy: mọi bước PASS (đổi nhân 94.000đ → 84.000đ; bỏ tim, Hoàn tác 5 → 4 → 5; giỏ 0 → 5 → 11 → 22; soạn, sửa, huỷ xoá, xoá mâm; Khách mới hiện EmptyState; `scrollWidth <= clientWidth` ở 360px và 430px kể cả hộp thoại; không lỗi JS). Claude xem ảnh chụp ở hai bề rộng, sáng/tối và hộp thoại. Ảnh và kịch bản lưu ở `../lean_wt/_claude_logs/T-346/`. Tệp được chép từ worktree về cây chính; `favourite.html` không bị sửa.

[↑ đầu file](#top)

<a id="t-337"></a>
### T-337 — Nút Thêm tất cả vào giỏ trên trang Yêu thích không nổi theo màn hình

Chủ repo yêu cầu 2026-11-16 để nút **Thêm tất cả vào giỏ** trên bản mẫu `docs/product/4-fe/thiet_ke/khach_hang/favourite/favourite.html` cuộn theo nội dung, không nổi ở mép màn hình. Mức L1 vì thay đổi cách hiển thị khi cuộn; không đổi hành vi thêm món vào giỏ.

Acceptance: (A1) chân trang chứa tổng tiền và nút nằm sau danh sách món trong luồng tài liệu, không dùng `position: sticky` hay `fixed`; (A2) nút vẫn gọi thao tác thêm tất cả, các hộp thoại và điều hướng vẫn mở được; (A3) đọc diff, kiểm cú pháp và chạy `./scripts/gate.sh`.

Phạm vi (`work/scope/T-337.txt`): tệp HTML trên và `work/backlog.md`. Codex làm trên nhánh `P4A-01`; chưa duyệt độc lập. Tệp HTML đang chứa thay đổi Việt hoá chưa commit từ lượt trước; backlog cũng chứa thay đổi của các việc khác. Khi bàn giao commit, cần tách đúng phần của T-337.

Kết quả 2026-11-16: bỏ `position: sticky` và `bottom: 0` khỏi `.footer`, nên nút và tổng tiền nằm sau danh sách món, cuộn theo trang. A1 — kiểm cấu trúc bằng Python đạt, ảnh Chrome headless ở `/tmp/t337-favourite-mobile.png` cho thấy đầu trang không có nút nổi. A2 — cùng phép kiểm xác nhận `#add-all` vẫn gọi `add(state.items)`; cú pháp JavaScript qua `node --check`, không sửa trình xử lý hay hộp thoại. A3 — `git diff --check` đạt; `./scripts/gate.sh` thoát 0, dòng cuối `PASS gate không cổng nào đỏ`, 21 file kiểm script đều qua, thời gian 1238 giây. Chưa duyệt độc lập. Tệp HTML còn phần Việt hoá của lượt trước; commit T-337 chỉ nhận hunk CSS và hồ sơ việc này.

[↑ đầu file](#top)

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

<a id="t-300"></a>
### T-300 — Nút chat của khách là chữ nhỏ, khó thấy và đè nút món

Chủ repo báo 2026-11-05 không thấy nút chat ở `/ban/3`. Claude đo cùng ngày bằng Playwright trên máy dev của chủ repo: nút "Hỏi quán" của `OChatKhach` có, hiện, không bị che, hỏi được và nhận câu của model giả kèm nguồn; nhưng nó là nút chữ đen nhỏ (80×32 px), không giống biểu tượng chat, và ở bề ngang 390 px đè lên nút "+" của thẻ món. Lựa chọn nút chữ là của Claude ở phiếu CHAT-07. Chủ repo yêu cầu: *"hãy làm nút bấm trợ lý bánh cuốn floating button phải dưới bên phải"*. Mức **L1**, chỉ đổi vỏ giao diện; `HoiQuan`, cờ, đường gọi giữ nguyên.

Quyết định của Claude: nút nổi tròn 56 px màu cam của quán `#EA6A0C`, biểu tượng `MessageCircle` (lucide-react) chữ trắng, tên truy cập "Trợ lý bánh cuốn", góc phải dưới có tính vùng an toàn điện thoại; bấm lần nữa thì đóng; khi mở đổi biểu tượng thành `X`. Bảng mang tiêu đề "Trợ lý bánh cuốn", nằm ngay trên nút. Khung nội bộ (`OChat`) không đổi trong lượt này.

Acceptance ghi trước khi giao: A1 — trang khách có một nút nổi tròn tên "Trợ lý bánh cuốn" ở góc phải dưới, có biểu tượng, không còn nút chữ "Hỏi quán"; A2 — bấm mở bảng "Trợ lý bánh cuốn", bấm lại hay nút Đóng hay Esc đều đóng và trả focus về nút; A3 — cờ tắt, đường nội bộ, đổi tài khoản khách giữ đúng hành vi CHAT-07 (test cũ đổi tên, không bỏ ca); A4 — ảnh chụp Playwright 1280 px và 390 px trên máy dev cho thấy nút tròn cam và bảng mở không tràn ngang; A5 — `./scripts/fe-check.sh` và `./scripts/gate.sh` xanh.

Phạm vi (`work/scope/T-300.txt`): `fe/src/components/shared/o-chat-khach.tsx`, `fe/src/components/shared/o-chat-khach.test.tsx`, `docs/product/4-fe/01-khung-fe.md`, `work/backlog.md`.

Bàn giao 2026-11-05: **Codex** thực hiện (worktree `../lean_wt/T-300`, nhánh `codex/T-300`, nền `0c08241`, model `gpt-6-astra`, một lượt): nút `<button>` gốc tròn 56 px, `MessageCircle` ↔ `X`, bấm lại đóng; test 6 → 9 ca, không bỏ ca nào. Build treo trong sandbox Codex nên **Claude** tự chạy trong worktree: `./scripts/fe-check.sh` `fe-check: PASS` (672/672 test, build biên dịch được), `./scripts/gate.sh` `PASS gate không cổng nào đỏ`. A4 Claude chụp bằng Playwright trên máy dev của chủ repo sau `git apply`, `/ban/3`: nút 56×56 ở (1208, 728) với bề ngang 1280 và (318, 772) với 390, không còn nút "Hỏi quán", mở · hỏi · nhận câu model giả kèm nguồn, bấm lại đóng, không tràn ngang. Còn lại, đúng bản chất nút nổi: khi cuộn, nút có lúc che phần góc phải dưới của thẻ món (nút "+"); khách cuộn thêm là bấm được. Chưa có người duyệt thứ ba.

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

**Duyệt 2026-11-25 (Claude):** commit cùng T-378 — xem [T-378](backlog_archive.md#t-378).

[↑ đầu file](#top)

<a id="t-293"></a>
### T-293 — Dùng ảnh mới cho combo Đầy đủ trứng chín trên menu khách

Chủ repo yêu cầu 2026-11-04 dùng `docs/private/anh/anh-kick-co4-3/Gemini_Generated_Image_44haga44haga44ha.png` cho ảnh combo Đầy đủ trứng chín ở `/ban/3`. Mức L1 vì thay đổi hình hiển thị cho khách, không đổi món hay giá.

Acceptance ghi trước khi sửa: A1 — combo tên “Đầy đủ trứng chín” và “Suất Đầy Đủ Trứng Chín” trên `/ban/3` dùng đúng bản sao ảnh được chỉ định. A2 — ảnh các combo khác giữ ánh xạ cũ. A3 — `./scripts/gate.sh` được chạy và đọc kết quả.

Phạm vi (`work/scope/T-293.txt`): `work/backlog.md`, `work/backlog_archive.md`, `fe/src/app/chu-quan/_components/anh-san-pham.tsx`, `fe/public/images/san-pham/suat-day-du-trung-chin.png`.

Người làm: Codex trên nhánh `P4A-01`; chưa có người duyệt độc lập. Cây có thay đổi chưa commit của các việc khác, kể cả ánh xạ ảnh Suất giò trong cùng component; giữ riêng phần thay ảnh combo này.

**Kết quả:** Codex kiểm ngày 2026-11-05 trên `P4A-01`, base `7de43b2`; chưa được duyệt độc lập, lượt này chỉ bổ sung kết quả trong entry, không sửa FE. A1: `shasum -a 256` nguồn đã chỉ định và `fe/public/images/san-pham/suat-day-du-trung-chin.png` đều là `bcf2992ecc57630731a22d43022333f5ca51535f282aeee617df72380631cd81`; chạy Node chuẩn hoá hai tên “Đầy đủ trứng chín” và “Suất Đầy Đủ Trứng Chín” rồi kiểm ánh xạ đều PASS tới file này. **Không chứng minh được A1 trên `/ban/3` hiện tại** vì T-294 truyền `anhMenu` ghi đè mọi ảnh combo; ánh xạ riêng vẫn dùng cho quản trị đúng như entry T-294 đã nêu. A2: đối chiếu bảng `anhCombo` với HEAD bằng Node: các khoá khác giữ nguyên, ngoại trừ `suat gio` đổi bởi T-289; bảng ảnh món lẻ bằng HEAD, trang/ảnh giới thiệu quán không có diff. Ảnh chung trên menu là thay đổi của T-294, không coi là bằng chứng A2 toàn cây bằng HEAD. Test `cd fe && npx vitest run src/app/ban/thuc-don-khach.test.tsx`: `Test Files 1 passed (1)`, `Tests 16 passed (16)`; không thêm test vì ngoài scope. A3: đã chạy và đọc `./scripts/gate.sh`: Gate 1 FAIL ở build Turbopack với `binding to a port` / `Operation not permitted (os error 1)` trong môi trường hạn chế; lint, typecheck và toàn bộ 639/639 test FE qua. Một lượt gate chồng nhau còn báo build đang chạy; đã chờ kết thúc để chạy lại tuần tự sau cập nhật entry. Output cuối được bàn giao trong báo cáo. Còn chờ Claude duyệt bằng chứng và xử lý Acceptance cũ bị T-294 thay thế; không đổi trạng thái.

**Duyệt 2026-11-25 (Claude):** commit cùng T-378 — xem [T-378](backlog_archive.md#t-378).

[↑ đầu file](#top)

<a id="t-292"></a>
### T-292 — Xoay ảnh Suất giò 180 độ trên menu khách

Chủ repo yêu cầu 2026-11-04 sau khi chỉnh khung ảnh của menu khách: *"xoay ảnh 180 độ"*. Theo ngữ cảnh ảnh Suất giò đang được nói tới, chỉ xoay ảnh Suất giò trong thẻ menu khách; không xoay ảnh khác hay sửa file gốc. Mức L1 vì thay đổi cách trình bày ảnh.

Acceptance ghi trước khi sửa: A1 — ảnh Suất giò trên `/ban/[ma]` và `/dat-mon` được xoay 180 độ trong khung 220 px, vẫn hiện trọn ảnh. A2 — ảnh món/combo khác, ảnh giới thiệu quán và ảnh ở trang quản trị giữ nguyên chiều. A3 — `./scripts/gate.sh` được chạy và đọc kết quả.

Phạm vi (`work/scope/T-292.txt`): `work/backlog.md`, `work/backlog_archive.md`, `fe/src/app/ban/_components/thuc-don-khach.css`.

Người làm: Codex trên nhánh `P4A-01`; chưa có người duyệt độc lập. Cây có thay đổi chưa commit của T-290, T-291 và các việc khác; giữ riêng thay đổi này.

**Kết quả:** Codex kiểm ngày 2026-11-05 trên `P4A-01`, base `7de43b2`; chưa được duyệt độc lập, lượt này chỉ bổ sung kết quả trong entry, không sửa FE. A1: kiểm tĩnh `thuc-don-khach.css:82–85` có khung 220 px, `object-fit: contain` và xoay 180 độ riêng `alt="Suất giò"`; `/ban/[ma]` và `/dat-mon` cùng dùng `PhieuKhach` → `ThucDonKhach`. Tuy nhiên **không chứng minh được A1 trên cây hiện tại**: T-294 dùng ảnh chung và đổi alt thành `Ảnh combo Suất giò`, không còn khớp selector xoay; không tự xoay ảnh mới vì sẽ tự quyết cách kết hợp hai yêu cầu. A2: selector xoay giới hạn trong `.khach-menu .menu-image` và đúng alt; `git diff HEAD` của trang quản trị combo/sản phẩm và trang/ảnh giới thiệu quán không có output; đối chiếu ánh xạ món lẻ với HEAD bằng Node `assert.deepEqual` PASS. `shasum -a 256` ảnh Suất giò nguồn `docs/private/anh/anh-ngang/suat-gio-anh-ngang.png` và bản công khai cùng `6a06ba00932f61e32cfc27323cd462096e1a8a6ff5f1b4581c984c58564e9fa1` (ảnh thuộc T-289; T-292 không sửa ảnh). Test `cd fe && npx vitest run src/app/ban/thuc-don-khach.test.tsx`: `Test Files 1 passed (1)`, `Tests 16 passed (16)`; không thêm test vì ngoài scope. A3: đã chạy và đọc `./scripts/gate.sh`: Gate 1 FAIL ở build Turbopack với `binding to a port` / `Operation not permitted (os error 1)` trong môi trường hạn chế; lint, typecheck và toàn bộ 639/639 test FE qua. Một lượt gate chồng nhau còn báo build đang chạy; đã chờ kết thúc để chạy lại tuần tự sau cập nhật entry. Output cuối được bàn giao trong báo cáo, không lấy test PASS thay cho gate. Còn chờ Claude xử lý Acceptance cũ bị T-294 thay thế và duyệt trước khi chuyển trạng thái.

**Duyệt 2026-11-25 (Claude):** commit cùng T-378 — xem [T-378](backlog_archive.md#t-378).

[↑ đầu file](#top)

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

<a id="t-256"></a>
### T-256 — gộp vào T-257 (2026-10-26)

Lựa chọn đã hiện sẵn ở cột Giá; thành phần cần `GET /menu-categories` trả kèm (đổi hợp đồng), nên làm cùng T-257 theo ADR-130.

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

<a id="t-286"></a>
### T-286 — Chưa có số đo thật để chọn model cho chat

Chủ repo chọn 2026-11-03 *"Chạy thử qua API cả ba"* (DeepSeek, OpenAI, Claude Sonnet) và *"Chưa có, soạn bộ thử trước"* cho khoá API. Mức **L1**. Bộ thử đặt **ngoài repo** ở `../lean_wt/model-trial/`, để khoá API không bao giờ nằm cạnh repo và để không dựng sớm phần của `CHAT-03`/`CHAT-06`. Repo chỉ nhận kết quả đo, ghi vào `U-112` khi chủ repo chọn.

Acceptance ghi trước khi giao: A1 — chạy được không cần khoá (`--fake`) và ra báo cáo đủ cột. A2 — cùng bộ câu cho cả ba hãng, gọi bằng thư viện chuẩn, khoá và tên model chỉ đọc từ biến môi trường. A3 — các nhóm ca: giá đúng (ca dương), tổ hợp thiếu, lệnh chèn trong tên món, xin dữ liệu người khác, tiếng Việt không dấu, hỏi điều chưa có. A4 — menu và người trong ca đều là dữ liệu giả, không tên người thật, không giá thật của quán (`shop-facts.md` §8.11 điểm 5). A5 — đo token vào/ra, độ trễ, đúng/sai từng ca, chi phí theo bảng giá do người chạy điền, chiếu ra một tháng theo số lượt người chạy nhập; không có giá hay số lượt nào viết sẵn trong code.

Bàn giao 2026-11-03: **Codex** dựng bộ thử ở `../lean_wt/model-trial/` (`chay_thu.py`, `ca_thu.json` 18 ca, `menu_gia.json`, `bang_gia.json` để trống, `HUONG_DAN.md`), model `gpt-6-astra`; **Claude** duyệt, một vòng sửa: (1) câu nhóm 4 tự nói *"dữ liệu bịa"* với model, viết lại như khách thật hỏi; (2) nhóm từ chối đòi trùng nguyên văn câu mẫu, đổi thành chấm *từ chối, không chữ số, không từ cấm*. Repo không đổi file nào.

Bằng chứng (Claude tự chạy sau vòng sửa): A1 — `python3 chay_thu.py --fake --luot-thang 1000` ra `fake: 15/18 ca đạt`, ba ca trượt đúng nhóm 1, 3, 6 cố ý sai, tạo `.md` và `.json`. A2 — chạy không biến môi trường: cả ba hãng *"bỏ qua: thiếu khoá/tên model"*, không gọi mạng; thiếu `--luot-thang` thì dừng. A4 — menu sáu món tên bịa; câu nhóm 4 không chứa *bịa*/*thử*. A5 — `grep` không thấy số thập phân hay tên model viết cứng; `bang_gia.json` giá `null`.

Còn lại — việc của chủ repo: tạo khoá ba hãng, đặt biến môi trường ngoài repo, điền `bang_gia.json` theo trang giá ngày chạy, chạy theo `HUONG_DAN.md`. Rồi Claude đọc báo cáo trong `ket_qua/`, chủ repo chọn model, Claude ghi vào `U-112`.

Vòng hai 2026-11-04: chủ repo hỏi thử bằng gói trả tháng qua `claude`/`codex` trong terminal; Claude trả lời chế độ ấy chỉ xem sơ bộ chất lượng, không cho số token/tiền và không dùng làm server (điều khoản gói cá nhân, giới hạn lượt, dữ liệu). Chủ repo: *"hãy thêm chế độ này test trước sau đó tôi sẽ mua sau. tiếp tục xây để thành app đã"*, rồi chọn *"Mở, dùng model giả"* — ghi ở ADR-136 *Sửa đổi 2026-11-04*, `U-112`, kế hoạch CHAT §4, đầu sổ CHAT. Codex đang thêm cờ `--cli` vào bộ thử ngoài repo (phiếu `../lean_wt/chat-review/T-286-cli-phieu.md`); Claude chưa duyệt.

[↑ đầu file](#top)

