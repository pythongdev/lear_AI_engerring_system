# Review Gate

Cách kiểm soát chất lượng kết quả sau khi LLM chạy xong một prompt.

Nguyên tắc gốc: **LLM nói "đã xong, đã test" không phải là bằng chứng. Chỉ output
của lệnh mới là bằng chứng.** Các cổng dưới đây tồn tại để LLM không đi qua được
bằng lời nói.

Prompt và acceptance viết theo `docs/prompt-guideline.md`.

---

## Gate 0 — Trước khi chạy prompt

Acceptance phải viết **trước**, không phải sau.

Nếu không viết nổi acceptance thì vấn đề không nằm ở LLM — mà là chưa biết mình
muốn gì, và sẽ không có cách nào chấm điểm kết quả. Đây là cổng rẻ nhất và chặn
được nhiều rác nhất.

Khai báo scope vào `work/scope/<MÃ-TASK>.txt` cùng lúc — mỗi task một file, git
bỏ qua (ADR-063) — khớp với mục *Được sửa* của entry. Năm câu chấm một prompt đầu vào:
`docs/prompt-guideline.md` §8.1.

## Gate 1 — Máy chấm

```bash
./scripts/gate.sh          # phần đang đổi
./scripts/gate.sh --full   # mọi phần nội dung chưa từng xanh: sau rebase, sau nhập nhánh
```

Build, test, lint, format. Deterministic, không phụ thuộc sự chú ý của người đọc.

Đỏ = chưa xong. Không có ngoại lệ, không có "chỉ là lint thôi". **Xanh cũng phải đọc dòng tổng:** nó nêu tên phần
*CHƯA KIỂM* (ADR-178). Một phần chưa kiểm là một phần chưa có bằng chứng, dù gate xanh (F-092).

**Lỗi cài chỉ làm trong worktree riêng** (2026-10-11, chủ repo, T-167). Muốn chứng
minh một test biết kêu bằng cách cài lỗi vào code, thì cài trong một worktree tạo
riêng cho lượt ấy (`git worktree add`), không bao giờ trong cây mà phiên khác hay
Stop hook có thể build. Gate chạy ở cây chung trong lúc lỗi đang cài sẽ đỏ thành
"test chập chờn", và xanh ở đó cũng không chứng minh gì về code sẽ commit (F-063).

## Gate 1b — Máy chấm tài liệu

```bash
./scripts/check-links.sh
```

Mọi đường dẫn mà một tài liệu **chỉ đường** nêu ra phải mở được. Chạy ở **mọi**
lượt, kể cả lượt chỉ đổi tài liệu — đó chính là lượt Gate 1 bỏ qua, và tài liệu
là thứ repo này sản xuất (ADR-005).

Không chấm `work/` và `prompt/maintenance/`: ở đó một đường đã chết là **bằng
chứng được trích dẫn**, không phải lỗi. Đường cố ý không tồn tại thì ghi vào
`scripts/check-links.ignore` kèm chủ — và ngoại lệ ở đó **có hạn**: dòng nào
không còn khớp lỗi nào thì gate đỏ cho tới khi gỡ.

Cổng này chỉ biết đường dẫn có mở được không, không biết nó trỏ **đúng chỗ**
không — việc đó vẫn là Gate 4. Nó cũng đỏ khi `CLAUDE.md` dài quá 20 000 byte, vì file ấy
nạp vào mọi phiên (ADR-179): thay câu cũ, đừng viết thêm câu sửa bên cạnh.

## Gate 2 — Ánh xạ Acceptance → bằng chứng

Mỗi dòng Acceptance phải chỉ ra được **cái gì chứng minh nó**:

```text
- Đơn cũ giữ nguyên tổng tiền khi giá món đổi
  → TestOrderSnapshot_PriceChange (order/pricing_test.go)
```

Dòng nào không có test hoặc kịch bản thủ công kèm output thật → coi như **chưa đạt**.

Cổng này bắt lỗi kinh điển: LLM code đúng cái nó *tưởng* mình muốn, test xanh,
nhưng không phải cái viết trong Goal.

## Gate 3 — Scope drift

```bash
./scripts/check-scope.sh
```

So file đã đổi với các file scope trong `work/scope/`. File ngoài scope → hỏi lại
hoặc revert phần đó.

Chỉ file **git đang theo dõi** mới làm gate đỏ. File chưa track nằm ngoài scope
được in thành dòng `NOTE` và không chặn — git không biết nó có từ trước task hay
do task vừa tạo (ADR-003, 2026-08-30). Dòng `NOTE` vì thế phải **đọc**: nếu file
trong đó là do task này tạo ra thì đó vẫn là scope drift, chỉ khác là không ai
chặn bạn.

Scope drift là lỗi số 1 của LLM và nó **không** hiện ra trong test xanh.

## Gate 4 — Đọc diff săn red flag

Không đọc kiểu "xem có hợp lý không" — mắt sẽ trôi. Săn đúng danh sách này:

| Red flag | Nghĩa là gì |
|---|---|
| Test bị sửa cùng lúc với code nó test | Có thể LLM chỉnh test cho vừa code, không phải ngược lại |
| `skip`, test bị comment, assertion bị nới lỏng | Làm cho xanh, không làm cho đúng |
| Giá trị hardcode khớp đúng fixture | Code không tổng quát, chỉ pass test |
| Nuốt lỗi (`catch {}`, bỏ qua `err`) | Giấu lỗi để chạy trót lọt |
| Dependency mới xuất hiện | Ngoài scope, gần như luôn là thừa |
| Đổi chữ ký hàm public / shape API | Đổi contract mà không khai báo |
| Code/abstraction không ai gọi đến | Xây sẵn cho tương lai tưởng tượng |
| File `.md` tự sinh không ai yêu cầu | Ceremony rỗng — trái `CLAUDE.md` |

## Gate 5 — Review theo level

| Level | Bắt buộc |
|---|---|
| L0 | Gate 1 + liếc diff |
| L1 | Gate 1–4 |
| L2 | Gate 1–4, cộng: tự tay chạy lại invariant liên quan trong `quality/invariants.md`, kiểm tra có **regression test** cho invariant đó, và **người không viết nó đọc diff** (Gate 6) |
| L3 | Duyệt thiết kế **trước** khi có dòng code nào; mỗi task con lại qua các cổng của mức nó |

## Gate 6 — Không tự chấm bài của mình

Session vừa viết code có bias xác nhận rất nặng — nó đã "tin" là code đúng.

Từ L2 trở lên, trước khi nhập vào nhánh chung phải có người **không viết nó** đọc diff
(2026-12-23, ADR-179): công cụ AI còn lại, hoặc một phiên mới khi công cụ ấy hết hạn mức.
Chạm tiền, dữ liệu đã lưu hay quyền thì không có ngoại lệ, dù mọi cổng máy đều xanh.

Đưa người duyệt diff, acceptance và nguồn liên quan để đối chiếu, không lấy lời tự giải
thích của người viết làm bằng chứng. Câu gọi và lệnh chạy chỉ đọc: `docs/prompt-guideline.md`
§6.3. Quy tắc phối hợp và bàn giao: `CLAUDE.md` §7.4.

---

## Gate 7 — Bàn giao nội dung commit

Chỉ phiên vừa làm mới biết việc này là việc gì và chạm những file nào, nên nó **viết**
commit. Claude tự chạy commit của task mình khi gate xanh; Codex không bao giờ commit. Phần
nào phiên không tự commit thì báo cáo phải kết thúc bằng một khối `git add` + `git commit`
dán chạy được ngay — luật đầy đủ ở `CLAUDE.md` §6, §6.1.

Trong hook Claude Code, `scripts/check-commit-block.sh` chặn kết thúc lượt khi cây còn
thay đổi **git đang theo dõi** mà lượt đó không đưa ra khối commit nào. File chưa
track và file scope không kích hoạt nó, và nó chỉ hỏi **một lần cho mỗi
trạng thái cây** — đỏ vì lý do sai còn hại hơn không đỏ (ADR-003, ADR-004).

---

## Gate 8 — Subject của commit phải nói được nó là gì

Gate 7 sống trong vòng đời **một lượt của phiên**. Người gõ `git commit -m` ở
terminal không đi qua lượt nào, và năm commit đã vào repo này theo đúng đường đó
(`work/findings.md` **F-011**). Gate 8 là hook của **git** —
`scripts/hooks/commit-msg` — nên nó chấm **mọi** commit trên bản clone này, ai gõ
cũng vậy.

Luật hẹp, cố ý: bỏ tiền tố `T-XXX: ` nếu có, phần mô tả còn lại phải có ≥ 2 từ và
≥ 8 ký tự; và subject không được trùng từng chữ subject của một commit đi tới được
từ `HEAD` (`work/findings.md` **F-031**, `docs/decisions.md` **ADR-062**) —
`git commit --amend` giữ nguyên subject của `HEAD` vẫn qua. Subject > 72 ký tự chỉ bị **nhắc**, không chặn — đỏ vì lý do sai còn
hại hơn không đỏ (ADR-003). Hai luật nữa so commit với việc đang làm: file staged phải
nằm trong scope của mã ở subject (**F-089**), và code staged phải có dấu đã kiểm cho đúng
nội dung ấy, trừ khi thân commit ghi `Chưa kiểm: <lý do>` (**F-092**, ADR-178). Đường thoát `git commit --no-verify` được in ngay
trong thông báo từ chối. Hook **không** tự soạn nội dung commit (ADR-004).

Cổng này **không tự cài theo bản clone**: `.git/` không đi theo `git clone`, nên
mỗi bản clone chạy `./scripts/install-hooks.sh` một lần. `scripts/brief.sh` kêu ở
mỗi phiên khi chưa cài. Luật đầy đủ: `CLAUDE.md` §6.2, `docs/decisions.md`
**ADR-010**.

## Gate 9 — Một commit chỉ mang file của một task

`scripts/hooks/pre-commit` từ chối commit mà file staged không nằm trọn trong scope của
**một** task (`work/findings.md` **F-025**). Nó bắt trường hợp index còn file của phiên khác:
hai phiên chung một thư mục thì chung một index. Cài cùng Gate 8.

## Tự động hoá

Trong Claude Code, Stop hook ở `.claude/settings.json` gọi `scripts/gate.sh --hook`
khi kết thúc lượt, ở thư mục chính. Danh sách cổng và thứ tự: `CLAUDE.md` §5 — không
chép lại ở đây.

Hook fail sẽ chặn kết thúc lượt và trả lỗi lại cho LLM tự sửa. Các cổng chỉ đọc file
chạy ở mọi lượt, kể cả lượt chỉ đổi tài liệu (ADR-005). Hook **không** chạy bốn bộ
kiểm nặng (`fe` · `test` · `be` · `db`): nội dung chưa có dấu đã kiểm thì nó chặn lượt
một lần, nêu phần và lệnh phải chạy; tới giây 150 mà chưa xong thì tự dừng và nói ra
(ADR-178). Lane làm trong worktree riêng không đi qua hook này; chỗ chặn của nó là
Gate 8 lúc commit.
`check-commit-block.sh` chỉ chạy trong hook mode — chạy tay không có transcript
để đọc. Codex chạy trực tiếp `./scripts/gate.sh`; cấu hình hook Claude không áp dụng
cho Codex. Gate xanh ở chế độ này không chứng minh Gate 7/7b đã chạy: tự kiểm tra
khối commit theo `CLAUDE.md` §6.1. Gate 7b chấm khối theo file scope của task có mã
đứng đầu subject; file ấy giữ tới khi task đã commit (ADR-063).

**Gate 8 không nằm trong chuỗi này.** Nó là hook của git, không phải của Claude
Code, và chạy ở một thời điểm khác: lúc `git commit`, chứ không phải lúc kết thúc
lượt. Bật nó bằng `./scripts/install-hooks.sh` (một lần cho mỗi bản clone);
`./scripts/install-hooks.sh --check` trả lời "đã cài chưa".

Trong Claude Code, xem hoặc tắt hook bằng `/hooks`.

## Vòng phản hồi

Sai lặp lại **2 lần** → biến thành cơ chế, không nhắc bằng miệng.

Ghi vào `work/findings.md`, rồi chuyển thành một trong ba thứ: một test, một dòng
trong `verify.sh`, hoặc một hook. Nhắc lại trong prompt là giải pháp không bền —
session sau là quên.
