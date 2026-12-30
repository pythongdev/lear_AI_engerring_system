# Unknowns — câu hỏi nghiệp vụ chưa có lời giải

> Nguyên văn mục *Unknowns* của `docs/product.md`, tách 2026-09-02 · DOC-1 · ADR-014.
> **Owner của mọi câu U-XXX.** Hợp đồng hình dạng (*Cách viết một câu ở đây*) giữ nguyên:
> `docs/decisions.md` **ADR-007** dựa vào nó. `scripts/brief.sh` còn đọc bản lưu cho tới
> khi DOC-2 trỏ nó sang file này.

<a id="muc-luc"></a>
## Mục lục

<!-- Mục lục ĐỨNG TRÊN tiêu đề `## Unknowns` có chủ ý (thêm 2026-09-16):
     scripts/brief.sh và scripts/check-doc-status.sh đọc từ dòng `## Unknowns`
     trở xuống, và trong vùng đang mở MỘT GẠCH ĐẦU DÒNG LÀ MỘT CÂU ĐANG MỞ
     (docs/decisions.md ADR-007 · work/findings.md F-008). Chuyển mấy dòng dưới
     đây xuống dưới tiêu đề ấy là đẻ ra đúng bấy nhiêu câu hỏi ma. -->

- [Đang mở](#dang-mo) — câu chưa có lời giải; `scripts/brief.sh` in mục này vào **mọi phiên mới**. U-097…U-101 về bảng tổng quan mở 2026-10-16 (P3A-09) và đóng cùng ngày (T-198); U-127, U-128 về tổng kết theo kỳ mở 2026-12-01 (T-389) và đóng cùng ngày (TQ-01); U-129, U-130 về trang Nhân viên mở 2026-12-03 (T-393) và đóng cùng ngày (T-394); U-107, U-108, U-126 về tài khoản khách đóng 2026-12-10 (T-435); U-135…U-137 về trang theo dõi đơn khách mở và đóng 2026-12-10 (DKL-01, T-444); U-156 về khoản chi lớn trong lãi ngày mở 2026-12-24 (T-554). U-157 về gỡ Google của người làm mở và đóng 2026-12-25 (T-566); U-158 về từ chối nhầm mở cùng ngày, đóng 2026-12-28 (T-582). U-164…U-169 về vòng đời một bàn mở 2026-12-28 (T-581); đóng hết cùng ngày (T-581, T-584). U-170 về khoản quán mất mở cùng ngày (T-584). U-171…U-173 về bài học đào tạo mở 2026-12-29 (T-585). U-175…U-177 về nhóm trang Bán hàng của chủ quán mở 2026-12-29 (T-589), đóng cùng ngày (T-590).
- [Cách viết một câu ở đây](#cach-viet) — hợp đồng hình dạng giữa mục này và `scripts/brief.sh`;
  đọc nó trước khi thêm, sửa hay đóng một câu
- [Đã có lời giải](#da-co-loi-giai) — câu đã đóng, xếp theo lượt trả lời của chủ quán, kèm nguyên
  văn lời chốt và chỗ lời ấy đã đi vào owner. Tìm một mã cụ thể bằng
  `grep -n 'U-0[0-9][0-9]' docs/product/99-unknowns.md` — đừng đếm bằng mắt.

<!-- ==== nguyên văn docs/product.md §Unknowns, tách 2026-09-02 ==== -->
## Unknowns

Câu hỏi nghiệp vụ chưa có lời giải. Không để việc thực hiện âm thầm quyết định thay.

`scripts/brief.sh` đọc mục này và in danh sách đang mở vào **mọi phiên mới**, nên hình dạng của
mục là một hợp đồng, không phải chuyện trình bày — cách viết ở
[Cách viết một câu ở đây](#cach-viet) bên dưới.

<a id="dang-mo"></a>
### Đang mở


**Ngày 2026-09-02 chủ quán trả lời BẢY câu, trong hai lượt, và cả bảy cùng một hình dạng: POS hoặc
chủ quán quyết theo tình hình thực tế, không có luật cứng.** Lượt một (T-042) đóng U-022, U-025 và
thay hai giả định rủi ro CAO; lượt hai (T-043) đóng **U-027** — đơn đã `Hoàn thành` cũng **huỷ
được** — và **U-030** — **không** mảng quản trị nào phải chạy cùng bản bán hàng đầu tiên.

**Ngày 2026-09-03, BA-13 mở lại đúng MỘT câu** — và nó mở vì hai mục **đã chốt** trả lời khác
nhau, không vì ai quên hỏi. Bảy câu mở ngày 2026-09-02 đều đã đóng trong ngày (T-042, T-043,
T-044). Chỗ chưa chắc còn lại **không** phải câu hỏi: cả năm **giả định** `docs/decisions.md` GĐ
đã bị **thay bằng quy tắc thật** ngày 2026-09-02 nên không mục nào còn hiệu lực, và một chỗ
**suy ra** ở `master_plan/shop-facts.md` §7.2 (**S-5**).

**Cùng ngày 2026-09-03, T-048 mở thêm một câu — U-032 — trong lúc viết kế hoạch pha 1.** Nó không
mở vì ai quên hỏi: ba luật *doanh thu tính ngày nào* đã chốt (nợ · hoàn · sổ giấy) đều đi qua ca
**lượt bán nằm trên sổ giấy qua đêm** mà không luật nào phủ được nó. Mục này vì thế đang giữ **hai**
câu tính tới cuối ngày 2026-09-03 — con số ấy là phép đếm của người viết, không phải một quyết định
(`work/findings.md` **F-003**); đếm lại ở danh sách dưới, đừng tin câu này.

**Ngày 2026-09-04, T-050 mở U-034 trong lúc chuyển một lời chốt về owner.** Chủ quán chốt mảng
nguyên liệu ở mức *sổ ghi tay điện tử* và kèm theo một mục nhập tổng hàng ngày; lời chốt nói **ai
nhập** và **nhịp nào**, nhưng không nói **nhập con số gì**. Chỗ hở ấy không được lấp bằng suy luận
vì một trong ba đường ra sẽ lật ngược chính lời chốt vừa nói.

**Ngày 2026-09-04, chủ quán trả lời HAI câu trong một lượt — `U-032` và `U-035`** (T-054), và cả
hai đều đi cùng một hướng: **quán không dừng bán, nhưng máy không được nhận cái mà quán không nhìn
thấy.** `U-035` — mở cùng ngày bởi P1-02 — đóng bằng *"không cho đặt qua web"*; `U-032` — mở
2026-09-03 bởi T-048 — đóng bằng đúng một từ: *"bán"*. Lời thứ hai mở ra **U-037** ngay dưới: nó
làm doanh thu của một ngày **đã đối soát** đổi được về sau, nên phải có người ngồi lại với con số
ấy (`docs/decisions.md` **ADR-037**).

**Cùng ngày 2026-09-04, chủ quán đóng `U-031` và trả lời MỘT NỬA `U-034`** (T-055). `U-031` đóng
bằng đúng một từ — *"pos"*: **không** có ngoại lệ cho đơn giao tận nơi. Vế **lúc nào** POS bấm thì
lời ấy không nói, nên nó đi vào `master_plan/shop-facts.md` §7.2 thành **S-6** — chỗ **suy ra**,
không phải lời chốt (`work/findings.md` **F-004**). `U-034` thì **ở lại đây với phạm vi hẹp hơn**:
chủ quán nói *"tuỳ từng nguyên liệu"*, tức bỏ chính giả định của câu hỏi gốc — mục tổng **không**
có một loại con số dùng chung — nhưng chưa thứ nào trong danh mục biết mình mang loại nào.

**Cùng ngày 2026-09-04, P1-03 mở U-036 trong lúc định nghĩa *một ngày bán*.** Nó cũng không mở vì
ai quên hỏi: `shop-facts.md` §6.14 chốt chiều tiền về **sau** một lần bán đã xong (nợ ⇒ ngày ghi
nợ), và không lời chốt nào phủ chiều ngược lại — tiền về **trước** một lần bán chưa xong. Chừng nào
hai mốc ấy còn có thể rơi vào hai ngày khác nhau, bảng §2 của
`docs/product/1-system-design/02-thoi-gian-ngay-ban.md` còn một hàng để trống.

**Ngày 2026-09-06, chủ quán trả lời cả BẢY câu còn mở lúc đó trong một lượt** — `U-033`, `U-034`,
`U-036`, `U-037`, `U-038`, `U-039`, `U-040` — đóng nốt xuống [Đã có lời giải](#da-co-loi-giai) ngay
dưới đây; nguyên văn và chi tiết từng câu ở đó. Lúc ấy chỉ `U-041` là còn sống từ trước lượt này —
câu đó nay **đã có lời giải** (chủ quán chốt 2026-09-08, xem mục dưới).
Cùng lượt ấy, câu trả lời `U-040` làm lộ một dữ kiện quán vừa đổi — số bàn tăng từ 11 lên 15 — mà
chỗ ngồi và cách đánh số của bốn bàn mới thì **lúc ấy** chưa ai hỏi; đó mở ra **U-042** ngay dưới
đây (vế chỗ ngồi đã có lời 2026-09-08, xem đoạn kế tiếp).

**Ngày 2026-09-08, chủ quán trả lời MỘT trong hai vế của `U-042`** — *"thêm 4 bàn mới mỗi bàn 4
chỗ"* ⇒ cả mười lăm bàn đều 4 chỗ/bàn — **và ngày 2026-09-16 trả lời nốt vế kia**: bốn bàn mới
đánh số **nối tiếp 12–15**. Câu ấy nay ở [Đã có lời giải](#da-co-loi-giai), kèm nguyên văn cả hai
lượt. Một lời chốt trả lời được nửa câu hỏi vẫn là nửa câu hỏi — nửa còn lại ở đây tám ngày.

**Cùng ngày 2026-09-08, bước P1-08 mở `U-043`** — *mất tín hiệu bao lâu thì web ngừng nhận đơn* —
**và chủ quán đóng nó 2026-09-16 bằng cách bỏ chính giả định của câu hỏi**: không có con số cửa sổ
nào, máy **báo** còn **POS quyết**, đã dừng thì mở lại bằng **nút**. Câu ấy nay ở
[Đã có lời giải](#da-co-loi-giai); lời đáp lật luật 1 của
`docs/product/1-system-design/05-realtime-va-du-phong.md` §3 (`docs/decisions.md` **ADR-047**) và
để hở đúng ca `quality/invariants.md` **I-008** sinh ra để chặn ⇒ **U-053** ngay dưới.

**Ngày 2026-09-15, chủ quán đóng `U-045` — và lời đáp dời chữ *thiếu* ra khỏi máy.** Nguyên văn:
*"chủ quán tự đọc rôi đưa ra kết luận"* ⇒ **không có ngưỡng**, máy **không** kết luận thay người.
Chỗ lời ấy để hở — mục tổng quan **bày cái gì** ở vế nguyên liệu — thành `U-051`, và **chủ quán
đóng nốt nó 2026-09-16**: bày **thời gian nhập** cùng **tổng đã dùng**, còn số thiếu thì **máy
trừ**. Cả hai câu nay ở [Đã có lời giải](#da-co-loi-giai); chỗ lời đáp mới để hở — chữ *tổng* cộng
dồn từ mốc nào — đã được U-054 làm rõ (lời bổ sung ghi nhận 2026-09-27).

**Cùng ngày 2026-09-08, bước P1-10 mở `U-044` trong lúc dựng sổ rủi ro, và chủ quán đóng nó cùng
ngày** — *trả lại bằng gì* cũng do POS quyết từng ca. Câu ấy nay ở
[Đã có lời giải](#da-co-loi-giai); hệ quả của nó là `quality/invariants.md` **I-021** được viết lại
(2026-09-15, `docs/decisions.md` **ADR-046**).

**Ngày 2026-09-08, cả BA câu sinh ra từ danh sách MENU đều đã đóng trong ngày** — `U-046` ·
`U-047` ở một lượt, rồi `U-048` (*mỗi suất kèm sẵn mấy bát canh*) ở lượt sau nữa. Cả ba nay ở
[Đã có lời giải](#da-co-loi-giai); mục *Đang mở* không còn câu nào chạm menu.

**Ngày 2026-09-15, chủ quán đóng `U-050` bằng một câu** — *"pos gánh, không thiếu người vì đi ship
luc quán vắng."* — **và câu ấy va đúng vào lời chốt `U-049` bảy ngày trước**: người đi giao là
*"bất cứ ai"* trong bốn vai, kể cả chính người đứng quầy, mà lúc ấy POS không gánh được trạm của
chính mình. Chỗ va ấy là `U-052`, và **chủ quán đóng nó ngày 2026-09-16** bằng đúng một câu —
*người đứng quầy không đi giao*. Cả hai nay ở [Đã có lời giải](#da-co-loi-giai).

**Ngày 2026-09-16, chủ quán trả lời BỐN câu trong một lượt — và hai trong bốn lời đáp để lộ hai câu
chưa ai hỏi** (T-078). Cả hai đều không mở vì ai quên hỏi: `U-043` chuyển quyền **dừng web** sang
**POS**, nên đúng ca *quán mất mạng hẳn, POS không bấm được gì* — ca `quality/invariants.md`
**I-008** sinh ra để chặn — hết người quyết; `U-051` bảo máy **trừ hai con số tổng**, mà
`master_plan/shop-facts.md` §8.4 ghi hai con số ấy theo **từng ngày**, nên chữ *tổng* chưa có mốc.
Nguyên văn cả bốn lời đáp ở [Đã có lời giải](#da-co-loi-giai).

**Ngày 2026-09-20, chủ quán trả lời `C36` và lời đáp để lộ BA vế chưa ai hỏi** (ADM-53 hỏi,
**ADM-21** chuyển lời về owner trong cùng ngày). Cả ba đều không mở vì ai quên hỏi: câu `C36` hỏi
về **người đứng quầy**, và lời đáp — *"Có — ghi cả mốc đổi, ai vào ai ra lúc mấy giờ"* — trả lời
đúng vế ấy. Nhưng chỗ trống mà ba tài liệu gọi tên rộng hơn câu hỏi: `master_plan/shop-facts.md`
§8.7 chốt mức 1 cho **năm** trạm, §8.6 hàng 6 hỏi **bao nhiêu người đang làm**, và
`quality/invariants.md` **I-012** đòi *ai bấm* ở **hai cửa ghi ngoài quầy**. Nguyên văn lời đáp và
phạm vi của nó ở `master_plan/shop-facts.md` **§8.8**.

- **U-094** — Tên miền chính thức của trang web, và câu mô tả hiện dưới tên quán trên Google (mở 2026-10-14, T-189;
  hẹp lại 2026-10-19, T-205 — địa chỉ và ngày mở đã có lời, vào `master_plan/shop-facts.md` §1). Còn lại: (1) **tên
  miền** — chủ repo trả lời 2026-10-19 *"Chưa có tên miền"*; (2) **duyệt chữ** câu mô tả, bản nháp ở `fe/src/lib/seo.ts`
  (`SITE_DESCRIPTION`). Ai trả lời: chủ repo (1), chủ quán (2). Chặn gì: chưa có canonical và `sitemap.xml` cho tới khi
  đặt `BANHCUON_SITE_URL`; câu mô tả vẫn là bản nháp. Không chặn bán hàng.

**Ngày 2026-10-27, T-262 mở bốn câu** (U-107, U-108 đóng 2026-12-10, T-435) khi chuyển lời *đăng nhập bằng số điện thoại hoặc Gmail, khách cũng có tài khoản*
(`master_plan/shop-facts.md` §8.8 lượt ba) về thiết kế **ADR-131**. Lời nói khách được gì, chưa nói tới mép của nó.

<a id="u-105"></a>
- **U-105** — Người **chỉ khai số điện thoại** (không có Gmail) quên mật khẩu thì lấy lại tài khoản thế nào? Với người
  làm đã có đường *chủ quán khoá rồi mở lại kèm mật khẩu tạm* (ADR-109); với **khách** thì chưa có ai làm hộ. Ai trả
  lời: chủ quán. Chặn gì: khách chỉ có số điện thoại quên mật khẩu thì không vào lại được tài khoản cũ — tạm thời màn
  quên mật khẩu nói thẳng điều đó; không chặn đặt món (đăng nhập là tuỳ chọn).
<a id="u-106"></a>
- **U-106** — *"Xem lại đơn đã đặt"* gồm những đơn nào: chỉ đơn **web** (giao tận nơi, đến lấy) đặt lúc đã đăng nhập,
  hay cả **lượt gọi tại bàn qua QR**; và xem lùi bao lâu? Ai trả lời: chủ quán. Chặn gì: lịch sử tạm chỉ gồm đơn web đặt
  lúc đã đăng nhập, không giới hạn thời gian; lượt gọi QR không gắn vào tài khoản.

**Ngày 2026-11-01, T-283 mở sáu câu** khi chủ repo đề xuất tính năng chat với app (lời nguyên văn và cách đọc ở
`work/backlog.md` entry `T-283`, thiết kế đề xuất ở **ADR-136**). Lời nêu mong muốn, chưa nói tới mép của nó; hai
trong sáu câu đụng luật quán đã chốt nên không được suy ra.

<a id="u-112"></a>
- **U-112** — Trợ lý chat chạy bằng dịch vụ AI bên ngoài (LLM): dùng **nhà cung cấp và model nào**? (Hẹp lại 2026-11-01,
  CHAT-01: chủ repo chọn trần **10 USD/tháng** và **không gửi dữ liệu cá nhân** ra dịch vụ ngoài, xem ADR-136 *Sửa đổi*;
  câu model chủ repo chọn *"Chưa chọn"*. Hẹp tiếp 2026-11-03, T-285: chủ repo nêu ba ứng viên *"deep seek, chat gpt plus
  hoặc claude sonet cần kiểm tra thực tế"* và chọn *"Chạy thử qua API cả ba"*; ChatGPT Plus không có API cho backend nên
  ứng viên thứ hai đọc là OpenAI API — Claude nói rõ trong câu hỏi trước khi chủ repo chọn. Khoá API chưa có.) Ai trả lời:
  chủ repo, sau khi có số đo của lượt thử ba hãng trên dữ liệu giả. Chặn gì: mọi lần gọi **hãng thật** của lane `CHAT` (hẹp 2026-11-04, T-286: chủ repo chọn *"Mở, dùng model giả"*, các bước gọi model được xây với nhà cung cấp giả lập, xem ADR-136 *Sửa đổi 2026-11-04*).
<a id="u-118"></a>
- **U-118** — Khách hay nhân viên **tự gõ** tên người, địa chỉ hay thông tin riêng vào ô chat thì máy có được gửi nguyên câu ấy ra dịch vụ AI
  ngoài không? (Mở 2026-11-04, Claude, CHAT-02 lượt hai.) Lời §8.11 điểm 5 cấm gửi dữ liệu cá nhân ra ngoài; bộ lọc của ADR-139 điểm 7 ẩn được
  số điện thoại và địa chỉ thư, **không** nhận ra tên hay địa chỉ gõ tự do. Ai trả lời: chủ repo (chấp nhận chỗ hở, hay chỉ cho dùng model
  chạy trong máy quán, hay chặn câu nghi có tên). Chặn gì: cắm hãng thật vào lane `CHAT`; không chặn thi công với nhà cung cấp giả.
<a id="u-163"></a>
- **U-163** — Quán đang **nợ mối nào, bao nhiêu** từ trước ngày bắt đầu ghi trên máy, và chủ quán muốn đưa số ấy vào không? (Mở 2026-12-28, Claude, TKY-19.) Trả lời được: chủ quán.
  Máy hôm nay chỉ nhận nợ sinh ra từ một lần mua ghi trên máy; ghi số cũ như một lần mua thì sai lãi, lượng nhập và giá của ngày ghi, nên chưa làm. Chưa có lời thì số *còn nợ* của một mối thấp hơn thật đúng
  bằng phần nợ cũ, và lần trả phần nợ cũ bị từ chối là trả quá số đang nợ; nếu tiền ấy lấy từ két thì két ngày đó lệch đúng bằng số ấy. Không chặn việc nào của TKY.
<a id="u-138"></a>
- **U-138** — Khách đăng ký **chỉ bằng Gmail** rồi xoá tài khoản **trước khi bấm thư xác nhận** (chưa có số, chưa có Gmail
  đã xác nhận, chỉ có Gmail chờ) thì máy làm gì? (Mở 2026-12-11, Claude, TKK-02.) ADR-156 điểm 1 chỉ dời `phone` và `email`
  sang `deleted_*` và đòi ít nhất một cột `deleted_*` có giá trị, nên tài khoản này không có gì để dời và database từ chối;
  hiện khách nhận `internal_error`, không mất dữ liệu. Ba hướng: cho xoá và giữ Gmail chờ làm `deleted_email` (chủ quán thấy
  một Gmail chưa từng được xác nhận); cho xoá mà không để lại số hay Gmail nào (đổi CHECK của TKK-01); hay từ chối bằng một mã
  riêng và bảo khách xác nhận Gmail trước. Ai trả lời: chủ repo. Chặn gì: hành vi xoá của loại tài khoản này ở TKK-02 và lời
  hiện ở TKK-03; không chặn các cửa khác.
<a id="u-170"></a>
- **U-170** — Khoản **quán mất** (bàn bỏ quên, khách chưa trả, không ai nhớ là ai) có tính vào doanh thu không, và ai được ghi? (Mở 2026-12-28, Claude,
  T-584. Lời đã có: đóng bàn, ghi là quán mất khoản ấy, kèm lý do, `master_plan/shop-facts.md` §6.25.) Doanh thu ngày đang cộng mọi hoá đơn, kể cả phần nợ
  (§6.14), nên khoản này phải đứng riêng. Hướng: không vào doanh thu vì quán không bao giờ nhận, sổ ngày có một dòng *quán mất*; chỉ chủ quán ghi được, như
  giảm giá cả đơn (ADR-098) (Claude đề xuất cả hai); hay vẫn vào doanh thu như nợ rồi trừ ra ở dòng mất, và người đứng quầy cũng ghi được. Ai trả lời: chủ
  quán. Chặn gì: riêng lựa chọn *Không ai nhớ khách là ai*, nay là `VDB-21` (tách từ `VDB-10` 2026-12-30); các lựa chọn kia đã dựng.
**Ngày 2026-12-29, T-589 mở U-175, U-176, U-177 — đóng cùng ngày (T-590)** khi chủ repo nhận đề xuất trong hội thoại. Lời đã vào `master_plan/shop-facts.md`
§8.9 *Lượt mười*. Ba câu dời xuống [Đã có lời giải](#da-co-loi-giai).
**Ngày 2026-12-28, T-581 mở U-165, U-168, U-169 — đóng cùng ngày (T-584)** khi chủ repo nhận đề xuất trong hội thoại. Lời đã vào `master_plan/shop-facts.md`
§6.16, §6.25 và ADR-188. Ba câu dời xuống [Đã có lời giải](#da-co-loi-giai).
**Ngày 2026-12-24, T-554 mở U-156 — đóng cùng ngày (TQ3-17)** khi chủ repo chọn trong câu hỏi có sẵn phương án. Lời đã vào
`master_plan/shop-facts.md` §8.6 điểm 16. Câu dời xuống [Đã có lời giải](#da-co-loi-giai).
**Ngày 2026-12-23, T-532 mở U-154 và U-155 — đóng cùng ngày (T-533)** khi chủ repo trả lời trong hội thoại và chọn trong câu hỏi có sẵn
phương án. Lời đã vào `master_plan/shop-facts.md` §8.6 điểm 11–14. Hai câu dời xuống [Đã có lời giải](#da-co-loi-giai).
**Ngày 2026-12-23, T-530 mở U-152 và U-153 — đóng cùng ngày (T-531)** khi chủ repo chọn trong câu hỏi có sẵn phương án.
Lời đã vào `master_plan/shop-facts.md` §8.6 *Lượt 2026-12-23* điểm 3–5. Hai câu dời xuống [Đã có lời giải](#da-co-loi-giai).
**Ngày 2026-12-21, T-519 mở U-140…U-151 — đóng cùng ngày** khi chủ repo chọn trong câu hỏi có sẵn phương án (ba lượt).
Lời đã vào `master_plan/shop-facts.md` §5.5. Mười hai câu dời xuống [Đã có lời giải](#da-co-loi-giai).
**Ngày 2026-12-20, T-513 mở U-139 — đóng 2026-12-21** khi chủ repo trả lời trong hội thoại. Lời đã vào
`master_plan/shop-facts.md` §4.6 luật 7 *Sửa đổi*. Câu dời xuống [Đã có lời giải](#da-co-loi-giai).
**Ngày 2026-12-10, bản thử *Quản lý hôm nay* mở U-132 và U-133 — đóng cùng ngày** khi chủ repo trả lời trong hội thoại.
Lời đã vào `master_plan/shop-facts.md` §8.12 điểm 1 và 5. Hai câu dời xuống [Đã có lời giải](#da-co-loi-giai).
**Ngày 2026-12-10, T-436 mở U-134 — đóng cùng ngày** khi chủ repo chọn trong câu hỏi có sẵn phương án. Lời đã vào
`master_plan/shop-facts.md` §8.8 *lượt bảy*. Câu dời xuống [Đã có lời giải](#da-co-loi-giai).
**Ngày 2026-12-10, DKL-01 mở U-135, U-136 và U-137 — đóng cùng ngày** khi chủ repo chọn trong câu hỏi có sẵn phương án.
Lời đã vào `master_plan/shop-facts.md` §6.24 *lượt 2026-12-10*. Ba câu dời xuống [Đã có lời giải](#da-co-loi-giai).
**Ngày 2026-12-09, bản thử /ban/3 mở U-131 — đóng cùng ngày (QR-01)** khi chủ repo chọn trong câu hỏi có sẵn phương án.
Lời đã vào `master_plan/shop-facts.md` §1 dòng *Giờ nhận ship*. Câu dời xuống [Đã có lời giải](#da-co-loi-giai).
**Ngày 2026-12-03, T-393 mở U-129 và U-130 — đóng cùng ngày (T-394)** khi chủ repo chọn trong câu hỏi có sẵn phương án.
Lời đã vào `master_plan/shop-facts.md` §8.7 *Lượt 2026-12-03*. Hai câu dời xuống [Đã có lời giải](#da-co-loi-giai).
- **U-174** — Ngày có bán mà **không ai được tick công** thì hiểu là quên tick, hay hôm ấy chủ quán tự bán một mình? Và tiền công điền **theo tuần** cho người không tick ngày nào có nên chia đều bảy
  ngày, thay vì dồn cả vào thứ Bảy? (Mở 2026-12-29, Claude, ở `TKY-17`.) Đang làm tạm: coi là quên tick, nên ngày ấy và cả kỳ báo *còn thiếu số*; số tuần dồn thứ Bảy (**ADR-182** điểm 9).
  Người trả lời: chủ quán. Không chặn việc nào; nhưng ngày bán một mình sẽ báo thiếu mãi, và kỳ kết thúc trước thứ Bảy có thể ghi lãi cao hơn thật.
<a id="u-178"></a>
- **U-180** — Khách đặt **online** có được **chấm sao** và **báo món hỏng, giao sai** ngay trên trang đơn của mình không; được tới bao lâu sau khi nhận hàng; ai xem và quán xử lý ra sao? (Mở 2026-12-30, Claude, T-596.)
  Hôm nay chỉ khách ngồi tại bàn chấm sao được, khách online phải gọi hotline. Ai trả lời: chủ quán. Đang chặn: `T-600`.

- **U-178** — Chủ quán có được **đổi lựa chọn mặc định** của một nhóm không, ví dụ hết thịt thì nhóm *Nhân* mặc định thành *Chay*, và đổi thì có hiệu lực ngay giữa giờ bán không? (Mở 2026-12-29, Claude, T-593.)
- **U-181** — Món mới không phải bánh cuốn, trứng hay giò, ví dụ *Bánh chưng rán*, có tính vào số *cái* bếp còn thiếu (Vận hành) và *tổng số bánh* của khách không? Hôm nay không tính, vì máy đếm theo tên ba thứ ấy. Chủ quán trả lời; chặn phần đếm của `T-611`. (Mở 2026-12-31, Claude, SMN-19.)
  Mặc định hôm nay chốt ở `master_plan/shop-facts.md` §4.6; nó quyết giá hiện sẵn trên menu khách, và lựa chọn đang là mặc định thì không ẩn được. Claude đề xuất: cho đổi, có lý do, áp dụng từ lượt gọi sau như phụ thu
  (§6.17), và máy nói trước giá mặc định của món nào đổi theo. Ai trả lời: chủ repo hoặc chủ quán. Chặn gì: riêng phần đổi mặc định của `SMN-18`; phần đổi tên lựa chọn làm được ngay.

**Ngày 2026-12-30, `VDB-12` mở U-179 — đóng cùng ngày** khi chủ repo nhận đề xuất trong hội thoại. Câu dời xuống [Đã có lời giải](#da-co-loi-giai).

**Ngày 2026-12-29, T-585 mở U-171, U-172, U-173 — đóng cùng ngày (T-587)** khi chủ repo nhận đề xuất trong hội thoại. Lời đã vào `master_plan/shop-facts.md` §8.7
*Lượt 2026-12-29*. Ba câu dời xuống [Đã có lời giải](#da-co-loi-giai).

**Ngày 2026-11-22, T-363 mở U-120…U-125 — đóng cùng ngày** sau ba lượt hỏi chủ repo trong hội thoại. Lời đã vào
`master_plan/shop-facts.md` §8.10 *Lượt 2026-11-22* và **ADR-103** *Sửa đổi 2026-11-22*. Sáu câu dời xuống
[Đã có lời giải](#da-co-loi-giai).

**Ngày 2026-10-31, T-278 mở U-111 — đóng 2026-11-01** sau khi chủ repo trả lời hai lượt liên tiếp. Nguyên văn: *"cho
đang kí bằng gmail không cần duyệt"* (lượt một, trả lời câu *"Gmail chưa có tài khoản người làm sẽ được xử lý thế
nào?"*); rồi *"Dùng ngay như khách; chủ quán cấp quyền làm việc khi cần"* (lượt hai, chọn giữa hai phương án *dùng
ngay như khách* và *vai trò nhân viên mặc định*). Lời đáp đã vào `master_plan/shop-facts.md` §8.8 *lượt sáu* và
**ADR-135** điểm 1–2. Câu dời xuống [Đã có lời giải](#da-co-loi-giai).

<a id="cach-viet"></a>
### Cách viết một câu ở đây

Hợp đồng giữa mục này và `scripts/brief.sh` (T-021 · `docs/decisions.md` ADR-007 ·
`work/findings.md` F-008). Mục này nằm dưới tiêu đề `###` của riêng nó nên brief **không** đọc —
vì thế mấy ví dụ dưới đây viết `U-` thoải mái mà không bị in ra như câu đang mở.

- **Vùng đang mở** = phần đầu mục (trước tiêu đề `###` đầu tiên) **cộng** mọi khối nằm dưới một
  tiêu đề `### Đang mở`. Mọi thứ dưới một tiêu đề `###` khác đều không được đọc.
- **Trong vùng đang mở, một gạch đầu dòng là một unknown đang mở.** Định danh `U-XXX` được tìm ở
  bất cứ đâu trong gạch đầu dòng, nên in đậm chỗ nào cũng được và vắt dòng thoải mái.
- **Văn xuôi trong vùng đang mở không sinh ra unknown.** Muốn nhắc tới một câu mà không mở nó thì
  viết thành câu văn, đừng gạch đầu dòng.
- Trả lời xong một câu thì **chuyển gạch đầu dòng ấy xuống mục đã có lời giải**, đừng chỉ gạch
  ngang tại chỗ.
- **Mở hay đóng một câu thì sửa [Mục lục](#muc-luc) ở đầu file trong CÙNG thay đổi ấy** — thêm
  (hoặc gỡ) dòng của mã đó, và thêm (hoặc gỡ) cái neo `<a id="u-xxx"></a>` ngay trên gạch đầu
  dòng. Mục lục là bản sao thứ hai của danh sách đang mở: bản sao nào không được sửa cùng lúc với
  bản gốc thì thành lời nói dối (`work/findings.md` **F-001**). Máy **không** chấm chỗ này — cả
  Gate 1b lẫn Gate 1c đều không đọc phần trên tiêu đề `## Unknowns`.

<a id="da-co-loi-giai"></a>
### Đã có lời giải — không ghi lại thành Unknown nữa

**Chủ repo trả lời 2026-12-30 (`VDB-12`), trong hội thoại:** *"làm theo đề xuất của bạn"*, sau khi Claude nêu lại cách đang làm tạm. Lời ở `master_plan/shop-facts.md` §6.19, cách làm ở **ADR-191** điểm 8. Lời
là của chủ repo, chưa có xác nhận lời đến từ chủ quán.
<a id="u-179"></a>**U-179** — khách bỏ một phần của combo: **chỉ bỏ được nguyên suất combo**; các combo trong cùng một dòng chọn khác nhau thì bỏ cả dòng. Không có giá cho *phần còn lại của một combo*.

**Chủ repo trả lời 2026-12-29 (T-590), trong hội thoại:** *"đồng ý hãy tiếp tục"*, sau khi Claude nêu ba câu kèm đề xuất. Lời ở `master_plan/shop-facts.md` §8.9 lượt mười. Lời là của chủ repo,
chưa có xác nhận lời đến từ chủ quán.
<a id="u-175"></a>**U-175** — nhóm trang soạn menu còn **bốn trang**: Sản phẩm, Combo, Topping, Menu & giá; *Danh mục* nằm trong *Sản phẩm*; nhóm tên *Thực đơn*.
<a id="u-176"></a>**U-176** — **chủ quán tự xếp thứ tự** danh mục và món trên menu khách; combo vẫn dưới món lẻ (§4.9).
<a id="u-177"></a>**U-177** — combo và danh mục đã ẩn **hiện lại được**, đúng cái cũ, có lý do; combo thì nhắc xem lại giá.

**Chủ repo trả lời 2026-12-29 (T-587), trong hội thoại:** *"nhận 3 đề xuất"*. Lời ở `master_plan/shop-facts.md` §8.7 lượt 2026-12-29, cách làm ở **ADR-189**. Lời là của chủ repo, chưa có xác nhận
lời đến từ chủ quán.
<a id="u-171"></a>**U-171** — bài học chung cho cả vị trí, có link YouTube, **đứng cạnh** hướng dẫn gắn từng việc; việc giao chỉ trỏ tới bài có sẵn.
<a id="u-172"></a>**U-172** — người học **đọc được** lời nhận xét của bài mình học; đánh giá theo kỳ và ghi chú riêng vẫn chỉ chủ quán thấy.
<a id="u-173"></a>**U-173** — **chỉ chủ quán** thêm, sửa, ẩn bài học; người đứng quầy ghi nhận như trước.

<a id="u-158"></a>**U-158** — chủ quán từ chối nhầm một yêu cầu gửi bằng Google thì sao: chủ quán **duyệt lại**, và lúc từ chối **ghi lý do** (chủ repo,
2026-12-28, T-582). Lời và ba vế đã xác nhận ở `master_plan/shop-facts.md` §8.8 lượt tám điểm 6; cách làm ở ADR-183 điểm 10.

**Chủ repo trả lời 2026-12-28 (T-581), trong hội thoại** — lời ở `master_plan/shop-facts.md` §6.13, §6.16, §6.24, §6.25. Lời là của chủ repo, chưa có xác
nhận lời đến từ chủ quán. Cơ chế ở **ADR-188**; riêng hàng chờ của bàn thiết kế ở `VDB-14`.
<a id="u-165"></a>**U-165** — bàn bỏ quên từ hôm trước: báo đỏ cho người đứng quầy và chủ quán; khách đã trả thì tiền tính vào **ngày đóng, kèm ghi chú**; không ai
nhớ khách là ai thì ghi **quán mất khoản ấy, kèm lý do** (§6.25). Lời: *"chọn theo đề xuất hết, làm backlog để dựng trang thật"* (T-584).
<a id="u-168"></a>**U-168** — đổi bàn: quán huỷ bàn cũ, khách quét mã bàn mới; món đã ra thì **thu ngay** rồi mới huỷ (§6.16). Cùng lời ở T-584.
<a id="u-169"></a>**U-169** — nút của một bàn: **chỉ ở thẻ bàn**, đầu trang có một dòng *Làm trước* chạm là tới thẻ. Cùng lời ở T-584; cách bày ở ADR-188.
<a id="u-164"></a>**U-164** — khách mới quét mã ở bàn mà khách trước chưa tính tiền: vào **hàng chờ của bàn**, chỉ tính tiền khách mới khi quầy xác nhận
khách trước đã ăn xong và thanh toán (§6.25).
<a id="u-166"></a>**U-166** — khách cũ gọi thêm và khách mới, ai trước: *"khách gọi thêm"* (§6.24).
<a id="u-167"></a>**U-167** — khách ngồi bàn tự bấm được gì: *"chọn đồ ăn đặt đồ"* (§6.13).

**Chủ repo trả lời 2026-12-26 (T-578), trong hội thoại** — lời ở `master_plan/shop-facts.md` §8.6 điểm 26, 28, 29, cơ chế ở **ADR-187**. Lời là của chủ repo, chưa có xác nhận
lời đến từ chủ quán.
<a id="u-162"></a>**U-162** — mốc lãi sau khi trừ hai khoản dưới đây: **20%**, thay 30% (§8.6 điểm 32; mở và đóng cùng ngày, T-579).
<a id="u-161"></a>**U-161** — tiền thuê nhà và công của chủ quán: *"có"* cả hai, trừ vào lãi, mỗi khoản một số theo tháng. Số tiền ghi ở sổ Khoản chi, không chép vào repo công khai.
<a id="u-160"></a>**U-160** — ai đếm két: người đứng quầy hoặc chủ quán; chỉ chủ quán bấm *đối soát xong*.
<a id="u-159"></a>**U-159** — ngày cũ quên đếm két: đóng ngày với ghi chú *không đếm két*, không ghi bù.

<a id="u-157"></a>**U-157** — ai gỡ được Google đã gắn vào tài khoản người làm: *"cả hai, chủ quán và chính người ấy đều gỡ được"* (chủ repo,
2026-12-25, T-566). Lời ở `master_plan/shop-facts.md` §8.8 lượt tám điểm 5; cách làm ở ADR-183 điểm 9.

**Chủ repo chọn 2026-12-24 (TQ3-17), trong câu hỏi có sẵn phương án** — lời ở `master_plan/shop-facts.md` §8.6 điểm 16–19, cơ chế ở
**ADR-182**. Lời là của chủ repo, chưa có xác nhận lời đến từ chủ quán.
<a id="u-156"></a>**U-156** — một khoản chi lớn trừ hết vào lãi của ngày chi hay chia ra nhiều ngày: *"Chọn số ngày khi ghi"*, để trống thì trừ
hết ngày chi.

**Chủ repo trả lời 2026-12-23 (T-533), trong hội thoại và trong câu hỏi có sẵn phương án** — lời ở `master_plan/shop-facts.md` §8.6 điểm
11–14. Lời là của chủ repo, chưa có xác nhận lời đến từ chủ quán.
<a id="u-154"></a>**U-154** — tiền công theo giờ của mỗi người tính thế nào: tính *"Từ giờ thực đến"* tới giờ thực về; làm thêm *"Cùng mức mỗi
giờ"*; *"Máy gợi ý, chủ quán điền"*.
<a id="u-155"></a>**U-155** — lời lãi trong ngày trừ những khoản nào: nguyên liệu *"tính theo lượng đã dùng"*; điện, nước, wifi *"Chia đều, tạm
theo tháng trước"*, xem được theo ngày và tổng tháng. Tiền thưởng, marketing, đồ mua không theo dõi số lượng: *"có"* trừ (chủ repo 2026-12-24,
T-554, §8.6 điểm 15); khoản chi lớn: U-156 ở trên.

**Chủ repo chọn 2026-12-23 (T-531), trong câu hỏi có sẵn phương án** — lời ở `master_plan/shop-facts.md` §8.6 *Lượt 2026-12-23* điểm
3–5, cơ chế ở **ADR-175**. Lời là của chủ repo, chưa có xác nhận lời đến từ chủ quán.
<a id="u-152"></a>**U-152** — Tổng quan của một ngày viết câu đề xuất nào (cả bảy · bỏ hai luật so số · bỏ luật bàn đợi): *"Duyệt cả
bảy"*; bàn đợi món bao nhiêu phút thì nhắc (10 · 15 · 20): *"10 phút"*. Kết quả chạy thử luật ở `work/backlog.md` T-530 đo trên dữ
liệu máy sinh, không phải số của quán.
<a id="u-153"></a>**U-153** — món nên chuẩn bị cho ngày mai tính bằng trung bình bốn ngày cùng thứ gần nhất, có đúng ý không: *"Đúng, bốn
ngày cùng thứ"*.

**Chủ repo chọn 2026-12-21 (T-519), trong câu hỏi có sẵn phương án** — lời đầy đủ ở `master_plan/shop-facts.md` §5.5, cơ
chế ở **ADR-173**. Lời là của chủ repo, chưa có xác nhận lời đến từ chủ quán. Câu hỏi cùng gốc: phiếu luồng bán tại bàn của
chủ repo 2026-12-21, *"lấy thêm nhận xét của khách nữa hoặc chủ comment cho lượt phục vụ này"*.
<a id="u-140"></a>**U-140** — nhận xét, ghi chú về *một lượt phục vụ* gắn vào đâu (phiên bàn · từng lượt gọi · hoá đơn):
*"Phiên bàn"*.
<a id="u-141"></a>**U-141** — ai được viết (khách · chủ quán · người đứng quầy · nhân viên khác, chọn nhiều): **cả bốn**.
<a id="u-142"></a>**U-142** — có áp cho đơn web không: *"Chỉ bán tại bàn"*.
<a id="u-143"></a>**U-143** — khách viết lúc nào (khi phiên mở và tới hết ngày bán · chỉ sau thu tiền trong ngày · chỉ khi
phiên còn mở): *"Khi phiên mở và tới hết ngày bán"*.
<a id="u-144"></a>**U-144** — khách quét QR không đăng nhập có viết được không: *"Được, không cần đăng nhập"*.
<a id="u-145"></a>**U-145** — một nhận xét gồm gì (sao 1–5 · chữ · ảnh · nhãn chọn nhanh, chọn nhiều): **chỉ sao 1–5**.
<a id="u-146"></a>**U-146** — ai xem (chủ quán và người đứng quầy · chỉ chủ quán · mọi người của quán · công khai): *"Chủ quán
và người đứng quầy"*.
<a id="u-147"></a>**U-147** — người của quán ghi gì (chỉ chữ · sao và chữ · chỉ sao): *"Chỉ chữ"*.
<a id="u-148"></a>**U-148** — một phiên nhận mấy lượt sao của khách (mỗi điện thoại một lượt · cả bàn một lượt · không giới
hạn): *"Mỗi điện thoại một lượt"* — chấm lại trên cùng máy thì thay số cũ.
<a id="u-149"></a>**U-149** — sửa, ẩn được không (chủ quán ẩn có vết · người viết sửa trong ngày · không sửa không ẩn):
*"Chủ quán ẩn được, có vết"* — không ai sửa chữ đã ghi; khách chấm lại trên máy mình trong hạn vẫn được.
<a id="u-150"></a>**U-150** — nhân viên khác có đọc lại ghi chú của chính mình không: *"Đọc lại dòng mình viết"*.
<a id="u-151"></a>**U-151** — người của quán ghi chú tới lúc nào (như khách · chủ quán không hạn · không hạn cho ai): *"Như
khách: tới hết ngày bán"*.

**Chủ repo trả lời 2026-12-21 (YEUTHICHMOI-07), bằng lời tự do** — lời ở `master_plan/shop-facts.md` §4.6 luật 7
*Sửa đổi*. Câu ghi *ai trả lời: chủ quán, qua chủ repo*; lời là của chủ repo, chưa có xác nhận lời đến từ chủ quán.
<a id="u-139"></a>**U-139** — khách có được tự chia số bánh theo từng loại nhân trong một suất hay combo không (ví dụ 12
bánh chọn 7 Thịt + 5 Mộc nhĩ, một suất trứng 1 Chay + 3 Thịt): *"có nhé"* — hướng một trong ba, **cho chia tự do** trong
dòng combo; luật 7 §4.6 sửa theo. Bỏ ngỏ (suy luận, ghi ở shop-facts): món lẻ vẫn một nhân một dòng.

**Chủ repo trả lời 2026-12-10 (T-436), viết tự do rồi chọn trong câu hỏi có sẵn phương án do Claude viết** — lời ở
`master_plan/shop-facts.md` §8.8 *lượt bảy*. Câu ghi *ai trả lời: chủ quán hoặc chủ repo*; lời là của chủ repo.
<a id="u-134"></a>**U-134** — chủ quán xem dấu *chủ tài khoản đã xoá* ở đâu: *"thêm pop update để xoá"*, rồi chọn *"Báo bật
lên cho chủ quán"* — khi một khách tự xoá tài khoản, trang chủ quán hiện một thông báo bật lên.

**Chủ repo trả lời 2026-12-10 (bản thử *Quản lý hôm nay*), bằng lời tự do** — lời ở `master_plan/shop-facts.md` §8.12
điểm 1 và 5. Hai câu ghi *ai trả lời: chủ quán hoặc chủ repo*; lời là của chủ repo, chưa có xác nhận lời đến từ chủ quán.
<a id="u-132"></a>**U-132** — tin giờ đến gửi lúc nào, nhắc lại lúc nào: *"tin gửi khi chủ quán nhấn nút gửi, nếu người chưa
xác nhận thông báo với chủ quán 1 tiếng 1 lần trên app"* — máy không tự gửi; người chưa xác nhận thì **chủ quán** nhận
thông báo trên app mỗi giờ một lần.
<a id="u-133"></a>**U-133** — người trả công theo tháng nhắc vào ngày nào: *"nhắc chủ quán vào thứ 7 hàng tuần"*.

**Chủ repo trả lời 2026-12-10 (T-444), chọn trong câu hỏi có sẵn phương án do Claude viết** — lời ở
`master_plan/shop-facts.md` §6.24 *lượt 2026-12-10* (lượt hai). Ba câu ghi *ai trả lời: chủ quán hoặc chủ repo*; lời là của
chủ repo, chưa có xác nhận lời đến từ chủ quán.
<a id="u-135"></a>**U-135** — ai đánh dấu đơn gấp, gấp đứng trước đến đâu: chọn *"Quầy và chủ quán"* — người đứng quầy hoặc
chủ quán bấm *Gấp*, máy tự chuyển thành gấp khi khách đặt trước tới lấy muộn, khách không tự chọn; và *"Có, đếm cả đơn gấp"*
— đơn gấp đứng đầu hàng, số *lượt trước bạn* của khách khác tăng theo.
<a id="u-136"></a>**U-136** — đơn khách bận: chọn *"Tạm gác tới giờ hẹn"* — đơn ghi *lấy lúc …*, không tính vào lượt của người
khác cho tới gần giờ ấy rồi mới vào hàng.
<a id="u-137"></a>**U-137** — báo gọi lại khách: chọn *"Danh sách 'Cần gọi lại'"* — trang Vận hành có mục *Cần gọi lại* kèm số
điện thoại khách; ai gọi xong bấm *Đã gọi*, máy ghi người gọi và giờ gọi.

**Chủ repo trả lời 2026-12-10 (T-435), bằng lời tự do rồi chọn ba vế trong câu hỏi có sẵn phương án** — lời đầy đủ ở
`master_plan/shop-facts.md` §8.8 *Lượt bảy*. Ba câu ghi *ai trả lời: chủ quán* nhưng lời là của chủ repo; chưa có xác nhận
lời đến từ chủ quán.
<a id="u-126"></a>**U-126** — khách có được tự đổi tên, số, Gmail: *"được quyền đổi nhưng cần phải kiểm tra với hệ thống .
xem email hay số điẹn thoại bị trùng hay không."*; vế chọn *"Nhập mật khẩu + xác nhận Gmail"*.
<a id="u-108"></a>**U-108** — khách muốn xoá tài khoản: *"để hoj xoá nhưng vẫn lưu trong databáse để tôi biết cần note lại là
chủ tài khoản đã xoá."*; vế chọn *"Được đăng ký mới"* — số và Gmail của tài khoản đã xoá được đăng ký tài khoản mới.
<a id="u-107"></a>**U-107** — nhớ một hay nhiều địa chỉ giao: *"nhớ nhiều địa chỉ giao và họ có thể chọn đôi khi họ ship cho
con hoặc người thân của họ hãy để cho khách cập nhật thêm điều đó"*; vế chọn *"Tối đa 5, khách chọn mặc định"*.

**Chủ repo chọn 2026-12-09 (QR-01), trong câu hỏi có sẵn phương án** — lời ở `master_plan/shop-facts.md` §1 dòng *Giờ
nhận ship*. Câu ghi *ai trả lời: chủ quán* nhưng lời là của chủ repo; chưa có xác nhận lời đến từ chủ quán.
<a id="u-131"></a>**U-131** — đơn giao tận nơi (`delivery`) đặt trên web từ 07:00 đến 09:00: *"Vẫn nhận, báo giao sau 9h"* —
web không khoá nút đặt, báo khách đơn sẽ được giao sau 09:00. Phần *đơn hotline giờ ấy* không được hỏi trong lượt này, vẫn để
ngỏ. Làm ở T-428.

**Chủ repo chọn 2026-12-03 (T-394), trong câu hỏi có sẵn phương án** — lời đầy đủ ở `master_plan/shop-facts.md` §8.7
*Lượt 2026-12-03*. Hai câu ghi *ai trả lời: chủ quán* nhưng lời là của chủ repo; chưa có xác nhận lời đến từ chủ quán.
<a id="u-129"></a>**U-129** — máy có ghi giờ mỗi người đến quán không: *"Chủ quán tick kèm giờ"* — giờ đến điền khi tick ô
*có đi làm*, không bắt buộc.
<a id="u-130"></a>**U-130** — chủ quán đánh giá từng người gồm gì: *"Ba mức + nhận xét, chỉ chủ quán xem"* — Tốt · Đạt · Cần
cố gắng kèm nhận xét, kỳ ngày · tuần · tháng chủ quán chọn, người làm không thấy.

**Chủ repo chọn 2026-12-01 (TQ-01), trong câu hỏi có sẵn phương án** — lời đầy đủ ở `master_plan/shop-facts.md` §8.6
*Lượt 2026-12-01*, cơ chế ở **ADR-149**. Hai câu ghi *ai trả lời: chủ quán* nhưng lời là của chủ repo; chưa có xác nhận lời
đến từ chủ quán.
<a id="u-127"></a>**U-127** — số ngày muốn đủ của gợi ý mua: *"Mỗi thứ một số, mặc định 3"* — mỗi nguyên liệu một số do chủ
quán sửa trên app, thứ chưa đặt dùng 3 ngày.
<a id="u-128"></a>**U-128** — luật đề xuất cải thiện đầu tiên: *"Duyệt R1–R6, ngưỡng cố định"* — đúng sáu luật bản nháp TQ-02,
ngưỡng ghi trong code, không sửa trên app; đổi ngưỡng là một task mới.

**Chủ repo trả lời 2026-11-22 (T-363), phần lớn chọn trong câu hỏi có sẵn phương án** — lời đầy đủ ở
`master_plan/shop-facts.md` §8.10 *Lượt 2026-11-22*. Các câu ghi *ai trả lời: chủ quán* nhưng lời là của chủ repo; chưa có
xác nhận lời đến từ chủ quán.
<a id="u-120"></a>**U-120** — nguyên liệu ở Khoản chi có phải cùng một thứ với sổ nguyên liệu: *"cùng 1 thứ tôi muốn gộp kho và
khoản chi luôn"*; làm rõ: trang Khoản chi **thay cả trang Kho lẫn trang Nguyên liệu** (*"không dùng trang nguyên liệu chỉ dùng
trang khoản chi"*, rồi *"Đúng, gộp cả ba"*).
<a id="u-121"></a>**U-121** — ngày nhập: *"Ghi riêng trên khoản chi"*.
<a id="u-122"></a>**U-122** — số còn: *"Máy tính hiệu số"*.
<a id="u-123"></a>**U-123** — ước tính còn dùng: *"Có, máy tự tính"*, mức dùng *"TB 7 ngày có ghi dùng"*; chỉ để xem, không nhắc.
<a id="u-124"></a>**U-124** — xoá nguyên liệu đã dùng: *"Ngừng dùng, giữ lịch sử"*.
<a id="u-125"></a>**U-125** — thêm nguyên liệu kèm tiền: *"Một lần bấm"*.

**Chủ repo chọn 2026-11-19 (YT-02), trong câu hỏi có sẵn phương án.** **U-119** — khách chưa đăng nhập bấm ♥ hay mở trang
Yêu thích: *"Mời đăng nhập"* — không lưu gì trên máy, đăng nhập xong mới lưu theo tài khoản. Cùng lượt chủ repo chọn *"Duyệt,
giao Codex làm"* cho **ADR-145** (món yêu thích lưu theo tài khoản, không lưu giá). Lời đã vào ADR-145 điểm 1. Câu ghi *ai trả
lời: chủ quán* nhưng lời là của chủ repo; chưa có xác nhận lời đến từ chủ quán.

**Chủ repo chọn 2026-11-01 (CHAT-01), trong câu hỏi có sẵn phương án.** **U-113** — *"Chỉ là tin báo"* và *"Điện thoại riêng của nhân viên"*: POS vẫn là nơi duy nhất ghi tiến độ, ADR-011 giữ nguyên; hộp tin ưu tiên màn điện thoại, mỗi người đăng nhập tài khoản của mình. Bốn câu ghi *ai trả lời: chủ quán* nhưng lời là
của chủ repo; chưa có xác nhận lời đến từ chủ quán. **U-114** — *"Không vượt, giữ luật cũ"*: chat kiểm quyền đúng như màn
tay, chủ quán không đứng quầy bị từ chối ở cửa quầy. **U-115** — *"Không, chat chỉ dẫn sang màn tay"*: thu, huỷ, hoàn, ghi
nợ, giảm giá, đối soát không làm qua chat. **U-117** — *"Giao · đến lấy, không bắt đăng nhập"*: đúng luật đơn web đang có,
đơn vẫn qua POS duyệt, khách chỉ nói với trợ lý, không nhắn POS. Lời đã vào `master_plan/shop-facts.md` §8.11 và
**ADR-136** *Sửa đổi*.

**Chủ repo trả lời 2026-11-03 (T-285), một phần bằng lời tự do, phần còn lại chọn trong câu hỏi có sẵn phương án.**
**U-116** — nguyên văn: *"nhân viên báo cho chủ quán trước ngày. cần dc chủ quán duyệt, cắt lương."* Chọn thêm:
*"Không trả ngày nghỉ"*, *"Cũng cắt như báo trước"*, *"trước 3 ngày"*, *"Vẫn nhận, ghi đột xuất"*, *"Không có từ chối"*,
*"Máy chặn tick"*. Lời và phần suy ra đã vào `master_plan/shop-facts.md` §8.11 điểm 7; lời này **thay** vế nghỉ đột xuất
của `C30` (§8.7). Câu ghi *ai trả lời: chủ quán* nhưng lời là của chủ repo; chưa có xác nhận lời đến từ chủ quán.

**Chủ repo trả lời 2026-11-01 (T-278), trong hội thoại, hai lượt liên tiếp.** Lời đáp đã vào owner
(`master_plan/shop-facts.md` §8.8 *lượt sáu*) và **ADR-135** điểm 1–2.

<a id="u-111"></a>

| Câu đã đóng | Lời chủ repo | Owner |
|---|---|---|
| ~~U-111 — Người làm bấm nút *Tiếp tục với Google* ở `/dang-nhap` thì máy xử sao?~~ | Lượt một: *"cho đang kí bằng gmail không cần duyệt"*. Lượt hai (chọn giữa *dùng ngay như khách* và *vai trò nhân viên mặc định*): *"Dùng ngay như khách; chủ quán cấp quyền làm việc khi cần"*. | `master_plan/shop-facts.md` §8.8 · **ADR-135** điểm 1–2 · **thay 2026-12-25** ở trang nhân viên: §8.8 *lượt tám*, **ADR-183** |

**Chủ repo trả lời 2026-10-29 (T-271), trong hội thoại.** Lời đáp đã vào owner (`master_plan/shop-facts.md` §4.4
đoạn *Lựa chọn Mộc nhĩ và chế độ Hỗn hợp*) và **ADR-134** điểm 2, 5.

<a id="u-109"></a>
<a id="u-110"></a>

| Câu đã đóng | Lời chủ repo | Owner |
|---|---|---|
| ~~U-109 — Mộc nhĩ có hiện ở trang gọi món lẻ không, hay chỉ trong combo?~~ | *"có"* (hiện ở trang gọi món lẻ; nhóm Nhân dùng chung nên tự nhiên hiện ở mọi món nhận nhân). | `master_plan/shop-facts.md` §4.4 · **ADR-134** điểm 5 |
| ~~U-110 — Chế độ Hỗn hợp chỉ chia bánh cuốn, hay cả bánh trứng con?~~ | *"coi bánh trứng như bánh cuốn cũng dc"* (chia ceil/floor cả bánh cuốn và bánh trứng con; giò không nhận nhân nên không chia). | `master_plan/shop-facts.md` §4.4 · **ADR-134** điểm 2 |

**Chủ repo trả lời 2026-10-24 (T-243), trong hội thoại.** Lời đáp đã vào owner (`master_plan/shop-facts.md` §8.9, đoạn
*bán lại món đã ngừng*).

<a id="u-104"></a>

| Câu đã đóng | Lời chủ repo | Owner |
|---|---|---|
| ~~U-104 — Chủ quán có cần bán lại một món đã ngừng bán không, và bán lại thế nào: giữ món cũ hay tạo món mới?~~ | *"trả lời có"*, rồi *"giữ món cũ cùng tên, cùng thành phần, cùng lịch sử"*. | `master_plan/shop-facts.md` §8.9 |

**Chủ repo trả lời 2026-10-22 (T-227), trong hội thoại, chọn trong câu hỏi có sẵn phương án.** Lời đáp đã vào owner
(`master_plan/shop-facts.md` §6.1).

<a id="u-103"></a>

| Câu đã đóng | Lời chủ repo | Owner |
|---|---|---|
| ~~U-103 — Thanh toán bàn chỉ thu phần đã ra: phần chưa ra có huỷ việc trạm không, luật áp cho mọi lần đóng phiên hay chỉ trang Vận hành?~~ | Vế 1 *"Huỷ, bếp dừng làm"*; vế 2 *"Mọi lần đóng phiên"*. | `master_plan/shop-facts.md` §6.1 |

**Chủ repo trả lời 2026-10-19 (T-204), trong hội thoại, chọn trong câu hỏi có sẵn phương án.** Lời đáp đã vào owner
(`master_plan/shop-facts.md` §8.4).

<a id="u-102"></a>

| Câu đã đóng | Lời chủ repo | Owner |
|---|---|---|
| ~~U-102 — Ba lúc máy chưa có mốc để so thì có nhắc POS kiểm tra không?~~ | “Luôn nhắc POS kiểm tra”; vế 3 chọn lại “Đã có lần nhập thì so tỉ lệ như thường”. Chưa có lần nhập hay lần nhập gần nhất ghi 0 ⇒ **nhắc**; dùng trước lần nhập đầu ⇒ **so tỉ lệ**. | `master_plan/shop-facts.md` §8.4 · **ADR-119** *Sửa đổi* |

**Chủ quán trả lời 2026-10-16 (T-198), chủ repo chuyển lời trong hội thoại và chọn trong câu hỏi có sẵn phương án
bốn vế.** Lời đáp đã vào owner (`master_plan/shop-facts.md` §8.6; chữ *offline* từng là chỗ suy ra **S-10**, có lời 2026-10-18: bán hàng tại quán).

<a id="u-097"></a>
<a id="u-098"></a>
<a id="u-099"></a>
<a id="u-100"></a>
<a id="u-101"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-097 — §8.6 hàng 1 "đang làm cho bao nhiêu người ăn" đếm từ đâu?~~ | “pos sẽ nhập bàn đang phục vụ. và số lượng bánh đã đem ra cho các bàn”. *Lời chọn:* **số bàn đang phục vụ**, POS không nhập số khách từng bàn. | `master_plan/shop-facts.md` §8.6 |
| ~~U-098 — §8.6 hàng 4 "bán được như nào rồi" đo bằng gì?~~ | “mỗi ngày tôi sẽ nhập số lượng tối thiểu”. *Lời chọn:* đơn vị **số bánh (cái)** — số bánh đã ra so với số bánh tối thiểu của ngày. | `master_plan/shop-facts.md` §8.6 |
| ~~U-099 — §8.6 hàng 5 "số tiền dự tính đã bán được" cộng những gì?~~ | “số lượng bánh đem ra”. *Lời chọn:* **cộng giá các phần đã ra bàn**; vẫn là tạm tính. | `master_plan/shop-facts.md` §8.6 |
| ~~U-100 — §8.6 hàng 2 · 3 có tính đơn không ngồi bàn không?~~ | “có tính ghi riêng số lượng giao hàng online và số lượng ofline”. **Có**, bày tách hai phần. | `master_plan/shop-facts.md` §8.6 · S-10 |
| ~~U-101 — §8.6 hàng 7, so với cái gì thì gọi là thiếu người, thiếu món?~~ | “so với số lượng tôi thiểu 1 ngayf sô lượng này chủ quán sẽ nhập, thiếu món số lượng ít hơn số lượng khách đặt”. *Lời chọn:* **số người tối thiểu là con số riêng** chủ quán nhập mỗi ngày. | `master_plan/shop-facts.md` §8.6 |

**Chủ repo trả lời 2026-10-15, lượt tám (P3A-11), trong hội thoại.** Lời đáp đã vào owner (`master_plan/shop-facts.md`
§8.9).

<a id="u-096"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-096 — Trong combo, lựa chọn chủ quán chưa đặt mức phụ thu thì cộng 0đ hay combo chưa bán được?~~ | Chủ repo chọn trong câu hỏi có sẵn phương án: **cộng 0đ** — combo vẫn bán được. | `master_plan/shop-facts.md` §8.9 |

**Chủ repo trả lời 2026-10-15, lượt sáu (T-192), trong hội thoại.** Lời đáp đã vào owner (`master_plan/shop-facts.md`
§8.10 · §8.4).

<a id="u-095"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-095 — Ai được ghi một khoản chi: chỉ chủ quán, hay cả người đứng quầy?~~ | “chỉ chủ quán dc ghi”. **Chỉ chủ quán ghi được một khoản chi**; người đứng quầy không ghi, kể cả khoản trả từ két. | `master_plan/shop-facts.md` §8.10 |

**Chủ repo trả lời 2026-10-14, lượt năm (T-187), trong hội thoại.** Lời đáp đã vào owner (`master_plan/shop-facts.md`
§8.7 · §8.9 · §8.10).

<a id="u-091"></a>
<a id="u-092"></a>
<a id="u-093"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-091 — Hướng dẫn "theo từng việc" là từng việc được giao hay từng loại công việc?~~ | “từng việc được giao”. **Mỗi việc được giao mang hướng dẫn của chính nó** (chữ · ảnh · video). | `master_plan/shop-facts.md` §8.7 |
| ~~U-092 — Giá combo cộng từ món hay đặt riêng?~~ | “Giá combo đặt riêng”. **Chủ quán đặt một giá riêng cho mỗi combo**, không cộng giá các món trong combo. | `master_plan/shop-facts.md` §8.9 |
| ~~U-093 — Chi phí marketing trả từ két hay tiền riêng?~~ | “tiền riêng”. **Chi phí marketing trả từ tiền riêng của chủ quán**, không rời két bán hàng. | `master_plan/shop-facts.md` §8.10 |

**Chủ quán trả lời 2026-10-14, lượt bốn (T-185), chủ repo chuyển lời trong hội thoại và chọn trong câu hỏi có sẵn
phương án vế *ai đặt* (đánh dấu *lời chọn*).** Lời đáp đã vào owner (`master_plan/shop-facts.md` §8.4) và sửa
`quality/invariants.md` **I-025** vế 3.

<a id="u-087"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-087 — Còn lại bao nhiêu thì máy nhắc POS "sắp hết"?~~ | “Nhắc khi còn dưới một tỉ lệ của lần nhập gần nhất.” **Máy nhắc POS kiểm tra khi phần còn lại của một nguyên liệu xuống dưới một tỉ lệ của khối lượng lần nhập gần nhất.** *Lời chọn* (chủ repo): **mỗi nguyên liệu một tỉ lệ, chủ quán đặt**; chưa đặt thì mặc định **20%**. | `master_plan/shop-facts.md` §8.4 · `quality/invariants.md` I-025 |

**Chủ quán trả lời 2026-10-14, lượt ba (T-183), chủ repo chuyển lời trong hội thoại.** Lời đáp đã vào owner
(`master_plan/shop-facts.md` §8.7 · §8.4). `U-087` nhận lời về đơn vị và cách trừ, vế ngưỡng còn mở.

<a id="u-089"></a>
<a id="u-090"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-089 — Một việc được giao gồm những gì, và ai đánh dấu xong?~~ | “có nhiều việc cần giao tạo function crud để chủ quán và pos có thể tạo xoá chỉnh sửa . chủ quan và pos đánh dấu xong.” **Chủ quán và POS tạo, sửa, xoá việc; chủ quán và POS đánh dấu xong.** Lời giao trường của một việc cho phiên thiết kế; *xoá* đọc là ẩn có vết, không xoá cứng — cách đọc của phiên. | `master_plan/shop-facts.md` §8.7 |
| ~~U-090 — Theo dõi đào tạo ghi gì, ai xác nhận một người đã làm được?~~ | “theo dõi đào tạo chủ quán hay pos tự ghi nhạn xét bạn tạo crud cho việc chủ quan pos tự đánh giá làm dc việc hay chưa”. **Chủ quán hoặc POS ghi nhận xét về người làm, và tự đánh giá người ấy làm được việc hay chưa**; chủ quán và POS tạo, sửa, xoá các ghi nhận ấy. | `master_plan/shop-facts.md` §8.7 |

**Chủ quán trả lời 2026-10-14, lượt hai (T-182), chủ repo chuyển lời trong hội thoại và chọn trong câu hỏi có sẵn
phương án ba vế (đánh dấu *lời chọn*).** Lời đáp đã vào owner (`master_plan/shop-facts.md` §8.8 · §8.4 · §8.6 · §8.7);
cùng lượt `U-087`, `U-089`, `U-090` nhận lời một phần và hẹp lại ở mục đang mở.

<a id="u-088"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-088 — Tài khoản mật khẩu: ai tạo, quên mật khẩu thì sao, máy quầy dùng chung đổi người thế nào, màn trạm có đăng nhập không?~~ | “người làm tự làm mật khẩu. dùng google mail quên tự đặt lại”. *Lời chọn* (chủ repo): Gmail **chỉ để nhận thư đặt lại mật khẩu**, không phải đăng nhập bằng Google; **người làm tự đăng ký, chủ quán duyệt** và gán vai; ở máy quầy dùng chung **người trước đăng xuất, người sau đăng nhập, và lần đăng nhập ấy là mốc đổi người** (`C36`). Màn trạm chỉ đọc lời không nói — giữ công khai như hợp đồng hiện tại là cách đọc của phiên (**ADR-104** *Sửa đổi*). | `master_plan/shop-facts.md` §8.8 · **ADR-104** |

**Chủ quán trả lời 2026-10-14 (T-180), chủ repo chuyển lời trong hội thoại; cùng lượt chủ repo chọn trong câu hỏi có
sẵn phương án ba vế (đánh dấu *lời chọn*).** Lời đáp đã vào owner; vế còn thiếu mở thành `U-087`…`U-090`; việc thay
`U-075` ghi ở `docs/decisions.md` **ADR-104**.

<a id="u-080"></a>
<a id="u-081"></a>
<a id="u-082"></a>
<a id="u-083"></a>
<a id="u-084"></a>
<a id="u-085"></a>
<a id="u-086"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-080 — Đơn web mới báo về quầy bằng gì khi màn quầy đã đẩy SSE: Telegram còn cần, thay, hay bỏ?~~ | “sse event”. **Đơn web mới báo về quầy bằng sự kiện SSE của màn quầy** (`GET /counter/events`). *Cách đọc của phiên:* Telegram không còn là đường báo đơn (thay dòng §1 chốt 2026-09-07, **ADR-041**); lời không nói màn quầy có kêu tiếng hay không. | `master_plan/shop-facts.md` §1 · **ADR-104** |
| ~~U-081 — Trang tổng kết bày những con số nào, theo kỳ nào?~~ | “cho tất cả thông tin” — KPI doanh thu, món bán chạy, hiệu suất nhân viên, cảnh báo sắp hết. *Lời chọn* (chủ repo): ghi phần đã có, mở câu mới cho kỳ báo cáo, cách đo hiệu suất và chỗ va `U-045` ⇒ **U-087**. | `master_plan/shop-facts.md` §8.6 |
| ~~U-082 — Chủ quán có cần thêm · xoá món, quản lý danh mục, combo, topping không?~~ | Lời chủ quán chỉ chép lại câu hỏi; *lời chọn* (chủ repo): **có, cả bốn** — topping hiểu là tuỳ chọn phụ thu của §4.6, không phải một món có giá riêng. | `master_plan/shop-facts.md` §8.9 |
| ~~U-083 — Trang nhân viên nghĩa là gì khi người dùng vào máy bằng chọn tên?~~ | “mỗi nhân viên 1 tk có mật khẩu riêng”. *Lời chọn* (chủ repo): lời này **thay U-075 hoàn toàn** — mọi người làm, kể cả chủ quán, vào máy bằng tài khoản và mật khẩu riêng. Vế còn thiếu ⇒ **U-088**. | `master_plan/shop-facts.md` §8.8 · **ADR-104** |
| ~~U-084 — Quán có cần giao việc cho người làm trong phần mềm không?~~ | “có”. Một việc gồm gì, ai giao, ai đánh dấu xong ⇒ **U-089**. | `master_plan/shop-facts.md` §8.7 |
| ~~U-085 — Quán có ghi chi phí marketing, và nó là khoản chi của mảng tài chính hay một mục riêng?~~ | “khoản chi marketing”. **Có ghi, và là một khoản chi của mảng tài chính**, không phải mục riêng. Nguồn tiền (két hay tiền riêng) lời không nói. | `master_plan/shop-facts.md` §8.10 |
| ~~U-086 — Quán có cần hướng dẫn công việc và theo dõi đào tạo trong phần mềm không?~~ | “có”. Hướng dẫn dạng gì, theo dõi gì ⇒ **U-090**. | `master_plan/shop-facts.md` §8.7 |

**Chủ quán trả lời 2026-10-12 (T-173), chủ repo chuyển lời trong hội thoại; cùng lượt chủ repo chọn trong câu
hỏi có sẵn phương án hai vế còn lại (đánh dấu *lời chọn*).** Lời đáp đã vào owner; code đi theo ở `T-174` (nhập bù) và
`T-175` (giảm giá) của `work/backlog.md`.

<a id="u-079"></a>
<a id="u-058"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-079 — Nhập bù một lượt bán trên sổ giấy thì gõ lại những gì: từng món (kèm bàn hay kênh mang đi) hay chỉ số tiền và cách trả? Giá tính theo menu lúc nào?~~ | “từ món kèm bàn và mang đi bán như nào nhập như thế”. **Gõ lại từng món, kèm bàn (ăn tại bàn) hoặc mang đi, đúng như đã bán.** *Lời chọn* (chủ repo, 2026-10-12): menu đổi giá giữa ngày bán và ngày gõ thì tính **giá lúc bán trên giấy**. | `master_plan/shop-facts.md` §6 quy tắc 11 |
| ~~U-058 — Phạm vi bản đầu và giới hạn của giảm giá nhập tay cho cả đơn?~~ | “ghi tên khách được giảm giá; chủ quán nhập số tiền giảm cho cả đơn” (lần thứ sáu cùng lời). *Lời chọn* (chủ repo, 2026-10-12): **có** trong bản bán hàng đầu tiên, **không trần** số tiền giảm, **không bắt** ghi lý do. Số giảm không vượt tổng đơn là suy luận của phiên (tiền phải trả không âm), không phải lời. | `master_plan/shop-facts.md` §8.9 D41 |

**Chủ quán trả lời 2026-10-10 (T-145), chủ repo chuyển nguyên văn trong hội thoại.** Lời đáp đã vào
owner; đường sửa số đã ký dựng ở `T-146` của `work/backlog.md`.

<a id="u-078"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-078 — Chủ quán sửa số đếm két của một ngày đã bấm "đối soát xong": sửa xong có phải bấm đối soát lại không, lần sửa có phải ghi lý do không~~ | “cần bâms đối soát lại và ghi thêm lý do”. **Có, cả hai:** sửa xong thì ngày ấy phải **bấm "đối soát xong" lại**, và lần sửa **ghi lý do**. Lời không nói ai bấm lại (luật *chỉ chủ quán bấm* của `U-073` đứng nguyên), và không nói ngày ấy có được bán tiếp hay ghi tiền thêm trong lúc chưa bấm lại. | `master_plan/shop-facts.md` §6.10 |

**Chủ quán trả lời 2026-10-09 (T-139), chủ repo chuyển nguyên văn trong hội thoại; cùng lượt, chủ
repo chọn thêm ba vế trong câu hỏi có sẵn phương án (đánh dấu *lời chọn* bên dưới).** Lời đáp đã
vào owner; phần code và lược đồ đi theo ở các task `T-140` … `T-143` của `work/backlog.md`.

<a id="u-077"></a>
<a id="u-076"></a>
<a id="u-075"></a>
<a id="u-074"></a>
<a id="u-073"></a>
<a id="u-072"></a>
<a id="u-071"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-077 — Đơn đặt trước qua điện thoại cho giờ sau, ngày sau: bếp làm ngay hay quầy giữ tới gần giờ, ai cho xuống~~ | “9h20 làm , đặt lịch hen có hẹn giờ thông báo cho pos và bếp để làm”; *lời chọn*: “nhắc 2 lần trước 20 phut và trước 10 phut”. **Không làm ngay**: máy nhắc POS và bếp hai lần, trước giờ khách cần hàng 20 phút và 10 phút; không ai phải bấm cho đơn xuống. Lời không nói đơn có hiện trên bảng bếp trước lần nhắc đầu không — chọn cách bày là việc thiết kế của `T-142`, không phải luật quán. | `master_plan/shop-facts.md` §5.2 điểm 5 |
| ~~U-076 — Đơn mang đi, giao, đặt trước mà khách không trả đủ: có cho nợ không, người đi giao có ghi nợ tại chỗ không~~ | “giao tận nới và cho nợ nhưng cần note lại để chủ quán biết”; *lời chọn*: “Cả mang đi đều được”. **Có**, mọi đơn không ngồi bàn; người đi giao ghi nợ tại chỗ khách; khoản nợ có **ghi chú** để chủ quán biết. | `master_plan/shop-facts.md` §6.14 |
| ~~U-075 — Nhân viên và chủ quán cho máy biết "tôi là ai" bằng cách nào~~ | “chọn tên”. Không mã, không mật khẩu. Lời không nói cách đổi người trên máy quầy dùng chung ngoài việc chọn tên. | `master_plan/shop-facts.md` §8.8 |
| ~~U-074 — Số đếm két của ngày đã đối soát xong mà đếm nhầm: có sửa được không, ai sửa, có phải đối soát lại không~~ | “chủ quán”. **Chủ quán sửa.** Vế *có phải đối soát lại không* chưa có lời ⇒ mở **U-078**. | `master_plan/shop-facts.md` §6.10 |
| ~~U-073 — Két lệch mà đã tìm ra lý do: có được bấm đối soát xong không, lý do ghi ở đâu~~ | “chỉ có chủ quán dc bấm và cần note đi giải thích”; *lời chọn*: “Mọi ngày”. **Chỉ chủ quán** bấm đối soát xong, mọi ngày; ngày lệch **bấm được**, kèm **giải thích** bắt buộc. | `master_plan/shop-facts.md` §6.10 |
| ~~U-072 — Tiền chi, tạm ứng, thưởng lấy khỏi két: trừ vào két của ngày bán nào~~ | “ngày người ghi khai”. Khoản trừ vào két của **ngày khai** của khoản, không phải ngày tiền rời két. | `master_plan/shop-facts.md` §8.10 `E46` · `quality/invariants.md` `I-021` |
| ~~U-071 — Huỷ một ô chấm công: ghi chú có bắt buộc không, ai được bấm huỷ~~ | “ghi chú có bắt buộc chỉ chủ quán dc làm”. Ghi chú huỷ **bắt buộc**; **chỉ chủ quán** bấm huỷ. | `master_plan/shop-facts.md` §8.7 · `quality/invariants.md` `I-027` |

**Chủ quán trả lời 2026-09-30 (P2A-03, lượt hai), chủ repo chuyển nguyên văn trong hội thoại và xác
nhận đó là lời chủ quán:**

<a id="u-070"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-070 — Chủ quán tick nhầm một ô *có đi làm* thì gỡ thế nào, và lần gỡ ấy có để lại vết không~~ | “làm thêm nut huỷ, và có phần note lại để sau đó có thể kiểm”. Tick nhầm thì **huỷ** ô ấy bằng một **nút huỷ**; lần huỷ **có phần ghi chú** để sau này **kiểm lại được** — tức ô đã huỷ **không biến mất**, nó ở lại cùng ghi chú. Lời không nói ghi chú có bắt buộc không, và không nói ai được bấm huỷ ⇒ mở **U-071**; không nói huỷ rồi có tick lại được đúng ô ấy không — lát chấm công **nhận** lần tick lại, ghi là chỗ suy ra ở `docs/decisions.md` **ADR-072**. | `master_plan/shop-facts.md` §8.7 · `quality/invariants.md` `I-027` |

<a id="u-068"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-068 — Chữ *"thời gian nhập sản phẩm"* ở mục tổng quan là lúc hàng mua về, hay lúc con số được gõ vào máy~~ | “lúc hàng mùa về.” Chuẩn hoá: **lúc hàng mua về**. *Thời gian nhập* của một thứ ở mục tổng quan là lúc **hàng mua về**, không phải lúc con số được gõ vào máy. Lời không nói *lúc* ấy là một **ngày** hay có cả **giờ**: sổ nguyên liệu hôm nay giữ **ngày** của con số (`YC-28`) và không tự thêm giờ. Lúc gõ vào máy vẫn được ghi — nó trả lời *ai nhập, khi nào*, không phải *thời gian nhập* bày cho chủ quán. | `master_plan/shop-facts.md` §8.4 |

**Chủ quán trả lời 2026-09-30 (P2A-03), chủ repo chuyển lời trong hội thoại — bằng cách chọn
trong hai câu hỏi có sẵn phương án, và xác nhận đó là lời chủ quán:**

<a id="u-069"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-069 — Ai đánh dấu công của một người, và một ô *có đi làm* là cho một ngày hay một buổi~~ | “Chủ quán tick hết” · “Một ô cho cả ngày”. **Chủ quán** tự tick ô *có đi làm* cho **từng người**; nhân viên **không** bấm gì — lời này **thay** `C31` (*nhân viên tự bấm*) ở vế người đánh dấu. **Mỗi người mỗi ngày một ô**, không tách sáng, chiều hay buổi. Lời không nói tick nhầm thì gỡ thế nào ⇒ mở **U-070**; không nói chủ quán có tick bù cho ngày đã qua được không, và không nói một ô ngày đổi ra lương thế nào khi `C26` nói *theo buổi và theo tuần* — không tự suy. `C32` · `C35` đứng nguyên. | `master_plan/shop-facts.md` §8.7 · `quality/invariants.md` `I-027` |

**Chủ quán trả lời 2026-09-30 (T-124), chủ repo chuyển lời trong hội thoại:**

<a id="u-067"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-067 — Tiền tạm ứng và tiền thưởng đưa cho người làm lấy từ đâu~~ | “từ két bán hàng”. Tiền tạm ứng và tiền thưởng **lấy từ két bán hàng**, không phải tiền riêng của chủ quán. *Hệ quả, chưa làm:* tiền ấy rời két giữa buổi nên phép đối soát két cuối ngày của `quality/invariants.md` `I-021` thiếu một hạng tử, và `I-028` còn để trống vế nối két — việc ấy là task **T-125** ở `work/backlog.md`. Lời không nói ai là người lấy tiền khỏi két hay lấy lúc nào; không tự đặt. | `master_plan/shop-facts.md` §8.7 |

<a id="u-066"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-066 — Tiền điện, nước, wifi, xăng xe quán trả bằng tiền nào~~ | “từ két bán hàng”. Điện, nước, wifi, xăng xe **trả từ két bán hàng**. Lời `E46` — *chi lặt vặt dùng tiền riêng của chủ quán* — đứng nguyên: câu hỏi chỉ hỏi bốn khoản này, lời đáp không chạm chi lặt vặt. *Hệ quả, chưa làm:* cùng hình với U-067 — khoản chi rời két thì chạm đối soát cuối ngày (`I-021`, `I-029`), task **T-125**. | `master_plan/shop-facts.md` §8.10 |

<a id="u-065"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-065 — Một lần chấm công gồm những mốc nào~~ | “chủ quán tự tick vào ô có đi làm”. Một lần chấm công là **một ô *có đi làm*** — không có mốc lúc tới, lúc về hay bấm theo buổi nào được nêu. Lời đáp trả lời luôn một vế câu hỏi **không** hỏi — *ai* đánh dấu: **chủ quán** — và vế ấy va với `C31` (*nhân viên tự bấm*) ⇒ mở **U-069**, không tự coi lời sau thay lời trước. Một ô là một ngày hay một buổi cũng chưa có lời, nằm trong U-069. | `master_plan/shop-facts.md` §8.7 |

<a id="u-064"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-064 — Đơn huỷ khi bếp đã làm xong, mà không bàn nào chờ đúng thứ ấy~~ | “pos note thông tin bánh làm sai.” **Người đứng quầy ghi chú trên POS** rằng thứ ấy là **bánh làm sai**. Thứ ấy không chuyển cho bàn nào — không có bàn nào chờ nó. Lời không nói cái bánh, quả trứng ấy quán bỏ đi hay để lại bán cho khách sau, cũng không nói ghi chú gồm những gì; không tự suy. *Hệ quả:* lược đồ có chỗ cho ghi chú này và tập đối chiếu *đã làm của đơn huỷ, chưa chuyển* loại thứ đã ghi chú — task **T-127** xong 2026-10-01 (**ADR-077**); ghi chú gồm gì và cách gỡ là lời chủ repo cùng ngày (`shop-facts.md` §5.4). | `master_plan/shop-facts.md` §5.4 |

<a id="u-063"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-063 — Khách nợ có được trả dần từng phần không~~ | “có. pos sẽ ghi lại tổng số nợ và ngày giờ trả nợ với số tiền còn thiếu.” Khách nợ **được trả dần**. POS ghi **tổng số nợ**, và mỗi lần trả ghi **ngày giờ trả** cùng **số tiền còn thiếu** sau lần ấy. Luật *doanh thu tính ngày ghi nợ* và *một lần trả nợ không phải một khoản bán mới* của §6.14 đứng nguyên — lời này không chạm. *Hệ quả, chưa làm:* lược đồ hôm nay (`docs/product/2-db/04-luoc-do-duong-tien.md` §5) chỉ nhận thu **đủ**, **một** lần — task **T-126**. | `master_plan/shop-facts.md` §6.14 |

**Chủ quán trả lời 2026-09-28 (T-118), chủ repo chuyển lời trong hội thoại:**

<a id="u-062"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-062 — Ai được đổi mã QR dán ở một bàn, và quán đổi khi nào~~ | “chủ quán đổi , khi quán bị hack”. **Chỉ chủ quán** bấm đổi mã QR của một bàn — người đứng quầy không đổi. Quán đổi **khi bị hack** — cách đọc: khi mã của bàn đã lộ hoặc bị người ngoài dùng; không có lịch đổi định kỳ nào được nêu, nên không tự đặt. *Mã cũ chết ngay* của `I-023` vẫn là suy ra, lời này không chạm tới. | `master_plan/shop-facts.md` §6 quy tắc 2 |

<a id="u-060"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-060 — Ai cung cấp/cập nhật số người thực tế đang làm ở quán cho tổng quan~~ | “pos”. **POS** (người đứng quầy) cung cấp và cập nhật số người thực tế đang làm ở quán cho hàng 6 của tổng quan. Lời không nói cập nhật bao lâu một lần; không tự đặt nhịp, và vẫn không tự lấy số vai, số trạm hay chấm công thay cho con số POS khai. | `master_plan/shop-facts.md` §8.6 hàng 6 |

**Chủ quán chốt 2026-09-27 (T-099):**

<a id="u-061"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-061 — Khoảng mất mạng trước khi chủ quán bấm tắt~~ | “follow `quality/invariants.md` I-008.” Ba kênh khách tự bấm không được tạo đơn khi quán không nhìn thấy đơn mới, kể cả trước lúc chủ quán dùng 5G bấm tắt. Cơ chế thực hiện thuộc pha sau; không chọn hộ thời gian phát hiện. | `quality/invariants.md` I-008 · `master_plan/shop-facts.md` §6.11 |


**Lời bổ sung của chủ quán, ghi nhận 2026-09-27 (T-098):**

<a id="u-054"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-054 — Hai số tổng nguyên liệu cộng dồn từ mốc nào~~ | “từ ngày mua sản phẩm”. Tổng đã nhập và tổng đã dùng cộng dồn từ ngày mua sản phẩm; lời này làm rõ câu “chủ quán nhập” trước đó. Không tự suy quản lý lô hay quy tắc đặt lại khi mua thêm. | `master_plan/shop-facts.md` §8.4 · §8.6 |

<a id="u-057"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-057 — Hai cửa ghi ngoài quầy lấy tên người từ đâu~~ | “pos khai tên , người giao thực hiện thao tác.” POS khai tên người thao tác; người giao tự bấm đã giao + đã thu tiền. Việc khai tên không chuyển các thao tác ngoài quầy về POS; quyền chủ quán đổi giá/thành phần ở §6.17 giữ nguyên. | `master_plan/shop-facts.md` §8.8 · §6.7 · §6.17 |


**Chủ quán trả lời 2026-09-25 (T-094):**

<a id="u-053"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-053 — Ai dừng ba kênh khi quán mất mạng hẳn~~ | “chủ quán dùng mạng 5g bấm tắt”. Chủ quán dùng 5G bấm tắt ba kênh khách tự bấm. | `master_plan/shop-facts.md` §6.11 |

<a id="u-055"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-055 — Bốn trạm ngoài quầy có ghi mốc đổi người không~~ | “không ghi nôc đổi giờ”. Chuẩn hoá: không ghi mốc đổi giờ ngoài quầy; nguồn số người lúc ấy còn ở U-060 — đóng 2026-09-28 (T-118): POS khai. | `master_plan/shop-facts.md` §8.8 |

<a id="u-056"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-056 — Ai khai mốc đổi người ở quầy~~ | “pos”. POS khai mốc đổi người ở quầy. | `master_plan/shop-facts.md` §8.8 |

<a id="u-059"></a>

| Câu đã đóng | Lời chủ quán | Owner |
|---|---|---|
| ~~U-059 — D42 có phủ nhận combo không~~ | “có combos”. Xác nhận có combo; sửa lời D42 trước đó, không tự thêm món hoặc giá. | `master_plan/shop-facts.md` §8.9 |


**Ngày 2026-09-16, chủ quán trả lời BỐN câu trong một lượt — `U-042` · `U-043` · `U-051` · `U-052`**
(T-078) — cả bốn câu đang mở lúc ấy, đóng trong cùng một lượt. Hai lời trong đó **để lộ hai câu
mới** — `U-053` · `U-054`, trạng thái hiện tại xem từng mã; hai lời còn lại (`U-042`, `U-052`) đóng hẳn,
không để hở chỗ nào.

| Câu hỏi cũ | Lời giải (chủ quán, 2026-09-16) | Ghi ở |
|---|---|---|
| ~~U-042 — bốn bàn quán vừa mua thêm (11 → 15) được ĐÁNH SỐ thế nào: nối tiếp 12–15, hay theo cách khác~~ | **Nối tiếp 12–15** — nguyên văn: *"trả lời nối tiếp 12–15"*. ⇒ mười lăm bàn mang tên **1…15**; bốn bàn mới là **12 · 13 · 14 · 15**, không khu riêng, không cách gọi khác. Câu này đóng **vế cuối** của `U-042` — vế *chỗ ngồi* đã đóng 2026-09-08 (*"thêm 4 bàn mới mỗi bàn 4 chỗ"*) — nên `U-042` hết là câu hỏi sau **mười ngày** và hai lượt. ⇒ `docs/decisions.md` **ADR-027** (*chỉ ghép sang bàn **trống***) nay gọi tên được **từng** bàn trong cả mười lăm, và `work/backlog_done/backlog_AD.md` **ADM-03** (danh sách bàn) hết chỗ hở. Không lời nào nói bàn có **tên** ngoài số, cũng không lời nào nói thứ tự ấy gắn với chỗ ngồi trong quán — đừng đọc thêm. | `shop-facts.md` **§1** · §6.25 · §7.1 · `work/backlog_done/backlog_AD.md` **ADM-03** |
| ~~U-043 — mất tín hiệu BAO LÂU thì web NGỪNG nhận đơn~~ | **Không có con số cửa sổ nào: máy BÁO, POS QUYẾT, và đã dừng thì mở lại bằng NÚT** — nguyên văn: *"hiên thông báo để pos quyết định nếu dừng cần có nut mở lại"*. ⇒ câu hỏi đóng bằng cách **bỏ chính giả định của nó**, đúng hình dạng bảy câu ngày 2026-09-02 và `U-044`: không luật cứng, người quyết theo tình hình. **Ba điều lời này chốt:** (1) thấy dấu hiệu mất kết nối thì máy **hiện một thông báo** ở quầy, không tự kết luận thay người; (2) **POS** là người quyết ba kênh khách tự bấm có dừng hay không; (3) đã dừng thì **mở lại là một nút người bấm**, **không** tự mở lại khi tín hiệu về. ⚠️ Lời này **lật hai câu đã viết trước khi có nó**: luật 1 của `05-realtime-va-du-phong.md` §3 (*phán quyết đứng ở phía hệ thống, không phía quán*) và câu *"có mạng lại thì ba kênh kia mở lại ngay"* ở phần **Verification** của `I-008` — cả hai sửa theo lời chủ quán trong cùng thay đổi này (`docs/decisions.md` **ADR-047**). ⚠️ Lời này **KHÔNG** nói ca quán **mất mạng hẳn** — lúc POS không nhìn thấy thông báo và không bấm được gì, đúng ca `I-008` sinh ra để chặn ⇒ mở **`U-053`**. | `shop-facts.md` **§6.11** · `quality/invariants.md` **I-008** · `docs/product/1-system-design/05-realtime-va-du-phong.md` §3 · §4 · `docs/decisions.md` **ADR-047** |
| ~~U-051 — máy không kết luận *thiếu* nữa, vậy mục tổng quan bày GÌ ở vế nguyên liệu~~ | **Bày THỜI GIAN NHẬP và TỔNG ĐÃ DÙNG; số thiếu thì MÁY TRỪ — thiếu = tổng đã nhập − tổng đã dùng** — nguyên văn: *"thời gian nhâp sản phẩm và tổng đã sử dụng lấy thiếu bằng tổng đã nhập trừ đi sử dụng"*. ⇒ trong ba đường câu hỏi đưa ra, chủ quán chọn **đường thứ tư**: không phải cặp *mua vào · đã dùng* của từng thứ, không phải *không bày gì* — mà **máy cộng dồn hộ rồi bày hiệu số**, kèm **thời gian nhập** (thứ chưa mục nào của §8.4 từng nói tới). **Không lật §8.4 và không lật `U-045`:** bảng *máy làm* của §8.4 vốn đã cho máy *"nhận con số người nhập, giữ lại, **cộng lại**, hiện ra"*, và máy vẫn **không** có ngưỡng, **không** tự kết luận *sắp hết*, **không** nhắc. *Chữ **thiếu** trong lời chủ quán ở đây là **tên của hiệu số**, không phải một phán quyết — cách đọc của phiên viết, không phải lời chủ quán (**F-004**).* ⚠️ Lời này **KHÔNG** nói hai con số *tổng* cộng dồn **từ mốc nào** ⇒ mở **`U-054`**; và cũng không nói bày **cả mười bốn thứ** của danh mục hay chỉ thứ có động — chỗ ấy là hình dạng màn, **pha 4**. | `shop-facts.md` **§8.4** · §8.6 (hàng 7) · §7.1 |
| ~~U-052 — khi POS chỉ định CHÍNH NGƯỜI ĐỨNG QUẦY đi giao thì trạm `quay` do ai gánh~~ | **Người đứng quầy KHÔNG BAO GIỜ là người đi giao** — nguyên văn: *"người đứng quầy khônng đi giao"*. ⇒ chủ quán chọn đúng **đường thứ nhất** trong ba đường câu hỏi đưa ra: chữ *"bất cứ ai"* của `U-049` (2026-09-08) **hẹp lại còn BA vai** — `trang_banh` · `gap_banh` · `canh`+`don_ban`. Trạm `quay` vì thế **không bao giờ** là trạm bị bỏ trống vì đi giao, nên lời *"pos gánh"* của `U-050` (2026-09-15) luôn có người để gánh: ca duy nhất §3 chưa khép nay khép, và câu **C36** (*ai đang trực trạm nào*) hết phải chờ nó để xếp ca. ⚠️ Lời này **không** đụng tới chủ quán: §3 vẫn để chủ quán *thỉnh thoảng đứng quầy*, và không lời nào nói chủ quán có đi giao hay không — đừng đọc thành luật (**F-004**). | `shop-facts.md` **§3** · §8.6 · §7.1 · `work/backlog_done/admin-questions.md` **C23** |


**Ngày 2026-09-08, chủ quán đóng `U-044` — mở và đóng trong cùng ngày** (ghi vào owner 2026-09-15,
T-073). Lời đáp cùng hình dạng với bảy câu ngày 2026-09-02 và với `U-049`: **không có luật cứng,
POS quyết theo tình hình thực tế**.

| Câu hỏi cũ | Lời giải (chủ quán, 2026-09-08) | Ghi ở |
|---|---|---|
| ~~U-044 — hoàn tiền cho một khoản khách đã CHUYỂN KHOẢN thì quán trả lại bằng gì: tiền mặt lấy trong két, hay chuyển khoản lại~~ | **Tuỳ ca — POS quyết** — nguyên văn: *"tuỳ vào tình hình thực tế, pos quyết định."* ⇒ **cả hai đường đều có**: tiền mặt lấy trong két, hoặc chuyển khoản lại; không đường nào là mặc định, không đường nào bị cấm — cùng hình dạng quyền hoàn tiền §6.4 (2026-08-30). ⇒ Đúng như câu hỏi đã viết sẵn: hoàn **tiền mặt** cho khoản **chuyển khoản** là một đường tiền rời két giữa buổi, nên `I-021` **viết lại** — thêm hai hạng tử cho ca hoàn **chéo** phương thức, *doanh thu tiền mặt* giữ nguyên nghĩa (**ADR-046**). *Vết hoàn tiền phải ghi thêm **phương thức trả lại** là **suy ra** từ §6.10, không phải lời chủ quán* (**F-004**). ⚠️ Lời này **không** nói một lần hoàn **chuyển khoản** (tiền **ra**) được đối chiếu với nguồn nào — §6.10 hôm nay chỉ có tin nhắn báo có (tiền **vào**); ghi ở **ADR-046** *Chỗ không chốt*, chưa chặn bước nào của pha 1. | `shop-facts.md` **§6.4** · §8.5 · §7.1 · `quality/invariants.md` **I-021** |

**Ngày 2026-09-15, chủ quán đóng `U-045`** (T-074) — câu mở 2026-09-08 từ chính lời đáp `U-041`.
Chủ quán chọn đúng **một** trong hai đường câu hỏi đưa ra, bằng chính chữ của câu hỏi:

| Câu hỏi cũ | Lời giải (chủ quán, 2026-09-15) | Ghi ở |
|---|---|---|
| ~~U-045 — máy biết một nguyên liệu đang THIẾU bằng cách nào: một NGƯỠNG người tự nhập cho từng thứ, hay chủ quán tự đọc hai con số rồi tự kết luận~~ | **Chủ quán tự đọc, tự kết luận — không có ngưỡng** — nguyên văn: *"chủ quán tự đọc rôi đưa ra kết luận"*. ⇒ Máy **không** giữ ngưỡng nhắc sắp hết cho thứ nào, **không** tự bày chữ *thiếu* hay *sắp hết*, **không** nhắc; danh mục §8.4 **không** mọc cột *ngưỡng*. Hai con số người đọc là cặp **mua vào · đã dùng** mà `U-034` đã chốt 2026-09-06. **§8.4 đứng nguyên ở mức sổ ghi tay điện tử** — lời này đi đúng đường *không* lật ngược nó, nên cửa `B22` (giá vốn, định lượng) vẫn chưa ai mở. Cùng lối nghĩ với *"máy không gom, người gom"* (§5.4): máy giữ con số, người quyết. ⚠️ Lời này **KHÔNG** nói người đọc hai con số ấy **ở đâu** — trên mục tổng quan, hay trong mục nhập hàng ngày — ⇒ mở **`U-051`**. ⚠️ Chỗ hở **đơn vị tính** của danh mục §8.4 **không** đóng theo: nó chỉ từng nằm chung trong `U-045`, nay đứng một mình ở câu `B12` (`work/backlog_done/admin-questions.md`). | `shop-facts.md` **§8.4** · §8.6 (hàng 7) · §7.1 |

**Ngày 2026-09-08, chủ quán đóng `U-041` — câu cuối cùng còn sống từ lượt 2026-09-04.** Nguyên
văn: *"về nguyên liệu hãy tham khảo «Danh mục nguyên liệu» tại `master_plan/shop-facts.md`"*.

**Cùng ngày, lượt sau nữa, chủ quán đóng cả `U-046` lẫn `U-047` trong một lượt** (T-069) — hai câu
mở ra từ chính danh sách menu, và cả hai đáp án đều là **luật**, không phải một con số lẻ:

| Câu hỏi cũ | Lời giải (chủ quán, 2026-09-08) | Ghi ở |
|---|---|---|
| ~~U-047 — *"bao nhiêu cái thì tuỳ"* / *"gọi bao nhiêu cũng được"* là số lượng món bán rời, hay số bánh · số giò trong một suất cũng đổi được~~ | **Số lượng món BÁN RỜI; số thành phần trong một suất là HẰNG SỐ** — nguyên văn: *"đó là SỐ LƯỢNG khách gọi món bán rời. số bánh / số giò TRONG MỘT SUẤT là không đổi."* ⇒ suất giò 4 bánh · suất trứng 4 bánh · combo 3 bánh đứng nguyên; §4.5 · §4.6 · §4.8 không đổi một chữ. **Giò thành một dòng menu bán rời** — thứ §4.3 chưa từng có. ⚠️ Giá 9.000 của dòng ấy là **hệ quả tính từ luật 1 §4.6**, chủ quán chưa đọc thành lời ⇒ **S-9** (`shop-facts.md` §7.2), cùng hình dạng `S-1` | `shop-facts.md` §4.3 · §4.5 · §4.9 |
| ~~U-046 — *"canh bánh cuốn"* là món trả tiền hay bát canh kèm sẵn~~ | **Kèm sẵn, KHÔNG tính tiền — nhưng vẫn phải là một dòng menu khách chọn SỐ LƯỢNG** — nguyên văn: *"canh bánh cuốn bưng kèm sẵn không tính tiền nhưng cần có trong menu để khách chọn vì đôi khi 1 suất đầy đủ khách muốn có 2 bát canh, 1 bát cho con và 1 bát cho mẹ."* ⇒ dòng menu **0đ có số lượng** — thứ chưa bảng nào trong repo có chỗ chứa — và việc trạm `canh` **hết suy ra được từ số suất** (§5.3). **Lời này KHÔNG nói kèm sẵn mấy bát, cũng không nói con số khách chọn là tổng hay phần thêm ⇒ mở `U-048` — đóng cùng ngày, lượt sau (bảng ngay dưới): chữ *kèm sẵn* chỉ còn nghĩa *không tính tiền*.** | `shop-facts.md` §4.2 · §4.3 · §4.5 · §5.3 |

**Đây là lần thứ tư trong năm ngày một câu trả lời đầy đủ để lộ một câu hỏi mới** (`U-032`→`U-037`,
`U-040`→`U-042`, `U-041`→`U-045`, nay `U-046`→`U-048`) — phép đếm của người viết, không phải một
quy luật (**F-003**).

**Cùng ngày 2026-09-08, lượt sau nữa, chủ quán đóng `U-048` bằng một câu** (T-072) — câu mở ra từ
chính lời đáp `U-046`, đóng trong ngày, và lần này lời đáp **không** mở câu nào mới:

| Câu hỏi cũ | Lời giải (chủ quán, 2026-09-08) | Ghi ở |
|---|---|---|
| ~~U-048 — mỗi suất bếp bưng kèm sẵn mấy bát canh, và con số khách chọn trên dòng *canh bánh cuốn* là TỔNG số bát hay số bát THÊM~~ | **KHÔNG suất nào bưng kèm canh; bếp bưng đúng số bát khách chọn** — nguyên văn: *"mỗi suất bếp sẽ không bưng kèm theo canh. bếp bưng canh như nào dựa vào lựa chọn thực tế của khách."* ⇒ phần kèm sẵn là **0 bát**, nên con số ở dòng *canh bánh cuốn* là **TỔNG số bát** — hai cách đọc của câu hỏi trùng nhau khi phần nền bằng 0. Khách gọi 1 suất đầy đủ + *canh ×2* ⇒ **2** bát; không chọn canh ⇒ **0** bát, và đơn ấy không có việc *canh* nào xuống bếp (việc **nước chấm** cấp đơn thì vẫn có). Lời này **phủ một cách đọc** của lời `U-046` ngay trên: chữ *"bưng kèm sẵn"* ở đó chỉ còn nghĩa **không tính tiền** — ô 0đ đứng nguyên, vế *tự động bưng* bị bỏ. Bốn hàng suất của §4.5 không mọc thêm thành phần nào | `shop-facts.md` §4.2 · §4.5 · §4.9 · §5.3 · §7.1 |

**Cùng ngày, lượt trước đó, chủ quán bổ sung nốt hai đường còn lại** (T-068): *"đối với nguyên liệu và
con người đã có. đối với menu: tôi muốn có …"* rồi đọc ra cả danh sách món. Câu `U-041` **vẫn
đóng** — lượt này không mở lại nó, mà làm vế thứ bảy của `master_plan/shop-facts.md` §8.6 rộng ra:
thêm đường **món trên menu**, tập món ở **§4.9** (mới). Chỗ đọc trật tự câu trả lời thành *"mục
tổng quan bày cả ba"* là **suy ra**, ghi ở §7.2 thành **S-8**, không phải lời chốt
(`work/findings.md` **F-004**). Hai chỗ danh sách ấy vượt ra ngoài §4 hôm nay thành **U-046** ·
**U-047** ở mục *Đang mở*.

**Cùng ngày, lượt thứ ba, vế *người* mới có chỗ để trỏ vào** (T-076). Lượt trước chủ quán chỉ nói
*"con người đã có"* — nhận là có, nhưng **không** nói đường ấy đọc vào đâu, nên §8.6 để trống đúng
chỗ ấy. Lượt này chủ repo chỉ thẳng: tập của vế *người* là **bảng phân vai `master_plan/shop-facts.md`
§3** — **năm trạm việc** gộp thành **bốn vai** (chủ quán chốt 2026-08-30), cộng **chủ quán** là vai
riêng ngoài năm trạm. `U-041` **vẫn đóng**; lượt này không mở lại nó, chỉ hoàn tất đường thứ hai
trong ba. Hai điều lượt này làm rõ và **không** phải lời chủ quán (**F-004**): số **6** của bảng
§8.6 (*bao nhiêu người đang làm*) và số **7** (*đang thiếu người hay không*) là **hai** con số khác
nhau, đừng gộp; và chữ *thiếu người* **không đồng đều giữa năm trạm**, vì §3 cho `canh` + `don_ban`
chung một đôi tay còn ba trạm kia thì riêng. Chỗ lượt này để hở thành **U-049** — mở và **đóng
trong cùng ngày**, ở lượt sau (T-071, ngay dưới).

| Câu hỏi cũ | Lời giải (chủ quán, 2026-09-08) | Ghi ở |
|---|---|---|
| ~~U-041 — mục tổng quan bày *"còn thiếu gì không"*: thiếu NGUYÊN LIỆU, thiếu NGƯỜI, hay thiếu MÓN trên menu~~ | **CẢ BA đường, chốt qua ba lượt cùng ngày 2026-09-08** — không phải một. **(1) Nguyên liệu**, tập là **Danh mục nguyên liệu** §8.4 (mở 2026-09-06, mười bốn tên, **còn bổ sung dần**). **(2) Người** — *"nguyên liệu và con người đã có"*, tập là **bảng phân vai §3** (chủ repo chỉ chỗ ở lượt thứ ba): năm trạm việc gộp thành **bốn vai**, cộng chủ quán đứng ngoài. **(3) Món trên menu**, tập là **§4.9**. Cả ba đều **lớn lên theo tập của mình**, không đường nào có danh sách thứ hai ở §8.6 (**F-001**). **Ba chỗ lời chốt KHÔNG nói máy biết chữ *thiếu* từ đâu:** nguyên liệu ⇒ `U-045` (**đóng 2026-09-15**: không có ngưỡng, chủ quán tự đọc hai con số rồi tự kết luận; chỗ còn hở là mục tổng quan **bày gì** ⇒ `U-051`); người ⇒ câu **C36** (*ai đang trực trạm nào*) — `U-049` (người **đi giao** là ai) đóng cùng ngày: một trong bốn vai, POS chỉ định; `U-050` (**trạm bị bỏ trống** lúc người ấy đi) đóng **2026-09-15**: POS gánh, và khoảng trống ấy **không** là thiếu người; món ⇒ chưa mở câu nào. | `shop-facts.md` §8.6 (hàng 7) · §8.4 · §3 · §4.9 |

**Cùng ngày 2026-09-08, lượt kế tiếp, chủ quán đóng `U-049` bằng một câu** (T-071) — câu mở buổi
sáng, đóng buổi chiều cùng ngày:

| Câu hỏi cũ | Lời giải (chủ quán, 2026-09-08) | Ghi ở |
|---|---|---|
| ~~U-049 — người ĐI GIAO là một trong bốn vai của §3 rời quán đi giao, hay là NGƯỜI THỨ NĂM~~ | **Một trong BỐN VAI, và POS chỉ định ai đi từng lần** — nguyên văn: *"1 trong bốn vai trên có thể là bất cứ ai pos sẽ chỉ định."* ⇒ **không** có người thứ năm: con số người của quán là **bốn vai + chủ quán ngoài năm trạm**, *đi giao* không thành trạm thứ sáu và không thêm dòng nào vào bảng ca / bảng lương. Ai đi thì **không có luật cứng** — đúng hình dạng *POS quyết từng ca* đã gặp ở §5.4 · §6.24, nên theo §6.10 việc chỉ định phải **để lại vết**. ⚠️ Lời này **KHÔNG** nói lúc người ấy rời quán thì **trạm của họ ai gánh** — mà §3 đã chốt ba trạm kia là *trạm riêng, không kiêm* ⇒ mở **`U-050`**. Vế §6.7 không đổi một chữ. | `shop-facts.md` **§3** · §6.7 · §8.6 · §7.1 |

Câu này khép nốt **số 6** của `shop-facts.md` §8.6 (*bao nhiêu người đang làm*) — thứ `U-049` tự
khai là đang chặn — nhưng **số 7** (*đang thiếu người hay không*) thì không: nó chuyển từ `U-049`
sang `U-050`. Một lời chốt đóng được một trong hai vế nó chặn vẫn để lại vế kia, đúng hình dạng
`U-034` (2026-09-04) và `U-042` (2026-09-08).

**Ngày 2026-09-15, chủ quán đóng `U-050` bằng một câu, cả hai vế** (T-075) — mở 2026-09-08:

| Câu hỏi cũ | Lời giải (chủ quán, 2026-09-15) | Ghi ở |
|---|---|---|
| ~~U-050 — lúc một trong bốn vai rời quán ĐI GIAO, trạm của người ấy DO AI GÁNH, và khoảng trống ấy có phải là "thiếu người" của mục tổng quan không~~ | **POS gánh, và KHÔNG là thiếu người** — nguyên văn: *"pos gánh, không thiếu người vì đi ship luc quán vắng."* **(1) Ai gánh:** **người đứng quầy** (trạm `quay`) làm thay việc của trạm bị bỏ trống tới lúc người đi giao về ⇒ chữ *"trạm riêng, không kiêm"* của §3 nay có **một ngoại lệ có tên**: trong lúc có người đi giao, `quay` kiêm trạm của người ấy. Quán **không** dừng trạm nào, và chủ quán **không** phải đứng vào. **(2) Thiếu người:** khoảng trống do đi giao **không** tính vào số **7** của §8.6 — vì quán **chỉ cho đi giao lúc vắng**. Cách đọc lúc 2026-09-15 chỉ coi “lúc quán vắng” là lý do. **Bổ sung 2026-09-27 (U-060):** chủ quán chốt chỉ đi giao lúc vắng, một người đi, người còn lại đủ phục vụ; chưa có ngưỡng máy tự đo đông/vắng hoặc luật tự chặn chuyến giao. ⚠️ Lời *"pos gánh"* **va** lời chốt `U-049` — người đi giao là *"bất cứ ai"* trong bốn vai, kể cả người đứng quầy ⇒ mở **`U-052`**. | `shop-facts.md` **§3** · §8.6 (hàng 7) · §7.1 |

Số **7** của §8.6 hết đứng trên `U-050`; nó còn đứng trên đúng **một** câu — **C36** (*ai đang trực
trạm nào*, `work/backlog_done/admin-questions.md`), vì máy vẫn chưa có dữ liệu nào để so người có mặt với người
cần. `U-052` **không** chặn số 7: lời chốt `U-050` đã nói khoảng trống do đi giao không là thiếu
người, bất kể ai đi.

**Đây là lần thứ ba trong bốn ngày một câu trả lời đầy đủ để lộ một câu hỏi mới** — `U-032` → `U-037`
(2026-09-04), `U-040` → `U-042` (2026-09-06), nay `U-041` → `U-045`. Ba lần cùng một hình: lời chốt
trả lời đúng câu **đã hỏi**, và câu chưa ai hỏi nằm ngay sau nó. Đếm ba lần này là phép đếm của
người viết (**F-003**), không phải một quy luật.

**Ngày 2026-09-06, chủ quán trả lời cả BẢY câu còn mở trong một lượt, và mục *Đang mở* lúc ấy chỉ
còn lại `U-041` cũ cộng `U-042` mới mở ra từ chính lượt này** (`U-041` đã đóng 2026-09-08, xem
đoạn mở đầu mục này). Bảy câu đóng chạm năm chỗ khác nhau của
nghiệp vụ: một ca huỷ đơn ở bếp, một mục nhập nguyên liệu, một luật doanh thu mới, một câu hỏi
"ai chấm lại", một cách đếm tiền, một luật hàng chờ, và một dữ kiện quán (số bàn) vừa đổi ngay
trong câu trả lời.

| Câu hỏi cũ | Lời giải (chủ quán, 2026-09-06) | Ghi ở |
|---|---|---|
| ~~U-033 — đơn HUỶ sau khi bếp đã làm xong phần của nó: chỗ bánh ấy đi đâu~~ | **Tính cho một bàn khác đang chờ đúng thứ đó; POS chọn bàn nhận và cập nhật** — nguyên văn: *"tính vào bàn khác, pos sẽ cập nhật bánh này đem ra cho bàn nào."* Nhu cầu của bàn nhận giảm đúng phần vừa nhận; phần đã huỷ không còn tính vào nhu cầu của bàn cũ. | `shop-facts.md` §5.4 |
| ~~U-034 — mục tổng hàng ngày ghi con số gì cho từng thứ~~ | **HAI con số: đồ MUA VÀO trong ngày, và đồ ĐÃ DÙNG trong ngày** — để chủ quán tự biết thừa/thiếu; nguyên văn: *"đồ mua trong ngày và đồ dùng trong ngày để tôi biết còn thừa thiếu bao nhiêu."* "Đã dùng" là số chủ quán tự ước lượng và nhập tay, không phải số máy suy ra — không lật ngược mức sổ tay của §8.4. Danh mục cụ thể (thứ nào, đơn vị gì) **vẫn chưa chốt**. | `shop-facts.md` §8.4 |
| ~~U-036 — trả trước hôm nay cho đơn giao ngày khác, doanh thu tính ngày nào~~ | **Ngày GIAO hàng**, không phải ngày nhận tiền; và quán chỉ nhận đặt trước **tối đa MỘT ngày** — nguyên văn: *"quán nhận đơn trước 1 ngày, doanh thu tính vào ngày đem hàng cho khách."* Chiều ngược và đối xứng với luật nợ (§6.14). ⇒ Công thức đối soát §6.4 cần thêm một dòng cho khoản đã vào két nhưng chưa vào doanh thu. | `shop-facts.md` §6.26 · `docs/decisions.md` **ADR-040** · `docs/product/1-system-design/02-thoi-gian-ngay-ban.md` §2 |
| ~~U-037 — sau khi nhập bù xong, ai chấm lại ngày mất điện, lúc nào~~ | **POS hoặc chủ quán, vào CUỐI BUỔI BÁN HÀNG** — nguyên văn: *"pos hoặc chủ quán cuối buổi bán hàng."* Cùng người, cùng nhịp đã làm việc đối soát hằng ngày ở §6.10 — không phải vai trò mới. | `shop-facts.md` §6.27 · `quality/invariants.md` **I-014** |
| ~~U-038 — tiền đầu két nhập MỘT tổng hay bảng theo mệnh giá~~ | **CẢ HAI** — bảng theo từng mệnh giá VÀ tổng cộng — nguyên văn: *"tổng của từng mệnh giá và tổng của tất cả các mệnh giá cộng lại với nhau."* Phép trừ của I-021 dùng tổng cộng; bảng mệnh giá chỉ là cách đếm/kiểm. | `shop-facts.md` §8.5 |
| ~~U-039 — quán có muốn MÁY giữ hàng chờ bàn không, ai nhớ ai tới trước~~ | **KHÔNG — POS tự điều phối khách chờ khi cần** — nguyên văn: *"không. pos sẽ điều phối khách nếu cần."* Khách chưa có bàn không phải một khái niệm dữ liệu; §6.24 vẫn chỉ áp cho khách đã ngồi. | `shop-facts.md` §6.25 |
| ~~U-040 — mỗi bàn mấy chỗ ngồi, đã đánh số sẵn chưa~~ | **4 chỗ/bàn (11 bàn ban đầu), đã đánh số** — nguyên văn: *"11 bàn mỗi bàn 4 chỗ, đã đánh số."* **Cùng câu, chủ quán báo một dữ kiện vừa đổi:** *"hôm nay tôi mua thêm bàn, hãy để 15 bàn"* ⇒ Số bàn **11 → 15**. *Chỗ ngồi/đánh số của 4 bàn mới **chưa** trả lời ⇒ mở **U-042**.* | `shop-facts.md` §1 · §6.25 |

**Đừng đọc bảy dòng trên như bảy chỗ độc lập:** `U-040` tự mở ra `U-042` ngay trong lời đáp của nó
(bảng trên, dòng cuối) — đúng hình dạng mà `U-032` từng mở ra `U-037` ngày 2026-09-04. Một câu trả
lời đầy đủ cho câu hỏi cũ vẫn có thể để lộ một câu hỏi mới; đóng câu cũ không có nghĩa hết việc.

**Ngày 2026-09-04, chủ quán trả lời HAI câu trong một lượt** (T-054). Hai câu ở hai đầu khác nhau
của cùng một buổi mất điện — một câu về **đơn nào được vào**, một câu về **tiền rơi vào ngày nào** —
và cả hai đều chốt theo hướng *đừng để máy giữ cái mà quán không nhìn thấy*.

| Câu hỏi cũ | Lời giải (chủ quán, 2026-09-04) | Ghi ở |
|---|---|---|
| ~~U-032 — lượt bán ghi trên sổ giấy hôm mất điện, hôm sau mới nhập, tính doanh thu ngày nào~~ | **Ngày quán BÁN**, không phải ngày gõ vào máy — nguyên văn: *"bán"*. Cùng chiều luật nợ (§6.14): tiền về lúc nào không đổi được ngày bán. ⇒ Doanh thu một ngày **đã đối soát** có đổi về sau, **đúng một ca**, nên ngày còn `N > 0` là ngày **chưa đối soát xong** (**ADR-037**). *Vế **ai chấm lại con số ấy** không được chạm tới ⇒ **U-037**.* | `shop-facts.md` §6.11 · `quality/invariants.md` **I-014** (bảng ba dòng) · `docs/decisions.md` **ADR-037** · `docs/product/1-system-design/02-thoi-gian-ngay-ban.md` §2 |
| ~~U-035 — quán mất mạng mà hệ thống vẫn sống: khách web vẫn đặt được, quán không thấy~~ | **Web NGỪNG nhận đơn**, trên web có **một dòng thông báo**; khách đặt qua **hotline**, quán **ghi giấy trực tiếp với POS** — nguyên văn: *"không cho đặt qua web cho đặt qua hotline và ghi giấy trực tiếp với pos, trên web có dòng thông báo"*. ⇒ **Điều kiện thứ ba** để một đơn được tạo, và là điều kiện duy nhất **không ai bấm được**. *Câu chữ của dòng thông báo **chưa** chốt — đừng tự viết.* | `shop-facts.md` §6.11 · `quality/invariants.md` **I-008** · `docs/product/1-system-design/01-ranh-gioi-he-thong.md` §3 (**PT-1**) · `06-ngoai-le.md` §6.1 dòng 11–12 |

**Cùng ngày 2026-09-04, chủ quán đóng thêm một câu — `U-031`** (T-055), và nó lại ra đúng chỗ đứng
mà những lượt trước đã ra: **POS**. Lời chủ quán chỉ có một từ, và một từ ấy đủ vì nó trả lời đúng
câu đang hỏi — *ai bấm*; vế *lúc nào* thì nó không chạm tới, nên vế ấy **không** được đọc kèm như
thể đã chốt.

| Câu hỏi cũ | Lời giải (chủ quán, 2026-09-04) | Ghi ở |
|---|---|---|
| ~~U-031 — với một đơn giao tận nơi, ai bấm mốc *"đã ra bàn"* của từng việc trạm~~ | **POS** — nguyên văn: *"pos"*. **Không** có ngoại lệ cho đơn giao: *người đứng quầy* bấm mốc thứ ba y như đã bấm hai mốc kia (U-021), còn *người đi giao* vẫn chỉ giữ hai nút *đã giao* + *đã thu tiền* (§6.7). ⇒ §5.5 chạy được cho đơn giao, và không ai phải bấm khống một mốc cho suất đang ở nhà khách. *Vế **lúc nào** POS bấm thì lời ấy **không** nói ⇒ chỗ **suy ra** **S-6**, `shop-facts.md` §7.2 — đừng đọc nó thành lời chủ quán.* | `shop-facts.md` §5.4 · §7.1 · **S-6** ở §7.2 · `05-vong-doi.md` §5.2 và §5.4 · `03-lat-cat.md` §3.4.8 |

**Ngày 2026-09-01, chủ quán trả lời ba câu BA-07 vừa mở, và cả ba ra cùng MỘT chỗ đứng: POS**
(T-039). Đây là lần thứ tư cùng một câu trả lời lặp lại — duyệt đơn (§6.2), huỷ đơn (§6.13), hoàn
tiền (§6.4), ghép bàn (§6.16), thu tiền, ghi nợ (§6.14) và nay cả hai mốc của bảng bếp đều đi qua
đúng **một** cái máy ở quầy.

| Câu hỏi cũ | Lời giải (chủ quán, 2026-09-01) | Ghi ở |
|---|---|---|
| ~~U-021 — ai nói cho máy biết một mẻ đã bưng ra bàn~~ | **POS** — người đứng quầy bấm, đúng chỗ đứng đã bấm *"đã làm xong"*; ba trạm bếp vẫn không bấm gì (U-009 nguyên vẹn) | `shop-facts.md` §5.4 · §5.4 trên đây |
| ~~U-023 — ai bấm cho đơn giao tận nơi sang *đang giao*, lúc nào~~ | **POS**, lúc đơn **rời quán**; mốc **ra** vẫn do *người đi giao* bấm cùng lúc với *đã thu tiền* | `shop-facts.md` §6.7 · §5.2 trên đây |
| ~~U-024 — bấm nhầm *đã làm xong* một mẻ thì có đường lùi không~~ | **Có đường lùi**, và **không có mốc thời gian cứng** — *"tuỳ theo thực tế để POS quyết định"* | `shop-facts.md` §5.4 · §5.4 và §5.6 trên đây |

**Ngày 2026-09-02, chủ quán trả lời bốn câu một lúc, và cả bốn ra cùng MỘT câu trả lời: POS quyết
theo tình hình thực tế** (T-042). Đây là lần thứ năm cùng một hình dạng lặp lại — sau hoàn tiền
(§4.8) và đường lùi một mẻ (§5.4). ⇒ **Đó là một luật về cách quán vận hành, không phải bốn chỗ
tài liệu còn thiếu:** chủ quán cố ý **không** dựng hàng rào cho máy ở những chỗ này, và sản phẩm
không được tự dựng hộ.

| Câu hỏi cũ | Lời giải (chủ quán, 2026-09-02) | Ghi ở |
|---|---|---|
| ~~U-022 — sửa một đơn được phép tới trạng thái nào~~ | **Bất kỳ trạng thái nào**, POS quyết theo tình hình thực tế — kể cả đơn đã `Hoàn thành`. *Vế **huỷ** không được chạm tới ⇒ **U-027**; vế **giá của dòng vừa sửa** ⇒ **U-026**.* | `shop-facts.md` §6.19 · §5.2, §5.6 và §6 dòng 13 trên đây |
| ~~U-025 — ai giữ sổ giấy, ghi gì, nhập lại lúc nào~~ | **POS hoặc chủ quán** giữ và nhập; **nhập ngay khi có thể**, không có mốc giờ cứng; có điện lại giữa buổi thì làm tiếp trên hệ thống, ghi tay cập nhật sau | `shop-facts.md` §6.11 · §6 dòng 11–12 trên đây |
| ~~GĐ-02 — món hết sau khi khách đã chọn~~ | **POS bàn với khách**, quyết tại lúc thoả thuận xong — không tự thay thế, không tự huỷ. Đóng **câu 3** bảng mười câu hỏi | `shop-facts.md` §6.20 · §6 dòng 5 và §6.3 trên đây |
| ~~GĐ-03 — khách nói đã chuyển khoản mà chưa thấy báo có~~ | **POS bàn với khách**, quyết ngay lúc đó; hai đường ra đã có sẵn — ghi **nợ** (§4.7) hoặc **chờ tin nhắn** (§4.6) | `shop-facts.md` §6.21 · §6 dòng 9 trên đây |
| ~~U-027 — đơn đã `Hoàn thành` thì có huỷ được không~~ | **Huỷ được**, POS quyết trong thực tế — *"có thể huỷ được, để POS quyết định trong thực tế"*. Bảng §5.2 có thêm dòng `Hoàn thành → Huỷ`; §5.6 mất ca thứ hai | `shop-facts.md` §6.19 · §5.2, §5.6 và §6 dòng 13 trên đây |
| ~~U-030 — mảng quản trị nào phải có ở bản chạy đầu tiên~~ | **Không mảng nào** — *"bán hàng xong chạy được thì để chạy trước"*. Là quyết định về **thứ tự**, không phải loại bỏ: ranh giới §1.6 vẫn mở | §7.6 trên đây · `shop-facts.md` §7.1 (ngày chốt) |
| ~~U-026 — một dòng vừa sửa thì tính giá lúc nào~~ | **Giá đang hiệu lực LÚC SỬA** — sửa một dòng là **đặt lại mốc khoá giá** của chính dòng ấy. Ngoại lệ có chủ ý của §4.4: một lần đổi giá vẫn không tự với ngược vào dòng cũ | `shop-facts.md` §6.19 · §4.4, §5.2 và §6 dòng 13 trên đây |

Ngày **2026-08-31** chủ quán trả lời một loạt sáu câu (T-028). Một câu thứ bảy — U-006 — chỉ được
trả lời **một nửa**, nên nó ở lại mục *Đang mở* với phạm vi hẹp hơn.

| Câu hỏi cũ | Lời giải (chủ quán, 2026-08-31) | Ghi ở |
|---|---|---|
| ~~U-005 — đơn trả trước trả bằng gì, ai xác nhận, lúc nào~~ | **Tiền mặt hoặc VietQR** — không có phương thức thứ ba; **POS xác nhận vào lúc nhận tiền**, không phải lúc khách bấm chọn trả trước | `shop-facts.md` §6.3 |
| ~~U-007 — khách rời quán chưa trả tiền thì ai đóng phiên~~ | **Quán cho nợ.** Quầy vẫn đóng phiên, và lúc đóng POS **bắt buộc ghi ai nợ, nợ bao nhiêu** | §3.1.6 · `shop-facts.md` §6.14 |
| ~~U-008 — một nồi làm được bao nhiêu, trứng và bánh có tranh nhau nồi không~~ | **2 nồi.** Một nồi một lần tráng làm được **3 trứng**, *hoặc* **2 bánh**, *hoặc* **1 trứng + 1 bánh** ⇒ trứng và bánh **tranh nhau cùng một nồi** | `shop-facts.md` §5.4 |
| ~~U-009 — ai bấm "đã làm xong" / "đã bưng ra bàn"~~ | **Bỏ bước ấy đi.** Không có nút bấm nào ở trạm bếp; **POS tự cập nhật** số đã làm cho từng bàn | `shop-facts.md` §5.4 |
| ~~U-010 — đơn mang đi có chung bảng gom việc với bàn không~~ | **Không.** Nhưng khách **đang ngồi bàn** gọi suất đem về thì suất ấy thuộc **phiên bàn**, kèm note **"đem về"** phải rõ ràng | §2.1 · §3.1.4 · `shop-facts.md` §6.15 |
| ~~U-011 — máy có được tự chia mẻ không~~ | **Không.** Hệ thống **chỉ hiện tổng nhu cầu** để người tự gom — *"máy không làm, để người làm"* | §1.4 · `shop-facts.md` §5.4 |
| ~~U-006 — ghép bàn thì hệ thống phải làm gì~~ | **MỘT phiên và MỘT hoá đơn.** Một phiên gắn được nhiều bàn; *"một bàn một phiên"* đọc lại thành *"một bàn thuộc nhiều nhất một phiên"* | §3.1.7 · `shop-facts.md` §6.16 |

U-006 đi hai nhịp trong cùng ngày: sáng chỉ chốt được *ghép bàn là chuyện có thật*, chiều chốt nốt
*một phiên, một hoá đơn*. Nhịp thứ hai làm lộ ra **U-013**, và U-013 được trả lời nốt trong cùng
ngày (bảng dưới) — ca *ghép hai bàn đều đang có phiên* bị **đóng bằng quyết định**: không ghép
được, nên không bao giờ có việc gộp hai hoá đơn.

Ngày **2026-08-30** chủ quán trả lời hết ba unknown mở ở BA-01, cả ba chỗ suy luận S-1–S-3,
và cả câu U-004 sinh ra từ chính lời giải của U-003.

| Câu hỏi cũ | Lời giải (chủ quán, 2026-08-30) | Ghi ở |
|---|---|---|
| ~~U-001 — nhân viên có phân vai theo trạm không~~ | **Có.** Quầy · tráng bánh · gấp bánh là ba trạm riêng; lấy canh và dọn bàn **chung một người** | §1.5 · `shop-facts.md` §3 |
| ~~U-002 — chủ quán có là nhân viên không~~ | **Thỉnh thoảng đứng quầy**, vẫn giữ vai chủ quán | §1.3 · `shop-facts.md` §3 |
| ~~U-003 — đơn hotline rồi khách tới ăn tại quán~~ | **Huỷ đơn đặt trước**, khách quét QR gọi lại | §2.4 · `shop-facts.md` §2 |
| ~~S-1 — phụ thu suất trứng ×5 hay ×4~~ | **×5** — quả trứng cũng lên giá theo nhân, suất trứng nhân thường = **25.000** | `shop-facts.md` §4.3 · §4.6 |
| ~~S-2 — hai trường liên hệ bắt buộc~~ | **Đúng**, số điện thoại và địa chỉ giao là bắt buộc | §2 · `shop-facts.md` §6.5 |
| ~~S-3 — ai ghi vết mỗi lần hoàn tiền~~ | **Người đứng quầy** vừa quyết định vừa ghi vết | `shop-facts.md` §6.4 |
| ~~U-004 — ai được bấm huỷ một đơn~~ | **Chỉ người đứng quầy**, bấm trên máy POS ở quầy; chủ quán không đứng quầy thì **nhờ người đứng quầy bấm** | §2.4 · `shop-facts.md` §6.13 |

Câu cũ hơn, đã đóng từ trước:

- ~~Đơn đặt trước qua hotline gắn vào bàn nào~~ → là **kênh thứ năm, không gắn bàn**
  (chủ quán chốt 2026-08-29, `shop-facts.md` §2).
- ~~Khách quét QR có phải khai định danh không~~ → **ẩn danh theo số bàn**; **cả ba kênh không
  gắn bàn** — Delivery, Pickup và đặt trước qua hotline — bắt buộc số điện thoại
  (`shop-facts.md` §2, §6.5).

Ngày **2026-08-31**, hai câu cuối cùng đóng nốt:

| Câu hỏi cũ | Lời giải (chủ quán, 2026-08-31) | Ghi ở |
|---|---|---|
| ~~U-012 — nợ trả sau thì ai ghi nhận, doanh thu tính ngày nợ hay ngày trả~~ | **POS ghi nhận**; doanh thu tính vào **ngày ghi nợ**, không phải ngày thu được tiền | §3.1.6 · `shop-facts.md` §6.14 |
| ~~U-013 — ai được bấm ghép bàn, ghép được khi bàn kia đang mở không~~ | **Người đứng quầy bấm trên POS**; **chỉ ghép được khi bàn kia còn trống** | §3.1.7 · `shop-facts.md` §6.16 |

Lời giải U-013 đóng luôn ca đáng sợ nhất mà câu hỏi ấy mở ra: **không bao giờ có việc gộp hai hoá
đơn đã có tiền trong đó.** Ghép bàn chỉ là nới một phiên sang bàn trống.

Ngày **2026-09-01**, ba câu BA-05 vừa mở được trả lời hết trong lượt kế tiếp (T-034):

| Câu hỏi cũ | Lời giải (chủ quán, 2026-09-01) | Ghi ở |
|---|---|---|
| ~~U-014 — chủ quán có được lưu thay đổi giá ngay giữa giờ bán không~~ | **Được** — *"không phải chờ đến hết buổi"*; hiệu lực từ lúc lưu | §3.3.1 · `shop-facts.md` §6.17 |
| ~~U-015 — phiên bàn đang mở vắt qua mốc đổi giá thì hoá đơn ra sao~~ | **Lượt gọi trước mốc giữ giá cũ, lượt gọi sau mốc áp giá mới** ⇒ một hoá đơn mang **hai mức giá**, và như thế là đúng | §3.3.6 · `shop-facts.md` §6.17 |
| ~~U-016 — có được đổi thành phần một suất trong lúc đang bán không~~ | **Không — phải chờ hết buổi bán.** Khác hẳn ba chiều tiền | §3.3.2 · `shop-facts.md` §4.5 · §6.17 |

Ba câu ra **hai** luật, không phải một: chiều **tiền** sửa lúc nào cũng được, chiều **thành phần
suất** phải chờ. §3.3.2 giữ ranh giới đó trong một bảng; nhớ nó thành một mốc duy nhất là làm sai
đúng chiều đắt nhất.

Cuối ngày **2026-09-01**, hai câu cuối — mỗi câu do một phiên mở — được trả lời nốt trong cùng một
lượt (T-037):

| Câu hỏi cũ | Lời giải (chủ quán, 2026-09-01) | Ghi ở |
|---|---|---|
| ~~U-017 — bấm "đã làm xong" theo từng cái, cả mẻ, hay cả bàn~~ | **Theo MẺ** — một lần bấm ứng với một mẻ bếp vừa làm xong | §1.2 · `shop-facts.md` §5.4 |
| ~~U-018 — máy chặn hẳn hay chỉ nhắc khi sửa thành phần suất giữa giờ bán~~ | **Chỉ nhắc một câu, rồi vẫn cho lưu** — luật *"chờ hết buổi"* là luật cho **người** | §3.3.6 · `shop-facts.md` §6.17 |
| ~~U-019 — buổi tối lấy gì đối chiếu phần khách chuyển khoản~~ | **Tin nhắn báo có** — nguồn thứ **ba** của đối soát, đứng cạnh sổ giấy và tiền trong két; ⇒ đối soát chia theo **phương thức**, không cộng gộp | §4.9 · `shop-facts.md` §6.10 |
| ~~U-019 (vế 2) — một lần hoàn tiền trừ vào doanh thu ngày nào~~ | **Ngày HOÀN**, không phải ngày bán gốc — **ngược chiều** với luật nợ (nợ tính ngày ghi nợ) ⇒ doanh thu một ngày đã đối soát không bao giờ đổi về sau | §4.8 · §4.10 · `shop-facts.md` §6.4 |
| ~~U-020 — khách trả một phần tiền mặt, một phần chuyển khoản~~ | **Nhận cả hai.** POS ghi **bao nhiêu tiền mặt, bao nhiêu chuyển khoản**; tổng các phần = số phải trả. Chữ *"hoặc"* ở `shop-facts.md` §1 là lựa chọn của khách, **không** phải luật loại trừ | §4.6 · `shop-facts.md` §6.18 |

Lời giải U-018 buộc **viết lại `quality/invariants.md` I-011**: bản đầu nói *"thành phần suất không
đổi trong giờ bán"*, và câu đó sai kể từ lúc biết máy không chặn. Thứ sản phẩm giữ được là chuyện
đó không xảy ra **âm thầm** — nhắc trước, để vết sau. Một invariant hệ thống không giữ nổi thì
không phải invariant.

`master_plan/shop-facts.md` §7.2 — chỗ giữ các mục **suy ra chưa xác nhận** — rỗng từ
2026-08-30 tới 2026-08-31, rồi giữ đúng một mục **S-4** từ 2026-08-31, và **rỗng trở lại từ
2026-09-01** khi S-4 có lời giải. Tài liệu nào còn nói "ba chỗ suy luận chưa ai xác nhận", hay
"§7.2 giữ S-4", là pointer cũ. S-4 nằm ở §7.2 chứ không nằm ở đây vì nó là **chỗ suy ra**, không
phải câu chưa ai hỏi (`work/findings.md` F-004).

**S-4 đã đóng ngày 2026-09-01, sau khi hỏi hai lần.** Lần đầu (2026-08-31) chủ quán trả lời
*"tôi không hiểu"*: câu hỏi cũ bắt chủ quán suy ra hộ *một bảng trong máy nên hiện con số nào* —
một câu về mô hình dữ liệu, không phải về cái quán, tức **lỗi của người hỏi**. Câu viết lại hỏi về
**cái quán** — *từ lúc bánh tráng xong đến lúc nó xuống bàn, có nằm chờ không* — và được trả lời
ngay: **có**, vì chờ đủ đĩa, chờ người rảnh tay bưng, chờ món khác của cùng bàn. Câu thứ hai —
*ai nói cho máy biết món đã xong* — trả lời: **người đứng quầy bấm**. Cả hai ghi ở
`shop-facts.md` §5.4 và §7.1; bài học về cách hỏi ở lại §7.2. Lời giải này mở ra **U-017** ở trên
(bấm theo từng cái hay cả mẻ).
