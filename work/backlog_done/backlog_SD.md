<a id="top"></a>
# Backlog — pha 1 · System design

Mô tả dài của mười bốn bước `P1-01`…`P1-14`. Dựng 2026-09-04 (T-049) theo yêu cầu chủ repo;
quyết định vì sao nó là một file riêng: `docs/decisions.md` **ADR-034**. Bước thứ mười ba
(`P1-13`) nối vào 2026-09-07, sau khi chủ repo chốt đường mở nhóm thứ tư cho `I-019`/`I-020`
(`work/findings.md` **F-026**, `docs/decisions.md` **ADR-042**); bước thứ mười bốn (`P1-14`) nối
vào cùng ngày, cho mệnh đề mồ côi thứ ba `I-021` — nó **không** mở nhóm mới, nó thêm một hàng vào
nhóm TIỀN đã có (**ADR-044**).

> **File này giữ MÔ TẢ, không giữ TRẠNG THÁI.** Task nào đang *Ready*, *In Progress* hay *Done*
> đọc ở `work/backlog.md` — đó là file `scripts/brief.sh` đọc và đẩy vào mọi phiên mới
> (`docs/decisions.md` ADR-002). Một dòng trạng thái viết ở đây là một dòng **không phiên nào
> thấy**.
>
> **Nó cũng không giữ thứ tự, mức, hay đầu ra kiểm chứng được của từng bước** — ba thứ đó ở
> `master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §6. Chép về đây là tạo bản thứ hai, và bản
> thứ hai luôn trôi (`work/findings.md` **F-001**).

## Ba file, ba việc — đọc bảng này trước khi sửa bất kỳ file nào

| Câu hỏi | Đọc ở |
|---|---|
| Pha 1 còn nợ gì · thứ tự · mức · đầu ra kiểm chứng được · cổng sang pha 2 | `master_plan/SD_master_plan_banh_cuon_ba_thanh.md` |
| Bước nào **đang** chạy, xong chưa | `work/backlog.md` → *Ready* · *In Progress* · *Done* |
| **Vì sao** có bước này, hỏng thì mất gì, chạy mười bước thế nào | **file này** |
| Sự thật nghiệp vụ, invariant, quyết định | owner ở `CLAUDE.md` §2 — không file nào ở trên |

## Luật của file này — bốn câu

1. **Mô tả cả mười bốn bước được viết trước; dòng trạng thái thì không.** Chỉ bước nào **nhận
   được ngay** mới có một dòng ở `work/backlog.md` → *Ready*. Lý do đo được: `brief.sh` cắt danh
   sách *Ready* ở sáu mục, nên mười hai dòng đổ vào đó đẩy bảy dòng ra khỏi tầm nhìn của mọi phiên
   mới — đúng cơ chế đã làm `U-011` và `BA-12` vô hình (**F-012**). Mô tả nằm ở file này thì không
   chiếm chỗ nào của brief.
2. **Entry TRỎ, prompt GIỮ.** *Acceptance* và *Verify* nằm trong file prompt viết lúc nhận việc,
   không nằm ở đây — cùng luật với `work/backlog.md` → *Task Detail Template*.
3. **Bước xong thì entry ở lại đây**, thêm một dòng *Xong ngày…* ở đầu entry; dòng `- [x]` đi vào
   `work/backlog.md` → *Done*. Không có mục *đã xong* riêng ở file này: mười bốn bước là một pha,
   tách đôi làm mất đường đọc từ P1-01 tới P1-13.
4. **Bước mới của pha 1 vào đây, không vào `work/backlog.md`.** Task không thuộc pha 1 thì ngược
   lại. Ranh giới là *pha*, không phải *độ dài*.

## Mục lục

Cột **Trạng thái** chỉ đọc **entry ở file này** đã có dòng *✅ Xong ngày…* / *XONG…* ở đầu hay
chưa (luật 3 đầu file) — nó **không** phải Ready/In Progress/Done. Ba trạng thái ấy chỉ sống ở
`work/backlog.md` (banner đầu file), nên khi cần biết một bước có đang *In Progress* hay không,
đọc ở đó; cột này chỉ giúp quét nhanh bước nào còn mở trong sổ mô tả. Cập nhật cột này **cùng
lượt** với dòng *Xong ngày…* của entry (xem *Khuôn viết một bước mới* cuối file) — lệch giữa hai
chỗ trong cùng file là bug của lượt vừa sửa entry, không phải lượt sau.

| Bước | Entry | Trạng thái |
|---|---|---|
| P1-01 | [Ai sở hữu lược đồ · API · route](#p1-01) | Đóng |
| P1-02 | [Ranh giới hệ thống và phụ thuộc ngoài](#p1-02) | Đóng |
| P1-03 | [Định nghĩa một NGÀY BÁN](#p1-03) | Đóng |
| P1-04 | [Bảng ba cột — nhóm TIỀN](#p1-04) | Đóng |
| P1-05 | [Bảng ba cột — nhóm VÒNG ĐỜI](#p1-05) | Đóng |
| P1-06 | [Bảng ba cột — nhóm MENU · GIÁ · VẾT](#p1-06) | Đóng |
| P1-07 | [Yêu cầu hình dạng dữ liệu](#p1-07) | Đóng |
| P1-08 | [Realtime, đường kéo dự phòng, ràng buộc ẩn](#p1-08) | Đóng |
| P1-09 | [Bảng quầy bốn con số](#p1-09) | Đóng |
| P1-10 | [Sổ rủi ro](#p1-10) | Đóng |
| P1-11 | [Diễn ba scenario qua thiết kế](#p1-11) | Đóng |
| P1-12 | [Rà chéo ranh giới pha](#p1-12) | Đóng |
| P1-13 | [Bảng ba cột — nhóm SẢN XUẤT THEO MẺ](#p1-13) | Đóng |
| P1-14 | [Bảng ba cột — một hàng `I-021` vào nhóm TIỀN](#p1-14) | Đóng |

**Thứ tự lấy việc, và cái gì chạy song song được: kế hoạch §6.** Đừng đọc thứ tự từ mục lục trên —
nó xếp theo số, còn phụ thuộc thật thì không.

**Chỗ đang chặn, đo lại 2026-09-06** — mỗi chỗ ghi ở owner của nó, đếm lại ở đó chứ đừng tin
con số trong câu này (`work/findings.md` **F-003**):

| Mã | Câu hỏi | Chặn bước |
|---|---|---|
| ~~**U-031**~~ | ~~đơn **giao tận nơi**: ai bấm mốc *"đã ra bàn"*~~ — **đóng 2026-09-04** (T-055, *"pos"*); vế *lúc nào* thành **S-6** (`shop-facts.md` §7.2) | — |
| ~~**U-032**~~ | ~~lượt bán trên **sổ giấy** nhập bù tính doanh thu **ngày nào**~~ — **chủ quán trả lời 2026-09-04: *ngày BÁN*** (T-054 · **ADR-037**) | ~~P1-03 · P1-04~~ hết bị chặn |
| ~~**U-037**~~ | ~~nhập bù xong thì **ai** đối soát lại ngày mất điện, **lúc nào**~~ — **đóng 2026-09-06: POS hoặc chủ quán, cuối buổi bán hàng** | ~~P1-04 (`I-014`)~~ hết bị chặn |
| ~~**U-036**~~ | ~~khoản **trả trước** nhận ngày này, hàng giao ngày khác — doanh thu **ngày nào**~~ — **đóng 2026-09-06: ngày GIAO, ADR-040** | ~~P1-03 · P1-04~~ hết bị chặn |
| ~~**U-033**~~ | ~~đơn bị **huỷ** sau khi bếp đã làm xong phần của nó thì chỗ ấy đi đâu~~ — **đóng 2026-09-06: tính cho bàn khác, POS chọn và cập nhật** | ~~P1-05 · P1-07 · P1-09~~ hết bị chặn |
| **S-5** | bấm *"đã bưng ra bàn"* theo **đơn vị nào** (chỗ **suy ra**, chưa hỏi) | ~~P1-07 · P1-09~~ — cả hai **đã đóng 2026-09-07** và cả hai xử bằng cách **để trống có tên**, không suy hộ; S-5 vẫn sống, bước nào dựng bảng quầy thật mới cần nó |

Bốn mã `U-XXX` trên đều đóng tính tới 2026-09-06; chỉ **S-5** — một chỗ **suy ra**, không phải câu
hỏi nghiệp vụ — còn sống trong bảng này. Câu hỏi hiện dùng **cái quán**, đừng hỏi về cái bảng trong
máy (`master_plan/shop-facts.md` §7.2), vẫn là bài học cho câu tiếp theo mở ra ở bảng này.

✅ **BA-12 đã xong 2026-09-04** (commit `31fb071`): `docs/product/0-ba/ban-hang/03-lat-cat.md` §3.4
nay có lát cắt sản xuất theo mẻ, nên **P1-07 và P1-09 hết bị nó chặn**. Chính BA-12 mở ra
**U-033**.

✅ **F-026 ĐÃ ĐÓNG HẲN 2026-09-07** (`work/findings.md` **F-026**, `docs/decisions.md`
**ADR-042** + **ADR-044**): **ba** mệnh đề sinh **sau** khi kế hoạch §6 chia ba nhóm ban đầu nên
không thuộc P1-04 · P1-05 · P1-06 nào, và cả ba nay đã có nhà. `I-019` · `I-020` (BA-12,
2026-09-03) — chủ repo chốt đường thứ hai trong ba đường F-026 liệt: mở **bước thứ mười ba**, nhóm
riêng **SẢN XUẤT THEO MẺ** (`#p1-13` dưới đây). `I-021` (T-056, 2026-09-04) — **không** mở nhóm
mới: nó là phép cộng tiền của một ngày bán và ô `I-015` đã trỏ vào nó, nên nó vào **nhóm TIỀN đã
có**, một hàng thêm vào §1, bước **`P1-14`** (`#p1-14` dưới đây). Cổng chất lượng §9 của kế hoạch
không còn đếm một con số cứng — nó đối chiếu **danh sách mã**, nên không mồ côi thêm lần nữa theo
cùng cơ chế.

---

<a id="p1-01"></a>
### P1-01 — Ba tài liệu nói ba câu khác nhau về việc AI sở hữu lược đồ · API · route, và pha 2 sẽ đọc đúng chỗ đó

✅ **Xong ngày 2026-09-04** — `docs/decisions.md` **ADR-035** (lược đồ → pha 2 · hợp đồng API → pha 3 ·
route → pha 4 · tầng bảo vệ của từng `I-0xx` → pha 1), **ADR-014** khối *SỬA ĐỔI 2026-09-04*,
`CLAUDE.md` §2 bốn hàng mới, `work/findings.md` **F-023** → *Fixed*. ⇒ **mười một bước còn lại của
pha 1 hết bị chặn.** Entry ở lại đây theo luật 3 đầu file; dòng `- [x]` ở `work/backlog.md` → *Done*.

**Prompt:** [`prompt/SD/P1-01-ranh-gioi-so-huu-L2.md`](../../prompt/SD/P1-01-ranh-gioi-so-huu-L2.md)
(viết 2026-09-04 lúc nhận việc, sáu khối theo `docs/prompt-guideline.md`), **L2** ·
bước 1/14 của `master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §6 (ADR-033) ·
**không bị chỗ nào chặn** ·
**mở khoá** mọi bước còn lại của pha 1 (§6: mười bước trong mười một bước còn lại ghi *Cần xong
trước: P1-01*)

**Goal:**
Xong rồi thì câu *"ai sở hữu tên bảng, endpoint và route"* có **đúng một** câu trả lời, đọc được ở
`CLAUDE.md` §2, và không tài liệu nào còn nói ngược nó. Pha 1 biết mình được viết gì và không được
viết gì; pha 2 mở ra mà không phải chọn giữa hai chỗ cùng khai sở hữu.

**Nói một câu, việc phải làm là gì:**
Chốt **ranh giới sở hữu** giữa pha 1 và pha 2–5 rồi ghi nó vào ba chỗ đang lệch (một ADR mới ·
khối sửa đổi cho ADR-014 · một hàng ở `CLAUDE.md` §2). Việc **không** phải làm: đừng chốt hộ lược
đồ, đừng đặt một cái tên bảng nào — bước này quyết **ai được đặt**, không đặt.

**Vì sao có task này:**
`work/findings.md` **F-023**, mở 2026-09-03 (T-048). ADR-014 giao ba thứ ấy cho
`docs/product/1-system-design/architecture.md` và `master_plan/prompt-fullstack.md` §3.4–§3.7;
§8 của file thứ nhất viết *"Điều tài liệu này cố ý KHÔNG làm: không đặt tên bảng, không đặt tên
cột, không vẽ khoá ngoại"*, banner của file thứ hai viết *"Schema · API · route · bất biến CHƯA có
nhà — đừng đi tìm"*, và bảng `CLAUDE.md` §2 không có hàng nào cho chúng. Chỗ này không phải lỗi
chính tả: nó là câu hỏi *pha 1 dừng ở đâu*, và nó phải có lời trước khi bất kỳ bước nào của pha 1
viết dòng đầu tiên.

**Không làm thì mất gì:**
- **Pha 2 thi công đề xuất 16 bảng như một lược đồ đã chốt.** Bản ấy viết 2026-08-31, và
  `architecture.md` §8 đã đo **sáu** thứ nó chưa có chỗ cất — trong đó có **vết hoàn tiền** và
  **khoản nợ**. Thiếu hai thứ đó thì đối soát ngưỡng 0đ (`shop-facts.md` §6.10) không thực hiện
  được, tức là mất cổng chất lượng mạnh nhất của cả dự án.
- **Hoặc tên bảng chảy vào `architecture.md`**, phá đúng câu §8 của chính nó và biến một tài liệu
  mà `docs/product/00-index.md` giới thiệu là *"đặc tả, không phải mã"* thành nửa lược đồ.
- **Mười một bước còn lại của pha 1 mất mốc.** Không có ranh giới thì mỗi bước tự đoán mình được
  viết tới đâu, và cổng P1-12 (*không tên bảng nào lọt vào file pha 1*) không có gì để chấm.

**Cách hoàn thành — đủ mười bước, 1 tới 10.**
Luật chung ở `work/backlog.md` → *Vòng chạy một task L1*; dưới đây là việc riêng của bước này.

1. Đọc **F-023** (`work/findings.md`), rồi đọc **ba** chỗ nó dẫn — ADR-014 thân mục,
   `architecture.md` §8 cuối mục, banner `master_plan/prompt-fullstack.md` — và §7 của bản xuất
   khẩu (bảng sáu pha, cột *Đầu ra bắt buộc*). Đọc luôn `master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §3.
2. Khai `work/scope.txt`: `docs/decisions.md`, `CLAUDE.md`, `work/findings.md`, `work/backlog.md`.
   Ba khối pattern **đã bị commit** ở đầu file là nợ của **T-047** — đừng gỡ hộ, đừng dùng.
3. Chuyển dòng P1-01 từ *Ready* xuống *In Progress*.
4. Viết ADR mới: pha 2 sở hữu lược đồ · pha 3 sở hữu hợp đồng API · pha 4 sở hữu route, và pha 1
   sở hữu **tầng bảo vệ** của từng invariant. Thêm hàng vào `CLAUDE.md` §2 — kể cả khi câu trả lời
   là *"chưa có owner, sinh ra ở pha N"*.
5. Không có dữ kiện nghiệp vụ nào trong bước này, nên không có chỗ phải hỏi chủ quán. Gặp một chỗ
   phải chọn giữa hai cách chia sở hữu ⇒ đó là câu của **chủ repo**, hỏi trước khi ghi.
6. Sửa ADR-014 bằng một **khối sửa đổi** ghi ngày, không viết lại câu cũ (ADR-008 — sửa tiến).
   Chạy `./scripts/gate.sh`; lượt này chỉ đổi tài liệu nên `verify.sh` được bỏ qua (ADR-005), còn
   Gate 1b và Gate 1c vẫn chạy.
7. Gate 2: mỗi dòng *Acceptance* của prompt trỏ tới một dòng thật trong file.
8. Sau khi ghi, `grep -rn` cụm *"chưa có nhà"* và *"cố ý KHÔNG làm"* — mọi pointer nói ngược quyết
   định mới là bug của **lượt này**, không phải task sau. Cập nhật **F-023** sang *Fixed* kèm ngày.
9. Tick P1-01 ở `work/backlog.md` → *Done*; entry này **ở lại đây**, thêm một dòng *Xong ngày…*
   ở đầu (luật 3 đầu file). Xoá pattern của mình trong `work/scope.txt`.
10. Khối `git commit` dán được, liệt kê từng file, **không** kèm `work/scope.txt`.

**Bẫy hay sửa nhầm nhất:**
- **Đừng "sửa cho sạch" bằng cách xoá câu trong ADR-014.** Nó là lịch sử; sửa tiến bằng một khối
  sửa đổi, đúng cách ADR-014 tự làm hai lần trong ngày 2026-09-02 và 2026-09-03.
- **Đừng đọc §3.5 của bản xuất khẩu thành lược đồ đã chốt** chỉ vì nó cụ thể hơn mọi thứ khác.
  Cụ thể không có nghĩa là đã chốt; nó viết trước hơn hai mươi lời chốt của chủ quán.
- **Đừng gộp bước này với P1-04.** Bước này quyết *ai được đặt tên bảng*; bảng ba cột thì chỉ được
  nói *tầng nào giữ* (§7 của kế hoạch). Gộp là để một lượt vừa quyết ranh giới vừa vi phạm nó.

**Acceptance · Verify:** trong file prompt viết lúc nhận việc (F-001 — entry này trỏ, prompt giữ).

[↑ đầu file](#top)

---

<a id="p1-02"></a>
### P1-02 — Quán đã chốt "mất điện thì không dừng bán", nhưng không tài liệu kiến trúc nào kể tên những thứ ngoài quán mà hệ thống đang dựa vào

✅ **Xong ngày 2026-09-04** — `docs/product/1-system-design/01-ranh-gioi-he-thong.md` (mới):
**sáu** phụ thuộc ngoài `PT-1`…`PT-6`, **sáu** dòng đường suy giảm đủ ba vế *quán làm gì · ai bù ·
bù lúc nào*, actor **trỏ** về pha 0 chứ không chép. Mở **U-035** (quán mất mạng mà hệ thống vẫn
sống: khách web vẫn đặt được, quán không thấy) và **F-027** (hai trong năm phụ thuộc mà kế hoạch §6
kể tên — Telegram · một VPS — chỉ có ở bản xuất khẩu, thứ ADR-035 vừa chốt là không sở hữu gì; nó
là đầu vào của cả bốn ràng buộc ẩn ở **P1-08**). ⇒ **P1-08 hết bị P1-02 chặn** (P1-11 vẫn chờ
P1-03 → P1-10); ô thứ tư của cổng chất lượng §9 — *mỗi phụ thuộc ngoài có một đường suy giảm* —
**tick được**, nhưng nó không chứng minh mỗi phụ thuộc đã có nhà: đó là F-027.
Entry ở lại đây theo luật 3 đầu file; dòng `- [x]` ở
`work/backlog.md` → *Done*.

**Prompt:** [`prompt/SD/P1-02-ranh-gioi-he-thong-L2.md`](../../prompt/SD/P1-02-ranh-gioi-he-thong-L2.md)
(viết 2026-09-04, T-051) — **L2** · bước 2/14 (kế hoạch §6) · **cần xong trước:** P1-01, **đã xong
2026-09-04** · không chờ câu hỏi nào đang mở

**Goal:**
Xong rồi thì có một chỗ duy nhất trả lời: hệ thống này dựa vào những gì **nằm ngoài nó**, và mỗi
thứ ấy chết thì quán làm gì, ai bù, bù lúc nào. Người dựng pha 2–5 đọc một mục là biết mình không
được thiết kế như thể mọi thứ luôn sống.

**Nói một câu, việc phải làm là gì:**
Liệt kê actor và **phụ thuộc ngoài**, mỗi phụ thuộc kèm **một** dòng đường suy giảm, vào một file
mới của pha 1. Việc **không** phải làm: đừng thiết kế cơ chế dự phòng (retry, hàng đợi, cache) —
bước này chỉ nói *mất nó thì quán làm gì*, còn cơ chế là chuyện của pha 3 và P1-08.

**Vì sao có task này:**
Bốn dữ kiện đã chốt nằm rải ở bốn chỗ và chưa chỗ nào gom lại thành *phụ thuộc ngoài*:

| Thứ nằm ngoài hệ thống | Đã chốt ở | Hôm nay ai giữ |
|---|---|---|
| **VietQR là mã TĨNH** ⇒ không có webhook báo tiền về | `architecture.md` §7 · `shop-facts.md` §1 | §7 nói *"đừng thiết kế như thể có webhook"*, nhưng không mục nào kể nó là một phụ thuộc |
| **Tin nhắn báo có** của ngân hàng — nguồn đối soát thứ ba | `shop-facts.md` §6.10 (chủ quán chốt 2026-09-01) | chỉ là một dòng trong luật đối soát |
| **Telegram** báo đơn web về quán | `master_plan/prompt-fullstack.md` §3.4 | một bản xuất khẩu, không phải owner |
| **Sổ giấy** khi mất điện / mất mạng / hỏng máy | `shop-facts.md` §6.11 (chủ quán chốt 2026-09-02) | luật nghiệp vụ; hệ quả kiến trúc chưa ai viết |

Chủ quán đã chốt một câu mà phần lớn hệ thống POS không chốt: **mất điện thì quán không dừng bán.**
Một hệ thống chỉ đúng khi nó đang chạy thì không phục vụ được cái quán này — và hôm nay câu ấy chỉ
sống ở tầng nghiệp vụ.

**Không làm thì mất gì:**
- **Có người thiết kế đối soát VietQR bằng một webhook không tồn tại.** `architecture.md` §7 đã
  cảnh báo đúng chỗ này; cảnh báo nằm trong một mục về *tiền*, nên người dựng tầng tích hợp không
  đọc tới.
- **Mất mạng giữa buổi mà không ai có luật.** Quán chuyển sang giấy, hệ thống thì không biết mình
  đang thiếu dữ liệu ⇒ đối soát cuối ngày báo lệch, và lý do chỉ là *"chưa gõ xong"* —
  `shop-facts.md` §6.11 đã suy ra đúng ca này nhưng chưa tầng nào cất nó.
- **Mất một trong ba nguồn đối soát mà bảng vẫn đòi ngưỡng 0đ** ⇒ nút *"đóng ca dù lệch"* sẽ được
  ai đó thêm vào, và luật ngưỡng 0đ (`architecture.md` §6.4 luật 3) chết ngay hôm ấy.

**Cách hoàn thành — đủ mười bước, 1 tới 10.**
Luật chung ở `work/backlog.md` → *Vòng chạy một task L1*; dưới đây là việc riêng của bước này.

1. Đọc `architecture.md` §1 (ba mặt) · §7 (bốn đường tiền) · §6.4 (đối soát), `shop-facts.md`
   §6.10 · §6.11 · §1, và `docs/product/0-ba/ban-hang/01-actors-pham-vi.md` §1.4.
2. Khai `work/scope.txt`: file mới của pha 1 + `docs/product/00-index.md`.
3. Chuyển dòng P1-02 sang *In Progress* ở `work/backlog.md` (tạo dòng ấy nếu chưa có — luật 1).
4. Viết file mới: **actor** (trỏ `01-actors-pham-vi.md`, không chép) · **phụ thuộc ngoài** một
   bảng · **đường suy giảm** một dòng cho mỗi phụ thuộc. Thêm một dòng vào bảng *Pha 1* của
   `docs/product/00-index.md` trong **cùng** thay đổi.
5. Không tự thêm một phụ thuộc chủ quán chưa nói tới (ví dụ máy in bill, tổng đài). Thấy một thứ
   khả nghi ⇒ hỏi, hoặc ghi `U-XXX`.
6. `./scripts/gate.sh`.
7. Gate 2: mỗi phụ thuộc trỏ được tới dòng chốt của nó ở `shop-facts.md`.
8. `grep -rn` cụm *"webhook"* và *"Telegram"* — chỗ nào nói ngược mục mới là bug của lượt này.
9. Tick ở `work/backlog.md` → *Done*; entry này ở lại đây kèm dòng *Xong ngày…*; dọn scope.
10. Khối `git commit` dán được.

**Bẫy hay sửa nhầm nhất:**
- **Đừng chép giờ bán, số bàn hay số tài khoản vào file mới.** Chúng thuộc `shop-facts.md`
  (ADR-001); mục này chỉ nói *hệ thống dựa vào cái gì*.
- **Đừng biến "sổ giấy" thành một tính năng.** Nó là **quy trình của người**; thứ hệ thống nợ nó
  chỉ là chỗ nhập bù và một dòng *"còn N lượt bán trên giấy chưa nhập"* ở bảng đối soát.

**Acceptance · Verify:** trong file prompt viết lúc nhận việc.

[↑ đầu file](#top)

---

<a id="p1-03"></a>
### P1-03 — Ba luật "doanh thu tính ngày nào" đã chốt, nhưng "một ngày bán" thì chưa có định nghĩa ở đâu

✅ **Xong ngày 2026-09-04** — `docs/product/1-system-design/02-thoi-gian-ngay-ban.md` (mới):
**một ngày bán = một ngày lịch trong múi giờ quán**, đóng ở mốc đầu và mở ở mốc cuối, phủ **cả hai
mươi tư giờ** chứ không phải giờ bán 06:00–11:00 — nên thu nợ và hoàn tiền lúc 14h đều có ngày.
Kèm bảng **mốc tính tiền** (mỗi việc chạm tiền đúng **một** mốc; ba luật đã chốt **trỏ** về đây chứ
không được nhắc lại bằng lời khác) và mục **nguồn thời gian** (một nguồn, cấp ở nơi ghi, không lấy
từ máy khách — viết bằng ngôn ngữ tầng, không tên cột, không kiểu dữ liệu). `I-014` và `I-015`
**không đổi một chữ**; công thức `architecture.md` §6.4 **không bị viết lại**.
Mở **U-036** — khoản **trả trước** nhận ngày này cho đơn giao ngày khác tính doanh thu ngày nào:
chiều **ngược** của luật nợ §6.14, và không lời chốt nào phủ nó. ⇒ **P1-04 hết bị P1-03 chặn**,
nhưng ô `I-014` của nó phải mang **hai** mã đang mở (`U-036` · `U-037`), không được tick trơn.
Ô thứ ba của cổng chất lượng §9 — *định nghĩa ngày bán có đúng một chỗ* — **tick được**; tick nó là
việc của P1-11/P1-12, lượt này không tick hộ.
*⚠️ **Cập nhật cùng ngày, T-054:** câu *"`I-014` không đổi một chữ"* ở trên đúng cho **lượt P1-03**,
và hết đúng vài giờ sau: chủ quán trả lời `U-032` (*"bán"*) ⇒ `I-014` nay có **ba** dòng và một
ngoại lệ có tên (**ADR-037**), hàng *nhập bù* của bảng §2 hết trống, và `U-037` mở ra.*
*⚠️ **Cập nhật 2026-09-06:** `U-036` và `U-037` cả hai đã đóng — `I-014` nay có **bốn** dòng
(**ADR-040**), và hàng *trả trước* của bảng §2 cũng hết trống. Câu *"không được tick trơn"* ở trên
là lịch sử của lúc ô ấy còn mở.*
Entry ở lại đây theo luật 3 đầu file; dòng `- [x]` ở `work/backlog.md` → *Done*.

**Prompt:** [`prompt/SD/P1-03-ngay-ban-L2.md`](../../prompt/SD/P1-03-ngay-ban-L2.md) (viết 2026-09-04,
T-051) — **L2** · bước 3/14 (kế hoạch §6) · **cần xong trước:** P1-01, **đã xong 2026-09-04** ·
~~⛔ đang chặn: U-032~~ — **chủ quán trả lời 2026-09-04 (*"bán"*)**, mục *nhập bù* nay có lời;
`U-037` mở ra từ chính lời chốt ấy (T-054)

**Goal:**
Xong rồi thì mọi phép cộng tiền trong hệ thống — doanh thu, nợ, hoàn, đối soát — dùng **cùng một**
định nghĩa *một ngày bán*, và định nghĩa ấy có đúng một chỗ để đọc.

**Nói một câu, việc phải làm là gì:**
Định nghĩa *ngày bán* cho **phép cộng tiền** rồi ghi vào một file mới của pha 1, kèm ba luật đã
chốt trỏ về nó. Việc **không** phải làm: đừng chốt hộ ca **nhập bù từ sổ giấy** — đó là `U-032`,
chờ chủ quán.

**Vì sao có task này:**
Múi giờ và giờ bán đã là dữ kiện (`shop-facts.md` §1) — đây **không** phải chỗ thiếu. Chỗ thiếu là
*ranh giới một ngày cho phép cộng tiền*, và ba luật đã chốt cùng chạm vào nó theo ba chiều khác
nhau:

| Luật | Tính vào ngày | Chốt ở |
|---|---|---|
| Bán, kể cả khoản khách **nợ** | **ngày ghi nợ** | `shop-facts.md` §6.14 (2026-08-31) |
| **Hoàn tiền** | **ngày hoàn**, không phải ngày bán gốc | §6.4 (2026-09-01) |
| Lượt bán trên **sổ giấy** | *"nhập ngay khi có thể, không có mốc giờ cứng"* | §6.11 (2026-09-02) |

Hai luật đầu đứng vững vì `I-014` giữ câu *"doanh thu một ngày đã đối soát không bao giờ đổi về
sau"*. Luật thứ ba **không** nói ngày nào, và đó chính là `U-032` — mở 2026-09-03 (T-048).
`architecture.md` §6.4 đã bày công thức đối soát với **hai** ngày ngược chiều nhau cho khoản nợ;
công thức ấy chỉ đọc được khi *một ngày* đã có nghĩa.

**Không làm thì mất gì:**
- **Doanh thu một ngày đã đối soát đổi về sau** ⇒ phá đúng thứ `I-014` giữ, và ngưỡng lệch 0đ
  (`shop-facts.md` §6.10 — *"cổng chất lượng mạnh nhất của cả dự án"*) mất nghĩa.
- **Mỗi tầng tự hiểu một ranh giới ngày.** Quán mở 6h–11h nên hầu hết lượt bán nằm gọn trong một
  ngày lịch, và đó chính là chỗ nguy hiểm: sai sót chỉ lộ ra ở đúng ngày mất điện hoặc ngày có
  người trả nợ — tức là những ngày khó đối chiếu nhất.
- **P1-04 không viết được `I-014`**: cột *phép đối chiếu* của nó phải nói *"cộng trong một ngày"*,
  và câu đó rỗng nghĩa cho tới khi bước này xong.

**Cách hoàn thành — đủ mười bước, 1 tới 10.**

1. Đọc `shop-facts.md` §1 · §6.4 · §6.10 · §6.11 · §6.14, `quality/invariants.md` **I-014** ·
   **I-015**, `architecture.md` §6.3 · §6.4, và **U-032** ở `docs/product/99-unknowns.md`.
2. Khai `work/scope.txt`: file mới của pha 1 + `docs/product/00-index.md`.
3. Chuyển dòng P1-03 sang *In Progress*.
4. Viết định nghĩa *ngày bán* + ba luật trỏ về nó. Ca **nhập bù** để **trống có chủ ý**, ghi rõ
   *"đang chờ U-032"* ngay tại chỗ — đúng luật của kế hoạch §9 (một ô không tick được thì để trống
   kèm mã của chỗ đang chặn).
5. **Hỏi chủ quán U-032 nếu hỏi được** — câu hỏi đã soạn sẵn trong chính gạch đầu dòng U-032, viết
   về **cái quán** chứ không về cái bảng trong máy (bài học S-4, `shop-facts.md` §7.2). Có lời
   giải thì ghi vào `shop-facts.md` **trước**, rồi mới viết tiếp mục này.
6. `./scripts/gate.sh`.
7. Gate 2: ba luật trỏ về **một** định nghĩa, `grep` ra đúng một chỗ.
8. `grep -rn "ngày bán"` — mọi chỗ đang dùng cụm ấy phải khớp định nghĩa mới, hoặc được sửa trong
   cùng lượt.
9. Tick *Done*; dòng *Xong ngày…* ở entry này; dọn scope.
10. Khối `git commit`.

**Bẫy hay sửa nhầm nhất:**
- **Đừng định nghĩa *ngày bán* bằng giờ mở cửa.** 6h–11h là giờ **bán**, còn tiền thì đi cả sau
  đó: một lần thu nợ hay hoàn tiền có thể rơi vào 14h. Định nghĩa phải phủ cả những giờ ấy.
- **Đừng tự quyết U-032 bằng câu "cứ tính ngày gõ cho tiện".** Đó là quyết định tiền, và cả hai
  đường ra đều phá một thứ đang có — lý lẽ đầy đủ trong chính U-032.

**Acceptance · Verify:** trong file prompt viết lúc nhận việc.

[↑ đầu file](#top)

---

<a id="p1-04"></a>
### P1-04 — Bảy invariant chạm TIỀN chỉ có cách kiểm bằng kịch bản người; không mục nào nói tầng nào giữ chúng

✅ **Xong ngày 2026-09-06** — `docs/product/1-system-design/03-bao-ve-invariant.md` **§1** (file
mới, bước 4/14, mục nhóm TIỀN) + một dòng vào bảng *Pha 1* của `docs/product/00-index.md`: bảy
mệnh đề `I-002` `I-005` `I-007` `I-012` `I-013` `I-014` `I-015` nay mỗi mệnh đề có một tầng giữ và
một phép đối chiếu ra rỗng; ba trong bảy chỉ tới được tầng 4/5 và nói thẳng *"máy không ngăn
được"* kèm cái máy CÓ giữ thay vào. Toàn bộ kết quả đọc ở `work/backlog.md` → *Done*, dòng
`- [x] P1-04` — không chép lại ở đây (**F-001**). *Dòng này viết bù ngày 2026-09-07 (T-065, đóng
`work/findings.md` **F-032**); ngày ghi ở trên là ngày lượt P1-04 thật sự xong.*

**Prompt:** [`prompt/SD/P1-04-invariant-tien-L2.md`](../../prompt/SD/P1-04-invariant-tien-L2.md)
(viết 2026-09-04, T-057) — **L2** · bước 4/14 (kế hoạch §6) · **cần xong trước:** P1-01 · **P1-03**,
**cả hai đã xong 2026-09-04** (định nghĩa *ngày bán* ở
[`docs/product/1-system-design/02-thoi-gian-ngay-ban.md`](../../docs/product/1-system-design/02-thoi-gian-ngay-ban.md))
· chạy song song được với P1-05, P1-06 · ô `I-014` từng còn **hai** mã đang mở (`U-036` · `U-037`),
cả hai đã đóng 2026-09-06

**Goal:**
Xong rồi thì bảy mệnh đề chạm tiền — `I-002` `I-005` `I-007` `I-012` `I-013` `I-014` `I-015` —
mỗi mệnh đề có **tầng giữ nó** và **một phép đối chiếu ra rỗng**, và chỗ nào chỉ có người giữ thì
nói thẳng ra như thế.

**Nói một câu, việc phải làm là gì:**
Điền cột giữa và cột phải cho bảy mệnh đề, dùng **đúng** năm giá trị của từ vựng ở kế hoạch §7.
Việc **không** phải làm: đừng đặt tên bảng, tên cột hay ràng buộc cụ thể — nói *"cơ sở dữ liệu
giữ"*, không nói *"`UNIQUE(...)`"* (kế hoạch §3).

**Vì sao có task này:**
`quality/invariants.md` giữ `I-001`…`I-018` với ba khối *Invariant · Why · Verification*, và khối
*Verification* viết bằng **kịch bản nghiệp vụ** — cách **một người** kiểm. Bảng sáu pha
(`master_plan/prompt-fullstack.md` §7) đòi ở pha 1 một bảng **ba cột**, trong đó cột giữa là
*cơ chế cụ thể bảo vệ*. Cột ấy hôm nay **không mục nào có**. Bảy mệnh đề trong nhóm này là nhóm
chạm tiền, nên chúng đi trước.

**Không làm thì mất gì:**
- **Thu sai tiền mà không cơ chế nào chặn và không phép kiểm nào bắt.** Đây là đúng câu
  `master_plan/phase_1_system_design_banh_cuon_ba_thanh.md` §10 gọi là rủi ro lớn nhất của pha, và
  nó vẫn đúng nguyên văn.
- **Pha 2 không biết cái gì phải do database giữ.** `architecture.md` §12.3 đã làm mẫu đúng một
  lần cho phần **nợ** (ba ràng buộc *"để database giữ, không để mã ứng dụng giữ"*); sáu mệnh đề
  còn lại của nhóm này chưa ai làm việc ấy.
- **Rủi ro đặc thù của nhóm tiền:** vài mệnh đề ở đây **chỉ** có người giữ, và nếu không nói ra
  thì bảng trông như đã đủ. Ví dụ *"đã nhận tiền"* của VietQR: mã là mã **tĩnh**, không webhook
  (`architecture.md` §7), nên câu ấy do **người đứng quầy** nói — máy không xác minh được.

**Cách hoàn thành — đủ mười bước, 1 tới 10.**

1. Đọc kế hoạch §7 (năm tầng) trước tiên, rồi bảy mục `I-0xx` ở `quality/invariants.md`, rồi
   `architecture.md` §6.3 · §6.4 · §7 · §12.2 · §12.3.
2. Khai `work/scope.txt`: file bảng ba cột của pha 1 + `docs/product/00-index.md`.
   **Không** khai `quality/invariants.md`: bước này **không** sửa mệnh đề, chỉ nói ai giữ nó.
3. Chuyển dòng P1-04 sang *In Progress*.
4. Điền bảy hàng. Mỗi hàng: mệnh đề **trỏ** `I-0xx` (không chép câu) · tầng (một trong năm) ·
   phép đối chiếu dạng *"tập này phải rỗng"* bằng ngôn ngữ nghiệp vụ.
5. Gặp mệnh đề mà **không** tầng máy nào giữ được ⇒ ghi tầng 4 hoặc 5 và viết thẳng *"máy không
   ngăn được"*. Đừng nâng cấp cho đẹp bảng; đừng tự thêm một luật mới để nâng nó lên tầng 1 — thêm
   luật là việc của chủ quán.
6. `./scripts/gate.sh`.
7. Gate 2: bảy hàng, không ô trống, mỗi tầng là một trong năm giá trị.
8. Nếu trong lúc điền phát hiện một mệnh đề ở `quality/invariants.md` **sai** hoặc thiếu vế ⇒ đó
   là finding, ghi `F-XXX`; **không** sửa mệnh đề trong bước này (sửa invariant là task riêng, và
   nó chạm nghiệp vụ).
9. Tick *Done*; dòng *Xong ngày…*; dọn scope.
10. Khối `git commit`.

**Bẫy hay sửa nhầm nhất:**
- **`I-005` (nợ) rất dễ ghi nhầm là "đã có ràng buộc".** `architecture.md` §12.3 mới là **đề xuất
  gửi pha 2**, chính nó nói vậy — đừng đọc thành *đã chốt*.
- **`I-014` (doanh thu hai nguồn) có hai vế**: cộng đủ hai nguồn, **và** không khoản nào đứng ở cả
  hai. Vế thứ hai mới là vế database giữ được; vế thứ nhất là một phép cộng, và nó chỉ đúng khi
  *ngày bán* đã có nghĩa — **P1-03 xong 2026-09-04**, định nghĩa ở
  [`docs/product/1-system-design/02-thoi-gian-ngay-ban.md`](../../docs/product/1-system-design/02-thoi-gian-ngay-ban.md)
  §1, và bảng §2 của file ấy còn **một hàng để trống** (`U-036`) ⇒ ô của `I-014` phải
  mang hai mã đó, không tick trơn.
- **`I-015` (một lần thu chia hai phương thức) đừng gộp với `I-002`.** Một cái nói *tổng các phần
  bằng số phải trả*, cái kia nói *tổng phiên bằng tổng đơn* — hai phép cộng khác nhau, và đối soát
  chia theo **phương thức** (`shop-facts.md` §6.10) chỉ đọc được cái thứ nhất.

**Acceptance · Verify:** trong file prompt viết lúc nhận việc.

**XONG 2026-09-06.** Đầu ra: [`docs/product/1-system-design/03-bao-ve-invariant.md`](../../docs/product/1-system-design/03-bao-ve-invariant.md)
— file **mới**, mở đầu + **§1 nhóm TIỀN** với **bảy** hàng, ba ô mỗi hàng. Ba ô chỉ tới được tầng 4
hoặc 5 và đều nói thẳng *"máy không ngăn được"*: `I-012` (chỗ đứng dùng chung) · `I-014` (vế *cộng
đủ hai nguồn*) · `I-015` (vế *tiền đã thật sự vào tài khoản* — VietQR **tĩnh**). Ô `I-014` mang cả
`U-036` và `U-037`, kèm phương án hẹp: ngày còn khoản chưa có mốc hoặc còn lượt bán trên giấy chưa
nhập thì phép đối chiếu **không kết luận**. `I-019` · `I-020` · `I-021` để nguyên **ngoài** bảng,
có tên ở §1.3, và **F-026** được đo lại (**ba** mệnh đề mồ côi, một trong ba chạm tiền).
§2 (**P1-05**) và §3 (**P1-06**) của file ấy còn trống — hai bước ấy **thêm** mục của mình.

[↑ đầu file](#top)

---

<a id="p1-05"></a>
### P1-05 — Sáu invariant vòng đời bàn và đơn chưa có tầng giữ, trong khi đúng chúng là chỗ bàn và đơn bị kẹt

✅ **Xong ngày 2026-09-06** — `docs/product/1-system-design/03-bao-ve-invariant.md` **§2** (bước
5/13, mục nhóm VÒNG ĐỜI của file dùng chung): sáu mệnh đề `I-001` `I-003` `I-004` `I-006` `I-016`
`I-017` nay mỗi mệnh đề có một tầng giữ và một phép đối chiếu ra rỗng. `I-004` đổi hình ngay giữa
lượt vì chủ quán trả lời `U-033` đúng ngày ấy, nên vế thứ tư viết thẳng cơ chế thật (**tầng 4**)
thay vì "đang treo"; `S-6` là mã treo duy nhất còn lại của nhóm. Toàn bộ kết quả đọc ở
`work/backlog.md` → *Done*, dòng `- [x] P1-05` — không chép lại ở đây (**F-001**). *Dòng này viết
bù ngày 2026-09-07 (T-065, đóng `work/findings.md` **F-032**); ngày ghi ở trên là ngày lượt P1-05
thật sự xong.*

**Prompt:** [`prompt/SD/P1-05-invariant-vong-doi-L2.md`](../../prompt/SD/P1-05-invariant-vong-doi-L2.md)
(viết 2026-09-04, T-051) — **L2** · bước 5/14 (kế hoạch §6) · **cần xong trước:** P1-01, **đã xong
2026-09-04** · ✅ **F-026 đã đóng hẳn 2026-09-07**: `I-019` · `I-020` sang `P1-13`, `I-021` sang `P1-14` — không mệnh đề nào trong ba cái thuộc bảng này ·
⚠️ **U-031 ĐÃ ĐÓNG 2026-09-04** (T-055, *"pos"*) ⇒ ca đơn **giao tận nơi** của `I-017` nay có lời,
viết thẳng, **không** còn là chỗ treo; vế *lúc nào* là **S-6** (`shop-facts.md` §7.2) và vế ấy vẫn
viết theo phương án hẹp · ~~U-033 vẫn chạm `I-004` (đơn huỷ sau khi bếp đã làm xong) — viết theo
phương án hẹp và ghi là đang treo~~ — **chủ quán trả lời 2026-09-06** (*"tính vào bàn khác, pos sẽ
cập nhật"*, `shop-facts.md` §5.4): chỗ đã làm xong chuyển sang bàn khác đang chờ, POS chọn — tầng 4,
không còn là chỗ treo · chạy song song được với P1-04, P1-06

**Goal:**
Xong rồi thì sáu mệnh đề vòng đời — `I-001` `I-003` `I-004` `I-006` `I-016` `I-017` — mỗi mệnh đề
có tầng giữ và phép đối chiếu, kể cả ca **ghép bàn** và ca **suất đem về**.

**Nói một câu, việc phải làm là gì:**
Điền sáu hàng theo từ vựng năm tầng. Việc **không** phải làm: đừng vẽ máy trạng thái mới — bảng
chuyển trạng thái đã chốt ở `docs/product/0-ba/ban-hang/05-vong-doi.md` §5, bước này chỉ nói **ai
giữ** cho nó đúng.

**Vì sao có task này:**
Nhóm này là chỗ *bàn kẹt* và *đơn kẹt*, và nó có hai ca mà một bảng viết ẩu sẽ bỏ sót:

- **`I-001` không đối xứng.** Một bàn nằm trong nhiều nhất một phiên chưa thanh toán, nhưng **một
  phiên gắn được nhiều bàn** khi khách ghép bàn (`ADR-027`, chủ quán chốt 2026-08-31). Một cơ chế
  chỉ đọc theo chiều *bàn → phiên* sẽ chặn nhầm chính ca ghép bàn.
- **`I-004` là chỗ hai trục gặp nhau.** `ADR-009`: nhu cầu sản xuất là trục riêng; hai trục gặp
  nhau đúng **một** chỗ — đơn **đã duyệt** thì nhập nhu cầu, đơn **huỷ** thì rút ra
  (`architecture.md` §2). Cơ chế giữ `I-004` phải giữ đúng một chỗ ấy.

**Không làm thì mất gì:**
- **Hai phiên trên một bàn** ⇒ một hoá đơn không ai thu; đây là ca `master_plan/prompt-fullstack.md`
  §3.5 chi tiết 4 đã kể tên trước cả khi có dự án này.
- ~~**Đơn giao tận nơi không bao giờ `Hoàn thành` được**, hoặc quầy bấm khống một mốc cho suất
  đang ở nhà khách~~ — hai đường ấy nằm trong **U-031**, **đóng 2026-09-04**: quầy bấm, không có
  ngoại lệ. Chỗ còn lại của cùng ca này là **S-6** — quầy bấm **lúc nào** (`shop-facts.md` §7.2).
- **Bàn báo trống trong khi phiên còn mở** ⇒ khách mới bị gán vào bàn đang có khách (`I-003`).

**Cách hoàn thành — đủ mười bước, 1 tới 10.**

1. Đọc kế hoạch §7, sáu mục `I-0xx`, `docs/product/0-ba/ban-hang/05-vong-doi.md` §5 (bảng chuyển
   trạng thái) và `architecture.md` §2 · §3.1.
2. Khai `work/scope.txt`: file bảng ba cột + `docs/product/00-index.md`.
3. Chuyển dòng P1-05 sang *In Progress*.
4. Điền sáu hàng. `I-001` phải nói được cả ca ghép bàn; `I-016` phải nói rõ *"chuyển trạng thái
   ngoài bảng §5 bị từ chối"* là tầng nào giữ.
5. **U-031 đã có lời 2026-09-04** (*"pos"* — quầy bấm mốc *"đã ra bàn"* kể cả với đơn giao) ⇒
   phần `I-017` liên quan đơn giao tận nơi viết **thẳng**, không còn treo. Chỗ **còn** treo của ca
   ấy là **S-6** — quầy bấm **lúc nào** (`shop-facts.md` §7.2, chỗ **suy ra**): vế đó viết theo
   **phương án hẹp nhất** và ghi thẳng là đang treo (`CLAUDE.md` §3.5, đúng cách `architecture.md`
   §11 dặn).
6. `./scripts/gate.sh`.
7. Gate 2: sáu hàng, không ô trống.
8. `grep -rn "một bàn một phiên"` — mọi chỗ diễn đạt tắt câu ấy phải khớp bản không đối xứng của
   `I-001`, hoặc sửa trong cùng lượt.
9. Tick *Done*; dòng *Xong ngày…*; dọn scope.
10. Khối `git commit`.

**Bẫy hay sửa nhầm nhất:**
- **Đừng ghi `I-006` (suất "đem về" của khách ngồi bàn) vào nhóm đơn mang đi.** Chủ quán chốt
  2026-08-31: suất ấy thuộc **phiên bàn** (`ADR-029`), và đó cũng là lý do báo cáo doanh thu đếm
  nó ở nguồn phiên bàn (`architecture.md` §6.3).
- **Đừng để `I-017` mâu thuẫn `ADR-017`.** Đơn đã `Hoàn thành` vẫn **huỷ được** (chủ quán chốt
  2026-09-02); ràng buộc *"phiên không đóng khi còn đơn chưa xong"* không được biến thành *"trạng
  thái cuối là bất biến"*.

**Acceptance · Verify:** trong file prompt viết lúc nhận việc.

**XONG 2026-09-06.** Đầu ra: [`docs/product/1-system-design/03-bao-ve-invariant.md`](../../docs/product/1-system-design/03-bao-ve-invariant.md)
§2 (mới) — **sáu** hàng, ba ô mỗi hàng, không ô nào trống. `I-001` nói được cả ca ghép bàn (ràng buộc
buộc theo **từng bàn**, không theo từng phiên, nên tự nhiên cho phép một phiên nhiều bàn) và ca chờ
thanh toán (ràng buộc phải phủ cả trạng thái ấy, không chỉ trạng thái đang mở).

⚠️ **Sự thật đổi hình NGAY GIỮA lượt này: `U-033` được chủ quán trả lời 2026-09-06** (cùng ngày, một
lượt khác — bảy câu còn mở cùng lúc, `docs/product/99-unknowns.md` → *Đã có lời giải*) — **sau** khi
warning ở đầu entry này viết *"U-033 vẫn chạm I-004 ... ghi là đang treo"**. Phát hiện được vì brief
đầu phiên báo `U-033` còn mở trong khi `99-unknowns.md`/`shop-facts.md` sống (uncommitted, cùng cây)
đã có lời giải — hai nguồn lệch nhau đúng bởi một lượt khác chưa commit. Đã sửa lại theo sự thật
**hiện tại**, không theo khung của prompt viết trước đó (`CLAUDE.md`: khi bộ nhớ và thực tế sống lệch
nhau, tin thực tế sống). `I-004` vì thế có **bốn vế, ba tầng** — chưa duyệt không việc (tầng 1) · đã
duyệt đủ việc (tầng 2) · huỷ rút nhu cầu việc chưa xong (tầng 3) · **huỷ SAU KHI đã làm xong (tầng
4, không còn "đang treo")**: chỗ đã làm xong chuyển sang bàn khác đang chờ đúng thứ ấy, **POS chọn
bàn nhận và cập nhật** — tầng 4 vì chọn là quyết định của người, máy chỉ bày ra ai đang chờ; máy
không ngăn được một lần chọn nhầm bàn. `I-006` **trỏ** sang cơ chế tầng 1 đã viết ở `I-007` (§1, cùng
một ranh giới) thay vì mô tả lại, và thêm tầng 3 cho vế suất "đem về" đi đúng vào phiên bàn. `I-016`
là tầng 3 kiểu "đúng một cửa", nói rõ vì sao nó khoá một **luật** chứ không phải một danh sách case
cố định (danh sách đã đổi ba lần mà mệnh đề không sửa một chữ). `I-017` là tầng 2 (đọc rồi ghi trong
cùng một giao dịch), không chứa câu nào nói trạng thái cuối bất biến (đơn `Hoàn thành` vẫn huỷ được —
ADR-017), và phần đơn giao tận nơi viết thẳng — quầy bấm mốc "đã ra bàn" không ngoại lệ (U-031, đã
đóng) — chỉ vế **lúc nào** còn treo, chờ **`S-6`** (tính tới 2026-09-06 vẫn *"chưa hỏi"* — **mã treo
duy nhất còn lại** của cả nhóm, khác lúc viết prompt khi còn hai mã). **Không sửa một chữ nào của
`quality/invariants.md`** (`git diff --stat` rỗng), không chạm `05-vong-doi.md` §5 hay
`architecture.md` §2 · §3.1, không sửa mở đầu hay §1 của file dùng chung (F-010 · F-014), không một
tên bảng · cột · ràng buộc · endpoint · route · component nào (ADR-035). **F-026 không được kéo vào**
(I-019 · I-020 để nguyên ngoài §2, đúng luật của prompt). Gate xanh (2026-09-06).

[↑ đầu file](#top)

---

<a id="p1-06"></a>
### P1-06 — Năm invariant menu · giá · vết chưa có tầng giữ, và một trong năm là mệnh đề mà máy CỐ Ý không giữ

**Prompt:** [`prompt/SD/P1-06-invariant-menu-gia-vet-L2.md`](../../prompt/SD/P1-06-invariant-menu-gia-vet-L2.md)
(viết 2026-09-04, T-051) — **L2** · bước 6/14 (kế hoạch §6) · **cần xong trước:** P1-01, **đã xong
2026-09-04** · ✅ **F-026 đã đóng hẳn 2026-09-07**: `I-019` · `I-020` nay có nhóm riêng, `P1-13`
(`#p1-13`); `I-021` vào nhóm TIỀN ở `P1-14` (`#p1-14`) — không cái nào thuộc bảng này · chạy song song được với P1-04, P1-05, P1-13

✅ **Xong ngày 2026-09-07** — `docs/product/1-system-design/03-bao-ve-invariant.md` **§3** (mới,
bước 6/14, file dùng chung bốn chủ): năm mệnh đề `I-008` `I-009` `I-010` `I-011` `I-018` nay có
tầng giữ và một phép đối chiếu ra rỗng. `I-011` ghi đúng **tầng 4 — máy không ngăn được**, giữ
thay bằng lời nhắc trước khi lưu và một vết đọc được sau (`I-018`), không bị nâng lên tầng máy dù
bảng sẽ đẹp hơn nếu ghi tầng 1. `I-009` đọc rõ mốc khoá giá là **từng lượt gọi** nên một hoá đơn
phiên bàn mang hai mức giá là kết quả **đúng**, không phải một chỗ hỏng. Không sửa một chữ nào của
`quality/invariants.md`, không chạm mục của P1-04/P1-05/P1-13 trong cùng file. Gate xanh.

**Goal:**
Xong rồi thì năm mệnh đề — `I-008` `I-009` `I-010` `I-011` `I-018` — có tầng giữ và phép đối
chiếu, và `I-011` được ghi đúng là **tầng người**, không bị nâng lên tầng máy.

**Nói một câu, việc phải làm là gì:**
Điền năm hàng. Việc **không** phải làm: đừng siết `I-011` thành *"máy chặn"* — chủ quán đã chốt
ngược lại, và siết nó là tự đặt luật nghiệp vụ (`CLAUDE.md` §3.5).

**Vì sao có task này:**
Nhóm này chứa ca dạy được nhiều nhất của cả pha. **`I-011`** — *đổi thành phần suất trong giờ bán
không bao giờ xảy ra âm thầm* — từng được viết là *"thành phần suất không đổi trong giờ bán"*, và
câu đó **sai** kể từ lúc chủ quán trả lời `U-018` (2026-09-01): máy **chỉ nhắc một câu rồi vẫn cho
lưu**, vì luật *"chờ hết buổi"* là luật cho **người**. Bài học đã ghi ở
`docs/product/99-unknowns.md`: *một invariant hệ thống không giữ nổi thì không phải invariant* —
thứ sản phẩm giữ được là chuyện đó không xảy ra **âm thầm**: nhắc trước, để vết sau.

Bốn mệnh đề còn lại đều có chỗ dễ sai riêng: `I-008` có **hai** cửa và chúng có **thứ tự** (đang
tạm dừng ⇒ chặn; không tạm dừng ⇒ mới xét giờ bán — `architecture.md` §6.2); `I-009` là snapshot,
thứ chỉ lộ ra sau vài tuần; `I-010` là *từ chối*, **không bao giờ sửa hộ**; `I-018` là mệnh đề đã
**thay** cả `GĐ-01` lẫn `GĐ-05` ngày 2026-09-02.

**Không làm thì mất gì:**
- **Đơn cũ đổi giá theo menu mới** ⇒ doanh thu lịch sử tự đổi, và không đối chiếu được với tiền
  thực thu. Đây là lát cắt C của cả dự án (`prompt-fullstack.md` §5.1).
- **Bảng ba cột nói dối ở đúng một hàng.** Nếu `I-011` được ghi là tầng 1, pha 2 sẽ dựng một ràng
  buộc chặn thật — và quán mất khả năng sửa thành phần giữa buổi, thứ chủ quán cố ý giữ.
- **Mất vết** ⇒ `ADR-024` (MVP **có** lưu vết, phạm vi = thao tác chạm tiền và chạm trạng thái)
  thành một câu không ai thi hành.

**Cách hoàn thành — đủ mười bước, 1 tới 10.**

1. Đọc kế hoạch §7, năm mục `I-0xx`, `ADR-023` · `ADR-024`, `architecture.md` §6.1 · §6.2, và
   mục *Đã có lời giải* của `docs/product/99-unknowns.md` phần `U-018`.
2. Khai `work/scope.txt`: file bảng ba cột + `docs/product/00-index.md`.
3. Chuyển dòng P1-06 sang *In Progress*.
4. Điền năm hàng. `I-008` phải nói được **thứ tự** hai cửa; `I-011` ghi tầng 4 kèm câu *"máy không
   ngăn được"* và nói rõ cái máy **có** giữ: lời nhắc + cái vết.
5. Không tự thêm một luật nào cho `I-011`. Muốn máy chặn ⇒ đó là câu hỏi cho chủ quán.
6. `./scripts/gate.sh`.
7. Gate 2: năm hàng, không ô trống; hàng `I-011` chứa câu *"máy không ngăn được"*.
8. `grep -rn "không đổi trong giờ bán"` — bản chữ cũ của `I-011` còn sót ở đâu thì sửa trong cùng
   lượt.
9. Tick *Done*; dòng *Xong ngày…*; dọn scope.
10. Khối `git commit`.

**Bẫy hay sửa nhầm nhất:**
- **`I-009` không phải "khoá giá theo phiên".** Mốc khoá giá là **từng lượt gọi** (`ADR-023`), nên
  **một hoá đơn phiên bàn được phép mang hai mức giá** — và đó là kết quả **đúng**.
- **`I-010` là *từ chối*, không phải *sửa hộ*.** Tổ hợp `Chay` + `Nhiều nhân` bị chặn, không được
  tự bỏ bớt option cho hợp lệ.

**Acceptance · Verify:** trong file prompt viết lúc nhận việc.

[↑ đầu file](#top)

---

<a id="p1-07"></a>
### P1-07 — Sáu chỗ thiếu ở §8 mới là một DANH SÁCH; pha 2 không có câu yêu cầu nào để đối chiếu lược đồ

**Prompt:** chưa có — **L2** · bước 7/14 (kế hoạch §6) · **cần xong trước:** P1-04 ✔ · P1-05 ✔ ·
P1-06 ✔ · **P1-13** ✔ · **P1-14** ✔ (cả năm xong tính tới 2026-09-07) · **BA-12 đã xong
2026-09-04** ⇒ hết bị chặn · ⚠️ chạm **S-5** và **S-6** ở phần *đã phục vụ cho từng bàn*
(**U-031** và **U-033** đều đã đóng; chỗ còn lại của hai ca ấy là **S-6** và ca *không bàn nào
đang chờ đúng thứ đã làm*)

✅ **Xong ngày 2026-09-07** — [`docs/product/1-system-design/04-yeu-cau-du-lieu.md`](../../docs/product/1-system-design/04-yeu-cau-du-lieu.md)
(mới, bước 7/14, **một chủ**): **hai mươi** dòng yêu cầu `YC-01`…`YC-20`, mỗi dòng viết bằng đúng
hai dạng câu *phải ghi lại được X* / *phải không thể xảy ra Y*. §1 khớp **một-đối-một** với bảng
chỗ thiếu ở `architecture.md` §8, và đó là phép chấm giữ hai danh sách khỏi trôi khỏi nhau; §2 nợ
(trỏ §12.3, **không chép**), §3 vết (`I-012` và `I-018` giữ nguyên **hai** mệnh đề), §4 trực trạm
(ba việc §4 đòi), §5 ba câu `02-thoi-gian-ngay-ban.md` §5 giao sang, §6 ba chỗ chưa chắc để trống
có tên.

⚠️ **Bước 8 tìm ra chỗ thiếu thứ BẢY và thứ TÁM, và cả hai đã vào `architecture.md` §8 trong cùng
lượt** — đúng câu §8 tự dặn. Cả hai là lời chốt của chủ quán **sau** ngày đo cũ của §8
(2026-08-31), nên §8 không thể có chúng lúc viết: **mẻ + con số *đã làm xong, còn ở bếp*** (chốt
2026-09-01, cộng ca đổi chủ 2026-09-06) và **lượt bán nhập bù từ sổ giấy** (chốt 2026-09-04,
`ADR-037`). Tiêu đề §8 vì thế **bỏ số đếm cứng** — *Sáu chỗ…* → *Những chỗ…*, gọi tên thay vì đếm
(`work/findings.md` **F-003** · **F-018**) — và bốn pointer đếm *"sáu"* dọn trong cùng thay đổi
(`architecture.md` §12.3 · §14.2, kế hoạch pha 1 §4.4 · §6, `work/backlog_done/backlog_AD.md` ADM-21). Hai
pointer chết khác trong `architecture.md` §13 cũng sửa: BA-12 *"chưa viết"* (xong 2026-09-04) và
một hàng mới trỏ về file của bước này.

**Goal:**
Xong rồi thì pha 2 có một danh sách **yêu cầu** — *phải ghi lại được X* / *phải không thể xảy ra
Y* — đủ để tự chấm bất kỳ lược đồ nào nó dựng, mà không câu nào trong danh sách ấy nhắc tên bảng.

**Nói một câu, việc phải làm là gì:**
Chuyển sáu chỗ thiếu ở `architecture.md` §8, cộng phần **nợ** (§12.3), phần **vết** (`I-012`,
`I-018`) và phần **ai đang trực trạm nào** (§4), thành câu yêu cầu bằng ngôn ngữ nghiệp vụ. Việc
**không** phải làm: đừng thiết kế bảng — kể cả khi §12.3 đã làm mẫu, vì chính §12.3 tự khai nó là
**đề xuất gửi sang pha 2**, không phải lược đồ đã chốt.

**Vì sao có task này:**
`architecture.md` §8 đo được **sáu** thứ mà đề xuất 16 bảng chưa có chỗ cất — vết hoàn tiền ·
khoản nợ · vết thao tác chạm tiền/chạm trạng thái · ai đang trực trạm nào · note *"đem về"* · đã
phục vụ bao nhiêu cho từng bàn — và nói thẳng đó là *"danh sách chỗ thiếu đã biết tính tới
2026-08-31, không phải lời hứa là đã đủ"*. Danh sách ấy nói *thiếu cái gì*; nó **không** nói
*phải đúng cái gì*, nên pha 2 không dùng nó để chấm được.

Hai chỗ trong danh sách ấy phụ thuộc việc chưa xong lúc entry này được viết: **BA-12** (lát cắt
sản xuất theo mẻ — **đã xong 2026-09-04**) và **S-5** (bấm *"đã bưng ra bàn"* theo đơn vị nào —
suy ra, **vẫn chưa hỏi chủ quán**).

**Không làm thì mất gì:**
- **Lược đồ pha 2 không cất được vết hoàn tiền và khoản nợ** ⇒ đối soát ngưỡng 0đ không thực hiện
  được. `architecture.md` §6.4 luật 2 đòi *mỗi dòng trừ/cộng phải mở ra được thành danh sách từng
  khoản, mỗi khoản có người đứng tên*; không có chỗ cất thì câu ấy vô nghĩa.
- **Quyền vẫn phải gán theo `role`** ⇒ sai đúng luật `ADR-016`: quyền gắn **chỗ đứng**, không gắn
  chức vụ. `architecture.md` §4 đã chỉ ra một cột `role` cố định **không diễn được** ca chủ quán
  không đứng quầy.
- **Khách mang về một đĩa không gói** — note *"đem về"* là chỗ chủ quán nhấn đúng chữ (§6.15).

**Cách hoàn thành — đủ mười bước, 1 tới 10.**

1. Đọc `architecture.md` §8 · §4 · §12.1–§12.3, `quality/invariants.md` `I-012` · `I-018`,
   `shop-facts.md` §6.4 · §6.14 · §6.15, và **§3.4 của `docs/product/0-ba/ban-hang/03-lat-cat.md`**
   (BA-12, xong 2026-09-04) — kể cả mục §3.4.5, nơi phương án hẹp của **U-033** được viết thẳng ra.
2. Khai `work/scope.txt`: file yêu cầu dữ liệu của pha 1 + `docs/product/00-index.md`.
3. Chuyển dòng P1-07 sang *In Progress*.
4. Mỗi dòng của §8 sinh **đúng một** dòng yêu cầu. Thêm ba nhóm §8 chưa kể: nợ · vết · trực trạm.
5. **Đừng suy hộ S-5 và S-6** (U-031 đã đóng 2026-09-04; vế *lúc nào* của nó là S-6). Chỗ
   *"đã phục vụ cho từng bàn"* viết theo phương án hẹp, ghi rõ
   đơn vị đếm là **bàn** và đơn vị bấm là **mẻ** (`U-017` đã chốt), rồi đánh dấu phần chưa chắc.
6. `./scripts/gate.sh`.
7. Gate 2: mỗi dòng §8 có đúng một dòng yêu cầu; bộ lọc tên bảng/tên cột trong file mới **rỗng**,
   và dán cả lệnh **chưa lọc** cạnh lệnh đã lọc (`F-017`).
8. `grep -rn` §8 — nếu tìm ra **chỗ thiếu thứ bảy** thì thêm vào §8 của `architecture.md` trong
   cùng lượt, đúng câu §8 đã dặn: *"Gặp chỗ thứ bảy thì thêm vào đây, đừng tự thiết kế quanh nó"*.
9. Tick *Done*; dòng *Xong ngày…*; dọn scope.
10. Khối `git commit`.

**Bẫy hay sửa nhầm nhất:**
- **Đừng chép §12.3 sang file mới.** Nó đã là một mục đứng được; chép là tạo bản thứ hai (F-001).
  Dòng yêu cầu chỉ cần trỏ *"hình dạng nhỏ nhất đủ dùng ở §12.3"*.
- **Đừng mã hoá ba tổ hợp nồi.** `architecture.md` §2 chốt: đó là kiến thức của **người đứng bếp**,
  không phải tham số của thuật toán — *"máy không làm, để người làm"*.

**Acceptance · Verify:** trong file prompt viết lúc nhận việc.

[↑ đầu file](#top)

---

<a id="p1-08"></a>
### P1-08 — Bốn ràng buộc kiến trúc ẩn chỉ sống ở một bản xuất khẩu, và không cái nào có dấu hiệu xem lại đo được

✅ **Xong ngày 2026-09-08** — [`docs/product/1-system-design/05-realtime-va-du-phong.md`](../../docs/product/1-system-design/05-realtime-va-du-phong.md)
(file mới): §1 hai đường xuống trạm · §2 bốn ràng buộc `RB-1`…`RB-4` mỗi cái một **dấu hiệu đo
được** kèm *ai đo bằng cái gì đã có* · §3 bốn câu luật cho *hệ thống dựa vào cái gì để nói quán
đang mất kết nối* (đầu vào cho điều kiện thứ ba của `I-008`) · §4 ba chỗ để trống có tên.
Quyết định: `docs/decisions.md` **ADR-045** — **đóng nốt `work/findings.md` F-027**. Mở **`U-043`**
(mất tín hiệu bao lâu thì web ngừng nhận đơn — câu của chủ quán) và **F-033** (ảnh chụp *"hôm nay
có chưa"* của kế hoạch §2 · §4 đã trôi). Phần kết quả đầy đủ ở `work/backlog.md` → *Done*.

**Prompt:** [`prompt/SD/P1-08-realtime-du-phong-L2.md`](../../prompt/SD/P1-08-realtime-du-phong-L2.md)
(viết 2026-09-08, cùng lượt nhận việc) — **L2** · bước 8/14 (kế hoạch §6) · **cần xong trước:**
P1-02 ✔ · không chờ câu hỏi nào đang mở

**Goal:**
Xong rồi thì bốn ràng buộc — **một** instance BE · **không** hàng đợi · **không** cache · tất cả
trên **một** VPS — nằm trong một owner của pha 1, mỗi cái kèm một **dấu hiệu đo được** nói lúc nào
phải xem lại; và đường realtime có đường kéo dự phòng viết ra thành luật.

**Nói một câu, việc phải làm là gì:**
Ghi bốn ràng buộc + dấu hiệu, và luật *realtime không được là đường duy nhất*. Việc **không** phải
làm: đừng chọn thư viện, đừng đặt tên endpoint, đừng chốt chu kỳ giây — pha 3 làm việc ấy.

**Vì sao có task này:**
`master_plan/prompt-fullstack.md` §6.8 đã viết bốn ràng buộc kèm dấu hiệu (*"xem lại khi confirm
đơn > 500ms"*, *"xem lại khi menu > 200 món"*), và nó là **bản xuất khẩu** — banner của chính nó
viết *"không phải nhà của sự thật nào"*. `architecture.md` §5 có một câu về realtime
(*"màn trạm vẫn phải tự lấy lại dữ liệu theo chu kỳ"*) nhưng không mục nào giữ bốn ràng buộc.

Ràng buộc nguy hiểm nhất trong bốn: **BE chạy một instance** vì SSE giữ kết nối trong bộ nhớ
process. Thêm một replica là **trạm mất việc ngẫu nhiên** — bản xuất khẩu gọi đây là *chỗ khó
debug nhất dự án*, và nó đúng.

**Không làm thì mất gì:**
- **Mất SSE ⇒ trạm không nhận việc**, và vì màn trạm **không có nút nào** (`architecture.md` §1.1)
  nên không ai ở bếp phát hiện ra: thẻ không hiện thì trông y hệt *"không còn việc"*.
- **Ai đó thêm replica cho "an toàn"** ⇒ hỏng ngẫu nhiên, giờ đông khách, không tái hiện được.
- **Ràng buộc không có dấu hiệu thì thành giáo điều.** Không đo được lúc nào phải bỏ nó, người ta
  hoặc giữ mãi, hoặc bỏ vì cảm tính.

**Cách hoàn thành — đủ mười bước, 1 tới 10.**

1. Đọc `prompt-fullstack.md` §6.8 · §4 (ràng buộc 9), `architecture.md` §5 · §1.1,
   `shop-facts.md` §6.11 (sổ giấy), và file ranh giới hệ thống mà P1-02 vừa viết.
2. Khai `work/scope.txt`: file realtime/ràng buộc của pha 1 + `docs/product/00-index.md`.
3. Chuyển dòng P1-08 sang *In Progress*.
4. Viết: đường **đẩy** (việc xuống trạm) · đường **kéo** dự phòng · bốn ràng buộc, mỗi cái một
   dấu hiệu **đo được** (một con số hoặc một sự kiện quan sát được, không phải *"khi cần"*).
5. Không tự đặt ngưỡng mới cho quán (số món, số bàn, thời gian chờ) — lấy ở `shop-facts.md`, hoặc
   ghi là dấu hiệu **kỹ thuật** của hệ thống chứ không phải dữ kiện quán.
6. `./scripts/gate.sh`.
7. Gate 2: bốn ràng buộc, bốn dấu hiệu; `grep` cụm *"khi cần"* và *"nếu chậm"* trong file mới ⇒
   **rỗng**.
8. `grep -rn "một instance\|SSE"` — chỗ nào nói ngược thì sửa cùng lượt.
9. Tick *Done*; dòng *Xong ngày…*; dọn scope.
10. Khối `git commit`.

**Bẫy hay sửa nhầm nhất:**
- **Đừng thiết kế đường kéo thành "trạm bấm tải lại".** Màn trạm là **chỉ đọc** và không có nút
  nào (`ADR-011`); đường kéo phải tự chạy.
- **Đừng đọc "không hàng đợi" thành "không bao giờ có hàng đợi".** Nó là *chưa cần, và đây là dấu
  hiệu để xem lại* — đúng tinh thần `prompt-fullstack.md` §6.8.

**Acceptance · Verify:** trong file prompt viết lúc nhận việc.

[↑ đầu file](#top)

---

<a id="p1-09"></a>
### P1-09 — §3 vẫn là phương án ba con số mà §11 của chính nó tuyên bố đã hết đúng, và việc viết lại đang được giao cho một task đã *Done*

✅ **Xong ngày 2026-09-07.** §3 của `architecture.md` nay có §3.4 (bốn con số + phân biệt *còn
thiếu*/*nhu cầu*), §11 hết câu giao việc cho `T-036`. `S-5` vẫn treo (đúng phương án hẹp — theo
bàn); `U-033` đã đóng 2026-09-06 trong lúc chờ, nên §3.4 viết luật của nó thẳng thay vì "đang chờ".
**Đóng F-024.**

**Prompt:** [`prompt/SD/P1-09-bang-quay-bon-con-so-L2.md`](../../prompt/SD/P1-09-bang-quay-bon-con-so-L2.md)
(viết 2026-09-04, T-051) — **L2** · bước 9/14 (kế hoạch §6) · **BA-12 đã xong 2026-09-04** ⇒ chỉ còn
chờ **S-5**, và đọc **U-033** trước khi viết con số thứ tư · độc lập với cả dãy P1 còn lại ·
đây là con bug **F-024**

**Đây là con bug F-024.** Vòng rà trước không bắt được vì T-036 sửa **sáu** pointer trong một lượt
và §11 là một trong sáu: nó được sửa đúng phần *nội dung đã cũ* và giữ lại phần *giao việc*. Câu
hỏi không ai đặt là **"cái tên trong câu này còn sống không"**.

**Goal:**
Xong rồi thì bảng ở quầy trong `architecture.md` §3 có **bốn** con số đúng như lời chủ quán, và
không câu nào trong tài liệu còn giao việc cho một mã task đã đóng.

**Nói một câu, việc phải làm là gì:**
Viết lại §3 với bốn con số — **đơn vị bấm là mẻ, đơn vị đếm là bàn** — và gỡ câu §11 đang giao
việc cho `T-036`. Việc **không** phải làm: đừng đụng số mục; §1–§14 bị `ADR-012` và `ADR-013` ghim.

**Vì sao có task này:**
Chủ quán trả lời `S-4` ngày 2026-09-01: bánh gấp xong **có nằm chờ** — chờ đủ đĩa, chờ người rảnh
tay bưng, chờ món khác của cùng bàn — và **người đứng quầy bấm** *"đã làm xong"*. `U-017` chốt
tiếp: bấm **theo mẻ**. `architecture.md` §11 ghi nhận cả hai và kết luận *"Phương án ba con số ở §3
hết đúng và phải viết lại"*, rồi giao việc cho `T-036`. **T-036 đóng 2026-09-01 mà không giao.**
Đo lại 2026-09-03: §3 không chứa cụm *"đã làm xong"*, *"còn ở bếp"* hay *"đã ra bàn"* ở dòng nào.

**Không làm thì mất gì:**
- **Quầy không thấy bánh đang nằm chờ.** Chủ quán phải trả lời **hai lần** mới lấy được dữ kiện ấy
  (lần đầu hỏi sai, ghi ở `shop-facts.md` §7.2); mất con số thứ tư là vứt đúng thứ đắt nhất.
- **Mỗi phiên mới đọc §11 lại tưởng có người khác đang lo** — chỗ trống được che bằng một cái tên,
  cùng hậu quả với `F-012` chỉ khác cách che.
- **P1-07 không viết nổi dòng *đã phục vụ cho từng bàn*** nếu §3 vẫn nói ba con số.

**Cách hoàn thành — đủ mười bước, 1 tới 10.**

1. Đọc `architecture.md` §3 và §11, `shop-facts.md` §5.4 · §7.2 (S-4, S-5), `ADR-026`, **§3.4 của
   `03-lat-cat.md`** (BA-12, xong 2026-09-04) và **U-033**.
2. Khai `work/scope.txt`: `docs/product/1-system-design/architecture.md` · `work/findings.md`.
3. Chuyển dòng P1-09 sang *In Progress*.
4. Viết lại §3: bốn con số, con số thứ tư nhảy **theo bậc mẻ**; gỡ câu giao việc ở §11 và thay
   bằng một câu nói việc ấy nay thuộc bước này.
5. **S-5 chưa hỏi chủ quán** ⇒ phần *"đã bưng ra bàn"* ghi theo phương án hẹp (**theo bàn**) và
   đánh dấu là chỗ suy ra, đúng chỗ `shop-facts.md` §7.2 đang giữ nó.
6. `./scripts/gate.sh`.
7. Gate 2: §3 nêu đủ bốn con số; `grep -n "T-036" docs/product/1-system-design/architecture.md`
   không còn dòng nào **giao việc**.
8. `grep -rn "ba con số"` — mọi chỗ còn nói phương án cũ phải sửa hoặc nói rõ nó là lịch sử.
   Cập nhật **F-024** sang *Fixed* kèm ngày.
9. Tick *Done*; dòng *Xong ngày…*; dọn scope.
10. Khối `git commit`.

**Bẫy hay sửa nhầm nhất:**
- **Đừng thêm nút nào cho bếp.** `U-009` vẫn nguyên: ba trạm bếp không bấm gì. Cả bốn con số đều
  do **quầy** bấm hoặc do hệ thống suy ra từ đơn đã duyệt.
- **Đừng gộp "mẻ" và "bàn" thành một đơn vị.** Một mẻ phục vụ nhiều bàn; gộp là làm bánh nằm chờ
  trở thành vô hình lần nữa.

**Acceptance · Verify:** trong file prompt viết lúc nhận việc.

[↑ đầu file](#top)

---

<a id="p1-10"></a>
### P1-10 — Năm rủi ro lớn nhất chỉ có ở một bản nháp bị đóng băng, và bản ấy viết trước khi có nợ · hoàn tiền · đối soát ba nguồn

✅ **Xong ngày 2026-09-08.** `docs/product/1-system-design/06-so-rui-ro.md` (mới, một chủ) có
**chín** dòng `RR-1`…`RR-9`, mỗi dòng đủ sáu ô. **Chín, không phải năm** — ba luật đường tiền chốt
sau bản nháp (nợ · hoàn tiền · đối soát ba nguồn) sinh ra ba dòng bản nháp không có, và con số ấy
ghi thẳng là **phép đếm ngày 2026-09-08**, không phải một quyết định (**F-003**). **Một dòng ⛔
chưa có cơ chế:** `RR-9` — *mất hẳn bản ghi đã ghi* — cơ chế duy nhất được nhắc trong repo nằm ở
bản xuất khẩu **không sở hữu gì**, ghi thành `work/findings.md` **F-034** (lần thứ hai của F-027),
ba đường ra để cho chủ repo chọn. Mở thêm `docs/product/99-unknowns.md` **U-044** (hoàn tiền cho
khoản đã chuyển khoản trả lại bằng gì — chạm điều kiện biên của `I-021`). Kế hoạch §9 ô thứ sáu và
§6 hàng P1-10 **bỏ số đếm cứng** (**F-018**, cùng đường ADR-042 đã đi cho cổng invariant).

**Prompt:** [`prompt/SD/P1-10-so-rui-ro-L1.md`](../../prompt/SD/P1-10-so-rui-ro-L1.md)
(viết 2026-09-08, cùng lượt nhận việc) — **L1** · bước 10/14 (kế hoạch §6) · **cần xong trước:**
P1-04 ✔ · P1-05 ✔ · P1-06 ✔ · **P1-13** ✔ · **P1-14** ✔ (mỗi rủi ro phải chỉ tên được một cơ chế
đã viết ra)

**Goal:**
Xong rồi thì pha 1 có một sổ rủi ro trong đó **mỗi** rủi ro có: cơ chế chặn **đã tồn tại** ở một
mục pha 1, người chịu, và một **dấu hiệu nó đang xảy ra**.

**Nói một câu, việc phải làm là gì:**
Viết lại năm rủi ro theo hiện trạng hôm nay và nối mỗi cái vào một cơ chế có thật. Việc **không**
phải làm: đừng chép bảng `R1`–`R5` của bản nháp — nó là ảnh chụp ngày cũ.

**Vì sao có task này:**
`master_plan/phase_1_system_design_banh_cuon_ba_thanh.md` §6 giữ năm rủi ro `R1`–`R5`, và file ấy
bị banner *"Không sửa ở đây"* (`ADR-014`). Quan trọng hơn: bảng ấy viết **trước** ba thứ đã thành
luật từ đó — **cho nợ** (§6.14, 2026-08-31) · **hoàn tiền tính ngày hoàn** (§6.4, 2026-09-01) ·
**đối soát ba nguồn ngưỡng 0đ** (§6.10, 2026-09-01). Ba thứ ấy đều là đường tiền, nên một sổ rủi
ro không có chúng là sổ của một hệ thống khác.

**Không làm thì mất gì:**
- **Rủi ro lớn không có người chặn**, và lần đầu nó xảy ra là lần đầu có ai đó nghĩ về nó.
- **Sổ rủi ro thành trang trí.** Một dòng *"cẩn thận hơn"* không chặn được gì; ràng buộc *mỗi rủi
  ro chỉ tên một cơ chế đã viết ra* là thứ duy nhất phân biệt sổ thật với sổ hình thức.
- **Cổng chất lượng pha 1 mất một ô** (kế hoạch §9, ô thứ sáu).

**Cách hoàn thành — đủ mười bước, 1 tới 10.**

1. Đọc bản nháp §6 (**để biết cái cũ nói gì, không để chép**), ba file bảng ba cột do P1-04–P1-06
   vừa viết, `architecture.md` §6.4 · §7 · §12, `shop-facts.md` §6.10.
2. Khai `work/scope.txt`: file sổ rủi ro + `docs/product/00-index.md`.
3. Chuyển dòng P1-10 sang *In Progress*.
4. Viết năm dòng. Mỗi dòng: rủi ro · hậu quả **ở quán** (không phải thuật ngữ) · cơ chế chặn kèm
   **chỗ đọc** · người chịu · dấu hiệu đang xảy ra.
5. Không tự phát minh một cơ chế chưa ai viết. Rủi ro chưa có cơ chế ⇒ ghi thẳng *"chưa có cơ chế"*
   và mở một bước hoặc một `F-XXX` — đừng để nó trông như đã được chặn.
6. `./scripts/gate.sh`.
7. Gate 2: năm dòng, mỗi dòng trỏ được tới một mục pha 1 có thật.
8. `grep -rn "R1\b"` ở tài liệu pha 1 — không chỗ nào được trỏ về bảng của bản nháp như một owner.
9. Tick *Done*; dòng *Xong ngày…*; dọn scope.
10. Khối `git commit`.

**Bẫy hay sửa nhầm nhất:**
- **Đừng đếm "đúng năm rủi ro" như một quyết định.** Con số năm đến từ bảng sáu pha, là **phép
  đếm của người viết** — thấy cái thứ sáu thì thêm, đúng luật `F-003`.
- **Đừng xếp *mất realtime* ngang hàng *thu sai tiền*.** Bản nháp xếp chúng cùng bảng; hôm nay đã
  biết rõ hơn: mất realtime có đường kéo dự phòng (P1-08), còn thu sai tiền thì không có đường lùi.

**Acceptance · Verify:** trong file prompt viết lúc nhận việc.

[↑ đầu file](#top)

---

<a id="p1-11"></a>
### P1-11 — Chưa ai diễn ba scenario nghiệm thu BA qua thiết kế, nên không ai biết thiết kế có chạy được nghiệp vụ không

**Prompt:** [`prompt/SD/P1-11-cong-chat-luong-pha-1-L2.md`](../../prompt/SD/P1-11-cong-chat-luong-pha-1-L2.md)
— **L2** · bước 11/14 (kế hoạch §6) · **cần xong trước:** P1-02 → P1-10 ✔ · đây là **cổng** của cả pha

✅ **Xong ngày 2026-09-08** — `docs/product/1-system-design/07-cong-chat-luong-pha-1.md` (file
**mới**, một chủ) + một dòng vào bảng *Pha 1* của `docs/product/00-index.md` trong cùng thay đổi.
**Diễn 41 bước của ba scenario, cộng 7 bước một lát thứ tư mà ba scenario không có — một buổi mất
kết nối** (`01-ranh-gioi-he-thong.md` §5 đòi thẳng lát ấy: ba scenario phải đi qua được `PT-1` và
`PT-6`). **Tiền cộng lại từ `master_plan/shop-facts.md` §4.2 · §4.4, không đọc con số của
scenario** — mười ba dòng, khớp từng đồng, kể cả ba bậc phụ thu **×1 · ×4 · ×5** (§5 của file mới);
đây là phép duy nhất bắt được loại **F-022**, và nó là lý do `I-013` chỉ tới **tầng 3**: không ràng
buộc nào đọc được một con số **đến từ đâu**. **Cổng ký 9/10, cả chín ô tick KÈM LÝ DO, không ô nào
tick trơn**; ô thứ mười để trống kèm mã chỗ chặn — **P1-12**. Chỗ ký ở file mới §7, **không** ở kế
hoạch §9: kế hoạch nhận **một** khối trỏ sang, và mười hộp `- [ ]` ở đó ở lại nguyên vì hai bản
tick sẽ trôi khỏi nhau (**F-001** · **F-033**) — đúng cách chín hộp của cổng BA vẫn `- [ ]` ở
`master_plan/BA_initial_plan_banh_cuon_ba_thanh.md` §12 trong khi chỗ ký là `08-scenario.md`.
**Ba chỗ KHÔNG trỏ được, ghi thành ba finding và KHÔNG lấp** (luật của chính bước này):
**`F-036`** — phép đối chiếu hẹp hơn mệnh đề nó nhận giữ, hai ca (`I-004` việc **cấp đơn** nước
chấm · `I-009` vế **ngừng bán**), và **ô cổng thứ nhất vẫn xanh** vì nó chấm **danh sách mã**, không
chấm **vế** (họ **F-012**); **`F-037`** — khoản **trả trước** có mốc tính tiền (**ADR-040**) nhưng
không có dòng nào trong công thức đối soát để đứng, trong khi `02-thoi-gian-ngay-ban.md` §4 đã giao
dòng ấy cho *"P1-04 trở đi"* từ 2026-09-04 và **không bước nào nhận** (họ **F-024** · **F-027**);
**`F-038`** — *"thiếu một trường bắt buộc thì đơn không tạo được"* là luật đã chốt của pha 0
(§3.2.4) mà **không** mệnh đề `I-0xx` nào, **không** ô bảng bảo vệ nào, **không** dòng `YC-XX` nào
nói. **Hai chỗ dừng KHÔNG tính là phát hiện** vì `03-bao-ve-invariant.md` §2.2 · §2.3 đã báo trước:
`S-6` (lúc nào quầy bấm mốc *đã ra bàn* của đơn giao) và `I-004` vế **tầng 4** (POS chọn bàn nhận
chỗ đã làm xong của đơn huỷ — ba scenario không có bước huỷ nào). **Không sửa một chữ** của
`quality/invariants.md`, `master_plan/shop-facts.md`, `docs/product/0-ba/`, sáu file pha 1 của các
bước trước và `architecture.md` (`git diff --stat` rỗng ở cả bảy) — gặp chỗ hụt thì ghi mã, vì sửa
mục của bước khác là **F-010** · **F-014**, và lấp ngay trong lượt diễn là làm mất chính phép
nghiệm thu. **Không sinh ADR:** bước này **đo**, nó không chọn giữa hai thiết kế. **Bốn ô còn lại
của F-033 không sửa hộ** (tiền lệ **F-032**); lượt này chỉ **thêm một hàng đo được** vào F-033 —
hàng `S-5` của kế hoạch §8 còn ghi *chặn P1-07 · P1-09* trong khi cả hai đã `Done`. ⇒ **P1-12 hết
bị P1-11 chặn**, và nó nhận đúng **một** ô cổng chưa ký cộng chính file mới này vào tập bị rà.

**Goal:**
Xong rồi thì mỗi **bước** của ba scenario ở `docs/product/0-ba/ban-hang/08-scenario.md` §8 trỏ
được tới một cơ chế bảo vệ đã viết ra ở pha 1, và cổng sang pha 2 có mười ô với bằng chứng thật.

**Nói một câu, việc phải làm là gì:**
Diễn ba scenario **qua thiết kế**, ghi lại chỗ nào không trỏ được. Việc **không** phải làm: gặp
chỗ hụt thì **đừng thiết kế bù ngay trong lượt này** — ghi `F-XXX` hoặc `U-XXX`, đúng cách BA-11
đã làm khi nó tìm ra năm chỗ nói lệch nhau.

**Vì sao có task này:**
Đây là bài học đắt nhất của pha 0, và nó lặp lại được. **BA-11** diễn ba scenario và tick cổng
**6/9 kèm lý do cho ba ô còn lại**; hai lượt đọc *context sạch* của nó tìm ra ba chỗ **trong §8**
rồi ba chỗ nữa **trong §1–§7** — thành `F-022`, và một trong ba chỗ ấy thành `U-031`, câu hỏi
**vẫn đang mở hôm nay**. Không lượt diễn nào thì không chỗ nào trong sáu chỗ ấy lộ ra.

Cổng của pha 1 (kế hoạch §9) đã viết sẵn **mười ô, mỗi ô kèm cách chứng minh** — bước này là lượt
chạy nó.

**Không làm thì mất gì:**
- **Thiết kế đẹp mà không chạy được nghiệp vụ** — đúng cột *Hỏng thì mất gì* của kế hoạch §6.
- **Pha 2 dựng lược đồ trên một thiết kế chưa ai thử.** Sửa ở pha 1 là sửa chữ; sửa ở pha 2 là
  sửa `migration` và dữ liệu.
- **Mất cơ hội tìm ra chỗ hai mục đã chốt nói lệch nhau.** `F-022` chỉ lộ ra khi có người **cộng
  lại tiền** và **diễn từng bước**; không cổng máy nào bắt được loại lỗi ấy (`ADR-032` nói thẳng).

**Cách hoàn thành — đủ mười bước, 1 tới 10.**

1. Đọc `08-scenario.md` §8 (ba scenario), rồi toàn bộ file pha 1 do P1-02 → P1-10 sinh ra, và
   kế hoạch §9 (mười ô).
2. Khai `work/scope.txt`: file cổng chất lượng pha 1 + `work/findings.md` + `docs/product/00-index.md`.
3. Chuyển dòng P1-11 sang *In Progress*.
4. Diễn từng bước của từng scenario; mỗi bước ghi **cơ chế nào giữ cho bước ấy đúng** và chỗ đọc.
5. Chỗ nào không trỏ được ⇒ `F-XXX`; chỗ nào là câu hỏi cho chủ quán ⇒ `U-XXX`. Không tự chốt.
6. `./scripts/gate.sh`.
7. Gate 2: mười ô của cổng, ô nào không tick được thì **để trống kèm mã chỗ chặn** — không tick hộ.
8. `grep -rn` mã của mọi `F-XXX`/`U-XXX` vừa mở để chắc chúng nằm đúng owner và brief in ra được.
9. Tick *Done*; dòng *Xong ngày…*; dọn scope.
10. Khối `git commit`.

**Bẫy hay sửa nhầm nhất:**
- **Đừng diễn bằng trí nhớ.** BA-11 dùng **context sạch** cho lượt diễn, và đó là lý do nó thấy
  được chỗ người viết không thấy (`quality/review-gate.md`, Gate 6).
- **Đừng tick 10/10 cho tròn.** Cổng BA tick 6/9 và vì thế nó **có ích**; một cổng 10/10 bằng cảm
  giác không chặn được gì.

**Acceptance · Verify:** trong file prompt viết lúc nhận việc.

[↑ đầu file](#top)

---

<a id="p1-12"></a>
### P1-12 — Không cổng nào chấm ranh giới pha: một tên bảng lọt vào tài liệu pha 1 thì mọi gate vẫn xanh

✅ **Xong ngày 2026-09-16** — phép đo đã chạy trên **cả tám** file pha 1 và kết quả dán ở
`docs/product/1-system-design/07-cong-chat-luong-pha-1.md` §7 **ô 10**. Entry ở lại đây theo luật 3
đầu file; dòng ở `work/backlog.md` → *Done*.

⚠️ **Task `Đóng` ≠ ô cổng xanh, và lần này hai thứ ấy khác nhau.** Đầu ra của bước này là **một
phép đo**, không phải một ô xanh — và phép đo trả lời **không**: `architecture.md` **§3.1** (`UNIQUE`
trên generated column, chỉ định gồm trạng thái `billing`) · **§4** (`staff.role`) · **§12.2** (một
hợp đồng API bốn dòng) mang thứ pha 2/3 sở hữu, ngoài ngoại lệ **§12.3** đã tự khai. Cả ba `git blame`
về **`cf8bd83`, 2026-08-31** — **trước ADR-035** (2026-09-04, P1-01) — nên chúng không trả về một
bước pha 1 nào; chúng trả về một quyết định của **chủ repo**, ghi ở `work/findings.md` **F-040** kèm
ba đường ra **không chọn hộ**. Cộng **F-041**: `scripts/check-phase-boundary.sh` mù với chính khối
API ấy (mẫu đòi `/` ngay sau động từ) và dòng ignore duy nhất ghi lý do sai mục. **Cổng 9/10, pha 1
chưa đóng** — ký là quyền chủ repo, không phải hệ quả của một task `Done`.

**Prompt:** [`prompt/SD/P1-12-ra-cheo-ranh-gioi-pha-L1.md`](../../prompt/SD/P1-12-ra-cheo-ranh-gioi-pha-L1.md)
(viết 2026-09-16) — **L1** · bước 12/14 (kế hoạch §6) · **cần xong trước:** P1-11 ✔ ·
bước cuối, chạy ngay trước khi mở pha 2

**Goal:**
Xong rồi thì có bằng chứng đo được rằng không tài liệu pha 1 nào nhắc tên bảng · tên cột ·
endpoint · route · component, và mọi pointer của pha 1 đều mở được.

**Nói một câu, việc phải làm là gì:**
Chạy bộ lọc ranh giới trên mọi file pha 1 và dán kết quả kèm lệnh chưa lọc. Việc **không** phải
làm: đừng dựng một cổng shell mới cho việc này — `CLAUDE.md` §3.8 chỉ cho dựng luật khi cùng một
vấn đề đã tốn hai lần, và đây mới là lần đo đầu tiên.

**Vì sao có task này:**
Ranh giới *pha 0–1 không nhắc tên bảng; pha 2 không nhắc endpoint; pha 3 không nhắc component* là
luật cứng của bảng sáu pha, và **không cổng nào của repo chấm nó**: `check-links.sh` chấm đường
dẫn, `check-doc-status.sh` chấm một mã hai trạng thái, `verify.sh` bị bỏ qua ở lượt chỉ-đổi-tài-liệu.
Một tên bảng lọt vào pha 1 sẽ đi thẳng vào pha 2 như thể đã chốt — đúng ca `F-023` mô tả, chỉ khác
chiều.

Đã có sẵn một chỗ dễ vấp: `architecture.md` §12.3 **cố ý** vượt ranh giới (chủ repo yêu cầu một
mục DB cho phần nợ) và tự khai điều đó ngay trong mục. Bộ lọc phải kể nó ra như một **ngoại lệ có
tên**, không phải như một lỗi — và cũng không được im lặng bỏ qua.

**Không làm thì mất gì:**
- **Pha 1 âm thầm quyết việc của pha 2** và không ai rà lại, vì mọi cổng đều xanh.
- **Bộ lọc rỗng vì viết sai trông y hệt bộ lọc rỗng vì không có lỗi** — `F-017` đã xảy ra đúng như
  thế ở prompt của DOC-5, và cách chữa là **dán cả lệnh chưa lọc**.
- **Ngoại lệ không có tên thì lần sau thành tiền lệ.** §12.3 sẽ được viện dẫn để đưa thêm lược đồ
  vào pha 1.

**Cách hoàn thành — đủ mười bước, 1 tới 10.**

1. Đọc kế hoạch §3 (ba câu không được viết ra) và §9 (ô thứ mười), `architecture.md` §8 và §12.3.
2. Khai `work/scope.txt`: file cổng chất lượng pha 1 (nơi dán kết quả) — bước này **không** sửa
   tài liệu nội dung nào; sửa thì là việc của bước sinh ra chỗ sai.
3. Chuyển dòng P1-12 sang *In Progress*.
4. Chạy bộ lọc trên mọi file pha 1; dán **cả hai** con số: chưa lọc và đã lọc.
5. Mỗi chỗ lọt ra ⇒ trả về **bước đã viết nó**, không tự sửa hộ ở đây.
6. `./scripts/gate.sh`.
7. Gate 2: kết quả lọc = **rỗng**, trừ ngoại lệ §12.3 được kể tên kèm lý do.
8. `grep -rn` lần cuối các pointer của pha 1; `check-links.sh` không chấm đường kết thúc bằng `/`
   (`F-018`) nên chỗ trỏ **thư mục** phải kiểm bằng mắt.
9. Tick *Done*; dòng *Xong ngày…*; dọn scope. Pha 1 đóng ⇒ cập nhật `docs/product/00-index.md`
   bảng *Sáu pha*.
10. Khối `git commit`.

**Bẫy hay sửa nhầm nhất:**
- **Đừng đếm rộng hơn phạm vi.** `F-018`: một con số đếm cả `work/` và `prompt/maintenance/` thì
  đo hoạt động viết lách, không đo việc còn lại.
- **Đừng coi bước này là "dọn cho sạch".** Nó là **phép đo**; chỗ sai trả về bước đẻ ra nó, vì
  người viết mục ấy mới biết câu đúng phải là gì.

**Acceptance · Verify:** trong file prompt viết lúc nhận việc.

[↑ đầu file](#top)

---

<a id="p1-13"></a>
### P1-13 — Hai mệnh đề sinh SAU khi kế hoạch chia nhóm, nay có nhóm thứ tư của riêng chúng

✅ **Xong ngày 2026-09-07** — `docs/decisions.md` **ADR-042** (mở bước thứ mười ba, giữ nguyên
`P1-01`…`P1-12`, không renumber), `work/findings.md` **F-026** → *Fixed* (phần `I-019`/`I-020`).
Entry ở lại đây theo luật 3 đầu file; dòng `- [x]` ở `work/backlog.md` → *Done*.

**Prompt:** [`prompt/SD/P1-13-invariant-san-xuat-theo-me-L2.md`](../../prompt/SD/P1-13-invariant-san-xuat-theo-me-L2.md)
(viết 2026-09-07) — **L2** · bước 13/14 (kế hoạch §6) · **cần xong trước:** P1-01 ✔ · **đóng
F-026** · chạy song song được với P1-04, P1-05, P1-06 (bốn nhóm không dùng chung mệnh đề nào)

**Goal:**
Xong rồi thì `I-019` và `I-020` — hai mệnh đề trục **sản xuất theo mẻ** — có tầng giữ và phép đối
chiếu, giống hệt mười tám mệnh đề kia, và không còn mồ côi.

**Nói một câu, việc phải làm là gì:**
Điền một bảng ba cột hai hàng, cộng phần xếp số bước mà F-026 đã cảnh báo là đắt nhất: đổi tổng số
bước pha 1 từ mười hai sang mười ba, và sửa mọi pointer đang viết *"mười hai bước"* thành đúng.
Việc **không** phải làm: không renumber `P1-01`…`P1-12` — bước mới chỉ **nối vào cuối**.

**Vì sao có task này:**
`work/findings.md` **F-026**, mở 2026-09-03/04: kế hoạch §6 chia mười tám mệnh đề ban đầu thành ba
nhóm cùng ngày BA-12 thêm `I-019`/`I-020` vào `quality/invariants.md` — **sau** khi kế hoạch đã
chia, nên không nhóm nào nhận chúng. Cổng chất lượng §9 vẫn đếm *"mười tám"* trong khi
`quality/invariants.md` giữ hai mươi mốt mệnh đề (tính cả `I-021`, T-056). Chủ repo yêu cầu thẳng
trong phiên: *"hãy làm thêm nhóm trục sản xuất theo mẻ"* — chọn đường thứ hai trong ba đường F-026
liệt (đường 1: gấp vào P1-05 — bác, vì `I-019` là một câu về **phép cộng**, không về vòng đời của
một thực thể; đường 3: gấp vào P1-07 — bác, vì P1-07 viết yêu cầu cho pha 2, không điền bảng ba
cột).

**Không làm thì mất gì:**
- **Cổng chất lượng pha 1 tick xanh trong khi hai mệnh đề chưa có tầng giữ nào** — đúng loại hỏng
  cổng ấy được dựng để chặn (F-026 → *Impact*).
- **Hậu quả ở quán nếu đi tiếp vào pha 2 mà không tầng nào giữ:** bánh cộng cho bàn này, thiếu cho
  bàn kia, đúng lúc đông khách và không ai có thời gian dò lại. `I-020` còn phủ đường lùi (quầy
  bấm nhầm rồi lùi) — không có ràng buộc nào thì im lặng sai.
- **Một con số đếm cứng ("mười tám") tiếp tục là điều kiện nghiệm thu** — đúng lỗi F-018 đã ghi,
  và nó sẽ mồ côi mệnh đề thứ hai mươi hai theo đúng cách nó đã mồ côi `I-019`/`I-020`.

**Cách hoàn thành — đủ mười bước, 1 tới 10.**

1. Đọc **F-026** (`work/findings.md`) nguyên văn, `quality/invariants.md` mục `I-019` · `I-020`,
   kế hoạch §7, và `docs/product/0-ba/ban-hang/03-lat-cat.md` §3.4 (lát cắt sản xuất theo mẻ,
   BA-12) · `05-vong-doi.md` §5.4 (ba trạng thái loại trừ nhau của một việc trạm).
2. Khai `work/scope.txt`: khối P1-13 — **thêm**, không ghi đè các khối khác đang có trong file.
3. Chuyển dòng P1-13 sang *In Progress* ở `work/backlog.md`.
4. Điền §4 của `03-bao-ve-invariant.md`: hai hàng, `I-019` (tầng 1 + tầng 2 cho vế tổng khớp phần
   chia, tầng 3 cho khoá gom là ranh giới phép cộng) và `I-020` (tầng 1 cho trần trên, tầng 2 cho
   mẻ nhiều bàn và đường lùi, tầng 3 trỏ `I-016` cho ba trạng thái loại trừ nhau, tầng 4 trỏ
   `I-012`/`I-018` cho vết của lần lùi).
5. Sửa kế hoạch §6 (tiêu đề, hàng P1-13, dòng song song, cột *Cần xong trước* của P1-07/P1-10),
   §7 (tiêu đề — bốn bước, không phải ba), §9 (bỏ số đếm cứng, đối chiếu danh sách mã thay vì đếm).
6. Sửa `work/backlog_done/backlog_SD.md` (intro, luật 1/3, Mục lục, callout F-026, dòng cảnh báo entry P1-06),
   `prompt/SD/README.md` (bảng, callout, tiêu đề từ vựng), `docs/product/00-index.md` (một dòng).
   **Không renumber `P1-01`…`P1-12`** — chỉ đổi mẫu số *"N/12"* → *"N/13"*, giữ nguyên tử số.
7. Viết `docs/decisions.md` **ADR-042** (ba đường F-026 liệt, đường đã chọn, vì sao) + một hàng
   bảng tổng hợp. Đóng **F-026** bằng một khối *Đóng 2026-09-07* thêm vào cuối mục — không sửa
   *Problem*/*Impact* đã viết (ADR-008, sửa tiến).
8. `./scripts/gate.sh`.
9. Gate 2: hai hàng, không ô trống; hàng nào chạm tầng 4 chứa câu *"máy không ngăn được"*.
10. Tick P1-13 ở `work/backlog.md` → *Done*; entry này **ở lại đây**, thêm dòng *Xong ngày…* ở
    đầu; đổi cột *Trạng thái* ở Mục lục thành **Đóng**. Dọn khối scope của mình.

**Bẫy hay sửa nhầm nhất:**
- **Đừng renumber `P1-01`…`P1-12`.** F-026 tự nói đường này "đắt nhất" đúng vì nó đổi số bước —
  nhưng cái đắt là sửa **pointer**, không phải đổi **ID** của mười hai bước đã có prompt/entry/neo
  `#p1-0x` rải khắp repo. `P1-13` chỉ nối vào cuối.
- **Đừng sửa "mười tám" thành "hai mươi mốt" ở cổng §9.** Đó là vá triệu chứng, không vá nguyên
  nhân — con số kế tiếp sẽ lại sai vào ngày một mệnh đề thứ hai mươi hai sinh ra. Đối chiếu danh
  sách, không đếm số (F-018).
- **Đừng đóng `I-021`.** Nó là một mệnh đề mồ côi khác (chạm nhóm TIỀN, đề xuất ở §1.3), nhưng chủ
  repo chỉ yêu cầu nhóm sản xuất theo mẻ trong lượt này — để `I-021` mở, đừng quyết hộ.

**Acceptance · Verify:** trong file prompt viết lúc nhận việc.

[↑ đầu file](#top)

---

<a id="p1-14"></a>
### P1-14 — Mệnh đề mồ côi thứ ba đã bị chính bảng nhóm TIỀN trỏ vào, mà hàng ấy chưa tồn tại

✅ **Xong ngày 2026-09-07** — `docs/decisions.md` **ADR-044** (`I-021` vào nhóm TIỀN đã có, không
mở nhóm thứ năm; `P1-01`…`P1-13` giữ nguyên ID), `work/findings.md` **F-026** → *Fixed* (đóng
hẳn, cả ba mệnh đề mồ côi). Entry ở lại đây theo luật 3 đầu file; dòng `- [x]` ở `work/backlog.md`
→ *Done*.

**Prompt:** **cố ý không có file prompt** — **L2** · bước 14/14 (kế hoạch §6) · **cần xong trước:**
P1-04 ✔ · **đóng hẳn F-026** · **không** chạy song song được với phiên nào đang sửa §1 của
`03-bao-ve-invariant.md`. Lý do không có prompt ở **ADR-044** điểm 3: bước này được thi hành ngay
trong lượt chốt ADR ấy, nên một file prompt sẽ được viết rồi tự đọc trong cùng một lượt — đúng loại
tài liệu nghi lễ `CLAUDE.md` §3.8 cấm.

**Goal:**
Xong rồi thì `I-021` — *két cuối ngày − tiền đầu két = doanh thu tiền mặt* — có tầng giữ và phép
đối chiếu như bảy mệnh đề còn lại của nhóm TIỀN, và ô `I-015` hết trỏ tới một hàng không tồn tại.

**Nói một câu, việc phải làm là gì:**
Thêm **đúng một hàng** vào §1 của `docs/product/1-system-design/03-bao-ve-invariant.md`, cộng phần
dọn pointer: §1.3 đang viết *"ba mệnh đề không thuộc nhóm nào"* và ô `I-015` đang viết *"nó không
thuộc nhóm này"* — hai câu ấy hết đúng ngay khi hàng mới xuất hiện. Việc **không** phải làm: không
mở nhóm thứ năm, không sửa lời `I-021` ở `quality/invariants.md`, không renumber `P1-01`…`P1-13`.

**Vì sao có task này:**
`work/findings.md` **F-026** đóng một nửa ngày 2026-09-07 (**ADR-042**, `P1-13`): `I-019`/`I-020`
có nhóm thứ tư. Mệnh đề mồ côi **thứ ba** thì không — `I-021` sinh ở **T-056**, 2026-09-04, cũng
sau khi kế hoạch §6 chia nhóm. Khác hai mệnh đề kia ở một chỗ làm nó gấp hơn: nó **đã bị trỏ vào**
— ô `I-015` nêu tên nó để nói được vế *phần tiền mặt so với két* — nên từ 2026-09-06 bảng nhóm TIỀN
mang một hàng bị trỏ tới mà không tồn tại.

**Không làm thì mất gì:**
- **Một pointer trỏ vào chỗ trống trong tài liệu mà pha 2 sẽ đọc để dựng ràng buộc.** Người đọc ô
  `I-015` đi tìm `I-021` trong bảng và không thấy gì.
- **Hậu quả ở quán:** đối soát cuối ngày lệch **đúng bằng** tiền đầu két **mọi ngày** nếu pha 2
  không biết phải trừ nó — và cái vỡ không phải một con số, mà là ngưỡng 0đ (`shop-facts.md` §6.10):
  báo đỏ mỗi ngày vì một lý do đã biết trước thì người dùng học cách bỏ qua, và từ hôm ấy một chỗ
  mất tiền thật cũng đi qua cùng cái đỏ ấy.
- **Chỗ *máy không ngăn được* của hàng này không được nói ra** — con số két cuối ngày do **người
  đếm rồi nhập**. Một bảng ghi nó là tầng 1 vì nhìn thấy một phép trừ chính xác dạy pha 2 rằng chỗ
  này đã có máy giữ: đúng **rủi ro lớn nhất của cả pha 1** (kế hoạch §10).

**Cách hoàn thành — chín bước.**

1. Đọc **F-026** nguyên văn, `quality/invariants.md` mục `I-021` (công thức, ba điều kiện biên, năm
   kịch bản kiểm), `master_plan/shop-facts.md` §8.5 · §8.6 · §6.10, và kế hoạch §7 (từ vựng năm
   tầng).
2. Khai `work/scope.txt`: khối P1-14 — **thêm**, không ghi đè khối của phiên khác (**F-010** ·
   **F-014**).
3. Chuyển dòng P1-14 sang *In Progress* ở `work/backlog.md`.
4. Thêm **một** hàng `I-021` vào cuối bảng §1: tầng 1 (một ngày bán một con số tiền đầu két; tiền
   đầu két không nằm trong tập tiền đã thu) · tầng 3 (không đường nào rút tiền khỏi két giữa buổi,
   `A4` ⇒ §8.5) · **tầng 4** cho vế *con số két cuối ngày là số người đếm rồi nhập*, có câu *"máy
   không ngăn được"* kèm cái máy **có** giữ thay vào.
5. Dọn pointer trong cùng file: tiêu đề §1 (bảy → tám mệnh đề), ô `I-015`, §1.3 viết lại thành bản
   ghi lịch sử của cả ba mệnh đề mồ côi, §1.4 (hàng P1-07 · P1-10 · Pha 2), thêm **§1.5** — ba chỗ
   hàng mới dễ đọc sai. Khối mở đầu đổi *bốn chủ* → *năm chủ*.
6. Sửa kế hoạch §6 (tiêu đề *mười bốn bước*, hàng P1-14, dòng song song, cột *Cần xong trước* của
   P1-07/P1-10), §7 (tiêu đề — năm bước). **§9 không đổi một chữ**: nó đã bỏ số đếm cứng ở ADR-042.
7. Sửa pointer ngoài: `work/backlog_done/backlog_SD.md` (intro, Mục lục, callout F-026, hai dòng cảnh báo,
   mẫu số *N/13* → *N/14*), `prompt/SD/README.md`, `docs/product/00-index.md`, và hai chỗ P1-13
   quét sót vẫn viết *"mười hai bước"* (`prompt/AD/README.md`, `work/backlog_done/backlog_AD.md`).
8. Viết `docs/decisions.md` **ADR-044** + một hàng bảng tổng hợp; đóng **F-026** bằng một khối
   *Đóng hẳn* thêm vào cuối mục, **Status: Fixed** — không sửa *Problem*/*Impact* cũ (ADR-008).
9. `./scripts/gate.sh`; Gate 2 soi từng dòng Acceptance; tick P1-14 → *Done*, dọn khối scope.

**Bẫy hay sửa nhầm nhất:**
- **Đừng lặp hình thức của ADR-042.** Mở một nhóm thứ năm cho đúng một mệnh đề nghe "đối xứng"
  nhưng bỏ mất **lý do** của ADR-042 (trục nội dung khác hẳn ba nhóm cũ). `I-021` là tiền, đúng
  nghĩa đen.
- **Đừng ghi hàng này là tầng 1 vì công thức trông chính xác.** Phép trừ chính xác không làm cho
  con số **đầu vào** đúng: két đếm bằng tay.
- **Đừng gộp tiền mặt với chuyển khoản** để "so một con số tổng cho gọn" — hỏng cả hai phép đối
  chiếu cùng lúc (`I-014`, §6.10).
- **Đừng sửa một chữ nào của `quality/invariants.md`.** Lời mệnh đề có nhà ở đó; bảng này chỉ sở
  hữu tầng và phép đối chiếu (**ADR-035** · **F-001**).

**Acceptance · Verify:** ghi ở `work/backlog.md` dòng `- [x] P1-14` và ở báo cáo cuối lượt — bước
này không có file prompt riêng (ADR-044 điểm 3).

[↑ đầu file](#top)

---

## Khuôn viết một bước mới của pha 1

Dùng nguyên **Khuôn L1+ — bảy khối bắt buộc** ở `work/backlog.md` → *Task Detail Template*, kèm
ba khác biệt của file này:

1. Dòng **Prompt** ghi thêm *bước N/14 (kế hoạch §6)* và **chỗ đang chặn** nếu có.
2. Bước 3 và bước 9 của *Cách hoàn thành* nói tới `work/backlog.md` — đó là nơi dòng trạng thái
   sống, không phải file này.
3. Bước xong thì entry **ở lại đây** kèm một dòng *Xong ngày…* ở đầu, không chuyển mục — và
   **cùng lượt**, đổi cột *Trạng thái* của dòng đó ở bảng *Mục lục* thành **Đóng**.

[↑ đầu file](#top)
