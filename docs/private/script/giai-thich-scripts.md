# Đọc hiểu các file trong scripts

Bài dành cho dev đã biết lập trình và Bash cơ bản, nhưng mới vào repo. Mốc tài liệu là **2026-11-30**, trên nền commit **6a5641a cộng thay đổi chưa commit của cây chính** `lean_ai_engineering_system`, không lấy bản script ở worktree thi công làm nguồn. Danh sách tại mốc này có 49 file do `git ls-files scripts` liệt kê. Những phần chưa commit có ảnh hưởng trực tiếp tới bài gồm kiểm khối commit, luật frontend, kiểm database, gate và đối chiếu, cùng test của chúng.

**Bài này không sở hữu fact nào — cách một script làm việc thuộc header của chính nó và [CLAUDE.md §5](../../../CLAUDE.md); lệch thì chúng thắng.** Header là phần chú thích ở đầu file; mở [thư mục scripts](../../../scripts/) để đọc cùng phần thân đang chạy. Đây là bản giải thích theo mốc trên, nên một checkout chưa nhận các thay đổi của cây chính có thể chưa có Gate 1i hoặc các phép kiểm mới được mô tả bên dưới.

## Trước khi đọc tên script

**Gate** là một phép kiểm có kết quả đạt hoặc không đạt. `gate.sh` gom nhiều phép kiểm; số gate là tên lịch sử, không phải thứ tự thực thi. **Hook** là chương trình được công cụ khác gọi khi một sự kiện xảy ra. Hook của Claude chạy khi mở phiên hoặc kết thúc lượt; hook của Git chạy trong quá trình commit. Cài hook Git không tự cài hook Claude và ngược lại.

**Scope** là phạm vi file một task được phép sửa, khai trong `work/scope/<MÃ-TASK>.txt`. **Tracked** nghĩa là Git đã theo dõi file; **untracked** là file mới chưa được theo dõi, thường hiện `??` trong trạng thái Git. **Index**, hay vùng staged, là nội dung đã chọn cho commit kế tiếp; nó có thể khác cả file đang mở lẫn commit gần nhất, gọi là `HEAD`. Do đó kiểm cây làm việc, kiểm danh sách trong khối lệnh commit, và kiểm index là ba việc khác nhau.

Output tổng của gate có bốn nhãn: **PASS** là đã chạy và đạt; **FAIL** là đã chạy và đỏ; **SKIP** là không chạy; **NOTE** là lời nhắc không chặn nhưng cần đọc. Mã thoát là số shell nhận khi lệnh kết thúc: thường 0 là thành công, khác 0 là lỗi; mục từng file bên dưới nêu ngoại lệ. Một dòng PASS tổng không biến các dòng SKIP thành phép kiểm đã chạy. Khi gọi riêng, nhiều script còn in `OK`, `xanh` hoặc `skipping`; chính `gate.sh` đổi cách trình bày sang bốn nhãn chung.

**File ignore** giữ ngoại lệ có chủ và có lý do cho một bộ kiểm; nó không phải nơi bỏ qua lỗi cho tiện. Ba file `.ignore` ở đây thuộc ba gate tài liệu, khác với `.gitignore` mà Git dùng để bỏ qua file chưa track. **Fixture** là dữ liệu mẫu của test; **stub** là chương trình giả trả kết quả định trước để kiểm cách một script xử lý kết quả ấy. Test dùng stub không chứng minh database hoặc trình duyệt thật hoạt động.

Để định hướng, nhóm cổng mỗi lượt gồm `gate.sh` và các `check-*.sh` mà nó gọi trực tiếp. Nhóm build/test có `verify.sh`, các bộ kiểm backend, frontend, database và code sinh. Hook Git nằm ở `hooks/`, được bật bằng `install-hooks.sh`; công cụ phiên và backlog là `brief.sh` và `archive-done.sh`; chạy dev có `dev-iphone.sh` và `stop-dev.sh`. Cuối cùng là các file `.test.sh` kiểm chính các công cụ ấy và ba file `.ignore`. Đọc sơ đồ trước, đọc mục của script đang báo đỏ, rồi xem test và ngoại lệ đi kèm; [bảng cuối bài](#bang-tra) dành cho lúc đã biết tên cần tìm.

Mọi lệnh chạy tay bên dưới được gõ từ **gốc repo**. Tên sau `scripts/` là tên thật trong danh sách file; không có cờ trợ giúp chung cho mọi script. ADR là hồ sơ quyết định trong [sổ quyết định](../../decisions.md), F là bài học trong [sổ findings](../../../work/findings.md), QC là quy ước code trong [owner quy ước](../../product/2-db/10-quy-uoc-code.md); mã task chỉ việc đã tạo hoặc sửa cơ chế, không thay thế owner.

## Ai gọi ai

Sơ đồ đầu là lời gọi trực tiếp. Các số trong nhãn cạnh là **thứ tự ở gate.sh**, kể cả khi thứ tự tên gate không tăng dần. Nó vẫn gọi các cổng sau khi một cổng tĩnh đỏ, rồi mới tổng kết; Gate 7 chỉ được hỏi khi các bước trước không đỏ. Cấu hình sự kiện nằm ở [.claude/settings.json](../../../.claude/settings.json).

```mermaid
flowchart TD
  SS["Claude: SessionStart"] --> B["brief.sh"]
  B -->|"phân loại scope"| BS["check-scope.sh --list"]
  B -->|"hỏi đã cài chưa"| BI["install-hooks.sh --check"]
  ST["Claude: Stop"] --> G["gate.sh --hook"]
  G -->|"1 · Gate 3"| S["check-scope.sh"]
  G -->|"2 · Gate 1b"| L["check-links.sh"]
  G -->|"3 · Gate 1c"| D["check-doc-status.sh"]
  G -->|"4 · Gate 1d"| P["check-phase-boundary.sh"]
  G -->|"5 · Gate 1e"| N["check-schema-names.sh"]
  G -->|"6 · Gate 1f"| W["check-write-paths.sh"]
  G -->|"7 · Gate 1g"| A["check-api-contract.sh"]
  G -->|"8 · Gate 1h"| I["check-gin-imports.sh"]
  G -->|"9 · Gate 1i"| R["reconcile.sh --codes"]
  G -->|"10 · Gate 1: có thay đổi ngoài nhóm tài liệu"| V["verify.sh"]
  G -->|"11 · Gate 7/7b: hook có input, trước đó xanh"| C["check-commit-block.sh --hook"]
  C -->|"đối chiếu file theo mã subject"| CM["check-scope.sh --match"]
```

Sơ đồ sau mở riêng Gate 1. Thứ tự trong `verify.sh` là backend tĩnh và backend test, frontend, gói Node ở gốc nếu có, database, rồi test script. “Có thay đổi” ở đây là trạng thái Git đang chưa commit, gồm cả file untracked. Điều kiện chi tiết của từng nhánh nằm trong [mục verify](#verify-sh), tránh hiểu nhầm rằng cứ có thư mục là mọi test đều chạy.

```mermaid
flowchart TD
  V["verify.sh"] -->|"có be/go.mod; sau gofmt, vet, build"| Q["check-sqlcgen.sh"]
  Q -->|"có cấu hình sqlc: kiểm nguồn trước khi sinh"| W["check-write-paths.sh"]
  V -->|"có be/go.mod và đầu vào backend đổi"| BE["be-check.sh"]
  V -->|"có fe/package.json"| FR["check-fe-rules.sh"]
  V -->|"có fe/package.json và đầu vào frontend đổi"| FE["fe-check.sh"]
  V -->|"có db/ và đầu vào database đổi"| DB["db-check.sh"]
  DB -->|"dữ liệu mồi và ngày diễn; chọn project riêng"| RR["reconcile.sh --project"]
  DB -->|"dựng bộ chứng minh"| RE["reconcile.sh --emit-prelude / --emit-queries"]
  V -->|"scripts/ đổi: tất cả; nếu không: chọn theo đầu vào riêng"| T["scripts/*.test.sh"]
```

Trong sơ đồ Git, cạnh nét đứt là **cấu hình nơi Git tìm hook**, không phải `install-hooks.sh` chạy các hook. Git gọi `pre-commit` trước khi tạo commit, `commit-msg` để chấm nội dung, và `post-commit` sau khi commit đã thành công. Bỏ qua kiểm trước commit bằng cờ Git không biến hook dọn sau commit thành bước kiểm trước commit.

```mermaid
flowchart TD
  IN["install-hooks.sh"] -.->|"git config --local core.hooksPath"| HP["scripts/hooks"]
  GI["Git khi commit"] --> PRE["hooks/pre-commit"]
  GI --> MSG["hooks/commit-msg"]
  GI --> POST["hooks/post-commit"]
  PRE -->|"chấm toàn bộ index theo từng task"| SC["check-scope.sh --match --task"]
  POST -->|"subject không mã: tìm scope để gợi ý"| SC
```

Các cạnh dưới đây là lệnh trong [Makefile](../../../Makefile); hai file Perl và script tạo tài khoản ở đây nằm ngoài danh sách `scripts/`. `make dev` gọi `make setup`; setup lần lượt gọi up, migrate, seed. Up và migrate chạy Docker trực tiếp. `make check-fe` chỉ kiểm npm và thư mục cài gói, không gọi `fe-check.sh`; cũng không có target make nào gọi bộ quality gate.

```mermaid
flowchart TD
  DEV["make dev"] --> SET["make setup"]
  SET -->|"1"| UP["make up"]
  SET -->|"2"| MIG["make migrate"]
  SET -->|"3"| SEED["make seed"]
  SEED -->|"database chưa có dữ liệu"| SP["perl db/seed/seed.pl"]
  TR["make seed-thu"] --> TP["perl db/seed/du-lieu-thu.pl"]
  AC["make tai-khoan-dev"] --> AS["bash db/seed/tai-khoan-dev.sh"]
  IP["make dev-iphone"] --> IS["bash scripts/dev-iphone.sh"]
  IS -->|"db chưa chạy"| UP
  IS -->|"exec, sau chuẩn bị HTTPS"| SERVE["make dev-iphone-serve"]
  STOP["make stop-dev"] --> DS["bash scripts/stop-dev.sh"]
```

### Một lượt của Claude tới lúc đòi khối commit

Đây là sơ đồ luồng xử lý, không phải các script gọi lẫn nhau. Claude sửa file và chuẩn bị kết thúc lượt; Stop hook đọc trạng thái Git và chạy gate. Cổng đỏ trả mã 2 để đưa lỗi về phiên. Khi các bước kỹ thuật xanh, Gate 7 đọc transcript, tức bản ghi tin nhắn của lượt, để tìm khối commit theo [CLAUDE.md §6.1](../../../CLAUDE.md). Một lượt chỉ tạo file untracked có thể không được Gate 7 nhắc, nhưng nghĩa vụ bàn giao khối vẫn còn.

```mermaid
flowchart TD
  EDIT["Claude sửa file, kết thúc lượt"] --> STOP["Stop gọi gate.sh --hook"]
  STOP --> READ["Đọc git status; chạy Gate 3 và 1b tới 1i"]
  READ --> VERIFY["Chạy verify nếu có thay đổi code; nếu không thì SKIP"]
  VERIFY -->|"có cổng đỏ"| BAD["Exit 2; gửi lỗi về phiên"]
  VERIFY -->|"không cổng đỏ"| SEVEN["Hỏi check-commit-block.sh"]
  SEVEN -->|"tracked đổi; thiếu khối hoặc khối sai; cây chưa được nhắc"| ASK["Gate 7/7b: exit 2, yêu cầu khối đúng §6.1"]
  SEVEN -->|"đạt, không có gì để hỏi, hoặc cây đã được nhắc"| END["Exit 0"]
```

Hook không lặp vô hạn: `gate.sh` bỏ qua khi input nói Stop hook đang tiếp diễn; riêng Gate 7 chỉ nhắc một lần cho mỗi trạng thái cây. Vì vậy lần sau im lặng chưa chứng minh đã sửa đúng khối. Codex chạy gate trực tiếp không có transcript của Claude, nên tự kiểm danh sách file, scope và index khi bàn giao.

## Các cổng chạy mỗi lượt

<a id="gate-sh"></a>
### `gate.sh`

[File nguồn](../../../scripts/gate.sh) là người điều phối, gom stdout và stderr của từng script rồi gắn nhãn. Nó chạy các cổng tĩnh đúng thứ tự sơ đồ, chọn có chạy `verify.sh` hay không từ trạng thái Git, in thời gian và tóm tắt; chỉ trong chế độ hook mới hỏi khối commit. Lý do tách kiểm tài liệu ra khỏi build/test được giải thích ở [ADR-005](../../decisions.md): tài liệu vẫn phải được chấm trong chính lượt chỉ sửa tài liệu.

Claude Stop gọi `./scripts/gate.sh --hook`; dev hoặc Codex chạy `./scripts/gate.sh`. Nó đọc input JSON từ stdin chỉ khi có `--hook`, đọc Git status và output các cổng; nhóm được coi là tài liệu là `docs/`, `work/`, `quality/` và mọi tên kết thúc `.md`. Dòng chi tiết của PASS/SKIP được ẩn có đếm, còn FAIL/NOTE hiện đủ. Thoát 0 khi không đỏ hoặc không có repo để chạy; 2 khi các bước kiểm đỏ; khi Gate 7 đỏ thì chuyển mã thoát của nó. Test là [gate.test.sh](#gate-test-sh), không có ignore riêng.

<a id="check-scope-sh"></a>
### `check-scope.sh`

[File nguồn](../../../scripts/check-scope.sh) kiểm thay đổi có nằm trong phạm vi đã khai. Một pattern kết thúc `/` phủ cả thư mục, `*` khớp cả qua dấu `/`, `!` cấm trong chính file scope ấy; một task khác vẫn có thể cho phép cùng đường dẫn. [ADR-063](../../decisions.md) giải thích vì sao mỗi task có file scope riêng: tránh phiên này làm mất phạm vi của phiên khác và giữ thước đo tới lúc giao commit.

Gate 3 gọi mỗi lượt; brief gọi `--list`; Gate 7b và hook Git gọi `--match`. Nó đọc `work/backlog.md`, `work/scope/`, stub cũ `work/scope.txt` và trạng thái Git; `SCOPE_DIR` đổi thư mục scope cho test. Bình thường chỉ scope của task ở In Progress, kể cả đã tick, và mã chưa có dòng backlog được hợp lại. Scope của mã ở mục khác được báo NOTE rồi bỏ qua. File tracked ngoài scope, stub cũ còn pattern hoặc file scope bị track làm thoát 1; untracked ngoài scope chỉ note theo [ADR-003](../../decisions.md). Đạt hoặc bỏ qua vì chưa khai scope thì thoát 0.

Chạy `./scripts/check-scope.sh`; dùng `./scripts/check-scope.sh --list` để thấy `active`, `orphan`, `unknown`. Lệnh `./scripts/check-scope.sh --match --task T-387 docs/private/script/giai-thich-scripts.md` in các path ngoài scope rồi vẫn thoát 0: **phải đọc output**, không lấy mã 0 làm kết luận khớp. `--task` có thể lặp; có scope của mã được chọn thì dùng nó dù task đã rời In Progress, không tìm thấy file nào thì quay về hợp active và unknown. Test: [check-scope.test.sh](#check-scope-test-sh); không có `.ignore` riêng.

<a id="check-links-sh"></a>
### `check-links.sh`

[File nguồn](../../../scripts/check-links.sh) tìm đường dẫn chết trong các tài liệu chỉ đường. Nó nhận link Markdown hoặc đường dẫn trong backtick có dấu `/` và đuôi nằm trong tập hỗ trợ; bỏ khối code, URL, neo và các dạng mẫu không phải đường cụ thể. [F-007](../../../work/findings.md) ghi lý do có cổng: bản xuất khẩu từng chỉ người ngoài repo tới những file không tồn tại.

Gate 1b gọi mọi lượt. Nó đọc Markdown đã track hoặc untracked trong các vùng header liệt kê, gồm tài liệu gốc, `docs/`, `quality/`, `master_plan/`, các lane prompt được chọn và `.claude/`; bỏ `work/` và `prompt/maintenance/`. Đường có thể mở từ gốc repo hoặc thư mục tài liệu. File tracked có link chết và ignore hết hạn làm `FAIL`, thoát 1; link chết ở untracked chỉ `note`, còn sạch in `OK`, thoát 0. Nó không kiểm neo trong trang, không phải bộ kiểm mọi loại link.

Chạy `./scripts/check-links.sh`. Script cũng nhận gốc kiểm làm đối số đầu; `CHECK_LINKS_IGNORE` đổi file ngoại lệ cho test. Xem [check-links.ignore](#check-links-ignore) và [check-links.test.sh](#check-links-test-sh).

<a id="check-doc-status-sh"></a>
### `check-doc-status.sh`

[File nguồn](../../../scripts/check-doc-status.sh) tìm chỗ cùng một mã bị kể thành hai trạng thái khác nhau. Nó ghép đoạn văn, dòng bảng hoặc gạch đầu dòng trước khi dò, nên cụm từ xuống dòng vẫn được đọc cùng nhau. [ADR-032](../../decisions.md) giải thích vì sao phép này chạy ngoài verify: lỗi thường xuất hiện khi chỉ sửa tài liệu; [F-015](../../../work/findings.md) là các lần đóng câu hỏi nhưng bỏ sót chỗ nhắc tới.

Gate 1c gọi mọi lượt. Nguồn là `docs/product/99-unknowns.md`, bảng vòng đời ở `docs/product/0-ba/ban-hang/05-vong-doi.md`, `docs/decisions.md`, các Markdown trong `docs/product/` và `quality/`. Nó so câu hỏi đã đóng với lời kể còn mở, lời phủ định với chuyển tiếp hợp lệ, và bảng giả định với trạng thái trong thân; bỏ code fence và nhận dấu kể lịch sử. Biến `DOC_STATUS_UNKNOWNS`, `DOC_STATUS_DECISIONS`, `DOC_STATUS_LIFECYCLE`, `DOC_STATUS_IGNORE`, `DOC_STATUS_SCAN` đổi nguồn cho test.

Chạy `./scripts/check-doc-status.sh`, hoặc truyền gốc kiểm ở đối số đầu. Output đỏ nêu nhóm lỗi và vị trí, sạch in `xanh` cùng số khối/mã/chuyển tiếp; thoát 1 khi lệch hoặc ignore hết hạn, 0 khi đạt hoặc bỏ qua ngoài repo. Xem [check-doc-status.ignore](#check-doc-status-ignore) và [check-doc-status.test.sh](#check-doc-status-test-sh). Đây là phép dò ngôn ngữ có khuôn, không phải chứng minh mọi câu văn nhất quán.

<a id="check-phase-boundary-sh"></a>
### `check-phase-boundary.sh`

[File nguồn](../../../scripts/check-phase-boundary.sh) bắt tài liệu một pha đặt tên thứ thuộc pha sau bằng các mẫu chữ bảo thủ. Pha thiết kế hệ thống bị dò SQL, endpoint và component/route; pha database chỉ bị dò endpoint và component/route; pha backend chỉ bị dò phần frontend. [ADR-035 và ADR-050](../../decisions.md) giải thích ranh giới sở hữu và vì sao không thể dùng cùng mẫu cho cả ba vùng.

Gate 1d gọi mọi lượt nhưng chỉ đọc Markdown **đang đổi** ở `docs/product/1-system-design/`, `docs/product/2-db/`, `docs/product/3-be/`, gồm cả untracked. Chạy `./scripts/check-phase-boundary.sh` từ gốc; không có cờ riêng hay đối số gốc. Không có file cần soát thì in `skipping`, có file sạch thì `OK`; cả hai thoát 0, vi phạm thoát 1 kèm pha, file và dòng. Tên trơn trong backtick hoặc hình không chắc còn cần người rà.

Test: [check-phase-boundary.test.sh](#check-phase-boundary-test-sh); ngoại lệ: [check-phase-boundary.ignore](#check-phase-boundary-ignore). Lưu ý ở bản đang mô tả, thân script chỉ loại các dòng khớp chuỗi ignore, **chưa có bước phát hiện ignore hết hạn**, dù câu tổng quát trong CLAUDE.md §5 yêu cầu gỡ chúng. Không suy từ hai gate tài liệu kia rằng gate này đã tự chấm điều đó.

<a id="check-schema-names-sh"></a>
### `check-schema-names.sh`

[File nguồn](../../../scripts/check-schema-names.sh) so tên bảng còn lại sau các migration xuôi với tên bảng tài liệu nhắc theo khuôn. Nó đọc lần lượt tạo, xoá, đổi tên bảng; phía Markdown nhận ô đầu bảng có tiêu đề “Bảng” và dạng bảng.cột trong backtick, loại tên file và schema đã biết. [ADR-053 luật 2](../../decisions.md) là lý do: migration sở hữu tên thật, tài liệu giữ ý định; lệch cần được nêu ra, không tự chữa migration cho khớp lời văn.

Gate 1e gọi mọi lượt, chỉ đọc `db/migrations/*.up.sql` và `docs/product/2-db/*.md`, không cần database. `SCHEMA_NAMES_MIG_DIR` và `SCHEMA_NAMES_DOC_DIR` đổi nguồn cho test. Chạy `./scripts/check-schema-names.sh`; output in cả hai tập, kết quả so hai chiều và PASS/FAIL, để tránh “hai tập rỗng do đọc sai nên tưởng xanh” như [F-017](../../../work/findings.md). Thoát 0 khi khớp hoặc chưa có gì ở cả hai phía, 1 khi lệch/đọc lỗi; có file mà không rút được tên cũng đỏ. Test: [check-schema-names.test.sh](#check-schema-names-test-sh); không có ignore, không kiểm tên cột.

<a id="check-write-paths-sh"></a>
### `check-write-paths.sh`

Trong [file nguồn](../../../scripts/check-write-paths.sh), **ô ghi** là khả năng thêm dòng vào một bảng hoặc sửa một cột; **cửa ghi** là lối vào có tên sở hữu các ô ấy, biểu diễn bằng thư mục SQL. Script liệt kê ô tới cửa và bắt hai cửa chung ô, câu ghi ngoài cửa hoặc loại ghi không được nhận. [ADR-082, ADR-083](../../decisions.md) và [QC-13](../../product/2-db/10-quy-uoc-code.md) giải thích vì sao cần phép liệt kê này và khuôn code nguồn để đọc được nó.

Gate 1f gọi mọi lượt; `check-sqlcgen.sh` cũng gọi trước khi sinh code. Nó đọc Go không phải test, SQL dưới `be/`, `be/sqlc.yaml` và migration xuôi; kiểm từng nguồn SQL có một annotation và một câu, cấu hình đủ miền/cửa, hằng SQL sinh khớp nguồn. `WRITE_PATHS_BE_DIR` và `WRITE_PATHS_MIG_DIR` đổi gốc cho test. Đây là bộ đọc khuôn, không chứng minh giao dịch, quyền hay SQL ghép động.

Chạy `./scripts/check-write-paths.sh`; thêm `--list` để in mỗi dòng bảng, loại, cột và cửa cách nhau bằng tab. PASS kèm số ô/cửa/file; FAIL nêu vị trí và lý do. Thoát 0 khi sạch hoặc chưa có backend, 1 khi lỗi/vi phạm. Test: [check-write-paths.test.sh](#check-write-paths-test-sh); không có ignore.

<a id="check-api-contract-sh"></a>
### `check-api-contract.sh`

[File nguồn](../../../scripts/check-api-contract.sh) đối chiếu hợp đồng API với route Go, mã lỗi/status, tên từ chối của migration và ma trận quyền của cửa. Nó còn so phiên bản hợp đồng với HEAD khi nội dung đổi. [ADR-084 và ADR-085](../../decisions.md) giải thích lý do: hợp đồng và code phải khớp, tên ràng buộc theo migration, và thư mục cửa, dòng ma trận, khai báo quyền phải cùng một tập.

Gate 1g gọi mọi lượt, kể cả chỉ đổi hợp đồng. Nó đọc `docs/product/3-be/openapi.yaml`, file `02-vai-va-quyen.md` cạnh hợp đồng, Go dưới `be/` trừ test, và `db/migrations/`. `API_CONTRACT_FILE`, `API_CONTRACT_BE_DIR`, `API_CONTRACT_MIG_DIR` thay nguồn cho test. Bộ đọc chỉ nhận khuôn YAML và route đã định; không so toàn bộ request/response với struct Go.

Chạy `./scripts/check-api-contract.sh`; `./scripts/check-api-contract.sh --list` in đầy đủ các tập đường gọi, mã, ánh xạ và cửa. PASS/FAIL đi cùng số phần tử mỗi phía; thoát 1 khi lệch hoặc lỗi đọc, 0 khi đạt hoặc chưa có cả backend lẫn hợp đồng. Test: [check-api-contract.test.sh](#check-api-contract-test-sh); không có ignore.

<a id="check-gin-imports-sh"></a>
### `check-gin-imports.sh`

[File nguồn](../../../scripts/check-gin-imports.sh) đọc khai báo import để giữ Gin ở biên HTTP. Nó nhận import một dòng hoặc khối, cả bí danh và gói con; chỉ cho phép handler đúng vị trí, server, middleware và file Go test. [QC-12](../../product/2-db/10-quy-uoc-code.md) giải thích mục đích: service và repository không lệ thuộc ngữ cảnh HTTP.

Gate 1h gọi mọi lượt. Script chỉ đọc Go trong `be/`, che chú thích và không cần Go compiler; `GIN_IMPORTS_BE_DIR` đổi gốc cho test. Chạy `./scripts/check-gin-imports.sh`, không có cờ riêng. PASS thoát 0, kể cả chưa có gốc; vi phạm nêu file:dòng và FAIL, thoát 1; lỗi công cụ/đọc cũng làm lệnh thất bại. Nó không phân tích kiểu Gin được truyền qua gói trung gian. Test: [check-gin-imports.test.sh](#check-gin-imports-test-sh); không có ignore.

<a id="reconcile-sh"></a>
### `reconcile.sh`

[File nguồn](../../../scripts/reconcile.sh) là bộ đối chiếu: mỗi câu SQL mô tả một tập đáng lẽ rỗng; tập có phần tử hoặc câu không chạy được là lỗi. Nó tách nhóm mã bất biến và nhóm quy ước dữ liệu, lấy tham số/danh sách từ owner lúc chạy. [ADR-053 và ADR-070](../../decisions.md) giải thích phép so mã và danh sách ngoại lệ có hạn; [F-077](../../../work/findings.md) giải thích trạng thái dành cho mệnh đề hành vi chỉ có test backend, còn [F-080](../../../work/findings.md) giải thích vì sao so mã được đưa thành Gate 1i.

Gate gọi `./scripts/reconcile.sh --codes` mọi lượt: so mã trong `quality/invariants.md`, câu ở `db/reconcile/`, dòng §2.1 của `docs/product/2-db/09-doi-chieu-bat-bien.md` và tên hàm Go test khi dòng khai “hành vi — tầng 3”. Nó **chỉ kiểm tên hàm**, không chạy test. Chế độ này vẫn đọc phần tham số của `docs/product/2-db/01-quy-uoc-du-lieu.md` và kiểm đầu vào múi giờ/giờ bán từ `master_plan/shop-facts.md`, nhưng không cần Docker. Các biến thay nguồn cho test là `RECONCILE_INVARIANTS`, `RECONCILE_QUERY_DIR`, `RECONCILE_DOC`, `RECONCILE_BE_DIR`.

Chạy đầy đủ bằng `./scripts/reconcile.sh` trên database làm việc, hoặc `./scripts/reconcile.sh --project banhcuon` với tên compose project phù hợp. Nó còn đọc bảng vòng đời, ánh xạ trong các tài liệu database và `db/reconcile/prelude.sql`, chạy các câu trong một phiên kết nối, dùng bảng/hàm tạm để đối chiếu. `db-check.sh` gọi bản đầy đủ trên project kiểm riêng và dùng `--emit-prelude`, `--emit-queries` để lấy SQL cho phần cài lỗi; hai cờ emit dành cho bộ chứng minh, không phải chạy kiểm dữ liệu. `-h` hoặc `--help` in trích header.

Output có PASS/FAIL cho mã và từng câu, NOTE cho phần có lý do chưa có câu, kèm tổng cuối. Thành công thoát 0, kiểm hỏng thoát 1, tham số lạ thoát 2. Test: [reconcile.test.sh](#reconcile-test-sh); không có `.ignore`: ngoại lệ của phép so mã nằm ở owner §2.1, không nằm trong script.

## Bộ kiểm build và test

<a id="verify-sh"></a>
### `verify.sh`

[File nguồn](../../../scripts/verify.sh) điều phối việc biên dịch, kiểm code sinh và chạy test. Nó dừng ở bước đầu tiên thất bại, khác với việc `gate.sh` gom kết quả nhiều cổng tĩnh. [ADR-005](../../decisions.md) giải thích việc bỏ qua build/test cho lượt chỉ sửa tài liệu; phần chú thích về T-324 trong file nguồn giải thích việc chọn test theo đầu vào để giảm thời gian một lượt.

Gate 1 gọi khi có thay đổi ngoài nhóm tài liệu. Có `be/go.mod` thì script kiểm định dạng bằng gofmt, chạy go vet, go build và [check-sqlcgen.sh](#check-sqlcgen-sh); chỉ gọi [be-check.sh](#be-check-sh) khi Git báo thay đổi ở `be/`, `db/`, `compose.yaml` hoặc `scripts/be-check.sh`. Có `fe/package.json` thì luôn chạy [check-fe-rules.sh](#check-fe-rules-sh); chỉ gọi [fe-check.sh](#fe-check-sh) khi đổi `fe/`, `docs/product/3-be/openapi.yaml`, `scripts/fe-check.sh` hoặc `scripts/check-fe-rules.sh`. Nếu có `package.json` ở gốc và có npm, nó chạy test, lint, build với `--if-present`, tức bỏ qua lệnh chưa được khai trong package.

Nhánh database cần có `db/` và có thay đổi ở `db/`, `compose.yaml`, `scripts/db-check.sh`, `scripts/reconcile.sh` hoặc `docs/product/2-db/`; khi ấy gọi [db-check.sh](#db-check-sh). Cuối cùng, nếu `scripts/` đổi thì chạy mọi `scripts/*.test.sh`. Nếu không, chỉ chọn năm test theo đầu vào riêng: `fe-check.test.sh` theo `fe/` và hợp đồng API; `check-write-paths.test.sh` theo `be/` và migration; `check-sqlcgen.test.sh` theo `be/go.mod`, `be/go.sum` và migration; `reconcile.test.sh` theo `db/reconcile/qd.sql`; `be-check.test.sh` theo owner QC và `quality/invariants.md`. Đây là lựa chọn bên trong verify: nếu gate ngoài đã SKIP verify do chỉ sửa tài liệu thì các nhánh này không được xét.

Chạy `./scripts/verify.sh` từ gốc repo, không có cờ riêng. Output gồm bước đang chạy, lý do skipped, thời gian từng bước và từng test; chỉ tới cuối mới in `Verification passed.` rồi thoát 0. Lỗi đầu tiên trả mã khác 0; thiếu Docker khi đã chọn kiểm backend/database là lỗi, không phải SKIP. Không có test hay ignore mang tên riêng cho verify; [gate.test.sh](#gate-test-sh) kiểm cả cách chọn nhánh và gọi test bằng fixture.

<a id="check-sqlcgen-sh"></a>
### `check-sqlcgen.sh`

[File nguồn](../../../scripts/check-sqlcgen.sh) sinh lại code từ SQL trong cây tạm rồi so tập file và nội dung với code đã có. Nó bắt file sinh bị sửa tay, thiếu, dư hoặc không còn cấu hình tạo ra nó. [ADR-093](../../decisions.md) và [QC-13](../../product/2-db/10-quy-uoc-code.md) giải thích vì sao code chạy phải khớp nguồn SQL mà cổng cửa ghi đã kiểm; phép so này không chứng minh query đúng nghiệp vụ.

Verify gọi sau build backend. Script đọc `be/sqlc.yaml`, các thư mục `internal/*/sql/`, `internal/*/internal/sqlcgen/` dưới backend và `db/migrations/`; `SQLCGEN_BE_DIR`, `SQLCGEN_MIG_DIR` đổi nguồn cho test. Có cấu hình thì gọi [check-write-paths.sh](#check-write-paths-sh) trước, chép cấu hình và SQL vào thư mục tạm, liên kết migration rồi chạy `go tool sqlc generate` từ module backend. Nó không ghi đè code đang làm việc.

Chạy `./scripts/check-sqlcgen.sh`, không có cờ riêng. Không có cấu hình lẫn code sinh thì in `chưa miền nào chuyển`, thoát 0; có code sinh mà thiếu cấu hình thì FAIL. Khớp in PASS, thoát 0; lệch hoặc lỗi sinh/đọc trả mã khác 0, các nhánh kiểm chủ động dùng 1. Test là [check-sqlcgen.test.sh](#check-sqlcgen-test-sh), không có ignore.

<a id="be-check-sh"></a>
### `be-check.sh`

[File nguồn](../../../scripts/be-check.sh) chạy kiểm tên test rồi thử backend trên PostgreSQL thật. Nó dựng một database mẫu đã migrate và tạo database riêng cho từng gói Go có test, nên dữ liệu gói trước không rơi sang gói sau. [QC-15, QC-16, QC-17](../../product/2-db/10-quy-uoc-code.md) và [ADR-144](../../decisions.md) giải thích mục đích kiểm vai kết nối, múi giờ và cô lập từng gói; [F-061](../../../work/findings.md) giải thích vì sao phép kiểm tên phải chạy cả khi chỉ đổi backend.

Verify gọi theo điều kiện ở mục trên. Script đọc trực tiếp khối shell dưới QC-17 trong owner quy ước, chạy chúng và coi output không rỗng là lỗi; không chép phép kiểm vào script. Sau đó nó đọc `compose.yaml`, migration, các gói Go và con trỏ múi giờ từ `master_plan/shop-facts.md`, dựng compose project riêng với `DB_PORT=0`. Nó bỏ `PGTZ` và `PGOPTIONS` khỏi môi trường, truyền `BANHCUON_TEST_APP_DSN`, `BANHCUON_TEST_OWNER_DSN`, `BANHCUON_SHOP_TZ` cho test. DSN là chuỗi thông tin dùng để kết nối database.

Chạy `./scripts/be-check.sh` để kiểm đầy đủ, hoặc `./scripts/be-check.sh --names-only` để chỉ chấm QC-17, không cần Docker. Muốn giữ database của lần test đỏ để điều tra thì chạy `BE_CHECK_KEEP_DB=1 ./scripts/be-check.sh`; script in project, DSN chủ của gói đỏ và lệnh dọn, đồng thời ghi dấu giữ dưới `lean-ai-kept-db` trong thư mục Git dùng chung. Những đường thành công, lỗi dựng database/migration hoặc bị ngắt vẫn dọn project của mình. Output dùng PASS/FAIL/NOTE; thoát 0 khi đạt, 1 khi lỗi, 130/143 khi nhận tín hiệu ngắt/dừng. Test: [be-check.test.sh](#be-check-test-sh); không có ignore.

<a id="check-fe-rules-sh"></a>
### `check-fe-rules.sh`

[File nguồn](../../../scripts/check-fe-rules.sh) dò mẫu chữ để bắt các cách viết frontend trái với kiến trúc đã chọn: tự cộng tiền, dùng bộ UI thuộc danh sách bị cấm, bật cache Next theo mẫu bị cấm, tự ghi cache query và dùng CSS module. [ADR-100, ADR-102](../../decisions.md) sở hữu các lựa chọn kiến trúc; [F-075](../../../work/findings.md) giải thích phép chặn CSS module vì kiểu đã từng không được áp dụng như người viết tưởng. Đây là bộ dò tĩnh bằng Perl, không phải trình phân tích đầy đủ cú pháp hay test màn hình.

Verify gọi khi có `fe/package.json`. Script đọc các file TypeScript/JavaScript, `package.json` và file có đuôi `.module.css` dưới `fe/`, bỏ `node_modules`, `.next` và code API sinh ở `fe/src/lib/api/schema.ts`; `FE_RULES_DIR` đổi gốc cho test. Các nhãn lỗi gồm `cong-tien`, `bo-ui-ngoai`, `cache-next`, `ghi-tay-cache`; riêng CSS module được báo bằng mã `F-075`. Tên biến và mẫu import quyết định phép dò nên trường hợp động hay bí danh vẫn cần review.

Chạy `./scripts/check-fe-rules.sh`, không có cờ riêng, không cần Node. Sạch hoặc chưa có gốc frontend in PASS, thoát 0; vi phạm in file:dòng và nhãn lỗi, riêng CSS module chỉ cần tên file, rồi kết luận FAIL và thoát 1. Lỗi đọc/công cụ cũng trả mã khác 0. Test là [check-fe-rules.test.sh](#check-fe-rules-test-sh); không có ignore để miễn từng dòng vi phạm.

<a id="fe-check-sh"></a>
### `fe-check.sh`

[File nguồn](../../../scripts/fe-check.sh) so type API sinh với hợp đồng, rồi chạy lint, typecheck, test và build frontend. Type là mô tả hình dữ liệu cho TypeScript; sinh lại từ hợp đồng giúp phát hiện code sinh đã cũ. [QC-18](../../product/2-db/10-quy-uoc-code.md) là lý do có bộ kiểm; phần chú thích T-330 giải thích phép thử CLI sau khi cài gói, còn [F-076](../../../work/findings.md) giải thích giới hạn chạy lại build.

Verify gọi khi đầu vào frontend đổi. Script đọc `fe/package.json`, hợp đồng `docs/product/3-be/openapi.yaml`, CLI cục bộ trong `node_modules` và `fe/src/lib/api/schema.ts`. `FE_CHECK_DIR`, `FE_CHECK_OPENAPI` đổi nguồn; `FE_CHECK_ONLY=apigen` chỉ so phần code sinh, không tự cài gói. Chế độ đầy đủ kiểm CLI `openapi-typescript` có chạy được trước và sau `npm ci`, không chỉ kiểm thư mục cài gói tồn tại. Lệnh `gen:api` trong package phải là CLI trực tiếp với đối số đơn giản, có `-o` hoặc `--output` đúng đích; script không thực thi một chuỗi shell tuỳ ý lấy từ JSON.

Chạy `./scripts/fe-check.sh`, hoặc `FE_CHECK_ONLY=apigen ./scripts/fe-check.sh`. Phép sinh để so chỉ ghi thư mục tạm; lint/test/build thông thường vẫn có thể tạo cache và sản phẩm build. Nếu type lệch, nó in phần đầu diff và lệnh sửa `cd fe && npm run gen:api`. Build chỉ được chạy lại một lần khi output chứa cả `SecurityFatalError` và `Retry the same command`; vẫn in NOTE, và lần hai hỏng thì FAIL. Thành công hoặc thiếu package in PASS/bỏ qua tương ứng và thoát 0; bước hỏng đầu tiên trả mã khác 0. Test: [fe-check.test.sh](#fe-check-test-sh); không có ignore.

<a id="db-check-sh"></a>
### `db-check.sh`

[File nguồn](../../../scripts/db-check.sh) kiểm database từ lúc dựng rỗng tới migration, dữ liệu mồi, bộ đối chiếu và kịch bản nghiệm thu. Nó chạy migration xuôi, lùi, xuôi lại, so lược đồ và kiểm cả trường hợp đường lùi phải từ chối khi đã có dữ liệu. [QC-07](../../product/2-db/10-quy-uoc-code.md) giải thích việc dùng database kiểm riêng; [F-001](../../../work/findings.md) giải thích vì sao các phép kiểm được đọc từ owner lúc chạy thay vì chép lại trong script.

Verify gọi khi nhánh database được chọn. Script đọc `compose.yaml`, `db/migrations/`, các khối QC trong `docs/product/2-db/`, `db/tests/`, `db/seed/`, `db/reconcile/`, `db/scenario/` và con trỏ tham số trong owner dữ liệu, múi giờ trong `master_plan/shop-facts.md`. Mỗi file test SQL chạy trong giao dịch rồi rollback. Dữ liệu mồi được dùng để thử các ca đã khai ở owner; kịch bản nghiệm thu thì commit từng bước và đọc lại bằng kết nối khác. Các phép đối chiếu gọi [reconcile.sh](#reconcile-sh) trên compose project kiểm, không trên project làm việc.

Phần chứng minh cố ý cài lỗi rồi đòi đúng tập câu đối chiếu phải kêu; nó lấy SQL qua hai cờ emit của reconcile. `DB_CHECK_PROOF_JOBS` chọn số phiên chạy phần này, mặc định 4; giá trị không hợp lệ được hạ về 1 và số phiên không vượt số file. Mỗi phiên có database riêng. `DB_PORT=0` để Docker chọn cổng; tên project có PID, tức mã tiến trình, giúp lượt sau nhận ra project kiểm đã chết để dọn, nhưng vẫn tôn trọng dấu giữ của [be-check.sh](#be-check-sh). [F-082](../../../work/findings.md) giải thích phép nhận dấu xanh sau tiền tố NOTICE: nhận dấu đúng ở cuối dòng, không nhận một chữ khác chỉ có cùng phần đuôi.

Chạy `./scripts/db-check.sh`, không có cờ riêng. Cần Docker hoạt động; thiếu Docker là FAIL. Output có PASS/FAIL/NOTE, thời gian từng khối và kết luận `db-check: PASS` hoặc `db-check: FAIL`; thoát 0/1 tương ứng, 130/143 khi bị ngắt/dừng. Khi kết thúc nó dọn project của mình; đây là lệnh dựng và ghi database kiểm thật, không chỉ đọc file. Test [db-check.test.sh](#db-check-test-sh) chỉ kiểm các hàm trợ giúp bằng fixture, không thay lần chạy đầy đủ; không có ignore riêng.

## Khối commit và hook Git

<a id="check-commit-block-sh"></a>
### `check-commit-block.sh`

[File nguồn](../../../scripts/check-commit-block.sh) đọc transcript của Claude để xem lượt kết thúc đã có khối commit đúng khuôn chưa. Gate 7 hỏi có khối; Gate 7b kiểm phạm vi file trong khối và trong index thật. [ADR-006, ADR-063](../../decisions.md) giải thích vì sao phải bàn giao lệnh rõ ràng và kiểm theo task; [F-084](../../../work/findings.md) giải thích hai dòng chặn cần có trước khi ghép nội dung vào index bằng blob.

Gate chỉ gọi `./scripts/check-commit-block.sh --hook` khi có input hook và các cổng trước xanh. Nó đọc JSON stdin để lấy `transcript_path`, đọc phần trả lời của assistant sau tin nhắn người dùng gần nhất, trạng thái Git, lịch sử subject, index và scope thông qua [check-scope.sh](#check-scope-sh). Khi chỉ có untracked, hoặc thiếu input/transcript/công cụ đọc hợp lệ, nó có thể thoát 0 mà không kiểm khối. Vì vậy chạy `./scripts/check-commit-block.sh` tay không có input không chứng minh đã đạt Gate 7; muốn thử cơ chế nên chạy [check-commit-block.test.sh](#check-commit-block-test-sh).

Script bắt lệnh add gom rộng, file ngoài scope và scope file bị đưa vào khối/index. Khối có subject đã xuất hiện trong lịch sử được coi là đã thực hiện, nhưng index hiện tại vẫn được kiểm. Với `git update-index --cacheinfo` hoặc `git apply --cached`, nó còn đòi `set -e` và phép so HEAD có nhánh dừng khi sai nằm trước bước ghi index trong cùng khối; nó chỉ đọc cú pháp, không chạy các lệnh ấy.

Khi cần nhắc, output nêu lỗi và hướng dẫn rồi thoát 2; khi đạt, bỏ qua hoặc đã nhắc cùng trạng thái cây thì thoát 0. Dấu đã nhắc được ghi vào `lean-ai-commit-block` dưới thư mục Git thực của checkout; đây là lý do chạy lại mà im không đủ chứng minh khối đã đúng. Không có ignore riêng; test đi kèm là [check-commit-block.test.sh](#check-commit-block-test-sh).

<a id="install-hooks-sh"></a>
### `install-hooks.sh`

[File nguồn](../../../scripts/install-hooks.sh) trỏ cấu hình Git của clone tới các hook đã nằm trong repo và đặt quyền chạy cho chúng. [ADR-010](../../decisions.md) giải thích vì sao cần cài ở mỗi clone: thư mục `.git/` không được mang theo khi clone, còn file dưới `scripts/hooks/` thì có. Cấu hình `core.hooksPath` thay thế chỗ tìm hook cũ, không cộng hai bộ hook lại.

Dev chạy `./scripts/install-hooks.sh` khi cài clone; [brief.sh](#brief-sh) chỉ gọi `./scripts/install-hooks.sh --check` để hỏi trạng thái. Script đọc cấu hình local, thư mục hook và các hook cũ trong `.git/hooks/`; chế độ cài in cảnh báo nếu chỗ cũ có hook thật rồi đổi cấu hình. Chế độ `--check` không ghi gì, thường im lặng: thoát 0 khi cấu hình đúng và `commit-msg`, `pre-commit` có quyền chạy; 1 nếu chưa đạt. Bản này **chưa kiểm quyền chạy của post-commit trong nhánh --check**, dù chế độ cài đặt quyền cho cả thư mục.

Chế độ cài in tên hook và trạng thái sẵn sàng, thoát 0; thiếu repo/thư mục hoặc ghi cấu hình thất bại thì 1. Test cài đặt nằm trong [commit-msg.test.sh](#commit-msg-test-sh) và [pre-commit.test.sh](#pre-commit-test-sh); không có file test hay ignore mang tên riêng cho installer.

<a id="hooks-pre-commit"></a>
### `hooks/pre-commit`

[File nguồn](../../../scripts/hooks/pre-commit) chấm danh sách file đã stage trước khi Git tạo commit. Toàn bộ danh sách phải nằm trong scope của **một** task; cộng phạm vi của nhiều task cho vừa không đủ. [F-025](../../../work/findings.md) giải thích lỗi gom nhiều việc vào cùng commit mà Gate 3 của cả cây không bắt được.

Git gọi hook sau khi đã cài; chạy tay bằng `./scripts/hooks/pre-commit` cũng đọc index hiện tại. Nó đọc tên file trong diff staged và mọi file scope có pattern, gọi [check-scope.sh](#check-scope-sh) với `--match --task` cho từng ứng viên, kể cả scope của task đã Done. Không có file staged hoặc không có scope hữu hiệu thì thoát 0; vừa một task thì im và thoát 0. Không vừa thì in các file ngoài phạm vi, gợi ý lệnh bỏ stage và thoát 1, nhưng không tự sửa index. Test: [pre-commit.test.sh](#pre-commit-test-sh); không có ignore.

<a id="hooks-commit-msg"></a>
### `hooks/commit-msg`

[File nguồn](../../../scripts/hooks/commit-msg) đọc subject, tức dòng tiêu đề commit, để chặn lời nhắn quá ngắn hoặc trùng subject đã có trong lịch sử tới HEAD. [ADR-010, ADR-062](../../decisions.md) và [F-011](../../../work/findings.md) giải thích vì sao Git phải tự chấm cả commit gõ tay ở terminal. Nó không viết lại lời nhắn cho người dùng.

Git truyền đường dẫn file lời nhắn ở đối số đầu. Hook chọn dòng không trống, không phải chú thích đầu tiên; bỏ tiền tố task theo khuôn của nó rồi đòi ít nhất hai từ, tám ký tự. Dài hơn 72 ký tự chỉ cảnh báo. Các subject dành cho merge, revert và commit hỗ trợ sửa lịch sử được miễn theo header; khi nhận ra đang amend, phép dò trùng bỏ subject ở HEAD. Việc nhận ra amend phụ thuộc thông tin tiến trình cha nên không phải lúc nào cũng có; thông báo lỗi giải thích đường xử lý đó.

Để thử tay mà không commit, tạo file lời nhắn tạm rồi truyền cho hook:

```bash
message=$(mktemp)
printf '%s\n' 'Giải thích bộ script của repo' > "$message"
./scripts/hooks/commit-msg "$message"
```

Lệnh trên chỉ tạo file tạm cho lời nhắn. Hook đọc thêm lịch sử Git và thông tin tiến trình, không ghi vào file lời nhắn; đạt hoặc thuộc diện bỏ qua thì thoát 0, vi phạm thì in lý do và thoát 1. Cờ `--no-verify` là cờ của `git commit`, không phải cờ của hook. Test là [commit-msg.test.sh](#commit-msg-test-sh), không có ignore.

<a id="hooks-post-commit"></a>
### `hooks/post-commit`

[File nguồn](../../../scripts/hooks/post-commit) dọn scope của việc đã commit và nhắc cách dọn worktree, branch còn lại. Phần chú thích T-320 và [CLAUDE.md §6.2](../../../CLAUDE.md) giải thích mục đích: scope đã hoàn tất không nên còn gây nhiễu cho phiên sau. Hook này chạy sau khi commit đã thành công, không phải cổng từ chối commit.

Nó đọc subject ở HEAD, dòng task trong `work/backlog.md`, `work/scope/`, danh sách worktree và tên branch. Nếu subject có mã và dòng task đã tick, nó **xoá file scope tương ứng**; chưa tick thì giữ. Lệnh xoá worktree/branch chỉ được in ra, không tự thực hiện. Với subject không mã, nó có thể gọi [check-scope.sh](#check-scope-sh) để tìm scope phủ commit và gợi ý dọn cho việc L0.

Chạy `./scripts/hooks/post-commit` sẽ áp dụng lại việc dọn cho HEAD hiện tại, nên đây là lệnh có tác dụng ghi/xoá, không phải xem trước. Để học bằng fixture, dùng [post-commit.test.sh](#post-commit-test-sh). Hook in thông tin dọn hoặc lời nhắc, có thể im khi không có gì cần làm, và các đường kết thúc đều thoát 0 để không chặn; không có ignore riêng.

## Công cụ phiên, backlog và chạy dev

<a id="brief-sh"></a>
### `brief.sh`

[File nguồn](../../../scripts/brief.sh) in bản chỉ đường về trạng thái repo ở đầu phiên: việc đang làm, scope, việc Ready kế tiếp, findings và câu hỏi mở, ADR mới, commit gần đây, ngày đổi owner và thay đổi chưa commit. [F-001](../../../work/findings.md) giải thích vì sao brief chỉ trỏ tới dữ kiện, không chép luật hay giá; [F-012](../../../work/findings.md) giải thích vì sao danh sách bị cắt phải nói rõ phần còn lại ở đâu.

Claude SessionStart gọi khi bắt đầu, xoá ngữ cảnh, tiếp tục hoặc nén ngữ cảnh; Codex chạy tay theo [CLAUDE.md §7.1](../../../CLAUDE.md). Script đọc backlog, unknowns, findings, decisions, scope và thông tin Git; gọi [check-scope.sh](#check-scope-sh) với `--list`, [install-hooks.sh](#install-hooks-sh) với `--check`. Scope không còn active được gộp thành lời nhắc để tránh lấn các việc đang làm. Dòng đã tick nhưng chưa chuyển khỏi In Progress được nhắc dùng [archive-done.sh](#archive-done-sh), chứ brief không gọi lệnh chuyển.

Chạy `./scripts/brief.sh`, không có cờ riêng. `BRIEF_MAX_BYTES` đặt ngưỡng cảnh báo độ dài, mặc định 9000 byte; đây không phải lời hứa cắt toàn bộ output vừa đúng ngưỡng. Các danh sách có giới hạn riêng và báo `ĐÃ CẮT`. Output là bản chỉ đường và cảnh báo, không phải PASS/FAIL của một cổng; mọi đường đều thoát 0. Test: [brief.test.sh](#brief-test-sh); không có ignore.

<a id="archive-done-sh"></a>
### `archive-done.sh`

[File nguồn](../../../scripts/archive-done.sh) chuyển dòng In Progress đã tick và đã có commit sang Done, rồi đưa phần mô tả dài đủ điều kiện vào file lưu trữ. Phần chú thích T-320 và [CLAUDE.md §6.2](../../../CLAUDE.md) giải thích việc này giúp backlog sống gọn hơn mà vẫn giữ lịch sử. Script dùng subject trong lịch sử Git để nhận biết mã việc đã commit, không suy từ dấu tick rằng commit đã tồn tại.

Dev gọi tay; brief chỉ nêu tên lệnh khi thấy việc còn đọng. Nó đọc `work/backlog.md`, `work/backlog_archive.md` và lịch sử Git, kiểm dòng task, vị trí phần mô tả và neo tường minh. Mã trùng, neo trùng/không khớp, mô tả còn thuộc Ready/In Progress hoặc dòng tick chưa có commit đều được giữ lại thay vì đoán. Mô tả của việc đã ở Done cũng được xét lưu trữ; điều kiện commit dùng để chuyển dòng từ In Progress.

Chạy `./scripts/archive-done.sh` để xem trước: in các mục sẽ chuyển và lý do giữ, không sửa file. `./scripts/archive-done.sh --apply` mới ghi hai file backlog/lưu trữ, cập nhật đường dẫn và in số dòng, mô tả, byte đã xử lý. Bình thường thoát 0; đối số sai hoặc thiếu cấu trúc/đầu vào bắt buộc thì 2. Không được dùng `--apply` như một bước kiểm chỉ đọc. Test: [archive-done.test.sh](#archive-done-test-sh); không có ignore.

<a id="dev-iphone-sh"></a>
### `dev-iphone.sh`

[File nguồn](../../../scripts/dev-iphone.sh) chuẩn bị chứng chỉ HTTPS cục bộ để mở dev server trên iPhone qua IP Wi-Fi của Mac. Header không trỏ ADR/QC/F riêng; mục đích nằm ngay trong header, còn chú thích T-331 trong thân giải thích việc chặn hai Next dev server cùng thư mục và giữ khoá riêng khỏi Git. Đây là công cụ chạy ứng dụng, không phải gate hay test.

`make dev-iphone` gọi script; chạy tay bằng `bash scripts/dev-iphone.sh` để tự lấy IP từ giao diện mạng, hoặc truyền IP mạng riêng làm đối số đầu. Qua make, biến `IP` chọn địa chỉ thay cho tự dò. Script kiểm IP, tiến trình Next và OpenSSL, đọc/tạo chứng chỉ cùng khoá dưới `.dev/iphone/`, chứng chỉ CA công khai dưới `.dev/iphone-public/`, và tạo `.dev/.gitignore` nếu thiếu. CA là chứng chỉ gốc cục bộ mà điện thoại cần tin cậy; thư mục công khai chỉ nhận chứng chỉ, không nhận khoá riêng.

Nó thiết lập `BANHCUON_ORIGIN`, `BANHCUON_DEV_BO_GIO_BAN`, `BANHCUON_DEV_IP`, `BANHCUON_ADDR`, `BANHCUON_BE_URL`, `PORT` và `FE_DEV_FLAGS` cho tiến trình con, gọi `make up` nếu database chưa chạy rồi chuyển sang `make dev-iphone-serve`. Output in URL, chỗ lấy chứng chỉ và cách dừng; không có nhãn PASS của quality gate. Đầu vào sai hoặc thiếu điều kiện thì thoát 1; khi đã chuyển sang make thì thời gian sống và mã thoát theo make. Không có `.test.sh` hay `.ignore` đi kèm trong danh sách này.

<a id="stop-dev-sh"></a>
### `stop-dev.sh`

[File nguồn](../../../scripts/stop-dev.sh) tìm server đang nghe TCP và gửi tín hiệu dừng nếu đúng tiến trình backend/frontend của repo này. Header không dẫn ADR/QC/F; lý do ngay trong header là dừng được cả server khởi động riêng bằng make. Nó kiểm cả thư mục làm việc lẫn tên tiến trình để không dừng nhầm server của repo khác.

`make stop-dev` gọi script; chạy tay bằng `bash scripts/stop-dev.sh`, không có cờ riêng. Nó đọc danh sách kết nối qua lsof và thông tin tiến trình qua ps, chỉ xét thư mục `be/`, `fe/` thuộc repo hiện tại, rồi gửi tín hiệu TERM tới server khớp. Đây là thao tác dừng tiến trình thật; không dừng compose database.

Output nêu PID đã nhận lệnh dừng hoặc báo không có server dev. Bình thường thoát 0; thiếu lsof thì 1, lệnh hệ thống thất bại có thể làm script thoát khác 0. Không có test hay ignore riêng trong `scripts/`.

## Test của chính các script

Các file dưới đây kiểm công cụ kiểm: cố ý tạo một ca sai để chứng minh nó biết báo đỏ, rồi dùng ca đúng gần giống để tránh báo oan. Chúng in tên ca cùng kết quả hoặc `OK` ở cuối; test đạt thoát 0, ca không đạt hay thiếu công cụ cần thiết trả mã khác 0. Chữ FAIL trong output của **script đang được thử** có thể chính là kết quả test mong đợi; phải đọc kết luận của file test. Không file test nào dưới đây có `.ignore` riêng.

Điều kiện gọi chung là [verify.sh](#verify-sh) đã được chạy và `scripts/` đang đổi. Năm test có đầu vào ngoài scripts còn được chọn riêng như ghi ở từng mục. Một số header test vẫn viết ngắn “verify chạy mọi test”; bảng chọn trong thân verify là nơi phải xem khi cần biết một lượt cụ thể có chạy hay không.

<a id="archive-done-test-sh"></a>
### `archive-done.test.sh`

[File nguồn](../../../scripts/archive-done.test.sh) thử [archive-done.sh](#archive-done-sh) bằng backlog, file lưu trữ và lịch sử Git thật trong repo tạm. Các ca kiểm xem trước không đổi byte, áp dụng chuyển đúng dòng/mô tả, giữ neo và link, từ chối cấu trúc mơ hồ và chạy lần hai không chuyển lặp. Lý do T-320 ở header là bảo vệ thao tác dọn backlog khỏi làm mất lịch sử.

Chạy `./scripts/archive-done.test.sh`; verify chọn khi `scripts/` đổi. Fixture không áp dụng lên backlog thật; output và mã thoát theo quy ước test ở đầu phần này.

<a id="be-check-test-sh"></a>
### `be-check.test.sh`

[File nguồn](../../../scripts/be-check.test.sh) kiểm [be-check.sh](#be-check-sh), bắt đầu từ phép chấm tên test QC-17 theo [F-061](../../../work/findings.md). Nó chép owner QC và invariant thật vào repo tạm, tạo cây Go mẫu để thử tên đúng/sai; các ca tiếp theo kiểm dấu giữ database, lời nhắc khi không tạo được dấu, và dùng Go/Docker giả để thử database riêng mỗi gói cùng việc vẫn chạy gói sau khi một gói đỏ. Nó không dựng PostgreSQL thật.

Chạy `./scripts/be-check.test.sh`. Verify chọn khi `scripts/` đổi, hoặc khi `docs/product/2-db/10-quy-uoc-code.md` hay `quality/invariants.md` đổi; vẫn chịu điều kiện verify ngoài đã được gọi. Kết quả và mã thoát theo quy ước chung.

<a id="brief-test-sh"></a>
### `brief.test.sh`

[File nguồn](../../../scripts/brief.test.sh) thử [brief.sh](#brief-sh) bằng repo tạm: scope active, orphan, mã chưa có trong backlog, danh sách dài, owner thiếu và cảnh báo hook chưa cài. Nó kiểm cả việc báo cắt danh sách, đọc đúng khuôn câu hỏi mở, giới hạn byte và lời hứa luôn thoát 0 của brief. [ADR-006](../../decisions.md) trong header giải thích nhu cầu nhắc scope còn sót; bài học về danh sách bị cắt nằm ở [F-012](../../../work/findings.md).

Chạy `./scripts/brief.test.sh`; verify chọn khi `scripts/` đổi. Phép đo brief của repo thật chỉ đọc trạng thái; thay đổi fixture đều ở repo tạm. File test vẫn trả khác 0 khi chính các kỳ vọng của nó sai, dù brief được thử phải luôn trả 0.

<a id="check-api-contract-test-sh"></a>
### `check-api-contract.test.sh`

[File nguồn](../../../scripts/check-api-contract.test.sh) tạo hợp đồng, Go, migration và ma trận quyền mẫu để thử [check-api-contract.sh](#check-api-contract-sh). Nó làm lệch từng phía của route, mã/status, ánh xạ tên từ chối, phiên bản và tập cửa; còn kiểm route Gin, đăng ký trùng và việc bỏ qua chú thích. [ADR-084, ADR-082](../../decisions.md) trong header là lý do cần chứng minh mỗi kiểu lệch đều bị phát hiện.

Chạy `./scripts/check-api-contract.test.sh`; verify chọn khi `scripts/` đổi. Nó dùng các biến đổi nguồn của script để chỉ vào cây tạm, không chạy server hay migration trên database. Kết quả và mã thoát theo quy ước chung.

<a id="check-commit-block-test-sh"></a>
### `check-commit-block.test.sh`

[File nguồn](../../../scripts/check-commit-block.test.sh) dựng transcript và repo Git tạm để thử [check-commit-block.sh](#check-commit-block-sh). Nó kiểm thiếu khối, khối đúng/sai scope, index, trạng thái chỉ có untracked, dấu đã nhắc và subject đã commit. Các ca [F-084](../../../work/findings.md) còn kiểm hai dòng chặn trước cacheinfo/apply, đúng thứ tự và cùng ranh giới khối theo [CLAUDE.md §6.1](../../../CLAUDE.md).

Chạy `./scripts/check-commit-block.test.sh`; verify chọn khi `scripts/` đổi. Test tạo lịch sử và index trong repo tạm, không thực thi khối commit lên repo làm việc; kết quả và mã thoát theo quy ước chung.

<a id="check-doc-status-test-sh"></a>
### `check-doc-status.test.sh`

[File nguồn](../../../scripts/check-doc-status.test.sh) thử [check-doc-status.sh](#check-doc-status-sh) với các đoạn tài liệu mẫu, gồm những lỗi từng được ghi ở [F-015](../../../work/findings.md): câu xuống dòng, câu không mang mã và trạng thái còn bị kể sai. Các ca xanh bảo vệ lời kể lịch sử, câu hỏi còn mở thật và chuyển tiếp hợp lệ; có ca cho ignore hết hạn.

Chạy `./scripts/check-doc-status.test.sh`; verify chọn khi `scripts/` đổi. Dữ liệu được trỏ qua các biến đổi nguồn, không sửa owner thật. Nó kiểm cả cách dùng [check-doc-status.ignore](#check-doc-status-ignore); kết quả và mã thoát theo quy ước chung.

<a id="check-fe-rules-test-sh"></a>
### `check-fe-rules.test.sh`

[File nguồn](../../../scripts/check-fe-rules.test.sh) đặt cạnh nhau ca đỏ và ca xanh gần giống cho từng luật của [check-fe-rules.sh](#check-fe-rules-sh). Phần bổ sung theo [F-075](../../../work/findings.md) đòi CSS module bị chặn nhưng CSS thường và file trong vùng bỏ qua vẫn được qua. Nhờ vậy thay regex không chỉ được kiểm bằng một ví dụ vi phạm duy nhất.

Chạy `./scripts/check-fe-rules.test.sh`; verify chọn khi `scripts/` đổi. Fixture chỉ là các file trong thư mục tạm, không cần Node hay build frontend; kết quả và mã thoát theo quy ước chung.

<a id="check-gin-imports-test-sh"></a>
### `check-gin-imports.test.sh`

[File nguồn](../../../scripts/check-gin-imports.test.sh) thử ranh giới import của [check-gin-imports.sh](#check-gin-imports-sh): vị trí được phép, vị trí bị cấm, import khối, bí danh, gói con, chú thích và chuỗi raw. Header chỉ nêu cách dùng fixture, không có mã quyết định riêng; lý do kiến trúc nằm ở mục script chính và [QC-12](../../product/2-db/10-quy-uoc-code.md).

Chạy `./scripts/check-gin-imports.test.sh`; verify chọn khi `scripts/` đổi. Nó chỉ đọc file mẫu, không biên dịch hay tải Go module; kết quả và mã thoát theo quy ước chung.

<a id="check-links-test-sh"></a>
### `check-links.test.sh`

[File nguồn](../../../scripts/check-links.test.sh) dựng tài liệu và file đích trong repo tạm để thử [check-links.sh](#check-links-sh). Nó phân biệt link thật với URL, mẫu và khối code, kiểm cách tìm đường tương đối, vùng tài liệu được quét, file tracked/untracked và ngoại lệ hết hạn. Lý do là giữ cho lời hứa về con trỏ mở được của cổng chính có phép kiểm hồi quy.

Chạy `./scripts/check-links.test.sh`; verify chọn khi `scripts/` đổi. Test dùng ignore mẫu theo khuôn [check-links.ignore](#check-links-ignore), không sửa danh sách ngoại lệ thật. Kết quả và mã thoát theo quy ước chung.

<a id="check-phase-boundary-test-sh"></a>
### `check-phase-boundary.test.sh`

[File nguồn](../../../scripts/check-phase-boundary.test.sh) thử [check-phase-boundary.sh](#check-phase-boundary-sh) trong repo tạm với thay đổi ở từng vùng pha. Nó kiểm mẫu thuộc pha sau bị bắt, nội dung đã thuộc pha hiện tại được qua, file untracked vẫn được quét, nhãn pha đúng và ignore có hiệu lực. Header không nêu quyết định riêng; mục script chính trỏ tới lý do phân ranh sở hữu.

Chạy `./scripts/check-phase-boundary.test.sh`; verify chọn khi `scripts/` đổi. Hàm chạy trong test chuyển thư mục vào repo tạm vì script chính không nhận đối số gốc. Test dùng khuôn [check-phase-boundary.ignore](#check-phase-boundary-ignore), không chứng minh khả năng phát hiện ignore hết hạn vốn chưa có trong thân script. Kết quả và mã thoát theo quy ước chung.

<a id="check-schema-names-test-sh"></a>
### `check-schema-names.test.sh`

[File nguồn](../../../scripts/check-schema-names.test.sh) dựng hai phía migration và tài liệu mẫu cho [check-schema-names.sh](#check-schema-names-sh). Nó kiểm tên chỉ có một phía phải đỏ, tạo/xoá/đổi tên được hiểu đúng, dạng không phải tên bảng không bị nhận nhầm và dữ liệu rỗng không làm xanh giả. Header gắn phép kiểm với công việc migration P2-09; lý do sở hữu tên nằm ở [ADR-053](../../decisions.md).

Chạy `./scripts/check-schema-names.test.sh`; verify chọn khi `scripts/` đổi. Các biến đổi nguồn trỏ vào thư mục tạm, không cần database; kết quả và mã thoát theo quy ước chung.

<a id="check-scope-test-sh"></a>
### `check-scope.test.sh`

[File nguồn](../../../scripts/check-scope.test.sh) tạo repo tạm để thử [check-scope.sh](#check-scope-sh): một hoặc nhiều scope, dòng cấm, file ngoài phạm vi, stub cũ, scope bị track, phân loại theo dòng task và chọn riêng mã task. [ADR-063](../../decisions.md) trong header giải thích vì sao phải kiểm việc các scope độc lập không ghi đè nhau. Nó còn chứng minh NOTE cho untracked và mã thoát của `--match` không được hiểu như kết quả khớp.

Chạy `./scripts/check-scope.test.sh`; verify chọn khi `scripts/` đổi. Mọi thao tác Git làm trên fixture, không đổi scope thật; kết quả và mã thoát theo quy ước chung.

<a id="check-sqlcgen-test-sh"></a>
### `check-sqlcgen.test.sh`

[File nguồn](../../../scripts/check-sqlcgen.test.sh) thử [check-sqlcgen.sh](#check-sqlcgen-sh) bằng công cụ Go/sqlc thật đã ghim. Nó chép thông tin module, dùng migration thật và nguồn mẫu trong cây tạm, rồi làm thiếu, dư hoặc lệch code sinh để đòi script báo đỏ. Header nhấn mạnh sinh thật vì một stub luôn trả thành công không chứng minh được phép so code sinh.

Chạy `./scripts/check-sqlcgen.test.sh`. Verify chọn khi `scripts/` đổi, hoặc `be/go.mod`, `be/go.sum`, `db/migrations/` đổi. Test chỉ ghi cây tạm, không cần Docker; công cụ Go và các phụ thuộc phải dùng được. Kết quả và mã thoát theo quy ước chung.

<a id="check-write-paths-test-sh"></a>
### `check-write-paths.test.sh`

[File nguồn](../../../scripts/check-write-paths.test.sh) dựng Go, SQL và migration mẫu để thử [check-write-paths.sh](#check-write-paths-sh): hai cửa chung ô, ghi ngoài cửa, nguồn/config sai khuôn, code sinh lệch nguồn và dạng không phải câu ghi. [ADR-082, ADR-083](../../decisions.md) trong header giải thích việc mỗi đường đi vòng cửa phải có một ca đỏ. Nó cũng chạy phép kiểm trên cây backend và migration thật.

Chạy `./scripts/check-write-paths.test.sh`. Verify chọn khi `scripts/` đổi, hoặc `be/`, `db/migrations/` đổi. Phần fixture chỉ ghi thư mục tạm; phần đọc repo thật không chạy SQL trên database. Kết quả và mã thoát theo quy ước chung.

<a id="commit-msg-test-sh"></a>
### `commit-msg.test.sh`

[File nguồn](../../../scripts/commit-msg.test.sh) kiểm [hooks/commit-msg](#hooks-commit-msg) ở hai tầng: đưa file lời nhắn trực tiếp cho hook và cài hook bằng [install-hooks.sh](#install-hooks-sh) rồi commit thật trong repo tạm. Các ca bao phủ tiêu đề ngắn, trùng, cảnh báo dài, ngoại lệ và amend. [F-011](../../../work/findings.md) là lý do cần tầng thứ hai: chấm đúng hàm chưa đủ nếu Git không thật sự gọi nó.

Chạy `./scripts/commit-msg.test.sh`; verify chọn khi `scripts/` đổi. Repo làm việc không được commit hay đổi cấu hình hook bởi test này; kết quả và mã thoát theo quy ước chung.

<a id="db-check-test-sh"></a>
### `db-check.test.sh`

[File nguồn](../../../scripts/db-check.test.sh) lấy định nghĩa các hàm trợ giúp từ chính [db-check.sh](#db-check-sh), rồi thử nhận project rác, dấu giữ, chia file chứng minh và chấm dấu xanh. Theo [F-082](../../../work/findings.md), các ca phải nhận được dấu sau tiền tố NOTICE nhưng từ chối đuôi một chữ khác. Việc lấy hàm thật tránh test một bản sao đã lệch code chạy.

Chạy `./scripts/db-check.test.sh`; verify chọn khi `scripts/` đổi. Test không cần Docker và không kiểm toàn bộ migration, dữ liệu mồi hay scenario; các việc ấy cần chạy script chính. Kết quả và mã thoát theo quy ước chung.

<a id="fe-check-test-sh"></a>
### `fe-check.test.sh`

[File nguồn](../../../scripts/fe-check.test.sh) kiểm phép so type của [fe-check.sh](#fe-check-sh) theo [QC-18](../../product/2-db/10-quy-uoc-code.md). Nó đọc hợp đồng và schema thật, dùng CLI cục bộ nếu có hoặc stub cho các ca phù hợp; npm giả thử thư mục cài gói rỗng/cài dở và giới hạn chạy lại build theo các phần chú thích T-330, T-344. Đổi hợp đồng mà không đổi type phải bị phát hiện.

Chạy `./scripts/fe-check.test.sh`. Verify chọn khi `scripts/` đổi, hoặc `fe/`, `docs/product/3-be/openapi.yaml` đổi. Test không cài gói, không kiểm mạng hay lint/build thật, không sửa frontend và hợp đồng thật; kết quả và mã thoát theo quy ước chung.

<a id="gate-test-sh"></a>
### `gate.test.sh`

[File nguồn](../../../scripts/gate.test.sh) chép [gate.sh](#gate-sh) thật vào repo tạm và thay các script con bằng stub để chấm PASS/FAIL/SKIP/NOTE, thời gian và điều kiện gọi verify. Phần kiểm verify dùng công cụ và test mẫu để kiểm cách chọn nhánh, không chạy lồng lại toàn bộ bộ kiểm thật. Theo [F-080](../../../work/findings.md), một nhóm ca dùng reconcile thật với dữ liệu mẫu để chứng minh lượt chỉ đổi Markdown vẫn đỏ khi thiếu mã đối chiếu ở Gate 1i.

Chạy `./scripts/gate.test.sh`; verify chọn khi `scripts/` đổi. Test không cần Docker, không đệ quy toàn bộ gate của repo thật. Các ca cố ý tạo gate đỏ vẫn có thể làm file test xanh nếu đúng kỳ vọng; kết quả và mã thoát theo quy ước chung.

<a id="post-commit-test-sh"></a>
### `post-commit.test.sh`

[File nguồn](../../../scripts/post-commit.test.sh) tạo commit thật trong repo tạm để thử [hooks/post-commit](#hooks-post-commit). Nó kiểm scope chỉ được dọn khi mã subject và dòng đã tick phù hợp, việc chưa hoàn tất được giữ, gợi ý dọn worktree/branch và nhánh subject không mã. Header T-320 giải thích đây là phép bảo vệ cơ chế dọn sau commit.

Chạy `./scripts/post-commit.test.sh`; verify chọn khi `scripts/` đổi. Thao tác xoá scope của fixture không áp dụng vào scope repo thật; kết quả và mã thoát theo quy ước chung.

<a id="pre-commit-test-sh"></a>
### `pre-commit.test.sh`

[File nguồn](../../../scripts/pre-commit.test.sh) tạo repo tạm với check-scope thật, stage từng tổ hợp file rồi gọi [hooks/pre-commit](#hooks-pre-commit). Theo [F-025](../../../work/findings.md), ca nhiều task phải bị chặn dù từng file riêng lẻ đều có một scope cho phép; ca cùng một task phải qua. Ca cuối cài hook và commit thật để thử đường gọi của Git.

Chạy `./scripts/pre-commit.test.sh`; verify chọn khi `scripts/` đổi. Index và commit tạo ra chỉ thuộc fixture, không đổi index repo làm việc; kết quả và mã thoát theo quy ước chung.

<a id="reconcile-test-sh"></a>
### `reconcile.test.sh`

[File nguồn](../../../scripts/reconcile.test.sh) thử chế độ `--codes` của [reconcile.sh](#reconcile-sh) bằng owner, SQL và tên hàm Go mẫu. Nó kiểm mã thừa/thiếu, lý do ngoại lệ và trạng thái hành vi có test backend theo [F-077](../../../work/findings.md). Các biến thay nguồn của reconcile trỏ vào fixture; test không chạy test backend hay câu đối chiếu trên database.

Chạy `./scripts/reconcile.test.sh`. Verify chọn khi `scripts/` đổi, hoặc `db/reconcile/qd.sql` đổi vì test chép đầu vào này từ repo thật. Không cần Docker; kết quả và mã thoát theo quy ước chung.

## Các file ngoại lệ

<a id="check-links-ignore"></a>
### `check-links.ignore`

[File nguồn](../../../scripts/check-links.ignore) là dữ liệu cho [check-links.sh](#check-links-sh), không phải chương trình. Mỗi dòng khai file chứa con trỏ, dấu `::`, đường dẫn được miễn và lý do/chủ của ngoại lệ. Nó giữ các đường cố ý không tồn tại như phương án đã loại, ví dụ, bản lưu lịch sử hoặc tài liệu tham khảo từ dự án khác; [ADR-014](../../decisions.md) giải thích trường hợp đường cũ trong lịch sử di chuyển tài liệu.

Gate 1b đọc file này mỗi lượt; không chạy trực tiếp file ignore. Chạy `./scripts/check-links.sh` để kiểm cả ngoại lệ: một dòng không còn khớp lỗi nào cũng làm cổng đỏ, vì ngoại lệ đã hết hạn. Ngoại lệ phủ cặp file/đường dẫn, nên lần nhắc mới cùng cặp có thể cũng được miễn; review vẫn cần đọc ngữ cảnh. Test liên quan là [check-links.test.sh](#check-links-test-sh).

<a id="check-doc-status-ignore"></a>
### `check-doc-status.ignore`

[File nguồn](../../../scripts/check-doc-status.ignore) giữ cặp file và chuỗi con phải có trong khối văn bản, ngăn [check-doc-status.sh](#check-doc-status-sh) hiểu một câu trích làm bằng chứng thành lời khẳng định hiện tại. Header dẫn [F-015](../../../work/findings.md): cần giữ nguyên câu hỏng trong phần kể lại lỗi, không dùng ignore để che chỗ vẫn đang sai. Ở mốc bài này có một mục dữ liệu cho trích dẫn lịch sử.

Gate 1c đọc file mỗi lượt; chạy `./scripts/check-doc-status.sh` để kiểm, không chạy file ignore. Chuỗi không còn khớp khối nào thì cổng đỏ vì ngoại lệ hết hạn. Test là [check-doc-status.test.sh](#check-doc-status-test-sh); file dữ liệu không tự có output hay mã thoát.

<a id="check-phase-boundary-ignore"></a>
### `check-phase-boundary.ignore`

[File nguồn](../../../scripts/check-phase-boundary.ignore) dành cho chuỗi trích dẫn cố ý được [check-phase-boundary.sh](#check-phase-boundary-sh) miễn. Khuôn của nó khác hai ignore kia: một dòng chú thích lý do rồi một dòng chuỗi con, không có cặp file `::` đường dẫn. Header kể việc T-079 đã gỡ mục cuối và dẫn [F-041](../../../work/findings.md) về nguy cơ một ngoại lệ có tên biến thành vùng miễn trừ; ở mốc bài này file chỉ còn chú thích.

Gate 1d đọc file khi quét tài liệu thay đổi. Chạy `./scripts/check-phase-boundary.sh`, không chạy file ignore; bản này chưa tự báo ngoại lệ hết khớp như đã nêu ở mục script chính. [check-phase-boundary.test.sh](#check-phase-boundary-test-sh) kiểm hiệu lực của chuỗi miễn; file dữ liệu không tự có output hay mã thoát.

<a id="bang-tra"></a>
## Bảng tra nhanh

“Verify” trong cột người gọi luôn chịu các điều kiện đã giải thích ở [verify.sh](#verify-sh). Lệnh cài hook, áp dụng lưu trữ, dọn sau commit và chạy/dừng dev có tác dụng thay đổi trạng thái; bảng không biến chúng thành phép kiểm chỉ đọc. Với hook cần file lời nhắn hoặc input transcript, dùng lệnh test trong bảng để thử bằng fixture và xem mục riêng để gọi hook thật.

| Tên file | Nhóm | Ai gọi | Chạy tay từ gốc repo |
|---|---|---|---|
| [archive-done.sh](#archive-done-sh) | Backlog | Dev | `./scripts/archive-done.sh` để xem trước |
| [archive-done.test.sh](#archive-done-test-sh) | Test | Verify | `./scripts/archive-done.test.sh` |
| [be-check.sh](#be-check-sh) | Build/test | Verify | `./scripts/be-check.sh` |
| [be-check.test.sh](#be-check-test-sh) | Test | Verify | `./scripts/be-check.test.sh` |
| [brief.sh](#brief-sh) | Phiên | SessionStart, Codex/dev | `./scripts/brief.sh` |
| [brief.test.sh](#brief-test-sh) | Test | Verify | `./scripts/brief.test.sh` |
| [check-api-contract.sh](#check-api-contract-sh) | Cổng mỗi lượt | Gate 1g | `./scripts/check-api-contract.sh --list` |
| [check-api-contract.test.sh](#check-api-contract-test-sh) | Test | Verify | `./scripts/check-api-contract.test.sh` |
| [check-commit-block.sh](#check-commit-block-sh) | Khối commit | Gate 7/7b khi hook | Thử bằng `./scripts/check-commit-block.test.sh` |
| [check-commit-block.test.sh](#check-commit-block-test-sh) | Test | Verify | `./scripts/check-commit-block.test.sh` |
| [check-doc-status.ignore](#check-doc-status-ignore) | Ngoại lệ | Check-doc-status | `./scripts/check-doc-status.sh` |
| [check-doc-status.sh](#check-doc-status-sh) | Cổng mỗi lượt | Gate 1c | `./scripts/check-doc-status.sh` |
| [check-doc-status.test.sh](#check-doc-status-test-sh) | Test | Verify | `./scripts/check-doc-status.test.sh` |
| [check-fe-rules.sh](#check-fe-rules-sh) | Build/test | Verify | `./scripts/check-fe-rules.sh` |
| [check-fe-rules.test.sh](#check-fe-rules-test-sh) | Test | Verify | `./scripts/check-fe-rules.test.sh` |
| [check-gin-imports.sh](#check-gin-imports-sh) | Cổng mỗi lượt | Gate 1h | `./scripts/check-gin-imports.sh` |
| [check-gin-imports.test.sh](#check-gin-imports-test-sh) | Test | Verify | `./scripts/check-gin-imports.test.sh` |
| [check-links.ignore](#check-links-ignore) | Ngoại lệ | Check-links | `./scripts/check-links.sh` |
| [check-links.sh](#check-links-sh) | Cổng mỗi lượt | Gate 1b | `./scripts/check-links.sh` |
| [check-links.test.sh](#check-links-test-sh) | Test | Verify | `./scripts/check-links.test.sh` |
| [check-phase-boundary.ignore](#check-phase-boundary-ignore) | Ngoại lệ | Check-phase-boundary | `./scripts/check-phase-boundary.sh` |
| [check-phase-boundary.sh](#check-phase-boundary-sh) | Cổng mỗi lượt | Gate 1d | `./scripts/check-phase-boundary.sh` |
| [check-phase-boundary.test.sh](#check-phase-boundary-test-sh) | Test | Verify | `./scripts/check-phase-boundary.test.sh` |
| [check-schema-names.sh](#check-schema-names-sh) | Cổng mỗi lượt | Gate 1e | `./scripts/check-schema-names.sh` |
| [check-schema-names.test.sh](#check-schema-names-test-sh) | Test | Verify | `./scripts/check-schema-names.test.sh` |
| [check-scope.sh](#check-scope-sh) | Cổng mỗi lượt | Gate 3, brief, kiểm commit | `./scripts/check-scope.sh --list` |
| [check-scope.test.sh](#check-scope-test-sh) | Test | Verify | `./scripts/check-scope.test.sh` |
| [check-sqlcgen.sh](#check-sqlcgen-sh) | Build/test | Verify | `./scripts/check-sqlcgen.sh` |
| [check-sqlcgen.test.sh](#check-sqlcgen-test-sh) | Test | Verify | `./scripts/check-sqlcgen.test.sh` |
| [check-write-paths.sh](#check-write-paths-sh) | Cổng mỗi lượt | Gate 1f, check-sqlcgen | `./scripts/check-write-paths.sh --list` |
| [check-write-paths.test.sh](#check-write-paths-test-sh) | Test | Verify | `./scripts/check-write-paths.test.sh` |
| [commit-msg.test.sh](#commit-msg-test-sh) | Test | Verify | `./scripts/commit-msg.test.sh` |
| [db-check.sh](#db-check-sh) | Build/test | Verify | `./scripts/db-check.sh` |
| [db-check.test.sh](#db-check-test-sh) | Test | Verify | `./scripts/db-check.test.sh` |
| [dev-iphone.sh](#dev-iphone-sh) | Dev | Make dev-iphone | `bash scripts/dev-iphone.sh` |
| [fe-check.sh](#fe-check-sh) | Build/test | Verify | `./scripts/fe-check.sh` |
| [fe-check.test.sh](#fe-check-test-sh) | Test | Verify | `./scripts/fe-check.test.sh` |
| [gate.sh](#gate-sh) | Điều phối | Stop, Codex/dev | `./scripts/gate.sh` |
| [gate.test.sh](#gate-test-sh) | Test | Verify | `./scripts/gate.test.sh` |
| [hooks/commit-msg](#hooks-commit-msg) | Hook Git | Git trước commit | Thử bằng `./scripts/commit-msg.test.sh` |
| [hooks/post-commit](#hooks-post-commit) | Hook Git | Git sau commit | `./scripts/hooks/post-commit` — có dọn scope |
| [hooks/pre-commit](#hooks-pre-commit) | Hook Git | Git trước commit | `./scripts/hooks/pre-commit` |
| [install-hooks.sh](#install-hooks-sh) | Cài hook | Dev; brief chỉ hỏi | `./scripts/install-hooks.sh --check` |
| [post-commit.test.sh](#post-commit-test-sh) | Test | Verify | `./scripts/post-commit.test.sh` |
| [pre-commit.test.sh](#pre-commit-test-sh) | Test | Verify | `./scripts/pre-commit.test.sh` |
| [reconcile.sh](#reconcile-sh) | Đối chiếu | Gate 1i, db-check, dev | `./scripts/reconcile.sh --codes` |
| [reconcile.test.sh](#reconcile-test-sh) | Test | Verify | `./scripts/reconcile.test.sh` |
| [stop-dev.sh](#stop-dev-sh) | Dev | Make stop-dev | `bash scripts/stop-dev.sh` |
| [verify.sh](#verify-sh) | Build/test | Gate 1, dev | `./scripts/verify.sh` |

## Khi gate đỏ thì làm gì

Nếu Gate 3 báo file ngoài scope, đọc tên file và chạy `./scripts/check-scope.sh --list` theo [mục check-scope](#check-scope-sh). Phân biệt scope đang active với scope của task đã rời In Progress; đừng thêm pattern rộng chỉ để xoá màu đỏ. Nếu file thuộc việc khác, bàn giao cho người dẫn việc thay vì nhận vào phạm vi của mình. Nếu Gate 9 đỏ dù Gate 3 xanh, xem [pre-commit](#hooks-pre-commit): index có thể đang trộn file của nhiều task, trong khi Gate 3 cho phép hợp phạm vi của nhiều việc đang làm.

Nếu Gate 1b báo link chết, chạy riêng [check-links.sh](#check-links-sh), mở vị trí được nêu và xác định đó là con trỏ hiện tại, ví dụ hay lời kể lịch sử. Con trỏ hiện tại phải được sửa tới file thật; chỉ ngoại lệ có lý do và chủ rõ ràng mới thuộc [check-links.ignore](#check-links-ignore). Nếu lỗi là ignore hết hạn, kiểm vì sao đường dẫn không còn lỗi rồi gỡ ngoại lệ theo phạm vi được giao. Với neo trong chính trang, cần kiểm riêng vì Gate 1b không kiểm neo.

Nếu các cổng kỹ thuật xanh mà Claude vẫn bị Gate 7 giữ lại, xem [check-commit-block.sh](#check-commit-block-sh). Chuẩn bị khối theo CLAUDE.md §6.1 từ danh sách Git thật, chỉ liệt kê file của task và tự đọc index; khối ghép blob còn cần điều kiện chặn trước khi ghi. Đừng coi lần nhắc biến mất là bằng chứng khối đúng vì script có dấu đã nhắc. Với Codex, chạy gate trực tiếp không thay thế bước tự kiểm khối này.

Nếu Gate 1i đỏ vì tập mã không khớp, chạy [reconcile.sh --codes](#reconcile-sh) để xem mã lệch giữa owner, câu đối chiếu và bảng giải thích. Không chạy lại Docker để chữa một lỗi danh sách file. Người thi công phải báo người dẫn việc nếu cách sửa đụng owner ngoài phạm vi; phép kiểm tên hàm Go ở đây cũng không thay thế lần chạy test backend thật.

Nếu Gate 1 đỏ, mở dòng lỗi đầu tiên trong [verify.sh](#verify-sh) rồi chạy bộ kiểm con tương ứng. Thiếu Docker trong [be-check.sh](#be-check-sh) hay [db-check.sh](#db-check-sh) là điều kiện chưa đủ, không phải test đã qua. Type API lệch trong [fe-check.sh](#fe-check-sh) có lệnh sinh lại được in ngay tại lỗi; sau khi sửa phải đọc diff code sinh và chạy lại phép kiểm liên quan. Một NOTE và một SKIP cần được hiểu theo ý nghĩa riêng, không đổi tên chúng thành PASS trong báo cáo.

## Câu hỏi tự kiểm

Vì sao một lượt chỉ sửa Markdown vẫn có thể đỏ ở Gate 1b hoặc Gate 1i, trong khi Gate 1 hiện SKIP? Hãy lần theo sơ đồ gate và điều kiện gọi verify để trả lời.

Nếu `check-scope.sh --match` thoát 0 nhưng có in tên file, file ấy đang trong hay ngoài phạm vi? Vì sao Gate 3 xanh vẫn chưa đủ để kết luận index đáp ứng hook pre-commit?

Khi test của gate in một ví dụ FAIL rồi kết luận OK, đó có nhất thiết là mâu thuẫn không? Test nào trong bài chỉ dùng Docker giả, và lệnh nào mới thật sự dựng database?

Chạy `archive-done.sh` khác gì chạy cùng lệnh với `--apply`? Chạy hook post-commit bằng tay khác gì đọc header của nó? Hai câu này giúp nhận ra thao tác có ghi/xoá trước khi thử.

Khi bài này và header mới của script nói khác nhau, nguồn nào thắng? Nếu chạy gate trực tiếp đã xanh, còn phải tự kiểm gì trước khi bàn giao khối commit?
