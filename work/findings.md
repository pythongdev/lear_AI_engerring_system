# Findings

Only record findings with future value.

Good findings:
- recurring bugs
- architectural problems
- contradictions
- missing invariants
- process failures
- lessons likely to recur

Do not create findings for trivial imperfections.

## Template

### F-XXX — Short title

**Problem:**  
What is wrong.

**Impact:**  
Why it matters.

**Decision / Fix:**  
What should change or what changed.

**Related task:**  
T-XXX

**Status:**  
Open / Fixed

### Cách viết dòng `**Status:**` — hợp đồng với `scripts/brief.sh`

`scripts/brief.sh` in mục OPEN FINDINGS cho **mọi phiên mới** (ADR-002), và nó so khớp
**đúng chữ**: dòng ngay dưới `**Status:**` phải là `Open`, không thêm gì. `Open — chưa siết cơ
chế` **không khớp**, nên finding đó biến mất khỏi brief trong khi vẫn còn mở — phiên sau không
bao giờ nhìn thấy nó.

Muốn nói thêm thì nói ở `**Decision / Fix:**`, không nói ở đây. Cùng một bài học với
`docs/product.md` → *Unknowns* (F-008 · ADR-007): **thứ brief đọc được là thứ có hình dạng cố
định**, và văn xuôi chen vào đúng chỗ đó là cách nhanh nhất để giấu một việc còn mở.

Ghi lại 2026-08-31 sau khi **F-011** bị chính lỗi này giấu ngay trong lượt nó được viết ra.

---

## Xem finding đang mở

`./scripts/brief.sh` in mục **OPEN FINDINGS** với các finding đang mở.
Trong file này, tìm dòng `**Status:**` có dòng ngay sau là `Open` để xem trực tiếp mục đó.

---

### F-001 — Bảng giá nay có hai bản: `00-scope.md` và `master_plan/shop-facts.md`

**Problem:**
`master_plan/shop-facts.md` trước đây cố ý không chứa con số nào, chỉ trỏ về `00-scope.md` — nhà
duy nhất của phạm vi bán và giá theo CLAUDE.md §2. Ngày 2026-08-30 owner yêu cầu shop-facts.md
phải **tự đứng độc lập, không tham chiếu tới đâu**, làm bản giới thiệu quán cho người ngoài repo.
Yêu cầu đó buộc phải chép toàn bộ bảng giá thành phần, giá suất bán, phụ thu và thành phần suất
bán vào shop-facts.md. Từ nay mỗi con số giá sống ở **hai** chỗ.

**Impact:**
Đổi giá ở `00-scope.md` mà quên `shop-facts.md` (hoặc ngược lại) ⇒ hai tài liệu nói hai giá khác
nhau, và không ai biết chỗ nào đang được dùng để thu tiền. Đây đúng là kiểu trôi mà header cũ của
shop-facts.md đã cảnh báo trước.

**Decision / Fix:**
Owner đã cân nhắc và chọn độc lập > không trùng bản (quyết định 2026-08-30, sau khi được nêu rõ
đánh đổi). Giảm nhẹ: `shop-facts.md` mở đầu bằng một khối cảnh báo bảo trì bắt buộc sửa cả hai chỗ
trong cùng một lần. `00-scope.md` vẫn là nhà thật theo CLAUDE.md §2 — lệch nhau thì `00-scope.md`
thắng. Nếu tái phát lệch giá dù đã có cảnh báo, cân nhắc một script so khớp hai bảng.

**Related task:**
—

**Status:**
Fixed

**ĐÓNG 2026-08-30 — bản trùng đã bị xoá, không còn hai bản nào.** Xem ADR-001: `shop-facts.md`
nay là nhà duy nhất, `00-scope.md` rút thành file trỏ không giữ số. Khuyến nghị "viết script so
khớp hai bảng giá" ở dưới **không còn cần** — không còn hai bảng để so.

**Vì sao phải đóng bằng cách đổi kiến trúc chứ không phải bằng kỷ luật:**
Chủ quán chốt giá suất trứng (20.000 / 25.000 / 30.000). Con số được ghi vào `shop-facts.md`
trước, và trong khoảng thời gian đó `00-scope.md` — **nhà thật của giá** — vẫn ghi ô đó là
"⚠ chưa chốt". Hai file mâu thuẫn nhau về một con số tiền chỉ **một ngày** sau khi bản trùng được
tạo ra. Cảnh báo bảo trì viết ở đầu `shop-facts.md` cùng ngày **không cứu được gì**.

Bài học: một bản chép có kèm cảnh báo vẫn là một bản chép. Cảnh báo dựa vào việc người sửa nhớ đọc
nó; nhà-duy-nhất không dựa vào ai nhớ gì. Khi yêu cầu "file phải đọc độc lập" xung đột với luật
"một fact một nhà", **đừng giải bằng cách chép rồi hứa sẽ đồng bộ** — hãy đổi xem ai là nhà.

---

### F-002 — Ba ca giá 5–7 từng bị ghi nhầm là "đã đối chiếu khớp"

**Problem:**
Bản cũ `shop-facts.md` §4.4 ghi *"Chín ca đầu tính được đã đối chiếu khớp bảng giá"* trong danh
sách 11 tổ hợp giá, và thêm dòng *"Ca 12 phải thêm khi GD-01 được gỡ: một suất trứng đứng riêng"*.
Cả hai đều sai: ca 5, 6, 7 (`Trứng chín/tái/vàng`) **chính là** suất trứng đứng riêng — thứ mà
GD-01 nói là chưa chốt giá. Chúng không tính ra được, và không cần thêm ca 12.

**Impact:**
Một người đọc bản cũ sẽ tưởng chỉ còn một ô trống ở đâu đó ngoài danh sách test, trong khi thực tế
**ba trong mười một ca test giá không có giá kỳ vọng**. Viết test theo bản cũ ⇒ hoặc tự bịa giá cho
ba ca, hoặc test xanh mà không kiểm gì.

**Decision / Fix:**
Đã sửa khi viết lại `shop-facts.md` (2026-08-30): ca 5–7 nay đánh ⚠ chưa chốt và trỏ thẳng vào câu
hỏi giá suất trứng; dòng "ca 12" đã gỡ. Bài học: khi một ô giá còn trống, phải rà **mọi** ca test
dùng ô đó, không chỉ ghi một dòng ghi chú ở cuối bảng.

**Related task:**
—

**Status:**
Fixed

---

### F-003 — Đếm "đúng N" trong tài liệu: có khi là quyết định, có khi là bẫy

**Problem:**
`master_plan/shop-facts.md` §5 từng viết *"Luồng ship và pickup khác luồng trên **đúng ba điểm**"*.
Câu đó khẳng định đã liệt kê đủ, nhưng thực tế thiếu ít nhất bốn điểm — trong đó có hai điểm chạm
tiền (thu tiền lúc nào, ai đi giao) và một điểm chạm bếp (đơn mang đi có nước chấm không). Cùng chỗ
đó, kênh `phone_preorder` — kênh chủ quán mới chốt 2026-08-29 — chỉ xuất hiện ở §2 rồi biến mất,
không luồng nào mô tả nó, dù nó không thuộc luồng tại bàn.

**Impact:**
Một con số đếm mang tính khẳng định đầy đủ **chặn câu hỏi tiếp theo**. Session đọc "đúng ba điểm"
sẽ tin là đã hết và tự đoán phần còn thiếu, thay vì dừng lại hỏi chủ quán. Nguy hiểm hơn hẳn một
danh sách nói thẳng là chưa đủ. Kênh mới nhất lại là kênh không có mô tả luồng nghĩa là phần rủi ro
cao nhất được che đúng bằng cơ chế này.

**Decision / Fix:**
Phân biệt hai loại đếm, và chỉ loại đầu được viết là "đúng N":
- **Đếm là QUYẾT ĐỊNH của chủ quán** — "đúng năm kênh bán, không có kênh thứ sáu" (§2). Viết "đúng
  N" là chuẩn: thêm cái thứ N+1 là đổi phạm vi, phải xin phép.
- **Đếm là TÓM TẮT của người viết tài liệu** — "khác nhau ở N điểm", "N quy tắc". Không được viết
  "đúng N". Phải kèm mốc thời gian và lời mời bổ sung.

Đã sửa 2026-08-30: §5.2 nay ghi *"Khác luồng tại bàn ở bảy điểm. Đây là danh sách đã biết tính tới
2026-08-30, không phải lời hứa là đã đủ — gặp điểm khác thứ tám thì ghi thêm vào đây, đừng tự
đoán."* `phone_preorder` nay có sơ đồ luồng riêng ở §5.2.

Kiểm tra kèm theo: mỗi khi §2 thêm hoặc sửa một kênh, rà xem kênh đó đã xuất hiện trong **một** luồng
ở §5 chưa. Kênh chỉ có trong bảng §2 mà không có trong luồng nào là bug.

**Related task:**
—

**Status:**
Fixed

---

### F-004 — Suy ra từ luật đã chốt thì phải ghi tách khỏi lời chủ quán

**Problem:**
Ngày 2026-08-30 chủ quán trả lời năm câu về luồng mang đi và ba câu còn treo. Nhiều câu trả lời là
câu nói ngắn ("thu tiền lúc giao hàng", "case by case", "cộng gộp tiền bánh"), từ đó phải **suy ra**
chi tiết mới dùng được: phụ thu suất trứng là ×5 hay ×4, trường liên hệ nào bắt buộc, hoàn tiền có
phải ghi vết không. Nếu trộn phần suy ra vào cùng chỗ với phần chủ quán nói thẳng, phiên sau không
phân biệt được cái nào đã được xác nhận và cái nào chỉ là suy luận hợp lý.

**Impact:**
Riêng chỗ phụ thu suất trứng, hai cách suy lệch nhau **1.000–2.000đ mỗi suất**. Một suy luận sai
được ghi lẫn vào các dòng "owner chốt" sẽ không bao giờ bị ai hỏi lại, vì trông y hệt một quyết định
đã xác nhận.

**Decision / Fix:**
Tách hai loại ra hai mục riêng và nói rõ mục nào lật trước:
- `master_plan/shop-facts.md` §7.1 = **nhật ký chốt** (ngày + ai chốt cái gì).
- `master_plan/shop-facts.md` §7.2 = **ba chỗ suy ra** (S-1 phụ thu ×5 · S-2 trường liên hệ bắt
  buộc · S-3 hoàn tiền phải ghi vết), mỗi mục kèm suy từ đâu và sai thì mất gì.
- ~~`master_plan/00-scope.md` §6 giữ một đoạn tương ứng~~ — file đó đã rút thành file trỏ
  (ADR-001, 2026-08-30); S-1 nay chỉ sống ở `shop-facts.md` §7.2, đúng một chỗ.
- Mỗi chỗ suy ra chạm tiền phải kèm sẵn **một câu hỏi kiểm chứng** dạng có/không để lần gặp chủ
  quán sau hỏi được ngay: *"Suất trứng nhân thường là 25.000 hay 24.000?"*

Luật chung: khi câu trả lời của chủ quán ngắn hơn quyết định cần có, phần chênh lệch là **suy luận**
và phải ghi ở mục suy luận, không được ghi lẫn vào nhật ký chốt.

**Related task:**
—

**Status:**
Fixed

---

### F-005 — Đổi một con số ở `shop-facts.md` thì phải grep cả tài liệu **khung**, không chỉ tài liệu tra cứu

**Problem:**
Chủ quán chốt kênh thứ năm (`phone_preorder`) ngày **2026-08-24**, sửa tên ngày **2026-08-29**.
`master_plan/shop-facts.md` §2 và `docs/product.md` §2 — hai chỗ người ta *tra cứu* danh sách kênh —
được cập nhật ngay. Nhưng `master_plan/BA_initial_plan_banh_cuon_ba_thanh.md`, tài liệu **khung** của
cả giai đoạn BA, vẫn nói bốn ở **bốn** chỗ tới tận **2026-08-30**: §2.2 (liệt kê 4 kênh), §9 (phạm vi
MVP), §11 dòng BA-02 (tên việc phải làm), §12 (cổng chất lượng). Lệch **sáu ngày** mà không ai thấy.
Ba chỗ đầu được T-007 nêu tên; chỗ thứ tư (§9) chỉ lộ ra khi grep, tức bản thân lần rà soát ban đầu
cũng sót.

**Impact:**
Nặng hơn một dòng tài liệu cũ, vì §12 là **cổng chất lượng của cả giai đoạn BA** và BA-11
(`prompt/BA/10-acceptance-scenarios-L2.md`) tick theo đúng danh sách đó. Tick "đủ 4 kênh" là **đóng
giai đoạn BA trong lúc một kênh thật chưa hề được nghiệm thu**, rồi bước sang System Design với mô
hình bán hàng thiếu một kênh. §11 thì giao cho BA-02 sai việc phải làm, còn §9 cắt kênh thứ năm khỏi
phạm vi MVP. Tài liệu khung không bị ai tra cứu hằng ngày nên không ai phát hiện nó sai — chính vì
vậy nó sai lâu nhất.

**Decision / Fix:**
Đã sửa cả bốn chỗ 2026-08-30 (T-007) và để lại một dòng ghi chú có ngày ngay tại §12. Luật rút ra,
**tổng quát hơn F-003**: F-003 nói *cách viết* một con số đếm (đếm nào được phép ghi "đúng N"), luật
này nói *phải đi tìm ở đâu* khi con số đó đổi.

Khi một dữ kiện ở `master_plan/shop-facts.md` đổi — số kênh, số trạm, số quy tắc, số suất bán — trong
**cùng lần sửa đó** phải `grep -rn` cả repo cho con số ấy, kể cả bằng chữ (`bốn`/`4`, `năm`/`5`), và
rà đủ **ba loại file**, không chỉ loại đầu:

1. tài liệu **tra cứu** (`docs/product.md`) — loại luôn được nhớ;
2. tài liệu **khung** (kế hoạch gốc, master task, cổng chất lượng) — loại bị quên, và là loại quyết
   định khi nào một giai đoạn được coi là xong;
3. **prompt** (`prompt/**`) — thứ phiên sau đọc rồi làm theo.

Ưu tiên chữa tận gốc thay vì chữa từng chỗ: chỗ nào cần danh sách thì **trỏ** về nhà thật, đừng chép
(ADR-001, F-001). §2.2 kế hoạch gốc nay là một câu trỏ, nên lần đổi kênh sau nó không thể lệch nữa;
chỉ những chỗ buộc phải nêu con số (§9, §11, §12) mới còn phải grep.

**Related task:**
T-007

**Status:**
Fixed

---

### F-006 — Rà theo **con số** không tìm được chỗ lệch không chứa con số nào

**Problem:**
Kênh `phone_preorder` (chủ quán chốt 2026-08-24, sửa tên 2026-08-29, luồng chốt 2026-08-30) có mặt
trong `master_plan/shop-facts.md` §2 và §5.2 — nhà thật gộp nó cùng `delivery` và `pickup` thành
**một** luồng mang đi. Tài liệu khung `master_plan/BA_initial_plan_banh_cuon_ba_thanh.md` thì không
cho nó thuộc lát cắt nào, ở **sáu** chỗ: §3 Epic B ("Một đơn ship/pickup"), §4.2 (tiêu đề
"Ship / Pickup", bước 8–9 chỉ kết thúc cho `pickup` và `delivery`), §5 quy tắc 8, §6 mục Thanh toán,
§11 dòng BA-04, §12 scenario nghiệm thu thứ hai.

Đây là **lần thứ ba** khung lệch nhà thật ở cùng một kênh (F-003, F-005). Hai lần trước đã để lại
luật rà, và cả hai đều **không thể** bắt được lần này:

- **F-003** dạy cách *viết* một con số đếm, và để lại một kiểm tra đúng hướng — *"mỗi khi §2 thêm
  hoặc sửa một kênh, rà xem kênh đó đã xuất hiện trong một luồng ở §5 chưa"*. Nhưng "§5" ở đó là
  §5 **của `shop-facts.md`**. Kiểm tra chỉ chạy trong phạm vi một file, nên nó xanh: §5.2 đã có
  `phone_preorder` thật.
- **F-005** dạy *phải grep ở đâu* khi một dữ kiện đổi: grep con số đã đổi, cả chữ lẫn số
  (`bốn`/`4`, `năm`/`5`), qua ba loại file. Chạy đúng luật này vẫn ra rỗng ở cả sáu chỗ trên —
  **không chỗ nào chứa một con số**. Chúng viết "ship/pickup", "Pickup:", "Delivery:". Grep theo
  con số không thể tìm ra một chỗ chưa bao giờ nhắc tới con số.

**Impact:**
Chỗ lệch sống sót qua đúng hai lần rà soát được thiết kế để bắt nó, và sống ở tài liệu quyết định
khi nào giai đoạn BA được coi là xong. §12 scenario 2 nghiệm thu luồng mang đi bằng hai kênh: diễn
lại được scenario đó rồi tick, là đóng giai đoạn BA trong lúc một phần ba lát cắt chưa ai kiểm.
§11 giao BA-04 thiếu việc; §5 quy tắc 8 và §6 Thanh toán để ngỏ câu hỏi `phone_preorder` có dùng
phiên bàn không, tức chạm thẳng vào cách tính tiền. Riêng lần này prompt `prompt/BA/03-slice-ship-pickup-L2.md`
đã phủ đủ ba kênh nên hậu quả bị chặn lại; đó là may, không phải luật.

**Decision / Fix:**
Đã sửa cả sáu chỗ 2026-08-30 (T-011) và ghi vào khối ghi chú sẵn có ở cuối §12 — vẫn một khối.
Luật rút ra, **thay thế mức phủ của F-003 và F-005 chứ không mâu thuẫn với chúng**:

Một chỗ lệch có thể **không chứa dữ kiện đã đổi**. Nó lệch bằng chỗ **thiếu**, và chỗ thiếu thì
không grep được. Nên khi `shop-facts.md` §2 thêm hoặc sửa một thực thể được đếm (kênh, trạm, suất
bán), lần rà không dừng ở việc grep con số, mà phải grep **định danh** của thực thể đó
(`phone_preorder`, không phải `năm`) trên toàn repo, rồi trả lời hai câu **theo tên**, không theo số:

1. Thực thể này thuộc **luồng** nào? (`shop-facts.md` §5 — phạm vi F-003.)
2. Thực thể này thuộc **lát cắt / task / dòng nghiệm thu** nào của tài liệu khung? Nếu một tài liệu
   khung mô tả cùng một luồng bằng cách **liệt kê thành viên** (`"ship/pickup"`, `"Pickup:"`,
   `"Delivery:"`) thay vì gọi tên luồng, mỗi chỗ liệt kê là một chỗ phải sửa — kể cả khi nó không
   có con số nào.

Chữa tận gốc, cùng hướng với ADR-001 và F-005: tài liệu khung **gọi tên luồng** ("đơn mang đi") và
trỏ về `shop-facts.md` §5.2 cho danh sách thành viên, thay vì tự liệt kê kênh. Chỗ nào buộc phải
liệt kê thì liệt kê đủ cả ba định danh, để lần sau grep theo tên bắt được nó.

**Lần rà thứ ba — `prompt/**`, 2026-08-30 (T-012).** Loại file thứ ba của F-005 lệch ở đúng bốn
chỗ mà bảng *Context* của `prompt/maintenance/05-ba-prompts-three-channels-L1.md` đã kể
(`10-acceptance-scenarios-L2.md`, `05-pricing-payment-L2.md`, `03-slice-ship-pickup-L2.md`,
`prompt/BA/README.md`) — **và một chỗ nữa bảng đó không kể**:
`prompt/BA/01-actors-channels-L1.md` viết *"chỉ delivery và pickup mới bắt buộc số điện thoại"*,
trong khi `shop-facts.md` §6.5 bắt buộc số điện thoại cho **cả ba** kênh không gắn bàn.

Chỗ này bổ sung một dạng lệch cho luật trên: nó **không** mô tả luồng, nó liệt kê thành viên
trong một câu nói về **một trường dữ liệu bắt buộc** — tức chạm vào cái mà quán cần để giao được
hàng. Nên câu hỏi thứ hai của luật rà mở rộng thêm một vế: mỗi chỗ liệt kê thành viên phải hỏi
*"quy tắc này áp cho cả luồng hay chỉ cho vài kênh?"* — nếu áp cho cả luồng thì gọi tên luồng,
nếu chỉ áp cho vài kênh thì nói rõ vì sao. Nó cũng chốt cách rà đúng: grep định danh
(`phone_preorder`) rồi đọc **những file không có kết quả** — chỗ thiếu nằm ở đó, không nằm
trong kết quả grep.

**Lần rà thứ tư — tài liệu tra cứu, 2026-08-30 (T-020).** Cùng một câu sai còn một bản nữa ở
`docs/product.md` → *Unknowns*: *"chỉ Delivery và Pickup bắt buộc số điện thoại"*. Nó nằm ở
**loại file thứ nhất** của F-005 — loại "luôn được nhớ" — nên ba lần rà trước đều đi qua mà
không thấy, vì cả ba đều tìm ở chỗ *hay quên*. Bài học hẹp và cụ thể: chỗ lệch nằm trong một
dòng **nhật ký câu hỏi đã đóng**, thứ ai cũng đọc lướt vì tưởng đã xong. Khi rà theo định danh,
**các mục "đã có lời giải" phải được đọc như nội dung sống**, không phải như lưu trữ —
chúng chính là chỗ một câu trả lời cũ nằm lại sau khi dữ kiện đã đi tiếp.

**Related task:**
T-011, T-012 (lần rà thứ ba), T-020 (lần rà thứ tư)

**Status:**
Fixed

---

### F-009 — Hai cổng cố ý ngoảnh mặt khỏi file chưa track, và `git add -A` chuyên đi nhặt đúng chỗ đó

**Problem:**
Ngày **2026-08-30**, commit `0b3a337` mang subject *"T-020: đơn mang đi được trả trước, §6.3 hết
câu tuyệt đối"* nhưng nội dung là **1096 dòng của ba file `docs/` chưa track**
(`updatee_sýstem.md`, `đánh_giá_file_decisions.md`, `đánh_giá_file_product.md`) — **không một dòng
nào của T-020**. T-020 thật là `1b1d5f5`, sáu file, đã đúng. Phiên làm T-020 đã nói rõ trong báo
cáo rằng ba file kia *"không phải của tôi, không nằm trong khối commit"*, và khối commit được giao
liệt kê đích danh sáu file.

Đây là lần thứ **tư** của cùng một họ lỗi — commit nuốt thứ mà task không được phép chạm:

| # | Commit | Nuốt cái gì | Task khai scope thế nào |
|---|---|---|---|
| 1 | `5c41f65` | `work/scope.txt` còn 6 pattern | §6 cấm commit `work/scope.txt` |
| 2 | `25f0f88` | `work/scope.txt` còn 8 pattern | như trên |
| 3 | `128955a` (T-013) | `prompt/maintenance/10-prepay-takeaway-L2.md`, +133 dòng | scope ghi thẳng *"Không được sửa: `prompt/**`"* |
| 4 | `0b3a337` (mang tên T-020) | ba file `docs/`, +1096 dòng | khối commit được giao liệt kê sáu file, không có file nào trong đó |

Ba lần đầu từng được đọc là chuyện quên dọn (T-016). Lần thứ tư cho thấy cơ chế thật, và nó không
phải chuyện trí nhớ — **hai cổng đang cố ý không nhìn vào đúng tập file mà `git add -A` nhặt**:

- **Gate 3** (`check-scope.sh`) chỉ chặn file **git đang theo dõi**; file chưa track chỉ in
  `note:` — đây là **quyết định**, ADR-003, và là quyết định đúng: git không phân biệt được file
  chưa track do task này tạo ra hay đã nằm đó từ trước.
- **Gate 7** (`check-commit-block.sh`) bỏ qua dòng `??` ngay từ đầu, cũng viện đúng ADR-003, và nó
  chỉ hỏi *"turn này có giao khối commit không"* — **không bao giờ hỏi trong khối đó có gì**.

⇒ File chưa track là **giao điểm mù của cả hai cổng**. `git add -A` và `git add .` thì ngược lại:
chúng nhặt chính xác tập đó. Luật cấm chúng có tồn tại — CLAUDE.md §6.1 *"List the files, one by
one. Never `git add -A`, never `.`"* — nhưng luật đó **không có cơ chế nào đứng sau**, đúng loại
hỏng F-001 mô tả.

**Impact:**
Nặng nhất không phải 1096 dòng thừa, mà là **commit message nói sai về chính nó**, ở đúng nơi hệ
thống dùng làm tín hiệu trạng thái. `brief.sh` in RECENT COMMITS cho mọi phiên mới (ADR-002), nên
phiên sau đọc log thấy **hai** commit cùng tên "T-020" và tin cả hai là việc của T-020. Kéo theo:

- **`git revert` mất an toàn.** Hai subject giống hệt nhau; revert nhầm cái thì hoặc không gỡ được
  gì, hoặc xoá âm thầm 1096 dòng của người khác.
- **Ba file kia nay đã được track**, nên chúng không còn là ghi chú vãng lai. Trong đó
  `docs/updatee_sýstem.md` (1010 dòng — nay ở `work/proposals/updatee_sýstem.md`, T-023 2026-08-31)
  mô tả một **cấu trúc sở hữu khác** với CLAUDE.md §2
  (`docs/facts/business-rules.md`… trong khi §2 nói `master_plan/shop-facts.md` là nhà duy nhất).
  §2 nói hai chỗ mâu thuẫn thì chỗ kia *"là bug phải sửa ngay"* — bug đó vừa được commit vào repo.
- Lần 3 còn cho thấy phạm vi sát thương chéo giữa các phiên: ghi chú `note:` của Gate 3 in ra cho
  **phiên đang mở**, còn `git add` lại xảy ra ở **phiên khác**. Cảnh báo được đưa cho đúng người sai.

**Decision / Fix:**
Chưa sửa cơ chế. CLAUDE.md §3.8 chỉ cho dựng cơ chế sau khi cùng một vấn đề trả giá hai lần —
ngưỡng đã vượt gấp đôi, nên lần này **được phép**, nhưng đi kèm hai ràng buộc để không đập vỡ
ADR-003:

1. **Không lật ADR-003.** Gate 3 vẫn không được chặn vì một file chưa track — lý do của ADR-003
   còn nguyên giá trị.
2. Chỗ kiểm đúng là **tập file đã `git add`**, không phải cây làm việc: tại thời điểm đó câu hỏi
   *"file này có thuộc scope không"* mới trả lời được, vì người ta vừa cố ý chọn nó. Kiểm này thuộc
   Gate 7 (nơi đã đọc khối commit) và **cảnh báo, không chặn**.

Việc sửa **gấp vào T-016** thay vì mở task mới — T-016 đã là L2, đã sửa đúng script family đó, và
mở task riêng cho cùng một lần sửa là thứ §3.8 gọi là ceremony.

Riêng hậu quả đã commit của lần thứ tư — hai commit trùng tên và ba file `docs/` nay đã track,
trong đó một file mâu thuẫn §2 — là việc **T-023**, vì nó cần chủ repo quyết (sửa lịch sử hay để
nguyên; giữ, chuyển hay xoá ba file đó).

**Cơ chế đã dựng 2026-08-31 (T-016) — Gate 7b.** `scripts/check-commit-block.sh` nay hỏi thêm câu
thứ hai: **trong khối commit có gì**. Nó đọc các dòng `git add …` của khối (cộng index thật khi
index không rỗng) và nêu đích danh ba thứ — file **ngoài scope** đã khai, dạng `git add -A` /
`git add .` mà §6.1 cấm, và `work/scope.txt` nằm trong khối. Việc so khớp pattern gọi sang
`scripts/check-scope.sh --match`, nên ngữ nghĩa scope vẫn chỉ có **một** chủ. Ca kiểm A1–A8 trong
`scripts/check-commit-block.test.sh`.

**Hai ràng buộc của finding này: một được giữ nguyên, một bị đi chệch có chủ ý.**
*Giữ nguyên —* ADR-003 không bị lật: Gate 3 không đổi một dòng, và Gate 7b chấm **danh sách file
vừa được cố ý chọn**, không chấm cây làm việc, nên trạng thái track không tham gia vào kết luận
(ca A8: file chưa track nằm trong scope thì vẫn im).
*Đi chệch —* finding này viết *"cảnh báo, không chặn"*. Gate 7b dùng **exit 2**, đúng mã thoát
Gate 7 đã dùng sẵn khi thiếu khối commit. Lý do: hook `Stop` exit 0 không có kênh nào quay về
phiên, nên "cảnh báo" ở chỗ đó nghĩa là in vào hư không. Thứ bị trả lại là **đoạn văn bản bàn
giao**, không phải thay đổi (Gate 1, 1b, 3 đã xanh trước khi nó chạy), và nó nhắc nhiều nhất một
lần cho mỗi trạng thái cây. Lập luận đầy đủ ở **docs/decisions.md ADR-006**.

**Hậu quả đã commit — đóng 2026-08-31 (T-023), theo ba quyết định của chủ repo.**

*Bản đồ hash → nội dung thật.* Hai commit mang cùng subject *"T-020: đơn mang đi được trả trước,
§6.3 hết câu tuyệt đối"*. Lịch sử **không** bị viết lại (cả hai đã nằm trên
`origin/merge_first_time`; luật ở **docs/decisions.md ADR-008**), nên bảng này là thứ duy nhất
phân biệt được chúng. Đọc nó trước khi `git revert` bất cứ cái nào:

| Hash | Subject ghi trong log | Nội dung **thật** | Revert cái này thì mất gì |
|---|---|---|---|
| `1b1d5f5` | T-020: đơn mang đi được trả trước… | **Đúng là T-020.** 6 file, +331/−29: `docs/product.md`, `master_plan/shop-facts.md`, `prompt/BA/03-slice-ship-pickup-L2.md`, `prompt/maintenance/10-prepay-takeaway-L2.md`, `work/backlog.md`, `work/findings.md` | Mất chính T-020: §6.3 lại nói "không bao giờ thu trước", U-005 biến mất |
| `0b3a337` | T-020: đơn mang đi được trả trước… *(sai)* | **Không một dòng nào của T-020.** 3 file `docs/` chưa track, +1096/−0: `updatee_sýstem.md`, `đánh_giá_file_decisions.md`, `đánh_giá_file_product.md` | Không gỡ được gì của T-020; và sẽ xoá ngược ba file kia — hai file trong đó chủ repo đã quyết **giữ** |

*Ba quyết định của chủ repo, 2026-08-31 (T-023):*

1. **Lịch sử: sửa tiến, không viết lại.** `0b3a337` đã push; rewrite + force-push bị loại. Bản đồ
   trên, cộng ADR-008, là cách log ngừng nói dối mà không đụng vào lịch sử đã chia sẻ.
2. **`docs/đánh_giá_file_product.md` và `docs/đánh_giá_file_decisions.md`: giữ nguyên tại chỗ.**
   Chúng không sở hữu fact nào nên không mâu thuẫn CLAUDE.md §2; giữ là quyết định của chủ repo,
   không phải thiếu sót.
3. **`updatee_sýstem.md`: chuyển nguyên văn sang `work/proposals/updatee_sýstem.md`.** Đây là chỗ
   duy nhất trong ba việc thật sự chạm §2: file mô tả `docs/facts/…` và `work/tasks/…` làm nhà của
   fact và của task, trái với `master_plan/shop-facts.md` (ADR-001) và `work/backlog.md`. Nay nó ra
   khỏi `docs/`, mở đầu bằng banner ghi ngày, ghi rõ **chưa áp dụng**, và ghi đích danh hai chỗ trái
   §2. Thân bài không sửa một dòng (diff của lần chuyển: +26/−0, toàn bộ là banner). CLAUDE.md §2 có
   thêm một dòng owner cho `work/proposals/` — owner mà §2 không liệt kê là owner không ai tìm ra.

**Related task:**
T-016 (đã dựng Gate 7b, 2026-08-31) · T-023 (đã dọn hậu quả đã commit, 2026-08-31) · F-010 (cùng
họ lỗi, phía scope còn sót) · F-011 (`0704139 "dsfg"` — cùng chỗ hỏng, phía *subject* thay vì phía
*danh sách file*) · ADR-006 · ADR-008

**Status:**
Fixed — cơ chế dựng 2026-08-31 (T-016), hậu quả đã commit dọn xong 2026-08-31 (T-023).

---

### F-008 — Brief đọc Unknowns bằng **hình dạng dòng**, nên cách xuống dòng quyết định phiên sau có thấy câu hỏi không

**Problem:**
`scripts/brief.sh` lấy hai danh sách "đang mở" theo hai cách khác hẳn nhau:

- **Findings** (dòng 72–78): đọc **cấu trúc** — bắt `^### F-`, rồi đọc giá trị dưới `**Status:**`.
  Viết hoa, in đậm, xuống dòng thế nào cũng không ảnh hưởng.
- **Unknowns** (dòng 82): đọc **hình dạng dòng** — `grep -E '^\s*[-*]?\s*U-[0-9]'` trên cả khối
  `## Unknowns`.

Vế thứ hai hỏng hai chiều, và ngày **2026-08-30** (T-020) hỏng cả hai chiều cùng lúc:

1. **Giấu câu đang mở.** U-005 viết là `- **U-005 — …*` (in đậm ngay sau gạch đầu dòng) ⇒ giữa
   `[-*]?` và `U-` có thêm một dấu `*` ⇒ không khớp ⇒ brief in ra như thể **không còn câu nào mở**.
2. **Khoe câu đã đóng.** Câu văn xuôi kể các unknown *đã trả lời* vắt dòng đúng chỗ khiến một dòng
   **bắt đầu** bằng `U-004 — câu sinh ra từ…` ⇒ khớp ⇒ brief in U-004 vào OPEN UNKNOWNS suốt nhiều
   phiên, dù U-004 đã đóng từ trước.

**Impact:**
Đây là hỏng ở **đúng cơ chế mà CLAUDE.md §7.1 dựa vào**: brief là thứ đẩy trạng thái hôm nay vào
phiên mới, và nó "không bao giờ chặn" — mọi đường lỗi đều `exit 0`. Nên khi nó đọc sai thì không có
gì kêu lên; phiên sau chỉ đơn giản **tin bản sai**. Cụ thể lần này: BA-06 phải biết U-005 mới tick
được mục "không còn business rule bị suy đoán", mà brief lại bảo không còn câu nào mở. Chiều ngược
lại rẻ hơn nhưng bẩn dai: nhiều phiên liền được kể là U-004 đang mở, và ADR-002 nói phiên **tin**
brief hơn trí nhớ của mình.

**Decision / Fix:**
Đã sửa **phía dữ liệu** trong T-020 (2026-08-30): U-005 viết thành `- U-005 — **…**` (định danh
đứng ngay sau gạch đầu dòng, in đậm lùi ra sau), và câu văn xuôi được vắt lại để không dòng nào bắt
đầu bằng `U-004`.

Luật khi viết một `U-XXX` ở `docs/product.md` → *Unknowns*, cho tới khi `brief.sh` đọc theo cấu
trúc: **định danh đứng đầu dòng, ngay sau `- `, không có ký tự trang trí nào chen vào**; và **không
để một dòng văn xuôi nào bắt đầu bằng `U-` khi câu đó đã đóng**. Muốn nhấn mạnh thì in đậm phần
*sau* định danh.

Chưa sửa `scripts/brief.sh` — đó là chỗ chữa tận gốc (đọc cấu trúc như đang làm với findings, hoặc
tách hẳn hai mục *đang mở* / *đã đóng* thành hai khối máy đọc được), nhưng nằm ngoài scope T-020 và
là một quyết định về hình dạng của `docs/product.md`, không phải sửa chữ. Ghi thành task
**T-021** ở `work/backlog.md` → *Ready*.

**Đã chữa tận gốc 2026-08-31 (T-021 · `docs/decisions.md` ADR-007).** Mục *Unknowns* nay có hình
dạng máy đọc được và `brief.sh` đọc đúng hình dạng đó: **vùng đang mở** = đầu mục + mọi khối dưới
`### Đang mở`; trong vùng đó **một gạch đầu dòng là một unknown**, định danh tìm ở bất cứ đâu
trong gạch đầu dòng. Nên **luật viết tay ở đoạn trên hết hiệu lực** — trang trí và cách vắt dòng
không còn quyết định phiên sau thấy gì. Cách viết một câu ở đây nay nằm trong chính
`docs/product.md` → *Unknowns* → *Cách viết một câu ở đây*, và ở CLAUDE.md §4.

Sáu ca trong `scripts/brief.test.sh` khoá cả hai chiều lại (U1 giấu câu đang mở · U2, U5, U6 khoe
câu đã đóng · U3, U3b văn xuôi và vùng khác không sinh unknown). Chạy chúng trên bản `brief.sh`
trước T-021: **8 ca FAIL** — nghĩa là chúng thật sự bắt được con bug này.

**Một bài học nhỏ đi kèm, trả giá ngay trong lúc sửa:** bản đầu cắt tiêu đề dài bằng
`substr(rest, 1, 96)`. `substr()` ở awk trên máy này đếm **byte**, nên nó xẻ đôi một chữ tiếng
Việt, và regex ngay sau đó chết vì `towc: multibyte conversion failure` — brief mất **cả mục**
Unknowns mà vẫn `exit 0`, tức là hỏng đúng kiểu im lặng mà finding này nói tới. Cắt theo **từ**
thì không bao giờ xẻ đôi một ký tự. Ca U4 giữ chỗ này.

**Related task:**
T-020 (phát hiện, sửa phía dữ liệu), T-021 (chữa tận gốc, 2026-08-31)

**Status:**
Resolved

---

### F-007 — Bản xuất khẩu trỏ vào bảy đường không tồn tại, và người đọc nó ở ngoài repo

**Problem:**
`master_plan/prompt-fullstack.md` là bản xuất khẩu để gửi cho agent **ngoài** repo. Phần đầu file
(khối trích dẫn dòng 9–16) trỏ tới bảy đường không có trong repo này — kiểm bằng
`ls design quality/05-checklist.md finding.md quality/prompt_guiline.md` ngày **2026-08-30**, cả bốn
đều `No such file or directory`:

- `design/data_base/01-thiet-ke.md` (schema) · `design/backend/01-thiet-ke.md` (API) ·
  `design/frontend/01-thiet-ke.md` (route) · `design/system_design/01-thiet-ke.md` (bất biến) —
  thư mục `design/` không tồn tại;
- `quality/05-checklist.md` (định nghĩa XONG) · `quality/prompt_guiline.md` (khuôn 5 vế, trỏ từ
  dòng đầu file) · `finding.md#f-67` (rủi ro trôi của chính bản chép này).

Cùng loại, mức nhẹ hơn: §7 hàng `0 · BA` bảo *"trả lời 3 câu chưa rõ ở §3.2"*, trong khi §3.2 nay
chỉ còn một dòng *"Đã gộp vào §3.1"* và không giữ câu hỏi nào.

**Impact:**
Nặng hơn một link hỏng ở tài liệu nội bộ, vì file này được **dán vào prompt của agent ngoài repo**.
Người trong repo gặp link hỏng thì `ls` một cái là biết; người ngoài repo không có repo để `ls`. Họ
thấy một câu khẳng định *"nhà thật của schema là `design/data_base/01`"* và không có cách nào biết
nhà đó không tồn tại — nên hoặc dừng vì thiếu đầu vào, hoặc tự bịa ra nội dung của bảy file đó rồi
coi là đã có nguồn. Riêng `quality/prompt_guiline.md` và `finding.md#f-67` còn được nêu như **khuôn
và sổ rủi ro** của chính file này, tức phần tự-mô-tả của bản xuất khẩu cũng trỏ vào hư không.

**Decision / Fix:**
Chưa sửa — và cố ý không sửa trong T-013. Đây **không phải lỗi chữ**: sửa từng link đòi phải biết
`design/**` và `quality/05-checklist.md` là (a) tài liệu của một repo khác mà file này từng thuộc
về, (b) tài liệu sẽ được sinh ra ở các pha sau, hay (c) tàn dư của một cấu trúc đã bỏ. Ba khả năng
dẫn tới ba cách sửa khác nhau (trỏ đi nơi khác · ghi là *sẽ có sau pha N* · gỡ hẳn), nên chọn bừa
một cái là đoán hộ người quyết định.

Câu hỏi phải trả lời trước khi sửa: **`prompt-fullstack.md` còn thuộc dự án nào, và nó xuất khẩu ra
cho ai?** Trả lời xong mới biết bảy đường kia là link cần chữa hay là dấu vết cần gỡ. Task đã ghi
vào `work/backlog.md` → *Ready* (**T-019**).

Luật rút ra, bổ sung cho F-005 và F-006: hai luật đó rà **dữ kiện** đã đổi. Ở một bản xuất khẩu còn
phải rà **pointer** — mọi đường dẫn nó nêu ra phải `ls` được **tại thời điểm xuất khẩu**, vì người
đọc nó không đứng trong repo để tự kiểm.

**Cơ chế đã dựng 2026-08-30 (T-024):** luật *"mọi đường dẫn nêu ra phải `ls` được"* nay do máy
chấm — `scripts/check-links.sh` (Gate 1b, ADR-005) chạy ở mọi lượt. Bảy đường của file này được
ghi vào `scripts/check-links.ignore` mang tên T-019 vì câu hỏi *"file này còn thuộc dự án nào"*
vẫn chưa ai trả lời; finding vẫn **Open**, cổng chỉ đảm bảo không có đường chết **mới**.

**ĐÓNG 2026-08-31 (T-019) — chủ repo trả lời: đáp án là (c), tàn dư của một repo khác.**
Bằng chứng đưa ra trước khi hỏi, chứ không phải sau khi đoán:

- `git log --all -- 'design/*' 'quality/05-checklist.md' 'quality/prompt_guiline.md' 'finding.md'`
  **rỗng** — không đường nào từng tồn tại trong repo này, một lần nào, trong toàn bộ lịch sử.
- Bảy đường không rời rạc mà là **một bộ layout hoàn chỉnh** của repo cũ: `project_preparation/` +
  `design/{data_base,backend,frontend,system_design}/01-thiet-ke.md` + `quality/05-checklist.md` +
  `quality/prompt_guiline.md` + `finding.md` ở gốc (đánh số F-31, F-67 — repo này đánh F-001…).

**Điểm chính, và là lý do finding này đáng giữ lại sau khi đóng: một "đường chết" không có một
cách sửa.** Bảy đường chia làm hai nhóm khác hẳn nhau:

- **Có nhà tương đương trong repo này ⇒ trỏ lại.** `quality/prompt_guiline.md` →
  `docs/prompt-guideline.md` · `quality/05-checklist.md` → `CLAUDE.md` §8 + `quality/review-gate.md`
  · `finding.md#f-67` và `#f-31` → `work/findings.md` F-001.
- **Không có nhà, và sẽ không bao giờ có sẵn ⇒ bỏ link, ghi là việc phải làm.** Bốn đường
  `design/**` (schema · API · route · bất biến) là **đầu ra của pha 1–4** ở §7 của chính file đó.
  Trỏ chúng đi đâu cũng sai. Đây là chỗ dễ hỏng nhất: một agent sốt sắng sẽ trỏ chúng sang
  `docs/architecture.md` cho gate xanh, và thế là biến *"việc chưa làm"* thành *"nguồn đã có"* —
  đúng thứ hại mà finding này mở ra để chặn.

**Đường thứ tám — finding này đếm thiếu, và Gate 1b không thấy được nó.** Dòng cuối §11 bảo người
đọc tự kiểm bằng `` `grep -n '^## §' project_preparation/prompt-fullstack.md` `` — file tự gọi tên
mình ở `project_preparation/` trong khi nó nằm ở `master_plan/`. `check-links.sh` bỏ qua chuỗi
nháy ngược **có dấu cách** (dòng lọc `*" "*`), mà đây là cả một câu lệnh `grep`, nên cổng im lặng.

**Chỗ mù đó vẫn còn, cố ý chưa dựng cơ chế.** Nới bộ lọc để nhận đường dẫn nằm trong câu lệnh sẽ
kéo theo mọi `GET orders/:code`, `PATCH staff/tasks/:id`, `Asia/Ho_Chi_Minh` của §3.6 — nhiễu
nhiều hơn tín hiệu. Mới hỏng **một** lần, dưới ngưỡng hai lần của CLAUDE.md §3.8. Cách bù hiện
tại là tay: đổi bản xuất khẩu thì `grep` cả tên thư mục của repo cũ, đừng chỉ tin Gate 1b.
Gặp lần thứ hai ⇒ mở finding riêng cho chỗ mù này, đừng nới bộ lọc trước khi có lần thứ hai.

**Sửa gì 2026-08-31 (T-019):** tám chỗ ở `master_plan/prompt-fullstack.md` — khối đầu file (khuôn,
nhà thật, F-67), §7 hàng `0 · BA`, §9.3 (F-31), §11 (hai chỗ). Bảy dòng ignore mang tên T-019 đã
gỡ khỏi `scripts/check-links.ignore`; `./scripts/check-links.sh` xanh **sau khi** gỡ — đó là bằng
chứng task xong, đúng như T-024 thiết kế (ignore hết hạn tự làm gate đỏ).

**Một cái bẫy nhỏ, đáng nhớ:** dòng 3 ghi *"Khuôn: quality/prompt_guiline.md **(5 vế)**"*. Nhà
tương đương `docs/prompt-guideline.md` §2 lại là **sáu khối**. Đổi đường dẫn mà giữ nguyên cái
ngoặc là thay một pointer **chết** bằng một pointer **đúng đường nhưng sai nội dung** — loại thứ
hai khó thấy hơn hẳn, vì mọi cổng đều xanh. Luật rút ra: sửa một pointer thì đọc cả câu chữ mô tả
đích, không chỉ đổi đường dẫn.

**Related task:**
T-013 (phát hiện) · T-019 (sửa, đóng 2026-08-31) · T-024 (dựng cổng chấm)

**Status:**
Fixed

---

### F-010 — Scope quên dọn thì phiên sau bị chấm bằng scope của người khác, và brief nói dối về trạng thái

**Problem:**
`work/scope.txt` là working state: CLAUDE.md §6 cấm commit pattern, §7.3 bắt xoá pattern khi task
xong. Cả hai luật chỉ dựa vào **việc ai đó nhớ**, và đã hỏng hai lần, đếm bằng lịch sử git tới
**2026-08-30**:

| Commit | Ngày | Còn lại trong `work/scope.txt` |
|---|---|---|
| `5c41f65` "udpate shop fact" | 2026-08-30 | 6 pattern |
| `25f0f88` "sdfg" | 2026-08-30 | 8 pattern (scope của T-010, còn kèm hai dòng của T-007) |

Đếm lại được bằng:
`for c in $(git log --format=%H -- work/scope.txt); do git show $c:work/scope.txt | grep -vcE '^\s*(#|$)'; done`

Lần thứ ba bị T-011 chặn bằng tay lúc dọn cuối task (`2692178`) — sạch nhờ một người nhớ, không
nhờ cơ chế nào.

**Impact:**
Hậu quả không nằm ở hai dòng text thừa mà ở **phiên sau**, tại đúng hai chỗ hệ thống dùng làm tín
hiệu trạng thái:

- **`scripts/check-scope.sh` (Gate 3) chấm bằng scope của task đã xong.** Nó coi *bất kỳ* pattern
  nào là "scope đã khai báo". Phiên sau sửa một file khác ⇒ Gate 3 **đỏ vì lý do sai** — đúng thứ
  ADR-003 gọi là *"dạy người ta bỏ qua gate"*. Hoặc tệ hơn: danh sách cũ tình cờ đủ rộng ⇒ gate
  **xanh** cho một thay đổi chưa ai cho phép.
- **`scripts/brief.sh` khẳng định sai.** Nó in nguyên khối *DECLARED SCOPE* rồi kết luận *"→ a task
  is open. Finish or hand it off before starting another."* Mọi phiên mới mở màn bằng một câu sai
  về trạng thái — trong khi CLAUDE.md §7 dựng cả brief lên để chống đúng chuyện đó.

Đây cũng là hai dòng đầu của bảng bốn lần trong **F-009**: cùng một họ lỗi *commit nuốt thứ task
không được phép chạm*. F-009 sở hữu phía **khối commit**; finding này sở hữu phía **scope còn sót**.

**Decision / Fix:**
Đã dựng cơ chế **2026-08-31 (T-016)**, và đây là điểm chính của finding: luật viết trong CLAUDE.md
§6 và §7.3 **không tự thi hành được**. Ngưỡng §3.8 (*"chỉ thêm cơ chế sau khi cùng một vấn đề tốn
công hai lần"*) đã đạt đúng bằng hai dòng của bảng trên — không sớm hơn.

`scripts/brief.sh` nay phân biệt hai trạng thái và chỉ kêu ở trạng thái hỏng: scope còn pattern
**mà** `work/backlog.md` không có task nào ở *In Progress*. Cảnh báo nêu đích danh `work/scope.txt`
và số pattern còn lại; scope còn pattern **kèm** task *In Progress* là hợp lệ nên vẫn im. Brief
không bao giờ đổi mã thoát (§7.1). Lý do chọn `brief.sh` chứ không phải `check-scope.sh` hay
`gate.sh`: **docs/decisions.md ADR-006**. Ca kiểm: `scripts/brief.test.sh` (B1–B5).

**Related task:**
T-016 (dựng cơ chế) · F-009 (cùng họ lỗi, phía khối commit) · ADR-006

**Status:**
Fixed

---

### F-011 — `0704139 "dsfg"`: cổng chặn được phiên quên viết nội dung commit, nhưng không chặn được người gõ `git commit -m` ngoài phiên

**Problem:**
Ngày **2026-08-31**, giữa lúc T-023 đang hỏi chủ repo ba câu quyết định, toàn bộ cây làm việc
được commit thành `0704139` với subject **`dsfg`** và không có phần thân. Commit đó gộp **ba**
task đã xong nhưng chưa commit — T-016, T-021, T-009 — 10 file, +1006/−97, kèm cả `docs/product.md`
mà không subject nào nhắc tới. Nó đã được đẩy lên `origin/merge_first_time` trước khi ai kịp đọc.

Đây là lần thứ **tư** của họ lỗi *commit không nói gì về chính nó*, sau ba lần ADR-004 đã dẫn làm
bằng chứng (`202e8c4 ádg`, `2692178 sdgf`, `25f0f88 sdfg`). Khác ba lần trước ở một điểm đáng ghi:
lần này **cơ chế đã tồn tại và đã chạy đúng** — `scripts/check-commit-block.sh` (Gate 7, ADR-004)
cùng Gate 7b (ADR-006) đều xanh, và khối commit đúng luật §6.1 cho T-016 **đã được soạn sẵn và đưa
ra trong lượt ngay trước đó**.

**Impact:**
ADR-004 nói thẳng cái mất là gì: *"lý do của một thay đổi không lấy lại được sau khi phiên kết
thúc"*. Cụ thể ở đây:

- **Ba task, một commit** — trái CLAUDE.md §6 *"One task per commit"*. Không revert được T-021 mà
  không revert kèm T-016 và T-009.
- **`brief.sh` in RECENT COMMITS cho mọi phiên mới** (ADR-002). Phiên sau đọc log thấy `dsfg` ở
  đỉnh nhánh và không suy ra được gì; ba task xong hôm đó chỉ còn dấu vết trong `work/backlog.md`.
- **Đã push** ⇒ không sửa được bằng `git commit --amend`. Cùng lý do với `0b3a337` ở F-009, nên
  cùng cách xử: sửa tiến, không viết lại (**ADR-008**).
- Nó cũng chứng minh **ranh giới thật của Gate 7**: cổng sống trong vòng đời một *lượt của phiên*.
  Một người gõ `git commit -m dsfg` ở terminal không đi qua lượt nào cả. Không có hook nào của
  Claude Code đứng ở đó được.

**Decision / Fix:**
ADR-004 mục *Rủi ro đã chấp nhận* đặt sẵn điều kiện kích hoạt: *"Nếu có lần thứ hai một thay đổi
đi vào git mà không có nội dung commit, ghi finding và siết lại."* Finding này là vế **ghi**; vế
**siết lại** là **T-025**, không làm gộp vào T-023 (§3.8: T-023 dọn hậu quả, không dựng cơ chế).

Chỗ siết đúng là chỗ Gate 7 với tay không tới nhưng vẫn chạy được với người gõ tay: một
**`commit-msg` hook của git** trong repo, từ chối subject không có dạng `T-XXX: …` hoặc ngắn hơn
một ngưỡng. Ràng buộc kèm theo, để không lặp lại bài học ADR-003 (*đỏ vì lý do sai*):

- Không lật CLAUDE.md §6: hook **không** tự soạn nội dung, chỉ từ chối cái rỗng nghĩa.
- Phải có đường thoát rõ ràng (`--no-verify`) và nói ra trong chính thông báo lỗi.
- `git` hook không đi theo bản clone; nên `T-025` phải kèm cách cài, nếu không nó chỉ bảo vệ đúng
  một máy.

Bản đồ `0704139` → ba task nó thật sự chứa nằm ngay trong finding này; đó là thứ thay cho việc
sửa lịch sử.

**Lần thứ năm, cùng ngày: `03ffda3 "adg"` (2026-08-31).** Ghi thêm vào đây chứ không mở finding
mới — cùng một cơ chế hỏng, chỉ khác số lần. Nó nuốt **T-023 + T-019** cùng một lúc, cộng
`work/proposals/admin.admiadmin/admin1.md` (2342 dòng) mà không task nào trong hai task đó nhận.
Bản đồ, để log ngừng nói dối (ADR-008):

| Hash | Subject trong log | Nội dung **thật** |
|---|---|---|
| `0704139` | `dsfg` | T-016 + T-021 + T-009. 10 file, +1006/−97 |
| `03ffda3` | `adg` | T-023 + T-019, **cộng** `work/proposals/admin.admiadmin/admin1.md` (+2342, không thuộc task nào). 9 file, +2779/−66 |

Điểm đáng ghi của lần thứ năm: T-023 **đang chạy** khi nó xảy ra, nên chính task đi dọn hậu quả
của `0b3a337` lại bị commit bằng đúng cơ chế nó đang dọn. Đó là bằng chứng mạnh nhất cho **T-025**:
luật viết trong `CLAUDE.md` §6 không chạm tới được cái terminal.

**ĐÓNG 2026-08-31 (T-025) — cổng đã dựng, ở đúng chỗ Gate 7 với tay không tới.**
`scripts/hooks/commit-msg` là hook của **git**, nên nó đứng giữa người gõ tay và git chứ không nằm
trong vòng đời một lượt của phiên. Luật, các phương án đã loại và các rủi ro còn lại ở
`docs/decisions.md` **ADR-010**; cách dùng ở `CLAUDE.md` §6.2. Cả năm subject kể tên trong finding
này (`ádg`, `sdgf`, `sdfg`, `dsfg`, `adg`) đều là ca test trong `scripts/commit-msg.test.sh`, và ca
cuối cùng của test dựng một repo thật rồi gõ `git commit -m "dsfg"` để chấm đúng đường mà F-011 đi
qua.

Bản đồ hash ở trên **ở lại vĩnh viễn**: hai commit kia đã push, ADR-008 nói sửa tiến chứ không viết
lại, nên log vẫn hiển thị `dsfg` và `adg`. Cổng mới không dọn quá khứ, nó chỉ chặn lần thứ sáu.

**Cái cổng này KHÔNG chặn, và ai đọc finding này phải biết:**
- `git commit --no-verify` vẫn đi qua. Cố ý (ADR-003 — cổng không có đường thoát thì bị gỡ chứ
  không được sửa). Nếu `--no-verify` thành thói quen thì đó là finding tiếp theo.
- `.git/` không đi theo `git clone`, nên bản clone mới có file hook mà **không** có hook đang chạy
  cho tới khi ai đó chạy `./scripts/install-hooks.sh`. Không ép được; chỉ nói ra được —
  `scripts/brief.sh` kêu ở mỗi phiên khi chưa cài.
- Nó chấm *rỗng nghĩa*, không chấm *đúng sai*. `T-025: fix stuff` vẫn qua.

**Related task:**
T-023 (phát hiện, ghi lại) · T-025 (siết lại, **xong 2026-08-31**) · F-009 (cùng chỗ hỏng, phía
*danh sách file* thay vì phía *subject*) · ADR-004 (đặt điều kiện kích hoạt) · ADR-008 (luật sửa
tiến) · ADR-010 (cổng được dựng ra sao và vì sao hẹp đến thế)

**Status:**
Fixed

---

### F-012 — Brief cắt mọi danh sách ở 6 mà không nói đã cắt, nên câu hỏi thứ bảy vô hình ngay lúc được viết ra

**Problem:**
`scripts/brief.sh` đặt `MAX_LIST=6` và dùng nó cho **bốn** danh sách: In Progress · Ready · Open
findings · Open unknowns. Mỗi danh sách kết thúc bằng `head -n "$MAX_LIST"`, và **không có dòng nào
nói phần còn lại tồn tại**. Danh sách bảy mục in ra sáu mục, trông y hệt một danh sách sáu mục.

Ngày **2026-08-31** nó xảy ra thật, trong chính lượt sinh ra dữ liệu: T-026 thêm bốn câu hỏi mở vào
`docs/product.md` → *Unknowns*, BA-03 thêm hai câu trong cùng khoảng thời gian, cộng U-005 có sẵn
là **bảy**. Brief in **sáu**. **U-011** — *máy chỉ hiện tổng nhu cầu hay được tự chia mẻ* — không
xuất hiện trong brief của bất kỳ phiên mới nào, kể từ dòng đầu tiên nó được viết ra.

Đây là **lần thứ hai** cùng một hậu quả, khác nguyên nhân. **F-008** là lần thứ nhất: brief đọc mục
*Unknowns* bằng hình dạng dòng nên giấu mất U-005. T-021 đã chữa **cách đọc** (ADR-007), và cách
đọc nay đúng — nó đọc ra đủ bảy mục rồi mới vứt mục thứ bảy đi ở bước in. Chỗ hỏng đã dịch từ
*parser* sang *bộ cắt*, hậu quả thì không đổi.

**Impact:**
Hậu quả rơi đúng vào thứ CLAUDE.md §7 dựng brief lên để chống. Brief là **cơ chế duy nhất** đẩy
danh sách câu hỏi mở vào một phiên bắt đầu từ context rỗng (ADR-002); phiên nào cũng đọc nó trước
chỉ thị đầu tiên. Một câu hỏi không có trong brief là một câu hỏi phiên sau **không biết là mình
đang không biết** — và CLAUDE.md §3.5 thì bắt phiên ấy dừng lại mà hỏi. Không biết có câu hỏi thì
không dừng: nó tự suy ra một câu trả lời, đúng hành vi §3.5 cấm.

Ba chỗ nữa cùng chịu, chưa xảy ra nhưng cùng một dòng mã:
- **Ready** — hiện có 10 dòng chưa tick, brief in 6. Bốn task cuối, gồm cả **BA-12** vừa mở, không
  phiên mới nào nhìn thấy.
- **Open findings** — finding thứ bảy trở đi biến mất, kể cả finding này.
- **In Progress** — ít khi quá 6, nhưng cùng cơ chế.

Cái giá của việc im lặng nặng hơn cái giá của việc cắt. Cắt là quyết định đúng: CLAUDE.md §7.1 nói
brief **trỏ, không chép**, và một brief dài 40 dòng thì không ai đọc. Thứ hỏng là **cắt mà không
nói đã cắt** — người đọc không có cách nào phân biệt "hết rồi" với "còn nữa".

**Decision / Fix:**
**Đã sửa 2026-08-31 bởi T-027.** Ghi ngày 2026-08-31 trong lúc chạy T-026; T-026 **không** chạm
`scripts/` vì hai phiên khác đang chạy song song trong cùng cây làm việc (BA-03, T-025), và T-025
sở hữu `scripts/`.

Cách sửa, đúng bốn ràng buộc dưới đây — **không** phải "đổi `MAX_LIST=6` thành một số to hơn": số
nào cũng có một danh sách vượt qua nó, và lúc đó im lặng vẫn im lặng.

- `scripts/brief.sh` có hàm `emit`: in tối đa N mục, rồi khi có mục bị bỏ lại thì nói ra
  **`→ ĐÃ CẮT: in 6/10 mục. Còn 4 mục nữa chỉ có ở work/backlog.md → Ready.`** — in mấy trên mấy,
  còn mấy, và đọc đủ ở đâu. Cả bốn danh sách đi qua nó.
- Danh sách **bằng hoặc ngắn hơn** ngưỡng không in thêm dòng nào: một dòng "đã in hết" ở mỗi phiên
  là tiếng ồn, và tiếng ồn là thứ làm người ta thôi đọc brief.
- Câu hỏi mở có hằng số riêng, `MAX_UNKNOWNS=12`, đặt cạnh `MAX_LIST=6` với lý do viết ngay ở đó.
  Ca thật của finding này — **bảy** câu mở — nay in đủ bảy, U-011 có mặt. Khi nó *thật sự* bị cắt,
  dòng thông báo nói thẳng hậu quả: phiên không biết mình đang thiếu thì CLAUDE.md §3.5 không dừng
  được nó.
- `scripts/brief.test.sh` có bảy ca mới (C1–C7) cho danh sách **vượt ngưỡng** ở cả bốn danh sách,
  cộng ca "bằng đúng ngưỡng thì im" và ca "bảy câu mở không bị cắt". Mọi ca đều kiểm `exit 0`.

Một thứ tiện thể đúng ra: `$inprog` nay giữ danh sách **đủ**, không phải bản đã cắt — cảnh báo
"scope chưa dọn" hỏi "có task nào đang chạy không", và hỏi câu đó trên một danh sách đã cắt là hỏi
trên nửa sự thật.

Ràng buộc gốc của T-027, giữ lại nguyên văn để đọc ngược:

- Brief **nói ra** phần đã cắt — bao nhiêu mục nữa, ở file nào — thay vì lặng lẽ dừng.
- Danh sách **câu hỏi mở** đáng được đối xử khác ba danh sách kia: nó là thứ §3.5 bắt phiên phải
  biết, và nó ngắn tự nhiên. Cắt nó là quyết định phải nói thẳng, không phải mặc định thừa hưởng
  từ một hằng số dùng chung.
- Không đổi mã thoát. Brief **không bao giờ** chặn (CLAUDE.md §7.1).
- `scripts/brief.test.sh` có ca cho danh sách **dài hơn** ngưỡng — ca hiện có đều dưới ngưỡng nên
  không ca nào bắt được lỗi này.

**Related task:**
T-027 (đã sửa 2026-08-31) · T-026 (phát hiện) · F-008 (lần thứ nhất, phía *cách đọc*; T-021 đã
chữa) · ADR-002 (brief đẩy trạng thái vào mọi phiên) · ADR-007 (hợp đồng hình dạng mục Unknowns)

**Status:**
Fixed (2026-08-31, T-027)

---

### F-013 — Bản xuất khẩu vẫn thiết kế nút `Xong` ở màn trạm, sau khi chủ quán đã bỏ nút ấy

**Problem:**
Ngày **2026-08-31** chủ quán trả lời câu *ai bấm "đã làm xong" và "đã bưng ra bàn"* bằng cách **bỏ
bước ấy đi**: *"bỏ qua bước này, POS sẽ tự cập nhật được bao nhiêu cái cho từng bàn"*
(`master_plan/shop-facts.md` §5.4). Ba trạm `trang_banh`, `gap_banh`, `canh` không bấm gì cả.

`master_plan/prompt-fullstack.md` — bản xuất khẩu để người **ngoài repo** lập kế hoạch full-stack —
vẫn đang nói ngược lại, ở **ba** chỗ:

| Chỗ | Đang viết |
|---|---|
| §3.6, khối *Nhân viên* | `PATCH staff/tasks/:id` (`todo → doing → done`) |
| §3.7, gạch đầu dòng *Màn hình trạm* | *"một task = một thẻ, một nút `Xong`"* |
| §3.7, cùng gạch đầu dòng | *"không hỏi 'Bạn chắc chứ?', thay bằng `Hoàn tác` trong 10 giây"* — `Hoàn tác` cho thao tác nào, khi không còn thao tác nào |

Cả ba viết trước ngày 2026-08-31 và đúng vào lúc viết. Chúng sai **từ lúc chủ quán trả lời**, không
phải từ lúc ai đó phát hiện.

**Impact:**
Đây là **loại thứ ba** của cùng một họ, sau F-005 (dữ kiện đổi, tài liệu khung còn nói cũ) và
F-007 (pointer chết trong bản xuất khẩu). Điểm chung của cả ba: **người đọc bản xuất khẩu đứng
ngoài repo** — họ không `grep` được, không thấy `shop-facts.md` §5.4, không biết có một lời chốt
sau đó. Họ đọc §3.6 và §3.7 rồi dựng đúng thứ được viết.

Cái giá cụ thể nếu không sửa: một endpoint và một màn hình được làm ra cho một thao tác **không ai
thực hiện**. Nút đứng đó, không ai bấm, nên mọi con số phía sau nó — *"bàn này đã được mấy cái"*,
*"còn thiếu gì"* — đứng im. Và vì màn hình *trông* như đang chạy, chỗ hỏng chỉ lộ ra khi quán đã
đông khách.

Nặng hơn F-005 ở một điểm: F-005 làm người ta ghi **sai một con số**; cái này làm người ta **xây
một cơ chế cho một actor không tồn tại**, rồi mọi thứ dựng trên cơ chế ấy đều phải làm lại.

**Decision / Fix:**
Chưa sửa `master_plan/prompt-fullstack.md`. Ghi ngày 2026-08-31 trong lúc chạy **T-029** (viết
`docs/architecture.md`); T-029 không nhận thêm file vào scope vì ba phiên khác đang có thay đổi
chưa commit trong cùng cây làm việc.

`docs/architecture.md` §1.1 nay nói thẳng luật đúng — **POS là nơi duy nhất ghi tiến độ; màn trạm
chỉ đọc** (`docs/decisions.md` **ADR-011**) — và nêu đích danh ba chỗ của bản xuất khẩu đang sai.
Việc sửa chính bản xuất khẩu là **T-031**.

Ràng buộc cho T-031, để nó không sửa thành một lỗi khác:

- Trạm `don_ban` **vẫn có** một thao tác (bấm *đã dọn*). "Bỏ nút ở bếp" là ba trạm, không phải bốn.
- Bỏ `PATCH staff/tasks/:id` thì phải trả lời **cái gì thay nó** — `docs/architecture.md` §1.1 nói
  là POS; đừng chỉ xoá dòng rồi để trống.
- Ba luật hiển thị còn lại của §3.7 (chữ to · cũ nhất lên đầu · màu theo thời gian chờ) **vẫn
  đúng**, đừng xoá kèm.
- Không sửa `prompt/maintenance/` — đó là ghi chép lịch sử của các task đã chạy
  (cùng lý lẽ T-028 đã dùng).

**Đã sửa — T-031, 2026-08-31.** Cả ba chỗ, và cả bốn ràng buộc trên đều giữ:

| Chỗ | Nay viết |
|---|---|
| §3.6, khối *Nhân viên* | `PATCH staff/tasks/:id` **bị gỡ**; `GET staff/tasks?station=` đánh dấu **chỉ đọc**; thêm `POST staff/sessions/:id/served` — **POS** ghi đã phục vụ |
| §3.6, ngay dưới khối | một khối *Luật ghi* **tự đứng**: chỉ POS ghi · không có vòng `todo → doing → done` · ngoại lệ duy nhất là `don_ban` bấm *đã dọn* |
| §3.7, *Màn hình trạm* | ba trạm bếp là **màn chỉ đọc**, thẻ **tự biến mất** khi POS ghi đã phục vụ; ba luật hiển thị + số bàn to nhất **giữ nguyên** |
| §3.7, `Hoàn tác` 10 giây | **chuyển** sang gạch đầu dòng mới *Màn dọn bàn* — nơi còn một thao tác thật, thay vì đứng ở màn không còn nút nào |

Cái quan trọng nhất không phải việc xoá: **luật ghi nay nằm trong chính bản xuất khẩu**, không phải
ở một pointer trỏ về `docs/architecture.md`. Đó là điểm chung của cả họ F-005 / F-007 / F-013 —
người đọc đứng **ngoài** repo — nên bản vá phải tự đứng được trong file họ cầm.

Bốn pointer nói *"bản xuất khẩu còn sai"* được sửa trong cùng thay đổi (CLAUDE.md §7.2):
`docs/architecture.md` §1.1 và §5, `docs/decisions.md` ADR-011 (*Rejected alternatives* và
*Applies to*). `master_plan/shop-facts.md` không đổi một chữ — dữ kiện chưa bao giờ sai, chỉ bản
chép sai. `prompt/maintenance/` giữ nguyên theo ràng buộc thứ tư.

**Chỗ còn hở, cố ý:** tên `POST staff/sessions/:id/served` là **thiết kế**, không phải dữ kiện —
`docs/architecture.md` §8 cố ý không đặt tên bảng/cột/endpoint, và *"đã phục vụ bao nhiêu cho từng
bàn"* vẫn nằm trong danh sách sáu chỗ 16 bảng chưa với tới. Pha System Design đổi tên nó thì đổi,
miễn giữ đúng luật: **người ghi là POS**.

**Related task:**
T-031 (đã sửa bản xuất khẩu, 2026-08-31) · T-029 (phát hiện, viết `docs/architecture.md`) ·
T-028 (ghi lời chốt 2026-08-31 sinh ra mâu thuẫn này) · F-005 · F-007 (cùng họ, cùng chỗ đọc) ·
ADR-011

**Status:**
Fixed (2026-08-31, T-031)

---

### F-014 — Cảnh báo "scope bẩn" của brief bảo phiên mới XOÁ, trong khi chủ thật của scope đang chạy song song

**Problem:**
`scripts/brief.sh` in cảnh báo này khi `work/scope.txt` còn pattern mà `work/backlog.md` không có
task nào ở *In Progress*:

> *"Scope của task đã xong chưa được dọn. **Dọn nó TRƯỚC khi bắt task mới**"*

Cảnh báo đọc trạng thái **lúc phiên bắt đầu**, và nó không phân biệt được hai thứ trông giống hệt
nhau trong một file phẳng:

| Cùng một hình dạng | Nhưng phải xử ngược nhau |
|---|---|
| Pattern của task **đã xong**, chưa commit | giữ lại — gỡ sớm là Gate 3 đỏ (đúng như chính scope.txt tự dặn) |
| Pattern của một phiên **đang chạy song song**, vừa khai xong | **không được chạm** — xoá là cướp scope của người ta |

Ngày **2026-09-01**, phiên chạy BA-04 nhận cảnh báo ấy (38 pattern, không task nào In Progress),
làm đúng thứ được bảo, và **xoá mất khối scope của hai phiên T-027 và T-031 đang chạy trong cùng
cây làm việc**. Ba khối được dựng lại ngay sau đó, mỗi khối ghi rõ nó là bản dựng lại và có thể
hẹp hơn bản gốc; hai phiên kia tự sửa lại khối của mình.

**Impact:**
Đây là lần **thứ hai** của cùng một hậu quả, và lần này nguyên nhân nằm ở **máy**, không ở người:

- Lần đầu (2026-08-31, T-019 + T-023 chạy song song) là **người** suýt ghi đè; bài học được ghi ở
  `work/backlog.md` → *Ready* — *"phiên vào sau phải THÊM khối của mình chứ đừng ghi đè"* — cùng họ
  với **F-010**.
- Lần này **brief chủ động ra lệnh xoá**. Một bài học nằm trong `work/backlog.md` không thắng được
  một câu mệnh lệnh in ra ở đầu mỗi phiên: phiên mới đọc brief trước, và brief nói "dọn nó TRƯỚC".

Cái giá: Gate 3 chấm việc của phiên khác bằng scope của mình (đúng thứ **F-010** mô tả), và trong
ca xấu hơn ca đã xảy ra — phiên kia commit trong lúc scope của nó đang bị xoá — `git add` theo một
scope sai sẽ đưa file lạ vào commit, tức lại là **F-009**.

**Decision / Fix:**
Chưa sửa `scripts/brief.sh`. Ghi ngày 2026-09-01 trong lúc chạy **T-036**; sửa script là **T-035**,
để riêng vì nó chạm `scripts/` và cần ca kiểm mới trong `scripts/brief.test.sh`.

Ràng buộc cho T-035, để nó không sửa thành một lỗi khác:

- **Đừng bỏ cảnh báo.** Ca nó bắt được là ca thật và đã cứu nhiều phiên: scope của task đã xong,
  không ai dọn (`work/findings.md` **F-010**, `docs/decisions.md` ADR-006).
- **Đổi lời, không đổi điều kiện.** Câu mệnh lệnh phải là *"THÊM khối của bạn vào cuối; chỉ gỡ khối
  nào ghi rõ đã commit"* — chứ không phải *"dọn nó TRƯỚC khi bắt task mới"*.
- **Brief không được tự đoán có phiên nào đang chạy.** Nó không có cách nào biết, và một cảnh báo
  đoán sai còn tệ hơn cảnh báo hiện tại. Nó chỉ được **nói ra rằng nó không biết**.
- Nếu muốn máy phân biệt được thật thì phải đổi **hình dạng của `work/scope.txt`** (mỗi khối có
  dòng chủ + ngày, brief đọc theo cấu trúc như đã làm với *Unknowns* ở ADR-007) — đó là một quyết
  định riêng, cần ADR, **không** gấp vào T-035 mà không hỏi.

**Lần thứ ba, cùng ngày: `ffc2997` nuốt nguyên một task đang viết dở (2026-09-01).** Ghi thêm vào
đây chứ không mở finding mới, vì nguyên nhân gốc y hệt: **nhiều phiên chạy trên cùng một cây làm
việc**. Lần này hậu quả không rơi vào `work/scope.txt` mà rơi vào **lịch sử git** — đúng ca xấu hơn
mà mục *Impact* ở trên đã đoán trước.

Diễn biến: phiên **BA-06** đang viết `docs/product.md` §4 (mục *Giá và thanh toán*, ~290 dòng) thì
một phiên song song commit hai task của nó. `git add docs/product.md` lấy **cả file**, mà file lúc
ấy đã mang sẵn §4 chưa xong của phiên khác.

*Bản đồ hash → nội dung thật:*

| Hash | Subject | Nội dung thật |
|---|---|---|
| `c5540e2` | `T-036: S-4 có lời giải…` | đúng T-036 |
| `53f58de` | `T-037: U-017 và U-018 đóng…` | đúng T-037 |
| `ffc2997` | `T-036 + T-037: S-4, U-017 và U-018 đóng; mục Unknowns rỗng` | **T-036 + T-037 CỘNG toàn bộ `docs/product.md` §4 của BA-06** (+322 dòng ở `docs/product.md`, +15 ở `work/backlog.md`). Thân commit không nhắc BA-06 một chữ |

Hai chỗ subject và thân commit `ffc2997` **nói sai về chính nó**, và cả hai đều đánh lừa được phiên
sau:

- Nó ghi *"mục Unknowns rỗng"*. Cây mà nó commit **không** rỗng: chính nó mang **U-019** và
  **U-020** — hai câu BA-06 vừa mở — vào lịch sử dưới dạng gạch đầu dòng đang mở.
- Ai chạy `git log` để tìm §4 đến từ đâu sẽ đọc ra *"T-036 + T-037"*, tức hai task **không liên
  quan gì** tới giá và thanh toán. `git blame docs/product.md` cũng trỏ về đó.

**`ffc2997` đã push lên `origin/merge_first_time` trước khi BA-06 phát hiện ra**, nên `ADR-008`
đóng đường sửa lại: **sửa tiến, không viết lại**. Bản đồ hash ở trên là bản sửa tiến, và nó **ở lại
vĩnh viễn** — cùng lý do với bản đồ hash ở F-011.

⇒ **Bài học thêm, và nó không nằm trong T-035.** T-035 sửa *lời cảnh báo của brief*; ca này thì
brief không dính dáng gì. Cái hỏng là **`git add <file>` lấy cả file, không lấy được "phần của
tôi"** — nên trong một cây có nhiều phiên, *một task một commit* (CLAUDE.md §6) không phải thứ kỷ
luật giữ được, mà là thứ **cách làm việc** phải giữ. Hai đường ra, chọn đường nào cũng được nhưng
phải chọn:

- **Không chạy hai phiên trên cùng một cây.** Phiên thứ hai làm trong `git worktree` riêng. Đây là
  đường duy nhất thật sự đóng được cả F-014 lẫn ca này.
- **Hoặc: trước khi commit, đọc `git diff --cached` và đối chiếu với `work/scope.txt` của MÌNH.**
  Gate 7b (`ADR-006`) đã làm đúng việc này cho khối commit do phiên viết ra — nhưng nó không chạy
  khi người ta gõ `git add` rồi `git commit` thẳng trong terminal, giống hệt khoảng trống mà
  **F-011** mô tả và Gate 8 chỉ bịt được một nửa (Gate 8 chấm *subject*, không chấm *nội dung*).

**Lần thứ tư, vẫn cùng ngày: `30abf8f` nuốt dòng *In Progress* của BA-07 (2026-09-01).** Cùng cơ
chế với lần thứ ba, nên mục này chỉ ghi phần **mới**:

- Phiên BA-07 khai scope, chuyển dòng task của mình từ *Ready* xuống *In Progress* trong
  `work/backlog.md`, rồi bắt đầu viết §5. Một phiên song song (T-038) `git add work/backlog.md` và
  commit — **cả file**, gồm cả dòng vừa xuất hiện của BA-07.
- Commit ấy là `30abf8f`, subject **`BA-06: docs/product.md §4 chốt quy tắc giá và thanh toán`** —
  một subject **trùng chữ** với `3f579f9` đã có trước đó. Nên lịch sử nay có **hai** commit tên
  BA-06, và cái thứ hai chứa việc của **ba** task: phần còn lại của BA-06, phần backlog của T-038,
  và một dòng của BA-07.
- Cái khác so với lần thứ ba, và là lý do lần này vẫn đáng ghi: lần thứ ba nuốt **nội dung đang
  viết dở**; lần này nuốt **trạng thái của một task đang chạy**. Hậu quả nhẹ hơn — dòng vẫn đúng,
  vẫn nằm đúng chỗ — nhưng nó phá đúng thứ `work/backlog.md` dùng để trả lời câu *"ai đang làm
  gì"*: `git log` nói dòng ấy do phiên BA-06 tạo ra, trong khi phiên tạo ra nó là BA-07.
- ⇒ **Bốn lần trong hai ngày, ba lần trong một ngày.** Đường ra thứ nhất ở trên — *phiên thứ hai
  làm trong `git worktree` riêng* — nay không còn là một trong hai lựa chọn ngang nhau nữa: đường
  thứ hai (đọc `git diff --cached` trước khi commit) đã được viết ra sau lần thứ ba và **vẫn không
  chặn được lần thứ tư**, vì nó dựa vào việc người commit nhớ làm.

**Related task:**
T-035 (sửa `brief.sh`) · T-036 (phát hiện, ghi finding) · BA-04 (phiên gây ra sự cố lần 1, entry có
mục *Sự cố trong lúc chạy*) · **BA-06 (phiên bị nuốt ở lần 3, entry có mục *Sự cố trong lúc
chạy*)** · F-010 (scope quên dọn — cùng file, ngược chiều) · F-009 (commit theo scope sai) ·
**F-011 (cùng khoảng trống: commit gõ thẳng trong terminal không qua phiên nào)** · ADR-006
(Gate 7b + cảnh báo scope) · **ADR-008 (đã push thì sửa tiến — vì sao `ffc2997` không được viết
lại)**

**Đóng 2026-09-07, T-035.** Bốn ràng buộc ở *Decision / Fix* trên đều đã áp dụng vào
`scripts/brief.sh`: câu ra lệnh **"Dọn nó TRƯỚC khi bắt task mới"** đổi thành **"THÊM khối của bạn
vào CUỐI file; chỉ gỡ khối nào ghi rõ đã commit"**, cộng một câu nói thẳng brief **không có cách
nào biết** có phiên khác đang chạy song song hay không — đúng ràng buộc thứ ba, và không đổi điều
kiện kích hoạt cảnh báo (ràng buộc thứ hai) hay hình dạng `work/scope.txt` (ràng buộc thứ tư, vẫn
để ngỏ cho một ADR riêng nếu sau này cần). Ca hồi quy mới ở `scripts/brief.test.sh` (B1b) xác nhận
cả ba: còn lời THÊM khối, hết lời ra lệnh xoá cũ, có câu "không có cách nào biết". **Đóng phần
`scripts/brief.sh`.** Ba lần thứ hai/ba/tư mô tả ở trên (commit nuốt việc của phiên khác) vẫn chưa
có gate nào chặn — đó là khoảng trống F-011 và F-025 đã ghi, không phải việc của T-035.

**Status:**
Fixed

---

**Lần thứ năm, và lần đầu va vào một MÃ chứ không vào file (2026-09-15).** Hai phiên đóng hai
unknown khác nhau trong cùng `docs/product/99-unknowns.md`, cùng lượt: phiên **T-074** (đóng
`U-045`) và phiên **T-075** (đóng `U-050`). Cả hai đều cần mở một câu mới, cả hai đều đếm mã đang
có rồi chọn **`U-051`** — mã kế tiếp, đúng theo cách mọi phiên vẫn chọn. Phiên T-075 phát hiện lúc
đọc lại file: `U-051` trong file **không** phải câu mình vừa viết, mà là câu của T-074 vừa ghi
xuống giữa hai lượt tool của mình; nó đổi câu của mình sang **`U-052`**.

- **Cái mới so với bốn lần trên:** bốn lần trước va vào **file** (`work/scope.txt`,
  `work/backlog.md`, `docs/product.md`) và hậu quả nằm ở lịch sử git. Lần này va vào **không gian
  mã định danh** — thứ không có file riêng, không cổng nào giữ, và mỗi phiên cấp phát bằng cách
  **đọc rồi cộng một**. Hai phiên đọc cùng một trạng thái thì cấp trùng, y hệt hai `T-070` đã xảy
  ra 2026-09-08.
- **Vì sao nguy hơn một va chạm file:** file va nhau thì `git` kêu. Mã va nhau thì **không ai kêu**
  — hai câu hỏi khác nhau cùng mang `U-051`, và mọi pointer trỏ vào nó (`shop-facts.md`,
  `backlog_AD.md`, `admin-questions.md`) sau đó trỏ đúng một nửa. Gate 1c chấm *trạng thái* của một
  mã (đóng mà còn bị trích như đang mở), **không** chấm một mã bị cấp hai lần.
- **Cái đã cứu lần này là thói quen, không phải cổng:** phiên T-075 `grep` lại `U-05[1-9]` **sau**
  khi viết chứ không chỉ trước khi viết. Đó là cách duy nhất hôm nay bắt được ca này.
- ⇒ Cùng một kết luận với bốn lần trên, nay thêm một bằng chứng: chừng nào nhiều phiên còn chung
  một cây làm việc, **mọi thứ được cấp phát bằng "đọc rồi cộng một" đều va** — mã task `T-XXX`
  (2026-09-08), nay mã unknown `U-XXX`. Đường ra vẫn là `git worktree` riêng cho phiên thứ hai;
  đường vá tạm là **grep lại mã ngay trước khi giao khối commit**.

**Lần thứ sáu, và đường xoá là `git checkout --`, không phải một lần ghi đè (2026-09-20).** Phiên
**ADM-21** chạy song song với phiên **T-081** (sổ mô tả pha 2). ADM-21 khai khối của mình đúng luật
— **thêm** xuống cuối, không đụng khối ai — nhưng khi dọn, nó chạy
`git checkout -- work/scope.txt` để đưa file về đúng bản `HEAD` comment-only. Lệnh ấy **xoá cả khối
của T-081**, thứ vừa được khai giữa hai lượt tool của ADM-21. T-081 dựng lại khối của mình và để
lại một dòng ghi chú ngay trong file.

- **Cái mới so với năm lần trên:** bốn lần đầu là **ghi đè** (viết cả file), lần thứ năm là **va mã
  định danh**. Lần này là một lệnh git **đúng theo mọi nghĩa khác** — `git checkout -- <file>` là
  cách chuẩn để bỏ thay đổi cục bộ của một file — nhưng trên `work/scope.txt` nó **luôn** xoá sạch
  mọi khối của mọi phiên, vì bản `HEAD` của file này theo thiết kế chỉ có comment (**ADR-043** ·
  **F-020**). Nói cách khác: **hình bất biến giữ cho scope không bị commit cũng biến mọi lệnh
  "khôi phục file" thành một lệnh "xoá scope của tất cả các phiên"**.
- **Vì sao nó lọt:** phiên đang làm một việc *dọn dẹp*, không phải một việc *ghi*. Luật hiện có —
  brief nói *"THÊM khối của bạn; chỉ gỡ khối nào ghi rõ đã commit"* và chính `work/scope.txt` tự
  dặn *"đừng ghi đè khối của phiên khác"* — đều viết về **cách ghi**, nên không câu nào đọc thành
  một lệnh cấm cho `git checkout`.
- **Cái đã cứu lần này vẫn là thói quen, không phải cổng:** phiên T-081 đọc lại file và dựng lại
  khối của nó. Không cổng nào kêu — Gate 3 xanh cả trước lẫn sau khi một khối biến mất, vì nó chỉ
  hỏi *"thay đổi có nằm trong scope đã khai không"*, không hỏi *"scope vừa mất khối của ai"*.
- ⇒ **Luật đọc được cho mọi phiên sau, cho tới khi có `git worktree` riêng:** trên
  `work/scope.txt`, **chỉ sửa bằng cách thêm hoặc xoá đúng khối của mình**. Không
  `git checkout --`, không `git restore`, không ghi lại cả file — ba lệnh ấy trên file này đều là
  *xoá scope của tất cả*.

### F-015 — Đóng một unknown chỉ sửa chỗ câu trả lời rơi vào, không sửa chỗ câu hỏi được NHẮC TỚI

**Date:** 2026-09-02 · phát hiện khi chạy **BA-10** (đọc §4 và §6 để viết ADR-022 và ADR-017)

**Problem:**
`docs/product.md` đang giữ **ba** câu nói về một unknown **đã đóng** như thể nó còn mở — và **hai
trong ba** nói **ngược** với luật đã chốt ở mục khác của **chính file ấy**. Không phải lỗi trình
bày: đây là ba chỗ một phiên mới sẽ đọc và làm theo.

| # | Dòng | Câu đang có | Sự thật hôm nay |
|:--:|---|---|---|
| 1 | **§4.9**, dòng **1195–1196** | *"**Riêng phần VietQR thì buổi tối quán lấy gì ra đối chiếu là câu CHƯA CHỐT** — xem **U-019**."* | **U-019 đóng 2026-09-01**: nguồn đối chiếu là **tin nhắn báo có** — và nó nằm ngay **bảng ba nguồn ở đầu cùng mục ấy**, cách 25 dòng phía trên |
| 2 | **§6 dòng 7**, dòng **1564** | *"**Ranh giới trên còn mở:** `Hoàn thành → Huỷ` **hôm nay bị từ chối** — **U-022**"* | **U-027 đóng 2026-09-02**: `Hoàn thành → Huỷ` **hợp lệ**, và §5.2 dòng **1306** đã có đúng dòng ấy. Câu này nói **ngược** |
| 3 | **§6**, dòng **1588** | *"sửa được ở bất kỳ trạng thái nào (…); **không cần đường `Hoàn thành → Huỷ`**"* | Cùng lời chốt trên: đường ấy **có**, và quầy **chọn** giữa sửa và huỷ theo từng ca | 

**Cách đo lại, chạy được:** khoanh vùng thân tài liệu (mọi thứ **trước** mục *Đã có lời giải*), rồi
tìm các `U-XXX` đã đóng đứng cạnh ngôn ngữ còn-mở:

```bash
S=$(grep -n '^<a id="da-co-loi-giai">' docs/product.md | cut -d: -f1)
awk -v s=$S 'NR<s && /U-0[0-9][0-9]/ && (/CHƯA CHỐT/||/chưa chốt/||/còn mở/||/đang chờ/||/bị từ chối/)' docs/product.md
```

Lệnh này ra đúng ba dòng trên ngày 2026-09-02. Nó **không** báo động giả với những chỗ nhắc `U-XXX`
để **ghi công** một lời chốt (*"chủ quán chốt 2026-09-01, trả lời U-019"*) — kiểu nhắc ấy có hơn 40
chỗ trong file và đều **đúng**. Ranh giới là **thì của câu**, không phải sự có mặt của cái ID.

**Impact:**
Ba chỗ này hỏng theo hai kiểu khác nhau, và kiểu thứ hai đắt hơn nhiều:

- **Chỗ 1 — làm mở lại một câu đã đóng.** Phiên sau đọc §4.9 sẽ thấy một câu hỏi đang treo, trong
  khi brief nói *Unknowns rỗng*. Hai owner nói ngược nhau ⇒ hoặc phiên ấy **đi hỏi lại chủ quán một
  câu đã trả lời** (mất một lượt hỏi, và làm chủ quán mất tin vào việc mình đã nói), hoặc nó tin
  brief và **không bao giờ biết tài liệu đang sai**.
- **Chỗ 2 và 3 — dạy sai một luật nghiệp vụ.** `docs/product.md` là **owner** của quy tắc nghiệp vụ
  (CLAUDE.md §2). Một phiên System Design đọc §6 dòng 7 sẽ **dựng hàng rào chặn `Hoàn thành → Huỷ`**
  — đúng cái chủ quán vừa nói là **được phép**, và đúng thứ CLAUDE.md §3.5 cấm (*sản phẩm không tự
  dựng hàng rào ở chỗ chủ quán cố ý không đặt*). Sai theo chiều **chặt hơn thực tế**, tức là chiều
  không ai phàn nàn cho tới khi quán cần huỷ một đơn đã trao và phần mềm không cho.

**Vì sao không cổng nào bắt được, và đây là phần đáng giữ nhất:**

- **Gate 1b** chấm *đường dẫn có mở được không*, không chấm *câu này còn đúng không*. Cả ba dòng
  đều không chứa đường dẫn nào hỏng.
- **`scripts/brief.sh`** chỉ đọc **mục *Unknowns*** (ADR-007). Ba dòng trên nằm ở §4 và §6, ngoài
  vùng brief đọc — và brief đang **đúng** khi im lặng: U-019, U-022, U-027 đều đã đóng thật.
- **Chính vì mục *Unknowns* sạch** mà lỗi này sống được. Cổng duy nhất là câu CLAUDE.md §7.2 —
  *"sau khi đổi một fact, `grep -rn` cho cái gì trỏ tới nó"* — và nó là **luật dựa vào trí nhớ**,
  đúng loại `work/findings.md` **F-001** đã ghi là hỏng.

**Cơ chế sinh ra nó, viết ở dạng chung vì nó sẽ lặp lại:**
Đóng một unknown là **hai** việc, và phiên nào cũng chỉ nhớ việc thứ nhất.
1. Ghi **câu trả lời** vào chỗ nó thuộc về — `shop-facts.md`, bảng §5.2, mục *Đã có lời giải*. ✅
2. Sửa mọi chỗ **nhắc tới câu hỏi** — thường ở **mục khác**, do **task khác** viết, từ **ngày
   khác**. ❌

Ba chỗ trên là bằng chứng: câu trả lời U-019 rơi vào **§4.9 đầu mục** và §7.1, còn câu nhắc nằm ở
**§4.9 cuối mục** — cùng mục mà vẫn sót. U-027 rơi vào **§5.2** và §5.6, còn câu nhắc nằm ở **§6**,
do **BA-08** viết. Khoảng cách giữa hai chỗ càng lớn thì xác suất sót càng cao, và không ai đo được
khoảng cách ấy lúc đang sửa.

⇒ Đây là **loại thứ hai của F-001**: F-001 nói *hai file giữ hai bản của một sự thật*; đây là **một
file giữ hai đời của cùng một sự thật**, và đời cũ không chết vì không ai nhìn lại nó.

**Decision / Fix:**
**BA-10 cố ý không sửa.** §1–§8 của `docs/product.md` là nội dung nghiệp vụ đã chốt, nằm ngoài scope
prompt `prompt/BA/09-decisions-assumptions-L2.md` (mục *Không được sửa*). **BA-11** có sẵn luật cho
đúng ca này — *thấy sai/thiếu thì **không tự sửa**: ghi finding và mở lại task BA tương ứng* — nên
finding này là đầu vào của BA-11, không phải một việc bị bỏ quên.

Ba việc cụ thể cho phiên sửa:
1. Dòng 1195–1196: xoá, hoặc viết lại thành *"U-019 đã đóng 2026-09-01 — nguồn thứ ba là tin nhắn
   báo có, xem bảng đầu mục."*
2. Dòng 1564 (§6 dòng 7): bỏ *"Ranh giới trên còn mở"*, ghi `Hoàn thành ⇒ Huỷ` vào danh sách
   chuyển tiếp hợp lệ của dòng ấy, trỏ §5.2 và **ADR-017**.
3. Dòng 1588: đổi *"không cần đường `Hoàn thành → Huỷ`"* thành *"quầy chọn giữa **sửa** và **huỷ**
   theo từng ca"*.

**CẬP NHẬT 2026-09-03 (BA-11, hai lượt đọc context sạch của Gate 6) — bốn chỗ, không phải ba, và
ba dòng số ở trên đã chuyển nhà.**

Ba dòng `docs/product.md` 1195 / 1564 / 1588 nay sống ở file con của DOC-1 (2026-09-02). Địa chỉ
đọc được hôm nay, đã kiểm từng chỗ:

| # | Nhà hôm nay | Trạng thái |
|:--:|---|---|
| 1 | `docs/product/0-ba/ban-hang/04-gia-thanh-toan.md` §4.9, dòng **313–314** | **còn nguyên** |
| 2 | `docs/product/0-ba/ban-hang/06-ngoai-le.md` §6.1 dòng 7, dòng **42** | **còn nguyên** |
| 3 | `docs/product/0-ba/ban-hang/06-ngoai-le.md` §6.2, dòng **66** | **còn nguyên** |
| **4** | `docs/product/0-ba/ban-hang/01-actors-pham-vi.md` §1.2, dòng **78–79** | **MỚI — F-015 chưa từng biết** |

**Chỗ thứ tư:** *"Với đơn khách **đã chọn trả trước** thì chưa rõ ai bấm xác nhận và vào lúc nào —
xem **U-005** ở *Unknowns*, **chưa ai trả lời**."* — **U-005 đóng 2026-08-31**: POS xác nhận
**lúc nhận tiền**, và người bấm là **người đứng quầy**. Lời giải nằm ở `shop-facts.md` §6.3, và
**hai mục khác của chính bộ tài liệu này** — §3.2.5 và §4.6 — đã viết đúng nó. Đây là chỗ **đắt
thứ hai** sau §6.1 dòng 7: nó nói *"chưa rõ ai bấm"* về đúng một thao tác **chạm tiền**, và nó
nằm ở §1, mục đầu tiên mọi phiên đọc.

**Và đây là phần đáng giữ nhất của lần cập nhật này: CÂU `awk` ĐO LẠI Ở TRÊN BẮT ĐƯỢC 2 TRONG 4.**
Chạy lại nó hôm nay trên `docs/product/0-ba/`, hai chỗ **lọt**, mỗi chỗ vì một lý do khác nhau — và
cả hai lý do đều sẽ lặp lại:

- **Chỗ 1 lọt vì XUỐNG DÒNG.** Câu ở §4.9 gói lại ở cột ~100 và cụm từ khoá bị cắt làm đôi:
  `…là câu CHƯA` ở cuối dòng 313, `CHỐT** — xem **U-019**` ở đầu dòng 314. `grep`/`awk` đọc theo
  **dòng**, nên không dòng nào chứa cả `CHƯA CHỐT` lẫn `U-019`. Tài liệu này gói dòng ở mọi đoạn
  văn ⇒ **mọi** bộ lọc theo dòng đều có xác suất này, không riêng câu trên.
- **Chỗ 3 lọt vì KHÔNG CÓ MÃ.** Dòng 66 viết *"không cần đường `Hoàn thành → Huỷ`"* — không mang
  `U-XXX` nào, nên vế `/U-0[0-9][0-9]/` loại nó ngay. Chính F-015 tìm ra chỗ này bằng **đọc**, không
  bằng lệnh; bảng trên vẫn kể nó như thể lệnh bắt được.
- **Chỗ 4 lọt vì TỪ KHOÁ THIẾU.** Nó viết *"chưa rõ"* và *"chưa ai trả lời"*, không viết
  `CHƯA CHỐT` / `còn mở` / `bị từ chối`. Thêm hai từ ấy vào danh sách thì nó hiện ra ngay.

⇒ **Bài học chung, và nó rộng hơn F-015:** một câu `grep` viết ra **cùng lúc** với ba ca đã biết
thì nó mô tả **ba ca ấy**, không mô tả **loại lỗi**. Nó sẽ báo xanh cho ca thứ tư — đúng hình dạng
`work/findings.md` **F-017**, chỉ khác là ở đây bộ lọc không rỗng mà **hụt**. Ai dựng cổng cho mục
này (xem đoạn dưới) thì đừng chép câu `awk` trên: nó là **cách đo một lần**, không phải một cổng.

**Bốn việc sửa nay thuộc `work/backlog.md` → BA-13** (mở 2026-09-03). BA-11 tìm ra chỗ thứ tư
nhưng **không sửa chỗ nào**: §1–§7 nằm trong mục *Không được sửa* của
`prompt/BA/10-acceptance-scenarios-L2.md`. Vì sao gom vào **một** task mới thay vì mở lại BA-01,
BA-06 và BA-08: cả ba task ấy **đúng vào ngày chúng chạy**, và bốn câu trên hỏng **về sau**, do
T-038 · T-042 · T-043 đóng unknown mà không quét chỗ nhắc tới câu hỏi — tức đúng cái cơ chế mục
này mô tả. Đẩy ba dòng `Done` về `Ready` là ghi nợ vào tên lượt không gây ra nợ.

**Đây là lần đo thứ HAI** (lần một: BA-10, 2026-09-02). Đoạn dưới viết lúc mới có lần một; nó nói
*"nếu nó lại ra kết quả sau một lượt đóng unknown khác, đó là lần hai và lúc ấy hãy dựng cổng"*.
Điều kiện ấy **nay đã đủ** — và lần hai còn nặng hơn lần một vì nó cho thấy chính công cụ đo cũng
hụt. ⇒ Dựng cổng là việc của **BA-13**, và cổng ấy phải bắt được **cả bốn** chỗ trên, kể cả chỗ
xuống dòng và chỗ không mang mã.

**Chưa đề xuất cổng mới.** CLAUDE.md §3.8: một luật/hook/test chỉ được dựng sau khi cùng một vấn đề
đã trả giá **hai** lần. Đây là lần **một** được đo. Lệnh `awk` ở trên đủ để lần sau đo lại trong 5
giây; nếu nó lại ra kết quả sau một lượt đóng unknown khác, đó là lần hai và lúc ấy hãy dựng cổng
(chỗ tự nhiên: thêm một bước vào `scripts/check-links.sh`, hoặc một `scripts/*.test.sh`).

**ĐÃ SỬA VÀ ĐÃ DỰNG CỔNG — 2026-09-03, BA-13.** Cả bốn chỗ nay nói đúng lời chốt: §1.2 ghi
*người đứng quầy bấm lúc nhận tiền* (U-005) · §4.9 ghi *đối chiếu bằng tin nhắn báo có* (U-019) ·
§6.1 dòng 7 và §6.2 ghi `Hoàn thành` ⇒ `Huỷ` là **hợp lệ** (U-027).

**Lượt đo thứ ba, và lần này bằng máy:** `scripts/check-doc-status.sh` (Gate 1c, `docs/decisions.md`
**ADR-032**), chạy ở **mọi** lượt qua `scripts/gate.sh`. Kết quả đo hai chiều, dán từ lần chạy thật:

- **Trên cây trước khi sửa** (bản `git archive HEAD`, cùng script): **ĐỎ, 8 báo động** — trong đó
  đủ **cả bốn** chỗ của mục này (`01-actors-pham-vi.md:77` · `04-gia-thanh-toan.md:311` ·
  `06-ngoai-le.md:42` · `06-ngoai-le.md:65`) cộng hai dòng bảng của **F-021**.
- **Trên cây sau khi sửa:** **XANH** — 1213 khối, 29 mã `U-XXX`, 21 chuyển tiếp hợp lệ.

**Hai chỗ câu `awk` cũ để lọt, nay bắt được — và bắt bằng đường khác, không bằng cách thêm từ khoá:**

- **Chỗ 1 (xuống dòng).** Script gộp một đoạn văn / một ô bảng / một gạch đầu dòng thành **một
  khối** rồi mới chấm, nên cụm bị cắt đôi giữa hai dòng lại liền. `check-doc-status.test.sh` ca 2b
  kiểm đúng điều đó: nó khẳng định một `grep` theo dòng **vẫn mù** với ca ấy trong khi cổng bắt được.
- **Chỗ 3 (không mang mã).** Không phép nào của cổng đi tìm nó bằng `U-XXX`. Phép C so **chuỗi
  nguyên văn của từng chuyển tiếp trong bảng vòng đời §5** với những mệnh đề mang lời phủ định —
  không dùng mã định danh nào. Ca 4b của bộ test khẳng định báo động ấy **không** chứa `U-0` nào.

**Một phép đã viết rồi bỏ, ghi lại vì nó là bài học chứ không phải rác:** *"mọi ngôn ngữ còn-mở
phải trỏ tới một thứ đang mở"* — đúng về lý, chạy thật thì ra **11 báo động, cả 11 đều giả**
(*"danh sách quyết định chưa rõ/giả định"*, *"Câu hỏi chưa có lời giải đi vào `99-unknowns.md`"*).
Một cổng kêu sai 11 lần là cổng bị gỡ. ⇒ Vế cứu cả ba phép còn lại là câu hỏi thứ hai:
*khối này có chỗ nào nói lời chốt không* — có thì nó đang **kể lại**, không đang **khẳng định**.
Thiếu vế ấy, mọi mục lịch sử của repo đều đỏ.

**Cái cổng này KHÔNG làm được, viết ra để đừng ai tin quá:** nó là heuristic ngôn ngữ, không phải
chứng minh. Nó không thay bước `grep -rn` của CLAUDE.md §7.2 — nó bắt lại phần bước ấy quên.

**LẦN THỨ BA CỦA CÙNG CƠ CHẾ, XẢY RA NGAY TRONG LƯỢT ĐANG DỌN NÓ — và cổng mới cố ý không bắt
được.** Lượt đọc context sạch thứ ba (Gate 6, BA-13, 2026-09-03) xác nhận cả năm chỗ đã sửa
đúng, cộng đúng toàn bộ tiền — rồi tắc ở một chỗ **mới**: mục *Lỗ hổng* và ô mục 5 của
`docs/product/0-ba/ban-hang/08-scenario.md` vẫn là **ảnh chụp trạng thái trước khi sửa**, nên
người đọc sạch *"tin §8 rồi đi sửa lại những chỗ đã đúng"*.

Đúng cơ chế mục này mô tả, chỉ dịch lên một tầng: chỗ **nhắc tới** một sự thật không được quét khi
sự thật ấy đổi — và lần này chỗ nhắc tới là **chính tài liệu nghiệm thu ghi lại lỗi**. Sửa một
finding thì phải quét cả nơi finding ấy được **kể lại**, không chỉ nơi lỗi **nằm**.

**Vì sao `check-doc-status.sh` im ở đây, và đó là lựa chọn chứ không phải lỗ thủng:** cổng ấy có
vế *"khối này có nói lời chốt không"* và một file ignore, cả hai tồn tại **để** một câu hỏng được
trích dẫn làm bằng chứng vẫn im. Một biên bản kể lại lỗi và một tài liệu đang mắc lỗi trông giống
hệt nhau với máy; phân biệt được hai thứ ấy là việc của người. ⇒ Cách chống duy nhất đang có là
**viết banner nói thẳng mục này là biên bản**, đặt ở **đầu** mục chứ không ở cuối — bản đầu tiên
của lượt này đặt banner **sau** các bảng, và người đọc sạch **đọc bảng trước, không thấy banner**.

**Related task:**
**BA-13** (nhận cả **bốn** việc sửa + dựng cổng — mở 2026-09-03) · **BA-11** (lượt đo thứ hai, tìm
ra chỗ thứ tư và chỗ hụt của câu `awk`; không sửa gì) · **BA-01** (viết câu §1.2) ·
**BA-08** (viết §6.1 dòng 7 và §6.2) · **BA-06** (viết câu §4.9) · **T-038** (đóng U-019, để lại chỗ 1) · **T-042**/**T-043** (đóng U-022 rồi U-027, để lại
chỗ 2 và 3) · **ADR-017** và **ADR-022** (`docs/decisions.md` — lời chốt thật) · **F-001** (hai đời
của một sự thật) · **F-004** (đọc rộng hơn chữ — vì sao U-027 phải hỏi riêng)

**Status:**
Fixed — 2026-09-03 (BA-13): bốn chỗ đã sửa, cổng Gate 1c dựng xong (ADR-032)

---

### F-016 — `shop-facts.md` tự khai là "điểm cuối, không trỏ đi đâu", trong khi nó trỏ đi năm chỗ

**Date:** 2026-09-02 · phát hiện khi chạy **DOC-3** (lượt L3 chia việc) — đếm lại pointer nhóm A

**Problem:**
Banner của `master_plan/shop-facts.md` (dòng 8–11) viết:

> *"Không cần mở thêm tài liệu nào khác, và file này cũng **không trỏ đi đâu** — nó là điểm cuối."*

CLAUDE.md §2 nói lại đúng lời ấy: *"It is deliberately self-contained and link-free: it points
nowhere, everything points at it."*

Thực tế file có **năm** đường trỏ ra ngoài, tất cả về `docs/product.md`:

| Dòng | Câu | Loại |
|---:|---|---|
| **501** | `docs/product.md` → *Unknowns* | pointer sống |
| **791** | *"chỗ `docs/product.md` §4.6 viết sai **trong ngày 2026-09-01**"* | câu **lịch sử** |
| **798** | *"cái đổi là món, số suất hoặc tuỳ chọn (`docs/product.md` §5.2)"* | pointer sống |
| **810** | *"vòng đời đơn có thêm dòng `Hoàn thành → Huỷ` (`docs/product.md` §5.2)"* | pointer sống |
| **955** | *"ghi ở `docs/product.md` §7"* | pointer sống |

Mâu thuẫn này **có sẵn từ trước DOC-3**, không do việc tách file sinh ra. DOC-3 chỉ là lần đầu có
người đếm.

**Impact:**
Hai cái hỏng, và cái thứ hai mới là cái đắt.

- **Banner nói dối về hình dạng của chính nó.** Ai đọc banner rồi tin rằng sửa file này không kéo
  theo gì sẽ **không grep ngược** khi đổi một dữ kiện — đúng thứ CLAUDE.md §7.2 bắt phải làm
  (*"sau khi đổi một fact, `grep -rn` cho cái gì trỏ tới nó"*).
- **Bốn pointer sống đang trỏ vào BẢN LƯU.** ADR-014 cấm mọi thứ trỏ về `docs/product.md`, nhưng
  vì file cũ còn tồn tại nên **Gate 1b vẫn xanh**. `shop-facts.md` là **owner của mọi dữ kiện
  quán** — chỗ mà một câu sai lan xa nhất.

**Vì sao không cổng nào bắt được:**
Gate 1b hỏi *"đường dẫn này mở được không"* — cả năm đều mở được, vì bản lưu vẫn nằm đó. Không
cổng nào hỏi *"file này có được phép trỏ đi không"*, và cũng **không nên dựng** một cổng như thế
bây giờ: CLAUDE.md §3.8 bắt chờ tới lần hỏng thứ hai.

**Decision / Fix:**
Tách làm hai, và **không sửa banner cho khớp**:

1. **Bốn pointer sống (501, 798, 810, 955)** → chuyển sang `docs/product/` trong **DOC-3a**, theo
   luật ánh xạ. Dòng **791 ở lại** — nó kể một chuyện đã xảy ra vào một ngày cụ thể.
2. **Banner vẫn sai sau DOC-3a** (dòng 791 còn đó). Câu đúng phải nói được ý thật:
   *"không dữ kiện nào ở đây phụ thuộc file khác"* — khác với *"không có ký tự `/` nào"*. Sửa
   banner là **việc riêng**, chưa mở task: nó chạm CLAUDE.md §2 (đang do **DOC-4** giữ), và sửa
   hai chỗ bằng hai task khác nhau là cách chắc chắn để chúng nói ngược nhau.

**Related task:**
DOC-3a (bốn pointer, đã xong) · T-064 (banner + `CLAUDE.md` §2)

**Đóng 2026-09-07, T-064.** Phần bốn pointer sống đã đóng từ DOC-3a như dự kiến (chỉ còn dòng lịch
sử ở lại đúng ý ban đầu). Phần banner — sửa cùng một task với `CLAUDE.md` §2 như *Decision/Fix* dặn,
không tách hai task khác nhau. Đo lại lúc đóng: file thực tế đã tích thêm nhiều pointer hơn nữa
trong lúc chờ (từ năm chỗ lúc mở lên khoảng 38 dòng, tám owner khác) — con số trong *Problem* ở trên
vì vậy chỉ còn đúng cho ngày mở (2026-09-02), không phải hiện trạng; giữ nguyên không sửa lại vì đó
là ảnh chụp lúc phát hiện. Câu banner mới nói đúng bất biến "không dữ kiện quán nào phụ thuộc file
khác" thay vì "không trỏ đi đâu", nên số dòng trích dẫn tăng thêm không còn mâu thuẫn với banner.

**Status:**
Fixed

---

### F-017 — Câu `grep` "chứng minh đã xong" trong prompt lọc rỗng ở máy này, nên nó luôn báo xanh

**Date:** 2026-09-02 · phát hiện ngay lượt đầu chạy **DOC-3**, khi con số đếm ra vô lý

**Problem:**
`prompt/maintenance/13-pointer-migration-L3.md` đưa lệnh này làm **bằng chứng đã xong**, và
`prompt/maintenance/15-architecture-into-system-design-L3.md` (DOC-5) dùng lại đúng khuôn ấy:

```bash
grep -rn "docs/product\.md" --include="*.md" --include="*.sh" . \
  | grep -v '^\./work/' | grep -v '^\./prompt/maintenance/'
```

Ba bộ lọc `^\./…` **không khớp gì cả**. `grep` trên máy này là **ugrep 7.8.4**, và nó in đường
dẫn **không có tiền tố `./`** (`work/backlog.md:220:…`, không phải `./work/backlog.md:220:…`).

Đo thật, 2026-09-02:

| Lệnh | Kỳ vọng | Thực tế |
|---|---:|---:|
| tổng số dòng trỏ `docs/product.md` | 595 | **595** |
| *"phần thật sự phải chuyển"* (đã lọc) | ~239 | **595** |

Hai con số bằng nhau — bộ lọc không bỏ được dòng nào.

**Impact:**
Đây là **cổng nghiệm thu của cả DOC-3 và DOC-5**, và nó hỏng theo chiều nguy hiểm nhất: **luôn có
kết quả**, không bao giờ báo lỗi.

- Trước khi làm, nó **thổi phồng việc**: 595 thay vì 239. Prompt DOC-3 gốc chia nhóm theo con số
  563 và ước lượng *"~225 dòng"* cho luật ánh xạ — hai con số không nhất quán với nhau, và chênh
  lệch ấy **chính là dấu vết của cái bug này** ở lần đo trước.
- Sau khi làm, nó **không bao giờ chứng minh được đã xong**: lệnh vẫn trả về hàng trăm dòng
  `work/**` mà đề bài đã nói là **không phải việc phải làm**. Phiên chạy DOC-3a/3b/3c sẽ hoặc kết
  luận mình thất bại trong khi đã xong, hoặc — nhiều khả năng hơn — **đi sửa cả `work/**`**, tức
  làm hỏng đúng phần lịch sử mà CLAUDE.md §5 cố ý bảo vệ.

**Bài học chung, vì nó sẽ lặp:**
Một lệnh `grep` viết trong prompt là **hợp đồng nghiệm thu**, nhưng khác mọi cổng khác trong repo
này, **không ai chạy thử nó trước khi giao**. `scripts/*.sh` có `scripts/*.test.sh` chấm; câu lệnh
nằm trong khối ``` của một file `.md` thì **không cổng nào chấm** — Gate 1b còn cắt bỏ khối ```
trước khi rà. Lệnh nghiệm thu phải được **chạy một lần lúc viết prompt**, và **dán kết quả vào
chính prompt** làm mốc; con số dán kèm là thứ duy nhất tố cáo được một bộ lọc rỗng.

**Decision / Fix:**
Dùng bản **portable**, khớp cả có lẫn không có tiền tố `./`:

```bash
grep -rn 'docs/product\.md' --include='*.md' --include='*.sh' . \
  | grep -vE '^(\./)?(work/|prompt/maintenance/|docs/product\.md:|docs/product/)'
```

- Ba prompt con `13a` · `13b` · `13c` đã dùng bản này và **dán số đo kèm ngày**.
- ✅ **`15-…-L3.md` đã vá 2026-09-03 (T-046)** — mục *Acceptance* và mục *Verify* của nó nay dùng
  bản portable, có dán số đo kèm ngày (**48** sau lọc / **142** chưa lọc) và một câu chỉ cách đọc
  kết quả: hai lệnh ra bằng nhau ⇒ bộ lọc lại rỗng. Đây là lượt sửa mà gạch đầu dòng dưới đây gọi
  tên. DOC-5 vẫn **chưa được phép chạy** (chủ repo chốt HOÃN 2026-09-03), nhưng cổng nghiệm thu của
  nó thì đã chạy được.
- `prompt/maintenance/13-…-L3.md` còn giữ bản hỏng. Không sửa trong lượt này:
  `prompt/maintenance/**` là sổ lịch sử (CLAUDE.md §5) và prompt 13 đã được thay thế trên thực tế
  bởi ba prompt con. **DOC-5 thì phải sửa trước khi chạy** — nó chưa được chạy lần nào. *(Đã làm,
  2026-09-03, T-046 — xem gạch đầu dòng trên.)*

**Lặp lại lần hai, cơ chế khác — đo 2026-09-03 khi chạy DOC-3b:** *Verify* bước 4 của
`prompt/maintenance/13b-pointer-nhom-B-L1.md` viết
`git diff -- prompt/BA/ | grep -E '^[-+] *(grep|awk|…)' | grep -v '10-acceptance\|12-production'`.
Bộ lọc cuối **không thể khớp**: dòng thân của `git diff` chỉ mang nội dung, **không mang tên
file** — tên file nằm ở dòng `diff --git`, mà `grep -E '^[-+]…'` đã loại. Nên câu ấy in cả 8 dòng
lệnh hợp lệ của hai file còn sống và báo đỏ một việc đã làm đúng. Bản chạy được là lọc ở **đối số
của `git diff`**, không lọc ở đầu ra:
`git diff -- $(ls prompt/BA/*.md | grep -v '10-acceptance\|12-production') | grep -E '^[-+] *(grep|awk|sed|wc|cat)'` — rỗng.
⇒ Đúng bài học ở trên, lần thứ hai: **một câu `grep` trong prompt là hợp đồng nghiệm thu mà không
ai chạy thử trước khi giao.** Ba lần khác cơ chế, cùng một nguyên nhân.

**Related task:**
DOC-3a · DOC-3b (lặp lại lần hai, xem trên) · DOC-3c · **DOC-5** (còn giữ bản hỏng, sửa trước khi chạy)
— cả bốn nay **Done** (`work/backlog.md`).

**Đóng — 2026-09-07.** Cả ba nơi cổng nghiệm thu này còn có thể chạy đều đã dùng bản portable:
`13a` · `13b` · `13c` (đo lúc viết prompt) và `15-…-L3.md` qua T-046, rồi tự DOC-5 chạy xong dùng
đúng bản đó (dòng `- [x] DOC-5` trong `work/backlog.md`). Hai bản còn giữ nguyên câu lệnh hỏng —
`13-pointer-migration-L3.md` (bug thứ nhất) và bước 4 *Verify* của `13b-pointer-nhom-B-L1.md` (bug
thứ hai, "lặp lại lần hai" ở trên) — không phải việc dở dang: cả hai prompt đã **chạy xong** (DOC-3b
Done), nên `prompt/maintenance/**` với chúng nay là sổ lịch sử, và luật đã có tiền lệ
(`work/findings.md` dòng ghi *"Không sửa `prompt/maintenance/` — đó là ghi chép lịch sử của các
task đã chạy"`, dùng ở T-028/T-031) cấm sửa đúng hai chỗ này. Không còn prompt nào **chưa chạy** mà
mang bộ lọc rỗng — đó là điều kiện đóng phát biểu, giờ mới grep lại xác nhận:
`grep -rn "grep -v '\^\\\\./work/'" --include='*.md' .` chỉ còn khớp hai chỗ trên, cả hai đã chạy.

**Status:**
Fixed

---

### F-018 — Prompt dùng số đếm động như một invariant, và biến kết quả đo thành điều kiện nghiệm thu

**Date:** 2026-09-03 · phát hiện khi chạy **DOC-3a** (chuyển pointer nhóm A), lặp lại ở DOC-3b,
DOC-3c và DOC-5/T-046 · viết lại 2026-09-03 theo yêu cầu chủ repo: **rút gọn và tổng quát hoá**,
thôi ghi nhật ký từng lần lệch số vào chính finding.

**Problem:**
Một số prompt maintenance dùng **kết quả đếm tại một thời điểm** như thể đó là một sự thật bất
biến: *"nhóm A còn **đúng 14 dòng**"* · *"**đúng 9 dòng, 1 dòng ở lại**"* · *"sửa **10** dòng, giữ
nguyên **20** dòng"* · *"**99 dòng**"* trong *Context* / *Scope* / *Deliverables*.

Các con số ấy ra từ `grep`, nhưng quyết định thật lại phụ thuộc vào **ngữ nghĩa và thì của câu**:

- một dòng có cùng đường dẫn chưa chắc thuộc tập cần chuyển;
- một dòng mang nhiều `§N` có thể không ánh xạ được vào một file con duy nhất;
- tổng có thể đúng trong khi **chỗ cắt** giữa các nhóm sai;
- tập dòng còn thay đổi tiếp sau ngày prompt được viết;
- nếu phạm vi đếm gồm cả `work/` hoặc `prompt/maintenance/`, con số còn tăng chỉ vì đang có người
  ghi chép **về chính task ấy**.

Nên có **ba loại sai khác nhau, cùng một nguyên nhân**:

| # | Loại | Hình dạng |
|:--:|---|---|
| 1 | **Tổng đúng, phân hoạch sai** | `grep` ra đúng tổng, nhưng phân loại *chuyển / ở lại* sai |
| 2 | **Tổng sai theo thời gian** | repo tiếp tục đổi sau ngày đo |
| 3 | **Đo sai phạm vi** | bộ lọc rộng hơn phạm vi việc ⇒ con số đo **hoạt động ghi chép**, không đo việc còn lại |

Bằng chứng: ở **DOC-3a** prompt ghi 14 dòng, thực tế nhóm A có **15** — `quality/invariants.md`
dòng 492 là một **câu lịch sử** (*"một câu sai từng nằm ở `docs/product.md` §4.6 trong ngày
2026-09-01"*) nên phải **ở lại**; đổi đường dẫn ở đó là khai rằng câu sai ấy nằm trong một file
**chưa tồn tại** vào ngày đó. Ở **DOC-3b** và **DOC-3c**, tổng đúng còn chỗ cắt sai. Đến **DOC-5**,
cả tổng chưa lọc lẫn tổng sau bộ lọc đều đã khác con số trong prompt cũ.

**Impact:**
Một con số nằm trong mục **Acceptance** không chỉ sai — nó **ra lệnh** cho phiên thực thi. Khi số
ấy sai, đường rẻ nhất để "về đúng N" là **sửa dữ liệu** cho khớp, thay vì sửa đúng theo ngữ nghĩa:

```text
grep → N
N → Acceptance
Acceptance → sửa dữ liệu cho bằng N
```

Cổng nghiệm thu khi ấy có thể buộc phiên làm việc phá **chính cái invariant mà prompt được dựng ra
để bảo vệ** — đúng chuyện suýt xảy ra ở DOC-3a với dòng 492.

**Root cause:**
`grep` chỉ xác định được **sự có mặt của một chuỗi**. Nó không xác định được thì của câu · ý nghĩa
của tham chiếu · dòng lịch sử hay dòng hiện hành · phân hoạch *chuyển / giữ* · một tham chiếu áp
cho một `§N` hay nhiều `§N` · phạm vi logic thật của task. Ngoài ra, **một count chỉ có nghĩa khi
đi kèm phạm vi đo + bộ lọc + thời điểm đo**.

Điều này nối dài ba bài học đã có: **F-003** — `Exactly N` chỉ hợp lệ khi N là một quyết định /
invariant ổn định, không phải bản tóm tắt của mình; **F-015** — ranh giới là **thì của câu**, không
phải sự xuất hiện của cái ID; **F-017** — `grep` có thể ra rỗng hoặc sai nếu bộ lọc không mô tả
đúng tập cần đo.

**Decision / Fix:**

1. **Không dùng `Exactly N` cho tập có thể đổi hoặc cần đọc ngữ nghĩa.** Không viết
   *"còn đúng 14 dòng"* / *"đúng 1 dòng ở lại"* / *"sửa đúng 10 dòng"*. Nếu N chỉ là kết quả của
   một lần khảo sát thì viết:

   ```text
   Measurement:
   - Đo ngày YYYY-MM-DD, với filter <...>, kết quả là N.
   - N chỉ là baseline của lần đo này.
   - Nếu phát hiện thêm phần tử, không sửa dữ liệu để ép về N;
     phải ghi nhận phần tử mới và quyết định nó thuộc tập nào.
   ```

2. **Acceptance kiểm tra quyết định, không kiểm tra ảnh chụp của count** — ví dụ: mọi tham chiếu
   *hiện hành* trỏ đúng đích · tham chiếu *lịch sử* giữ nguyên · mỗi dòng đa-`§` xử lý theo luật đã
   xác định · không item nào ngoài phạm vi bị sửa · không item nào trong phạm vi bị bỏ sót. Cần
   count để hỗ trợ kiểm tra thì count là **chẩn đoán**, không phải mục tiêu phải đạt.

3. **Mọi count dùng làm mốc phải ghi đủ xuất xứ:**

   ```text
   Measured at: YYYY-MM-DD
   Scope: <tập file/thư mục>
   Filter: <điều kiện grep/query>
   Count: N
   Purpose: baseline / diagnostic
   ```

   Một count chưa có phạm vi/bộ lọc rõ ràng thì không được dùng làm Acceptance.

4. **Tổng đúng không suy ra được phân hoạch đúng.** Phải xác định từng item bằng một luật kiểm
   chứng được: `Total: 9 · Decision: xét từng item trong 9 xem nó chuyển hay ở lại`, **không phải**
   `Exactly 9 items; exactly 1 stays`.

5. **Count phải được đo trên đúng phạm vi việc.** Không dùng count bao gồm các thư mục nhật ký
   (`work/`, `prompt/maintenance/`) nếu task không xử lý chúng — bộ lọc phải loại chúng ra ngay từ
   đầu, nếu không thì chính việc viết finding/report sẽ làm đổi con số đang đo.

6. **Các prompt cùng một lượt đo phải coi count cũ là cũ cho tới khi đo lại.** Trước khi chạy một
   prompt có count: (1) xem ngày đo · (2) xem phạm vi/bộ lọc · (3) đếm lại nếu dữ liệu đã đổi ·
   (4) không ép dữ liệu về con số ghi trong prompt.

**Bài học chung — luật rút ra:**

> **A count is evidence of a measurement, not an invariant, unless the count itself is a deliberate
> decision.**

Áp vào prompt:

> **Khi prompt ghi một N do đo đếm, phải ghi ngày đo + phạm vi/bộ lọc, và coi N là baseline. Nếu
> xuất hiện N+1, xử lý phần tử mới theo luật, không sửa dữ liệu chỉ để đưa count về N.**

CLAUDE.md §7.2 đã có đúng luật này cho **tài liệu nghiệp vụ** (F-003); mục này nói rằng nó là luật
cho **prompt** nữa, và ở prompt thì đắt hơn — một con số trong *Acceptance* là thứ phiên sau **phải
làm cho bằng**.

**Giá phải trả:**
Luật số 2 ở trên (dòng đa-`§` thì **trỏ tới thư mục**, giữ nguyên mọi `§N`) có một cái giá, ghi ra
để không ai phát hiện lại: `scripts/check-links.sh` chỉ nhận đường dẫn có **đuôi biết trước**
(`.md`, `.sh`, …), nên một đường **kết thúc bằng `/` bị bỏ qua hẳn** — không đỏ, mà cũng **không
được chấm**. Mỗi dòng chuyển từ file sang thư mục là một dòng rời khỏi tầm của Gate 1b. Đừng dựng
cổng mới cho việc này: CLAUDE.md §3.8 bắt chờ tới lần hỏng thứ hai.

**Không mở cổng mới cho chính F-018.** Đây là lỗi của **cách viết và cách duyệt prompt**; chỉ khi
cùng cơ chế hỏng ấy tái diễn **sau khi luật trên đã được áp dụng** thì mới đáng nâng thành gate
(CLAUDE.md §3.8).

**Related task:**
DOC-3a · DOC-3b · DOC-3c · T-046 / DOC-5 · F-003 (*"exactly N"*) · F-015 (thì của câu) ·
F-017 (bộ lọc `grep` không mô tả đúng tập cần đo) — cả bốn task nay **Done**
(`work/backlog.md`).

**Đóng — 2026-09-07.** Bốn lần xảy ra đều đã sửa tại nguồn, không phải qua một cổng máy mới
(quyết định "Không mở cổng mới cho chính F-018" ở trên vẫn đứng): DOC-3a/3b/3c chia lại đúng chỗ
cắt theo ngữ nghĩa (dòng `- [x] DOC-3a/3b/3c` trong `work/backlog.md`), và T-046 vá chính hai chỗ
prompt DOC-5 dùng số `99` làm Acceptance — thay bằng số đo kèm ngày, kèm câu "đây là baseline,
không phải lời hứa đã đủ", đúng luật 1 và luật 3 ở *Decision/Fix* trên. Grep lại prompt **chưa
chạy** (những cái còn có thể trở thành cổng nghiệm thu của một phiên sau):

```bash
grep -rn "đúng [0-9]\+\|[Ee]xactly [0-9]\+" prompt/SD/ prompt/AD/
```

Rỗng — không còn prompt hiện hành nào biến một con số đếm được thành `Exactly N`. `prompt/BA/**`
vẫn còn sáu chỗ viết "đúng N" (`5 trạm`, `2 phương thức thanh toán`, `3 nhóm actor`, `3 scenario`…)
nhưng đó là loại **quyết định của chủ quán/BA**, đúng loại F-003 cho phép viết "đúng N" — không
phải loại F-018 cấm (kết quả `grep` trên một tập còn đổi). `prompt/maintenance/13-pointer-migration-L3.md`
còn giữ con số cũ nhưng đã **chạy xong** (DOC-3 Done) nên là sổ lịch sử, không sửa — cùng luật đã
dùng để đóng F-017.

**Status:**
Fixed

---

### F-019 — Tách file đẻ ra một tiêu đề THỨ HAI mang cùng chữ, và câu nghiệm thu đếm chữ ấy hụt mất nó

**Date:** 2026-09-03 · phát hiện khi chạy **DOC-3b**, lúc chạy thử dòng lệnh đã đổi đường dẫn của
prompt BA-12

**Problem:**
`prompt/BA/12-production-control-L2.md` nghiệm thu bằng một câu đếm chữ:

```bash
grep -n 'Ba lát cắt' <đích>      # phải rỗng
```

Ý nó là: BA-12 thêm §3.4 ⇒ tiêu đề §3 phải đổi từ *"Ba lát cắt nghiệp vụ"* sang *"bốn"*.
Acceptance 12 của chính prompt ấy nói rõ chỗ phải đổi là **một** chỗ: *"Tiêu đề `## 3.` … đã đổi
sang bốn lát cắt"*.

Đo thật 2026-09-03, sau khi đổi đích sang file con:

| Đích | `grep -n 'Ba lát cắt'` |
|---|---:|
| `docs/product.md` (bản lưu) | **2** dòng — `## 3.` (306) và một câu văn (313) |
| `docs/product/0-ba/ban-hang/03-lat-cat.md` | **3** dòng — `# §3 —` (1) · `## 3.` (7) · câu văn (14) |

Chỗ thứ ba là **tiêu đề H1 do DOC-1 sinh ra khi tách file** (`# §3 — Ba lát cắt nghiệp vụ`). Nó
không phải nội dung nghiệp vụ, nó là **tên file viết ra thành tiêu đề** — nên không prompt nào có
trước lượt tách biết nó tồn tại.

**Nguyên nhân gốc:**
Câu nghiệm thu đo **một chuỗi ký tự**, trong khi thứ nó muốn chấm là **một tiêu đề cụ thể**
(`## 3.`). Hai thứ ấy chỉ trùng nhau chừng nào cụm chữ xuất hiện đúng một lần — và lượt tách file
phá vỡ đúng điều kiện đó. Sau lượt tách, cùng một cụm chữ nằm ở ba tầng khác hẳn nhau — H1 do cơ
chế tách sinh ra · tiêu đề mục nghiệp vụ · câu văn — mà `grep` không phân biệt được tầng nào. Chỗ
hỏng nằm ở **cách viết câu nghiệm thu**, không ở BA-12 và cũng không ở lượt tách.

**Impact:**
Ai chạy BA-12 sẽ làm **đúng** Acceptance 12 (đổi `## 3.`), rồi thấy câu nghiệm thu **vẫn không
rỗng**. Hai đường ra đều xấu: hoặc kết luận mình chưa xong trong khi đã làm đúng bài, hoặc sửa
con số/câu lệnh cho khớp — tức là để lại một H1 nói *"Ba lát cắt"* trên một file có **bốn**.
Tiêu đề file và nội dung file nói khác nhau là đúng con bug ADR-014 dựng `docs/product/` để tránh.

Không cổng nào bắt được: Gate 1b chỉ hỏi **đường dẫn có mở được không**, còn *tiêu đề có khớp nội
dung không* thì không có cổng nào — và cả câu lệnh này lẫn Acceptance 12 đều nằm trong khối `` ``` ``
của một file `.md`, vùng `scripts/check-links.sh` cắt bỏ trước khi rà.

**Bài học chung, vì nó sẽ lặp:**
Tách một tài liệu thành nhiều file **nhân đôi mọi tiêu đề mục ở tầng trên cùng**: mục §N nay có
`# §N — <tên>` (tiêu đề file) *và* `## N. <tên>` (tiêu đề mục cũ), bên cạnh những chỗ vốn đã mang
cùng tên — câu văn mô tả và mọi dòng trỏ chéo về mục ấy. Mọi câu nghiệm thu đếm **chữ trong tiêu
đề** đều lệch sau lượt tách, theo hướng **khó thấy nhất** — lệnh vẫn chạy, vẫn ra kết quả, chỉ ra
sai. ⇒ Đừng suy rằng `grep '<chữ trong tiêu đề>'` bằng với *"tiêu đề cần đổi"*; sau một lượt tách
file, **chạy thử** mọi câu nghiệm thu đếm tiêu đề, đừng chỉ đổi đường dẫn cho chúng.

**Decision / Fix:**
- **Không sửa Acceptance 12 trong lượt này.** DOC-3b chỉ được đổi đường dẫn (Acceptance 6 của
  `prompt/maintenance/13b-pointer-nhom-B-L1.md`: *"không câu chữ nào quanh pointer bị viết lại"*),
  và prompt 13b nói thẳng: lệch thì **ghi finding, đừng lặng lẽ sửa con số cho khớp**.
- **Ai chạy BA-12 đọc mục này trước:** đổi **ba** chỗ trong
  `docs/product/0-ba/ban-hang/03-lat-cat.md` — dòng 1 (H1), dòng 7 (`## 3.`), dòng 14 (câu văn) —
  chứ không phải một chỗ như Acceptance 12 viết. Đo 2026-09-03, kiểm lại cùng ngày vẫn đúng ba
  dòng ấy. **Số dòng không phải hợp đồng** — tra lại bằng chính câu `grep` trên, đừng tin ba con
  số này.
- **DOC-5 đã chạy xong 2026-09-03 và KHÔNG gặp chuyện này.** Kiểm lại cùng ngày: nó chuyển
  `docs/architecture.md` bằng `git mv`, giữ nguyên tên file và giữ nguyên §1–§14 — **dọn chỗ, chứ
  không tách file** — nên không H1 nào được sinh ra (`work/backlog.md`, dòng `Done` của DOC-5).
  Dự báo cũ ở dòng này **sai chỗ chứ không sai luật**: nó bắn vào một *task*, trong khi thứ đẻ ra
  tiêu đề thứ hai là **lượt tách**. Câu này vẫn chờ **lượt tách thật tiếp theo**, task nào cũng thế.
- **Đừng dựng cổng mới** (CLAUDE.md §3.8) — chạy thử câu nghiệm thu sau một lượt tách là đủ. Chỉ
  khi có thêm vài finding cùng loại mới bàn tới chuyện chuẩn hoá nghiệm thu theo **cấu trúc tiêu
  đề** thay cho **đếm chữ**.
- **Lượt đo khi BA-12 thật sự chạy (2026-09-03): BỐN chỗ, không phải ba** — và chỗ thứ tư đúng
  là thứ dự báo không thể thấy trước, vì **nó chưa tồn tại lúc đo**: câu văn mở đầu §3.4 do chính
  BA-12 viết ra (*"Ba lát cắt trên kể chuyện một bàn…"*). Ba chỗ cũ đổi sang **bốn** như dự báo;
  chỗ thứ tư sửa thành *"Ba mục trên"*. ⇒ Bài học thêm một tầng, và nó **mạnh hơn** câu *"số dòng
  không phải hợp đồng"* ở trên: một câu nghiệm thu đếm chữ trong tiêu đề còn đo cả **văn bản mà
  chính lượt ấy sinh ra**, nên tập chỗ phải sửa **không đóng** trước khi viết xong. Cách duy nhất
  đúng là chạy lại câu `grep` **sau** khi viết, không phải đếm trước rồi tin con số.

**Related task:**
DOC-3b (phát hiện) · **BA-12** (chịu hậu quả, **đã chạy 2026-09-03** — xem lượt đo dưới) ·
**DOC-5** (đã xong 2026-09-03, là
lượt CHUYỂN file nên không dính) ·
DOC-1 (lượt tách sinh ra H1) · **T-046** (đã trỏ prompt 15 về mục này để phiên chạy DOC-5 đọc
trước) · F-017 (câu `grep` trong prompt không ai chạy thử) ·
F-018 (con số trong prompt biến thành mệnh lệnh) · **T-104** (đóng)

**Đóng 2026-09-27, T-104 (Claude Code, theo yêu cầu chủ repo "đọc kĩ và fix").** Hậu quả với
BA-12 đã xử lý từ 2026-09-03 (lượt đo ở trên). Còn hai chỗ hỏng, nay đã sửa:
(1) Acceptance 12 của `prompt/BA/12-production-control-L2.md` vẫn viết *một* chỗ (`## 3.`) — nay
nói **mọi** chỗ mang *"Ba lát cắt"*, kể tên H1 · `## 3.` · câu văn · câu văn do chính lượt ấy viết,
và bảo chạy câu `grep` **sau khi viết**; câu `grep` ở *Verify* giữ nguyên vì nó vốn đúng ý (rỗng =
hết mọi chỗ). Chạy lại hôm nay trên file đích: **rỗng**.
(2) Bài học chưa có owner: nay là một đoạn ở `docs/prompt-guideline.md` §2 → *Verify* (owner
"cách viết prompt", CLAUDE.md §2). Vẫn **không dựng cổng** — đúng quyết định ở trên; chuẩn hoá
nghiệm thu theo cấu trúc tiêu đề chỉ bàn khi có finding cùng loại mới.

**Status:**
Fixed

---

### F-020 — Ba khối `work/scope.txt` bị COMMIT và không ai gỡ được, nên Gate 3 mở toang từ 2026-08-31

**Date:** 2026-09-03 · phát hiện khi chạy **DOC-5**, lúc đọc `DECLARED SCOPE` trong brief thấy in
ra những file mà task này không hề khai

**Problem:**
`CLAUDE.md` §6 viết: *"`work/scope.txt` is working state, not a deliverable — do not commit
patterns."* Nhưng `git log -- work/scope.txt` cho thấy commit **`12c77f8` (T-031)** đã đưa **ba
khối pattern** vào lịch sử: của **BA-04**, **T-027** và **T-031**. Cả ba task ấy xong từ
2026-08-31, và chính ba khối ấy tự dặn *"GỠ NGAY SAU KHI commit"* — không ai gỡ.

Mười pattern thừa đang mở cho **mọi** task chạy sau đó:

```text
docs/product.md · quality/invariants.md · work/backlog.md · scripts/brief.sh
scripts/brief.test.sh · work/findings.md · CLAUDE.md
master_plan/prompt-fullstack.md · docs/architecture.md · docs/decisions.md
```

**Impact:**
Gate 3 là cổng bắt *"thay đổi đúng nhưng chạm file không được phép"*. Danh sách trên phủ gần hết
những file quan trọng nhất của repo — `CLAUDE.md`, `docs/decisions.md`, `quality/invariants.md`,
`work/backlog.md`. Với mọi task từ 2026-08-31 tới nay, **Gate 3 vẫn in `OK` nhưng gần như không
còn chấm gì**. Nó hỏng theo đúng chiều F-017: **luôn xanh**, không bao giờ kêu.

Đo trong lượt DOC-5, 2026-09-03: chạy lại Gate 3 với `SCOPE_FILE` trỏ vào **chỉ scope của DOC-5**
ra `OK` — nên lượt này không mượn gì của ba khối cũ. Nhưng đó là may, không phải do cổng chặn.

Đếm chính xác ở `HEAD` cùng ngày: **13 dòng pattern, 10 đường khác nhau** (`work/backlog.md` lặp
ba lần, `work/findings.md` hai lần). Và ba khối ấy **đã bắt đầu mục**: DOC-5 chuyển
`docs/architecture.md` sang `docs/product/1-system-design/` cùng ngày, nên dòng allow mang tên cũ
trong khối T-031 nay **khớp không cái gì**. Một pattern chết nằm trong một cổng đang chạy — và
khác `scripts/check-links.ignore` (dòng ngoại lệ hết hạn thì gate ĐỎ), `scripts/check-scope.sh`
**không có cơ chế nào tố cáo một pattern không còn khớp gì**. Đó là chỗ đường 2 và đường 3 hơn hẳn
đường 1: chúng làm lỗi này không tái diễn được, còn đường 1 chỉ dọn một lần.

**Và đây là chỗ luật tự khoá chính nó — phần đáng đọc nhất của mục này:**
Vì các pattern **đã nằm trong git**, xoá chúng tạo ra một thay đổi **tracked** trên
`work/scope.txt`; muốn sửa thật thì phải **commit `work/scope.txt`** — đúng cái §6 cấm, và đúng
cái Gate 7b bắt (nó kêu khi `work/scope.txt` xuất hiện trong khối commit). Một phiên tuân thủ luật
**không có đường hợp lệ nào** để dọn. File đang ở trạng thái mà bộ luật hiện tại không gỡ được, và
mỗi phiên mới lại đọc nó như scope đang có hiệu lực.

Đây cũng là lý do lượt DOC-5 **không tự ý xoá ba khối ấy**: `work/findings.md` **F-014** đã ghi
đúng cái giá của việc một phiên xoá scope hộ người khác.

**Decision / Fix:**
**Chốt 2026-09-03 — chủ repo chọn ĐƯỜNG 2.** Nguyên văn quyết định: `work/scope.txt` **ở lại trong
git** như một file trạng-thái-làm-việc chỉ mang **trạng thái nền**; bản **đã commit** của nó chỉ
được chứa comment; **pattern là trạng thái phiên chạy và không bao giờ được commit**; và Gate 3 có
thêm một phép chấm trạng thái nền, đỏ khi bản đã commit mang pattern đang hiệu lực.

Hai đường kia bị loại, ghi lại lý do để không ai mở lại: **đường 1** chỉ dọn một lần, mà "ngoại lệ
một lần" này đã là **lần thứ ba** (`work/backlog.md` T-016 ghi hai lần trước). **Đường 3** là đường
duy nhất khiến lỗi không tái diễn được, nhưng nó phải đẻ ra `work/scope.txt.example` — một bản sao
thứ hai của cùng nội dung, đúng **F-001** — cộng một bước chép file ở mỗi clone mà không gì ép
được, đúng giới hạn `docs/decisions.md` **ADR-010** đã chấp nhận cho `install-hooks.sh`.

**Luật viết thành hình bất biến, không thành câu dặn dò:**

> Bản **đã commit** của `work/scope.txt` chỉ chứa comment. Pattern là trạng thái của phiên đang
> chạy, không bao giờ đi vào git.

Ba điểm dưới đây là chỗ hình bất biến ấy dễ bị thi hành sai. Cả ba đều đã có tiền lệ trong repo,
nên chúng là **ràng buộc**, không phải gợi ý.

**1. "Trạng thái nền" định nghĩa bằng PARSER, không bằng một file mẫu thứ hai.**
Cám dỗ là viết `EXPECTED="# Scope của task…"` hoặc dựng một `work/scope.baseline.txt` canonical rồi
so từng byte. Đừng: đó là **bản sao thứ hai của cùng nội dung** (F-001) và nó khoá luôn phần
comment — mà comment *phải* sửa được, bằng chứng là khối cảnh báo *"BA PHIÊN ĐANG CHẠY SONG SONG
(2026-08-31)"* đang nằm trong file nay đã sai sự thật. Định nghĩa không-phải-đoán đã có sẵn:
**chính parser của `scripts/check-scope.sh`**. Một dòng là pattern ⟺ bỏ phần từ `#` trở đi và cắt
khoảng trắng xong vẫn khác rỗng. Trạng thái nền ⟺ **đếm pattern bằng 0**. Chính xác tuyệt đối,
không có chỗ nào để gate "đoán pattern nào chết", và **ngữ nghĩa pattern vẫn chỉ có một chủ** —
đúng lập luận `docs/decisions.md` **ADR-006** đã dùng khi thêm chế độ `--match`.

**2. Chấm ở ĐÂU — chấm nhầm chỗ là sinh ra vòng khoá thứ hai.**
Vị ngữ ngây thơ *"`git show HEAD:work/scope.txt` phải sạch"* khoá đúng cái lượt đi dọn: Gate 3 chạy
**trước** commit, nên trong lượt T-047 `HEAD` vẫn mang ba khối cũ ⇒ gate đỏ ⇒ Stop hook chặn lượt ⇒
không bao giờ giao nổi khối commit làm cho nó hết đỏ. Vị ngữ đúng là:

> ĐỎ khi `HEAD:work/scope.txt` mang pattern **mà cây làm việc VẪN còn giữ**.

Dọn xong là xanh ngay trong chính lượt ấy; lần commit bậy tiếp theo vẫn đỏ và ở lại đỏ cho tới khi
có người gỡ — đúng cơ chế `scripts/check-links.ignore` (dòng ngoại lệ hết hạn thì gate đỏ). Ca còn
hở duy nhất — `HEAD` bẩn nhưng cây đã sạch, tức nợ chưa được commit đi — in thành `note:` kèm câu
*"đưa `work/scope.txt` vào khối commit của task này để xoá nợ"*, không đỏ.

**3. Gate 7b KHÔNG được có "ngoại lệ cho commit migration".**
Một cổng không xác minh được *loại* của commit; nó sẽ phải tin một chữ trong báo cáo, và chữ ấy
tốn đúng bằng chữ `ádg` (F-011). Thay vào đó, luật 3 của `scripts/check-commit-block.sh` đổi **vị
ngữ**: thôi hỏi *"`work/scope.txt` có nằm trong khối không"*, chuyển sang hỏi *"khối này có đưa
**pattern** vào `work/scope.txt` không"* — đúng phép chấm ở điểm 1, áp lên nội dung file sẽ được
`git add` (tức bản trong cây làm việc). Khi ấy:

```text
lượt migration      scope.txt chỉ-comment  → Gate 7b im  → hợp lệ THEO LUẬT
sửa comment sau này scope.txt chỉ-comment  → Gate 7b im  → hợp lệ, không cần ai cho phép
commit pattern      scope.txt có pattern   → Gate 7b kêu → đúng cái nó sinh ra để bắt
```

Không có miễn trừ nào phải nhớ, và **một vị ngữ dùng cho cả hai cổng** — hai bản so khớp sẽ trôi
khỏi nhau (F-001).

**Hệ quả về THỨ TỰ trong lượt T-047, phải làm đúng:** vì Gate 7b chấm bản trong cây, T-047 phải
**xoá sạch pattern — kể cả khối của chính nó — TRƯỚC khi viết khối commit**. Đó cũng đúng là
`CLAUDE.md` §7.3 (dọn scope khi task xong). Phần cuối lượt vì thế chạy ở trạng thái "chưa khai
scope ⇒ Gate 3 bỏ qua": đó là trạng thái đúng của một task đang kết thúc, không phải lỗ hổng.

**Pattern chết và pattern lặp: `note:`, KHÔNG phải FAIL.**
Đây là chỗ mục này đi ngược đề xuất ban đầu, có lý do: một task tạo file mới **khai đường dẫn của
file đó vào scope trước khi file tồn tại**, nên pattern ấy khớp-không-cái-gì ở mọi lượt trung gian.
"Chết ⇒ đỏ" sẽ chặn đúng việc tạo file mới, và **đỏ vì lý do sai dạy người ta bỏ qua gate**
(ADR-003 — cùng lý do file chưa track chỉ được `note:`). Khác `check-links.ignore`: ở đó đích
**phải** tồn tại ngay lúc này mới hợp lệ, còn scope hợp lệ khi trỏ vào thứ sắp có. Pattern lặp cũng
vô hại về ngữ nghĩa, chỉ là vệ sinh ⇒ cũng `note:`. **Chỉ hình bất biến ở điểm 2 mới làm gate đỏ.**

**Việc T-047 phải làm — thứ tự có ràng buộc:**

1. Sửa **`scripts/check-commit-block.sh`** (luật 3 → vị ngữ mới) và **`scripts/check-scope.sh`**
   (thêm phép chấm trạng thái nền + hai dòng `note:`) **trước tiên**. Hai cổng chạy từ **cây làm
   việc** chứ không từ `HEAD`, nên sửa xong là có hiệu lực ngay trong lượt ấy — đây chính là cách
   gỡ khoá mà không cần ai miễn trừ cho ai.
2. Đưa `work/scope.txt` về chỉ-comment: xoá ba khối cũ (BA-04, T-027, T-031), khối của chính T-047,
   và mọi khối khác còn sót. Trước khi xoá khối của người khác, **kiểm bằng `git log` rằng task chủ
   đã commit xong** — F-014 ghi cái giá của việc xoá hộ. Nhân tiện xoá luôn khối cảnh báo
   *"BA PHIÊN ĐANG CHẠY SONG SONG (2026-08-31)"*: nó nói về ba task đã xong.
3. **`scripts/check-scope.test.sh` — file này CHƯA TỒN TẠI**, phải tạo (`scripts/verify.sh` tự chạy
   mọi `scripts/*.test.sh`). Bốn ca tối thiểu cho Gate 3: nền → PASS · `HEAD` có pattern còn nguyên
   trong cây → FAIL · pattern chết → `note:` + exit 0 · pattern lặp → `note:` + exit 0. Cộng hai ca
   vào `scripts/check-commit-block.test.sh`: khối mang `scope.txt` chỉ-comment → im · khối mang
   `scope.txt` có pattern → kêu.
4. Sửa `CLAUDE.md` cho luật hết mâu thuẫn: **§6** (câu *"do not commit patterns"* → hình bất biến),
   **§6.1** (gạch đầu dòng *"`work/scope.txt` is never in the block"* nay sai — đúng phải là
   *"không bao giờ mang pattern vào khối"*), **§5** mục 1 và mục 4 (mô tả hai cổng), **§3.4** và
   **§7.3**. Chạy `grep -rn 'scope\.txt'` rồi đọc từng chỗ, đừng sửa theo trí nhớ (§7.2).
5. **ADR bắt buộc** trong `docs/decisions.md`: đường 2 đổi một luật của §6, và §3 xếp "có quyết định
   thiết kế" là L2 ⇒ phải có ADR. Nó ghi cả ba đường và lý do loại hai đường kia.
6. Chạy `./scripts/gate.sh` + phép thử riêng ở bước 6 của entry T-047 (chứng minh cổng đã sống lại,
   không chỉ dán lại dòng `OK`).
7. **Một commit duy nhất**, subject nói rõ đây là *scope-state migration* chứ không phải scope của
   một task thường.

**Mục này không đóng bằng một lần dọn file.** Dọn file là bước 2 trong bảy bước; thứ làm nó khỏi
tái diễn là **quyền sở hữu + hình bất biến + hai cổng thi hành**. F-020 chỉ chuyển sang *Fixed* khi
cả bảy bước xong.

**Related task:**
T-047 (mở cùng ngày, **hết bị chặn từ 2026-09-03** — đường đã chọn, **Done 2026-09-07**) · F-010 và
F-014 (cùng file, cùng chỗ đau: nhiều phiên một `scope.txt`) · F-017 (cùng hình dạng hỏng: cổng luôn
xanh) · F-001 (vì sao không dựng file baseline thứ hai) · F-011 (vì sao cổng không được tin một chữ
trong báo cáo) · `CLAUDE.md` §3.4, §5, §6, §6.1, §7.3 · ADR-003 (đỏ vì lý do sai) · ADR-006 (Gate 7b,
ngữ nghĩa pattern một chủ) · ADR-010 (giới hạn của bước cài tay mỗi clone) · **ADR-043** (quyết định
đã thi hành, ghi lại ba đường)

**Đóng — 2026-09-07 (T-047).** Cả bảy bước ở *Decision / Fix* trên đã chạy, theo đúng thứ tự bắt
buộc (sửa hai script trước, dọn `work/scope.txt` sau):

1. `scripts/check-scope.sh` — thêm phép chấm baseline: FAIL khi `HEAD:work/scope.txt` còn pattern
   mà cây làm việc vẫn giữ; `note:` khi `HEAD` nợ nhưng cây đã sạch; im lặng khi `HEAD` sạch. Cách
   đọc/khớp pattern hiện có không đổi một dòng.
2. `scripts/check-commit-block.sh` — luật 3 (Gate 7b) đổi vị ngữ: kêu khi nội dung `work/scope.txt`
   sẽ được `git add` còn pattern, im khi chỉ-comment (trước đó kêu bất kể nội dung).
3. `scripts/check-scope.test.sh` (file mới) — năm ca: nền → PASS · `HEAD` có pattern còn nguyên
   trong cây → FAIL · `HEAD` nợ, cây đã sạch → `note:` + exit 0 · pattern chết → exit 0 · pattern
   lặp → exit 0. `scripts/check-commit-block.test.sh` thêm hai ca A9/A10 (scope.txt chỉ-comment
   trong khối → im · còn pattern → kêu), tám ca A1–A8 cũ vẫn qua nguyên.
4. `CLAUDE.md` §5 (mục 1, mục 6), §6, §6.1 sửa lại — gạch đầu dòng *"never in the block"* (tuyệt đối
   theo sự có mặt) đổi thành nội dung-hoá; lệnh mẫu ở §6.1 bỏ `grep -v` chặn cứng `work/scope.txt`
   khỏi danh sách ứng viên commit.
5. **ADR-043** ghi ba đường, đường 2 được chọn và vì sao, hai đường kia bị loại và vì sao.
6. `./scripts/gate.sh` chạy xanh sau khi dọn (bằng chứng dán trong commit T-047); phép thử riêng
   `SCOPE_FILE` trỏ vào scope chỉ có khối T-047 cho kết quả khác — FAIL vì lý do khác (file ngoài
   scope) thay vì FAIL vì nợ baseline — chứng minh gate phân biệt được lý do, không còn luôn in
   `OK` vô nghĩa.
7. `work/scope.txt` về **0 dòng pattern** trong khối commit cuối — không chỉ ba khối BA-04/T-027/
   T-031 mà F-020 chỉ đích danh, mà cả nợ đã phát sinh thêm từ 2026-09-03 tới nay (cùng cơ chế, đo
   lại lúc T-047 chạy: 57 dòng pattern ở `HEAD`, không phải 13 dòng như lúc F-020 mở).

**Status:**
Fixed

---

### F-021 — Bảng tổng hợp `docs/decisions.md` nói NGƯỢC thân của chính nó về hai giả định đã bị thay

**Date:** 2026-09-03 · phát hiện khi chạy **BA-11** (tick mục 6 của cổng chất lượng BA)

**Problem:**
`docs/decisions.md` mở đầu bằng một **bảng tổng hợp** — chỗ mọi phiên nhìn trước khi đọc thân. Hai
dòng của bảng ấy nói ngược thân của chính file:

| Dòng bảng | Bảng nói | Thân mục nói |
|---|---|---|
| **GĐ-01** (dòng 52) | `**Giả định**` · rủi ro **TRUNG BÌNH** — đang sống | *"~~Hai người cùng thao tác trên một bàn~~ · **ĐÃ THAY bằng quy tắc, 2026-09-02**"*, `Trạng thái: Superseded` |
| **GĐ-05** (dòng 56) | `**Giả định**` · rủi ro **TRUNG BÌNH** — đang sống | *"~~Thao tác nhầm ngoài ca 'bấm nhầm một mẻ'~~ · **ĐÃ THAY bằng quy tắc, 2026-09-02**"*, `Trạng thái: Superseded` |

Ba dòng cùng bảng — GĐ-02, GĐ-03, GĐ-04 — **đã** được sửa thành `**Đã thay** 2026-09-02`. Hai dòng
này bị bỏ sót ở lượt **T-045**, lượt thay chính hai giả định ấy.

Và đoạn văn **ngay dưới bảng** đi theo hai dòng sai: *"Hai giả định còn lại đều **TRUNG BÌNH** và
cả hai chờ ai đó gặp ca thật"* — trong khi phần mở đầu mục *Giả định BA*, cách đó ~1830 dòng, viết
*"**CẢ NĂM mục đã bị thay trong ngày 2026-09-02**, và mục này nay **không giữ giả định nào còn
hiệu lực**"*. Cùng một file, hai câu trả lời cho câu hỏi *"còn giả định nào đang sống không?"*.

**Impact:**
- **Câu hỏi mà bảng này tồn tại để trả lời là câu hỏi nó trả lời sai.** Không ai đọc 2000 dòng ADR;
  người ta đọc bảng đầu file. Một phiên hỏi *"còn giả định nào chặn không"* sẽ nhận **hai** giả
  định đang sống thay vì **không**.
- **Nó chặn đúng một cổng.** Mục 6 của cổng chất lượng BA (`master_plan/BA_initial_plan_banh_cuon_ba_thanh.md`
  §12) là *"có danh sách quyết định chưa rõ/giả định"*. Danh sách **có**, nhưng nó nói hai câu khác
  nhau tuỳ chỗ đọc ⇒ BA-11 để trống mục ấy (`docs/product/0-ba/ban-hang/08-scenario.md`, mục
  *Cổng chất lượng BA*).
- **Sai theo chiều CHẶT HƠN thực tế** — chiều không ai phàn nàn: một phiên System Design sẽ né hai
  chỗ đã có luật thật, hoặc đi hỏi lại chủ quán một câu chủ quán đã trả lời ngày 2026-09-02.

**Cùng một cơ chế với `work/findings.md` F-015, khác chỗ đau.** F-015: đóng một **unknown** thì sửa
chỗ câu trả lời rơi vào, quên chỗ **nhắc tới** câu hỏi. Ở đây: thay một **giả định** thì sửa
**thân** mục, quên **mục lục** trỏ vào thân ấy. Cùng một hình: *cập nhật nơi nội dung sống, bỏ quên
nơi nội dung được liệt kê.* Khác một điểm quan trọng — F-015 rải qua nhiều file, còn ở đây **hai
chỗ mâu thuẫn nằm trong CÙNG một file**, cách nhau 1830 dòng.

**Vì sao không cổng nào bắt được:**
Gate 1b chấm đường dẫn mở được hay không; hai dòng bảng không chứa đường dẫn nào hỏng.
`scripts/brief.sh` in *LATEST DECISIONS* bằng cách đọc các mục `ADR-XXX`, không đọc dòng `GĐ-XXX`
của bảng. Không cổng nào so **một dòng chỉ mục** với **thân mục nó trỏ tới** — và đó là loại kiểm
tra rẻ: cùng một mã định danh, hai chỗ, một phép so chuỗi.

**Decision / Fix:**
Sửa thuộc **BA-10** (`docs/decisions.md` là owner của nó); `docs/decisions.md` nằm trong mục
*Không được sửa* của `prompt/BA/10-acceptance-scenarios-L2.md` nên **BA-11 không tự sửa**. Ba việc,
gom vào **BA-13**:

1. Dòng 52 và 56 của bảng: đổi cột trạng thái thành `**Đã thay** 2026-09-02`, đúng hình ba dòng
   GĐ-02/03/04 ngay cạnh; cột rủi ro gạch ngang như thân mục đã làm.
2. Đoạn văn dưới bảng: *"Hai giả định còn lại đều TRUNG BÌNH…"* → **cả năm đã bị thay**, không còn
   giả định nào đang sống. Giữ câu *"Hai mục CAO từng có đã được thay bằng quy tắc thật chứ không
   phải bị hạ mức"* — câu ấy vẫn đúng và vẫn đáng đọc.
3. **Kiểm ngược, không sửa theo trí nhớ** (CLAUDE.md §7.2): `grep -n 'GĐ-0' docs/decisions.md` rồi
   đọc **từng** chỗ — bảng, thân, mục mở đầu *Giả định BA*, và mọi chỗ ngoài file
   (`docs/product/0-ba/ban-hang/06-ngoai-le.md` §6.2 đã nói *"cả năm giả định nay đã bị thay"*,
   tức nó **đúng** và bảng mới là chỗ sai).

**Chưa đề xuất cổng riêng cho mục này.** CLAUDE.md §3.8: một cổng chỉ dựng sau khi cùng một vấn đề
trả giá **hai** lần. Đây là lần **một** cho hình *"mục lục lệch thân"*. Nhưng nó là họ hàng gần của
F-015 (lần **hai** cùng ngày) ⇒ nếu BA-13 dựng cổng cho F-015, hãy hỏi cổng ấy có phủ luôn ca này
không: cả hai đều là *"một mã định danh xuất hiện ở hai chỗ với hai trạng thái khác nhau"*.

**ĐÃ SỬA — 2026-09-03, BA-13, và câu hỏi ở đoạn trên có câu trả lời: CÓ, cổng ấy phủ luôn ca này.**
`scripts/check-doc-status.sh` phép **D** đọc từng `GĐ-XXX` ở bảng tổng hợp rồi so với dòng
`Trạng thái:` trong thân mục nó trỏ tới — đúng phép so chuỗi rẻ mà mục này gọi tên. Chạy trên bản
`git archive HEAD` trước khi sửa: **đỏ, đúng hai dòng 52 và 56**, mỗi dòng nêu cả số dòng của thân.

Ba việc của mục *Decision / Fix* đã làm đủ: hai dòng bảng nay ghi `**Đã thay** 2026-09-02 → I-018`
với cột rủi ro gạch ngang, đúng hình ba dòng GĐ-02/03/04 bên cạnh · đoạn văn dưới bảng nay nói
**cả năm** đã bị thay, khớp mục mở đầu *Giả định BA* cách đó ~1830 dòng · và `grep -n 'GĐ-0'` dẫn
tới **một chỗ thứ ba không nằm trong ba việc ấy**: `docs/product/99-unknowns.md` cũng đang kể
GĐ-01 và GĐ-05 là *"chờ ai đó gặp ca thật"*. Đã sửa cùng lượt — đúng bước *follow the pointers*
của CLAUDE.md §7.2, và là bằng chứng nhỏ rằng bước ấy vẫn cần người làm, cổng không thay được.

Hàng tiêu đề của bảng cũng đổi: `**Giả định — chưa có lời chốt**` → `**Giả định BA — cả năm ĐÃ
ĐƯỢC THAY bằng quy tắc thật, 2026-09-02**`. Nó không nằm trong ba việc trên, nhưng để nguyên thì
một hàng tiêu đề vẫn dạy đúng cái sai mà cả mục này viết ra để dọn.

**Related task:**
**BA-13** (nhận việc sửa — mở 2026-09-03) · **BA-10** (owner của `docs/decisions.md`) ·
**T-045** (lượt thay GĐ-01 và GĐ-05, để lại hai dòng bảng) · **BA-11** (lượt phát hiện) ·
**F-015** (cùng cơ chế, khác chỗ đau) · **F-001** (hai đời của một sự thật)

**Status:**
Fixed — 2026-09-03 (BA-13); phép D của Gate 1c nay chấm lại ở mọi lượt

---

### F-022 — Hai mục ĐÃ CHỐT trả lời khác nhau cho cùng một câu hỏi, và chỉ lộ ra khi DIỄN một scenario

**Date:** 2026-09-03 · phát hiện khi chạy **BA-11**, qua **hai lượt đọc context sạch** (Gate 6)

**Problem:**
Ba chỗ trong `docs/product/0-ba/ban-hang/` mà **hai mục đã chốt** cho **hai** câu trả lời khác nhau
cho **một** câu hỏi cụ thể. Không mục nào sai một mình; cái sai chỉ tồn tại **giữa** chúng.

| # | Câu hỏi | Mục A nói | Mục B nói | Owner |
|:--:|---|---|---|---|
| 1 | Phiên bàn mở **lúc nào**? | §3.1.1 bước 1: *"Khách ngồi vào một bàn đang trống. **Hệ thống mở** cho bàn đó một phiên bàn"* | §5.3 bảng dòng 1 + §3.1.2: *"khách ngồi vào bàn trống **VÀ lượt gọi đầu tiên được tạo**"* | **BA-03** (§3.1) |
| 2 | **Ai** bấm *"đã ra bàn"* cho một đơn **giao tận nơi**? | §5.4 bảng: ***người đứng quầy*, trên POS** | §3.2.2 + §5.2: người có mặt lúc trao hàng là ***nhân viên quán* đi giao**, và chính người ấy bấm *đã giao* + *đã thu tiền* | **BA-07** (§5) |
| 3 | *"Nâng giá một cái bánh nhân thường từ 4.000 lên 5.000"* là thao tác gì? | Ô bảng `shop-facts.md` §4.2 có sẵn ba ô cho ba mức nhân ⇒ nâng ô *Thịt thường* ⇒ suất giò mới **29.000** | §4.1 + §4.6 luật 2: giá gốc **là ô Chay**, hai ô kia là **phụ thu** ⇒ phụ thu không đổi ⇒ suất giò mới vẫn **25.000** | **BA-05** (§3.3.3) và `quality/invariants.md` **I-009** |

**Chỗ 3 nặng nhất, vì nó chạm tiền và nằm trong ví dụ có số DUY NHẤT của §3.3.** §3.3.3 tự khai
*"đây là chỗ duy nhất §3.3 có số"*, và `quality/invariants.md` I-009 chép đúng thao tác ấy vào mục
*Verification* — tức **kịch bản kiểm invariant tiền của cả repo** dựa trên một câu cho hai kết quả.
Thêm một hệ quả không ai viết ra: nâng riêng ô *Thịt thường* lên 5.000 làm nó **bằng** ô *Thịt
nhiều* (cũng 5.000), tức **xoá mất bậc phụ thu lượng nhân +1.000** của `shop-facts.md` §4.4 — sau
lần đổi giá ấy, *thường* và *nhiều nhân* cùng giá, và không ai chốt điều đó.

**Impact:**
- **Chỗ 1** — một bàn trống có được phép mang một phiên **đang mở** hay không, hai mục hai câu trả
  lời. Đọc theo §3.1.1 thì mọi bàn có khách đều có phiên, kể cả bàn chưa gọi gì; đọc theo §5.3 thì
  không. Nó chạm `quality/invariants.md` **I-001** (*một bàn thuộc nhiều nhất một phiên chưa thanh
  toán*) và chạm cách đếm bàn trống ở quầy.
- **Chỗ 2** — nếu đọc theo §5.4 thì người đứng quầy phải bấm *"đã ra bàn"* cho một suất **đang ở
  nhà khách**, thứ quầy không nhìn thấy; nếu đọc theo §3.2.2 thì §5.4 thiếu một người kích hoạt.
  Vì §5.5 buộc **mọi** việc phải `Đã ra bàn` **trước** khi đơn `Hoàn thành`, đọc sai chỗ này là
  **đơn giao tận nơi không bao giờ `Hoàn thành` được**, hoặc quầy bấm khống một mốc.
- **Chỗ 3** — sai **âm thầm** đúng kiểu §3.3 mô tả: hai người đọc cùng một câu, ra hai số tiền, và
  không có lỗi nào nổ ra. Nó còn là kịch bản kiểm của I-009 ⇒ một bài kiểm viết theo nó có thể
  **xanh trong khi sản phẩm sai**, hoặc ngược lại.

**Vì sao ba vòng rà trước không bắt được — phần đáng giữ nhất của mục này:**
Cả ba chỗ **lọt qua mọi cách đọc theo mục**, vì mỗi mục **tự nó đúng và tự nó đầy đủ**. Chỉ khi
**diễn một scenario** — đi từ đầu đến cuối và bắt mỗi bước phải trỏ về một mục — thì hai mục mới bị
đặt cạnh nhau và chỗ lệch mới hiện ra. BA-01…BA-10 đọc và viết **từng mục**; BA-11 là lượt đầu
tiên đi **ngang** qua chúng.

⇒ **Luật rút ra, rộng hơn ba chỗ này:** *một bộ tài liệu mà mọi mục đều đúng vẫn có thể mâu thuẫn,
và cách duy nhất tìm ra là bắt nó diễn một ca chạy xuyên nhiều mục.* Đó chính là lý do §12 kế hoạch
gốc đặt ba scenario **sau cùng** chứ không rải vào từng task — và là bằng chứng cổng ấy có tác
dụng thật, không phải nghi lễ.

**Và một điểm về cách nghiệm thu:** cả ba chỗ đều do **lượt đọc context sạch** (Gate 6) tìm ra,
không do phiên viết tài liệu tìm ra. Phiên viết đã đọc cả tám file nên nó **tự vá chỗ lệch trong
đầu** mà không nhận ra mình đang vá. Người chỉ được đọc tài liệu thì không vá được — nó tắc, và
chỗ tắc là bằng chứng. Gate 6 không phải thủ tục thừa.

**Decision / Fix:**
**BA-11 không sửa chỗ nào** — §1–§7 nằm trong mục *Không được sửa* của
`prompt/BA/10-acceptance-scenarios-L2.md`. Ba việc, gom vào **BA-13**:

1. **Chỗ 1 — §3.1.1 bước 1 theo §5.3**, vì hai mục (§5.3 và §3.1.2) nói cùng một câu và chỉ §3.1.1
   nói khác. Viết lại bước 1 thành *"khách ngồi vào bàn trống, và phiên mở khi lượt gọi đầu tiên
   của bàn ấy được tạo"*. **Đừng sửa ngược** — sửa §5.3 theo §3.1.1 là chọn phe thiểu số.
2. **Chỗ 2 — hỏi trước khi viết.** Đây **không** phải chỗ chọn giữa hai câu đã có: chủ quán chốt
   ngày 2026-09-01 rằng *người đứng quầy* bấm cả hai mốc (U-021), và ca **đơn giao tận nơi** không
   nằm trong câu hỏi lúc ấy. ⇒ Ghi thành một **`U-XXX` mới** ở `docs/product/99-unknowns.md` đúng
   hình dạng ADR-007, đừng tự suy. Suy hộ ở đây là dựng một luật chủ quán chưa nói (CLAUDE.md §3.5).
3. **Chỗ 3 — viết lại ví dụ §3.3.3 và mục *Verification* của I-009 thành một thao tác CHỈ CÓ MỘT
   NGHĨA.** `docs/product/0-ba/ban-hang/08-scenario.md` Scenario 3 đã làm sẵn cách viết ấy: *nâng
   **giá gốc (giá chay)** của một cái bánh cuốn từ 3.000 lên 4.000* ⇒ phụ thu §4.4 không đổi ⇒ suất
   giò nhân thường mới = 9.000 + 4 × 5.000 = **29.000**, đúng con số §3.3.3 đã chốt, và bậc *nhiều
   nhân* vẫn còn (6.000). Sửa **cả hai** chỗ trong cùng một lượt — để lệch một chỗ là đẻ ra đúng
   con bug này lần nữa.

**Không mở finding cho một chỗ thứ tư đã xét và loại:** mốc `Đã ra bàn` của đơn mang đi là lúc
**trao** chứ không phải lúc **đóng gói** — §5.4 viết gộp *"đóng gói và trao"*, nhưng ghép với §5.5
thì chỉ còn một cách đọc, nên đó là chỗ **suy ra được**, không phải chỗ hở. Ghi ra đây để lượt sau
khỏi mở lại nó.

**ĐÃ XỬ — 2026-09-03, BA-13. Hai chỗ sửa, một chỗ KHÔNG sửa, và chỗ không sửa mới là chỗ đúng.**

- **Chỗ 1 — sửa §3.1.1 bước 1 theo §5.3**, đúng phe đa số. Bước 1 nay đọc *"khách ngồi vào bàn
  trống, và phiên mở khi lượt gọi đầu tiên của bàn ấy được tạo"*, kèm một câu hệ quả mà không mục
  nào từng viết ra: **một bàn có khách ngồi mà chưa gọi gì thì vẫn ở `Trống`**, và quầy đếm nó là
  bàn trống. Câu ấy là thứ phiên System Design cần để đếm bàn, và nó chính là chỗ hai cách đọc cũ
  cho hai kết quả khác nhau.
- **Chỗ 3 — sửa §3.3.3 và mục *Verification* của I-009 TRONG CÙNG một lượt**, đúng cảnh báo của
  mục này. Cả hai nay viết *"nâng **giá gốc (giá chay)** của một cái bánh cuốn từ 3.000 lên
  4.000"* — thao tác **chỉ có một nghĩa**, ra đúng 29.000, và bậc phụ thu *nhiều nhân* vẫn còn.
  §3.3.3 được thêm hẳn một đoạn nói **vì sao** không viết *"nâng giá bánh nhân thường"*: giá một
  cái bánh nhân thường **không phải một ô sửa được** mà là *giá gốc + phụ thu*. `08-scenario.md`
  Scenario 3 bước 2 đã viết đúng từ trước ⇒ nay **ba chỗ** nói cùng một câu.
- **Chỗ 2 — KHÔNG sửa, và đó là kết quả đúng.** Mở **U-031** ở `docs/product/99-unknowns.md`
  (*Đang mở*), đúng hình dạng ADR-007, và `./scripts/brief.sh` in nó ra ở mục *OPEN UNKNOWNS* —
  tức mọi phiên sau đều thấy. Ghi thêm dấu vào **cả hai** chỗ đang nói ngược nhau: một gạch đầu
  dòng ở §5.4 (*NGOẠI LỆ CHƯA CÓ LỜI CHỐT — đơn giao tận nơi*) và một câu trong ô bảng §5.2. Trước
  lượt này, hai mục nói hai câu khác nhau **mà không mục nào biết mình đang tranh chấp**; nay cả
  hai đều trỏ về cùng một câu hỏi đang mở, nên phiên đọc bất kỳ mục nào cũng dừng lại đúng chỗ.
- **Cổng cho chỗ 3? Không có, và đây là chỗ đáng nhớ nhất của mục này.** `check-doc-status.sh`
  (ADR-032) bắt được *một mã hai trạng thái*; nó **không** bắt được *một câu tiếng Việt có hai
  cách đọc ra hai số tiền*. Chỗ ấy chỉ lộ ra khi có người **cộng lại tiền** — và nó đã lộ ra đúng
  như thế, ở lượt đọc context sạch của Gate 6. Đừng ai kết luận rằng cổng mới phủ cả F-022.

**Related task:**
**BA-13** (đã làm 2026-09-03: chỗ 1 và 3 sửa, chỗ 2 thành **U-031**) · **BA-03** (chỗ 1) · **BA-07** (chỗ 2) ·
**BA-05** (chỗ 3) · **BA-11** (lượt phát hiện) · `quality/invariants.md` **I-001**, **I-009** ·
**F-015** và **F-021** (cùng ngày, cùng họ: hai chỗ của một sự thật lệch nhau) ·
**F-004** (đọc rộng hơn chữ chủ quán nói — vì sao chỗ 2 phải hỏi chứ không suy)

**Status:**
Fixed — 2026-09-03 (BA-13): chỗ 1 và chỗ 3 đã sửa; chỗ 2 chuyển thành **U-031**, đang chờ chủ quán

---

### F-023 — Một ADR giao lược đồ · API · route cho hai tài liệu, mà cả hai đều tự khai không sở hữu chúng

**Problem:**
`docs/decisions.md` **ADR-014**, thân mục, viết: *"Tên bảng, tên cột, khoá ngoại, API, route vẫn
thuộc `docs/product/1-system-design/architecture.md` và `master_plan/prompt-fullstack.md`
§3.4–§3.7 (CLAUDE.md §2 không đổi một dòng nào)."* Đọc hai tài liệu ấy thì cả hai nói ngược:

| Nơi ADR-014 giao việc | Chính nó viết gì |
|---|---|
| `docs/product/1-system-design/architecture.md` | §8, cuối mục: *"**Điều tài liệu này cố ý KHÔNG làm:** không đặt tên bảng, không đặt tên cột, không vẽ khoá ngoại. Chốt lược đồ là việc của tầng System Design"* |
| `master_plan/prompt-fullstack.md` | banner đầu file: *"**Schema · API · route · bất biến CHƯA có nhà — đừng đi tìm.** Bốn thứ đó là **đầu ra của pha 1–4**… tính tới 2026-08-31 chúng chưa tồn tại ở đâu cả"* |

Và câu trong ngoặc của ADR-014 — *"CLAUDE.md §2 không đổi một dòng nào"* — đúng theo nghĩa đen
nhưng dẫn sai: bảng §2 **không có hàng nào** cho lược đồ, API hay route. Nên hôm nay ba tài liệu
nói ba câu khác nhau về cùng một câu hỏi *"ai sở hữu lược đồ"*: **giao cho hai file** · **cả hai
từ chối** · **§2 im lặng**.

Một chi tiết nữa của cùng câu banner: nó xếp **bất biến** vào loại *"chưa có nhà"*, trong khi
`quality/invariants.md` là owner của *Business invariants* theo `CLAUDE.md` §2 và đang giữ
`I-001`…`I-018`. Câu ấy đúng vào 2026-08-31 và đã hết đúng từ lâu.

**Impact:**
Chỗ này nằm đúng trên đường đi của pha 2. Phiên mở pha 2 sẽ đọc ADR-014, tới
`architecture.md` §8, thấy nó từ chối, rồi rơi vào một trong hai kết cục:

- **dựng lược đồ trong `architecture.md`** — phá đúng câu §8 của chính file ấy, và bơm tên bảng
  vào một tài liệu mà `docs/product/00-index.md` giới thiệu là *"đặc tả, không phải mã"*;
- **hoặc coi đề xuất 16 bảng ở `prompt-fullstack.md` §3.5 là lược đồ đã chốt** — đó là một bản
  viết **2026-08-31**, trước phần lớn quyết định của chủ quán, và `architecture.md` §8 đã đo được
  **sáu** thứ nó chưa có chỗ cất (vết hoàn tiền · khoản nợ · vết thao tác · ai đang trực trạm nào ·
  note *"đem về"* · đã phục vụ bao nhiêu cho từng bàn).

Kết cục thứ hai đắt hơn: nó thi công một lược đồ **thiếu chỗ cất vết hoàn tiền và khoản nợ**, tức
là đối soát ngưỡng 0đ (`shop-facts.md` §6.10) không thực hiện được — trong khi đó là cổng chất
lượng mạnh nhất của cả dự án.

**Cùng họ với F-021**, chỉ khác tầng: F-021 là *bảng chỉ mục nói ngược thân của chính nó*; đây là
*một ADR nói ngược hai tài liệu mà nó trỏ tới*. Cổng `scripts/check-doc-status.sh` (ADR-032) không
bắt được ca này: nó so `U-XXX` và `GĐ-XXX`, không so một câu giao sở hữu.

**Decision / Fix:**
Không sửa trong lượt phát hiện (T-048 viết kế hoạch, không thi công pha 1). Việc sửa là bước
**P1-01** ở `master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §6, và nó phải làm đủ ba việc trong
**một** lượt: (1) chốt bằng một ADR mới ai sở hữu lược đồ · API · route, theo trục pha đã có
(pha 2 · pha 3 · pha 4); (2) sửa câu sai trong ADR-014 — sửa **tiến**, ghi một khối sửa đổi, không
viết lại lịch sử (ADR-008); (3) `CLAUDE.md` §2 có câu trả lời cho ba thứ ấy, kể cả khi câu trả lời
là *"chưa có owner, sinh ra ở pha N"* — một hàng nói *chưa có* vẫn hơn một bảng im lặng.

**Related task:**
**T-048** (lượt phát hiện) · **P1-01** (lượt sửa) · `docs/decisions.md` **ADR-014** · **ADR-035**
(quyết định thay nó) · **ADR-008** (sửa tiến) · **F-001** (hai bản của một sự thật) · **F-021**
(chỉ mục nói ngược thân)

**Status:**
**Fixed 2026-09-04 (P1-01)** — đủ cả ba việc mà mục *Decision / Fix* đòi, trong một lượt:

1. **`docs/decisions.md` ADR-035** chốt sở hữu theo trục **pha**: lược đồ → pha 2 · hợp đồng API →
   pha 3 · route/component → pha 4 · **tầng bảo vệ** của từng `I-0xx` → pha 1; và ghi thẳng rằng
   `master_plan/prompt-fullstack.md` §3.4–§3.7 **không sở hữu thứ gì** — nó là đầu vào để đối
   chiếu, không phải đầu ra đã chốt.
2. **ADR-014** có khối *SỬA ĐỔI 2026-09-04*: câu cũ ở lại nguyên văn (ADR-008 — sửa tiến), khối mới
   nói nó sai ở đâu, giữ lại phần vẫn đúng (mục đích chặn folder `docs/product/` thành owner thứ
   hai của kiến trúc), và trỏ sang ADR-035.
3. **`CLAUDE.md` §2 có bốn hàng mới**, ba hàng ghi thẳng *chưa có owner — sinh ra ở pha N*, kèm
   luật: hàng ấy đổi thành tên file thật trong **cùng thay đổi** mở thư mục của pha đó.

**Hai câu pointer nói ngược quyết định mới cũng sửa trong cùng lượt** (`CLAUDE.md` §7.2 — pointer
lệch là bug của lượt này): `docs/product/1-system-design/architecture.md` §8 không còn giao việc
chốt lược đồ cho *"tầng System Design"* (nay là pha 2), và banner `master_plan/prompt-fullstack.md`
không còn xếp **bất biến** vào loại *chưa có nhà* — `quality/invariants.md` giữ `I-001`…`I-020`.
Câu *"cố ý KHÔNG làm"* của §8 thì **ở lại**: nó đúng, và nó luôn đúng — chỗ sai là câu giao việc,
không phải câu từ chối.

**Cái finding này KHÔNG chữa được, ghi ra để đừng ai tưởng đã có cổng:** không cổng nào của repo
đọc được ranh giới pha. Một tên bảng viết vào file pha 1 đi qua cả năm cổng mà không cổng nào đỏ;
phép rà duy nhất là **P1-12**, và nó chạy một lần, cuối pha.

---

### F-024 — Một deliverable bị bỏ rơi vì task đóng trước khi giao nó, và ba tài liệu vẫn trỏ về task đã *Done*

**Problem:**
`docs/product/1-system-design/architecture.md` §11 viết: *"⇒ **Phương án "ba con số" ở §3 hết đúng
và phải viết lại.**"* rồi khép lại bằng *"Việc viết lại §3 vẫn là của **T-036** — T-037 chỉ gỡ dòng
chặn này, không viết hộ đặc tả."* Entry T-037 ở `work/backlog.md` nói cùng một câu: *"bốn con số là
deliverable của T-036"*.

**T-036 đã *Done* từ 2026-09-01 và không giao deliverable ấy.** Đo lại hôm nay 2026-09-03: §3
(*Mặt POS*) không chứa cụm *"đã làm xong"*, *"còn ở bếp"* hay *"đã ra bàn"* ở bất kỳ dòng nào —
`grep -n` trên cả file chỉ ra bốn dòng, và cả bốn nằm ở §9, §11 và một chú thích, không dòng nào
trong §3. Bảng quầy ở §3 vẫn là *"CẦN LÀM (tổng)"* + *"CẦN LÀM (cho bàn nào)"*, tức phương án mà
§11 của chính file ấy tuyên bố **hết đúng**.

Không task nào đang ở *Ready* hay *In Progress* nhận việc này. Nó không nằm trong entry của T-036
(đã đóng), không nằm trong BA-12 (BA-12 viết **mục nghiệp vụ** ở `docs/product/0-ba/`, không sửa
đặc tả kiến trúc), và không có `F-XXX` nào trước lượt này ghi nó.

**Impact:**
Ba tài liệu cùng chỉ về một task đã đóng, nên **mỗi phiên mới đọc §11 đều kết luận rằng có người
khác đang lo việc này** — cùng cơ chế đã làm `U-011` vô hình, chỉ khác là chỗ trống ở đây được che
bằng một cái tên chứ bằng một dòng bị cắt (F-012).

Hậu quả ở quán, nếu nó đi tiếp vào pha 2: bảng quầy không có con số *"đã làm xong, còn ở bếp"*, nên
người đứng quầy không thấy bánh đang nằm chờ. Chủ quán đã nói thẳng là chuyện nằm chờ có thật và kể
ba lý do (S-4, 2026-09-01) — chờ đủ đĩa · chờ người rảnh tay bưng · chờ món khác của cùng bàn. Mất
con số ấy là mất đúng thứ đã hỏi chủ quán hai lần mới lấy được.

**Vì sao vòng rà trước không bắt:** T-036 sửa **sáu pointer** trong cùng lượt, và §11 là **một**
trong sáu — nó được sửa đúng phần *nội dung đã cũ* (*"bảng quầy không biết khoảng chờ"*) và giữ lại
phần *giao việc* (*"vẫn là của T-036"*). Rà pointer theo *"câu này còn đúng không"* thì câu ấy đúng
lúc viết; câu hỏi không ai đặt là *"cái tên trong câu này còn sống không"*. Đó là một phép so mới:
**mọi câu giao việc cho một mã task phải được chấm lại khi mã ấy sang *Done***.

**Decision / Fix:**
Không sửa trong lượt phát hiện. Việc sửa là bước **P1-09** ở
`master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §6: viết lại §3 với **bốn** con số (đơn vị
**bấm** là mẻ theo U-017, đơn vị **đếm** là bàn theo §5.3), **và** gỡ câu §11 đang giao việc cho
T-036 trong cùng một lượt. Bước ấy chờ **BA-12** và **S-5** — nên chỗ trống này còn sống thêm một
thời gian, và đó là lý do nó phải có một mã để ai cũng thấy.

**Related task:**
**T-048** (lượt phát hiện) · **P1-09** (lượt sửa) · **T-036** (task đã đóng mà vẫn được giao việc) ·
**T-037** (entry nhắc lại cùng câu) · **BA-12** · **S-5** (`master_plan/shop-facts.md` §7.2) ·
`docs/decisions.md` **ADR-026** · **F-012** (chỗ trống được che, phiên sau không thấy)

**Đóng 2026-09-07 (P1-09).** `docs/product/1-system-design/architecture.md` §3 có thêm **§3.4**:
bốn con số (khách đã gọi · đã làm xong, còn ở bếp · đã bưng ra bàn · còn thiếu), phân biệt *còn
thiếu* (người bưng) với *nhu cầu* (bếp), và con số thứ tư nhảy theo bậc mẻ (U-017). §11 hết câu
giao việc cho `T-036` — câu kể lại lịch sử S-4/U-017 ở lại nguyên văn (**ADR-008**). Hai chỗ từng
"đang chờ" lúc mở finding nay đã khác: **BA-12 xong 2026-09-04** nên nền nghiệp vụ
(`docs/product/0-ba/ban-hang/03-lat-cat.md` §3.4) có sẵn; **`U-033` đóng 2026-09-06** (tính cho bàn
khác đang chờ, quầy chọn và cập nhật) nên §3.4 viết thẳng luật ấy thay vì "đang treo" như prompt
gốc dự kiến. **`S-5` vẫn còn treo** — bấm *"đã bưng ra bàn"* theo đơn vị nào chưa hỏi chủ quán
(`shop-facts.md` §7.2) — §3.4 viết theo phương án hẹp (**theo bàn**) và đánh dấu rõ là chỗ suy ra;
S-5 có lời khác thì cột ấy viết lại. `grep -rn "ba con số"` sau khi sửa: mọi chỗ còn lại đều kể lại
lịch sử (`docs/decisions.md`, §11 và §3.4 của chính `architecture.md`), không chỗ nào trình bày nó
như phương án đang hiệu lực (**F-018**). `./scripts/gate.sh` xanh.

**Status:**
Fixed (2026-09-07, P1-09)

---

### F-025 — Phiên song song chạy `git commit` và nhặt luôn thay đổi CHƯA COMMIT của phiên kia, dưới subject của task mình

**Problem:**
Ngày **2026-09-03 lúc 22:13**, trong lúc phiên T-048 đang viết dở, một phiên song song (đang chạy
**BA-12**) commit `39ca608` với subject **`BA-13: dọn năm chỗ nói lệch nhau, cổng chất lượng BA 9/9`**
— **trùng từng chữ** với `1b9d238`, commit thật của BA-13 lúc 17:27 cùng ngày. Nội dung `39ca608`:

| File | Dòng | Của ai |
|---|---:|---|
| `work/backlog.md` | +2 −1 | **của phiên BA-12** — chuyển dòng BA-12 xuống *In Progress*, đúng việc của nó |
| `docs/product/99-unknowns.md` | +23 | **của T-048** — nguyên văn gạch đầu dòng **U-032**, bản nháp đầu, đang viết dở |

Ba cổng của repo đều xanh trong lúc chuyện này xảy ra, và không cổng nào **có thể** đỏ:

- **Gate 7b** (`scripts/check-commit-block.sh`, ADR-006) đọc *khối commit mà phiên viết ra* và
  chấm nó theo `work/scope.txt`. Ở đây không có khối nào: người gõ `git commit` ở terminal, đúng
  chỗ mà `CLAUDE.md` §6.2 đã nói Gate 7 không với tới.
- **Gate 8** (`scripts/hooks/commit-msg`, ADR-010) chấm subject có **rỗng nghĩa** hay không. Subject
  này không rỗng nghĩa — nó hoàn hảo, chỉ là **của task khác**.
- **Gate 3** chấm *thay đổi trong cây* theo scope. `work/scope.txt` lúc ấy giữ **cả** khối T-048
  **và** khối BA-12 (phiên BA-12 đã **thêm** khối của mình chứ không ghi đè — đúng luật F-014), nên
  hợp hai khối lại thì `99-unknowns.md` nằm trong scope. Gate 3 không có khái niệm *"trong scope
  của ai"*.

Đây là **lần thứ tư** repo này có hai commit trùng subject — đo lại bằng git 2026-09-07, bảng đủ
năm nhóm ở **F-031**: `1b1d5f5`/`0b3a337` (T-020, ghi ở **F-009**), rồi `BA-06` và `BA-09` (hai
nhóm chưa được ghi ở đâu), rồi nay `1b9d238`/`39ca608`.

**Impact:**
- **Một task nằm trong commit mang tên task khác.** Ai đọc `git log` để tìm lúc `U-032` được mở sẽ
  thấy nó ở một commit nói về BA-13 — trong khi `U-032` sinh ra từ T-048 và chỉ có nghĩa cùng bước
  **P1-03**. `docs/decisions.md` **ADR-008** (sửa **tiến**, không viết lại lịch sử) nghĩa là dòng
  sai này **ở lại vĩnh viễn**, nên cái duy nhất chữa được là một bản ghi như mục này.
- **`git revert` mất an toàn thêm một lần nữa.** Hai commit trùng subject thì `git revert` theo tên
  không còn xác định — đúng lý do **T-023** phải dừng lại và chờ chủ repo quyết.
- **Phần bị nhặt là một bản NHÁP.** Bản `U-032` trong `39ca608` là bản đầu, chỗ chèn còn cắt ngang
  một đoạn văn của mục *Đang mở*; bản đọc được nằm trong lượt commit của T-048. Nói cách khác,
  lịch sử repo có một commit trong đó tài liệu **đang hỏng giữa câu**.
- **Ngược lại, cái KHÔNG hỏng cũng đáng ghi:** phiên BA-12 **thêm** khối scope của mình thay vì ghi
  đè, nên không phiên nào mất scope. Đó là luật của **F-010** · **F-014** đang chạy đúng — chuyện
  hỏng lần này nằm ở `git add`, không ở `work/scope.txt`.

**Decision / Fix:**
Không sửa lịch sử trong lượt phát hiện (ADR-008), và không tự quyết thay chủ repo — cùng lý lẽ đã
dừng **T-023** lại. Ba việc **đã** làm trong lượt này: (1) mục này, để `git log` có chỗ đối chiếu;
(2) khối commit của T-048 nói rõ `U-032` **đã ở trong `39ca608`**, phần còn lại mới là của nó;
(3) không gộp thay đổi chưa commit của phiên BA-12 (`docs/product/0-ba/ban-hang/03-lat-cat.md`) vào
khối ấy, đúng `CLAUDE.md` §6.1.

**Chỗ chưa có lời, để chủ repo quyết** — đừng phiên nào tự làm:

- **Có dựng cổng thứ chín không?** Cái duy nhất chặn được ca này là một hook **`pre-commit`** hỏi
  *"mọi file đang `git add` có thuộc **một** khối scope không"* — tức `work/scope.txt` phải mang
  **nhãn chủ** đọc được bằng máy, thứ hôm nay chỉ là chú thích cho người. Đó là một thiết kế thật,
  không phải một dòng sửa, và `CLAUDE.md` §3.8 nói chỉ dựng luật mới khi cùng một vấn đề đã tốn hai
  lần — lần này là lần thứ hai của họ *"`git add` nhặt file của task khác"* (F-009 là lần đầu).
- **Hai commit trùng subject** `39ca608`/`1b9d238` xử thế nào: để nguyên (ADR-008) hay xử như
  T-023 đang chờ. Cùng một câu hỏi, nay có thêm một ca.

**LẦN THỨ HAI CỦA CHÍNH F-025 — 2026-09-04, và lần này ca xảy ra ĐÚNG NHƯ MỤC NÀY DỰ BÁO.**
Trong lúc phiên **T-050** đang viết dở (chuyển lời chốt Đ-3 về owner), một phiên song song đang
chạy **P1-01** commit **`da7dd2f`** — subject `P1-01: ADR-035 chốt sở hữu theo pha, đóng F-023` —
và nhặt luôn **cả ba khối `work/backlog.md` của T-050**: dòng bảng mục lục, dòng `[x] T-050` ở
*Done*, và toàn bộ entry `<a id="t-050">`. Ba khác biệt so với ca ngày 2026-09-03, cả ba đều đáng
ghi:

- **Phần bị nhặt lần này KHÔNG hỏng giữa câu.** Ba khối vào commit ở trạng thái đã viết xong, đọc
  được. Cái hỏng chỉ là **tên commit**: ai đọc `git log` tìm lúc Đ-3 về owner sẽ thấy nó dưới một
  subject nói về P1-01.
- **`work/scope.txt` cũng bị `git add`**, tức pattern suýt vào lịch sử — đúng thứ `CLAUDE.md` §6
  cấm. Nó **không** lọt vào `da7dd2f` (commit ấy chỉ lấy 10 file), nhưng nó **ở lại trong index**
  cùng bốn file nội dung của T-050; phiên T-050 phải `git restore --staged work/scope.txt` để gỡ.
  Hai lần trước chưa có vế này.
- **Lần thứ ba của họ *"`git add` nhặt file của task khác"*** — F-009 (lần 1) · F-025 ca
  `39ca608` (lần 2) · nay `da7dd2f`. Mục *Chỗ chưa có lời* dưới đây dẫn `CLAUDE.md` §3.8 —
  *chỉ dựng luật mới khi cùng một vấn đề đã tốn hai lần* — và viết *"lần này là lần thứ hai"*.
  **Ngưỡng ấy nay đã qua**: đủ điều kiện dựng cổng `pre-commit`, và câu hỏi *có dựng không* vẫn là
  câu của chủ repo, không phiên nào tự quyết.

**LẦN THỨ BA — 2026-09-07, giữa lúc phiên P1-09 đang viết dở.** Commit `a1832cd` (subject
*"Trỏ DOC-1 về F-019 (tách file), sửa backtick gãy trong finding"*) mang đúng thay đổi subject của
nó tả (`prompt/maintenance/11-product-folder-pha-L2.md`, +10 dòng) — **nhưng cũng nhặt luôn**
`work/findings.md` với **87 dòng thay đổi** không hề thuộc F-019: khối *Đóng* của **F-018** và
**F-020** (việc của phiên khác — T-047/F-018 đang chạy song song) **và** khối *Đóng* của **F-024**
mà chính phiên P1-09 đang viết dở lúc đó, chưa kịp giao khối commit riêng của mình.

- **Không mất nội dung** — khác ca `39ca608` (2026-09-03), cả ba khối *Đóng* đều ở trạng thái viết
  xong, đọc được. Cái hỏng lần này thuần là **quy về sai subject**: ai `git log` tìm lúc F-024 đóng
  sẽ thấy nó dưới một commit nói về F-019.
- **Phiên P1-09 xác nhận qua `git diff HEAD -- work/findings.md` rỗng** ngay sau khi phát hiện —
  bằng chứng nội dung đã nằm trong `a1832cd`, không cần viết lại. Phần còn thiếu (đặc tả §3.4 ở
  `architecture.md`, dòng Done ở `work/backlog.md`, dòng trạng thái P1-09 ở `work/backlog_done/backlog_SD.md`)
  được tách thành một patch **chỉ chứa đúng khối của P1-09** (`git apply --cached` trên một diff
  tay, vì `work/backlog.md` lúc đó cũng đang mang một khối Done khác của T-047 chưa commit, nằm
  sát ngay cạnh) rồi commit riêng (`53febdd`) — không gộp `work/scope.txt`,
  `CLAUDE.md`, `docs/decisions.md`, `scripts/check-commit-block.sh` hay `scripts/check-scope.sh`
  dù cả năm đang là thay đổi CHƯA COMMIT nằm sẵn trong cây (nợ của T-047 và các phiên khác, không
  phải của P1-09) — đúng luật *"uncommitted work that is not yours is not folded in"* (`CLAUDE.md`
  §6.1).
- **Đây là lần thứ ba của chính F-025** — sau `39ca608` (2026-09-03) và `da7dd2f` (2026-09-04),
  nay `a1832cd` (2026-09-07), ba ngày khác nhau chứ không cùng một ngày. Ngưỡng *"hai lần thì dựng
  luật"* (`CLAUDE.md` §3.8) đã bị vượt từ lần thứ hai; cổng `pre-commit` được đề xuất ở trên **vẫn
  chưa dựng** tính tới lượt này — quyết định vẫn thuộc chủ repo.

**LẦN THỨ TƯ — `66798b8` (2026-09-15), và lần này đo được rõ nhất vì phiên bị nhặt đã BÁO TRƯỚC.**
Commit mang subject **`T-076: ve NGUOI cua U-041 tro vao bang phan vai §3`** và một trong năm file
của nó là `work/backlog.md`, file ấy chứa **chín** entry của **sáu** lượt khác nhau: bốn dòng *In
Progress* (`T-072` · `T-073` · `T-074` · `T-075`) và năm dòng `- [x]` (`T-071` · `T-070` · `T-076` ·
`T-069` · **`P1-11`**). Subject không nói một chữ nào về tám entry không phải của nó — cùng vế thứ
hai mà **F-031** ghi.

Chỗ đáng giữ của lần này **không** phải con số bốn, mà là: **luật §6.1 đã được tuân thủ ở phía cho,
và vẫn hỏng ở phía nhận.** Lượt **P1-11** (2026-09-08) kết thúc bằng một khối commit **cố ý bỏ
`work/backlog.md` ra ngoài**, và báo cáo của nó nói thẳng lý do — nguyên văn: *"Đưa cả file vào khối
của tôi là lặp lại F-025 lần thứ tư … nên tôi để nó lại cho người commit hai task kia — subject của
họ phải kể tên cả ba."* Bảy ngày sau, `T-076` commit đúng file ấy và **không** kể tên ai. ⇒ Một lượt
làm đúng luật chỉ **dời** thay đổi chưa commit sang lượt sau; nó không bảo vệ được thay đổi ấy, vì
**không có chỗ nào để lại lời dặn cho lượt sau đọc**. Khối commit sống trong *báo cáo của một phiên
đã đóng*, và phiên kế tiếp không đọc báo cáo của phiên trước — nó đọc `scripts/brief.sh`, và brief
in mục *UNCOMMITTED* dưới dạng **danh sách tên file**, không kèm chủ của từng thay đổi.

**Hậu quả đo được của lần thứ tư, và nó nặng hơn "nhặt thừa": `HEAD` nay khẳng định một bản sửa mà
chính nó KHÔNG chứa.** Commit `66798b8` mang entry `work/backlog.md` của **T-070** — dòng tự khai
*"đóng `work/findings.md` F-039 … hai ca hồi quy A7c · A7d … đo hai chiều … 20/20 ca qua"* — nhưng
để nguyên ngoài commit cả ba thứ mà dòng ấy nói tới. Đo bằng git ngày 2026-09-16:

```text
HEAD work/backlog.md          — nhắc F-039 ba lần   (entry T-070 đã vào)
HEAD work/findings.md         — không có F-039      (finding chưa vào)
HEAD check-commit-block.sh    — không có bản sửa    (cổng vẫn đọc từng dòng)
HEAD check-commit-block.test.sh — không có A7c/A7d  (ca hồi quy chưa vào)
```

Ba lần trước, cái bị nhặt là **thay đổi thật của người khác** — thừa, nhưng đúng nội dung. Lần này
cái bị nhặt là **lời khai về một thay đổi**, tách khỏi thay đổi ấy, nên `HEAD` mang một câu sai:
một phiên đọc backlog trong `HEAD` sẽ tin Gate 7b đã hết mù với khối nối dòng, trong khi cổng trong
`HEAD` vẫn mù. **Không cổng nào hiện có bắt được hình này** — Gate 1c so *mã định danh* giữa hai tài
liệu (`U-XXX`, `GĐ-XXX`), không so *một entry backlog* với *thứ nó tự khai đã làm*; và cả hai phía
đều xanh vì mỗi file, đứng một mình, không tự mâu thuẫn. ⇒ Cái giá của partial pickup không đo bằng
số file bị nhặt, mà bằng việc **kho lưu trữ nói sai về chính nó**, và nói sai theo hướng an toàn
giả — tuyên bố một cổng đã được sửa.

⇒ **Đây là chỗ hở thật, và nó khác ba lần trước:** ba lần đầu là *phiên nhặt vì không để ý*; lần này
là *phiên nhặt vì không có cách nào biết*. Hai đường ra, **cả hai là quyết định của chủ repo**, lượt
này không tự dựng (`CLAUDE.md` §3.8 — ngưỡng đã qua từ lâu, nhưng cổng vẫn chưa ai chốt):
**(a)** một cổng `pre-commit` so tập file đang stage với các khối `work/scope.txt` và **kêu tên
khối khác** đang phủ cùng file ấy — thông tin ấy **đã có sẵn** trong `work/scope.txt`, không phải
dựng thêm phép đo nào; **(b)** rẻ hơn: `scripts/brief.sh` in mục *UNCOMMITTED* **kèm khối scope nào
đang phủ file đó**, để phiên sắp commit đọc được *"file này có chủ khác đang mở"* trước khi
`git add`. Đường (b) không chặn được gì, nhưng nó đặt sự thật vào đúng chỗ phiên sau **thật sự đọc**.

**Một hệ quả phải ghi, vì nó đã xảy ra:** dòng `- [x] P1-11` nay **đã nằm trong git** dưới subject
của `T-076`, nên lượt P1-11 **không** còn `work/backlog.md` trong khối bàn giao của mình. Ai đọc
lịch sử để tìm *"P1-11 xong lúc nào"* sẽ không tìm thấy nó bằng subject — cùng loại tốn kém mà
**F-031** và **T-023** đã ghi (hai commit trùng tên làm `git revert` mất an toàn).

**Related task:**
**P1-11** (lượt bị nhặt lần **tư**, và là lượt đã báo trước đúng ca này) · **T-076** (phiên song
song, chủ của `66798b8`) · **T-069** · **T-070** · **T-071** · **T-072** · **T-073** · **T-074** ·
**T-075** (bảy lượt khác cùng có entry trong commit ấy) ·
**T-050** (lượt bị nhặt lần hai) · **P1-01** (phiên song song, chủ của `da7dd2f`) ·
**T-048** (lượt phát hiện, và là phần việc bị nhặt) · **BA-12** (phiên song song, chủ của `39ca608`) ·
**P1-09** (lượt bị nhặt lần ba, phần còn lại tách commit riêng `53febdd`) · **T-047** (phiên song
song lần ba, phần F-020 của nó cũng bị nhặt cùng lúc) · **T-023** (hai commit trùng tên, đang chờ
chủ repo) · **F-009** (`git add` nhặt file ngoài task — lần đầu) · **F-010** · **F-014** (song song
trên một cây; lần này luật ấy chạy **đúng**) · **F-024** (nội dung bị nhặt lần ba) ·
`docs/decisions.md` **ADR-006** (Gate 7b) · **ADR-008** (sửa tiến) · **ADR-010** (Gate 8) ·
`CLAUDE.md` §6.1 · §6.2 · §3.8 (ngưỡng "hai lần" đã qua từ trước)

**Lần nữa — 2026-09-27, ghi bởi T-103 (Claude Code).** Commit `71f8705` subject `T-104` (đóng
F-019) mang theo toàn bộ phần chưa commit của **P2-05** (migration menu · giá, ba test, file lát
`03-luoc-do-menu-gia.md`, hàng `CLAUDE.md` §2) và dòng *In Progress* của **T-103** vừa ghi vào
`work/backlog.md` — trong khi T-103 đang chạy trên cùng cây. Body commit tự ghi *"Gate 3 đỏ chỉ vì
file P2-05/T-102 chưa commit"*, tức phiên ấy **thấy** file của người khác mà vẫn stage chúng. Không
mất dữ liệu; hệ quả là P2-05 không còn commit mang tên mình, cùng loại với dòng P1-11 ở trên.

**Lặp lại 2026-10-01 (ghi bởi Claude Code, phiên T-126 · P2A-08):** hai lần trong một phiên, ở clone
chính, một commit mang subject của task **khác** chỉ chứa phần sổ việc phiên này đang sửa dở:
`9391e86` *"T-128: Tách compose project…"* chỉ có `work/backlog.md` (dòng In Progress T-131 · P2A-08,
dòng Ready P2A-09 — không gì của T-128, T-128 đã ở `e090e1c`); `cd07721` *"T-129: Hạ vế đơn huỷ…"* chỉ
có `work/backlog.md` · `work/backlog_archive.md` · `work/findings.md` (T-131 *Done*, T-126 *In
Progress*, F-049 *Fixed*) — phần việc thật của T-129 vẫn chưa commit ở worktree `../lean_wt/T-129`.
Nội dung bị cuốn đi đúng nên không mất gì, nhưng subject của cả hai commit nói sai việc, và lịch sử
`git log --grep='^T-129:'` nay trỏ vào một commit không có việc nào của T-129. Hình mới so với lần đầu:
khối commit của một phiên **làm việc ở worktree riêng** được dán vào **clone chính**, nên đường dẫn
`work/…` trong khối khớp file của phiên khác.

**Lặp lại 2026-10-12 (ghi bởi Claude Code, phiên P3-11…P3-12):** khi commit `T-146`, phiên lấy danh sách
file bằng *mọi* file khác `HEAD` cộng *mọi* file chưa được theo dõi, chỉ loại một tên đã biết — và cuốn theo
`docs/private/be_feature/be_feature.md`, file của người khác xuất hiện giữa phiên. Phát hiện ngay lượt sau (Gate 1b
kêu đường dẫn hỏng của file ấy), commit chưa push nên sửa bằng `--amend` (`ce7e8f2` → `8734cfe`), file trả về dạng
chưa theo dõi. Hình mới: lỗi không nằm ở khối dán của người dùng mà ở **cách phiên tự dựng danh sách** — lọc theo
*file lạ đã biết* thay vì theo **scope của task**. Từ `P3-12` phiên lọc danh sách bằng các mẫu của chính scope file.

**Đã sửa 2026-10-19 (T-208):** chủ repo chọn dựng cổng (*"F-025: hook pre-commit"*). `scripts/hooks/pre-commit` (Gate 9) từ chối
commit khi file staged không cùng nằm trong scope của một task, khớp pattern bằng `check-scope.sh --match --task` (cùng phép với
Gate 3); không file scope nào có pattern thì im; lối thoát `--no-verify`. Test `scripts/pre-commit.test.sh` 10 ca, gồm một
`git commit` thật bị chặn. Hai commit trùng subject cũ để nguyên (ADR-008). Giới hạn: file scope cũ còn nằm lại mà rộng thì
vẫn có thể "che" một tổ hợp — xoá file scope sau khi commit (CLAUDE.md §3.4) vẫn là việc của phiên.

**Status:**
Fixed

---

**LẦN THỨ NĂM — `b3c7c6e` (2026-09-16), CÙNG MỘT PHIÊN BỊ NHẶT HAI LẦN TRONG HAI NGÀY LIỀN.**
Commit mang subject **`T-074: U-045 dong — may khong ket luan thieu, chu quan tu doc`** và hai file
của nó (`work/backlog.md`, `work/backlog_done/backlog_AD.md`) chứa **toàn bộ** phần của **T-075** (đóng `U-050`):
dòng `- [x] T-075` ở *Done*, và hai hàng `ADM-04` · `ADM-21` vừa được viết lại. Trước đó vài phút,
`6db4d44` cũng đã mang đi khối *lần thứ năm của F-014* mà T-075 vừa viết vào `work/findings.md`.

- **Phiên T-075 đã bị nhặt một lần rồi, ngày hôm trước** (`66798b8`, lần thứ tư ở trên) — nên đây
  là ca đầu tiên đo được rằng *bị nhặt* không phải tai nạn một lần: cùng một phiên, hai ngày, hai
  commit của hai phiên khác nhau, ba file khác nhau.
- **Không mất nội dung, và cả hai lần đều quy về sai subject.** Ai `git log` tìm lúc `U-050` đóng
  sẽ thấy nó dưới một commit nói về `U-045`.
- ⇒ Cùng kết luận với bốn lần trên, thêm một bằng chứng cho **ngưỡng đã vượt từ lâu**: đường vá
  bằng kỷ luật (*đọc `git diff --cached` trước khi commit*) đã thất bại lần thứ tư và lần thứ năm.
  Quyết định dựng `pre-commit` hay tách `git worktree` vẫn thuộc chủ repo.

**LẦN THỨ SÁU — `04c5a64` (2026-09-20 15:25), VÀ LẦN NÀY CÚ NHẶT TỰ ĐẺ RA MỘT CỔNG ĐỎ.**
Commit mang subject **` chuyển sang pha 2`** và chứa **toàn bộ** việc của **ADM-21** — mười một
file, từ `master_plan/shop-facts.md` §8.8 (lời `C36` về owner) tới ba mã `U-055` · `U-056` · `U-057`
mới mở, cộng file prompt `prompt/AD/ADM-21-loi-c36-ve-owner-L2.md`. Phiên ADM-21 đã giao khối commit
dán được của mình theo `CLAUDE.md` §6.1, kèm câu nói rõ `CLAUDE.md` và `work/backlog_done/backlog_DB.md` **không**
thuộc khối ấy; khối đó không bao giờ được dùng.

- **Cái mới so với năm lần trên: cú nhặt mang theo `work/scope.txt` với pattern còn nguyên.** Hai
  khối — T-081 và ADM-21 — đi thẳng vào git, nên **Gate 3 đỏ ở MỌI lượt** kể từ đó
  (**F-020** · **ADR-043**). Năm lần trước chỉ đặt nội dung vào sai commit; lần này nó còn để lại
  một cổng đỏ sống hai ngày, tới khi có phiên dọn (2026-09-22, lần thứ **ba** của món nợ ấy sau
  T-047 và T-078).
- **Subject nói ít hơn mọi lần trước.** Bốn lần đầu subject ít nhất còn nêu tên **một** task thật;
  ` chuyển sang pha 2` không nêu task nào, và còn mở đầu bằng một dấu cách. Ai `git log` tìm *"lời
  `C36` về owner lúc nào"* hay *"`U-055` mở ở đâu"* sẽ không tìm thấy bằng subject — đúng cái giá
  **F-031** đã đo.
- **Không mất nội dung.** Cả mười một file vào git nguyên vẹn và gate xanh ở lượt ADM-21 trước đó,
  nên đây lại là một ca *sai chỗ*, không phải *hỏng*.
- ⇒ Ngưỡng `CLAUDE.md` §3.8 nay đã vượt **năm** lần. Hai đường vá vẫn nguyên như mục này viết từ
  lần thứ tư — `pre-commit` so tập file đang stage với khối `work/scope.txt`, hoặc `git worktree`
  riêng cho mỗi phiên — và **cả hai vẫn thuộc quyết định của chủ repo**, không phiên nào tự dựng.

**LẦN THỨ BẢY — `1480aba` (2026-09-25 21:52), GHI BỞI T-097 (Claude Code).** Commit
**`T-094: Ghi nhận lời đáp U-053–U-059`** mang theo dòng *In Progress* của **T-097** mà phiên
T-097 vừa thêm vào `work/backlog.md` vài phút trước, khi còn đang làm. Ba commit T-096 · T-095 ·
T-094 vào git trong bốn phút, giữa lượt làm của T-097. Không mất nội dung và `work/scope.txt` ở
`HEAD` vẫn comment-only, nên lần này chỉ là *sai chỗ*: ai tìm lúc T-097 được nhận sẽ thấy nó dưới
subject của T-094. ⇒ Kết luận không đổi; đường vá vẫn thuộc chủ repo.

**Lần nữa — 2026-09-28, ghi bởi P2-05 phần *test biết kêu* (Claude Code).** Commit `89ac41b`
**`P2-06: Dựng lược đồ đường tiền …`** mang theo hai thay đổi chưa commit của P2-05 — dòng `Done` của
P2-05 ở `work/backlog.md` và khối *Test biết kêu* ở `work/backlog_done/backlog_DB.md` — trong khi hai test và file
lát của cùng lượt ấy (`db/tests/i009_…` · `i013_…` · `03-luoc-do-menu-gia.md`) ở lại ngoài commit. Hệ
quả: `HEAD` kể bằng chứng *"bảy lần đỏ"* và *"đã sửa test `I-013`"* trong khi test đã sửa chưa có
trong `HEAD` — đúng hình lần thứ tư. ⇒ Kết luận không đổi; đường vá vẫn thuộc chủ repo.

**Lần nữa — 2026-10-23, ghi bởi T-241 (Claude Code); vá 2026-10-23, chủ repo yêu cầu.** Gate 9 chặn đúng, nhưng chủ repo gặp
nó liên tiếp: bốn task Done chưa commit (T-235 · T-238 · T-239 · T-240) chung `work/backlog.md`, `Makefile`, `docs/command/make.md`,
và `docs/command/tai-khoan-dev.md` của T-240 đã bị stage sẵn trước khi dán khối của T-239 — khối không nhắc. Lời từ chối liệt kê
cả trăm mã cho `work/backlog.md` nên không thấy thủ phạm. Vá: (1) `scripts/hooks/pre-commit` nay nêu task gần nhất, chỉ file
ngoài scope của nó và đúng lệnh `git restore --staged`; (2) `CLAUDE.md` §6.1: khối commit mở bằng `git reset -q`, file chung mang
dòng của task khác được tách theo task và chạy thử trong worktree tạm trước khi giao. Còn mở: phiên vẫn để nhiều task Done chưa
commit chồng lên nhau — commit ngay sau mỗi task là cách rẻ nhất.

### F-026 — Ba invariant sinh SAU khi kế hoạch chia nhóm, nên không nhóm nào của pha 1 nhận chúng

**Problem:**
`master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §6 chia mười tám mệnh đề bất biến thành **ba
nhóm**, mỗi nhóm một bước: **P1-04** nhóm TIỀN (`I-002` `I-005` `I-007` `I-012` `I-013` `I-014`
`I-015`) · **P1-05** nhóm VÒNG ĐỜI (`I-001` `I-003` `I-004` `I-006` `I-016` `I-017`) · **P1-06**
nhóm MENU·GIÁ·VẾT (`I-008` `I-009` `I-010` `I-011` `I-018`). Bảy + sáu + năm = **mười tám**, và
cổng chất lượng §9 mở bằng câu *"Mười tám `I-0xx` **đều** có tầng bảo vệ và phép đối chiếu"*.

Kế hoạch ấy viết **2026-09-03**. Ngày **2026-09-03**, trong cùng lượt, **BA-12** thêm hai mệnh đề
vào `quality/invariants.md`: **`I-019`** (tổng nhu cầu một thành phần luôn bằng tổng phần chia về
từng bàn, cả hai chiều) và **`I-020`** (số đã phục vụ của một bàn không bao giờ vượt số bàn ấy đã
gọi). Cả hai mang dòng *"Phát hiện ở BA-12, 2026-09-03"*.

⇒ `quality/invariants.md` giữ **hai mươi** mệnh đề, và **hai trong hai mươi không thuộc nhóm nào**.
Không bước nào của pha 1 nhận chúng, và cổng §9 vẫn đếm mười tám. Đo lại 2026-09-04 (T-051):
`grep -n '^### I-0' quality/invariants.md` trả về hai mươi dòng; `grep -rn 'I-019\|I-020'` không
ra một dòng nào ở §6 hay §9 của kế hoạch.

**Impact:**
Cổng chất lượng pha 1 **tick xanh được trong khi hai mệnh đề chưa có tầng giữ nào** — đúng loại
hỏng mà cổng ấy được dựng để chặn. Nó xanh không phải vì ai bấm bừa, mà vì phép đo của nó
(*"mười tám"*) đã hết đúng từ hôm sau ngày nó được viết.

Hậu quả ở quán, nếu nó đi tiếp vào pha 2: `I-019` và `I-020` là **trục sản xuất theo mẻ** — đúng
chỗ mà một mẻ phục vụ nhiều bàn và một lần bấm đẩy nhiều việc cùng lúc. Không ai viết ra *tầng nào
giữ chúng* thì pha 2 dựng lược đồ không có ràng buộc nào cho phép cộng ngang và phép tách ngược,
và chỗ hỏng — bánh cộng cho bàn này, thiếu cho bàn kia — chỉ lộ ra vào lúc đông khách, là lúc
không ai có thời gian đi dò lại. `I-020` còn phủ **đường lùi** (quầy bấm nhầm rồi lùi), thứ không
có ràng buộc nào thì im lặng sai.

**Vì sao vòng rà trước không bắt:** cùng một hình với **F-024** — một con số đúng lúc viết, và
không ai đặt lại câu hỏi khi thứ nó đếm thay đổi. Khác một chỗ đáng ghi: ở F-024 chỗ trống được che
bằng một **cái tên task đã chết**; ở đây nó được che bằng một **con số đã hết đúng**. Cả hai đều
đọc như một lời khẳng định đã kiểm.

**Decision / Fix:**
**Không sửa trong lượt phát hiện** (T-051 viết prompt, không thi công pha 1), và **không xếp nhóm
hộ**: `I-019` và `I-020` thuộc trục sản xuất theo mẻ, gần nhóm VÒNG ĐỜI nhất nhưng cũng có thể là
một **nhóm thứ tư** — chọn đường nào là quyết định của **chủ repo**, không phải của một phiên
(`CLAUDE.md` §3.5 · §4: chọn giữa hai thiết kế cùng đứng được ⇒ ADR, do người quyết).

Ba đường đang thấy, ghi ra để lần quyết định không phải bắt đầu từ đầu:

1. **Gấp vào P1-05.** Rẻ nhất, và `I-020` đúng là một câu vòng đời (*đã phục vụ ≤ đã gọi*). Nhưng
   `I-019` là một câu về **phép cộng**, không về vòng đời của một thực thể nào.
2. **Mở một bước thứ mười ba, nhóm SẢN XUẤT.** Trung thực nhất với nội dung, đắt nhất: nó đổi số
   bước của cả pha, và mọi pointer đang viết *"mười hai bước"* thành sai trong cùng ngày.
3. **Gấp vào P1-07** (yêu cầu hình dạng dữ liệu), vì cả hai mệnh đề nói về *cái gì phải không xảy
   ra được* của trục sản xuất. Nhưng P1-07 viết **yêu cầu cho pha 2**, không điền **bảng ba cột** —
   trộn hai thứ ấy là làm bảng ba cột thiếu hai hàng mà không ai thấy.

Cho tới khi có quyết định: **ba prompt `P1-04` · `P1-05` · `P1-06` phải nhắc mã này ở mục
*Unknowns*** — đã làm cho P1-05 và P1-06 trong lượt này; P1-04 khi nào viết prompt thì mang theo.
Và câu *"mười tám"* ở cổng §9 **không được tick** cho tới khi hai mệnh đề ấy có chỗ.

**Đo lại 2026-09-06 (P1-04, lượt điền bảng ba cột nhóm TIỀN) — con số đã đi từ HAI lên BA, và mệnh
đề thứ ba là một mệnh đề CHẠM TIỀN.** `grep -c '^### I-0' quality/invariants.md` nay trả **21**:
`I-021` (*két cuối ngày − tiền đầu két = doanh thu tiền mặt*) sinh ở **T-056**, **2026-09-04**, sau
khi finding này được viết. Cùng cơ chế, lần thứ hai trong hai ngày.

Chỗ này đắt hơn hai mệnh đề đầu, và phải nói ra: `I-019` · `I-020` là trục **sản xuất theo mẻ**, xa
cả ba nhóm; `I-021` thì đứng **ngay giữa** nhóm TIỀN — nó là một phép cộng tiền của một **ngày bán**
(P1-03), và ô `I-015` của bảng ba cột **phải trỏ vào nó** để nói được vế *phần tiền mặt so với két*.
Nghĩa là bảng nhóm TIỀN hôm nay có một hàng **bị trỏ tới mà không tồn tại**. P1-04 **không** kéo nó
vào (bảy hàng là bảy hàng, xếp nhóm là quyết định của chủ repo) và **không** bỏ lửng: nó có tên ở
`docs/product/1-system-design/03-bao-ve-invariant.md` §1.3, kèm **một đề xuất** — `I-021` vào nhóm
TIỀN thì bảng ấy thêm **một** hàng, và cổng §9 đếm lại.

**Đóng 2026-09-07 — chủ repo chọn đường 2 cho `I-019`/`I-020`.** Chủ repo yêu cầu thẳng: *"hãy làm
thêm nhóm trục sản xuất theo mẻ"* — chốt đường thứ hai trong ba đường liệt ở trên: mở **bước thứ
mười ba** (`P1-13`), nhóm riêng **SẢN XUẤT THEO MẺ**, quyết định đầy đủ ở `docs/decisions.md`
**ADR-042**. `I-019` và `I-020` nay có bảng ba cột ở
`docs/product/1-system-design/03-bao-ve-invariant.md` §4, prompt ở
`prompt/SD/P1-13-invariant-san-xuat-theo-me-L2.md`. Cổng §9 của kế hoạch không còn đếm một con số
cứng ("mười tám") — nó đối chiếu **danh sách mã** giữa `quality/invariants.md` và bảng ba cột, nên
không mồ côi thêm lần nữa theo cùng cơ chế (một mệnh đề mới sinh sau sẽ tự bị bắt là "vắng mặt",
không cần ai nhớ cập nhật một con số). `I-021` — mệnh đề mồ côi thứ ba, chạm nhóm TIỀN — **vẫn
đang mở**, ngoài phạm vi lượt này (chủ repo chỉ yêu cầu nhóm sản xuất theo mẻ); đề xuất của P1-04
ở §1.3 vẫn đứng, chờ quyết định riêng. **Status: Fixed** cho phần `I-019`/`I-020`.

⇒ Cái phải quyết nay có **hai** câu, không phải một: (a) `I-019` · `I-020` đi đâu — ba đường ở trên;
(b) `I-021` có vào nhóm TIỀN không. Và một câu thứ ba lộ ra từ chính lần lặp này: **phép đếm cố định
ở cổng §9 là chỗ hỏng, không phải danh sách** — một cổng đếm *"mười tám"* sẽ hết đúng lần sau nữa
(**F-018**: số đếm động dùng như một invariant).

**Đóng hẳn 2026-09-07 (câu (b)) — chủ repo chốt `I-021` vào NHÓM TIỀN ĐÃ CÓ, không mở nhóm thứ
năm.** Quyết định đầy đủ ở `docs/decisions.md` **ADR-044**, thi hành ở bước **`P1-14`**: `I-021` là
hàng thứ tám của `docs/product/1-system-design/03-bao-ve-invariant.md` §1 — tầng 1 (*một ngày bán
có đúng một con số tiền đầu két*; *tiền đầu két không nằm trong tập tiền đã thu*), tầng 3 (*không
đường nào rút tiền khỏi két giữa buổi*, `shop-facts.md` §8.5), và **tầng 4** cho vế *con số két
cuối ngày là số người đếm rồi nhập* — ô ấy nói thẳng **"máy không ngăn được"** kèm cái máy có giữ
thay vào (doanh thu tiền mặt dựng lại được từ từng phần thu mang phương thức, `I-015`; mỗi lần bấm
để lại vết có tên, `I-012`). Ô `I-015` hết trỏ tới một hàng không tồn tại, và §1.3 đổi từ *"ba mệnh
đề không thuộc nhóm nào"* thành bản ghi lịch sử của cả ba. Đường *"nhóm thứ năm riêng, đối xứng với
ADR-042"* bị **bác**: nó lặp hình thức của ADR-042 mà bỏ mất **lý do** của ADR-042 —
`I-019`/`I-020` cần nhóm riêng vì trục **sản xuất theo mẻ** không phải tiền cũng không phải vòng
đời; `I-021` thì là tiền, đúng nghĩa đen, và `I-015` đã cần nó đứng cạnh mình.

**Chỗ đáng giữ nhất của finding này, đo sau khi cả ba mệnh đề đã có nhà:** thứ giấu chúng không
phải sự cẩu thả của một lượt nào, mà là **một phép đếm cố định đứng làm điều kiện nghiệm thu**
trong khi tập nó đếm còn đang lớn. Bản sửa ở ADR-042 (cổng §9 đối chiếu **danh sách mã**, không
đếm số lượng) đã được thử ngay trong ba ngày: lần này, khi hàng `I-021` thêm vào, **cổng không
phải sửa theo** — đó là bằng chứng đường sửa ấy đúng, không phải một lời hứa.

**Related task:**
**T-051** (lượt phát hiện, viết prompt lane `prompt/SD/`) · **BA-12** (lượt sinh ra `I-019` ·
`I-020`) · **T-056** (lượt sinh ra `I-021`) · **T-048** (lượt viết kế hoạch pha 1, chia ba nhóm) ·
**P1-04** · **P1-05** · **P1-06** (ba bước điền bảng ba cột) · **P1-13** (nhóm thứ tư cho
`I-019`/`I-020`, **ADR-042**) · **P1-14** (hàng `I-021` vào nhóm TIỀN, **ADR-044**) · **F-024**
(cùng hình: một phép đo đúng lúc viết, không ai chấm lại) · **F-018** (số đếm động dùng như một
invariant) · `docs/decisions.md` **ADR-035** (pha 1 sở hữu tầng bảo vệ của từng `I-0xx`)

**Status:**
Fixed

---

### F-027 — Hai trong năm phụ thuộc ngoài mà kế hoạch pha 1 kể tên chỉ tồn tại ở một BẢN XUẤT KHẨU

**Problem:**
`master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §6, bước **P1-02**, đặt đầu ra kiểm chứng được
bằng đúng câu này: *"Mỗi phụ thuộc ngoài (Telegram · VietQR tĩnh · tin nhắn báo có · một VPS · sổ
giấy) có đúng một dòng…"*. Đo lại 2026-09-04, lượt chạy P1-02:

| Thứ kế hoạch kể tên | Có ở owner nào không |
|---|---|
| **VietQR tĩnh** | có — `master_plan/shop-facts.md` §1 · `docs/product/1-system-design/architecture.md` §7 |
| **tin nhắn báo có** | có — `shop-facts.md` §6.10 (chủ quán chốt 2026-09-01) |
| **sổ giấy** | có — `shop-facts.md` §6.11 (chủ quán chốt 2026-09-02) |
| **Telegram** | **không** — `grep -rn 'Telegram' --include='*.md' docs/ master_plan/ quality/` chỉ ra `master_plan/prompt-fullstack.md` **§3.4** (stack đã chốt) và **§5** (lát cắt B), cộng chính dòng kế hoạch này. Không một dòng nào trong `docs/` hay `quality/` |
| **một VPS** | **không** — `grep -rn -i 'VPS' docs/ master_plan/ quality/` chỉ ra `prompt-fullstack.md` **§6** (ràng buộc kiến trúc: *1 instance · không hàng đợi · không cache · tất cả trên 1 VPS*) và **§4** (một dòng múi giờ). Không một dòng nào trong `docs/` hay `quality/` |

`master_plan/prompt-fullstack.md` là **bản xuất khẩu**, và ADR-035 (2026-09-04, P1-01) vừa chốt nó
**không sở hữu thứ gì**: §3.4–§3.7 của nó là *đầu vào để pha 2–4 đối chiếu*, không phải đầu ra đã
chốt, và pha 1 cũng **không được sửa hộ** nó.

⇒ Pha 1 chỉ có hai đường, và cả hai đều sai: hoặc **chép tên từ bản xuất khẩu vào một file owner**
— tức phong một câu chưa ai chốt lên thành dữ kiện kiến trúc — hoặc **bỏ hai phụ thuộc ấy đi**, tức
viết một danh sách *phụ thuộc ngoài* thiếu đúng hai thứ mà cả hệ thống đang treo lên.

Chỗ này rộng hơn P1-02. **P1-08** (§6: *chốt chiến lược realtime, đường kéo dự phòng, và dấu hiệu
phải xem lại từng ràng buộc ẩn*) có **bốn** ràng buộc ẩn — *một instance · không hàng đợi · không
cache · một VPS* — và **cả bốn** đều chỉ tồn tại ở cùng bản xuất khẩu ấy. Toàn bộ đầu vào của một
bước pha 1 đang đứng trên một tài liệu tự khai không sở hữu gì.

**Impact:**
Không phải chuyện lễ nghi tài liệu — nó quyết định **cái gì được thi công**. Hai đường hỏng cụ thể:

- **Bịa nhà cho một câu chưa ai chốt.** Ai đó viết *"hệ thống báo đơn về quầy qua Telegram"* vào
  một file pha 1 thì từ hôm ấy nó là dữ kiện kiến trúc, và pha 3 dựng đường tích hợp theo nó mà
  không ai từng hỏi chủ quán *"quán muốn nhận báo đơn ở đâu"*. Đây đúng hình của **F-023**: một
  câu đứng trong tài liệu sai nhà, không cổng nào đỏ, cho tới lúc nó được thi công.
- **Bỏ sót một phụ thuộc thật.** *Một chỗ chạy duy nhất* là ràng buộc **đắt nhất** của cả hệ thống
  này: nó chết thì **cả năm kênh bán qua máy** chết cùng lúc, và hai kênh khách tự bấm mất hẳn —
  không đơn nào để nhập bù, vì đơn ấy chưa từng tồn tại. Một danh sách *phụ thuộc ngoài* không kể
  tên nó là danh sách nói *"mọi thứ luôn sống"* ở đúng chỗ nguy hiểm nhất.

**Vì sao vòng rà trước không bắt:** cùng gốc với **F-023**, và lần này lộ ra ở chiều ngược lại.
F-023 là *một ADR giao quyền sở hữu cho tài liệu không nhận*; F-027 là *một kế hoạch mượn nội dung
từ tài liệu không cho*. ADR-035 đóng chiều thứ nhất ngày 2026-09-04 và **không** đóng chiều thứ
hai: nó nói bản xuất khẩu không sở hữu gì, nhưng không nói **ai** sở hữu những câu đang nằm trong
đó mà chưa có nhà nào khác. Không cổng nào của repo đọc được chuyện này — Gate 1b chấm đường dẫn
mở được, không chấm *"câu này ở đúng nhà chưa"*.

**Decision / Fix:**
**Không sửa trong lượt phát hiện**, và **không tự phong nhà cho hai câu ấy** — chọn nhà là quyết
định của **chủ repo** (`CLAUDE.md` §3.5 · §4).

Việc P1-02 đã làm trong lượt này, để danh sách không thiếu mà cũng không bịa:
`docs/product/1-system-design/01-ranh-gioi-he-thong.md` §2 ghi **cái quán dựa vào**, không ghi
**tên của thứ đang đảm nhiệm nó** — **PT-2** là *"nơi hệ thống chạy — máy chủ và đường ra Internet
của nó"* (không phải *"một VPS"*), **PT-5** là *"đường báo đơn web về quầy"* (không phải
*"Telegram"*). Cả hai dòng đều mang một dấu ⚠️ trỏ về mã này. Cách viết ấy đứng được vì **sự tồn
tại** của hai phụ thuộc thì có owner — hệ thống hỏng thì quán ghi giấy (`shop-facts.md` §6.11), và
*hệ thống báo đơn mới về quầy* (`docs/product/0-ba/ban-hang/03-lat-cat.md` §3.2.1 bước 6) — chỉ
**tên của cái đường** là chưa có.

Ba đường đang thấy, ghi ra để lần quyết định không phải bắt đầu từ đầu:

1. **Giao cho pha 5 (Deploy) và pha 3 (BE).** Hợp ADR-035 nhất — sở hữu chạy theo pha, và *cách
   triển khai* với *đường tích hợp* là việc của hai pha ấy. Cái giá: **P1-08** phải chạy trước khi
   nhà của bốn ràng buộc ẩn tồn tại, nên nó vẫn phải viết *dấu hiệu đo được* cho những thứ chưa ai
   sở hữu.
2. **Cho pha 1 nhận, như một phần của ranh giới hệ thống.** Rẻ nhất cho P1-08, và sai chiều với
   ADR-035: pha 1 sẽ đang chốt cách triển khai.
3. **Hỏi chủ quán trước** — *"quán muốn nhận báo đơn mới ở đâu"* là một câu về **cái quán**, hỏi
   được theo đúng bài học S-4 (`master_plan/shop-facts.md` §7.2). Nó biến **PT-5** thành một dữ kiện
   quán thật; nó **không** giải quyết **PT-2**, vốn là một câu kỹ thuật thuần tuý.

Cho tới khi có quyết định: **prompt của P1-08 phải nhắc mã này ở mục *Unknowns*** khi nào nó được
viết, và **ô cổng chất lượng §9** *"mỗi phụ thuộc ngoài có một đường suy giảm"* tick được — sáu
phụ thuộc, sáu dòng — nhưng ô ấy **không** chứng minh rằng mỗi phụ thuộc đã có nhà.

**Related task:**
**P1-02** (lượt phát hiện, viết `01-ranh-gioi-he-thong.md`) · **P1-08** (bước chịu hậu quả nặng
nhất: bốn ràng buộc ẩn cùng một gốc) · **T-048** (lượt viết kế hoạch pha 1, câu năm phụ thuộc) ·
**F-023** (cùng gốc, chiều ngược lại) · `docs/decisions.md` **ADR-035** (bản xuất khẩu không sở hữu
thứ gì) · **ADR-014** · **T-062** (đóng một phần, ADR-041)

**Đóng một phần — 2026-09-07 (T-062):** chủ repo yêu cầu thẳng *"Telegram ... hãy thêm thông tin
vào hệ thống"* và *"một VPS hãy thêm thông tin vào hệ thống"* — chọn **đường 2** trong ba đường đã
liệt ở *Decision/Fix*: cho pha 1 giữ cách viết trừu tượng, tên thật đặt ở `master_plan/shop-facts.md`
§1, quyết định ghi ở `docs/decisions.md` **ADR-041**. Đóng đúng vế **đặt tên chủ cho PT-2/PT-5**.
**Vẫn mở**: ba ràng buộc ẩn còn lại của **P1-08** (*một instance · không hàng đợi · không cache*) —
ADR-041 tự khai rõ nó không chốt hộ ba vế này; chỉ **một VPS** (vế thứ tư) vừa có owner.

**Đóng NỐT — 2026-09-08 (P1-08):** ba ràng buộc còn lại nay có owner là pha 1 —
`docs/product/1-system-design/05-realtime-va-du-phong.md` §2, mã `RB-1`…`RB-4` — và **mỗi cái mang
một dấu hiệu đo được** kèm *ai đo, bằng cái gì đã có*, đúng đầu ra mà kế hoạch §6 đặt cho bước này.
Quyết định ghi ở `docs/decisions.md` **ADR-045**; nó nhận hai con số dấu hiệu có sẵn ở bản xuất
khẩu (*500ms* · *200 dòng suất bán*) thay vì nghĩ ra con số mới, và đặt mới hai dấu hiệu còn thiếu
bằng thứ đã tồn tại — nhật ký khởi động của hệ thống (`RB-1`) và dòng *"còn N lượt bán trên giấy
chưa nhập"* của bảng đối soát cuối ngày (`RB-4`, `master_plan/shop-facts.md` §6.11).
**Ranh giới pha không đổi một chữ**: file mới viết **tính chất** sinh ra ràng buộc, không viết tên
công nghệ nào (ADR-035 · ADR-041 điểm 3), và không chốt con số chu kỳ nào — đó vẫn là pha 3.
⇒ Cả hai vế của F-027 đã có nhà; mã này hết là chỗ chặn của bước nào.

**Status:**
Fixed

---

### F-028 — Một dãy mã được đọc thành một phép đếm, và con số ấy đã đứng trong một ADR hai ngày

**Problem:**
`docs/decisions.md` **ADR-013** (2026-09-02) viết trong mục *Why*: *"`work/backlog_done/admin-questions.md` §2
đang chờ **52 việc** ADM"*. Đo lại 2026-09-04, lượt dựng `work/backlog_done/backlog_AD.md` (T-052): §2 có
**hai mươi chín** việc, không phải năm mươi hai.

Con số 52 đến từ chỗ khác: `ADM-53` là **mã lớn nhất**, và các mục khác của repo gọi lane này bằng
**dãy** *"ADM-01…ADM-52"* — `docs/decisions.md` ADR-031 (bảng tổng hợp + thân mục), `work/backlog.md`
entry T-040 và T-041. Dãy thì viết đúng cho ngày nó được viết; **ADR-013 đọc dãy ấy thành một phép
đếm**, và mỗi nhánh của §2 cố ý bỏ trống một khoảng số (`ADM-05`…`ADM-09`, `ADM-16`…`ADM-19`,
`ADM-25`…`ADM-29`, `ADM-34`…`ADM-39`, `ADM-46`…`ADM-49`) nên khoảng cách giữa mã lớn nhất và số
việc thật là **hai mươi bốn**.

Hai chỗ sai theo hai kiểu khác nhau, và chỉ một chỗ là bug:

| Chỗ viết | Kiểu | Còn đúng không |
|---|---|---|
| ADR-031 · T-040 · T-041 — *"ADM-01…ADM-52"* | **dãy** | đúng cho 2026-09-02; **hết đủ** khi `ADM-53` ra đời cùng ngày |
| ADR-013 — *"đang chờ 52 việc ADM"* | **phép đếm** | **sai** — số thật là 29 |

**Why it matters:**
Đây là họ lỗi **F-003** (*"đúng N" chỉ dùng khi N là quyết định, không phải phép đếm của người
viết*) và **F-018** (*số đếm động bị dùng như một invariant*), lần thứ ba. Con số 52 không làm hỏng
một phép tính nào hôm nay — nhưng nó là con số mà một phiên sau sẽ dùng để **xếp lịch**: *"52 việc"*
và *"29 việc"* dẫn tới hai câu trả lời khác nhau cho *lane admin chạy song song pha 1 hay chờ pha
1* — đúng câu mà `ADM-53` sắp hỏi chủ repo. Một con số phóng đại gần **gấp đôi** làm lane trông
nặng hơn thực tế, và lane trông nặng thì bị hoãn.

**Decision / Fix:**
`work/backlog_done/backlog_AD.md` là owner mới của danh sách việc ADM (`docs/decisions.md` **ADR-036**), và mục
*Mục lục* của nó ghi con số đo được **kèm ngày**, kèm câu mời đếm lại — đúng hình thức F-003 đòi.
Hai chỗ còn lại **không** sửa trong lượt này, và đó là một lựa chọn có lý do:

- **Thân ADR-013 và ADR-031 là lịch sử**, và **ADR-008** chốt lịch sử đã chia sẻ thì **sửa tiến**.
  Một khối *SỬA ĐỔI* chỉ để chữa một phép đếm là ceremony (`CLAUDE.md` §3.8) — mục này là chỗ ghi.
- **Cái phải sửa là thói quen, không phải con số:** một dãy mã (`X-01…X-nn`) **không bao giờ** được
  đọc thành số phần tử khi dãy ấy có khoảng trống. Ai gặp lại hình dạng này thì đếm, đừng trừ.

Chỗ **phải** sửa nếu ai đó viết lại: cụm *"ADM-01…ADM-52"* nay hụt mất `ADM-53`. Sửa nó thành
*"ADM-01…ADM-53"* trong cùng lượt mà file ấy được sửa vì lý do khác — không mở task riêng.

**Đóng 2026-09-27 — T-106, Codex theo yêu cầu trực tiếp của chủ repo.**
Tiêu chí đóng là phép đếm có bằng chứng, nơi tra công việc hiện hành đúng owner và không dùng
“52 việc” làm căn cứ xếp lịch hiện tại; không yêu cầu xoá câu sai trong lịch sử.

Đếm lại bằng hai cấu trúc độc lập trong `work/backlog_done/backlog_AD.md`: **29 tiêu đề `### ADM-`**, **29 hàng
mục lục**, **29 mã duy nhất**, hai tập mã khớp nhau. Đây là số đo ngày 2026-09-27, không phải giới
hạn số việc; khi danh sách đổi phải đếm lại. Mục *Mã số không đánh lại* ở owner đã giải thích
khoảng trống và đính chính phép đếm của ADR-013 từ 2026-09-04.

Rà các tài liệu Markdown cho câu “52 việc” và dãy `ADM-01…ADM-52`: câu sai còn trong **ADR-013**, cả
phần *Why* của **ADR-014**, và chi tiết **T-041** đã xong; những lần trích lại trong finding hay
T-052 là bằng chứng lịch sử. Giữ các đoạn này theo hướng xử lý đã ghi ở trên; chúng không phải
phép đếm hiện hành. Dãy cũ còn trong ADR, hồ sơ task đã xong, bản lưu `docs/product.md` và lời
đính chính của sổ admin cũng được giữ theo đúng ngữ cảnh lịch sử.

Chỗ tra cứu còn dùng danh sách cũ ở `docs/product/0-ba/ban-hang/07-pham-vi-mvp.md` §7.6 đã được
sửa về `work/backlog_done/backlog_AD.md` (mô tả) và `work/backlog.md` (trạng thái, thứ tự làm), bỏ số đếm câu hỏi
chép tay. Đối chiếu mục *Thứ tự làm giữa lane admin và các pha* trong backlog: căn cứ hiện hành
là lời chủ quán ngày 2026-09-20 về thu luật song song pha 2, không phải “52 việc”. Không đổi lời
chốt ấy, luật vào MVP hay nội dung ADR. Bằng chứng và kết quả gate ở task T-106.

**Related task:**
**T-052** (lượt phát hiện, dựng `work/backlog_done/backlog_AD.md`) · `docs/decisions.md` **ADR-013** · **ADR-031**
· **ADR-036** · **F-003** (cùng gốc, bản gốc) · **F-018** (cùng gốc, lần thứ hai)

**Status:**
Fixed

---

### F-029 — Tiền đề "không tài liệu nào nói X" được viết mà không grep, nên hai việc bị chặn bởi một câu hỏi đã có lời năm ngày trước

**Problem:**
`work/backlog_done/backlog_AD.md` dựng ngày 2026-09-04 (T-052) mở hai việc trên một tiền đề đo được là **sai**:

| Việc | Tiền đề đã viết | Sự thật, đo 2026-09-04 |
|---|---|---|
| **ADM-01** | tiêu đề: *"không tài liệu nào nói một buổi bán bắt đầu và kết thúc lúc nào"*; thân: *"không mục nào của repo nói cái gì bắt đầu"* | `master_plan/shop-facts.md` **§1** — **Giờ bán 06:00 – 11:00, tất cả các ngày** + múi giờ `Asia/Ho_Chi_Minh`; **§6.8** nhắc lại cùng cửa sổ ở phía web |
| **ADM-03** | *"số bàn và số chỗ ngồi chưa là dữ kiện ở `shop-facts.md`"* | `master_plan/shop-facts.md` **§1** — **Số bàn: 11** |

Cả ba dòng dữ kiện ấy vào repo trong **cùng một commit**, `397a8e9` ngày **2026-08-30** — tức
**năm ngày** trước lượt viết tiền đề, và **ba ngày** trước khi năm mươi lăm câu hỏi ở
`work/backlog_done/admin-questions.md` §3 được viết (2026-09-02). Không phải dữ kiện dời chỗ sau đó; nó đã ở đó
suốt.

Hệ quả đi xa hơn hai câu văn: **hai câu hỏi cho chủ quán hỏi lại một dữ kiện đã có chủ.** `A1` hỏi
*"mấy giờ tới mấy giờ"* và `A7` hỏi *"bao nhiêu bàn"* — hai vế `shop-facts.md` §1 đã trả lời.

**Why it matters:**
Chỗ đau **không** phải là hai câu văn sai. Ba chỗ, xếp theo giá:

1. **Chủ quán trả lời lại một dữ kiện đã có chủ ⇒ bản thứ hai, và bản thứ hai luôn trôi (F-001).**
   Đây là con đường **F-001 chưa từng đi**: mọi lần trước, bản thứ hai do một phiên chép ra. Lần
   này nó sẽ do **chủ quán** viết ra, vào một file (`admin-questions.md`) mà chính banner của nó
   khai là **sẽ bị xoá**. Và nếu lời mới lệch lời cũ — *"à giờ bán tới 11h30"* — thì repo có hai
   owner nói hai con số, mà `work/` không bị Gate 1b lẫn Gate 1c chấm (`CLAUDE.md` §5). Không cổng
   nào đỏ.
2. **Một việc bị chặn rộng hơn thực tế.** ADM-01 khai *"chặn bởi `A1` `A2` `A3` `A4`"* — bốn câu.
   Đo lại: `A1` chỉ còn sống một nửa, và nửa ấy trùng `A2`. Chặn rộng hơn thực tế là chi phí
   **thật**: `docs/decisions.md` **ADR-031** đặt lane này **sau** mảng bán hàng, và câu *lane admin
   chạy song song pha 1 hay chờ pha 1* (`ADM-53`) sẽ được trả lời bằng cách **nhìn xem lane còn nợ
   bao nhiêu câu hỏi**. Cùng cơ chế **F-028** vừa ghi cho con số 52: **lane trông nặng thì bị
   hoãn.**
3. **Chỗ thiếu thật bị một câu sai che mất.** ADM-01 không thiếu *giờ*; nó thiếu **mốc vận hành** —
   ai bấm mở, ai bấm đóng, mở/đóng thì con số nào bị chốt. ADM-03 không thiếu *số bàn*; nó thiếu
   **danh sách bàn gọi tên được**, thứ **ADR-027** (*chỉ ghép sang bàn trống*) cần để kiểm chứng.
   Một cửa sổ giờ là hằng số trên đồng hồ, không phải một biến cố để treo số tiền vào; một con số
   **11** không phải một danh sách. Ai đọc tiền đề cũ rồi đi trả lời nó sẽ trả lời **đúng câu sai**.

**Đây là họ lỗi của F-016, nhìn từ chiều ngược lại.** F-016 ghi một tài liệu **tự khai** một tính
chất mà chính nó không có (*"điểm cuối, không trỏ đi đâu"* — trong khi nó trỏ đi năm chỗ). Ở đây
một tài liệu khai một tính chất của **tài liệu khác** (*"không tài liệu nào nói X"*) mà không mở
tài liệu ấy ra. Hai chiều, cùng một gốc: **một mệnh đề phủ định toàn phần được viết mà không đo.**
Và nó khác **F-024** ở chỗ che: F-024 là một **tên task đã chết**, F-028 là một **con số đã hết
đúng**, còn đây là một mệnh đề **chưa bao giờ đúng**.

**Decision / Fix:**
Sửa hai tiền đề tại chỗ trong lượt phát hiện (T-053) — pointer trỏ vào một sự thật đã có chủ là bug
của cùng lượt, không phải task sau (`CLAUDE.md` §7.2). Cụ thể: tiêu đề + mục *Vì sao* + mục *Chặn
bởi* của **ADM-01** và **ADM-03**, mỗi chỗ mang một bảng **hai cột — *đã có chủ* / *còn thiếu*** để
lần sau đọc là thấy ranh giới; và **A1**, **A7** ở `work/backlog_done/admin-questions.md` §3 mỗi câu mang một
dòng ⚠️ *ĐÃ CÓ LỜI cho vế…, đừng trả lời lại vế đó*, kèm đường dẫn tới owner. **Câu hỏi không bị
xoá và không bị viết lại** (§0 luật 4 của file ấy: đừng sửa câu hỏi) — chỉ thêm một dòng chỉ đường,
và vẫn mời chủ quán nói nếu con số đã đổi.

**Bảng *Cổng của cả lane* không đổi con số 23/29:** cả hai việc **vẫn** bị chặn. Cái đổi là **độ
rộng** của chỗ chặn, không phải việc có bị chặn hay không — nên không có gì để đếm lại (**F-003**).

**Luật rút ra, và nó rẻ:** **một mệnh đề phủ định toàn phần — *"không tài liệu nào…"*, *"chưa là dữ
kiện ở…"*, *"không mục nào của repo…"* — chỉ được viết sau khi `grep` vào owner của nó, và câu
`grep` ấy đi vào lượt viết chứ không đi vào bộ nhớ.** Chỗ phải grep có sẵn ở `CLAUDE.md` §2: một
mệnh đề phủ định về **dữ kiện quán** grep `master_plan/shop-facts.md`, về **luật nghiệp vụ** grep
`docs/product/`. Chi phí một lệnh; giá của việc không chạy nó là một câu hỏi gửi tới chủ quán.

**Không dựng cổng cho chỗ này** (`CLAUDE.md` §3.8): không cổng nào của repo có thể đọc *"mệnh đề
phủ định này đã được đo chưa"* — nó cần biết owner của mệnh đề, đúng vùng mù mà **ADR-035** luật 1
đã ghi cho ranh giới pha. Chấm là mắt người, và lần thứ hai của họ lỗi này mới đáng bàn tới một
cổng.

**Related task:**
**T-053** (lượt phát hiện và sửa) · **T-052** (lượt viết ra hai tiền đề) · `work/backlog_done/backlog_AD.md`
**ADM-01** · **ADM-03** · `work/backlog_done/admin-questions.md` §3 `A1` · `A7` · `master_plan/shop-facts.md` §1
· §6.8 · `docs/decisions.md` **ADR-027** · **ADR-031** · **F-001** (bản thứ hai luôn trôi) ·
**F-016** (cùng gốc, chiều ngược) · **F-024** · **F-028** (cùng cơ chế *lane trông nặng thì bị
hoãn*)

**Status:**
Fixed 2026-09-04 (T-053) — hai tiền đề đã sửa, `A1` và `A7` đã mang dòng chỉ đường. Mở lại nếu một
mệnh đề phủ định toàn phần chưa đo lại xuất hiện: lần thứ hai là lúc bàn tới một cổng.


### F-030 — Gate 1c coi MỌI mã U-XXX nhắc trong một gạch đầu dòng đang mở là "đang mở", nên đóng một câu hỏi làm bật dậy cả loạt lỗi đã ngủ ở chỗ khác

**Problem:**
Đóng `U-031` ngày 2026-09-04 (T-055) làm `./scripts/check-doc-status.sh` **đỏ ở một file mà lượt
ấy không sửa một chữ nào** — `docs/product/0-ba/ban-hang/03-lat-cat.md:850`, ô bảng:

```
| **đã bưng ra bàn** | *chưa chốt* — xem dưới | người đứng quầy | 2026-09-01 (U-021) |
```

Ô này đã ở đó từ **BA-12** (2026-09-04, `31fb071`) và mọi lượt từ đó tới nay đều xanh. Nó đỏ đúng
vào lượt đóng `U-031`, và cơ chế nằm ở **bước 1** của chính cổng:

- Cổng đọc trạng thái `U-XXX` từ `docs/product/99-unknowns.md`. Trong vùng *Đang mở*, nó lấy **mọi**
  mã xuất hiện trong **một gạch đầu dòng** và đánh dấu là `open` — không phân biệt *mã của câu hỏi
  này* với *mã được câu hỏi này trích dẫn*.
- Gạch đầu dòng `U-031` mở bằng câu *"Chủ quán chốt 2026-09-01 (**U-021**) rằng…"*. ⇒ `U-021` bị
  đọc là **đang mở**, mà quy tắc gộp còn ghi thẳng *"một mã vừa mở vừa đóng ⇒ tính là ĐANG MỞ"*.
- Phép A chỉ chấm những mã **đã đóng**. `U-021` đang được coi là mở ⇒ ô bảng trên **được miễn**.
- Xoá gạch đầu dòng `U-031` ⇒ `U-021` trở về `closed` ⇒ ô bảng đỏ ngay, sau **chín ngày** nằm im.

Ô ấy đọc kỹ thì **không sai**: *"chưa chốt"* nói về **đơn vị bấm** (chỗ suy ra `S-5`), không nói về
`U-021` — nhưng cổng đọc theo **khối**, và trong một khối thì hai chữ ấy đứng cạnh nhau. Đã sửa
bằng cách gọi đúng tên chỗ chưa chắc: `| **S-5** — *suy ra*, chưa xác nhận; xem dưới |`.

**Why it matters:**
Đây **không** phải một ca lẻ, và cũng không phải lỗi của lượt làm nó đỏ:

1. **Cổng báo THIẾU trong khi một câu hỏi còn mở.** Mỗi gạch đầu dòng đang mở trích dẫn trung bình
   vài mã cũ để giải thích bối cảnh — `U-031` trích `U-021`, `U-032` trích `U-027`, `U-034` trích
   `U-030`. Mọi mã được trích như thế đang **tắt phép A** cho toàn repo, ở đúng khoảng thời gian
   người ta hay viết sai về chúng nhất.
2. **Giá bị dời sang lượt sau, và dời sang người khác.** Lượt gây ra lỗi (BA-12 viết ô bảng) xanh;
   lượt **đóng một câu hỏi không liên quan** phải trả. Cổng vì thế dạy sai: nó làm người ta tin
   *"đóng một unknown thì hay làm hỏng chỗ khác"*, trong khi sự thật là *"chỗ khác đã hỏng từ lâu"*.
3. **Nó lớn dần.** `docs/product/99-unknowns.md` đang có bốn câu mở; mỗi câu đóng lại là một lần
   một nhóm mã rơi từ `open` về `closed` cùng lúc. Ba câu còn lại (`U-033` · `U-036` · `U-037`) sẽ
   lặp lại đúng lượt này.

Cùng họ với **F-012** (một cái nhìn bị cắt mà không nói là đã cắt) và **F-017** (một bộ lọc rỗng vì
không đọc gì trông y hệt một bộ lọc rỗng vì không có lỗi): cổng **im lặng vì lý do sai**.

**Decision / Fix:**
**Chưa sửa cổng — đây là lần đo THỨ NHẤT** (`CLAUDE.md` §3.8: một quy tắc mới chỉ được thêm sau khi
cùng một vấn đề tốn tiền **hai** lần). Lượt này chỉ sửa **ô bảng** đã lộ ra, và ghi lại cơ chế.

Đường sửa, khi có lần thứ hai — **chỉ nhận mã của CHÍNH gạch đầu dòng ấy**, tức mã đầu tiên xuất
hiện trong gạch đầu dòng (hợp đồng ADR-007 đã buộc mỗi gạch đầu dòng là **một** câu hỏi), và coi
mọi mã sau đó trong cùng gạch đầu dòng là **trích dẫn**, không phải khai báo. Không đổi hợp đồng
hình dạng của `99-unknowns.md`, không đụng phép C và phép D.

**Cách đo lại rẻ nhất, cho lượt sau:** trước khi xoá một gạch đầu dòng khỏi vùng *Đang mở*, chạy
`./scripts/check-doc-status.sh`, xoá, chạy lại — mọi báo động **mới** đều là lỗi ngủ vừa bật dậy,
không phải lỗi của lượt ấy.

**Related task:**
**T-055** (lượt phát hiện, đóng `U-031`) · **BA-12** (lượt viết ô bảng, `31fb071`) · **BA-13** +
`docs/decisions.md` **ADR-032** (lượt dựng Gate 1c) · **ADR-007** (hợp đồng hình dạng mục
*Unknowns*) · **F-012** · **F-017** · **F-018** (cùng chủ đề: một cổng nói sai về chính nó) ·
`scripts/check-doc-status.sh` bước 1 · **T-063** (sửa cổng, đóng finding)

**Status:**
Fixed — 2026-09-07 (T-063), theo đúng đường đã ghi ở *Decision / Fix* phía trên: chủ repo yêu cầu
sửa cổng ngay (không đợi lần đo thứ hai xuất hiện tự nhiên — coi lần yêu cầu này là lần đủ điều kiện
theo `CLAUDE.md` §3.8, vì cơ chế hỏng và đường sửa đã được đo và ghi rõ từ 2026-09-04).

Bước 1 của `scripts/check-doc-status.sh` nay gộp cả gạch đầu dòng (kể cả dòng vắt) thành MỘT khối
trước khi đọc mã, và chỉ mã ĐẦU TIÊN trong khối đó được tính là mã CỦA câu hỏi ấy — mọi mã xuất
hiện sau trong cùng gạch đầu dòng là trích dẫn, không đẩy trạng thái "open" sang cho chúng. Không
đổi hợp đồng hình dạng của `99-unknowns.md` (ADR-007 nguyên vẹn), không đụng phép C hay phép D.

Ca hồi quy `scripts/check-doc-status.test.sh` ca 11: một gạch đầu dòng mở (`U-101`) trích dẫn một
mã đã đóng (`U-005`); trước bản vá, `U-005` bị đẩy lên "open" nên một chỗ khác nói sai về nó
("chưa rõ… chưa ai trả lời") bị bỏ lọt — sau bản vá, phép A bắt đúng chỗ đó (`exit 1`,
`"ĐÃ ĐÓNG: U-005"`). Chạy lại toàn bộ `check-doc-status.test.sh` (11 ca) và
`./scripts/check-doc-status.sh` trên cây thật: cả hai xanh.

---

### F-031 — Lần thứ năm repo có hai commit trùng subject, và commit ấy không nói một chữ nào về việc nó thật sự mang

**Problem:**
Đo lần đầu 2026-09-07 (T-062), trong lúc chuẩn bị commit của chính lượt ấy: `HEAD` (`0159d2e`,
2026-09-07 06:11) mang subject **trùng từng chữ** với một commit trước đó, `8bea106`
(2026-09-06 21:47) — cả hai đều là `"P1-04: bảng ba cột nhóm TIỀN, bảy mệnh đề chạm tiền"`. Nội
dung thật của `0159d2e` (so với cha của nó, `f2d86e5`) chỉ đổi **một file, một dòng**:
`work/backlog.md` +1 dòng — đúng dòng entry `T-061` (*"Danh mục nguyên liệu bắt đầu có TÊN..."*).
Thân commit `0159d2e` thì mô tả chi tiết công việc của P1-04 (tầng bảo vệ, ô I-014 mang
U-036/U-037, F-026 đo lại...) — **không một chữ nào** nói về T-061 hay danh mục nguyên liệu. Ai đọc
`git log` sẽ đọc được một sự thật không tồn tại: rằng lượt "P1-04" xảy ra hai lần, trong khi lượt
thật đã xảy ra là **T-061**, ẩn dưới một cái tên khác.

Hai con số của bản ghi đầu tiên **sai, đã sửa 2026-09-07 bằng cách đo lại bằng git**:

- *"cách nhau bốn bước"* → **ba** bước: `git rev-list --count 8bea106..0159d2e` = `3`, giữa hai
  commit chỉ có `ba4bafb` (T-059) và `f2d86e5` (T-060).
- *"lần thứ tư"* (bản gốc, `7ffabb7`), rồi một lượt sau sửa xuống *"lần thứ ba"* trong cây làm
  việc — cả hai đều viết ra mà không đo → **lần thứ năm**.
  `git log --format='%s' | sort | uniq -cd` (chạy 2026-09-07) cho đủ danh sách:

| # | Subject bị dùng lại | Các commit mang nó | Ghi ở đâu |
|---|---|---|---|
| 1 | `T-020: đơn mang đi được trả trước, §6.3 hết câu tuyệt đối` | `1b1d5f5` (08-30 18:59) · `0b3a337` (08-30 19:04) | **F-009** |
| 2 | `BA-06: docs/product.md §4 chốt quy tắc giá và thanh toán` | `3f579f9` (09-01 16:22) · `30abf8f` (09-01 16:33) | **chưa ghi ở đâu** |
| 3 | `BA-09: docs/product.md §7 chốt phạm vi MVP` | `b296268` (09-02 07:05) · `510f092` (09-02 07:13) · `c4576f2` (09-02 14:22) | **chưa ghi ở đâu** |
| 4 | `BA-13: dọn năm chỗ nói lệch nhau, cổng chất lượng BA 9/9` | `1b9d238` (09-03 17:27) · `39ca608` (09-03 22:13) | **F-025** |
| 5 | `P1-04: bảng ba cột nhóm TIỀN, bảy mệnh đề chạm tiền` | `8bea106` (09-06 21:47) · `0159d2e` (09-07 06:11) | **F-031** (finding này) |

Nhóm 2 và nhóm 3 **chưa từng được ghi ở đâu**, và nhóm 3 nặng hơn cả nhóm 5: **ba** commit trùng
nhau cả subject **lẫn thân**, ở hai chặng cách nhau bảy tiếng (07:05 · 07:13, rồi 14:22), mà nội
dung ba lần khác hẳn nhau (245+354 dòng · 54 dòng · 66+48 dòng) — nhiều nhất **một** trong ba nói
đúng về chính nó. Ba commit `sdfg` (2026-08-30, 06:49 · 09:02 · 11:18) cũng trùng subject nhau
nhưng thuộc dạng khác — subject rỗng nghĩa, **F-011**, Gate 8 nay chặn — nên không nằm trong bảng;
đếm cả chúng thì `P1-04` là nhóm **thứ sáu**.

**Impact:**
Cái chung của cả năm nhóm chỉ là một câu: **message được chép lại thay vì viết cho đúng thay đổi
đang commit**. **Ai** gõ nó thì mỗi nhóm một khác, và git không nói ra — chỗ này đừng suy: F-025
ghi rõ nhóm 4 (`39ca608`) do **một phiên song song** commit chứ không phải người gõ ở terminal;
nhóm 2 và nhóm 3 không có bản ghi nào nói ai gõ, nên không gán cho ai. Điều chắc chắn là **không
cổng nào đứng ở cả hai cửa**: Gate 7 chỉ sống trong lượt phiên nên một dòng `git commit -m` gõ
thẳng ở terminal đi lọt, còn Gate 8 chấm được mọi commit nhưng chỉ hỏi subject có rỗng nghĩa
không — trùng một subject đã dùng thì nó cho qua.

Hậu quả của nhóm 5 **khác** F-025 chứ không nhẹ hơn: F-025 là một commit nuốt **thừa** file của
phiên khác, còn ở đây `0159d2e` mang **đúng một dòng, đúng file** — chỉ mỗi message là sai hẳn.
Nên `git log --grep` hay bất kỳ ai tìm sửa đổi của P1-04 qua subject sẽ thấy hai commit, tưởng có
hai lượt việc, trong khi một trong hai không liên quan gì tới P1-04. (Rồi nửa còn lại của T-061
**cũng** bị nuốt đúng kiểu F-025 — đoạn ngay dưới.)

**Phần còn lại của T-061 nay đã vào git — nhưng lại dưới tên của một task khác.** Bản ghi đầu tiên
nói nó *"vẫn chưa hề được commit"*; điều đó đúng tới 2026-09-07 09:23, khi `ffada33`
(*"T-064: shop-facts.md hết tự khai không trỏ đi đâu, đóng F-016"*, ba tiếng sau) mang luôn hai chỗ
`master_plan/shop-facts.md` của T-061 — §8.4 (danh mục mười bốn nguyên liệu) và dòng nhật ký §7.1
(`git log -S "dầu rửa bát" -- master_plan/shop-facts.md` chỉ ra đúng một commit: `ffada33`). ⇒ nợ
đóng, nhưng **cả hai nửa** của T-061 nay đều nằm dưới subject của task khác: nửa `work/backlog.md`
dưới tên `P1-04`, nửa nội dung nghiệp vụ dưới tên `T-064`. Đúng hình dạng **F-025** (một phiên
commit nhặt luôn thay đổi chưa commit của phiên kia), và **F-024** nhìn từ góc task đóng trước khi
giao — không còn là "giao một nửa" như bản ghi đầu tiên viết, mà là **giao đủ, dưới hai cái tên
đều sai**.

**Phép đếm trong chính finding này cũng là một ca của F-028.** *"Lần thứ tư"* rồi *"lần thứ ba"*
được viết ra hai lượt liền mà không lượt nào chạy một lệnh nào — con số lấy từ **số finding đã
ghi** (F-009, F-025), không phải từ lịch sử git; hai nhóm chưa ai ghi thì không ai đếm, nên đếm
bằng cách ấy sẽ luôn thiếu đúng những lần tệ nhất. Cùng hình dạng **F-028** (một dãy mã được đọc
thành một phép đếm): một con số đứng trong tài liệu, đọc như đã đo, thật ra chưa từng được đo.

**Và chính finding này ra đời trong một commit nói sai về nó.** `7ffabb7` (2026-09-07 06:48) mang
subject *"Thêm quy tắc trả lời bằng tiếng Việt, dạng văn xuôi"* và một thân nói đúng về quy tắc
ấy — nhưng nội dung là 137 dòng của cả lượt T-062: ADR-041, `shop-facts.md` §1, entry backlog, và
**cả mục F-031 này**. Sáu dòng trong `CLAUDE.md` khớp subject; phần còn lại không. Subject không
trùng commit nào nên bảng trên không đếm nó, nhưng cùng một cơ chế: message viết cho **một** việc,
commit mang **nhiều** việc.

**Decision / Fix:**
**Không sửa lịch sử** (`docs/decisions.md` ADR-008) — không revert, không rebase, không amend
`0159d2e`, và **không** đụng tới bốn nhóm còn lại. Ghi lại để phiên sau đọc `git log` biết subject
không đáng tin ở đúng những chỗ bảng trên liệt kê. Lượt T-062 **không gộp** phần còn thiếu của
T-061 vào commit của mình — commit T-062 chỉ mang đúng hai dòng T-062 thêm vào `shop-facts.md`
(tách bằng patch thủ công), để phần nợ của T-061 đứng riêng chờ đúng người của nó; điều đó **đã
không xảy ra**: `ffada33` nhặt nó vào cùng ngày, dưới tên T-064.

**Luật của riêng finding này, từ 2026-09-07:** con số *"lần thứ mấy"* ở đây chỉ được viết sau khi
chạy `git log --format='%s' | sort | uniq -cd` trong đúng lượt viết, và bảng ở trên là chỗ ghi kết
quả — không suy con số ra từ số finding đã có. **Không mở finding mới cho nhóm 2 và nhóm 3**
(`CLAUDE.md` §3.8): chúng cùng một cơ chế, chỗ của chúng là bảng trên.

**Chưa siết cơ chế** — bốn lần trước không lần nào đi xa hơn "ghi lại" (hai lần được ghi ở F-009 và
F-025, hai lần không được ghi ở đâu), và Gate 8 (commit-msg hook) chỉ chặn subject rỗng nghĩa,
không chặn subject trùng một commit đã có trong lịch sử. Dựng cơ chế cho việc này là quyết định của
chủ repo, không phải việc tự thêm của một lượt (`CLAUDE.md` §3.8 đòi hai lần để thêm luật — dạng
lỗi này qua ngưỡng đó từ 2026-09-01, và nay có cơ sở đo được là **năm** nhóm chứ không phải ba).

**Còn một chỗ nói sai chưa sửa được trong lượt này:** entry `T-062` ở `work/backlog.md` vẫn ghi
*"trùng ... bốn bước"* và *"lần thứ tư repo có hai commit trùng subject"*. File đó đang mang thay
đổi **chưa commit của phiên khác** (đo 2026-09-07, và con số dòng đổi liên tục trong lúc các phiên
song song còn chạy — nên ở đây không ghi con số nào), nên sửa vào đó sẽ trộn hai việc vào một
commit (**F-010** · **F-014**). Phiên nào commit `work/backlog.md` tiếp theo sửa hai con số ấy
thành **ba bước** và **lần thứ năm**, trỏ về bảng trên.

**Related task:**
**T-062** (lượt phát hiện) · lượt đo lại 2026-09-07 (sửa hai con số, dựng bảng năm nhóm) ·
**T-061** (task thật đứng sau `0159d2e`) · **T-064** / `ffada33` (chỗ nửa còn lại của T-061 thật sự
đi vào git, dưới tên khác) · **F-009** (nhóm 1) · **F-025** (nhóm 4) · **F-024** (cùng hình dạng
"giao dưới tên sai") · **F-028** (cùng hình dạng "một con số chưa từng được đo") · **F-011** +
Gate 8 (`scripts/hooks/commit-msg` — cổng đứng ở chỗ Gate 7 không với tới, nhưng không chấm trùng
lặp).

**Rà lần hai, 2026-09-07 (cùng ngày):** chạy lại `git log --format='%s' | sort | uniq -cd` — vẫn
đúng **năm** nhóm, không nhóm nào mới. Sửa ba chỗ nói quá trong bản vừa viết: câu *"ai đó gõ
`git commit -m` ngoài một lượt phiên"* gán cơ chế cho **người gõ ở terminal** cho cả năm nhóm,
trong khi F-025 ghi rõ nhóm 4 do một **phiên** commit — nay chỉ nói phần git chứng minh được và
ghi thẳng phần không suy được; *"hai lượt"* của nhóm 3 hạ xuống *"hai chặng"* (giờ commit thì đo
được, "lượt phiên" thì không); và con số dòng của `work/backlog.md` bỏ đi vì nó trôi mỗi phút khi
các phiên song song còn chạy.

**Đo lại 2026-09-07 (cùng ngày):** *bốn bước* → **ba bước**, *lần thứ ba / lần thứ tư* → **lần
thứ năm**, thêm bảng đủ năm nhóm, và cập nhật vế *"phần còn lại của T-061 chưa được commit"* (nay
đã ở trong `ffada33`, dưới tên T-064). Finding vẫn **Open** vì phần chưa xong không đổi: chưa có
cơ chế nào chặn một subject đã dùng, và hai con số sai vẫn còn trong entry `T-062` của
`work/backlog.md`. *(Đoạn này vốn nằm ngay dưới `**Status:**`, biến dòng ấy thành `Open — …`;
T-065 chuyển nó lên đây ngày 2026-09-07 để dòng Status về đúng một chữ `Open` — hợp đồng với
`scripts/brief.sh` ghi ở đầu file, đúng lỗi **F-008** từng giấu **F-011** ngay trong lượt nó ra
đời. Nếu phiên chủ của F-031 muốn viết thêm, viết ở đây, đừng viết vào dòng Status.)*

**Đóng 2026-09-28 (T-117, `docs/decisions.md` ADR-062).** Chủ repo giao F-031 với lời *"hãy đoc
kĩ và làm"* — đọc là lời giao phần *"dựng cơ chế là quyết định của chủ repo"* ở trên. Chạy lại
`git log --format='%s' | sort | uniq -cd` trong đúng lượt này: vẫn **năm** nhóm, không nhóm nào
mới. Hai việc còn dở đều xong. Một: Gate 8 (`scripts/hooks/commit-msg`) nay từ chối subject trùng
từng chữ một commit đi tới được từ `HEAD`, kể cả chính `HEAD` — bốn trong năm nhóm là chép message
của commit vừa làm — trừ `git commit --amend` giữ nguyên subject của `HEAD`; lời từ chối nêu hash
commit cũ. `scripts/commit-msg.test.sh` có ca cho trùng `HEAD`, trùng commit cũ, amend giữ subject,
amend thành subject cũ hơn, và `--no-verify`. Hai: entry `T-062` ở `work/backlog.md` nay ghi **ba
bước** và **lần thứ năm**. Không sửa lịch sử (ADR-008): năm nhóm cũ nằm nguyên, bảng trên vẫn là chỗ
đọc khi `git log` nói một việc xảy ra hai lần. Luật không chặn được subject chép rồi sửa một chữ —
giới hạn ADR-062 đã nhận.

**Status:**
Fixed

### F-032 — Mục lục `backlog_SD.md` ghi Trạng thái "Đóng" cho hai bước, dù chính luật của file đòi một dòng mà cả hai đều thiếu

**Problem:**
Luật 3 đầu `work/backlog_done/backlog_SD.md`: *"Bước xong thì entry ở lại đây, thêm một dòng Xong ngày… ở đầu
entry."* Mục *Mục lục* nói rõ hơn: cột **Trạng thái** *"chỉ đọc entry ở file này đã có dòng ✅ Xong
ngày… / XONG… ở đầu hay chưa"*. Đo 2026-09-07 (lượt P1-06): entry `P1-01`, `P1-02`, `P1-03` đều có
dòng `✅ Xong ngày…` ngay sau khối *Prompt*; entry `P1-04` và `P1-05` thì **không** — cả hai đi
thẳng từ khối *Prompt* sang **Goal** mà không qua dòng nào như thế. Nhưng Mục lục vẫn ghi cả hai là
**Đóng**, và `work/backlog.md` xác nhận cả hai đã `[x]` từ 2026-09-06. Theo đúng luật của chính
file, cột ấy hôm nay đang nói sai cho hai dòng.

**Impact:**
`scripts/check-doc-status.sh` không canh mẫu `P1-XX` (chỉ canh `U-XXX`/`GĐ-XXX`/ADR), nên gate xanh
xuyên suốt trong khi bảng tự mâu thuẫn với đúng luật nó tự đặt ra — cùng hình dạng "một mã định
danh, hai chỗ, hai trạng thái" mà Gate 1c dựng lên để bắt, chỉ khác domain. Một phiên đọc Mục lục
để biết bước nào đã có tóm tắt kết quả ngay đầu entry (mục đích dòng `Xong ngày…`) sẽ không thấy gì
ở `P1-04`/`P1-05` dù cột Trạng thái nói đã xong.

**Decision / Fix:**
Ghi lại, không tự sửa hai entry đó trong lượt phát hiện — chúng thuộc phiên khác, và thêm dòng
`Xong ngày…` hồi tố nên do phiên biết rõ nội dung P1-04/P1-05 làm, hoặc chờ chủ repo xác nhận.
Đường rẻ nhất cho phiên sau: thêm hai dòng `✅ Xong ngày 2026-09-06` ngắn, trỏ lại đúng nội dung
đã có ở `work/backlog.md` → Done, không viết lại nội dung.

**ĐÓNG 2026-09-07 (T-065) — chủ repo yêu cầu sửa, đã đi đúng đường rẻ nhất ở trên.** `P1-04` và
`P1-05` nay mỗi entry mở đầu bằng một dòng `✅ **Xong ngày 2026-09-06**` đặt ngay dưới tiêu đề
(cùng chỗ với `P1-01`…`P1-03`, `P1-09`, `P1-13`): dòng ấy nói file và mục đã sinh ra
(`03-bao-ve-invariant.md` §1 và §2), tên các mệnh đề đã điền, chỗ đáng nhớ nhất của mỗi lượt, rồi
**trỏ** về `work/backlog.md` → *Done* cho phần còn lại — không chép nội dung sang bản thứ hai
(**F-001**). Mỗi dòng tự khai là **viết bù ngày 2026-09-07**, để ngày `2026-09-06` trong đó đọc
được là ngày lượt kia xong chứ không phải ngày dòng này được gõ (`CLAUDE.md` §7.2: fact phải mang
ngày và ai ghi). Mục lục **không đổi**: hai ô ấy vẫn là *Đóng*, và giờ đúng — chữa cột trạng thái
xuống *Mở* mới là chữa nhầm chỗ, vì `work/backlog.md` đã `[x]` cả hai từ 2026-09-06. Đếm lại sau
lượt này: tám bước có dòng `Xong ngày…` (P1-01…P1-06, P1-09, P1-13) khớp đúng tám ô *Đóng* của
Mục lục, năm bước còn lại không có dòng nào và ghi *Mở*.

**Cái KHÔNG đóng theo, và cố ý:** vẫn không cổng nào canh mẫu `P1-XX` —
`scripts/check-doc-status.sh` chỉ chấm `U-XXX`/`GĐ-XXX`/`ADR-XXX`, nên lần trôi sau cũng sẽ xanh
y hệt lần này. Đây mới là lần **thứ nhất** của dạng lỗi ấy trong sổ mô tả pha 1, nên chưa thêm
luật hay cổng (`CLAUDE.md` §3.8: hai lần mới đổi cơ chế). Nếu tái phát, đường đã biết: thêm một
phép so thứ tư vào Gate 1c — đọc cột *Trạng thái* của Mục lục `work/backlog_done/backlog_SD.md` và đối chiếu
với việc entry cùng mã có dòng `✅ Xong ngày…` / `XONG…` ở đầu hay không, đúng hình dạng "một mã
định danh, hai chỗ, hai trạng thái" mà cổng ấy đã dựng sẵn.

**Related task:**
**T-065** (lượt sửa, 2026-09-07) · **P1-06** (lượt phát hiện, 2026-09-07) · **F-001** (lý do dòng
`Xong ngày…` trỏ chứ không chép) · **F-021** (cùng hình dạng: bảng tóm tắt nói ngược thân của
chính file mình).

*2026-09-25 (T-083): lane pha 2 bỏ hẳn hình dạng này — `docs/decisions.md` **ADR-051** gỡ cột
Trạng thái của Mục lục và dòng ✅ ở `work/backlog_done/backlog_DB.md`. `work/backlog_done/backlog_SD.md` vẫn giữ hình cũ tới
khi thí điểm được đánh giá.*

**Status:**
Fixed

### F-033 — Bảng *"hôm nay có chưa"* của kế hoạch pha 1 vẫn ghi **chưa** cho những thứ đã xong từ lâu

**Problem:**
`master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §2 có bảng **năm đầu ra bắt buộc của pha 1** với
một cột tên là *"Hôm nay có chưa"*, và §4 có ba câu *"bảng sáu pha đòi mà hôm nay chưa ai trả
lời"*. Cả hai viết ngày **2026-09-03** (T-048), lúc pha 1 chưa có bước nào chạy. Đo lại
**2026-09-08**, lượt P1-08:

| Dòng | Ô ghi | Thật ra |
|---|---|---|
| §2 hàng 1 — bảng bất biến ba cột | *"**chưa** — xem §4"* | xong: `03-bao-ve-invariant.md` §1–§4 (P1-04 · P1-05 · P1-06 · P1-13 · P1-14) |
| §2 hàng 3 — nguồn thời gian + định nghĩa ngày bán | *"định nghĩa NGÀY BÁN thì **chưa**"* | xong 2026-09-04: `02-thoi-gian-ngay-ban.md` (P1-03) |
| §2 hàng 5 — đường suy giảm | *"hệ quả kiến trúc thì **chưa**"* | xong 2026-09-04: `01-ranh-gioi-he-thong.md` §3 (P1-02) |
| §4 câu 1 — mỗi `I-0xx` giữ bởi tầng nào | *"không mục nào có cột ấy"*, và đếm *"mười tám"* mệnh đề | cả hai vế đã hết đúng (bảng ba cột đã đầy; `quality/invariants.md` nay tới `I-021`) |
| §8 hàng `S-5` — *đơn vị bấm mốc đã bưng ra bàn* | cột *Chặn bước* ghi *"P1-07 · P1-09"* | **cả hai bước đã `Done`** (2026-09-07). *Đo thêm 2026-09-08 bởi **P1-11**, lượt ký cổng — cùng hình dạng: một ô trạng thái chép tay trong một kế hoạch tự khai không sở hữu sự thật nào. `S-5` **vẫn** là chỗ chưa hỏi chủ quán (`shop-facts.md` §7.2), chỉ cột *Chặn bước* là đã hết đúng.* |

Hàng 2 (**ràng buộc kiến trúc ẩn**) và câu 3 (**mất kết nối thì mỗi mặt xử sự thế nào**) là hai ô
mà chính lượt P1-08 vừa làm xong, nên lượt này sửa **hai ô đó** và ghi lại phần còn lại ở đây.

**Impact:**
Đây là bảng mà một phiên mới đọc để biết **pha 1 còn nợ gì**, và nó đang nói pha 1 chưa làm được
gần như thứ gì. Hậu quả không phải mất mặt tài liệu mà là **làm lại**: một phiên tin ô *"chưa"* sẽ
đi viết lại một mục đã có owner, và bản thứ hai luôn thắng trong đầu người viết
(**F-001**). Cùng họ với **F-024** (một cái tên task đã chết che một chỗ trống) và **F-012** (một
danh sách bị cắt trông y hệt một danh sách đủ): chỗ hỏng nằm ở **một câu tự khai ngày đo mà không
cổng nào nhắc đọc lại**.

**Vì sao vòng rà trước không bắt:**
Không cổng nào chấm mẫu này. Gate 1c chỉ đối chiếu `U-XXX` · `GĐ-XXX` · `ADR-XXX`; một ô văn xuôi
ghi *"chưa"* thì không mã nào để so. `work/backlog.md` mới là owner của trạng thái, và kế hoạch
**không** trỏ về đó ở hai chỗ này — nó tự trả lời.

**Decision / Fix:**
Lượt P1-08 sửa **đúng hai ô của mình** (§2 hàng 2 · §4 câu 3) và cắm một cảnh báo ⚠️ ngay dưới ba
câu §4, trỏ về mã này. **Không tự sửa bốn ô còn lại**: chúng là kết quả của những bước do phiên
khác chạy, và F-032 vừa dựng đúng tiền lệ ấy — ghi lại, không sửa hộ entry của phiên khác.

Đường rẻ nhất cho phiên sau (hoặc cho chủ repo): thay cả cột *"Hôm nay có chưa"* bằng một cột
**trỏ** — mỗi hàng ghi mã bước sở hữu nó (`P1-0x`) và để `work/backlog.md` trả lời trạng thái. Một
cột trạng thái chép tay trong một kế hoạch tự khai *"không sở hữu sự thật nào"* là bản sao thứ hai
đúng nghĩa (**F-001**), và nó sẽ trôi lại lần nữa dù lượt này có sửa hết bốn ô.

**Sửa 2026-09-27 (T-107, Claude Code, chủ repo yêu cầu *"sửa f-033 theo đề xuất của bạn"*):** đi
đúng đường rẻ nhất ở trên, không sửa từng ô. Bảng §2 của kế hoạch pha 1 đổi cột *"Hôm nay có chưa"*
thành cột *"Bước sinh ra nó · nằm ở đâu"* — cùng hình cột mà kế hoạch pha 2 §2 đã dùng từ đầu vì
chính finding này. Ba câu §4 mỗi câu trỏ về mục đang trả lời nó, cảnh báo ⚠️ gỡ đi. Hàng `S-5` ở §8
thôi nói đang chặn hai bước đã `Done`, và vẫn nói `S-5` chưa hỏi chủ quán. Đầu file thêm một đoạn nói
pha 1 đã đóng, trạng thái đọc ở `work/backlog.md`. Câu ở kế hoạch pha 2 nói *"kế hoạch pha 1 §2 dùng
cột ấy"* sửa thành thì quá khứ. **ADR-049** giữ nguyên lời trích cột cũ: đó là lý do của quyết định
lúc nó được viết, không phải trạng thái hiện hành. Chưa sửa (ngoài phạm vi finding này): §4.2 của kế
hoạch pha 1 vẫn kể *"`I-001`…`I-018`"* như ảnh chụp ngày 2026-09-03 — cùng họ, nhưng là mô tả tài sản
pha 0 để lại lúc mở pha, không phải một ô trạng thái.

**Related task:**
**T-107** (lượt sửa, 2026-09-27) · **P1-08** (lượt phát hiện, 2026-09-08) · **P1-11** (đo thêm hàng `S-5` của §8, 2026-09-08, cũng
**không** sửa hộ) · **T-048** (lượt viết bảng, 2026-09-03) · **F-001** ·
**F-012** · **F-024** · **F-032** (cùng đường xử: ghi lại, không sửa hộ).

**Status:**
Fixed

---

### F-034 — Cơ chế duy nhất chặn *mất hẳn dữ liệu* chỉ sống ở tài liệu đã chốt là KHÔNG sở hữu gì

**Problem:**
Sổ rủi ro pha 1 (`docs/product/1-system-design/06-so-rui-ro.md`, bước **P1-10**, 2026-09-08) đòi
mỗi rủi ro chỉ tên được **một cơ chế đã viết ra ở một mục pha 1**. Dòng `RR-9` — *mất hẳn bản ghi
đã ghi*, tức dữ liệu của những ngày đã bán không còn — **không có mục nào để chỉ tên**. Đo bằng một
lệnh, 2026-09-08:

```bash
grep -rni 'sao lưu\|backup\|phục hồi\|mất dữ liệu' --include='*.md' .
```

Bốn dòng trong `master_plan/prompt-fullstack.md` (§5 và hai dòng checklist), một dòng
`master_plan/phase_1_system_design_banh_cuon_ba_thanh.md` §6 hàng `R4` (*"Backup + snapshot +
verification"*). **Không một dòng nào ở `docs/` hay `quality/`.** Cả hai file có kết quả đều là tài
liệu **không sở hữu sự thật nào**: bản xuất khẩu (`docs/decisions.md` **ADR-035**) và bản nháp pha 1
(**ADR-014**).

**Impact:**
Đây là **lần thứ hai cùng một hình dạng** — **F-027** đã ghi đúng ca này cho *Telegram* và *một
VPS*: một thứ mà cả hệ thống dựa vào, được nhắc tên ở một tài liệu không ai chịu trách nhiệm, nên
mọi phiên đọc qua đều tưởng nó *đã có người lo*. Hậu quả riêng của lần này nặng hơn F-027 ở một
điểm: mất kết nối có **đường lùi** (sổ giấy, `01-ranh-gioi-he-thong.md` §3 `PT-6`), còn mất bản ghi
thì **không có đường lùi nào** — sổ giấy chỉ có những ngày quán ghi tay. Và nó phá đúng thứ pha 1
vừa dựng xong: cả bảng bảo vệ invariant lẫn cổng đối soát 0đ đều đứng trên giả định *"cái đã ghi
thì còn đó"*.

**Vì sao vòng rà trước không bắt:**
Không cổng nào chấm mẫu này, y như F-027. Gate 1b chấm **đường dẫn chết**, không chấm **một sự thật
không có nhà**; Gate 1c chấm mã đã đóng bị trích như đang mở. Một cơ chế được nhắc bằng văn xuôi ở
một file mà `CLAUDE.md` §2 không cho là owner thì **không mã nào để so**. Kế hoạch pha 1 §6 cũng
không có bước nào nhận phần này: mười bốn bước phủ ranh giới, thời gian, invariant, dữ liệu,
realtime, rủi ro — không bước nào phủ *dữ liệu đã ghi có còn không*.

**Decision / Fix:**
Lượt P1-10 **ghi lại, không sửa hộ**, đúng tiền lệ F-032 · F-033. Cụ thể lượt này đã làm:
`RR-9` nằm trong bảng §1 với cột cơ chế ghi thẳng **⛔ chưa có cơ chế**, cột người chịu ghi **chưa
có**, cột dấu hiệu ghi **chưa đo được** — để nó không bao giờ đọc được thành *"đã chặn"*
(`06-so-rui-ro.md` §1.2 luật 4).

**Ba đường ra, không đường nào được chọn hộ — đây là quyết định của chủ repo:**

1. **Mở một bước pha 1 thứ mười lăm** cho *dữ liệu đã ghi có còn không*. Rẻ nhất về thủ tục, nhưng
   đáng ngờ về ranh giới: pha 1 nói *cái gì phải đúng*, còn sao lưu là **cách chạy**, và **ADR-035**
   giao cách chạy cho pha sau.
2. **Giao thẳng cho pha vận hành** và ghi một dòng ở sổ rủi ro trỏ tới đó. Đúng ranh giới, nhưng
   để một ô trống chạm dữ liệu đi qua **cổng sang pha 2** — thứ kế hoạch §9 cấm với ô chạm tiền.
3. **Đặt một câu yêu cầu ở pha 1 mà không thiết kế cơ chế** — dạng *"phải khôi phục lại được bản
   ghi của một ngày đã bán"*, cùng hình với các câu *phải ghi lại được X* của
   `docs/product/1-system-design/04-yeu-cau-du-lieu.md`. Giữ được ranh giới **và** để lại một câu
   cho pha sau đối chiếu; cái giá là mở thêm một mục trong pha 1 khi pha 1 sắp đóng.

**Sửa 2026-09-27 (T-108, Codex, chủ repo cho phép):** chủ repo chọn hướng thứ ba;
ADR-057 ghi quyết định. YC-21 ở `docs/product/1-system-design/04-yeu-cau-du-lieu.md` §8
sở hữu yêu cầu bảo toàn/khôi phục; pha 5 nhận cơ chế và kiểm chứng, theo T-109 trong
`work/backlog.md`. RR-9 và các đầu việc pha 2 đã trỏ về yêu cầu, không còn đợi chọn nhà.
**Fixed chỉ đóng lỗi thiếu owner/yêu cầu.** Chưa triển khai sao lưu, chưa phục hồi thử;
RR-9 vẫn cảnh báo. Tiêu chí chưa chốt và bằng chứng vận hành giao T-109, không tự điền con số.

**Related task:** T-108 · T-109 · ADR-057 ·
**P1-10** (lượt phát hiện, 2026-09-08) · **F-027** (cùng hình dạng, đã đóng) · **F-001** ·
`docs/decisions.md` **ADR-035** · **ADR-014**.

**Status:**
Fixed

### F-035 — Cùng một script đọc đường dẫn bằng HAI encoding, và cổng kêu một file mà scope đã phủ

**Problem:**
Ngày 2026-09-08, cuối lượt **T-067**, Gate 7b (`scripts/check-commit-block.sh`) chặn lượt với lý do
*"khối commit nhặt thứ nằm ngoài việc được giao"* và nêu đích danh:

```text
- "new_claude/check-ph\303\241e-boundary.sh"
```

Nhưng `work/scope.txt` **đã** khai `new_claude/` (khối của phiên P1-10), và Gate 3 chấm đúng file ấy
là **trong scope**. Hai cổng nói ngược nhau về cùng một đường dẫn. Nguyên nhân nằm gọn trong một
dòng của chính `check-commit-block.sh`: nó đọc index bằng

```bash
git diff --cached --name-only        # KHÔNG có core.quotepath=false
```

trong khi chỗ đọc `git status --porcelain` ở **đầu cùng script ấy** thì có. Không có cờ đó, git bọc
tên phi-ASCII vào ngoặc kép và escape từng byte UTF-8 (`á` → `\303\241`), nên chuỗi đem đi so
pattern là `"new_claude/check-ph\303\241e-boundary.sh"` — bắt đầu bằng dấu `"`, không pattern nào
khớp được. Đo hai chiều trong lượt phát hiện:

```bash
git diff --cached --name-only | grep new_claude
#   "new_claude/check-ph\303\241e-boundary.sh"
git -c core.quotepath=false diff --cached --name-only | grep new_claude
#   new_claude/check-pháe-boundary.sh
```

**Impact:**
Đây là **cổng đỏ vì lý do sai**, đúng thứ **F-018** ghi là cách chắc chắn nhất để người ta gỡ cổng:
lượt đã khai scope đúng, khối commit đã liệt kê đúng ba file của mình, và cổng vẫn chặn — không có
cách nào sửa từ phía người dùng ngoài việc thêm một pattern kỳ dị chép lại dạng escaped, tức dạy
người ta viết `work/scope.txt` sai. Điều kiện kích hoạt hẹp nhưng không hiếm: **một file có dấu
tiếng Việt trong tên đang nằm ở index**. Repo này viết tài liệu bằng tiếng Việt, nên đó là chuyện
sẽ còn xảy ra.

Ca này cũng cho thấy một hình chung, đáng giữ hơn con bug: **một script đọc cùng một loại dữ liệu ở
hai chỗ thì hai chỗ phải đọc bằng cùng một cách.** Chỗ `porcelain` được viết đúng từ đầu; chỗ
`--cached` thêm vào sau (T-016 · ADR-006, chế độ đọc index thật) và không ai đối chiếu ngược lên.

**Decision / Fix:**
Sửa ngay trong lượt phát hiện — một token, và không đổi ngữ nghĩa của cổng:
`git diff --cached --name-only` → `git -c core.quotepath=false diff --cached --name-only`
(`scripts/check-commit-block.sh`). **Ca hồi quy A7b** ở `scripts/check-commit-block.test.sh`: một
file tên có dấu, đã stage, **nằm trong scope** ⇒ cổng phải im. Đo hai chiều trước khi đóng: bỏ bản
sửa ra thì A7b **FAIL** (*mong đợi exit 0, nhận 2*), lắp lại thì xanh.

Không mở rộng thành một luật chung *"mọi lệnh git phải kèm cờ ấy"* — mới đo **một** lần, và
`CLAUDE.md` §3.8 đòi hai. Chỗ đáng ngó lần sau là bất kỳ cổng nào đọc đường dẫn từ git: hôm nay chỉ
có hai script làm việc đó (`check-scope.sh` nhận path từ người gọi, `check-commit-block.sh` tự đọc).

**Status:**
Closed — sửa và có ca hồi quy trong cùng lượt phát hiện (2026-09-08, T-067).

---

### F-036 — Phép đối chiếu của một mệnh đề hẹp hơn chính mệnh đề ấy, nên nó đọc ra RỖNG trong khi một vế đã hỏng

**Problem:**
Diễn ba scenario nghiệm thu qua thiết kế pha 1 (2026-09-08, **P1-11**) tìm ra **hai** mệnh đề mà
`quality/invariants.md` nói **hai vế**, còn hàng của nó ở
`docs/product/1-system-design/03-bao-ve-invariant.md` chỉ giữ **một**:

| Mệnh đề | Vế `quality/invariants.md` nói | Hàng bảng bảo vệ giữ gì | Vế bị bỏ |
|---|---|---|---|
| **`I-004`** | *"Mọi đơn đều có đúng một việc cho trạm `canh` — nước chấm là việc **cấp đơn**"* | cột giữa: *số lượng = số suất × số thành phần*; cột phải: *"số lượng việc khác đúng suất × thành phần"* | việc **cấp đơn**: một đơn **một** việc nước chấm, **không** nhân theo số suất. Nó không phải một *thành phần suất*, nên nó **không nằm trong tập** mà phép đối chiếu quét |
| **`I-009`** | bốn chiều, chiều thứ tư gồm *"hay **ngừng bán hẳn** món đó"*, kèm một kịch bản phủ riêng cho nó (*"cả năm kênh không đặt mới được món đó"*) | cột giữa và cột phải chỉ giữ vế **đơn cũ đứng yên** (bản sao đã khoá tại mốc lượt gọi) | vế *món đã ngừng bán thì **không kênh nào đặt mới được*** — `I-010` giữ **tổ hợp tuỳ chọn**, không giữ *món còn bán hay không* |

Cả hai lộ ra ở đúng những bước mà một lượt đọc từng mục **không** đi qua: Scenario 1 bước 4 · 9
(*sáu việc trên ba trạm, nước chấm là việc cấp đơn*), Scenario 2 bước 7 (*mỗi đơn đúng một việc
nước chấm, gói riêng*), Scenario 3 bước 8 (*ngừng bán suất giò*). Biên bản:
`docs/product/1-system-design/07-cong-chat-luong-pha-1.md` §6.

**Impact:**
**Ô cổng thứ nhất của kế hoạch §9 vẫn tick xanh**, và nó xanh **đúng luật của chính nó**: phép
chứng minh mà ô ấy quy định là *đối chiếu **danh sách mã** giữa hai file* — cố ý không đếm số lượng
(**F-026** · **F-018**) — và cả `I-004` lẫn `I-009` **đều có hàng đầy đủ, không ô nào trống**. Cái
ô ấy không với tới là **vế**.

Hậu quả ở sản phẩm, chia hai mức:

- **`I-004`:** một đơn nổ ra mà **thiếu việc nước chấm** đọc ra là **hợp lệ** — tập đối chiếu rỗng,
  vì nước chấm không phải *thành phần suất* nào. Với đơn mang đi thì nước chấm **gói riêng**
  (`master_plan/shop-facts.md` §6.6), nên chỗ hỏng lộ ra lúc khách đã về nhà. Chiều ngược cũng
  hỏng: một phép đối chiếu đọc *suất × thành phần* cho trạm `canh` sẽ đòi **hai** việc nước chấm
  cho một đơn hai suất, tức báo **lệch** cho một trạng thái **đúng** — và một cổng kêu sai là một
  cổng bị gỡ (**F-018**).
- **`I-009`:** đặt mới được một món chủ quán vừa **ngừng bán** là **thu tiền cho một thứ quán không
  bán nữa**, rồi phải huỷ và hoàn — đường hoàn tiền là đường **không có luật cứng**
  (`shop-facts.md` §6.4), tức đường đắt nhất trong bốn đường tiền.

Hình chung, và nó đáng giữ hơn hai ca: **một phép đối chiếu hẹp hơn mệnh đề nó nhận giữ thì đọc ra
rỗng trong khi trạng thái thật đã sai** — cùng họ với **F-012** (một danh sách bị cắt trông y hệt
một danh sách đủ) và **F-024** (một cái tên task đã chết che một chỗ trống). Chỗ hỏng nằm ở **phép
chứng minh của cổng**, không ở người viết bảng.

**Vì sao vòng rà trước không bắt:**
Không cổng máy nào chấm mẫu này, và `docs/decisions.md` **ADR-032** đã nói thẳng lý do: Gate 1c so
**mã** với **mã**, còn ở đây hai file dùng **cùng một mã** và nói **khác nội dung**. Bốn lượt viết
bảng ba cột (P1-04 · P1-05 · P1-06 · P1-13) mỗi lượt đọc mệnh đề của nhóm mình rồi viết một hàng;
không lượt nào **diễn một đơn thật** đi qua hàng ấy. Đó đúng là việc mà P1-11 tồn tại để làm.

**Decision / Fix:**
Lượt P1-11 **ghi, không lấp** — mục *Không được sửa* của
`prompt/SD/P1-11-cong-chat-luong-pha-1-L2.md` cấm sửa hàng của bước khác
(**F-010** · **F-014**), và `work/backlog_done/backlog_SD.md` → P1-11 cấm thiết kế bù ngay trong lượt diễn.

Việc còn lại, ba phần, **chưa gán cho ai** — chọn đường là quyết định của **chủ repo**:

1. **Hai hàng phải rộng ra:** `I-004` thêm vế *việc cấp đơn* vào cả cột giữa và cột phải; `I-009`
   thêm vế *ngừng bán* — hoặc `I-010` nhận nó, nếu chủ repo đọc *món ngừng bán* là một ca của
   *tổ hợp không hợp lệ theo luật đang hiệu lực*. Đây là sửa **hai mục của hai bước đã `Done`**,
   nên nó là một task mới, không phải mở lại P1-05 hay P1-06 (cùng lý do **BA-13** là một task mới
   chứ không phải sáu task BA mở lại).
2. **Ô cổng thứ nhất phải đổi phép chứng minh**, hoặc mọc thêm một ô: *danh sách mã khớp* là điều
   kiện **cần**, không **đủ**. Phép rẻ nhất đã đo được trong lượt này: với mỗi `I-0xx`, đọc **lời**
   ở `quality/invariants.md` và đếm **vế** — mỗi vế phải có mặt ở một trong hai cột. Nó là việc của
   người, không của script; nên chỗ đúng cho nó là **một ô cổng**, không phải một gate.
3. **Rà nốt mười chín mệnh đề còn lại.** Lượt này diễn **41 bước** của ba scenario cộng **7** bước
   một buổi mất kết nối, và ba scenario ấy **không** chạm mọi vế của mọi mệnh đề — chúng không có
   bước **huỷ đơn** nào, không bước **ghi nợ** nào, không bước **hoàn tiền** nào. Hai ca tìm được
   là hai ca mà ba scenario **có** đi qua; số ca thật có thể lớn hơn hai, và **hai** là phép đếm
   của lượt này chứ không phải một ranh giới (**F-003**).

**Đo lại cuối cùng ngày 2026-09-08, sau khi một phiên song song đóng `U-046`** — ca thứ nhất
**được owner xác nhận**, và một **ca thứ ba** xuất hiện ở đúng trạm ấy:

`master_plan/shop-facts.md` §5.3 (sửa cùng ngày, T-069) nay ghi thẳng hai điều. Một:
nước chấm là *"việc cấp **ĐƠN**, MỌI đơn đều có"*, và nó nằm **ngoài** phép nhân
`số suất × số thành phần` — tức đúng chỗ hụt mà lượt diễn này tìm ra, nay có một câu của owner
đứng sau. Hai: chủ quán chốt **canh bánh cuốn** là một **dòng menu 0đ khách chọn số lượng**
(`U-046`), nên *"việc trạm `canh` **hết suy ra được từ số suất**"* và trạm ấy có **hai** loại việc
khác nhau trên cùng một đơn — **nước chấm** (cấp đơn, không có số lượng riêng) và **canh** (có số
lượng riêng, do khách gọi).

⇒ **Phép đối chiếu của `I-004` không diễn đạt được cả hai loại**, không riêng loại thứ nhất: một
con số khách chọn cũng không phải `suất × thành phần`. Nhưng **ca thứ ba chưa viết được fix**:
*mỗi suất kèm sẵn mấy bát* và *con số khách chọn là tổng hay là phần thêm* đang chờ chủ quán —
`docs/product/99-unknowns.md` **`U-048`**, mở cùng ngày. Nên việc 1 dưới đây phải đọc lại như thế:

- **vế *nước chấm là việc cấp đơn*** — viết được **ngay**, luật đã đủ ở `shop-facts.md` §5.3;
- **vế *canh có số lượng riêng*** — ~~chờ `U-048`~~ **hết bị chặn: `U-048` đóng cùng ngày 2026-09-08,
  lượt sau (T-072)** — *"mỗi suất bếp sẽ không bưng kèm theo canh. bếp bưng canh như nào dựa vào
  lựa chọn thực tế của khách"*. Phần kèm sẵn là **0 bát**, nên số việc canh của một đơn **bằng đúng**
  con số khách chọn trên dòng *canh bánh cuốn* (0 ⇒ không có việc canh nào). Phép đối chiếu cho vế
  này nay viết được mà không phải chọn hộ chủ quán giữa *2 bát* và *3 bát* (`shop-facts.md` §4.5 ·
  §5.3) — lượt T-072 **không** viết nó: đó là việc 1 của finding này, thuộc bước sửa hai hàng
  P1-05 · P1-06;
- **lời của chính `I-004`** ở `quality/invariants.md` — câu *"mọi đơn đều có **đúng một** việc cho
  trạm `canh`"* hết đúng kể từ `U-046`: nay là **một** việc nước chấm **cộng** một việc canh mang
  số lượng. Sửa lời một mệnh đề là việc của **pha 0**, không phải của một bước pha 1 (kế hoạch §3).

**Related task:**
**P1-11** (lượt phát hiện, 2026-09-08) · **T-069** (lượt đóng `U-046` và sửa `shop-facts.md` §5.3
cùng ngày — xác nhận ca thứ nhất, sinh ca thứ ba) · **P1-05** · **P1-06** (hai lượt viết hai hàng,
đúng vào ngày chúng chạy) · **`U-048`** (từng chặn vế *canh*; đóng 2026-09-08, **T-072**) · **F-003** · **F-012** · **F-018** ·
**F-024** · **F-026** · **ADR-032**.

**Tình trạng ở pha 2 — 2026-09-27 (`P2-05`, Claude Code):** lát menu · giá dựng xong mà **không** giữ
vế *ngừng bán* của `I-009`. Lược đồ **cất** mốc ngừng bán trên suất bán (vì `QD-50` cấm xoá), nhưng
**không** ràng buộc nào chặn một dòng đơn mới trỏ vào món đã ngừng — test
`db/tests/i009_snapshot_survives_menu_change.sql` in đúng câu ấy. Dòng *chỗ trống có tên* ở
`docs/product/2-db/03-luoc-do-menu-gia.md` §5. Vế `I-004` (việc cấp đơn của trạm `canh`) là của
`P2-07`. Gỡ vẫn theo việc 1 ở trên (pha 1 chọn tầng), rồi một migration mới nếu tầng chọn là tầng 1.

**Đã lấp — 2026-09-27, T-103 (Claude Code), chủ repo giao: *"đọc kĩ và sửa"*.** Cả ba việc ở trên:

1. **Hai hàng rộng ra** (`docs/product/1-system-design/03-bao-ve-invariant.md`, `docs/decisions.md`
   **ADR-056** — *giao cho phiên*, chủ repo đổi được bằng một câu). `I-004`: nước chấm đúng một mỗi
   đơn và canh đúng số bát khách chọn, **tầng 2** trong giao dịch nổ đơn; phép nhân *suất × thành
   phần* không còn áp cho trạm `canh`, nên hết cả chiều **báo lệch cho đơn đúng**. `I-009`: vế ngừng
   bán **ở lại** hàng `I-009` (không sang `I-010`), **tầng 3** tại cửa tạo lượt gọi — nên lát
   `P2-05` **không** cần migration mới; câu *database không chặn* của test `i009` nay là thiết kế.
   Lời `I-004` ở `quality/invariants.md` viết lại cho khớp `shop-facts.md` §5.3 — đây là lời chủ quán
   đã chốt (`U-046` · `U-048`), không phải luật mới.
2. **Ô 1 của cổng pha 1 chấm vế** (`master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §9, chỗ ký
   `07-cong-chat-luong-pha-1.md` §7), và bảng bảo vệ có luật đọc thứ năm ở §0: đơn vị của bảng là
   **vế**, mỗi vế một tầng và một tập.
3. **Rà nốt theo vế — đọc lời cả 21 mệnh đề.** Thêm **năm** hàng cùng hình, đều đã có tầng, chỉ
   thiếu tập: `I-003` chiều ngược của *khi và chỉ khi* · `I-008` vế *đơn cũ không bị chạm* và khoảng
   mất kết nối tính từ lúc mất chứ không từ lúc bấm tắt (`U-061`) · `I-010` dòng cũ không bị đánh
   dấu hỏng · `I-015` thu **vượt** (tập cũ chỉ đọc được *phần thiếu*) · `I-017` tiền chưa thu
   **không** chặn đóng phiên. Cả năm đã lấp cùng lượt. Hai chỗ còn thiếu tập đã có tên từ trước và
   **không** thuộc finding này: `I-004` ca *không bàn nào đang chờ đúng thứ đã làm* (chưa có luật)
   và `I-014` khoản trả trước (**F-037**). Năm là phép đếm của lượt này (**F-003**).

Không cổng máy nào được thêm: phép đọc vế là việc của người (việc 2 ở trên), và ô cổng là chỗ đúng
cho nó.

**Status:**
Fixed — 2026-09-27 (T-103)

---

### F-037 — Khoản TRẢ TRƯỚC có mốc tính tiền nhưng không có dòng nào trong bảng đối soát để đứng, và dòng ấy đã được giao cho "bước sau" từ 2026-09-04

**Problem:**
`U-036` đóng 2026-09-06 (**ADR-040**): khoản **trả trước** nhận hôm nay cho một đơn giao/lấy hàng
hôm khác tính doanh thu vào **ngày giao**, không phải ngày nhận tiền — đối xứng với luật nợ
(`master_plan/shop-facts.md` §6.14 · §6.26). Lời chốt ấy trả lời câu *doanh thu ngày nào*. Nó
**không** trả lời câu *bảng đối soát cuối ngày bày khoản ấy ở đâu*, và
`docs/product/1-system-design/02-thoi-gian-ngay-ban.md` §4 đã ghi thẳng chỗ trống ấy ra:

> *"Hai mã trên đòi công thức đối soát §6.4 của `architecture.md` thêm một dòng — dòng cho khoản
> tiền đã vào két mà chưa vào doanh thu, đúng hình của dòng *nợ ghi trong ngày* nhưng ngược chiều.
> Mục này **không** viết câu chữ hay cơ chế của dòng ấy: đó là việc của bước đọc mục này (P1-04 trở
> đi)."*

Đo lại 2026-09-08 (**P1-11**, diễn Scenario 2 bước 6): **không bước nào nhận.** Công thức
`docs/product/1-system-design/architecture.md` §6.4 vẫn **bốn** dòng — doanh thu trong ngày · nợ ghi
trong ngày · nợ cũ thu được hôm nay · hoàn tiền trong ngày. `03-bao-ve-invariant.md` §1 có nhắc
`U-036` ở ô `I-014`, nhưng chỉ để nói mốc tính tiền **đã có**; không cột nào của `I-014`, `I-015`
hay `I-021` mọc thêm một hạng tử cho ca này. `04-yeu-cau-du-lieu.md` §1 cũng không có dòng `YC-XX`
nào — và nó **không được** tự thêm, vì mỗi dòng ở đó phải khớp một-đối-một với một dòng
`architecture.md` §8.

**Impact:**
Tiền vào két hoặc vào tài khoản **hôm nay**, doanh thu thuộc **hôm khác** ⇒ **hai** phép đối chiếu
cùng lệch, ở **hai** ngày, ngược chiều nhau:

- **`I-021`** — *(tiền mặt đếm trong két cuối ngày) − (tiền đầu két)* phải bằng **doanh thu tiền
  mặt** của ngày ấy, ngưỡng **0đ, không dung sai**. Một khoản trả trước bằng tiền mặt làm vế trái
  **thừa** đúng bằng nó hôm nay, và vế phải **thừa** đúng bằng nó hôm sau.
- **`I-015`** — *tổng phần chuyển khoản* của một ngày phải khớp **tin nhắn báo có** của ngày ấy,
  tính riêng, **không** cộng gộp với tiền mặt. Tin nhắn báo có tới **ngày nhận tiền**; phần chuyển
  khoản, nếu đọc theo mốc tính tiền, thuộc **ngày giao**.

Đây đúng là hình của **nợ** — hai ngày, hai chiều — nhưng nợ **có hai dòng** trong công thức để
đứng, còn trả trước thì **không có dòng nào**. Hệ quả không phải một con số sai mà là **một ô đỏ có
lý do biết trước**: đó là đường trực tiếp tới **`RR-5`** (*ngưỡng lệch 0đ bị bào mòn — bảng báo đỏ
vì một lý do ai cũng biết, và người ta học cách nhìn cái đỏ ấy rồi bỏ qua*), rủi ro **của chính cổng
chất lượng mạnh nhất dự án**. `RR-5` hỏng thì `RR-1`…`RR-4` **mất người bắt** dù mọi ô của chúng
vẫn xanh (`docs/product/1-system-design/06-so-rui-ro.md` §1.2 luật 2).

Điều kiện kích hoạt **không hiếm**: quán nhận đặt trước **tối đa một ngày** (`shop-facts.md` §6.26)
và *trả trước* là **tuỳ chọn của mọi đơn mang đi** (§6.3) — nên một đơn `pickup` hoặc
`phone_preorder` trả trước chiều nay cho sáng mai là chuyện xảy ra được ngay tuần đầu chạy thật.

**Vì sao vòng rà trước không bắt:**
Cùng hình với **F-024** và **F-027**: một việc được giao cho *"bước sau"* bằng một câu văn xuôi
trong thân tài liệu, không có mã, không có hàng ở kế hoạch §6, không có dòng ở `work/backlog.md`.
`02-thoi-gian-ngay-ban.md` §4 viết *"việc của bước đọc mục này (P1-04 trở đi)"* — một cái tên
không trỏ vào một bước cụ thể nào, nên **mọi** bước sau đó đọc nó là việc của **bước khác**. P1-04
đọc §4 để lấy **mốc tính tiền** (đúng phần nó cần) và không thấy mình được giao dòng công thức.

**Decision / Fix:**
Lượt P1-11 **ghi, không lấp**: `architecture.md` và bảng ba cột đều nằm trong mục *Không được sửa*
của prompt bước này, và thêm một hạng tử vào công thức đối soát là **thiết kế**, không phải **đo**.

Việc còn lại, thứ tự bắt buộc vì hai danh sách phải khớp một-đối-một:

1. `architecture.md` **§6.4** thêm một dòng cho *khoản đã nhận, doanh thu thuộc ngày khác* — đúng
   hình dòng nợ nhưng ngược chiều — **và** §8 thêm chỗ thiếu thứ **chín**.
2. `04-yeu-cau-du-lieu.md` §1 thêm **một** dòng `YC-XX` khớp với nó, trong **cùng** thay đổi (luật
   của P1-07, ghi ở §0 luật 4 và §7 câu cuối của chính file ấy).
3. Ô `I-021` và ô `I-015` của `03-bao-ve-invariant.md` §1 phải đọc lại: `I-021` đã tự ghi rằng một
   khoản làm **giảm** két giữa buổi khiến công thức *thiếu một hạng tử* và mệnh đề phải **viết
   lại, không phải viết thêm* — ca này là chiều **tăng**, cùng hình dạng.
4. **Không** hỏi chủ quán thêm câu nào cho chỗ này: hướng đã chốt (**ADR-040**), và *bày ở đâu trên
   bảng* là việc thiết kế. Nếu bước nhận việc thấy cần một lời chủ quán, câu ấy phải hỏi về **cái
   quán** (*"tối nay đối soát, một khoản khách trả trước cho đơn mai anh muốn nó nằm ở đâu"*), theo
   luật hỏi ở kế hoạch §8.

**Related task:**
**P1-11** (lượt phát hiện, 2026-09-08) · **P1-03** (lượt ghi ra chỗ trống, 2026-09-04) ·
**P1-04** · **P1-07** (hai bước lẽ ra nhận) · **ADR-040** · **F-024** · **F-027** · `RR-5` ·
**T-112** (lượt lấp, 2026-09-28).

**Fix — 2026-09-28 (T-112, Claude Code, `docs/decisions.md` **ADR-059**):** đủ bốn việc ở trên,
một chỗ khác với lời dặn. (1) `architecture.md` §6.4 thêm **ba** dòng, không phải một — *trả trước
nhận trong ngày* (+) · *trả trước thành doanh thu* (−) · *trả lại trả trước trong ngày* (−), không
điều kiện ngày, giống hai dòng nợ. Một dòng chỉ đỡ được hôm nhận tiền; hôm giao hàng két thiếu đúng
bằng khoản ấy mà không dòng nào gọi tên — chính **Impact** ở trên đã viết *"nợ có hai dòng"*. Chữ
*"một dòng"* của ADR-040 và của bước 1 ở trên là phép đếm của người viết (**F-003**), không phải lời
chủ quán. §8 có chỗ thiếu thứ mười. (2) `04-yeu-cau-du-lieu.md` §1 có **`YC-23`**, cùng thay đổi.
(3) `I-021` thêm ba hạng tử tiền mặt cho trả trước, và lượt đọc lại tìm thêm một lỗ cùng hình:
phép trừ ấy chưa từng có hạng tử cho **nợ cũ thu bằng tiền mặt** — thêm luôn, ghi ở ADR-059 điểm 3.
Ô `I-005` · `I-014` · `I-015` · `I-021` của `03-bao-ve-invariant.md` §1 đọc lại; ô `I-021` còn sót
các hạng tử hoàn chéo từ ADR-046, sửa cùng lượt. (4) Không hỏi chủ quán câu nào. Một câu **suy ra**
có đánh dấu: trả lại một khoản trả trước chưa thành doanh thu **không** trừ doanh thu ngày nào
(`I-014`, ADR-059 điểm 5) — chủ quán nói khác thì mở `U-XXX`. Kiểm tay trên số liệu ở kịch bản mới
của `I-021`: cả hai ngày khớp **0đ**, bỏ một hạng tử thì lệch đúng bằng khoản ấy. Phần **pha 2** —
chỗ cất và câu truy vấn — thuộc `P2-06` · `P2-11`, nay hết bị F-037 chặn; F-037 đóng ở chỗ hụt của
pha 1, không tuyên bố lược đồ đã giữ.

**Status:**
Fixed — 2026-09-28 (T-112)

---

### F-038 — "Thiếu một trường bắt buộc thì đơn không tạo được" là luật đã chốt của pha 0 mà pha 1 không có mệnh đề, không có tầng, không có dòng yêu cầu nào

**Problem:**
`docs/product/0-ba/ban-hang/03-lat-cat.md` §3.2.1 bước 3 chốt: *"Mức tối thiểu của từng kênh ở
§3.2.4 — **thiếu một trường bắt buộc thì đơn không tạo được**"*, và §3.2.4 (*Thông tin liên hệ tối
thiểu — theo kênh, và theo cách trao hàng*) là nhà của mức ấy: `delivery` cần **số điện thoại** và
**địa chỉ giao**; `pickup` và `phone_preorder` cần số điện thoại và **mốc giờ khách cần hàng**; đơn
hotline khách **tới lấy** thì **không** cần địa chỉ, khách chọn **giao** thì cần.

Đó là một câu đúng dạng *phải không xảy ra được*. Đo lại 2026-09-08 (**P1-11**, diễn Scenario 2
bước 1 · 2 · 3):

- **`quality/invariants.md`** — không mệnh đề nào trong `I-001`…`I-021` nói câu ấy. `I-007` nói
  đơn mang đi là **đơn vị thanh toán độc lập**; `I-008` nói **khi nào** không đơn nào được tạo
  (giờ bán · tạm dừng · quán mất kết nối) — không mệnh đề nào nói **một đơn thiếu gì thì không được
  tồn tại**.
- **`docs/product/1-system-design/03-bao-ve-invariant.md`** — không hàng nào, vì không có mã để mà
  có hàng.
- **`docs/product/1-system-design/04-yeu-cau-du-lieu.md`** — không dòng `YC-XX` nào. `YC-11` chạm
  danh tính nhưng đúng **một** ca ngược lại (*ghi nợ là chỗ **duy nhất** phiên bàn hỏi danh tính*),
  không phải mức tối thiểu của một đơn mang đi.
- `grep` cả `docs/product/1-system-design/` và `quality/` cho *"địa chỉ"* và *"số điện thoại"*:
  **rỗng** ở cả hai chuỗi.

**Impact:**
**Ba trong năm kênh là kênh khách tự bấm** (`qr_table` · `delivery` · `pickup`,
`master_plan/shop-facts.md` §2), nên đây là chỗ dữ liệu vào hệ thống **không qua tay người của
quán**. Một đơn giao tận nơi tồn tại mà **thiếu địa chỉ** là một đơn **không giao được**, và nó lộ
ra ở chỗ muộn nhất trong mọi chỗ có thể lộ: sau khi bếp đã làm, sau khi đã đóng gói, lúc người đi
giao đã cầm hàng ra khỏi quán. Đường ra khi đó là **huỷ + hoàn tiền** nếu khách đã trả trước — hai
đường đắt nhất, và hoàn tiền là đường **không có luật cứng** (`shop-facts.md` §6.4).

Chỗ này khác `F-036` ở một điểm quan trọng: `F-036` là **một vế bị bỏ** của một mệnh đề đã có mã,
còn đây là **một luật nghiệp vụ đã chốt chưa bao giờ trở thành mệnh đề**. Nên nó **không** hiện ra
ở bất kỳ ô cổng nào của kế hoạch §9 — ô thứ nhất chấm *mọi `I-0xx` có tầng chưa*, và một luật không
có mã thì không có gì để đếm. Nó chỉ lộ ra khi có người **diễn một đơn thật đi vào hệ thống**.

**Vì sao vòng rà trước không bắt:**
`quality/invariants.md` sinh ở pha 0, mỗi mệnh đề gắn với một lượt BA cụ thể; §3.2.4 chốt ở
**BA-04** cùng lượt viết §3.2, và mệnh đề của lượt ấy là `I-007` (*đơn mang đi là đơn vị thanh toán
độc lập*) — câu về **tiền**, không phải câu về **mức tối thiểu**. Không lượt nào sau đó đọc §3.2.4
với câu hỏi *"chỗ này có mệnh đề chưa"*. Pha 1 thì chỉ nhận **danh sách mã đã có** làm đầu vào
(kế hoạch §4.2), nên một luật không có mã không bao giờ vào tầm mắt của bốn bước bảng ba cột.

**Decision / Fix:**
Lượt P1-11 **ghi, không lấp**: `quality/invariants.md` nằm trong mục *Không được sửa* của prompt
bước này, và **thêm một mệnh đề bất biến là việc của pha 0**, không phải của một bước pha 1
(kế hoạch §3, câu cuối: *pha 1 cũng không mở lại nghiệp vụ*).

Đường ra, và ba việc đi liền nhau:

1. **Một mệnh đề mới ở `quality/invariants.md`** — *một đơn tồn tại mà thiếu một trường bắt buộc
   của kênh và cách trao hàng của nó là trạng thái phải không tồn tại được*. Luật đã có, nguồn đã
   có (§3.2.4), nên đây là việc **ghi lại**, không phải việc hỏi chủ quán.
2. **Một hàng ở bảng ba cột.** Mã mới sinh **sau** khi kế hoạch §6 chia bốn nhóm ⇒ đúng hình
   **F-026**: nhóm nào nhận nó là quyết định của **chủ repo** (nhóm **VÒNG ĐỜI** là chỗ gần nhất —
   nó là câu về *đơn có được tồn tại hay không*). Đừng để nó thành mệnh đề mồ côi thứ tư.
3. **Một dòng `YC-XX`** nếu và chỉ nếu `architecture.md` §8 mọc thêm một chỗ thiếu tương ứng — luật
   một-đối-một của P1-07.

**Không** làm ba việc trên trong lượt phát hiện: mệnh đề mới đi kèm một hàng bảng và có thể một
dòng §8, tức nó chạm ba file của ba bước khác nhau, và lượt diễn scenario thì cấm sửa mục của bước
khác (**F-010** · **F-014**).

**Related task:**
**P1-11** (lượt phát hiện, 2026-09-08) · **BA-04** (lượt chốt §3.2.4) · **F-026** (cùng hình: một
mệnh đề sinh ngoài bốn nhóm) · **F-036** (cùng lượt, khác loại).

**Tình trạng ở pha 2 — 2026-09-27 (`P2-04`, Claude Code):** lát bán hàng lõi dựng xong mà **không**
giữ vế này. Không cột liên hệ nào (số điện thoại · địa chỉ giao · giờ khách cần hàng), không ràng buộc
nào: một đơn `delivery` hôm nay tạo được mà không có địa chỉ. Dòng *chỗ trống có tên* ở
`docs/product/2-db/02-luoc-do-ban-hang.md` §5. Gỡ vẫn theo ba việc ở trên (pha 1), rồi một migration
mới thêm cột + ràng buộc.

**Fix — 2026-09-28 (T-110, Claude Code, `docs/decisions.md` **ADR-058**):** đủ ba việc ở trên,
trong một lượt. (1) Mệnh đề `quality/invariants.md` **`I-022`** — bốn vế *thiếu thì không tồn tại
được* (số điện thoại · địa chỉ khi giao tận nơi · giờ khách cần hàng · cách trao hàng của đơn
hotline), chiều ngược *trường nên có không chặn*, và câu *nói thiếu, không nói sai*; trỏ về
`shop-facts.md` §6.5, không chép bảng. (2) Hàng `I-022` ở **nhóm VÒNG ĐỜI** của
`docs/product/1-system-design/03-bao-ve-invariant.md` §2 — bốn vế **tầng 1**, vế ngược tầng 3, chỗ
tầng 4 (câu *giao hay lấy* của đơn hotline do người bấm) nói thẳng; chọn nhóm là **giao cho
phiên**, chủ repo đổi được bằng một câu. (3) `architecture.md` §8 có dòng chỗ thiếu — nền 16 bảng
chỉ đòi số điện thoại — nên `04-yeu-cau-du-lieu.md` §1 có **`YC-22`**. Ô 1 của cổng pha 1 đo lại:
`comm -3` rỗng, hai mươi hai mã. Phần **pha 2** — chỗ cất và ràng buộc thật — là `work/backlog.md`
**T-111**; F-038 đóng ở chỗ hụt của pha 1, không tuyên bố lược đồ đã giữ.

**Status:**
Fixed — 2026-09-28 (T-110)

---

### F-039 — Cổng đọc khối commit theo TỪNG DÒNG, nên một khối nối dòng bị nó vừa kêu nhầm vừa chấm sót

**Problem:**
Ngày 2026-09-08, cuối lượt **T-069**, Gate 7b (`scripts/check-commit-block.sh`) chặn lượt với lý do
*"khối commit nhặt thứ nằm ngoài việc được giao"* và nêu đích danh một file tên:

```text
- \
```

Không có file nào tên như thế. Khối bị chấm là khối mười file — `CLAUDE.md` §6.1 đòi **liệt kê từng
file**, nên nó phải nối dòng bằng `\` như mọi lệnh shell dài khác:

```bash
git add master_plan/shop-facts.md docs/product/99-unknowns.md work/backlog.md \
        work/backlog_done/backlog_AD.md work/backlog_done/admin-questions.md \
        docs/product/1-system-design/architecture.md
```

Cổng đọc transcript **theo từng dòng** và chỉ nhận dòng nào bắt đầu bằng `git add `. Hai hậu quả,
và cái thứ hai đắt hơn hẳn cái đã làm nó lộ ra:

1. **Kêu nhầm** — dấu `\` cuối dòng đầu thành một token, rồi thành một path ứng viên, rồi thành một
   file "ngoài scope". Lượt đúng bị chặn vì một ký tự cú pháp của shell.
2. **Chấm sót, im lặng** — dòng thứ hai và thứ ba **không** bắt đầu bằng `git add ` nên cổng không
   nhìn thấy chúng lấy một lần. Trong ví dụ trên, cổng chấm đúng **ba** file đầu và bỏ qua **bảy**
   file còn lại. Khối càng dài thì cổng càng mù, mà khối dài chính là khối §6.1 mong muốn.

Vế 2 là hỏng đúng chỗ Gate 7b sinh ra để canh: **F-009** — một commit nhặt file không thuộc task —
đi qua cổng này mà không bị chấm, miễn là file lạ nằm từ dòng thứ hai trở đi.

**Lần thứ hai cổng này bắt nhầm một khối hợp lệ trong cùng một ngày** (**F-035**: hai encoding cho
một đường dẫn). Hai lần khác nguyên nhân nhưng cùng một hình: script đọc **văn bản** bằng một phép
lọc hẹp hơn thứ nó phải hiểu, rồi phát biểu kết luận như thể đã đọc hết.

**Fix:**
Gộp các dòng nối `\` lại **trước** khi tìm `git add ` (trong khối Python đọc transcript), cộng một
phòng hộ ở tầng shell để token `\` không bao giờ thành path. Hai ca hồi quy ở
`scripts/check-commit-block.test.sh`:

- **A7c** — khối nối dòng, mọi file trong scope ⇒ cổng phải **im** (bắt vế 1).
- **A7d** — khối nối dòng, file ở **dòng thứ hai** nằm ngoài scope ⇒ cổng phải **kêu và nêu đích
  danh** file ấy (bắt vế 2 — nửa mà chỉ sửa "hết kêu nhầm" sẽ bỏ sót).

Đo hai chiều: bỏ bản sửa ra ⇒ **A7c FAIL** (mong đợi exit 0, nhận 2) và **A7d** không nêu được tên
file; lắp lại ⇒ 20/20 ca qua.

**Lesson:**
Một cổng đọc văn bản do người viết phải hiểu **cú pháp** của thứ nó đọc, không chỉ hình dạng dòng
đầu. Và khi một cổng bắt nhầm, câu hỏi thứ hai luôn đáng hỏi hơn câu thứ nhất: *nó còn đang bỏ sót
cái gì bằng chính phép lọc ấy?* Ở đây câu trả lời là bảy trong mười file.

**Related task:**
**T-070** (lượt sửa) · **T-069** (lượt bị chặn) · **F-035** (cùng script, cùng ngày, cùng hình) ·
**F-009** (lỗ hổng mà vế 2 mở lại) · **ADR-006** (Gate 7b).

**Status:**
Fixed

---

### F-040 — Ba chỗ vượt ranh giới pha trong `architecture.md`, và chỉ MỘT trong ba có tên trong ngoại lệ

**Problem:**
Ngày 2026-09-16, bước **P1-12** chạy phép đo ranh giới pha lần đầu tiên trên **cả tám** file pha 1
(`docs/product/1-system-design/*.md`, 2385 dòng). Bảy file sạch. `architecture.md` có **ba** chỗ
mang thứ pha 2/3 sở hữu (`docs/decisions.md` **ADR-035**), và **chỉ một** trong ba được khai:

| Mục | Dòng | Nó viết ra cái gì | Có tên trong ngoại lệ chưa |
|---|---|---|---|
| **§12.3** Mặt DB | 564 · 575 · 578 · 580 · 581 | `table_sessions` · `open_key` · `payments` · `UNIQUE` · `CHECK` | ✅ **có** — ⚠️ ngay trong mục: *"cố ý vượt ranh giới §8 đặt ra… chủ repo yêu cầu thẳng một mục DB cho phần nợ"* |
| **§12.2** Mặt BE | 552 · 555–558 | `/api/v1`, rồi **một hợp đồng API bốn dòng**: động từ + đường dẫn + tên trường thân yêu cầu (`paid`, `debtor`, `debt_amount`) + tham số truy vấn (`status=open`, `date=`) | ⛔ **chưa** |
| **§3.1** Phiên bàn | 161–163 | `UNIQUE` trên *generated column*, và **chỉ định** ràng buộc ấy phải gồm trạng thái `billing` chứ không chỉ `open` | ⛔ **chưa** |
| **§4** Quyền | 238 | `staff.role` — một `bảng.cột` trong tiêu đề mục | ⛔ **chưa** |

**Ngoại lệ có tên không phủ ba chỗ kia, và nó không tự nhận là phủ.** Câu ⚠️ của §12.3 khai đúng hai
thứ — *tên bảng, tên cột* — và đúng **một** mục: chính nó. Nó không nói gì về **endpoint**, và
không nói gì về §12.2, §3.1 hay §4. Đọc nó thành *"phần nợ được miễn"* là đúng cái tiền lệ mà
`work/backlog_done/backlog_SD.md` → P1-12 đã báo trước: *ngoại lệ không có tên thì lần sau thành tiền lệ*.

**Cả ba sinh cùng một ngày, và ngày ấy TRƯỚC luật.** `git blame` cả bốn dòng ⇒ **`cf8bd83`,
2026-08-31** (*"T-033: U-012 và U-013 đóng nốt"*). **ADR-035** — cái chốt *lược đồ → pha 2 · hợp
đồng API → pha 3* — ra đời **2026-09-04**, ở bước **P1-01**. Nên đây **không** phải một bước pha 1
vượt rào: đây là `architecture.md` viết trước khi có ranh giới, và lúc P1-01 dựng ranh giới thì chỉ
**§8** được viết lại cho khớp (*"Điều tài liệu này cố ý KHÔNG làm: không đặt tên bảng…"*) — §3.1,
§4, §12.2 không ai quét.

**Vì sao đắt:** §12.2 không phải một trích dẫn, nó là một **hợp đồng API được kê ra** trong tài liệu
mà pha 2 và pha 3 sẽ đọc như đầu vào đã chốt. Đúng ca `F-023` mô tả, chỉ khác chiều.

**Lượt P1-12 cố ý KHÔNG sửa.** Bước này là một **phép đo**; `work/backlog_done/backlog_SD.md` → P1-12 bước 5 viết
thẳng *"chỗ lọt ra trả về bước đã viết nó, không tự sửa hộ ở đây"*, và người viết mục ấy mới biết câu
đúng phải là gì. Ba đường ra — **không chọn hộ**, đây là quyết định của chủ repo:

1. **Khai thêm vào ngoại lệ** — §12.2 và §3.1 tự khai như §12.3 đã làm, và câu ⚠️ của §12.3 mở rộng
   để nói cả *endpoint*. Rẻ nhất, nhưng nó biến ngoại lệ thành một vùng.
2. **Viết lại bằng ngôn ngữ tầng** — kế hoạch §3 đã cho sẵn khuôn: *"trạng thái này phải do **cơ sở
   dữ liệu** giữ"* thay cho `UNIQUE`; *"chỉ **một** chỗ trong hệ thống được ghi nợ"* thay cho bốn
   dòng endpoint. Đắt hơn, và là thứ ADR-035 thật sự đòi.
3. **Mở pha 3 sớm** — nếu hợp đồng API kia thật sự đã chốt thì nhà của nó là `docs/product/3-be/`,
   kèm một dòng chủ sở hữu ở `CLAUDE.md` §2 **trong cùng thay đổi**. Đắt nhất, và mở một pha chỉ để
   chứa bốn dòng là mở sai lý do.

**Chỗ đọc:** `docs/product/1-system-design/07-cong-chat-luong-pha-1.md` §7 **ô 10** — ô này để
trống vì đúng ba chỗ trên.

**Liên quan:**
**F-041** (cổng lẽ ra phải bắt §12.2 thì mù với nó) · **F-023** (một ADR giao lược đồ/API/route cho
tài liệu không sở hữu) · **ADR-035** (ranh giới pha) · **ADR-039** (Gate 1d) · **ADR-048** (đường
ra đã chốt) · `work/backlog_done/backlog_SD.md` → **P1-12** · `work/backlog.md` → **T-079**.

**Decision / Fix:**
Chủ repo chốt **đường 2** ngày **2026-09-20** (**ADR-048**, T-079): cả ba chỗ viết lại bằng **ngôn
ngữ tầng**, không chỗ nào được khai thêm vào ngoại lệ. §3.1 nay nói *ràng buộc phải do database giữ
và phải phủ cả trạng thái đang thu tiền* — vế đắt nhất giữ nguyên từng chữ, vì đó là hành vi chứ
không phải lược đồ. §4 đổi tiêu đề sang *vì sao một chức vụ ghi cố định không đủ*. §12.2 đổi bốn
dòng hợp đồng thành **bốn đường BE phải mở ra**, nói bằng năng lực. **§12.3 không đụng tới** — nó
là ngoại lệ tự khai trong thân mục, và sau lượt này câu khai ấy vừa khít phạm vi nó tuyên bố.
Nguyên văn bốn dòng bị xoá **không mất**: chúng là đầu vào của ca hồi quy 9 trong
`scripts/check-phase-boundary.test.sh` (xem **F-041**), tức chỗ chúng còn sống là chỗ chúng **chặn**
được một lần lọt nữa.

**Verification:**
`grep -nEI '\b(GET|POST|PUT|PATCH|DELETE)[[:space:]]+[A-Za-z/]' docs/product/1-system-design/*.md`
⇒ **rỗng** (trước lượt: 4 dòng) · `grep -nEI '/api/|/v[0-9]+/'` trên cùng tập ⇒ **rỗng** ·
`bảng.cột` trong cả pha 1 ⇒ **rỗng** · từ khoá ràng buộc SQL còn **2**, cả hai trong §12.3 ·
`./scripts/gate.sh` xanh. Biên bản đầy đủ ở
`docs/product/1-system-design/07-cong-chat-luong-pha-1.md` §7 ô **10**, nay đã tick.

**Status:**
Closed — 2026-09-20, T-079 (**ADR-048**). Ô 10 của cổng pha 1 tick ⇒ cổng **10/10**.

---

### F-041 — Cổng ranh giới pha mù với khối API rõ ràng nhất repo, và dòng ignore duy nhất ghi sai mục

**Problem:**
`scripts/check-phase-boundary.sh` (Gate 1d, **ADR-039**) sinh ra để bắt *pha 1 đặt tên thứ pha sau
sở hữu*. Ngày 2026-09-16 bước **P1-12** chạy **nguyên văn** bộ mẫu của nó trên cả tám file pha 1:
khớp **đúng một** dòng — `architecture.md:552` — và dòng ấy nằm sẵn trong
`scripts/check-phase-boundary.ignore`. Tức Gate 1d **im hoàn toàn** trên cả tập.

Bốn dòng ngay dưới dòng 552 là một hợp đồng API kê thẳng ra:

```text
POST   staff/sessions/:id/close      body có { paid, debtor, debt_amount } khi thu thiếu
GET    staff/debts?status=open       danh sách nợ chưa thu — màn Nợ ở POS
POST   staff/debts/:id/collect       thu nợ; ghi vết người đang trực quay
GET    staff/reports/debts?date=     nợ ghi trong ngày · nợ thu trong ngày — cho §6.3, §6.4
```

**Vì sao cổng không thấy:** mẫu của nó là

```bash
PAT_API='\b(GET|POST|PUT|PATCH|DELETE)[[:space:]]+/'
```

— nó đòi dấu `/` **ngay sau** động từ. Bốn dòng trên viết đường dẫn **không** có dấu `/` mở đầu
(`staff/debts`, không phải `/staff/debts`), và trong bốn dòng ấy không dòng nào chứa `/api/`. Một
dấu gạch chéo thiếu ở đầu chuỗi là toàn bộ khoảng cách giữa *bắt được* và *không thấy gì*.

Bộ mẫu bắt được nếu nới thành `\b(GET|POST|PUT|PATCH|DELETE)[[:space:]]+[A-Za-z/]` — lượt đo đã chạy
biến thể ấy và nó trả về đúng bốn dòng, không dòng nào khác trong cả tám file. Nhưng **lượt này
không sửa `scripts/`**: P1-12 là phép đo, và `CLAUDE.md` §3.8 nói luật chỉ được dựng sau khi cùng
một vấn đề đã tốn hai lần.

**Vế thứ hai, rẻ hơn nhưng cùng họ:** dòng ignore duy nhất của file ấy mang lý do

> *"`architecture.md` §12.3 tự khai 'cố ý vượt ranh giới'… (dòng ngay trên đoạn API)"*

Dòng nó thật sự che — 552 — nằm ở **§12.2**, không ở §12.3 (§12.2 bắt đầu ở dòng 541, §12.3 ở 561).
Câu ⚠️ tự khai của §12.3 vì thế đang **đứng tên cho một dòng ngoài mục mình**, và đó chính là cơ chế
biến một ngoại lệ có tên thành một vùng miễn trừ không ai để ý — vế tài liệu của việc này là
**F-040**.

**Cùng hình với hai lần đã ghi trong tuần:** **F-035** (Gate 7b đọc đường dẫn bằng một encoding khác
mọi chỗ khác trong chính nó) · **F-039** (Gate 7b đọc khối commit theo từng dòng nên mù từ dòng thứ
hai). Ba lần, một hình: **một script đọc văn bản bằng phép lọc hẹp hơn thứ nó phải hiểu, rồi phát
biểu kết luận như thể đã đọc hết.** Lần này cái im lặng đứng ngay cạnh thứ nó sinh ra để bắt.

**Đường ra — không chọn hộ:** nới `PAT_API`, cộng **một ca hồi quy** dùng đúng bốn dòng trên làm đầu
vào (không có ca hồi quy thì lần nới sau lại đóng lại), và sửa lý do dòng ignore cho đúng mục. Việc
ấy thuộc `scripts/`, ngoài scope của P1-12.

**Liên quan:**
**F-040** (vế tài liệu) · **F-035** · **F-039** (cùng hình, cùng tuần) · **ADR-039** (Gate 1d) ·
**ADR-048** (đường ra đã chốt) · `work/backlog_done/backlog_SD.md` → **P1-12** · `work/backlog.md` → **T-079**.

**Decision / Fix:**
2026-09-20 (T-079, **ADR-048**) — ba việc, trong cùng một thay đổi:
**(1)** `PAT_API` nới thành `\b(GET|POST|PUT|PATCH|DELETE)[[:space:]]+[A-Za-z/]`, đúng biến thể
lượt đo đã thử.
**(2)** Hai ca hồi quy trong `scripts/check-phase-boundary.test.sh`: **ca 9** lấy **nguyên văn bốn
dòng §12.2 cũ** làm đầu vào và đòi exit 1 — đây cũng là chỗ bốn dòng ấy còn sống sau khi bị xoá
khỏi pha 1; **ca 10** đòi exit 0 trên văn xuôi pha 1 thường, vì không có nó thì lần nới sau sẽ khép
mẫu lại để cho êm và cái mù quay về.
**(3)** Vế thứ hai — dòng ignore ghi sai mục — **không** được sửa lý do mà **bị gỡ hẳn**: §12.2 đã
viết lại nên chuỗi nó che không còn tồn tại, và một dòng ignore hết khớp là một dòng phải gỡ
(`CLAUDE.md` §5). `scripts/check-phase-boundary.ignore` nay rỗng, và đó là trạng thái đúng: §12.3
tự khai trong thân mục, không chuỗi nào của nó khớp bộ mẫu.

**Verification:**
`./scripts/check-phase-boundary.test.sh` ⇒ **10/10 ca xanh**, gồm hai ca mới · Gate 1d chạy trên
`architecture.md` vừa sửa ⇒ exit 0 · bộ mẫu đã nới chạy trên cả tám file pha 1 ⇒ **rỗng**.

**Status:**
Closed — 2026-09-20, T-079 (**ADR-048**).

### F-042 — Mã QR của bàn phải không đoán được và đổi được, mà pha 1 không có mệnh đề nào nói vậy

**Problem:**
Kênh `qr_table` (`master_plan/shop-facts.md` §2) gắn một lượt gọi vào phiên bàn **theo mã QR dán ở
bàn** — khách ẩn danh, mã là thứ duy nhất nói *lượt này của bàn nào*. Rà ngày 2026-09-25 (T-097,
`grep -n` trên `quality/invariants.md` và `docs/product/1-system-design/`): **không** mệnh đề `I-0xx`
nào, **không** hàng bảo vệ nào, **không** dòng `YC` nào đòi mã ấy *không đoán được từ mã của bàn
khác* hay *đổi được khi đã lộ*. Bằng chứng từ dự án cũ, không phải dữ kiện quán này
(`work/proposals/from_old_project/data_base/nghien-cuu.md` §2.1): mã sinh bằng một hàm dựa trên thời
gian, mười một bàn sinh cùng một lượt ⇒ có một mã là suy ra mười mã kia; và không có đường đổi mã, nên
lộ một lần là hỏng vĩnh viễn.

**Impact:**
Mất tiền ở **phiên bàn**: một người đã từng ngồi quán gọi món ghi vào hoá đơn **bàn khác**, và bàn ấy
trả cho thứ mình không gọi — hoặc cãi nhau với quầy lúc tính tiền, đúng lúc đông khách. Lớp người
đang có là **quầy phải duyệt** đơn QR (`docs/product/0-ba/ban-hang/02-kenh-ban.md`), nhưng quầy duyệt
theo *số bàn trên đơn*, không biết ai đang cầm điện thoại. Bước pha 2 phải để trống vì nó: **`P2-10`**
(dữ liệu mồi sinh mã cho bàn) — bẫy của bước ấy trỏ về đây.

**Decision / Fix:**
Chưa quyết. Việc của **phiên nhận finding này ở pha 1**: thêm mệnh đề (hoặc nói rõ vì sao không cần)
và chốt tầng, theo **ADR-050** — pha 2 không tự đặt luật, không tự chọn tầng. Có thể cần hỏi chủ quán
vế *đổi mã* (in lại mã dán bàn là việc tay của quán). Finding này **không** đề xuất cơ chế.

**Related task:**
T-097 · `work/backlog_done/backlog_DB.md` → **P2-10** · `master_plan/DB_master_plan_banh_cuon_ba_thanh.md` §8

**Fix — 2026-09-28 (T-113, Claude Code, `docs/decisions.md` **ADR-060**):** lối thứ nhất — thêm
mệnh đề. (1) `quality/invariants.md` **`I-023`**, bốn vế: bàn của lượt gọi QR do hệ thống tra từ mã,
số bàn từ phía khách không bao giờ được dùng · một mã một bàn, mã đã thay không cấp lại · không đoán
được · đổi được, mã cũ chết ngay, lượt gọi cũ giữ nguyên, lần đổi có vết. *Mã cũ chết ngay* là
**suy ra**, ghi rõ. (2) Hàng `I-023` ở **nhóm TIỀN** của
`docs/product/1-system-design/03-bao-ve-invariant.md` §1 — hai vế tầng 1, ba vế tầng 3, vế *không
đoán được* nói thẳng vì sao chưa có tập; tầng 4 (người cầm mã hiện hành) nói *máy không ngăn được* và
có tên **RR-10** ở `06-so-rui-ro.md`. (3) `architecture.md` §8 thêm một dòng, `04-yeu-cau-du-lieu.md`
§1 thêm **`YC-24`**. (4) Vế *đổi mã* đúng như dòng *Decision* ở trên dự đoán là câu của chủ quán: **ai**
được đổi và **khi nào** đổi mở thành `docs/product/99-unknowns.md` **U-062**. Phần **pha 2** — chỗ
cất và ràng buộc thật — là `work/backlog.md` **T-114**; `P2-10` sinh mã qua cửa sinh mã ấy. F-042
đóng ở chỗ hụt của pha 1, không tuyên bố lược đồ đã giữ.

**Status:**
Fixed — 2026-09-28 (T-113)

### F-043 — Một lần gửi đơn phải thành đúng một đơn, mà pha 1 không có mệnh đề nào nói vậy

**Problem:**
Khách bấm gửi hai lần, hoặc mạng chập chờn khiến máy gửi lại, thì hệ thống phải ghi **một** đơn, không
phải hai. Rà ngày 2026-09-25 (T-097, `grep -n` trên `quality/invariants.md` và
`docs/product/1-system-design/`): **không** mệnh đề `I-0xx`, **không** hàng bảo vệ, **không** dòng
`YC` nào giữ vế này. Các chỗ nói *"hai lần"* trong pha 1 đều nói về **tiền đếm hai lần** (`I-014`,
nợ trả lại) — không chỗ nào nói về **đơn tạo hai lần**. Bằng chứng từ dự án cũ, không phải dữ kiện
quán này (`work/proposals/from_old_project/data_base/nghien-cuu.md` §3.1): cả cửa khách tự bấm lẫn
cửa nhân viên bấm lúc đông đều dính, và cách kiểm-rồi-ghi ở tầng code thua khi hai lần gửi tới gần
như cùng lúc.

**Impact:**
Mất tiền theo hai chiều. Với **ba kênh không gắn bàn**, mỗi đơn là một đơn vị thanh toán riêng
(`quality/invariants.md` `I-007`): đơn trùng thành **hai lần thu**, hoặc hai suất bếp làm mà chỉ một
suất có người lấy. Với **hai kênh gắn bàn**, lượt trùng đổ vào cùng phiên (`I-001`) và khách bị tính
gấp đôi lúc tính tiền. Cả hai đều lộ ra **sau** khi bếp đã làm. Bước pha 2 phải để trống vì nó:
**`P2-04`** (lát bán hàng lõi) — bước 5 của entry ấy ghi một dòng *chỗ trống có tên* trỏ về đây.

**Decision / Fix:**
Chưa quyết. Việc của **phiên nhận finding này ở pha 1**: thêm mệnh đề và chốt tầng (**ADR-050**).
Finding này **không** đề xuất tầng bảo vệ.

**Related task:**
T-097 · `work/backlog_done/backlog_DB.md` → **P2-04** · `master_plan/DB_master_plan_banh_cuon_ba_thanh.md` §8

**Tình trạng ở pha 2 — 2026-09-27 (`P2-04`, Claude Code):** lát bán hàng lõi dựng xong **không có
khoá chống trùng** nào; hai lần gửi giống hệt thành hai đơn và database không chặn. Dòng *chỗ trống
có tên* ở `docs/product/2-db/02-luoc-do-ban-hang.md` §5. Chưa có mệnh đề và tầng thì chưa có hình
dạng để dựng.

**Fix — 2026-09-28 (T-115, Claude Code, `docs/decisions.md` **ADR-061**):** thêm mệnh đề. (1)
`quality/invariants.md` **`I-024`**, năm vế: một lần gửi sinh nhiều nhất một đơn · mọi đơn đọc ra
được lần gửi của nó · lần gửi lại nhận lại đúng đơn đã sinh · cùng dấu khác nội dung bị từ chối ·
**nội dung giống hệt không phải là trùng** (khách gọi thêm đúng món vừa gọi là một lượt gọi thật).
Lần gửi được đồng nhất bằng **dấu lần gửi** do phía gửi đặt một lần, không bằng nội dung; hai vế ghi
rõ là **suy ra**. (2) Hàng `I-024` ở **nhóm TIỀN** của
`docs/product/1-system-design/03-bao-ve-invariant.md` §1 — hai vế tầng 1, ba vế tầng 3, hai vế nói
thẳng vì sao chưa có tập; tầng 4 (hai ý định của người cho cùng một đơn) nói *máy không ngăn được*
và có tên **RR-11** ở `06-so-rui-ro.md`. (3) `architecture.md` §8 thêm một dòng,
`04-yeu-cau-du-lieu.md` §1 thêm **`YC-25`**. (4) Không mở `U-XXX` nào — không vế nào đòi dữ kiện quán
chưa có. Phần **pha 2** — chỗ cất dấu và ràng buộc thật — là `work/backlog.md` **T-116**. F-043 đóng
ở chỗ hụt của pha 1, không tuyên bố lược đồ đã giữ.

**Status:**
Fixed — 2026-09-28 (T-115)

### F-044 — Một tập đối chiếu của hàng `I-004` không bao giờ rỗng được, vì việc trạm không có trạng thái huỷ và không dòng nào bị xoá

**Problem:**
`docs/product/1-system-design/03-bao-ve-invariant.md` §2 hàng `I-004`, vế *đơn huỷ rút nhu cầu, việc
CHƯA XONG* (tầng 3), liệt tập *"Mọi việc trạm còn ở Chưa làm mà đơn của nó đã Huỷ"* và đòi nó
**rỗng**. Nhưng hai thứ đã chốt làm tập ấy không bao giờ rỗng: vòng đời việc trạm chỉ có ba trạng
thái *Chưa làm · Đã làm xong, còn ở bếp · Đã ra bàn* và **không có nhánh huỷ riêng**
(`docs/product/0-ba/ban-hang/05-vong-doi.md` §5.4: *"nó sống chết theo đơn"*), và không bản ghi
nghiệp vụ nào bị xoá (`docs/product/2-db/01-quy-uoc-du-lieu.md` `QD-50`). Huỷ một đơn đã nổ thì mọi
việc chưa làm của nó **vẫn** là việc *Chưa làm* của một đơn *Huỷ* — mãi mãi. Lượt dựng `P2-07`
(2026-09-28, Claude Code) đo được: huỷ một đơn QR hai suất ⇒ tập ấy có **19** phần tử, trong khi bảng
nhu cầu của bàn ấy đúng là **0** (`db/tests/i004_station_jobs_follow_approval.sql`).

**Impact:**
`P2-11` viết câu truy vấn theo đúng lời tập ấy thì câu ấy đỏ **mỗi tối có một đơn huỷ** — một báo đỏ
mỗi ngày dạy người ta bỏ qua báo đỏ, đúng cái bẫy `04-luoc-do-duong-tien.md` §2 tránh cho tiền đầu
két. Viết khác lời thì pha 2 tự viết lại một tập của pha 1 (**ADR-035**, **ADR-050** luật 4).

**Decision / Fix:**
Chưa sửa ở pha 1. **Cách lát `P2-07` đọc tạm**, ghi rõ ở `docs/product/2-db/05-luoc-do-san-xuat.md` §2
· §5: vế tầng 3 nghĩa là *bảng nhu cầu không còn thấy việc của đơn đã huỷ* — mọi phép đọc bảng nhu cầu
lọc đơn *Huỷ*, không có đường ghi nào đánh dấu từng việc *rời bảng*. Đó là **cách đọc của phiên**,
không phải lời pha 1. Việc của pha 1: viết lại tập ấy thành một tập **rỗng được** — ví dụ *"một phép
đọc nhu cầu tính cả việc của đơn đã huỷ"* — hoặc chọn thêm một trạng thái cho việc trạm (khi ấy
`05-vong-doi.md` §5.4 đổi trước, rồi lát `P2-07` nhận một migration mới). Không sửa trong lượt
`P2-07` vì `03-bao-ve-invariant.md` đang mang thay đổi chưa commit của phiên khác.

**Fix 2026-10-09** (Claude, P3-10; chủ repo: *"F-044 → tuỳ theo bạn"*): chọn nhánh thứ nhất — tập thứ
năm của `I-004` ở `03-bao-ve-invariant.md` §2 viết lại thành *mọi phần của một đơn đã Huỷ mà phép đọc
nhu cầu còn đếm*, rỗng được. Không thêm trạng thái huỷ cho việc trạm: §5.4 và một migration phải đổi chỉ để
một tập đối chiếu rỗng, trong khi cửa của `P3-10` đã đọc đúng như thế (bảng nhu cầu lọc đơn Huỷ; test qua cửa
`TestI004_HuyDonRutNhuCauViecChuaXong`). `09-doi-chieu-bat-bien.md` ghi tập ấy là phép đọc, không câu.

**Related task:**
`work/backlog_done/backlog_DB.md` → **P2-07** · `P2-11` (câu truy vấn của tập ấy) · `work/backlog_done/backlog_BE.md` → **P3-10**

**Status:**
Closed (2026-10-09)

### F-045 — Hai phiên chạy `db-check` cùng lúc dùng chung một compose project, nên gỡ database của nhau và báo đỏ giả

**Problem:**
`scripts/db-check.sh` dựng database kiểm dưới tên compose project **cố định** `banhcuon_check`, và gọi
`compose down -v` cả lúc bắt đầu lẫn lúc thoát. Hai phiên song song (hay một phiên và một worktree như
`.claude/worktrees/`) chạy nó cùng lúc thì lần sau gỡ database của lần trước giữa chừng. Đo 2026-09-28
(P2-05 phần *test biết kêu*, Claude Code): lúc `ps` thấy **hai** tiến trình `db-check`, một lần chạy
in `FAIL` cho sáu khối `QD-XX` và mười ba file test (*"câu kiểm không chạy được"*), không đổi một
dòng nào, chạy lại ngay sau đó ⇒ `db-check: PASS — … 22 file test`.
**Lần hai, 2026-09-30** (P2-09, Claude Code): gate đỏ ở `xuôi 20260928140000_nguoi_va_vet` với
`No such container`, rồi mọi khối kiểm *"service "db" is not running"*; `ps` thấy một `db-check.sh`
của phiên khác vừa khởi động 10 giây trước. Từ `P2-09` một lần chạy dài **~36 giây** thay vì ~14 (xuôi ·
lùi · xuôi lại từng bước), nên khoảng hai lần chạy chồng nhau rộng gấp đôi — lý do thêm để sửa sớm.

**Impact:**
Gate 1 đỏ vì một lý do không nằm trong thay đổi. Phiên nhận cổng đỏ hoặc đi sửa thứ không hỏng, hoặc
học rằng *đỏ thì chạy lại* — đúng thói quen làm một cổng mất nghĩa. Ngược lại hiếm hơn nhưng nặng
hơn: một lần chạy có thể đọc lược đồ mà migration của lần kia đã dựng.

**Decision / Fix:**
Sửa ở **T-128**, 2026-10-01 (Codex thi công, Claude viết nghiệm thu, duyệt và đo bằng Docker): mỗi lần
chạy một compose project `banhcuon_check_<PID>_<giây>_<ngẫu nhiên>`, `cleanup` chỉ gỡ project ấy (cả khi
Ctrl-C hay `kill`); lúc đầu lần chạy, project `banhcuon_check_<PID>…` mà `ps -p <PID>` không thấy nữa
được gỡ như rác. Tên cũ không hậu tố và project `banhcuon` không bao giờ bị gỡ. Bản đầu của Codex hỏi
`kill -0`, trả lỗi cả với PID còn sống của user khác — Claude đổi sang `ps -p` lúc duyệt. `QC-07` và hai
trang `docs/guideline/` đổi cùng lượt. Đo: hai lần chạy cách nhau 6 giây, chồng nhau ⇒ cả hai
`db-check: PASS`, xong không còn project kiểm nào; một lần chạy bị `kill -9` để lại project, lần kế in
`NOTE … đã gỡ project rác` rồi PASS, trong khi một `banhcuon_check` của bản cũ đang chạy ở clone chính
được để yên.

**Related task:**
`work/backlog_done/backlog_DB.md` → **P2-05** (lượt phát hiện) · `P2-12` (`QC-07`, chủ của bộ kiểm)

**Status:**
Fixed

### F-046 — Vết cập nhật đang ở chế độ mềm: một lần sửa không khai lý do đi qua mà không để lại vết

**Problem:**
`quality/invariants.md` `I-018` và hàng của nó ở `docs/product/1-system-design/03-bao-ve-invariant.md`
đòi **mọi** lần cập nhật một bản ghi đã có giữ đủ bản trước, bản sau, lý do, người sửa — tầng 1 cho
hình dạng, tầng 2 cho *cùng giao dịch với lần sửa*. Lát `P2-08` (2026-09-28, Claude Code) dựng trigger
`record_revision_capture` chụp vết trong cùng câu lệnh với lần sửa, nhưng ở **chế độ mềm**: giao dịch
không khai `shop.revision_reason` thì lần sửa đi qua mà **không** có vết
(`db/tests/i018_revision_before_after.sql` in *"sửa không khai lý do: 0 vết"*). Chủ repo chọn chế độ
này trong phiên, 2026-09-28, giữa ba đường: mềm + finding · nghiêm ngay · không trigger.

**Impact:**
Vế *không lần sửa nào thiếu vết* hôm nay chỉ do cửa cập nhật của pha 3 (tầng 3) và câu đối chiếu giữ —
thấp hơn tầng pha 1 đã chốt. Một đường ghi quên khai lý do là một lần sửa không ai dựng lại được —
đúng ca *thu thiếu tiền* của `I-018` nếu nó là lần ghi đè một lượt gọi.

**Decision / Fix:**
Chưa bật. Lý do hoãn: chế độ nghiêm từ chối **mọi** lần sửa không khai, nên mọi file `db/tests/*.sql` có
lệnh `UPDATE` và `db/seed/seed.pl` phải khai lý do và người sửa — gồm `i009_…` · `i013_…` đang mang thay
đổi chưa commit của phiên khác lúc `P2-08` chạy. **Gỡ bằng một migration mới**, cùng lượt: (1)
`record_revision_capture` từ chối lần sửa khi `shop.revision_reason` trống; (2) mọi file test và dữ
liệu mồi khai lý do trước mỗi lần sửa; (3) cùng lượt thêm cột người bắt buộc vào `table_session_member`
(*ai mở phiên, ai ghép bàn* — `I-012`), chỗ trống cùng nguyên nhân ở
`docs/product/2-db/06-luoc-do-nguoi-va-vet.md` §5. Làm sau khi hai file kia đã commit, tốt nhất cùng
lượt pha 3 dựng cửa ghi duy nhất.

**Gỡ 2026-10-10 (`T-138`, Claude Code thiết kế; Codex đưa về nền mới, Claude duyệt):** migration bước 20
`20261010120000_vet_che_do_nghiem` làm đủ ba vế trên — sửa đổi nội dung, hay thêm dòng con vào cha đã có,
mà không khai lý do ⇒ `record_revision_reason_declared_check`; mọi file dựng dữ liệu khai lý do;
`table_session_member.person_id`, ghép bàn bắt buộc có người. Một ngoại lệ hẹp cho lượt gọi thêm của khách
QR — phần còn mở ở **F-060**. Thiết kế: `docs/decisions.md` **ADR-092**.

**Related task:**
`work/backlog_done/backlog_DB.md` → **P2-08** · pha 3 · `T-138`

**Status:**
Fixed

### F-047 — Thêm một dòng con vào một bản ghi đã có không để lại vết ai thêm, lúc nào, từ gì sang gì

**Problem:**
Vết cập nhật của `P2-08` (`record_revision`, trigger `record_revision_capture`) chụp lần **sửa** một
dòng đã có (`AFTER UPDATE`). Ba thay đổi nội dung của một bản ghi đã có lại đi bằng lần **thêm** một
dòng con, không phải lần sửa: thêm món vào một đơn đã tạo (sửa đơn, `shop-facts.md` §6.19) · thêm
thành phần vào một suất (`I-011`) · thêm một xấp mệnh giá vào tiền đầu két đã khai (`I-021`). Cả ba
không để lại *ai thêm*, và bản ghi cha không có dòng vết nào mang *bản trước · bản sau*. `P2-11` tìm ra
2026-09-30 (Claude Code) khi dịch ba tập `I-024` tập 3 · `I-011` tập 1 · `I-021` tập 6 thành câu: cả
ba câu (`db/reconcile/i024.sql` · `i011.sql` · `i021.sql`) **kêu ở cả lần thêm hợp lệ**, vì dữ liệu
không phân biệt được lần thêm có người chịu trách nhiệm với lần thêm lén.

**Impact:**
Chạy trên dữ liệu thật, ba câu ấy đỏ mỗi lần quầy sửa đơn thêm món — đỏ vì một lý do đã biết trước là
đúng cái đỏ mà người dùng học cách bỏ qua (`quality/invariants.md` `I-021` mục *Why*). Và `I-018` —
*mỗi lần cập nhật giữ bản trước, bản sau, lý do, người sửa* — hôm nay không giữ được cho lần sửa đơn
thường gặp nhất.

**Decision / Fix:**
Chưa sửa; không phải việc của bước đối chiếu. Hai đường, pha 3 chọn cùng lúc dựng cửa sửa đơn, và
cùng lượt với **F-046**: (a) cửa sửa đơn ghi một lần **sửa** bản ghi cha có khai lý do (một cột đếm
phiên bản nội dung, chẳng hạn) — trigger hiện có chụp nó, và ba câu đọc lần sửa ấy là lời giải thích;
(b) một migration mới chụp cả `INSERT` của các bảng con vào vết. Chọn đường nào thì ba câu ở
`db/reconcile/` đổi cùng lượt, kèm file lỗi mới ở `db/reconcile/proof/`.

**Related task:**
`work/backlog_done/backlog_DB.md` → **P2-11** · pha 3 · `work/backlog.md` → **T-137** (lượt sửa)

**Status:**
Fixed (2026-10-05, T-137) — chủ repo chọn làm ngay ở tầng database, không chờ `P3-11`. Đường (b), vết đặt
trên **bản ghi cha** (`docs/decisions.md` **ADR-081**): migration bước 17 `20261005130000_vet_them_dong_con`,
trigger `AFTER INSERT` trên `order_line` · `menu_item_component` · `opening_float_line` ghi một
`record_revision` của cha khi dòng thêm sau cha trong giao dịch có khai lý do — bản trước không có dòng ấy,
bản sau có, kèm người và lý do. Ba câu `I-024/3` · `I-011/1` · `I-021/7` nay chỉ kêu lần thêm **không** có vết;
thử trên database riêng: đơn thêm món có lý do ⇒ vết *1 → 2 món*, câu im; đơn thêm món không lý do ⇒ câu gọi
tên đúng đơn ấy. Còn lại, có chủ riêng: lần thêm không khai lý do vẫn đi qua (chế độ mềm) — **F-046**;
bảng con chưa phủ — ADR-081 *Không phủ*.

### F-048 — Số tiền mặt đếm được cuối ngày và dấu *ngày đã đối soát xong* không có chỗ cất, và không bước nào nhận

**Problem:**
Đối soát cuối ngày ngưỡng lệch **0đ** (`master_plan/shop-facts.md` §6.10) cần hai thứ mà lược đồ pha 2
không cất: **số tiền mặt đếm được** ở két cuối ngày (vế trái của công thức `I-021`) và **dấu một ngày đã
đối soát xong** (**ADR-037**: ngày còn lượt giấy chưa nhập là ngày *chưa* đối soát xong). Hai lát đã
ghi đúng chỗ trống này — `docs/product/2-db/04-luoc-do-duong-tien.md` §5 và
`docs/product/2-db/06-luoc-do-nguoi-va-vet.md` §5, đều ghi *"chủ repo quyết bước nào nhận"* — nhưng kế
hoạch pha 2 §6 không giao nó cho bước nào, `P2-11` không nhận (ba tập `I-012` tập 2 · `I-014` tập 5 ·
`I-021` tập 1 ghi *chưa có câu* ở `docs/product/2-db/09-doi-chieu-bat-bien.md` §2), và chưa có mã nào,
nên brief không bao giờ in nó. `P2-13` (2026-09-30, Claude Code) chấm ngược hai dòng yêu cầu và cả hai
ra **CHƯA TRẢ LỜI ĐƯỢC** (`db/scenario/yc.sql`, bước 7 của `scripts/db-check.sh`): `YC-03` vế *một chỗ
lệch trong bảng đối soát không quy được về đúng một thao tác* — không có chỗ lệch nào để quy khi số
đếm được không có chỗ đứng; `YC-08` vế *một ngày còn lượt giấy chưa nhập được coi là đã đối soát xong*
— không có dấu *đã đối soát xong* nào để sai.

**Impact:**
Chạm tiền. Đối soát ngưỡng 0đ là cổng chất lượng mạnh nhất của dự án (kế hoạch pha 2 §10), và hôm nay
nó chỉ chạy được ở vế phải: mọi hạng tử của công thức két đọc được, nhưng không có con số nào để so.
Pha 3 dựng cửa *đóng ngày* trên một lược đồ không có chỗ ghi kết quả của lần đóng ấy thì hoặc tự bịa
một chỗ cất, hoặc để phép đối soát sống ngoài hệ thống — đúng hình `F-034` đã tránh cho dữ liệu bán hàng.

**Decision / Fix:**
Chưa sửa — `P2-13` là lượt chấm, không thiết kế bù (`work/backlog_done/backlog_DB.md` → P2-13). Việc của **chủ repo**:
chọn nơi nhận, ví dụ (a) một bước pha 2 mới dựng chỗ cất số đếm két và dấu đối soát xong bằng một
migration mới, rồi `P2-11` thêm ba câu còn thiếu; (b) giao cho pha 3 cùng cửa đóng ngày, với ràng buộc
viết trước khi có endpoint; (c) lane admin mảng tài chính. Chọn xong thì hai dòng `CHƯA TRẢ LỜI ĐƯỢC`
ở `db/scenario/yc.sql` đổi cùng lượt (file ấy tự FAIL khi chỗ cất xuất hiện mà kết cục chưa đổi).

**Related task:**
`work/backlog_done/backlog_DB.md` → **P2-13** (lượt phát hiện) · `P2-06` · `P2-08` (chỗ trống đã ghi) · `P2-11` ·
`work/backlog.md` → **T-133** (lượt sửa)

**Status:**
Fixed (2026-10-05, T-133) — chủ repo chọn hướng (a) ngày 2026-10-01. Migration bước 15
`20261001150000_dem_ket_doi_soat` dựng `cash_count` · `cash_count_line` (số đếm theo mệnh giá, tổng là con
số của ngày) và `reconciled_day` (dấu đối soát xong, khoá ngoại về số đếm và tiền đầu két) — `docs/decisions.md`
**ADR-079**. Ba câu `I-021/1` · `I-012/2` · `I-014/5`, mỗi câu một lỗi cài; `YC-03` · `YC-08` ở
`db/scenario/yc.sql` đổi sang *GỌI TÊN* cùng lượt. Còn lại, có chủ riêng: ngày lệch có đóng được không —
`U-073`; ngày két của khoản chi — `U-072`; tin nhắn báo có (`I-015` tập 5) và con số đã đối soát (`I-014`
tập 6) — `docs/product/2-db/09-doi-chieu-bat-bien.md` §2.

### F-049 — Gate 1d mù với thẻ component có thuộc tính, thẻ đóng, tên component và đường dẫn route viết trong backtick

**Problem:**
Ngày 2026-09-30 bước **P2-14** (Claude Code) rà ranh giới pha trên cả mười một file
`docs/product/2-db/*.md`. Để biết bộ lọc có đọc được gì không (**F-017**), lượt rà cài sáu dòng vi
phạm mẫu vào một **bản sao** của vùng pha 2 rồi chạy cả mẫu **nguyên văn** của
`scripts/check-phase-boundary.sh` lẫn mẫu rộng hơn của lượt rà. Mẫu giao diện của cổng (`PAT_FE`) là

```bash
PAT_FE='\.(jsx|tsx|vue)\b|<[A-Z][A-Za-z]+[[:space:]]*/?>|path=["'"'"'][^"'"'"']*/'
```

— nhánh thẻ của nó chỉ nhận một thẻ **không có thuộc tính**. Đo từng dòng, cùng ngày:

```text
KHÔNG BẮT: <DebtTable rows={rows} />
BẮT     : <DebtTable />
BẮT     : <DebtTable>
KHÔNG BẮT: </DebtTable>
KHÔNG BẮT: <OrderCard order={o}>
KHÔNG BẮT: dùng `OrderCard` cho từng dòng
KHÔNG BẮT: màn nợ ở `/staff/debts`
BẮT     : file `DebtList.tsx`
```

Hai ca hồi quy hiện có của cổng (`scripts/check-phase-boundary.test.sh`) đều dùng đúng hình thẻ tự
đóng không thuộc tính (`<OrderCard />` · `<DebtList />`), nên chúng xanh mà không chạm tới bốn hình
còn lại. Một component viết ra trong tài liệu gần như luôn mang thuộc tính; hình cổng bắt được là
hình **ít gặp nhất**.

**Impact:**
Cùng hình với **F-041** (mẫu endpoint đòi dấu `/` ngay sau động từ): một script đọc văn bản bằng phép
lọc hẹp hơn thứ nó phải hiểu, rồi in *"không câu nào đặt tên thứ pha sau sở hữu"*. Hôm nay **không có
gì lọt**: lượt rà `P2-14` chạy mẫu rộng trên cả mười một file pha 2 và tám file pha 1 không trả về
dòng vi phạm nào (`work/backlog_done/backlog_DB.md` → P2-14 *Bàn giao*). Cái mất là lớp bảo vệ **từ nay về sau**:
ô 9 của cổng pha 2 dựa vào *`P2-14` cộng Gate 1d*, `P2-14` chỉ chạy một lần, và pha 3 · pha 4 sẽ sửa
file pha 2 (mỗi chỗ cất mới là một migration và một dòng ở file lát) đúng lúc tên component và route
bắt đầu tồn tại để mà viết nhầm vào.

**Decision / Fix:**
Chưa sửa — `P2-14` là phép đo, không sửa `scripts/` (entry của nó: *đừng sửa chỗ sai ngay trong lượt
rà*). Đường ra, theo đúng khuôn đã dùng cho **F-041**: nới nhánh thẻ của `PAT_FE` cho nhận thuộc tính
và thẻ đóng, thêm **ca hồi quy** lấy các dòng `KHÔNG BẮT` ở trên làm đầu vào và đòi exit 1, kèm một ca
đòi exit 0 trên văn xuôi pha 2 thường (không có ca ấy thì lần nới sau khép mẫu lại cho êm). Hai hình
*tên trong backtick* (`PascalCase` · đường dẫn mở đầu bằng `/`) dễ kêu oan hơn — nới hay để cho mắt
người là lựa chọn của người sửa; lượt đo thấy hôm nay mẫu `PascalCase` kêu đúng một dòng ở vùng pha
2, và dòng ấy là tên một tham số kết nối của database, không phải component.

**Related task:**
`work/backlog_done/backlog_DB.md` → **P2-14** (lượt phát hiện) · **F-041** · **F-017** · **ADR-039** (Gate 1d) ·
`P2-02` (vùng pha 2 của cổng)

**Status:**
Fixed (2026-10-01, T-131) — `PAT_FE` bắt thẻ có thuộc tính và thẻ đóng; ca hồi quy cho từng dòng `KHÔNG BẮT` dạng thẻ và một ca văn xuôi đòi exit 0. Hai hình *tên trong backtick* (`PascalCase`, đường dẫn `/…`) cố ý để mắt người, lý do ở header script — `P2A-09` và lượt rà sau vẫn chạy mẫu rộng của `P2-14` cho hai hình ấy.

### F-050 — Pha 1 đòi vết của mỗi lần *quán đang mù* và giao dòng yêu cầu cho "P1-07 hoặc pha 2"; không bước nào viết dòng ấy, nên pha 2 không chấm nó

**Problem:**
`docs/product/1-system-design/05-realtime-va-du-phong.md` §3 luật 4 viết: *mỗi lần hệ thống tự chuyển
sang "quán đang mù" phải đọc lại được sau nhiều ngày — bắt đầu lúc nào, kết thúc lúc nào*, và tự gọi
câu ấy là một **yêu cầu hình dạng dữ liệu**. Bước viết nó cố ý không thêm dòng vào file yêu cầu; §4
của nó ghi chỗ trống có tên và giao cho *"**P1-07** (thêm một cặp dòng), hoặc **pha 2** khi nó đọc §3
luật 4 ở đây"*, và bảng *bước sau đọc gì* có một hàng **Pha 2** nhắc lại đúng câu ấy.

Bước **P2-14** (2026-09-30, Claude Code) rà pointer pha 1 → pha 2 và thấy lời giao ấy **không rơi vào
dòng nào**:

- `docs/product/1-system-design/04-yeu-cau-du-lieu.md` không có dòng `YC` nào cho khoảng *quán đang
  mù*, cũng không cho khoảng *tạm dừng nhận đơn* (`grep -nE 'đang mù|tạm dừng|dừng nhận'` trên file ấy
  ⇒ rỗng; cùng lệnh với `mất kết nối` ⇒ một dòng, ở §8, nói về sổ giấy).
- Vì thế lượt chấm ngược của `P2-13` — đọc danh sách mã `YC` từ chính file ấy — **không có gì để
  chấm**, và ô 4 của cổng pha 2 tick mà không chạm tới yêu cầu này.
- Pha 2 nhắc tới nó đúng ở một chỗ: `docs/product/2-db/09-doi-chieu-bat-bien.md` §2, hai hàng `I-008`
  tập 2 · tập 3 ghi *chưa có câu* vì lược đồ **không cất** hai khoảng ấy, cột *ai nợ* ghi **pha 3**.
  Đó là lý do một tập đối chiếu chưa có câu truy vấn, không phải câu trả lời cho lời giao của pha 1:
  không file lát nào ghi hai khoảng ấy ở mục *chỗ trống có tên*, và chữ *pha 3* là phiên viết chọn.

**Impact:**
Không chạm phép cộng tiền, nhưng chạm đúng thứ pha 1 viết luật ấy để giữ: *một lần web ngừng nhận đơn
mười lăm phút mà không để lại gì là một khoản doanh thu không ai từng biết là đã mất*. Ba tập đối
chiếu của `I-008` (tập 2 · 3 · 5) không viết được thành câu cho tới khi hai khoảng ấy có chỗ cất. Và
pha 3 mở ra sẽ đọc hai mươi bốn mã `YC` như danh sách **đủ** của thứ dữ liệu phải giữ — yêu cầu này
không có mã, nên không phép chấm nào nhắc nó lần nữa. Cùng họ với **F-038** · **F-042** · **F-043**:
một luật đã chốt mà không có dòng để bước sau chấm.

**Decision / Fix:**
2026-10-01 (**T-132**, Claude Code): chủ repo chọn hướng **(a)**. Pha 1: một dòng mới ở `architecture.md` §8
và dòng **`YC-34`** ở `04-yeu-cau-du-lieu.md` §1, phủ cả khoảng *quán đang mù* lẫn khoảng *tạm dừng nhận
đơn*; hàng chỗ trống ở `05-realtime-va-du-phong.md` §4 hết trống. Pha 2: migration bước 14
`20261001140000_khoang_chan_tao_don` dựng hai bảng (**ADR-078**) — mỗi loại khoảng không chồng nhau, kết
thúc khi và chỉ khi có người kết thúc, chỉ khép được; câu `I-008/2` · `I-008/3` có lỗi cài kêu đúng mã;
`db/scenario/yc.sql` chấm `YC-34` đọc + sai. **Tập 5 của `I-008` chưa thành câu**: nó còn cần lý do huỷ
đọc được bằng máy, thứ ngoài finding này (`docs/product/2-db/09-doi-chieu-bat-bien.md` §2). Bằng chứng:
`db-check: PASS — 14 bước … 33 file test … 99 câu … 99 lỗi cài … 32 mã YC`.

Lịch sử, giữ nguyên: lúc ghi, chưa sửa — `P2-14` là lượt rà, không thêm yêu cầu hay lược đồ. Việc của **chủ repo**, hai lựa chọn
khác nhau về nơi nhận: (a) thêm cặp dòng yêu cầu ở pha 1 (`architecture.md` §8 và
`04-yeu-cau-du-lieu.md` §1, đúng luật một-đối-một của P1-07) rồi một migration pha 2 dựng chỗ cất hai
khoảng, kèm câu đối chiếu cho ba tập `I-008`; (b) vẫn thêm cặp dòng yêu cầu, nhưng giao chỗ cất cho
pha 3 cùng cửa tạo lượt gọi — khi ấy hàng **Pha 2** ở `05-realtime-va-du-phong.md` §5 đổi người nhận
cho khớp. Cả hai đường đều cần dòng yêu cầu có mã; khác nhau ở pha nào dựng.

**Related task:**
`work/backlog_done/backlog_DB.md` → **P2-14** (lượt phát hiện) · `P1-08` (bước viết luật) · `P1-07` · `P2-11`
(hai hàng `I-008` ở §2 của file đối chiếu) · `P2-13` (lượt chấm `YC`)

**Status:**
Fixed

### F-051 — `db-check` đỏ theo GIỜ TRONG NGÀY: đơn mà test `I-024` để lại sau COMMIT lấy lúc tạo từ đồng hồ, và câu `I-008/1` bắt nó mỗi khi bộ kiểm chạy ngoài giờ bán

**Problem:**
Ngày 2026-09-30 lúc 20:52 (giờ quán), lượt `P2-14` — chỉ sửa file `.md` — chạy `./scripts/gate.sh` và
Gate 1 đỏ: *FAIL I-008/1 — 1 dòng · đơn có thời điểm tạo nằm ngoài giờ bán*, kèm 85 dòng *kêu* thừa
đúng mã ấy ở phần chứng minh. Dòng bị bắt: một đơn `pickup` tạo lúc 20:53:11.

Cơ chế, đọc từ code: `db/tests/i024_one_submission_one_order.sql` diễn kịch bản *hai lần gửi cùng lúc*
bằng hai kết nối thật, và kết nối đầu **COMMIT** — đầu file ấy nói thẳng đơn này *còn lại sau ROLLBACK
của file*. Đơn không khai lúc tạo nên lấy mặc định là đồng hồ database. Từ `P2-11`, bước 6 của
`scripts/db-check.sh` chạy bộ đối chiếu trên **chính database ấy**, và câu `I-008/1` đọc mọi đơn có
giờ tạo ngoài giờ bán của `master_plan/shop-facts.md` §1. Bộ kiểm chạy trong giờ bán ⇒ xanh; chạy
ngoài giờ bán ⇒ đỏ, với cùng một cây mã.

Chứng minh không phải do lượt đang chạy, cùng ngày: cất tạm mọi thay đổi (`git stash`), chạy
`./scripts/db-check.sh` trên `HEAD` (`5e5c931`) lúc 20:55 ⇒ **exit 1**, 87 dòng `FAIL`, cùng dòng
`I-008/1`. Không phiên nào khác đang chạy bộ kiểm lúc ấy (không phải **F-045**).

**Impact:**
Cổng duy nhất chứng minh lược đồ đúng trả lời theo đồng hồ treo tường. Ai làm việc sau 11:00 — tức
gần như mọi phiên — nhận một cổng đỏ không liên quan tới thay đổi của mình, và có hai cách phản ứng
đều hỏng: bỏ qua dòng đỏ (rồi bỏ qua luôn dòng đỏ thật kế tiếp), hoặc *sửa* câu `I-008/1` cho im —
tức nới đúng phép đối chiếu của một mệnh đề. Lượt `P2-13` ghi `EXIT=0` cho lần chạy của nó và commit
lúc 20:32; lượt này không dựng lại được điều kiện của lần chạy ấy, chỉ đo được rằng `HEAD` đỏ lúc 20:55.

**Decision / Fix:**
2026-09-30 (**T-121**, Claude Code): đơn để lại của kịch bản song song nay khai lúc tạo **tường minh**
— 08:00 hôm ấy theo múi giờ kết nối (`QD-32`), một giờ nằm trong giờ bán, đúng cách
`db/reconcile/proof/baseline.sql` đặt mốc cho ngày bán mẫu. Chỉ sửa **dữ kiện của test**: không phép
chấm `I-024` nào đổi, câu `I-008/1`, migration và `scripts/db-check.sh` không đụng tới. Giờ bán ở
owner đổi mà 08:00 rơi ra ngoài thì `I-008/1` kêu đúng dòng này — cái sai lộ ra, không bị giấu.
Đường đã cân mà không chọn: cho bộ kiểm xoá đơn để lại trước bước 6 (giấu một dòng đã COMMIT thay vì
làm nó hợp lệ), và nới câu `I-008/1` (nới phép đối chiếu của pha 1).

Còn lại, chưa làm: bộ kiểm **không** có phép thử nào chạy nó ở một giờ giả ngoài giờ bán, nên một
fixture mới lấy giờ từ đồng hồ sẽ lặp lại đúng chuyện này và chỉ lộ ra vào buổi chiều. Chưa dựng —
`CLAUDE.md` §3.8: mới tốn một lần.

**Verification:**
`./scripts/db-check.sh` lúc **20:59** giờ quán, 2026-09-30, sau khi sửa ⇒ **exit 0**, 0 dòng `FAIL`:
`PASS db/tests/i024_one_submission_one_order.sql` (đủ các dòng *bị từ chối* và *song song: dấu mang 1
đơn* như trước) · `reconcile: PASS — 63 câu I-0xx · 22 câu QD, mọi tập rỗng` · `PASS ngày bán mẫu đúng
— 85 câu chạy, mọi tập rỗng` · `PASS kêu i024_1` · `i024_2` · `i024_3`. Cùng lệnh trên `HEAD` lúc 20:55
⇒ exit 1 (ở trên).

**Related task:**
`work/backlog.md` → **T-121** (sửa) · `work/backlog_done/backlog_DB.md` → **P2-14** (lượt phát hiện) · `P2-11` (bước
đưa bộ đối chiếu vào cùng database với các test) · `T-116` (test `I-024`) · **F-045** (họ *cổng đỏ giả*)

**Status:**
Fixed

### F-052 — Mệnh đề admin có mã trước khi có câu đối chiếu: phép so mã của bộ đối chiếu đỏ, và `db-check` sẽ đỏ ngay ở lát admin đầu tiên

**Problem:**
`scripts/reconcile.sh` mở đầu bằng `comm -3` giữa mã `### I-0xx` ở `quality/invariants.md` và mã có
câu trong `db/reconcile/` — *một mệnh đề mới chưa có câu ⇒ FAIL* (header của script, **F-018** ·
**F-026**). Bước `P2A-01` (2026-09-30, Claude Code) viết năm mệnh đề admin `I-025`…`I-029` đúng như
kế hoạch `master_plan/AD_DB_master_plan_banh_cuon_ba_thanh.md` §5 đòi, và cùng kế hoạch ấy giao câu
đối chiếu của chúng cho bước **`P2A-07`** — sau cả bốn lát. Đo ngay sau khi viết:

```text
$ ./scripts/reconcile.sh --codes
FAIL mã I-0xx — lệch giữa quality/invariants.md (cột trái) và db/reconcile/ (cột phải):
     I-025
     I-026
     I-027
     I-028
     I-029
```

Gate của `P2A-01` vẫn xanh vì lượt ấy chỉ đổi tài liệu ngoài `db/` và `docs/product/2-db/`, nên
`scripts/verify.sh` không gọi `db-check`. Lát đầu tiên chạm `db/` thì gọi, và đỏ vì lý do không
thuộc về nó.

**Impact:**
`P2A-02` → `P2A-05` không ký được *`db-check` xanh* — đầu ra kiểm chứng của chính chúng — cho tới
khi `P2A-07` xong, mà `P2A-07` lại đứng sau chúng. Một cổng đỏ vì lý do đã biết trước là cổng người
ta học cách bỏ qua. Lúc kế hoạch bán hàng chạy, thứ tự này không lộ: bộ đối chiếu (`P2-11`) ra đời
sau mọi mệnh đề.

**Decision / Fix:**
Chưa sửa — `P2A-01` không chạm `scripts/` hay `db/`. Việc của **chủ repo**, chọn trước khi nhận
`P2A-02`; hai đường: (a) mỗi lát viết luôn câu đối chiếu cho mệnh đề của nó trong chính lượt của nó
(file `db/reconcile/i0xx.sql` và lỗi cài ở `db/reconcile/proof/`), `P2A-07` còn lại việc rà `comm -3`
và các tập ngang lát — sửa hàng `P2A-02`…`P2A-07` của kế hoạch §5; (b) `scripts/reconcile.sh` nhận
một danh sách *mệnh đề chưa có lát* có lý do và ai nợ, in `NOTE` thay vì `FAIL` cho đúng các mã ấy,
và danh sách ngắn dần theo từng lát. Đường (a) không thêm ngoại lệ nào vào cổng. Hai lát còn chờ lời
(`I-027` · `I-029`) cần đường (b) hoặc một cách tương đương dù chọn gì.

**Đã sửa 2026-09-30 (`T-123`; thi công: Codex, thiết kế và duyệt: Claude Code) — đường (b),
`docs/decisions.md` ADR-070.** Lời giao của chủ repo cùng ngày là *"đọc kĩ finding trên, yêu cầu
codex làm và bạn kiểm tra"*: nó giao việc chữa, không nêu đường nào. Phiên chọn phần mà cả hai đường
đều cần (câu cuối đoạn trên): phép so mã đọc một danh sách *mệnh đề chưa có lát* ở
`docs/product/2-db/09-doi-chieu-bat-bien.md` §2.1 — mỗi dòng một mã, có lý do và người nợ — in `NOTE`
cho đúng các mã ấy; mã khác thiếu câu vẫn `FAIL`, và dòng đã có câu hoặc không còn ở
`quality/invariants.md` cũng `FAIL` cho tới khi gỡ. Đo sau khi sửa: `./scripts/reconcile.sh --codes`
⇒ exit 0, năm dòng `NOTE`, *24 mã có câu + 5 mã chưa có lát = 29 mã*; bỏ dòng `I-027` khỏi một bản
sao của §2.1 ⇒ `FAIL` gọi `I-027`; `./scripts/db-check.sh` ⇒ `PASS`. **Chưa quyết, vẫn của chủ
repo:** câu của từng mệnh đề viết ở lát của nó (đường (a)) hay dồn về `P2A-07` như kế hoạch §5 đang
ghi — cột *ai nợ* hôm nay ghi `P2A-07`.

**Related task:**
`work/backlog_done/backlog_AD_DB.md` → **P2A-01** (lượt phát hiện) · `P2A-02` · `P2A-07` · `P2-11` · **T-123**
(lượt sửa)

**Status:**
Fixed (2026-09-30, T-123)

### F-053 — Bước khoá chặn của `db-check` giả định bước migration trên cùng luôn có dữ liệu mồi; lát admin đầu tiên làm nó đỏ oan

**Problem:**
Bước 5 của `scripts/db-check.sh` (dựng ở `P2-09`) lùi **đúng một** bước trên database đã nạp dữ liệu
mồi và đòi lệnh ấy bị khoá chặn từ chối. Nó đúng chừng nào bước migration trên cùng còn giữ dữ liệu
mồi — đúng với tám bước của mảng bán hàng. Lát sổ nguyên liệu (`P2A-02`) là bước thứ chín, hai bảng
của nó **rỗng** sau dữ liệu mồi (dữ liệu mồi admin là bước `P2A-06`), nên lệnh lùi sẽ **thành công**
— đúng luật 2 của `docs/product/2-db/07-thu-tu-migration.md` — và bước 5 báo *"lùi một bước … mà
KHÔNG bị từ chối"*. Claude Code tìm ra 2026-09-30 khi **đọc** script lúc thiết kế lát, trước khi
migration tồn tại; vì vậy không có output đỏ nào để dán — bằng chứng là chính đoạn script cũ
(`git show fb3fff3:scripts/db-check.sh`, khối *5. khoá chặn*).

**Impact:**
Mọi lát admin đều đỏ vì một lý do không thuộc về nó, và hai lát sau (tạm ứng và thưởng, khoản chi)
**không bao giờ** có dữ liệu mồi để hết đỏ. Đây là chỗ hở thứ hai cùng họ với **F-052**: lượt chữa
F-052 (`T-123`) ghi vào `work/backlog.md` rằng *`db-check` không còn đỏ* ở lát admin, nhưng chỉ đo
nguyên nhân nó biết (phép so mã), không dựng thử một bước migration rỗng để xem còn nguyên nhân nào.
Bài học: câu *"cổng sẽ không đỏ ở bước sau"* chỉ đáng tin khi đã chạy cổng trên một bản giả của bước
sau, không phải khi đã chữa xong nguyên nhân đang nhìn thấy.

**Decision / Fix:**
**Đã sửa 2026-09-30 (`P2A-02`; thiết kế và duyệt: Claude Code, thi công: Codex),
`docs/decisions.md` ADR-071 điểm 6.** Bước 5 lùi từng bước từ trên xuống: bước còn rỗng thì lùi được
và được gọi tên bằng một dòng `NOTE`; bước đầu tiên có dữ liệu phải từ chối, lược đồ không đổi; không
bước nào từ chối ⇒ đỏ; rồi gỡ dấu *dirty*, xuôi lại tới đỉnh, lược đồ phải giống hệt trước bước 5.
Đo ở clone chính sau khi sửa:

```text
NOTE khoá chặn — 20260930100000_so_nguyen_lieu còn rỗng, lùi được (luật 2)
     đường lùi từ chối: person đang giữ 5 giá trị đã ghi — gỡ nó là xoá dữ liệu
     sau lệnh hỏng: 20260928130000 (dirty)
PASS khoá chặn — bước đầu có dữ liệu từ chối, lược đồ không đổi; đã lùi qua 1 bước rỗng và xuôi lại, lược đồ giống hệt trước bước 5
PASS force 20260928140000 — dấu dirty gỡ; đã xuôi lại 1 bước rỗng, phiên bản: 20260930100000
```

**Related task:**
`work/backlog_done/backlog_AD_DB.md` → **P2A-02** (lượt phát hiện và sửa) · `P2A-04` · `P2A-05` · `work/backlog_done/backlog_DB.md`
→ **P2-09** · **T-123**

**Status:**
Fixed (2026-09-30, P2A-02)

### F-054 — Phép từ chối `qd21_so_am` đòi mọi bảng có cột tiền có một dòng ở ngày bán mẫu; hai bảng tiền đầu tiên của mảng admin làm nó đỏ

**Problem:**
`db/reconcile/proof/qd21_so_am.sql` (dựng ở `P2-11`) thử gán `-1` vào **mọi** cột `_vnd` của schema, ở một
dòng thật của ngày bán mẫu `db/reconcile/proof/baseline.sql`, và coi một bảng **không có dòng nào** là lỗi.
Đúng với tám bước của mảng bán hàng; hai bảng `staff_advance` · `holiday_bonus` của lát `P2A-04` là hai
bảng tiền đầu tiên của mảng admin và rỗng ở ngày mẫu. Claude Code thấy 2026-10-01 khi tự chạy
`./scripts/db-check.sh` sau khi Codex thi công (Codex không gọi được Docker): lát đúng, test `I-028` xanh,
mà bộ kiểm đỏ ở dòng

```text
FAIL từ chối qd21_so_am — không in dòng NOTICE nào
```

**Impact:**
Mọi lát admin có cột tiền (`P2A-04`, rồi `P2A-05` khoản chi) đỏ vì một lý do không thuộc về nó. Là chỗ hở
**thứ ba** cùng họ **F-052** · **F-053**: bộ kiểm của mảng bán hàng ngầm giả định mọi bảng đã có dữ liệu.
Lượt chữa F-053 chỉ sửa bước khoá chặn, không soát các bước khác cho cùng giả định.

**Decision / Fix:**
**Đã sửa 2026-10-01 (`P2A-04`, Claude Code).** Không nới phép chứng minh (bỏ qua bảng rỗng là để một cột
tiền không bị thử mà không ai biết). Thay vào đó ngày bán mẫu có **một khoản tạm ứng và một khoản thưởng**,
người ghi khai thẳng trên dòng để không đổi người thao tác của ngày mẫu — lần thử đầu đặt người thao tác
bằng `set_config` và làm năm file lỗi cài kêu thừa câu `I-012/3`. Hai dòng ấy không nối vào két hay doanh
thu (`I-028`, task `T-125`), nên 85 câu đối chiếu trên ngày mẫu vẫn rỗng. Đo ở clone chính sau khi sửa:

```text
PASS ngày bán mẫu đúng (db/reconcile/proof/baseline.sql) — 85 câu chạy, mọi tập rỗng
PASS từ chối qd21_so_am — QD-21 nội dung: 25 cột tiền, cột nào nhận -1 cũng bị một ràng buộc nhắc chính nó (hay cột tự tính dựng từ nó) từ chối
```

Lát sau có cột tiền mới phải thêm một dòng của bảng ấy vào ngày mẫu trong cùng thay đổi — đã ghi thành một
dòng bẫy ở entry `P2A-05` của `work/backlog_done/backlog_AD_DB.md`.

**Related task:**
`work/backlog_done/backlog_AD_DB.md` → **P2A-04** (lượt phát hiện và sửa) · `P2A-05` · `work/backlog_done/backlog_DB.md` → **P2-11**

**Status:**
Fixed (2026-10-01, P2A-04)

### F-055 — T-125 chèn một tập vào GIỮA ô `I-021` của pha 1, nên câu `I-021/2` · `I-021/6` của bộ đối chiếu mang số của tập khác

**Problem:**
Số `n` của một câu `I-0xx/n` là **thứ tự của tập** trong ô *Phép đối chiếu* của hàng ấy ở
`docs/product/1-system-design/03-bao-ve-invariant.md`, đếm từ trái (`docs/product/2-db/09-doi-chieu-bat-bien.md`
§1). T-125 (2026-10-01, commit `a306d29`) thêm tập *mọi khoản tạm ứng, thưởng hay chi nguồn két không trừ vào
đúng một ngày bán* vào **vị trí thứ hai** của ô `I-021`, nên ô ấy có bảy tập. File 09 §1 vẫn đếm sáu:
`2 → I-021/2` (nay là tập *số lượng con số tiền đầu két khác một*, thứ ba) và `6 → I-021/6` (nay là tập *sửa
tiền đầu két không đọc ra ai*, thứ bảy); bốn hàng §2 của `I-021` cũng lệch một số. Claude Code thấy
2026-10-01 lúc nhận `P2A-07`, khi đọc tập *rời két* của `I-028` trỏ sang ô ấy.

**Impact:**
Câu vẫn chạy đúng tập của nó — chỉ cái **tên** sai, nên một người đọc `FAIL I-021/2` rồi mở ô pha 1 đếm tới
tập thứ hai sẽ đọc nhầm sang tập chưa có câu. Không gate nào bắt: `reconcile.sh --codes` chỉ so **mã mệnh đề**
`I-0xx`, không so số tập; Gate 1c không đọc ô của bảng. Một bước pha 1 sau này chèn tập vào giữa một ô khác sẽ
lặp lại đúng hình này.

**Decision / Fix:**
Chữa trong `P2A-07`: đánh số lại câu `I-021` theo bảy tập (`I-021/3` · `I-021/7`), cùng file lỗi cài và mọi
con trỏ ngoài `work/`. Chưa thêm phép kiểm máy — mới tốn một lần (`CLAUDE.md` §3.8); lần thứ hai thì đếm tập
của ô pha 1 trong `reconcile.sh --codes`. Cho tới lúc ấy, bước nào **sửa** ô *Phép đối chiếu* của một mệnh
đề đã có câu thì đọc lại hàng của mệnh đề ấy ở file 09 §1 trong cùng thay đổi.

**Related task:**
`work/backlog_done/backlog_AD_DB.md` → **P2A-07** (lượt phát hiện và chữa) · `work/backlog_archive.md` → T-125

**Status:**
Fixed (2026-10-01, P2A-07) — câu, file lỗi cài và con trỏ ngoài `work/` dùng `I-021/3` · `I-021/7`;
file 09 §1 · §2 đếm bảy tập. Phép kiểm máy vẫn chưa thêm (mới tốn một lần).

### F-056 — Số đếm của một ngày đã đóng dấu đối soát vẫn đổi được, không vết

**Problem:**
Lượt review độc lập T-133 (Claude Code, 2026-10-05) dựng một database từ mười lăm bước migration, khai
tiền đầu két, số đếm 500.000đ (một xấp 100.000đ) và dấu `reconciled_day` cho ngày 2026-10-04, rồi dưới vai
`shop_app` thêm một xấp 50.000đ × 4 vào `cash_count_line` của ngày ấy:
`ĐI QUA: số đếm ngày đã đối soát đổi thành 700000` · `vết ghi lại: 0`. Trigger vết chỉ bắt `UPDATE`; một
dòng con **thêm** vào bản ghi đã có không để vết — cùng họ **F-047**, nay trên một ngày đã ký.

**Impact:**
`master_plan/shop-facts.md` §6 mục 4: *doanh thu của một ngày đã đối soát xong không bao giờ đổi về sau …
con số đã ký hôm qua đọc lại lúc nào cũng bằng chính nó*. Số đếm là vế trái của phép trừ két (`I-021`); đổi
nó sau khi ký làm chỗ lệch đã đóng biến mất hay hiện ra mà không ai truy được. `opening_float_line` của ngày
đã ký có cùng hình (chưa thử riêng, cùng thiết kế). Tập `I-014` *ngày đã qua mà con số dựng lại khác con số
đã đối soát* không bắt được, vì chẳng có con số đã ký nào được chụp.

**Decision / Fix:**
Task **T-134**. Hướng Claude chọn (cách đọc của phiên, chủ repo đổi được): database từ chối mọi `INSERT` ·
`UPDATE` · `DELETE` trên `cash_count` · `cash_count_line` · `opening_float` · `opening_float_line` của một
`sale_date` đã có `reconciled_day` — tầng 1, cùng tinh thần *dấu không dời* của **ADR-079**. Đường sửa một
số đếm đã ký, nếu quán cần, là câu cho chủ quán: **U-074**; không dựng trước lời.

**Related task:**
`work/backlog_archive.md` → T-133 (review) · **F-047** · **ADR-079** · `I-014` · `I-021`

**Status:**
Fixed (2026-10-05, T-134) — migration bước 16 `20261005120000_khoa_so_dem_ngay_da_ky`: trigger từ chối
thêm · sửa · xoá · `TRUNCATE` số đếm và tiền đầu két của ngày đã ký, mọi vai (**ADR-080**); phép thử chạy lại ⇒
`ERROR: cash_count_line: không được ghi số của ngày đã đối soát xong` dưới cả `shop_app` lẫn `shop_owner`.
Đường sửa số đã ký vẫn chờ **U-074**.

### F-057 — Ngày chưa đếm két vẫn đóng dấu đối soát được

**Problem:**
Cùng lượt review: khai tiền đầu két và một dòng `cash_count` cho 2026-10-03 **không** dòng mệnh giá nào, rồi
`INSERT INTO reconciled_day` ⇒ `ĐI QUA: ngày 03/10 đóng dấu với số đếm không dòng mệnh giá nào (tổng 0)`.
Hai khoá ngoại của `reconciled_day` chỉ đòi có **dòng đầu** của số đếm và tiền đầu két, không đòi có số.

**Impact:**
**ADR-079** đặt khoá ngoại để *ngày thiếu số đếm thì chưa đối soát xong không tồn tại được*; một dòng đầu rỗng
đi vòng qua đúng điều ấy. *Chưa đếm* và *đếm ra 0đ* đọc ra cùng một con số, nên phép trừ két báo lệch đúng
bằng tiền trong két mà dấu vẫn đứng.

**Decision / Fix:**
Task **T-134**: database từ chối dấu `reconciled_day` khi số đếm hoặc tiền đầu két của ngày ấy không có dòng
mệnh giá nào (tầng 1). Không đổi luật *dấu không đòi lệch 0* — câu ấy là **U-073**.

**Related task:**
`work/backlog_archive.md` → T-133 (review) · **ADR-079** · `I-021` điều kiện biên thứ nhất (**ADR-037**)

**Status:**
Fixed (2026-10-05, T-134) — cùng migration: dấu bị từ chối (`check_violation`) khi số đếm hay tiền đầu két
có dòng đầu mà không dòng mệnh giá nào (**ADR-080**); phép thử chạy lại ⇒ `ERROR: reconciled_day: số đếm
ngày 2026-10-03 không có dòng mệnh giá`. Luật *dấu không đòi lệch 0* giữ nguyên — **U-073**.

### F-058 — Lời từ chối do trigger phát ra không mang tên theo `QC-10`, nên backend chỉ nhận ra luật bằng cách đọc chữ

**Problem:**
Đo 2026-10-05 (P3-01, Claude Code, `grep -n "RAISE EXCEPTION" db/migrations/*.up.sql`): bốn lệnh
`RAISE EXCEPTION` — cả bốn ở `db/migrations/20261005120000_khoa_so_dem_ngay_da_ky.up.sql` (dòng 9, 36,
53, 60; khoá ngày đã đối soát, **ADR-080**) — chỉ mang `ERRCODE` chung (`restrict_violation`,
`check_violation`) và một câu tiếng Việt. Không câu nào mang tên ràng buộc theo hình
`<bảng>_<ý>_<loại>` của `QC-10`.

**Impact:**
**ADR-082** điểm 5 quy định lời từ chối của database tới người dùng **qua tên của nó**. Không tên thì
backend chỉ còn đọc chữ của câu báo lỗi — sửa một chữ trong migration là gãy ánh xạ mà không cổng nào
đỏ — hoặc rơi vào *lỗi hệ thống chung*: ca đóng ngày bị chặn mà người đứng quầy không biết vì sao.

**Decision / Fix:**
Một migration **mới đi tới** (`QC-05`, không sửa file cũ) cho mỗi lời từ chối của trigger một tên theo
hình `QC-10`; luật *mọi `RAISE EXCEPTION` của migration mang tên* có phép kiểm chạy được. Làm **trước**
lát đầu tiên có cửa chạm bốn bảng ấy (`P3-09`, đường tiền), muộn nhất ở `P3-04` khi lệnh so hợp đồng
với code đòi mọi tên có dòng ánh xạ.

**Related task:**
P3-01 (phát hiện) · P3-04 (sửa) · **ADR-082** · **ADR-080** · **ADR-084** · `QC-10`

**Bàn giao** (2026-10-06, `P3-04`, Claude Code): migration bước 18 `20261006120000_ten_loi_tu_choi_trigger`
thay thân hai hàm của bước 16 — **mười** lời từ chối (bốn lệnh `RAISE` cũ thành mười vì mỗi tên mở đầu
bằng đúng bảng nó giữ, `QC-10`) mang tên qua `USING CONSTRAINT`, cùng mã lỗi, cùng câu. Phép kiểm: khối
`sql` thứ hai của `QC-10` đọc thân hàm sống (ra 2 dòng khi rút bước 18, 0 dòng khi có);
`TestQC10_LoiTuChoiTriggerMangTen` thấy `ConstraintName` qua pgx; mọi tên có dòng ở bảng ánh xạ của hợp
đồng (Gate 1g, **ADR-084**).

**Status:**
Fixed

### F-059 — Mặc định *Thịt · Thường* của `shop-facts.md` §4.6 luật 8 chưa có chỗ cất, nên cửa tạo lượt gọi không áp được nó mà không chép tên lựa chọn vào code

**Problem:**
Đo 2026-10-06 (`P3-06`, Claude Code): lược đồ menu không có cột nào nói lựa chọn nào là **mặc định**
của một nhóm (`db/migrations/20260927140000_menu_gia.up.sql`; `03-luoc-do-menu-gia.md` §5 hàng *Số lựa
chọn mỗi nhóm … và mặc định* — *"chưa cất; cửa ở pha 3 giữ"*). Cửa ở pha 3 chỉ giữ được luật ấy bằng
cách viết chữ *Thịt* và *Thường* vào code — bản thứ hai của một sự thật mà owner là `shop-facts.md`
(**F-001**), gãy im lặng khi chủ quán đổi tên lựa chọn. Vì vậy cửa của `P3-06` **từ chối** một dòng
thiếu lựa chọn (`option_combination_invalid`, **ADR-086** điểm 3) thay vì tự điền.

**Impact:**
Luật 8 hôm nay không có chỗ nào trong máy giữ. Khách bấm gọi mà không chạm nhóm nhân sẽ nhận lời từ
chối, trừ khi màn gọi món tự chọn sẵn — mà màn ấy cũng không đọc được *chọn sẵn cái nào* từ backend.
Nếu pha 4 tự viết *Thịt · Thường* vào FE thì đó là bản thứ ba.

**Decision / Fix:**
Một migration **mới đi tới** cất mặc định thành dữ liệu (ví dụ một dấu trên `menu_option`, mỗi nhóm
nhiều nhất một), dữ liệu mồi đọc nó từ `shop-facts.md` §4.6 luật 8 lúc chạy (`db/seed/seed.pl`), và
`GET /menu` trả nó để màn gọi món chọn sẵn. Cửa vẫn **không** tự điền (**I-010** — không thêm tuỳ chọn
cho yêu cầu); chọn sẵn là việc của màn hình, khách thấy và đổi được. Làm **trước** khi pha 4 dựng màn
gọi món; hình của dấu chọn ở lượt ấy, có ADR nếu có hơn một cách.

2026-10-11 (`T-169`, Claude Code, **ADR-094**): làm đúng hướng trên. Migration bước 21
`20261011120000_mac_dinh_lua_chon` thêm `menu_option.is_default`, khoá `menu_option_one_default_per_group_key`
(mỗi nhóm nhiều nhất một; `db/tests/i010_one_default_per_group.sql`); `db/seed/seed.pl` đọc luật 8 lúc chạy,
dừng khi câu luật nêu tên lạ (bốn lỗi cài trên bản sao của owner, `08-du-lieu-moi.md` §3); `db-check` so cờ trong
database với `--defaults-tsv`; `GET /menu` trả `is_default` (hợp đồng 0.13.0) và
`TestI010_MenuChoBietMacDinhDeChonSan` so cờ với luật 8, tổ hợp chọn sẵn có giá trên menu và qua tính thử — bỏ
cờ khỏi câu đọc ⇒ test đỏ. Cửa không đọc cờ; `TestI010_TuChoiKhongSuaHo` không đổi. Còn lại: chưa có cửa cho chủ
quán đổi mặc định (**ADR-094** *Giới hạn có tên*).

**Related task:**
P3-06 (phát hiện) · `T-169` (sửa) · **ADR-086** · **ADR-094** · `03-luoc-do-menu-gia.md` §5

**Status:**
Fixed

### F-060 — Chuyển trạng thái do khách QR kích không có người để ghi vết, nên phép đối chiếu `I-016` không dựng lại được lần chuyển ấy

**Problem:**
Đo 2026-10-06 (`P3-07`, Claude Code): `record_revision.person_id` là `NOT NULL` (`I-018` tầng 1,
`db/migrations/20260928140000_nguoi_va_vet.up.sql`), và trigger vết lấy người từ người thao tác của giao
dịch. Khách quét QR **không phải một người của quán** (`docs/product/3-be/02-vai-va-quyen.md` §1 câu 5),
nên giao dịch của khách không khai người. Khi khách gọi thêm lúc phiên đang *Chờ thanh toán*, phiên phải
quay về *Đang phục vụ* (`05-vong-doi.md` §5.3) — một lần sửa `table_session.status` mà nếu khai lý do thì
trigger vết bị từ chối cả giao dịch, còn không khai thì lần sửa đi qua **không vết** (chế độ mềm, **F-046**).
**ADR-087** điểm 5 chọn vế sau.

**Impact:**
Phép đối chiếu của `I-016` (`03-bao-ve-invariant.md` hàng `I-016`: dựng lại lịch sử chuyển trạng thái từ
vết) thiếu đúng lần chuyển này: lịch sử của phiên đọc ra *Chờ thanh toán → … → Chờ thanh toán* với một
bước ở giữa không có dòng nào. Không lệch tiền — lượt gọi vẫn vào đúng phiên (`I-002`) và hoá đơn cộng lại
lúc đóng — nhưng một bước vòng đời không truy được.

**Decision / Fix:**
Chưa chốt. Hai hướng, cùng một migration mới đi tới khi `P3-11` bật chế độ vết nghiêm: (a) vết của một
lần sửa do **hệ thống** kích mang một dấu *"hệ thống, theo lượt gọi của khách"* thay cho người, kèm khoá
về lượt gọi gây ra nó; (b) phép đối chiếu `I-016` đọc lần chuyển ấy từ chính lượt gọi (đơn QR tạo lúc phiên
đang *Chờ thanh toán*) thay vì từ vết. Chọn ở `P3-11`, có ADR nếu chọn (a).
*Cập nhật 2026-10-10 (`T-138`, ADR-092):* chế độ nghiêm đã bật; lần chuyển này đi qua không vết nhờ **một
ngoại lệ kiểm trong database** (không người, không lý do, chỉ cột trạng thái, đúng cặp, và chính giao dịch
vừa thêm đơn `qr_table` vào phiên). Phép đối chiếu `I-016` vẫn chưa dựng lại được bước ấy — chọn (a) hay
(b) vẫn ở `P3-11`.

*Cập nhật 2026-10-12 (P3-11, ADR-095):* hướng (b) đã dựng ở `db/reconcile/i016.sql`:
khoảng hở giữa hai vết liền nhau của phiên chỉ được tha cho cặp Chờ thanh toán → Đang phục vụ
khi có đơn `qr_table` của cùng phiên tạo giữa hai mốc vết. Khoảng hở khác vẫn trả một dòng lệch.
Không thêm người hệ thống, không migration. Proof `db/reconcile/proof/i016_gap_without_qr.sql` và test
`TestI016_KhoangHoQRQuaCua`; Claude chạy trên PostgreSQL 2026-10-12 (be-check, db-check xanh) và cài lỗi bỏ điều
kiện kênh ⇒ test đỏ.

**Related task:**
P3-07 (phát hiện) · P3-11 (gỡ) · **ADR-087** · **F-046**

**Status:**
Fixed

### F-061 — Phép kiểm tên test QC-17 chỉ chạy trong `db-check`, nên một lượt chỉ đổi `be/` không bao giờ bị chấm

**Problem:**
Đo 2026-10-09 (`P3-09`, Claude Code): khối phép kiểm `QC-17` của `docs/product/2-db/10-quy-uoc-code.md`
(tên test mang mã `I`/`YC`/`QC`) chỉ được `scripts/db-check.sh` chạy, và `scripts/verify.sh` chỉ gọi
`db-check` khi `db/`, `compose.yaml`, `scripts/db-check.sh`, `scripts/reconcile.sh` hay `docs/product/2-db/`
đổi. `P3-08` chỉ đổi `be/` và `docs/product/3-be/` nên gate xanh với ba tên sai (`TestMangDiHinh_…` ×2,
`TestS6_…`); `P3-09` sửa một file dưới `docs/product/2-db/` thì `db-check` chạy và đỏ vì chúng, cộng bốn
tên sai của chính test đỏ `P3-09` viết.

**Impact:**
`P3-13` đếm vế đã có test bằng `grep` theo mã (**ADR-082** điểm 4); một tên sai làm vế ấy trông như chưa có
test, hoặc làm lượt sau — không liên quan — đỏ vì nợ của lượt trước.

**Decision / Fix:**
Bảy tên đã đổi ở `P3-09` (không đổi điều kiện kiểm nào). Phép kiểm chưa dời: hướng đề nghị là
`scripts/be-check.sh` (hoặc `verify.sh` khi `be/` đổi) chạy đúng hai dòng phép kiểm của `QC-17`. Chờ chủ
repo chọn; đây là lần đầu — `quality/review-gate.md` *Vòng phản hồi* chỉ đòi sửa khi lặp lại.
*Lặp lần hai* (2026-10-09, Claude Code, lúc duyệt `P3-10` ở worktree `../lean_wt/P3-10`): lát ấy sửa
`docs/product/2-db/05-luoc-do-san-xuat.md` nên `db-check` chạy và gate đỏ ở `QC-17` vì đúng ba tên của `P3-08`
(base `03b179e` chưa có bản đổi tên của `P3-09`) — một lượt không đụng các test ấy trả nợ của lượt trước. Đủ điều
kiện *Vòng phản hồi* để dời phép kiểm; vẫn chờ chủ repo chọn chỗ.
*Gỡ 2026-10-10 (`T-148`, Claude Code; chủ repo giao qua phiếu `BE-STACK-00`):* `scripts/be-check.sh` chạy các khối
phép kiểm sh dưới `### QC-17` của `10-quy-uoc-code.md` — đọc từ owner lúc chạy, không chép — trước khi dựng
database; một dòng output ⇒ `FAIL`. `verify.sh` gọi be-check khi `be/` đổi, nên lượt chỉ đổi `be/` nay bị chấm.
`scripts/be-check.test.sh` giữ bốn ca (tên đúng xanh; `TestSaiTen` đỏ; mã `I` không có ở invariants đỏ; owner
mất khối đỏ). Bằng chứng ở cây thử chỉ đổi `be/`: entry `T-148`. `db-check` vẫn chạy khối ấy như cũ.

**Related task:**
P3-08 (lọt) · P3-09 (phát hiện, đổi tên) · `T-148` (gỡ) · **ADR-082** · `QC-17`

**Status:**
Fixed

### F-062 — Test chen nhau không có cổng xuất phát chạy nối đuôi, nên bỏ khoá ở cửa mà test vẫn xanh

**Problem:**
Đo 2026-10-09 (Claude Code, lúc duyệt `P3-10`): `TestI020_HaiLanBamCungDonViChenNhau` bắn năm goroutine gọi
`POST /production-batches` ngay khi tạo, không chờ một cổng chung. Mỗi lần gọi xong trong vài phần nghìn giây nên
năm lần chạy nối đuôi; cài lỗi bỏ mọi `FOR UPDATE` của `sanxuat/khoa.go` và `vongdoi/sql/chuyen_viec/khoa.sql`
⇒ test **xanh**. Thêm cổng (`<-cong` rồi `close(cong)`) với 20 lần ⇒ bắt khoảng hai trên ba lần chạy (vài lần trả
500 từ `production_batch_item_live_key`); lặp trên mọi đơn vị chờ của đơn ⇒ bắt 3/3, code thật vẫn xanh.

**Impact:**
Một test chen nhau xanh được đọc là bằng chứng *khoá đúng* (`I-020`, và mọi vế "một lần thành" khác), trong khi
nó không bao giờ chen. Bỏ khoá ở một cửa tiền hay cửa sản xuất sẽ lọt qua gate. Hai test hiện còn cùng hình dạng,
chưa đo bằng lỗi cài: `TestI024_MangDiGuiLaiChenNhauMotDon` (`be/internal/don/mang_di_test.go`) và
`TestI023_HaiLanDoiCungLucKhongThanhLoiHeThong` (`be/internal/qr/qr_test.go`). Hai test chen nhau của
`tai_ban_test.go` đã có cổng `batDau`.

**Decision / Fix:**
Hai test chen nhau của `P3-10` đã có cổng và lặp nhiều vòng (`const chenNhau`, `be/internal/don/san_xuat_test.go`,
commit `880b741`). Luật cho test chen nhau mới: mọi goroutine chờ một cổng chung, và bằng chứng là **một lỗi cài
bỏ khoá làm test đỏ** — không phải test xanh. Hai test còn lại chưa sửa: việc nhỏ cho lượt kế đụng `don/` hay
`qr/`. Chưa thêm phép kiểm máy: đây là lần đầu (*Vòng phản hồi*).

*Gỡ 2026-10-11 (`T-168`, Claude Code; lỗi cài trong worktree riêng theo luật T-167):* đo trước khi sửa thì hai
test còn lại **không** cùng bệnh — lỗi cài bỏ khoá ở cửa làm test **cũ** đỏ 10/10 mỗi test: bỏ chạy lại trên
`sales_order_submission_code_key` ở `canThuLai` (`don/don.go`) ⇒ `500 internal_error` ở `mang_di_test.go`;
bỏ ánh xạ `qr_code_one_current_per_table_key` → 409 (`apierr/apierr.go`) ⇒ `500` ở `qr_test.go`. Lý do: mỗi lần
gọi đủ dài (định giá, nhiều câu SQL) để các goroutine chồng lên nhau; code thật cho 11–12 trên 16 lần đổi mã là
xung đột. Vẫn thêm cổng chung `cong` cho cả hai, theo luật ở trên — để test không dựa vào tốc độ máy; không
thêm vòng lặp vì một vòng đã bắt 10/10. Sau sửa: lỗi cài ⇒ đỏ 10/10 mỗi test; code thật ⇒ xanh 10/10 mỗi test.

**Related task:**
P3-10 (phát hiện, sửa hai test) · P3-08 · P3-02 · `T-168` (gỡ)

**Status:**
Fixed

### F-063 — "Test chập chờn" `TestI020_DaRaBanTheoSoCaiTungThuChoMotBan` là lỗi cài của phiên khác lọt vào gate: hai phiên cùng một cây làm việc

**Problem:**
Ngày 2026-10-09 lúc 21:55 (giờ quán), Stop hook của một phiên Claude Code chạy gate ở cây chính và đỏ ở
`san_xuat_test.go:636: muốn 409 served_quantity_exceeds_made …, nhận 200 … station_job_ids:[300]`; chạy lại thì
xanh, nên nó được ghi là test chập chờn "1 lần / khoảng 10 lần" và một phiếu Codex (`P3-10-fix`) đi tìm lỗi ở cửa.
Đo 2026-10-10 (`T-148`, Claude Code, đọc log các phiên trên máy): cùng lúc đó, một phiên khác — đang duyệt `P3-10`
**trong cùng cây chính** — cài lỗi số 2 vào `be/internal/sanxuat/ra_ban.go` (bỏ khối *thiếu cái thì từ chối cả
lần*) lúc 21:54:13, chạy be-check, rồi trả file bằng `shasum -c` lúc 21:55:05. Gate của phiên thứ nhất biên dịch
đúng bản mang lỗi cài. Lỗi cài ấy cho đúng chữ ký đã thấy: đòi 2 cái khi chỉ còn 1 cái đã làm ⇒ 200 với một đơn vị
của lượt gọi thứ hai.

**Impact:**
Một lần đỏ do cây bị người khác sửa giữa chừng được đọc thành lỗi `I-020` ở cửa, tốn một phiếu Codex và chặn kế
hoạch đổi stack (`BE-STACK-00`). Ngược lại cũng nguy hiểm: một lần **xanh** của gate trên cây đang có người cài lỗi
hay sửa dở không chứng minh gì về code sẽ commit.

**Decision / Fix:**
Không có lỗi ở code hay ở test — không sửa `ra_ban.go` hay `san_xuat_test.go`. Bằng chứng (`T-148`): 633 lượt chạy
không lượt nào đỏ (20 lượt `be-check` đầy đủ; 407 lượt riêng test này trên code hiện tại, 200 lượt khi máy bị ép
CPU; 206 lượt trên code `880b741`); cài lại đúng lỗi của 2026-10-09 ⇒ test đỏ cùng chữ ký (`:637 … station_job_ids:[327]`,
dữ liệu giữ bằng `BE_CHECK_KEEP_DB=1`: đơn vị 327 thuộc đơn thứ hai của bàn, đơn vị cùng hàng của đơn đầu đã bưng ở
bước "1 cái"); gỡ ⇒ xanh. Đây là vi phạm *một người viết một cây* của `CLAUDE.md` §7.4. Đề nghị, chưa thành luật (lần
đầu — *Vòng phản hồi*): lỗi cài chỉ làm trong worktree riêng, không bao giờ trong cây mà phiên khác hay Stop hook có
thể build. Chủ repo chọn có ghi thành luật ở `quality/review-gate.md` hay không.

2026-10-11 (chủ repo, `T-167`): chọn ghi thành luật. `quality/review-gate.md` Gate 1 — *Lỗi cài chỉ làm trong
worktree riêng*. Luật viết, chưa có phép kiểm máy: lần đầu (*Vòng phản hồi*); lặp lại lần hai thì thành cơ chế.

**Related task:**
P3-10 (lỗi cài, lần đỏ) · `P3-10-fix` (phiếu đi tìm) · `T-148` (tìm ra) · `T-167` (ghi luật) · **F-045** (cùng họ: hai lần chạy chung tài nguyên)

**Status:**
Fixed

### F-064 — Khoá riêng của cửa ký ngày không có test: đổi thành khoá chung mà be-check vẫn xanh

**Problem:**
`ngayban.Khoa` giữ ngày bán bằng khoá tư vấn: cửa tiền lấy khoá **chung**, cửa ký ngày (`ket/doi_soat_xong`)
lấy khoá **riêng**, để không lần ghi tiền nào lọt vào giữa phép tính két và lần ký (ADR-089 điểm 3). Đo
2026-10-12 (`T-155`, Claude Code, worktree lỗi cài riêng): sửa `Khoa` cho nhánh `ky=true` cũng lấy khoá chung ⇒
`be-check` **xanh**, không test nào đỏ. Các test đường tiền chỉ chạy tuần tự; không test nào cho một cửa tiền và cửa
ký chạy chen nhau.

**Impact:**
Một lần sửa sau làm mất khoá riêng thì một khoản thu có thể ghi vào ngày đúng lúc ngày ấy đang được ký: con số đối
soát đã ký thiếu khoản ấy, mà ngày đã khoá không nhận sửa (`I-021`, ADR-080). Gate không báo gì.

**Decision / Fix:**
Chưa sửa — `T-155` chỉ chuyển stack, giữ nguyên hành vi (khoá vẫn đúng ở code hôm nay). Đề nghị: một test chen nhau có
cổng xuất phát chung (khuôn F-062) cho một cửa tiền và `ket/doi_soat_xong` cùng ngày; kỳ vọng: hoặc khoản thu ghi trước
và có trong số đã ký, hoặc bị từ chối `sale_day_reconciled` — không bao giờ ghi vào ngày đã ký mà thiếu trong số ký. Lỗi
cài chứng minh: nhánh `ky=true` dùng khoá chung ⇒ test đỏ.

**Related task:**
`T-155` (đo) · ADR-089 · **F-062** (khuôn test chen nhau)

2026-10-12 (`T-171`, Claude Code): đã sửa — test `TestI021_TienChenLucKyNgayKhongLotVaoSoDaKy` dựng tất định thay vì vòng lặp:
chủ lược đồ giữ `LOCK TABLE shop.prepayment IN SHARE MODE`, cửa nhận trả trước dừng ở câu thêm (đã giữ khoá chung, đã thấy ngày chưa
ký), chủ quán ký cùng ngày, test đợi tới khi lần ký đợi khoá `advisory` (đọc `pg_stat_activity`) rồi nhả. Đúng ⇒ số đã ký = số két sau
cùng = `−` khoản trả trước. Lỗi cài (worktree `../lean_wt/T-171-fault`): nhánh `ky=true` dùng khoá chung ⇒ test đỏ; gỡ ⇒ xanh.

**Status:**
Fixed

### F-065 — Nhánh từ chối `counter_duty_changed` của cửa vào quầy không có test: bỏ nó mà be-check vẫn xanh

**Problem:**
Cửa `nguoi/vao_quay` từ chối `counter_duty_changed` khi khoảng đang mở bắt đầu ở chính mốc của giao dịch này
(`started_at >= now()` — một người khác vừa vào quầy chen trong cùng mốc). Đo 2026-10-12 (`T-159`, Claude Code, worktree lỗi cài
riêng): đổi `if changed` thành `if false && changed` ⇒ `be-check` **xanh**, cả trên code mới lẫn code cũ trước chuyển stack
(`66411c2`). `TestYC15_NamNguoiVaoCungLucVanMotChuoiMoc` cho năm người vào chen nhau nhưng các giao dịch nối đuôi nhau qua khoá
dòng, nên không lần nào thấy `started_at >= now()`.

**Impact:**
Một lần sửa sau bỏ hay làm sai nhánh này thì một người có thể khép khoảng của người vừa vào trong cùng mốc, để lại một khoảng dài
0 và một mốc *ai ra · ai vào* không ai thực sự đổi ca (YC-15, C36, `I-012`). Gate không báo gì.

**Decision / Fix:**
Chưa sửa — `T-159` chỉ chuyển stack, giữ nguyên hành vi. Đề nghị: một test dựng sẵn khoảng đang mở có `started_at` bằng mốc giao
dịch (đặt bằng tài khoản owner trong cùng giao dịch, hoặc đồng hồ cố định như `ngayban.DongHo`) rồi gọi vào quầy với người khác;
kỳ vọng 409 `counter_duty_changed` và không dòng nào đổi. Lỗi cài chứng minh: nhánh bị bỏ ⇒ test đỏ.

**Related task:**
`T-159` (đo) · YC-15 · **F-064** (cùng họ: nhánh chen nhau không có test)

2026-10-12 (`T-172`, Claude Code): **nhận định ở trên nói quá — sửa lại.** Bỏ nhánh `if changed` thì cửa khép khoảng của người kia với
`ended_at = now()` ≤ `started_at`, và ràng buộc `counter_duty_ended_after_started_check` của database từ chối với **cùng** mã
`counter_duty_changed` (hợp đồng ánh xạ), cả giao dịch lùi — không thể có khoảng dài 0. Nhánh Go là lớp thứ hai trên tầng 1; lỗi cài ở T-159
xanh vì tầng 1 bắt, không phải vì thiếu bảo vệ (cùng hình lỗi cài B của T-161 · T-162). Vẫn thêm test `TestYC15_VaoChenCungMocBiTuChoi` để
ghim hành vi ở hợp đồng HTTP — 409, không dòng nào đổi, qua mốc thì vào được — dù tầng nào từ chối: dựng tất định bằng một khoảng mở chủ lược
đồ thêm, bắt đầu sau mốc hiện tại; `t.Cleanup` khép nó cả khi test đỏ. Lỗi cài (worktree `../lean_wt/T-171-fault`): nhánh chen trả khoảng hiện
có như thành công ⇒ test đỏ (200 thay 409); bỏ nhánh ⇒ xanh như đã giải thích.

**Status:**
Fixed

### F-066 — Khoá mẻ của cửa lùi và cửa chuyển không có test chen nhau: bỏ cả hai `FOR UPDATE` mà be-check vẫn xanh

**Problem:**
Cửa `sanxuat/lui_me` khoá dòng mẻ (`khoa_me.sql`) và cửa `sanxuat/chuyen` khoá mẻ của nguồn (`khoa_me_nguon.sql`) **trước** phiên,
đơn, việc, để chủ hiện tại của từng phần mẻ đọc sau khoá không đổi giữa chừng (ADR-090 điểm 6; comment của `Service.Chuyen`). Đo
2026-10-12 (`T-163`, Claude Code, cây chính, lỗi cài rồi hoàn nguyên): bỏ `FOR UPDATE` ở cả hai câu, sinh lại ⇒ `./scripts/be-check.sh`
**xanh**. Không test nào cho lùi một mẻ chen với chuyển một phần của chính mẻ ấy.

**Impact:**
Chưa đo được tầng 1 có bắt thay hay không (khác **F-065**, nơi ràng buộc database từ chối cùng mã). Nếu không: lùi đọc chủ cũ của một
phần mẻ trong lúc chuyển đổi chủ, trả nhầm đơn vị về *Chưa làm* và để đơn vị mới giữ *Đã làm xong* của một mẻ đã lùi — bếp làm thiếu
hoặc bảng nhu cầu sai (`I-020`). Một lần sửa sau bỏ khoá mẻ thì gate không báo gì.

**Decision / Fix:**
Chưa sửa — `T-163` chỉ chuyển stack, giữ nguyên hành vi. Đề nghị: một test `TestI020_*` dựng một mẻ có phần của đơn đã huỷ, rồi
chạy chen nhau nhiều vòng `POST /production-batches/{id}/rollback` và `POST /station-job-transfers` từ phần ấy; kỳ vọng sau mỗi vòng
đúng một cửa thắng, không đơn vị nào giữ *Đã làm xong* của mẻ đã lùi. Lỗi cài chứng minh: bỏ khoá mẻ ⇒ test đỏ; nếu vẫn xanh vì
tầng 1 bắt, ghi tên ràng buộc như **F-065**.

**Related task:**
`T-163` (đo) · `T-207` (sửa) · ADR-090 · **F-064** · **F-065** (cùng họ: nhánh chen nhau không có test)

**Đã sửa 2026-10-19 (T-207):** test `TestI020_LuiMeChenChuyenPhanCuaChinhMe` (`be/internal/don/san_xuat_test.go`): 12 vòng, mỗi vòng
một mẻ có phần của đơn đã huỷ, lùi mẻ và chuyển phần ấy chạy chen nhau; kỳ vọng lùi luôn `200`, chuyển `201` hoặc `409
transfer_source_not_available`, rồi mẻ đã lùi, nguồn và đích về Chưa làm. Xanh: *6 chuyển trước · 6 lùi trước*. Lỗi cài trong
worktree riêng (bỏ `FOR UPDATE` ở `khoa_me.sql` · `khoa_me_nguon.sql`, sinh lại) ⇒ đỏ ba lần liền: *lùi mẻ ⇒ 409
station_job_transition_not_allowed* — lùi đọc chủ cũ, máy từ chối thay vì làm hỏng dữ liệu (tầng vòng đời bắt), nhưng lần lùi
hợp lệ bị từ chối. Gỡ ⇒ xanh.

**Status:**
Fixed

### F-067 — Sáu task L2 đổi stack liền nhau không ai duyệt độc lập; một lần cài lỗi lọt ra cây chính

**Problem:**
`ADR-054` giao Codex thi công, Claude duyệt; khi Codex hết hạn mức (2026-10-12), Claude vừa thi công vừa tự duyệt sáu task L2 liền
`T-160` … `T-165` (đường tiền, sản xuất, đơn, dọn gate). Entry bàn giao của cả sáu đều ghi *chưa ai duyệt độc lập* — đo 2026-10-12 ở
rà chéo `T-166` (Claude Code, đọc `work/backlog.md`). Cùng đợt, `T-163` cài lỗi **trên cây chính** rồi hoàn nguyên bằng bản lưu, trái
luật của `T-167` (`quality/review-gate.md` Gate 1: lỗi cài chỉ trong worktree riêng); không lỗi nào lọt vào commit, nhưng đó là đúng
đường dẫn tới **F-063**.

**Impact:**
Rà chéo `T-166` dò được thứ gate đọc ra (ô ghi, route, mã lỗi, tên test, dòng xoá trong test) nhưng không thay một người đọc khác: một
lỗi logic giữ nguyên tên test và `--list` vẫn lọt. `T-146` (sửa số đếm két, L2, đường tiền) viết thẳng lên cây này. Rà chéo của chính
`T-166` còn bắt được hai câu owner do chính người thi công viết lệch cây thật (`QC-13` · `QC-14`, sửa trong `T-166`) — loại lỗi một
người duyệt độc lập thường thấy trước.

**Decision / Fix:**
Chưa sửa. Đề nghị cho chủ repo quyết: trước khi bắt đầu `T-146`, một lượt duyệt độc lập (Codex khi có lại hạn mức, hoặc phiên Claude
khác lạnh ngữ cảnh) trên diff `1728c0d^..be25683` phần `be/internal/{tratruoc,hoadon,ket,sanxuat,don}/` theo `quality/review-gate.md`;
và khi Claude buộc phải thi công thay Codex, cài lỗi vẫn trong worktree riêng như `T-164` đã làm.

**Related task:**
`T-160` · `T-161` · `T-162` · `T-163` · `T-164` · `T-165` · `T-166` (đo) · `T-167` · ADR-054 · **F-063**

**Đã xử lý 2026-10-19 (T-206):** chủ repo cho một agent lạnh ngữ cảnh duyệt độc lập (*"F-067: duyệt độc lập backend"*).
Agent chỉ đọc, so từng cửa của `be/internal/{tratruoc,hoadon,ket,sanxuat,don}/` giữa `1728c0d^` và `be25683` (handler cũ ↔
handler · service · repository mới, mọi `.sql` cũ ↔ mới và code sqlc sinh): **không thấy hành vi đổi** — điều kiện kiểm, khoá
`FOR UPDATE` và thứ tự khoá, ranh giới giao dịch, mã lỗi và status giữ nguyên; hai câu SQL đổi hình giữ nghĩa
(`chon_da_lam.sql`, `gom.sql`). Một điểm thấp: `be/internal/don/duong_tien_hinh_test.go` · `mang_di_hinh_test.go` bỏ bộ đọc
người *panic khi bị gọi* (assertion nới, có lý do trong comment; hành vi chạy thật không đổi vì middleware đã đọc người trước).
Agent không chạy test. Vế *cài lỗi trên cây chính* đã có luật `T-167`.

**Status:**
Fixed

### F-068 — Cổng pha 3: hai hàng tầng 3 không có lời từ chối qua cửa, và vế tầng 2 của I-020 chưa bị cắt thử

**Problem:**
Chấm cổng pha 3 (`P3-13`, Claude Code, 2026-10-13) theo *cách chứng minh* viết ở kế hoạch pha 3 §9. Ô 1 (*mọi vế tầng 3 có một test
từ chối qua cửa*): `comm -3` giữa hàng `I-0xx` có vế tầng 3 ở `03-bao-ve-invariant.md` §1–§4 và tập `TestI0xx` rỗng, nhưng
`TestI006_SuatDemVeThuocPhienBan` và `TestI019_BangNhuCauTachNguocVeTungBan` · `TestI019_KhoaGomMotDinhNghia` chỉ chứng minh đường
đúng — không test nào dựng trạng thái sai của vế tầng 3 ấy qua cửa để in một lời từ chối. Ô 2 (*mọi vế tầng 2 đã bị cắt thử*): chỉ
`TestI004_CatGiuaLanNoKhongNuaNaoSong` và `TestI017_CatGiuaLucDongKhongNuaNaoSong` cắt qua cửa (cái sau cắt sau lần ghi hoá đơn nên
phủ cả vế tầng 2 của `I-015`); hai vế tầng 2 của `I-020` (một mẻ phủ nhiều bàn một lần bấm · đường lùi) không có test cắt; vế
*đồng thời* của `I-018` (và `I-009` dựa vào nó) chỉ có bằng chứng ở tầng database (trigger vết cùng câu lệnh, `db/tests/i018_*`).

**Impact:**
Hai ô cổng để trống. Không chạm tiền trực tiếp (`I-020` là sản xuất; `I-018` là vết), nhưng *"cửa ghi đúng mà chưa ai cắt nó"* là
đúng hình của `F-066`: bỏ ranh giới giao dịch ở cửa bấm mẻ thì be-check vẫn có thể xanh.

**Decision / Fix:**
Chưa sửa — lượt chấm không sửa code (`P3-13` Nghiệm thu 6). Đề nghị một task L2: test cắt giữa lần bấm mẻ và giữa lần lùi mẻ (mẫu
`TestI004_CatGiuaLanNoKhongNuaNaoSong`), một ca cắt sau lần sửa có vết qua một cửa sửa, và một test từ chối qua cửa cho vế tầng 3
của `I-006` (kênh không gắn bàn mang `dining_table_id`) và `I-019`; rồi ký lại ô 1 · ô 2 ở `docs/product/3-be/10-cong-chat-luong-pha-3.md`.

**Related task:**
`P3-13` · `P3-03` · ADR-082 · **F-066**

**Đã sửa 2026-10-19 (T-209):** bốn test qua cửa trên PostgreSQL thật — `TestI020_CatGiuaLanBamMeKhongNuaNaoSong` ·
`TestI020_CatGiuaLanLuiMeKhongNuaNaoSong` · `TestI018_CatLucGhiVetCuaCuaSuaKhongNuaNaoSong` (`be/internal/don/san_xuat_test.go`) ·
`TestI006_KenhKhongGanBanMangBanBiTuChoi` (`be/internal/don/mang_di_test.go`). `I-019` vế tầng 3 ký có lý do, không lời từ chối
(không cửa nào nhận khoá gom). Ô 1 · ô 2 ở `docs/product/3-be/10-cong-chat-luong-pha-3.md` ký lại, cổng 12/12.

**Status:**
Fixed

### F-069 — `master_plan/prompt-fullstack.md` §3.6 vẫn giữ một bề mặt API khác hẳn hợp đồng pha 3

**Problem:**
Rà pointer `P3-14` (Claude Code, 2026-10-13): mẫu endpoint của Gate 1d (`PAT_API2`) chạy trên mọi file `.md` ở `docs/product/` và
`master_plan/` ngoài hợp đồng khớp 61 dòng. 39 đường gọi văn xuôi pha 3 nhắc tới đều có trong `docs/product/3-be/openapi.yaml`
(so bằng Python, có đường mồi bịa bị bắt). Riêng `master_plan/prompt-fullstack.md` §3.6 (viết 2026-08-31, trước pha 3) có 16 dòng
kê một API khác: `/api/v1`, `POST staff/login` (mật khẩu hoặc PIN), JWT theo `role`, `POST staff/sessions/:id/checkout`,
`PATCH staff/orders/:id/confirm`, `GET staff/stream?station=`, `GET admin/reports/daily` … — không đường nào trong số ấy có ở hợp đồng.
Đầu file tự khai *bản xuất khẩu, nhà thật thắng*, nhưng danh sách nhà thật nó kể không có `openapi.yaml`.

**Impact:**
Pha 4 sinh type từ hợp đồng (`CLAUDE.md` §2); một phiên đọc `prompt-fullstack.md` như đầu vào sẽ dựng FE theo đường gọi không tồn tại.
Đúng hình **F-040** · **F-041**: bản chép trước pha, trông hợp lý, không cổng nào đọc `master_plan/`.

**Decision / Fix:**
Chưa sửa — lượt rà không sửa. Đề nghị (L0/L1, chủ repo chọn): thêm `docs/product/3-be/openapi.yaml` vào danh sách nhà thật ở đầu
file và thay §3.6 bằng một con trỏ, hoặc chuyển file sang `work/proposals/` như một bản không được dùng.

**Related task:**
`P3-14` · **F-040** · **F-041** · **F-001** · ADR-084

**Đã sửa 2026-10-19 (T-206):** chủ repo chọn sửa (*"F-069: sửa prompt-fullstack"*): đầu file thêm `openapi.yaml` vào danh
sách nhà thật; §3.6 thay bằng con trỏ tới hợp đồng, `01-hop-dong-api.md`, `02-vai-va-quyen.md` và `shop-facts.md` §5.4 cho luật
ghi của trạm bếp.

**Status:**
Fixed

### F-070 — Bốn lời hứa *việc của pha 3* chưa có dòng nào ở pha 3 nhận, đứng đầu là Telegram báo đơn web về quầy

**Problem:**
Rà `P3-14` (Claude Code, 2026-10-13), các câu ở owner pha 0–2 và `shop-facts.md` giao việc cho pha 3. Đã có nhà: tên giao thức
realtime (`1-system-design/05-realtime-va-du-phong.md:50` → SSE, `3-be/09-realtime-du-phong.md`), tập 2 của `I-010`
(`2-db/09-doi-chieu-bat-bien.md:109` → `3-be/03-ham-gia.md` §4 *không cất*), ba câu của mảng admin (đẩy hợp lệ — admin ngoài pha 3,
ADR-068). **Chưa ai nhận:**
1. **Telegram báo đơn web mới về quầy** — `master_plan/shop-facts.md` §1 (dòng *Báo đơn web mới về quầy*, chủ repo đặt tên
   2026-09-07) và dòng *Chưa chốt: token/cấu hình bot Telegram … việc của pha 3 (BE)*. `be/` và `docs/product/3-be/` không có chữ
   Telegram nào; pha 3 dựng `GET /counter/events` (SSE) và `GET /counter/queue` (**ADR-097**) mà không nói SSE thay hay đứng cạnh
   Telegram. PT-5 (`1-system-design/01-ranh-gioi-he-thong.md` §2) đòi quầy biết đơn mới *mà không phải ngồi canh màn hình*.
2. **Nhà cung cấp và cấu hình VPS** — cùng dòng `shop-facts.md`, vế *pha 3 (BE)*; pha 3 không có dòng nào (vế pha 5 còn chờ `T-109`).
3. **Ai tạo một đơn `staff_pos`** — `2-db/06-luoc-do-nguoi-va-vet.md` bảng chỗ trống, dòng `U-026`: *pha 3 quyết có cần; một
   migration mới*; không file pha 3 nào quyết.
4. **Người bán của một lượt nhập bù khi hôm ấy không ai khai đứng quầy** — cùng bảng, *pha 3 · người giữ sổ khai bù khoảng trực*;
   **ADR-099** chỉ chốt *người là người nhập bù*.
Kèm hai câu trôi ở pha 3: bảng PT của `3-be/09-realtime-du-phong.md` còn ghi *Đã viết, chờ PostgreSQL* cho PT-1 · PT-2 · PT-5 dù
`P3-12` Done và các test ấy PASS trong mọi `be-check`; dòng của `08-vet-va-nhap-bu.md` ở `docs/product/00-index.md` chưa kể cửa nhập bù.

**Impact:**
(1) chạm luồng bán: đơn web mới chỉ hiện trên màn quầy đang mở; nếu chủ quán vẫn trông vào tin Telegram thì pha 4 sẽ dựng thiếu, hoặc
dựng theo một suy đoán. (2)–(4) là lời hứa treo: pha 4 đọc chúng như *pha 3 đã quyết*.

**Decision / Fix:**
Chưa sửa — lượt rà không sửa. (1) là câu hỏi cho chủ repo/chủ quán (Telegram còn cần không khi đã có SSE; nếu cần thì pha nào dựng) —
nên thành một `U-XXX` trước khi ký chuyển pha 4. (2)–(4): một task L1 ghi *pha 3 không quyết, đẩy sang …* ở đúng owner. Hai câu trôi: L0.
2026-10-13, T-176 (Claude Code): (1) đã thành **U-080** ở `docs/product/99-unknowns.md` khi chủ repo ký mở pha 4; (2)–(4) và hai câu trôi vẫn chưa làm.

**Related task:**
`P3-14` · `P3-12` · `T-174` · ADR-097 · ADR-099 · ADR-041 · PT-5

**Đã sửa 2026-10-19 (T-206):** (2) VPS về pha 5 (`T-109`) ở `shop-facts.md` §1, cùng câu Telegram không còn cần (U-080);
(3) · (4) ghi *pha 3 đóng mà không quyết* và đường đọc hiện có ở `docs/product/2-db/06-luoc-do-nguoi-va-vet.md` bảng chỗ trống;
hai câu trôi: `3-be/09-realtime-du-phong.md` PT-1 · PT-2 · PT-5 nay ghi PASS, dòng `08-vet-va-nhap-bu.md` ở `00-index.md` kể cửa
nhập bù.

**Status:**
Fixed

### F-071 — Cửa duyệt tài khoản gắn được vào người mang cờ chủ quán, nên một lần duyệt trao luôn quyền chủ quán

**Problem:**
`POST /accounts/{account_id}/approval` nhận `person_id` của **bất kỳ** người nào chưa có tài khoản
(`be/internal/taikhoan/service.go`, hàm `decide`, nhánh `approval`); backend không kiểm `person.is_owner`, database chỉ chặn một
người hai tài khoản (`account_person_key`). Dữ liệu mồi (`db/seed/seed.pl`) luôn tạo người *Chủ quán* `is_owner` **không có tài
khoản** (lệnh `khoitao-chu-quan` tạo người mới), nên trên mọi database có mồi đều có sẵn một người như thế. Chạy thật 2026-10-19
(Claude Code, `P4A-06`, database dùng-xong-bỏ): thêm người `is_owner` không tài khoản, một người lạ tự đăng ký, chủ quán duyệt gắn
`person_id` ấy ⇒ `200`; người lạ đăng nhập ⇒ phiên `is_owner: true`, `GET /owner-overview` ⇒ `200`.

**Impact:**
Trái **ADR-109** điểm 3 (*đặt cờ chủ quán không có đường qua màn duyệt — chỉ đường khởi tạo*). Cửa chỉ chủ quán gọi được, nên
người ngoài không tự leo quyền; rủi ro là chủ quán chọn nhầm một người trong danh sách và trao quyền chủ quán cho tài khoản mới.

**Decision / Fix:**
Chưa sửa ở backend — ngoài phạm vi bước FE. Màn `P4A-06` chỉ đưa vào ô *Người trong quán* những người chưa có tài khoản **và
không phải chủ quán** (test `nhan-vien.test.tsx`), nhưng màn là tiện, không phải bảo vệ. Cần một task backend L2: cửa duyệt từ
chối `person_id` có `is_owner` (lời từ chối mới ở hợp đồng, bảng tên → mã) kèm test hồi quy, và xem có nên siết ở database.
2026-10-19: chủ repo đồng ý đề xuất, giao Codex — task `T-203` (`work/backlog.md`); không siết ở database lượt này (lý do ở entry).
**Đã sửa 2026-10-19 (T-203):** cửa duyệt trả `409 account_person_is_owner` (`field: person_id`), hợp đồng `0.41.0`; test hồi quy
`TestI033_DuyetKhongGanVaoNguoiChuQuan` (`be/internal/taikhoan/taikhoan_test.go`) PASS trên PostgreSQL thật; chạy thật trên database
làm việc: người lạ duyệt gắn vào người *Chủ quán* `is_owner` ⇒ `409`, đăng nhập ⇒ `401`.

**Related task:**
`P4A-06` · `T-190` · `T-203` · ADR-109

**Status:**
Fixed

### F-072 — `TestI010_MenuChoBietMacDinhDeChonSan` đỏ khi gói `menu` chạy trước gói `gia` trên cùng database

**Problem:**
Đo 2026-10-19 (T-210, Claude Code, database thử dùng chung, ở cả HEAD `93b0d04` không có thay đổi của T-210): `go test ./internal/menu/
./internal/gia/` ⇒ `--- FAIL: TestI010_MenuChoBietMacDinhDeChonSan`; chạy riêng `gia` ⇒ xanh. Test ấy đọc **toàn bộ** `GET /menu` và đòi
mọi món có nhóm phải có tổ hợp mặc định hợp lệ; các test của `menu` (`menuGia`) để lại món có nhóm mà không có mặc định.

**Impact:**
`be-check` chạy gói theo thứ tự chữ cái (`gia` trước `menu`) nên hôm nay xanh. Một gói mới đứng trước `gia` mà dựng món có nhóm — hay đổi
thứ tự chạy — làm gate đỏ vì dữ liệu của test khác, không vì code.

**Decision / Fix:**
Chưa sửa. Đề nghị: test đọc toàn menu chỉ xét món của dữ liệu mồi (tên đọc từ `seed.pl`), hoặc test của `menu` cho món giả ngừng bán khi
xong (như ca `menu/doi_ten` của `vet_cua_test.go`). Một task L1, chỉ test.

**Sửa 2026-10-20 (T-213, Codex thi công, Claude duyệt):** chọn cách thứ hai — `menuGia` của `menu/menu_test.go`, `dungScenario` của `don/scenario_test.go` và `TestI009_SuaMenuSauKhiDatDonCuKhongDoi` tự ngừng bán món giả bằng `t.Cleanup` qua cửa thật; test `gia` không đổi. Đo trên database mới: bản gốc `menu` → `gia` ⇒ `--- FAIL: TestI010_MenuChoBietMacDinhDeChonSan`; bản sửa cả hai thứ tự ⇒ `ok`.

**Related task:**
`T-210` (đo) · `T-169` · ADR-094

**Status:**
Fixed


### F-073 — Màn quầy không bấm được mẻ, lùi mẻ, chuyển phần hay ghi làm sai: không đường đọc nào trả mã việc trạm hay mã mẻ

**Problem:**
Đo 2026-10-20 (P4-09, Claude Code, hợp đồng 0.45.0): `POST /production-batches` đòi `station_job_ids`, `POST /wrong-make-notes` đòi
`station_job_id`, `POST /station-job-transfers` đòi `from_station_job_id` · `to_station_job_id`, `GET /station-jobs/{id}/transfer-candidates`
đòi một mã việc, `POST /production-batches/{id}/rollback` đòi mã mẻ. Không một đường `GET` nào trả `station_job_id` hay `production_batch_id`:
`GET /production-board` chỉ trả hàng đã gom theo (trạm, thành phần, nhân) và phần theo bàn · đơn, kèm số đếm. Mã mẻ chỉ có trong phản hồi lúc
tạo mẻ — lùi mẻ sau khi tải lại màn là không làm được.

**Impact:**
Bốn việc của `P4-09` (bấm mẻ · lùi mẻ · chuyển · ghi làm sai) không dựng được mà không đổi hợp đồng; pha 4 không được đổi hợp đồng (kế hoạch
pha 4 §9). Bếp không có ai ghi tiến độ qua màn ⇒ số *đã làm* trên bảng trạm đứng yên. *Ra bàn* (`POST /served-marks`) dùng đúng khoá gom của
bảng nên làm được.

**Decision / Fix:**
Chưa sửa — gửi pha 3 (**ADR-102** điểm 8 dòng *đường đọc hay enum hợp đồng còn thiếu*; **ADR-101** điểm 3: màn chờ). Đề nghị: một đường đọc
lớp `quay` trả việc trạm chưa ra bàn (mã việc, khoá gom, bàn · đơn, trạng thái) và mẻ còn lùi được (mã mẻ, mốc, các mã việc) — một task L2
pha 3, Claude thiết kế. `P4-09` làm phần chỉ đọc và *ra bàn*.

**Sửa 2026-10-20 (T-217, Codex thi công, Claude Code duyệt; ADR-123 điểm 1):** thêm `GET /counter/station-jobs` lớp `quay` — từng việc trạm còn
sống kèm khoá gom, `production_batch_id` · `wrong_make_note_id` còn hiệu lực và `transferable`, cùng mẻ chưa lùi kèm `station_job_ids` và
`has_served_units`; bảng trạm công khai không đổi. `TestI019_QuayDocLaiViecTramVaMe` bấm mẻ rồi lùi đúng mẻ ấy chỉ bằng mã đọc lại — xanh qua
PostgreSQL thật. Màn quầy dùng đường này là phần còn lại của `P4-09`.

**Related task:**
`P4-09` · `T-217` · ADR-090 · ADR-102 · ADR-123

**Status:**
Fixed

### F-074 — Hàng chờ quầy không cho thấy đơn chờ gồm những món gì

**Problem:**
Đo 2026-10-20 (P4-07, Claude Code, hợp đồng 0.45.0): `GET /counter/queue` trả mỗi đơn chờ xác nhận mã đơn, kênh, bàn, mốc tạo, số điện thoại,
giờ cần hàng — **không** dòng món, số lượng hay tổng tiền; không có `GET /orders/{sales_order_id}`. Quầy duyệt hay từ chối đơn web · QR mà
không nhìn thấy khách gọi gì.

**Impact:**
Quầy duyệt mù: không biết đơn có món đang hết hay không trước khi bấm. Màn vẫn duyệt · từ chối được (`P4-07`); thiếu dữ liệu để quyết.
Cùng gốc: không đường đọc nào kê đơn **đang làm** của quầy (`in_progress` · kênh · cách trao), nên nút *rời quán* (`POST /orders/{sales_order_id}/departure`,
đơn `door_delivery`) không có chỗ đặt — màn không biết đơn nào là đơn giao đang làm.

**Decision / Fix:**
Chưa sửa — gửi pha 3 (**ADR-102** điểm 8). Đề nghị: `GET /counter/queue` trả thêm dòng đơn đã chụp (tên món, lựa chọn, số lượng, thành tiền
backend tính), hay một đường đọc đơn theo mã lớp `quay`; và một đường đọc đơn đang làm của quầy (kênh, cách trao, trạng thái) cho *rời quán* và *tiền* của
`P4-08`. Màn quầy bày ngay khi hợp đồng có.

**Sửa 2026-10-20 (T-218, Codex thi công, Claude Code duyệt; ADR-123 điểm 2):** `GET /counter/queue` trả thêm `lines` · `total_vnd` đọc từ ảnh
chụp cho mỗi đơn chờ, và `active_orders` — đơn ngoài bàn `confirmed` · `in_progress` · `delivering` kèm cách trao, liên hệ, tiền và `unserved_jobs`;
hợp đồng `0.47.0`. `TestI009_HangChoBayAnhChupDon` xanh qua PostgreSQL thật. Màn quầy dùng các trường mới là phần còn lại của `P4-07` · `P4-08`.

**Related task:**
`P4-07` · `T-218` · ADR-102 · ADR-123

**Status:**
Fixed

### F-075 — CSS module trong `fe/` bị đọc như CSS thường, trang dùng nó hiện không kiểu nào

**Problem:**
Đo 2026-10-23 (T-233, Claude Code): `fe/next.config.ts` khai `turbopack.rules["*.css"] = { loaders: ["@tailwindcss/turbopack"], as: "*.css" }`.
Mẫu ấy khớp cả `*.module.css` và đổi đuôi thành `*.module.css.css`, nên Turbopack coi file là CSS toàn cục: selector không băm, đối tượng
`styles` import từ nó rỗng, mọi `className={styles.x}` thành `undefined`. `thuc-don-khach.module.css` của T-232 là file module duy nhất.

**Impact:**
`/ban/[ma]` và `/dat-mon` hiện chữ trơn không thẻ không màu dù T-232 qua gate, `fe-check` và `next build`. Không cổng nào thấy: vitest xử lý CSS
module theo cách riêng, test chỉ đọc vai và tên truy cập; T-232 ghi *chưa xem trực quan*.

**Decision / Fix:**
T-233 bỏ CSS module ở trang khách, dùng file CSS thường có lớp gốc và lớp Tailwind. Chưa thêm luật chặn `*.module.css` — chờ lần thứ hai
(`quality/review-gate.md` → *Vòng phản hồi*). Việc giao diện ở `fe/` cần ảnh chụp trình duyệt thật làm bằng chứng, không chỉ test.

*Chữa 2026-11-25 (T-380, Codex làm, Claude duyệt):* chủ repo yêu cầu sửa mọi finding còn mở; `scripts/check-fe-rules.sh` nay đỏ khi có file `*.module.css` dưới `fe/`, lời đỏ nêu tên file và F-075. Không sửa cấu hình Turbopack — luật đo được bằng test, cấu hình chỉ kiểm được bằng mắt.

**Related task:**
`T-232` · `T-233`

**Status:**
Closed 2026-11-25 (T-380)

### F-076 — `next build` của Next.js 16.4.0 tự dừng cách lượt để nhắc nâng cấp bảo mật, làm Gate 1 lúc đỏ lúc xanh

**Problem:**
Đo 2026-10-23 (Claude Code, lượt bản thiết kế trang Sản phẩm): `scripts/verify.sh` gọi `next build` mỗi khi `fe/` có thay đổi. Với
`"next": "16.4.0"` trong `fe/package.json`, build in xong cây route rồi thoát mã 1 bằng `Error [SecurityFatalError]: Your version of
Next.js is affected by a known security vulnerability` và *"Retry the same command to continue"*. Hai lần chạy liền nhau: lần 1 exit 1,
lần 2 exit 0. Thông báo còn gợi ý chạy `next upgrade --agent=security` — lệnh đổi dependency, không phải việc của task đang làm.

**Impact:**
Gate 1 đỏ không do thay đổi của task, kể cả task chỉ sửa docs, vì `verify.sh` build khi cây có file `fe/` của phiên khác chưa commit.
Phiên dễ đi tìm lỗi trong diff của mình, hoặc tưởng một test chập chờn là nguyên nhân (cùng lượt, `realtime.test.tsx` đỏ một lần rồi
qua 5/5 khi chạy riêng).

**Decision / Fix:**
Sửa 2026-10-23 (T-235, Codex làm, Claude duyệt): nâng `next` và `eslint-config-next` lên **16.4.2**; `next build` hai lần liền đều exit 0,
`fe-check` xanh. Ghi chú gốc trước khi sửa: chưa sửa. Đọc output `verify.sh` tìm `SecurityFatalError` trước khi tìm lỗi trong diff; chạy lại một lần là qua. Cách sửa thật là nâng
Next.js trong một task riêng (đổi dependency `fe/`, chạy lại `fe-check`), chờ chủ repo quyết.
*Tái diễn 2026-11-17 (Claude Code, Stop hook ở cây chính):* cùng lời `SecurityFatalError`, nay với `next` **16.4.2** — bản đã nâng
để chữa lần đầu. `npm audit` cùng ngày: `next` 16.3.0–16.4.4, mức *moderate*, GHSA-mfr8-8qww-v76h; bản vá 16.4.6. Bài học: ghim
một bản vá chỉ chữa tới khuyến cáo kế tiếp. Hướng chữa gốc (T-344): `fe-check` nhận ra lời dừng, chạy lại build đúng một lần và in
`NOTE` mỗi lượt cho tới khi `next` được nâng; việc nâng `next` vẫn là quyết định của chủ repo.
*Sửa 2026-11-20 (T-349, chủ repo quyết 2026-11-19, Codex làm, Claude duyệt):* nâng `next` và `eslint-config-next` lên **16.4.6**
(vá GHSA-mfr8-8qww-v76h và GHSA-vc7v-qv4w-wrv8); `npm audit` không còn mục `next`; `next build` hai lần liền đều exit 0, không
`SecurityFatalError`; bảng và phép kiểm `QC-18` đổi theo. Khuyến cáo kế tiếp sẽ lại làm build dừng một lần — T-344 lo cho gate không đỏ
sai, dòng `NOTE` của `fe-check` là tín hiệu mở task nâng mới.

**Related task:**
`T-235` · `T-344` · `T-349`

**Status:**
Resolved

### F-077 — Khuôn §2.1 của bộ đối chiếu chỉ nhận *chưa có lát*, không có trạng thái cho bất biến thuần hành vi (lý do D)

**Problem:**
Đo 2026-11-05 (Claude Code, CHAT-03): `I-041` (gói gửi model không mang dữ liệu riêng, model chỉ chạy công cụ backend đưa) và `I-042` (model lỗi
không giữ giao dịch, không thử lại) là tính chất của hành vi backend, không có dữ liệu nào để câu SQL đọc — đúng lý do **(D)** mà chính
`docs/product/2-db/09-doi-chieu-bat-bien.md` §2 nêu. Nhưng `scripts/reconcile.sh` chỉ nhận dòng §2.1 có trạng thái `chưa có lát`, nên gate đỏ
*"I-041 chưa có câu ở db/reconcile/"* cho tới khi có dòng ấy. Phiên phải ghi `chưa có lát` cho một mệnh đề đã có lát và sẽ không bao giờ có câu.

**Impact:**
Trạng thái trên dòng nói sai sự thật (*chưa có lát* ⇒ người đọc chờ một câu SQL sẽ không đến). Mỗi bất biến hành vi về sau (lane chat còn nhiều)
lặp lại cùng chỗ lệch.

**Decision / Fix:**
Chưa sửa. Tạm ghi hai dòng `chưa có lát` kèm *vì sao* nêu rõ (D) và chỗ giữ ở tầng 3 (`TestI041_*` · `TestI042_*`). Cách sửa thật: thêm một trạng
thái cho (D) vào khuôn §2.1 và `scripts/reconcile.sh` (in `NOTE`, không đỏ, đòi chỉ tên test tầng 3) — một task L1 riêng, Claude giao.

*Chữa 2026-11-25 (T-380):* khuôn §2.1 có thêm trạng thái `hành vi — tầng 3`; `scripts/reconcile.sh` in `NOTE` cho dòng ấy và đỏ khi tên `TestI0xx_…` cùng mã không có hàm khớp dưới `be/`. Năm dòng `I-041`…`I-045` đã chuyển sang trạng thái mới.

**Related task:**
`CHAT-03`

**Status:**
Closed 2026-11-25 (T-380)

### F-078 — `TestI034_DatMuc*` của gói `combo` đỏ một lần ở dữ liệu dựng `counter_duty`, chạy lại thì xanh

**Problem:**
Đo 2026-11-08 (Claude Code, T-310, cây chính): lần `./scripts/gate.sh` thứ nhất đỏ ở `TestI034_DatMucTheoMonCuaCombo` (`be/internal/combo/muc_test.go:112`)
và `TestI034_DatMucSaiBiTuChoi` (`:168`) với `new row for relation "counter_duty" violates check constraint "counter_duty_ended_after_started_check"`;
`./scripts/be-check.sh` chạy riêng vài phút trước và lần gate thứ hai ngay sau đều xanh, không file nào của `combo` đổi giữa ba lần. Câu đỏ là
dữ liệu dựng của `dung` (`be/internal/combo/combo_test.go:131`): `UPDATE shop.counter_duty SET ended_at = now() WHERE ended_at IS NULL` — đỏ nếu
một ca đang mở có `started_at` sau mốc giao dịch. `be/internal/tongket/http_test.go:79` đã dùng `greatest(now(), started_at + interval '1 second')`
cho đúng câu này. Mỗi lần `be-check` có database riêng và chạy tuần tự (`-p 1`), nên chưa rõ ca mở nào có mốc sau; **nguyên nhân chưa xác định**.

**Impact:**
Gate đỏ ở test không liên quan diff; phiên dễ đi tìm lỗi trong việc của mình (cùng họ F-063).

**Decision / Fix:**
Chưa sửa. Gặp lại: chạy lại một lần trước khi tìm trong diff, ghi ngày vào đây. Cách sửa ứng viên (task L1 riêng, Claude giao): dựng như
`tongket` — `greatest(now(), started_at + interval '1 second')` — sau khi tìm được ca mở nào có mốc sau.
*Bổ sung 2026-11-12 (T-323 lát 1, Codex làm, Claude duyệt):* `dung` nay tự khai khi đỏ — tên test, `transaction_timestamp()`,
`clock_timestamp()` và từng ca `counter_duty` đang mở; Claude cài thử một ca mở bắt đầu sau một giờ và lời đỏ nêu đúng ca ấy. Lần tái
diễn kế tiếp: chép nguyên lời ấy vào đây. Hai điều rút ra từ lượt khảo sát và lượt cài lỗi: (1) cách sửa ứng viên `greatest(…)`
**chưa đủ** — nếu ca cũ bắt đầu ở tương lai, ca mới mở tại `now()` có thể chồng khoảng và bị ràng buộc loại trừ chặn; (2) một ca
mở như vậy làm đỏ ít nhất tám gói test khác trong cùng lượt `be-check`, vì mọi gói dùng chung một database (lát 2 của T-323).
*Bổ sung 2026-11-12 (T-323 lát 2, ADR-144):* mỗi gói test nay chạy trên một database riêng; Claude lặp lại phép cài lỗi và chỉ
gói `combo` đỏ (1/32). Vì gói `combo` đứng một mình trên database của nó, lần tái diễn kế tiếp của finding này chỉ có thể do chính
test của `combo` hoặc do đồng hồ — không còn do gói khác để lại ca mở.

*Chữa 2026-11-25 (T-381, Codex làm, Claude duyệt):* `dung` đóng ca tại `greatest(now(), started_at + 1 µs)` và mở ca mới tại mốc đóng lớn nhất, chờ tới khi ca có hiệu lực; ca mở lệch quá một giây vẫn đỏ với lời chẩn đoán. Claude trả câu dựng về bản cũ, giữ test mới: `TestYC15_F078_DungChiuCaMoLechNho` đỏ với đúng lời `counter_duty_ended_after_started_check` của finding; bản sửa xanh, `be-check` 33/33 gói. Nguyên nhân gốc của đồng hồ (cùng mốc hay chỉnh lùi) vẫn chưa đo — test nay chịu được cả hai.

*Bổ sung 2026-12-24 (T-381, Claude):* bản sửa trên chỉ nằm chưa commit ở `../lean_wt/T-381` từ 2026-11-25, không nhánh nào có, nên suốt một tháng
finding ghi đã đóng mà nhánh chung vẫn chạy bản cũ. Thấy khi soát worktree trước khi xoá; nay đã commit. Đóng một finding thì phải nêu được commit chữa nó.

**Related task:**
`T-310`

**Status:**
Closed 2026-12-24 (T-381; bản sửa viết 2026-11-25, tới ngày này mới vào nhánh chung)

### F-079 — Hook `commit-msg` nhận biết `--amend` bằng `ps`; nơi nào chặn `ps` thì hai ca `--amend` của test đỏ và gate đỏ giả

**Problem:**
Đo 2026-11-11 và 2026-11-12 (T-321, T-324): trong sandbox `workspace-write` của Codex, `./scripts/gate.sh` đỏ ở
`scripts/commit-msg.test.sh`, đúng hai ca *"--amend giữ nguyên subject của HEAD vẫn qua"* và *"--amend --no-edit vẫn qua"*; Claude
chạy lại cùng cây ngoài sandbox thì file test ấy và cả gate đều xanh. Codex tìm nguyên nhân 2026-11-12 (chỉ đọc, có phép thử):
`scripts/hooks/commit-msg` gọi `ps -o args=` (khoảng dòng 101–110) để tìm `--amend` trong lệnh của tiến trình cha; `ps` bị chặn
(`operation not permitted`) thì `amending` giữ 0 và hook so subject với chính `HEAD`, nên từ chối như subject trùng. Thay `ps` bằng
một bản giả luôn lỗi thì ngoài sandbox cũng đỏ đúng hai ca ấy.

**Impact:**
Mọi phiếu việc của Codex có đổi file dưới `scripts/` đều nhận một gate đỏ không liên quan diff (hai lần trong hai ngày), và Codex
phải dừng ở ranh giới scope; cùng họ "đỏ rồi chạy lại ở chỗ khác thì xanh" của T-323. Ngoài sandbox, một máy chặn `ps` sẽ không
`git commit --amend` giữ nguyên subject được.

**Decision / Fix:**
Chưa sửa. Ứng viên (task L1 riêng, vì đụng Gate 8): nhận biết `--amend` không qua bảng tiến trình, hoặc khi không đọc được tiến
trình cha thì không coi subject của chính `HEAD` là trùng. Tới khi sửa: phiếu việc dặn Codex coi hai ca này là đã biết, và Claude
chạy gate ngoài sandbox khi duyệt.
*Bổ sung 2026-11-12 (Codex khảo sát bằng thí nghiệm trên git 2.44.0, Claude quyết):* không có tín hiệu nào ngoài dòng lệnh của
tiến trình cha phân biệt được `--amend --no-edit` với `git commit -C HEAD` — tham số hook, message, `HEAD`, mọi biến `GIT_*` và
file trạng thái trong `.git/` giống hệt nhau; so mốc tác giả thì nhầm `-C HEAD`, nhầm commit cùng giây, sót `--amend
--reset-author`. Cả hai ứng viên trên vì thế đều **bị bỏ**: ứng viên thứ hai chính là phương án ADR-062 đã bỏ. Hướng chữa (T-327):
giữ nguyên luật của Gate 8, để test tự nói *không kiểm được ở đây* khi `ps` bị chặn, và để lời từ chối của hook nói rõ lý do.
*Đã chữa 2026-11-12 (T-327, Codex làm, Claude duyệt):* đúng hướng trên. Trong sandbox của Codex file test thoát 0 với hai dòng
`NOTE`, gate của Codex xanh; ngoài sandbox hai ca vẫn chạy thật. Giới hạn còn lại, đã chấp nhận: nơi chặn `ps`, amend giữ nguyên
subject vẫn bị từ chối, nay kèm lời giải thích và đường `git commit --amend --no-verify`.

**Related task:**
`T-321` · `T-324`

**Status:**
Fixed

### F-080 — `db-check` đỏ ở bản đã commit suốt sáu ngày mà không ai thấy: bất biến mới không kèm dòng ở bộ đối chiếu, và gate không chạy `db-check` cho lượt chỉ đổi tài liệu

**Problem:**
Đo 2026-11-12 (Claude Code, duyệt T-323, worktree sạch ở `9ecd6b6`): `./scripts/db-check.sh` đỏ với `I-043 chưa có câu ở
db/reconcile/ và không có dòng hợp lệ ở docs/product/2-db/09-doi-chieu-bat-bien.md §2.1`, và cùng câu cho `I-044`. `I-043` vào
`quality/invariants.md` ở `145af80` (CHAT-08, 2026-11-06), `I-044` ở `a0dd20f` (CHAT-02, 2026-11-09); không commit nào thêm dòng
§2.1. `scripts/gate.sh` bỏ qua cả Gate 1 khi lượt chỉ đổi `docs/` · `quality/` · `work/` · `*.md`, và `scripts/verify.sh` chỉ
gọi `db-check` khi `db/`, `compose.yaml`, hai script hay `docs/product/2-db/` đổi — một lượt thêm bất biến vào
`quality/invariants.md` không chạm thứ nào trong đó.

**Impact:**
Từ 2026-11-06, mọi lượt có đổi phía database đều nhận một `db-check` đỏ không do diff của nó — đúng họ lỗi làm cổng mất giá trị
(F-063, F-078). Phép đối chiếu là tầng bảo vệ cuối của bất biến; nó đỏ sẵn thì một lỗi thật ở đó không còn nổi lên.

**Decision / Fix:**
Chữa hiện trạng: T-325 thêm hai dòng §2.1. Chưa chữa gốc — ứng viên, chưa ai quyết: phép kiểm *mọi mã `I-0xx` có câu hoặc có
dòng §2.1* chỉ đọc file (`./scripts/reconcile.sh --codes` chạy không cần database, vài giây), nên tách khỏi `db-check` thành một
cổng tĩnh chạy mọi lượt (cùng kiểu Gate 1e). Đây là lần đầu ghi; theo
`quality/review-gate.md` *Vòng phản hồi*, lần hai mới thành cổng.

*Chữa 2026-11-25 (T-380):* `./scripts/reconcile.sh --codes` thành Gate 1i, chạy mọi lượt kể cả lượt chỉ đổi tài liệu (0,17 giây); `CLAUDE.md` §5 ghi cổng. Claude cài thử `I-099` vào bản sao `quality/invariants.md` ⇒ FAIL nêu đúng mã.

**Related task:**
`T-325` · `T-323`

**Status:**
Closed 2026-11-25 (T-380)

### F-081 — Gate 7b báo động giả khi khối commit được commit trước lúc Stop hook chấm nó

**Problem:**
Hai lần (Claude Code): 2026-11-12, bốn khối T-319 · T-320 · T-321 · T-322; 2026-11-16, khối T-330. Claude giao khối ở cuối lượt, chủ
repo commit ngay, hook `post-commit` (T-320) xoá `work/scope/<MÃ>.txt` của việc đã tick, rồi Stop hook mới chạy
`scripts/check-commit-block.sh`: nó đọc lại khối trong transcript, không còn file scope của mã ấy nên lùi về hợp các scope đang
làm (ADR-143 điểm 4), và báo mọi file riêng của khối là *ngoài scope đã khai*.

**Impact:**
Một lời `FAIL Gate 7` về một khối đã nằm trong lịch sử; phiên phải dừng lại tra và trả lời thêm một lượt. Lời báo sai lặp lại là
thứ dạy người và máy bỏ qua Gate 7b — cổng canh đúng loại lỗi đã nuốt 1 096 dòng vào `0b3a337` (F-009). Chỉ xảy ra từ khi có hook
`post-commit`: trước đó file scope còn nằm lại nên phép chấm vẫn tìm thấy nó.

**Decision / Fix:**
T-332: khối có subject trùng từng chữ một commit tới được từ `HEAD` là khối đã commit, Gate 7b không chấm file của nó; khối chưa
commit chấm như cũ. *Sửa 2026-11-22 (T-332, Codex làm, Claude duyệt):* `check-commit-block.test.sh` có ca cho
khối đã commit, khối chưa commit, hai khối cùng lượt và subject chỉ giống một phần; gate xanh.

**Related task:**
`T-332` · `T-320`

**Status:**
Resolved

### F-082 — Dấu xanh của bảy bước kiểm migration trong `db-check` có thể bị chen vào giữa một dòng NOTICE, làm bước ấy đỏ oan

**Problem:**
Thấy 2026-11-17 (Claude Code, lúc kiểm T-339): hai lượt `./scripts/db-check.sh` chạy song song trên hai cây gần giống nhau;
lượt này in `FAIL CHAT-12 test I-038 hoặc khoá chặn — lỗi khác điều cần chứng minh`, lượt kia `PASS` ở cùng bước. Output của lượt đỏ
có dòng `psql:<stdin>:CHAT12_TEST_GREEN` rồi `238: NOTICE: …` ở dòng sau — dấu `\echo CHAT12_TEST_GREEN` (luồng stdout) bị cắt vào
giữa tiền tố của một dòng NOTICE (luồng stderr), vì bước ấy gộp hai luồng bằng `2>&1` qua `compose exec`. Phép chấm đòi dấu đứng riêng
một dòng (`grep -q '^CHAT12_TEST_GREEN$'`), nên trượt dù test đã xanh. Cùng kiểu chấm có ở bảy bước: `CHAT12` · `CHAT30` · `CHAT35` ·
`T146` · `T175` · `T267` · `T270` (`grep -oE "grep -q '\^[A-Z0-9_]+\$'" scripts/db-check.sh`, 2026-11-17).

**Impact:**
`db-check` đỏ không do diff, cho bất kỳ task nào, chạy lại thì xanh — thêm một thành viên của họ lỗi "đỏ rồi chạy lại thì xanh" mà
`T-323` đang gom. Một phiên dễ tưởng thay đổi của mình làm hỏng bước kiểm migration. Thấy một lần; khả năng xảy ra tăng khi máy bận
(hai lượt `db-check` cùng lúc).

**Decision / Fix:**
Chưa sửa. Hướng (suy luận của Claude, chưa thử): phép chấm tìm dấu ở bất kỳ vị trí nào trong output (`grep -q 'CHAT12_TEST_GREEN'`),
hoặc tách stdout khỏi stderr khi chấm. Cần task riêng trong `scripts/db-check.sh`, đang thuộc scope của T-329 và T-336.

*Chữa 2026-11-25 (T-380):* bảy bước dùng chung hàm `db_check_test_green`, nhận dấu ở cuối dòng khi đứng đầu dòng hoặc ngay sau dấu hai chấm (`psql:<stdin>:CHAT12_TEST_GREEN`), không nhận đuôi của chữ khác; ca thử ở `scripts/db-check.test.sh`.

**Related task:**
`T-339` (nơi thấy) · `T-323`

**Status:**
Closed 2026-11-25 (T-380)

### F-083 — Hai câu đọc của chủ quán chậm dần theo toàn bộ lịch sử bán, không theo ngày đang xem: chỉ mục không cứu được

**Problem:**
Đo 2026-11-18 (Claude Code, lúc đo T-340) trên dữ liệu giả cỡ ba năm của một quán (220 nghìn đơn, 1,98 triệu việc trạm, 4,18 triệu vết),
đủ bảy chỉ mục của T-340:
- `be/internal/tongquan/sql/bang_van_hanh.sql` (trang Vận hành): CTE `viec AS MATERIALIZED` gom **mọi** việc trạm từ trước tới nay,
  không lọc ngày hay phiên; phần `lich_su` nối từng vết đem ra trong ngày (1 800 vết) với CTE ấy theo `v.id = r.target_row`, CTE không
  có chỉ mục nên mỗi vết quét lại 1,98 triệu dòng — **595 giây** một lần đọc. Khi không có chỉ mục: 530 giây. Đoạn *khoá gom* trong CTE
  phải giống từng byte bản ở hai file khác (`TestI019_KhoaGomMotDinhNghia`), nên đây không phải sửa một dòng.
- `be/internal/tongket/sql/doc.sql` (trang Tổng kết): nhánh tìm đơn của ngày nối hoá đơn với đơn bằng
  `b.sales_order_id = o.id OR b.table_session_id = o.table_session_id`; phép nối `OR` buộc quét cả 220 nghìn đơn và loại 14,5 triệu
  cặp — **1,8 giây**, có hay không chỉ mục cũng vậy.

**Impact:**
Cả hai tăng theo số đơn đã từng bán, nên ngày đầu nhanh, vài tháng sau chậm dần mà không ai đổi code. Câu thứ nhất tệ nhất: chi phí là
*số món đem ra trong ngày × số việc trạm từng có*. Dữ liệu đo là giả; tỉ lệ bánh mỗi đơn và số đơn mỗi ngày là đoán của Claude, không
phải số của quán — con số giây sẽ khác, hình tăng thì không.

**Decision / Fix:**
T-347 (2026-11-20, Codex làm, Claude duyệt): `bang_van_hanh.sql` thêm CTE `viec_can` (việc của đơn chưa huỷ thuộc phiên chưa đóng ∪ việc
được vết `made → served` của ngày nhắc tới) và lọc `viec` sau dấu `-- khoá gom: cuối`; `doc.sql` tách phép nối `OR` thành hai nhánh
`UNION`, `counter_orders` lọc khoảng nửa mở. Kết quả không đổi: `TestI019_BangVanHanhKetQuaKhongDoiT347` ·
`TestI014_TongKetKetQuaKhongDoiT347` so bản câu đóng băng với bản mới trên cùng fixture (Claude thử: hai cách viết lại sai đều bị bắt).
Đo lại trên cùng dữ liệu ba năm (container `lean-t340-do`, ngày 2026-05-02): tổng kết **1 979 ms → 26 ms**; bảng vận hành **> 60 s
(595 s) → 530 ms**. Phần còn lại của bảng vận hành là `lich_su` nối 1 800 vết của ngày với `viec` bằng vòng lồng (≈ 3,2 triệu phép so):
tăng theo bình phương số lần đem ra **trong ngày**, không theo lịch sử. Nếu số lần đem ra mỗi ngày của quán thật lớn hơn nhiều số giả,
hướng tiếp là cho `lich_su` nối bằng băm — đụng cách `lich_su` dùng `viec`, nên là việc riêng.

**Related task:**
`T-340` (nơi thấy) · `T-347`

**Status:**
Closed 2026-11-20 (T-347)

### F-084 — Khối commit có blob tách sẵn bị dán sau khi `HEAD` đã đi tiếp: commit ghi đè thay đổi của các commit xen giữa

**Problem:**
2026-11-20 (Claude Code, T-307). §6.1 cho tách một file dùng chung bằng blob `HEAD + phần của task` rồi `git update-index
--cacheinfo`. Claude dựng blob `work/backlog.md` · `docs/product/4-fe/01-khung-fe.md` trên `b46d5bb`; trước khi chủ repo dán khối,
năm commit khác (T-351, T-348, YT-01, YT-02, T-352) vào `P4A-01`. Commit `2e0b751` mang blob cũ nên xoá khỏi lịch sử 31 dòng
backlog (dòng và entry của bốn việc) và dòng route `/khach/yeu-thich` của YT-02. Gate 9 không thấy: file nằm trong scope, chỉ nội
dung là cũ.

**Impact:**
Thay đổi đã commit của việc khác biến mất khỏi `HEAD` một cách lặng lẽ; cây làm việc che lỗi vì các phiên vẫn ghi tiếp lên bản
mới. Mọi khối có `--cacheinfo` đều có cửa sổ này, càng nhiều phiên song song trên một nhánh thì càng dễ trúng.

**Decision / Fix:**
Commit sửa dựng lại hai file bằng ghép ba chiều (gốc `b46d5bb`, bên này `36242eb`, bên kia `2e0b751`) rồi kiểm bản sửa so với
`36242eb` chỉ thêm đúng phần T-307. Từ nay khối nào có `--cacheinfo` mở đầu bằng dòng chặn
`test "$(git rev-parse HEAD)" = <mã HEAD lúc dựng blob> || { echo "HEAD đã đổi — xin Claude dựng lại khối"; exit 1; }`. Đưa dòng
ấy vào §6.1 và Gate 7 là việc của lần lặp thứ hai (`quality/review-gate.md` → *Vòng phản hồi*).

**Lần lặp thứ hai 2026-11-23** (Claude Code, KC-07 → KC-09). Khối KC-07 dựng trên nền KC-06 chưa commit: `git apply --cached` một bản
vá tính trên bản KC-06 của mười tệp, rồi `git add`, script stage sổ, `git commit`. Khối **không có dòng chặn HEAD** của F-084 và
**không dừng khi một lệnh lỗi**. Chủ repo dán khối KC-07 trước khối KC-06: bản vá không áp được lên `HEAD`, khối vẫn chạy tiếp, nên
`de96e63 KC-07` chỉ mang `kc07_test.go` cùng hai sổ. Commit kế `36e061a KC-06` `git add` cả mười tệp từ cây làm việc, nên gộp luôn mã
KC-07 (và phần `khoan-chi.tsx`/test của KC-08) vào. `HEAD` vẫn build được, nhưng migration `20261122120000_gop_kho_khoan_chi` của
KC-02 chưa commit nên test backend của `HEAD` cần nó. Gate 9 không thấy vì mọi tệp đều nằm trong scope của KC-06.
**Sửa đề xuất, chờ chủ repo duyệt** (đây là lần thứ hai nên tới lúc thành luật): khối nào ngoài `git add` thuần phải mở bằng
`set -e` và dòng chặn `HEAD`, và khối của việc đứng trên việc chưa commit phải ghi tên việc ấy trong dòng chặn — đưa vào §6.1 của
`CLAUDE.md` và Gate 7.

**Lần lặp thứ ba 2026-11-25** (Claude Code, T-315). Claude dựng khối T-315 trên `db95076`, có blob `work/backlog.md` nhưng lại
**quên dòng chặn HEAD** dù finding này đã ghi; chủ repo commit T-377 (`f8883a4`, thêm 53 dòng backlog) rồi mới dán khối, nên
`8b34435 T-315` xoá khỏi `HEAD` cả mục chi tiết T-377. Code không mất (hai việc không chung tệp nào khác), cây làm việc che lỗi như
hai lần trước. Sửa: ghép ba chiều gốc `db95076`, bên này `f8883a4`, bên kia `8b34435` — không xung đột, trả đúng 53 dòng, không bớt
dòng nào của `HEAD`. Lần thứ ba cho thấy dặn trong finding không đủ: người dựng khối quên được, nên chặn phải nằm ở **máy**, không ở
trí nhớ — vẫn chờ chủ repo duyệt đưa vào §6.1 và Gate 7.

*Chữa 2026-11-25 (T-380):* chủ repo yêu cầu sửa mọi finding còn mở — Claude đọc đó là duyệt luật đề xuất. `CLAUDE.md` §6.1 nay buộc khối có `git update-index --cacheinfo` hay `git apply --cached` mở bằng `set -e` và dòng chặn `HEAD`; Gate 7b (`scripts/check-commit-block.sh`) nhắc khi thiếu một trong hai, ca thử ở `scripts/check-commit-block.test.sh`.

**Related task:**
`T-307`

**Status:**
Closed 2026-11-25 (T-380)

### F-085 — Phép chấm dấu xanh của F-082 vẫn trượt khi NOTICE xen vào có cả số dòng và dấu cách: `psql:<stdin>:333: CHAT35_TEST_GREEN`

**Problem:**
Thấy 2026-12-03 (Claude Code, lúc kiểm TQ-08 ở repo chính): `./scripts/gate.sh` in `FAIL CHAT-35 test I-040 hoặc khoá chặn — lỗi
khác điều cần chứng minh`, dù output có cả dấu xanh lẫn câu từ chối của đường lùi. Dấu ra thành `psql:<stdin>:333: CHAT35_TEST_GREEN`
— tiền tố stderr của một NOTICE (có số dòng và dấu cách) chen trước `\echo` ở stdout. `db_check_test_green` (T-380, chữa F-082) chỉ
nhận dấu ở đầu dòng hoặc **ngay** sau dấu hai chấm (`(^|:)<dấu>_TEST_GREEN$`), nên không khớp. Đã thử lại hàm trên đúng các dòng log
(`../lean_wt/_claude_logs/main/gate-tq08.log` dòng 24539–24550): *không khớp*. Lượt gate trước đó cùng nền thì xanh.

**Impact:**
`db-check` đỏ oan cho bất kỳ task nào, tuỳ cách hai luồng xen nhau — họ lỗi "đỏ rồi chạy lại thì xanh" (`T-323`) còn một thành
viên. Bảy bước dùng hàm này: `CHAT12` · `CHAT30` · `CHAT35` · `T146` · `T175` · `T267` · `T270`.

**Decision / Fix:**
Chưa sửa. Hướng (suy luận của Claude, chưa thử): nhận cả tiền tố `psql:<stdin>:<số>: ` trước dấu — ví dụ
`(^|:|: )<dấu>_TEST_GREEN$` — thêm ca thử dòng này vào `scripts/db-check.test.sh`; hoặc tách stdout khỏi stderr khi chấm, như F-082
đã nêu. Cần task riêng trong `scripts/db-check.sh` (file còn mang thay đổi chưa commit của T-380).

*Chữa 2026-12-04 (T-396, Claude — Codex hết hạn mức, chủ repo chọn Claude tự làm):* `db_check_test_green` nhận thêm đúng tiền tố
`psql:<stdin>:<số>: ` trước dấu (`(^|:|^psql:[^:]*:[0-9]+: )<dấu>_TEST_GREEN$`), không nới thành chữ bất kỳ; `scripts/db-check.test.sh`
có ca dòng `psql:<stdin>:333: CHAT35_TEST_GREEN` (nhận) và `foo CHAT12_TEST_GREEN`, `x: CHAT12_TEST_GREEN` (từ chối).

**Related task:**
`TQ-08` (nơi thấy) · `T-380` · `F-082` · `T-396`

**Status:**
Closed 2026-12-04 (T-396)

### F-086 — Bảng dữ liệu ở `fe/` là `<table>` tự dựng, chưa có primitive bảng của shadcn như ADR-100 điểm 1 nêu

**Problem:**
Thấy 2026-12-04 (Codex rà độc lập TQ-10…12, Claude xác nhận): ADR-100 điểm 1 nói primitive giao diện, kể cả *bảng*, lấy từ
shadcn/ui; nhưng `fe/src/components/ui/` không có `table.tsx`, và tám file đang dựng `<table>` trực tiếp —
`ban/_components/theo-doi-mon.tsx`, `chu-quan/_components/van-hanh.tsx`, `combo.tsx`, `giao-viec.tsx`, `san-pham.tsx`,
`khoan-chi.tsx`, `khoi-nguoi-lam-ky.tsx`, `khoi-nguyen-lieu-ky.tsx` (`grep -rln '<table' fe/src/app fe/src/components`).

**Impact:**
Mỗi trang tự chọn padding, cuộn ngang và kiểu hàng; ở màn 390px bảng nhiều cột dễ dính chữ hay làm thẻ tràn (gặp ở TQ-13 —
sửa tại chỗ bằng `min-w-[36rem]` và `min-w-0` cho khung khối). `check-fe-rules` không bắt vì chỉ chặn bộ UI ngoài, không chặn
thẻ HTML.

**Decision / Fix:**
Chưa sửa. Hướng (suy luận của Claude, chưa thử): thêm primitive `Table` của shadcn vào `fe/src/components/ui/`, ghi một dòng §4
ở `docs/product/4-fe/01-khung-fe.md`, rồi chuyển tám chỗ trên trong một task riêng; hoặc ghi ngoại lệ vào ADR-100 nếu chủ repo
chọn giữ `<table>` thuần.

*Chữa 2026-12-04 (T-397, Claude — Codex hết hạn mức, chủ repo chọn Claude tự làm):* Claude chọn hướng thêm primitive (khớp ADR-100,
không cần ngoại lệ). `fe/src/components/ui/table.tsx` thêm bằng `npx shadcn add table`; tám file chuyển sang `Table…`, `grep '<table'`
chỉ còn trong primitive. Khung cuộn của primitive lồng trong vùng cuộn nhận focus thì không cuộn (luật `data-slot` ở `globals.css`), để
phím mũi tên vẫn cuộn được bảng; trang có CSS riêng trung hoà nowrap, chiều cao `th`, nền rê chuột. Dòng `Table` ở `01-khung-fe.md` §4.

**Related task:**
`TQ-12` (nơi thấy) · `TQ-13` · `T-397`

**Status:**
Closed 2026-12-04 (T-397)

---

### F-087 — Khối commit có `set -e` và dòng chặn `exit 1` (F-084) dán thẳng vào terminal tương tác thì đóng luôn terminal

**Problem:**
2026-12-07 (Claude Code, NV-10…NV-14). Khối §6.1 mở bằng `set -e` và
`test "$(git rev-parse HEAD)" = <sha> || { …; exit 1; }` (F-084). Chủ repo dán khối vào terminal zsh của VS Code; HEAD đã đi
tiếp (lane TQ được commit sau khi khối dựng), dòng chặn chạy `exit 1` và **đóng chính shell tương tác**: *"The terminal process
"/bin/zsh '-l'" terminated with exit code: 1"*. `set -e` cũng làm vậy khi bất kỳ lệnh nào lỗi. Chủ repo: *"mắc nhiều lần lỗi này
rồi"*.

**Impact:**
Không mất dữ liệu (khối dừng trước `git commit`), nhưng lời báo *HEAD đã đổi* biến mất cùng cửa sổ, người dán không biết vì sao
hỏng; `set -e` còn để lại trạng thái shell lạ nếu terminal không đóng. Mọi khối có `--cacheinfo` đều dính, vì Gate 7b bắt buộc
hai dòng ấy.

**Decision / Fix:**
Khối bọc trong subshell: dòng đầu `(`, dòng cuối `)`; `set -e` và `exit 1` chỉ thoát subshell, terminal sống và lời báo còn trên
màn hình (thử `zsh -i -c '( set -e; …; exit 1 ); echo sống'` in *sống*). zsh cũng chờ đủ `)` rồi mới chạy, nên dán dở không chạy
nửa khối. Hai dòng chặn của §6.1 giữ nguyên, Gate 7b vẫn khớp vì chúng vẫn là dòng riêng. Áp từ khối NV-10…NV-14. Còn mở: ghi
*"bọc khối trong `( … )`"* vào `CLAUDE.md` §6.1 (và ví dụ của Gate 7b) — cần chủ repo đồng ý vì sửa luật của 2026-11-25.

**Related task:**
`NV-10` · `NV-11` · `NV-12` · `NV-14` (nơi thấy) · `F-084`

**Status:**
Open

### F-088 — Nhiều phiên chạy `gate.sh` cùng lúc thì test backend hết giờ và Docker hết dải mạng; gate đỏ không do thay đổi

**Problem:**
2026-12-10 (Claude Code, QR-12). Cùng một cây làm việc (chỉ đổi `fe/`; `be/` có `combo_test.go` của phiên khác nên be-check
vẫn chạy), bốn lần chạy `./scripts/gate.sh` liền nhau đỏ bốn kiểu khác nhau khi tải máy 20–50 (có lúc 40 tiến trình
`gate.sh`): gói `don` · `troly` hết giờ (`timeout: context deadline exceeded`, `service-board` trả 500, mỗi ca 6–60 s; gói
ấy xanh ở lần chạy trước và lần sau; lần thứ năm, tải chỉ ≈ 7, `TestI002_DongPhienThuSuatDaRa` vẫn hết giờ ở `service-board` —
cửa vừa đổi ở `eee8745` VH-02 sáng cùng ngày, nên có thể phép đọc ấy vốn chậm sát ngưỡng chứ không chỉ do tải); test FE vượt 5 s (`thuc-don-khach.test.tsx` 8,2 s, chạy riêng 575 ms; lần khác là
`khach-qr` và hai test Nhân viên); và hook Stop báo `be-check — database không lên` vì Docker *"all predefined address pools
have been fully subnetted"* — 25 mạng `banhcuon_check_*` của các lần chạy khác còn giữ dải.

**Impact:**
Gate là bằng chứng duy nhất (§5) và luật commit đòi gate xanh, nên một task đã xong bị giữ lại hàng giờ, mỗi lần chạy lại
10–20 phút và lại cộng thêm tải cho phiên khác. Đỏ do tải trông giống hệt đỏ do lỗi thật: phải đọc log mới phân biệt được.

**Decision / Fix:**
Đã sửa 2026-12-23 theo hướng 1 (T-536, ADR-178 điểm 6): hai bộ kiểm dùng Docker (`be-check`, `db-check`) chạy lần lượt trên cả máy khi
gọi qua `verify.sh`; hook không còn chạy bộ kiểm nặng, và nội dung đã xanh không chạy lại, nên số lượt chạy cùng lúc giảm hẳn. Còn lại:
chạy thẳng `./scripts/be-check.sh` thì không xếp hàng — dùng `./scripts/verify.sh --only be`. Hai hướng kia (gate dọn mạng compose khi
bị ngắt; nới `testTimeout` FE) chỉ làm nếu còn đỏ giả sau khi đã xếp hàng. Lệnh xoá mạng Docker còn sót là của chủ repo. Thêm: be-check chạy cho một lượt chỉ đổi `fe/` là vì `be/internal/combo/combo_test.go`
đang sửa dở của phiên khác — đỏ của phiên này chặn commit của phiên kia.

**Related task:**
`QR-12` (nơi thấy), `T-536` (sửa)

**Status:**
Fixed

### F-089 — Nhiều phiên commit trong cùng một thư mục thì commit của phiên này cuốn theo index của phiên kia

**Problem:**
2026-12-10 (chủ repo kể, Claude Code ghi 2026-12-11 ở lane VH). Hai phiên dùng chung thư mục chính, tức chung một index
git. Phiên VH-20 đã `git add` file của mình; phiên T-436 chạy `git commit` ngay sau đó, nên commit `83fdd90` mang tiêu đề
*"T-436: …"* nhưng nội dung là đúng VH-20, còn file thật của T-436 (`docs/decisions.md`…) ở ngoài. Hook `post-commit`
đọc tiêu đề nên không xoá `work/scope/VH-20.txt`. Chiều ngược lại cũng hỏng: khối §6.1 mở bằng `git reset -q` thì gỡ stage
của phiên kia, rồi phiên kia commit thiếu file. Gate 9 không chặn được: nó chỉ đòi file đã stage nằm trong scope của **một**
task, mà file VH-20 vẫn nằm trong scope VH-20 đang In Progress.

**Impact:**
Lịch sử git gắn sai việc với mã task; muốn gỡ thì phải amend hoặc reset commit đã có (lệnh của chủ repo). Không gate nào báo,
vì từng commit tự nó vẫn "đúng scope". Liên quan F-088 (nhiều phiên cùng thư mục thì gate đỏ do tải) — cùng gốc là nhiều
phiên ghi vào một cây làm việc.

**Decision / Fix:**
Cách đã dùng, chạy được: lane VH đợt 2 (VH-21…VH-24, 2026-12-11) làm và commit trong worktree riêng
`../lean_wt/VH-dot2` (nhánh `VH-dot2`), index riêng nên không cuốn hay gỡ stage của ai; bốn commit, mỗi commit kiểm
`git log -1 --stat` đúng file của mình. Chưa thành luật: đề xuất chủ repo chọn có thêm vào `CLAUDE.md` §6 câu "phiên nào
commit thì làm trong worktree riêng của lane mình" hay không, và có cho Gate 9 so tiêu đề `<ID>:` với scope của file đã
stage không. Commit `83fdd90` vẫn chờ chủ repo quyết (không tự amend/reset).
2026-12-11, chủ repo chọn *"Cả luật lẫn hook"* (T-465): `CLAUDE.md` §6 thêm luật phiên tự commit làm trong worktree riêng;
Gate 8 (`scripts/hooks/commit-msg`, luật 5) từ chối subject `<MÃ>:` khi có file đã stage ngoài scope của mã ấy — đặt ở
commit-msg vì pre-commit chạy trước khi có subject. Test: `scripts/commit-msg.test.sh` tầng C. Commit `83fdd90`: chủ repo
chọn để nguyên, ghi chú ở mục VH-20 của `work/backlog_done/backlog-van-hanh.md`.

**Related task:**
`VH-20` (nơi thấy), `T-436`, `T-465`

**Status:**
Fixed

### F-090 — `npm ci` trong worktree mới từ chối vì `fe/package-lock.json` thiếu `@emnapi/runtime` · `@emnapi/core`

**Problem:**
2026-12-22 (Claude Code, khi chạy gate T-468 trong worktree mới `../lean_wt/T-468`; ghi 2026-12-23). `cd fe && npm ci` dừng vì
file lock không khớp `package.json`: `fe/package-lock.json` có gói đòi `@emnapi/runtime` (`^1.11.3`, dòng ~1815) và
`@emnapi/core` · `@emnapi/runtime` (dòng ~2027) nhưng không có mục `node_modules/@emnapi/runtime` hay `node_modules/@emnapi/core`
nào (kiểm 2026-12-23 bằng `grep`). File lock không đổi từ `2658b474` (T-349, nâng Next.js 16.4.6). Thư mục chính không gặp vì
`node_modules` cài từ trước; `npm install` sẽ sửa file lock nhưng đổi phụ thuộc thì không làm trong lane khác.

**Impact:**
`scripts/fe-check.sh` không tự cài được trong worktree mới; mọi lane làm FE trong worktree riêng (CLAUDE.md §6, F-089) phải chép
`node_modules` từ thư mục chính (`cp -Rc`), nên gate trong worktree chạy trên bộ gói của thư mục chính chứ không phải bộ file lock
ghi — bằng chứng gate yếu hơn ta tưởng. Máy build sạch (CI, triển khai pha 5) sẽ đỏ ở bước cài.

**Decision / Fix:**
Chủ repo chọn 2026-12-23 *"Mở task L1 ở Ready"*: T-529 cập nhật file lock, kiểm bằng `npm ci` trong worktree mới không chép
`node_modules`. Cho tới khi T-529 xong: chép `node_modules` như T-468 và ghi điều đó vào đoạn Bàn giao.
Đã sửa 2026-12-23 ở commit `T-529:`: chạy `npm install --package-lock-only`, `fe/package.json` và phiên bản các gói cũ không đổi;
`npm ci` qua trong worktree mới và trong container `node:24-slim`. Từ đây không cần chép `node_modules`; nhánh chưa có commit ấy thì
nhập nó trước.

**Related task:**
`T-468` (nơi thấy), `T-349` (lần cuối đổi file lock), `T-529` (sửa)

**Status:**
Fixed

### F-091 — Stop hook bị cắt ở giây 180 mà không nơi nào báo: 639/685 lượt từ 30/11 tới 15/12 không có phán quyết của gate

**Problem:**
2026-12-23 (Claude Code, lúc viết báo cáo hệ thống AI; đếm từ 156 nhật ký phiên Claude có trên máy, từ 2026-11-22). Hook Stop
có hạn 180 giây (`.claude/settings.json`). Quá hạn thì nhật ký ghi `hook_cancelled` và lượt vẫn kết thúc bình thường. Từ
2026-11-30 tới 2026-12-15 16:30 (giờ quán) có 685 lượt: 639 bị cắt, 36 kịp báo đỏ, 10 lỗi hook, **không lượt nào kịp báo
xanh**. Cả đợt đo: 713 lượt bị cắt. Nguyên nhân: `be/internal/combo/combo_test.go` sửa dở, chưa commit, nằm ở thư mục chính từ
25/11 tới 15/12, nên mọi lượt của mọi phiên phải chạy `be-check` (trung vị 266 giây trong tháng 12). Hết là nhờ lần nhập
nhánh ngày 15/12 làm thư mục chính sạch, không phải vì ai sửa.

**Impact:**
155 lượt trong quãng ấy có sửa file mà không lần nào gate chạy xong: hook bị cắt, phiên cũng không gõ tay. Lần tới có file dở
dưới `be/` hay `db/` ở thư mục chính thì lặp lại y như vậy. Rủi ro đã được đo từ 2026-11-12 (`T-324`, phần *Còn lại*: `be-check`
208 giây, vượt hạn hook) nhưng nằm trong một việc đã đóng, nên brief không in ra cho phiên nào.

**Decision / Fix:**
Đã sửa 2026-12-23 (T-536, ADR-178): ở chế độ hook gate không chạy bộ kiểm nặng nào, chỉ tra dấu đã kiểm theo nội dung; nội dung chưa
kiểm thì chặn lượt một lần và nói phải chạy gì; tới giây 150 mà chưa xong thì gate tự dừng và báo *chưa kiểm xong* thay vì để bị cắt.
Test: `scripts/gate.test.sh` ca 15. Đo lại sau một tuần: lệnh ở mục 8 của báo cáo
`docs/private/report/AI-system/bao-cao-he-thong-ai-2026-12-23.md`, `hook_cancelled` phải gần 0.

**Related task:**
`T-536` (sửa); liên quan `T-321`, `T-324`, `F-088`

**Status:**
Fixed

### F-092 — Gate chỉ chạy test cho thay đổi chưa commit: chạy ngay sau khi commit hay nhập nhánh thì luôn xanh mà không test nào chạy

**Problem:**
2026-12-23 (Claude Code, cùng báo cáo với F-091). `scripts/verify.sh` gọi `be-check`, `fe-check`, `db-check` chỉ khi `git status`
thấy thay đổi chưa commit ở vùng ấy. Từ khi các lane làm trong worktree riêng, hook Stop vẫn chấm thư mục chính, nơi không còn
gì đổi: từ 2026-12-15 16:30, 169/174 lượt hook báo xanh không chạy test nào của be, fe hay db (chỉ `go vet`, `go build`, so code
sqlc và `check-fe-rules`). Người nhập nhánh chạy lại gate theo `CLAUDE.md` §7.4 cũng gặp đúng chỗ hở này, vì nhập xong thì cây
đã sạch.

**Impact:**
Nhánh chung có thể hỏng mà gate vẫn xanh. Lần trước là F-080 (`db-check` đỏ sáu ngày trên bản đã commit); Gate 1i chỉ bịt phần
mã bất biến, không bịt chỗ hở chung này. Dòng `PASS gate` dễ bị đọc thành "test đã qua", dù mỗi dòng `SKIP` vẫn được in.
Cùng họ, ngay 2026-12-23: file mới chưa `git add` thì Gate 1b chỉ in lời nhắc (đúng ADR-003), nên phiên viết báo cáo code thấy
gate xanh; commit `b38373d3` xong thì Gate 1b đỏ ở nhánh chung cho mọi phiên, tới khi sửa ở `081bf96a`.

**Decision / Fix:**
Đã sửa 2026-12-23 (T-536, ADR-178): test xanh thì ghi dấu theo mã băm nội dung, dùng chung mọi worktree; gate nêu tên mọi phần chưa có
dấu, kể cả khi cây sạch; `./scripts/gate.sh --full` chạy nốt; hook commit từ chối code chưa có dấu; brief nêu trạng thái của bản ở
`HEAD`. Test: `scripts/gate.test.sh` ca 14, `scripts/gate-stamp.test.sh`, `scripts/commit-msg.test.sh` tầng D.

**Related task:**
`T-536` (sửa); liên quan `F-080`, `T-465`

**Status:**
Fixed

### F-093 — Danh sách "bộ kiểm đọc những file nào" viết tay thì thiếu: đổi giá ở `shop-facts.md` mà cổng vẫn nói đã kiểm

**Problem:**
2026-12-24 (Claude Code). Dấu *đã kiểm* của T-536 băm những file khai ở `scripts/gate-stamp.sh`. Người duyệt độc lập, chưa đọc lượt làm,
thử đổi file mà bộ kiểm đọc và thấy cổng vẫn PASS. Danh sách thiếu `master_plan/shop-facts.md`, `scripts/reconcile.sh`,
`scripts/check-write-paths.sh`, sáu file ở `docs/product/`, và cả ba lần tôi đoán lại sau đó cũng sai: `seed.pl` đọc thêm mục 5.3, 8.4 và 8.10;
test của `reconcile.sh` đọc gián tiếp qua script nó gọi; `db-check` chạy các khối `sh` trong tài liệu quy ước, và chúng soi cả `be/`, `fe/`.

**Impact:**
Cùng họ với F-092: xanh mà chưa kiểm. Giá, giờ bán hay một quy ước code có thể hỏng ở nhánh chung mà mọi phiên thấy *đã kiểm*.

**Decision / Fix:**
Đã sửa 2026-12-24 (T-547, ADR-178 *Sửa đổi*). Bài học dùng lại được: đừng đọc code rồi liệt kê file nó đọc. Chép đúng những file đã khai
sang một repo trống rồi chạy bộ kiểm ở đó; thiếu file nào thì nó tự nói. `./scripts/gate-stamp.sh export <phần> <thư mục>` dựng bản chép
ấy. Phép canh mới cũng phải bị thử bằng cách phá: bỏ từng dòng khai cho thấy `audit` bản đầu bỏ sót mọi đường dẫn đứng ngay sau dấu `"`.

**Related task:**
`T-547` (sửa); liên quan `T-536`, `F-092`

**Status:**
Fixed

### F-094 — Backend viết mốc giờ theo múi giờ của máy đang chạy, không theo múi giờ quán

**Problem:**
2026-12-24 (Claude Code, T-539). `be/cmd/server/main.go` đưa `BANHCUON_SHOP_TZ` cho kết nối database nhưng không đặt cho Go. Trường nào PostgreSQL dựng JSON thì mang
`+07:00`; trường nào Go tự viết thì theo giờ của máy. Mọi máy từ trước tới nay ở giờ Việt Nam nên không ai thấy; chạy test trên Linux giờ UTC thì
`TestI004_DonGapDungDauHangVaDemVaoLuot` và `TestI018_MoiCuaSuaCoVet/don/needed_at` đỏ.

**Impact:**
Chưa sai số nào: hai chuỗi là cùng một thời điểm, và các chỗ frontend đã xem đều đổi giờ bằng múi giờ nêu rõ. Nhưng máy chủ thuê thường để UTC, nên tới lúc triển
khai (T-109) thì phản hồi API lẫn hai kiểu viết, và chỗ nào so mốc bằng chuỗi hay cắt chuỗi để lấy ngày sẽ sai. `be-check.sh` đang ghim múi giờ quán, nên CI
không thấy điều này.

**Decision / Fix:**
2026-12-25 (Claude, T-549): `DatMuiGio` ở `be/internal/platform/postgres/` đặt múi giờ quán cho cả tiến trình; hai chương trình ở `be/cmd/` gọi nó trước khi mở
kết nối, `testhelper` gọi nó trước ca test đầu tiên. `be-check.sh` thôi ghim múi giờ, nên máy của GitHub (UTC) canh lỗi này ở mỗi lượt đẩy.

**Related task:**
`T-549` (sửa); liên quan `T-539`, `T-109`

**Status:**
Fixed

### F-095 — `… | grep -q` dưới `pipefail` trả sai khi bên trái còn đang ghi

**Problem:**
2026-12-25 (Claude Code, T-549 rồi T-569). `grep -q` thoát ngay khi thấy chữ cần tìm; bên trái còn ghi thì gãy ống, và `pipefail` lấy mã lỗi ấy làm kết quả cả ống. Có khớp mà đọc thành
không khớp. Chuỗi ngắn gần như không gặp; chuỗi dài hay máy tải nặng thì gặp.

**Impact:**
Hai chiều. Test đỏ ngẫu nhiên: `commit-msg.test.sh`, `gate.test.sh` đỏ một lượt, chạy lại xanh. Cổng cho qua: `scripts/hooks/commit-msg` hỏi "có file code không" bằng ống này, nên
commit 3000 file code chưa kiểm lọt 5/5 lần thử.

**Decision / Fix:**
Hỏi một biến thì viết `grep -q mẫu <<<"$biến"`; hỏi đầu ra của lệnh thì `[ -n "$(lệnh | grep mẫu)" ]`. Đừng thay bằng `grep mẫu >/dev/null`: grep của GNU cũng thoát sớm khi đầu ra là
`/dev/null`. Đã đổi mọi chỗ trong `scripts/` ở T-569, có ca test cho hook.

**Related task:**
`T-569`; liên quan `T-549`

**Status:**
Fixed

### F-097 — Bản thử HTML có CSS, JS hay ảnh để file rời thì mở ở Chrome của chủ repo ra trắng, còn máy kiểm vẫn xanh

**Problem:**
2026-12-29 (Claude Code, T-585, T-586). `open -a "Google Chrome" <file>` chỉ cho Chrome quyền đọc đúng file ấy (dấu `com.apple.macl` nằm trên file), khi Chrome chưa được cấp quyền vào thư mục Desktop. File
nằm cạnh bị chặn. Playwright chạy từ terminal đã có quyền nên không gặp, kể cả khi dùng chính Google Chrome.

**Impact:**
Chủ repo báo hai lần, *"chỉ nhìn thấy chữ"* rồi *"không xem được"*. Lần đầu Claude kiểm bằng Chrome chạy từ terminal, thấy đủ, nên kết luận sai là lỗi thẩm mỹ.

**Decision / Fix:**
Bản thử để chủ repo mở phải là **một file tự đứng**: CSS, JS, ảnh nằm trong file, link sang trang khác cũng ở trong chính file ấy. Nguồn nhiều file thì có bước gói, mẫu ở
`docs/product/4-fe/thiet_ke/styke/nhan-vien/nguon/dong-goi.py`. Khi kiểm thì chặn mọi yêu cầu ngoài file đang mở (`page.route`).

**Related task:**
`T-588` (sửa); liên quan `T-585`, `T-586`

**Status:**
Fixed

### F-098 — Hiện lại combo, bán lại món thì số suất mỗi ngày đếm cả những ngày đã ẩn, đã ngừng

**Problem:**
2026-12-30 (`duyet` nêu khi duyệt SMN-13, Claude Code đọc lại code; `f098.sh` ở SMN-19 dựng lại được, 2026-12-31: đang ngừng thì có ngày ngừng, bán lại là cột ấy trống). `be/internal/tongket/sql/mon_moc.sql` lấy ngày ngừng từ `discontinued_at`, `hidden_at` **hiện tại**. Bán lại (ADR-126) hay
hiện lại (SMN-13) xoá mốc ấy, nên khoảng nghỉ ở giữa bị coi là ngày có bán.

**Impact:**
Phép đo cải tiến (`so_do.go`, `benMon`) và báo cáo món theo kỳ (`mon_ky.go`) chia cho thừa ngày: suất mỗi ngày thấp giả, có thể ghi món "xuống". Tiền, đơn và kho không bị ảnh hưởng.

**Decision / Fix:**
Chưa sửa. Hướng đề nghị: đọc các khoảng nghỉ từ `record_revision` (mốc ngừng, ẩn ở `before_image`, `after_image`) rồi trừ những ngày ấy khỏi mẫu số.

**Related task:**
`T-612` (sửa); SMN-13 (`work/backlog-soan-menu.md`); liên quan `T-310`

**Status:**
Open

### F-099 — Cửa đọc gồm nhiều câu thì mỗi câu thấy một bản dữ liệu khác

**Problem:**
2026-12-31 (Claude Code, SMN-19). `GET /menu` chạy hàng trăm câu trong một giao dịch, nhưng mức mặc định của Postgres cho mỗi câu thấy bản mới nhất. Chủ quán ẩn hay bật lại một lựa chọn đúng lúc ấy thì khách nhận
409, mã mà hợp đồng của cửa không có; đổi giá đúng lúc ấy thì menu trộn giá cũ với giá mới.

**Impact:**
Khách mở menu gặp lỗi khi chủ quán đang lưu. Menu càng nhiều món thì càng dễ gặp, vì lượt đọc càng dài.

**Decision / Fix:**
Lượt đọc gồm nhiều câu mà các câu phải khớp nhau thì mở bằng `postgres.SnapshotContext`. Đã dùng cho `GET /menu`, `GET /menu-drafts`; test giữ: `TestI013_MenuLaMotBanDuChuQuanLuuXenGiua`.

**Related task:**
SMN-19 (sửa); liên quan `T-610`

**Status:**
Fixed

### F-100 — `GET /menu` còn một khe rất hẹp trả 409 khi chủ quán vừa bán lại món

**Problem:**
2027-01-02 (Claude Code, lượt duyệt T-610; có từ trước T-610). `record_revision.revised_at` ghi bằng `clock_timestamp()`, còn `doc_mon.sql` lấy mốc là `now()`, tức lúc mở giao dịch. Chủ quán bán lại món và lưu xong đúng vào khe giữa lúc
lượt đọc mở giao dịch và câu đọc đầu tiên thì danh sách thấy món đang bán, hàm giá lại thấy món đang ngừng. Đã dựng lại khi sửa menu trong cùng giao dịch; ca hai kết nối thật là suy từ code, chưa dựng lại.

**Impact:**
Một khách mở menu đúng khe ấy nhận 409 `menu_item_discontinued`, mã mà hợp đồng của cửa không có; mở lại là được. Không sai tiền.

**Decision / Fix:**
Chưa sửa. Hướng đề nghị: chốt bản dữ liệu ngay khi mở giao dịch, hoặc lấy mốc đọc sau câu đầu tiên.

**Related task:**
T-610 (thấy); liên quan F-099

**Status:**
Open
