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
- [x] TQ3-21 **Chưa có cửa đọc tiền nguyên liệu và lời lãi của một ngày** — L2 · Opus high (BE + hợp đồng), Claude test trước, Codex làm, sau TQ3-19, TQ3-20, trước TQ3-16, mở 2026-12-23 ở T-533 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-21)
- [x] TQ3-22 **Con người chưa có giờ về, tiền công gợi ý và chỗ nhập** — L1 · Sonnet high, Codex làm, Claude duyệt, sau TQ3-04, TQ3-19, trước TQ3-16, mở 2026-12-23 ở T-533 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-22)
- [x] TQ3-23 **Quản lý hôm nay chưa có tiền nguyên liệu và khối *Lời lãi trong ngày*** — L1 · Sonnet high, Codex làm, Claude duyệt, sau TQ3-21, TQ3-22, trước TQ3-16, mở 2026-12-23 ở T-533 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-23)
- [x] T-563 **App chưa có chỗ ghi tiền thưởng, nên lãi ngày không trừ được khoản ấy** — L2 · Opus high (DB + BE + hợp đồng, rồi FE), Claude test trước, sau TQ3-20, trước TQ3-21, mở 2026-12-24 ở TQ3-17 · [chi tiết](#t-563)
- [x] TQ3-16 **Quản lý hôm nay chưa được nghiệm thu so với v3** — L1 · Sonnet high, Claude, sau TQ3-15, TQ3-23, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-16)

- [ ] VDB-14 **Khách mới quét mã ở bàn chưa tính tiền thì món vào hoá đơn khách cũ** — L3 · Opus xhigh (thiết kế, ADR), sau VDB-08, VDB-09, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-14)
- [ ] VDB-15 **Hàng chờ của bàn chưa có dữ liệu và cửa** — L2 · Opus high (DB + BE + hợp đồng), sau VDB-14, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-15)
- [ ] VDB-16 **Hàng chờ của bàn chưa có trên hai màn** — L2 · Opus high (FE), sau VDB-15, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-16)
- [ ] VDB-17 **Ghép bàn đã có luật mà chưa có nút** — L2 · Opus high (BE + hợp đồng, rồi FE), sau VDB-08, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-17)
- [ ] VDB-18 **Khách xin đổi bàn thì quán chưa có cách làm trên máy** — L2 · Opus high (tiền, BE nếu cần, rồi FE), sau VDB-09, VDB-16, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-18)
- [ ] VDB-20 **Vòng đời một bàn chưa được nghiệm thu so với bản mẫu** — L1 · Opus high, người không viết các bước trên, sau mọi bước VDB, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-20)
- [ ] VDB-21 **Bàn bỏ quên không ai nhớ khách thì chưa có cách đóng** — L2 · Opus high (tiền, DB + BE + hợp đồng, rồi FE), chờ **U-170**, tách từ VDB-10 ngày 2026-12-30 · [mô tả](backlog-vong-doi-ban.md#vdb-21)
- [ ] SMN-18 **Gõ sai tên lựa chọn phải ẩn rồi thêm lại; hết thịt không ẩn được *Thịt*** — L2 · Opus high (BE + hợp đồng, rồi FE), sau SMN-08; một phần chờ U-178, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-18)

- [ ] T-425 **ĐANG CHỜ pha 5 — đo lại khoá ngoại thiếu chỉ mục trên dữ liệu bán thật** — L1, đề xuất DB-C, mở 2026-12-09; không nhặt trước khi T-109 mở và quán có ít nhất một tháng bán thật · [chi tiết](#t-425)
- [ ] T-574 **`clean-up.sh --apply` có thể gỡ worktree mang commit chưa nhập khi repo có một worktree `--orphan`** — L2 · Opus medium (xoá không lấy lại được), làm được ngay, mở 2026-12-25 từ lượt duyệt T-561 · [chi tiết](#t-574)
- [ ] T-109 **ĐANG CHỜ mở pha 5 — không nhặt theo thứ tự trên xuống** (chủ repo chọn chờ, 2026-09-28). **Pha 5 — triển khai và nghiệm thu bảo toàn, khôi phục dữ liệu** — L2, giao 2026-09-27 theo ADR-057. Yêu cầu và tiêu chí: `docs/product/1-system-design/04-yeu-cau-du-lieu.md` §8 (YC-21). Thực hiện khi mở pha vận hành; phải xong trước bán thật. Ba tiêu chí nghiệm thu **đã chốt 2026-09-28** (chủ repo, ghi ở YC-21 §8: mất tối đa 1 giờ bán · phục hồi trước ca bán kế tiếp · giữ bản sao lưu 1 năm); cùng ngày chủ repo chọn **chờ mở pha 5** mới làm phần cơ chế, không dựng thử trên database máy phát triển. Pha vận hành chỉ định người phụ trách, mở owner đúng quy tắc pha, thiết kế sao lưu/phục hồi, chạy phục hồi thử và lưu bằng chứng đối chiếu. RR-9 còn chưa được chặn cho tới khi nghiệm thu đạt; không mở lại quyết định chọn owner của F-034.

[↑ đầu file](#top)
- [ ] T-611 **Trứng ở bếp không nói nhân gì, món mới không được đếm** — L1 · Opus medium (FE), phần nhãn làm được ngay, phần đếm chờ **U-181**, mở 2026-12-31 ở SMN-19 · [chi tiết](#t-611)
- [ ] T-612 **Món bán lại bị chia số suất cho cả ngày đã nghỉ** — L2 · Opus high (BE, số liệu báo cáo), làm được ngay, F-098, mở 2026-12-31 ở SMN-19 · [chi tiết](#t-612)
- [ ] T-597 **Làm một đơn web hay đơn gọi điện phải đi qua ba trang** — L2 · Opus high (FE), sau T-595, mở 2026-12-30 ở T-596 theo lời chủ repo · [chi tiết](#t-597)
- [ ] T-599 **Trang Hôm nay bảo đếm két mà không trang nào đếm được** — L2 · Opus high (tiền, FE), làm được ngay, mở 2026-12-30 ở T-596 theo lời chủ repo · [chi tiết](#t-599)
- [ ] T-598 **Khách bỏ về khi chưa món nào ra thì bàn không đóng được** — L2 · Opus high (tiền), sau VDB-12, mở 2026-12-30 ở T-596 theo lời chủ repo · [chi tiết](#t-598)
- [ ] T-614 **Trang `/dat-mon` ráp lại từ đầu mỗi lần mở vì React báo lỗi #418** — L1 · Opus medium (FE), làm được ngay, mở 2027-01-01 ở T-609 · [chi tiết](#t-614)
- [ ] T-601 **Quản lý hôm nay báo trùng, báo đỏ cả thứ chưa nhập kho, và đếm cuối buổi ba kiểu** — L1 · Sonnet high (FE; đổi hợp đồng thì lên L2), làm được ngay, mở 2026-12-30 ở T-596 theo lời chủ repo · [chi tiết](#t-601)
- [ ] T-600 **Khách online không chấm sao, không báo được món hỏng** — L2 · Opus high (DB + BE + hợp đồng, rồi FE), chờ **U-180**, mở 2026-12-30 ở T-596 theo lời chủ repo · [chi tiết](#t-600)

<a id="in-progress"></a>
## In Progress
- [x] T-615 **Mất kết nối rồi quay lại cửa sổ thì cả trang của quán biến mất, có mạng lại cũng không tự về** — L2 · Opus high (FE, phiên đăng nhập), Claude, chủ repo giao 2027-01-01, mở ở T-609 · [chi tiết](#t-615); **xong 2027-01-01**: máy chủ không trả lời thì giữ trang, có lại tự về; phiên hết hạn trong lúc ấy thì về trang đăng nhập
- [x] T-610 **Menu 40 món thì khách chờ cả giây, máy bận thì báo lỗi** — L2 · Opus high (đường giá, BE), Claude, chủ repo giao 2027-01-01, mở ở SMN-19 · [chi tiết](#t-610); **xong 2027-01-02**: cả menu đọc bằng năm câu, 40 món 25 combo một lượt dưới 0,12 giây, mười lượt cùng lúc dưới 0,25 giây
- [x] T-609 **Bốn mươi kịch bản bấm thử chỉ có chữ, muốn đi lại phải bấm tay từng bước** — L1 · Opus high, Claude, chủ repo yêu cầu 2026-12-31 · [chi tiết](#t-609); **xong 2027-01-01**: mỗi kịch bản một thư mục có `chay.sh`, máy tự bấm trên trình duyệt; mở thêm T-614, T-615 vì thấy lỗi màn
- [x] T-613 **Nút giỏ có món còn hình xe thừa, chưa đẹp** — L1 · Opus medium, Claude, chủ repo yêu cầu 2027-01-01 · [chi tiết](#t-613); **xong 2027-01-01**: nút tròn, số tiền ở giữa, số món nhỏ ở trên
- [x] T-607 **Thanh giỏ còn nhiều chữ** — L1 · Opus medium, Claude, chủ repo yêu cầu 2026-12-31 · [chi tiết](#t-607); **xong 2026-12-31**: chỉ còn số món và số tiền kiểu 60k
- [x] T-608 **`scripts/e2e.sh` đỏ ngay ở bước đăng nhập, nên ba luồng bán không ai kiểm bằng trình duyệt** — L1 · Opus medium, Claude, chủ repo yêu cầu 2026-12-31 · [chi tiết](#t-608); **xong 2026-12-31**
- [ ] SMN-19 **Bốn trang soạn menu chưa được nghiệm thu so với bản mẫu** — L1 · Opus high, người không viết các bước trên, sau mọi bước SMN, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-19)
- [x] T-603 **Mở hay chuyển trang thì màn trắng hoặc trơ một dòng chữ, và nút N của Next che góc màn khi chạy dev** — L1 · Opus medium, Claude, chủ repo yêu cầu 2026-12-31 · [chi tiết](#t-603); **xong 2026-12-31**
- [x] T-606 **Thanh giỏ nằm bên trái, không có số món trên biểu tượng** — L1 · Opus medium, Claude, chủ repo yêu cầu 2026-12-31 · [chi tiết](#t-606); **xong 2026-12-31**: giỏ sát phải, biểu tượng có huy hiệu số món
- [x] T-604 **Trang `/dat-mon` còn giao diện cũ, dài gấp đôi trang bàn, form nhận hàng nằm tận cuối** — L1 · Opus medium (chỉ FE), Claude, chủ repo yêu cầu 2026-12-31 · [chi tiết](#t-604) · **xong 2026-12-31**, chủ repo chưa thử trên máy thật
- [x] T-605 **Chủ repo muốn tự chạy lại các bài kiểm mà lệnh nằm rải rác** — L1 · Opus medium, Claude, chủ repo yêu cầu 2026-12-31 · [chi tiết](#t-605); **xong 2026-12-31**
- [x] T-602 **Thanh giỏ trang gọi món to, giỏ trống thì chạm không ra gì** — L1 · Opus medium, Claude, chủ repo yêu cầu 2026-12-31 · [chi tiết](#t-602); **xong 2026-12-31**: chạm cả thanh mở ngăn Xem lại, giỏ trống chỉ còn viên 44 px bên trái
- [x] VDB-19 **Khách phải thêm từng món yêu thích, không lưu được cả bữa** — L1 · Sonnet high (FE), làm được ngay, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-19) · **xong 2027-01-01**, chủ repo chưa thử trên máy thật (A3)
- [ ] DTN-10 **Bài học và hồ sơ chưa được nghiệm thu so với bản mẫu** — L1 · Opus high, người không viết các bước trên, sau mọi bước DTN, ADR-189, lane mở 2026-12-29 ở T-587 · [mô tả](backlog-dao-tao.md#dtn-10)
- [x] T-596 **Kết quả đi thử chưa có báo cáo, và bảy chỗ cần cải thiện chưa có việc nào giữ** — L1 · Opus medium, Claude, chủ repo yêu cầu 2026-12-30 · [chi tiết](#t-596); **xong 2026-12-30**
- [x] T-595 **Mười một lỗi thấy khi đi thử làm khách, quầy và chủ quán đọc sai hoặc không hiểu máy nói gì** — L2 · Opus medium, Claude, chủ repo yêu cầu 2026-12-30 · [chi tiết](#t-595); **xong 2026-12-30**, duyệt ba lượt
- [x] VDB-13 **Khách đặt trên web tới nơi muốn ngồi ăn thì phải gọi lại từ đầu** — L2 · Opus high (tiền, BE + hợp đồng, rồi FE), sau VDB-05, VDB-08, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-13) · **xong 2027-01-01**, chủ repo chưa thử trên máy thật (A5)
- [x] T-594 **Chủ repo muốn tự đóng vai khách, quầy, chủ quán để bấm thử mà chưa có kịch bản nào viết sẵn** — L1 · Opus medium, Claude, chủ repo yêu cầu 2026-12-30 · [chi tiết](#t-594); **xong 2026-12-30**: 40 kịch bản, 51 hình, ở `docs/product/test-senerio/`
- [x] VDB-12 **Khách bỏ một món thì phải huỷ cả đơn** — L2 · Opus high (DB + BE + hợp đồng, rồi FE), sau VDB-08, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-12) · **xong 2026-12-30**, chủ repo chưa thử trên máy thật (A5)
- [x] VDB-11 **Gọi hộ khách phải rời trang Vận hành** — L1 · Sonnet high (FE), sau VDB-08, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-11) · **xong 2026-12-30**, chủ repo chưa thử trên bàn thật (A3)
- [x] VDB-10 **Bàn bỏ quên chưa có cách đóng mà sổ nói được vì sao két lệch** — L2 · Opus high (tiền, DB + BE + hợp đồng, rồi FE), sau VDB-08; một phần chờ U-170, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-10) · **xong 2026-12-30**, chủ repo chưa thử trên Bàn 03 (A6); lựa chọn *quán mất* tách thành VDB-21
- [x] VDB-09 **Khách không thấy từng lượt gọi đã ra mấy cái** — L1 · Sonnet high (FE), sau VDB-07, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-09) · **xong 2026-12-29**, chủ repo chưa thử trên bàn thật (A5)
- [x] VDB-08 **Một việc của bàn có hai chỗ bấm, không biết nên làm bàn nào trước** — L2 · Opus high (FE), sau VDB-05, VDB-07, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-08); **đã làm 2026-12-29** (Claude); **duyệt đạt 2026-12-29** (Claude, subagent `duyet`), sửa một lỗi: *Làm trước* bỏ sót khách mới ngồi vào bàn bỏ quên; còn chờ chủ repo mở trang làm hết một bàn (A6)
- [x] SMN-17 **Gắn nhầm thành phần hay nhóm lựa chọn vào món thì không gỡ được** — L2 · Opus high (tiền, DB + BE + hợp đồng, rồi FE), sau SMN-06, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-17); **xong 2026-12-30**: gỡ được thành phần, nhóm lựa chọn, trạm gắn nhầm; *Bếp làm* đổi, thêm, gỡ trong một lần lưu
- [x] SMN-16 **Máy giữ mọi lần đổi giá mà không trang nào đọc lại được** — L2 · Opus high (BE + hợp đồng, rồi FE), sau SMN-10, SMN-11, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-16); **xong 2026-12-30**: cuối ngăn đổi giá gốc, đổi mức cộng và Sửa combo có *Các lần đổi trước*
- [x] SMN-15 **Lời nhắc combo chưa đổi giá mất ngay khi đóng ngăn** — L2 · Opus high (tiền, DB + BE + hợp đồng, rồi FE), sau SMN-11, SMN-13, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-15); **xong 2026-12-30**: combo cần xem lại giá nằm lại ở đầu trang Menu & giá và Combo tới khi chủ quán đổi giá hoặc bấm *Giữ giá cũ*
- [x] SMN-14 **Món và combo mới lên menu khách ngay lúc bấm lưu, chưa kịp soát** — L2 · Opus high (DB + BE + hợp đồng, rồi FE), sau SMN-01, SMN-04, SMN-13, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-14); **xong 2026-12-30**: món, combo mới nằm ở *Chưa bán*, chủ quán soát giá rồi bấm *Bắt đầu bán* khách mới thấy
- [x] SMN-13 **Ẩn nhầm combo hay danh mục thì phải làm lại từ đầu** — L2 · Opus high (DB + BE + hợp đồng, rồi FE), sau SMN-07, SMN-10, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-13); **xong 2026-12-30**: combo và danh mục đã ẩn có nút *Hiện lại*, về đúng cái cũ
- [x] SMN-12 **Khách thấy món theo thứ tự máy tự xếp** — L2 · Opus high (DB + BE + hợp đồng, rồi FE), sau SMN-07, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-12); **xong 2026-12-30**: chủ quán đưa món, nhóm lên xuống bằng nút, lưu một lần, mọi màn theo cùng thứ tự
- [x] SMN-11 **Menu & giá không có giá combo, mỗi món lặp bảy dòng** — L1 · Sonnet high (FE), sau SMN-06, SMN-08, SMN-10, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-11); **xong 2026-12-30**: một bảng đủ món lẻ và combo, chạm vào là đổi giá, khớp từng số với menu khách
- [x] SMN-10 **Hộp *Sửa combo* cho điền hết rồi mới từ chối** — L1 · Sonnet high (FE), sau SMN-09, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-10); **xong 2026-12-30**: giờ bán thì *Sửa combo* báo trước và khoá sẵn, phụ thu bày thành bảng, lưu một phần ngăn vẫn mở
- [x] SMN-09 **Combo ghi *Hiển thị* cả khi khách không thấy** — L1 · Sonnet high (FE), sau SMN-04, SMN-06, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-09); **xong 2026-12-30**: combo có món ngừng bán ghi *Khách không thấy* kèm tên món, giá hiện theo nhân
- [x] SMN-08 **Topping hiện mức cộng mà không cho sửa** — L1 · Sonnet high (FE), sau SMN-02, SMN-03, SMN-06, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-08); **xong 2026-12-30**: chạm một lựa chọn để đổi mức cộng, thêm nhân xong máy nêu combo đang cộng 0đ
- [x] SMN-07 **Danh mục là danh sách thứ hai của cùng các món, nhóm trang chưa mang tên *Thực đơn*** — L1 · Sonnet high (FE), sau SMN-06, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-07); **xong 2026-12-30**: danh mục nằm ngay trong trang Sản phẩm, nhóm trang mang tên *Thực đơn*
- [x] SMN-06 **Sửa một món phải dò sáu biểu mẫu, chạm ra ngoài là mất chữ** — L1 · Sonnet high (FE), sau SMN-05, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-06); **xong 2026-12-30**: mở một món thấy sáu phần, mỗi lúc sửa một phần, đang ghi dở mà rời đi thì máy hỏi
- [x] SMN-05 **Trang Sản phẩm phải kéo ngang mới sửa được món trên điện thoại** — L1 · Sonnet high (FE), sau SMN-01, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-05); **xong 2026-12-30**: danh sách chạm được ở 390 px, lọc, tìm không dấu, ba dạng xem
- [x] SMN-04 **Combo lập trong giờ bán cộng 0đ phụ thu tới hết buổi** — L2 · Opus high (tiền, BE + hợp đồng, rồi FE), làm được ngay, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-04); **xong 2026-12-30**: lập combo kèm phụ thu trong một lần lưu, mức điền sẵn theo món lẻ
- [x] SMN-02 **Tích nhầm một ô ở Topping là mọi món mất phần chọn nhân** — L2 · Opus high (tiền, BE rồi FE), làm được ngay, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-02); **xong 2026-12-29**: nhóm đang luôn hiện thì cửa từ chối, trang chỉ hỏi một câu ở nhóm Nhân
- [x] SMN-03 **Đổi giá món xong combo vẫn bán giá cũ mà không ai nói** — L1 · Sonnet high (FE), làm được ngay, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-03); **xong 2026-12-29**: form đổi giá nêu tên combo giữ giá cũ, giá lệch lớn thì hỏi lại
- [x] SMN-01 **Món mới lên menu mà bếp không nhận việc, khách không chọn được nhân** — L2 · Opus high (tiền, DB + BE + hợp đồng, rồi FE), làm được ngay, ADR-190, lane mở 2026-12-29 ở T-593 · [mô tả](backlog-soan-menu.md#smn-01); **xong 2026-12-29**: món mới khai trạm và nhóm lựa chọn ngay lúc tạo, `I-004/8` trên dev 0 dòng
- [x] T-593 **Bản thử bốn trang soạn menu đã được nhận mà chưa có bước nào để dựng trang thật** — L3 (chỉ thiết kế, ADR-190) · Opus high, Claude, chủ repo yêu cầu 2026-12-29 · [chi tiết](#t-593); **xong 2026-12-29**: mở lane `SMN-01`…`SMN-19`, bốn bước đầu làm được ngay; mở U-178; ADR-190 chưa có người duyệt độc lập
- [x] T-592 **Bản thử bốn trang soạn menu: chạm ra ngoài là mất phần đang ghi, nút lùi không đóng ngăn** — L1 · Opus high (thiết kế), Claude, chủ repo yêu cầu 2026-12-29 · [chi tiết](#t-592); **xong 2026-12-29**: sửa 17 chỗ skill `ui-ux-pro-max` chỉ ra; dựng thật ở `SMN-01`…`SMN-19`
- [x] T-591 **Bốn trang soạn menu mới có lời, chưa có gì để bấm thử** — L1 · Opus high (thiết kế), Claude, chủ repo đồng ý 2026-12-29 · [chi tiết](#t-591); **xong 2026-12-29**: một file `styke/ban-hang/ban-hang.html`, bốn trang chung một bộ số; dựng thật ở `SMN-01`…`SMN-19`
- [x] T-590 **Ba câu về nhóm trang soạn menu đã có lời nhưng chưa vào sổ** — L1 · Opus high, Claude, chủ repo nhận đề xuất 2026-12-29 · [chi tiết](#t-590); **xong 2026-12-29**: đóng U-175, U-176, U-177; bốn trang, tên nhóm *Thực đơn*
- [x] T-589 **Năm trang nhóm Bán hàng của chủ quán chia việc chồng nhau, chưa trang nào có bản đề xuất** — L1 · Opus high (thiết kế, chỉ tài liệu), Claude, chủ repo yêu cầu 2026-12-29 · [chi tiết](#t-589); **xong 2026-12-29**: năm file ở `styke/ban-hang/`, đề xuất còn bốn trang, mở U-175, U-176, U-177; chưa dựng gì
- [x] TKY-17 **Trang Tổng kết bốn kỳ chưa được nghiệm thu so với bản mẫu** — L1 · Opus high, người không viết các bước trên, sau TKY-16, TKY-25, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-17); **xong 2026-12-29**, chủ repo: "được rồi"
- [x] T-588 **Hai bản thử Đào tạo và Nhân viên mở ra trắng ở máy chủ repo** — L1 · Opus, Claude, chủ repo báo 2026-12-29 kèm ảnh · [chi tiết](#t-588); **xong 2026-12-29**: mỗi trang là một file tự đứng, F-097
- [x] T-587 **Ba câu về bài học chưa có lời nên chưa dựng được trang thật** — L3 (chỉ thiết kế, ADR-189) · Opus, Claude, chủ repo nhận ba đề xuất 2026-12-29 · [chi tiết](#t-587); **xong 2026-12-29**: đóng U-171, U-172, U-173, mở lane `DTN-01`…`DTN-10`; ADR-189 chưa có người duyệt độc lập
- [x] T-586 **Hai bản thử Đào tạo và Nhân viên toàn chữ, trang thật bị nhỏ giữa các bảng giải thích** — L1 · Opus (thiết kế), Claude, chủ repo yêu cầu 2026-12-29 · [chi tiết](#t-586); **xong 2026-12-29**: trang rộng hết cửa sổ, bài nào cũng có hình bìa, người nào cũng có hình và vòng tiến độ; dựng thật ở `DTN-01`…`DTN-10`
- [x] T-585 **Trang Đào tạo không cho biết quán cần dạy gì; hồ sơ nhân viên không nói vị trí ấy còn phải học gì** — L1 · Opus high (thiết kế), Claude, chủ repo yêu cầu 2026-12-29 · [chi tiết](#t-585); **xong 2026-12-29**: hai bản bấm thử nối nhau, 27 bài học gợi ý; dựng thật ở `DTN-01`…`DTN-10`
- [x] VDB-07 **Trang quán và điện thoại khách xếp hàng chờ hai kiểu, chưa tách được từng lượt gọi** — L2 · Opus high (BE + hợp đồng), sau VDB-04, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-07); **đã làm 2026-12-29** (Claude); **duyệt đạt 2026-12-29** (Claude, phiên khác phiên viết), sửa một lỗi: khách mới ngồi vào bàn bỏ quên không còn đứng đầu hàng
- [x] VDB-06 **Đơn hẹn giờ nằm im khi quán chỉ mở trang Vận hành** — L2 · Opus high (BE quyền, rồi FE), làm được ngay, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-06); **đã làm 2026-12-29** (Claude); **duyệt đạt 2026-12-29** (Claude, phiên khác phiên viết); chủ repo đồng ý nới quyền nhả đơn hẹn sang chủ quán 2026-12-29
- [x] TKY-16 **Tuần và tháng bày ở hai trang** — L1 · Sonnet high (FE), sau HNG-10, TKY-15, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-16); **xong 2026-12-29**: Quản lý hôm nay còn một dòng về tuần và hai nút mở Tổng kết; đề xuất và *Số người từng ngày* dời sang Tổng kết, số từng người của tuần, tháng sang hồ sơ Nhân viên
- [x] VDB-05 **Đơn web đã nhận thì không màn nào thu tiền, giao xong hay huỷ được** — L2 · Opus high (FE, tiền), sau VDB-04, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-05); **đã làm 2026-12-29** (Claude); **duyệt đạt 2026-12-29** (Claude, phiên khác phiên viết), sửa một lỗi: khách trả trước dư thì nói số phải trả lại
- [x] VDB-04 **Bàn bỏ quên từ hôm trước không ai thấy, còn cộng vào số bếp phải làm** — L2 · Opus high (FE), sau VDB-02, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-04); **đã làm 2026-12-29** (Claude); **duyệt đạt 2026-12-29** (Claude, phiên khác phiên viết), sửa một lỗi: hàng chờ đọc lại bị lỗi thì vẫn phải hỏi trước khi tính tiền
- [x] T-569 **Test của script đỏ ngẫu nhiên khi máy tải nặng, và hook cho lọt commit rất nhiều file code chưa kiểm** — L1 · Sonnet medium, Claude làm, chủ repo giao 2026-12-25 · [chi tiết](#t-569); **xong 2026-12-25**: hết chỗ hỏi bằng ống lệnh dễ gãy, commit nhiều file code chưa kiểm bị chặn
- [x] VDB-03 **Phải kéo cả trang mới nhìn được tình hình mọi bàn** — L1 · Sonnet high (FE), sau VDB-02, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-03); **xong 2026-12-29** (Claude): nút tròn mở sơ đồ bốn nhóm, đủ mọi bàn trong một màn 390 × 844
- [x] VDB-02 **Thẻ bàn không cho thấy bàn đang ở bước nào, đợi bao lâu** — L1 · Sonnet high (FE), sau VDB-01, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-02); **xong 2026-12-29** (Claude): năm nhóm, thanh năm bước, báo vàng và đỏ, *Cộng thử* ở thẻ; bàn đã ra một phần chưa báo được vì thiếu mốc, chờ VDB-07
- [x] VDB-01 **Ô Mộc nhĩ của trang Vận hành ghi 0 trong khi thiếu 12 cái, giờ ghi *19070 phút trước*** — L1 · Sonnet medium (FE), làm được ngay, ADR-188, lane mở 2026-12-28 ở T-584 · [mô tả](backlog-vong-doi-ban.md#vdb-01); **xong 2026-12-29** (Claude): Bàn 03 ra 22/76, ô Mộc nhĩ 12, giờ và tiền theo A3, A4; phiên khác chưa duyệt (L1, không bắt buộc)
- [x] T-583 **Chủ quán từ chối nhầm người đăng ký thì không duyệt lại được, và không biết vì sao đã từ chối** — L2 · Opus high (DB + BE + hợp đồng, rồi FE), làm được ngay, ADR-183 điểm 10, chủ repo yêu cầu 2026-12-28; **xong 2026-12-28**: từ chối bắt buộc lý do, nhóm *Đã từ chối* có lý do và nút *Duyệt lại* · [chi tiết](#t-583)
- [x] T-582 **U-158 đã có lời mà sổ còn ghi chưa rõ** — L0, Claude, chủ repo trả lời 2026-12-28; **xong 2026-12-28**: lời ở `master_plan/shop-facts.md` §8.8 lượt tám điểm 6, thiết kế ở ADR-183 điểm 10, mở T-583
- [x] T-584 **Bản thiết kế vòng đời một bàn đã duyệt nhưng chưa có backlog để dựng trang thật** — L1 · Opus xhigh (chia lane, ADR), Claude, chủ repo yêu cầu 2026-12-28 · [chi tiết](#t-584); **xong 2026-12-28**: ADR-188, sổ `work/backlog-vong-doi-ban.md`, hai mươi bước VDB-01…VDB-20 ở Ready, đóng U-165, U-168, U-169, mở U-170
- [x] T-581 **Thẻ bàn không cho thấy bàn đang ở bước nào; khách mới và khách cũ gọi thêm chưa phân biệt được** — L1 · Opus max (thiết kế), Claude, chủ repo yêu cầu 2026-12-28 · [chi tiết](#t-581); **xong 2026-12-28**: tài liệu và hai bản bấm thử, bàn xếp theo năm bước, có nút *Cộng thử*; chủ repo trả lời cùng ngày; backlog dựng trang thật ở T-584
- [x] TKY-25 **Chưa có chỗ nhìn cả quán từ sáu góc** — L2 · Opus high (BE + hợp đồng, rồi FE), sau TKY-24, TKY-09, TKY-14, ADR-187, mở 2026-12-26 ở T-578 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-25); **xong 2026-12-28**: khối *Quán nhìn từ sáu góc* cho mỗi góc một câu có số và nhãn *Ổn*, *Để ý* hay *Chưa đủ số*; thêm *Bán qua đâu* và *Chỗ quán dễ khựng lại*
- [x] TKY-24 **Trang Tổng kết chưa có khối *Kế toán*** — L2 · Opus high (tiền, BE + hợp đồng, rồi FE), sau TKY-23, TKY-18, ADR-187, mở 2026-12-26 ở T-578 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-24); **xong 2026-12-28**: khối *Kế toán* nói két khớp hay lệch, khách trả bằng gì, tiền đã chi ra, còn phải thu phải trả, tiền bán theo quý và tải được tệp từng ngày
- [x] TKY-23 **Trang Tổng kết chưa có khối *Tài chính*: hoà vốn, lãi có thành tiền không** — L2 · Opus high (tiền, DB + BE + hợp đồng, rồi FE), sau TKY-22, TKY-19, ADR-187, mở 2026-12-26 ở T-578 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-23); **xong 2026-12-28**: khối *Tài chính* trả lời bán bao nhiêu thì hoà vốn, lãi có thành tiền trong tay không, hết kỳ được bao nhiêu; chủ quán đánh dấu được loại chi nào là công của mình
- [x] TKY-22 **Trang Tổng kết chưa có khối *Con người*** — L2 · Opus high (DB + BE + hợp đồng, rồi FE), sau TKY-21, ADR-187, mở 2026-12-26 ở T-578 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-22); **xong 2026-12-28**: Tổng kết có khối Con người của cả quán; hồ sơ nhân viên có năm ô tick làm được việc gì
- [x] TKY-19 **Mua hàng nợ mối thì máy không ghi được** — L2 · Opus high (tiền, DB + BE + hợp đồng, rồi FE), làm được ngay, ADR-187, mở 2026-12-26 ở T-578 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-19); **xong 2026-12-28**: ghi được mua nợ, số chứng từ và từng lần trả nợ mối; còn nợ không bao giờ âm; lãi và giá mua như trả ngay
- [x] TKY-21 **Chưa biết chậm ở khâu nào, bàn quay mấy lượt, giao có đúng hẹn** — L2 · Opus high (BE + hợp đồng, rồi FE), sau TKY-12, TKY-20, ADR-187, mở 2026-12-26 ở T-578 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-21); **xong 2026-12-28**: phút chờ tách theo khâu, lượt bàn, giao đúng hẹn, các lần mất điện mất mạng ở khối vận hành; chưa có người duyệt độc lập
- [x] TKY-20 **Việc định kỳ như kiểm bình ga chưa có ai nhắc** — L2 · Opus high (DB + BE + hợp đồng, rồi FE), làm được ngay, ADR-187, mở 2026-12-26 ở T-578 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-20); **xong 2026-12-28**: bảng việc định kỳ và những lần đã làm, sáu đường gọi, phần *Việc định kỳ* ở Quản lý hôm nay; chưa có người duyệt độc lập
- [x] TKY-18 **Quên đếm két một buổi thì ngày ấy không bao giờ đóng được** — L2 · Opus high (tiền, DB + BE + hợp đồng), làm được ngay, ADR-187, mở 2026-12-26 ở T-578 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-18); **xong 2026-12-28**: chủ quán đóng được ngày cũ quên đếm két, có lý do; ngày ấy khoá như ngày đã đối soát và không nơi nào gọi là khớp
- [x] TKY-15 **Chưa có năm điều kiện để biết lúc nào nên mở rộng** — L2 · Opus high (BE + hợp đồng, rồi FE), sau TKY-14, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-15); **xong 2026-12-28**: khối *Có nên mở rộng chưa* ở kỳ tháng, năm: năm điều kiện, bốn hướng, mọi mốc do backend trả; sửa luôn cửa đọc cả năm treo hết 5 giây từ lần gọi thứ sáu
- [x] TKY-14 **Trang Tổng kết chưa có khối *Bài học và việc cần sửa*** — L1 · Sonnet high (FE), sau TKY-13, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-14); **xong 2026-12-28**: khối đọc hai cửa của sổ bài học, ghi và ẩn có hỏi lại; sáu ca test, đã bấm thật trên trang thử
- [x] TKY-13 **Bài học của quán chưa có chỗ ghi và đo trước, sau** — L2 · Opus high (DB + BE + hợp đồng), sau TKY-12, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-13); **xong 2026-12-26**: có sổ bài học kèm kết quả trước, sau và cửa đọc bốn việc nên sửa trước
- [x] TKY-12 **Trang Tổng kết chưa có khối *Quán chạy có trơn tru không*** — L1 · Sonnet high (FE), sau TKY-11, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-12); **xong 2026-12-26**: trang Tổng kết nói được vướng ở đâu, ngày nào chưa đủ số và thiếu gì
- [x] TKY-11 **Chưa đếm được ngày trơn tru và ngày vướng** — L2 · Opus high (BE + hợp đồng), sau TKY-09, TKY-10, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-11); **xong 2026-12-26**: có cửa đọc bảy điều kiện, sáu nếp và phút chờ giờ đông của kỳ
- [x] TKY-10 **Quầy chưa có chỗ khai số người đang làm** — L1 · Sonnet high (FE), làm được ngay, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-10); **xong 2026-12-26**: màn quầy khai được số người, Quản lý hôm nay báo thiếu người theo số ấy
- [x] TKY-09 **Trang Tổng kết chưa có khối *Khách và nhu cầu*** — L1 · Sonnet high (FE), sau TKY-08, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-09); **xong 2026-12-26**: có khối *Khách và nhu cầu* và ô *Sao* ở dải số
- [x] TKY-08 **Chưa đếm được khách quay lại và khách cần gì** — L2 · Opus high (BE, dữ liệu khách), sau TKY-07, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-08); **xong 2026-12-26**: có cửa đọc nhóm khách, khách quay lại, nhu cầu và sao, chỉ trả con số
- [x] TKY-07 **Chưa có tiền nguyên liệu và giá mua thay đổi của cả kỳ** — L2 · Opus high (BE + hợp đồng, rồi FE), sau TKY-06, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-07); **xong 2026-12-26**: có khối *Nguyên liệu*: tiền từng thứ, giá mua đổi, mua so với dùng
- [x] TKY-06 **Chưa biết thời tiết, thứ và giờ ảnh hưởng tiền bán ra sao** — L2 · Opus high (BE + hợp đồng, rồi FE), sau TKY-05, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-06); **xong 2026-12-26**: có khối *Thời tiết, thứ và giờ*, so với ngày cùng thứ
- [x] TKY-05 **Chưa biết món nào đang lên, món nào đang xuống** — L2 · Opus high (BE + hợp đồng, rồi FE), sau TKY-03, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-05); **xong 2026-12-26**: có khối *Món khách thích*: suất và từng món, món lên, món xuống, khách lưu món và bàn gọi lại
- [x] TKY-04 **Sổ một ngày chưa có lời lãi, giờ đông, người làm và so cùng thứ** — L2 (nâng từ L1, thêm vào hợp đồng) · Opus high, sau TKY-03, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-04); **xong 2026-12-26**: kỳ Ngày có bốn khối theo bản mẫu, so cùng thứ tuần trước lấy từ backend
- [x] TKY-03 **Trang Tổng kết chỉ có một ngày, chưa có tuần, tháng, năm** — L1 · Sonnet high (FE), sau TKY-02, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-03); **xong 2026-12-26**: trang Tổng kết có Ngày, Tuần, Tháng, Năm trên URL và khối Nhìn chung
- [x] TKY-02 **Lãi chỉ tính được từng ngày, chưa có lãi của tuần, tháng, năm** — L2 · Opus high (BE, tiền), sau TKY-01, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-02); **xong 2026-12-26**: lãi kỳ này và kỳ trước, từng khoản kèm phần trăm, thứ còn thiếu và số ngày thiếu; hợp đồng 0.143.0
- [x] TKY-01 **Không xem lại được tuần, tháng đã qua, và chưa có tổng kết năm** — L2 · Opus high (BE + hợp đồng), làm được ngay, ADR-186, lane mở 2026-12-25 ở T-575 · [mô tả](backlog_done/backlog-tong-ket-ky.md#tky-01); **xong 2026-12-26**: cửa `GET /owner-periods/overview`, hợp đồng `0.142.0`, đọc cả năm dưới 0,4 giây
- [x] T-577 **Kéo trang Vận hành xuống, đầu trang vẫn dính và chiếm chỗ dù không cần xem** — L1 · Sonnet medium (FE), Claude, chủ repo yêu cầu 2026-12-26; Acceptance: cuộn xuống ở 390 px thì đầu trang (tên trang, ngày bán, tín hiệu, nút đọc lại) đi khỏi màn, thanh năm ô còn thiếu dính sát mép trên, ở đầu trang vẫn hiện đủ; **xong 2026-12-26**
- [x] HNG-10 **Trang gom sáu khối chưa được nghiệm thu so với bản mẫu** — L1 · Opus high (FE), người không viết các bước trên, sau HNG-09, ADR-184, lane mở 2026-12-25 ở T-571 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-gon.md#hng-10); đã nghiệm thu 2026-12-26, năm chỗ lệch đã sửa kèm test, **xong 2026-12-29**: đo lại vẫn đạt, chủ repo nói *"được rồi, đóng HNG-10"* (A7)
- [x] T-580 **Hoá đơn có giảm giá thì tiền bán và lãi trên Tổng kết cao hơn thật** — L2 · Opus high (BE, tiền), Claude, thấy khi làm TKY-23, mở 2026-12-28 · [chi tiết](#t-580); **xong 2026-12-28**: ba câu đọc trừ tiền giảm cả đơn
- [x] T-579 **Mốc lãi 30% đặt lúc lãi chưa trừ tiền nhà và công của chủ quán** — L1 · Opus xhigh, Claude, chủ repo trả lời 2026-12-26 · [chi tiết](#t-579); **xong 2026-12-26**: mốc 20%, đóng U-162
- [x] T-578 **Lãi chưa trừ tiền nhà và công của chủ quán; phần sáu góc nhìn đã duyệt nhưng chưa có bước dựng** — L1 · Opus xhigh (ADR, chia bước), Claude, chủ repo trả lời 2026-12-26 · [chi tiết](#t-578); **xong 2026-12-26**: ADR-187, đóng U-159, U-160, U-161, mở U-162 về mốc lãi, tám bước TKY-18…TKY-25 ở Ready
- [x] T-576 **Bản mẫu Tổng kết tuần, tháng, năm chưa nhìn quán từ vận hành, con người, tài chính, kế toán** — L1 · Opus xhigh (thiết kế), Claude, chủ repo yêu cầu 2026-12-26 · [chi tiết](#t-576); **xong 2026-12-26**: thêm bốn khối và sáu phần, gắn nhãn *Mới thêm*, chờ chủ repo duyệt; mở U-161 về tiền thuê nhà và công chủ quán
- [x] T-575 **Bản mẫu Tổng kết tuần, tháng, năm đã duyệt nhưng chưa có backlog để dựng trang thật** — L1 · Opus xhigh (chia lane, ADR), Claude, chủ repo yêu cầu 2026-12-25 · [chi tiết](#t-575); **xong 2026-12-25**: ADR-186, sổ `work/backlog_done/backlog-tong-ket-ky.md`, mười bảy bước TKY-01…TKY-17 ở Ready, hai câu mở U-159, U-160
- [x] HNG-09 **Phần tuần và tháng bày hết chi tiết, dài nhất trang** — L1 · Sonnet high (FE), sau HNG-08, ADR-184, lane mở 2026-12-25 ở T-571 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-gon.md#hng-09)
- [x] HNG-08 **Danh sách *Cần làm bây giờ* và khối đề xuất nhắc lần hai thứ các khối đã báo; đóng ngày và ghi nhanh còn hai khối riêng** — L1 · Sonnet high (FE), sau HNG-07, ADR-184, lane mở 2026-12-25 ở T-571 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-gon.md#hng-08)
- [x] HNG-07 **Việc chuẩn bị ngày mai rải ở ba khối, mỗi việc một ngăn** — L1 · Sonnet high (FE), sau HNG-06, ADR-184, lane mở 2026-12-25 ở T-571 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-gon.md#hng-07)
- [x] HNG-06 **Khối *Lời lãi* mở hai ngăn bày lại thứ đã có ở khối trên** — L1 · Sonnet medium (FE), sau HNG-05, ADR-184, lane mở 2026-12-25 ở T-571 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-gon.md#hng-06)
- [x] HNG-05 **Bàn đang ăn, tiền bán và giờ đông nằm rải ở bốn khối** — L1 · Sonnet high (FE), sau HNG-04, ADR-184, lane mở 2026-12-25 ở T-571 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-gon.md#hng-05)
- [x] T-561 **104 worktree đã lưu đủ nội dung vẫn không dọn được, vì `clean-up.sh` chỉ gợi ý gõ tay từng lệnh** — L2 · Opus high (xoá không lấy lại được), sau T-558, mở 2026-12-24 từ báo cáo scripts · [chi tiết](#t-561); **xong 2026-12-25**: `--apply-drafts`, ADR-185
- [x] HNG-04 **Tick có đi làm phải mở ngăn mà nhắc ở ba khối; tiền công một người nằm ở hai khối** — L1 · Sonnet high (FE), sau HNG-03, ADR-184, lane mở 2026-12-25 ở T-571 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-gon.md#hng-04)
- [x] HNG-03 **Việc *phải mua nguyên liệu* nhắc ở bốn khối, xem đủ lượng và tiền phải mở ngăn** — L1 · Sonnet high (FE), sau HNG-02, ADR-184, lane mở 2026-12-25 ở T-571 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-gon.md#hng-03)
- [x] HNG-02 **Khối gập lại thì chưa có chỗ nào luôn thấy khối nào đang có việc** — L1 · Sonnet high (FE), sau HNG-01, ADR-184, lane mở 2026-12-25 ở T-571 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-gon.md#hng-02)
- [x] T-573 **Khoản chi còn nằm trong bảng *Trang khác*, mở phải bấm hai lần** — L1 (FE dùng chung, owner FE) · Opus high, Claude, chủ repo yêu cầu 2026-12-25 · [chi tiết](#t-573); **xong 2026-12-25**: năm ô, *Khoản chi* đứng thứ tư
- [x] T-572 **Thanh điều hướng chủ quán xuống hai hàng, khó thấy đang ở trang nào, cuộn xuống là mất** — L1 (FE dùng chung, owner FE) · Opus high, Claude, chủ repo yêu cầu 2026-12-25 · [chi tiết](#t-572); **xong 2026-12-25**: thanh bốn ô ở đáy điện thoại, trang đang mở là ô nền đặc
- [x] HNG-01 **Mười bốn khối của Quản lý hôm nay mở hết, muốn làm một việc phải cuộn qua mười ba khối khác** — L1 · Sonnet high (FE), làm được ngay, ADR-184, lane mở 2026-12-25 ở T-571 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-gon.md#hng-01)
- [x] T-568 **Trang đăng nhập nhân viên chưa có nút Google, người làm chưa tự gắn được Google** — L1 · Sonnet high (FE), sau T-565, T-567, ADR-183, mở 2026-12-25 ở T-548 · [chi tiết](#t-568)
- [x] T-567 **Backend chưa có cửa Google cho người làm và cửa tự gắn Google** — L2 · Opus high (BE + hợp đồng), test trước, sau T-566, ADR-183, mở 2026-12-25 ở T-548 · [chi tiết](#t-567)
- [x] T-566 **Database chưa có chỗ giữ Google của tài khoản người làm** — L2 · Opus high (DB), test trước, ADR-183 điểm 2, mở 2026-12-25 ở T-548 · [chi tiết](#t-566)
- [x] T-571 **Bản mẫu Quản lý hôm nay sáu khối đã duyệt nhưng chưa có backlog để dựng trang thật** — L1 · Opus xhigh (chia lane, ADR), Claude, chủ repo yêu cầu 2026-12-25 · [chi tiết](#t-571); **xong 2026-12-25**: ADR-184, sổ `work/backlog_done/backlog-quan-ly-hom-nay-gon.md`, mười bước HNG-01…HNG-10 ở Ready
- [x] T-565 **`/dang-nhap` đang là trang của nhân viên, còn khách phải vào `/khach/dang-nhap`** — L1 · Sonnet high (FE), ADR-183 điểm 8, làm được ngay, mở 2026-12-25 ở T-548 · [chi tiết](#t-565)
- [x] T-570 **Tiền rau bị trừ hai lần khi khoản mua chưa ghi là thứ gì mà rau ấy có ghi lượng đã dùng** — L2 · Opus high (BE + hợp đồng + FE), Claude, chủ repo yêu cầu 2026-12-25 · [chi tiết](#t-570)
- [x] T-548 **Chưa rõ người làm đăng nhập bằng Google thế nào: bản nháp và ADR-135 khác nhau, chưa ai chọn** — L2 (chỉ thiết kế) · Claude, chủ repo chốt 2026-12-25, ADR-183, chia thành T-565 … T-568 · [chi tiết](#t-548)
- [x] T-549 **Đặt server ở máy để giờ UTC thì cùng một mốc giờ, cửa này trả đuôi `Z`, cửa kia trả `+07:00`** — L1 · Sonnet medium, nên xong trước T-109 (triển khai), mở 2026-12-24 ở T-539 · [chi tiết](#t-549); **xong 2026-12-25**: server tự đặt giờ quán lúc khởi động, sai tên múi giờ thì không chạy
- [x] TQ3-20 **Điện, nước, wifi chưa xem được theo ngày và theo tháng** — L2 · Opus high (DB + BE + hợp đồng), Claude test trước, Codex làm, sau TQ3-17, trước TQ3-16, mở 2026-12-23 ở T-533 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-20); **xong 2026-12-25**, `duyet` (Opus) đã duyệt
- [x] TQ3-15 **Quản lý hôm nay chưa có ba số hiệu quả và đề xuất của ngày** — L1 · Sonnet high, Codex làm, Claude duyệt, sau TQ3-11, TQ3-14, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-15)
- [x] TQ3-14 **Quản lý hôm nay chưa có khối *Chuẩn bị ngày mai*** — L1 · Sonnet high, Codex làm, Claude duyệt, sau TQ3-06, TQ3-07, TQ3-10, TQ3-13, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-14)
- [x] TQ3-13 **Quản lý hôm nay chưa so được giờ có khách của hôm nay với mức thường ở khối *Giờ có khách*** — L1 · Sonnet high, Codex làm, Claude duyệt, sau TQ3-08, TQ3-12, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-13)
- [x] TQ3-12 **Doanh thu chưa có ba ô bánh · trứng · giò, số đơn mỗi kênh và chia suất · món lẻ** — L1 · Sonnet high, Codex làm, Claude duyệt, sau TQ3-02, TQ3-05, TQ3-09, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-12)
- [x] TQ3-05 **Phần tuần và tháng còn khối gập và lẫn kỳ một ngày** — L1 · Sonnet high, Codex làm, Claude duyệt, đủ API, sau TQ3-04, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-05)
- [x] TQ3-11 **Chưa có cửa đọc đề xuất theo ngày, bảy luật N1–N7** — L2 · Opus high (BE + hợp đồng), Claude test trước, Codex làm, sau TQ3-08, TQ3-10, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-11)
- [x] TQ3-10 **Chưa có cửa đọc món nên chuẩn bị cho ngày mai** — L2 · Opus high (BE + hợp đồng), Claude test trước, Codex làm, sau TQ3-09, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-10)
- [x] TQ3-09 **Backend chưa trả số bánh · trứng · giò đã bán, số đơn mỗi kênh và cờ suất hay món lẻ** — L2 · Opus high (BE + hợp đồng), Claude test trước, Codex làm, sau TQ3-08, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-09)
- [x] TQ3-08 **`GET /day-rhythm` chưa trả số đơn của chính ngày ấy theo nửa giờ** — L2 · Opus high (BE + hợp đồng), Claude test trước, Codex làm, sau TQ3-07, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-08)
- [x] TQ3-07 **Backend chưa trả tổng tiền mua theo gợi ý** — L2 · Opus high (BE + hợp đồng), Claude test trước, Codex làm, sau TQ3-06, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-07)
- [x] TQ3-06 **Chưa có cửa đọc số tối thiểu của một ngày bất kỳ** — L2 · Opus high (BE + hợp đồng), Claude test trước, Codex làm, song song được với TQ3-01, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-06)
- [x] T-564 **Lời chủ repo 2026-12-07 cho tick bù công ngày đã qua chưa có trong `shop-facts.md`** — L1 (chỉ tài liệu) · Claude, chủ repo giao 2026-12-24 khi soát worktree; **xong 2026-12-25**: lời vào §8.7, `13-luoc-do-cham-cong.md` và ADR-072 theo cùng; backend vốn đã nhận ngày đã qua, không đổi code
- [x] T-381 **Test `TestI034_DatMuc*` của gói `combo` đỏ thất thường (F-078): bản sửa có từ 2026-11-25 nhưng chưa bao giờ được commit** — L1 (chỉ test), Codex viết và Claude duyệt 2026-11-25; Claude đưa vào nhánh chung **2026-12-24**, nguyên văn từ `../lean_wt/T-381`
- [x] T-560 **Không lệnh nào báo thư viện có lỗ hổng: 15 lỗ hổng backend và 24 lỗ hổng frontend đều tìm ra bằng tay** — L1 · Sonnet high, sau T-539, mở 2026-12-24 từ báo cáo scripts · [chi tiết](#t-560)
- [x] T-559 **`gate.sh` ghi `FAIL` cho phần đã xanh khi một phần khác đỏ; bốn lỗi nhỏ ở script và hook** — L1 · Sonnet high, sau T-543 (nhánh ấy đang sửa cùng file), mở 2026-12-24 từ báo cáo scripts · [chi tiết](#t-559)
- [x] T-558 **File scope cũ làm Gate 3 cho sửa 599 file không việc nào xin, `clean-up.sh` bỏ sót 43 file scope, `brief.sh` có lúc sát hạn 20 giây** — L1 · Sonnet high, làm được ngay, song song được với T-557, mở 2026-12-24 từ báo cáo scripts · [chi tiết](#t-558)
- [x] TQ3-18 **Database chưa có giờ quán hẹn về, giờ thực về, mức mỗi giờ của từng người** — L2 · Opus high (DB), Claude làm (Codex hết hạn mức tới 2027-01-10), phiên phụ `duyet` duyệt, sau TQ3-17, trước TQ3-16, mở 2026-12-23 ở T-533 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-18); **xong 2026-12-25**, `duyet` (Opus) đã duyệt
- [x] TQ3-19 **Backend chưa ghi được giờ về, chưa gợi ý tiền công theo giờ** — L2 · Opus high (BE + hợp đồng), Claude làm (Codex hết hạn mức tới 2027-01-10), phiên phụ `duyet` duyệt, sau TQ3-18, trước TQ3-16, mở 2026-12-23 ở T-533 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-19); **xong 2026-12-25**, `duyet` (Opus) đã duyệt
- [x] TQ3-17 **Chưa có thiết kế cho giờ về, mức mỗi giờ, khoản tháng và công thức lời lãi** — L1 · Opus high, Claude, trước TQ3-16, mở 2026-12-23 ở T-533 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-17); **xong 2026-12-24**: ADR-182, đóng U-156, bốn lời mới ở `shop-facts.md` §8.6 điểm 16–19
- [x] T-555 **Hai trang cùng bày một ngày bán: Tổng quan (`/chu-quan`) và Quản lý hôm nay** — L1 (FE) · Opus high, Claude, chủ repo giao 2026-12-24 · [chi tiết](#t-555); **xong 2026-12-24**: trang cũ bỏ, `/chu-quan` chuyển thẳng, mọi cảnh báo cũ có chỗ ở trang mới; chờ chủ repo xoá hai file rỗng
- [x] T-554 **Sổ chưa ghi lời chủ repo: lãi ngày có trừ tiền thưởng, marketing và đồ mua không theo dõi số lượng** — L1 (chỉ tài liệu) · Opus, Claude, chủ repo giao 2026-12-24 · [chi tiết](#t-554); **xong 2026-12-24**: cả ba khoản đều trừ (§8.6 điểm 15), mở U-156 cho khoản chi lớn
- [x] T-557 **Cổng kiểm đường dẫn mất gần 5 giây mỗi lượt và nuôi 246 dòng miễn trừ cho năm file chép từ dự án cũ** — L1 · Sonnet high, làm được ngay, mở 2026-12-24 từ báo cáo scripts · [chi tiết](#t-557)
- [x] T-540 **Không có kịch bản trình duyệt nào trong repo; 128 file kịch bản nằm ngoài git** — L1 · Sonnet high, sau T-539, mở 2026-12-23 · [chi tiết](#t-540); **xong 2026-12-24**: `./scripts/e2e.sh` chạy ba luồng trên trình duyệt thật trong 81 giây, dựng và dọn môi trường riêng
- [x] T-543 **Prompt không nói chạy model nào, effort nào; câu gõ tự do không qua bước xét việc nào** — L1 · Opus medium (luật và tài liệu), Claude, chủ repo yêu cầu 2026-12-24 · [chi tiết](#t-543); **xong 2026-12-24**: bảng chọn Sonnet · Opus và effort ở `docs/prompt-guideline.md` §5, hai phiên phụ có sẵn model, đã có người duyệt độc lập
- [x] T-547 **Đổi giá trong `shop-facts.md` mà cổng vẫn nói backend và database *đã kiểm trên đúng nội dung này*** — L2 · Opus high (luật của cổng), Claude, mở 2026-12-24 từ lượt duyệt độc lập T-536 · [chi tiết](#t-547); **xong 2026-12-24**: bản khai đủ file và có máy canh, quy ước code chấm ở mọi lượt, đã có người duyệt độc lập
- [x] T-539 **Chưa có máy nào khác chạy bộ kiểm: không có GitHub Actions** — L1 · Sonnet high, sau T-529 · T-536, mở 2026-12-23 · [chi tiết](#t-539); **xong 2026-12-25**: mỗi lần đẩy `P4A-01` hay `main`, GitHub chạy đủ năm job trong khoảng 11 phút
- [x] T-562 **Repo công khai mà git không bỏ qua `.env` ở gốc và ở `be/`, và commit nhận cả file khoá riêng** — L1 · Sonnet medium, không gấp, mở 2026-12-24 từ báo cáo scripts · [chi tiết](#t-562); **xong 2026-12-25**
- [x] T-546 **Bàn chỉ còn thiếu nước chấm hay canh thì thẻ ghi *còn thiếu* mà năm ô đều 0** — L1 · Sonnet medium, mở 2026-12-24 ở T-517 · [chi tiết](#t-546); **xong 2026-12-25**
- [x] T-528 **Vai quầy bị máy dev vào thẳng đổi sang chủ quán thì trang chủ quán vẫn bày thanh *Về quầy*; `01-khung-fe.md` nói sai lớp quyền trang Vận hành** — L1 · Sonnet high (FE), mở 2026-12-23 từ nghiệm thu và duyệt T-468 · [chi tiết](#t-528); **xong 2026-12-25**
- [x] T-463 **Vận hành chưa có khối *Cần gọi lại* với nút gọi và *Đã gọi*** — L1 · Sonnet high, Claude, sau T-462 · T-468 (ADR-159) · [chi tiết](#t-463); **xong 2026-12-25**: nhóm đầu của *Việc tiếp theo*
- [x] T-449 **Vận hành chưa có nút Gấp, nhãn Gấp, Khách tới — làm gấp, ô đổi giờ hẹn** — L1 · Sonnet high, Claude, sau T-447 · T-448 · T-468 (ADR-158) · [chi tiết](#t-449); **xong 2026-12-25**: nhóm *Đơn đang làm* trong *Việc tiếp theo*
- [x] DTN-09 **Kho bài học trống lúc mới mở** — L1 · Sonnet medium, sau DTN-03 và lúc chủ repo rà xong 27 bài gợi ý, ADR-189, lane mở 2026-12-29 ở T-587 · [mô tả](backlog-dao-tao.md#dtn-09); **xong 2026-12-30**: chủ repo chạy `make bai-hoc-goi-y`, thấy đủ 27 bài
- [x] DTN-03 **Trang Đào tạo không cho biết quán cần dạy gì** — L1 · Sonnet high (FE), sau DTN-01, ADR-189, lane mở 2026-12-29 ở T-587 · [mô tả](backlog-dao-tao.md#dtn-03); **xong 2026-12-30**: chủ repo cho đóng; video thật thử ở `DTN-10` A4
- [x] DTN-04 **Chủ quán chưa thấy hôm nay nên kèm ai, ai thay được ai** — L1 · Sonnet high (FE), sau DTN-02, DTN-03, ADR-189, lane mở 2026-12-29 ở T-587 · [mô tả](backlog-dao-tao.md#dtn-04); **xong 2026-12-29**
- [x] DTN-08 **Giao việc phải viết lại cách làm đã có trong bài** — L2 · Opus high (DB + BE + hợp đồng, rồi FE), sau DTN-05, ADR-189, lane mở 2026-12-29 ở T-587 · [mô tả](backlog-dao-tao.md#dtn-08)
- [x] DTN-06 **Hồ sơ không nói người này còn phải học gì** — L1 · Opus high (FE), sau DTN-04, ADR-189, lane mở 2026-12-29 ở T-587 · [mô tả](backlog-dao-tao.md#dtn-06); **xong 2026-12-30**: chủ repo cho đóng; hồ sơ thật xem lại ở `DTN-10`
- [x] DTN-05 **Người làm chưa tự xem được bài học của mình** — L2 · Opus high (FE, quyền xem), sau DTN-02, DTN-03, ADR-189, lane mở 2026-12-29 ở T-587 · [mô tả](backlog-dao-tao.md#dtn-05); **xong 2026-12-30**
- [x] DTN-07 **Trang Nhân viên chỉ có dòng chữ** — L1 · Sonnet high (FE), sau DTN-06, ADR-189, lane mở 2026-12-29 ở T-587 · [mô tả](backlog-dao-tao.md#dtn-07); **xong 2026-12-30**
- [x] DTN-02 **Ghi nhận đào tạo không biết thuộc bài nào** — L2 · Opus high (DB + BE + hợp đồng), sau DTN-01, ADR-189, lane mở 2026-12-29 ở T-587 · [mô tả](backlog-dao-tao.md#dtn-02); **xong 2026-12-29**
- [x] DTN-01 **Quán chưa có chỗ cất bài học và link video** — L2 · Opus high (DB + BE + hợp đồng), làm được ngay, ADR-189, lane mở 2026-12-29 ở T-587 · [mô tả](backlog-dao-tao.md#dtn-01)
- [ ] T-406 **Bốn trang khách chưa có trên Figma để so mẫu: chi tiết combo, Yêu thích, Đơn, Đăng nhập** — L1 (thiết kế đề xuất ngoài repo, không đổi `fe/`), chủ repo yêu cầu 2026-12-07 (*"hãy làm trang page … yêu cầu codex làm bạn kiểm tra"*), chọn *bản gốc + 2 mẫu* mỗi trang và cài Figma cho Codex; Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-406/phieu.md` · [chi tiết](#t-406); **xét lại 2026-12-24**: còn 12 khung Figma và ảnh duyệt (`../lean_wt/_claude_logs/T-406/figma/` rỗng, báo cáo vòng 4 ghi chưa dựng Combo · Yêu thích · Đơn); Yêu thích và Đơn đã làm lại bằng bản HTML rồi code (YEUTHICHMOI, DKL), chi tiết combo và đăng nhập khách chưa thấy việc thay, đề nghị bỏ

- [ ] T-331 **`make dev-iphone` chỉ có trong worktree Codex, gõ ở repo chính thì báo không có lệnh** — L2 (Origin của dev server và cookie phiên), mở 2026-11-16 theo yêu cầu chủ repo; đưa bản Codex làm dưới nhãn T-328 (trùng mã với việc bố cục Combo) từ `codex/T-328-iphone` vào cây chính · [chi tiết](#t-331); **xét lại 2026-12-24**: còn bằng chứng A1 (chưa lần nào ghi `make dev-iphone` chạy ở gốc repo chính và mở `/chu-quan` trên iPhone); mã và tài liệu đã vào ở `a2949113`, đề nghị làm (chủ repo chạy thử một lần rồi tick)















- [ ] T-286 **Chưa có số đo thật để chọn model cho chat** — L1, chủ repo chọn *"Chạy thử qua API cả ba"* 2026-11-03 (`U-112`); Codex dựng bộ thử ngoài repo, Claude duyệt đạt 2026-11-03; chờ chủ repo tạo khoá API và chạy thật · [chi tiết](#t-286); **xét lại 2026-12-24**: còn khoá API, lượt chạy thật và chọn model (`U-112`): bộ thử có ở `../lean_wt/model-trial/`, mọi lượt chế độ API trong `ket_qua/` đều bỏ qua vì thiếu khoá, đề nghị trả về Ready, ghi *ĐANG CHỜ khoá API*





























<a id="done"></a>
## Done

- [x] TKK-02 **Chưa có cửa đổi tên · số · Gmail, xoá tài khoản và sổ địa chỉ cho khách** — L2, Claude làm (Codex hết hạn mức, chủ repo chọn 2026-12-11), sau TKK-01, lane mở 2026-12-10 ở T-436 · [mô tả](#tkk-02)
- [x] DKL-02 **`CustomerOrder` chưa trả `orders_ahead` (số lượt trước bạn) cho đơn web** — L2, Claude test trước, Codex làm, lane mở 2026-12-10 ở T-440 · [mô tả](backlog_done/backlog-don-khach-luot.md#dkl-02)
- [x] T-420 **Chưa có `ThanhHanhDongDay` dùng chung: hàng nút cuối form mỗi hộp thoại tự xếp** — L1 (FE chỉ bày), ADR-152 điểm 10, chủ repo đồng ý 2026-12-09; hai màn đầu hộp thoại sửa có lý do (`/chu-quan/menu-gia`) và hộp thoại số ngày muốn đủ (Tổng quan); Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-420/phieu.md` · [chi tiết](backlog_archive.md#t-420); **xong 2026-12-09**: vòng 3 `-bottom-4`, chụp lại 390 sáng/tối
- [x] QR-01 **Thiết kế lượt gọi của bàn, nguồn *Đang mở* và chỗ giữ thông tin quán chưa có ADR** — L3, Claude thiết kế, chủ repo duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-01); **xong 2026-12-09**: ADR-153 đã chốt
- [x] QR-02 **Cửa theo dõi bàn chưa trả danh sách lượt (giờ, trạng thái, tiền mỗi lượt)** — L2, Claude test trước, Codex làm, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-02); **xong 2026-12-09** (Claude làm, Codex hết hạn mức): `rounds` trong cửa theo dõi bàn, hợp đồng 0.93.0
- [x] QR-03 **Chưa có cửa công khai báo quán *đang nhận đơn* cho huy hiệu Đang mở** — L2, Claude test trước, Codex làm, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-03); **xong 2026-12-09** (Claude làm, Codex hết hạn mức): `GET /order-intake/status`, hợp đồng 0.94.0
- [x] QR-04 **Đầu trang QR chưa có dải ba bước, ô tìm và danh mục chưa dính** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-04); **xong 2026-12-09** (Claude làm): đầu màn, dải ba bước, ô tìm + danh mục dính; ảnh 390 px để QR-13
- [x] QR-05 **Menu QR là thẻ ảnh to, chưa có dạng Danh sách gọn và nút chuyển dạng** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-427 · [mô tả](backlog_done/backlog-qr.md#qr-05)
- [x] T-553 **`npm ci` ở `fe/` cảnh báo hai gói có script cài chưa ai xét** — L1, Claude tự làm 2026-12-24 theo lời chủ repo · [chi tiết](backlog_archive.md#t-553); **xong 2026-12-24**: chặn script cài của `fsevents` và `unrs-resolver`, cả hai đã có bản dựng sẵn
- [x] T-551 **Trang Quản lý hôm nay chưa giống bản thử Tổng quan v3** — L1 · Opus (FE), Claude, chủ repo yêu cầu 2026-12-24, trên các khối TQ3-01…TQ3-04 · [chi tiết](backlog_archive.md#t-551); **xong 2026-12-24**: mười hai khối theo thứ tự v3, lane TQ3 đổi đích sang `/chu-quan/hom-nay`
- [x] TQ3-04 **Tổng quan chưa cho thấy ai đã đến và thời tiết hôm nay, ngày mai** — L1, Codex làm, Claude duyệt, đủ API, sau TQ3-03, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-04); **xong 2026-12-23**: khối Con người, khối Thời tiết, gỡ thẻ Người đang làm
- [x] TQ3-03 **Nguyên liệu ở Tổng quan chưa chia phải mua ngay · mua thêm · đủ dùng** — L1, Codex làm, Claude duyệt, đủ API, sau TQ3-02, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-03); **xong 2026-12-23**: khối Nguyên liệu ba nhóm, ngăn bốn lọc ba dạng
- [x] TQ3-02 **Tiền của ngày còn là một thẻ tạm tính và một kỳ, chưa thành khối đổi sang *Tổng kết ngày* khi hết giờ** — L1, Codex làm, Claude duyệt, đủ API, sau TQ3-01, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-02); **xong 2026-12-23**: khối Doanh thu hôm nay đổi thành Tổng kết ngày, ngăn Đã bán hôm nay
- [x] TQ3-01 **Tổng quan chưa có khối *Lúc này* với bàn đang ăn, bánh còn thiếu và ngăn từng bàn** — L1, Codex làm, Claude duyệt, đủ API, làm đầu tiên, lane mở 2026-12-23 ở T-531 · [mô tả](backlog_done/backlog-quan-ly-hom-nay-v3.md#tq3-01); **xong 2026-12-23**: khối Lúc này, ngăn ba tab, ngăn số tối thiểu, một nút đọc lại
- [x] T-550 **Frontend dùng thư viện có lỗ hổng đã công bố, `npm audit` báo 24** — L1, Claude tự làm 2026-12-24 theo lời chủ repo · [chi tiết](backlog_archive.md#t-550); **xong 2026-12-24**: `npm audit` còn 0, chỉ nâng bản ghim `shadcn` lên 4.24.1
- [x] T-470 **Khách gọi tại bàn bấm *Đơn đã đặt* thì ra `/khach/don`, không ra trang theo dõi của bàn `/ban/[ma]/theo-doi`** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-12; Claude làm · [chi tiết](backlog_archive.md#t-470)
- [x] T-556 **Bốn mã đã xong kẹt trong sổ việc: T-410, CHAT-02, T-470, T-420** — L1 · Opus medium (script và sổ), chủ repo yêu cầu 2026-12-24 · [chi tiết](backlog_archive.md#t-556); **xong 2026-12-24** (Claude): cả bốn đã rời sổ, script chuyển luôn dòng tick ở *Ready*
- [x] T-410 **Skill `fe-nhat-quan` chỉ có dạng chữ, chủ repo chưa xem trực quan được để sửa** — L1 (bản vẽ ngoài repo trên Figma, không đổi skill), chủ repo yêu cầu 2026-12-08 (*"hãy vẽ skill ui ux lên figma để tôi xem trực quan skill như nào rồi tôi sẽ sửa trên đó hãy làm 1 page riêng"*), chọn *"Giao Codex"*; Figma hết lượt gói Starter ngay lần gọi thứ hai, chủ repo đổi sang bản HTML ngoài repo (*"làm trên htm cũng dc nhưng cần ghi rõ tên compoent và khoảng tên khoảng cách tên màu để tỗi dẽ sửa"*); Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-410/phieu-html.md` · [chi tiết](backlog_archive.md#t-410) · commit `536166fa` (mã T-410 dùng cho hai việc)
- [x] T-410 **Claude chưa được tự chạy `git commit`** — L1 (luật làm việc), chủ repo cho quyền 2026-12-08 (*"tôi cho bạn quyền commit"*): sửa `CLAUDE.md` §6 · §6.1 · §7.4, *Sửa đổi* ADR-004, gỡ hai dòng chặn commit ở `.claude/settings.json`; Codex vẫn không commit. Bằng chứng: `./scripts/gate.sh` xanh, commit do Claude chạy. Commit `eb0eb465` (mã T-410 dùng cho hai việc).
- [x] CHAT-02 **Lượt ba: thẻ lệnh ghi chưa có thiết kế nên CHAT-10 chưa giao được** — L3, xong 2026-11-08; Claude soạn ADR-140 (thẻ chỉ là đề xuất, người bấm gọi đúng cửa màn tay, không đường ghi mới, model không điền người), chủ repo chọn *"Duyệt, giao Codex làm"*; thêm `I-044` · [mô tả](backlog_CHAT.md#chat-02)
- [x] T-552 **Sổ việc còn 560 KB dù chỉ có 47 việc chưa xong: mục *Done* chỉ có tăng, script lưu trữ giữ lại hàng chục khối cũ** — L1 · Sonnet high (script, test, sổ và một dòng luật), mở 2026-12-24, chủ repo đồng ý mở cùng ngày · [chi tiết](backlog_archive.md#t-552); **xong 2026-12-24** (Claude): sổ 564 → 122 KB, *Done* giữ 30 dòng mới nhất, 0 liên kết hụt, không mất dòng nào
- [x] T-525 **Chủ quán không nhận ca chưa lùi mẻ, chuyển, ghi bánh làm sai, tính tiền và thu tiền được** — L2 (quyền bốn cửa sản xuất và hai cửa tiền, I-012), chủ repo chọn 2026-12-22 sau T-515; Claude tự làm · [chi tiết](backlog_archive.md#t-525); **xong 2026-12-22** (Claude, worktree `T-525`, chưa duyệt độc lập): sáu cửa sang `quay_hoac_chu_quan`, hợp đồng 0.120.0
- [x] T-496 **Form `/khach/dang-ky` đặt câu *Khai ít nhất số điện thoại hoặc Gmail* dưới nút Đăng ký, hai ô ấy không thành nhóm, mật khẩu không xem lại được** — L1 (chỉ giao diện; thân lệnh và luật kiểm không đổi), chủ repo yêu cầu 2026-12-15 (*"dùng skill ui-ux-pro-max chỉnh lại trang /khach/dang-ky"*); Claude làm trong `../lean_wt/T-495` · [chi tiết](backlog_archive.md#t-496); **xong 2026-12-15**: nhóm số điện thoại · Gmail, ô *Hiện mật khẩu*, test `T-495`
- [x] T-488 **Trang theo dõi món lặp nhiều dòng cùng tên (mỗi lượt một dòng canh) nên rất dài** — L1 (chỉ FE), chủ repo yêu cầu 2026-12-15 *"gom các món trùng tên lại cho gọn"*, Claude làm trong `../lean_wt/T-486` nhánh `T-488` · [chi tiết](backlog_archive.md#t-488); **xong 2026-12-15**: `gomMon`, test `theo-doi.test.tsx` ca T488
- [x] T-491 **Hook post-commit in lệnh `git branch -D` cho nhánh chưa nhập vào đâu; chủ repo chạy theo thì mất commit** — L1, Claude làm 2026-12-14, chủ repo yêu cầu · [chi tiết](backlog_archive.md#t-491); **xong 2026-12-14**: test hook có ca nhánh chưa nhập, gate xanh
- [x] T-490 **Worktree sạch nào cũng đỏ Gate 1b và 1c vì cổng dựa vào file chưa track ở thư mục chính** — L1, Claude làm 2026-12-13 (gỡ chặn commit QLN-10) · [chi tiết](backlog_archive.md#t-490); **xong 2026-12-13**: gate xanh trong worktree sạch
- [x] QLN-09 **Người làm chưa xin được tạm ứng trên app** — **bỏ 2026-12-11** theo lời QLN-01 (d): chủ quán tự ghi · [mô tả](backlog_done/backlog-quan-ly-ngay.md#qln-09)
- [x] T-421 **Bảng Combo và Khoản chi phải cuộn ngang ở 390 px; chưa có `DongDanhSachDiDong`** — L1, ADR-152 điểm 10; hai màn đầu `/chu-quan/combo` và `/chu-quan/khoan-chi`; Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/T-421/phieu.md` · [chi tiết](backlog_archive.md#t-421); **xong 2026-12-09**: Claude làm theo phiếu (Codex hết hạn mức), ảnh 390 sáng/tối
- [x] YEUTHICH-01 **Trang Món yêu thích tự khai bảng màu riêng `--yt-*`, lệch token chung sáng/tối** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-01); **xong 2026-12-09**: chung commit `YEUTHICH-04`
- [x] YEUTHICH-03 **Lời mở và khối Tạo món yêu thích chưa theo bản thiết kế ui-ux-pro-max** — L1, Codex làm, Claude duyệt, lane mở 2026-12-09 ở T-426 · [mô tả](backlog_mon_yeu_thich.md#yeuthich-03); **xong 2026-12-09**: chung commit `YEUTHICH-04`

Các dòng *Done* cũ hơn và mọi hồ sơ đã xong: [`work/backlog_archive.md`](backlog_archive.md).

[↑ đầu file](#top)

<a id="chi-tiet-can-lam"></a>
## Chi tiết — việc cần làm

<a id="t-613"></a>
### T-613 — Nút giỏ hình tròn

**Vì sao.** Chủ repo 2027-01-01, kèm ảnh nút của T-607: *"nếu như có sản phẩm thì để vòng trong với số tiền và số sản phẩm nhỏ ở trên là dc không cần hình giỏ xe. hãy dùng ui-ux-pro-max-skill đê thiết kế cho đẹp hơn"*.

**Acceptance** (viết 2027-01-01):
- F1 — Có món: nút tròn 56 × 56 px, số tiền ở giữa, số món là huy hiệu ở mép trên, không hình xe. Giỏ trống: cùng nút tròn, hình xe và số 0. Test `qr-xem-lai.test.tsx`.
- F2 — Tiền dài (*1.170k*, *26.500đ*) không tràn khỏi nút; *Gửi lại* đọc được. Đo và chụp bằng trình duyệt thật ở `/ban/[ma]` và `/dat-mon`, 390 và 320 px, sáng và tối.
- F3 — Chạm cả nút mở ngăn *Xem lại*, chạm giữ không bôi đen số, trình đọc màn hình vẫn nghe đủ; `./scripts/gate.sh --full` xanh.

<a id="t-607"></a>
### T-607 — Thanh giỏ chỉ có số

**Vì sao.** Chủ repo 2026-12-31, sau T-606: *"không cần chữ chỉ cần số là khách đã hiểu là sản phẩm trông. nếu có sản phẩm thì hãy hiên số sản phầm và số tiền dc. số tiền sẽ dc viết với K ví duj 20k"*.

**Acceptance** (viết 2026-12-31):
- F1 — Giỏ trống: chỉ biểu tượng giỏ và số 0. Có món: số món và tiền viết gọn, 60.000đ là *60k*; tiền lẻ dưới nghìn không bị làm tròn. Test `qr-xem-lai.test.tsx`.
- F2 — Chạm thanh vẫn mở ngăn *Xem lại*; trình đọc màn hình vẫn nghe đủ. Vùng chạm từ 44 px, đo bằng trình duyệt thật ở `/ban/[ma]` và `/dat-mon`, 390 và 320 px, sáng và tối.
- F3 — `./scripts/gate.sh --full` xanh.

<a id="t-603"></a>
### T-603 — Trạng thái đang tải cho mọi trang

**Lời chủ repo** 2026-12-31, kèm ảnh nút N ở `/ban/3`: *"bỏ but trên và tạo loading state cho tấc cả các page"*. Suy ra của Claude: *loading state* là khung xương theo hàng *Chỉ báo tải* ở `docs/product/4-fe/01-khung-fe.md` §6; khối phụ trong trang vẫn giữ dòng chữ *Đang đọc…* đang có.

**Acceptance.** A1: chạy dev không còn nút N. A2: mọi route có `loading.tsx` đỡ, `Suspense` và lúc chờ phiên cũng bày khung xương. A3: khối chính của các màn quản lý, quầy, theo dõi bàn, đặt món có khung xương lần đọc đầu. A4: 390 px không tràn ngang.

**Bằng chứng.** A1: `fe/next.config.ts`, ảnh chụp mười trang không còn nút. A2: `fe/src/components/shared/khung-tai.test.tsx`. A3, A4: chạy dev cổng 3100 qua proxy làm chậm API 3 giây, đo bằng Playwright mười trang, không trang nào tràn ngang; trang quầy chưa chụp sau đăng nhập.

[↑ đầu file](#top)

<a id="t-606"></a>
### T-606 — Giỏ bên phải, có số món

**Vì sao.** Chủ repo 2026-12-31, sau khi xem T-602: *"vị trí giỏ để bên phải có sô lương sản phẩm"*.

**Acceptance** (viết 2026-12-31):
- F1 — Giỏ trống hay có món đều sát mép phải vùng nội dung, rộng theo chữ, không cuộn ngang ở 390 và 320 px, ở `/ban/[ma]` và `/dat-mon` (dùng chung thanh từ T-604). Đo bằng trình duyệt thật.
- F2 — Biểu tượng giỏ có huy hiệu bằng số món đang hiện ở chữ bên cạnh; giỏ trống là 0. Test `qr-xem-lai.test.tsx`.
- F3 — Chạm cả thanh vẫn mở ngăn như T-602; `./scripts/gate.sh --full` xanh.

<a id="t-604"></a>
### T-604 — Thiết kế lại `/dat-mon` theo trang bàn

**Yêu cầu:** chủ repo 2026-12-31: thiết kế lại `/dat-mon`, dùng skill `ui-ux-pro-max`, tham khảo `/ban/3`. Không đổi hợp đồng, giá hay luật nhận đơn.

**Cách làm (chọn của Claude):** hai trang dùng chung một giao diện menu; nhánh web cũ trong `ThucDonKhach` và `PhieuKhach` gỡ hẳn. Ba bước *Chọn món → Xem lại → Nhận hàng*, hai bước sau ở cùng ngăn đáy.

**Acceptance (ghi trước khi sửa):**
- A1 — Đầu màn, hàng thông tin quán, dải ba bước, ô tìm và danh mục dính, ba dạng xem, thanh giỏ dính giống `/ban/[ma]`; không có nút Wifi, *Bàn đã gọi*, *Theo dõi món*. Nút tim vẫn có.
- A2 — Ngăn *Xem lại* sửa được số lượng, xoá món, nhắc canh; *Tiếp tục* sang *Nhận hàng*; *Quay lại* giữ nguyên chữ đã điền.
- A3 — Thiếu thông tin thì *Đặt đơn* tắt và có câu nói rõ còn thiếu ô nào.
- A4 — Thân `POST /online-orders`, dấu gửi lại, lời từ chối, chuyển sang `/khach/don`, sổ địa chỉ không đổi; mất phản hồi thì khoá form tới khi *Gửi lại*.
- A5 — Ở 390 px sáng và tối: không cuộn ngang, điều khiển chính cao từ 44 px, thanh giỏ không bị thanh tab che. `/ban/3` không đổi.

**Bằng chứng** (Claude, 2026-12-31, nền có T-595 và T-602; chưa có người khác duyệt):
- A1, A2, A3 — `fe/src/app/dat-mon/dat-mon.test.tsx`, khối *khung chung với trang bàn (T-604)*; câu *Còn thiếu* và ngưỡng số điện thoại của T-595 ở `di-thu.test.tsx`.
- A4 — `dat-mon.test.tsx`, `dkl03.test.tsx`, `tkk05.test.tsx`, `t265.test.tsx`: kỳ vọng về thân gửi và dấu giữ nguyên, chỉ đổi đường bấm qua ngăn.
- A5 — trình duyệt thật 390 px, sáng và tối, lệnh gửi đơn bị chặn: `scrollWidth` 390 ở mọi bước, trang cao 2.593 px (trước 6.751), nút và ô trong ngăn cao từ 44 px. `/ban/3` so với bản trước: vị trí 68 phần tử trên thẻ trùng nhau ở cả ba dạng xem. Ảnh ở `../lean_wt/_claude_logs/T-604/`.
- Bỏ theo giao diện cũ: chọn nhân ngay trên thẻ ảnh to, bảng tóm tắt, ô gõ tay số lượng. Thay bằng ngăn *Chi tiết* và nút − / +.

<a id="t-602"></a>
### T-602 — Thanh giỏ gọn, chạm cả thanh để xem chi tiết

**Vì sao.** Chủ repo 2026-12-31, kèm ảnh thanh *Giỏ đang trống*: *"thiết kế lại compoent trên cho gọn nêu cần khách có thể ấn vào xem chi tiết. dung ui-ux-pro-max-skill"*. Thanh cao 60 px chiếm hết bề ngang cả khi trống, chỉ nút *Xem lại* bấm được và khi trống thì tắt.

**Không đụng.** `/dat-mon`, phép tính giá, luồng gửi, chữ trên nút.

**Acceptance** (viết 2026-12-31):
- F1 — Giỏ trống: viên cao 44 px, không chiếm hết bề ngang; chạm mở ngăn *Xem lại* nói giỏ trống, không nhắc canh, không gửi được. Test `qr-xem-lai.test.tsx` ca T-602.
- F2 — Có món: cao 52 px ở 390 và 320 px, chạm chỗ nào trên thanh cũng mở ngăn. Đo bằng trình duyệt thật.
- F3 — Trình đọc màn hình chỉ gặp một nút, vẫn tên *Xem lại* / *Gửi lại* / *Đang gửi…*; Enter ở ô tìm khi giỏ trống không bật ngăn.
- F4 — Sáng, tối đều đọc được; `./scripts/gate.sh --full` xanh.
<a id="t-609"></a>
### T-609 — Mỗi kịch bản một thư mục, một lệnh đi hết các bước

**Vì sao.** Chủ repo 2026-12-31, nói về `docs/product/test-senerio`: *"với mỗi senerio hãy tạo 1 folder và các câu lệnh để thực hiện các bước trong senerio"*.

**Cách hiểu** (Claude suy ra): *senerio* là từng kịch bản có mã, tức bốn mươi thư mục; *thực hiện các bước* là máy tự bấm trên trình duyệt thật và so với cột *Phải thấy gì*, không phải gọi thẳng cửa API.

**Không đụng.** `fe/`, `be/`, database làm việc. Ba luồng của `./scripts/e2e.sh` giữ nguyên cách chạy và phép kiểm.

**Acceptance** (viết 2026-12-31, trước khi viết code):
- C1 — `docs/product/test-senerio/test-command/<MÃ>/` có đủ cho bốn mươi mã trong phiếu kiểm; `chay.sh` ở mỗi thư mục đi các bước của kịch bản ấy theo đúng số bước trong bảng, in từng bước đạt hay hỏng, hỏng thì thoát khác 0.
- C2 — Mỗi lượt chạy trên máy sạch riêng và mỗi kịch bản bắt đầu từ dữ liệu mới, nên chạy lẻ, chạy lại hay đổi thứ tự đều cho cùng kết quả; không lệnh nào đụng database làm việc.
- C3 — Xem được trình duyệt đang bấm, và dừng được ở một bước để tự bấm tiếp.
- C4 — Cả bốn mươi kịch bản đã chạy thật. Bước nào máy không tự làm được, hoặc màn nay khác bảng, thì nói rõ; bảng cũ vì quán đã đổi cách làm thì sửa bảng, còn màn sai thì thành finding hoặc việc mới, không nới phép kiểm.
- C5 — `./scripts/e2e.sh` vẫn xanh ba luồng, `./scripts/e2e.test.sh` và `./scripts/gate.sh` xanh.

**Bằng chứng** (Claude, 2027-01-01, trên `22858467`; nhật ký `../lean_wt/_claude_logs/T-609/`):
- C1 — bốn mươi thư mục, số bước trong `buoc.mjs` khớp số dòng của bảng ở cả bốn mươi mã. Bước hỏng thì thoát 1: đã thấy ở QUAY-7, CHU-1, CHU-7 lúc còn sai.
- C2 — mỗi kịch bản chép một database mới từ bản gốc rồi bật lại backend trên bản chép. Lệnh đi vào project `banhcuon_e2e_…` riêng, `scripts/e2e.test.sh` giữ điều này và giữ việc dọn.
- C3 — `KTQ-5/chay.sh --den 2` mở trình duyệt, dừng sau bước 2, cửa sổ còn đó tới khi đóng.
- C4 — chạy hết bốn mươi trên bản gộp: 40 đạt, 0 hỏng, 0 bỏ qua. Lượt trước đó có ba cái hỏng: CHU-1 và CHU-7 vì viết theo buổi chiều mà chạy buổi sáng, QUAY-7 vì gặp lỗi `T-615`; đã sửa kịch bản, QUAY-7 nay chờ trang đọc xong rồi mới tắt máy chủ, còn lỗi thì `T-615` giữ. CHU-1, CHU-5, CHU-7, CHU-10 còn chạy với giờ đọc giả 8:30 và 14:00. KOL-9 và bước 7 của CHU-13 đã chạy thật ngoài giờ bán; nhánh *bỏ qua* trong khung 6 giờ tới 11 giờ thử với giờ giả, thoát mã 3. Bảng sửa theo máy: KTQ-1, KTQ-10, KOL-1, KOL-2, KOL-5, CHU-1, CHU-11, CHU-13 và README §5, §6.
- C5 — `./scripts/e2e.sh`: ba luồng xanh; `./scripts/e2e.test.sh`: PASS, thêm ca gọi kèm file; `./scripts/gate.sh --full`: PASS.
- Lỗi màn thấy được, không sửa ở đây: `T-615`, `T-614`, và `T-598` đã có lời giải cho câu *chưa ai thử*.

<a id="t-608"></a>
### T-608 — Sửa ba luồng trình duyệt cho khớp màn hiện nay

**Vì sao.** Chủ repo 2026-12-31: *"sửa e2e.sh đang đỏ ở bước đăng nhập đi"*. T-565 đổi `/dang-nhap` thành trang của khách, còn kịch bản vẫn đăng nhập nhân viên ở đó. Sau bước ấy còn ba chỗ cũ: việc của bàn đã dời vào thẻ bàn
(VDB-08), đặt đơn web thành ngăn hai bước (T-604), Tổng kết đổi tên khối. T-607 vào giữa chừng làm nút giỏ hết kích thước riêng, nên kịch bản chạm cả thanh như khách.

**Acceptance** (viết 2026-12-31):
- C1 — `./scripts/e2e.sh` chạy trọn ba luồng, ra `e2e: PASS`, không để lại container.
- C2 — Không nới phép kiểm: tiền từng bước, món còn thiếu, két và Tổng kết vẫn so với giá đọc từ database.
- C3 — Chỉ sửa `e2e/`, không đổi `fe/`, `be/`.

**Bằng chứng.** C1: `e2e: PASS — ba luồng xanh (74 giây)`, 18 bước, chạy trên bản đã có T-607, không còn container `banhcuon_e2e_*`. C2: 21.000đ, 34.000đ, 17.000đ, két 55.000đ, Tổng kết 72.000đ, bằng số của T-540. Bước giao xong thu tiền nay bấm trên
màn Vận hành thay cho gọi thẳng cửa API, vì màn ấy đã có nút (VDB-05). Khai, đếm và ký két vẫn gọi API: chưa có màn.

<a id="t-605"></a>
### T-605 — Lệnh chạy lại các bài kiểm

**Vì sao.** Chủ repo 2026-12-31: *"hãy viết các câu lệnh dùng ở các bài test trên viết toàn bộ để lần sau tôi chạy lại kiểm tra docs/product/test-senerio/test-command"*.

**Acceptance** (viết 2026-12-31):
- C1 — `docs/product/test-senerio/test-command/README.md` có đủ lệnh bấm thử, kiểm lại mười một lỗi, kiểm cả hệ thống, dọn dẹp; dán vào zsh chạy được.
- C2 — Lệnh ở mục 2, mục 3 đã chạy thật; lệnh nào chưa chạy lại hoặc đang đỏ thì file nói rõ.
- C3 — Không lệnh nào ngoài mục *Dọn dẹp* đụng tới database làm việc hay xoá dữ liệu.

**Bằng chứng.** C2: `test-may-chu.sh` ba gói xanh, 28 giây; `ban-bo-quen.sh 13` thử bằng trình duyệt, thẻ bàn hiện *Mở từ 30/12, chưa đóng*; bàn trống và project `banhcuon` đều bị từ chối. `make dev` trên project `dithu` lên đủ, thử ở cổng 3295, 8295
để không đụng máy chủ repo đang chạy. `scripts/e2e.sh` đỏ ở bước đăng nhập, ghi trong file. C3: hai script đặt project và cổng riêng.

<a id="t-596"></a>
### T-596 — Báo cáo đi thử và năm việc mới

**Vì sao.** Chủ repo 2026-12-30: *"ghi hết vào sổ việc. docs/product/test-senerio hãy làm file báo cáo ở trong đây nữa"*.

**Acceptance** (viết 2026-12-30, trước khi viết):
- B1 — `docs/product/test-senerio/bao-cao-2026-12-30.md` nói chỗ đã sai, chỗ còn thiếu, chỗ nên đổi thiết kế; người không biết code đọc được.
- B2 — Bốn chỗ thiếu và ba đề xuất thiết kế đều có việc trong sổ, đã đối chiếu code; điều quán chưa nói thì thành câu hỏi, không tự đặt luật.
- B3 — `./scripts/gate.sh` xanh.

**Bằng chứng.** B1: file ấy. B2: `T-597` tới `T-601`, `U-180`; đề xuất *thẻ đơn web* gộp vào `T-597`, *chỗ đếm két* vào `T-599`. B3: ở lời commit.

<a id="t-597"></a>
### T-597 — Đơn web và đơn gọi điện làm trọn trên trang Vận hành

**Vì sao.** Đi thử 2026-12-30 (`docs/product/test-senerio/bao-cao-2026-12-30.md` §2, §3): bếp làm xong một đơn web phải ghi ở `/quay/san-xuat`, địa chỉ và ghi chú chỉ xem được ở `/quay`, đơn gọi điện nhập ở
`/quay/dien-thoai`. Việc của một bàn đã gom về thẻ bàn (VDB-08, ADR-188 điểm 2); đơn không bàn thì chưa.

**Đọc.** `docs/product/4-fe/01-khung-fe.md` §2 dòng `/chu-quan/van-hanh`, `/quay`, `/quay/san-xuat`, `/quay/dien-thoai`; `docs/product/3-be/02-vai-va-quyen.md` cho từng cửa ghi; `master_plan/shop-facts.md` §5, §6;
`fe/src/app/chu-quan/_components/trao-don.tsx`, `don-gap.tsx`, `viec-tiep-theo.tsx`, `fe/src/app/quay/san-xuat/`. Làm sau `T-595` vì cùng file; `VDB-13` cũng sửa thẻ đơn web, hỏi ai đang giữ trước khi bắt đầu.

**Không đụng.** Ba trang `/quay` đang có vẫn dùng được. Không cửa ghi mới nếu cửa cũ đủ.

**Acceptance** (viết 2026-12-30):
- A1 — Thẻ đơn không bàn hiện địa chỉ giao, số điện thoại, ghi chú của khách và giờ hẹn; ô nào trống thì không hiện.
- A2 — Báo bếp làm xong phần của một đơn không bàn ngay ở thẻ ấy, chỉ tính vào đúng đơn ấy. Có test cho ca bàn khác chờ cùng món.
- A3 — Từ trang Vận hành mở được chỗ nhập đơn gọi điện, dùng lại bộ soạn đơn đang có, ghi xong thì thấy đơn.
- A4 — Một đơn web giao tận nơi đi từ chờ duyệt tới thu tiền mà không rời `/chu-quan/van-hanh`: chạy thật ở 390 px, có ảnh sáng và tối.
- A5 — Người không viết đã duyệt diff (L2).

<a id="t-598"></a>
### T-598 — Khách bỏ về khi chưa món nào ra

**Vì sao.** Đi thử 2026-12-30, trước `VDB-12`: đơn đã duyệt mà chưa món nào ra thì không đóng được bàn. ADR-191 điểm 7 (`VDB-12`) cho đơn bớt hết suất sang *đã huỷ*, nên có thể đã gỡ được.

**Đã thử 2027-01-01** (`T-609`, code có `VDB-12`): chưa gỡ. Bỏ hết suất xong, thẻ bàn ghi *Đã mở bàn, chưa có món đã duyệt.* và chỉ còn nút **Gọi hộ**, bàn không về trống. Máy khách thì ghi *Quầy không nhận lượt gọi của bàn*, sai với chuyện vừa xảy ra vì quầy đã duyệt rồi mới bỏ. Lệnh thấy lại: `docs/product/test-senerio/test-command/KTQ-10/chay.sh --den 5`; sửa xong thì bước 5 ấy đỏ, phải viết lại.

**Làm.** Đi thử trước trên code đã có `VDB-12`: duyệt một lượt, bớt hết các suất, rồi tìm cách đưa bàn về trống. Đi được thì chỉ thêm test, kịch bản và câu chỉ đường ở thẻ bàn. Không đi được thì tìm chỗ chặn, viết lại Acceptance rồi mới sửa.

**Đọc.** ADR-191, ADR-125, ADR-188 ở `docs/decisions.md`; `master_plan/shop-facts.md` §6; `fe/src/app/chu-quan/_components/bot-mon.tsx`, `buoc-ban.ts`; `be/internal/phien/`.

**Không đụng.** Luật *chỉ thu phần đã ra*. Khoản quán mất vì bàn bỏ quên là `VDB-21`, chờ `U-170`.

**Acceptance** (viết 2026-12-30):
- A1 — Bàn đã duyệt mà chưa món nào ra đưa được về trống trên `/chu-quan/van-hanh`, không sinh hoá đơn hay khoản thu nào. Test với PostgreSQL thật.
- A2 — Món bếp đã làm dở vẫn theo ADR-191 điểm 3, 4, không mất vết.
- A3 — Người đứng quầy thấy phải bấm gì, không cần được chỉ. Có kịch bản mới trong `docs/product/test-senerio/03-dung-quay.md`.
- A4 — Người không viết đã duyệt diff (L2).

<a id="t-599"></a>
### T-599 — Đếm két và đối soát ngày trên trang Tổng kết

**Vì sao.** Đi thử 2026-12-30: trang Hôm nay có bước *Đếm két và đối soát ngày*, dẫn sang `/chu-quan/tong-ket`, ở đó không có nút. Backend đã có cửa (`/cash-counts`, `/sale-days/{sale_date}/cash-count`, `…/uncounted-closing`, `…/reconciliation`,
`…/cash-reconciliation`); soát `fe/src` cùng ngày thì chưa màn nào gọi cửa nào trong số ấy.

**Đọc.** Luật đã có, không hỏi lại: `master_plan/shop-facts.md`, các câu trả lời đóng `U-159`, `U-160` (người đứng quầy hoặc chủ quán đếm, chỉ chủ quán bấm đối soát xong, ngày cũ quên đếm thì đóng với ghi chú *không đếm két*) và §8 về sửa số đếm nhầm;
ADR-187; ma trận ở `docs/product/3-be/02-vai-va-quyen.md`; năm cửa trên ở `docs/product/3-be/openapi.yaml`.

**Acceptance** (viết 2026-12-30):
- A1 — Từ bước ở trang Hôm nay tới đúng chỗ đếm két của ngày ấy. Chủ quán ghi số đếm, thấy số máy tính, phần lệch, rồi đối soát xong; mọi số tiền là số backend trả.
- A2 — Ngày cũ chưa đối soát hiện thành danh sách; ngày quên đếm đóng được với ghi chú.
- A3 — Người đứng quầy có chỗ đếm két ở khung của mình mà không cần vào Tổng kết, nếu ma trận cho; không thấy nút đối soát xong.
- A4 — Bấm hai lần chỉ một lời gọi; mất phản hồi thì nói chưa rõ kết quả. Sửa số đã đối soát đúng người, có vết.
- A5 — Chạy thật ở 390 px sáng và tối; người không viết đã duyệt diff (L2).

<a id="t-600"></a>
### T-600 — Khách online chấm sao và báo món hỏng

**Vì sao.** Đi thử 2026-12-30: chấm sao chỉ dành cho phiên bàn (`POST /table-session-ratings`), khách online gặp món hỏng chỉ có cách gọi hotline.

**Chờ `U-180`** (`docs/product/99-unknowns.md`): khách online được làm gì, tới bao lâu, ai xử lý. Chưa có lời chủ quán thì chưa làm. Có lời rồi thì ghi vào `master_plan/shop-facts.md` và viết Acceptance trước khi sửa code.

**Đọc khi làm.** ADR-173 (chấm sao tại bàn), `fe/src/app/khach/don/`, `be/internal/nhanxet/`.

<a id="t-610"></a>
### T-610 — Menu đọc nhanh dù nhiều món

**Vì sao.** Đo ở SMN-19 với 39 món, 25 combo: `GET /menu` mất 0,8–1,4 giây khi đứng một mình, 2,8 giây khi mười khách mở cùng lúc; lúc máy tải nặng có lượt quá hạn 5 giây và trả 500. `docMenu` (`be/internal/gia/service.go`)
hỏi database một câu cho **mỗi** tổ hợp lựa chọn, câu ấy còn đọc cả sổ sửa. Quán sáu món thì chưa thấy.

**Đọc.** ADR-190, `docs/product/3-be/03-ham-gia.md`, F-099, `be/internal/gia/`. **Giữ nguyên:** một hàm giá duy nhất (I-009, I-010, I-013), thân trả lời của hợp đồng, cả lượt đọc theo một bản dữ liệu.

**Acceptance** (viết 2026-12-31):
- A1 — Với 40 món, 6 danh mục, 25 combo: một lượt dưới 200 ms, mười lượt cùng lúc không lượt nào quá một giây; ghi lệnh đo và số trước, sau.
- A2 — Thân trả lời giống hệt bản cũ trên dữ liệu ấy và trên menu thật; giá vẫn do hàm giá tính, không có bản luật thứ hai.
- A3 — Số câu hỏi database không tăng theo số tổ hợp; có test đếm câu.

**Kết quả** (2027-01-01, Claude Code · Opus, worktree `../lean_wt/T-610`, nhánh `T-610`). `docMenu` đọc cả menu bằng năm câu rồi đưa mọi tổ hợp qua `tinhMon`, hàm mà tính thử và cửa ghi đơn cũng dùng. `doc_mon.sql` nhận nhiều món, tính mỗi bảng tại mốc một lần.
- A1 — 40 món, mỗi món 30 giá, 6 danh mục, 25 combo, máy đang tải nặng (load khoảng 28–36). Trước: 14,6–39,8 giây một lượt, tức luôn quá hạn 5 giây. Sau, ba lần đo 50 vòng: một lượt trung bình 27–50 ms, chậm nhất 115 ms; mười lượt cùng lúc chậm nhất 241 ms. Menu giả này nhiều tổ hợp hơn menu đo ở SMN-19, nên số *trước* lớn hơn 0,8–1,4 giây. Lệnh đo: đầu `BenchmarkMenu40Mon25Combo`.
- A2 — so từng byte `GET /menu` và món chưa bán giữa code cũ và mới: menu máy dev 6 món 7 combo; thêm 40 món 25 combo có lựa chọn ẩn, thành phần và nhóm đã rút, món ngừng; thêm 6 món 5 combo chưa bán. Giống hết. Câu đọc món cũ và mới cũng giống nhau ở mọi mốc quanh từng lần sửa.
- A3 — `TestI013_MenuNhieuMonVanDocBangSoCauCoDinh`; chạy với code cũ thì đỏ: 93 câu thành 1.089.
- Đường tính một món của tính thử và cửa ghi đơn không chậm đi: 1,0 còn 0,9 ms trên menu máy dev, 5,5 còn 3,5 ms trên menu 120 món (`pgbench`).
- Duyệt (2027-01-02, subagent `duyet`, không viết diff này): không lỗi chặn. So lại độc lập 21 vòng sửa menu ngẫu nhiên và 3.150 lượt `gia.Tinh`, không lượt thành công nào khác. Đo lại: một lượt chậm nhất 60 ms, mười lượt cùng lúc 182 ms; có một lần máy tải 35–48 thì một lượt lên 280 ms. Thân *lỗi* của `GET /menu` nay nêu `menu_item_id` thay vì `lines[0].menu_item_id`. Lỗi có từ trước, chưa sửa: `F-100`.

<a id="t-611"></a>
### T-611 — Bếp thấy trứng nhân gì

**Vì sao.** Bàn gọi *Bánh trứng chín* nhân chay và nhân mộc nhĩ thì ngăn *Bắt đầu phục vụ* và *Đem ra* ghi hai dòng cùng tên *Trứng chín*, chỉ khác chữ *nhiều*. Người bưng không biết cái nào của ai. Món mới đã sửa ở SMN-19;
trứng còn lại vì nhãn ấy dùng ở nhiều màn (`tenThu`, `cotVanHanh` trong `cot-van-hanh.ts`). Cũng ở SMN-19: món mới không vào số *còn N cái*, xem U-181.

**Acceptance** (viết 2026-12-31):
- A1 — Hai cái trứng khác nhân ra hai tên khác nhau ở *Bắt đầu phục vụ*, *Đem ra*; sáu ô số ở đầu trang Vận hành không đổi số nào.
- A2 — Rà mọi chỗ gọi `cotVanHanh`, `tenThu` ở trang chủ quán và trang khách, ghi vào entry chỗ nào đổi chữ, chỗ nào giữ.
- A3 — (sau U-181) Món mới được đếm hay không theo lời chủ quán, một phép đếm cho mọi màn. Test và ảnh 390 px sáng, tối.

<a id="t-612"></a>
### T-612 — Số suất mỗi ngày không tính ngày món nghỉ

**Vì sao.** F-098, đã dựng lại ở SMN-19. `be/internal/tongket/sql/mon_moc.sql` chỉ đọc mốc ngừng, ẩn hiện tại. Bán lại hay hiện lại là mốc ấy mất, khoảng nghỉ thành ngày có bán, nên món trông như bán kém đi.

**Acceptance** (viết 2026-12-31):
- A1 — Món ngừng mười ngày rồi bán lại: mẫu số bỏ đúng những ngày ấy. Combo ẩn rồi hiện lại, và combo nghỉ theo món, cũng vậy. Test đỏ trước khi sửa.
- A2 — Ngừng rồi bán lại trong một ngày thì ngày ấy vẫn tính; nhiều lần nghỉ thì trừ đủ từng khoảng.
- A3 — Món chưa nghỉ lần nào thì mọi số giữ nguyên. F-098 chuyển sang Fixed.

<a id="t-615"></a>
### T-615 — Mất kết nối thì cả trang của quán biến mất

**Vì sao.** Thấy khi chạy QUAY-7 ngày 2027-01-01. Đo trên bản build production: tắt máy chủ, trang Vận hành vẫn còn và ghi *Đang nối lại…*; rồi báo cho trang biết người dùng vừa quay lại cửa sổ (`visibilitychange`, như iPad mở khoá hay chuyển thẻ) thì cả trang mất, chỉ còn *Không nối được máy chủ — chưa rõ yêu cầu đã tới chưa*. Máy chủ sống lại 20 giây trang vẫn trống; quay lại cửa sổ lần nữa hoặc tải lại mới về. Lúc trống thì quầy không thấy bàn nào, và trang không còn báo là quán đang nhìn đơn.

**Nguyên nhân** (đọc mã). `usePhien` ở `fe/src/lib/auth/session.ts` trả lời hỏng như một kết quả bình thường, nên một lần đọc lại hỏng đè mất phiên đang tốt. `KhungTheoVai` ở `fe/src/components/tai-khoan/khung-theo-vai.tsx` thấy phiên hỏng thì thay cả trang bằng câu báo. Sau mỗi lần ghi, trang cũng đọc lại mọi thứ kể cả phiên, nên mạng rớt đúng lúc ấy cũng bị.

**Đọc.** Hai file trên; `fe/src/lib/api/client.ts` (`no_response` khác `rejected`); skill `fe-nhat-quan`; ADR-102.

**Không đụng.** Phiên hết hạn hay bị khoá thật (`unauthenticated`, bị từ chối) thì vẫn phải rời trang như hôm nay.

**Acceptance** (viết 2027-01-01):
- A1 — Đang mở trang của quán mà đọc lại phiên không tới được máy chủ thì trang giữ nguyên, dòng báo kết nối vẫn do *Đang nối lại…* nói. Có test cho `/chu-quan/van-hanh` và `/quay`.
- A2 — Máy chủ sống lại thì trang tự về *Đang nhận tín hiệu*, không phải bấm gì.
- A3 — Phiên hết hạn hay bị khoá vẫn đưa về trang đăng nhập; mở trang lần đầu mà không nối được thì vẫn báo như hôm nay. Có test.
- A4 — QUAY-7 thêm bước *quay lại cửa sổ lúc đang mất kết nối*, ở cả bảng lẫn `buoc.mjs`, và bỏ câu ghi chú về lỗi này.
- A5 — Người không viết đã duyệt diff (L2).

**Cách làm** (Claude, 2027-01-01). `usePhien` ném lỗi khi máy chủ chưa nói gì về phiên (không tới được, 5xx, trả lời lạ hình), nên phiên đọc được lần trước còn nguyên, như `usePhienKhach` bên khách. 401 vẫn là chưa đăng nhập, lời từ chối 4xx vẫn thay trang. Acceptance chỉ nói *không tới được máy chủ*; thêm 5xx vì máy chủ đang tắt có lúc trả 500 cho lời gọi dở. Nút ghi ở Vận hành và ô chat thôi ẩn khi đọc lại phiên hỏng: bấm lúc ấy thì cửa tự nói chưa rõ kết quả.

**Bằng chứng** (nhật ký `../lean_wt/_claude_logs/T-615/`):
- A1, A2 — `mat-ket-noi.test.tsx` dựng hai trang thật trong khung thật, cắt máy chủ, báo quay lại cửa sổ: bảy ca đỏ trước khi sửa, xanh sau; trả ngược từng dòng sửa thì có ca đỏ. Máy chủ sống lại thì phiên được đọc lại, có đếm số lần. Trình duyệt thật: QUAY-7 đủ bốn bước, bật lại máy chủ thì tự về sau 1,5 giây.
- A3 — cùng file: 401, mất kết nối rồi mới 401, 403, và mở lần đầu khi không tới được máy chủ. Phiên hết hạn đúng lúc mất kết nối: người duyệt thấy trang đứng mãi ở *Đang nối lại…* (có từ trước T-615); nay luồng tín hiệu bị trả 401 thì đọc lại phiên, hai ca test cho hai trang.
- A4 — QUAY-7 có bước 3, bỏ câu ghi chú lỗi và bỏ hai giây chờ trước khi tắt máy chủ.
- A5 — `duyet` (Claude, phiên khác) duyệt hai vòng 2027-01-01: vòng một không lỗi nặng, ba điểm nhẹ đã sửa; vòng hai nhập được. Còn biết: máy dev bật vào thẳng (`NEXT_PUBLIC_DEV_VAO_THANG=1`) đã tự đăng nhập một lần mà phiên mất (dựng lại database) thì đứng ở *Đang mở…* tới khi tải lại; chốt ấy có từ trước, bản production không có. Chưa thử trên iPad thật.

<a id="t-614"></a>
### T-614 — `/dat-mon` báo lỗi React #418 mỗi lần mở

**Vì sao.** Thấy khi chạy CHU-13 ngày 2027-01-01, bản build production ở `252d0d07~1`: lần nào mở hay tải lại `/dat-mon` trình duyệt cũng báo *Minified React error #418*, nghĩa là HTML máy chủ gửi khác HTML trình duyệt dựng, nên React bỏ bản máy chủ và dựng lại. Khách vẫn đặt được món. `/ban/8`, `/khach/don`, `/gioi-thieu` không bị.

**Nguyên nhân** (đã đo). `DatMonKhach` bày khung chờ khi `phien.isPending`. Từ khi có `fe/src/app/dat-mon/loading.tsx` (`T-603`), phần trang được ráp sau, lúc ấy lời đọc phiên đã về nên trình duyệt dựng luôn phiếu món trong khi HTML máy chủ là khung chờ. Làm chậm `GET /customer-sessions/current` 1,5 giây thì ba lần mở không lần nào lỗi; để thường thì cả ba lần đều lỗi.

**Đọc.** `fe/src/app/dat-mon/dat-mon-khach.tsx`, `loading.tsx`; `fe/src/lib/khach/session.ts`; skill `fe-nhat-quan`.

**Acceptance** (viết 2027-01-01):
- A1 — Mở và tải lại `/dat-mon` mười lần trên bản build production, không lần nào có lỗi #418, cả khi chưa đăng nhập lẫn khi đã đăng nhập.
- A2 — Địa chỉ mặc định vẫn điền sẵn cho khách đã đăng nhập (`tkk05.test.tsx`), và nháp khách đang gõ không bị ghi đè.
- A3 — Rà các trang khác vừa thêm `loading.tsx` ở `T-603` mà có khung chờ kiểu này, kể cả trang của quán.

<a id="t-601"></a>
### T-601 — Quản lý hôm nay báo gọn và đúng

**Vì sao.** Đi thử 2026-12-30, hình `docs/product/test-senerio/hinh/chu-1.webp`. Ba chỗ:
1. Khối *Nguyên liệu* nói hai lần cùng ba tên rồi *và 26 thứ khác*: một dòng là thứ phải mua, một dòng là *Nên kiểm tra* (`sau-khoi.tsx`).
2. Thứ chưa nhập lần nào vẫn đỏ và ghi *hết theo sổ* (`nguyen-lieu-ngay.tsx`), còn trang Khoản chi ghi *Chưa nhập* (`khoan-chi.tsx`).
3. Cuối buổi có ba con số: *2/7 việc xong*, *2/4 bước*, *còn 5 việc*. ADR-184 cố ý không đếm hai bước cuối, có câu nói ở cuối danh sách, nhưng đầu khối không cho thấy.

**Đọc.** ADR-184, ADR-152; `docs/product/4-fe/01-khung-fe.md` §2 dòng `/chu-quan/hom-nay`; hai lược đồ kho ở `docs/product/3-be/openapi.yaml` (`check_reminder` đang cố ý gồm cả thứ chưa nhập). Đổi điều ADR-184 đã chốt thì ghi phần *Sửa đổi* vào ADR ấy.

**Acceptance** (viết 2026-12-30):
- A1 — Hai danh sách trùng nhau thì đầu khối chỉ nói một lần; khác nhau thì vẫn đủ hai câu, không giấu thứ nào.
- A2 — Thứ chưa nhập lần nào ghi *Chưa nhập*, không đỏ, đếm riêng với thứ hết thật; thứ hết thật vẫn đỏ. Hai trang dùng cùng một phép xét.
- A3 — Dải năm số, đầu khối và danh sách cuối buổi cho người đọc cùng một con số còn lại, và thấy bước nào máy không đếm được.
- A4 — Test cho ba điểm trên; ảnh 390 px sáng và tối trên dữ liệu có cả ba loại nguyên liệu.

<a id="t-595"></a>
### T-595 — Sửa mười một lỗi đã thấy khi đi thử

**Vì sao.** Chủ repo 2026-12-30: *"sửa 11 lỗi ở mục 6 đi"*, tức mục 6 của `docs/product/test-senerio/README.md`. L2 vì ba lỗi là con số tiền hiện sai.

**Không đụng.** Số tiền ghi vào sổ, cách tính giá, lược đồ. FE không cộng trừ tiền (`docs/product/4-fe/01-khung-fe.md` §6).

**Acceptance** (viết 2026-12-30, trước khi sửa):
- G1 — KTQ-7: chấm sao thì sao từ một tới số ấy sáng lên.
- G2 — CHU-5: có giảm giá hay ghi nợ thì câu báo nói đúng tiền đã nhận, tiền nợ, tiền giảm; không gọi số trước giảm là *đã thu*.
- G3 — KOL-1, KOL-3: `line_total_vnd` của dòng combo ở đơn đã ghi gồm tiền các suất, đúng câu `PriceLine` của hợp đồng, ở mọi cửa trả dòng đơn; tổng đơn không đổi; cộng các dòng gốc ra đúng tổng.
- G4 — QUAY-6: đơn web chờ duyệt ghi giờ khách hẹn, khác ngày thì kèm ngày.
- G5, G6 — QUAY-5, QUAY-1: quên tên người nợ, quên nhận ca thì có câu tiếng Việt nói phải làm gì, không lộ mã.
- G7 — QUAY-4: món đã duyệt mà chưa ra hết thì máy khách nói cả số tiền nếu tính lúc này, bằng số quầy thu.
- G8 — CHU-2: món hết bán còn trong giỏ thì câu báo gọi tên món.
- G9 — KOL-6: nút *Đặt đơn* mờ thì ngay dưới nút nói còn thiếu ô nào; số điện thoại không gọi được thì chưa đặt được.
- G10 — KOL-9: `/dat-mon` nói quán chưa nhận đơn ngay khi mở trang.
- G11 — CHU-11: trang khách để combo dưới món lẻ, đúng lời chủ quán (`master_plan/shop-facts.md`, T-242 và T-590) và đúng câu ở ngăn *Xếp thứ tự menu*.
- G12 — mỗi lỗi có test đỏ trước khi sửa; mục 6 và các kịch bản không còn nói lỗi đã sửa; `./scripts/gate.sh` xanh; người khác duyệt diff.

**Bàn giao** (Claude, 2026-12-30). Worktree `loi-thu`, gốc `d19547e5`; nhập sau VDB-12 và SMN-13 tới SMN-18.
- Test: `fe/src/app/ban/di-thu.test.tsx`, `fe/src/app/dat-mon/di-thu.test.tsx`, `trao-don.test.tsx`, `thu-tien.test.tsx`, `van-hanh.test.tsx`, `TestI034_HangChoTienDongCombo`, `service_board_test.go`.
- Duyệt lần 1 (`duyet`): ba điểm, đã sửa kèm test đỏ khi bỏ chỗ sửa — *Gửi lại* sau khi menu đổi gọi nhầm tên món; đơn không bàn chưa nói số đã nhận khi có nợ hay giảm; xoá trắng số lượng thì nút mờ không nói lý do.
- Duyệt lần 2 (`duyet`): ba điểm đạt; nêu thêm ca lựa chọn trong giỏ vừa bị ẩn thì nút mờ không nói lý do, đã sửa kèm test.
- Duyệt lần 3 (`duyet`), sau khi đặt lên VDB-12 và SMN-18: không còn lỗi.
- Chưa thấy trên màn thật, chỉ có test: câu báo có giảm giá, thông báo quán đóng ở `/dat-mon`, câu cho lựa chọn vừa bị ẩn. Hình trong kịch bản chụp trước khi sửa.
- Ngưỡng *số điện thoại từ 9 chữ số*: chủ repo đồng ý 2026-12-30.
- Rebase lên VDB-12: phép cộng suất combo ở `bang_van_hanh.sql` đọc `order_line_remaining` (ADR-191), nếu không thì bảng quán tính cả suất đã bớt; `TestI009_BangVanHanhLinesComboBaPhanVaMonLe` thêm ca bớt một combo.

<a id="t-594"></a>
### T-594 — Kịch bản bấm thử theo bốn vai, có hình

**Vì sao.** Chủ repo 2026-12-30: *"hãy viết các senerio để testing"*, nguyên văn đủ: đóng vai *"người mua hang quet mã qr, 1 ngoười , 1 nhóm người , ăn tại quán gọi thêm đặt hàng online"*, *"người mua online nhan hàngm, huỷ hàng phàn nàn
về nhà hàng"*, *"nhân viên , quầy . quản lý cả nhà hàng chỉ dung http://localhost:3000/chu-quan/ các page trong này"*, và *"tạo file .md với hình minh hoạ dễ hiểu"* trong `docs/product/test-senerio/`. Chỉ viết tài liệu, không đổi `fe/`, `be/`, `db/`.

**Đọc.** `docs/command/make.md`, `docs/command/tai-khoan-dev.md`, `master_plan/shop-facts.md` §1, §4.3, §5, §6, `docs/product/0-ba/ban-hang/06-ngoai-le.md`, các trang ở `fe/src/app/chu-quan/`, `fe/src/app/ban/`, `fe/src/app/khach/`.

**Không đụng.** Code, và mọi owner nghiệp vụ. Thư mục mới không sở hữu dữ kiện nào: luật và giá đọc ở owner, kịch bản chỉ nói bấm gì và phải thấy gì.

**Acceptance** (viết 2026-12-30, trước khi viết kịch bản):
- F1 — Đủ bốn vai và đủ các ca chủ repo nêu: khách tại quán một mình, một nhóm, gọi thêm; khách online đặt, nhận hàng, huỷ, phàn nàn; đứng quầy; chủ quán. Phía quán chỉ mở trang dưới `/chu-quan/`.
- F2 — Mỗi kịch bản có người đóng vai, việc chuẩn bị, từng bước *bấm gì, phải thấy gì*, ít nhất một hình, và câu *đạt khi*. Không cần biết code.
- F3 — Mọi bước đã đi thật trên một bản chạy riêng dựng từ đúng code này: tên nút, câu thông báo, số tiền là chữ máy hiện ra, hình là ảnh chụp từ máy.
- F4 — Bước nào không làm được ở trang dưới `/chu-quan/` thì nói thẳng, kèm việc hay câu hỏi đang giữ nó; không câu nào tự đặt luật kinh doanh.
- F5 — Tên, số điện thoại, địa chỉ trong hình và chữ đều bịa; `docs/product/00-index.md` trỏ tới thư mục; `./scripts/gate.sh` xanh.

**Bằng chứng** (Claude, 2026-12-30).
- F1, F2 — 10 + 9 + 8 + 13 kịch bản; script soát mỗi kịch bản có vai, chuẩn bị, bước đánh số liền, hình, *đạt khi*. Ngoài `/chu-quan/` chỉ còn đăng nhập và bước bếp ghi xong đơn web ở `/quay/san-xuat`.
- F3 — đi thật bằng Playwright trên database, backend, frontend riêng ở `04ca2522`. Mọi chữ in đậm được so với `fe/src` và chữ ghi lại lúc chạy; không hình nào thiếu hay thừa. *CHU-10* lùi ngày trong dữ liệu
  thay cho chờ một đêm. `DTN-08` vào sau lúc chụp: ngăn giao việc có thêm ô *Bài học kèm theo*, *CHU-8* nói rõ hình chưa có ô ấy; chưa đi lại bước này trên code mới.
- F4 — README §5 (chỗ chưa làm được, việc đang giữ) và §6 (11 lỗi đã thấy, chưa sửa, chưa có việc trong sổ).
- F5 — liên hệ trong hình đều bịa; mục lục đã trỏ; `./scripts/gate.sh` xanh.

<a id="t-593"></a>
### T-593 — Chia bước dựng bốn trang soạn menu thật

**Vì sao.** Chủ repo 2026-12-29: *"ok hãy làm backlog"*, đáp lại câu *"Nếu ưng, tôi chia thành từng bước để dựng trang thật, bắt đầu từ hai lỗi có sẵn: món mới không xuống bếp và ô cho chọn thêm ở Topping"*. Mức L3
vì các bước đổi dữ liệu, hợp đồng và chạm tiền; lượt này chỉ thiết kế và chia việc, không đổi `fe/`, `be/`, `db/`.

**Acceptance** (viết 2026-12-29, trước khi viết sổ):
- E1 — Mọi dòng trong năm bảng *Phải dựng thêm gì* ở `docs/product/4-fe/thiet_ke/styke/ban-hang/` thuộc đúng một bước, không dòng nào rơi; hai lỗi có sẵn là hai bước đầu và làm được ngay.
- E2 — ADR nêu phương án chọn, phương án bị loại và ADR cũ nào đổi vế nào; chỗ nào là Claude suy ra thì ghi rõ.
- E3 — Mỗi bước có entry đủ cho phiên mới bắt đầu bằng *Làm SMN-01*: đọc gì, sửa gì, không đụng gì, thấy gì thì xong. Bước L2 nêu invariant phải giữ và có người khác duyệt.
- E4 — Lời chủ repo vào `master_plan/shop-facts.md` §8.9; câu chưa có lời thành U-XXX, không bước nào tự quyết thay; `./scripts/gate.sh` xanh.

**Bằng chứng** (Claude, 2026-12-29). Đối chiếu với code ở `5cc7a36c`, hợp đồng `0.169.0`, và nguồn của bản bấm thử.
- E1 — năm bảng có thêm cột *Bước*, 27 dòng đều có bước. Lần soát cuối bắt được hai chỗ rơi, đã bù vào `SMN-01`, `SMN-04`: giá mua rời, và form ba bước của *Thêm món*, *Lập combo*.
- E2 — ADR-190, bảy phương án bị loại; ADR-122 và ADR-130 có dòng trỏ tới điểm đổi.
- E3 — so bằng script: 19 dòng sổ khớp 19 entry, cùng thứ tự phụ thuộc; mười bước L2 đều có *Giữ nguyên* và *Người khác duyệt*.
- E4 — `master_plan/shop-facts.md` §8.9 lượt mười tách lời khỏi suy ra; U-178 mở cho việc đổi lựa chọn mặc định.
- Bản bấm thử có hai chỗ trang thật không được chép y: nó tự nhân mức gợi ý và tự trừ hai giá trên màn. `SMN-04` để backend tính, ADR-190 điểm 4 chỉ cho một hàm so.
- Chưa có người duyệt độc lập: người duyệt `SMN-01` soát ADR-190.

<a id="t-592"></a>
### T-592 — Rà bản thử bốn trang soạn menu bằng skill ui-ux-pro-max

**Vì sao.** Chủ repo 2026-12-29: *"hãy sử dụng skill trên để kiểm tra lại 1 lần nữa"* (sửa chính tả), nói về skill `ui-ux-pro-max` và bản thử của `T-591`. Đo theo mười nhóm luật của skill thì phần chữ, màu, chỗ bấm đạt,
nhưng lòi ra 17 chỗ hỏng mà lần kiểm của `T-591` không có phép đo nào chạm tới. Chỉ thiết kế, không đổi `fe/`, `be/`, `db/`. Luật của dự án (ADR-102, ADR-152) thắng khi skill nói khác.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- K1 — Không mất phần đang ghi: chạm nền, bấm đóng, Esc, nút lùi, mở mục khác khi đang ghi dở đều hỏi lại, và chọn *Ghi tiếp* thì còn nguyên chữ; không ghi gì thì không hỏi.
- K2 — Nút lùi của máy đóng ngăn trước, rồi mới về trang trước; về tab cũ thì đúng chỗ đang cuộn dở.
- K3 — Chỗ đứng của bàn phím không rơi mất: báo lỗi, sang trang bằng nút, món vừa ngừng biến khỏi danh sách. Enter trong ô nhập thì lưu, trừ việc ngừng hay ẩn.
- K4 — Tìm một món đang ngừng thì nói món ấy ở đâu, không nói là không có. *Giữ giá cũ* bấm nhầm thì hoàn tác được. *Sửa giá* và *Giữ giá cũ* nặng ngang nhau.
- K5 — Viền ô nhập và vòng chọn bàn phím từ 3:1, chữ mờ trong ô từ 4,5:1, sáng và tối; mọi thứ bấm được đều đổi hình khi chạm; hai nút lên xuống cách nhau 8 px.
- K6 — Dùng được ở 320 px và khi xoay ngang máy: không chữ nào tràn, không nút lọc nào khuất, ngăn còn chỗ để đọc.
- K7 — `kiem.mjs` của `T-591` vẫn đạt hết; năm file md ghi luật mới cho lúc dựng trang thật; `./scripts/gate.sh` xanh.

**Bằng chứng** (Claude, 2026-12-29; Chromium; công cụ và ảnh ở `../lean_wt/_claude_logs/T-591-skill/`). Trước khi sửa, chính các phép đo này báo hỏng.
- K1, K2, K3, K4 — `hanh-vi.mjs` đạt 87 trên 87, 9 nhóm: bốn đường đóng cộng một lần mở mục khác; chín lần lùi, lần cuối ra hẳn khỏi trang; chỗ đứng sau năm loại việc; tìm món và combo đang khuất; hoàn tác.
- K5, K6 — `do-skill.mjs` còn 0 mục, trên 57 màn ở 390 và 1360 px sáng tối, 320, 768, 844 × 390 xoay ngang, và 390 px giãn chữ theo WCAG 1.4.12. Trước đó: viền ô nhập 1,18:1, vòng chọn 2,58:1,
  chữ mờ trong ô nền tối 3,89:1, vùng đọc của ngăn lúc xoay ngang chỉ 130 trên 390 px. Chữ trên ảnh bìa đạt từ đầu.
- K7 — `kiem.mjs` đạt 400 trên 400. Luật mới ở `docs/product/4-fe/thiet_ke/styke/ban-hang/san-pham.md` §6, bốn file kia trỏ về.
- Không theo skill ở ba chỗ: bảng màu đỏ và phông Playfair Display (màu và phông của quán đã chốt), biểu tượng cạnh tên bốn trang (390 px không đủ chỗ cho chữ).
- Chưa thử trên điện thoại thật, nhất là lúc bàn phím ảo che nút lưu; chưa có người duyệt độc lập. Token `--input` và `--ring` của trang thật cũng dưới 3:1 ở nền sáng, chưa sửa vì chạm mọi trang.

<a id="t-591"></a>
### T-591 — Bản thử bấm được cho bốn trang Sản phẩm, Combo, Topping, Menu & giá

**Vì sao.** Báo cáo T-589 đề nghị làm bản HTML bấm thử để chủ repo xem trước khi dựng thật; chủ repo 2026-12-29: *"đồng ý hãy tiếp tục"* (sửa chính tả). Vẽ theo năm file ở
`docs/product/4-fe/thiet_ke/styke/ban-hang/` và luật ở `master_plan/shop-facts.md` §4, §6.17, §8.9. Chỉ thiết kế, không đổi `fe/`, `be/`, `db/`.

**Acceptance** (viết 2026-12-29, trước khi vẽ):
- D1 — Một file HTML tự đứng (F-097): chặn mọi file ngoài vẫn đủ hình, đủ bốn trang; mở ra là thấy trang, công cụ thử nằm gọn ở một nút.
- D2 — Bốn trang dùng chung một bộ số: đổi giá gốc ở Menu & giá thì món lẻ đổi, combo không đổi và vào danh sách cần xem lại; ngừng bán một món thì combo có món ấy ghi *Khách không thấy*; menu khách hiện
  đúng theo. Giá ban đầu khớp bảng §4.3.
- D3 — Đúng luật đã chốt: sửa món, giá, phụ thu của combo bị khoá trong giờ bán; giá gốc và phụ thu món lẻ sửa được giữa giờ; lựa chọn mặc định không ẩn được; sửa, ngừng, ẩn, hiện lại đều phải có lý do (thêm mới và xếp thứ tự thì không).
- D4 — Thêm món phải chọn trạm bếp mới đi tiếp; ô *cho chọn thêm* không tích được nhóm luôn hiện.
- D5 — Theo ADR-152 ở 390, 360 và 1360 px, sáng và tối: không tràn ngang, chỗ bấm từ 44 px, chữ 14/16/20/24/30; danh sách có nút *Thẻ, Danh sách, Gọn*; dùng được bằng bàn phím; đã xem ảnh chụp;
  `./scripts/gate.sh` xanh.

**Bằng chứng** (Claude, 2026-12-29; Chromium; công cụ và ảnh ở `../lean_wt/_claude_logs/T-591/`). `kiem.mjs` đạt 400 trên 400, không lỗi trang.
- D1 — một file 818 KB, mọi phép đo đều chặn file ngoài; nguồn ở `nguon/`, gói bằng `nguon/dong-goi.py`.
- D2, D3, D4 — 12 nhóm phép thử luật: giá đầu khớp §4.3 đủ 13 dòng; đổi giá gốc; ngừng và bán lại Giò; khoá trong giờ bán; lựa chọn mặc định; thêm Tôm; thêm món thiếu trạm; lập combo; xếp thứ tự.
  Ô *cho chọn thêm* không còn: nhóm *Nhân* chỉ hỏi một câu *có được chọn lượng nhân không*.
- D5 — 57 màn đo ở 390, 360, 1360 px, sáng và tối; đã xem ảnh chụp. Chưa thử trên điện thoại thật và chưa có người duyệt độc lập.

**Còn lại.** Chủ repo xem bản thử. Nhận thì Claude chia bước dựng trang thật và viết ADR; hai lỗi có sẵn ở T-589 nên sửa trước.

<a id="t-590"></a>
### T-590 — Ghi lời chủ repo về nhóm trang soạn menu

**Vì sao.** Chủ repo 2026-12-29: *"đồng ý hãy tiếp tục"* (sửa chính tả), trả lời báo cáo T-589 có ba câu kèm đề xuất. Chỉ viết tài liệu, không đổi `fe/`, `be/`, `db/`.

**Acceptance** (viết 2026-12-29):
- C1 — Ba câu đóng; lời vào `master_plan/shop-facts.md` §8.9 lượt mười, nói rõ chủ repo nhận cả gói và phần nào vẫn là đề xuất của Claude.
- C2 — Năm file ở `styke/ban-hang/` không còn chỗ nào ghi *bạn cần chọn*; `./scripts/gate.sh` xanh.

**Bằng chứng** (Claude, 2026-12-29). `grep` *"Bạn chọn"* và *"cần chọn"* trong `styke/ban-hang/` không còn dòng nào; cổng xanh. Chưa chia bước dựng trang thật: đợi chủ repo xem bản thử của `T-591`.

<a id="t-589"></a>
### T-589 — Đánh giá và đề xuất cho năm trang Sản phẩm, Menu & giá, Danh mục, Combo, Topping

**Vì sao.** Chủ repo 2026-12-29, kèm ảnh nhóm *Bán hàng* của thanh điều hướng: *"hãy kiểm tra xem các page trên đã sắp sếp phân chia như trên được chưa có contend, thiết kế đã dc chưa làm như nào cho hợp lý. và đưa ra
đề xuất"*, viết mỗi trang một file như `vong-doi-ban.md`, để vào `docs/product/4-fe/thiet_ke/styke/ban-hang/`. Chỉ viết tài liệu, không đổi `fe/`, `be/`, `db/`.

**Acceptance** (viết 2026-12-29, trước khi viết file):
- B1 — Năm file, mỗi trang một file, cùng khuôn với `vong-doi-ban.md`: trả lời ngắn, tình huống, chỗ vướng, giao diện đề xuất, việc phải dựng, câu chờ chọn.
- B2 — Mỗi chỗ chê có số đo trên trang thật ở 390 px hoặc tên file code; luật đã chốt ghi số mục, ý của Claude ghi *Đề xuất*.
- B3 — Câu chỉ chủ repo trả lời được vào `docs/product/99-unknowns.md`; `./scripts/gate.sh` xanh.

**Bằng chứng** (2026-12-29):
- B1 — `san-pham.md` (đọc trước, giữ phần chia nhóm), `menu-gia.md`, `danh-muc.md`, `combo.md`, `topping.md`; mọi link, neo và đường dẫn code trong năm file mở được.
- B2 — đo bằng Playwright trên trang thật ở 390 px và 1280 px, chỉ đọc; số dòng, số ô, mức phụ thu đối chiếu DB dev. Lỗi có sẵn **đọc từ code và SQL, chưa dựng lại bằng cách bấm lưu**.
- B3 — U-175 (mấy trang), U-176 (ai xếp thứ tự), U-177 (hiện lại combo, danh mục đã ẩn).

**Còn lại.** Hai lỗi có sẵn đáng sửa trước bản vẽ, chưa có việc nào nhận: món thêm mới không có trạm nên bếp không thấy (`san-pham.md` mục 5), và ô *cho chọn thêm* có thể làm mất phần
chọn nhân của mọi món (`topping.md` mục 5). Dòng *Sản phẩm* trong `docs/product/4-fe/01-khung-fe.md` §2 đã cũ, sửa khi dựng lại trang. Chưa có bản thử HTML.

<a id="t-588"></a>
### T-588 — Bản thử mở bằng một file là thấy đủ

**Vì sao.** Chủ repo 2026-12-29 gửi ảnh: `nhan-vien.html` chỉ có hai link và chữ *Bản thử*, trang Đào tạo cũng trắng. macOS chỉ cho Chrome đọc file được mở, CSS, JS và ảnh nằm cạnh bị chặn (F-097).

**Acceptance** (viết 2026-12-29, trước khi sửa):
- D1 — Chặn mọi file khác ngoài file đang mở, hai trang vẫn hiện đủ hình, nút và đi qua lại được.
- D2 — Các phép đo của T-586 vẫn đạt trong điều kiện chặn ấy; `./scripts/gate.sh` xanh.

**Bằng chứng** (Claude, 2026-12-29; công cụ ở `../lean_wt/_claude_logs/T-588/`). `tai-hien.js` chặn file ngoài: bản cũ 0 nút, trắng như ảnh; bản mới 61 và 36 nút. `kiem.js` 109 màn mỗi cỡ, luồng 32/32, đều chặn
file ngoài. Nguồn dời vào `nguon/`, gói lại bằng `nguon/dong-goi.py`; ảnh thu nhỏ còn khoảng 400 KB.

<a id="t-587"></a>
### T-587 — Ghi lời chủ repo về bài học, chia bước dựng trang thật

**Vì sao.** Chủ repo 2026-12-29: *"nhận 3 đề xuất"*, trả lời câu hỏi có nhận U-171, U-172, U-173 để chia bước dựng hai trang thật không. Chỉ viết tài liệu, không đổi `fe/`, `be/`, `db/`.

**Acceptance** (viết 2026-12-29):
- C1 — Ba câu đóng, lời vào `master_plan/shop-facts.md` §8.7, tách lời của chủ repo khỏi chỗ Claude chọn.
- C2 — ADR-189 nói rõ nó thay vế nào của ADR-107, có phương án bị loại; `quality/invariants.md` I-031 không còn nói câu quyền xem đang bỏ ngỏ.
- C3 — Mỗi bước có entry đủ cho phiên mới bắt đầu bằng một câu; `./scripts/gate.sh` xanh.

**Bằng chứng** (Claude, 2026-12-29). C1–C3 ở các file trên; đã đối chiếu với migration `20261014150000_dao_tao`, `20261229140000_tram_lam_duoc`, `be/internal/daotao/` và hợp đồng `0.165.0`. Chưa có người duyệt
độc lập: `DTN-01` bắt đầu bằng việc soát ADR.

<a id="t-586"></a>
### T-586 — Hai bản thử Đào tạo và Nhân viên có hình, mở ra là thấy trang

**Vì sao.** Chủ repo xem bản T-585 ngày 2026-12-29: *"tôi chỉ nhìn thấy chữ, hãy làm cho đẹp hơn, tôi muốn xem page"* (sửa chính tả). Chỉ đổi phần nhìn trong `docs/product/4-fe/thiet_ke/styke/nhan-vien/`,
không đổi bài học, luật hay luồng của T-585; không đổi `fe/`, `be/`.

**Acceptance** (viết 2026-12-29, trước khi sửa):
- B1 — Mở file ra là thấy chính trang, rộng hết cửa sổ; công cụ thử nằm gọn ở một nút; chữ giải thích không còn trên trang.
- B2 — Bài nào cũng có hình bìa (ảnh món đã có trong repo, hoặc tranh vẽ), vị trí nào cũng có hình, mỗi người có hình và vòng tiến độ. Dạng Thẻ mở sẵn, Danh sách và Gọn vẫn còn.
- B3 — A1 tới A5 của T-585 vẫn đạt, đo lại đủ 390, 360, 1360 px, sáng và tối; đã xem ảnh chụp; `./scripts/gate.sh` xanh.

**Bằng chứng** (Claude, 2026-12-29; Chromium; công cụ và ảnh ở `../lean_wt/_claude_logs/T-586/`). Chưa có người duyệt độc lập.
- B1, B2 — đã xem ảnh chụp hai trang ở 1360 và 390 px. Ảnh món cắt từ `fe/public/images/`, nền gỗ từ `docs/private/prompt/menu-am-cung/`; bài không có ảnh hợp thì dùng tranh vẽ ở `tranh.js`.
  Hình người là tranh minh hoạ theo mã, không phải ảnh thật. Bốn đoạn giải thích cũ bỏ khỏi trang: câu chờ chọn ở U-171, U-172, U-173, phần còn lại ở đầu file.
- B3 — `kiem.js`: 109 màn mỗi cỡ (390, 360, 1360 px, sáng và tối) và 31/31 bước ở phần luồng, không hỏng, không lỗi trang. Chưa thử với một video thật.

<a id="t-585"></a>
### T-585 — Vẽ lại trang Đào tạo và trang Nhân viên, hai trang nối với nhau

**Vì sao.** Chủ repo 2026-12-29: *"tôi muốn liệt kê những nội dung cần đào tạo content trong đấy và có thể tôi sẽ quay video để trên youtube và để link vào đây để nhân viên xem"*;
trang ấy *"sẽ có liên kết với trang nhân viên: nhân viên này làm ở vị trí này cần đào tạo những gì, đào tạo thế nào, quá trình làm việc ra sao, nhận xét"* (chép lại đúng ý, sửa chính tả).
Hai bản mẫu để ở `docs/product/4-fe/thiet_ke/styke/nhan-vien/`, theo khuôn `vong-doi-ban`. Chỉ thiết kế, không đổi `fe/`, `be/`.

**Acceptance** (viết 2026-12-29, trước khi vẽ):
- A1 — Trang Đào tạo có danh sách bài theo vị trí, mỗi bài có video YouTube, các bước, thế nào là làm được. Dán link YouTube sai thì báo ngay tại ô. Bài dựa trên luật quán không
  trái `master_plan/shop-facts.md`; phần Claude soạn ghi rõ là gợi ý.
- A2 — Hồ sơ một người hiện đúng các bài của vị trí người ấy, trạng thái từng bài, nhật ký làm việc và nhận xét; chín mục của hồ sơ đang chạy đều còn chỗ.
- A3 — Hai trang đi qua lại được và nói cùng số: ghi nhận ở trang này thì trang kia đổi theo.
- A4 — Tình huống trên trang Đào tạo chạy hết bằng nút làm hộ; điện thoại chủ quán và người học đọc chung dữ liệu.
- A5 — Đo ở 390, 360 và 1360 px, sáng và tối: không cuộn ngang, điều khiển từ 44 px, không lỗi trang; đã xem ảnh.
- A6 — Câu nghiệp vụ chưa có lời thành U-XXX; `./scripts/gate.sh` xanh.

**Bằng chứng** (Claude, 2026-12-29; Chromium; công cụ và ảnh ở `../lean_wt/_claude_logs/T-585/`; bốn file ở `docs/product/4-fe/thiet_ke/styke/nhan-vien/`). Chưa có người duyệt độc lập.
- A1 — 27 bài, bảy phần; `kiem.js luong` thử mười kiểu link: kênh, danh sách phát, trang khác bị chặn, chữ đã gõ còn nguyên. Bài có `luat` đối chiếu `master_plan/shop-facts.md` §3–§5.
- A2, A3 — cùng `kiem.js luong`, 31/31: ghi ở trang này trang kia đổi, đi và về đúng bài, số của sáu người trùng nhau; máy chỉ nhắc tick vị trí, không tự tick.
- A4 — ba tình huống chạy hết từng bước bằng nút làm hộ, tình huống 1 kết ở hồ sơ có đủ hai lần ghi.
- A5 — `kiem.js` 77 màn mỗi cỡ (390, 360, 1360 px, sáng và tối), không màn nào hỏng, không lỗi trang; đã xem ảnh. `http.js`: qua máy chủ thì video nhúng trong trang, mở từ file thì sang YouTube.
  Chưa thử với một video thật.
- A6 — U-171, U-172, U-173 ở `docs/product/99-unknowns.md`; gate xanh.

<a id="t-583"></a>
### T-583 — Từ chối phải ghi lý do, từ chối rồi duyệt lại được

**Vì sao.** Hôm nay từ chối là ngõ cụt: yêu cầu cũ giữ Gmail và Google ấy, cửa duyệt chỉ nhận tài khoản `cho_duyet`, và không chỗ nào ghi vì sao. Lời chủ repo 2026-12-28 cùng
ba vế chủ repo đã xác nhận ở `master_plan/shop-facts.md` §8.8 lượt tám điểm 6. Thiết kế: ADR-183 điểm 10, đọc trước khi làm.

**Đọc trước:** `be/internal/taikhoan/service.go` hàm `decide` và `be/internal/taikhoan/google.go`; `docs/product/2-db/19-luoc-do-tai-khoan.md`; `docs/product/3-be/01-hop-dong-api.md`
(đổi hợp đồng phải tăng phiên bản); I-018, I-033 ở `quality/invariants.md`; skill `fe-nhat-quan` trước khi sửa `fe/`.

**Được sửa:** một migration mới cùng file lược đồ của nó, `db/tests/`, `db/reconcile/`, `be/internal/taikhoan/`, `be/internal/don/vet_cua_test.go`, các `sqlcgen/models.go` do sinh lại,
`docs/product/3-be/`, `fe/src/lib/api/schema.ts`, `fe/src/app/chu-quan/`, tài liệu owner liên quan. **Không đụng:** từ chối đơn hàng (`don/tu_choi`), tài khoản khách, cửa `POST /sessions/google`.

**Acceptance** (viết 2026-12-28, trước khi sửa; test trước):
- E1 — Từ chối thiếu lý do, hay lý do chỉ có khoảng trắng, thì bị từ chối ở đúng ô; quá dài cũng vậy. Có lý do thì lưu cùng giao dịch với lần từ chối, có vết I-018. Database cũng chặn
  lý do nằm ở tài khoản không phải `tu_choi`. Dòng bị từ chối từ trước vẫn hợp lệ dù không có lý do. Test Go và test SQL, có ca migration lùi.
- E2 — Duyệt một tài khoản `tu_choi`: chọn vai, nối người có sẵn hay tạo người mới đều như lần duyệt đầu; xong thì người ấy vào được bằng mật khẩu, và bằng Google nếu Google còn gắn.
  Lý do cũ rời dòng tài khoản nhưng còn đọc được trong vết. Test Go cho cả hai cách đăng nhập.
- E3 — Yêu cầu bị từ chối đã mất Google mà không có mật khẩu thì duyệt lại nhận `account_no_login_way`. Tài khoản `hoat_dong`, `khoa` vẫn không duyệt được. Test Go.
- E4 — Hai lần duyệt lại cùng lúc chỉ một lần thành; duyệt lại chen với tự gắn cùng Google (`releaseRequest`) không deadlock, không để một Google ở hai tài khoản. Test hai kết nối.
- E5 — Lý do chỉ có trong `GET /accounts` của chủ quán. Người bị từ chối đăng nhập vẫn nhận `account_not_active`, thân trả về không có lý do. Test Go.
- E6 — Ngăn *Tài khoản đăng nhập*: *Từ chối* có ô lý do bắt buộc; nhóm *Đã từ chối* hiện lý do, dòng cũ ghi *Không có lý do*, và có nút *Duyệt lại* mở đúng form duyệt đang có. Test FE; ảnh
  390 px sáng và tối, không cuộn ngang, nút ≥ 44 px.
- E7 — I-033 có câu đối chiếu cho lý do nằm sai trạng thái, kèm file lỗi cài. `./scripts/gate.sh --full` xanh; người không viết đã duyệt diff (L2).

**Bằng chứng** (2026-12-28, Claude Code, worktree `T-583`):
- E1, E2, E3, E4, E5: `be/internal/taikhoan/tu_choi_test.go`, lần lượt `TestI033_TuChoiPhaiCoLyDo`, `TestI033_DuyetLaiSauKhiTuChoi`, `TestI033_DuyetLaiCanLoiVaoVaDungTrangThai`,
  `TestI033_DuyetLaiCungLuc`, `TestI033_LyDoTuChoiChiChuQuanDoc`; đỏ trước khi có code. Phần database của E1 và ca lùi: `db/tests/i033_rejection_reason.sql`, bước T-583 của `scripts/db-check.sh`.
  Ở E5, `account_not_active` là của cửa Google; cửa mật khẩu vẫn trả `login_failed` như trước.
- E6: `nhan-vien.test.tsx`, bảy ca mới. Chạy app thật bằng Playwright ở 390 px, năm màn sáng và tối: không cuộn ngang, không điều khiển nào dưới 44 px, không lỗi trang; mười ảnh ở `../lean_wt/_claude_logs/T-583/`.
- E7: `I-033/20` và `db/reconcile/proof/i033_20.sql`. Agent `duyet` đọc diff: không lỗi chặn, cài thử 10 lỗi thì test đỏ cả 10.

**Chưa rõ:** không có câu nào chặn. Ba vế áp cho mọi yêu cầu, lý do bắt buộc, chỉ chủ quán đọc đã được chủ repo xác nhận 2026-12-28.

<a id="t-584"></a>
### T-584 — Mở lane VDB dựng vòng đời một bàn trên trang thật

**Vì sao.** Chủ repo xem bản bấm thử của T-581 rồi nói, 2026-12-28: *"chọn theo đề xuất hết, làm backlog để dựng trang thật"*.

**Acceptance** (viết 2026-12-28, trước khi sửa owner):
- A1 — Bốn lựa chọn có ngày và nguyên văn ở owner; chỗ lời chưa nói thành U-XXX; ADR nói điểm nào của ADR cũ đổi, từ bước nào.
- A2 — Hai bản HTML và tài liệu không còn câu nào ghi *chờ bạn quyết*; đường *quán mất khoản ấy* bấm được và buộc có lý do.
- A3 — Sổ lane có bảng *đã có gì, còn thiếu gì* đối chiếu với code; mỗi thứ còn thiếu có bước nhận; mười một việc ở §7 của `vong-doi-ban.md` đều có bước.
- A4 — Mỗi bước chạy được bằng câu *Làm VDB-XX*: có mức, model, effort, phạm vi, Acceptance; dừng sau bước nào trang cũng dùng được.
- A5 — Dòng ở *Ready*, `work/backlog_index.md`, khung FE khớp nhau; `./scripts/gate.sh` xanh.

**Đã làm 2026-12-28** (Claude, worktree `../lean_wt/T-581`, chỉ tài liệu và bản mẫu, không đổi `fe/`, `be/`): A1 → `master_plan/shop-facts.md` §6.16, §6.25; U-170; ADR-188. A2 → `kiem-moi.js` đạt hết, có
ca *quán mất*; `kiem-sua.js` 28/28; `chay-kb.js`, `tu-bam.js` 13/13; `kiem-thu.js` 64/64; `kiem-nut.js` 462/462; ảnh ngăn mới đã xem. A3, A4 → `work/backlog-vong-doi-ban.md`, đối chiếu ở `022fd259`, hợp đồng `0.140.0`.
Chưa có người duyệt độc lập.

<a id="t-581"></a>
### T-581 — Thống nhất vòng đời một bàn; vẽ lại mục *Từng bàn*

**Vì sao.** Chủ repo 2026-12-28, kèm ảnh thẻ *Bàn 03*: *"tôi muốn quán lý vòng đời của 1 bàn trong ảnh trên"*, *"trước hết hãy thống nhất vòng đời của order"*, *"làm thế
nào để quản lý việc khách cũ gọi món thêm hay khách mới tới đặt bàn chờ"*, rồi *"tạo tài liệu và file html vào trong"* `docs/product/4-fe/thiet_ke/styke/unname`,
*"hãy đề xuất tên folder"*. Chỉ thiết kế, không đổi `fe/`, `be/`.

**Acceptance** (viết 2026-12-28, trước khi vẽ):
- A1 — Tài liệu nói một vòng đời dùng chung cho khách và quán: mỗi bước ai bấm, máy ghi gì. Phủ đủ các ca chủ repo nêu: khách mới phải đợi, khách cũ gọi thêm, đặt
  online, bỏ món, tại quán → online, online → tại quán, món yêu thích, đem bánh, tính tiền. Tách *đã chốt* (trỏ owner), *đề xuất*, *câu hỏi*; không câu nào trái
  `master_plan/shop-facts.md`.
- A2 — Bản diễn thử có hai điện thoại khách và quán dùng chung dữ liệu. Mỗi tình huống chạy hết bằng nút làm hộ và bằng cách tự bấm; hai màn luôn nói cùng số.
- A3 — Bản vẽ lại mục *Từng bàn* giữ bốn dạng xem, các ô lọc và sáu trạng thái đang có; dùng đúng số của *Bàn 03* trong ảnh, kèm chỗ khác thẻ cũ và lý do.
- A4 — Đo ở 390 px và ở máy tính, sáng và tối: không cuộn ngang, điều khiển ≥ 44 px, không lỗi trang; đã xem ảnh.
- A5 — Câu nghiệp vụ chưa có lời thành U-XXX; có tên thư mục đề xuất; `./scripts/gate.sh` xanh.

Cùng ngày, chủ repo xem bản đầu rồi bảo: *"để 2 file html vào folder trên"* (`docs/product/4-fe/thiet_ke/styke/unname`), sau đó *"hãy xếp các bàn theo trình tự"* Gọi món,
Duyệt đơn, Ra món, Thu tiền, Dọn bàn (chép từ thanh bước trên thẻ) *"và hãy thêm nút cộng thử"*. Thêm hai tiêu chí:
- A6 — Các bàn đứng thành năm nhóm đúng trình tự ấy ở cả Thẻ, Danh sách và Gọn. Mỗi bàn đúng một thẻ, bước đang sáng trên thẻ trùng nhóm, số bàn của năm bước cộng lại bằng
  số bàn đang mở.
- A7 — *Cộng thử* có ở lượt chờ duyệt có bàn và ở bàn chưa ra món, hiểu theo nút cùng tên của trang đang chạy (ADR-174, ADR-176): thanh còn thiếu tăng đúng phần ấy, bấm lại
  thì về số cũ, không ghi gì vào đơn, đơn web không có nút.

Vẫn ngày ấy, chủ repo bảo: *"riêng trang vận hành hãy làm floating button hình tròn để mở nhanh sơ đồ để tôi nhìn thấy tổng quan"*. Thêm một tiêu chí:
- A8 — Trang Vận hành có một nút tròn nổi, kéo tới đâu cũng thấy; trang khách không có. Bấm một lần là hiện sơ đồ đủ 15 bàn, ở 390 × 844 không phải cuộn. Mỗi ô nói bàn đang ở
  bước nào, trùng với thẻ. Số trên nút bằng số ô có dấu đang đợi. Chạm một ô thì tới đúng thẻ bàn ấy, đóng sơ đồ thì trang ở nguyên chỗ cũ. Nút và câu báo không che nhau.

Tiếp theo, chủ repo bảo: *"gôm những bàn chưa có đơn vào nhóm, nhóm bàn chờ duyệt 1 nhóm, nhóm đã phục vụ, nhóm phục vụ xong, thêm feature nếu quá 7 phút báo vang qua 15 phut báo đỏ"*:
- A9 — Sơ đồ có bốn nhóm ấy, mỗi bàn đúng một nhóm, cộng lại đủ 15. Đúng 7 phút chưa báo, 8 phút vàng, đúng 15 phút còn vàng, 16 phút đỏ; khách đang ăn không báo. Luôn kèm số phút,
  không chỉ dựa vào màu. Sơ đồ vẫn không phải cuộn ở 390 × 844.

Rồi chủ repo trả lời U-164…U-168, bảo Claude đề xuất cho U-169, và duyệt tên thư mục `vong-doi-ban`:
- A10 — Lời ghi vào `master_plan/shop-facts.md` đúng nguyên văn, chỗ suy ra ghi riêng; câu còn hở vẫn mở ở `docs/product/99-unknowns.md`. Hai bản HTML chạy theo lời:
  điện thoại lạ quét mã ở bàn còn khách thì được hỏi, vào hàng chờ, không vào hoá đơn cũ; lượt gọi thêm đứng trước khách tới sau ở cả hai màn; khách không có nút xin;
  đổi bàn thì bàn cũ đóng, món đã ra không mất tiền. Không đường dẫn nào còn trỏ tới `unname`.

**Bằng chứng** (Claude, 2026-12-28; Chromium; nguồn, công cụ đo, số đo và ảnh ở `../lean_wt/_claude_logs/T-581/`; ba file ở `docs/product/4-fe/thiet_ke/styke/vong-doi-ban/`, tới lúc đổi tên là `unname`):
- A1 — `vong-doi-ban.md` §3 (từng bước ai bấm, máy ghi gì), §4 (mười hai tình huống, phủ đủ các ca đã nêu), §8 (câu hỏi). Một phiên khác (subagent `duyet`) đối chiếu từng câu với
  `master_plan/shop-facts.md`, `docs/decisions.md`, `quality/invariants.md` và code: 18 chỗ sai hoặc nói quá, đã tra lại và sửa hết.
- A2 — `chay-kb.js` 12/12 tình huống chạy hết bằng nút làm hộ; `tu-bam.js` 12/12 bằng cách tự bấm ở 1360 px và 390 px, số trên hai màn lệch 0.
- A3 — `van-hanh-tung-ban-ui-ux-pro-max-v4.html`, bộ *Bàn 03 trong ảnh bạn gửi*: 27, 12, 12, 0, 3 còn thiếu, 111.000đ và 480.000đ; bảng sáu chỗ vướng bên cạnh. Ô lọc theo sáu trạng
  thái đã đổi thành năm bước theo A6, sáu nhãn trạng thái vẫn còn.
- A4 — `kiem-v4.js` 144 màn và `kiem-dt.js` 528 màn (390, 360, 1360 px, sáng và tối): không cuộn ngang, không điều khiển nào dưới 44 px, không chữ bị cắt, không lỗi trang.
  `tuong-phan2.js` 194 màn, không cặp chữ và nền nào thiếu tương phản. Đã xem ảnh.
- A5 — U-164…U-169 ở `docs/product/99-unknowns.md`; tên đề xuất `vong-doi-ban`; `./scripts/gate.sh --full` xanh.
- A6, A7 — `kiem-thu.js` 66/66 trên ba bộ dữ liệu: trình tự nhóm, mỗi bàn một thẻ, ba dạng cùng thứ tự, lọc từng bước; cộng thử Bàn 05, 09, 10, 11 đúng từng ô, thẻ không nhảy khỏi
  ngón tay, dữ liệu trước và sau giống hệt.
- A8 — `kiem-nut.js` đạt hết ở 390, 360 và 1360 px, sáng và tối, bốn bộ dữ liệu: nút thấy ở mọi chỗ kéo, 15 ô, số trên nút bằng số dấu !, chạm từng bàn đều tới
  đúng thẻ, đóng về chỗ cũ, câu báo không che nút.
- A9 — cùng `kiem-nut.js`: nhóm của từng bàn trùng với thẻ, bốn mốc 7, 8, 15, 16 phút đúng màu.
- A10 — `kiem-sua.js` 28/28, có ca riêng cho từng câu; `chay-kb.js` và `tu-bam.js` 13/13 tình huống; `kiem-thu.js` 64/64 (bớt hai cách xếp đã bỏ); `kiem-dt.js` 576 màn,
  `kiem-v4.js` và `tuong-phan2.js` không chỗ xấu.
- Bấm thử độc lập (một phiên khác, trên bản đầu): 35 chỗ. Claude lặp lại 22 chỗ bằng `kiem-sua.js`, cả 22 còn thật, sửa xong 22/22 đạt. Nặng nhất: tính tiền khi còn lượt chưa duyệt
  thì lượt ấy mất; đổi bàn làm khách lạc hoá đơn; khách đã trả tiền gọi bữa mới lại vào hoá đơn khách khác. Để lại: bấm nhầm *Bếp báo xong* chưa có đường lùi; quầy gọi hộ chỉ có sáu món
  mẫu; đơn web trong bản thử không hỏi số điện thoại.

Chưa thử trên iPhone thật. Không đổi `fe/`, `be/`. Dựng thật theo lane VDB (T-584).

<a id="t-573"></a>
### T-573 — Khoản chi thành ô riêng trên thanh điều hướng chủ quán

**Vì sao.** Chủ repo 2026-12-25, sau khi nhận thanh bốn ô của T-572: *"đưa Khoản chi ra thành một ô riêng"*. Đứng thứ tư, trước *Trang khác*, là Claude xếp.
Nhóm *Kho & chi* hết trang nên bỏ khỏi bảng.

**Acceptance** (viết 2026-12-25):
- A1 — Năm ô một hàng ở 320, 360, 390 và 1280 px, không cuộn ngang, chỗ bấm ≥ 44 px, chữ không bị cắt từ 360 px kể cả khi ô cuối ghi *Menu & giá*.
- A2 — Ở `/chu-quan/khoan-chi` chỉ ô *Khoản chi* nổi; bảng *Trang khác* còn hai nhóm, tám trang; đủ mười hai trang như trước.
- A3 — `./scripts/gate.sh` xanh.

**Bằng chứng** (Claude, 2026-12-25; Chromium, backend máy dev; ảnh ở `../lean_wt/_claude_logs/T-573/`). A1 — đo ở 320/360/390/640/768/1280 px trên ba trang:
năm ô cùng hàng, `scrollWidth` bằng bề rộng màn, ô cao 56 px ở đáy và 44 px ở đầu trang, không chữ nào bị cắt; riêng 320 px hai chữ *Vận hành*, *Khoản
chi* xuống hai dòng, ô cao 64 px. Dưới `md` ô đầu ghi *Hôm nay* cho đủ chỗ; từ `sm` bảng canh mép phải với nút *Trang khác*. A2 —
`fe/src/app/chu-quan/chu-quan.test.tsx`, 24 ca. Chưa thử trên iPhone thật. Chưa có người duyệt độc lập (L1).

[↑ đầu file](#top)

<a id="t-572"></a>
### T-572 — Thanh điều hướng chủ quán nằm dưới đáy trên điện thoại, nổi rõ trang đang mở

**Vì sao.** Chủ repo 2026-12-25, kèm ảnh thanh sáu mục xuống hai hàng: *"dung ui-ux-pro-max-skill đê sửa desing trên hãy làm cho đẹp đơn giản tiện
nổi lên trang nào đang làm . vị trí nên để ở đâu"*. Chỗ đặt, số ô và màu là Claude chọn, chủ repo chưa duyệt:
- **Dưới đáy** trên điện thoại (dưới `sm`): mép trên đã có ba lớp dính ở Vận hành và sắp có dải năm số của Quản lý hôm nay (ADR-184 điểm 4). Từ `sm` là một
  hàng ở đầu trang như cũ.
- **Bốn ô**: ba lối trực tiếp và ô *Trang khác* mở một bảng chia ba nhóm. Sáu ô thì chật và quá mốc năm ô của skill.
- **Trang đang mở là nền đặc `--primary`**, không dùng cam: ADR-152 điểm 4 dành cam cho việc cần chú ý.

**Acceptance** (viết 2026-12-25, trước khi sửa code):
- A1 — Bốn ô một hàng ở 320, 390 và 1280 px, không cuộn ngang, mọi chỗ bấm cao ≥ 44 px; dưới `sm` thanh vẫn ở đáy khi cuộn.
- A2 — Đúng một ô nổi ở mọi route của `mucChuQuan`; ở trang trong *Trang khác* thì ô ấy ghi tên trang đang mở.
- A3 — Đủ mười hai trang như trước, danh sách vẫn đọc từ `muc-chu-quan.ts`; Esc, bấm ngoài và chọn trang đều thu bảng, Esc trả focus về nút.
- A4 — Thanh không che cuối trang; nút và bảng *Trò chuyện* nằm trên thanh. Người đứng quầy ở Vận hành không thấy thanh này và nút của họ không đổi chỗ.
- A5 — Ảnh thật ở 390 px sáng và tối, 1280 px; `./scripts/gate.sh` xanh.

**Bằng chứng** (Claude, 2026-12-25; Chromium, backend máy dev; ảnh ở `../lean_wt/_claude_logs/T-572/`). A1 — đo ở 320/390/640/1280 px: bốn ô cùng một hàng,
`scrollWidth` bằng bề rộng màn, ô ở đáy cao 56 px, còn lại 44 px; cuộn hết trang Vận hành thanh vẫn ở y = 779–844. Ở 320 px chữ *Menu & giá* thiếu 2 px nên
có dấu ba chấm, từ 360 px hiện đủ. A2, A3 — `fe/src/app/chu-quan/chu-quan.test.tsx`, ca *đúng một ô nổi* chạy cho đủ mười hai route, ca *đủ ba nhóm*, ca
*Escape, bấm ngoài*, ca *chạm lớp phủ*. A4 — nút *Trò chuyện* ở y = 720–764, trên thanh; `khung-quay.test.tsx` và ca *T-572* của `o-chat.test.tsx`.
Chưa thử trên iPhone thật. Chưa có người duyệt độc lập (L1).

[↑ đầu file](#top)

<a id="t-580"></a>
### T-580 — Trừ tiền giảm cả đơn khỏi doanh thu

**Vì sao.** ADR-098 điểm 2 chốt doanh thu của hoá đơn là `due_vnd − discount_vnd`, và mọi đường đọc cộng doanh thu phải trừ giảm giá. Bộ đối chiếu đã trừ, ba câu đọc của Tổng kết thì chưa: giảm 30.000 đồng
cho khách quen vẫn được tính là đã bán 30.000 đồng. Thấy lúc viết phép *lãi có thành tiền không* của TKY-23, vì hai đường tính lệch nhau đúng số tiền giảm.

**Acceptance** (viết 2026-12-28, trước khi sửa):
- A1 — Một ngày có hoá đơn giảm giá: tiền bán của tổng kết ngày, của lãi, và tổng các nhóm khách đều bằng tổng dòng trừ tiền giảm. Bỏ phép trừ thì test đỏ.
- A2 — Số của ngày không có giảm giá không đổi: mọi test sẵn có của gói `tongket` xanh.

**Đã làm 2026-12-28** (Claude, worktree `../lean_wt/TKY`). `doc.sql`, `tung_ngay.sql`, `khach_nhom.sql`; `TestI014_GiamGiaKhongPhaiDoanhThu`. Số của các ngày cũ trên trang sẽ giảm đúng bằng tiền đã giảm cho khách.
- **Duyệt 2026-12-28** (phiên riêng `duyet`, Opus, chưa viết dòng nào): không lỗi; bỏ phép trừ ở từng câu trong ba câu thì test đều đỏ.

<a id="t-579"></a>
### T-579 — Mốc lãi 20%

**Vì sao.** T-578 trừ thêm tiền thuê nhà và công của chủ quán vào lãi, nên mốc 30% nhận hôm 2026-12-25 không còn cùng nghĩa. Chủ repo nhận đề nghị 20%: *"hãy làm theo đề xuất của bạn"*.

**Acceptance** (viết 2026-12-26):
- A1 — Lời ở `master_plan/shop-facts.md` §8.6 điểm 24, 32; U-162 đóng; ADR-187, TKY-15, TKY-25 thôi ghi *chờ*.
- A2 — Bản mẫu dùng một hằng số cho cả hai chỗ, không còn câu nào hỏi mốc lãi; đo lại không lỗi; `./scripts/gate.sh` xanh.

**Đã làm 2026-12-26** (Claude, chỉ bản mẫu và tài liệu). Số đo ở thân commit. Chưa có người duyệt độc lập.

<a id="t-578"></a>
### T-578 — Ghi lời chủ repo về tiền nhà, công chủ quán, két; đưa hai khoản vào bản mẫu; chia bước cho sáu góc nhìn

**Vì sao.** Chủ repo 2026-12-26 trả lời các câu T-576 hỏi. Hai khoản mới đổi nghĩa của chữ *lãi* ở cả hai bản mẫu và ở mốc 30% đã nhận hôm trước.

**Acceptance** (viết 2026-12-26):
- A1 — Lời có ngày ở `master_plan/shop-facts.md` §8.6, §8.10, tách khỏi cách đọc của Claude; ba câu U đóng; chỗ lời chưa phủ thành U mới. Không chép số tiền riêng của chủ quán vào tài liệu.
- A2 — Hai bản mẫu cùng một phép lãi: 25 ngày tháng 12 trùng từng đồng; mọi kỳ có lãi bằng bán trừ chi; hai đường tính dòng tiền bằng nhau. Bản Ngày vẽ được việc đóng ngày không đếm két.
- A3 — ADR-187 nói điểm nào dùng thứ đang chạy, điểm nào phải dựng. Mỗi phần của bản mẫu có một bước nhận, hoặc được kê là chưa bước nào làm.
- A4 — Đo lại 88 tổ hợp không lỗi; `./scripts/gate.sh` xanh.

**Đã làm 2026-12-26** (Claude, worktree `../lean_wt/tong-ket-ky`, chỉ bản mẫu và tài liệu). A2, A4 đo bằng Playwright, số đo ở thân commit. Kiểm code ở `522e54ca`: màn Khoản chi tạo được loại *trả theo
tháng* trả bằng tiền riêng, nên hai khoản ghi được ngay, không chờ bước nào. Chưa có người duyệt độc lập.

<a id="t-576"></a>
### T-576 — Thêm góc nhìn vận hành, con người, tài chính, kế toán vào bản mẫu Tổng kết theo kỳ

**Vì sao.** Chủ repo 2026-12-26: *"hãy thêm thông tin với góc nhìn 1 nhà hàng từ vận hành, tài chính, con người, kế toán"*. Bản mẫu tám khối trả lời *bán được gì*,
chưa trả lời ai đang quá tải, bán bao nhiêu thì hoà vốn, lãi có thành tiền không, đưa gì cho kế toán.

**Acceptance** (viết 2026-12-26):
- A1 — Mỗi góc có một câu kết luận có số ở khối *Quán nhìn từ sáu góc*, chạm thì tới đúng phần, phần ấy mở ra và nằm trong màn.
- A2 — Phần mới khớp phép cộng ở mọi kỳ: hai cách tính dòng tiền bằng nhau, tiền công theo việc bằng tiền công của kỳ, tiền mặt cộng chuyển khoản cộng nợ bằng tiền bán trước hoàn; 25 ngày tháng 12 trùng bản Ngày.
- A3 — Không trái lời đã có: không giá vốn từng món (`B22`), không nêu tên người làm, không tính thuế khi chưa có văn bản gốc. Chỗ chưa ghi ở đâu đều được đánh dấu.
- A4 — Đo ở 320, 390, 1024 px, sáng và tối, năm kỳ, có và không có lúc mới dùng máy: không cuộn ngang, nút từ 44 px, chữ năm bậc, không lỗi trang.
- A5 — Phần mới phân biệt được với phần đã duyệt; sổ lane nói bước TKY nào cũng chưa dựng chúng. `./scripts/gate.sh` xanh.

**Đã làm 2026-12-26** (Claude, worktree `../lean_wt/tong-ket-ky`, chỉ bản mẫu và tài liệu). A1, A2, A4 đo bằng Playwright: sáu góc tới đúng phần, 69 kỳ và 25 ngày khớp, 88 tổ hợp
không lỗi. A3 → bỏ phần lãi từng món sau khi đọc `B22`. A5 → nhãn *Mới thêm*, mục *Phần chờ duyệt* của `work/backlog_done/backlog-tong-ket-ky.md`. Chưa có người duyệt độc lập.

<a id="t-575"></a>
### T-575 — Mở lane TKY dựng trang Tổng kết theo Ngày, Tuần, Tháng, Năm

**Vì sao.** Chủ repo 2026-12-25 muốn nhìn cả quán theo tuần, tháng, năm, xem bản mẫu rồi trả lời bốn câu cần chọn: *"làm theo đề xuất của bạn"*. Bản mẫu là HTML với số
minh hoạ; ADR-149 và ADR-184 đang để tuần, tháng ở trang khác.

**Acceptance** (viết 2026-12-25, trước khi sửa owner):
- A1 — Lời chủ repo có ngày ở `master_plan/shop-facts.md` §8.6, tách khỏi cách đọc của Claude; câu chưa được trả lời thành U-XXX; ADR-186 nói điểm nào của ADR cũ đổi, từ lúc nào.
- A2 — Sổ lane có bảng *số nào có, số nào chưa*, đối chiếu với code; mỗi thứ còn thiếu có bước nhận.
- A3 — Mỗi bước là prompt chạy được bằng câu *Làm TKY-XX*, có mức, model, effort, Acceptance; dừng sau bước nào trang cũng dùng được.
- A4 — Bản mẫu mở được ở 390 px, sáng và tối, không lỗi trang; đầu file trỏ đúng ADR và lane; các dòng ở *Ready*, `work/backlog_index.md`, khung FE khớp; `./scripts/gate.sh` xanh.

**Đã làm 2026-12-25** (Claude, worktree `../lean_wt/tong-ket-ky`, chỉ tài liệu và bản mẫu, không đổi `fe/`, `be/`): A1 → §8.6 điểm 22–25, U-159, U-160, ADR-186. A2 → bảng của
`work/backlog_done/backlog-tong-ket-ky.md`, đối chiếu ở `037b1ca9`, hợp đồng `0.140.0`. A3 → `TKY-01`…`TKY-17`. A4 → đo bằng Playwright, số đo ở thân commit. Chưa có người duyệt độc lập.

<a id="t-571"></a>
### T-571 — Mở lane HNG chuyển bản mẫu Quản lý hôm nay sáu khối thành trang thật

**Vì sao.** Chủ repo 2026-12-25, sau khi xem bản mẫu ở commit `c00942cb`: *"duyệt bản này, làm backlog làm trang thật đi"*. Bản mẫu mới là một file HTML với số
minh hoạ; ADR-175 đang nói ngược nó ở hai chỗ (mười bốn khối, phần kỳ không gập).

**Acceptance** (viết 2026-12-25, trước khi sửa owner):
- A1 — Lời chủ repo có ngày ở `master_plan/shop-facts.md` §8.6, tách khỏi cách đọc của Claude; ADR-184 nói điểm nào của ADR-175 đổi, điểm nào đứng.
- A2 — Mỗi khối cũ, mỗi ngăn, mỗi cờ và mỗi chỗ bản mẫu vẽ mà backend không trả đều có một dòng trong sổ lane, kèm bước nhận.
- A3 — Mười bước, mỗi bước là prompt chạy được bằng câu *Làm HNG-XX*, có mức, model, effort; sau bước nào trang cũng dùng được.
- A4 — Mười dòng ở *Ready*, một dòng ở `work/backlog_index.md`, dòng của trang ở khung FE và đầu file bản mẫu đã trỏ đúng; `./scripts/gate.sh` xanh.

**Đã làm 2026-12-25** (Claude, worktree `../lean_wt/hom-nay-gon`, chỉ tài liệu, không đổi `fe/`): A1 → §8.6 điểm 20, 21 và ADR-184. A2 → bốn bảng của
`work/backlog_done/backlog-quan-ly-hom-nay-gon.md`, đối chiếu với code ở `c00942cb` và hợp đồng `0.138.0`. A3, A4 → các dòng `HNG-01`…`HNG-10`. Chưa có người duyệt độc lập.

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

**Đã kiểm 2026-12-24** (Claude viết). Duyệt độc lập cùng ngày: phiên phụ mới, Opus high, các commit `4252e034`, `81385d40`, `05fe1f82`, `e62d6946`, `c3e500c3`; bảy điểm, sửa sáu.
- A1 → `docs/prompt-guideline.md` §5; số token mỗi effort nay tách Opus 5.5 (đủ mẫu) và 5.6 (mẫu nhỏ). A2 → §7, thêm hàng *đúng model, chỉ thiếu effort* và câu nhắc bậc vừa chọn ở lại cho
  phiên sau. A6 → §8. A7 → `CLAUDE.md` dưới 20 000 byte.
- A3 → §3, ADR-180 điểm 3 và dòng *Sửa đổi* của ADR-051 nay nói cùng một điều: viết Acceptance khi lập backlog, soát lại lúc nhận. TQ3-01…04 đã đóng ở T-551 trong lúc sửa, nên không gắn nhãn nữa.
  Dòng mở trước 2026-12-24 chưa có nhãn thì phiên nhận việc ghi vào.
- A4 → bản ghi phiên 2026-12-24: `thi-cong` làm T-540 chạy Sonnet 5.6 high (truyền lúc gọi), `duyet` làm T-547 chạy Opus 5.6 high (đặt sẵn).
- A5 → lượt duyệt T-547 dùng nguyên văn câu gọi ở §6.3 và trả về báo cáo đủ bốn phần.
- Không sửa: người duyệt tính 78 % số phiên vượt 200 nghìn token. Đếm lại từ `session-stats.sh --days 40` ra 110/159, tức 69 %, nên giữ *70 %*.

<a id="t-547"></a>
### T-547 — Dấu *đã kiểm* phải tính đủ những file mà bộ kiểm đọc

**Vì sao.** T-536 gắn kết quả kiểm vào mã băm của *những file bộ kiểm đọc*, nhưng danh sách ấy viết tay và thiếu. Người duyệt độc lập (2026-12-24, phiên mới, Opus high) thử trong bản
chép: làm hỏng dòng giờ nhận ship ở `master_plan/shop-facts.md`, hay bỏ một migration, thì bộ kiểm thật đỏ mà cổng vẫn PASS cả bốn phần. `shop-facts.md` giữ giá và giờ bán, nên đây
đúng là loại *xanh mà chưa kiểm* của F-092. Không test nào canh danh sách ấy.

**Đọc:** `scripts/gate-stamp.sh`, `scripts/verify.sh`, `scripts/gate-stamp.test.sh` · ADR-178 · F-092 · `scripts/be-check.sh`, `scripts/db-check.sh`, `scripts/reconcile.sh`, `db/seed/*.pl` và test
Go (chúng đọc file nào).

**Được sửa:** các script và test ở trên, `scripts/commit-msg.test.sh`, ADR-178, `work/findings.md`. **Không đụng:** hook `commit-msg`, các bộ kiểm. Thêm giữa chừng, 2026-12-24:
`scripts/db-check.sh` (chế độ `--sh-only`), `QC-07` và một hàng ở `CLAUDE.md` §5, vì bản chép cho thấy các khối `sh` của quy ước code soi cả `be/` và `fe/`.

**Đã đo** (2026-12-24): 60 ngày qua có 45 commit sửa `shop-facts.md`, 13 commit chạm những mục bộ kiểm đọc. Băm cả file thì mỗi lời mới của chủ quán bắt chạy lại 14 phút.

**Acceptance** (viết 2026-12-24, trước khi sửa):
- A1 — Đổi một dòng ở mục nào của `shop-facts.md` mà bộ kiểm đọc, hay ở bất kỳ file nào khác mà `be`, `db` hay một file test đọc, thì phần ấy hết dấu và cổng nói *CHƯA KIỂM*; hoặc phép kiểm
  đọc file ấy chạy lại ở mọi lượt. Đổi các mục không ai đọc thì không phần nào mất dấu. (Bản đầu viết *mục 1–4*; phép thử ở A2 cho thấy còn mục 5.3, 8.4, 8.10, nên sửa câu này.)
- A2 — Danh sách được chứng minh đủ: `be-check.sh`, `db-check.sh` và mọi `scripts/*.test.sh` chạy xanh trong một bản chép chỉ có đúng những file đã khai.
- A3 — Có test canh về sau: một bộ kiểm hay test Go nêu một đường dẫn của repo chưa khai thì `gate-stamp.test.sh` đỏ và nêu tên file ấy. Miễn trừ nào cũng có lý do.
- A4 — Chỉ còn một danh sách: thêm đầu vào mới không phải nhớ sửa chỗ thứ hai.
- A5 — Bỏ từng dòng khai riêng của các file test, hay bỏ miễn trừ rebase ở hook `commit-msg`, thì có test đỏ.
- A6 — Có người sửa code trong lúc phần khác đang chạy thì cổng không nói *đã kiểm* theo ảnh chụp cũ.
- A7 — `./scripts/gate.sh --full` xanh; người không viết duyệt lại.

**Đã kiểm 2026-12-24** (Claude viết):
- A1 → `scripts/gate-stamp.test.sh` ca 5 và 11; `scripts/gate.test.sh` ca 14 cho hai bước tĩnh.
- A2 → `gate-stamp.sh export` rồi chạy trong bản chép: `be-check` PASS 42/42 gói, 324 giây. `db-check` có 454 dòng PASS; 12 dòng đỏ đều thuộc hai nhóm cố ý không khai: khối `sh`
  của quy ước code, và tên test hành vi ở `be/` mà Gate 1i chấm mọi lượt. 25 file test chạy trong bản chép ở mọi lượt, nên tự chứng minh.
- A3 → `scripts/gate-stamp.test.sh` ca 12. Bỏ lần lượt 24 dòng khai của `be` · `fe` · `db`: `audit` đỏ ở 21; ba dòng còn lại là chính thư mục và script của bộ kiểm, ca 5 giữ.
- A4 → `declared()` là danh sách duy nhất; hằng số `TOPS` đã bỏ.
- A5 → `scripts/gate.test.sh` ca 13 (file test đọc file chưa khai), `scripts/commit-msg.test.sh` tầng D (commit giữa lúc rebase). Phá bảy chỗ mới, mỗi chỗ làm ít nhất một ca đỏ.
- A6 → `scripts/gate.test.sh` ca 14: sửa `be/` lúc `db` đang chạy, lúc `fe` đang chạy, và sửa đầu vào của `db` lúc `be` đang chạy.

**Duyệt độc lập 2026-12-24** (phiên phụ `duyet`, Opus high, commit `b8c6afcb`): nhập được, ba điểm nên sửa, đã sửa cả ba.
- Commit xong, cây sạch, hay chạy `--only`, thì khối `sh` của quy ước code không chạy mà cổng vẫn nói *đã kiểm*. Nay `verify.sh` chạy chúng ở mọi chế độ; `scripts/gate.test.sh` ca 14 giữ
  cả hai đường.
- `audit` bỏ sót đường dẫn trong `${BIEN:-duong/dan}`. Nay thấy (`scripts/gate-stamp.test.sh` ca 12); `quality/invariants.md` thành miễn trừ có lý do. Hai dạng còn lọt ghi ở đầu `gate-stamp.sh`.
- Ca *cây thật của repo* ở `scripts/check-write-paths.test.sh` xanh cả khi thiếu `be/`. Nay đòi đúng chữ `PASS`.
- Biết mà chấp nhận: `be` phụ thuộc `docs/product/2-db/`, nên sửa một câu ở đó cũng đòi chạy lại `be`.
- A7 → `./scripts/gate.sh --full` xanh 2026-12-24 trên chồng T-547, T-539, T-543: `be` 42/42 gói, `db` 71 bước, 25 file test. Phần sửa sau lượt duyệt do người viết tự kiểm, chưa có người thứ hai đọc.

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

**Đã kiểm 2026-12-24.** Thi công: phiên phụ, Sonnet high. Duyệt: Claude (Opus), đọc diff và chạy lại cổng.
- A1 — chủ repo đẩy `b32ca2d3`, [lượt 51571523241](https://github.com/pythongdev/lear_AI_engerring_system/actions/runs/51571523241) xanh đủ năm job, 11 phút 25 giây.
- A2 — lượt xanh như trên. [Lượt 51711381450](https://github.com/pythongdev/lear_AI_engerring_system/actions/runs/51711381450), 2026-12-25, nhánh thử `thu-do-ci` thêm một file test thoát mã 1:
  chỉ job "Test của script" đỏ (`1/28 file đỏ: zz-thu-do.test.sh`), bốn job kia xanh. Nhánh thử đã xoá.
- `.github/workflows/gate.yml` đã qua `actionlint` 1.7.12, trừ một lời: bản ấy chưa biết nhãn `ubuntu-26.04`.
- A3 — container Ubuntu 26.04, bản clone sạch: cổng tĩnh xanh; `fe-check: PASS` 233 giây; 25/25 file test; thêm `db-check: PASS` 604 giây và `be-check: PASS` 42/42 gói, 323 giây.
  `be` lúc đầu đỏ hai test vì máy để giờ UTC. `be-check.sh` nay chạy Go ở múi giờ quán, có ca test canh; phần gốc ở `be/` là T-549 (F-094).
- A4 — `concurrency` có `cancel-in-progress`, `timeout-minutes` 15–40, cache Go và npm, `fe` · `test` · `be` · `db` là bốn job riêng. Đã chạy trên GitHub ở A1, A2; việc tự dừng lượt cũ chưa gặp lần nào.
- Container thử là arm64, máy của GitHub là x86_64: chỗ khác nhau ấy chỉ lượt đẩy thật mới cho biết.

**Hai lượt đẩy đầu, 2026-12-24.** Lượt 51552336362 và 51559675921: `static`, `fe`, `be`, `db` xanh; `test` đỏ đúng một ca, `brief.test.sh` E3 (dòng dài 286 byte, trần 210).
- Nguyên nhân: `length()` của gawk ở locale UTF-8 đếm ký tự, của awk macOS và mawk đếm byte. Tái hiện bằng gawk 5.3.2 trên code chưa sửa: đúng 286 byte.
- Sửa: ba chỗ cắt chữ tiếng Việt (`short_lines` và mục Unknowns ở `brief.sh`, `short` ở `check-doc-status.sh`) chạy awk với `LC_ALL=C`. Hai lỗi cùng gốc sửa kèm: câu trích
  bị cắt giữa chữ; `[-—:]` ăn hai byte đầu của dấu “. Ca mới U4b, 15. Ba awk ra cùng số byte: 196, 104, 143.

<a id="t-569"></a>
### T-569 — Không để ống lệnh gãy sớm đổi kết luận của script

**Vì sao.** Dưới `pipefail`, `printf … | grep -q` trả *hỏng* khi `grep` thấy chữ rồi thoát trong lúc bên trái còn đang ghi. 2026-12-25 (T-549) hai file test đỏ vì thế, chạy lại thì
xanh. Cùng khuôn ở `scripts/hooks/commit-msg`: commit 3000 file code chưa kiểm lọt cả 5/5 lần thử, 5 file và 200 file thì bị chặn đúng. Chi tiết: F-095.

**Được sửa:** `scripts/`. **Không đụng:** luật của cổng, điều mỗi ca test chấm.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Không còn `| grep -q` ở script nào chạy với `pipefail`; chuỗi lệnh trong `sh -c` (không có `pipefail`) thì để nguyên.
- A2 — Commit 3000 file code chưa kiểm bị hook từ chối; có ca test, đỏ trên hook cũ.
- A3 — Phần `test` xanh ba lượt liền khi máy đang tải nặng; `./scripts/gate.sh --full` xanh.

**Đã kiểm 2026-12-25** (Claude Opus làm, chưa có người thứ hai đọc).
- A1 — `git grep -nE '\| *grep .*-[a-zA-Z]*q' -- scripts` chỉ còn bảy dòng `sh -c`, một chú thích, và một dòng ở `clean-up.sh` (đếm bằng `grep -c`, không thoát sớm).
- A2 — ca "3000 file code chưa kiểm vẫn bị chặn" ở `commit-msg.test.sh`: hook cũ đỏ (thoát 0), hook mới xanh.
- A3 — 11 file test có đụng tới, chạy cùng lúc, ba lượt liền trong khi `db-check` đang chạy: xanh cả, tải 42–46 trên máy 8 nhân.
- Đưa lên nền mới 2026-12-29 (Claude): sửa thêm năm chỗ cùng khuôn viết sau 25/12, hai ở `db-check.sh`, ba ở `pre-commit.test.sh`; lệnh ở A1 lại chỉ còn các dòng `sh -c`, một chú thích và chỗ đếm `grep -c` của `clean-up.sh`. `./scripts/gate.sh --full` xanh trên nền `c014887c`: be, db và 27 file test chạy thật.

<a id="t-549"></a>
### T-549 — Backend viết mọi mốc giờ theo múi giờ quán, máy đặt ở đâu cũng vậy

**Vì sao.** T-539 (2026-12-24) chạy bộ test backend trên Linux để giờ UTC: hai test đỏ vì Go viết mốc giờ theo múi giờ của **máy**, còn PostgreSQL viết theo múi giờ
quán. Hai chuỗi cùng một thời điểm, nên hôm nay không sai số nào và mọi máy đang chạy đều ở giờ Việt Nam. `docs/product/1-system-design/02-thoi-gian-ngay-ban.md` đòi *múi giờ của quán, ở
mọi tầng*. Chi tiết: F-094.

**Đọc:** F-094 · `be/cmd/server/main.go`, `be/cmd/khoitao-chu-quan/main.go` · `scripts/be-check.sh` (dòng `export TZ`) · `be/cmd/server/t447_don_gap_test.go`,
`be/internal/don/vet_cua_test.go`.

**Được sửa:** `be/cmd/`, `be/internal/testhelper/`, hai file test trên, `scripts/be-check.sh`, `scripts/be-check.test.sh`. **Không đụng:** hợp đồng API, migration.

**Acceptance** (viết 2026-12-24, trước khi sửa):
- A1 — Server chạy với `TZ=UTC`: `urgent_since` ở phản hồi của `POST /orders/{id}/urgency` giống từng ký tự với `active_orders`, đuôi `+07:00`.
- A2 — Bỏ dòng `export TZ` trong `be-check.sh` rồi chạy `TZ=UTC ./scripts/verify.sh --only be`: xanh. Ca test canh dòng ấy đổi theo.
- A3 — `BANHCUON_SHOP_TZ` không phải một múi giờ có thật thì server không khởi động và nói rõ biến nào sai.

**Đã kiểm 2026-12-25** (Claude Opus làm, chưa có người thứ hai đọc; L1 không bắt buộc).
- A1 — `TestI004_DonGapDungDauHangVaDemVaoLuot` xanh ở `TZ=UTC`. `TestQC06_MayUTCVanVietGioQuan` chạy đúng `main()` ở `TZ=UTC`: trước khi sửa lệch 7 giờ, sau khi sửa đúng giờ quán.
- A2 — `TZ=UTC ./scripts/verify.sh --only be`: `be-check: PASS`, 42/42 gói, 307 giây. `be-check.test.sh` nay đỏ nếu script ghim lại múi giờ.
- A3 — `TestQC06_MuiGioSaiThiKhongKhoiDong`: `Asia/Ha_Noi` và `Local` đều bị từ chối, lời báo nêu tên biến và giá trị.
- Ngoài phạm vi viết ban đầu: thêm `be/internal/platform/postgres/mui_gio.go` để hai chương trình và bộ test dùng chung một hàm; luật ghi ở `QC-06`. Hai file test nêu ở
  *Được sửa* không phải đổi.

<a id="t-570"></a>
### T-570 — Khoản mua chưa ghi là thứ gì không trừ vào lãi lần thứ hai

**Vì sao.** Chủ repo 2026-12-25: *"sửa chỗ tiền rau bị trừ hai lần"*. Bản TQ3-21 trừ khoản mua thuộc mục có theo dõi lượng mà chưa gắn thứ nào vào *chi khác*;
ngày có ghi lượng dùng của thứ ấy thì tiền bị trừ thêm lần nữa theo lượng dùng.

**Acceptance** (viết trước khi sửa code):
- A1 — Khoản mua thuộc mục có theo dõi lượng không trừ vào lãi ngày nào, dù đã gắn thứ hay chưa; nguyên liệu chỉ trừ theo lượng dùng. Xăng xe và loại không theo dõi lượng vẫn trừ như cũ.
- A2 — Khoản chưa gắn thứ được nêu tên mục và số tiền ở đúng ngày trả; dòng nguyên liệu của ngày ấy không bao giờ là *đã chốt*.
- A3 — Trang Quản lý hôm nay nói khoản nào chưa trừ, vì sao và sửa ở đâu; không nói lãi cao hơn thật chỉ vì khoản này. 390 px, sáng và tối.
- A4 — `I-054` và câu đối chiếu `I-054/1` theo luật mới; file chứng minh vẫn kêu.

**Đã làm 2026-12-25** (Claude viết; phiên phụ `duyet` duyệt, không lỗi chặn, nêu bốn chỗ câu chữ trên màn; bốn chỗ sửa sau lượt duyệt, chỉ ở FE và tài liệu).

| Acceptance | Bằng chứng |
|---|---|
| A1, A2 | `TestI054_LoiLaiNgayTruMoiKhoanDungMotLan` (PostgreSQL thật; ngày 12/6 vừa có khoản chưa gắn vừa có lượng dùng) · `TestI054_LaiBangTienBanTruMoiKhoan` |
| A3 | `fe/src/app/chu-quan/loi-lai-ngay.test.tsx` (ba ca mới); chụp ở 390 px sáng và tối với dữ liệu giả, rộng 390, không lỗi trang |
| A4 | `./scripts/verify.sh --only db`: `db/reconcile/i054.sql` rỗng trên dữ liệu đúng, `proof/i054_1.sql` vẫn kêu |

**Giới hạn.** Trang chỉ đọc ngày bán hiện tại, nên khoản ghi lùi cho hôm trước không được nhắc trên màn. Khoản trả từ két của ngày đã đối soát thì không gắn thứ được nữa.

<a id="t-563"></a>
### T-563 — Cửa ghi tiền thưởng, có số ngày chia

**Vì sao.** Chủ repo 2026-12-24 muốn lãi ngày trừ tiền thưởng và chọn được số ngày chia lúc ghi (`master_plan/shop-facts.md` §8.6 điểm 15, 16). Bảng `holiday_bonus`
có từ trước, nhưng app chỉ đọc nó qua `GET /staff-payments`, chưa có cửa ghi (ADR-150 điểm 8).

**Acceptance** (test trước):
- A1 — Chủ quán ghi được một khoản thưởng: ai, bao nhiêu, ngày trả, chia mấy ngày (mặc định 1). Sửa có lý do và vết, không xoá hẳn. Vai khác bị từ chối.
- A2 — Khoản thưởng vẫn trừ két của ngày trả, cả khoản, đúng một lần (I-021, I-028); số ngày chia chỉ đổi lãi ngày (ADR-182 điểm 6, 7).
- A3 — Chỗ ghi ở hồ sơ người làm tại `/chu-quan/nhan-vien`, 390 px. Test.

**Chưa rõ.** Tạm ứng cũng chưa có cửa ghi; chủ repo chưa hỏi, nên hỏi trước khi làm kèm.

**Đã làm 2026-12-25** (Claude viết; phiên phụ `duyet` duyệt, không lỗi chặn. Sau lượt duyệt chỉ đổi chỗ câu báo *Đã ghi thưởng* ở FE và thêm
`spread_days` vào danh sách cột của `db/scenario/yc.sql`).

| Acceptance | Bằng chứng |
|---|---|
| A1 | `TestI028_T563_HinhKhoanThuongTruocQuyen` · `TestI028_T563_ChuQuanGhiSuaThuongCoVet`; ca vết `holiday_bonus` ở `be/internal/don/vet_cua_test.go`; `db/tests/t563_bonus_spread_days.sql` |
| A2 | `TestI021_T563_ThuongTruKetNgayTraCaKhoanVaKhoaSauDoiSoat` · `db/tests/i028_advance_and_bonus_name_a_worker.sql` |
| A3 | `fe/src/app/chu-quan/nhan-vien/nhan-vien-thuong.test.tsx` (14 ca); đo ở 390 px sáng và tối |

**Chưa có test:** bước lùi của migration từ chối khi đã có khoản chia nhiều ngày.

<a id="t-555"></a>
### T-555 — Bỏ trang Tổng quan cũ, `/chu-quan` chuyển thẳng sang Quản lý hôm nay

**Vì sao.** T-551 đã bày Quản lý hôm nay theo bản thử v3, nên hai trang cùng bày một ngày bán. Chủ repo 2026-12-24 thôi làm trang Tổng quan.

**Acceptance** (viết 2026-12-24, trước khi sửa):
- A1 — Mở `/chu-quan` thì tới `/chu-quan/hom-nay`; `?ky=tuan` và `?ky=thang` giữ được, `ky` lạ và tham số khác thì bỏ.
- A2 — Menu chủ quán không còn mục *Tổng quan*; *Quản lý hôm nay* đứng đầu và sáng khi ở trang ấy.
- A3 — Không link hay câu chữ nào trên màn còn dẫn tới trang Tổng quan.
- A4 — Gỡ trang, khối *Cần chú ý* và kỳ *Hôm nay* của phần kỳ; mỗi cờ ở bảng dưới có chỗ báo ở trang mới, mỗi chỗ có ca test.
- A5 — Test của các khối còn sống vẫn giữ; có test chuyển hướng.
- A6 — `01-khung-fe.md` §1, §2, §4, ADR-175 và sổ lane nói đúng trang đang chạy.
- Không đổi: chuỗi `/chu-quan` là tên khung (đăng nhập, `KhungTheoVai`, chat), backend, hợp đồng, quyền vào Vận hành của vai quầy.

**Bảng cờ của khối *Cần chú ý*** (cột cuối là phần T-555 phải thêm):

| Cờ backend | Chỗ báo ở Quản lý hôm nay | Thêm ở T-555 |
|---|---|---|
| chưa nhập số tối thiểu (`sales_progress`) | *Lúc này*, dòng *Tiến độ bán* | — |
| POS chưa khai số người (`workers_present`, `shortages.workers`) | nhãn khối *Con người* | — |
| thiếu người (`short`) | nhãn *Thiếu N người* khối *Con người*; ngăn có lối *Mở Nhân viên* | — |
| nguyên liệu nên kiểm tra (`check_reminder`) | *Cần làm bây giờ*; nhãn trong ngăn *Nguyên liệu* | tên từng thứ ở dòng nhắc, trước chỉ có số đếm |
| món khách tại quán chưa ra đủ (`menu_items`, `missing_portions` nhóm `in_store`) | *Lúc này*: *Bánh còn thiếu*, sơ đồ bàn, ngăn *Món cần làm* | dòng riêng khi bảng bàn đọc lỗi |
| phần của đơn giao, đến lấy, đặt trước chưa ra (`missing_portions` nhóm `online`) | trước chỉ nằm trong tab *Đơn hẹn giờ* của ngăn | dòng riêng ở *Lúc này*; câu hết giờ thôi nói *bếp không còn món nào* khi còn phần này |
| ngày chưa đối soát (`unreconciled_dates`) | ô *Chưa đối soát* và thẻ *Đối soát* của phần kỳ; nhãn khối tiền từ 11:00 | — |
| R1, tiền của ngày giảm | *Tổng kết ngày* từ 11:00: *Tiền giảm X% so với hôm qua* | — |
| R2, kênh bán của ngày giảm từ 20% | chưa có chỗ nào | *Tổng kết ngày* từ 11:00 và ngăn *Đã bán hôm nay* |
| R3, còn dùng ít hơn số ngày muốn đủ | nhãn *Mua ngay*, *Mua thêm* khối *Nguyên liệu*; đề xuất của phần kỳ | — |
| R4, R5 | của ngày: hai dòng *thiếu người*, *chưa nhập số tối thiểu* ở trên; của tuần, tháng: đề xuất của phần kỳ | — |
| một nguồn đọc lỗi | từng khối tự báo nguồn của mình | — |

**Bằng chứng.**
- A1: `chuyen-huong.test.tsx`; Playwright 390 px sáng và tối, bốn đường (`/chu-quan`, `?ky=thang`, `?ky=tuan&x=1`, `?ky=la`) tới đúng chỗ, đăng nhập bằng form đi
  `/chu-quan` → `/chu-quan/hom-nay`, vai quầy vẫn mở được Vận hành. A2: `chu-quan.test.tsx`, và menu đo trên trình duyệt: ba lối trực tiếp, mỗi lối cao 44 px.
- A3: `tong-ket.test.tsx`, `hom-nay.test.tsx` (bước số tối thiểu dẫn tới ô ở *Lúc này*). A4: `canh-bao.test.tsx`, mười ca theo bảng trên.
- Không tràn ngang ở mọi ảnh. Bộ chụp, ảnh: `../lean_wt/_claude_logs/T-555/`.
- Kịch bản quầy `e2e/luong-quay.mjs` (T-540) từng chờ đăng nhập xong ở `/chu-quan`, nay chờ `/chu-quan/hom-nay`; `./scripts/e2e.sh` ba luồng xanh 2026-12-24.

**Ca test đã bỏ** (nói riêng về trang cũ):
- `can-chu-y.test.tsx`, cả 14 ca của khối *Cần chú ý* (T-408, T-412, T-416, T-510); phần cờ nào báo ở đâu thay bằng `canh-bao.test.tsx`.
- `tong-quan.test.tsx`, ca đầu trang bày thứ, ngày, giờ đọc và ca một nút đọc lại mọi nguồn: `hom-nay.test.tsx` đã có ca tương đương; ca *chưa có dữ liệu thì không
  bịa giờ đọc* dời sang đó.
- `tong-ket-ky.test.tsx`: ca T-407 *kỳ Hôm nay dẫn sang sổ của ngày ấy*, và vế kỳ `day` ở các ca chọn kỳ.

**Khác trang cũ, có chủ ý.** Trang cũ có lối mở thẳng một nguyên liệu ở Khoản chi (`?thu=`) khi chỉ một thứ cần kiểm tra; trang mới dẫn tới khối *Nguyên liệu*, trong
ngăn có lối *Mở Khoản chi* chung.

**Còn lại cho chủ repo.** `_components/tong-quan.tsx` và `_components/can-chu-y.tsx` không ai dùng nữa, chỉ còn một dòng ghi chú, vì phiên AI không được chạy lệnh xoá.

<a id="t-554"></a>
### T-554 — Ghi lời chủ repo về lời lãi trong ngày

**Vì sao.** Chủ repo 2026-12-24 trả lời *"có"* cho câu hỏi mà `TQ3-17` đang phải đi hỏi. Không ghi vào owner thì bước ấy hỏi lại, hoặc tự chọn.

**Acceptance** (viết 2026-12-24, trước khi sửa):
- A1 — `master_plan/shop-facts.md` §8.6 có lượt mới đủ câu hỏi, nguyên văn lời, ngày, người nói; bảng §7.1 có dòng của lời ấy.
- A2 — `TQ3-17` A2 thôi *hỏi chủ repo* về ba khoản; không chỗ nào khác còn nói ba khoản chưa có lời.
- A3 — Vế lời không nói (khoản chi lớn trừ một ngày hay chia nhiều ngày) là câu mở **U-156**, không ai chọn hộ.
- A4 — Marketing vẫn là tiền riêng, không vào phép đếm két (`U-093`, `I-021`, `I-029` không đổi).

**Bằng chứng.** Tìm `thưởng`, `marketing`, `không theo dõi` cạnh `lãi` ở `master_plan/`, `docs/`, `quality/`, `work/`: chỉ còn các chỗ đã sửa. Hai câu *còn chờ
lời* về lãi/lỗ ngày ở `I-029` để nguyên, vì gỡ chúng là A3 của `TQ3-17`. `./scripts/gate.sh` xanh.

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

**Đã kiểm 2026-12-24.** Thi công: phiên phụ `thi-cong`, Sonnet high. Duyệt: phiên chính (Opus medium) đọc cả diff, chạy lại ba luồng trên `P4A-01` sau T-551, vá một chỗ.
- A1 → `e2e: PASS — ba luồng xanh (81 giây)`, 18 bước. Tiền cuối: bàn QR 21.000đ, đơn giao 34.000đ, bàn quầy gọi 17.000đ, két 55.000đ không lệch, Tổng kết 72.000đ.
- A2 → cài lại lỗi T-518 thì đỏ ở luồng 1 bước 7, lỗi T-517 thì đỏ ở luồng 1 bước 4 (phiên phụ chạy, trên bản trước khi nối lên T-551).
- A3 → `scripts/e2e.test.sh`: cổng và project riêng, dọn sạch khi xanh, đỏ, migrate hỏng, backend chết, TERM. Một lượt thật chạy cạnh `make dev`, số dòng của database dev không đổi.
- A4 → hai lượt đỏ ở A2 in đủ luồng, bước, mong đợi, thấy, đường dẫn ảnh.
- Phiên chính vá: `e2e.sh` từng dùng `fe/node_modules` có sẵn dù lệch `package-lock.json`, nên có thể kiểm trên thư viện cũ. Nay so với bản khoá, lệch thì `npm ci` trong bản chép; có ca test.
- Chọn: giao xong, khai và đếm két, ký ngày gọi thẳng API vì chưa có màn. Chưa thử trên Linux và Ctrl+C gõ tay.
- Thấy thêm, chưa mở việc: database vừa dựng chưa có thống kê thì trang Vận hành đọc chậm vài giây (kịch bản chạy `ANALYZE` sau khi mồi); thẻ bàn ghi *Tiền đơn 0đ* khi khách đã gọi mà chưa đem ra.

<a id="t-548"></a>
### T-548 — Thiết kế đăng nhập Google cho người làm

**Đã làm 2026-12-25 (Claude).** Chủ repo so bản nháp với ADR-135 rồi chốt hướng thứ ba: trang nhân viên riêng, Google mới thì chờ duyệt, người có
mật khẩu tự gắn. Lời ở `master_plan/shop-facts.md` §8.8 *lượt tám*, thiết kế ở `docs/decisions.md` **ADR-183** (thay ADR-135). Chưa đổi code; thi công
là T-565 … T-568. Chưa có người thứ hai đọc ADR-183: phiên nhận T-566 đọc phản biện nó trước khi viết lược đồ.

**Mã nháp của Codex** ở nhánh `T-548-google-nhap`, commit `ef228644` (nền `ab731b3d`, 2026-11-03; mới build và vet backend, chưa ai duyệt) theo thiết kế
khác. **Chỉ đọc tham khảo, không nhập:** nó đụng nhánh chung ở 14 file. Đáng đọc: tách `openLoginSession` ở `be/internal/taikhoan/google.go`, trigger vết ở
migration `20261101120000_google_work_access`, các ca ở `be/internal/khach/t278_work_google_test.go`.

<a id="t-565"></a>
### T-565 — `/dang-nhap` thành trang của khách, nhân viên có địa chỉ riêng

**Vì sao.** Chủ repo 2026-12-25: *"làm trang đăng nhập cho nhân viên riêng . còn ai dùng trang đăng nhâpj mặc định là khách"*, và chọn *"Đổi: /dang-nhap là khách"*.

**Đọc:** `docs/decisions.md` ADR-183 điểm 8 · `docs/product/4-fe/01-khung-fe.md` §1, §2 (dòng `/dang-nhap`, `/khach/dang-nhap`) · skill `fe-nhat-quan` ·
`fe/src/components/tai-khoan/`, `fe/src/components/khach/`, `fe/src/lib/khach/session.ts`.

**Được sửa:** route và liên kết ở `fe/src/`, test của chúng, `docs/product/4-fe/01-khung-fe.md`, `scripts/e2e.sh`, `docs/command/tai-khoan-dev.md`,
`docs/command/ket-boi-iphone.md`. **Không đụng:** backend, hợp đồng, nút Google của người làm (T-568), nội dung hai form.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — `/dang-nhap`, `/dang-ky` mở form khách; `/nhan-vien/dang-nhap`, `/nhan-vien/dang-ky` mở form người làm. Test FE.
- A2 — `/khach/dang-nhap`, `/khach/dang-ky` chuyển sang địa chỉ mới, giữ query. Test FE.
- A3 — Khung người làm hết phiên, đăng xuất, đổi mật khẩu xong đều về `/nhan-vien/dang-nhap`; khách về `/dang-nhap`. `grep` không còn liên kết nội bộ tới địa chỉ cũ.
- A4 — Trang khách có liên kết nhỏ sang trang nhân viên. Thanh tab khách vẫn sáng đúng mục ở địa chỉ mới.
- A5 — 390 px, sáng và tối: không cuộn ngang ở bốn trang. `./scripts/gate.sh` xanh.

**Đã làm 2026-12-25 (Claude, Opus medium).** Chủ repo cùng ngày xác nhận ba điều suy ra ở ADR-183 (Google vẫn phải tick đứng quầy, tự gắn phải gõ lại mật
khẩu, trang đăng ký cũng tách): *"ba điều đó đúng ý tôi"*. Thêm vào phạm vi: `fe/next.config.ts` (chuyển hướng) và địa chỉ ở `danh-gia-cac-trang.md`.
- A1, A4 → `fe/src/app/nhan-vien/dia-chi-dang-nhap.test.tsx`, `fe/src/components/khach/thanh-tab-khach.test.tsx`.
- A2 → test khai báo cùng file; bản build thật: `/khach/dang-nhap?ban=3&x=a%20b` trả 307 tới `/dang-nhap?ban=3&x=a%20b`, `/khach/dang-ky?ban=3` tới `/dang-ky?ban=3`.
- A3 → `khung-theo-vai`, `vao-thang`, `tai-khoan`, `nhieu-tab`, `khach.test.tsx`; `grep` địa chỉ cũ chỉ còn ở dòng chuyển hướng và test của nó.
- A5 → Chromium 390 px, bốn trang, sáng và tối: `scrollWidth` 390.

<a id="t-566"></a>
### T-566 — Bảng giữ Google của tài khoản người làm

**Đọc:** ADR-183 điểm 2, 4, 5 · `quality/invariants.md` I-018, I-033, I-035 · `docs/product/2-db/01-quy-uoc-du-lieu.md` · `docs/product/2-db/07-thu-tu-migration.md`.

**Được sửa:** một migration mới, `db/tests/`, `db/reconcile/`, tài liệu lát mới ở `docs/product/2-db/`, `quality/invariants.md`, mã sinh sqlc. **Không đụng:** bảng khách, cửa HTTP.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- B1 — Test viết trước lược đồ, đỏ vì chưa có bảng. Âm: trùng `sub`, trùng tài khoản, `sub` rỗng, vai ghi UPDATE hay DELETE ⇒ bị từ chối.
  *Sửa 2026-12-25 sau phản biện ADR-183, trước khi viết lược đồ:* vai ghi được UPDATE đúng cột `released_at`, một lần; khỏi tài khoản đã duyệt thì chỉ chính chủ hoặc chủ quán (`U-157`).
- B2 — Dương: tài khoản `cho_duyet` không mật khẩu có liên kết; một `sub` đứng ở cả bảng khách và bảng người làm; khách xoá tài khoản thì liên kết người làm còn nguyên.
- B3 — Gắn vào tài khoản đã có thì để lại vết với đúng người; tạo cùng lúc với tài khoản thì không bịa vết.
- B4 — Mệnh đề mới ở `quality/invariants.md` có câu đối chiếu; đường lùi từ chối khi bảng có dòng.
- B5 — `./scripts/verify.sh --only db` và `./scripts/gate.sh` xanh; người không viết duyệt diff.

**Đã làm 2026-12-25 (Claude, Opus medium).** Phiên phụ `duyet` đọc phản biện ADR-183 trước; nó bắt được `sub` kẹt ở yêu cầu bấm nhầm (nay có `released_at`) và hai
câu đối chiếu kêu nhầm (`I-033/6`, `I-033/13`). Lược đồ: `docs/product/2-db/48-luoc-do-google-nguoi-lam.md`. `U-157` (ai gỡ được Google) chủ repo đáp trong lúc làm: cả hai; luật vào cùng migration.
- B1, B2, B3 → `db/tests/i033_staff_google_identity.sql`: chạy trước lược đồ thì đỏ `relation "account_google_identity" does not exist`, sau lược đồ thì xanh.
- B4 → `I-033/16` … `I-033/18` và tám file lỗi cài mới; ngày mẫu có hai ca hợp lệ; `db-check` khối T-566 chứng minh đường lùi từ chối khi có liên kết.
- B5 → `db-check` 75 bước, 87 file test; `be-check` 42/42 gói; `./scripts/gate.sh --full` xanh. Phiên phụ `duyet` thứ hai duyệt diff: lược đồ và quyền đúng, không deadlock;
  nó bỏ thử từng luật và thấy sáu vế không test nào canh, cả sáu đã có ca hoặc file lỗi, hai ca hai kết nối chuyển sang C15.

<a id="t-567"></a>
### T-567 — Cửa Google cho người làm và cửa tự gắn

**Đọc:** ADR-183 điểm 1, 3–7 · ADR-109 điểm 7 · `docs/product/3-be/01-hop-dong-api.md` · `docs/product/3-be/02-vai-va-quyen.md` · `be/internal/taikhoan/`, `be/internal/google/`.

**Được sửa:** `be/internal/taikhoan/`, `be/internal/apierr/`, `be/cmd/server/router.go`, hợp đồng và ma trận quyền, type sinh ở `fe/src/lib/api/schema.ts`. **Không đụng:** `POST /customer-sessions/google`, `be/internal/khach/`.

**Acceptance** (viết 2026-12-25, trước khi sửa; mỗi dòng ít nhất một test chạy PostgreSQL thật):
- C1 — Google lạ ⇒ 202, một tài khoản `cho_duyet` và một liên kết, không `person`, không cookie, không trực quầy kể cả khi gửi `tai_quay`. Hai lời gọi cùng lúc ⇒ vẫn một tài khoản.
- C2 — Chủ quán duyệt xong, bấm Google lại ⇒ có phiên đúng vai; đọc phiên hiện tại chạy được khi tài khoản không có mật khẩu.
- C3 — Chờ duyệt, bị từ chối, bị khoá ⇒ đúng mã lỗi, không phiên nào, không phiên khách. Khoá tài khoản ⇒ phiên mở bằng Google hết hiệu lực.
- C4 — Gmail trùng tài khoản khác ⇒ `email_taken`, không nối, không để lại dòng mồ côi.
- C5 — Tự gắn: đúng mật khẩu ⇒ được; sai mật khẩu, `sub` của người khác, tài khoản đã có Google khác, chưa đăng nhập ⇒ bị từ chối; gắn lại đúng `sub` ⇒ không thêm dòng.
- C6 — `tai_quay` bằng Google khép khoảng người trước, mở khoảng người này trong cùng giao dịch.
- C7 — Tài khoản đang có mật khẩu tạm vào bằng Google ⇒ `must_change_password=true`.
- C8 — `./scripts/verify.sh --only be` và `./scripts/gate.sh` xanh; người không viết duyệt diff.

*Thêm 2026-12-25 từ phản biện ADR-183 ở T-566 (phiên phụ `duyet` đọc code, chưa chạy):*
- C9 — Hai lời gọi Google lạ cùng lúc ⇒ **cả hai** trả 202. Chúng va ở `account_email_key`, nên phải tra lại `sub` rồi mới kết luận `email_taken` (khuôn `be/internal/khach/google.go`).
- C10 — Tự gắn khi `sub` đang ở tài khoản `cho_duyet` hay `tu_choi` ⇒ nhả rồi gắn, một giao dịch, vết mang tên chính chủ. Duyệt một tài khoản không còn mật khẩu lẫn Google ⇒ bị từ chối.
- C11 — Tài khoản chỉ có Google gọi đổi mật khẩu hay tự gắn ⇒ mã lỗi có tên, không phải `internal_error` (`changePassword` đang trả thẳng `pgx.ErrNoRows`).
- C12 — Cửa tự gắn đếm lần sai mật khẩu chung bộ đếm với đăng nhập.
- C13 — Tên Google rỗng hay quá 100 ký tự, Gmail có chữ hoa ⇒ vẫn tạo được yêu cầu, theo cùng cách chuẩn hoá của đường khách.
- C15 — Hai kết nối: giao dịch gắn mở trước lúc tài khoản ra đời vẫn để lại vết; khoá, duyệt, nhả chen nhau ra đúng trạng thái và không deadlock. Mọi cửa duyệt, gắn, nhả, gỡ khoá dòng `account` trước rồi mới đọc hay sửa liên kết (nhả từ yêu cầu thừa thì khoá cả tài khoản của yêu cầu ấy); làm ngược là deadlock, đã thấy ở lượt duyệt T-566. Mốc nhả ghi `greatest(now(), created_at)`.
- C16 — Gỡ Google (ADR-183 điểm 9): chính chủ kèm mật khẩu, chủ quán với tài khoản hoạt động hay đang khoá ⇒ được, có vết, mọi phiên kết thúc `go_google`, khoảng trực quầy của phiên ấy xử như đổi mật khẩu. Có câu đối chiếu tìm phiên mở trước lần gỡ mà chưa kết thúc (khuôn `I-033/15`). Sai mật khẩu, người khác, chưa gắn Google, chưa có mật khẩu ⇒ bị từ chối đúng mã.
- C14 — Khoá tài khoản chen giữa lúc bấm Google ⇒ `account_not_active` (đọc `account` bằng khoá dòng rồi mới xét trạng thái).

**Đã làm 2026-12-25 (Claude, Opus medium).** Bốn đường mới, sáu mã lỗi, ô `google_linked`; hợp đồng 0.140.0. Phạm vi thêm `be/sqlc.yaml`, `db/reconcile/` (C16 đòi câu đối chiếu) và mười hai dữ liệu giả của test
FE thiếu ô mới. Test ở `be/internal/taikhoan/google_test.go`, chạy qua HTTP và PostgreSQL thật:
- C1, C13 → `TestI033_GoogleLaThanhYeuCauChoDuyet`; C1, C9 → `TestI033_HaiLanBamGoogleLaCungLucRaMotYeuCau`; C2, C11 → `TestI033_DuyetXongVaoBangGoogleKhongCanMatKhau`.
- C3 → `TestI033_GoogleCuaTaiKhoanKhongHoatDongBiTuChoi`; C4 → `TestI033_GmailTrungKhongTuNoi`; C5 → `TestI033_TuGanGoogleCanDungMatKhau`; C6 → `TestYC15_GoogleTaiQuayKhepNguoiTruocMoNguoiNay`.
- C7 → `TestI033_MatKhauTamVanPhaiDoiKhiVaoBangGoogle`; C10 → `TestI033_TuGanNhaKhoiYeuCauThua`; C12 → `TestI033_SaiMatKhauKhiTuGanDemChungVoiDangNhap`.
- C14, C15 → `TestI033_GoogleTranhVoiKhoaVaDuyet` (giữ khoá dòng, xếp hàng từng lời gọi rồi thả). Lượt duyệt 2026-12-25 (agent `duyet`) tìm ra hai ca chen còn hỏng, đã sửa và có test:
  gắn Google đang ở tài khoản đã duyệt deadlock với cửa gỡ hộ → `TestI033_GanGoogleCuaChuQuanKhongDeadlock`; phiên mở trong lúc lời gỡ hay khoá chờ làm vướng
  CHECK mốc kết thúc → `TestI033_PhienMoTrongLucChoGoVanBiKetThuc`. Vế *giao dịch mở trước lúc tài khoản ra đời* không cửa nào tạo ra được, luật nằm ở trigger T-566.
- **Duyệt lại 2026-12-25** (agent `duyet`, ở `7e8e0562`): phần sửa ổn. Cố ý để lại: đối chiếu `I-033/19` (và `/15`, cùng khuôn) có thể báo nhầm một phiên hợp lệ
  khi giao dịch đăng nhập mở trước lời gỡ mà lấy được khoá sau nó; khe rất hẹp, mới dựng được bằng SQL, chưa gặp qua HTTP. Thấy câu ấy kêu thì so hai mốc trước.
- C16 → `TestI033_GoGoogleKetThucMoiPhien`; câu đối chiếu `I-033/19` và file lỗi `i033_19.sql`.

<a id="t-568"></a>
### T-568 — Nút Google ở trang nhân viên, và chỗ tự gắn

**Đọc:** ADR-183 · skill `fe-nhat-quan` · `fe/src/components/khach/google.tsx` (`NutGoogle`, dùng lại) · `fe/src/components/tai-khoan/form-dang-nhap.tsx` ·
bản mẫu `docs/product/4-fe/thiet_ke/chu_quan/dang_nhap/dang-nhap.html` (vẽ theo ADR-135, chỗ nào khác thì ADR-183 thắng).

**Được sửa:** `fe/src/components/tai-khoan/`, chỗ dùng chung của `NutGoogle`, trang cá nhân của quầy, trạm và chủ quán, test, `docs/product/4-fe/01-khung-fe.md`. **Không đụng:** backend, luồng Google của khách.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- D1 — Trang nhân viên có nút Google; ô *Đăng nhập tại quầy* áp dụng cho cả Google và mật khẩu. Test FE.
- D2 — Google lạ ⇒ báo *đã gửi yêu cầu, chờ chủ quán duyệt*, ở lại trang; mỗi mã lỗi của ADR-183 có câu riêng; mất phản hồi thì không gửi lại ngầm. Test FE.
- D3 — Người đã đăng nhập gắn Google được bằng cách gõ mật khẩu hiện tại rồi bấm Google; gắn xong có lời báo. Test FE.
- D4 — Chưa cấu hình Client ID ⇒ không vẽ nút, form mật khẩu chạy như cũ.
- D6 — Gỡ Google (ADR-183 điểm 9): chính chủ gõ mật khẩu rồi gỡ; chủ quán gỡ cho nhân viên ở chỗ duyệt và khoá tài khoản, có hỏi lại. Chưa có mật khẩu thì nói cách đặt mật khẩu trước. Test FE.
- D7 — Hai mã mới ở màn đang có: `account_no_login_way` khi duyệt tài khoản, `password_not_set` khi đổi mật khẩu; mỗi mã một câu nói cách làm tiếp. Trang biết đã gắn hay chưa qua `google_linked` (T-567). Test FE.
- D5 — 390 px, sáng và tối, không cuộn ngang; `./scripts/gate.sh` xanh.

**Đã chọn** chỗ tự gắn của chủ quán: nút *Google của tôi* ở dòng của mình trong ngăn *Tài khoản đăng nhập*, vì khung chủ quán không có trang Cá nhân.

**Đã làm 2026-12-25 (Claude, Opus medium).** `NutGoogle` nâng lên `components/shared`. Bằng chứng:
- D1, D2, D4 → `fe/src/components/tai-khoan/google.test.tsx`, nhóm *nút Google ở trang đăng nhập nhân viên*; D3 → nhóm *tự gắn*; D6 → nhóm *tự gỡ* và `nhan-vien.test.tsx` nhóm *Google*.
- D7 → ca *duyệt yêu cầu không còn lối vào* và ca *đổi mật khẩu khi tài khoản chỉ có Google*.
- D5 → sáu màn chụp bằng Chromium 390 px, sáng và tối, backend giả: bề rộng trang và ngăn đều 390, ô và nút của mình cao 44 px. Nút Google thật chưa thử vì máy chưa có Client ID.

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

**Bàn giao** (2026-12-25). Claude làm ở worktree `../lean_wt/T-449`, nhánh `T-546-fe`; chưa có người duyệt độc lập (L1). A1: bốn ca *T-546* ở
`fe/src/app/chu-quan/van-hanh/nuoc-cham.test.tsx`. A2: ảnh và số đo ở `../lean_wt/_claude_logs/T-546/`, `/api` giả.

<a id="t-557"></a>
### T-557 — Gate 1b chạy dưới một giây, và năm file mục lục của dự án cũ rời repo

**Vì sao.** `scripts/check-links.sh` chạy ở mọi lượt và mất 4,5 tới 5,1 giây, gần nửa thời gian chờ cuối lượt; lượt máy bận mất 19 giây. Nó đọc từng dòng bằng
vòng lặp bash trên 353 file tài liệu. Cùng lúc, 246 trên 266 dòng của `scripts/check-links.ignore` chỉ để miễn cho năm file mục lục chép từ dự án "claude
restaurant". Chủ repo 2026-12-24, khi được hỏi *"Có bỏ năm file mục lục chép từ dự án cũ trong docs/private/fe/ không?"*, trả lời: *"bỏ"*.

**Đọc:** `docs/private/report/scripts/danh-gia-scripts-2026-12-24.md` mục 3.3 · header của `scripts/check-links.sh` · `scripts/check-links.test.sh` · bản thử một lượt đọc bằng Perl, 0,17 giây:
`../lean_wt/_claude_logs/scripts-2026-12-24/check-links-ban-thu.pl` (mới chạy trên cây đang xanh, chỉ in ba con số; chưa có phần in lỗi và trần `CLAUDE.md`).

**Được sửa:** `scripts/check-links.sh`, `scripts/check-links.test.sh` (chỉ thêm ca), `scripts/check-links.ignore`, năm file dưới đây, và ba chỗ còn nhắc
`docs/private/fe/PAGES_INDEX.md`: `docs/decisions.md` (thêm một dòng *Sửa đổi* ở ADR-103, không sửa chữ cũ), `master_plan/FE_master_plan_banh_cuon_ba_thanh.md`, báo cáo
scripts. **Không đụng:** luật của cổng (file nào bị chấm, dạng đường dẫn nào được nhận, trần 20 000 byte), câu chữ của mọi dòng `FAIL` và `note`, các file khác trong
`docs/private/fe/`.

**Xoá file là việc của chủ repo** (`CLAUDE.md` §6): phiên không chạy được `git rm`, và không tìm đường khác để xoá. Sửa xong mọi thứ còn lại thì đưa đúng khối này, chờ chủ
repo chạy, rồi mới chạy cổng và commit chung một lần. Tách hai commit thì cổng đỏ ở giữa.

```bash
cd ~/Desktop/code/lean_wt/T-557
git rm docs/private/fe/PAGES_INDEX.md docs/private/fe/shared/_INDEX_STATE_MANAGEMENT.md docs/private/fe/shared/_INDEX_SHARING_COMPONENT.md docs/private/fe/shared/WIREFRAME_INDEX.md docs/private/fe/shared/_INDEX_RENDERING_STRATEGY.md
```

**Biết trước:** đã chạy thử việc bỏ năm file: 246 dòng miễn trừ hết hạn, 20 dòng còn lại, và đúng ba tài liệu kể trên có đường dẫn chết. ADR là lịch sử nên giữ nguyên câu cũ và
thêm một dòng miễn trừ có lý do cho `docs/decisions.md`; hai file kia thì sửa câu.

**Acceptance** (viết 2026-12-24, trước khi sửa):
- A1 — Mọi ca cũ của `check-links.test.sh` xanh mà không sửa ca nào. Thêm ca cho nhánh chưa có test, nếu thấy.
- A2 — Bản cũ và bản mới in giống hệt nhau trên cây thật ở bốn tình huống: đang xanh; thêm một đường dẫn chết; thêm một dòng miễn trừ thừa; thêm một file `.md` chưa track có
  đường dẫn chết. Dán kết quả so.
- A3 — `./scripts/check-links.sh` trên cây thật dưới 1 giây, đo ba lần.
- A4 — Năm file không còn; `scripts/check-links.ignore` còn 21 dòng có hiệu lực; `./scripts/gate.sh` xanh.

**Kết quả** (2026-12-24, Claude, worktree `../lean_wt/T-557`, nhánh `T-557`, gốc `5bc13842`):
- A1 — 15 ca cũ không sửa ca nào, đều xanh. Thêm năm ca: đường chết có neo, một đường nêu nhiều lần chỉ báo một lần, dòng miễn trừ lặp, chuỗi không phải đường dẫn, bộ đọc
  hỏng thì đỏ. Bốn ca đầu cũng xanh trên bản cũ; ca cuối là nhánh mới, vì bản cũ không dùng Perl.
- A2 — So bằng `cmp` cả đầu ra lẫn mã thoát trên bản clone của cây thật: đang xanh 0/0 · thêm đường chết 1/1 · thêm dòng miễn trừ thừa 1/1 · file chưa track 0/0 · ba thứ cùng lúc
  1/1 · danh sách miễn trừ rỗng 1/1 (271 dòng in ra). Thêm thư mục chính 0/0. Bảy lần đều giống hệt.
- A3 — 0,157 · 0,148 · 0,148 giây; bản cũ đo cùng lúc 4,80 · 4,11 giây.
- A4 — 246 dòng rời danh sách, thêm một dòng cho ADR-103, còn 21. Chủ repo đã chạy khối `git rm` ở trên 2026-12-24; `./scripts/gate.sh` xanh sau đó.

<a id="t-558"></a>
### T-558 — File scope bỏ quên hết hiệu lực, và brief không còn chậm vì chúng

**Vì sao.** Gate 3 cho sửa một file nếu bất kỳ file scope nào còn được tính cho phép, và mã không có dòng nào trong sổ thì luôn được tính. Đo ở thư mục chính 2026-12-24: 89 file scope như
vậy, cũ nhất từ tháng 9; trong 612 file Gate 3 đang cho sửa, 599 file chỉ nhờ chúng, nên một phiên sửa nhầm vào đó vẫn xanh. `clean-up.sh` còn giữ 43 file scope của việc đã tick
chỉ vì không commit nào mang mã. `brief.sh` mất khoảng 3,3 trong 3,9 giây để gọi bốn năm chương trình cho mỗi file scope; có lần nó mất 19,2 giây trên hạn 20 giây của hook.

**Đọc:** `docs/private/report/scripts/danh-gia-scripts-2026-12-24.md` mục 3.1, 3.4, 3.5 · header của `scripts/check-scope.sh`, `scripts/clean-up.sh`, `scripts/brief.sh` · hàm `committed` ở
`scripts/archive-done.sh` (luật *dòng tick đã nằm trong HEAD*, T-552).

**Được sửa:** `scripts/check-scope.sh`, `scripts/clean-up.sh`, `scripts/brief.sh` và test của ba script ấy; dòng của Gate 3 ở `CLAUDE.md` §5 nếu câu ở đó thành sai (file ấy sát trần 20 000 byte: thay
chữ, không thêm). **Không đụng:** `--match --task <MÃ>` mà hai hook git đang gọi, luật của `pre-commit`, file scope thật ở `work/scope/`.

**Suy ra, chủ repo chưa nói riêng:** 7 ngày là con số Claude đề nghị. Để nó thành một hằng ở đầu script.

**Acceptance** (viết 2026-12-24, trước khi sửa):
- A1 — File scope không có dòng ở cả hai sổ: sửa lần cuối quá 7 ngày thì Gate 3 không tính nữa và `--list` nói rõ là cũ; trong 7 ngày thì vẫn tính như nay. Test cả hai, đặt giờ file bằng `touch -t`.
- A2 — `clean-up.sh` xếp vào nhóm dọn được file scope của việc mà dòng tick đã nằm trong `HEAD`, kể cả khi không commit nào mang mã; dòng tick chưa commit thì vẫn giữ. Test cả hai.
- A3 — `brief.sh` in giống hệt từng byte trước và sau trên cây thật, trừ dòng do A1 đổi; với 300 file scope giả thì chạy dưới 2 giây. Dán số đo trước và sau.
- A4 — Chạy `./scripts/check-scope.sh --list` và `./scripts/clean-up.sh` ở thư mục chính, dán số file scope còn được tính và số còn bị giữ.
- A5 — `./scripts/gate.sh` xanh.

**Kết quả** (2026-12-24, Claude, worktree `../lean_wt/T-558`, nhánh `T-558`):
- A1 — Tám ca mới ở `check-scope.test.sh`: 8 ngày thì `--list` ghi `stale` và cổng đỏ, 6 ngày thì vẫn tính, sửa lại file thì tính lại. Hỏi đích danh bằng `--match --task` không xét tuổi.
- A2 — `clean-up.test.sh`: `T-008` (tick đã nằm trong nhánh chung, không commit nào mang mã) dọn được; `T-003` (tick chưa commit) được giữ. Ca `T-003` cũ có dòng tick nằm sẵn trong
  commit nền, trái với tên của nó, nên dựng lại cho đúng.
- A3 — Cây thật, cùng một `check-scope.sh`: `cmp` giống từng byte (8 009 byte). 300 file scope giả: trước 4,37 · 3,40 giây, sau 1,71 · 1,09 giây, bản in của mục scope giống hệt.
- A4 — Thư mục chính, sau lượt dọn của chủ repo: file scope được tính từ 9 còn 4 (3 active, 1 unknown), 5 quá hạn, 52 orphan. `clean-up.sh`: dọn được từ 0 lên 42, còn giữ 19.
- A5 — `./scripts/gate.sh` xanh.

<a id="t-559"></a>
### T-559 — Bản in của cổng nói đúng phần nào đỏ, và bốn lỗi nhỏ được sửa

**Vì sao.** Backend xanh mà database đỏ thì `gate.sh` in `FAIL  Gate 1   be-check — mọi test … đều đạt` ngay trên dòng đỏ thật. Hàm `label` gắn nhãn theo mã thoát chung của `verify.sh`, không theo từng
phần. Nhật ký một tháng có khoảng 44 bản in như vậy; người đọc đi tìm lỗi ở phần không hỏng.

**Đọc:** `docs/private/report/scripts/danh-gia-scripts-2026-12-24.md` mục 3.2, 3.6, 4 · phần *NHÃN* ở header `scripts/gate.sh` và hàm `label` · ca 6 và 7 của `scripts/gate.test.sh` · LUẬT 2 và LUẬT 5 ở `scripts/hooks/commit-msg`.

**Được sửa:** `scripts/gate.sh`, `scripts/verify.sh`, `scripts/session-stats.sh`, `scripts/hooks/commit-msg`, test của bốn file ấy, `.claude/commands/commands.md`. **Không đụng:** điều kiện đạt hay đỏ và mã thoát của mọi
cổng; ngưỡng hai từ, tám ký tự của Gate 8.

**Acceptance** (viết 2026-12-24, trước khi sửa):
- A1 — `verify.sh` thoát 1, be báo `PASS`, db báo `FAIL` → bản in có `PASS` cho be, `FAIL` cho db, và cả cổng vẫn đỏ. Test ở `gate.test.sh`.
- A2 — Script thoát khác 0 mà không phần nào báo đỏ → vẫn có dòng `FAIL`; ca 6 cũ xanh nguyên văn.
- A3 — `verify.sh` không còn bước *Node* (nó chờ `package.json` ở gốc repo, file ấy chưa từng có trong lịch sử git); header sửa theo.
- A4 — Dòng thứ ba có `!` ở `.claude/commands/commands.md` in ra đủ hai lệnh hook là `brief.sh` và `gate.sh --hook`; nay nó in `"command": "\"` hai lần vì mẫu dừng ở dấu nháy đầu.
- A5 — Gate 8 bỏ mọi mã lane trước khi đếm chữ, không chỉ `T-`: `QLN-07: sua` bị từ chối, `QLN-07: sửa nút thu tiền` qua. Test cả hai.
- A6 — `session-stats.sh` xếp câu mở đầu có mã của lane chưa biết tên, ví dụ `YEUTHICHMOI-02`, vào *mã/sổ việc*; `UTF-8` và `opus-5` thì không. Test cả ba.
- A7 — `./scripts/gate.sh` xanh.

**Kết quả** (2026-12-24, Claude, worktree `../lean_wt/T-559`, nhánh `T-559`):
- A1 — Ca `7b` ở `gate.test.sh`: fe và be là `PASS`, db là `FAIL`, cả cổng thoát 2. File test đỏ (`[test] FAIL — …` của `verify.sh`) trước đây không được đọc là một phần báo đỏ; nay có dòng
  `FAIL` riêng nêu tên file, nên fe xanh cũng giữ `PASS`.
- A2 — Ca `7b`: thoát 1 mà chỉ có dòng `PASS` thì dòng ấy là `FAIL`. Ca 6 không sửa, vẫn xanh.
- A3 — Bước *Node* và dòng header của nó đã bỏ; `git log --all -- package.json` rỗng.
- A4 — Lệnh mới in đủ `brief.sh` và `gate.sh --hook`.
- A5 — `commit-msg.test.sh`: `QLN-07: sua` bị từ chối, `QLN-07: sửa nút thu tiền` qua. Khuôn mã là khuôn của LUẬT 5.
- A6 — Ca `5b` ở `session-stats.test.sh`: `YEUTHICHMOI-02` vào *mã/sổ việc*; `UTF-8`, `opus-5` thì không. `ADR-179` cùng các mã tài liệu khác cũng không: Claude tự chọn, để cách xếp cũ của
  chúng không đổi. Trên bản ghi 30 ngày, bốn nhóm giữ nguyên số phiên.
- A7 — `./scripts/gate.sh` xanh.

<a id="t-560"></a>
### T-560 — Một lệnh báo thư viện nào của repo có lỗ hổng đã công bố

**Vì sao.** Hai ngày 23 và 24/12, quét tay ra 15 lỗ hổng ở backend (T-534) và 24 ở frontend (T-550). Tháng 11, một khuyến cáo của Next.js còn làm `next build` đỏ thất thường (F-076). Không lần nào có
lệnh báo trước. Chủ repo 2026-12-24 nhận kết luận của báo cáo scripts, trong đó có thêm lệnh này.

**Đọc:** `docs/private/report/scripts/danh-gia-scripts-2026-12-24.md` mục 5.1 · T-534 và T-550 ở `work/backlog_archive.md` hay `work/backlog.md` (cách đã quét) · `.github/workflows/gate.yml` của T-539 · `scripts/fe-check.sh`
(cách một script nói *không chạy được* khác với *đỏ*).

**Được sửa:** `scripts/vuln-check.sh` và test của nó (mới), `.github/workflows/vuln.yml` (mới), `.claude/commands/commands.md`. **Không đụng:** `scripts/gate.sh` và `scripts/verify.sh`: kết quả quét đổi theo ngày dù code không đổi,
nên không được làm đỏ một lượt sửa code. Không tự nâng thư viện nào; thấy lỗ hổng thì báo.

**Biết trước:**
- `govulncheck` phải chạy với `GOTOOLCHAIN` đúng bản Go ở `be/go.mod`, không thì nó không đọc được code (T-534).
- Lịch `schedule` của GitHub chỉ chạy từ nhánh mặc định. Nhánh ấy đang là `main` cũ từ 2026-08-30, nên lịch chưa có tác dụng tới khi chủ repo đổi nhánh mặc định sang `P4A-01`. Vì vậy workflow phải chạy cả khi đẩy
  `P4A-01` và khi bấm tay.

**Acceptance** (viết 2026-12-24, trước khi sửa):
- A1 — Lệnh đỏ khi `govulncheck` báo lỗ hổng mà code của `be/` đi tới, hoặc `npm audit` báo lỗ hổng ở gói `fe/` chạy thật; lỗ hổng chỉ ở công cụ dev thì in `NOTE`, không đỏ. Test bằng lệnh giả.
- A2 — Mất mạng hay thiếu công cụ → thoát mã riêng và nói *chưa quét được*, không bao giờ in như đã sạch. Test.
- A3 — Chạy thật trên repo hôm nay, dán kết quả.
- A4 — Workflow riêng, quyền chỉ đọc, không khoá bí mật; chạy khi đẩy `P4A-01`, khi bấm tay và hằng tuần. Phần chạy thật trên GitHub chờ chủ repo đẩy code, ghi rõ là chưa kiểm.

**Kết quả** (2026-12-24, Claude, worktree `../lean_wt/T-560`, nhánh `T-560`):
- A1 — Ca 2–5 ở `vuln-check.test.sh`. Quét thật bản code trước T-534 và T-550: thoát 1, `be` 15 lỗ hổng code gọi tới, `fe` 2 gói chạy thật và 22 gói dev ở dòng `NOTE`, khớp số đã quét tay.
- A2 — Ca 6–10: mất mạng, báo cáo rỗng hay đứt giữa chừng, thiếu `go`, `npm`, `python3` → thoát 3, dòng *CHƯA QUÉT ĐƯỢC*, không có dòng `PASS` cho phần ấy. Có `FAIL` thì 1 thắng 3.
- A3 — Repo hôm nay, 4 giây, thoát 0: `PASS  be  không có lỗ hổng nào mà code của be/ gọi tới` · `PASS  fe  không gói nào của bản chạy thật có lỗ hổng`; không có `NOTE` nào.
- A4 — `.github/workflows/vuln.yml`: `contents: read`, không khoá bí mật; chạy khi đẩy `P4A-01`, khi bấm tay, và 08:23 thứ Hai. `actionlint` 1.7.12 chỉ không biết nhãn `ubuntu-26.04`, như ở T-539.
  **Chưa kiểm trên GitHub:** chờ chủ repo đẩy. Lịch hằng tuần còn chờ đổi nhánh mặc định.
- `e2e/` không được quét, vì A1 chỉ nêu `fe/` và `be/`.

<a id="t-561"></a>
### T-561 — Dọn được worktree mà mọi nội dung đã có trong lịch sử

**Vì sao.** `clean-up.sh` xếp 104 worktree vào nhóm *còn thay đổi chưa commit, mọi nội dung đã có trong lịch sử*: bản nháp của việc đã nhập, bỏ đi không mất gì. Nó chỉ gợi ý `git worktree remove --force` cho từng cái, và không
ai gõ 104 lệnh. Đĩa đang đầy 94 %, còn 27 GB (đo 2026-12-24).

**Đọc:** `docs/private/report/scripts/danh-gia-scripts-2026-12-24.md` mục 3.4 · header `scripts/clean-up.sh`, nhất là *HAI LỚP CHẶN KHI DỌN*, và hàm `in_history` · `CLAUDE.md` §6 (xoá là việc của chủ repo).

**Được sửa:** `scripts/clean-up.sh`, `scripts/clean-up.test.sh`, `docs/decisions.md` (một ADR, vì việc này bỏ lời hứa *không bao giờ kèm --force*), dòng của lệnh ở `.claude/commands/commands.md`. **Không đụng:** nhóm *có nội dung
chưa ở đâu khác* (102 worktree) và cách `--apply` đang chạy.

**Giữ nguyên:** phiên AI không bao giờ tự dọn được; lệnh chỉ chạy khi có người ở terminal và người ấy gõ xác nhận.

**Acceptance** (viết 2026-12-24, trước khi sửa):
- A1 — Có một lựa chọn riêng cho nhóm này; `--apply` như nay không đụng tới nhóm. Lựa chọn ấy in đủ tên, nêu số lượng, hỏi xác nhận bằng một chữ khác chữ `XOA`.
- A2 — Ngay trước khi gỡ từng worktree, script xét lại bằng đúng phép của `in_history`. File vừa đổi sau lúc in danh sách thì worktree ấy được giữ và nêu tên. Test bằng cách đổi file giữa hai bước.
- A3 — Không bao giờ gỡ: worktree có nội dung chưa ở đâu khác, đang khoá, có file riêng git bỏ qua (`.dev/`, `.env`), hay mới dùng trong 24 giờ. Mỗi điều một ca test, trong repo tạm.
- A4 — Không có terminal thì thoát 2 và không xoá gì; test.
- A5 — Người không viết đã duyệt diff (L2). Phiên không chạy lựa chọn này trên repo thật; đưa lệnh cho chủ repo.

**Kết quả** (2026-12-25, Claude, worktree `../lean_wt/T-561`, nhánh `T-561`; ADR-185):
- Con số 104 đã cũ: hôm nay nhóm này trống, vì chủ repo đã gỡ tay 17 cái cuối bằng `git worktree remove --force`. Lựa chọn mới dành cho những lần sau.
- A1 — `--apply-drafts`, chữ xác nhận `NHAP`; ca 12 của `scripts/clean-up.test.sh`, gồm cả `--apply` không đụng tới nhóm.
- A2 — Ca 13: chín worktree đổi chín kiểu giữa lúc in và lúc gõ, cả chín được giữ và nêu tên. Ca 14: mất danh sách object, hay nhánh chung lùi lại giữa chừng, thì coi như chưa lưu.
- A3 — Ca 12, 13: nội dung chưa ở đâu khác, đang khoá, có `.env`, mới dùng, và thêm file nháp vừa đổi hay vừa xoá, commit chưa nhập, liên kết mềm, cờ `skip-worktree`, rebase dở, submodule, worktree lồng.
- A4 — Ca 12: thoát 2, không đổi gì.
- 22 ca đỏ trên script cũ. Phá script mười lăm kiểu trên bản sao, kiểu nào cũng có ca đỏ.
- A5 — Subagent `duyet` duyệt lần một: xoá, đổi tên, đổi quyền file vừa làm vẫn bị gỡ, cùng vài lỗ nhẹ của `--force`; đã sửa và thêm ca. Lần hai: `! lệnh | grep -q` dưới `pipefail` trả lời ngược khi danh sách dài, nên file mang cờ `skip-worktree` lọt ở repo cỡ thật; đã sửa, ca 16 dựng 4.000 file. Lần ba: đạt A1–A5, một điểm nhẹ khi đĩa đầy cũng đã sửa. Lỗi có sẵn của `--apply` mà lượt duyệt tìm ra: T-574.

<a id="t-574"></a>
### T-574 — `clean-up.sh --apply` không được coi worktree chưa nhập là đã nhập

**Vì sao.** Worktree tạo bằng `git worktree add --orphan` mà chưa có commit thì `HEAD` toàn số 0. Dòng `ahead=` của `scripts/clean-up.sh` đưa số ấy vào `git rev-list --stdin`, lệnh hỏng, lỗi bị nuốt ở
`2>/dev/null`, danh sách *chưa nhập* rỗng, nên mọi worktree và nhánh bị coi là đã nhập. Worktree sạch có `HEAD` rời mang commit chưa nhập khi ấy vào nhóm dọn được, và `git worktree remove` không chặn: mất commit. Subagent `duyet`
tìm ra khi duyệt T-561, Claude dựng lại 2026-12-25 trong repo tạm, có ca đối chứng. Repo thật hiện không có worktree nào như vậy.

**Được sửa:** `scripts/clean-up.sh`, `scripts/clean-up.test.sh`.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Có worktree `--orphan` chưa commit thì worktree `HEAD` rời mang commit chưa nhập vẫn ở nhóm *chưa nhập vào nhánh chung*, và `--apply` giữ nó. Test đỏ trên script cũ.
- A2 — `git rev-list` hỏng vì bất cứ lý do gì thì script dừng, thoát 2, không in danh sách dọn được. Test.
- A3 — Người không viết đã duyệt diff (L2).

<a id="t-562"></a>
### T-562 — File `.env` và khoá riêng không vào được commit

**Vì sao.** Repo công khai và sẽ giữ công khai (ADR-181), nên thứ đã đẩy lên là coi như đã lộ. Chủ repo 2026-12-24 nhận đề xuất thêm một phép chặn. Lúc viết việc, Claude kiểm lại thì GitHub **đã bật** *secret scanning* và *push protection* cho
repo: khoá của các nhà cung cấp phổ biến bị chặn lúc đẩy. Phần còn hở là file `.env`, mật khẩu tự đặt và khoá riêng, nên việc này nhỏ hơn báo cáo ban đầu và không gấp. Quét 2026-12-24 chưa thấy khoá nào trong file đang theo dõi.

**Đọc:** ADR-181 · `docs/private/report/scripts/danh-gia-scripts-2026-12-24.md` mục 5.2 · `scripts/hooks/pre-commit` · `.gitignore`.

**Được sửa:** `.gitignore`, `scripts/hooks/pre-commit`, `scripts/pre-commit.test.sh`, dòng của Gate 9 ở `CLAUDE.md` §6.2 (thay chữ, file sát trần). **Không đụng:** luật scope của Gate 9; không thêm mẫu khoá của nhà cung cấp, vì GitHub đã giữ danh sách ấy.

**Bẫy:** `pre-commit` thoát sớm khi không file scope nào có pattern, là đúng tình trạng của mọi worktree mới, và khi tìm thấy scope phủ hết. Phép chặn mới phải đứng trước cả hai chỗ ấy.

**Acceptance** (viết 2026-12-24, trước khi sửa):
- A1 — `.env` và `be/.env` được git bỏ qua, như `fe/.env` hiện nay; `env.mau` và `.env.example` thì không. Dán kết quả `git check-ignore`.
- A2 — Commit có file `.env` (dù `git add -f`), file `.pem` hay `.key`, hoặc dòng thêm mới chứa phần mở đầu của một khoá riêng thì bị từ chối, kể cả khi worktree chưa khai scope. Lời từ chối nêu tên file, không in nội dung.
- A3 — Commit xoá một file như vậy thì qua. `git commit --no-verify` vẫn là đường thoát, có nêu trong lời từ chối.
- A4 — Test ở `pre-commit.test.sh`; chuỗi mẫu trong test được ghép lúc chạy để chính file test commit được. `./scripts/gate.sh` xanh.

**Bàn giao** (2026-12-25). Claude làm ở worktree `../lean_wt/T-449`, nhánh `T-562`; chưa có người duyệt độc lập (L1). A1: `git check-ignore -v`
trả `.gitignore:8:.env` cho `.env` và `be/.env`; `env.mau`, `.env.example` không bị bỏ qua. A2–A4: các ca T-562 ở `scripts/pre-commit.test.sh`
(14 ca đỏ trên hook cũ). Quét lại cùng ngày: không file `.env`, `.pem`, `.key` nào đang theo dõi hay từng có trong lịch sử.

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

<a id="t-463"></a>
### T-463 — Khối *Cần gọi lại* ở trang Vận hành

ADR-159 điểm 5 và *Sửa đổi 2026-12-13* (chủ repo chọn: chỉ trang Vận hành, bỏ màn `/quay`; làm sau T-468), trên trang
Vận hành (`/chu-quan/van-hanh`): mỗi mục một thẻ — mã đơn, kênh
(chữ), *Từ chối* / *Huỷ*, lúc vào danh sách, tên khách khi có, số điện thoại đủ là link `tel:`; nút *Đã gọi* mở `NganDay` chọn
*Nói được với khách* · *Không nghe máy*. Danh sách rỗng thì một câu, không ẩn khối. Đọc lại cùng nhịp với hàng chờ; sau khi
ghi chỉ invalidate rồi đọc lại (ADR-102). Nạp skill `fe-nhat-quan`; chạm 44 px, màu qua token (ADR-152).
Acceptance: test FE — mục hiện số dạng `tel:`; chọn kết quả gửi đúng thân một lần, bấm lặp không gửi hai lần; lời từ chối hiện
tiếng Việt; `check-fe-rules`, `fe-check` xanh; Claude chụp 390 px sáng/tối, vai chủ quán và vai quầy.

**Bàn giao** (2026-12-25). Claude làm ở worktree `../lean_wt/T-449`, nhánh `T-463-fe`; chưa có người duyệt độc lập (L1). Bằng chứng:
`fe/src/app/chu-quan/van-hanh/can-goi-lai.test.tsx` (đỏ trước khi có code); ảnh và số đo 390 px sáng/tối, hai vai, ở
`../lean_wt/_claude_logs/T-463/`, dữ liệu giả. Chưa thử tay với backend thật.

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

**Bàn giao** (2026-12-25). Claude làm ở worktree `../lean_wt/T-449`, nhánh `T-449-fe`; chưa có người duyệt độc lập (L1). Chủ repo
chọn 2026-12-25 *"Nhóm mới Đơn đang làm"*: hai chỗ của VH3-01 câu 6 chưa làm được, vì cửa gấp từ chối đơn chưa duyệt và
`GET /service-board` không trả mã đơn hay dấu gấp. Bằng chứng: chín ca ở `fe/src/app/chu-quan/van-hanh/don-gap.test.tsx` (đỏ
trước khi có code); ảnh và số đo 390 px sáng/tối ở `../lean_wt/_claude_logs/T-449/`, dữ liệu giả. Chưa thử tay với backend thật.
Còn lại: đơn tại bàn chưa làm gấp được trên màn, cần backend trả thêm dữ liệu; chưa mở việc.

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

**Bàn giao** (2026-12-25). Claude làm ở worktree `../lean_wt/T-449`, nhánh `T-528-fe`; chưa có người duyệt độc lập (L1). Bằng chứng:
`fe/src/app/chu-quan/van-hanh/khung-quay.test.tsx` (ca vào thẳng đỏ trên mã cũ; đột biến bày `HopBaoXoaKhach` cho quầy làm ca đầu
đỏ), số đo 390 px và output đột biến ở `../lean_wt/_claude_logs/T-528/` (`/api` giả). Acceptance 3 đổi câu: *không cửa nào thuộc
`chu_quan`* không còn đúng từ T-523 — `nhanxet/an_sao` và `nhanxet/an_ghi_chu` là `chu_quan`.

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

