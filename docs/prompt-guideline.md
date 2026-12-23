# Prompt Guideline

Cách viết một prompt để AI làm đúng việc, đúng phạm vi, và có thể kiểm chứng.

Một prompt tốt không phải là prompt dài. Là prompt mà sau khi đọc xong, người khác biết
**việc gì phải xong**, **được chạm vào cái gì**, và **làm sao biết là đúng**.

Guideline này bám theo ceremony theo rủi ro trong `README.md` (L0 → L3) và dùng lại đúng
các trường của task trong `work/backlog.md`.

> **Lane pha 2 (thí điểm từ 2026-09-25, `docs/decisions.md` ADR-051):** một bước `P2-XX` không có
> file prompt riêng. *Scope* · *Acceptance* · *Verify* của nó viết vào khối **Nhận việc** của entry
> ở `work/backlog_done/backlog_DB.md`, lúc nhận việc; guideline này vẫn là luật cho **cách viết** ba khối ấy.
> Lời gọi phiên chỉ cần: *"làm P2-XX theo entry của nó ở `work/backlog_done/backlog_DB.md`"*.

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

Trả lời 5 câu. Chỉ cần **một** câu "có" ở nhóm dưới là phải nâng level.

1. Thay đổi này có chạm tiền, đơn hàng, hoặc dữ liệu lịch sử không? → tối thiểu L2
2. Người dùng có nhìn thấy hành vi nghiệp vụ khác đi không? → tối thiểu L2
3. Có thêm/đổi contract giữa 2 thành phần (API, event, schema) không? → tối thiểu L2
4. Nếu sai, hệ thống có báo lỗi ngay, hay sai âm thầm rồi vài ngày sau mới phát hiện? → sai âm thầm là L2+
5. Revert có phải chỉ là revert 1 commit không? → nếu không (đã migrate data, đã gửi tiền, đã publish) thì L3

### Quy tắc bổ sung

- Phân vân giữa hai level → chọn level cao hơn. Chi phí viết thừa một mục Constraints rẻ hơn chi phí sửa sai tiền.
- Không hạ level chỉ vì thay đổi "nhìn có vẻ nhỏ". Sửa một dòng công thức tính tổng tiền vẫn là L2.
- Không nâng level để cho an toàn hình thức. L3 cho một task đổi màu button là ceremony rỗng.
- Một prompt = một level. Nếu thấy mình đang viết prompt chứa cả việc L1 lẫn việc L3, đó là dấu hiệu phải tách task.

---

## 2. Sáu khối của một prompt

### Context

Bối cảnh tối thiểu để AI không phải đoán, và không phải đọc cả repo.

Nêu: file/module liên quan, tài liệu nguồn sự thật liên quan (`docs/product/`,
`docs/product/1-system-design/architecture.md`, `quality/invariants.md`), và trạng thái hiện tại.

- Tốt: "Giá đơn hiện được tính ở `order/pricing.go`. Quy tắc phụ thu nằm ở `docs/product/0-ba/ban-hang/04-gia-thanh-toan.md` mục 4."
- Tệ: "Đọc codebase rồi tự hiểu."

Context không phải là chỗ kể lịch sử dự án. Chỉ đưa cái cần cho task này.

### Goal

**Một** kết quả nghiệp vụ phải đạt được. Viết theo outcome, không theo cách làm.

- Tốt: "Đơn có món đã bị ngừng bán vẫn phải giữ nguyên giá và tên món tại thời điểm đặt."
- Tệ: "Refactor lại pricing cho sạch."

Nếu Goal có chữ "và" nối hai kết quả độc lập → tách thành hai task.

### Scope

Cái gì **được phép** thay đổi, và cái gì **không được** thay đổi.

Phần "Out of scope" quan trọng hơn phần "Scope". Đó là thứ ngăn AI đi refactor lan man.

- Tốt: "Được sửa: `order/pricing.go`, test của nó. Không được sửa: schema DB, API response shape, module payment."
- Tệ: "Sửa những gì cần thiết."

### Constraints

Ràng buộc kỹ thuật và nghiệp vụ phải tôn trọng trong lúc làm.

Gồm: invariants phải giữ, tính tương thích ngược, hiệu năng, thư viện được/không được dùng,
pattern phải theo trong codebase.

- Tốt: "Không đổi chữ ký hàm public. Giữ invariant I-002: snapshot đơn cũ không đổi khi giá sản phẩm đổi."
- Tệ: "Code cho chuẩn."

Từ L2 trở lên, Constraints phải trích **đích danh** invariant từ `quality/invariants.md`.

### Acceptance

Làm sao nhận ra là đúng. Viết dạng điều kiện quan sát được, không phải cảm tính.

Mỗi dòng acceptance phải trả lời được đúng/sai, không "tuỳ".

- Tốt:
  - "Đơn cũ chứa món đã đổi giá: tổng tiền không đổi."
  - "Món ngừng bán không xuất hiện trong menu mới, nhưng vẫn hiển thị đúng trong đơn cũ."
  - "Chuyển trạng thái đơn không hợp lệ bị từ chối, trả lỗi rõ ràng."
- Tệ: "Hoạt động tốt, không lỗi."

Acceptance là hợp đồng. Nếu không viết được acceptance, tức là Goal chưa rõ — quay lại sửa Goal.

### Verify

Lệnh hoặc thao tác cụ thể để chứng minh acceptance đã đạt.

- Tốt: `./scripts/verify.sh`, `go test ./order/...`, hoặc kịch bản thủ công 3 bước có kết quả mong đợi.
- Tệ: "Test lại xem sao."

Verify phải chạy được bởi người khác, không cần hỏi lại.

Một câu Verify đếm **chữ** (`grep '<cụm chữ>'` phải rỗng / ra N dòng) chấm mọi chỗ mang cụm chữ ấy,
không chấm riêng chỗ Acceptance nhắm tới. Sau một lượt tách file, tiêu đề mục có thêm bản sao là H1
của file con; lượt đang chạy cũng viết thêm câu mới mang cùng chữ. Vì vậy Acceptance nói **mọi chỗ**
chứ không đếm sẵn số chỗ, và câu `grep` chạy **sau khi viết xong** (2026-09-27, T-104 —
`work/findings.md` F-019).

---

## 3. Template theo level

### L0 — Trivial

```text
Goal:
<một câu, thay đổi cơ học>

Verify:
<lệnh>
```

Ví dụ:

```text
Goal:
Sửa lỗi chính tả "Confrim" thành "Confirm" trong màn hình thanh toán.

Verify:
grep -r "Confrim" . → không còn kết quả
./scripts/verify.sh
```

### L1 — Small

```text
Context:
<file/module liên quan, trạng thái hiện tại — 1-3 dòng>

Goal:
<một kết quả>

Scope:
Được sửa: <danh sách>
Không được sửa: <danh sách>

Acceptance:
- <điều kiện quan sát được>
- <điều kiện quan sát được>

Verify:
<lệnh>
```

### L2 — Significant

```text
Context:
<file/module liên quan>
<tài liệu nguồn sự thật liên quan: docs/product/ mục X, quality/invariants.md I-00N>

Goal:
<một kết quả nghiệp vụ>

Scope:
Được sửa: <danh sách>
Không được sửa: <danh sách>

Constraints:
- Giữ invariant: I-00N — <tên invariant>
- <tương thích ngược / hiệu năng / pattern bắt buộc>

Acceptance:
- <happy path>
- <edge case>
- <trường hợp phải bị từ chối>

Verify:
<lệnh test + kiểm tra invariant>

Unknowns:
- <câu hỏi nghiệp vụ chưa có lời giải — nếu có, hỏi trước khi code>
```

### L3 — Architectural

L3 **không** làm trong một prompt. Prompt L3 là prompt **thiết kế và chia việc**, không phải prompt code.

```text
Context:
<vấn đề, ràng buộc hệ thống hiện tại, tài liệu liên quan>

Goal:
<năng lực hệ thống cần có sau khi xong>

Scope:
Hệ thống/thành phần bị ảnh hưởng: <danh sách>
Ngoài phạm vi: <danh sách>

Constraints:
- <invariants phải giữ xuyên suốt>
- <ràng buộc vận hành: downtime, migration, rollback>

Deliverables:
1. Phương án thiết kế + phương án bị loại và lý do
2. ADR ghi vào docs/decisions.md
3. Invariants mới ghi vào quality/invariants.md
4. Chia thành các task L1/L2 trong work/backlog.md, mỗi task có acceptance riêng

Acceptance (của giai đoạn thiết kế):
- Mỗi task con revert được độc lập
- Có phương án rollback cho bước rủi ro nhất
- Không còn unknown nghiệp vụ nào chặn task đầu tiên

Verify:
Review thiết kế trước khi bắt đầu task đầu tiên.
```

---

## 4. Anti-patterns

| Anti-pattern | Biểu hiện | Sửa thế nào |
|---|---|---|
| Prompt mù phạm vi | "Sửa giúp phần đặt hàng" | Liệt kê file được sửa và file cấm sửa |
| Nhiều goal trong một prompt | Goal có "và", "đồng thời", "tiện thể" | Tách task, làm tuần tự |
| Acceptance cảm tính | "Chạy ổn", "code sạch hơn" | Viết điều kiện đúng/sai quan sát được |
| Không có Verify | Kết thúc bằng "xong rồi" | Luôn có lệnh chạy được |
| Đổ cả repo vào context | "Đọc hết rồi làm" | Chỉ đưa file và mục tài liệu liên quan |
| Để AI tự đặt luật nghiệp vụ | "Tự quyết định cách tính phụ thu" | Ghi unknown, hỏi người, rồi mới code |
| Ceremony sai level | ADR cho việc đổi màu button | Chọn level theo hậu quả khi sai |
| Level thấp cho việc chạm tiền | "Chỉ sửa một dòng công thức thôi" | Chạm tiền/dữ liệu lịch sử là L2+ |
| Prompt kể cách làm thay vì kết quả | "Tạo class X, thêm method Y" | Nêu outcome, để cách làm mở |
| Scope trôi giữa chừng | Sửa thêm thứ ngoài task vì "thấy nó xấu" | Ghi vào `work/findings.md` hoặc backlog, không sửa ngay |
| Đóng task khi chưa verify | Báo xong trước khi chạy test | Verify trước, báo cáo sau |

---

## 5. Golden Template

Template mặc định. Dùng cho mọi task từ L1 trở lên; xoá mục không cần cho L1.

```text
## Context
<Module/file liên quan. Trạng thái hiện tại. Tài liệu nguồn sự thật liên quan.>

## Goal
<Một kết quả nghiệp vụ duy nhất, viết theo outcome.>

## Scope
Được sửa:
- <file/module>

Không được sửa:
- <file/module/contract>

## Constraints
- Giữ invariant: <I-00N>
- <ràng buộc kỹ thuật>

## Acceptance
- <điều kiện đúng/sai — happy path>
- <điều kiện đúng/sai — edge case>
- <điều kiện đúng/sai — trường hợp phải bị từ chối>

## Verify
- <lệnh>
- ./scripts/verify.sh

## Unknowns
- <câu hỏi nghiệp vụ chưa có lời giải. Nếu mục này không rỗng, hỏi trước khi code.>

## Report (AI trả lời sau khi làm)
- Đã thay đổi gì
- Đã verify bằng cách nào, kết quả ra sao
- Còn vấn đề gì chưa giải quyết
```

Ba dòng cuối trong **Report** là bắt buộc, khớp với `CLAUDE.md` §7.3.

## 6. Giao việc giữa Claude Code và Codex

Dùng cùng Goal, Scope, Acceptance và Verify cho cả hai công cụ. Luật phối hợp,
vị trí bàn giao và trách nhiệm người sửa/reviewer nằm ở `CLAUDE.md` §7.4;
không tạo bản prompt riêng chỉ vì đổi công cụ.

Ví dụ lời gọi review:

```text
Review task được chỉ định theo acceptance và nguồn của nó.
Đọc bàn giao trong entry, kiểm tra nhánh và diff hiện tại.
Chỉ báo lỗi có vị trí và bằng chứng; không sửa file trong lượt review.
Nêu rõ phần chưa kiểm chứng và những lệnh thực sự đã chạy.
```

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
7. **Đưa về và bàn giao:**

   ```bash
   git -C ../lean_wt/T-XXX add -N .
   git -C ../lean_wt/T-XXX diff > <scratchpad>/T-XXX.patch
   git apply <scratchpad>/T-XXX.patch      # trong clone chính
   ./scripts/gate.sh                       # clone chính: chỉ chạy phần nội dung chưa có dấu
   git worktree remove ../lean_wt/T-XXX && git branch -D codex/T-XXX
   ```

   Rồi Claude làm §7.3–§7.4 của `CLAUDE.md`: entry ghi *thực hiện: Codex, duyệt:
   Claude*, file đổi, lệnh đã chạy và kết quả; chuyển *Done*; dọn scope; viết
   khối commit §6.1. Gate 7/7b chạy ở lượt này vì đây là lượt của Claude.
8. **Học từ lỗi:** Codex mắc cùng một lỗi hai lần thì mở `F-XXX` và chữa bằng
   một dòng trong mẫu phiếu hoặc `AGENTS.md` (`quality/review-gate.md` →
   *Vòng phản hồi*). Lỗi một lần thì chỉ sửa.

**Nhiều Codex song song** được, nếu mỗi Codex một task, một worktree, một nhánh;
hai danh sách scope không chạm chung file; và chỉ Claude đưa thay đổi về clone
chính, từng task một, chạy gate sau mỗi lần.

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
là công cụ AI còn lại; công cụ ấy hết hạn mức thì là một **phiên mới**, chưa biết gì về lượt làm. Việc chạm tiền, dữ liệu đã lưu hay
quyền mà chưa ai duyệt thì không nhập, dù gate xanh.

1. Người viết commit trong worktree của mình khi gate xanh, để người duyệt chấm một bản đứng yên.
2. Đưa người duyệt đúng câu gọi dưới đây, không kèm lời kể của người viết.
3. Người duyệt chỉ đọc. Mỗi lỗi có file, dòng, đầu vào cụ thể và kết quả sai.
4. Người viết sửa lỗi đúng, nêu lý do cho lỗi không sửa, chạy lại phần kiểm bị chạm, rồi ghi vào entry: ai duyệt, commit nào, kết quả.

```text
Duyệt T-XXX ở <worktree>, commit <a>..<b>. Bạn không viết nó và chưa biết gì về nó.
Đọc Acceptance của T-XXX trong work/backlog.md, các owner nó chạm (CLAUDE.md §2), rồi đọc diff thật.
Tìm: chỗ diff không đạt Acceptance; ca làm sai tiền, dữ liệu hay quyền; test không thể đỏ;
và mọi dòng của bảng red flag ở quality/review-gate.md Gate 4.
Mỗi lỗi ghi file:dòng, đầu vào cụ thể và kết quả sai. Không sửa file, không commit.
Không có lỗi thì nói đã kiểm những gì và chưa kiểm được gì.
```

Chủ repo mở một phiên mới và dán câu ấy vào, hoặc chạy ở terminal, chế độ chỉ đọc (cờ đối chiếu với `--help` của codex-cli và Claude
Code 2.1.122 ngày 2026-12-23):

```bash
codex exec -C <worktree> -s read-only -m gpt-6-astra - < <scratchpad>/T-XXX-duyet.md
(cd <worktree> && claude -p --permission-mode plan "$(cat <scratchpad>/T-XXX-duyet.md)")
```
