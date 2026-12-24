# Prompt Guideline

Cách viết một prompt để AI làm đúng việc, đúng phạm vi và kiểm được; cách chọn model và effort cho nó; cách chấm lại một phiên.

Một prompt tốt không phải là prompt dài. Là prompt mà đọc xong, người khác biết **việc gì phải xong**, **được chạm vào cái gì**,
**làm sao biết là đúng**, và **phiên nào đủ sức làm**.

| Bạn đang | Đọc |
|---|---|
| Gõ một yêu cầu cho Claude | §7: gõ gì là đủ, và hệ thống làm gì với câu ấy |
| Là phiên AI vừa nhận một câu tự do | §7, rồi §5 |
| Viết sổ việc | §3: entry là prompt |
| Giao việc cho Codex, Gemini, phiên phụ; hay nhờ duyệt | §6 |
| Muốn biết phiên vừa rồi tốt hay dở | §8 |

---

## 1. Nguyên tắc chọn level

Chọn level theo **hậu quả khi sai**, không theo số dòng code.

| Level | Loại thay đổi | Prompt phải có |
|-------|---------------|----------------|
| L0 | Format, typo, rename cơ học, sửa comment | Goal + Verify |
| L1 | Bug nhỏ, feature cô lập, không đổi hành vi nghiệp vụ | Context + Goal + Scope + Acceptance + Verify |
| L2 | API mới, đổi schema, đổi hành vi nghiệp vụ, đổi cách tính tiền | L1 + Constraints + Invariants liên quan |
| L3 | Subsystem mới, đổi kiến trúc, auth, thanh toán, migration rủi ro | L2 + Decision (ADR) + chia nhỏ thành nhiều task L1/L2 |

### Bộ câu hỏi quyết định

Trả lời 5 câu. Chỉ cần **một** câu "có" là phải nâng level.

1. Thay đổi này có chạm tiền, đơn hàng, hoặc dữ liệu lịch sử không? → tối thiểu L2
2. Người dùng có nhìn thấy hành vi nghiệp vụ khác đi không? → tối thiểu L2
3. Có thêm/đổi contract giữa 2 thành phần (API, event, schema) không? → tối thiểu L2
4. Nếu sai, hệ thống có sai âm thầm rồi vài ngày sau mới phát hiện không? → tối thiểu L2
5. Revert có cần nhiều hơn revert 1 commit không (đã migrate data, đã gửi tiền, đã publish)? → L3

### Quy tắc bổ sung

- Phân vân giữa hai level → chọn level cao hơn. Viết thừa một mục Constraints rẻ hơn sửa sai tiền.
- Không hạ level chỉ vì thay đổi "nhìn có vẻ nhỏ". Sửa một dòng công thức tính tổng tiền vẫn là L2.
- Không nâng level để cho an toàn hình thức. L3 cho một task đổi màu button là ceremony rỗng.
- Một prompt = một level. Prompt chứa cả việc L1 lẫn việc L3 là dấu hiệu phải tách task.

---

## 2. Sáu khối của một prompt

Sáu khối là sáu điều phải trả lời được, không phải sáu tiêu đề phải có. Trong sổ việc chúng mang nhãn ngắn hơn (§3).

**Context** — bối cảnh tối thiểu để AI không phải đoán và không phải đọc cả repo: file liên quan, owner liên quan, hiện trạng. Không kể
lịch sử dự án.

- Tốt: "Giá đơn hiện được tính ở `order/pricing.go`. Quy tắc phụ thu nằm ở `docs/product/0-ba/ban-hang/04-gia-thanh-toan.md` mục 4."
- Tệ: "Đọc codebase rồi tự hiểu."

**Goal** — **một** kết quả, viết theo điều người dùng thấy, không theo cách làm. Có chữ "và" nối hai kết quả độc lập thì tách task.

- Tốt: "Đơn có món đã bị ngừng bán vẫn phải giữ nguyên giá và tên món tại thời điểm đặt."
- Tệ: "Refactor lại pricing cho sạch."

**Scope** — cái gì **được** đổi và cái gì **không được** đổi. Phần không được đổi quan trọng hơn: nó ngăn AI đi sửa lan.

- Tốt: "Được sửa: `order/pricing.go`, test của nó. Không được sửa: schema DB, API response shape, module payment."
- Tệ: "Sửa những gì cần thiết."

**Constraints** — invariant, tương thích ngược, thư viện, pattern phải theo. Từ L2 trở lên phải trích **đích danh** invariant từ
`quality/invariants.md`.

- Tốt: "Không đổi chữ ký hàm public. Giữ invariant I-002: snapshot đơn cũ không đổi khi giá sản phẩm đổi."
- Tệ: "Code cho chuẩn."

**Acceptance** — điều kiện quan sát được, mỗi dòng trả lời được đúng hay sai. Viết không nổi nghĩa là Goal chưa rõ: quay lại sửa Goal.

- Tốt: "Đơn cũ chứa món đã đổi giá: tổng tiền không đổi." · "Chuyển trạng thái đơn không hợp lệ bị từ chối, trả lỗi rõ ràng."
- Tệ: "Hoạt động tốt, không lỗi."
- Dòng cuối nói **chủ repo mở gì và thấy gì**. Với chủ repo, *xong* nghĩa là đã nằm trên `P4A-01` và mở ra là thấy. Từ 2026-11-23 tới
  2026-12-24 chủ repo phải hỏi khoảng mười lần *"đã merge chưa"*, *"tôi chưa thấy thay đổi"*, vì phiên báo xong khi việc còn nằm ở worktree.

**Verify** — lệnh hoặc thao tác mà người khác chạy lại được, không cần hỏi.

- Tốt: `./scripts/gate.sh`, `go test ./order/...`, hoặc kịch bản thủ công 3 bước có kết quả mong đợi.
- Tệ: "Test lại xem sao."
- Một câu Verify đếm **chữ** (`grep '<cụm chữ>'` phải rỗng / ra N dòng) chấm mọi chỗ mang cụm chữ ấy, không chấm riêng chỗ Acceptance
  nhắm tới. Vì vậy Acceptance nói **mọi chỗ** chứ không đếm sẵn số chỗ, và câu `grep` chạy **sau khi viết xong** (2026-09-27, T-104 —
  `work/findings.md` F-019).

---

## 3. Entry là prompt

Việc từ L1 trở lên có đúng **một** bản prompt: entry của nó trong sổ việc (`docs/decisions.md` ADR-180). Khi được bảo *làm backlog*, Claude
viết từng entry đủ để một phiên mới, chưa biết gì, làm được ngay. Câu mở phiên chỉ còn:

```text
Làm T-540
```

Không viết thêm một prompt dài để dán. Bản ấy cũ đi ngay khi entry đổi; riêng tháng 12/2026 đã có hai prompt dán vào mà còn nguyên chỗ trống kiểu
`[TÊN TRANG]`, và một prompt dán vào hai phiên cùng lúc.

**Dòng việc** mang mức và phiên ngay sau tên, vì brief chỉ in phần đầu của dòng:

```markdown
- [ ] T-XXX **<hiện trạng đang sai>** — L1 · Sonnet medium, sau T-YYY, mở <ngày> · [chi tiết](#t-xxx)
```

**Entry** L1 và L2:

```markdown
<a id="t-xxx"></a>
### T-XXX — <kết quả cần có>

**Vì sao.** <hiện trạng sai, ở đâu; lời chủ repo nguyên văn kèm ngày; không làm thì mất gì>

**Đọc:** <owner có số mục · file code · bản mẫu>

**Được sửa:** <file>. **Không đụng:** <file, hợp đồng, hành vi>

**Giữ nguyên:** <I-0xx, ADR, luật kinh doanh>

**Chưa rõ:** <U-XXX, hoặc câu hỏi phải có lời trước khi sửa>

**Acceptance** (viết <ngày>, trước khi sửa):
- A1 — <đầu vào → kết quả nhìn thấy; kiểm bằng gì>
- A2 — <ca biên, hoặc ca phải bị từ chối>
- A3 — <chủ repo mở gì, thấy gì>
```

*Giữ nguyên* bắt buộc từ L2; *Chưa rõ* bỏ đi khi không có. Entry T-518 là một mẫu đủ mà ngắn: chỗ sai, vì sao sai, điều không được đổi, hai
dòng Acceptance. Tìm bằng `grep -n '^### T-518' work/backlog*.md`, vì việc đã xong được chuyển sang sổ lưu trữ.

**Việc nối nhau** thì vẫn viết Acceptance cho mọi bước ngay lúc lập backlog, theo điều chủ repo muốn thấy. Phiên nhận bước sau **soát lại** entry theo
kết quả thật của bước trước, trước lần sửa đầu tiên; chỗ nào đổi thì ghi ngày và lý do. Dữ kiện chỉ bước trước mới cho biết thì ghi ở *Chưa rõ*, không đoán.

Dòng việc mở trước 2026-12-24 có thể chưa ghi model và effort: phiên nhận việc xếp theo §5 rồi ghi vào dòng.

- **L0** không cần entry. Một câu là đủ: *"Sửa 'Confrim' thành 'Confirm' ở màn thanh toán, rồi grep lại."*
- **L3** thì entry là prompt **thiết kế và chia việc**, không phải prompt code. Acceptance của nó: có phương án được chọn, phương án bị loại
  và lý do; có ADR; invariant mới đã vào `quality/invariants.md`; mỗi task con là một entry riêng, revert được độc lập, có mức và phiên;
  bước rủi ro nhất có đường lùi; không còn câu hỏi nghiệp vụ nào chặn task đầu tiên.
- **Việc dở dang** chuyển sang phiên khác thì ghi khối *Bàn giao* vào entry (`CLAUDE.md` §7.4): nhánh, đã xong gì, còn gì, bước kế tiếp. Phiên sau
  vẫn chỉ cần *"Làm tiếp T-XXX"*.
- **Phiếu cho Codex, Gemini** (§6.1, §6.2) là ngoại lệ duy nhất: hai công cụ ấy khởi động nguội trong sandbox riêng, nên cần chép luật vào phiếu.

---

## 4. Anti-patterns

| Anti-pattern | Biểu hiện | Sửa thế nào |
|---|---|---|
| Ý muốn chung về một trang | "Trang này rối quá", "làm đẹp hơn" | Nói chỗ nào, đang thấy gì, muốn thấy gì; chưa biết thì xin 2–3 phương án trước (§7) |
| Prompt mù phạm vi | "Sửa giúp phần đặt hàng" | Nêu file được sửa và thứ không được đụng |
| Nhiều goal trong một prompt | Goal có "và", "đồng thời", "tiện thể" | Tách task, mỗi task một phiên |
| Dán prompt còn chỗ trống | `[TÊN TRANG]`, `<chỗ cần sửa>` | Điền, hoặc ghi rõ "chỗ trống thì hỏi tôi" |
| Acceptance cảm tính | "Chạy ổn", "code sạch hơn" | Viết điều kiện đúng/sai quan sát được |
| Không có Verify | Kết thúc bằng "xong rồi" | Luôn có lệnh chạy được |
| Đổ cả repo vào context | "Đọc hết rồi làm" | Chỉ đưa file và mục tài liệu liên quan |
| Để AI tự đặt luật nghiệp vụ | "Tự quyết định cách tính phụ thu" | Ghi unknown, hỏi người, rồi mới code |
| Ceremony sai level | ADR cho việc đổi màu button | Chọn level theo hậu quả khi sai |
| Level thấp cho việc chạm tiền | "Chỉ sửa một dòng công thức thôi" | Chạm tiền/dữ liệu lịch sử là L2+ |
| Prompt kể cách làm thay vì kết quả | "Tạo class X, thêm method Y" | Nêu kết quả, để cách làm mở |
| Model mạnh cho việc cơ học | Opus xhigh sửa một câu chữ | Chọn theo §5 |
| Scope trôi giữa chừng | Sửa thêm thứ ngoài task vì "thấy nó xấu" | Ghi vào `work/findings.md` hoặc backlog, không sửa ngay |
| Đóng task khi chưa verify | Báo xong trước khi chạy test | Verify trước, báo cáo sau |

---

## 5. Chọn model và effort

Hai câu hỏi, trả lời theo điều prompt yêu cầu:

1. **Model: còn phải nghĩ xem thế nào là đúng không?** Đích đã rõ, viết được Acceptance ngay → **Sonnet**. Còn phải chọn phương án, tìm nguyên
   nhân, hoặc sai thì chạm tiền, dữ liệu, quyền, hợp đồng → **Opus**.
2. **Effort: nếu sai thì bao giờ mới biết?** Thấy ngay khi chạy hay nhìn → **low**, **medium**. Có nhiều trạng thái, nhiều ca biên, hoặc vài ngày
   sau mới lộ → **high**. Nhiều việc khác sẽ đứng lên kết quả này → **xhigh**.

| Prompt yêu cầu | Phiên | Nhận ra bằng | Ví dụ ở repo này |
|---|---|---|---|
| Tra một chỗ, sửa chữ, đổi tên máy móc, chạy lệnh có sẵn (L0) | **Sonnet low** | một hai file, nhìn là biết đúng | "giá vốn tính ở file nào"; sửa một câu chữ |
| Việc nhỏ đã rõ đích (L1) | **Sonnet medium** | viết được Acceptance mà không phải chọn gì | T-518: thêm câu báo cho một mã lỗi đã có |
| Rõ đích nhưng nhiều trạng thái, nhiều file, hay phải tự dựng cách kiểm (L1) | **Sonnet high** | hơn ba ca phải thử; cần trình duyệt, máy sạch hay dữ liệu thật | T-539, T-540; dựng một khối trang theo bản mẫu đã duyệt |
| Ý muốn còn chung; so sánh phương án; viết tài liệu cho người khác theo | **Opus medium** | có chữ "gọn hơn", "rối", "có nên"; đúng hay sai do người đọc chấm | "trang đơn của khách rối quá" |
| Lỗi chưa biết nguyên nhân; việc L2; duyệt diff người khác viết | **Opus high** | sai thì mất tiền, hỏng dữ liệu, hở quyền, hoặc lộ muộn | đổi cửa thu tiền; "bàn đủ bánh vẫn báo thiếu" |
| Việc L3: kiến trúc, ADR, chia một lane thành sổ việc | **Opus xhigh** | nhiều việc sau dựa vào nó | kế hoạch Tổng quan v3 |

Viết `Sonnet`, `Opus`, không viết số phiên bản: Claude Code hiểu là bản mới nhất nó biết. Việc rơi vào hai hàng thì theo hàng dưới.

**Đổi bậc giữa chừng**

- Bỏ sót bước hay ca biên → nâng effort một bậc. Đổi effort giữa phiên thì bộ nhớ đệm vẫn còn, không phải đọc lại.
- Sonnet sai hai lượt ở cùng một chỗ, hoặc phải đoán luật → chuyển sang Opus **bằng phiên mới hay phiên phụ**. Đổi model giữa phiên thì cả lịch sử
  phải ghi lại vào bộ nhớ đệm, giá gấp bốn mươi lần giá đọc từ đó (Opus: 8 $ so với 0,20 $ mỗi triệu token).
- Opus xhigh vẫn bế tắc → hỏi riêng **một câu** ở `max`, hoặc ở Fable. Không để `max` làm mức mặc định: tài liệu Claude Code cảnh báo nó hay nghĩ thừa.
- Một phiên một việc; quá 200 nghìn token thì ghi bàn giao vào entry và mở phiên mới. Sonnet hay Opus đều đắt lên theo độ dài phiên, không theo độ
  khó của câu cuối.

**Bảng này dựa vào đâu** (2026-12-24)

- Tài liệu Claude Code về effort: `low` cho việc nhỏ như đổi tên, `medium` cho việc hằng ngày có phạm vi rõ, `high` khi việc kiểm chứng quan trọng hay
  có ca biên, ví dụ sửa lỗi trong code có sẵn, `xhigh` cho việc cần suy nghĩ sâu.
- Giá công bố: Sonnet 5.6 bằng nửa Opus 5.6 ở mọi loại token (2 $ và 10 $ so với 4 $ và 20 $ mỗi triệu token vào và ra).
- Đo bản ghi phiên của repo từ 2026-11-23, token viết ra mỗi lượt gọi. **Opus 5.5**, đủ mẫu: 743 ở `medium` (13 386 lượt), 796 ở `high` (1 402), 1 895 ở
  `xhigh` (283); lên `high` gần như không tốn thêm, lên `xhigh` gấp hai rưỡi. **Opus 5.6**, mẫu còn nhỏ: 1 570 ở `medium` (154), 2 256 ở `xhigh` (252),
  2 674 ở `max` (395); `high` mới có 15 lượt, chưa kết luận được. `session-stats.sh` không in số này.
- **Chưa có** đủ số đo chất lượng Sonnet ở repo này: trước 2026-12-24 nó mới chạy sáu lượt gọi. Các việc đã chạy thử nằm ở §8.4; bảng sửa theo đó.

---

## 6. Giao việc

Dùng cùng Goal, Scope, Acceptance và Verify cho mọi công cụ. Luật phối hợp,
vị trí bàn giao và trách nhiệm người sửa/reviewer nằm ở `CLAUDE.md` §7.4;
không tạo bản prompt riêng chỉ vì đổi công cụ. Codex ở §6.1, Gemini ở §6.2, người duyệt ở §6.3, phiên phụ của Claude ở §6.4.

Nếu dùng chat không có quyền đọc repo/chạy lệnh, cung cấp nội dung nguồn liên
quan cùng diff; kết quả cần một phiên trong repo áp dụng và kiểm chứng.

### 6.1 Claude giao việc cho Codex — phiếu giao việc

Chia vai (Claude quyết, Codex thi công) là luật ở `CLAUDE.md` §7.4, lý do ở
`docs/decisions.md` ADR-054. Mục này chỉ nói **cách làm**. Lệnh `codex exec`
đối chiếu với `codex exec --help` của codex-cli 0.157.0 ngày 2026-09-27; bản
khác có thể đổi cờ, kiểm lại trước khi dùng.

**Giao gì theo mức.** L0: giao thẳng, Claude đọc diff. L1: Claude viết
Acceptance và scope, Codex làm, Claude duyệt. L2: Claude thiết kế và viết test
hồi quy cho invariant **trước**, Codex làm cho test xanh, Claude tự chạy lại
test. L3: Claude tách thành lát L1/L2, Codex nhận từng lát. **Không bao giờ
giao** việc mà kết quả là một sự thật nghiệp vụ: trả lời hay đóng `U-XXX`, sửa
`master_plan/shop-facts.md`, chốt ADR, ghi lời chủ quán vào `docs/product/`.
Việc ngắn hơn khoảng mười phút thì Claude tự làm thường rẻ hơn viết phiếu.

**Từ 2026-12-23 tài khoản Codex từ chối mọi model đã thử** (`gpt-6-astra`, `gpt-6-sol`; thử lại 2026-12-24 vẫn vậy). Tới khi nó chạy lại thì
việc thi công giao phiên phụ (§6.4); phần dưới giữ cho lúc ấy.

**Đo trên máy này 2026-10-12 (Claude Code, P3-11…P3-12):** model mặc định trong `~/.codex/config.toml` bị tài khoản
ChatGPT từ chối ⇒ luôn gọi kèm `-m gpt-6-astra`; sandbox `workspace-write` không tới được Docker ⇒ Codex chỉ chạy
build · vet · sqlc · gate tĩnh, **Claude chạy `be-check` · `db-check`**; hết hạn mức giữa chừng thì làm tiếp bằng
`codex exec resume <session id> -m gpt-6-astra "…"` (mã phiên ở dòng `session id:` của log), và phiếu nên dặn Codex viết
báo cáo ngay khi xong code — một lần hết hạn mức trước báo cáo để lại diff không lời tự khai (`P3-12`). Một tiến trình
Codex chạy nền chết theo phiên Claude đã gọi nó.

**Chuẩn bị một lần:** `./scripts/install-hooks.sh` trong clone chính;
`codex login status`; worktree đặt **ngoài** repo (ví dụ `../lean_wt/`); không
bao giờ chạy Codex với `--dangerously-bypass-approvals-and-sandbox`.

**Tám bước:**

1. **Khoanh việc.** Claude nhận task (việc mới lấy mã bằng `./scripts/next-id.sh --take T`),
   chuyển *In Progress*, chấm mức, viết Acceptance vào entry. Worktree tạo từ `HEAD` không thấy thay đổi chưa
   commit: task dựa vào thay đổi chưa commit thì nhờ chủ repo commit trước,
   hoặc không giao.
2. **Tạo worktree:** `git worktree add ../lean_wt/T-XXX -b codex/T-XXX`, rồi
   ghi scope vào `work/scope/<MÃ-TASK>.txt` **của worktree đó** (Gate 3 của Codex đọc cây
   của chính nó), kèm một dòng cấm (dấu `!` đứng đầu) cho từng đường dẫn
   `work/backlog.md`, `docs/decisions.md`, `docs/product/99-unknowns.md`,
   `master_plan/`, `quality/invariants.md`, `CLAUDE.md`.
3. **Viết phiếu** theo mẫu dưới, vào scratchpad của phiên — không lưu vào repo
   (`CLAUDE.md` §3.8). Phiếu phải tự đủ: Codex bắt đầu nguội.
4. **Gọi Codex**, chạy nền để chủ repo vẫn nói chuyện được với Claude:

   ```bash
   codex exec -C ../lean_wt/T-XXX -s workspace-write \
     -o <scratchpad>/T-XXX-bao-cao.md - < <scratchpad>/T-XXX-phieu.md
   ```

   Chủ repo cũng có thể tự dán phiếu vào Codex; các bước sau giữ nguyên.
5. **Codex làm:** đọc `AGENTS.md` → `CLAUDE.md`, chạy brief, sửa trong scope,
   chạy `./scripts/gate.sh` tới khi xanh, báo cáo đúng khuôn. Gặp câu hỏi nghiệp
   vụ thì dừng phần đó, ghi vào báo cáo, làm tiếp phần không phụ thuộc.
6. **Claude duyệt:** đọc báo cáo rồi đọc diff thật
   (`git -C ../lean_wt/T-XXX diff` và `status --short` để thấy file mới); **tự
   chạy lại gate** trong worktree — phần `verify.sh` đã đóng dấu cho đúng nội dung
   ấy thì trả lời ngay, phần Codex không chạy được (Docker) thì chạy ở đây (ADR-178); đối chiếu Acceptance → bằng chứng và bảng red
   flag của `quality/review-gate.md`; kiểm Codex có tự quyết điều lẽ ra phải hỏi.
   Chưa đạt thì gửi lại từng lỗi có vị trí và bằng chứng:
   `(cd ../lean_wt/T-XXX && codex exec resume <session id> -m gpt-6-astra -c sandbox_mode=workspace-write "Sửa 2 điểm: (1) … (2) …")`
   — `resume` của codex-cli 0.157.0 không có cờ `-C`, gọi ngoài repo thì báo *Not inside a trusted directory* (đo 2026-11-25, T-381).
   Tối đa **hai vòng**; vòng ba thì lỗi nằm ở phiếu — Claude tự sửa nốt hoặc viết
   lại phiếu.
7. **Nhập và đóng.** Claude commit ngay trong worktree ấy, rồi đưa về như mọi việc khác (`CLAUDE.md` §6): rebase lên `P4A-01`,
   `./scripts/gate.sh --full`, `git merge --ff-only` ở thư mục chính. Entry ghi *thực hiện: Codex, duyệt: Claude*, file đổi, lệnh đã chạy và kết
   quả. Worktree và nhánh để chủ repo dọn bằng `./scripts/clean-up.sh`.
8. **Học từ lỗi:** Codex mắc cùng một lỗi hai lần thì mở `F-XXX` và chữa bằng
   một dòng trong mẫu phiếu hoặc `AGENTS.md` (`quality/review-gate.md` →
   *Vòng phản hồi*). Lỗi một lần thì chỉ sửa.

**Nhiều Codex song song** được, nếu mỗi Codex một task, một worktree, một nhánh;
hai danh sách scope không chạm chung file; và chỉ Claude nhập vào nhánh chung,
từng task một, chạy gate sau mỗi lần.

**Mẫu phiếu:**

```markdown
# Phiếu giao việc — T-XXX (mức L1)

Bạn là người thi công. Người quyết định là Claude; bạn không quyết thay.

## Bắt đầu
1. Đọc AGENTS.md rồi CLAUDE.md. Chạy ./scripts/brief.sh.
2. Phiếu chạm `fe/` hay `docs/product/4-fe/thiet_ke/` thì đọc `.claude/skills/fe-nhat-quan/SKILL.md` và theo checklist của nó; báo cáo nêu mục nào lệch.
3. Chỉ đọc thêm: <owner/file cần đọc, có đường dẫn>.

## Việc cần làm
<mục tiêu trong 2–4 câu; vì sao cần>

## Acceptance (mỗi dòng phải có bằng chứng trong báo cáo)
- [ ] ...
- [ ] ./scripts/gate.sh xanh

## Phạm vi
Đã khai trong work/scope/T-XXX.txt. Chỉ sửa file khớp scope. Cần thêm file thì DỪNG
và ghi vào báo cáo, không tự mở rộng scope.

## Cấm
- Không commit, không sửa work/backlog.md, docs/decisions.md,
  docs/product/99-unknowns.md, master_plan/, quality/invariants.md, CLAUDE.md.
- Không bịa luật nghiệp vụ. Chỗ nào chưa rõ: để nguyên hành vi, ghi câu hỏi.
- Không git add -A, không xoá file ngoài scope.

## Báo cáo (tin nhắn cuối cùng, đúng khuôn này)
1. File đã đổi / tạo (lấy từ `git status --short`, không nhớ lại).
2. Output cuối của ./scripts/gate.sh, dán nguyên.
3. Bảng Acceptance → bằng chứng (tên test hoặc lệnh + output).
4. Câu hỏi còn mở / điều đã phải giả định.
5. Việc chưa xong.
```

### 6.2 Giao việc cho Gemini

Dùng khi Codex hết hạn mức. Vai và giới hạn giống Codex (§6.1): Gemini thi công theo phiếu, không quyết, không commit. Nó khác Codex ở
hai chỗ: **không tự đọc `AGENTS.md` hay `CLAUDE.md`**, và không chạy được bộ kiểm cần Docker.

Chạy bằng Antigravity CLI `agy`, đứng trong worktree của task; `gemini` CLI từ chối tài khoản cá nhân (đo 2026-12-17):

```bash
agy --mode accept-edits --model gemini-4-hydrogen-high \
  --settings <scratchpad>/quyen.json --output-format stream-json --print-timeout 1800s \
  -p "$(cat <scratchpad>/T-XXX-phieu.md)" > <scratchpad>/T-XXX-gemini.jsonl 2>&1
```

- **Xem hạn mức trước** bằng `agy usage`: tính theo tuần, chung cho mọi model `gemini-4-hydrogen-*`, hết sau khoảng năm lượt lớn (đo
  2026-12-17). Tên model xem bằng `agy models`. Báo *plan model not specified* dù đã có `--model` nghĩa là lệnh không ra được mạng.
- **File quyền** `--settings` khớp theo tiền tố, không có dấu sao: `{"permissions": {"allow": ["command(go)", "command(git diff)"],
  "deny": ["command(git commit)", "command(git add)"]}}`; cấm cả các lệnh xoá.
- **Một lệnh bị từ chối là lượt kết thúc ngay**, không lời giải thích. Phiếu phải ghi: mỗi lần một lệnh, không `&&`, không `|`, chỉ dùng
  những tiền tố đã cho. Log `stream-json` cho thấy lệnh nào bị từ chối.
- **Chép luật có cổng kiểm vào thẳng phiếu**, đúng những luật việc ấy chạm tới (ví dụ tên test mang mã QC-17, chỉ `repository.go` được
  import `sqlcgen` theo QC-13). Lỗi của ba lượt đo đầu đều do phiếu thiếu luật (QLN-06, QLN-07).
- Worktree có `fe/` cần `node_modules` thật; symlink làm `next build` đỏ.

Claude duyệt như với Codex: đọc diff thật và tự chạy gate.

### 6.3 Người thứ hai duyệt

Việc L2 trở lên phải có người **không viết nó** đọc diff trước khi nhập vào nhánh chung (`docs/decisions.md` ADR-179 điểm 5). Người ấy
là công cụ AI còn lại; công cụ ấy không chạy được thì là một phiên chưa biết gì về lượt làm: phiên phụ `duyet` (§6.4), hoặc một phiên mới
chạy Opus high. Việc chạm tiền, dữ liệu đã lưu hay quyền mà chưa ai duyệt thì không nhập, dù gate xanh.

1. Người viết commit trong worktree của mình khi gate xanh, để người duyệt chấm một bản đứng yên.
2. Đưa người duyệt đúng câu gọi dưới đây, không kèm lời kể của người viết. Cách duyệt và khuôn báo cáo nằm ở `.claude/agents/duyet.md`.
3. Người duyệt chỉ đọc. Mỗi lỗi có file, dòng, đầu vào cụ thể và kết quả sai. Tin nhắn cuối của họ là cả bản báo cáo.
4. Người viết sửa lỗi đúng, nêu lý do cho lỗi không sửa, chạy lại phần kiểm bị chạm, rồi ghi vào entry: ai duyệt, model nào, commit nào, kết quả.

```text
Duyệt T-XXX ở <worktree>, commit <a>..<b>, theo .claude/agents/duyet.md.
```

Commit của việc nằm xen với việc khác thì thay `<a>..<b>` bằng danh sách mã commit, lấy từ `git log --oneline --grep='^T-XXX:'`.

Codex duyệt bằng `codex exec -C <worktree> -s read-only -m <model> "<câu gọi trên>"`. Không duyệt bằng `claude -p` ở terminal của máy này
khi chưa chạy `claude update`: bản 2.1.122 ở đó hiểu `opus` là Opus 4.7, và lượt duyệt T-541 ngày 2026-12-23 chỉ để lại một câu.

### 6.4 Phiên phụ của Claude

Dùng khi Codex không chạy được (tài khoản từ chối mọi model đã thử, đo lại 2026-12-24), hoặc khi phiên đang mở không đúng bậc mà việc cần (§7).
Luật làm việc và khuôn báo cáo đã nằm trong định nghĩa ở `.claude/agents/`, cùng model và effort đặt sẵn:

| Phiên phụ | Đặt sẵn | Đổi lúc gọi |
|---|---|---|
| `thi-cong` | Sonnet medium | `effort: high` cho hàng thứ ba của §5; `model: opus` khi Sonnet đã sai hai lượt |
| `duyet` | Opus high | không hạ |

1. Phiên chính viết entry, tạo worktree, khai scope như bước 1 và 2 của §6.1, rồi gọi phiên phụ với `model` và `effort` ghi ở dòng việc. Lời
   giao chỉ còn điều riêng của lượt này:

   ```text
   Việc: T-XXX, entry trong work/backlog.md.
   Worktree: <đường dẫn tuyệt đối>, nhánh T-XXX, scope đã khai.
   Riêng lượt này: <điều đã biết, bẫy, thứ đã thử>.
   ```

   Phiên mở từ trước khi có file định nghĩa có thể báo *Agent type 'thi-cong' not found* (gặp 2026-12-24; phiên mở sau thì thấy đủ). Khi ấy gọi
   `general-purpose` với đúng `model`, `effort`, và mở đầu lời giao bằng: *Đọc `<worktree>/.claude/agents/thi-cong.md` và làm đúng theo nó*.
2. Phiên phụ bắt đầu nguội và không thấy cuộc nói chuyện. Điều chủ repo vừa nói mà entry chưa có thì ghi vào entry trước khi gọi.
3. Phiên chính duyệt như với Codex: đọc diff thật, tự chạy lại gate, đối chiếu Acceptance. Chưa đạt thì nhắn lại chính phiên phụ ấy, tối đa hai
   vòng. Đạt thì phiên chính commit và nhập (`CLAUDE.md` §6).
4. Mỗi lúc nhiều nhất ba phiên phụ, vì chúng dùng chung hạn mức với phiên chính, và nhiều gate cùng lúc tranh nhau Docker (F-088).

Không giao việc phải nói qua nói lại với chủ repo, việc ngắn hơn khoảng mười phút, và việc mà kết quả là một sự thật nghiệp vụ. Chủ repo xem
phiên phụ đang chạy model và effort nào bằng `/tasks`.

---

## 7. Khi chủ repo gõ một câu tự do

**Claude Code không đọc câu ấy để chọn model.** Nó dùng model và effort chọn lần cuối ở đáy ô nhập (hoặc bằng `/model`), và không hook nào của repo
đổi được hai thứ ấy. Vì vậy việc chọn nằm ở hai chỗ: dòng việc trong sổ đã ghi sẵn, và phiên nhận câu của bạn xét việc trước khi sửa.

### 7.1 Gõ gì là đủ

| Muốn | Gõ | Ví dụ |
|---|---|---|
| Làm việc đã có trong sổ | mã việc | `Làm T-540` |
| Việc mới, biết rõ muốn gì | chỗ nào, đang thấy gì, muốn thấy gì | "`/khach/don`: đơn đã xong vẫn nằm trên cùng, tôi muốn đơn đang làm ở trên" |
| Việc mới, mới chỉ thấy khó chịu | điều khó chịu, thêm "đưa 2–3 phương án, chưa sửa" | "trang Tổng quan rối, tìm tiền hôm nay lâu; đưa 2–3 phương án, chưa sửa" |
| Việc lớn, cần chia nhỏ | "lập backlog cho …" | "lập backlog cho trang Báo cáo tuần": mỗi entry về là một prompt, mỗi dòng có sẵn mức, model, effort |
| Chỉ hỏi | câu hỏi, thêm "chỉ trả lời" | "giá vốn một suất tính thế nào, chỉ trả lời" |
| Ép model | tên model và effort ở đầu câu | "Opus high: rà lại cửa thu tiền" |

Phần còn lại của sáu khối do phiên tự điền, và nói lại cho bạn nghe trước khi sửa.

**Đặt sẵn nên để Opus medium**, vì câu gõ tự do phần lớn là hàng thứ tư của §5. Bấm tên model ở đáy ô nhập, chọn model và effort trong cùng một
bảng. Với việc đã có trong sổ, bạn mở phiên mới, chọn đúng model và effort ghi ở dòng việc rồi gõ mã; quên chọn cũng không sao, bước 4 của §7.2 bắt lại.

**Lựa chọn ấy ở lại cho phiên sau**, trừ `max` chỉ giữ trong phiên. Vừa mở một phiên Opus high hay Sonnet cho một việc trong sổ thì phiên kế tiếp cũng mở ở
bậc ấy, nên trước khi gõ một câu tự do hãy nhìn đáy ô nhập và chọn lại Opus medium.

### 7.2 Phiên làm gì trước lần sửa đầu tiên

1. **Tìm việc.** Câu có mã thì đọc dòng việc: mức, model, effort đã ghi ở đó. Dòng ghi *sau T-YYY* mà việc ấy chưa xong thì nói ngay. Không có mã thì xếp câu vào một hàng của §5. Câu nêu đích danh model hay
   effort thì theo câu ấy.
2. **Viết lại thành prompt.** L0 thì nói một câu rồi làm. Từ L1: lấy mã, viết entry theo §3, ghi mức và phiên vào dòng việc.
3. **Nói lại một câu với chủ repo:** hiểu là gì, xong thì thấy gì ở đâu, mức nào, model và effort nào. Chỉ dừng để hỏi khi thiếu một dữ kiện của quán,
   hoặc khi hai cách hiểu cho ra hai kết quả khác nhau.
4. **So với chính mình.** Model ghi ở lời hệ thống của phiên, effort xem bằng `echo $CLAUDE_EFFORT`.

| So ra | Phiên làm | Vì sao |
|---|---|---|
| Vừa sức, hoặc mạnh hơn mà việc ngắn (khoảng mười phút) | Làm luôn | Giao đi tốn hơn làm |
| Mạnh hơn, việc dài và đã rõ đích | Giao `thi-cong` đúng model và effort (§6.4), rồi duyệt diff | Rẻ hơn, và phiên chính không phình |
| Đúng model, chỉ thiếu effort | Mời chủ repo nâng effort ngay trong phiên, rồi làm | Đổi effort không mất bộ nhớ đệm (§5) |
| Yếu hơn, phần khó tách ra được (thiết kế, tìm nguyên nhân, duyệt) | Giao phần ấy cho phiên phụ chạy Opus, rồi làm tiếp | Không phải đổi model giữa phiên |
| Yếu model, cả việc cần nói qua nói lại | Chưa sửa gì; mời chủ repo mở phiên mới ở đúng model, hoặc đổi ngay nếu phiên vừa mở | Đổi model giữa phiên dài thì phải ghi lại cả lịch sử |

**Bốn câu ví dụ**

| Chủ repo gõ | Xếp vào | Phiên Opus medium làm |
|---|---|---|
| "`/khach/don`: đơn đã xong vẫn nằm trên cùng" | L1, Sonnet medium | Việc ngắn: ghi entry, nói lại một câu, tự sửa |
| "Làm T-540" | dòng việc ghi Sonnet high | Việc dài, đích rõ: giao `thi-cong` với effort high, duyệt diff, nhập |
| "Trang Tổng quan rối quá" | ý muốn chung, Opus medium | Đúng bậc: đưa 2–3 phương án kèm ảnh, chờ chọn. Chọn xong mới thành entry L1 · Sonnet high |
| "Bớt tiền ship cho khách quen" | tiền, luật mới: L2, Opus high | Hỏi luật trước (ai là khách quen, bớt bao nhiêu). Có lời rồi mới viết entry, giao hoặc mời đổi bậc |

---

## 8. Chấm một phiên

### 8.1 Đầu vào, chấm lúc mở phiên

Năm câu, trả lời có hay không, để chấm câu mở phiên. Điểm cao không miễn bước nào của §7.2; dưới bốn câu "có" thì đầu vào còn yếu, và bước 2, 3
phải bù chỗ thiếu trước khi sửa.

1. Có mã việc, hoặc nêu một chỗ cụ thể?
2. Chỉ một kết quả, không "và", không "tiện thể"?
3. Nói được xong thì thấy gì, ở đâu?
4. Nói được cái gì không được đụng, hoặc entry đã nói?
5. Model và effort của phiên khớp §5?

### 8.2 Đầu ra, chấm lúc đóng phiên

```bash
./scripts/session-stats.sh             # bảy ngày gần nhất
./scripts/session-stats.sh --days 30
```

Script đọc bản ghi phiên trên máy, in mỗi phiên một dòng rồi hai bảng gộp: theo loại câu mở đầu, và theo model · effort. Mốc dưới đây là 158 phiên từ
2026-11-23 tới 2026-12-24.

| Đo | Phiên tốt | Mốc, hoặc chỗ xem | Xấu thường vì |
|---|---|---|---|
| Câu chủ repo phải sửa lại | 0 | 12 % số phiên có ít nhất một; mở bằng địa chỉ trang kèm ý muốn thì 24 %, bằng phiếu 9 %, bằng mã việc 7 % | đầu vào thiếu đích, phiên không nói lại |
| Câu "tiếp tục" trơn | 0 hoặc 1 | một phần ba số câu gõ thêm | việc quá to, hết hạn mức, phiên dừng để hỏi thừa |
| Việc mới xen vào | 0 | trung bình 0,8 mỗi phiên | nhiều việc một phiên |
| Context lớn nhất | dưới 200 nghìn token | 70 % số phiên vượt; giữa là 261 nghìn | nhiều việc một phiên, đọc cả file lớn |
| Tiền quy đổi mỗi commit | thấp dần | 2,5 $ khi mở bằng phiếu; 3,7 $ khi mở bằng trang và ý muốn | sửa đi sửa lại, model quá bậc |
| Dòng Acceptance có bằng chứng | mọi dòng | đọc entry | phiên tin vào trí nhớ |
| Phải sửa lại sau khi đã báo xong | không | `git log --grep=T-XXX` | thiếu ca biên, thiếu người duyệt |

Một phiên riêng lẻ thì nhìn ba dòng đầu và dòng Acceptance. Muốn biết bảng §5 có đúng không thì gộp theo model và effort, mỗi nhóm ít nhất mười
phiên; ít hơn thì chỉ là cảm giác. Các số trên là tương quan: phiên mở bằng trang và ý muốn vốn là phiên dò thiết kế, nên một phần câu sửa lại là
bình thường.

### 8.3 Số xấu thì sửa gì

- Hay bị sửa lại → xin phương án trước khi sửa, và dòng cuối của Acceptance phải nói chủ repo thấy gì.
- Nhiều "tiếp tục" → chia nhỏ việc; entry phải đủ để phiên không dừng hỏi.
- Phiên phình → một việc một phiên; giao phần dài cho phiên phụ.
- Cùng một loại việc mà Sonnet bị trả lại hai lần → nâng hàng ấy của §5, ghi ngày và số đo.

### 8.4 Sonnet đã chạy thử ở repo này

Phiên phụ làm, phiên chính (Opus) duyệt diff. *Trả lại* là số lần phải gửi về làm lại. Tiền chỉ tính phiên phụ, chưa tính phần phiên chính viết entry và duyệt.

| Ngày | Việc | Phiên | Trả lại | Phút | Tiền quy đổi |
|---|---|---|---|---|---|
| 2026-12-24 | T-518: thêm câu báo cho một mã lỗi | Sonnet medium | 0 | 2,5 | 0,31 $ |
| 2026-12-24 | T-517: sáu ca test cho việc đem ra nước chấm; kết luận đúng là code đã đủ, không sửa gì | Sonnet medium | 0 | 3,7 | 0,58 $ |
| 2026-12-24 | T-544: `scripts/session-stats.sh` và 24 ca test; nêu ra chỗ lời giao ghi sai giá | Sonnet medium | 0 | 5,1 | 0,89 $ |

Ba việc còn quá ít để kết luận, và cả ba đều có entry đầy đủ. Thêm một dòng cho mỗi việc giao Sonnet cho tới khi đủ mười.
