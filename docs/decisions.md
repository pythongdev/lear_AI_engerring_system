# Architecture Decisions

Record decisions that future engineers or AI sessions need to understand.

<a id="bang-tong-hop"></a>
## Bảng tổng hợp — mọi quyết định và giả định của repo này

Một dòng cho mỗi mục của file. **Đây là bảng tra, không phải nơi giữ sự thật:** lý do, cái bị bác
và phạm vi áp dụng nằm ở chính mục ấy bên dưới. Cột *Rủi ro* chỉ có nghĩa với một `GĐ` — một
quyết định đã chốt thì không mang mức rủi ro, nó mang một cái ngày và một cái tên.

Hai loại mục, và ranh giới giữa chúng là luật cứng (CLAUDE.md §3.5): **ADR** = có lời người thật ·
**GĐ** = chưa ai trả lời, đang tạm chấp nhận. Không phiên nào được đổi loại của một mục mà không
có câu trả lời mới từ người.

| ID | Nội dung một dòng | Trạng thái | Rủi ro | Chặn việc gì |
|---|---|---|:--:|---|
| **Quyết định về CÁCH VẬN HÀNH REPO** ||||
| ADR-001 | `master_plan/shop-facts.md` là nhà duy nhất của mọi dữ kiện quán | Đã chốt | — | — |
| ADR-002 | Trạng thái hệ thống được **đẩy** vào mỗi phiên (brief) | Đã chốt | — | — |
| ADR-003 | Gate 3 chỉ chặn file git đang theo dõi | Đã chốt | — | — |
| ADR-004 | Nội dung commit do phiên viết; Gate 7 chặn khi quên; **Claude tự chạy commit từ 2026-12-08** | Đã chốt; *Sửa đổi* 2026-12-08 (T-410) | — | — |
| ADR-005 | Tài liệu cũng bị máy chấm: mọi pointer phải mở được | Đã chốt | — | — |
| ADR-006 | Scope chấm ở hai chỗ: brief kêu khi quên dọn, Gate 7b đọc khối commit | Đã chốt | — | — |
| ADR-007 | Mục *Unknowns* có hình dạng máy đọc được | Đã chốt | — | — |
| ADR-008 | Lịch sử git đã chia sẻ thì sửa **tiến**, không viết lại | Đã chốt | — | — |
| ADR-009 | Nhu cầu sản xuất là một **trục riêng**, không phải trạng thái của đơn | Đã chốt | — | — |
| ADR-010 | Gate 8 là hook của **git**, cài bằng `core.hooksPath` | Đã chốt | — | — |
| ADR-011 | Ba mặt dùng chung một miền, và **chỉ POS được ghi** tiến độ | Đã chốt | — | — |
| ADR-012 | Nợ là một **phần riêng** có mục ở cả ba tầng | Đã chốt | — | — |
| ADR-013 | Nội dung mảng ADMIN đi vào **mục riêng có nhãn** | Đã chốt | — | — |
| ADR-014 | `docs/product.md` tách thành folder `docs/product/` | **Đang thi hành** — lượt 4/5 xong 2026-09-03 | — | chỉ còn lượt 5, **chưa chốt** |
| **Quyết định NGHIỆP VỤ — BA-10** ||||
| ADR-015 | Năm kênh bán là danh sách **đóng**; định danh khách khác nhau theo kênh | Đã chốt 2026-08-24→30 | — | — |
| ADR-016 | **POS ở quầy là cửa ghi duy nhất**; quyền gắn với chỗ đứng | Đã chốt 2026-08-30→09-02 | — | — |
| ADR-017 | Sửa và huỷ đơn **không** bị chặn bởi trạng thái; POS quyết từng ca | Đã chốt 2026-09-02 | — | — |
| ADR-018 | Món hết sau khi khách chọn: **POS bàn với khách** | Đã chốt 2026-09-02 | — | thay **GĐ-02** |
| ADR-019 | Không trả được thì **cho nợ**; doanh thu tính **ngày ghi nợ** | Đã chốt 2026-08-31 | — | — |
| ADR-020 | Hoàn tiền: quầy quyết + ghi vết; tính **ngày hoàn** | Đã chốt 2026-08-30 · 09-01 | — | — |
| ADR-021 | Giờ hẹn bắt buộc cả `pickup` **và** `phone_preorder`; `delivery` có `Đang giao` | Đã chốt 2026-08-30 · 09-01 | — | — |
| ADR-022 | Doanh thu **hai nguồn**; đối soát **ba nguồn**, ngưỡng **0đ** | Đã chốt 2026-09-01 | — | — |
| ADR-023 | Đổi giá được giữa buổi; mốc khoá giá là **từng dòng**; thành phần suất chờ hết buổi | Đã chốt 2026-09-01 · 09-02 | — | — |
| ADR-024 | MVP **có** lưu vết, phạm vi = thao tác chạm tiền và chạm trạng thái | Đã chốt 2026-08-30 · 09-01 | — | — |
| ADR-025 | Phụ thu suất trứng **×5** — suất trứng nhân thường **25.000** (S-1) | Đã chốt 2026-08-30 | — | — |
| ADR-026 | Vòng đời việc trạm **bỏ `Đang làm`**, giữ `Đã làm xong, còn ở bếp` | Đã chốt 2026-08-31 · 09-01 | — | **BA-12** đọc trước khi dựng bảng quầy (kèm **S-5**) |
| ADR-027 | Ghép bàn = **một phiên, một hoá đơn**, chỉ ghép sang bàn **trống** | Đã chốt 2026-08-31 | — | — |
| ADR-028 | **Năm trạm**; chủ quán đứng quầy vẫn giữ vai chủ quán | Đã chốt 2026-08-30 | — | — |
| ADR-029 | Suất *đem về* của khách ngồi bàn thuộc **phiên bàn** | Đã chốt 2026-08-31 | — | — |
| ADR-030 | Trả trước: **tiền mặt hoặc VietQR**, POS xác nhận lúc **nhận tiền** | Đã chốt 2026-08-31 | — | — |
| ADR-031 | Ba mảng quản trị **được phép**, nhưng đi **sau** bán hàng | Đã chốt 2026-09-02 | — | mốc xếp lịch cho ADM-01…ADM-52 |
| ADR-032 | Cổng *một mã, hai chỗ, hai trạng thái* chạy **ở mọi lượt** (Gate 1c), không nằm trong `verify.sh` | Đã chốt 2026-09-03 | — | — |
| ADR-033 | Pha 1 chạy theo **kế hoạch riêng** ở `master_plan/`, mã bước là **`P1-XX`**, đầu ra vào **file mới** cạnh `architecture.md` | Đã chốt 2026-09-03 | — | mở khoá **P1-01…P1-12** |
| ADR-034 | Pha 1 có **sổ task riêng** `work/backlog_done/backlog_SD.md` giữ **mô tả**; `work/backlog.md` vẫn giữ **trạng thái** | Đã chốt 2026-09-04 | — | sửa một luật của **ADR-033** |
| ADR-035 | Sở hữu chạy theo **pha**: lược đồ ở **pha 2**, hợp đồng API ở **pha 3**, route ở **pha 4**; **tầng bảo vệ** của từng invariant ở **pha 1** | Đã chốt 2026-09-04 | — | mở khoá **P1-02…P1-12**; sửa một câu của **ADR-014** |
| ADR-036 | Mảng **admin** có sổ task riêng `work/backlog_done/backlog_AD.md` giữ **mô tả**; ranh giới giữa ba sổ nay là **LANE**, không phải pha | Đã chốt 2026-09-04 | — | sửa luật 3 của **ADR-034** |
| ADR-037 | Lượt bán trên **sổ giấy** tính doanh thu **ngày bán** ⇒ ngày còn `N > 0` là ngày **chưa đối soát xong**; ngưỡng **0đ** giữ nguyên | Đã chốt 2026-09-04 | — | sửa câu hệ quả của **I-014**; **U-037** đóng 2026-09-06 — POS/chủ quán, cuối buổi bán hàng |
| ADR-038 | Quán **không có mở ca / đóng ca** ⇒ mốc gom tiền nhỏ nhất là **ngày bán**, và **tiền đầu két gắn vào ngày bán** chứ không vào một biến cố ca | Đã chốt 2026-09-04 | — | **I-021** mới; **U-038** đóng 2026-09-06 — nhập cả bảng mệnh giá lẫn tổng; ADM-01 co lại |
| ADR-039 | `CLAUDE.md` §2.2 có thêm dòng chủ **quy ước code** (pha 2) và Gate 1d (`check-phase-boundary.sh`) chấm máy phần phổ biến nhất của ranh giới pha; §3 có cột **Cưỡng chế bởi**; §8 hết mâu thuẫn "bốn dòng" | Đã chốt 2026-09-06 | — | sửa một câu của **ADR-035** |
| ADR-040 | Trả trước cho đơn đặt trước ngày SAU tính doanh thu vào **ngày GIAO**, không phải ngày nhận tiền; quán nhận đặt trước **tối đa một ngày** | Đã chốt 2026-09-06 | — | công thức đối soát `architecture.md` §6.4 cần thêm một dòng; **U-036** đóng |
| ADR-041 | Đặt tên chủ cho **PT-5** (đường báo đơn web về quầy = **Telegram**) và **PT-2** (nơi hệ thống chạy = **một VPS**) | Đã chốt 2026-09-07 | — | đóng một phần **F-027**; **shop-facts.md §1** giữ tên cụ thể |
| ADR-042 | Mở **bước thứ mười ba** của pha 1 (`P1-13`), nhóm **SẢN XUẤT THEO MẺ**, cho `I-019`/`I-020` — hai mệnh đề mồ côi vì sinh sau khi kế hoạch chia ba nhóm | Đã chốt 2026-09-07 | — | đóng **F-026**; kế hoạch §6/§7/§9 và `03-bao-ve-invariant.md` thêm §4 |
| ADR-043 | Bản **đã commit** của `work/scope.txt` chỉ được chứa comment; pattern là trạng thái phiên chạy, Gate 3 và Gate 7b cùng thi hành | Đã chốt 2026-09-03, thi hành 2026-09-07; cơ chế thay bởi **ADR-063** 2026-09-27 | — | đóng **F-020**; sửa một câu của `CLAUDE.md` §6, §6.1 |
| ADR-044 | `I-021` vào **nhóm TIỀN đã có** (§1 của bảng ba cột), **không** mở nhóm thứ năm; hàng ấy có chủ là bước mới **P1-14** | Đã chốt 2026-09-07 | — | đóng **hẳn F-026**; kế hoạch §6/§7, `03-bao-ve-invariant.md` §1 thêm một hàng và §1.5 |
| ADR-045 | **Bốn ràng buộc kiến trúc ẩn có nhà ở pha 1**, mỗi cái một **dấu hiệu đo được**; ba cái chưa có chủ (*một tiến trình · không hàng đợi · không bộ nhớ đệm*) được chốt ở bước **P1-08** | Đã chốt 2026-09-08 | — | đóng **nốt F-027**; file mới `05-realtime-va-du-phong.md` §2 |
| ADR-046 | Hoàn tiền **chéo phương thức** vào `I-021` bằng **hai hạng tử riêng**; *doanh thu tiền mặt* giữ nguyên nghĩa, vết hoàn tiền ghi thêm **phương thức trả lại** | Đã chốt 2026-09-15 | — | viết lại **I-021**; **U-044** đóng — POS quyết từng ca |
| ADR-047 | **Dừng nhận đơn web khi mất kết nối là quyết định của NGƯỜI, không của đồng hồ**: máy **báo**, **POS quyết**, mở lại bằng **nút** — lật luật 1 của `05-realtime-va-du-phong.md` §3 và một câu *Verification* của `I-008` | Đã chốt 2026-09-16 | — | **U-043** đóng; **U-053** đã đóng 2026-09-25 — chủ quán dùng 5G bấm tắt |
| ADR-048 | **Ba chỗ pha 1 viết hộ pha 2/3 được VIẾT LẠI BẰNG NGÔN NGỮ TẦNG, không được khai thành ngoại lệ**: `architecture.md` §3.1 · §4 · §12.2 giữ nguyên nghĩa, bỏ tên cột · `bảng.cột` · hợp đồng API; `PAT_API` của Gate 1d nới kèm ca hồi quy | Đã chốt 2026-09-20 | — | **F-040** · **F-041** đóng; ô 10 cổng pha 1 tick ⇒ **10/10** |
| ADR-049 | Pha 2 chạy theo **kế hoạch riêng** ở `master_plan/`, mã bước là **`P2-XX`**, đầu ra vào thư mục **mới** `docs/product/2-db/` mở cùng dòng nội dung đầu tiên; năm tầng của pha 1 dịch sang pha 2 thành **ràng buộc · giao dịch · một đường ghi · chỗ cất vết · câu truy vấn** | Đã chốt 2026-09-20 | — | mở khoá **P2-01…P2-14**; chép hình dạng của **ADR-033** |
| ADR-050 | **Năm tầng của pha 1 dịch sang pha 2 thành năm thứ dựng được, mỗi thứ một phép chấm** — ràng buộc thật · ranh giới giao dịch · một đường ghi duy nhất · chỗ cất vết sống độc lập · một câu truy vấn ra 0 dòng; cộng **ba câu pha 2 không được viết ra** (endpoint · route · cơ chế vận hành) và ba luật dịch: không tự hạ tầng · mệnh đề tầng 1 vẫn có câu truy vấn · câu truy vấn chưa bao giờ đỏ là chưa được chứng minh | Đã chốt 2026-09-22 | — | mở khoá **P2-02** và **P2-03**; lane `prompt/DB/` vào Gate 1b |
| ADR-051 | **Lane pha 2 thí điểm: entry ở `work/backlog_done/backlog_DB.md` là hồ sơ thực thi DUY NHẤT của một bước** — Nghiệm thu và Kiểm chứng viết vào entry lúc nhận việc, không còn file prompt riêng bắt buộc; trạng thái chỉ ở `work/backlog.md` (bỏ cột *Trạng thái* của *Mục lục* và dòng *✅ Xong ngày…*); mức và thứ tự chỉ ở kế hoạch §6 | Đã chốt 2026-09-25; *Sửa đổi* 2026-12-24 (ADR-180) | — | thay luật 2 · 3 của `work/backlog_done/backlog_DB.md` (**ADR-034** hình dạng · **ADR-049**) cho lane pha 2; từ 2026-12-24 áp cho mọi việc từ L1 |
| ADR-052 | Claude Code và Codex dùng chung luật; AGENTS.md là điểm vào mỏng | Đã chốt 2026-09-25 | — | T-088; giữ lõi Gate 7, phân biệt hook và chạy trực tiếp |
| ADR-053 | **Pha 2 dựng trên nền gì và cái gì chứng minh nó còn đúng** — `P2-12` (có chọn DBMS + phiên bản) vào *Cần xong trước* của năm lát `P2-04`…`P2-08`; khi đã có file migration thì **migration thắng** cho tên · kiểu · ràng buộc, `.md` giữ ý định, lệch ⇒ `F-XXX`, `P2-09` biến phép đối chiếu tên bảng thành lệnh; mỗi quy ước dữ liệu của `P2-03` kèm **một phép kiểm chạy được**, gom vào bộ `P2-11` | **Đã chốt** 2026-09-25 — chủ repo xác nhận luật 2 ý 1 (*code dựng database thắng*); ý 2 · 3 là phần suy ra của phiên | — | T-096; đổi *Cần xong trước* của `P2-04`…`P2-08`; không chọn DBMS |
| ADR-054 | **Claude quyết, Codex thi công** — Claude giữ chọn task, mức, Acceptance, scope, thiết kế, ADR, unknowns, lời chủ quán, duyệt, tích hợp, khối commit; Codex làm theo phiếu trong worktree riêng, không quyết nghiệp vụ, không commit | Đã chốt 2026-09-27 | — | T-100; nối ADR-052; quy trình ở `docs/prompt-guideline.md` §6.1 |
| ADR-055 | **DBMS là PostgreSQL 17** — chọn vì lát bán hàng lõi cần khoá duy nhất chỉ áp cho vài trạng thái, DDL trong giao dịch và kiểu mốc không vướng 2038; loại MySQL 8.4 của `prompt-fullstack.md` §3.4 và SQLite. Quy ước code ở `docs/product/2-db/10-quy-uoc-code.md` | Đã chốt 2026-09-27 (giao cho phiên) | — | mở `P2-04`…`P2-08` |
| ADR-056 | **Hai vế thiếu tầng của F-036** — nước chấm · canh của `I-004` giữ ở **tầng 2** trong giao dịch nổ đơn; *ngừng bán ⇒ không đặt mới được* ở lại hàng `I-009`, **tầng 3** tại cửa tạo lượt gọi; đơn vị của bảng bảo vệ là **vế**, không phải mã | Đã chốt 2026-09-27 (giao cho phiên) | — | `P2-07` (nổ đơn trạm `canh`) |
| ADR-057 | Yêu cầu bảo toàn và khôi phục dữ liệu ở pha 1; cơ chế và kiểm chứng ở pha 5 (F-034) | Đã chốt 2026-09-27 (chủ repo) | — | T-109 — triển khai và nghiệm thu vận hành |
| ADR-058 | **`I-022` vào nhóm VÒNG ĐỜI đã có**, không mở nhóm mới; bốn vế *thiếu thì không tồn tại được* ở **tầng 1**, vế *trường nên có không chặn* ở **tầng 3**; `architecture.md` §8 thêm một chỗ thiếu và `YC-22` (F-038) | Đã chốt 2026-09-28 (giao cho phiên) | — | T-110; migration ở `T-111` |
| ADR-059 | **Khoản trả trước vào công thức đối soát bằng BA dòng** — *nhận trong ngày* (+) · *thành doanh thu trong ngày* (−) · *trả lại trong ngày* (−), không điều kiện ngày; `I-021` thêm hạng tử tiền mặt cho ba dòng ấy và cho nợ cũ thu bằng tiền mặt; chuyển khoản so theo lúc tiền tới; trả lại khoản chưa thành doanh thu không trừ doanh thu (*suy ra*); `YC-23` (F-037) | Đã chốt 2026-09-28 (giao cho phiên) | — | T-112; chỗ cất ở `P2-06` |
| ADR-060 | **`I-023` — mã QR của bàn — vào nhóm TIỀN đã có**, không mở nhóm mới; vế *một mã một bàn* và *lần đổi có vết* ở **tầng 1**, vế *bàn tra từ mã* · *mã cũ chết ngay* · *không đoán được* ở **tầng 3**, mã hiện hành trong tay người ngoài là **tầng 4** (`RR-10`); `YC-24`; *ai đổi, khi nào* mở `U-062` (F-042) | Đã chốt 2026-09-28 (giao cho phiên) | — | T-113; migration ở `T-114` |
| ADR-061 | **`I-024` — một lần gửi, nhiều nhất một đơn — vào nhóm TIỀN đã có**; đồng nhất lần gửi bằng **dấu lần gửi** do phía gửi đặt một lần, **không** bằng nội dung; vế *một dấu một đơn* và *không đơn nào thiếu dấu* ở **tầng 1**, vế *gửi lại nhận lại đúng đơn* · *cùng dấu khác nội dung bị từ chối* · *giống hệt không phải là trùng* ở **tầng 3**, hai ý định của người là **tầng 4** (`RR-11`); `YC-25` (F-043) | Đã chốt 2026-09-28 (giao cho phiên) | — | T-115; migration ở `T-116` |
| ADR-062 | Gate 8 chặn thêm **subject trùng từng chữ một commit đã có** trong lịch sử; `git commit --amend` giữ nguyên subject của `HEAD` vẫn qua (F-031, sửa đổi ADR-010) | Đã chốt 2026-09-28 (giao cho phiên) | — | T-117 |
| ADR-063 | **Mỗi task một file scope `work/scope/<MÃ>.txt`, git bỏ qua** — Gate 3 chấm theo hợp các file scope; Gate 7b chấm khối commit theo file của mã đứng đầu subject; file scope giữ tới khi task đã commit; `work/scope.txt` thành stub chỉ-comment | Đã chốt 2026-09-27 (chủ repo) | — | thay luật khai/gỡ scope của **ADR-043** · đóng T-085 |
| ADR-064 | **`CLAUDE.md` chỉ giữ luật và con trỏ** — cơ chế của một cổng ở header script của nó, lý do ở ADR; số mục §1–§8 giữ nguyên; bảng §2 giữ đủ hàng (607 → khoảng 410 dòng) | Đã chốt 2026-09-29 (giao cho phiên); *Sửa đổi* 2026-12-23 (ADR-179) | — | T-087 |
| ADR-065 | **Mỗi bước migration một bước lùi, và bước lùi chỉ gỡ chỗ còn rỗng** — `QC-05` bỏ luật *chỉ đi tới*; mỗi `.up.sql` một `.down.sql` mở đầu bằng khoá chặn (bảng có dòng, cột có giá trị ⇒ từ chối); lùi trên dữ liệu đã ghi là migration mới; `db-check` xuôi · lùi · xuôi lại từng bước và so lược đồ; tên bảng `.md` ↔ migration thành Gate 1e | Đã chốt 2026-09-29 (giao cho phiên) | — | P2-09 |
| ADR-066 | **Bộ đối chiếu: một câu một TẬP, một lệnh sau khi đóng quán, chứng minh bằng ngày mẫu và lỗi cài** — mỗi tập *"phải rỗng"* của pha 1 là một câu `I-0xx/n` ở `db/reconcile/`; `scripts/reconcile.sh` chạy nhóm `I-0xx` và nhóm quy ước `QD-XX` (bốn phép dạng lệnh viết lại thành SQL); `db-check` chứng minh: ngày bán mẫu đúng ⇒ 0 dòng, mỗi lỗi cài ⇒ đúng tập câu khai | Đã chốt 2026-09-30 (giao cho phiên) | — | P2-11 |
| ADR-067 | **Cổng pha 2 ký bằng một bước chạy lại được: ba scenario COMMIT thật, đọc lại ở kết nối khác, chấm YC năm kết cục** — `db/scenario/` diễn ba scenario mỗi bước một giao dịch trên database kiểm có dữ liệu mồi; bộ đối chiếu chạy lại trên ngày ấy; mỗi mã YC một dòng *đọc* và một dòng *sai* mang một trong năm kết cục có tên; tất cả là bước 7 của `db-check` | Đã chốt 2026-09-30 (giao cho phiên) | — | P2-13 |
| ADR-068 | **Lược đồ admin được dựng cho phần ĐÃ ĐỦ LUẬT, trước khi mảng bán hàng chạy thật** — sửa đổi ADR-031 đúng ở tầng lược đồ; pha 3–4 của admin và phần còn chờ lời chủ quán đứng yên; bước mang mã `P2A-XX`, thứ tự ở `master_plan/AD_DB_master_plan_banh_cuon_ba_thanh.md`, mô tả ở `work/backlog_done/backlog_AD_DB.md` | Đã chốt 2026-09-29 (chủ repo mở cổng; mã và sổ giao cho phiên) | — | P2A-01…P2A-09 |
| ADR-069 | **Mệnh đề và yêu cầu dữ liệu của mảng admin đi vào MỤC RIÊNG CÓ NHÃN trong ba owner sẵn có**, nối dãy mã `I-0xx` · `YC-XX`; câu *máy không làm* thành vế *không xảy ra được* có tên; chỗ chủ quán chưa nói thì mệnh đề khai là **không nói**, không lấp | Đã chốt 2026-09-30 (phiên đề xuất ở P2A-01; **chủ repo đồng ý** cùng ngày) | — | P2A-01 · P2A-02…P2A-08 |
| ADR-070 | **Phép so mã của bộ đối chiếu nhận một danh sách *mệnh đề chưa có lát* có tên, tự hết hạn** — danh sách ở `09-doi-chieu-bat-bien.md` §2.1, `scripts/reconcile.sh` đọc lúc chạy; mã có dòng thì `NOTE`, mọi mã khác vẫn `FAIL` | Đã chốt 2026-09-30 (giao cho phiên, T-123) | — | P2A-02…P2A-07 |
| ADR-071 | **Sổ nguyên liệu: một con số người gõ là MỘT dòng; tổng không có chỗ cất; con số là `numeric` đúng như gõ** — hai bảng (danh mục · con số ngày), mỗi con số mang người nhập, ngày và lúc gõ của riêng nó; tổng và hiệu số chỉ đọc ra bằng phép cộng; vết sửa dùng lại trigger sẵn có ở chế độ mềm; bước khoá chặn của `db-check` lùi qua các bước còn rỗng tới bước đầu tiên có dữ liệu | Đã chốt 2026-09-30 (giao cho phiên, P2A-02) | — | P2A-02 · P2A-04 · P2A-05 · P2A-06 · P2A-07 |
| ADR-072 | **Chấm công: một ô *có đi làm* là MỘT dòng của một người một ngày; không có dòng là không có ô; ô tick nhầm được HUỶ tại chỗ, không xoá và không đổi** — một bảng, mỗi ô mang người được chấm, ngày, người tick và lúc tick; khoá duy nhất trên (người, ngày) của các ô còn hiệu lực; ô đã huỷ ở lại cùng người huỷ, lúc huỷ và ghi chú; vai ghi tick và huỷ được, không sửa người hay ngày, không xoá; *người tick là chủ quán* giữ ở tầng 3, database không xét | Đã chốt 2026-09-30 (giao cho phiên, P2A-03) | — | P2A-03 · P2A-07 · P2A-08 |
| ADR-073 | **Tạm ứng và thưởng: HAI bảng, mỗi khoản một dòng; người duyệt là một dấu riêng chỉ tạm ứng có; vai ghi chỉ sửa được số tiền · người nhận · ngày; không cột nào nối sang két** — mỗi khoản mang người nhận, số tiền lớn hơn 0, ngày của khoản, người ghi và lúc ghi; *người duyệt là chủ quán* giữ ở tầng 3, database không xét; vết sửa ở chế độ mềm như mọi bảng (F-046); nối két chờ task `T-125` | Đã chốt 2026-09-30 (giao cho phiên, P2A-04) | — | P2A-04 · P2A-07 · P2A-08 · T-125 |
| ADR-074 | **Tiền RA khỏi két trong ngày là MỘT hạng tử của `I-021` — *chi từ két* — gồm mọi tạm ứng, mọi thưởng và khoản chi của loại mang nguồn két; nguồn tiền nằm trên LOẠI chi, không trên từng khoản; không cột *ngày bán của két* nào trước khi `U-072` có lời** — viết lại `I-021` · `I-028` · `I-029` · `YC-31`…`YC-33` theo lời đóng `U-066` · `U-067` và lời *trong ngày, trước lúc đếm két*; không migration nào cho tạm ứng và thưởng; câu đối chiếu của hạng tử chờ `U-072` và `F-048` | Đã chốt 2026-10-01 (giao cho phiên, T-125); chủ repo duyệt 2026-10-14 (T-188) | — | T-125 · P2A-05 · P2A-07 · ADR-073 |
| ADR-075 | **Khách trả nợ dần: mỗi lần trả là MỘT dòng `debt_collection` mang *số còn thiếu sau lần ấy*; các lần trả nối nhau thành chuỗi bằng khoá ngoại, nên trả vượt, rẽ nhánh và trả khi đã hết nợ đều bị database từ chối** — bỏ luật *một khoản nợ thu đủ một lần*; lần đầu nối vào số nợ của hoá đơn, lần sau nối vào số còn thiếu của lần trước; *đã trả xong* là có lần trả còn thiếu 0, không cột trạng thái | Đã chốt 2026-10-01 (giao cho phiên, T-126) | — | T-126 · ADR-059 · U-063 |
| ADR-076 | **Pha 3 có kế hoạch riêng** `master_plan/BE_master_plan_banh_cuon_ba_thanh.md`, mã bước `P3-01`…`P3-14`, sổ mô tả `work/backlog_done/backlog_BE.md` theo khuôn **ADR-051**; chẻ theo nhóm mệnh đề, không theo endpoint; admin ngoài pha 3 (**ADR-068**); `P3-01` chỉ nhận được sau khi **chủ repo ký chuyển pha** | Đã chốt 2026-10-01 (giao cho phiên, T-120) | — | T-120 · ADR-049 · ADR-051 · ADR-068 |
| ADR-077 | **Bánh làm sai: mỗi ghi chú một dòng `wrong_make_note` gắn vào đúng một đơn vị đã làm của một đơn đã Huỷ**, mang người ghi · lúc ghi · chữ tuỳ chọn; ghi chú còn hiệu lực giữ đơn vị ở *đã làm* (không chuyển, không lùi), ghi nhầm thì **huỷ tại chỗ** có người và lúc, dòng ở lại; `I-004/6` loại thứ đã ghi chú; *không bàn nào chờ* là tầng 4 | Đã chốt 2026-10-01 (giao cho phiên, T-127; hình ghi chú và cách gỡ: lời chủ repo) | — | T-127 · U-064 · ADR-072 |
| ADR-078 | **Hai khoảng ngừng nhận đơn, hai bảng**: `order_intake_pause` (tạm dừng — người bật, người tắt, chặn năm kênh) và `shop_blind_spell` (quán mù — bắt đầu từ lúc hết nhìn thấy, máy hay người khai, chỉ khép bằng nút có người); mỗi loại không chồng nhau, chỉ khép được, không dời, không xoá; `I-008` tập 2 · 3 thành câu, tập 5 còn chờ lý do huỷ máy đọc được | Đã chốt 2026-10-01 (hướng (a) của F-050: lời chủ repo; hình bảng: giao cho phiên, T-132) | — | T-132 · F-050 · YC-34 |
| ADR-079 | **Số tiền mặt đếm cuối ngày và dấu *ngày đã đối soát xong* có chỗ cất**: `cash_count` · `cash_count_line` cùng hình tiền đầu két (một lần đếm mỗi ngày, mỗi dòng một mệnh giá, con số là tổng các dòng); `reconciled_day` mỗi ngày một dấu, khoá ngoại về số đếm **và** tiền đầu két, không sửa, không xoá, **không** đòi phép trừ ra 0 (`U-073`); câu `I-021/1` · `I-012/2` · `I-014/5`; ngày có khoản chi mà ngày khai khác ngày ghi chờ `U-072` | Đã chốt 2026-10-05 (hướng (a) của F-048: lời chủ repo 2026-10-01; hình bảng và cách đọc: giao cho phiên, T-133) | — | T-133 · F-048 · ADR-037 · ADR-074 |
| ADR-080 | **Ngày đã đối soát xong thì số đếm và tiền đầu két đứng yên; dấu không đứng trên số rỗng**: trigger từ chối mọi `INSERT` · `UPDATE` · `DELETE` · `TRUNCATE` trên `cash_count` · `cash_count_line` · `opening_float` · `opening_float_line` của ngày có `reconciled_day`, **mọi vai, không vai nào miễn**; dấu bị từ chối khi số đếm hay tiền đầu két của ngày không có dòng mệnh giá nào; không đường sửa số đã ký (`U-074`), không đòi lệch 0 (`U-073`) | Đã chốt 2026-10-05 (hướng của F-056 · F-057: phiếu việc của chủ repo 2026-10-05; hình trigger: giao cho phiên, T-134) | — | T-134 · F-056 · F-057 · ADR-079 |
| ADR-081 | **Thêm một dòng con vào bản ghi đã có để lại vết trên bản ghi cha**: trigger `AFTER INSERT` trên `order_line` · `menu_item_component` · `opening_float_line` — dòng tạo sau cha, giao dịch có khai lý do ⇒ một `record_revision` của **cha**, bản trước có các dòng con trước dòng ấy, bản sau thêm đúng dòng ấy; **chế độ mềm** như bước 8 (không lý do ⇒ không vết, câu đối chiếu thấy); ba câu `I-024/3` · `I-011/1` · `I-021/7` chỉ kêu lần thêm không có vết của chính dòng | Đã chốt 2026-10-05 (làm ngay ở tầng database: chủ repo; hình vết: phiên, T-137) | — | T-137 · F-047 · F-046 · ADR-080 |
| ADR-082 | **Tầng 2 · tầng 3 dịch sang pha 3**: *ô ghi* = bảng × loại ghi, *cửa ghi* = lối vào có tên, mỗi ô đúng một cửa; tầng 2 chấm bằng cắt giao dịch qua cửa, tầng 3 bằng lệnh liệt kê đường ghi (dựng ở `P3-03`, chạy trong gate) và test từ chối qua cửa ⇒ database không đổi; cổng pha 3 đếm §1–§4 của `03-bao-ve-invariant.md`, admin §5 ngoài (ADR-068); lời từ chối của database tới người dùng qua tên `QC-10`, kể cả trigger (F-058), bảng ánh xạ thuộc hợp đồng của `P3-04` | Đã chốt 2026-10-05 (giao cho phiên, P3-01; Codex kiểm kê, Claude chốt) | — | P3-01 · ADR-050 · ADR-068 · F-058 |
| ADR-083 | **Backend nói chuyện với database bằng pgx v5 và SQL viết tay, mọi câu ghi trong file `.sql` dưới thư mục của một cửa** — nên lệnh liệt kê đường ghi của ADR-082 chỉ đọc file (Gate 1f); Go 1.27.1, web bằng `net/http` chuẩn; một hàm mở giao dịch; test Go trên PostgreSQL thật qua `scripts/be-check.sh`, thiếu database thì đỏ; quy ước ở `QC-11`…`QC-17` | Đã chốt 2026-10-06 (giao cho phiên, P3-03; Codex thi công, Claude chốt); **điểm 1 (vế không sinh code) và điểm 6 thay bởi ADR-093** 2026-10-10 | — | P3-03 · ADR-082 · ADR-053 · F-045 · ADR-093 |
| ADR-084 | **Hợp đồng API thắng code; migration thắng hợp đồng về tên ràng buộc**: hợp đồng là OpenAPI 3.1 một file YAML (`docs/product/3-be/openapi.yaml`, bắt đầu rỗng đường gọi), khuôn ở `01-hop-dong-api.md`; hình lỗi `{code, field?}`, mã kèm status; bảng *tên từ chối → mã* (`x-constraint-errors`) phủ mọi tên của migration, giá trị là mã · `internal` · `unreviewed`; Gate 1g so hợp đồng ↔ code ↔ migration mọi lượt, đổi hợp đồng phải tăng phiên bản; lời từ chối của trigger mang tên (F-058) | Đã chốt 2026-10-06 (giao cho phiên, P3-04; Claude chọn và thi công) | — | P3-04 · ADR-082 · ADR-053 · F-058 |
| ADR-085 | **Quyền là một lớp của cửa, đọc tại mốc giao dịch của cửa ấy**: mỗi cửa khai đúng một lớp (`quay` · `chu_quan` mở ở P3-05), ma trận `02-vai-va-quyen.md` một dòng mỗi cửa, ba tập (thư mục cửa · dòng ma trận · khai báo Go) bằng nhau, Gate 1g chấm; `authz.Run` kiểm quyền và khai người thao tác trong cùng giao dịch; khách QR mang mã, không mang bàn; danh tính tách khỏi cách đăng nhập (U-075) — *sửa đổi 2026-10-10 (T-143):* đăng nhập là **chọn tên** (`authz.ChonTen`, header `X-Person-Id`); cửa `nguoi/vao_quay` · `nguoi/roi_quay` ghi mốc đổi người ở quầy | Đã chốt 2026-10-06 (giao cho phiên, P3-05; Claude thiết kế và thi công); sửa đổi 2026-10-10 (T-143; Claude thiết kế, Codex thi công) | — | P3-05 · T-143 · ADR-083 · ADR-084 · U-075 · U-062 · C36 |
| ADR-086 | **Một hàm tính giá `gia.Tinh`, gọi từ tính thử, menu và cửa ghi đơn; một cửa tạo lượt gọi `don/tao_luot_goi` cho cả năm kênh** — `P3-06` dựng phần giá (tổ hợp, ngừng bán, ảnh chụp) và lối vào đặt hộ tại quầy, chưa đường gọi HTTP; `P3-07` · `P3-08` thêm phần kênh vào chính cửa ấy; cửa từ chối, không sửa hộ, không tự điền mặc định (**F-059**); bốn cửa sửa menu của chủ quán bắt buộc lý do, để vết | Đã chốt 2026-10-06 (giao cho phiên, P3-06; Claude thiết kế, Codex thi công) | — | P3-06 · ADR-082 · ADR-085 · F-059 |
| ADR-087 | **Luồng tại bàn: cửa tạo lượt gọi tự tìm phiên từ bàn (mở phiên ở lượt gọi đầu, tầng 1 chặn hai phiên, cửa thử lại); cột trạng thái của đơn và của phiên mỗi cột một cửa chuyển `vongdoi/…` chạy trong giao dịch của cửa gọi; cửa đóng `hoadon/dong` ghi hoá đơn + đóng phiên trong một giao dịch** — lớp quyền mới `quay_hoac_ma_ban` · `nguoi_quan` · `theo_cua_goi`; cửa ghép bàn chưa dựng | Đã chốt 2026-10-06 (giao cho phiên, P3-07; Claude thiết kế, Codex thi công) | — | P3-07 · ADR-082 · ADR-085 · ADR-086 · F-060 |
| ADR-088 | **Luồng ngoài bàn: ba kênh không gắn bàn tạo đơn qua chính cửa `don/tao_luot_goi` (lớp đổi thành `quay_hoac_khach` — thêm nhánh khách web); cửa xét I-008 cho cả năm kênh, sau dấu lần gửi, tại `now()` của giao dịch qua một đồng hồ test thay được; cửa `don/roi_quan` từ chối kèm mã khi đơn còn việc trạm chưa ra bàn (S-6)** | Đã chốt 2026-10-09 (giao cho phiên, P3-08; Claude thiết kế, Codex thi công); **sửa đổi 2026-11-04** (T-223): điểm 7 thay — rời quán ghi đã ra bàn cho việc đã làm, còn việc chưa làm ⇒ `delivery_jobs_not_made` | — | P3-08 · ADR-061 · ADR-078 · ADR-086 · ADR-087 · T-223 |
| ADR-089 | **Đường tiền: mười ba cửa chia ba gói (`hoadon` · `tratruoc` · `ket`), mỗi lần tiền đổi tay một cửa có người, ba ô ghi dùng chung qua cửa `theo_cua_goi`; ngày bán của mọi dòng tiền đọc từ một đồng hồ chung; cửa đóng ngày tính phép trừ két và từ chối kèm mã khi lệch (U-073); không cửa nào ghi tiền vào ngày đã ký; giảm giá (U-058) và nợ của đơn lẻ (U-076) từ chối kèm mã** — lớp quyền mới `quay_hoac_chu_quan`; không migration; huỷ đơn đã xác nhận để lại cho `P3-10` | Đã chốt 2026-10-09 (giao cho phiên, P3-09; Claude thiết kế, Codex thi công); **sửa đổi T-140** theo lời U-072 · U-073 · U-076: nợ đơn lẻ có ghi chú, chỉ chủ quán ký ngày, ngày lệch ký kèm giải thích, khoản chi theo ngày khai | — | P3-09 · ADR-037 · ADR-059 · ADR-075 · ADR-079 · ADR-087 · ADR-088 · U-058 · U-073 · U-076 |
| ADR-090 | **Sản xuất theo mẻ: duyệt (và lượt gọi của người) nổ đơn trong cùng giao dịch qua cửa `sanxuat/no_don`; mẻ, lùi mẻ, đổi chủ phần đã làm, ghi chú bánh làm sai, huỷ đơn đều là cửa lớp `quay`; đã ra bàn là `quay_hoac_chu_quan` từ T-308 (2026-11-06); "đã ra bàn" nhận ~~đúng tập đơn vị quầy chọn~~ **số cái từng thứ cho một bàn** (lời S-5, sửa đổi 2026-10-09); một hàm gom cho bảng nhu cầu; ba trạm bếp không có cửa ghi nào** — không migration; huỷ đơn Hoàn thành qua cùng cửa, không đụng tiền (*sửa đổi 2026-10-10*, T-147) | Đã chốt 2026-10-09 (giao cho phiên, P3-10; điểm 4 chủ repo chọn; Claude thiết kế, Codex thi công); sửa đổi 2026-10-10 (Claude, T-147) | — | P3-10 · T-147 · ADR-056 · ADR-077 · ADR-087 · ADR-088 · ADR-089 · S-5 · S-6 · U-077 · F-044 |
| ADR-091 | **Đơn đặt trước qua điện thoại nổ ở lần nhắc đầu (giờ khách cần − 20 phút) qua cửa `don/nha_hen` (`POST /preorder-releases`, lớp `quay`) mà máy POS tự gọi theo nhịp; nhận sát giờ thì nổ ngay; đường đọc `GET /preorder-reminders` trả hai mốc nhắc và mốc đã tới** — không migration; `pickup` của khách không đổi | Đã chốt 2026-10-09 (T-142; Claude thiết kế, Codex thi công) | — | T-142 · U-077 · ADR-088 · ADR-090 · P3-12 |
| ADR-092 | **Vết cập nhật bật chế độ nghiêm**: migration bước 20 thay thân hai hàm vết — sửa đổi nội dung, hay thêm dòng con vào cha đã có, mà giao dịch không khai lý do ⇒ `record_revision_reason_declared_check`; một ngoại lệ hẹp kiểm trong database cho lượt gọi thêm của khách QR (*Chờ thanh toán → Đang phục vụ*, F-060 vế b); `qr_code_issue` tự khai lý do; `table_session_member.person_id`, ghép bàn bắt buộc có người; lỗi cài tắt đúng trigger vết của một bảng | Đã chốt 2026-10-09 (làm ngay ở tầng database: chủ repo; hình chế độ nghiêm và ngoại lệ: phiên, T-138); đánh số lại 2026-10-10 | — | T-138 · F-046 · F-060 · ADR-081 · ADR-087 |
| ADR-093 | **Backend đổi sang Gin v1.12.0 và sqlc v1.31.1, cấu trúc kết hợp**: handler · service · repository trong từng miền, code sinh ở `<miền>/internal/sqlcgen/` mỗi miền một gói; câu ghi vẫn một file `.sql` dưới thư mục của một cửa, thêm một dòng `-- name:`; Go 1.27.2, migrate v4.20.1; một hàm mở giao dịch, chuyển sang `platform/postgres` ở T-151; miền đã chuyển = có mục trong `sqlc.yaml`; thay điểm 1 · 6 của ADR-083; quy ước ở `QC-05` · `QC-11`…`QC-14` | Đã chốt 2026-10-10 (stack và cấu trúc: chủ repo; luật chuyển tiếp và chia task: Claude, T-149) | — | T-149…T-166 · ADR-082 · ADR-083 · ADR-084 · ADR-085 |
| ADR-094 | **Mặc định của nhóm tuỳ chọn là dữ liệu**: cờ `menu_option.is_default`, mỗi nhóm nhiều nhất một (`menu_option_one_default_per_group_key`, migration bước 21); dữ liệu mồi đọc `shop-facts.md` §4.6 luật 8 lúc chạy; `GET /menu` trả cờ để màn gọi món chọn sẵn; cửa tạo lượt gọi và tính thử **vẫn không** tự điền (`I-010`); chưa có cửa đổi mặc định | Đã chốt 2026-10-11 (giao cho phiên, T-169; Claude) | — | T-169 · F-059 · ADR-086 |
| ADR-095 | **Vết sửa, sổ giấy và F-060 ở pha 3**: mỗi cửa có câu sửa một test *sửa ⇒ vết đủ bốn thứ*, một test so tập cửa sửa với tập ca; phép đối chiếu `I-016` dựng bước *Chờ thanh toán → Đang phục vụ* do khách QR kích từ chính lượt gọi `qr_table` (hướng (b) của **F-060**, không người hệ thống giả); cửa `ket/khai_so_giay` (lớp `quay_hoac_chu_quan`) khai số lượt trên giấy của một ngày chưa ký; cửa ký ngày từ chối `paper_entries_pending` khi còn lượt chưa nhập; cửa nhập bù hoá đơn chờ **U-079** | Đã chốt 2026-10-12 (giao cho phiên, P3-11; chủ repo giao toàn quyền làm nốt pha 3; Claude thiết kế, Codex thi công) | — | P3-11 · F-060 · ADR-037 · ADR-087 · ADR-089 · ADR-092 · U-079 |
| ADR-096 | **Chủ quán sửa số đếm két của ngày đã ký**: bảng `reconciled_day_reopening` (một lần mở lại một dấu, lý do bắt buộc); dấu mới nối vào dấu cũ đã mở lại qua `previous_reconciled_day_id`, mỗi ngày nhiều nhất một dấu đang đứng ở tầng 1; khoá của ADR-080 cho sửa số đếm khi dấu mới nhất đã mở lại, tiền đầu két vẫn khoá; cửa `ket/sua_dem` lớp `chu_quan`; cửa tiền khác vẫn coi ngày từng ký là đóng | Đã chốt 2026-10-12 (giao cho phiên, T-146; Claude thiết kế, Codex thi công) | — | T-146 · ADR-079 · ADR-080 · ADR-089 · U-074 · U-078 |
| ADR-097 | **Realtime và dự phòng**: SSE chỉ mang tín hiệu *đọc lại* (`hello` · `changed` · `heartbeat` 10 giây), phát sau COMMIT của mọi cửa ghi; đường kéo 20 giây đọc cùng chỗ (`read_at`, `poll_interval_seconds`); quán còn nhìn thấy = còn một luồng nhận đơn của quầy hoặc trang Vận hành chủ quán đang mở (T-308, 2026-11-06); đơn tự bấm tới lúc không còn luồng nhận đơn ⇒ ghi khoảng mù (bắt đầu không sớm hơn lúc khoảng trước khép) rồi từ chối; nút tạm dừng (`chu_quan`), báo mù và mở lại (`quay_hoac_chu_quan`) | Đã chốt 2026-10-12 (giao cho phiên, P3-12; Claude thiết kế, Codex thi công) | — | P3-12 · ADR-041 · ADR-045 · ADR-047 · ADR-078 · ADR-088 · U-043 · U-053 · U-061 |
| ADR-098 | **Giảm giá cả đơn**: hai cột `bill.discount_vnd` · `discount_customer_name` (migration mới), phần trả + giảm = `due_vnd` (tổng dòng); doanh thu = `due_vnd − discount_vnd`; chỉ chủ quán nhập, ở ba cửa trao tiền, kèm tên khách; không trần, không lý do; gỡ `order_discount_undecided` | Đã chốt 2026-10-12 (giao cho phiên, T-175; lời U-058; Claude thiết kế, Codex thi công) | — | T-175 · ADR-089 · U-058 |
| ADR-099 | **Cửa nhập bù hoá đơn từ sổ giấy**: `POST /sale-days/{sale_date}/paper-entries` (`quay_hoac_chu_quan`); từng món như đã bán; mang đi = `phone_preorder`, tại bàn = phiên mở và đóng ở `sold_at`; giá dựng lại ở mốc bán qua cùng hàm giá đọc vết sửa giá; đơn `completed`, không sinh việc bếp | Đã chốt 2026-10-13 (giao cho phiên, T-174; lời U-079; Claude thiết kế, Codex thi công) | — | T-174 · ADR-037 · ADR-086 · ADR-095 · ADR-098 · U-079 |
| ADR-100 | **Pha 4 dùng shadcn/ui**: mọi primitive giao diện lấy từ CLI shadcn vào `fe/src/components/ui/`, không bộ UI thứ hai, không tự viết lại primitive; bản ghim chốt lúc dựng `fe/` | Đã chốt 2026-10-13 (chủ repo quyết, T-178) | — | T-176 · QC-09 |
| ADR-101 | **Kế hoạch pha 4**: `master_plan/FE_master_plan_banh_cuon_ba_thanh.md`, mã `P4-01`…`P4-12`, sổ `work/backlog_FE.md`; nền → trang thử *Menu & giá* → màn quầy; không đổi hợp đồng, không tính tiền ở trình duyệt; admin ngoài pha 4 | Đã chốt 2026-10-13 (giao cho phiên, T-178); cách chia chờ chủ repo xác nhận | — | T-176 · ADR-076 · ADR-068 · ADR-100 |
| ADR-102 | **Thước của pha 4**: bốn nhóm màn × cách lấy dữ liệu · ghi xong · mất kết nối · số tiền; ghi xong thì đọc lại, không cache giá; state ba chỗ, đổi người xoá sạch; RHF + Zod, Vitest + RTL, openapi-typescript + openapi-fetch, token CSS shadcn, npm; cùng origin qua Next; luồng quầy mang `X-Person-Id` bằng fetch đọc luồng — không đổi hợp đồng; **vế danh tính (điểm 4 *tên đang chọn*, điểm 7) bị ADR-109 thay** | Đã chốt 2026-10-13 (giao cho phiên, P4-01); *Sửa đổi* 2026-10-19 (T-202) | — | ADR-097 · ADR-100 · ADR-101 · ADR-109 · U-075 |
| ADR-103 | **Mảng admin vào sổ pha 4 dưới dạng bước bị chặn**: mười một bước `P4A-01`…`P4A-11` theo đúng các trang admin của `docs/private/fe/PAGES_INDEX.md`, mô tả ở sổ riêng `work/backlog_done/backlog_FE_AD.md`; không bước nào *Ready* khi backend admin chưa có cửa và câu hỏi của nó chưa đóng; sửa ADR-101 điểm 6, không mở backend admin | Đã chốt 2026-10-13 (chủ repo, T-179) | — | P4A-01…P4A-11 · U-081…U-086 |
| ADR-104 | **Lời chủ quán 2026-10-14 lật hai luật đã dựng**: mỗi người làm một tài khoản, mật khẩu riêng thay *chọn tên* (U-083 thay U-075), và đơn web báo về quầy bằng SSE thay Telegram (U-080 sửa ADR-041); `P4-04` dừng chờ thiết kế đăng nhập, không ai code mật khẩu trước khi thiết kế được duyệt | Đã chốt 2026-10-14 (chủ quán / chủ repo, T-180) | — | T-180 · U-088 · P4-04 · P4A-06 |
| ADR-105 | **Mệnh đề lượt hai của mảng admin (`I-030`…`I-032`)**: vế *chủ quán hoặc POS* và *chủ quán* giữ ở **tầng 3** (cửa ghi của backend), database giữ *người có thật*; một việc một người nhận; đánh dấu xong là sự kiện, không phải cờ; ghi nhận đào tạo đứng trên người; món nhiều nhất một danh mục; câu đối chiếu của mỗi mệnh đề viết ở lát của nó | Đã chốt 2026-10-14 (giao cho phiên, P2A-10) | — | P2A-10 · P2A-11…P2A-13 · P2A-15 |
| ADR-106 | **Lát khoản chi: hai bảng `expense_category` · `expense`; nguồn tiền là một cờ bắt buộc trên loại, không sửa được sau khi có loại; khoản giữ bốn câu của `I-029` và không gì hơn** | Đã chốt 2026-10-14, giao cho phiên (Claude Code, `P2A-05`) | — | P2A-05 · ADR-074 · I-029 |
| ADR-107 | **Lát đào tạo: tệp ảnh · video nằm NGOÀI database, trong kho tệp trên chính nơi hệ thống chạy (PT-2), database cất một khoá tệp tương đối ngắn**; hướng dẫn là một dòng mỗi chữ · ảnh · video, gắn đúng một việc giao; ghi nhận đào tạo đứng trên người, nhận xét và đánh giá `pass` · `not_yet` tuỳ chọn nhưng không rỗng cả hai; về ai, ai ghi, việc của hướng dẫn không sửa được | Đã chốt 2026-10-14 (giao cho phiên, P2A-12) | — | P2A-12 · I-031 · YC-36 · ADR-105 |
| ADR-108 | **Lát danh mục và combo: bốn bảng thêm cạnh lát menu, không thêm cột vào bảng món**; món nhiều nhất một danh mục bằng bảng xếp có khoá duy nhất trên món; combo mang `price_vnd` riêng, *ít nhất một món* là trigger ràng buộc hoãn tới lúc kết thúc giao dịch; tên danh mục duy nhất trong danh mục còn dùng; *không đổi giá giữa buổi* và *chỉ chủ quán* ở cửa backend | Đã chốt 2026-10-14 (giao cho phiên, P2A-13) | — | P2A-13 · I-032 · YC-37 · ADR-105 |
| ADR-109 | **Đăng nhập bằng tài khoản** (thiết kế `T-181`): tài khoản tách khỏi `person`, bốn trạng thái, chủ quán duyệt và gán vai (vai không mở quyền); mật khẩu argon2id; phiên là cookie mang mã ngẫu nhiên, băm ở database, 7 ngày; đăng nhập `tai_quay` mở trực quầy qua `nguoi/vao_quay`; đặt lại qua thư 30 phút một lần, thư là `PT-7`; gỡ `X-Person-Id`; ba lát `P2A-14` → backend → `P4-04` | Đã chốt 2026-10-14 (chủ repo duyệt, T-181) | — | `P2A-14` · `P4-04` · `P4A-06` · ADR-085 · ADR-102 · ADR-104 |
| ADR-110 | **Backend admin mở thi công theo trang** (`T-191`): mỗi trang `P4A-XX` ứng các cửa nó cần, mười bước `P3A-01`…`P3A-10` đứng trên lát lược đồ đã dựng; lớp của cửa đọc từ mệnh đề `I-0xx`, mệnh đề không nói thì `chu_quan` kèm một câu hỏi; các bước chạy nối tiếp vì cùng chạm hợp đồng | Đã chốt 2026-10-14 (lời chủ repo, T-191) | — | `P3A-01`…`P3A-10` · `P4A-01`…`P4A-11` · ADR-068 · ADR-085 · ADR-103 |
| ADR-111 | **Cửa khoản chi** (`P3A-01`): mọi đường lớp `chu_quan` kể cả đọc; loại mới bắt buộc khai nguồn, không đổi nguồn hay tên; khoản của loại trả từ két không ghi vào ngày đã đối soát; cửa đọc két backend thêm hạng tử chi từ két cho khớp bộ đối chiếu | Đã chốt 2026-10-15 (Claude, phiếu P3A-01; lớp từ lời đóng U-095) | — | `P3A-01` · ADR-110 · ADR-074 · ADR-089 · ADR-096 |
| ADR-112 | **Cửa sổ nguyên liệu** (`P3A-02`): mọi đường lớp `chu_quan`; con số trên dây là chuỗi thập phân, không qua số thực; tổng và hiệu số từ một câu SQL; đơn vị đặt một lần cho thứ chưa có; sửa chỉ đổi con số | Đã chốt 2026-10-15 (Claude, phiếu P3A-02) | — | `P3A-02` · ADR-110 · ADR-071 |
| ADR-113 | **Cửa giao việc** (`P3A-03`): mọi đường lớp `quay_hoac_chu_quan` kể cả đọc; người nhận không tự đánh dấu; *đã xong* đọc từ sự kiện mới nhất; đánh dấu thừa bị từ chối; việc đã ẩn đứng yên; sửa và ẩn đòi lý do | Đã chốt 2026-10-15 (Claude, phiếu P3A-03) | — | `P3A-03` · ADR-110 · ADR-105 |
| ADR-114 | **Cửa đào tạo** (`P3A-04`): lớp `quay_hoac_chu_quan` kể cả đọc và tải tệp; kho tệp là thư mục `BANHCUON_FILE_DIR`; loại tệp nhận bằng nội dung, ảnh ≤ 10 MiB, video (gồm `.mov`) ≤ 100 MiB; không tệp mồ côi; chỉ mẩu chữ sửa được; ghi nhận sửa thay cả hai trường | Đã chốt 2026-10-15 (Claude, phiếu P3A-04) | — | `P3A-04` · ADR-110 · ADR-107 |
| ADR-115 | **Cửa danh mục món** (`P3A-05`): mọi đường lớp `chu_quan` kể cả đọc; đọc riêng `GET /menu-categories`, không đưa danh mục vào `GET /menu`; ẩn được danh mục còn món, món về nhóm *chưa xếp*; chuyển món đòi lý do, xếp lần đầu không; không đường bỏ xếp | Đã chốt 2026-10-15 (Claude, phiếu P3A-05) | — | `P3A-05` · ADR-110 · ADR-108 |
| ADR-116 | **Cửa combo của chủ quán** (`P3A-06`): lập · đổi giá · ẩn · đọc, lớp `chu_quan` kể cả đọc; đổi giá đòi lý do và bị từ chối trong giờ bán; giờ bán dời về `ngayban`; bán combo tách sang `P3A-11` (L3) | Đã chốt 2026-10-15 (Claude, phiếu P3A-06; tách bước: chủ repo) | — | `P3A-06` · `P3A-11` · ADR-108 · ADR-110 |
| ADR-117 | **Bán combo** (`P3A-11`): mức phụ thu theo món của combo là bảng riêng, chưa đặt = 0đ; combo trên đơn là dòng combo mang giá combo cùng các dòng suất con mang mức, trong chính `order_line` — tổng đơn vẫn là Σ `line_total_vnd`; `gia.Tinh` học combo; bốn lát `T-193`…`T-196` | Đã chốt 2026-10-15 (Claude viết, chủ repo duyệt) | — | `P3A-11` · I-034 · ADR-086 · ADR-116 |
| ADR-118 | **Mục tổng quan đủ số** (`T-199`): bảng `daily_minimum` một dòng một ngày bán (bánh · người, chủ quán ghi, sửa có vết); tạm tính = Σ `line_total_vnd` của đơn vị bán đã ra hết, combo theo giá combo, không quy giá thành phần; *bánh* = thành phần `takes_filling`; tại quán = phần có bàn | Đã chốt 2026-10-18 (Claude viết theo lời chủ repo cùng ngày) | — | `T-199` · `T-197` · P3A-09 · ADR-117 |
| ADR-119 | **Lời nhắc kiểm tra kho tới POS** (`T-201`): đường đọc riêng `GET /supply-check-reminders` lớp `quay_hoac_chu_quan`, chỉ tên thứ cần kiểm, cùng một chỗ tính cờ với `GET /supply-stock`; nhận tín hiệu quầy sẵn có | Đã chốt 2026-10-18 (Claude) | — | `T-201` · P3A-08 · ADR-097 · U-102 |
| ADR-120 | **Đọc tổng kết** (`P3A-10`): một đường `GET /sale-days/{sale_date}/summary` lớp `chu_quan`, bốn mục — doanh thu ngày bán từ hai nguồn trừ hoàn ngày hoàn, món bán chạy (suất con theo món, combo riêng), lời nhắc kho, số đếm theo người không điểm không hạng | Đã chốt 2026-10-19 (Claude) | — | P3A-10 · I-014 · ADR-118 · ADR-119 |
| ADR-121 | **Số người đang làm do POS khai** (`T-197`): bảng chỉ thêm `workers_present_declaration`, mỗi lần khai một dòng, lần mới nhất của ngày bán thắng; cửa ghi lớp `quay`, đường đọc cho quầy; tổng quan bày số và thiếu người so với `minimum_workers` | Đã chốt 2026-10-19 (Claude) | — | `T-197` · ADR-118 · U-060 |
| ADR-122 | **Topping: thêm, ẩn, bật lại lựa chọn trong nhóm có sẵn** (`T-210`): thêm là một dòng `menu_option`; nhóm phụ thuộc chủ quán tích; ẩn là hai cột, một cửa cho ẩn và bật lại; hàm giá từ chối lựa chọn đã ẩn tại mốc tính; không ẩn được mặc định | Đã chốt 2026-10-19 (Claude) | — | `T-210` · ADR-086 · ADR-094 · §8.9 |
| ADR-124 | **Đường đọc trang Vận hành** (`T-225`): `GET /service-board` lớp `quay_hoac_chu_quan` — phiên bàn chưa đóng chia `serving` · `waiting` · `no_order`, thứ đặt · đã ra · thiếu theo đơn vị, tiền đã ra bằng đoạn tạm tính dùng chung với tổng quan, lịch sử đem ra đọc từ vết `made → served` | Đã chốt 2026-10-21 (Claude) | — | `T-225` · ADR-118 · ADR-092 · I-019 |
| ADR-125 | **Hoá đơn phiên bàn chỉ cộng suất đã ra hết** (`T-227`): một đoạn tính tiền đã ra theo suất dùng chung cho hoá đơn, tạm tính và trang Vận hành; đóng phiên huỷ mọi việc trạm chưa ra (`station_job` thêm `cancelled` · `discarded`) | Đã chốt 2026-10-22 (Claude, chủ repo duyệt) | — | `T-227` · ADR-118 · ADR-124 · I-002 |
| ADR-126 | **Bán lại món đã ngừng** (`T-243`): cửa `POST /menu-items/{menu_item_id}/resumption` xoá mốc ngừng bán trên chính dòng món, có lý do; lịch sử nằm trong vết `record_revision`, không bảng mới | Đã chốt 2026-10-24 (Claude, theo lời chủ repo đóng U-104) | — | `T-243` · I-018 · I-009 |
| ADR-131 | **Đăng nhập bằng số điện thoại hoặc Gmail, khách có tài khoản riêng** (`T-262`): một ô định danh chuẩn hoá; tài khoản người làm thêm số điện thoại, thư và tên đăng nhập thành tuỳ chọn; khách ở bảng, cookie và lớp quyền `khach` riêng, không bao giờ chạm `person`; đơn web gắn tài khoản khách; ba lát `T-263` → `T-264` → `T-265` | Đã chốt 2026-10-27 (chủ repo duyệt, T-262) | — | ADR-109 · ADR-085 · I-035 · `U-105`…`U-108` |
| ADR-132 | **Khách đăng ký và đăng nhập bằng nút Google** (`T-267`): FE lấy Google ID token bằng Google Identity Services, BE tự kiểm chữ ký RS256 qua JWKS bằng thư viện chuẩn của Go; bảng chỉ thêm `customer_google_identity` nối `sub` với tài khoản khách; cửa `POST /customer-sessions/google`; Gmail đã có tài khoản mật khẩu thì từ chối, không tự nối; chỉ khách | Đã chốt 2026-10-29 (chủ repo duyệt, T-267) | — | ADR-131 · I-035 · PT-8 |
| ADR-133 | **Xác nhận Gmail khách qua thư** (`T-270`): Gmail khách tự gõ nằm ở `pending_email` tới khi bấm link 24 giờ; chỉ `email` đã xác nhận mới duy nhất, mới dùng để đăng nhập và nhận thư đặt lại; khách dùng được ngay; gửi lại tối đa 3 thư một giờ; Gmail từ Google vào thẳng `email`; chỉ khách | Đã chốt 2026-10-29 (chủ repo chọn từng vế, T-270) | — | ADR-131 · ADR-132 · I-035 · PT-7 |
| ADR-135 | **Nút Google ở `/dang-nhap` không tạo tài khoản người làm — Gmail chưa có vai làm việc đi về không gian khách** (`T-278`): cùng cửa `POST /customer-sessions/google` xử lý nút Google của cả hai trang; chỉ khi `sub` đã nằm trong bảng mới `account_google_identity` thì mở phiên **người làm** theo vai của `account`; không có liên kết → tạo/đăng nhập **customer_account** và chuyển `/khach/tai-khoan` kèm thông báo *"Dùng như khách; chủ quán cấp quyền khi cần"*; chủ quán cấp quyền sau bằng cách tạo `account` theo luồng cũ rồi gắn `sub` trong trang nhân viên (lát sau); `tai_quay` giữ nguyên — Google không mở trực quầy, chỉ form mật khẩu mở | Đã chốt 2026-11-01 (chủ repo trả lời U-111 hai lượt, T-278); **bị ADR-183 thay** 2026-12-25 | ADR-183 | ADR-109 · ADR-131 · ADR-132 · I-035 |
| ADR-136 | **Chat là một mặt mới, không phải một đường ghi mới** (`T-283`): trợ lý chỉ gọi đúng các cửa đã có, dưới chính phiên người đang chat, quyền kiểm tại mốc ghi; lời model không tự ghi — mọi lệnh ghi qua thẻ người bấm xác nhận; giá và số liệu chỉ lấy từ công cụ đọc; tin báo trạm ↔ POS là dữ liệu riêng, không phải tiến độ; model là phụ thuộc ngoài có đường suy giảm, chat không bao giờ là đường duy nhất | **Đã chốt** 2026-11-01 (chủ repo duyệt, CHAT-01) | CAO nếu bỏ qua (chạm đơn, quyền) | lane `CHAT` · U-112…U-117 · ADR-011 · ADR-085 · ADR-097 |
| ADR-137 | **Nhánh chat không model** (CHAT-02 lượt một): vỏ ô chat sau cờ; cửa đọc *việc của tôi*; bảng chỉ thêm `station_message` tách khỏi tiến độ; POS chọn người nhận từng lần, không định tuyến theo vai; không thêm luồng SSE | Đã chốt 2026-11-01 (chủ repo duyệt, CHAT-02) | CAO nếu bỏ qua (tin thành tiến độ, lộ tin riêng) | ADR-136 · ADR-011 · ADR-097 · I-038 |
| **Giả định BA — cả năm ĐÃ ĐƯỢC THAY bằng quy tắc thật, 2026-09-02** ||||
| GĐ-01 | ~~Hai người cùng thao tác một bàn: người bấm sau thắng~~ | **Đã thay** 2026-09-02 → I-018 | ~~TRUNG BÌNH~~ | — |
| GĐ-02 | ~~Món hết sau khi khách đã chọn~~ | **Đã thay** 2026-09-02 → ADR-018 | — | — |
| GĐ-03 | ~~Khách nói đã chuyển khoản mà quầy chưa thấy báo có~~ | **Đã thay** 2026-09-02 | — | — |
| GĐ-04 | ~~Đơn đã hoàn thành cần điều chỉnh~~ | **Đã thay** 2026-09-02 → ADR-017 | — | — |
| GĐ-05 | ~~Thao tác nhầm ngoài ca *bấm nhầm một mẻ*: không có nút hoàn tác~~ | **Đã thay** 2026-09-02 → I-018 | ~~TRUNG BÌNH~~ | — |

**CẢ NĂM mục `GĐ` đã bị thay bằng quy tắc thật trong ngày 2026-09-02, nên mục *Giả định BA* hôm
nay không giữ giả định nào còn hiệu lực** — không có `GĐ` nào đang chặn một task System Design.
Vì thế không mục nào trong số chúng nằm ở `docs/product/99-unknowns.md`: chúng đã có lời chốt, chứ
không phải đang chờ một câu trả lời.

Hai mục CAO từng có (**GĐ-02**, **GĐ-03**) đã được **thay bằng quy tắc thật** ngày 2026-09-02, chứ
không phải bị hạ mức.

*Hai dòng GĐ-01 và GĐ-05 của bảng trên còn ghi `**Giả định**` · TRUNG BÌNH cho tới 2026-09-03,
trong khi thân hai mục ấy đã ghi `Trạng thái: Superseded` từ 2026-09-02 — một bảng chỉ mục nói
ngược thân mà nó trỏ tới. **Đã sửa 2026-09-03 (BA-13)**; cơ chế sinh ra nó ở `work/findings.md` **F-021**, và
`scripts/check-doc-status.sh` nay chấm đúng phép so ấy ở mọi lượt.*

---

## Template

### ADR-001 — Title

**Decision:**  
What was decided.

**Why:**  
Why this decision was made.

**Rejected alternatives:**  
What was considered and rejected.

**Applies to:**  
Which parts of the system this affects.

---

### ADR-001 — `master_plan/shop-facts.md` là nhà duy nhất của mọi dữ kiện quán

**Decision:**
Từ 2026-08-30, `master_plan/shop-facts.md` sở hữu **toàn bộ** dữ kiện quán: phạm vi bán, 5 kênh,
bảng giá thành phần, giá một suất bán, phụ thu, thành phần suất bán, 5 trạm, hai luồng bán, 12 quy
tắc nghiệp vụ, nhật ký chốt. Nó **tự đứng một mình và không chứa liên kết nào** — là điểm cuối,
mọi tài liệu khác trỏ về nó.

`master_plan/00-scope.md` rút thành **file trỏ**, không sở hữu gì, giữ lại chỉ để ~70 liên kết cũ
không gãy; nó mang bảng ánh xạ số mục cũ → mới. Chép bảng giá về đó là bug.

**Why:**
Chủ quán yêu cầu một file giới thiệu quán đọc được độc lập, không phải mở tài liệu khác (2026-08-30).
Đáp ứng yêu cầu đó bằng cách **chép** số vào `shop-facts.md` đã tạo ra hai bản của cùng một con số —
và hai bản lệch nhau **trong vòng một ngày**: giá suất trứng được chốt và ghi vào `shop-facts.md`
trong khi `00-scope.md` vẫn ghi "⚠ chưa chốt" (`work/findings.md` F-001).

Có hai cách thoát: bỏ tính độc lập, hoặc bỏ bản trùng. Tính độc lập là yêu cầu của chủ quán, nên
bỏ bản trùng — tức đảo chiều quyền sở hữu về đúng file đang giữ số.

**Rejected alternatives:**
- *Giữ hai bản, thêm cảnh báo bảo trì.* Đã thử — cảnh báo viết ngày 2026-08-30, lệch xảy ra cùng
  ngày. Trí nhớ con người không phải cơ chế.
- *Giữ hai bản, viết script so khớp.* Giải quyết triệu chứng chứ không phải nguyên nhân, và vẫn
  phải bảo trì hai bảng.
- *Xoá hẳn `00-scope.md`.* ~70 liên kết trong 14 file sẽ gãy im lặng; session cầm prompt BA cũ mở
  phải file không tồn tại mà không có manh mối đi đâu.
- *Để `00-scope.md` giữ số, hạ cấp bằng một dòng ghi chú.* Vẫn là hai bản — đúng cái vừa hỏng.

**Applies to:**
`CLAUDE.md` §2 · `master_plan/shop-facts.md` · `master_plan/00-scope.md` ·
`master_plan/prompt-fullstack.md` §3.1 · toàn bộ `prompt/BA/` (12 file).

---

### ADR-002 — Trạng thái hệ thống được **đẩy** vào mỗi phiên, không phải chờ phiên tự đọc

**Decision:**
Từ 2026-08-30, `scripts/brief.sh` chạy như hook `SessionStart` trong
`.claude/settings.json` và in trạng thái sống của repo — task In Progress, scope đang khai báo,
task Ready kế tiếp, finding Open, unknown Open, ADR mới nhất, commit gần đây, ngày sửa cuối của
từng file owner ở `CLAUDE.md` §2, và phần chưa commit — vào context **trước** chỉ thị đầu tiên
của phiên. `CLAUDE.md` §7 mô tả vòng đầy đủ: đầu phiên (brief tự đến) → trong phiên (ghi ngay,
kèm ngày, tách suy luận, rà pointer) → cuối phiên (bàn giao).

Hai ràng buộc cứng lên `brief.sh`:
1. **Chỉ trỏ, không chép.** Được in tên file, mã số, ngày, tiêu đề. Không được in một con số giá,
   một câu quy tắc, một danh sách kênh. Chép dữ kiện vào brief là tái phạm F-001.
2. **Không bao giờ chặn.** Mọi nhánh lỗi vẫn `exit 0`. Brief hỏng không được làm mất một phiên.

**Why:**
Dự án lớn dần, còn trí nhớ của một phiên thì không sống qua phiên sau. Phiên mới luôn bắt đầu
lạnh và sẽ hành động theo đúng thứ nó được đưa — nên thứ nó được đưa phải là trạng thái **hôm nay**,
không phải trạng thái của ngày tài liệu được viết.

`CLAUDE.md` §3.1 vốn đã bảo "chỉ nạp thứ task cần" — đúng về chi phí, nhưng không nói được **cái gì
vừa đổi**. Một phiên đọc `shop-facts.md` hôm qua và một phiên đọc hôm nay không có cách nào biết
mình đang cầm bản nào. Đó chính là hình dạng của F-001: hai chỗ nói hai điều, lệch trong vòng một
ngày, và cảnh báo viết cùng ngày không cứu được gì.

Bài học F-001 áp dụng nguyên vẹn ở đây: **cảnh báo dựa vào việc người ta nhớ đọc; hook thì không.**
Nên phần đắt nhất của vòng cập nhật — biết trạng thái hiện tại — được làm thành cơ chế. Phần còn
lại (ghi lúc phát hiện) vẫn là kỷ luật, vì không script nào biết bạn vừa học được gì.

**Rejected alternatives:**
- *Chỉ thêm một mục vào `CLAUDE.md` bảo "đầu phiên nhớ đọc trạng thái".* Đúng cái đã hỏng ở F-001 —
  một luật dựa vào trí nhớ. Không có gì chạy nó.
- *Tạo `work/journal.md` — nhật ký phiên viết tay.* Thêm một file phải bảo trì tay, và nó sẽ trở
  thành bản chép thứ hai của backlog + findings. Vi phạm §3.8 và F-001. Git log đã là nhật ký, chỉ
  cần đọc hộ.
- *Để brief in luôn vài dữ kiện hay dùng (giá, kênh) cho tiện.* Đó là bản chép thứ hai — đúng thứ
  ADR-001 vừa xoá. Brief trỏ, owner giữ.
- *Thêm dòng `Cập nhật lần cuối: YYYY-MM-DD` viết tay ở đầu mỗi file owner.* Người sửa file quên
  sửa dòng đó là chuyện thường, và một dòng ngày sai còn tệ hơn không có ngày. Ngày lấy từ
  `git log -1` không phụ thuộc ai nhớ gì.
- *Chạy brief ở hook `UserPromptSubmit`.* Trạng thái sẽ được bơm lại mỗi lượt, phình context mà
  hầu như không đổi. `SessionStart` (kèm resume/clear/compact) là đúng nhịp nó thay đổi.

**Applies to:**
`CLAUDE.md` §1 · §2 (cây thư mục) · §3.1 · §3.7 · §7 (mới) · §8 · `scripts/brief.sh` ·
`.claude/settings.json` · `README.md`.

---

### ADR-003 — Gate 3 chỉ chặn file git đang theo dõi; file chưa track chỉ được ghi chú

**Decision:**
Từ 2026-08-30, `scripts/check-scope.sh` tách hai loại thay đổi ngoài scope:

- file **git đang theo dõi** → `FAIL`, exit 1, gate đỏ như cũ;
- file **chưa track** (`??`) → một dòng `check-scope: note —` liệt kê tên file, exit 0.

Hành vi với file đã track không đổi một chút nào. `CLAUDE.md` §5 và
`quality/review-gate.md` Gate 3 mô tả đúng luật này.

**Why:**
`git status` nói một file **chưa được track**, không nói nó **có từ bao giờ**. Với một file đã
track, git có bản gốc để so, nên "file này vừa bị đổi trong lúc task chạy" là sự thật kiểm được.
Với file chưa track thì không có gì để so — script chỉ đoán, và nó đoán rằng mọi file chưa track
đều do task đang chạy tạo ra.

Ngày 2026-08-30, T-007 chạy prompt `prompt/maintenance/01-...md`. Ba file prompt trong thư mục đó
đã nằm sẵn trong cây **trước khi task bắt đầu** (brief đầu phiên liệt kê chúng ở mục UNCOMMITTED).
Gate đỏ, và cách duy nhất để xanh là nới `work/scope.txt` cho một thư mục mà task **không** sửa
file nào trong đó — tức khai một scope sai để làm hài lòng cái máy kiểm scope.

Đó là hỏng kiểu nguy hiểm nhất của một gate: **đỏ vì lý do sai**. Người dùng học được rằng gate
đỏ đôi khi vô nghĩa, và cách qua nó là nới scope. Sau vài lần, `work/scope.txt` biến thành thủ tục
và Gate 3 không còn bắt được thứ nó sinh ra để bắt — scope drift thật.

**Rejected alternatives:**
- *Giữ nguyên, ai gặp thì tự nới scope.* Đã thử đúng một lần và nó đẻ ra ngay một dòng scope sai
  sự thật. Luật dựa vào việc người ta chịu khó nới đúng chỗ là luật dựa vào trí nhớ (F-001).
- *Bỏ hẳn `--untracked-files=all`, không in gì.* Rẻ hơn, nhưng khi đó file mới do task tạo ra
  ngoài scope biến mất hoàn toàn khỏi output — kể cả một file `.md` nghi lễ mà `CLAUDE.md` §3.8
  cấm. Ghi chú giữ được cái nhìn thấy mà không phải trả giá bằng gate đỏ sai.
- *Commit các file prompt trước khi chạy chúng.* Chữa đúng ca này, không chữa loại lỗi: output
  tạm, file nháp, thư mục build đều rơi vào cùng bẫy, và không phải file nào cũng đáng commit.
- *Ghi mốc thời gian lúc khai scope rồi chỉ tính file mới hơn mốc đó.* Cần thêm trạng thái phải
  bảo trì (một file mốc, ai xoá, khi nào reset) cho một suy đoán vẫn không chắc. Máy móc nhiều hơn
  giá trị nó mang lại.

**Rủi ro đã chấp nhận:**
Một task tạo **file mới** ngoài scope nay không bị chặn, chỉ bị ghi chú. Ca cụ thể đáng lo là file
`.md` nghi lễ mà `CLAUDE.md` §3.8 cấm tạo. Bù lại: dòng `note:` luôn in ra và nói thẳng *"nếu file
này do chính task vừa tạo: đưa vào scope, hoặc xoá đi"*, và Gate 4 (đọc diff) vẫn phải đi qua.
Nếu có lần thứ hai một file mới lọt ra ngoài scope mà không ai thấy, ghi finding và siết lại — đúng
vòng phản hồi ở `quality/review-gate.md`.

**Applies to:**
`scripts/check-scope.sh` · `CLAUDE.md` §5 · `quality/review-gate.md` Gate 3 · `work/backlog.md`
T-010.

---

### ADR-004 — Nội dung commit do phiên viết, và có cơ chế chặn khi quên

**Decision:**
Từ 2026-08-30, `CLAUDE.md` §6.1 bắt mỗi turn kết thúc bằng một khối `git add` + `git commit` dán
chạy được ngay, và `scripts/check-commit-block.sh` thi hành luật đó: gọi từ `gate.sh --hook` sau
khi gate đã xanh, exit 2 (chặn kết thúc lượt) khi cây còn thay đổi git theo dõi mà lượt đó không
đưa ra khối commit nào. Ba giới hạn đi kèm là một phần của quyết định:

- **Chỉ nhắc, không tự commit.** Hook không chạy `git add`, không chạy `git commit`.
- **Chỉ file tracked kích hoạt.** File chưa track không, `work/scope.txt` không.
- **Một lần cho mỗi trạng thái cây.** Dấu vết ở `.git/lean-ai-commit-block`.

**Why:**
T-017 viết luật §6.1 và không có gì thi hành nó — đúng loại hỏng `work/findings.md` F-001 nói tới.
Bằng chứng có sẵn trong git log của chính repo này ngay hôm đó: `202e8c4 ádg`, `2692178 sdgf`,
`25f0f88 sdfg` — ba commit không có nội dung, vì việc soạn nội dung rơi vào lúc phiên đã kết thúc
và người còn lại không còn biết task nào, file nào, bằng chứng nào.

Chủ repo yêu cầu thêm hook ngày 2026-08-30, dù `CLAUDE.md` §3.8 nói chỉ dựng cơ chế sau lần sai
thứ hai. Ở đây lần sai không phải một lần: nó là ba commit liên tiếp, và cái mất đi — lý do của
một thay đổi — không lấy lại được sau khi phiên kết thúc.

Ba giới hạn trên đều để tránh **đỏ vì lý do sai** (bài học ADR-003):
- Tự commit sẽ lấy mất quyền quyết định cuối của người dùng (`CLAUDE.md` §6).
- File chưa track không nói được nó có từ bao giờ, đúng lý lẽ ADR-003.
- Không có luật "một lần cho mỗi trạng thái", một cây đang dở sẽ nhắc lại ở **mọi** lượt sau, kể
  cả lượt chỉ trả lời một câu hỏi. Nhắc thừa vài lần là cách nhanh nhất dạy người ta bỏ qua hook.

**Rejected alternatives:**
- *Thêm hook Stop thứ hai trong `.claude/settings.json`.* Thứ tự giữa hai hook không đảm bảo, mà
  thứ tự ở đây có nghĩa: gate đỏ thì đừng đòi commit message cho một thay đổi còn hỏng. Gắn vào
  cuối `gate.sh` là chỗ duy nhất nói được "sau khi xanh".
- *Hook tự tạo commit.* Nhanh hơn cho người dùng, nhưng §6 nói commit là quyết định của người
  dùng, và một commit tự động sinh ra từ máy sẽ có đúng chất lượng của `ádg`.
- *Chặn theo mọi thay đổi kể cả file chưa track.* Mọi file nháp, output tạm, prompt chưa commit
  sẽ đòi một khối commit — lặp lại đúng cái bẫy ADR-003 đã gỡ.
- *Không có dấu vết trạng thái, nhắc mỗi lượt.* Ít máy móc hơn một chút, đổi lại là nhắc lại vô
  ích ở mọi lượt sau khi người dùng chưa commit ngay. Dấu vết đặt trong `.git/` nên không phải
  bảo trì gì: không cần `.gitignore`, không bao giờ bị commit, mất theo bản clone.

**Rủi ro đã chấp nhận:**
Vì chỉ nhắc một lần cho mỗi trạng thái, một phiên cố tình bỏ qua lời nhắc sẽ không bị nhắc lại cho
tới khi cây đổi tiếp. Đổi lại là hook không bao giờ trở thành tiếng ồn. Nếu có lần thứ hai một
thay đổi đi vào git mà không có nội dung commit, ghi finding và siết lại.

**Applies to:**
`scripts/check-commit-block.sh` (mới) · `scripts/check-commit-block.test.sh` (mới) ·
`scripts/gate.sh` · `scripts/verify.sh` · `CLAUDE.md` §2 (cây thư mục) · §5 · §6.1 · §7.3 · §8 ·
`quality/review-gate.md` Gate 7 · `README.md` · `work/backlog.md` T-017, T-018.

**Sửa đổi 2026-12-08 (T-410):** chủ repo: *"tôi cho bạn quyền commit"*. Từ đây **Claude** tự chạy
khối §6.1 của task mình khi gate xanh và báo hash; luật *"Chỉ nhắc, không tự commit"* vẫn đúng với
**hook** (hook không commit) và với **Codex**. Gỡ `Bash(git commit:*)` · `Bash(git -C * commit*)`
khỏi `.claude/settings.json`; `.codex/rules/no-delete-commit.rules` giữ nguyên. Gate 8, Gate 9 vẫn
chặn ở git, không `--no-verify`. Phạm vi "tự commit sau mỗi task" là cách đọc của Claude từ câu
trên, chủ repo có thể thu hẹp.

---

### ADR-005 — Tài liệu cũng bị máy chấm: mọi pointer phải mở được, và lượt chỉ-đổi-tài-liệu không còn là lượt trống

**Decision:**
Từ 2026-08-30, `scripts/check-links.sh` (Gate 1b) chạy trong `gate.sh` ở **mọi** lượt, kể cả lượt
chỉ đổi tài liệu — chỗ mà `verify.sh` cố ý bỏ qua. Nó đọc mọi file `.md` thuộc nhóm **tài liệu chỉ
đường** và bắt đỏ khi một đường dẫn nêu trong đó không mở được. Bốn ranh giới là một phần của
quyết định:

- **Chấm tài liệu chỉ đường, không chấm sổ ghi chép.** Chấm: `CLAUDE.md` · `README.md` · `docs/` ·
  `quality/` · `master_plan/` · `prompt/BA/` · `.claude/`. Không chấm: `work/` và
  `prompt/maintenance/` — ở đó một đường đã chết được **trích dẫn làm bằng chứng** (F-007 kể đích
  danh bảy đường không tồn tại), nên chấm chúng là đánh thuế lên đúng việc ta muốn người ta làm.
- **Chỉ file git đang theo dõi mới làm đỏ.** File `.md` chưa track chỉ được in một dòng `note:` —
  cùng lý lẽ ADR-003.
- **Nội dung trong khối ``` không phải pointer.** Ở đó là ví dụ (`order/pricing.go`, `docs/x.md`).
- **Ngoại lệ có hạn.** `scripts/check-links.ignore` giữ những đường cố ý không tồn tại, mỗi dòng
  kèm chủ (số task, số ADR, hoặc "ví dụ"). Dòng nào **không còn khớp lỗi nào** thì gate đỏ: ignore
  hết hạn phải bị gỡ, để danh sách này không trở thành chỗ chôn nợ vô hình.

**Why:**
Repo này sản xuất **tài liệu**, không sản xuất code — và cho tới hôm nay, cổng máy chấm duy nhất
(`verify.sh`) in đúng một dòng cho mọi thay đổi tài liệu: *"verify: skipped — only documentation
changed."* Nghĩa là loại thay đổi chiếm gần như toàn bộ lịch sử repo không có gì chấm ngoài mắt
người. Bảy trong chín finding đang có (`work/findings.md` F-001, F-005, F-006, F-007, F-009…) đều
là lỗi **tài liệu**.

Ngưỡng §3.8 (hai lần) đã vượt cho đúng họ lỗi này: F-005 và F-006 rà **dữ kiện** đã đổi; F-007 là
lần thứ ba, và là loại khác — **pointer chết**. `master_plan/prompt-fullstack.md` khẳng định "nhà
thật của schema là `design/data_base/01`" trong khi `design/` chưa bao giờ tồn tại. Nặng hơn link
hỏng thường, vì file đó được dán vào prompt của agent **ngoài** repo: người đọc không có repo để
`ls`, nên hoặc dừng vì thiếu đầu vào, hoặc tự bịa nội dung bảy file rồi coi là đã có nguồn.

Bằng chứng script này chạy đúng: lần chạy đầu tiên, chưa có dòng ignore nào, nó dựng lại **đúng
bảy đường** F-007 tìm ra bằng tay — cộng hai đường cố ý không tồn tại, không hơn.

**Rejected alternatives:**
- *Chấm cả `work/`.* Cần khoảng mười dòng ignore vĩnh viễn ngay hôm nay, và mỗi finding viết ra sau
  này lại xin thêm một dòng. Cổng nào phạt người ghi lại lỗi thì sẽ được đổi lấy việc không ghi nữa.
- *Sửa bảy đường của `prompt-fullstack.md` cho gate xanh tự nhiên.* F-007 nói rõ: sửa được thì phải
  biết trước file đó **còn thuộc dự án nào và xuất cho ai** — ba khả năng (repo khác · tài liệu sẽ
  sinh ở pha sau · tàn dư) dẫn tới ba cách sửa khác nhau. Chọn bừa một cách là đoán hộ chủ repo,
  đúng thứ `CLAUDE.md` §3.5 cấm. Nợ đó nằm ở `check-links.ignore` mang tên T-019, và ngày T-019
  xong thì bảy dòng ignore hết hạn sẽ tự bắt đỏ cho tới khi bị gỡ.
- *Chạy như một `scripts/*.test.sh` bên trong `verify.sh`.* Rẻ hơn một dòng trong `gate.sh`, nhưng
  `verify.sh` bị bỏ qua đúng ở lượt chỉ đổi tài liệu — tức cổng sẽ ngủ đúng lúc cần nó nhất.
- *Kiểm cả URL ngoài (http).* Cần mạng, chậm, và đỏ vì một trang ngoài chết là đỏ vì lý do không ai
  sửa được trong repo (ADR-003).

**Rủi ro đã chấp nhận:**
Cổng chỉ biết đường dẫn **có mở được không**, không biết nó có trỏ đúng chỗ không: một link đổi từ
file đúng sang file sai mà cả hai đều tồn tại thì cổng vẫn xanh. Đó vẫn là việc của Gate 4 (đọc
diff) và §7.2 (đổi một dữ kiện thì `grep -rn` những gì trỏ vào nó).

**Applies to:**
`scripts/check-links.sh` (mới) · `scripts/check-links.ignore` (mới) · `scripts/check-links.test.sh`
(mới) · `scripts/gate.sh` · `CLAUDE.md` §2 (cây thư mục) · §5 · `quality/review-gate.md` Gate 1b ·
`README.md` · `work/findings.md` F-005, F-006, F-007 · `work/backlog.md` T-019.

---

### ADR-006 — Scope được chấm ở hai chỗ mới: brief kêu khi quên dọn, Gate 7 đọc nội dung khối commit

**Decision:**
Từ **2026-08-31** (T-016), hai cơ chế được dựng, cộng một chế độ phụ để chúng không sinh ra bản
sao thứ hai của ngữ nghĩa pattern:

- **`scripts/brief.sh` — cảnh báo "scope chưa dọn".** Khi `work/scope.txt` còn pattern **mà**
  `work/backlog.md` không có task nào ở *In Progress*, brief in một khối cảnh báo nêu đích danh
  `work/scope.txt` và **số pattern còn lại**. Có task *In Progress* thì brief giữ nguyên dòng cũ
  (*"a task is open…"*) — hai trạng thái phân biệt được, nên cảnh báo không thành tiếng ồn.
  Brief vẫn **không bao giờ đổi mã thoát** (CLAUDE.md §7.1).
- **`scripts/check-commit-block.sh` — Gate 7b, "trong khối commit có gì".** Gate 7 vốn chỉ hỏi
  *turn này có giao khối commit không*; nay nó đọc luôn các dòng `git add …` của khối (cộng index
  thật nếu có ai đã `git add` trong phiên) và nêu tên ba thứ: file **ngoài scope**, dạng
  `git add -A` / `git add .` mà §6.1 cấm, và `work/scope.txt` nằm trong khối.
- **`scripts/check-scope.sh --match <path>…`** — chế độ phụ: in ra những path nằm ngoài scope, rồi
  exit 0. Không đọc `git status`, không kết luận gì về trạng thái track. Có nó để Gate 7b hỏi được
  câu "file này có thuộc scope không" mà **không chép lại** cách so khớp pattern. Cách đọc pattern
  của Gate 3 không đổi một dòng.

**Why:**
Cùng một họ lỗi đã trả giá **bốn** lần (`work/findings.md` F-009, F-010) — ngưỡng §3.8 vượt gấp
đôi. Nhưng hai triệu chứng cần hai chỗ chấm khác nhau, vì chúng nổ ở hai thời điểm khác nhau:
scope quên dọn làm hại **phiên sau**, còn khối commit nhặt nhầm làm hại **ngay lúc dán**.

Chọn `brief.sh` cho triệu chứng thứ nhất vì ba lý do, theo thứ tự quan trọng:

1. **Nó là chỗ duy nhất trong ba ứng viên mà đầu ra chắc chắn tới được người đọc.** `brief.sh` là
   hook `SessionStart`, stdout của nó vào thẳng context trước câu lệnh đầu tiên (ADR-002). Đầu ra
   của `check-scope.sh`/`gate.sh` ở nhánh xanh chỉ đi ra stdout của một hook `Stop` exit 0 — nơi
   không quay lại phiên. Một cảnh báo không ai đọc là ceremony, đúng thứ §3.8 cấm.
2. **Đó là chỗ lời nói dối đang được in ra.** Dòng *"→ a task is open"* hôm nay khẳng định sai cho
   mọi phiên mới; sửa nó là xoá lỗi, không phải thêm cổng.
3. **Cả hai đầu vào đã nằm sẵn trong tay nó** — nó vốn đọc `## In Progress` và `work/scope.txt` để
   in hai mục ngay cạnh nhau. Không parse thêm, không file mới.

**Cảnh báo chứ không chặn, và chỗ đi chệch F-009 — nói thẳng ra:**
F-009 yêu cầu phần kiểm mới *"cảnh báo, không chặn"*. Ở `brief.sh` điều đó là miễn phí và được
giữ nguyên. Ở Gate 7b thì **không**: một hook `Stop` exit 0 không có kênh nào về tới phiên, nên
"cảnh báo" ở đó có nghĩa là in vào hư không. Gate 7b vì thế dùng **exit 2 — đúng mã thoát Gate 7
đã dùng sẵn** khi khối commit còn thiếu. Ba ranh giới giữ nó khỏi thành ADR-003 lần hai:

- Nó **không chấm thay đổi**. Gate 1, 1b, 3 đã xanh trước khi nó chạy; thứ bị trả lại là **đoạn
  văn bản bàn giao**, sửa trong một turn, không đụng một file nào.
- Nó nêu **đích danh** file hoặc dạng lệnh sai. Đỏ vì lý do người dùng thấy là đúng thì không dạy
  ai bỏ qua gate — đó mới là điều ADR-003 sợ.
- Nó nhắc **nhiều nhất một lần cho mỗi trạng thái cây** (luật 3 của Gate 7), nên không khoá được
  phiên. Ca A6 trong `check-commit-block.test.sh` giữ tính chất này.

**ADR-003 không bị lật.** Gate 3 vẫn không đỏ vì file chưa track — không một dòng nào của nó đổi.
Gate 7b chấm **danh sách file người ta vừa cố ý chọn**, không chấm cây làm việc: trạng thái track
không tham gia vào kết luận, nên một file chưa track nằm trong scope thì vẫn im (ca A8).

**Rejected alternatives:**
- *Đặt cảnh báo "scope chưa dọn" vào `check-scope.sh` hoặc `gate.sh`.* Bắt sớm hơn một phiên —
  đúng ngay cuối turn làm hỏng — nhưng chỉ nhìn thấy được khi ai đó chạy `./scripts/gate.sh` bằng
  tay. Muốn nó tới được phiên thì phải exit khác 0, tức là chặn, thứ Constraints cấm.
- *Chép lại cách so khớp pattern vào `check-commit-block.sh`.* Rẻ hơn `--match` chừng hai chục
  dòng, và hai bản sẽ trôi khỏi nhau đúng như hai bảng giá của F-001.
- *Chặn ngay ở `git add` bằng git hook.* Không đi theo bản clone, và §3.8 gọi chỗ chạy thứ ba là
  ceremony khi `SessionStart` và `Stop` đã có.
- *Bắt Gate 7b đọc index thay vì khối commit.* Phiên không chạy `git commit`; `git add` xảy ra ở
  terminal của người dùng **sau** khi hook đã chạy xong, nên index gần như luôn rỗng lúc đó. Khối
  commit là hình dạng duy nhất của "tập file vừa được cố ý chọn" mà hook nhìn thấy được. Index vẫn
  được chấm khi nó không rỗng — thêm nó không tốn gì (ca A7).

**Rủi ro đã chấp nhận:**
- Gate 7b đọc `git add` bằng **văn bản trong transcript**, nên một khối viết theo kiểu lạ (biến
  shell, `xargs`, xuống dòng giữa danh sách file) sẽ lọt. Nó bắt được đúng dạng §6.1 mô tả — và
  đó cũng là dạng cả bốn lần hỏng đã dùng.
- Cảnh báo "scope chưa dọn" chỉ đọc được *In Progress* của `work/backlog.md`. Task quên chuyển
  sang *In Progress* sẽ bị kêu oan; giá phải trả là một dòng, và lời kêu nói thẳng lối ra
  (*"mở lại nó ở In Progress, đừng xoá scope"*).

**Applies to:**
`scripts/brief.sh` · `scripts/brief.test.sh` (mới) · `scripts/check-scope.sh` (chế độ `--match`) ·
`scripts/check-commit-block.sh` · `scripts/check-commit-block.test.sh` · `CLAUDE.md` §5 · §7.1 ·
`work/findings.md` F-009, F-010 · `work/backlog.md` T-016 · ADR-002 · ADR-003.

---

### ADR-007 — Mục *Unknowns* có hình dạng máy đọc được, và brief đọc cấu trúc đó thay vì hình dạng dòng

**Decision:**
Từ **2026-08-31** (T-021), `docs/product/99-unknowns.md` có một hợp đồng, và
`scripts/brief.sh` đọc đúng hợp đồng đó:

- **Vùng đang mở** = phần đầu mục (trước tiêu đề `###` đầu tiên) **cộng** mọi khối nằm dưới một
  tiêu đề `### Đang mở`. Mọi thứ dưới một tiêu đề `###` khác không được đọc.
- **Trong vùng đang mở, một gạch đầu dòng là một unknown đang mở.** Định danh `U-XXX` được tìm ở
  **bất cứ đâu** trong gạch đầu dòng ấy, nên in đậm ở đâu cũng được.
- **Văn xuôi trong vùng đang mở không sinh ra unknown**, và các dòng vắt của một gạch đầu dòng
  được **nối lại** thành một mục trước khi cắt ngắn để in.
- Hợp đồng được viết ở chính `docs/product/99-unknowns.md`, dưới tiêu đề `### Cách viết một câu ở đây` — tức
  là nằm trong vùng brief **không** đọc, nên ví dụ trong đó viết `U-` thoải mái.

**Why:**
`work/findings.md` **F-008**: bản cũ `grep -E '^\s*[-*]?\s*U-[0-9]'` chấm **hình dạng dòng**, nên
ngày 2026-08-30 nó hỏng cả hai chiều cùng lúc — giấu U-005 (một dấu `*` chen vào trước định danh)
và in U-004 đã đóng (một dòng văn xuôi tình cờ bắt đầu bằng `U-004`).

Đây là hỏng ở **đúng cơ chế ADR-002 dựa vào**: brief đẩy trạng thái vào mỗi phiên và cố ý `exit 0`
ở mọi đường lỗi, nên khi nó đọc sai thì **không có gì kêu lên** — phiên sau chỉ đơn giản tin bản
sai, và một câu hỏi nghiệp vụ bị giấu là một chỗ CLAUDE.md §3.5 bị vô hiệu.

T-020 đã vá **phía dữ liệu** (viết lại U-005, vắt lại câu văn) và để lại một luật *"viết `U-XXX`
sao cho `grep` bắt được"*. Luật đó dựa vào trí nhớ — đúng loại hỏng F-001 nói tới, và hình dạng
thứ ba sẽ lại trượt. Nới regex cho khớp thêm vài hình dạng cũng chỉ là bản nới của cùng luật đó.
Chỗ chữa tận gốc là **cho tài liệu một hình dạng, rồi chấm hình dạng ấy** — đúng cách mục
OPEN FINDINGS đã làm với `^### F-` + `**Status:**`, và mục đó chưa hỏng lần nào.

**Vì sao không bắt chước findings từng chữ:**
Mỗi finding là một mục `###` có `**Status:**` riêng, hợp lý vì một finding dài vài chục dòng. Một
unknown là **một gạch đầu dòng**; cho mỗi câu một tiêu đề `###` cộng một dòng `**Status:**` sẽ
biến một danh sách năm dòng thành năm mục, và phần *đã có lời giải* — nay là một bảng bảy dòng
gạch ngang — thành bảy mục nữa. Đó là ceremony §3.8 cấm. Lấy **nguyên tắc** của findings (cấu trúc
quyết định, trang trí không tham gia) mà không lấy **hình dạng** của nó.

**Rejected alternatives:**
- *Nới regex cho khớp cả `- **U-005`.* Rẻ nhất, và là thứ Goal của T-021 cấm thẳng: nó chỉ đóng
  hình dạng đã gặp, không đóng hình dạng thứ ba. Nó cũng không chữa được chiều thứ hai —
  một dòng văn xuôi bắt đầu bằng `U-004` vẫn khớp mọi regex đủ rộng để bắt được chiều thứ nhất.
- *Cho mỗi `U-XXX` một tiêu đề `###` + `**Status:**` như findings.* Đúng chữ của prompt T-021,
  nhưng xem đoạn trên — giá là biến một danh sách thành mười hai mục.
- *Tách unknown ra một file riêng, máy đọc được (YAML/JSON).* Bản sao thứ hai của cùng một tập
  dữ kiện, đúng thứ F-001 và ADR-001 cấm; và câu hỏi nghiệp vụ phải nằm cạnh tài liệu nghiệp vụ
  thì người mới đọc mới thấy.
- *Cho brief kêu lên khi mục Unknowns sai hình dạng.* Trái CLAUDE.md §7.1 — brief không bao giờ
  chặn — và §3.8: chưa trả giá hai lần cho **hình dạng sai**, mới trả giá cho **cách đọc sai**.

**Rủi ro đã chấp nhận:**
- **Một tiêu đề `###` mới chen vào giữa mục sẽ giấu các gạch đầu dòng dưới nó.** Đây là mặt trái
  trực tiếp của việc lấy tiêu đề làm ranh giới. Giá đã hạ xuống một mức: hợp đồng viết ngay trong
  `docs/product/99-unknowns.md` nên người sửa nhìn thấy, và `scripts/brief.test.sh` giữ ca U3b.
- **Brief vẫn im khi đọc ra rỗng.** `(none)` có thể nghĩa là "không còn câu nào" hoặc "hình dạng
  hỏng". Giữ nguyên vì §7.1 cấm brief chặn; ca U5 và U7 khoá hành vi `(none)` + `exit 0`.
- **Tiêu đề dài bị cắt ở 96 ký tự.** Brief là con trỏ, không phải bản sao (§7.1) — muốn đọc đủ
  thì mở `docs/product/99-unknowns.md`.

**Applies to:**
`scripts/brief.sh` · `scripts/brief.test.sh` · `docs/product/99-unknowns.md` · `CLAUDE.md` §4 ·
`work/findings.md` F-008 · `work/backlog.md` T-021 · ADR-002.

---

### ADR-008 — Lịch sử git đã chia sẻ thì sửa **tiến**, không viết lại; bản đồ hash sống trong `work/findings.md`

**Decision:**
Từ **2026-08-31**, một commit đã có mặt trên `origin` không được sửa lại — không `rebase`, không
`--amend`, không `filter-branch`, không `push --force` — kể cả khi subject của nó nói sai về chính
nó. Cách sửa là **sửa tiến**:

1. Ghi **bản đồ `hash → nội dung thật`** vào `work/findings.md`, trong finding sở hữu sự cố đó,
   dưới dạng bảng nêu đích danh hash, subject ghi trong log, nội dung thật, và *revert cái này thì
   mất gì*.
2. Commit tiếp theo dọn hậu quả **nêu đích danh hash sai** trong phần thân của nó.
3. Không xoá, không sửa dòng log nào.

Ngoại lệ duy nhất: chủ repo ra lệnh viết lại, rõ ràng, cho đúng commit đó. Phiên không tự quyết.

Với commit **chưa** push, luật này không áp dụng — `--amend` là cách đúng và rẻ hơn nhiều.

**Why:**
Hai sự cố buộc phải trả lời cùng một câu hỏi trong cùng một ngày:

- `0b3a337` (`work/findings.md` **F-009**) mang subject *"T-020: đơn mang đi được trả trước…"*
  nhưng nội dung là 1096 dòng của ba file `docs/` chưa track; T-020 thật là `1b1d5f5`. Hai commit
  trùng subject từng chữ.
- `0704139` (`work/findings.md` **F-011**) mang subject `dsfg` và gộp ba task T-016, T-021, T-009.

Cả hai đã nằm trên `origin/merge_first_time` khi được phát hiện. Viết lại chúng nghĩa là force-push
một nhánh người khác có thể đã fetch: người đó sẽ có hai lịch sử không hoà được, và thứ mất đi
(một `git pull` hỏng ở máy khác) đắt hơn hẳn thứ được (một dòng log đẹp hơn).

Điểm thứ hai, và là điểm quyết định: **thứ hỏng ở đây không phải log, mà là tri thức**. Người đọc
`0b3a337` cần biết nó thật ra chứa gì — đổi subject cũng không nói được điều đó, chỉ có bảng ở
finding mới nói được. Sửa lịch sử là giải pháp đắt hơn mà giải quyết ít hơn.

Chọn `work/findings.md` làm nhà của bản đồ vì ba lý do: nó đã là chủ của *"vấn đề lặp lại, bài học"*
(CLAUDE.md §2); nó không bị Gate 1b chấm link nên chép được cả đường đã chết làm bằng chứng (§5);
và `scripts/brief.sh` in Open findings cho mọi phiên mới (ADR-002), nên bản đồ tự đi tới người cần.

**Rejected alternatives:**
- *`git rebase -i` đổi subject rồi force-push.* Làm log sạch nhất, và là thứ bị loại thẳng: nhánh
  đã ở trên `origin`. Còn một điểm nữa — sau khi rebase, mọi hash dẫn trong `work/findings.md`,
  `work/backlog.md`, `docs/decisions.md` đều chết cùng lúc, nên "sửa lịch sử" kéo theo một lượt rà
  toàn repo. Chi phí thật lớn hơn nhiều so với vẻ ngoài.
- *`git revert 0b3a337` cho một dòng "Revert…" trong log.* Đúng ngữ nghĩa git và không viết lại
  lịch sử, nhưng ở đây nó gỡ luôn hai file mà chủ repo đã quyết **giữ** (F-009). Revert là công cụ
  gỡ **thay đổi**, còn thứ hỏng ở đây là **nhãn**.
- *`git notes` gắn ghi chú vào từng commit sai.* Đúng chỗ nhất về mặt kỹ thuật, và bị loại vì
  `git notes` không đi theo `git clone` hay `git push` mặc định. Một bản đồ mà bản clone sau không
  thấy thì đúng bằng không có — cùng lý lẽ với `git` hook ở F-011.
- *Không ghi gì, coi như log tự nói.* Đây chính là trạng thái đã tạo ra F-009: phiên sau đọc
  RECENT COMMITS thấy hai dòng "T-020" và tin cả hai.

**Rủi ro đã chấp nhận:**
- **Log vẫn hiển thị subject sai, vĩnh viễn.** `brief.sh` in RECENT COMMITS nên phiên nào cũng
  nhìn thấy nó trước khi nhìn thấy bản đồ. Bù lại: bản đồ nằm trong finding, và finding cũng được
  brief in ra; F-009 và F-011 đều nêu đích danh hash ngay dòng tiêu đề.
- **Bản đồ dựa vào việc người ta viết nó.** Không có cổng nào ép. Đây là giới hạn thật, và nó là
  lý do `work/findings.md` **F-011** mở **T-025** cho một `commit-msg` hook chặn ngay từ đầu vào —
  rẻ hơn nhiều so với việc dọn sau.

**Applies to:**
`work/findings.md` F-009, F-011 · `work/backlog.md` T-023, T-025 · `CLAUDE.md` §6, §6.1 ·
ADR-002 (brief in RECENT COMMITS) · ADR-004 (nội dung commit do phiên viết).

---

### ADR-009 — Nhu cầu sản xuất là một **trục riêng**, không phải một trạng thái của đơn

**Decision:**
Từ **2026-08-31**, sản phẩm mô tả *thứ bếp phải làm* bằng một trục riêng, đặt cạnh trục đơn hàng
chứ không nằm trong nó. Trục ấy có bốn khái niệm, và chúng không thay thế được cho nhau:

| Khái niệm | Đơn vị | Câu nó trả lời |
|---|---|---|
| **Nhu cầu** | một thành phần + nhân + lượng nhân | quán còn phải làm tổng cộng bao nhiêu |
| **Mẻ** | một lần bếp làm | lần này làm mấy cái, bằng thiết bị nào |
| **Đã làm xong** | một thành phần | bếp đã làm ra bao nhiêu |
| **Đã phục vụ** | một thành phần, gắn một bàn | khách đã nhận bao nhiêu |

Nhu cầu **cộng ngang qua nhiều bàn và nhiều đơn**: sáu bàn mỗi bàn một combo là *một* dòng nhu cầu
sáu quả trứng, không phải sáu dòng. Mẻ trả kết quả **về lại đúng bàn đã gọi**. Và *đã làm xong* ≠
*đã phục vụ* — nhưng con số "đã làm xong" hiện là **suy luận chưa xác nhận**, giữ ở
`master_plan/shop-facts.md` §7.2 (S-4), không được ghi như lời chủ quán.

*Cập nhật 2026-09-01 (T-036): **S-4 đã có lời giải và câu trên hết là suy luận.** Chủ quán xác
nhận bánh gấp xong **có nằm chờ**, nên "đã làm xong" là một con số thật, và **người đứng quầy bấm**
nó (`master_plan/shop-facts.md` §5.4, §7.1; §7.2 rỗng trở lại — **tới 2026-09-01, khi T-039 mở
**S-5** ở đúng chỗ ấy**). Từ nay được ghi như lời chủ quán,
kèm ngày. Chỗ **chưa** chốt đã dời sang một câu hẹp hơn — bấm theo từng cái hay cả mẻ,
`docs/product/99-unknowns.md` **U-017** — và chính nó là thứ phải nêu đích danh khi viết §3.4.*
*Cập nhật 2026-09-01 (T-037): **U-017 cũng đã đóng — bấm theo MẺ** (`shop-facts.md` §5.4). §3.4
nay không còn câu nào phải nêu là chưa chốt.*

Chỗ ở của từng phần: dữ kiện quán ở `master_plan/shop-facts.md` §5.4 (ADR-001 không đổi); hành vi
sản phẩm ở `docs/product/0-ba/ban-hang/03-lat-cat.md` §3.4, do **BA-12** viết; câu hỏi chưa ai trả lời ở *Unknowns*
U-008–U-011.

ADR này **không** quyết định màn hình, route, bảng dữ liệu hay tên trạng thái kỹ thuật. Đề xuất
`work/proposals/admin.admiadmin/admin1.md` có đủ cả bốn thứ đó; không thứ nào được nhận.

**Why:**
Chủ quán nói ngày **2026-08-31**: hai nồi tráng bánh, mỗi nồi ba quả trứng, nên sáu khách vào cùng
lúc thì làm **sáu quả một mẻ**; làm lần lượt từng suất là *mất thời gian và mất nhiệt*. Kèm theo
đó là danh sách những thứ người đứng quầy phải nhìn thấy cùng lúc — đếm được sáu tính tới
2026-08-31, và sáu là phép đếm của người viết, không phải ranh giới chủ quán chốt
(`master_plan/shop-facts.md` §5.4).

Điểm quyết định nằm ở một chỗ: **con số chủ quán cần không tồn tại trong mô hình lấy đơn làm gốc.**
"Tổng còn phải làm 14 cái bánh" không phải thuộc tính của đơn nào cả — nó là tổng cắt ngang mọi đơn
đang mở. Gắn trạng thái *đang làm / xong* vào từng dòng đơn thì diễn được *"dòng này xong"*, nhưng
con số quán thật sự dùng để chạy bếp thì không có chỗ nào ghi.

Điểm thứ hai: quán **đang** làm theo mẻ, bằng tay, hôm nay. Một thiết kế bắt bếp nhận việc theo
từng suất không phải là thiếu tính năng — nó bắt quán chạy chậm hơn hiện tại. Đây là lý do trục
này được ghi là **dữ kiện quán**, không phải một đề xuất cải tiến.

**Rejected alternatives:**
- *Thêm trạng thái "đang làm / đã xong" vào từng dòng đơn, rồi cộng lại khi cần vẽ màn hình.*
  Rẻ nhất, và hỏng đúng chỗ vừa nói. Cộng lại được, nhưng con số cộng ra **không có chỗ nào ghi
  ai đang làm nó** — mẻ trứng sáu quả không thuộc dòng đơn nào, nên nó không tồn tại trong mô
  hình. Chỉ diễn được kết quả, không diễn được việc.
- *Nhận nguyên khối cấu trúc `admin/live/`, `admin/production/`, cây trạng thái và mô hình dữ
  liệu của đề xuất.* Đó là tầng thiết kế. Repo này chưa chốt xong lát cắt nghiệp vụ (§3.2–§3.3,
  §4–§8 của `docs/product/0-ba/ban-hang/` còn trống). Nhận cấu trúc trước là để tầng dưới quyết thay tầng
  trên — đúng thứ chính đề xuất ấy cảnh báo ở mục 27 của nó.
- *Đợi BA-03…BA-09 xong rồi mới ghi.* Loại vì lời chủ quán không đợi được: nói ngày 2026-08-31,
  không ghi ngay là mất (`CLAUDE.md` §7.2). Trục ghi hôm nay, hành vi viết sau, hai việc khác nhau.
- *Ghi luôn "đã làm xong ≠ đã phục vụ" như lời chủ quán.* Chủ quán **không** nói câu đó; người tư
  vấn suy ra. Trộn nó vào §7.1 là đúng lỗi `work/findings.md` **F-004**, nên nó xuống §7.2 làm
  S-4 kèm câu kiểm chứng.
- *Mở một owner mới cho dữ kiện sản xuất.* Trái ADR-001 và `CLAUDE.md` §3.8: đây là dữ kiện quán,
  nhà của nó đã có.

**Rủi ro đã chấp nhận:**
- **Bốn câu hỏi mở cùng một lúc (U-008–U-011) cộng một chỗ suy ra (S-4).** BA-12 không tick hết
  được cho tới khi chủ quán trả lời. Chấp nhận: bốn câu hỏi có tên rẻ hơn bốn chỗ tự suy
  (`CLAUDE.md` §3.5), và cả năm đều hỏi được trong một lần gặp.
  *Cập nhật 2026-09-01 (T-036): cả năm đã đóng — U-008–U-011 ngày 2026-08-31, S-4 ngày 2026-09-01.
  Rủi ro này đã tiêu, và nó đúng như dự đoán: cả năm được hỏi trong hai lần gặp, không phải năm.
  Đổi lại, lời giải S-4 đẻ ra **U-017** (bấm theo từng cái hay cả mẻ) — BA-12 vẫn không tick hết
  được, chỉ khác là nay treo ở một câu chứ không phải năm.*
  *Cập nhật 2026-09-01 (T-037): **U-017 đóng nốt trong ngày — theo MẺ.** BA-12 hết bị chặn.*
- **Trục này làm nặng thêm mọi lát cắt viết sau nó.** BA-07 (vòng đời) và BA-09 (MVP) đều phải trả
  lời thêm một câu. Chấp nhận vì đây là thứ quán đang làm bằng tay mỗi sáng, không phải tính năng
  thêm vào.
- **Ghi trục trước khi biết ai bấm nút nào.** U-009 chưa có lời giải, nên §3.4 sẽ mô tả được *cái
  gì phải đếm được* mà chưa mô tả được *ai đếm*. Chấp nhận: thứ tự ngược lại đòi tự đặt luật.

**Applies to:**
`master_plan/shop-facts.md` §5.4, §7.1, §7.2 (S-4) · `docs/product/` §3.4 và *Unknowns*
U-008–U-011 · `work/backlog.md` BA-12, T-026 · `prompt/BA/12-production-control-L2.md` ·
`work/proposals/admin.admiadmin/admin1.md` · ADR-001 (nhà của dữ kiện quán, không đổi).

---

### ADR-010 — Gate 8 là hook của **git**, cài bằng `core.hooksPath`, và chỉ chặn cái rỗng nghĩa

**Decision:**
Từ **2026-08-31** (T-025), repo có một cổng thứ tám: `scripts/hooks/commit-msg`, hook của **git**
chứ không phải của Claude Code. Nó từ chối một commit khi subject không nói gì về chính nó, và bốn
giới hạn dưới đây là một phần của quyết định, không phải chi tiết cài đặt:

- **Hook nằm trong repo, bật bằng `core.hooksPath`.** `./scripts/install-hooks.sh` đặt
  `core.hooksPath = scripts/hooks` cho bản clone hiện tại. Không dùng `.git/hooks/`.
- **Luật hẹp, một câu:** bỏ tiền tố `T-XXX: ` nếu có (CLAUDE.md §6 cho phép L0 không mang mã task),
  phần mô tả còn lại phải có **≥ 2 từ và ≥ 8 ký tự**. `Fix typo` qua, `adg` chết.
  *(Sửa đổi 2026-09-28, **ADR-062**: thêm một luật thứ hai — subject không được trùng từng chữ
  một commit đã có trong lịch sử. Mọi giới hạn khác của ADR này giữ nguyên.)*
- **Subject > 72 ký tự chỉ bị NHẮC.** CLAUDE.md §6 nói ≤ 72, nhưng một subject 75 ký tự vẫn nói
  được nó là gì; chặn nó là *đỏ vì lý do sai* (ADR-003).
- **Đường thoát `--no-verify` được in ra ngay trong thông báo từ chối.**

Nội dung commit do git tự sinh — `Merge …`, `Revert …`, `fixup!`, `squash!`, `amend!` — không bị
chấm: chấm chúng là chặn một câu mà người dùng không hề viết ra.

**Why:**
ADR-004 mục *Rủi ro đã chấp nhận* đặt sẵn điều kiện kích hoạt: *"Nếu có lần thứ hai một thay đổi đi
vào git mà không có nội dung commit, ghi finding và siết lại."* Điều kiện đó đã chạm tới **năm**
lần (`202e8c4 ádg`, `2692178 sdgf`, `25f0f88 sdfg`, `0704139 dsfg`, `03ffda3 adg`), hai lần cuối
trong cùng ngày 2026-08-31 và đã push nên không sửa lại được (ADR-008). `work/findings.md` F-011 là
vế *ghi*; ADR này là vế *siết lại*.

Chỗ siết phải là **git**, không phải Claude Code. Gate 7 (`check-commit-block.sh`, ADR-004) đã chạy
đúng phần việc của nó và vẫn không cứu được: nó sống trong vòng đời **một lượt của phiên**, còn
người gõ `git commit -m dsfg` ở terminal không đi qua lượt nào. Bằng chứng mạnh nhất là `03ffda3`:
nó nuốt chính T-023 — task đang đi dọn hậu quả của cơ chế này — trong lúc T-023 đang chạy.

Luật giữ hẹp có lý do. Một hook chấm văn phong sẽ đỏ ở những commit thật sự nói được điều gì đó, và
bài học ADR-003 nói cái giá của *đỏ vì lý do sai*: người ta gỡ cổng chứ không sửa cái sai. Ngưỡng
2 từ / 8 ký tự là mức thấp nhất còn giết được cả năm subject đã có thật, mà `Fix typo` — một L0
hợp lệ đúng CLAUDE.md §6 — vẫn đi qua.

**Rejected alternatives:**
- *Đặt hook thẳng vào `.git/hooks/commit-msg`.* Đơn giản nhất, và sai đúng cái sai T-025 nêu tên:
  `.git/` không đi theo `git clone`, nên nó bảo vệ đúng một máy và biến mất ở mọi bản clone sau.
- *`pre-commit` thay vì `commit-msg`.* `pre-commit` chạy **trước** khi có nội dung commit, nên nó
  không đọc được subject — đúng thứ duy nhất cần chấm ở đây.
- *Hook tự soạn hoặc tự sửa nội dung commit.* ADR-004 đã loại một lần: §6 nói commit là quyết định
  của người dùng, và một subject máy sinh ra sẽ có đúng chất lượng của `ádg`.
- *Bắt buộc mọi commit phải có `T-XXX:`.* Lật CLAUDE.md §6, vốn cho phép L0 không mang mã task. Nó
  sẽ dạy người ta gõ một mã task bịa ra — tệ hơn không có mã.
- *Chặn cả subject > 72 ký tự.* Xem trên: đỏ vì lý do sai.
- *Không cài gì, chỉ viết luật vào CLAUDE.md §6.* Đó chính là trạng thái đã sinh ra năm commit kia,
  và là đúng loại hỏng `work/findings.md` F-001 nói tới: một luật dựa vào việc người ta nhớ.
- *Cho `gate.sh` gọi hook.* `gate.sh` cũng chỉ chạy trong vòng đời một lượt của phiên — lặp lại y
  nguyên lỗ hổng của Gate 7.

**Rủi ro đã chấp nhận:**
- **`core.hooksPath` là config local ⇒ mỗi bản clone vẫn phải chạy `install-hooks.sh` một lần.**
  Git không có cách nào bắt buộc điều đó, và một hook tự bật theo `git clone` sẽ là lỗ hổng bảo mật
  chứ không phải tính năng. Giảm nhẹ: `scripts/brief.sh` chấm `install-hooks.sh --check` và **kêu ở
  mỗi phiên** khi chưa cài (ADR-002 — trạng thái được **đẩy** vào phiên, không chờ ai đọc), và
  CLAUDE.md §6.2 viết ra lệnh cài. Cảnh báo, không chặn: brief không bao giờ đổi mã thoát (§7.1).
- **`core.hooksPath` THAY THẾ `.git/hooks/`, không cộng thêm.** Ai đang có hook riêng ở đó sẽ mất
  nó. `install-hooks.sh` nêu đích danh những hook sẽ ngừng chạy trước khi đổi.
- **`--no-verify` vẫn đi qua được.** Cố ý. Một cổng không có đường thoát sẽ bị gỡ khỏi máy chứ
  không được sửa (ADR-003). Nếu `--no-verify` thành thói quen thì đó là finding tiếp theo, không
  phải lý do bỏ đường thoát.
- **Ngưỡng 2 từ / 8 ký tự không chặn được một subject sai nhưng đủ dài** (`T-025: fix stuff`).
  Cổng này chặn *rỗng nghĩa*, không chấm *đúng sai* — chấm đúng sai là việc của Gate 7b và của
  người đọc diff.

**Applies to:**
`scripts/hooks/commit-msg` · `scripts/install-hooks.sh` · `scripts/commit-msg.test.sh` ·
`scripts/brief.sh` · `CLAUDE.md` §2, §6.2 · `work/findings.md` F-011 · `work/backlog.md` T-025 ·
ADR-002 (brief đẩy trạng thái) · ADR-003 (đừng đỏ vì lý do sai) · ADR-004 (nội dung commit do phiên
viết — ADR này là vế *siết lại* mà nó đặt sẵn điều kiện) · ADR-008 (sửa tiến, không viết lại).

---

### ADR-011 — Ba mặt dùng chung một miền nghiệp vụ, và **chỉ POS được ghi** tiến độ

**Decision:**
Từ **2026-08-31**, mặt quản trị của sản phẩm là **một** miền nghiệp vụ nhìn từ ba chỗ đứng — POS
(quầy) · bếp (năm màn trạm) · chủ quán (quản trị) — chứ không phải ba sản phẩm. Luật nghiệp vụ
sống ở miền, không sống trong màn hình: cùng một quy tắc *"chỉ người đứng quầy được huỷ đơn"* phải
chặn được lời gọi đến từ bất kỳ mặt nào.

Kèm theo, và đây là nửa quan trọng hơn: **POS là nơi duy nhất ghi ra tiến độ sản xuất và phục vụ;
màn hình trạm chỉ đọc.** Ba trạm `trang_banh`, `gap_banh`, `canh` **không có nút báo xong**. Ngoại
lệ duy nhất ở bếp là `don_ban` — bấm *đã dọn*, vì đó là bước cuối của một cái bàn, không phải bước
giữa của một món.

Hệ quả thứ ba, rút ra từ §6.13: **quyền gắn chỗ đứng, không gắn chức vụ**, nên hệ thống cần biết
*ai đang trực trạm nào, lúc này* — một cột `role` cố định trên bảng nhân viên **không** diễn được
luật ấy. Chủ quán đứng quầy thì có quyền của trạm `quay` **cộng thêm** quyền quản trị; chủ quán rời
quầy thì mất vế thứ nhất.

Đặc tả đầy đủ ở `docs/product/1-system-design/architecture.md`. ADR này **không** chốt tên bảng, tên cột hay endpoint.

**Why:**
Chủ quán chốt ngày **2026-08-31** (`master_plan/shop-facts.md` §5.4): *"bỏ qua bước này, POS sẽ tự
cập nhật được bao nhiêu cái cho từng bàn"* — trả lời cho câu *ai bấm "đã làm xong"*. Lý do là ba
đôi tay ở bếp đang bận; thêm một nút là thêm việc cho đúng người không rảnh. Câu trả lời ấy không
phải một tuỳ chọn giao diện: nó quyết định **ai được ghi vào đâu**, tức là một quyết định kiến trúc.

Vì sao một miền chứ không ba: bốn luật đắt nhất của quán — gộp phiên bàn (§6.1), duyệt trước khi
xuống bếp (§6.2), quyền huỷ (§6.13), hoàn tiền có vết (§6.4) — đều **cắt ngang** cả ba mặt. Tách
làm ba sản phẩm là chép bốn luật ấy làm ba bản, và ba bản sẽ lệch nhau (`work/findings.md` F-001,
đúng họ lỗi đã tốn hai lần trong repo này).

Vì sao `role` không đủ: `role` trả lời *người này là ai*; §6.13 hỏi *người này đang đứng đâu, lúc
này* — và câu thứ hai đổi nhiều lần trong một buổi sáng.

**Rejected alternatives:**
- *Giữ nút `Xong` ở màn trạm như `master_plan/prompt-fullstack.md` §3.6, §3.7 **từng** viết.* Đây
  là thiết kế đã có sẵn trong repo lúc ADR này được viết, và bị loại vì chủ quán đã bỏ nó ngày
  2026-08-31. Giữ lại nghĩa là làm ra một nút không ai bấm, rồi mọi con số phía sau nó đứng im.
  Mâu thuẫn ghi ở `work/findings.md` **F-013**; **T-031 đã sửa bản xuất khẩu ngày 2026-08-31**,
  nên §3.6 và §3.7 nay nói đúng luật này chứ không còn nói ngược.
- *Cho bếp bấm, nhưng "không bắt buộc".* Tệ hơn cả hai đường: con số vừa có vừa không, và không ai
  biết một bàn chưa có món là do bếp chưa làm hay do bếp quên bấm.
- *Ba ứng dụng riêng, mỗi mặt một cơ sở dữ liệu, đồng bộ với nhau.* Bốn luật cắt ngang ở trên biến
  thành bốn bài toán đồng bộ — cho một quán một địa điểm, chỉ vài bàn (số bàn ở
  `master_plan/shop-facts.md` §1, đừng chép về đây).
- *Gán quyền huỷ theo `role=quay`.* Rẻ nhất và sai luật: chủ quán có `role=owner` sẽ huỷ được từ
  bất kỳ đâu, đúng thứ §6.13 cấm — *"chức vụ không mở thêm cửa nào"*.
- *Chờ BA-12 xong rồi mới viết `docs/product/1-system-design/architecture.md`.* Loại vì chủ repo yêu cầu mặt admin ngay
  (2026-08-31), và phần lớn đặc tả **derive được** từ dữ kiện đã chốt. Chỗ nào chưa chốt thì tài
  liệu nêu đích danh là đang treo (§11 của nó) thay vì tự quyết.

**Rủi ro đã chấp nhận:**
- **`docs/product/1-system-design/architecture.md` viết trước khi `docs/product/0-ba/ban-hang/03-lat-cat.md` §3.4 (BA-12) tồn tại.** Nếu BA-12 mô
  tả trục sản xuất khác đi, tài liệu kiến trúc phải sửa theo — nghiệp vụ vẫn là tầng trên. Đã hạ
  giá bằng cách không chốt lược đồ dữ liệu: §8 của nó chỉ **kể tên chỗ thiếu**, không đặt tên bảng.
- **"Chỉ POS ghi" dồn việc vào một người.** Người đứng quầy vừa duyệt, vừa thu tiền, vừa cập nhật
  đã phục vụ. Đó là lựa chọn của chủ quán, và nó đúng với chỗ đứng: quầy là nơi nhìn thấy cả bàn
  lẫn bếp. Rủi ro thật là lúc đông khách; chưa có dữ liệu thật để nói nó nặng tới đâu.
- **Khái niệm "đang trực trạm nào" chưa có trong 16 bảng.** Ghi ở `docs/product/1-system-design/architecture.md` §8 làm
  chỗ thiếu đã biết, không tự thiết kế quanh nó.
- **Ba câu còn mở (U-006, U-012, S-4) chạm thẳng vào mặt admin.** Tài liệu nêu đích danh và viết
  phần liên quan theo phương án hẹp nhất.
  *Cập nhật 2026-08-31 (T-033): U-006 và U-012 đã đóng, S-4 đã hỏi một lần và hỏng — chủ quán trả
  lời "tôi không hiểu", câu kiểm chứng mới ở `master_plan/shop-facts.md` §7.2. Rủi ro này giảm
  xuống còn một mục, và cách xử vẫn nguyên: phần liên quan viết theo phương án hẹp nhất.*
  *Cập nhật 2026-09-01 (T-036): **S-4 đóng nốt** — bảng quầy có **bốn** con số và **người đứng quầy
  bấm** "đã làm xong" (`master_plan/shop-facts.md` §5.4). Mặt admin/POS vì thế gánh thêm một thao
  tác, đúng chiều rủi ro "dồn việc vào quầy" ghi ở gạch đầu dòng đầu mục này. Chỗ hẹp còn lại là
  **U-017** (bấm theo từng cái hay cả mẻ); `docs/product/1-system-design/architecture.md` §3 phải viết bốn con số kèm câu
  "cách đếm chưa chốt", không được quay lại phương án ba con số.*
  *Cập nhật 2026-09-01 (T-037): **U-017 đóng — theo MẺ.** §3 bỏ được câu "cách đếm chưa chốt": bốn
  con số, con số thứ tư nhảy theo bậc mẻ. Vẫn không được quay lại phương án ba con số.*

**Applies to:**
`docs/product/1-system-design/architecture.md` (toàn bộ) · `master_plan/shop-facts.md` §5.4, §6.13, §6.14, §6.15 ·
`master_plan/prompt-fullstack.md` §3.5, §3.6, §3.7 (T-031 đã sửa §3.6 và §3.7 ngày 2026-08-31;
§3.5 không phải sửa — 16 bảng không chốt trạng thái nào của `order_tasks`) ·
`work/findings.md` F-013 · `work/backlog.md` T-029, T-031, BA-12 · ADR-009 (hai trục) ·
ADR-001 (nhà của dữ kiện quán, không đổi).

---

### ADR-012 — Nợ là một **phần riêng** có mục ở cả ba tầng, không phải hai ô trên phiên bàn

**Ngày:** 2026-08-31 · **Trạng thái:** Accepted · **Người quyết:** chủ repo (yêu cầu thẳng),
trên nền lời chủ quán *"khách không trả tiền cho nợ, POS đóng ghi ai nợ nợ bao nhiêu"*
(`master_plan/shop-facts.md` §6.14).

**Bối cảnh.**
Chủ quán chốt 2026-08-31 là **cho nợ**: khách rời quán chưa trả thì quầy vẫn đóng phiên, và lúc
đóng phải ghi **ai nợ** và **nợ bao nhiêu**. Câu ấy nói đủ về *lúc sinh ra* của khoản nợ, và
không nói gì về phần đời sau của nó. `docs/product/1-system-design/architecture.md` khi viết xong (T-029) rải nợ ở sáu
chỗ — §1.1, §4, §6.4, §7, §8, §11 — nhưng không có mục nào của riêng nó.

**Quyết định.**
Nợ được đối xử như một **phần riêng của hệ thống**, có mục riêng ở **FE**, **BE** và **DB**, đặc
tả ở `docs/product/1-system-design/architecture.md` §12. Không thêm hai ô *"ai nợ / bao nhiêu"* vào phiên bàn rồi coi là
xong.

**Vì sao.**
- **Hai vòng đời khác nhau.** Phiên bàn đóng xong là hết; khoản nợ sinh ra **lúc** phiên đóng rồi
  sống tiếp qua nhiều ngày cho tới khi có người trả. Nhét vòng đời dài vào bản ghi có vòng đời
  ngắn thì khoản nợ chết ngay tại chỗ nó sinh ra.
- **Không có mục riêng thì không thu lại được.** Không ai tra được *"hôm nay còn những ai nợ"*,
  nên tiền đã cho nợ trên thực tế là tiền mất.
- **Đối soát ngưỡng 0đ đòi hai con số.** `shop-facts.md` §6.10 bắt *lệch một đồng cũng phải tìm ra
  lý do*; muốn giải thích chỗ lệch thì phải có **nợ ghi trong ngày** và **nợ thu trong ngày** —
  hai con số chỉ tồn tại nếu nợ là một thứ đứng riêng.
- **Nợ là đường tiền thứ tư** (`docs/product/1-system-design/architecture.md` §7), cùng họ với duyệt · huỷ · hoàn. Ba việc
  kia đều có vết và có người đứng tên; nợ không có lý do gì được kém hơn.

**Phương án đã loại.**
- *Hai cột trên `table_sessions`.* Loại: không tra được danh sách nợ, không có chỗ ghi vết lúc thu,
  và sửa số nợ sẽ đè lên bản ghi của một phiên đã đóng.
- *Coi khoản nợ là một dòng thanh toán âm.* Loại: nó sẽ chảy vào báo cáo doanh thu như tiền đã
  chạm tay, đúng thứ `shop-facts.md` §6.14 cấm — nợ **không** phải tiền đã thu.
- *Chờ chủ quán trả lời nốt U-012 rồi mới làm.* Loại: vế còn treo là **kế toán** (doanh thu tính
  ngày nào), không phải **hình dạng**. Cất cả hai mốc thời gian — lúc ghi nợ và lúc thu nợ — thì
  chốt kiểu nào cũng dựng lại được báo cáo mà không sửa dữ liệu quá khứ.

**Hệ quả.**
- `docs/product/1-system-design/architecture.md` có **§12** mới; mục *Đọc gì tiếp* dời thành §13.
- §12.3 **cố ý vượt ranh giới §8** (*không đặt tên bảng, tên cột*) cho riêng phần nợ, theo yêu cầu
  thẳng của chủ repo. Nó là **đề xuất gửi sang pha 2**, không phải lược đồ đã chốt.
- Một chỗ **suy ra, chưa phải lời chủ quán**: người bấm *thu nợ* là người đang trực `quay`, suy từ
  §4 và §3.3. Chủ quán nói khác thì sửa §12.2 và §12.4 trước tiên.
- **U-012 chưa đóng.** Vế *"ghi ở đâu"* xong; *"ai ghi nhận"* và *"doanh thu ngày nào"* còn mở.

*Cập nhật 2026-08-31 (T-033) — sửa tiến, không viết lại hai dòng trên (ADR-008):* chủ quán đã đóng
nốt **U-012** trong cùng ngày. **Ai ghi nhận: POS** — trùng đúng chỗ suy ra ở dòng trước, nên §12.2
không phải sửa và chỗ ấy hết là suy luận. **Doanh thu tính ngày GHI NỢ**, không phải ngày thu tiền;
hệ quả là đối soát lệch ở **hai** ngày ngược chiều nhau và `docs/product/1-system-design/architecture.md` §6.4 nay mang
công thức đủ bốn dòng. Chi tiết ở `master_plan/shop-facts.md` §6.14.

**Ảnh hưởng tới:** `docs/product/1-system-design/architecture.md` §8, §11, §12, §13 · `docs/product/` §3.1.6 và
*Unknowns* U-012 · `quality/invariants.md` I-005 · `master_plan/shop-facts.md` §6.14 (chỉ đọc).


### ADR-013 — Nội dung mảng ADMIN đi vào **mục riêng có nhãn**, không chen vào mục của mảng bán hàng

**Decision:**
Từ 2026-09-02, mọi nội dung thuộc **mảng admin** — nguyên liệu · con người · tài chính — cập nhật
vào tài liệu nào cũng phải nằm ở **một mục riêng**, và **tên mục mang chữ `admin`**. Mục cũ của
mảng bán hàng chỉ được để lại **một dòng trỏ**, không giữ nội dung admin.

Ba mục ấy, tính tới hôm nay:

| Tài liệu | Mục admin | Mục ấy giữ gì |
|---|---|---|
| `docs/product/0-ba/admin/01-ranh-gioi.md` | **§1.6** | ranh giới nghiệp vụ của ba mảng |
| `docs/product/1-system-design/architecture.md` | **§14** | mặt kiến trúc, và bốn chỗ chạm với mảng bán hàng |
| `master_plan/shop-facts.md` | **§8** | dữ kiện quán của ba mảng |

Ba luật đi kèm:

- **Nhật ký không tách.** `master_plan/shop-facts.md` §7.1 vẫn là nhật ký chốt **đầy đủ** của cả
  hai mảng; dòng chốt admin ở lại đó, chỉ có cột *Ghi ở* trỏ về §8.
- **Đánh số tiếp, không chèn vào giữa.** Mục admin mới lấy số cuối của tài liệu
  (`docs/product/1-system-design/architecture.md` §14 đứng sau §13 vì `prompt/BA/08-mvp-scope-L1.md` đang trỏ §13).
- **`master_plan/shop-facts.md` §8 không được trỏ ra file nào** — ADR-001 giữ nguyên: tài liệu đó
  là điểm cuối, không có liên kết.

**Why:**
Chủ repo yêu cầu thẳng trong phiên 2026-09-02: *"khi cập nhật phần admin vào bất cứ tài liệu nào
hãy làm thêm 1 mục cho admin tách riêng ra, tôi cần biết mục này là thuộc phần nào"*.

Yêu cầu ấy có gốc kỹ thuật, không chỉ là sở thích. Cùng ngày, T-040 ghi lời chốt Đ-1 bằng cách viết
chen một khối dài về nguyên liệu và chấm công vào giữa `docs/product/0-ba/ban-hang/01-actors-pham-vi.md` §1.4 — mục vốn tả ranh
giới của **mảng bán hàng**. Kết quả là một mục phục vụ hai lý do thay đổi: sửa nó vì lý do bán hàng
thì đụng phần admin, và ngược lại. Đó đúng là hình dạng lỗi `work/findings.md` **F-001** đã ghi cho
trường hợp hai bản của một sự thật — ở đây là hai sự thật trong một chỗ, hỏng theo cùng một cách.

Cái giá của việc không tách tăng theo thời gian: `work/backlog_done/admin-questions.md` §2 đang chờ **52 việc**
ADM. Mỗi việc viết chen vào một mục bán hàng là một chỗ nữa không tách lại được; tách bây giờ tốn
một lượt, tách sau tốn một lượt cho mỗi mục.

**Rejected alternatives:**
- *Gắn nhãn `[ADMIN]` trước từng đoạn, giữ nguyên chỗ.* Nhãn nằm trong lòng mục thì mục lục không
  thấy; người đọc vẫn phải quét cả mục mới biết đoạn nào của mảng nào — đúng cái đang hỏng.
- *Tách hẳn thành một file riêng dưới `docs/` chỉ dành cho mảng admin.* Vi phạm CLAUDE.md §2 (một sự thật một owner): ranh
  giới hệ thống đã có owner là `docs/product/0-ba/ban-hang/01-actors-pham-vi.md` §1.4, kiến trúc đã có owner là
  `docs/product/1-system-design/architecture.md`. Thêm file thứ ba là tạo owner thứ hai cho cùng loại sự thật, và
  CLAUDE.md §3.8 cấm dựng tài liệu không ai yêu cầu.
- *Chờ tới khi có luật nghiệp vụ thật rồi mới tách.* Lúc ấy đã có nhiều mục phải tách, và mỗi lần
  tách muộn là một lần phải đọc lại xem câu nào thuộc mảng nào — thứ hôm nay còn biết chắc.
- *Đổi số mục để mục admin đứng cạnh mục liên quan.* Làm gãy pointer đang trỏ tới số cũ; ADR-008
  đã chốt hướng "sửa tiến, không viết lại".

**Applies to:**
`docs/product/0-ba/` §1.4 và **§1.6** · `docs/product/1-system-design/architecture.md` §10, §13 và **§14** ·
`master_plan/shop-facts.md` §7.1, §7.3 và **§8** · `work/backlog_done/admin-questions.md` §4 · mọi task
**ADM-01…ADM-52** sẽ mở sau này.

---

### ADR-014 — `docs/product.md` tách thành folder `docs/product/`, cắt theo **pha**, file cũ ở lại làm **lưu trữ không ai trỏ về**

**Trạng thái:** thiết kế đã chốt 2026-09-02, **đang thi hành**. **Lượt 1/5 xong 2026-09-02**
(DOC-1): `docs/product/` đã dựng theo pha, mười mục chuyển nguyên văn, `docs/product.md` thành bản
lưu có banner. **Lượt 2/5 xong 2026-09-02** (DOC-2): `scripts/brief.sh` đọc mục *Unknowns* ở
`docs/product/99-unknowns.md` — tiêu đề mục, chỗ đọc, nhãn *chỗ đọc đủ* và dòng *OWNER FILES* đều
đã sang nhà thật; bản lưu không còn xuất hiện ở chỗ nào trong `scripts/brief.sh`. **Lượt 3/5 xong
2026-09-03** (DOC-3, chia làm ba lượt con chạy theo thứ tự DOC-3b → DOC-3a → DOC-3c): pointer của
nhóm B (`prompt/BA/**`), nhóm A (tài liệu chỉ đường lõi) và vùng *Ready*/*In Progress* của
`work/backlog.md` đều đã sang nhà thật. **Lượt 4/5 xong 2026-09-03** (DOC-4): `CLAUDE.md` §2, §4
và §7.3 trỏ owner mới — bảng §2 ghi `docs/product/`, hai chỗ nói về câu hỏi mở ghi
`docs/product/99-unknowns.md` đúng file mà `scripts/brief.sh` đang đọc, và bản lưu chỉ còn được
nhắc **một câu, không link**, đúng là bản lưu. **Còn lại:** lượt 5 **vẫn chưa được phép chạy**.
Bảng đầy đủ ở *Bảng thi hành sau sửa đổi* cuối mục.

> **Đọc mục này từ dưới lên.** Trục cắt ban đầu là **mảng**; chủ repo đổi sang **pha** cùng
> ngày — khối *SỬA ĐỔI 2026-09-02* ở cuối mục là bản đang có hiệu lực. Phần thân dưới đây giữ
> nguyên câu chữ cũ vì chỗ nó **đoán lệch** là thứ đáng đọc; chỗ nào hai bên nói khác nhau,
> **khối sửa đổi thắng**.

**Decision:**
`docs/product.md` (1940 dòng) tách thành folder `docs/product/`. Trục cắt do chủ repo chọn
(2026-09-02) là **mảng**: bán hàng · admin · db · be · system design · fe.

Trục ấy **một mình chưa đủ**, vì hôm nay 1900 trong 1940 dòng đều là *bán hàng* (đo 2026-09-02:
admin 34 dòng ở §1.6; db · be · system design · fe **0 dòng**). Cắt đúng theo nó cho ra một file
1900 dòng và năm file rỗng — không gỡ được gì. Nên cấu trúc là **hai tầng**: tầng ngoài là mảng
(trục chủ repo chọn), tầng trong của mảng *bán hàng* là các mục §1–§8 đang có.

```text
docs/product/
  00-index.md              mục lục + luật ghi; không sở hữu sự thật nào
  ban-hang/
    01-actors-pham-vi.md   §1 trừ §1.6      (~160 dòng)
    02-kenh-ban.md         §2                (85)
    03-lat-cat.md          §3               (594)  ← vẫn to nhất, cắt tiếp khi §3.4 xong
    04-gia-thanh-toan.md   §4               (333)
    05-vong-doi.md         §5               (269)
    06-ngoai-le.md         §6                (90)
    07-pham-vi-mvp.md      §7               (184)
    08-scenario.md         §8
  admin/
    01-ranh-gioi.md        §1.6              (34) — mục admin của ADR-013 chuyển về đây
  system-design/  be/  db/  fe/
    00-chua-co-gi.md       nhà chờ sẵn, xem luật dưới
  99-unknowns.md           mục Unknowns — scripts/brief.sh đọc ĐÚNG file này
```

**Bốn file kỹ thuật giữ *yêu cầu sản phẩm* cho tầng đó, KHÔNG giữ thiết kế.** `db/`, `be/`,
`fe/`, `system-design/` nói *cái gì bắt buộc phải đúng ở tầng ấy* — ví dụ *"mọi thao tác chạm tiền
phải để lại vết đủ để đối soát truy ngược"*. Tên bảng, tên cột, khoá ngoại, API, route vẫn thuộc
`docs/product/1-system-design/architecture.md` và `master_plan/prompt-fullstack.md` §3.4–§3.7 (CLAUDE.md §2 không đổi một
dòng nào). Không có luật này thì folder mới thành owner thứ hai của kiến trúc — đúng F-001.

**`docs/product.md` ở lại làm LƯU TRỮ, và không gì được trỏ về nó** (chủ repo, 2026-09-02:
*"giữ lại trong trường hợp cần thì có thể xem lại, tuy nhiên không trỏ về, tuyệt đối không trỏ về,
chỉ refer thôi"*). Cụ thể:

- File cũ giữ nguyên nội dung, thêm banner đầu file: **ảnh chụp ngày tách, không sở hữu sự thật
  nào, không sửa ở đây**. Nó được **nhắc tới** như một bản lưu, không được **trỏ tới** như một owner.
- **464 chỗ đang trỏ `docs/product.md`** trong 33 file phải chuyển sang file mới trong cùng đợt thi
  hành. Đây là phần nặng nhất và là lý do việc này là **L3**.
- ⚠️ **Gate 1b không bảo vệ được luật này.** File cũ vẫn tồn tại nên mọi pointer cũ vẫn *mở được*
  ⇒ gate vẫn xanh trong khi cả repo đọc bản lưu. Cái chấm duy nhất là mắt người, cho tới khi việc
  này hỏng lần thứ hai (CLAUDE.md §3.8 mới cho dựng luật mới).

**Why:**
Chủ repo yêu cầu 2026-09-02: *"có lẽ chúng ta cần làm folder product và chia làm các file nhỏ liên
quan đến từng domain, như thế tôi cảm thấy dễ quản lý hơn"*. 1940 dòng trong một file là chỗ mà mỗi
task BA phải cuộn qua bảy mục không liên quan để tới mục của mình, và là chỗ hai phiên chạy song
song **chắc chắn** đụng nhau — F-014 đã xảy ra **năm** lần, lần nào cũng trên đúng file này.

Tách theo mảng còn trả trước một món nợ đang tới: chủ quán vừa mở ba mảng admin vào phạm vi
(ADR-013). 52 việc ADM sẽ đổ vào tài liệu; đổ vào một file 1940 dòng thì nó thành 3000 dòng và
không ai tách lại được nữa.

**Rejected alternatives:**
- *Giữ `docs/product.md` làm **file trỏ** như `master_plan/00-scope.md` (ADR-001).* Rẻ nhất — 464
  liên kết cũ không gãy — nhưng chủ repo bác thẳng: *"tuyệt đối không trỏ về"*. Lý do đứng được:
  file trỏ khiến hai cửa cùng dẫn tới một sự thật tồn tại lâu dài, và cửa cũ thì không bao giờ chết.
- *Cắt đúng một tầng theo mảng, không cắt tiếp mảng bán hàng.* Cho ra một file 1900 dòng — đo rồi,
  không gỡ được gì.
- *Cắt theo domain nghiệp vụ và đánh số mục lại từ đầu.* ~180 câu `docs/product.md §N` trong repo
  thành sai nghĩa mà `grep` không bắt được; giữ số §1–§8 làm tên file thì chúng vẫn đọc đúng.
- *Xoá hẳn file cũ.* Chủ repo muốn xem lại được.
- *Làm ngay trong phiên 2026-09-02.* Một phiên song song đang chạy **T-043** trên đúng
  `docs/product.md` (sửa lần cuối 13 giây trước lúc quyết định này được ghi). Tách file lúc ấy là
  xoá việc của họ.

**Applies to:**
`docs/product.md` → `docs/product/` · `scripts/brief.sh` (4 chỗ đọc thẳng đường dẫn, trong đó có
parser cấu trúc mục *Unknowns* — ADR-007) và `scripts/brief.test.sh` · `CLAUDE.md` §2 và §4 ·
`quality/invariants.md` (27 chỗ) · `work/backlog.md` (99 chỗ) · `docs/product/1-system-design/architecture.md` (14) ·
`docs/decisions.md` (17) · toàn bộ `prompt/BA/` và `prompt/maintenance/`.

**Thi hành — chia thành bốn lượt, không làm trong một lượt:**

| # | Mức | Việc | Xong là thế nào |
|---|:--:|---|---|
| 1 | L2 | Dựng `docs/product/`, chuyển nội dung sang, banner hoá file cũ | nội dung khớp từng dòng với bản cũ; gate xanh |
| 2 | **L2** | `scripts/brief.sh` đọc `99-unknowns.md`; sửa `brief.test.sh` | `./scripts/brief.sh` in đúng danh sách Open unknowns như trước khi tách |
| 3 | **L3** | Chuyển 464 pointer sang file mới, theo từng nhóm file | không file nào ngoài bản lưu còn trỏ `docs/product.md` |
| 4 | L1 | `CLAUDE.md` §2 và §4 trỏ owner mới | bảng §2 nói `docs/product/`, không nói file cũ |

Lượt 2 phải xong **trước** lượt 3: brief là thứ mọi phiên mới đọc đầu tiên, hỏng nó là hỏng mọi
phiên sau (ADR-002).

**SỬA ĐỔI 2026-09-02 — trục ngoài đổi từ MẢNG sang PHA (chủ repo quyết)**

Cùng ngày, sau khi đọc lại ADR này, chủ repo chốt: trục ngoài của folder là **pha**, không phải
mảng. **Mảng không bị bỏ** — nó tụt xuống làm tầng trong, đúng ADR-013.

Ba lý do, xếp theo sức nặng:

1. **Repo đã cắt theo pha từ đầu, chỉ là cắt bằng file chứ chưa bằng folder.** Bốn owner hiện tại
   xếp đúng theo pha, đọc banner đầu mỗi file là thấy: `master_plan/shop-facts.md` (dữ kiện thô,
   trước mọi pha) → `docs/product.md` (*"mỗi mục do một task BA chốt"* — pha 0) →
   `docs/product/1-system-design/architecture.md` (*"đặc tả, không phải mã… không nói tên hàm"* — pha 1) →
   `master_plan/prompt-fullstack.md` (kế hoạch pha 2–5). Danh sách **sáu pha** là luật đã có ở
   `master_plan/prompt-fullstack.md` §7, và nó **đã kèm sẵn luật chống chép** mà trục pha bắt buộc
   phải có: *"pha 0–1 không nhắc tên bảng; pha 2 không nhắc endpoint; pha 3 không nhắc component;
   pha 4 không đổi hợp đồng API"*. Chọn mảng là bắt cả repo học một trục thứ hai trong khi trục
   thứ nhất đang chạy đúng.
2. **Danh sách "mảng" ở bản gốc trên kia trộn hai loại.** *bán hàng · admin* là mảng; *db · be ·
   system design · fe* là **pha**. Một trục trộn hai loại thì câu hỏi *"dòng này viết vào folder
   nào"* không có câu trả lời máy móc, và mỗi phiên sẽ đoán một kiểu.
3. **ADR-013 vừa đặt mảng ở tầng trong đúng một ngày trước.** Admin là *một mục có nhãn trong mỗi
   tài liệu*, không phải một tài liệu riêng. Đưa mảng ra tầng ngoài là viết lại ADR-013 ngay sau
   khi ghi nó.

**Cây thư mục sau sửa đổi** (thay cây ở trên):

```text
docs/product/
  00-index.md                    mục lục + luật ghi; không sở hữu sự thật nào
  0-ba/                          pha 0 — BA
    ban-hang/
      01-actors-pham-vi.md       §1 trừ §1.6
      02-kenh-ban.md             §2
      03-lat-cat.md              §3        ← to nhất, cắt tiếp khi §3.4 xong
      04-gia-thanh-toan.md       §4
      05-vong-doi.md             §5
      06-ngoai-le.md             §6
      07-pham-vi-mvp.md          §7
      08-scenario.md             §8
    admin/
      01-ranh-gioi.md            §1.6 — mục admin của ADR-013 chuyển về đây
  99-unknowns.md                 mục Unknowns — scripts/brief.sh đọc ĐÚNG file này
```

**Không dựng folder rỗng** — điểm này *đổi* so với bản gốc, chỗ nói `00-chua-co-gi.md` làm nhà chờ.
Pha 1–5 chưa có nội dung thì chưa có folder; `00-index.md` liệt kê đủ sáu pha và nói pha nào chưa
mở. Một file tên *"chưa có gì"* là tài liệu nghi lễ, đúng thứ CLAUDE.md §3.8 cấm; và folder rỗng
không gỡ được dòng nào.

**Bốn thứ của bản gốc KHÔNG đổi:** file cũ ở lại làm lưu trữ và không ai được trỏ về · giữ số
§1–§8 làm tên file để ~180 câu `docs/product.md §N` vẫn đọc đúng · lượt 2 phải xong trước lượt 3 ·
Gate 1b vẫn không gác được luật "không trỏ về bản lưu", mắt người là cái chấm duy nhất.

**Bảng thi hành sau sửa đổi** — bốn lượt cũ giữ nguyên việc, đổi tên folder đích; thêm lượt 5:

| # | Mức | Việc | Prompt |
|---|:--:|---|---|
| 1 | L2 | Dựng `docs/product/` theo pha, chuyển nội dung, banner hoá file cũ | `prompt/maintenance/11-product-folder-pha-L2.md` |
| 2 | **L2** | `scripts/brief.sh` đọc file unknowns mới; sửa `scripts/brief.test.sh` | `prompt/maintenance/12-brief-unknowns-file-L2.md` |
| 3 | **L3** | Chuyển pointer sang file mới, theo từng nhóm file | `prompt/maintenance/13-pointer-migration-L3.md` |
| 4 | L1 | `CLAUDE.md` §2 và §4 trỏ owner mới | `prompt/maintenance/14-claude-md-owner-L1.md` |
| 5 | **L3 · ĐÃ CHỐT VÀ ĐÃ XONG 2026-09-03** | `docs/architecture.md` dọn vào `1-system-design/` | `prompt/maintenance/15-architecture-into-system-design-L3.md` |

Lượt 5 **chưa được phép chạy**: chủ repo mới chốt trục, chưa chốt việc `docs/architecture.md` có
dọn vào folder hay không. Prompt viết sẵn để lúc chốt là chạy được ngay; ai chạy nó mà không có
một câu chốt mới của chủ repo là làm sai ADR này.

**Số pointer phải đo lại, đừng tin con số 464 ở trên.** Đo 2026-09-02 sau BA-10: **491 dòng trong
35 file**, và nó còn tăng mỗi ngày chuỗi BA còn chạy. Lượt 3 phải đếm lại ngay trước khi bắt đầu.

**SỬA ĐỔI 2026-09-03 — chủ repo CHỐT ĐỒNG Ý dọn `docs/architecture.md` vào pha 1 (lượt 5 xong)**

Hai đoạn ngay trên nói lượt 5 *"chưa được phép chạy"* và bảng ghi *"CHƯA CHỐT"*. **Hôm nay điều
kiện ấy đã đủ.** Chủ repo được hỏi thẳng 2026-09-03 và trả lời **đồng ý**. Đây là câu chốt mà ba
điều kiện mở khoá của `prompt/maintenance/15-architecture-into-system-design-L3.md` đòi, và nó
được ghi ở đây đúng như điều kiện 1 yêu cầu.

**Decision:**
`docs/architecture.md` → **`docs/product/1-system-design/architecture.md`**, chuyển bằng `git mv`
để lịch sử file đi theo. Giữ nguyên **tên file** và nguyên **số mục §1–§14**.

- **Giữ tên file** vì nó biến cả lượt chuyển thành một phép đổi *tiền tố đường dẫn* thuần tuý —
  `git diff` chứng minh được bằng mắt, và mọi câu `… §N` quanh pointer vẫn đọc đúng.
- **Không thêm tiền tố số** (`01-architecture.md`) như `0-ba/ban-hang/`. Ở đó `01-`…`08-` khớp
  §1–§8 vì mỗi file giữ **một** mục; file này giữ **cả** §1–§14, nên một con số đằng trước sẽ nói dối.
- **Giữ số mục** vì ADR-012 (*Nợ* = §12) và ADR-013 (*admin* = §14) gọi tên mục bằng số; đánh số
  lại là làm sai hai ADR mà `grep` không bắt được.

**Ba điều kiện mở khoá — dẫn chứng bằng dòng thật, đo 2026-09-03:**

| ĐK | Bằng chứng |
|:--:|---|
| 1 — câu chốt của chủ repo | chính khối này; chủ repo trả lời **đồng ý** 2026-09-03 |
| 2 — bước 1–4 xong và đã commit | `bc5033c` (DOC-1) · `83fe8ff` (DOC-2) · `dc53768`/`fd64862`/`1a56b8e` (DOC-3a/b/c) · `ddec2f0` (DOC-4) |
| 3 — pha 1 có sản phẩm thật | file 592 dòng dọn vào **chính là** dòng nội dung đầu tiên của pha 1, đúng luật *"tạo thư mục của pha cùng lúc với dòng nội dung đầu tiên"* (`docs/product/00-index.md`, mục *Luật ghi*). Thư mục sinh ra có ruột, không phải nhà chờ rỗng mà bản sửa đổi trước đã cấm |

**Chuyển trong MỘT commit, không chia năm lượt như bảng thi hành dự tính — chủ repo chọn
2026-09-03.** Lý do là một điểm mà bảng thi hành không lường: lượt 3 dễ chia vì bản lưu **ở lại**
nên pointer cũ vẫn mở được và Gate 1b xanh suốt. Lượt này file **rời khỏi đường cũ**, nên mọi
pointer chưa chuyển đều chết ngay khi `git mv` chạy. Ba phương án và vì sao chọn phương án này:

- *Chia năm task con + `check-links.ignore` tạm.* Đúng chữ *"một task con = một commit"*, nhưng
  **hỏng đúng câu Acceptance quan trọng nhất của prompt — "mỗi task con revert được độc lập"**:
  lùi một task con giữa chừng thì pointer cũ quay lại trong khi dòng ignore đã gỡ ⇒ gate đỏ.
- *Để một file trỏ ở đường cũ* (kiểu `master_plan/00-scope.md`, ADR-001). Chạy được, nhưng dựng
  đúng thứ chủ repo đã bác cho bản lưu: *"tuyệt đối không trỏ về"* — hai cửa cùng dẫn tới một sự
  thật, và cửa cũ không bao giờ chết.
- ✅ **Một commit.** Gate xanh trước và sau, không lúc nào đỏ, không stub, không ignore tạm. Lùi là
  `git revert` đúng một commit. Ràng buộc *"đừng gộp"* viết cho lượt 3 với **464 pointer / 33 file**;
  ở đây là **40 dòng / 20 file** và là đổi tiền tố thuần tuý.

**Số đo 2026-09-03 — 48 dòng nêu `docs/architecture.md`, chia 40 chuyển / 8 ở lại:**

| Nhóm | Dòng | Xử lý |
|---|---:|---|
| `docs/decisions.md` | 22 | **20 chuyển**, 2 ở lại (xem dưới) |
| `prompt/BA/**` (11 file) | 11 | chuyển — đều là dòng khai nguồn đọc |
| `docs/product/0-ba/**` (5 file) | 6 | chuyển |
| `docs/product.md` (bản lưu) | 6 | **ở lại** |
| `CLAUDE.md` §2 · `scripts/brief.sh` · `docs/prompt-guideline.md` | 3 | chuyển |

**Tám dòng ở lại, và vì sao — đây là chỗ `grep` không quyết được, phải đọc thì của câu** (`work/findings.md` F-015, F-018):

1. **6 dòng bản lưu `docs/product.md`.** Banner của chính nó viết *"Không sửa ở đây"*; nó là ảnh
   chụp ngày 2026-09-02. Đổi đường dẫn trong một ảnh chụp là khai rằng ảnh ấy mang một đường
   **chưa tồn tại** vào ngày chụp — đúng lý lẽ đã dùng cho dòng 492 của `quality/invariants.md`.
2. **Hai dòng của chính ADR này** (bảng thi hành ô *lượt 5*, và đoạn *"lượt 5 chưa được phép
   chạy"*). Ở đó đường cũ là **chủ ngữ của câu** — nó nói *"`docs/architecture.md` dọn vào
   `1-system-design/`"*. Đổi nó thì câu thành *"`docs/product/1-system-design/architecture.md` dọn
   vào `1-system-design/`"*, vô nghĩa.

Cả tám dòng nay được `scripts/check-links.ignore` phủ bằng **hai dòng ngoại lệ có ghi lý do**, và
cái giá của chúng ghi ngay tại đó: dòng ngoại lệ phủ **mọi** lần đường cũ xuất hiện trong file ấy,
nên một pointer **mới** viết nhầm về đường cũ trong hai file đó sẽ không bị Gate 1b bắt.

**Chạy `grep` sau lượt này ra 12, không phải 8 — và cả 12 đều cố ý.** Tám dòng ở trên, cộng **bốn
dòng do chính khối sửa đổi này viết ra**: nó buộc phải nhắc tên đường cũ để kể được rằng cái gì đã
dọn đi đâu. Ghi ra để phiên sau đừng đi "sửa nốt cho sạch": một tài liệu kể lại một lượt chuyển
**luôn** làm số đếm lớn hơn số pointer còn sót, và chênh lệch ấy là bằng chứng chứ không phải nợ
(`work/findings.md` F-018 — đếm rộng hơn phạm vi thì con số đo hoạt động viết lách, không đo việc
còn lại). Thấy dòng thứ 13 thì **đọc thì của câu trước khi sửa**.

**`CLAUDE.md` §2 trỏ FILE, `scripts/brief.sh` in THƯ MỤC — cố ý, không phải lệch.** §2 trỏ thẳng
`docs/product/1-system-design/architecture.md` để **Gate 1b còn chấm được**: một đường kết thúc
bằng `/` bị `scripts/check-links.sh` bỏ qua hẳn (`work/findings.md` F-018, mục *Giá phải trả*).
Brief in thư mục vì mục *OWNER FILES* ở đó đo **ngày đổi gần nhất của cả pha**, và pha 1 sẽ có
thêm file. Hai bên cùng chỉ về một owner, chỉ khác độ mịn.

**`master_plan/phase_1_system_design_banh_cuon_ba_thanh.md` Ở LẠI `master_plan/` và KHÔNG sở hữu
gì.** Prompt bắt quyết dứt điểm chuyện này trong chính lượt này, vì để lửng là tạo owner thứ hai
cho pha 1 (`work/findings.md` F-001). Đã đọc và quyết:

- File ấy chứa **I1–I8**, mà owner của *Business invariants* theo `CLAUDE.md` §2 là
  `quality/invariants.md` — nơi đang giữ **I-001…I-018**. I1–I8 là **bản đầu, đã bị thay**:
  I1≈I-001, I2≈I-002, I3≈I-013, I4≈I-004, I7≈I-009, I8≈I-003. Dọn nó vào
  `docs/product/1-system-design/` là đặt một bản sao **cũ hơn** nằm cạnh owner thật — đúng F-001,
  và là kết cục tệ nhất trong mọi lựa chọn.
- Nó cũng chứa **SD-01…SD-07** ở dạng nháp; phần đã chín của cùng nội dung nằm trong
  `docs/product/1-system-design/architecture.md`.
- Nó ở lại đúng chỗ của nó: `CLAUDE.md` §2 nói *"Domain material for the current project lives in
  `master_plan/`"*. Nó là **đầu vào thô của pha 1**, không phải đầu ra.
- Banner nói rõ điều đó được thêm vào đầu file trong cùng đợt này, và
  `docs/product/00-index.md` mục *Pha 1* nhắc lại một câu để không ai đọc nhầm nó thành owner.

**Phương án lùi:** cả lượt là **một commit**, nên lùi là `git revert <mã commit của DOC-5>` — nó
trả `git mv` về chỗ cũ, trả 40 pointer về đường cũ, và gỡ hai dòng `check-links.ignore` cùng lúc,
nên gate xanh ngay sau khi revert mà không phải dọn tay. Đây chính là thứ mà phương án
*"chia năm task con"* không cho.

**Rủi ro còn lại, ghi ra để phiên sau khỏi dò:** Gate 1b **không** chấm đường dẫn kết thúc bằng
`/`, nên dòng `docs/product/1-system-design/` trong `scripts/brief.sh` và mọi câu trỏ thư mục là
vùng mù — bằng chứng duy nhất cho chúng là **chạy thử**, đã chạy trong lượt này.

**SỬA ĐỔI 2026-09-04 (P1-01) — câu giao "tên bảng · tên cột · khoá ngoại · API · route" cho hai tài liệu đã SAI; từ nay ADR-035 giữ câu ấy**

Câu trong mục *Decision* ở trên viết: *"Tên bảng, tên cột, khoá ngoại, API, route **vẫn thuộc**
`docs/product/1-system-design/architecture.md` và `master_plan/prompt-fullstack.md` §3.4–§3.7
(CLAUDE.md §2 không đổi một dòng nào)."* Câu ấy **ở lại nguyên văn** — sửa **tiến**, không viết lại
lịch sử (**ADR-008**) — và đây là chỗ nói nó sai ở đâu.

**Nó sai ở hai chỗ, đo 2026-09-03** (`work/findings.md` **F-023**):

| Nơi ADR này giao việc | Chính nó viết gì |
|---|---|
| `docs/product/1-system-design/architecture.md` | §8, câu cuối: *"Điều tài liệu này **cố ý KHÔNG làm**: không đặt tên bảng, không đặt tên cột, không vẽ khoá ngoại"* |
| `master_plan/prompt-fullstack.md` | banner đầu file: *"Schema · API · route · bất biến **CHƯA có nhà** — đừng đi tìm"* |

Và vế trong ngoặc — *"CLAUDE.md §2 không đổi một dòng nào"* — đúng theo nghĩa đen nhưng **dẫn
sai**: bảng §2 lúc ấy không có hàng nào cho ba thứ đó, nên câu này đọc thành *"§2 đã có câu trả
lời rồi"* trong khi §2 im lặng.

**Phần vẫn đúng, và là lý do câu ấy được viết ra:** mục đích của nó là chặn folder `docs/product/`
mới thành **owner thứ hai của kiến trúc** (F-001). Mục đích ấy đứng nguyên; chỉ **cái đích** nó
chỉ vào là sai. Bốn file `db/` `be/` `fe/` `system-design/` vẫn giữ *yêu cầu sản phẩm cho tầng đó,
không giữ thiết kế* — đúng như thân mục viết.

**Từ nay đọc ở đâu:** **ADR-035** (cùng file, 2026-09-04) — lược đồ là **pha 2**, hợp đồng API là
**pha 3**, route là **pha 4**, và *tầng bảo vệ* của từng invariant là **pha 1**; `CLAUDE.md` §2 có
bốn hàng cho chúng, ba hàng ghi thẳng *chưa có owner, sinh ra ở pha N*.

---

## Quyết định NGHIỆP VỤ — BA-10

ADR-001 tới ADR-014 đều là quyết định **về cách vận hành repo này**. Mục dưới đây là loại thứ hai:
**quyết định về cái quán**. Chúng do **chủ quán** chốt, không do phiên nào suy ra, và mỗi mục ghi
đích danh ngày chốt cùng chỗ giữ dữ kiện gốc (`master_plan/shop-facts.md` — CLAUDE.md §2).

**Luật đọc mục này, và nó là luật cứng:** một mục ở đây là **ADR** khi có lời người thật; là
**GĐ** (mục *Giả định BA* bên dưới) khi chưa ai trả lời. Không phiên nào được nâng một `GĐ` thành
`ADR` mà không có câu trả lời thật, và cũng không được hạ một câu **đã có lời chốt** xuống `GĐ` —
cả hai chiều đều là tự trả lời thay chủ quán (CLAUDE.md §3.5, `work/findings.md` F-004).

Bản đồ chứng minh không câu hỏi nào bị bỏ sót ở [§ Bản đồ](#ban-do) ngay dưới các ADR.

---

### ADR-015 — Năm kênh bán là danh sách ĐÓNG, và định danh khách khác nhau theo kênh

**Decision:**
Quán bán qua **đúng năm** kênh — `delivery` · `pickup` · `qr_table` · `staff_pos` ·
`phone_preorder` — và không có kênh thứ sáu. `phone_preorder` (đặt trước qua hotline) là **kênh
thứ năm riêng**, chốt 2026-08-24 và sửa tên 2026-08-29; nó **không gắn bàn**.

Định danh khách chia theo kênh:

- `qr_table` — khách **ẩn danh theo số bàn**: không khai tên, không khai số điện thoại.
- `delivery`, `pickup`, `phone_preorder` — **bắt buộc số điện thoại**; riêng `delivery` bắt buộc
  thêm **địa chỉ giao**. Hai trường ấy là bắt buộc thật, chủ quán xác nhận 2026-08-30 (**S-2**).

Khách đã đặt qua hotline rồi đổi ý tới ăn tại quán ⇒ **huỷ đơn đặt trước, khách quét QR gọi lại**
(**U-003**, chốt 2026-08-30). Không có đường "chuyển kênh" cho một đơn đang sống.

**Why:**
`master_plan/shop-facts.md` §2 và §6.5; nhật ký chốt §7.1 (2026-08-24, 2026-08-29, 2026-08-30).
Ẩn danh theo bàn đứng được vì **cái bàn đã là định danh đủ** để bưng đồ ra và để thu tiền — quán
không cần biết tên khách ngồi đó. Ba kênh không gắn bàn thì mất cái bàn, nên phải có một thứ khác
gọi được khách, và thứ ấy là số điện thoại.

**Rejected alternatives:**
- *`phone_preorder` chỉ là một đơn `staff_pos` không gắn bàn.* Bác 2026-08-29: nó có **giờ hẹn**
  bắt buộc (§6.5) và một đường tiếp nhận riêng, nên nó là kênh riêng. `work/findings.md` **F-005**
  là cái giá của việc bốn tài liệu còn nói *"bốn kênh"* sau ngày ấy.
- *Bắt khách `qr_table` khai số điện thoại.* Bác — quán không cần, và một ô bắt buộc không ai
  dùng là một ô khách bỏ dở giữa chừng.
- *Cho ca U-003 một đường "chuyển kênh" thay vì huỷ rồi gọi lại.* Bác — nó sinh ra một đơn thuộc
  **hai** kênh, và đối soát cuối ngày (§4.9) không cộng nổi một đơn như thế vào nguồn nào.

**Applies to:**
`docs/product/0-ba/ban-hang/02-kenh-ban.md` §2, §2.1–§2.4 · `quality/invariants.md` I-007, I-008 ·
`master_plan/shop-facts.md` §2, §6.5 · `docs/product/0-ba/ban-hang/07-pham-vi-mvp.md` §7.2 dòng 2.

---

### ADR-016 — Máy POS ở quầy là CỬA GHI DUY NHẤT, và quyền gắn với CHỖ ĐỨNG chứ không gắn chức vụ

**Decision:**
Mọi thao tác làm đổi **tiền** hoặc đổi **trạng thái** đi qua đúng **một** cửa: máy POS đặt ở quầy.
Người đứng quầy là người bấm: **duyệt** đơn khách tự gửi (§6.2) · **huỷ** đơn (§6.13, **U-004**) ·
**hoàn tiền** (§6.4, **S-3**) · **ghi nợ** lúc đóng phiên và **thu nợ** về sau (§6.14, **U-012**) ·
**ghép bàn** (§6.16, **U-013**) · bấm *"đã làm xong"* và *"đã bưng ra bàn"* cho bảng bếp (§5.4 —
**U-009**, **U-017**, **U-021**) · bấm cho đơn giao sang `Đang giao` lúc đơn **rời quán**
(**U-023**) · giữ và nhập lại **sổ giấy** sau khi mất điện (§6.11, **U-025**).

**Hai ngoại lệ đã chốt đích danh tên người khác**, và chỉ hai: **người đi giao** bấm *đã giao + đã
thu tiền* tại chỗ khách (§6.7); **chủ quán** bấm đổi giá hoặc đổi thành phần suất trên mặt quản
trị (§6.17).

**Quyền gắn với chỗ đứng, không gắn chức vụ.** Chủ quán không đứng quầy thì **nhờ người đứng quầy
bấm** (**U-004**, chốt 2026-08-30); chủ quán đang đứng quầy thì bấm được, vì lúc ấy họ *là* người
đứng quầy (ADR-028).

**Why:**
Đây là câu trả lời lặp lại **năm lần cho năm câu hỏi khác nhau**, trong bốn ngày khác nhau
(2026-08-30 → 2026-09-02, `docs/product/99-unknowns.md` → *Đã có lời giải*). Một câu trả lời lặp
lại năm lần là một **luật về cách quán vận hành**, không phải năm lời chốt rời rạc. Nó có nền vật
lý: quán chỉ có **một** máy POS, đặt ở quầy (§6.13).

Nó cũng là điều kiện để **I-012** có nghĩa. Một cái vết chỉ truy ngược được về *một người* khi số
cửa ghi là hữu hạn và đã biết tên; hai cửa ghi không ràng buộc nhau thì "ai bấm" thành câu hỏi
không ai trả lời được sau ba ngày.

**Rejected alternatives:**
- *Gắn quyền vào **chức vụ** (chủ quán / nhân viên).* Bác 2026-08-30 (`work/backlog.md` T-006):
  chủ quán ngồi ở nhà thì không còn ai huỷ được đơn, trong khi người đang đứng quầy nhìn thấy
  khách ngay trước mặt.
- *Đặt nút bấm ở ba trạm bếp.* Bác 2026-08-31 (**U-009**): *"bỏ bước ấy đi"*. Bếp đang tráng bánh
  không rảnh tay bấm máy. `work/findings.md` **F-013** là cái giá của việc bản xuất khẩu còn giữ
  nút ấy sau khi chủ quán đã bỏ.
- *Cho mặt quản trị ghi tiến độ.* Bác — ADR-011: ba mặt dùng chung một miền nghiệp vụ, và **chỉ
  POS được ghi**.

**Applies to:**
`docs/product/0-ba/ban-hang/` §1.5, §2.4, §4.6, §4.8, §5.4 · `quality/invariants.md` I-012 · ADR-011 ·
`master_plan/shop-facts.md` §6.2, §6.4, §6.7, §6.13, §6.14, §6.16, §6.17.

---

### ADR-017 — Sửa và huỷ một đơn KHÔNG bị chặn bởi trạng thái; POS quyết từng ca

**Decision:**
Một đơn **sửa được ở bất kỳ trạng thái nào** (**U-022**, chốt 2026-09-02) và **huỷ được kể cả khi
đã `Hoàn thành`** (**U-027**, chốt 2026-09-02). Không có mốc trạng thái nào chặn; **POS quyết theo
tình hình thực tế**, từng ca một.

Ba hệ quả đi kèm, và chúng là phần dễ đọc sai nhất:

- **Sửa KHÔNG phải một chuyển tiếp trạng thái.** Đơn đang ở đâu vẫn ở đó; cái đổi là món, số suất,
  tuỳ chọn. Vì thế sửa không nằm dưới **I-016** và không cần một dòng nào trong bảng §5.2.
- **Huỷ thì LÀ một chuyển tiếp**, nên bảng §5.2 có thêm dòng `Hoàn thành → Huỷ`, và §5.6 mất ca
  thứ hai trong danh sách bị từ chối.
- **Huỷ một đơn đã `Hoàn thành` gần như luôn kéo theo tiền.** Hàng đã tới tay khách và tiền có thể
  đã thu ⇒ lần huỷ ấy đi kèm **hoàn tiền** theo ADR-020, rơi vào **ngày hoàn**. Huỷ không phải
  đường vòng tránh luật hoàn tiền.

Mọi lần sửa và mọi lần huỷ **để lại vết** (ADR-024).

**Why:**
Chủ quán được hỏi **hai lần, hai ngày, hai câu tách nhau** — *sửa tới trạng thái nào* (2026-09-02,
lượt một) rồi *huỷ tới trạng thái nào* (2026-09-02, lượt hai) — và trả lời cùng một câu. Đó là
luật, không phải hai lời chốt rời (`master_plan/shop-facts.md` §6.19).

Phải hỏi **hai lần** vì lượt một chỉ nói chữ *sửa*. Đọc chữ *sửa* thành *huỷ* là đúng thứ
`work/findings.md` **F-004** cấm, nên vế huỷ ở lại thành **U-027** và mất thêm một lượt. Ghi lại ở
đây vì cái giá ấy đáng nhớ hơn lời chốt.

**Rejected alternatives:**
- *"Đơn đã xác nhận thì chỉ được huỷ rồi tạo lại, không được sửa."* Bác 2026-09-02: §6.19 nói
  **sửa chính đơn ấy**. Huỷ-rồi-tạo-lại làm mất lịch sử của đơn và sinh ra hai bản ghi cho một
  việc, nên đối soát cuối ngày đếm đôi.
- *Chặn cứng ở `Hoàn thành` cho cả sửa lẫn huỷ.* Bác — chủ quán cố ý **không** dựng hàng rào ở
  đây, và sản phẩm không được tự dựng hộ.
- *Suy vế huỷ ra từ lời chốt về sửa, ngay trong lượt một.* Bác vì lý do quy trình (F-004), và đó
  là quyết định đúng: lời chốt thật hoá ra **rộng hơn** cái suy ra sẽ viết.

**Applies to:**
`docs/product/0-ba/ban-hang/` §5.2, §5.6, §6 dòng 13 · `quality/invariants.md` I-016 ·
`master_plan/shop-facts.md` §6.19 · thay **GĐ-04**.

---

### ADR-018 — Món hết sau khi khách đã chọn: POS bàn với khách, không có luật tự động

**Decision:**
Khi một món hết sau lúc khách đã chọn, hệ thống **không tự thay thế** bằng món khác và **không tự
huỷ** dòng ấy. **Người đứng quầy nói chuyện với khách**, và quyết định ra **tại lúc thoả thuận
xong** (chủ quán chốt 2026-09-02, `master_plan/shop-facts.md` §6.20).

**Why:**
Đây là câu **3** của bảng mười câu §10 kế hoạch gốc, và nó từng là **GĐ-02** — một giả định đoán
rằng quán có một luật xử lý cứng. Lời chủ quán cho thấy giả định ấy đoán quán **chặt hơn quán
thật**: chủ quán cố ý để chỗ này cho con người, vì món hết là chuyện thương lượng, không phải
chuyện tra bảng.

**Rejected alternatives:**
- *Tự động thay bằng món tương đương.* Bác — máy không biết khách chịu đổi sang cái gì, và một
  suất bị đổi ngầm là một suất khách không gọi.
- *Tự động huỷ dòng ấy rồi báo khách.* Bác — khách có thể muốn đổi chứ không muốn bỏ, và huỷ ngầm
  làm hoá đơn hụt đi so với thứ khách nhớ mình đã gọi.

**Applies to:**
`docs/product/0-ba/ban-hang/06-ngoai-le.md` §6 dòng 5, §6.3 · `master_plan/shop-facts.md` §6.20 · thay **GĐ-02**.

---

### ADR-019 — Khách không trả được thì quán CHO NỢ, phiên vẫn đóng, và doanh thu tính NGÀY GHI NỢ

**Decision:**
Khách rời quán mà chưa trả tiền thì **quán cho nợ** (**U-007**, chốt 2026-08-31). Quầy **vẫn đóng
phiên**, và lúc đóng POS **bắt buộc ghi ai nợ và nợ bao nhiêu**. Doanh thu tính vào **ngày ghi
nợ**, không phải ngày thu được tiền (**U-012**, chốt 2026-08-31); **thu nợ cũ** về sau làm két
thừa nhưng **không** làm tăng doanh thu ngày thu.

**Why:**
`master_plan/shop-facts.md` §6.14. Cho nợ là chuyện có thật ở quán quen, nên chặn nó bằng phần mềm
là chặn một việc quán vẫn làm. Tính doanh thu vào **ngày ghi nợ** giữ được luật lớn hơn: **doanh
thu một ngày đã đối soát không bao giờ đổi về sau** (ADR-022).

⚠️ **Luật này NGƯỢC CHIỀU với hoàn tiền** (ADR-020: tính vào **ngày hoàn**, không phải ngày bán
gốc). Hai luật ngược chiều nhau nhưng cùng phục vụ một mục đích — không bao giờ phải sửa lại con
số của một ngày đã chốt sổ. Gộp chúng thành một câu là làm sai một trong hai.

**Rejected alternatives:**
- *Giữ phiên mở tới lúc khách trả.* Bác — cái bàn kẹt lại và không ai ngồi được (**I-003**), trong
  khi khách đã về từ lâu.
- *Tính doanh thu vào ngày thu được tiền.* Bác — doanh thu của một ngày đã đối soát sẽ đổi về sau,
  và ngưỡng lệch **0đ** của §4.9 mất nghĩa ngay hôm đó.
- *Không cho nợ.* Bác 2026-08-31 — quán vẫn cho nợ dù phần mềm nói gì.

**Applies to:**
`docs/product/0-ba/ban-hang/` §3.1.6, §4.7, §4.9, §4.10 · `quality/invariants.md` I-005, I-014 · ADR-012 ·
`master_plan/shop-facts.md` §6.14.

---

### ADR-020 — Hoàn tiền: CÓ, người đứng quầy vừa quyết vừa ghi vết, và tính vào NGÀY HOÀN

**Decision:**
Quán **có** hoàn tiền, và **không có luật cứng** về khi nào được hoàn — **người đứng quầy quyết
từng ca** theo tình hình thật (`master_plan/shop-facts.md` §6.4, chốt 2026-08-30). Cùng người ấy
**ghi vết**, không tách thành hai vai (**S-3**, chủ quán xác nhận 2026-08-30).

Mỗi lần hoàn để lại vết trả lời đủ **bốn** câu: hoàn **bao nhiêu** · cho **đơn nào** · **ai** bấm ·
**lý do** gì. Khoản hoàn trừ vào doanh thu **ngày hoàn**, không phải ngày bán gốc (**U-019** vế 2,
chốt 2026-09-01).

**Why:**
Chính vì **không có luật cứng** nên cái vết là thứ **duy nhất** giữ chỗ này khỏi thành lỗ thủng:
không có bảng điều kiện để đối chiếu thì phải có người đứng tên (**I-012**). Ô *lý do* bắt buộc ở
đây mà không bắt buộc ở thao tác khác cũng vì lẽ ấy.

Tính vào **ngày hoàn** cho ra hệ quả đáng giữ nhất của cả §4: **doanh thu một ngày đã đối soát
không bao giờ đổi về sau.** Đối soát ngưỡng 0đ (ADR-022) chỉ đứng được khi con số của hôm qua là
con số cuối cùng.

**Rejected alternatives:**
- *Trừ khoản hoàn vào **ngày bán gốc**.* Bác 2026-09-01 — nó viết lại doanh thu một ngày đã chốt
  sổ, nên mỗi lần hoàn là một lần phải đối soát lại quá khứ.
- *Dựng một bảng điều kiện "được hoàn khi…".* Bác — chủ quán cố ý không đặt luật ấy; tài liệu nào
  biến lời chốt này thành bảng điều kiện là hiểu ngược nó.
- *Tách người quyết và người ghi vết làm hai vai.* Bác 2026-08-30 (S-3) — quán không có đủ người,
  và tách ra thì cái vết chậm hơn cái quyết định.

**Applies to:**
`docs/product/0-ba/ban-hang/04-gia-thanh-toan.md` §4.8, §4.9, §4.10 · `quality/invariants.md` I-012, I-014 ·
`master_plan/shop-facts.md` §6.4 · ADR-017 (huỷ đơn đã `Hoàn thành` đi qua đây).

---

### ADR-021 — Giờ hẹn bắt buộc với `pickup` VÀ `phone_preorder`; `delivery` có quản lý trạng thái giao

**Decision:**
**Giờ khách cần hàng là bắt buộc**, và bắt buộc với **cả hai** kênh có hẹn — `pickup` **và**
`phone_preorder`, không riêng `pickup` (`master_plan/shop-facts.md` §6.5, chốt 2026-08-30).

`delivery` **có** quản lý trạng thái giao, không chỉ ghi nhận đơn (§6.7, chốt 2026-08-30): trạng
thái `Đang giao` **chỉ tồn tại ở đơn giao tận nơi**, không có ở kênh khác. **POS bấm `Đang giao`
lúc đơn RỜI QUÁN**; mốc kết thúc do **người đi giao** bấm tại chỗ khách, cùng lúc với *đã thu
tiền* (**U-023**, chốt 2026-09-01).

**Phí ship 0đ và không có đơn tối thiểu** (§6.12) — đây là một trong bốn ranh giới đã chốt của
§6.12, không phải một con số chờ điền.

**Rejected alternatives:**
- *Giờ hẹn chỉ bắt buộc với `pickup`.* Bác — kế hoạch gốc §10 câu 6 viết như vậy vì viết trước
  ngày `phone_preorder` thành kênh riêng; `shop-facts.md` §6.5 nói **cả hai**, và §2 của
  `CLAUDE.md` cho `shop-facts.md` thắng.
- *`delivery` chỉ ghi nhận đơn, không có trạng thái giao.* Bác 2026-08-30 — quán cần biết đơn nào
  đang trên đường, vì tiền của đơn ấy chưa về két mà vẫn là doanh thu (ADR-022).
- *Cho `Đang giao` xuất hiện ở mọi kênh mang đi.* Bác — `pickup` và `phone_preorder` khách tự tới
  lấy, không có ai đi giao để bấm.

**Applies to:**
`docs/product/0-ba/ban-hang/` §2.1, §3.2.1, §5.2 · `quality/invariants.md` I-007 ·
`master_plan/shop-facts.md` §6.5, §6.7, §6.12.

---

### ADR-022 — Doanh thu một ngày cộng từ ĐỦ hai nguồn; đối soát BA nguồn, ngưỡng lệch 0đ

**Decision:**
Doanh thu một ngày cộng từ **đủ hai** nguồn bán — bán **tại bàn** và bán **mang đi** — và không
khoản nào đứng ở cả hai (**I-014**).

Đối soát cuối ngày dùng **ba** nguồn, chia theo **phương thức**, không cộng gộp:

| Nguồn | Đối chiếu phần nào |
|---|---|
| Sổ giấy | toàn bộ — bản ghi tay độc lập của cả ngày |
| Tiền trong két | phần khách trả **tiền mặt** |
| **Tin nhắn báo có** | phần khách **chuyển khoản** (**U-019**, chốt 2026-09-01) |

**Ngưỡng lệch là 0đ** — lệch một đồng cũng phải tìm ra lý do. Một lần thu **chia được nhiều phương
thức**, và POS ghi rõ bao nhiêu tiền mặt, bao nhiêu chuyển khoản (**U-020**, chốt 2026-09-01,
`shop-facts.md` §6.18, **I-015**).

Hai mốc ngày, ngược chiều nhau và cả hai đã chốt: **nợ** tính ngày **ghi nợ** (ADR-019) · **hoàn
tiền** tính ngày **hoàn** (ADR-020).

**Why:**
Nguồn thứ ba tồn tại vì **két không giữ tiền chuyển khoản**. Quán có hai phương thức mà chỉ một đi
qua két; so doanh thu với mỗi *sổ giấy + két* thì phần VietQR không có gì để đối chiếu.

Chia theo phương thức chứ không cộng gộp là phần đắt nhất của quyết định này: một chỗ **thiếu** ở
két có thể bị một chỗ **thừa** ở ngân hàng che mất, và lúc đó ngưỡng 0đ không còn nghĩa gì.

**Rejected alternatives:**
- *Đối soát bằng hai nguồn (sổ giấy + két).* Bác 2026-09-01 — phần VietQR không có gì đối chiếu.
- *Cộng gộp ba nguồn rồi so đúng một con số.* Bác — lệch bù trừ nhau, ngưỡng 0đ thành hình thức.
- *Ngưỡng chấp nhận vài nghìn cho "sai số đếm tiền".* Bác — đây là cổng chất lượng mạnh nhất của
  cả dự án; một ngưỡng dương biến mọi lỗi nhỏ thành vô hình.
- *Bắt khách chọn đúng một phương thức cho một lần thu.* Bác 2026-09-01 (U-020) — chữ *"hoặc"* ở
  `shop-facts.md` §1 là lựa chọn của khách, không phải luật loại trừ.

**Applies to:**
`docs/product/0-ba/ban-hang/04-gia-thanh-toan.md` §4.6, §4.9, §4.10 · `quality/invariants.md` I-014, I-015 ·
`master_plan/shop-facts.md` §6.10, §6.18 · `docs/product/0-ba/ban-hang/07-pham-vi-mvp.md` §7.2 dòng 12.

---

### ADR-023 — Chủ quán đổi giá được NGAY giữa giờ bán; mốc khoá giá là TỪNG DÒNG; thành phần suất phải chờ hết buổi

**Decision:**
Bốn chiều đổi menu **không** cùng một luật, và ranh giới đi giữa **tiền** và **thành phần**:

- **Ba chiều TIỀN** — sửa giá, sửa phụ thu, bật/tắt món — sửa được **ngay giữa giờ bán**, hiệu lực
  **từ lúc lưu**, không phải chờ hết buổi (**U-014**, chốt 2026-09-01).
- **Chiều THÀNH PHẦN SUẤT** — phải **chờ hết buổi bán** (**U-016**, chốt 2026-09-01). Nhưng máy
  **chỉ nhắc một câu rồi vẫn cho lưu** (**U-018**, chốt 2026-09-01): luật *chờ hết buổi* là luật
  cho **người**, không phải hàng rào của máy.

**Mốc khoá giá là TỪNG LƯỢT GỌI, và sau 2026-09-02 là TỪNG DÒNG.** Lượt gọi trước mốc đổi giá giữ
giá cũ, lượt gọi sau mốc áp giá mới ⇒ **một hoá đơn phiên bàn được phép mang HAI mức giá** cho
cùng một món, và đó là kết quả **đúng** (**U-015**, chủ quán chấp nhận 2026-09-01).

**Sửa một dòng thì ĐẶT LẠI mốc khoá giá của chính dòng ấy**: dòng vừa sửa lấy **giá đang hiệu lực
lúc sửa** (**U-026**, chốt 2026-09-02). Hai điều đọc kèm: (1) luật gốc không đổi — một lần **đổi
giá** không bao giờ tự với ngược vào dòng đã tạo; cái đặt lại mốc là **thao tác cố ý của người
đứng quầy** trên đúng dòng đó. (2) Vết của lần sửa phải ghi **cả giá cũ lẫn giá mới**, nếu không
thì đối soát §4.9 không giải thích được chỗ lệch.

**Why:**
`master_plan/shop-facts.md` §6.17, §4.5, §6.19. Ba chiều tiền chỉ chạm **đơn mới**, nên đổi giữa
buổi không hại ai; đổi **thành phần suất** thì chạm việc **đang nằm ở bếp** — một suất đang tráng
dở bỗng đổi công thức là một suất không ai biết nó gồm gì.

**Rejected alternatives:**
- *Bắt cả bốn chiều chờ hết buổi.* Bác 2026-09-01 — *"không phải chờ đến hết buổi"*; nhớ bốn chiều
  thành một mốc duy nhất là làm sai đúng chiều đắt nhất.
- *Máy CHẶN hẳn việc sửa thành phần suất giữa giờ bán.* Bác 2026-09-01 (U-018) — máy chỉ nhắc.
  `quality/invariants.md` **I-011** bản đầu viết theo giả định "máy chặn" và đã phải **viết lại**
  ngay hôm sau; đó là bằng chứng vì sao câu này phải hỏi chứ không được suy.
- *Khoá giá theo lúc **mở phiên**.* Bác — nó xoá mất ca hai mức giá mà chủ quán vừa nói là đúng.
- *Dòng vừa sửa **giữ** giá cũ của lượt gọi.* Bác 2026-09-02 (U-026).

**Applies to:**
`docs/product/0-ba/ban-hang/` §3.3.1–§3.3.6, §4.4 · `quality/invariants.md` I-009, I-010, I-011, I-013 ·
`master_plan/shop-facts.md` §4.5, §6.17, §6.19.

---

### ADR-024 — Vết thao tác trong MVP là BẮT BUỘC, và phạm vi của nó là thao tác chạm TIỀN và chạm TRẠNG THÁI

**Decision:**
Câu **10** của §10 kế hoạch gốc — *"có cần lưu lịch sử thao tác của nhân viên ở MVP không?"* — trả
lời là **CÓ**, với một phạm vi đã khoanh:

- **Bắt buộc lưu vết:** mọi thao tác **chạm tiền** (danh sách tám thao tác ở **I-012**) và mọi lần
  **đổi trạng thái** một đơn, một phiên bàn, hay một việc trạm — kể cả lần **lùi** một mẻ (§5.4).
- **Mỗi vết trả lời bốn câu:** cái gì đổi · bao nhiêu · **ai** bấm · lúc **mấy giờ**. Hai chỗ đòi
  thêm: **hoàn tiền** phải có **lý do** (ADR-020), **sửa giá một dòng** phải có **cả giá cũ lẫn
  giá mới** (ADR-023).
- **KHÔNG thuộc MVP:** một nhật ký ghi **mọi** thao tác của nhân viên — mở màn hình, xem báo cáo,
  tìm kiếm. Nó không nằm trong mười bốn năng lực của §7.2, và đối soát cuối ngày không cần nó.

**Ai đã quyết, và ADR này gộp lời của ai.** Không có một câu trả lời duy nhất mang tên *"câu 10"*;
lời chốt nằm ở **ba** chỗ, cả ba đều là lời **chủ quán**: **S-3** (2026-08-30 — người đứng quầy vừa
quyết vừa **ghi vết** mỗi lần hoàn tiền) · **§6.10** (2026-08-30 — đối soát cuối ngày, ngưỡng lệch
**0đ**) · **U-019** (2026-09-01 — nguồn thứ ba của đối soát). BA-10 **gộp** ba lời ấy thành một
phạm vi và **không thêm gì**: phần *KHÔNG thuộc MVP* dưới đây là chỗ chưa ai hỏi, và nó được ghi ra
đúng như thế chứ không được chốt hộ.

**Why:**
Cái vết là **điều kiện tồn tại** của ngưỡng lệch 0đ (ADR-022). *"Lệch một đồng cũng phải tìm ra lý
do"* chỉ là một câu chữ nếu thao tác gây ra chỗ lệch không có tên người và không có giờ.

Phạm vi dừng ở *chạm tiền và chạm trạng thái* vì đó đúng là tập thao tác làm hai con số của buổi
tối lệch nhau. Mở rộng ra *mọi* thao tác thì thêm khối lượng mà không thêm một câu trả lời nào cho
buổi đối soát.

**Rejected alternatives:**
- *Không lưu vết gì ở MVP, để pha sau làm.* Bác — ngưỡng 0đ của §4.9 sập ngay ngày đầu chạy thật,
  và hai tuần đối soát đầu tiên là thứ không chạy lại được.
- *Lưu nhật ký toàn bộ thao tác của nhân viên.* **Không bác — chỉ là chưa ai chốt.** Ghi rõ ở đây
  để phiên sau không đọc ADR này thành *"đã quyết định là không bao giờ làm"*: nó nằm ở
  `docs/product/0-ba/ban-hang/07-pham-vi-mvp.md` §7.5 (*chưa ai cần tới*), và muốn đưa vào thì đi đường §7.8, không phải sửa
  ADR này.

**Applies to:**
`docs/product/0-ba/ban-hang/` §4.8, §4.9, §5.4, §7.2 dòng 12 · `quality/invariants.md` I-012 · ADR-016
(một cửa ghi là điều kiện để "ai bấm" trả lời được).

---
### ADR-025 — Phụ thu suất trứng là ×5, vì quả trứng LÊN GIÁ THEO NHÂN (S-1)

**Decision:**
Phụ thu của một suất trứng là **×5**, không phải ×4 ⇒ **suất trứng nhân thường = 25.000**, không
phải 24.000 (**S-1**, chủ quán xác nhận **2026-08-30**). Lý do là quả trứng **cũng lên giá theo
nhân**, đúng như bốn cái bánh của suất.

Cùng họ và cùng ngày chốt: **giá một suất giò = 9.000 + tiền 4 cái bánh theo nhân** (chủ quán chốt
2026-08-29). Cả hai đều là *giá tính từ thành phần*, đúng quy tắc gốc **giá một suất = tổng giá
các thành phần** (`master_plan/shop-facts.md` §4.6 quy tắc 1).

**Bảng giá `shop-facts.md` §4.3 KHÔNG đổi một con số nào** khi S-1 được xác nhận — nó đã viết theo
×5 từ đầu. Cái đổi là **tư cách** của con số ấy: từ *suy ra* thành *đã chốt*.

**Why:**
S-1 nằm ở `master_plan/shop-facts.md` §7.2 (*chỗ suy ra chưa xác nhận*) cho tới 2026-08-30, tức nó
là **suy luận của phiên**, không phải lời chủ quán nói thẳng. Một con số tiền đứng ở tư cách suy ra
là chỗ nguy hiểm nhất trong cả tài liệu: nó **đúng hình dạng** một dữ kiện đã chốt và không có gì
phân biệt được, cho tới lúc thu sai tiền của khách.

Câu kiểm chứng hỏi được vì nó hỏi **về cái quán**: *"một suất trứng nhân thường bán 25.000 hay
24.000?"* — không hỏi *"phụ thu nhân với mấy?"*. Bài học ấy về sau thành luật chung ở §7.2 sau khi
**S-4** phải hỏi lại lần hai (`work/findings.md` F-004).

**Rejected alternatives:**
- *Phụ thu ×4 — quả trứng là một thành phần giá cố định.* Bác 2026-08-30 bởi chính chủ quán.
- *Để con số ở tư cách "suy ra" và đi tiếp.* Bác — mọi bảng giá và mọi ca kiểm ở §4.8 đứng trên
  nó; một con số tiền không được phép đứng ở tư cách suy ra.

**Applies to:**
`master_plan/shop-facts.md` §4.2, §4.3, §4.6, §7.1, §7.2 · `docs/product/0-ba/ban-hang/04-gia-thanh-toan.md` §4.1–§4.3 ·
`quality/invariants.md` I-013 · toàn bộ `prompt/BA/` (pointer đã sửa cùng ngày, T-004).

---

### ADR-026 — Vòng đời công việc trạm BỎ `Đang làm` và giữ `Đã làm xong, còn ở bếp` thay vào

**Decision:**
Vòng đời **công việc trạm** (`docs/product/0-ba/ban-hang/05-vong-doi.md` §5.4) **không có** trạng thái `Đang làm`. Trạng thái
giữa của nó là **`Đã làm xong, còn ở bếp`** — bếp làm ra rồi nhưng chưa bưng ra bàn.

⇒ Bảng ở quầy có **BỐN** con số cho một bàn, không phải ba: cần · chưa làm · **đã làm xong còn ở
bếp** · đã bưng ra bàn. Cả **hai** mốc — *đã làm xong* và *đã bưng ra bàn* — do **người đứng quầy
bấm trên POS** (ADR-016, U-009 + U-017 + U-021); ba trạm bếp không bấm gì.

Bấm nhầm *"đã làm xong"* một mẻ thì **lùi được**: `Đã làm xong, còn ở bếp` ⇒ `Chưa làm`, và
**không có mốc thời gian cứng** nào chặn (**U-024**, chốt 2026-09-01). Mỗi lần lùi để lại vết
(ADR-024).

**Why:**
Hai lời chốt cộng lại, và một mình lời nào cũng chưa đủ:

1. **U-009 (2026-08-31): chủ quán bỏ mọi nút bấm ở ba trạm bếp** — *"bỏ bước ấy đi"*. Sau lời ấy
   **không còn nguồn nào** nói được cho máy biết bếp *bắt đầu* làm lúc nào. Một trạng thái không ai
   cập nhật được thì **hại hơn là không có**: nó luôn sai và không ai biết nó sai.
2. **S-4 (2026-09-01): bánh gấp xong CÓ nằm chờ thật** — chờ đủ đĩa, chờ người rảnh tay bưng, chờ
   món khác của cùng bàn. Ba lý do ấy do **chủ quán tự kể ra**, không ai gợi ý. ⇒ *làm xong* và
   *ra bàn* là **hai** việc khác nhau, nên cái chỗ trống mà `Đang làm` bỏ lại **có một trạng thái
   thật để điền vào**.

Nói cách khác: `Đang làm` bị bỏ vì **không ai bấm được nó**, còn `Đã làm xong, còn ở bếp` được
giữ vì **nó có thật trong bếp**. Đây là quyết định BA-07 để lại và BA-10 ghi thành ADR.

**Rejected alternatives:**
- *Giữ `Đang làm` và để POS suy ra.* Bác — quầy không nhìn thấy bếp bắt đầu lúc nào, và §7.2 của
  `shop-facts.md` ghi rõ bài học: hỏi về **cái quán** thì được trả lời, hỏi về **cái bảng trong
  máy** thì không.
- *Gộp *làm xong* và *ra bàn* thành một mốc.* Bác 2026-09-01 bởi chính lời chủ quán (S-4 vế 1) —
  gộp lại thì bảng quầy còn ba con số và bánh nằm chờ trở thành vô hình.
- *Để ba trạm bếp tự bấm.* Bác 2026-08-31 (U-009). `work/findings.md` **F-013** là cái giá của
  việc `master_plan/prompt-fullstack.md` còn thiết kế nút ấy sau khi chủ quán đã bỏ.
- *Không cho lùi một mẻ đã bấm nhầm.* Bác 2026-09-01 (U-024) — *"tuỳ theo thực tế để POS quyết
  định"*. **I-016** không phải sửa một chữ khi §5.4 thêm dòng ấy: nó khoá luật *chỉ đi theo bảng*,
  không khoá một danh sách ca cố định.

**Applies to:**
`docs/product/0-ba/ban-hang/05-vong-doi.md` §5.4, §5.6 · `master_plan/shop-facts.md` §5.4 · `quality/invariants.md` I-016 ·
**BA-12** (`docs/product/0-ba/ban-hang/03-lat-cat.md` §3.4 dựng bảng quầy — đọc **S-5** ở `shop-facts.md` §7.2 trước, vì
*bấm "đã bưng ra bàn" theo đơn vị nào* mới chỉ là chỗ **suy ra**).

---

### ADR-027 — Ghép bàn là MỘT phiên và MỘT hoá đơn, và chỉ ghép được sang bàn TRỐNG

**Decision:**
Ghép bàn là chuyện có thật ở quán, và hệ thống làm nó bằng **một phiên gắn nhiều bàn**, ra **một**
hoá đơn (**U-006**, chốt 2026-08-31). Câu *"một bàn một phiên"* đọc lại thành *"một bàn thuộc
**nhiều nhất một** phiên chưa thanh toán"* (**I-001**).

**Người đứng quầy bấm ghép, trên POS**, và **chỉ ghép được khi bàn kia còn TRỐNG** (**U-013**,
chốt 2026-08-31).

**Why:**
`master_plan/shop-facts.md` §6.16. Vế thứ hai đóng luôn ca đáng sợ nhất mà câu hỏi này mở ra:
**không bao giờ có việc gộp hai hoá đơn đã có tiền trong đó.** Ca ấy bị đóng bằng một **quyết định
nghiệp vụ**, không phải bằng một thiết kế khéo — và đó là cách rẻ nhất để đóng nó.

**Rejected alternatives:**
- *Cho ghép hai bàn đều đang có phiên, rồi gộp hai hoá đơn.* Bác 2026-08-31 — gộp hai hoá đơn đã
  có lượt gọi và có thể đã thu một phần là chỗ **thu thiếu tiền** dễ xảy ra nhất trong cả sản phẩm.
- *Mỗi bàn giữ một hoá đơn riêng rồi cộng tay lúc thu.* Bác — **I-002** tính tiền theo **phiên**,
  không theo bàn và không theo lượt gọi.

**Applies to:**
`docs/product/0-ba/ban-hang/` §3.1.7, §5.3 · `quality/invariants.md` I-001, I-002 ·
`master_plan/shop-facts.md` §6.16 · `docs/product/0-ba/ban-hang/07-pham-vi-mvp.md` §7.2 dòng 4.

---

### ADR-028 — Năm trạm làm việc; chủ quán đứng quầy vẫn giữ vai chủ quán

**Decision:**
Nhân viên **có** phân vai theo trạm (**U-001**, chốt 2026-08-30). **Năm** trạm: **quầy** · **tráng
bánh** · **gấp bánh** · **lấy canh** và **dọn bàn** — hai trạm cuối do **chung một người** làm
(`master_plan/shop-facts.md` §3).

**Chủ quán thỉnh thoảng đứng quầy, và vẫn giữ vai chủ quán** (**U-002**, chốt 2026-08-30). Hai
quyền đi theo hai thứ khác nhau, và không được trộn:

- Quyền của **người đứng quầy** (duyệt, huỷ, hoàn tiền, ghi nợ, ghép bàn, bấm bảng bếp) đi theo
  **chỗ đứng** — ai đang ở quầy thì có, kể cả chủ quán (ADR-016).
- Quyền của **chủ quán** (đổi giá, đổi thành phần suất trên mặt quản trị) đi theo **con người** —
  đứng ở đâu cũng có, và người đứng quầy **không** tự có nó (ADR-023).

**Why:**
`master_plan/shop-facts.md` §3, nhật ký §7.1 ngày 2026-08-30. Phân biệt hai chiều gắn quyền là thứ
giữ cho **U-004** (*chủ quán không đứng quầy thì nhờ người đứng quầy bấm huỷ*) và **§6.17** (*chỉ
chủ quán đổi giá*) cùng đúng một lúc mà không mâu thuẫn.

**Rejected alternatives:**
- *Nhân viên không phân vai — ai cũng làm mọi việc.* Bác 2026-08-30 (U-001).
- *Coi chủ quán là "một nhân viên nữa có thêm quyền".* Bác — mặt quản trị biến mất và ADR-011 mất
  chỗ đứng: ba mặt của sản phẩm phân biệt nhau đúng bằng vai này.
- *Tách "lấy canh" và "dọn bàn" thành hai người.* Bác — quán không có đủ người; đây là dữ kiện,
  không phải lựa chọn thiết kế.

**Applies to:**
`docs/product/0-ba/ban-hang/01-actors-pham-vi.md` §1.3, §1.5 · `master_plan/shop-facts.md` §3 · ADR-011, ADR-016 ·
`docs/product/0-ba/ban-hang/07-pham-vi-mvp.md` §7.2 dòng 6 (nổ việc cho **đúng năm trạm**).

---

### ADR-029 — Suất "đem về" của khách ĐANG NGỒI BÀN thuộc phiên bàn, không sinh đơn mang đi

**Decision:**
Đơn mang đi **không** dùng chung bảng gom việc với bàn (**U-010**, chốt 2026-08-31). Nhưng khách
**đang ngồi bàn** gọi thêm một suất **đem về** thì suất ấy thuộc **phiên bàn** đang mở, kèm note
**"đem về"** phải rõ ràng — nó **không** sinh ra một đơn mang đi riêng.

**Why:**
`master_plan/shop-facts.md` §6.15. Người khách ấy trả tiền **một lần**, cho **một** hoá đơn, đúng
lúc đóng phiên. Tách suất đem về ra thành đơn `pickup` riêng là tạo **hai đơn vị thanh toán cho
một người đang ngồi trước mặt** — và quầy sẽ quên một trong hai.

Note *"đem về"* phải rõ vì nó đổi **việc của bếp** (gói mang đi thay vì bày đĩa), dù không đổi gì
ở phần tiền.

**Rejected alternatives:**
- *Sinh một đơn `pickup` riêng cho suất đem về.* Bác 2026-08-31 — **I-006** và **I-002** cùng cấm:
  tính tiền theo phiên bàn, và suất đem về của khách ngồi bàn không phải một đơn vị thanh toán độc
  lập.
- *Cho đơn mang đi dùng chung bảng gom việc với bàn.* Bác — bảng bàn gom theo **bàn**, đơn mang đi
  không có bàn để gom vào.

**Applies to:**
`docs/product/0-ba/ban-hang/` §2.1, §3.1.4 · `quality/invariants.md` I-006, I-007 ·
`master_plan/shop-facts.md` §6.15.

---

### ADR-030 — Đơn trả trước nhận TIỀN MẶT hoặc VietQR, và POS xác nhận vào lúc NHẬN TIỀN

**Decision:**
Đơn trả trước nhận đúng **hai** phương thức — **tiền mặt** hoặc **VietQR** — không có phương thức
thứ ba (**U-005**, chốt 2026-08-31). **POS xác nhận vào lúc NHẬN TIỀN**, không phải lúc khách bấm
chọn *"trả trước"*.

**Người đứng quầy là người duy nhất nói được câu *"đã nhận tiền"***, vì mã **VietQR là mã TĨNH**:
không có báo có tự động chạy về máy, nên máy không tự biết tiền đã về.

**Why:**
`master_plan/shop-facts.md` §6.3. Khoảng cách giữa *khách bấm chọn trả trước* và *tiền thật sự về*
là chỗ đơn được đẩy xuống bếp trong khi chưa ai trả đồng nào. Mã tĩnh làm khoảng cách ấy không tự
đóng lại được, nên nó phải đóng bằng **một người**.

Đây cũng là gốc của lời chốt sau này ở **GĐ-03** (khách nói đã chuyển khoản mà quầy chưa thấy báo
có): quầy bàn với khách và chọn một trong hai đường đã có — ghi **nợ** (ADR-019) hoặc **chờ tin
nhắn** (ADR-022).

**Rejected alternatives:**
- *Coi "khách bấm trả trước" là đã trả.* Bác — mã tĩnh, không có báo có tự động; đây là ca thu
  thiếu tiền rẻ nhất để tạo ra và đắt nhất để phát hiện.
- *Dùng cổng thanh toán online có webhook báo có.* Bác — ngoài phạm vi (`docs/product/0-ba/ban-hang/07-pham-vi-mvp.md` §7.4),
  và nó đổi cách quán nhận tiền chứ không chỉ đổi phần mềm.

**Applies to:**
`docs/product/0-ba/ban-hang/` §4.6, §4.7, §6.3 · `quality/invariants.md` I-012, I-015 ·
`master_plan/shop-facts.md` §6.3 · GĐ-03 (đã thay bằng quy tắc, §6.21).

---

### ADR-031 — Ba mảng quản trị được PHÉP làm, nhưng đi SAU luồng bán hàng

**Decision:**
**Không** mảng nào trong ba mảng quản trị — **nguyên liệu · con người · tài chính** — phải chạy
cùng **bản bán hàng đầu tiên** (**U-030**, chủ quán chốt 2026-09-02). Nguyên văn: *"không mảng nào
cần chạy với bán hàng. Bán hàng xong chạy được thì để chạy trước."*

Đây là một quyết định về **THỨ TỰ**, không phải một lần loại bỏ. Ranh giới §1.6 vẫn **mở**: ba mảng
ấy vẫn *được phép làm* (chủ quán chốt 2026-09-01, xác nhận lại 2026-09-02).

**Phân vai với ADR-013, vì hai mục dễ bị đọc chồng lên nhau:** ADR-013 nói **viết** nội dung admin
**vào đâu** (mục riêng có nhãn ở mỗi tài liệu). ADR này nói ba mảng ấy **đứng đâu trong thời gian**.

**Why:**
Hai lý do độc lập cùng chỉ một hướng, và trước 2026-09-02 chỉ có lý do thứ nhất:

1. **Lý do của tài liệu:** `docs/product/0-ba/ban-hang/07-pham-vi-mvp.md` §7.2 có một điều kiện vào cửa — *§1–§6 đã mô tả nó* —
   mà §2 tới §6 **chưa có một quy tắc nghiệp vụ nào** cho ba mảng ấy. Một hạng mục MVP không trỏ
   được về mô tả nào là một hạng mục không ai làm được.
2. **Lý do của chủ quán:** họ vừa nói thẳng là **không cần** chúng ở bản chạy đầu.

⇒ **Hệ quả cho việc xếp lịch:** ADM-01…ADM-52 ở `work/backlog_done/admin-questions.md` §2 nay có một mốc để xếp
quanh — không phải *"chưa biết bao giờ"* mà là *"sau khi luồng bán hàng chạy được"*.

**Rejected alternatives:**
- *Xếp ba mảng vào `docs/product/0-ba/ban-hang/07-pham-vi-mvp.md` §7.4 (**đã quyết định không làm**).* Bác — chủ quán vừa mở
  ranh giới cho chúng **hai lần**; §7.4 sẽ nói ngược lại lời họ.
- *Xếp vào §7.5 (**chưa ai cần tới**).* Bác — **có** người cần, chỉ là cần **sau**.
- *Mở ADM-01…ADM-52 thành task ngay bây giờ.* Bác — một task mở trước khi có luật nghiệp vụ là
  một task sẽ phải viết lại; điều kiện vào cửa §7.2 **không đổi** vì lời chốt này.

**Applies to:**
`docs/product/0-ba/` §1.6, §7.6 · `docs/product/1-system-design/architecture.md` §14 · `master_plan/shop-facts.md` §8 ·
`work/backlog_done/admin-questions.md` §2 · ADR-013.

**SỬA ĐỔI 2026-09-29 (ADR-068):** chủ repo mở thi công **lược đồ** admin cho phần đã đủ luật, trước
khi luồng bán hàng chạy được. Chữ *"sau"* ở trên còn nguyên cho pha 3 · pha 4 của admin và cho mọi
phần còn chờ lời chủ quán.

---

### ADR-032 — Cổng "một mã, hai chỗ, hai trạng thái" chạy Ở MỌI LƯỢT, không nằm trong `verify.sh`

**Ngày:** 2026-09-03 · **Trạng thái:** Accepted · **Người quyết:** phiên BA-13

**Decision:**
Phép kiểm *"cùng một mã định danh xuất hiện ở hai chỗ với hai trạng thái khác nhau"* sống ở
`scripts/check-doc-status.sh`, được `scripts/gate.sh` gọi **vô điều kiện** ngay sau
`check-links.sh` (Gate 1c) — **không** đặt trong `scripts/*.test.sh`.

**Why:**
`work/backlog.md` BA-13 đề xuất hai chỗ: một `scripts/*.test.sh`, hoặc một bước trong
`check-links.sh`. Chỗ thứ nhất **không chạy được vào đúng lượt sinh ra lỗi**: `gate.sh` bỏ qua
`verify.sh` khi thay đổi chỉ chạm tài liệu (ADR-005), mà lỗi loại này **chỉ sinh ra trong lượt chỉ
đổi tài liệu** — đóng một unknown là sửa mấy file `.md`. Một cổng chấm tài liệu mà ngủ đúng vào
lượt tài liệu đổi thì nó không phải cổng, nó là một bài test chạy nhờ.

Không nhét vào `check-links.sh` vì file ấy trả lời một câu khác — *đường dẫn có mở được không* —
và trộn hai câu vào một script làm cả hai khó đọc. Một script riêng, một dòng riêng ở `gate.sh`,
một dòng riêng ở `CLAUDE.md` §5.

**Điều kiện dựng cổng đã đủ, không phải "cho chắc":** CLAUDE.md §3.8 đòi cùng một vấn đề trả giá
**hai** lần. `work/findings.md` F-015 đã đo hai lần — 2026-09-02 (ba chỗ, BA-10) và 2026-09-03
(chỗ thứ tư, BA-11) — và chính F-015 viết sẵn câu *"lần hai thì dựng cổng"*.

**Ba phép so, và vì sao KHÔNG có phép thứ tư:**
Phép A (mã `U-XXX` đã đóng bị kể như còn treo) · phép C (một chuyển tiếp bảng §5 ghi là hợp lệ bị
phủ định ngay cạnh) · phép D (dòng `GĐ-XXX` ở bảng tổng hợp vs `Trạng thái:` trong thân).
Phép **B** — *"mọi ngôn ngữ còn-mở phải trỏ tới một thứ đang mở"* — đã viết, chạy thử, và **bỏ**:
nó ra **11 báo động trên cây ngày 2026-09-03 và cả 11 đều giả**. Một cổng kêu sai 11 lần là cổng
bị gỡ (F-018). Ca mà phép B định phủ — câu hỏng **không mang mã nào** — đã được phép C phủ bằng
đường khác.

**Alternatives rejected:**
- *Chép câu `awk` của F-015 làm cổng.* Bác — chính F-015 đo lại và nó bắt **2/4** chỗ: một chỗ lọt
  vì tài liệu **gói dòng** làm cụm khoá bị cắt đôi giữa hai dòng, một chỗ lọt vì nó **không mang
  mã**. Một bộ lọc viết cùng lúc với các ca đã biết thì nó tả **các ca ấy**, không tả **loại lỗi**
  (F-017, F-018). Script này vì thế **gộp khối trước khi chấm**, không đọc theo dòng.
- *Chấm cả `work/` và `prompt/`.* Bác — ở đó một câu đã hỏng được **trích dẫn làm bằng chứng**,
  đúng lý do Gate 1b cũng ngoảnh mặt khỏi hai thư mục ấy. Chấm chúng là đánh thuế lên đúng việc ta
  muốn người ta làm.
- *Không có đường ngoại lệ.* Bác — `scripts/check-doc-status.ignore` giữ chỗ trích dẫn cố ý, và
  một dòng ignore **không còn khớp gì** thì gate ĐỎ (cùng luật với `check-links.ignore`): ignore
  hết hạn phải gỡ, không được nằm lại làm nợ vô hình.

**Cái giá, viết ra để đừng ai ngạc nhiên:**
Ba phép đều là **heuristic ngôn ngữ**, không phải chứng minh. Chúng bỏ sót được, và chúng báo giả
được — vế *"khối này có nói lời chốt không"* là thứ duy nhất tách một câu đang sai khỏi một mục kể
lại lịch sử, và nó dựa vào cách viết. Cổng này **không** thay bước `grep -rn` của CLAUDE.md §7.2;
nó chỉ bắt lại phần mà bước ấy quên.

**Applies to:**
`scripts/check-doc-status.sh` · `scripts/check-doc-status.test.sh` ·
`scripts/check-doc-status.ignore` · `scripts/gate.sh` · `CLAUDE.md` §5 ·
`work/findings.md` F-015, F-021, F-022 · ADR-005.

---

### ADR-033 — Pha 1 có kế hoạch riêng ở `master_plan/`, mã bước là `P1-XX`, và đầu ra đi vào file MỚI cạnh `architecture.md`

**Trạng thái:** Đã chốt 2026-09-03 (T-048). Chủ repo yêu cầu trong phiên: *"BA về cơ bản đã xong,
pha tiếp theo sẽ là system design, hãy làm master plan cho system design thật kĩ và cẩn thận từng
bước"*.

**Decision:**
Ba quyết định, và cả ba đều là quyết định về **hình dạng**, không phải về nội dung pha 1.

1. **Kế hoạch pha 1 là một file MỚI ở `master_plan/`:**
   `master_plan/SD_master_plan_banh_cuon_ba_thanh.md`. Nó là *đầu vào* của pha, đúng chỗ mà
   `CLAUDE.md` §2 dành cho `master_plan/`, và nó **không sở hữu sự thật nào** — cùng vai với
   `master_plan/BA_initial_plan_banh_cuon_ba_thanh.md` ở pha 0.
2. **Mã của mỗi bước là `P1-01`…`P1-12`, không phải `SD-01`…**
3. **Đầu ra pha 1 đi vào file mới trong `docs/product/1-system-design/`, một chủ đề một file**;
   `architecture.md` giữ nguyên §1–§14 và chỉ được sửa **tại chỗ** ở những dòng sai.

Kèm hai luật cho bảng bước, vì chúng là chỗ kế hoạch pha 0 đã trả giá:

- **Bảng bước KHÔNG có cột *Trạng thái*.** Owner của *Tasks* là `work/backlog.md` (`CLAUDE.md` §2).
- **Mười hai bước KHÔNG đổ vào *Ready* cùng lúc**; mỗi bước tạo entry lúc nhận việc.
  *(Vế **entry** đã đổi 2026-09-04 — xem khối **SỬA ĐỔI** cuối mục này. Vế ***Ready*** thì không
  đổi một chữ nào, và nó mới là vế mang lý do.)*

**Why:**

*1 — vì sao một file mới, không sửa bản nháp.* `master_plan/phase_1_system_design_banh_cuon_ba_thanh.md`
đã bị banner hoá 2026-09-03 (ADR-014, khối *SỬA ĐỔI*) với đúng một câu: **"Không sửa ở đây"**. Nó
giữ `I1`–`I8`, bản đã bị `I-001`…`I-018` thay. Viết kế hoạch mới **vào** nó là hồi sinh một bản sao
cũ hơn owner thật — đúng F-001, và là kết cục mà ADR-014 đã cân nhắc rồi bác.

*2 — vì sao `P1-XX` chứ không `SD-XX`.* Bản nháp ấy dùng `SD-01`…`SD-07` làm **mã quyết định** (§1)
**và** `SD-01`…`SD-10` làm **mã task** (§7) — hai nghĩa cho một mã, trong cùng một file, với nội
dung khác nhau (ví dụ `SD-02` là *"một phiên bàn là một đơn vị tính tiền"* ở §1 và *"chốt các
invariant liên quan đến tiền"* ở §7). Đặt thêm một nghĩa thứ ba là dựng đúng cái bẫy mà repo này đã
ghi **ba** lần trong ba ngày: F-015 (một mã, hai chỗ, hai trạng thái) · F-021 (bảng nói ngược thân)
· F-022 (hai mục đã chốt trả lời khác nhau). `P1-` còn đọc được ngay là *pha 1*, khớp trục **pha**
mà ADR-014 đã chọn cho `docs/product/`.

*3 — vì sao file mới chứ không viết thêm vào `architecture.md`.* Ba lý do, xếp theo sức nặng:
**(a)** số mục của nó bị ghim: ADR-012 gọi *Nợ* = §12, ADR-013 gọi *admin* = §14, nên chèn mục mới
vào giữa là làm sai hai ADR mà `grep` không bắt được — đúng lý lẽ ADR-014 đã dùng để giữ số §1–§8.
**(b)** nó đã 592 dòng, và `work/findings.md` **F-014** đã xảy ra **năm** lần trên đúng loại file
dùng chung như thế; pha 1 có ba bước chạy song song được (P1-04 · P1-05 · P1-06). **(c)** một file
một chủ đề là hình dạng mà `docs/product/0-ba/ban-hang/` đang chạy đúng.

*Hai luật kèm theo.* Cột *Trạng thái* trong kế hoạch pha 0 (§11) và dòng `- [x]` trong
`work/backlog.md` là **hai bản của một sự thật**, và bản trong kế hoạch không bao giờ được cập nhật
— F-001 ở dạng nhẹ nhất của nó. Còn *Ready* thì `scripts/brief.sh` cắt ở **sáu** mục: mười hai dòng
đổ vào đó đẩy bảy dòng ra khỏi tầm nhìn của mọi phiên mới, đúng cơ chế đã làm `U-011` và `BA-12`
vô hình (**F-012**).

**Rejected alternatives:**
- *Sửa thẳng vào bản nháp pha 1.* Bác — banner của nó viết *"Không sửa ở đây"*, và lý lẽ đầy đủ ở
  ADR-014 khối *SỬA ĐỔI 2026-09-03*.
- *Không viết kế hoạch, cứ mở task pha 1 theo nhu cầu.* Đó là cách pha 0 **không** chạy, và pha 0
  chạy được: `BA_initial_plan…md` §11 là thứ giữ thứ tự BA-01→BA-13 suốt mười ngày. Pha 1 có ba
  chỗ đang bị chặn (U-031 · U-032 · S-5) và hai chỗ đang sai (F-023 · F-024); không có bản đồ thì
  mỗi phiên tự đoán một thứ tự và cả năm chỗ đó đều có cơ hội bị bước qua.
- *Dùng lại `SD-XX` và chấp nhận trùng, vì bản nháp "không sở hữu gì".* Bác — *không sở hữu sự
  thật* không có nghĩa là *không ai đọc*: `docs/product/00-index.md` mục *Pha 1* vẫn kể tên nó, nên
  nó vẫn được mở ra đọc. Trùng mã không làm cổng nào đỏ; nó chỉ làm người đọc sai, tức là đúng loại
  lỗi đắt nhất của repo này.
- *Đổ cả mười hai bước vào `work/backlog.md` ngay hôm nay.* Bác — F-012, và thêm một lý do thực
  dụng: bước P1-07 và P1-09 chờ **BA-12**, nên entry viết hôm nay sẽ mang những dòng *Constraints*
  chết trước khi ai nhận việc (cùng họ với F-013 · F-017).

**Applies to:**
`master_plan/SD_master_plan_banh_cuon_ba_thanh.md` (mới) · `docs/product/00-index.md` bảng *Pha 1* ·
`work/backlog.md` (T-048, P1-01) · `work/findings.md` **F-023**, **F-024** (mới) ·
`docs/product/99-unknowns.md` **U-032** (mới) · ADR-014 (bản nháp ở lại `master_plan/`) ·
ADR-012 · ADR-013 (số mục §12, §14 bị ghim) · `docs/product/1-system-design/architecture.md` (chỉ
sửa tại chỗ, không đánh số lại).

**SỬA ĐỔI 2026-09-04 — mô tả của cả mười hai bước được viết TRƯỚC, ở một file riêng (ADR-034)**

Luật thứ hai ở trên gộp hai thứ vào một câu: *mô tả* và *dòng trạng thái*. Chủ repo yêu cầu
2026-09-04 một sổ task riêng cho pha 1, và lượt T-049 tách hai thứ ấy ra:

- **Mô tả** cả mười hai bước viết **trước**, ở `work/backlog_done/backlog_SD.md`.
- **Dòng trạng thái** vẫn chỉ tạo lúc nhận việc, vẫn ở `work/backlog.md` → *Ready*.

Lý do của luật cũ **không mất**: thứ phải giữ là danh sách *Ready* mà `scripts/brief.sh` in ra, và
nó vẫn được giữ nguyên. Chi tiết ở **ADR-034**.

---

### ADR-034 — Pha 1 có sổ task riêng `work/backlog_done/backlog_SD.md`, và nó giữ MÔ TẢ trong khi `work/backlog.md` giữ TRẠNG THÁI

**Trạng thái:** Đã chốt 2026-09-04 (T-049). Chủ repo yêu cầu trong phiên: *"make me a backlog_SD
file for design system based on at least master plan design system and
`docs/product/1-system-design/architecture.md` and other as well"*.

**Decision:**
Ba câu, và ranh giới giữa chúng là thứ quyết định file nào được sửa khi có việc mới:

| File | Sở hữu | Không được giữ |
|---|---|---|
| `work/backlog.md` | **trạng thái** mọi task, kể cả `P1-XX`: *Ready* · *In Progress* · *Done* | mô tả dài của `P1-XX` |
| `work/backlog_done/backlog_SD.md` | **mô tả** mười hai bước pha 1: vì sao có bước, hỏng thì mất gì, mười bước chạy thế nào, bẫy | một dòng trạng thái nào |
| `master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §6 | **thứ tự · mức · đầu ra kiểm chứng được** | mô tả và trạng thái |

Kèm ba luật:

1. **Mô tả cả mười hai viết trước; dòng trạng thái chỉ tạo lúc nhận việc.** Đây là chỗ sửa vế
   *entry* của ADR-033 (khối *SỬA ĐỔI 2026-09-04* ở mục ấy).
2. **Bước xong thì entry ở lại `work/backlog_done/backlog_SD.md`** kèm một dòng *Xong ngày…*; dòng `- [x]` đi
   vào `work/backlog.md` → *Done*. Không có mục *đã xong* riêng ở sổ pha 1.
3. **Ranh giới giữa hai sổ là *pha*, không phải *độ dài*.** Task không thuộc pha 1 vẫn viết đủ ở
   `work/backlog.md`.

**Why:**

*1 — vì sao KHÔNG viết mười hai entry vào `work/backlog.md`.* File ấy đã **4.600+ dòng**, và mười
hai entry của pha 1 sẽ cộng thêm khoảng 800. Nặng hơn con số: nó là file mà **mọi** phiên đều sửa,
và `work/findings.md` **F-014** đã xảy ra **năm** lần trên đúng loại file dùng chung như thế — riêng
trong hai ngày 2026-09-03 và 2026-09-04, ba phiên (T-048, BA-12, T-049) cùng chạm nó.

*2 — vì sao KHÔNG để trạng thái ở file mới.* `scripts/brief.sh` đọc `work/backlog.md` để in
*Ready* · *In Progress* vào **mọi** phiên mới (**ADR-002**). Một dòng trạng thái viết ở
`work/backlog_done/backlog_SD.md` là một dòng **không phiên nào thấy** — đúng họ lỗi **F-012**, nơi một mục nằm
ngoài tầm brief trở thành vô hình kể từ dòng đầu tiên nó được viết ra. Sửa `brief.sh` để đọc thêm
một file là một task khác, có ca kiểm riêng; ADR này **không** làm việc đó.

*3 — vì sao viết trước cả mười hai, ngược với ADR-033.* Lý do gốc của luật cũ là **danh sách
*Ready* bị cắt ở sáu mục**, không phải chỗ cất mô tả. Tách hai thứ ra thì giữ được cả hai: brief
vẫn chỉ thấy những bước nhận được ngay, còn người đọc thấy hết đường đi của pha trong một file. Cái
được thêm là thứ pha 0 không có: BA chạy mười ngày với mười ba entry nằm rải trong một file 4.600
dòng, và không lúc nào đọc được *"pha này còn lại những gì"* trong một lần.

**Rejected alternatives:**
- *Để `work/backlog_done/backlog_SD.md` giữ luôn trạng thái.* Bác — brief mù với nó (lý do 2). Đây là phương án
  trông gọn nhất và hỏng nặng nhất.
- *Không tạo file mới, viết mười hai entry vào `work/backlog.md`.* Bác — lý do 1, và nó cũng làm
  bảng mục lục đầu file ấy phải kể thêm một dãy mã của một pha khác.
- *Đổi `scripts/brief.sh` cho đọc cả hai sổ trong cùng lượt này.* Bác — brief là thứ mọi phiên mới
  đọc đầu tiên; sửa nó là **L2** có ca kiểm riêng (`scripts/brief.test.sh`), gộp vào đây là trộn
  hai task. Nếu sau này pha 2–5 cũng có sổ riêng thì đó là lúc việc ấy đáng làm.
- *Gộp kế hoạch và sổ task làm một.* Bác — kế hoạch ở `master_plan/` là **đầu vào** của pha
  (`CLAUDE.md` §2), sổ task là việc đang chạy; gộp lại thì mỗi lần nhận việc phải sửa một file mà
  §2 xếp vào loại *domain material*, và bảng bước sẽ mọc lại cột *Trạng thái* mà ADR-033 vừa bỏ.

**SỬA ĐỔI 2026-09-04 (T-052) — luật 3 đọc *pha*, và cái thứ hai cần sổ riêng lại không phải một pha**

Luật 3 ở trên viết *"ranh giới giữa hai sổ là **pha**, không phải **độ dài**"*. Câu ấy đúng ở phần
nó bác — độ dài không phải tiêu chí — và **hẹp** ở phần nó khẳng định: nó lấy *pha* làm trục vì lúc
viết chỉ có một ứng viên. Mảng **admin** là ứng viên thứ hai, và nó **không** là một pha: nó là một
**mảng nghiệp vụ** chạy ngang qua nhiều pha. Đọc luật 3 theo nghĩa đen thì hai mươi chín việc `ADM`
phải viết vào `work/backlog.md` — đúng thứ lý do 1 của ADR này đã bác.

**Từ nay đọc ở đâu:** **ADR-036** (cùng file, 2026-09-04). Trục là **lane**, và *pha 1* là một
lane trong ba. Ba luật còn lại của ADR-034 — mô tả viết trước · trạng thái ở `work/backlog.md` ·
entry ở lại sau khi xong — **không đổi**, và ADR-036 áp dụng lại cả ba nguyên văn.

**Applies to:**
`work/backlog_done/backlog_SD.md` (mới) · `work/backlog.md` (bảng mục lục + dòng *Ready* của P1-01 + khối chỉ
đường thay cho entry P1-01 đã chuyển đi) · `CLAUDE.md` §2 hàng *Tasks* và cây thư mục ·
`master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §6 · **ADR-033** (khối *SỬA ĐỔI 2026-09-04*) ·
**ADR-002** (brief đẩy trạng thái) · `work/findings.md` **F-012** · **F-014**.

---

### ADR-035 — Ranh giới sở hữu chạy theo PHA: lược đồ ở pha 2, hợp đồng API ở pha 3, route ở pha 4; pha 1 sở hữu TẦNG BẢO VỆ

**Trạng thái:** Đã chốt 2026-09-04 (**P1-01**, bước 1/12 của pha 1 — `master_plan/SD_master_plan_banh_cuon_ba_thanh.md`
§6, ADR-033). Nó sửa một câu của **ADR-014** (khối *SỬA ĐỔI 2026-09-04* ở mục ấy) và đóng
`work/findings.md` **F-023**.

**Vấn đề nó giải quyết — ba tài liệu nói ba câu khác nhau về cùng một câu hỏi.** Đo 2026-09-03
(T-048), ghi thành F-023: ADR-014 **giao** tên bảng · tên cột · khoá ngoại · API · route cho hai
tài liệu; `docs/product/1-system-design/architecture.md` §8 **từ chối** ba thứ đầu (*"Điều tài liệu
này cố ý KHÔNG làm"*); banner `master_plan/prompt-fullstack.md` khai cả bốn thứ *"CHƯA có nhà"*;
và bảng `CLAUDE.md` §2 **im lặng** — không có hàng nào cho chúng.

**Decision:**
Sở hữu chạy theo **trục pha**, đúng trục mà bảng sáu pha (`master_plan/prompt-fullstack.md` §7) đã
dùng. Sáu hàng, và ba hàng giữa cố ý **chưa có owner**:

| Thứ | Ai sở hữu | Hôm nay nằm ở đâu |
|---|---|---|
| Mệnh đề bất biến `I-0xx` | **owner đã có** | `quality/invariants.md` — `I-001`…`I-020` (`CLAUDE.md` §2) |
| **Tầng bảo vệ** của từng `I-0xx` + phép đối chiếu | **pha 1** | `docs/product/1-system-design/` — file sinh ra ở **P1-04…P1-06** |
| **Yêu cầu hình dạng dữ liệu** viết bằng ngôn ngữ nghiệp vụ | **pha 1** | `docs/product/1-system-design/` — file sinh ra ở **P1-07** |
| **Lược đồ**: tên bảng, tên cột, khoá ngoại, quan hệ, thứ tự migration | **pha 2 · DB** | **chưa có owner** — sinh ra cùng `docs/product/2-db/` |
| **Hợp đồng API**: endpoint, quyền theo vai, chữ ký | **pha 3 · BE** | **chưa có owner** — sinh ra cùng `docs/product/3-be/` |
| **Route · component** | **pha 4 · FE** | **chưa có owner** — sinh ra cùng `docs/product/4-fe/` |

Kèm bốn luật, và không luật nào là hình thức:

1. **Một tài liệu của pha sớm hơn nêu tên bảng · endpoint · route là bug**, kể cả khi mọi cổng
   xanh — không cổng nào của repo này đọc được ranh giới ấy. Cái chấm là **P1-12** (bộ lọc trên
   mọi file pha 1) và mắt người.
2. **Hàng *chưa có owner* đổi thành tên file thật trong CÙNG thay đổi mở thư mục của pha ấy.**
   Không mở thư mục trước, không tạo file giữ chỗ (`docs/product/00-index.md` mục *Luật ghi*;
   ADR-014 khối *SỬA ĐỔI 2026-09-02* đã bác `00-chua-co-gi.md`).
3. **`master_plan/prompt-fullstack.md` §3.4–§3.7 không sở hữu thứ gì.** Đề xuất stack · 16 bảng ·
   API · route ở đó là **đầu vào để pha 2–4 đối chiếu**, không phải đầu ra đã chốt. Bản ấy viết
   **2026-08-31**, trước phần lớn quyết định của chủ quán, và banner của chính nó đã tự khai
   *"không phải nhà của sự thật nào"*.
4. **Pha 1 không sở hữu lược đồ, nên nó cũng không được phép sửa đề xuất ấy.** Gặp chỗ đề xuất
   thiếu ⇒ viết **yêu cầu** để pha 2 tự đối chiếu (P1-07), không sửa hộ.

**Why:**

- **Trục pha đã có, và đã kèm sẵn luật chống chép.** Bảng sáu pha §7 kết bằng đúng câu ranh giới
  cứng: *"pha 0–1 **không** nhắc tên bảng; pha 2 **không** nhắc endpoint; pha 3 **không** nhắc
  component; pha 4 **không** đổi hợp đồng API"*. Quyết định này **không dựng trục mới** — nó chép
  trục đang chạy vào owner, lần đầu. Đây cũng là lý lẽ ADR-014 khối *SỬA ĐỔI 2026-09-02* đã dùng
  để chọn pha thay vì mảng: bắt cả repo học một trục thứ hai là cái giá không ai trả.
- **Một hàng nói *chưa có* vẫn hơn một bảng im lặng.** Bảng §2 im lặng biến câu hỏi thành một chỗ
  trống mà ai đi qua cũng có quyền lấp; một hàng ghi *sinh ra ở pha 2* biến nó thành một việc có
  lịch và có người. Đây là điều kiện thứ ba mà F-023 → *Decision / Fix* đòi.
- **Chỗ này nằm đúng trên đường đi của pha 2, và cái giá đo được.** Phiên mở pha 2 đọc ADR-014,
  tới §8, thấy nó từ chối, rồi hoặc **bơm tên bảng vào `architecture.md`** — phá đúng câu §8 của
  chính nó và biến một tài liệu mà `docs/product/00-index.md` giới thiệu là *"đặc tả, không phải
  mã"* thành nửa lược đồ — hoặc **thi công đề xuất 16 bảng như một lược đồ đã chốt**, mà
  `architecture.md` §8 đã đo **sáu** thứ nó chưa có chỗ cất, trong đó có **vết hoàn tiền** và
  **khoản nợ**. Thiếu hai thứ ấy thì đối soát ngưỡng lệch **0đ** không thực hiện được (ADR-022 ·
  `master_plan/shop-facts.md` §6.10) — cổng chất lượng mạnh nhất của cả dự án.
- **Nó mở khoá mười bước còn lại của pha 1.** Mười trong mười một bước ở §6 kế hoạch ghi *Cần xong
  trước: P1-01*, và cổng P1-12 (*không tên bảng nào lọt vào file pha 1*) không có gì để chấm cho
  tới khi ranh giới này được viết ra.

**Rejected alternatives:**

- *Đọc ADR-014 theo nghĩa đen: giao lược đồ · API · route cho `architecture.md`.* Bác. §8 của
  chính file ấy cấm, và `docs/product/00-index.md` giới thiệu nó là *"đặc tả, không phải mã…
  không nói tên hàm, tên file hay thư viện"*. Chọn đường này là phải sửa **cả hai** câu ấy, tức
  viết lại ranh giới pha 0–1 của bảng sáu pha — một quyết định lớn hơn nhiều lần cái nó sửa, để
  đổi lấy một owner mà không ai xin.
- *Ghi `master_plan/prompt-fullstack.md` §3.5 là owner của lược đồ, vì nó là chỗ **duy nhất** hôm
  nay thật sự có 16 bảng.* Bác, và đây là đường nguy hiểm nhất vì nó **rẻ và trông đúng**. Ba lý
  do: nó là **bản xuất khẩu**, banner của chính nó viết *"không phải nhà của sự thật nào… là bản
  chép nên nó sẽ trôi"* (F-001); nó viết **2026-08-31**, trước hơn hai mươi lời chốt của chủ quán;
  và `architecture.md` §8 đã đo được **sáu** chỗ nó chưa cất được. Cụ thể hơn mọi thứ khác không
  có nghĩa là đã chốt.
- *Mở sẵn `docs/product/2-db/`, `3-be/`, `4-fe/` với một file giữ chỗ, để mỗi hàng §2 có một owner
  thật ngay hôm nay.* Bác. `docs/product/00-index.md` mục *Luật ghi* và ADR-014 khối *SỬA ĐỔI
  2026-09-02* đã bác đúng cái này một lần (`00-chua-co-gi.md`): một file tên *"chưa có gì"* là tài
  liệu nghi lễ (`CLAUDE.md` §3.8), và một thư mục rỗng không gỡ được dòng nào cho ai. Cái giá của
  việc bác: ba hàng §2 trỏ vào một đường **chưa tồn tại**, nên Gate 1b không chấm được chúng —
  ghi ra ở *Rủi ro còn lại* dưới đây.
- *Để lửng, chờ phiên mở pha 2 tự quyết.* Bác — đó **chính là** hiện trạng mà F-023 mô tả, và nó
  đã đứng đó từ 2026-09-02 tới 2026-09-04 mà không cổng nào đỏ.

**Rủi ro còn lại, ghi ra để phiên sau khỏi dò:**

- **Ba hàng *chưa có owner* là vùng mù của Gate 1b.** `scripts/check-links.sh` chỉ chấm đường dẫn
  có đuôi biết trước, nên `docs/product/2-db/` không bị chấm — cố ý, vì nó chưa tồn tại. Đổi lại,
  không cổng nào nhắc khi pha 2 mở ra mà quên đổi hàng ấy. Cái chấm là **luật 2** ở trên và mắt
  người.
- **Không cổng nào của repo đọc được ranh giới pha.** Một tên bảng viết vào file pha 1 đi qua cả
  năm cổng mà không cổng nào đỏ. P1-12 là phép rà duy nhất, và nó chạy **một lần, cuối pha**.

**Applies to:**
`CLAUDE.md` §2 (bốn hàng mới) · **ADR-014** khối *SỬA ĐỔI 2026-09-04* ·
`docs/product/1-system-design/architecture.md` §8 · `master_plan/prompt-fullstack.md` banner ·
`master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §3 và §8 · `work/findings.md` **F-023** (Fixed)
· mọi bước **P1-02…P1-12** · mọi việc của **pha 2–5**.

---

### ADR-036 — Mảng admin có sổ task riêng `work/backlog_done/backlog_AD.md`, và ranh giới giữa ba sổ nay là LANE chứ không phải pha

**Trạng thái:** Đã chốt 2026-09-04 (T-052). Chủ repo yêu cầu trong phiên: *"hãy làm backlog_AD cho
admin"*. Nó sửa **luật 3** của **ADR-034** (khối *SỬA ĐỔI 2026-09-04* ở mục ấy).

**Vấn đề nó giải quyết.** Hai mươi chín việc `ADM-01`…`ADM-53` — ba mảng nguyên liệu · con người ·
tài chính — sống trong `work/backlog_done/admin-questions.md` §2 dưới dạng **sáu cái bảng một dòng một việc**.
File ấy tự khai *"không sở hữu sự thật nào"* và banner của nó nói nó **sẽ bị xoá** khi mọi câu hỏi
đã chuyển đi. Nghĩa là danh sách việc của cả một mảng đang nằm trong một file có ngày hết hạn, ở độ
sâu một dòng — không có *vì sao có việc này*, không có *không làm thì mất gì*, không có chỗ chặn.

**Decision:**
Bốn file, bốn việc:

| File | Sở hữu | Không được giữ |
|---|---|---|
| `work/backlog.md` | **trạng thái** mọi task, kể cả `ADM-XX`: *Ready* · *In Progress* · *Done* | mô tả dài của `ADM-XX` |
| `work/backlog_done/backlog_AD.md` | **mô tả** hai mươi chín việc của mảng admin | một dòng trạng thái nào; câu hỏi cho chủ quán; dữ kiện quán |
| `work/backlog_done/admin-questions.md` | **câu hỏi** cho chủ quán và **chỗ chủ quán trả lời** (§3) | danh sách việc (§2 nay là một dòng chỉ đường) |
| owner ở `CLAUDE.md` §2 | lời giải: dữ kiện quán · luật nghiệp vụ · quyết định | — |

Kèm ba luật:

1. **Trục là LANE, không phải pha.** Ba lane có sổ riêng tính tới hôm nay: **pha 1** ở
   `work/backlog_done/backlog_SD.md` · **mảng admin** ở `work/backlog_done/backlog_AD.md` · **phần còn lại** ở
   `work/backlog.md`. Một lane được tách sổ khi nó có **một dãy mã riêng** và **một chuỗi việc đọc
   liền nhau**; hai điều kiện, và cả hai phải có.
2. **Ba luật của ADR-034 áp dụng lại nguyên văn**: mô tả viết trước · trạng thái chỉ ở
   `work/backlog.md` · việc xong thì entry ở lại kèm một dòng *Xong ngày…*.
3. **Entry ở sổ admin viết tại tầng nghiệp vụ.** Không tên bảng · endpoint · route · component
   (**ADR-035**). Chữ *"màn"* trong tên vài việc là tên gọi tắt của một **năng lực**, thừa kế từ
   `work/backlog_done/admin-questions.md` §2; nó không phải một route.

**Why:**

*1 — vì sao không để danh sách ở `work/backlog_done/admin-questions.md` §2.* File ấy có **ngày hết hạn** ghi
trong banner của chính nó. Một danh sách việc sống trong một file sẽ bị xoá là danh sách sẽ mất, và
mất im lặng — đúng hình dạng **F-001**, chỉ khác chiều: ở F-001 bản chép trôi khỏi bản gốc, ở đây
**bản gốc biến mất** và không còn bản nào.

*2 — vì sao không đổ hai mươi chín entry vào `work/backlog.md`.* Lý lẽ của ADR-034 nguyên vẹn, chỉ
đổi con số: file ấy đã **4.700+ dòng**, là file **mọi** phiên đều sửa, và **F-014** đã xảy ra năm
lần trên đúng loại file dùng chung ấy. Hai mươi chín entry cộng thêm khoảng 900 dòng.

*3 — vì sao trục là lane chứ không phải pha.* Mảng admin đi ngang **mọi** pha: nó có phần BA (luật
nghiệp vụ), phần system design (hình dạng dữ liệu, quyền), rồi DB · BE · FE. Xếp nó vào một pha là
xếp sai; để nó không có sổ vì nó không phải pha là để trục thắng nhu cầu. Trục **lane** phủ được cả
hai ứng viên đang có, và nó cũng là trục mà `work/backlog_done/admin-questions.md` §2 và **ADR-013** đã dùng khi
gọi tên *mảng*.

*4 — cái đo được ngay khi dựng sổ.* Viết mô tả cho cả hai mươi chín việc lộ ra hai điều mà danh
sách một dòng không thể lộ: **hai mươi ba việc bị chặn bởi câu hỏi chưa hỏi chủ quán**, và **năm
việc không còn phần nghiệp vụ nào** — luật của chúng đã chốt sẵn ở mảng bán hàng, phần còn lại
thuộc pha 2–4. Không có sổ thì cả hai con số ấy chỉ lộ ra vào lúc ai đó nhận nhầm một việc.

**Rejected alternatives:**
- *Viết mô tả thẳng vào `work/backlog_done/admin-questions.md` §2.* Bác — lý do 1 (file có ngày hết hạn), và nó
  còn trộn hai việc khác nhau trong một file: chỗ **hỏi** và chỗ **giữ việc**.
- *Không tạo sổ mới, đổ hai mươi chín entry vào `work/backlog.md`.* Bác — lý do 2.
- *Tách theo **pha** cho mảng admin: phần BA vào một sổ, phần system design vào sổ khác.* Bác — nó
  cắt một chuỗi việc đọc liền nhau thành nhiều mảnh, và người nhận việc phải ghép lại ở trong đầu.
  Chỗ mảng admin chạm pha 1 được xử bằng **một bảng sáu hàng** ở đầu `work/backlog_done/backlog_AD.md`, không
  bằng cách chia đôi sổ.
- *Chờ chủ quán trả lời hết 54 câu rồi mới dựng sổ.* Bác, và đây là đường trông cẩn thận nhất mà
  hỏng nặng nhất: **chính cái sổ** là thứ nói ra câu nào chặn việc nào. Không có nó thì 54 câu là
  một danh sách phẳng, không ai biết hỏi câu nào trước.
- *Cho `scripts/brief.sh` đọc cả ba sổ trong cùng lượt này.* Bác — cùng lý lẽ ADR-034 đã dùng:
  brief là thứ mọi phiên mới đọc đầu tiên, sửa nó là **L2** có ca kiểm riêng
  (`scripts/brief.test.sh`), gộp vào đây là trộn hai task. Cái giá của việc bác: một việc `ADM`
  không có dòng ở `work/backlog.md` là một việc brief không thấy — nên luật 1 của ADR-034 (trạng
  thái **chỉ** ở `work/backlog.md`) là thứ giữ cho cái giá ấy bằng không.

**Rủi ro còn lại, ghi ra để phiên sau khỏi dò:**
- **Ba sổ là ba chỗ phải nhớ.** Phiên mới đọc brief thấy trạng thái, nhưng phải biết mô tả nằm ở
  sổ nào. Cái chấm là bảng mục lục đầu `work/backlog.md` và hai khối chỉ đường trong đó — không
  cổng nào kiểm được chuyện này.
- **Không cổng nào đọc được ranh giới lane.** Một entry `ADM` viết vào `work/backlog.md`, hay một
  dòng trạng thái viết vào `work/backlog_done/backlog_AD.md`, đi qua cả năm cổng mà không cổng nào đỏ. Giống
  hệt vùng mù mà **ADR-035** ghi cho ranh giới pha, và cách chấm cũng giống: mắt người.

**Applies to:**
`work/backlog_done/backlog_AD.md` (mới) · `work/backlog.md` (bảng mục lục + khối chỉ đường + dòng *Ready* của
ADM-53) · `work/backlog_done/admin-questions.md` §2 · `CLAUDE.md` §2 hàng *Tasks* và cây thư mục · **ADR-034**
(khối *SỬA ĐỔI 2026-09-04*) · **ADR-013** (mục riêng có nhãn — không đổi) · **ADR-031** (ba mảng đi
sau bán hàng — không đổi) · **ADR-002** (brief đẩy trạng thái) · `work/findings.md` **F-001** ·
**F-012** · **F-014** · **F-028**.

---

<a id="ban-do"></a>
## Bản đồ — mọi câu hỏi BA nằm ở quyết định nào

Mục này tồn tại để trả lời đúng một câu: **có câu hỏi nghiệp vụ nào bị bỏ sót không.** Nó không giữ
sự thật nào của riêng nó; mọi ô đều trỏ về một mục ở trên hoặc một `GĐ` ở dưới.

### Mười câu của §10 kế hoạch gốc

`master_plan/BA_initial_plan_banh_cuon_ba_thanh.md` §10 liệt kê mười câu **phải chốt trước khi sang
System Design**. Tính tới **2026-09-02**, cả mười đều đã chốt.

| # | Câu hỏi | Đã chốt ở | Trạng thái |
|:--:|---|---|---|
| 1 | Ai xác nhận, huỷ và chỉnh sửa đơn? | **ADR-016** (xác nhận, huỷ) · **ADR-017** (sửa) | ✅ đủ ba vế |
| 2 | Đơn đã xác nhận được sửa hay chỉ huỷ/tạo lại? | **ADR-017** | ✅ |
| 3 | Món hết sau khi khách đặt thì xử lý thế nào? | **ADR-018** | ✅ (thay GĐ-02) |
| 4 | Khách không thanh toán được thì phiên bàn ở trạng thái nào? | **ADR-019** | ✅ |
| 5 | Có hoàn tiền không, ai được phép? | **ADR-020** | ✅ |
| 6 | Giờ khách cần hàng có bắt buộc không, với kênh nào? | **ADR-021** | ✅ cả `pickup` **và** `phone_preorder` |
| 7 | `delivery` chỉ ghi nhận đơn hay quản lý trạng thái giao? | **ADR-021** | ✅ có `Đang giao` |
| 8 | Doanh thu tính theo ngày nào, đơn huỷ/hoàn ra sao? | **ADR-022** (+ ADR-019, ADR-020 cho hai mốc ngày) | ✅ |
| 9 | Chủ quán đổi giá đang bán ngay được không? | **ADR-023** | ✅ |
| 10 | Có cần lưu lịch sử thao tác nhân viên ở MVP không? | **ADR-024** | ✅ có, phạm vi đã khoanh |

### Mọi Unknown đã mở từ BA-01 tới BA-09

Ba mươi câu, **U-001 → U-030**, mở bởi các prompt 01–08 cộng BA-09. Không câu nào còn mở
(`docs/product/99-unknowns.md`, mục *Đang mở* rỗng tính tới 2026-09-02).

| U | Câu hỏi (rút gọn) | Nằm ở |
|---|---|---|
| U-001 | Nhân viên có phân vai theo trạm không | **ADR-028** |
| U-002 | Chủ quán có phải là nhân viên không | **ADR-028** |
| U-003 | Đơn hotline rồi khách tới ăn tại quán | **ADR-015** |
| U-004 | Ai được bấm huỷ một đơn | **ADR-016** |
| U-005 | Đơn trả trước trả bằng gì, ai xác nhận, lúc nào | **ADR-030** |
| U-006 | Ghép bàn thì hệ thống phải làm gì | **ADR-027** |
| U-007 | Khách rời quán chưa trả tiền thì ai đóng phiên | **ADR-019** |
| U-008 | Một nồi làm được bao nhiêu; trứng và bánh tranh nồi | **ADR-009** *(dữ kiện năng lực nồi: `shop-facts.md` §5.4)* |
| U-009 | Ai bấm *đã làm xong* / *đã bưng ra bàn* | **ADR-026** · **ADR-016** |
| U-010 | Đơn mang đi có chung bảng gom việc với bàn không | **ADR-029** |
| U-011 | Máy có được tự chia mẻ không | **ADR-009** *(máy chỉ hiện tổng nhu cầu, người tự gom)* |
| U-012 | Nợ: ai ghi nhận, doanh thu tính ngày nào | **ADR-019** |
| U-013 | Ai bấm ghép bàn, ghép được khi bàn kia đang mở không | **ADR-027** |
| U-014 | Đổi giá ngay giữa giờ bán được không | **ADR-023** |
| U-015 | Phiên vắt qua mốc đổi giá thì hoá đơn ra sao | **ADR-023** |
| U-016 | Đổi thành phần suất giữa giờ bán được không | **ADR-023** |
| U-017 | Bấm *đã làm xong* theo từng cái, cả mẻ, hay cả bàn | **ADR-026** |
| U-018 | Máy chặn hẳn hay chỉ nhắc khi sửa thành phần suất | **ADR-023** |
| U-019 | Đối chiếu phần chuyển khoản bằng gì · hoàn tiền trừ ngày nào | **ADR-022** · **ADR-020** |
| U-020 | Khách trả một phần tiền mặt, một phần chuyển khoản | **ADR-022** |
| U-021 | Ai bấm *đã bưng ra bàn* | **ADR-026** · **ADR-016** |
| U-022 | Sửa một đơn được phép tới trạng thái nào | **ADR-017** |
| U-023 | Ai bấm cho đơn sang `Đang giao`, lúc nào | **ADR-021** |
| U-024 | Bấm nhầm một mẻ thì có đường lùi không | **ADR-026** |
| U-025 | Sổ giấy: ai giữ, ghi gì, nhập lại lúc nào | **ADR-016** |
| U-026 | Một dòng vừa sửa thì tính giá lúc nào | **ADR-023** |
| U-027 | Đơn đã `Hoàn thành` có huỷ được không | **ADR-017** |
| U-028 | *(hai phiên song song cùng lấy số này 2026-09-02; không câu hỏi nào mang số ấy hôm nay)* | — |
| U-029 | *(chưa bao giờ được cấp — dãy số nhảy vì cùng sự cố trên)* | — |
| U-030 | Mảng quản trị nào phải có ở bản chạy đầu tiên | **ADR-031** |

> **U-028 và U-029 là hai chỗ trống có thật trong dãy số, không phải hai câu hỏi bị mất.** Ngày
> 2026-09-02 hai phiên chạy song song **cùng lấy số U-028** — sự cố ghi trong `work/backlog.md`
> entry **T-042** (*"lần thứ sáu, và lần này CÓ thiệt hại"*) cùng với hai va chạm khác của cùng
> ngày, và ở `work/findings.md` **F-014**. Không câu hỏi nào mang số U-028 hay U-029 trong
> `docs/product/99-unknowns.md` hôm nay. Phiên sau **không** tái sử dụng hai số này: câu hỏi mới lấy **U-031**.

### Năm chỗ SUY RA — S-1 tới S-5

`master_plan/shop-facts.md` §7.2 giữ những chỗ được **suy ra** từ luật đã chốt chứ không phải lời
chủ quán nói thẳng. Bốn chỗ đã được xác nhận và lên §7.1; **S-5** vẫn còn là chỗ suy ra.

| S | Chỗ suy ra | Hỏi ngày | Nằm ở |
|---|---|---|---|
| S-1 | Phụ thu suất trứng ×5 hay ×4 | 2026-08-30 ✅ | **ADR-025** |
| S-2 | Số điện thoại và địa chỉ giao là hai trường bắt buộc | 2026-08-30 ✅ | **ADR-015** |
| S-3 | Ai ghi vết mỗi lần hoàn tiền | 2026-08-30 ✅ | **ADR-020** |
| S-4 | *"Đã làm xong, còn ở bếp"* có phải một con số riêng | 2026-08-31 (hỏng) → 2026-09-01 ✅ | **ADR-026** |
| S-5 | Bấm *"đã bưng ra bàn"* theo **đơn vị nào** | **chưa hỏi** | ⚠️ vẫn là chỗ **suy ra** — `shop-facts.md` §7.2, **BA-12** phải đọc trước khi dựng bảng quầy |

**S-5 không phải một `GĐ` và không phải một `U`.** Nó là chỗ *suy ra* — có một câu trả lời tạm
(theo **bàn**, vì một mẻ phục vụ nhiều bàn còn bưng thì bưng tới một bàn) nhưng chưa ai hỏi chủ
quán. Chỗ của nó là `master_plan/shop-facts.md` §7.2, và nó **không** vào mục *Unknowns* của
`docs/product/99-unknowns.md` (`work/findings.md` F-004: chỗ suy ra phải tách khỏi chỗ đã chốt).

---
## Giả định BA — ngoại lệ chưa có lời chốt

Mục này giữ **giả định tạm thời** cho những dòng mang dấu ⚠ trong `docs/product/0-ba/ban-hang/06-ngoai-le.md` §6. Một `GĐ`
**không phải** một quyết định: nó là chỗ ghi lại *nếu không ai trả lời thì hôm nay quán đang ngầm
làm thế nào*, kèm **mức rủi ro** nếu giả định ấy sai. Có lời chủ quán thì `GĐ` bị **thay** bằng
quy tắc trong owner của nó (`master_plan/shop-facts.md`), không phải sửa tại chỗ.

Mọi `GĐ` dưới đây mở ngày **2026-09-02**, do **BA-08** (`docs/product/0-ba/ban-hang/06-ngoai-le.md` §6).

**CẢ NĂM mục đã bị thay trong ngày 2026-09-02, và mục này nay không giữ giả định nào còn hiệu
lực.** Ba mục đầu bị thay ở lượt một (T-042 — GĐ-02, GĐ-03, GĐ-04), hai mục cuối ở lượt cuối
(T-045 — GĐ-01, GĐ-05). Tất cả giữ lại **có gạch ngang**, kèm lời chốt thật ở đầu, vì chỗ chúng
đoán **lệch** là thứ đáng đọc.

**Năm lần đoán, hai kiểu lệch — và kiểu thứ hai mới là kiểu nguy hiểm.**

- **Bốn lần đoán CHẶT HƠN quán thật** (GĐ-02, GĐ-03, GĐ-04, và một nửa GĐ-05): dựng ra một luật
  cứng ở nơi chủ quán cố ý **không** đặt luật nào. Kiểu này lộ ra ngay khi hỏi, vì câu trả lời
  mâu thuẫn thẳng với giả định.
- **Một lần đoán THIẾU** (GĐ-01, và nửa còn lại của GĐ-05): đoán **đúng** phần cơ chế — người bấm
  sau thắng, không có nút hoàn tác — nhưng bỏ mất thứ chủ quán coi là điều kiện đi kèm: **bản copy
  trước và sau, lý do, người sửa**. Kiểu này **không** lộ ra khi hỏi câu đã viết: hỏi *"ai thắng?"*
  thì được xác nhận là đoán đúng, và yêu cầu kia chỉ xuất hiện vì chủ quán tự nói thêm. ⇒ Một giả
  định được xác nhận **không** có nghĩa là đã đủ; nó chỉ có nghĩa là phần **đã hỏi** thì đúng.

⇒ Yêu cầu ấy nay là `master_plan/shop-facts.md` **§6.22** và `quality/invariants.md` **I-018**.

### GĐ-01 — ~~Hai người cùng thao tác trên một bàn~~ · **ĐÃ THAY bằng quy tắc, 2026-09-02**

**Dòng §6:** 4 · ~~**Rủi ro: TRUNG BÌNH**~~ · **Trạng thái: Superseded** —
`master_plan/shop-facts.md` §6.22, `quality/invariants.md` I-018

> **Chủ quán chốt 2026-09-02:** *"đồng ý, nhưng cần note ai là người sửa. Hệ thống cần record sửa
> cái gì, có bản copy trước khi sửa là thế nào, sau khi sửa là thế nào, ai sửa — để đối chiếu."*
> Giả định bên dưới đoán **đúng cơ chế** (người bấm sau thắng) nhưng **thiếu điều kiện đi kèm**:
> lần ghi đè phải giữ **bản trước, bản sau và tên người sửa**. Đó không phải chi tiết kỹ thuật —
> không có bản trước thì một lượt gọi bị đè mất sẽ không ai truy ra, và đó là **thu thiếu tiền**.
> Đọc quy tắc ở `shop-facts.md` §6.22, đừng đọc phần dưới.

**Giả định.** Hai người cùng sửa một phiên bàn thì thao tác **tới POS sau** là thao tác có hiệu
lực; không có khoá, không có cảnh báo.

**Vì sao tạm chấp nhận được.** POS là **cửa duy nhất được ghi** (`docs/decisions.md` ADR-011) và
quán chỉ có **một** máy POS đặt ở quầy (`shop-facts.md` §6.13), nên hai lượt ghi thật sự đồng thời
là hiếm. Ca có thật là **khách quét QR trong lúc quầy đang bấm** cho cùng bàn ấy.

**Rủi ro nếu sai.** Một lượt gọi bị đè mất ⇒ **thu thiếu tiền** đúng kiểu `shop-facts.md` §6.1
cấm. Xếp TRUNG BÌNH chứ không CAO vì lượt gọi của khách và thao tác của quầy ghi vào **hai chỗ khác
nhau** của cùng một phiên, không đè lên nhau ở phần lớn ca.

**Câu phải hỏi chủ quán.** *"Khách đang quét QR gọi thêm đúng lúc quầy bấm tính tiền cho bàn ấy thì
ở quán xử lý thế nào?"*

### GĐ-02 — ~~Món hết sau khi khách đã chọn~~ · **ĐÃ THAY bằng quy tắc, 2026-09-02**

**Dòng §6:** 5 · ~~**Rủi ro: CAO**~~ · **Trạng thái: Superseded** — `master_plan/shop-facts.md` §6.20

> **Chủ quán chốt 2026-09-02:** *POS sẽ làm việc với khách và quyết định được đưa ra tại thời điểm
> thảo luận xong với khách hàng.* Giả định bên dưới **đoán gần đúng** (quầy gọi khách, khách quyết)
> nhưng đoán thiếu một nửa: nó viết như thể quán chọn sẵn một trong ba đường, còn lời chốt nói
> **không có đường chọn sẵn nào** — kết quả là cái hai bên thống nhất tại ca đó. Đọc quy tắc ở
> `shop-facts.md` §6.20, đừng đọc phần dưới. Giữ lại để thấy chỗ đoán lệch.

**Giả định.** Quầy **liên hệ khách** rồi làm theo ý khách: đổi sang thành phần khác, bỏ phần thiếu,
hoặc huỷ cả đơn. Máy không tự chọn giúp.

**Vì sao tạm chấp nhận được.** Không có quy tắc nào của quán cho phép **đổi ruột một suất** mà
không hỏi — đổi thành phần là quyền chủ quán và còn phải **chờ hết buổi** (`shop-facts.md` §6.17).
Nên "hỏi khách" là giả định hẹp nhất, không tự chế luật mới.

**Rủi ro nếu sai.** Xếp **CAO** vì quy mô: mọi suất đều kèm bánh (`shop-facts.md` §4.5), nên **hết
bánh cuốn là hết gần như mọi món** — giả định này không áp cho một đơn lẻ mà có thể áp cho **cả
buổi bán**. Chọn sai đường ở đây là chọn sai cho hàng chục đơn cùng lúc.

**Câu phải hỏi chủ quán.** *"Đang bán mà hết bánh, những bàn đã gọi rồi thì quán làm thế nào — báo
từng bàn, đổi món khác, hay trả tiền lại?"*

### GĐ-03 — ~~Khách nói đã chuyển khoản mà quầy chưa thấy báo có~~ · **ĐÃ THAY bằng quy tắc, 2026-09-02**

**Dòng §6:** 9 · ~~**Rủi ro: CAO**~~ · **Trạng thái: Superseded** — `master_plan/shop-facts.md` §6.21

> **Chủ quán chốt 2026-09-02:** *POS sẽ thảo luận với khách và đưa ra quyết định tại lúc đó.* Giả
> định bên dưới đoán **sai chiều**: nó chốt sẵn *"không giữ khách, ghi nợ"*, còn lời chốt để **cả
> hai** đường mở — ghi nợ, **hoặc** chờ tin nhắn — và giao việc chọn cho người đứng quầy. Đây đúng
> là chỗ một giả định nghe hợp lý đã suýt thành luật cứng. Đọc `shop-facts.md` §6.21.

**Giả định.** Quầy **không** giữ khách lại chờ tin nhắn. Phiên đóng theo đường **nợ** của
`shop-facts.md` §6.14 — ghi ai nợ, nợ bao nhiêu — và xoá khoản nợ khi tin nhắn báo có tới.

**Vì sao tạm chấp nhận được.** VietQR ở quán là mã **tĩnh**, máy không bao giờ tự biết tiền đã về;
câu *"đã nhận tiền"* chỉ do người bấm ở POS tạo ra (`shop-facts.md` §6.3). Quán **đã có** đúng một
đường cho *"tiền chưa vào tay mà khách phải đi"*, và đó là nợ — giả định này dùng lại đường có sẵn
thay vì đẻ trạng thái mới.

**Rủi ro nếu sai.** Xếp **CAO** vì nó chạm thẳng cổng chất lượng mạnh nhất của dự án: đối soát cuối
ngày ngưỡng **0đ** (`shop-facts.md` §6.10). Ghi nhầm một lần chuyển khoản thành nợ làm **hai** con
số sai cùng lúc — phần chuyển khoản so với tin nhắn, và tổng nợ ghi trong ngày.

**Câu phải hỏi chủ quán.** *"Khách bảo chuyển rồi mà điện thoại chưa có tin nhắn báo có thì quán
cho khách đi hay giữ lại chờ?"*

### GĐ-04 — ~~Đơn đã hoàn thành cần điều chỉnh~~ · **ĐÃ THAY bằng quy tắc, 2026-09-02**

**Dòng §6:** 13 · ~~**Rủi ro: TRUNG BÌNH**~~ · **Trạng thái: Superseded** — `master_plan/shop-facts.md` §6.19

> **Chủ quán chốt 2026-09-02:** *quán đang ở trạng thái nào cũng sửa được, POS sẽ quyết định dựa
> trên tình hình thực tế.* Giả định bên dưới đoán **ngược hẳn** — nó viết *"đơn đã `Hoàn thành` thì
> không sửa nữa, xử bằng hoàn tiền"*, và rủi ro nó tự nêu (*"nếu quán thật vẫn sửa đơn đã xong"*)
> đúng là điều đã xảy ra. **Đây là giả định sai nhiều nhất trong năm mục**, và nó sai theo hướng
> chặt hơn quán thật — đúng thứ CLAUDE.md §3.5 cảnh báo. Đọc `shop-facts.md` §6.19.

**Giả định.** Đơn đã `Hoàn thành` thì **không sửa nội dung nữa**; sai sót xử bằng đường **hoàn
tiền** của §4.8 — quầy quyết từng ca, ghi vết, trừ vào doanh thu **ngày hoàn**.

**Vì sao tạm chấp nhận được.** Chủ quán mới chốt **sửa được** và **sửa trên POS**, chưa chốt **tới
trạng thái nào** (`shop-facts.md` §6.19, nửa còn mở của **U-022**). Bảng §5.2 hôm nay **không có**
dòng `Hoàn thành → Huỷ`, nên giả định này là đọc đúng chữ của tài liệu chứ không nới rộng lời chủ
quán (`work/findings.md` F-004).

**Rủi ro nếu sai.** Nếu quán thật vẫn sửa đơn đã xong, thì mọi lần sửa ấy hôm nay đi vòng qua hoàn
tiền — doanh thu rơi vào **ngày hoàn** thay vì ngày bán, và `shop-facts.md` §6.4 nói thẳng luật ấy
**ngược chiều** luật nợ. Sai ở đây làm lệch sổ **giữa hai ngày**, không mất tiền.

**Câu phải hỏi chủ quán.** *"Đơn đã làm xong đưa cho khách rồi mà phát hiện nhầm thì quán sửa lại
đơn ấy hay trả tiền lại cho khách?"*

### GĐ-05 — ~~Thao tác nhầm ngoài ca "bấm nhầm một mẻ"~~ · **ĐÃ THAY bằng quy tắc, 2026-09-02**

**Dòng §6:** 14 · ~~**Rủi ro: TRUNG BÌNH**~~ · **Trạng thái: Superseded** —
`master_plan/shop-facts.md` §6.22, `quality/invariants.md` I-018

> **Chủ quán chốt 2026-09-02:** *"mọi thao tác nhầm khác — duyệt nhầm một đơn, huỷ nhầm, đóng phiên
> nhầm — không có nút hoàn tác, nhưng có nút cập nhật, và có bản copy trước cập nhật / sau cập nhật
> / lý do / ai là người sửa."* Giả định bên dưới đoán **đúng** vế *không có hoàn tác*, nhưng sai ở
> vế sau: nó viết *"cách xử là quầy làm bù bằng thao tác hợp lệ đang có"*, tức **không có gì mới**.
> Thật ra quán muốn một **nút cập nhật** kèm bản ghi bốn phần. Đọc `shop-facts.md` §6.22.

**Giả định.** Chỉ ca **bấm nhầm *"đã làm xong"* một mẻ** có đường lùi (chủ quán chốt 2026-09-01,
U-024). Mọi thao tác nhầm khác — duyệt nhầm một đơn, huỷ nhầm, đóng phiên nhầm — **không** có nút
hoàn tác; cách xử là quầy làm bù bằng thao tác hợp lệ đang có.

**Vì sao tạm chấp nhận được.** §5.1 nói **mọi chuyển tiếp ngoài bảng đều bị từ chối**, và chủ quán
mới mở đúng **một** đường lùi. Suy đường lùi ấy ra cho các thao tác khác là nới lời chủ quán rộng
hơn chữ của nó.

**Rủi ro nếu sai.** Ca đắt nhất là **đóng phiên nhầm**: phiên `Đã đóng` **không** quay lại
`Đang phục vụ` (§5.6, ca đã chốt), nên khách còn ngồi đó sẽ phải mở **phiên mới, hoá đơn mới** —
đúng thứ `shop-facts.md` §6.1 gọi là thu thiếu tiền, chỉ khác nguyên nhân.

**Câu phải hỏi chủ quán.** *"Quầy lỡ bấm đóng phiên một bàn khách vẫn đang ăn thì lúc đó làm thế
nào?"*

---

### ADR-037 — Lượt bán trên sổ giấy tính doanh thu NGÀY BÁN, nên một ngày còn lượt chưa nhập là ngày CHƯA đối soát xong

**Trạng thái:** Đã chốt 2026-09-04 (T-054), sau khi **chủ quán trả lời `U-032`** bằng đúng một từ:
*"bán"*. Nó **sửa câu hệ quả** của `quality/invariants.md` **I-014**, không sửa mệnh đề của I-014.

**Vấn đề nó giải quyết.**
`U-032` hỏi: một lượt bán ghi trên sổ giấy hôm mất điện, hôm sau mới gõ vào máy, thì doanh thu rơi
vào **ngày quán bán** hay **ngày gõ**. Câu ấy mở ngày 2026-09-03 (T-048) kèm một nhận xét mà lượt
này phải xử lý chứ không được lờ đi: **hai đường ra đều phá một thứ đang đứng.**

- Về **ngày gõ**: doanh thu của ngày mất điện **sai vĩnh viễn** — 30 suất quán thật sự bán hôm ấy
  nằm ở một ngày khác, và không bao giờ có ai sửa.
- Về **ngày bán**: doanh thu của một ngày **đã đối soát** đổi về sau ⇒ mất đúng câu mà I-014 đang
  giữ (*"doanh thu một ngày đã đối soát không đổi về sau"*), và ngưỡng lệch **0đ** của
  `master_plan/shop-facts.md` §6.10 — cổng chất lượng mạnh nhất của cả dự án (**ADR-022**) — trông
  như hết nghĩa.

Chủ quán chọn **ngày bán**. Việc còn lại của lượt này không phải chọn hộ, mà là trả lời: **ngưỡng
0đ sống bằng cách nào khi con số của một ngày đã qua có thể đổi.**

**Decision:**

1. **Doanh thu của lượt nhập bù rơi vào ngày quán bán** (`shop-facts.md` §6.11, chủ quán chốt
   2026-09-04). Cùng chiều với luật nợ ở §6.14: **tiền về lúc nào không đổi được ngày bán.**
2. **Một ngày còn lượt bán trên giấy chưa nhập là một ngày CHƯA đối soát xong.** Con số `N` —
   *"còn N lượt bán trên giấy chưa nhập"* — đã là một đòi hỏi của §6.11 từ 2026-09-02; ADR này nâng
   nó từ **một dòng bày ra** thành **điều kiện đóng sổ**: `N > 0` ⇒ ngày ấy chưa đóng.
3. ⇒ **Ngưỡng 0đ không đổi một chữ, và không có nút *"đóng ca dù lệch"*.** Ngày mất điện không
   *"lệch rồi được tha"*; nó **chưa tới lúc** được chấm. Chỗ lệch của nó có tên, có số, và có một
   việc cụ thể để hết lệch: gõ nốt chỗ giấy.
4. **I-014 mang một ngoại lệ có tên**, không phải mất câu hệ quả: *doanh thu một ngày đã đối soát
   không đổi về sau, **trừ** lượt bán trên sổ giấy chưa nhập*. Ngoại lệ đọc theo nghĩa hẹp nhất —
   chỉ lượt bán **đã xảy ra thật ở quán** và **có mặt trên sổ giấy**. Không ca nào khác được sửa
   doanh thu một ngày đã qua.

**Why.**
Cả hai đường của `U-032` đều mất một thứ, nên câu hỏi thật là **mất thứ nào thì sửa lại được**.
Đường *ngày gõ* mất **sự thật của một ngày** và mất vĩnh viễn: không ai đi tìm một chỗ sai mà mọi
con số đều tự khớp. Đường *ngày bán* mất **tính bất động của một con số đã chốt** — nhưng chỉ mất
trong khoảng thời gian có tên, có số đếm, và tự đóng lại khi `N` về 0. Cái thứ hai **quan sát
được**; cái thứ nhất thì không. Đối soát ngưỡng 0đ tồn tại để *"lệch 1 đồng cũng tìm ra lý do"*
(§6.10) — một ngày mất điện với `N = 30` **có** lý do, và lý do ấy đọc được ngay trên bảng.

Đây cũng là chỗ lời chủ quán ngày 2026-09-02 và ngày 2026-09-04 khớp vào nhau: *"nhập ngay khi có
thể, không có mốc giờ cứng"* chỉ đứng được nếu **không nhập xong thì chưa đóng sổ**. Nếu ngày ấy
đóng được lúc `N > 0`, câu *"nhập ngay khi có thể"* biến thành *"nhập lúc nào cũng được, không ai
đợi"* — và phần ghi tay sẽ là phần bị bỏ quên đầu tiên vào ngày bận nhất.

**Rejected alternatives:**
- *Doanh thu tính **ngày gõ**.* Bác — **chủ quán chốt ngược lại**, và nó làm doanh thu ngày mất điện
  sai vĩnh viễn.
- *Tính **ngày bán**, nhưng đóng sổ ngày ấy như thường và sửa số lặng lẽ khi nhập bù.* Bác — đây là
  đường **rẻ nhất và nguy hiểm nhất**: nó giữ được cả hai câu chữ (*"tính ngày bán"* và *"tối nào
  cũng đối soát xong"*) bằng cách cho một con số **đã chốt** đổi mà không ai chứng kiến. Ngưỡng 0đ
  khi đó chỉ còn là một dòng chữ trong tài liệu.
- *Giữ nguyên I-014 và coi ca nhập bù là **ngoại lệ vận hành**, không phải chuyện của bất biến.*
  Bác — một mệnh đề bất biến mà thực tế có một ca phá nó thì mệnh đề ấy **sai**, không phải *"gần
  đúng"*. `work/findings.md` **F-022** đã ghi đúng hình này: hai mục cùng chốt nói ngược nhau và chỉ
  lộ ra khi có người **diễn** một scenario.
- *Nới ngưỡng lệch cho riêng ngày mất điện.* Bác — thẳng vào luật 3 của
  `docs/product/1-system-design/architecture.md` §6.4 (*không có nút "đóng ca dù lệch"*) và vào
  **ADR-022**.

**Applies to:**
`quality/invariants.md` **I-014** (bảng ba dòng + câu hệ quả có ngoại lệ) ·
`master_plan/shop-facts.md` §6.11 · §7.1 ·
`docs/product/1-system-design/02-thoi-gian-ngay-ban.md` §2 (hàng *nhập bù*) ·
`docs/product/1-system-design/01-ranh-gioi-he-thong.md` §3 (**PT-6**) ·
**ADR-022** (ngưỡng 0đ — không đổi) · **ADR-019** (luật nợ — cùng chiều).

**Chỗ hở đã lấp, 2026-09-06.** ADR này nói *ngày ấy chưa đóng sổ khi `N > 0`*; nó không nói **ai**
ngồi lại đối soát ngày ấy sau khi nhập xong, và **lúc nào** — đó là `U-037`
(`docs/product/99-unknowns.md`). Chủ quán trả lời: **POS hoặc chủ quán, vào cuối buổi bán hàng**
— nguyên văn *"pos hoặc chủ quán cuối buổi bán hàng."* Cùng người, cùng nhịp đã làm việc đối soát
hằng ngày ở `shop-facts.md` §6.10 — không phải một vai trò mới, không phải một mốc vận hành mới.
Ghi ở `master_plan/shop-facts.md` §6.27.

### ADR-038 — Quán không có "mở ca / đóng ca", nên tiền đầu két gắn vào NGÀY BÁN chứ không vào một biến cố ca

**Trạng thái:** Đã chốt 2026-09-04 (T-056), sau khi **chủ quán trả lời `A2`** bằng một câu:
*"cứ đến giờ là bán rồi tối đếm tiền"*, và `A3` · `A4` bằng hai câu về tiền trong két.

**Vấn đề nó giải quyết.**
`work/backlog_done/backlog_AD.md` **ADM-01** mở ra vì `master_plan/shop-facts.md` §6.10 chốt đối soát cuối ngày
ngưỡng lệch **0đ** mà không mục nào nói **con số tiền lẻ đầu két** ở đâu — đúng chỗ trống mà
`docs/product/1-system-design/architecture.md` §14.3 gọi tên: *"tiền đầu buổi và tiền nộp về chưa
nằm trong phép tính đối soát"*. Cách sửa **mặc định** cho một chỗ như thế là dựng một biến cố *mở
ca* để treo con số vào — và ADM-01 được viết đúng theo giả định ấy, với một *"mốc mở"* và một
*"mốc đóng"* trong mục **Goal** của nó.

Chủ quán ngày 2026-09-04 nói rằng biến cố ấy **không tồn tại ở quán**. Không ai bấm mở, không ai
bấm đóng; đến giờ thì bán, tối thì đếm tiền. Nên câu phải trả lời là: **con số tiền đầu két gắn vào
cái gì, khi không có ca để gắn vào.**

**Ba đường, và hai đường đầu đều sai theo một kiểu khác nhau:**

| Đường | Hỏng ở đâu |
|---|---|
| **Dựng một biến cố *mở ca* dù quán không có** | Bắt người đứng quầy bấm một nút không tương ứng với việc gì ngoài đời. Nút ấy sẽ bị bấm sai giờ, bấm hộ, hoặc quên bấm — và mỗi lần quên là một ngày **không có** tiền đầu két, tức một ngày đối soát lệch mà không ai biết vì sao. Đây là *máy quyết thay người*, ngược §5.4 (*"máy không gom, người gom"*) |
| **Bỏ tiền đầu két ra ngoài phép đối soát** | Phép so lệch **đúng bằng** tiền đầu két, **mọi ngày**. Ngưỡng 0đ — **ADR-022**, cổng chất lượng mạnh nhất của dự án — mất hết nghĩa, và người dùng học cách bỏ qua chỗ lệch. Đúng hậu quả ADM-01 đã viết ra trước khi có lời chủ quán |
| ✅ **Gắn tiền đầu két vào NGÀY BÁN** | mốc đã có định nghĩa riêng, ở pha 1, do một bước khác sở hữu |

**Decision:**

1. **Quán không có khái niệm *mở ca / đóng ca***, và không tài liệu nào của repo được dựng một
   biến cố như thế (`shop-facts.md` §6.23). Mốc vận hành **nhỏ nhất** quán có là **một ngày bán**.
2. **Đơn vị gom tiền là *một ngày bán*** — định nghĩa ở
   `docs/product/1-system-design/02-thoi-gian-ngay-ban.md` (**P1-03**, pha 1). ADR này **không**
   định nghĩa lại nó và không được đọc như một định nghĩa thứ hai (`work/findings.md` **F-001**).
3. **Tiền đầu két là một dữ kiện CỦA MỘT NGÀY BÁN**, không phải của một biến cố: một ngày bán có
   đúng một con số tiền đầu két, mặc định cố định và **sửa được** (`shop-facts.md` §8.5).
4. **Phép đối soát §6.10 phải trừ tiền đầu két khỏi tiền mặt đếm trong két trước khi so với doanh
   thu tiền mặt** — mệnh đề này là `quality/invariants.md` **I-021**, và nó là điều kiện để ngưỡng
   0đ có nghĩa. Chia theo **phương thức** của §6.10 không đổi: tiền đầu két chỉ chạm phần **tiền
   mặt**, không chạm phần chuyển khoản.
5. **Không có nghiệp vụ nộp bớt tiền giữa buổi** (`A4`) ⇒ phép đối soát không phải cộng lại các
   lần rút giữa chừng. Đây là chỗ ADR này làm việc **ít đi**, và nó ít đi vì chủ quán nói vậy,
   không vì ai chọn cho gọn.

**Hệ quả cho ADM-01, và đây là hệ quả đáng ghi nhất.** Việc ấy được viết như một việc **thiếu luật**
(loại 1 của `work/backlog_done/backlog_AD.md`). Lời chủ quán không *trả lời* nó — nó **làm mất một nửa câu hỏi**:
không có mốc mở và mốc đóng nào để định nghĩa, vì quán không có hai mốc ấy. Nửa còn lại (tiền đầu
két) nay đã có luật ở §8.5 và I-021. ⇒ ADM-01 chuyển sang **loại 2** — luật đã đủ, phần còn lại
thuộc pha 2–4.

**Chỗ ADR này KHÔNG chốt, và một chỗ đã lấp sau đó:**
- ~~Con số tiền đầu két nhập vào máy là một tổng hay một bảng theo mệnh giá~~ — **U-038, đóng
  2026-09-06: CẢ HAI.** Nguyên văn: *"tổng của từng mệnh giá và tổng của tất cả các mệnh giá cộng
  lại với nhau."* Máy giữ một bảng theo mệnh giá **và** hiện tổng cộng; phép trừ của I-021 dùng
  tổng cộng, bảng mệnh giá là cách đếm/kiểm cuối ngày. Ghi ở `master_plan/shop-facts.md` §8.5.
- **Ai nhập con số ấy, và nhập lúc nào.** Chủ quán nói *ai bỏ tiền vào két* (chính chủ quán), không
  nói *ai gõ nó vào máy*. Không suy hộ (`CLAUDE.md` §3.5) — vẫn chưa có lời.
- **Tên bảng, tên cột, endpoint, route** — pha 2, 3, 4 (**ADR-035**).

### ADR-039 — Gate 1d chấm máy phần phổ biến nhất của ranh giới pha; `CLAUDE.md` thêm chủ cho quy ước code, cột *Cưỡng chế bởi*, và hết mâu thuẫn ở §8

**Trạng thái:** Đã chốt 2026-09-06 (T-059), sau khi chủ repo yêu cầu đọc kỹ một vòng rà soát
`CLAUDE.md` (bên ngoài, dạng hội thoại) cộng hai file nháp đưa kèm trong phiên — một bản viết lại
`CLAUDE.md` và một script gate mới — rồi cập nhật `CLAUDE.md` và thêm lệnh mới. Hai file nháp đó
nằm ngoài cấu trúc repo (không phải `work/proposals/`, chưa từng được git track); nội dung của
chúng đã hợp nhất vào `CLAUDE.md` và `scripts/` theo mô tả ở mục *Decision* dưới đây, nên hai file
gốc không còn lý do để giữ lại — xoá chúng không mất dữ kiện nào, chỉ chưa ai bấm xoá.

**Vấn đề nó giải quyết.**
`ADR-035` (2026-09-04) chốt ranh giới sở hữu chạy theo pha, và tự thừa nhận một lỗ hổng ngay trong
câu chữ của nó: *"no gate here can read that boundary. P1-12 and human eyes are the only check."*
Một LLM viết tài liệu pha 1 rất dễ trượt đúng chỗ này — nó *biết* schema, endpoint, route trông thế
nào, nên câu nó viết ra rất hợp lý dù sai chủ. Vòng rà soát cũng chỉ ra ba chỗ khác đã mục nát trong
`CLAUDE.md`: (1) không dòng nào sở hữu **quy ước code** (stack, cấu trúc thư mục, đặt tên, khung
test) dù pha 2 sắp mở và sẽ cần nó; (2) bảng nghĩa vụ ở §3 không phân biệt luật có script chặn với
luật chỉ trông chờ tự giác; (3) §8 tự mâu thuẫn — nói *"L0 xong sau bốn dòng"* trong khi khối
*Every level* mang **sáu** dòng, hai trong số đó (*Handed off*, *Report kèm link câu hỏi mở*) là
nghĩa vụ của backlog/scope mà một task L0 (không entry, không scope) không thể đáp ứng.

**Ba đường, và vì sao chọn đường thứ ba cho từng chỗ:**

| Chỗ hổng | Đường bị bác | Đường chọn |
|---|---|---|
| Ranh giới pha không ai canh | Không làm gì thêm — giữ nguyên "P1-12 và mắt người" | Cố ý bảo thủ, không định lượng hết: viết **Gate 1d**, một cổng bắt lớp vi phạm phổ biến nhất (từ khoá SQL, `GET/POST/... + /api/`, thẻ JSX) trong `docs/product/1-system-design/`, và **im lặng khi không chắc** — không thay P1-12, chỉ hẹp phần việc lại cho nó |
| Quy ước code chưa có chủ | Để trống tới khi pha 2 mở | Thêm dòng *chưa có owner* vào bảng §2.2 **ngay bây giờ**, cùng nhóm với schema — vì lỗ hổng chỉ lộ ra **sau khi** phiên đầu tiên đã bịa xong, lúc đó sửa là viết lại chứ không phải khai chủ |
| Luật tự giác và luật có script trộn lẫn trong một bảng | Giữ nguyên, tin rằng đọc kỹ sẽ phân biệt được | Thêm cột **Cưỡng chế bởi** — tách hai loại tường minh, vì đúng lúc context đầy và task dài là lúc luật *tự giác* rơi trước, và người đọc cần biết trước cái nào |
| §8 nói bốn dòng, có sáu | Đổi câu chữ cho khớp sáu dòng | Đổi khối **L0** cho khớp bốn dòng thật, và chuyển hai dòng backlog/scope xuống **L1 trở lên** — đúng chỗ chúng có nghĩa (L0 không có entry, không có scope) |

**Decision:**

1. **`scripts/check-phase-boundary.sh` (Gate 1d)** chạy trong `./scripts/gate.sh`, ngay sau
   `check-doc-status.sh` (Gate 1c) và trước `verify.sh` — cùng lý do ADR-032 đặt Gate 1c ở đó: lỗi
   này chỉ sống trong tài liệu pha 1, và một lượt chỉ đổi tài liệu là lượt `verify.sh` bỏ qua. Gate
   tự thoát sớm (exit 0) khi không có gì trong `docs/product/1-system-design/` đổi trong lượt này;
   chấm cả file **git đang theo dõi** (thay đổi chưa commit) lẫn file **chưa track** trong thư mục
   đó, cùng luật ADR-003 áp dụng cho từng loại. Một trích dẫn cố ý đi vào
   `scripts/check-phase-boundary.ignore`, mỗi dòng một chuỗi con kèm lý do — cùng khuôn với
   `check-links.ignore`.
2. **`CLAUDE.md` §2.2** ("chưa có chủ") có thêm dòng **quy ước code: stack, cấu trúc thư mục, đặt
   tên, khung test**, sinh ra cùng lúc với schema ở pha 2 — sửa một câu của **ADR-035**, vốn chỉ
   liệt kê ba dòng (schema, hợp đồng API, route/component) mà bỏ sót quy ước code.
3. **`CLAUDE.md` §3** có thêm cột **Cưỡng chế bởi**, ghi tên gate/hook cho nghĩa vụ có script chặn,
   và *"tự giác"* cho nghĩa vụ không có gì đỡ.
4. **`CLAUDE.md` §8** khối **L0** rút còn đúng bốn dòng (gate xanh, đọc diff, dữ kiện bền đã ghi,
   khối commit); *"backlog và scope khớp thực tế"* và *"báo cáo kèm link câu hỏi mở"* chuyển xuống
   **L1 trở lên**, nơi backlog entry và scope thật sự tồn tại.
5. **`CLAUDE.md` §6.1** khối commit thêm một dòng lệnh `git diff --name-only HEAD` để lấy danh sách
   file **từ git**, không từ trí nhớ của phiên — một phiên dài, nhiều file dễ nhớ sót hoặc nhớ thừa,
   còn máy thì không.
6. Số ghi ở CLAUDE.md §1 mở đầu bằng một dòng nói sản phẩm là gì (bán hàng + quản trị cho một quán
   ăn, chi tiết ở `master_plan/shop-facts.md`) — trước đó file này không câu nào nói, và một phiên
   cold nhận quy trình trước khi biết đang xây gì.

**Applies to:**
`CLAUDE.md` §1 · §2.2 · §3 · §5 · §6.1 · §8 · `scripts/gate.sh` · `scripts/check-phase-boundary.sh`
(mới) · `scripts/check-phase-boundary.test.sh` (mới) · **ADR-035** (sửa một câu).

**Chỗ ADR này KHÔNG chốt:**
- **Gate 1d không bắt hết mọi vi phạm ranh giới pha** — nó cố ý bảo thủ (từ khoá SQL, verb HTTP +
  `/api/`, thẻ JSX-giống). Một câu văn mô tả bảng hay endpoint bằng lời, không bằng cú pháp, vẫn lọt
  qua máy; P1-12 và mắt người vẫn là lớp cuối, không đổi so với ADR-035.
- **Nội dung thật của quy ước code** (stack cụ thể, tên thư mục) — dòng mới ở §2.2 chỉ khai **chủ**,
  không viết quy ước; nội dung đến ở pha 2, cùng `docs/product/2-db/` (ADR-035).
- **Không viết lại toàn bộ `CLAUDE.md` sang tiếng Việt hay đổi số mục** — bản nháp do chủ repo đưa
  có làm việc đó; ADR này áp dụng đúng phần sửa lỗi đã đo được (bốn chỗ ở trên) trên bản hiện hành,
  giữ nguyên số mục §1…§8 vì gần 200 chỗ khác trong repo
  trỏ `CLAUDE.md §X.Y` và không chỗ nào trỏ theo số dòng — đổi số mục sẽ không làm gate nào đỏ (Gate
  1b chỉ chấm đường dẫn, không chấm số mục) nhưng âm thầm làm sai ngữ cảnh của gần 200 trích dẫn đó.

### ADR-040 — Trả trước cho một đơn đặt trước NGÀY SAU tính doanh thu vào NGÀY GIAO, không phải ngày nhận tiền

**Trạng thái:** Đã chốt 2026-09-06, sau khi **chủ quán trả lời `U-036`** bằng một câu: *"quán nhận
đơn trước 1 ngày, doanh thu tính vào ngày đem hàng cho khách."*

**Vấn đề nó giải quyết.**
`U-036` mở ra ngày 2026-09-04 (P1-03, trong lúc định nghĩa *một ngày bán*) và hỏi đúng chiều ngược
của luật nợ ở `shop-facts.md` §6.14: nợ là tiền về **sau** một lần bán **đã xong** (⇒ tính vào ngày
bán); trả trước cho một đơn đặt trước ngày khác là tiền về **trước** một lần bán **chưa xong**, và
không luật nào chốt sẵn nó rơi vào ngày nào. Trước đó một bước, câu hỏi còn treo cả tiền đề: **quán
có nhận đặt trước cho một ngày sau không?**

Hai đường ra, và cả hai đều động vào ngưỡng lệch **0đ** (`shop-facts.md` §6.10, **ADR-022**) — đúng
hình dạng mà `U-032`/**ADR-037** đã gặp:

| Đường | Hỏng ở đâu |
|---|---|
| Tính vào **ngày nhận tiền** | Doanh thu được ghi cho một bữa ăn **chưa bán**; một lần khách huỷ hôm sau (hoàn theo §6.4, rơi vào ngày hoàn) để lại doanh thu ảo ở ngày đã nhận tiền |
| ✅ Tính vào **ngày giao/lấy hàng** | Đúng chiều với mọi luật *doanh thu tính ngày việc bán thật sự xảy ra* đã có (nợ, hoàn, sổ giấy) — nhưng để lại một khoản đã vào két mà chưa vào doanh thu, đúng một ngày |

**Decision:**

1. **Doanh thu của một khoản trả trước rơi vào NGÀY GIAO/LẤY hàng**, không phải ngày quán nhận
   tiền (`shop-facts.md` §6.26, chủ quán chốt 2026-09-06). Đây là chiều **đối xứng** của luật nợ ở
   §6.14 — cả hai đều lấy mốc theo **ngày việc bán thật sự xảy ra**, không theo ngày tiền đổi tay.
2. **Quán chỉ nhận đặt trước cho TỐI ĐA một ngày sau**, không xa hơn. Không có ca "trả trước hôm
   nay cho đơn ba ngày sau" — câu hỏi tiền đề của `U-036` đóng bằng giới hạn này.
3. **Một khoản trả trước nhận hôm nay cho đơn giao ngày mai nằm trong két hôm nay nhưng KHÔNG vào
   doanh thu hôm nay.** Công thức đối soát §6.4 (`docs/product/1-system-design/architecture.md`)
   cần thêm một dòng cho khoản này — đối xứng với dòng *nợ ghi trong ngày* nhưng ngược chiều: nợ là
   một khoản **thiếu** trong doanh thu hôm nay mà đã tính; trả trước là một khoản **thừa** trong két
   hôm nay mà chưa tính.

**Why.**
Nợ và trả trước là hai mặt của cùng một trục — *tiền và việc bán không xảy ra cùng lúc* — và trục ấy
đã có một chiều được chốt (nợ ⇒ ngày bán). Chốt chiều còn lại theo **cùng nguyên tắc** (ngày việc
bán, không phải ngày tiền) giữ cho I-014 chỉ có **một** ý tưởng thay vì hai ý tưởng ngược nhau tuỳ
chiều tiền chảy. Đường *ngày nhận tiền* phá đúng điều I-014 đang giữ — *doanh thu một ngày đã đối
soát không bao giờ đổi về sau* — theo một cách mới: nó ghi trước một khoản mà việc bán còn có thể
không xảy ra (khách huỷ), nên con số hôm nhận tiền phải chờ ngày mai mới biết có đúng không.

**Rejected alternatives:**
- *Doanh thu tính ngày nhận tiền.* Bác — chủ quán chốt ngược lại, và nó ghi doanh thu cho một bữa
  ăn chưa chắc xảy ra.
- *Không giới hạn khoảng cách nhận đặt trước.* Bác — chủ quán tự giới hạn **một ngày**; giữ nguyên
  giới hạn ấy thay vì suy rộng ra, đúng luật *"chính xác N chỉ khi N là quyết định"* (`CLAUDE.md`
  §7.2).

**Applies to:**
`master_plan/shop-facts.md` §6.26 · `quality/invariants.md` **I-014** (hàng thứ tư của bảng ngày) ·
`docs/product/1-system-design/02-thoi-gian-ngay-ban.md` §2 (hàng *trả trước*) ·
`docs/product/1-system-design/architecture.md` §6.4 (công thức đối soát, dòng mới) · **ADR-037**
(cùng trục, chiều nợ).

**Chỗ ADR này KHÔNG chốt:** câu chữ và cơ chế của dòng mới trong công thức đối soát §6.4 — đó là
việc của bước đọc §2 của `02-thoi-gian-ngay-ban.md` (P1-04 trở đi), không phải của ADR này.

### ADR-041 — Đặt tên chủ cho PT-5 (Telegram) và PT-2 (một VPS), đóng một phần F-027

**Trạng thái:** Đã chốt 2026-09-07, sau khi chủ repo yêu cầu trong phiên: *"Telegram ... hãy thêm
thông tin vào hệ thống"* và *"một VPS hãy thêm thông tin vào hệ thống"*.

**Vấn đề nó giải quyết.**
`work/findings.md` **F-027** (mở 2026-09-04, P1-02) đo được rằng kế hoạch pha 1 kể tên **năm** phụ
thuộc ngoài, nhưng hai trong năm — **Telegram** và **một VPS** — không có owner nào trong `docs/`
hay `quality/`: chúng chỉ sống ở `master_plan/prompt-fullstack.md`, và ADR-035 đã chốt tài liệu đó
**không sở hữu thứ gì**. Pha 1 (`01-ranh-gioi-he-thong.md` §2) né vấn đề bằng cách ghi **PT-2** là
*"nơi hệ thống chạy"* và **PT-5** là *"đường báo đơn web về quầy"* — đúng theo ranh giới pha
(ADR-035), nhưng không đặt tên. F-027 tự khai rõ: chọn owner cho hai cái tên là quyết định của chủ
repo, không phải việc pha 1 tự quyết.

**Decision:**

1. **PT-5 = Telegram** — hệ thống báo đơn mới về quầy bằng bot Telegram. Ghi ở
   `master_plan/shop-facts.md` §1 (dòng *Báo đơn web mới về quầy*).
2. **PT-2 = một VPS** — toàn bộ hệ thống chạy trên đúng một VPS. Ghi ở `shop-facts.md` §1 (dòng
   *Hạ tầng vận hành*). Đây khớp với một trong bốn ràng buộc ẩn mà **P1-08** phải chốt chiến lược
   xử lý (*một instance · không hàng đợi · không cache · một VPS*, cũng nêu ở F-027) — quyết định
   này xác nhận vế **một VPS**, nhưng **không** xác nhận ba vế còn lại.
3. `docs/product/1-system-design/01-ranh-gioi-he-thong.md` **giữ nguyên cách viết trừu tượng** ở
   bảng §2 (không chép "Telegram" / "VPS" vào tài liệu pha 1) — chỉ đổi cột *Đã chốt ở* từ ⚠️ *"chưa
   có owner"* thành pointer về `shop-facts.md` §1 và ADR này. Ranh giới sở hữu theo pha (ADR-035)
   không đổi: tên công nghệ cụ thể là dữ kiện quán/hạ tầng, sống ở `shop-facts.md`, không sống
   trong tài liệu pha 1.

**Why.**
F-027 đã liệt hai đường và bác cả hai (chép tên vào pha 1 ⇒ phong một câu chưa ai chốt thành dữ
kiện kiến trúc; bỏ tên ⇒ thiếu đúng phụ thuộc đắt nhất). Đường thứ ba — chủ repo chốt tên ở
`shop-facts.md`, ghi quyết định ở đây, pha 1 chỉ trỏ vào — giữ được cả ranh giới pha lẫn tên đầy
đủ, không đường nào trong hai đường bị bác phải dùng.

**Chỗ ADR này KHÔNG chốt:**
- **Cấu hình cụ thể** — token bot, nhóm/chat Telegram nhận báo đơn, nhà cung cấp VPS, cấu hình máy
  chủ. Đó là việc của pha 3 (BE) và pha 5 (Deploy) khi hai phase ấy mở (ADR-035).
- **Ba ràng buộc ẩn còn lại của P1-08** (một instance · không hàng đợi · không cache) — F-027 vẫn
  **mở một phần** cho tới khi P1-08 tự chốt chúng; ADR này chỉ đóng vế đặt tên cho PT-2/PT-5.
- **Cơ chế** — máy làm sao gửi tin nhắn Telegram, làm sao chịu được khi VPS quá tải. Đó vẫn là
  việc của P1-08 và pha 3/5, không phải của ADR này (F-018: kể tên một cơ chế để từ chối nó không
  phải là thiết kế nó).

**Applies to:**
`master_plan/shop-facts.md` §1 (hai dòng mới) · §7.1 (dòng nhật ký) ·
`docs/product/1-system-design/01-ranh-gioi-he-thong.md` §2 (cột *Đã chốt ở* của PT-2/PT-5) · §4 ·
§5 · `work/findings.md` **F-027** (đóng một phần).

### ADR-042 — Mở bước thứ mười ba của pha 1 (P1-13), nhóm SẢN XUẤT THEO MẺ, đóng F-026

**Trạng thái:** Đã chốt 2026-09-07, sau khi chủ repo yêu cầu thẳng trong phiên: *"hãy làm thêm
nhóm trục sản xuất theo mẻ"*.

**Vấn đề nó giải quyết.**
`work/findings.md` **F-026** (mở 2026-09-03/04, đo lại 2026-09-06): kế hoạch pha 1 §6 chia mười
tám mệnh đề bất biến ban đầu thành ba nhóm — **P1-04** TIỀN, **P1-05** VÒNG ĐỜI, **P1-06**
MENU·GIÁ·VẾT. Cùng ngày kế hoạch ấy viết xong, **BA-12** thêm hai mệnh đề mới vào
`quality/invariants.md` — `I-019` (tổng nhu cầu một thành phần luôn bằng tổng phần chia về từng
bàn, cả hai chiều) và `I-020` (số đã phục vụ của một bàn không bao giờ vượt số bàn ấy đã gọi) —
**sau** khi ba nhóm đã chia, nên không nhóm nào nhận chúng. Cổng chất lượng §9 vẫn đếm *"mười
tám"* trong khi `quality/invariants.md` giữ hai mươi mệnh đề, và cổng ấy tick xanh được đúng khi
hai mệnh đề chưa có tầng giữ nào — loại hỏng nó được dựng để chặn.

F-026 tự liệt ba đường và cố ý không tự chọn (quyết định thuộc chủ repo, `CLAUDE.md` §3.5):

| Đường | Vì sao không chọn / chọn |
|---|---|
| 1. Gấp `I-019`/`I-020` vào P1-05 (VÒNG ĐỜI) | **Bác.** Rẻ nhất, và `I-020` đọc gần giống một câu vòng đời. Nhưng `I-019` là một câu về **phép cộng** giữa nhiều bàn qua một khoá gom, không nói về vòng đời của bất kỳ thực thể nào — gấp vào sẽ buộc nó mượn một tầng nó không có |
| 2. ✅ Mở bước thứ mười ba, nhóm **SẢN XUẤT** | **Chọn.** Trung thực nhất với nội dung — cả hai mệnh đề đứng trên trục *sản xuất theo mẻ* (mẻ là đơn vị bấm, bàn là đơn vị đếm — chủ quán chốt 2026-09-01, đóng `U-017`). Đắt nhất: đổi tổng số bước pha 1 từ mười hai sang mười ba, kéo theo sửa mọi pointer đang viết *"mười hai bước"* |
| 3. Gấp vào P1-07 (yêu cầu hình dạng dữ liệu) | **Bác.** P1-07 viết **yêu cầu cho pha 2**, không điền **bảng ba cột** — trộn hai việc ấy làm bảng ba cột thiếu hai hàng mà không ai thấy |

**Decision:**

1. **Pha 1 có mười ba bước, không phải mười hai.** `P1-13` — Bảng ba cột, nhóm **SẢN XUẤT THEO
   MẺ**: `I-019` · `I-020` — nối vào cuối danh sách hiện có (`master_plan/SD_master_plan_banh_cuon_ba_thanh.md`
   §6). **`P1-01`…`P1-12` giữ nguyên ID**, không renumber — tránh vỡ mọi neo `#p1-0x` đang tồn tại
   trong repo (bảy khối rủi ro renumbering: `work/backlog_done/backlog_SD.md`, `prompt/SD/README.md`, các file
   prompt đã commit, `docs/product/00-index.md`…).
2. **`docs/product/1-system-design/03-bao-ve-invariant.md` có thêm §4**, viết theo đúng khuôn ba
   cột và năm tầng của §1/§2/§3 (kế hoạch §7, nay đọc là *bốn* bước dùng chung từ vựng, không phải
   ba).
3. **Cổng chất lượng §9 của kế hoạch bỏ số đếm cứng.** Câu *"Mười tám `I-0xx` đều có tầng bảo vệ"*
   đổi thành đối chiếu **danh sách mã** giữa `quality/invariants.md` và
   `03-bao-ve-invariant.md` — không đếm số lượng. Đây là sửa đúng lỗi F-026 mô tả: một con số đếm
   động đã tự hết đúng một lần (F-018 cùng loại), sửa theo hướng đếm-động sẽ chỉ lặp lại nó.
4. **Mọi pointer đang viết *"mười hai bước"* hoặc *"P1-01…P1-12"* như tổng số bước của pha 1 được
   sửa thành *"mười ba bước"* / *"P1-01…P1-13"`** trong các tài liệu **sống** (kế hoạch, sổ mô tả,
   README prompt, mục lục `docs/product/`). **Không sửa** các mục ghi log lịch sử (entry *Done* ở
   `work/backlog.md`, các file prompt đã chạy) — đó là bản ghi tại thời điểm nó đúng, sửa tiến
   không phải sửa lùi (ADR-008).

**Why.**
Đường 1 rẻ nhưng sai hình dạng: gấp một câu về phép cộng vào nhóm vòng đời làm mất khả năng nói
đúng cơ chế của nó (không có "vòng đời" nào cho một dòng nhu cầu tổng). Đường 3 nhầm lẫn hai loại
đầu ra khác nhau của pha 1 (yêu cầu hình dạng dữ liệu ≠ bảng ba cột). Đường 2 tốn nhất nhưng là chi
phí một lần — và nó sửa luôn nguyên nhân gốc mà F-026 chỉ ra: kế hoạch dùng một **số đếm tĩnh**
("mười tám", "mười hai bước") làm sự thật, trong khi tập nó đếm còn đổi. Cổng §9 sau ADR này đối
chiếu danh sách thay vì đếm số, nên một mệnh đề thứ hai mươi mốt sinh ra ngày mai sẽ tự động bị bắt
là "vắng mặt ở bảng ba cột" thay vì âm thầm lọt qua một con số đã cũ.

**Applies to:**
`master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §6 (tiêu đề, hàng P1-13, dòng song song, hàng
P1-07/P1-10) · §7 (tiêu đề) · §9 (câu đầu) ·
`docs/product/1-system-design/03-bao-ve-invariant.md` (banner + §4 mới) ·
`work/backlog_done/backlog_SD.md` (intro, luật 1/3, Mục lục, callout, entry P1-06, entry P1-13 mới) ·
`prompt/SD/README.md` (bảng mười ba bước, callout, tiêu đề từ vựng năm tầng) ·
`prompt/SD/P1-13-invariant-san-xuat-theo-me-L2.md` (mới) ·
`docs/product/00-index.md` (một dòng) · `work/findings.md` **F-026** (đóng).

---

### ADR-043 — Bản đã commit của `work/scope.txt` chỉ được chứa comment; pattern không bao giờ đi vào git

**Trạng thái:** Đường chốt 2026-09-03 (chủ repo, ngay trong phiên phát hiện `work/findings.md`
**F-020**); thi hành 2026-09-07 (T-047). Cơ chế thi hành được **ADR-063** thay ngày 2026-09-27:
file scope nay nằm ở `work/scope/`, git bỏ qua; `work/scope.txt` còn lại là stub chỉ-comment, nên
hình bất biến của ADR này vẫn đúng.

**Vấn đề nó giải quyết.**
`CLAUDE.md` §6 đã cấm bằng chữ từ trước: *"`work/scope.txt` is working state, not a deliverable —
do not commit patterns."* Luật có, nhưng không cổng nào gác nó, và nó đã hỏng **ba lần** bằng đúng
một cơ chế (`work/backlog.md` T-016 ghi hai lần đầu; F-020 là lần thứ ba, qua commit `12c77f8`,
T-031, 2026-08-31). Một khi pattern đã lọt vào một commit, phiên tuân thủ luật **không có đường hợp
lệ nào** để dọn: gỡ nó tạo một thay đổi *tracked* trên `work/scope.txt`, và commit thay đổi đó là
đúng cái §6 cấm và Gate 7b bắt — luật tự khoá chính nó.

**Ba đường, F-020 tự liệt và cố ý không tự chọn** (`CLAUDE.md` §3.5 — quyết định thuộc chủ repo):

| Đường | Vì sao không chọn / chọn |
|---|---|
| 1. Dọn một lần, không dựng cơ chế | **Bác.** Rẻ nhất, nhưng đây đã là lần dọn **thứ ba** cho cùng một lỗi (`work/backlog.md` T-016 ghi hai lần trước) — dọn một lần không làm nó thôi tái diễn |
| 2. ✅ Bản đã commit chỉ mang trạng thái nền (chỉ comment); Gate 3 + Gate 7b thi hành | **Chọn.** Không cần file mẫu thứ hai để so (tránh lặp `work/findings.md` F-001); định nghĩa "trạng thái nền" bằng chính parser đang đọc pattern, nên ngữ nghĩa pattern vẫn chỉ có một chủ (ADR-006) |
| 3. Dựng `work/scope.txt.example`, `.gitignore` bản thật | **Bác.** Đẻ ra `work/scope.txt.example` — một bản sao thứ hai của cùng nội dung, đúng loại lỗi F-001 — cộng một bước chép file mỗi clone mà không gì ép được, vượt quá giới hạn ADR-010 đã chấp nhận cho `install-hooks.sh` |

**Decision:**

1. **Hình bất biến:** bản `HEAD` của `work/scope.txt` chỉ được chứa comment. Pattern là trạng thái
   của phiên đang chạy, không bao giờ đi vào git.
2. **Gate 3** (`scripts/check-scope.sh`) thêm một phép chấm — không đổi cách đọc/khớp pattern đang
   chạy đúng (ADR-006 vẫn đứng): ĐỎ khi bản `work/scope.txt` ở `HEAD` mang pattern **mà cây làm việc
   VẪN còn giữ**; `note:` (không chặn) khi `HEAD` còn nợ nhưng cây làm việc đã sạch — dọn xong trong
   cây là xanh ngay trong chính lượt đó, không cần đợi tới sau khi commit; im lặng khi `HEAD` sạch.
3. **Gate 7b** (`scripts/check-commit-block.sh`, luật 3) đổi vị ngữ từ *"`work/scope.txt` có mặt
   trong khối commit không"* sang *"nội dung sẽ được `git add` có còn pattern không"* — áp cùng phép
   đếm ở điểm 2. Không có "ngoại lệ commit migration": một cổng không xác minh được loại commit, và
   tin một chữ trong báo cáo là đúng giá `work/findings.md` F-011 đã trả (chữ `ádg`).
4. **Pattern chết** (khớp không file nào đang đổi — một task khai đường dẫn file **sắp** tạo ra là
   hợp lệ) và **pattern lặp** không phải lỗi mới phải bắt: cách đọc pattern của Gate 3 không sai,
   task thi hành đường này **không được** "siết" nó (ADR-003 — đỏ vì lý do sai dạy người ta bỏ qua
   gate).
5. `CLAUDE.md` §5, §6, §6.1 sửa lại cho khớp: câu *"`work/scope.txt` is never in the block"* (tuyệt
   đối theo sự-có-mặt) sai dưới luật mới — đúng phải là *"không bao giờ mang pattern vào khối"* —
   file **chỉ-comment** trong khối là hợp lệ, và đó chính là bước đóng nợ CLAUDE.md §7.3 đòi.

**Why.**
Đường 2 tốn nhất trong ba đường (sửa hai script, viết test cho cả hai) nhưng là chi phí một lần và
sửa đúng nguyên nhân gốc: luật đã có từ đầu (§6), cái thiếu là cổng gác nó. Một hình bất biến định
nghĩa bằng chính parser đang chạy (không phải một file mẫu thứ hai) nghĩa là ngữ nghĩa pattern không
bao giờ trôi khỏi nhau giữa hai chỗ đọc nó — đúng bài học `work/findings.md` F-001. Vị ngữ "cây làm
việc vẫn giữ nguyên" (không phải "HEAD thuần") là chỗ dễ sai nhất: chấm bằng `HEAD` thuần sẽ khoá
đúng lượt đi dọn debt — không ai gỡ nổi nợ vì gỡ luôn khiến gate đỏ ngay khi vừa sửa.

**Rejected alternatives:** xem bảng ba đường ở trên.

**Applies to:**
`scripts/check-scope.sh` (phép chấm baseline mới) · `scripts/check-scope.test.sh` (file mới) ·
`scripts/check-commit-block.sh` (luật 3, vị ngữ mới) · `scripts/check-commit-block.test.sh` (hai ca
mới) · `CLAUDE.md` §5 mục 1 và mục 6, §6, §6.1 · `work/findings.md` **F-020** (đóng) ·
`prompt/maintenance/16-scope-txt-baseline-migration-L2.md` (mới).


---

### ADR-044 — I-021 vào nhóm TIỀN đã có, không mở nhóm thứ năm; hàng ấy có chủ là bước P1-14

**Trạng thái:** Đã chốt 2026-09-07 (chủ repo, trong phiên).

**Vấn đề nó giải quyết.**
`work/findings.md` **F-026** đóng **một nửa** ngày 2026-09-07: `I-019`/`I-020` đã có nhóm thứ tư
(**ADR-042**, bước `P1-13`). Mệnh đề mồ côi **thứ ba** thì không: `I-021` (*két cuối ngày − tiền
đầu két = doanh thu tiền mặt*) sinh ở **T-056**, 2026-09-04, cũng sau khi kế hoạch §6 chia ba nhóm,
và không bước nào nhận nó. Chỗ đau khác hai mệnh đề kia: `I-021` **đã bị trỏ vào** — ô `I-015` của
bảng ba cột nhóm TIỀN nêu tên nó để nói được vế *phần tiền mặt so với két*, nên từ 2026-09-06 bảng
ấy mang một hàng **bị trỏ tới mà không tồn tại**.

**Hai đường, chủ repo chọn đường 1:**

| Đường | Vì sao chọn / không chọn |
|---|---|
| 1. ✅ Vào **nhóm TIỀN đã có**, thêm một hàng vào §1 | **Chọn.** `I-021` là một phép cộng tiền của một **ngày bán**, đứng cùng chỗ với `I-014` và `I-015`, và đã bị `I-015` trỏ vào — nó không mở một trục mới nào cả |
| 2. Nhóm thứ năm riêng (KÉT · TIỀN MẶT), đối xứng với ADR-042 | **Bác.** Đối xứng về hình thức, sai về nội dung: `I-019`/`I-020` phải có nhóm riêng vì trục **sản xuất theo mẻ** không phải tiền cũng không phải vòng đời (ADR-042, §4.1); `I-021` thì không xa nhóm nào — một nhóm cho đúng một mệnh đề vốn thuộc nhóm bên cạnh chỉ làm bảng khó đọc thêm |

**Decision:**

1. **`I-021` là hàng thứ tám của §1 — nhóm TIỀN**, đủ ba ô như bảy hàng còn lại: tầng 1 cho *một
   ngày bán một con số tiền đầu két* và *tiền đầu két không nằm trong tập tiền đã thu*, tầng 3 cho
   *không đường nào rút tiền khỏi két giữa buổi* (`shop-facts.md` §8.5), **tầng 4** cho *con số két
   cuối ngày là số người đếm rồi nhập* — ô này nói thẳng **"máy không ngăn được"** kèm cái máy có
   giữ thay vào, đúng luật 3 của §0.
2. **Hàng ấy có chủ: bước mới `P1-14`**, không sửa lùi entry `P1-04` đã `Done` (**ADR-008**). Pha 1
   vì thế có **mười bốn bước**; `P1-01`…`P1-13` **giữ nguyên ID**, `P1-14` chỉ nối vào cuối — cùng
   lý do đã ghi ở ADR-042: renumber làm vỡ mọi neo đang tồn tại.
3. **`P1-14` không có file prompt riêng.** Luật lane `prompt/SD/` là *viết được prompt của một bước
   khi mọi bước ở cột **Cần xong trước** của nó đã `Done`* (T-051); ở đây tiền đề (`P1-04`) đã xong
   và bước được thi hành **ngay trong lượt chốt ADR này**, nên một file prompt sẽ được viết rồi tự
   đọc trong cùng một lượt — đúng loại tài liệu nghi lễ `CLAUDE.md` §3.8 cấm. `prompt/SD/README.md`
   ghi thẳng chỗ trống ấy và lý do, thay vì để người sau tưởng là bỏ sót.
4. **Cổng chất lượng §9 không đổi một chữ** — nó đã bỏ số đếm cứng ở ADR-042 và nay đối chiếu
   **danh sách mã**, nên hàng `I-021` xuất hiện là nó tự hết vắng mặt. Đây là bằng chứng đường sửa
   của ADR-042 đúng: cùng một dạng lỗi lặp lại lần thứ hai trong ba ngày, và lần này cổng **không**
   phải sửa theo.

**Why.**
Đường 2 nghe an toàn hơn vì nó lặp lại đúng cái vừa làm cho `I-019`/`I-020`, nhưng lặp hình thức
của một quyết định mà bỏ **lý do** của nó là cách nhanh nhất để sinh ra một bảng đúng luật mà vô
nghĩa. Lý do của ADR-042 là *trục nội dung khác hẳn ba nhóm có sẵn*; `I-021` không có lý do ấy —
nó là tiền, đúng nghĩa đen, và ô `I-015` đã cần nó đứng cạnh mình.

Phần đắt nhất của hàng mới **không** phải công thức, mà là chỗ nó **chỉ tới tầng 4**: hệ thống
không có đường nào biết trong két thật có bao nhiêu tiền. Một bảng ghi hàng này là *tầng 1* vì nhìn
thấy một phép trừ chính xác sẽ dạy pha 2 rằng chỗ này đã được máy giữ — đúng **rủi ro lớn nhất của
cả pha 1** mà kế hoạch §10 gọi tên, và đúng thứ ô cổng §9 thứ hai tồn tại để bắt.

**Ảnh hưởng:**
`docs/product/1-system-design/03-bao-ve-invariant.md` (khối mở đầu · tiêu đề §1 · **một hàng mới**
`I-021` · ô `I-015` sửa pointer · §1.3 viết lại · §1.4 hai hàng · **§1.5 mới**) ·
`master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §6 (tiêu đề, hàng `P1-14`, dòng chạy song song,
cột *Cần xong trước* của P1-07/P1-10) · §7 (tiêu đề) · `work/backlog.md` · `work/backlog_done/backlog_SD.md` ·
`prompt/SD/README.md` · `docs/product/00-index.md` (một dòng) · `prompt/AD/README.md` và
`work/backlog_done/backlog_AD.md` (hai pointer P1-13 quét sót, vẫn viết *"mười hai bước"*) ·
`work/findings.md` **F-026** (đóng hẳn).

### ADR-045 — Bốn ràng buộc kiến trúc ẩn có nhà ở pha 1, mỗi cái một dấu hiệu đo được; đóng nốt F-027

**Trạng thái:** Đã chốt 2026-09-08, bước **P1-08** (`master_plan/SD_master_plan_banh_cuon_ba_thanh.md`
§6). **ADR-041** (điểm 3) giao thẳng ba vế còn lại cho bước này chốt.

**Vấn đề nó giải quyết.**
`work/findings.md` **F-027** (mở 2026-09-04, P1-02) đo được rằng **bốn** ràng buộc quyết định hình
dạng của cả hệ thống — *một tiến trình · không hàng đợi · không bộ nhớ đệm · một chỗ chạy duy nhất*
— chỉ tồn tại ở `master_plan/prompt-fullstack.md` §6.8, một **bản xuất khẩu** mà **ADR-035** đã
chốt là **không sở hữu thứ gì**. **ADR-041** (2026-09-07) đặt tên chủ cho vế thứ tư và nói rõ nó
**không** chốt hộ ba vế kia. Cùng lúc, hai trong bốn ràng buộc ở bản xuất khẩu có kèm một dấu hiệu
xem lại (*confirm đơn > 500ms* · *menu > 200 món*) và hai cái còn lại **không có gì** — mà một ràng
buộc không có dấu hiệu thì hoặc được giữ mãi vì không ai dám bỏ, hoặc bị bỏ vì cảm tính.

**Decision:**

1. **Bốn ràng buộc có owner là pha 1**, ở `docs/product/1-system-design/05-realtime-va-du-phong.md`
   §2, mang mã cục bộ `RB-1`…`RB-4`. Chúng là **tính chất và giới hạn**, không phải cách triển
   khai: bảng §7 của `prompt-fullstack.md` xếp *"ràng buộc kiến trúc ẩn + dấu hiệu phải xem lại"*
   vào đầu ra bắt buộc của pha 1, và giữ nguyên cách chia ấy.
2. **Mỗi ràng buộc có đúng một dấu hiệu đo được**, kèm **ai đo và bằng cái gì đã có**. Hai dấu hiệu
   của bản xuất khẩu (500ms · 200 dòng suất bán) được **nhận** làm dấu hiệu chính thức — bước này
   không nghĩ ra con số mới ở chỗ đã có một con số dùng được. Hai dấu hiệu còn lại đặt mới, và cả
   hai cố ý đo bằng thứ **đã tồn tại**: nhật ký khởi động của hệ thống (`RB-1`), và dòng *"còn N
   lượt bán trên giấy chưa nhập"* của bảng đối soát cuối ngày (`RB-4`, `master_plan/shop-facts.md`
   §6.11).
3. **Dấu hiệu bật ⇒ mở lại quyết định, không tự động bỏ ràng buộc**, và bỏ thì ghi một ADR mới.
   Riêng `RB-1`: dấu hiệu bật **không** cho phép thêm tiến trình thứ hai ngay — chỗ chung giữ
   *"màn nào đang nối"* phải có **trước**, nếu không thì việc nới ràng buộc chính là dựng ra cái
   hỏng mà ràng buộc ấy sinh ra để chặn.
4. **Tên công nghệ vẫn không vào pha 1** (**ADR-035** · **ADR-041** điểm 3): §1.1 của file mới viết
   *tính chất* của đường đẩy (giữ kết nối mở trong bộ nhớ tiến trình) chứ không viết tên giao thức;
   tên của *chỗ chạy duy nhất* ở `master_plan/shop-facts.md` §1.

**Rejected alternatives:**

- **Chép bốn ràng buộc từ bản xuất khẩu vào pha 1 y nguyên, không đặt dấu hiệu.** Bác — đó đúng là
  trạng thái hôm nay, chỉ đổi chỗ ở: kế hoạch §6 đặt đầu ra kiểm chứng được của P1-08 bằng
  *"mỗi cái có một dấu hiệu đo được, không phải một lời hứa"*.
- **Giao cả bốn cho pha 5 (Deploy) và pha 3 (BE)** — đường 1 mà F-027 đã liệt. Bác: P1-08 chạy
  **trước** hai pha ấy, nên nó vẫn phải viết dấu hiệu cho những thứ chưa ai sở hữu; và ràng buộc
  *một tiến trình* không phải một lựa chọn triển khai, nó là hệ quả trực tiếp của cách đường đẩy
  giữ kết nối.
- **Đặt dấu hiệu bằng một phép đo phải dựng thêm mới đo được** (số kết nối đang mở, độ trễ trung
  bình mỗi phút). Bác: một dấu hiệu không ai đo là một dấu hiệu không tồn tại — cùng bài học với
  `work/findings.md` **F-012**, chỗ trống được che bằng một cái tên.
- **Chốt luôn cửa sổ thời gian gọi là *quán mất kết nối*.** Bác — nó quyết định lúc nào quán ngừng
  bán trên web, tức một đánh đổi của **quán** (`CLAUDE.md` §3.5). Mở `U-043` thay vì tự chọn.

**Chỗ ADR này KHÔNG chốt:**
- **Con số chu kỳ** của đường kéo dự phòng — pha 3 (file mới §1.2).
- **Cách chạy** ở chỗ duy nhất ấy: theo dõi, khởi động lại, triển khai — pha 5.
- **Cửa sổ thời gian** để gọi là *quán đang mất kết nối* — `docs/product/99-unknowns.md` **U-043**.
  *Đã có lời chủ quán **2026-09-16**: không có cửa sổ nào — máy **báo**, **POS quyết**, mở lại bằng
  **nút**; lời ấy lật luật 1 của §3 mà ADR này dựng ⇒ **ADR-047**, U-053 đã đóng 2026-09-25: chủ quán dùng 5G bấm tắt; U-061 đã đóng 2026-09-27: tuân I-008 cả trước lúc bấm.*
- **Câu chữ dòng thông báo** cho khách khi ba kênh tự bấm dừng — chưa chốt (`quality/invariants.md`
  **I-008**), hỏi khi dựng màn ở pha 4.

**Applies to:**
`docs/product/1-system-design/05-realtime-va-du-phong.md` (file mới) ·
`docs/product/00-index.md` (một dòng bảng *Pha 1*) ·
`docs/product/1-system-design/architecture.md` §5 (một dòng trỏ) · §13 (một hàng) ·
`01-ranh-gioi-he-thong.md` §5 · `02-thoi-gian-ngay-ban.md` §5 · `03-bao-ve-invariant.md` §5
(hàng **P1-08** của ba bảng *bước sau đọc gì*) · `work/findings.md` **F-027** (đóng nốt) ·
`docs/product/99-unknowns.md` (**U-043** mới) · **ADR-041** (vế thứ tư đã chốt từ trước).

### ADR-046 — Hoàn tiền chéo phương thức vào I-021 bằng hai hạng tử riêng, không đổi nghĩa *doanh thu tiền mặt*

**Trạng thái:** Đã chốt 2026-09-15, T-073. Nguồn là lời chủ quán 2026-09-08 đóng
`docs/product/99-unknowns.md` **U-044**: *"tuỳ vào tình hình thực tế, pos quyết định."*

**Vấn đề nó giải quyết.**
`master_plan/shop-facts.md` §6.4 nay chốt rằng hoàn tiền **trả lại bằng gì** cũng không có luật
cứng: khách đã chuyển khoản có thể được hoàn bằng tiền mặt lấy trong két, và ngược lại. `quality/invariants.md`
**I-021** viết từ 2026-09-04 đã tự khai hậu quả: có một đường tiền rời két giữa buổi thì phép trừ
*két cuối ngày − tiền đầu két* **thiếu một hạng tử**, và mệnh đề phải **viết lại**. Câu hỏi của ADR
này là hạng tử ấy vào công thức bằng hình dạng nào — vì có hơn một cách viết đúng số học, và chúng
khác nhau ở chỗ màn đối soát còn **tìm ra lý do** được hay không (§6.10).

**Decision:**

1. **Hai hạng tử riêng, đặt tên theo ca chéo**: trừ *hoàn trả bằng tiền mặt cho khoản đã thu bằng
   chuyển khoản*, cộng *hoàn trả bằng chuyển khoản cho khoản đã thu bằng tiền mặt*. Hoàn **cùng**
   phương thức không sinh hạng tử nào — nó đã nằm trong doanh thu tiền mặt như từ trước tới nay.
2. ***Doanh thu tiền mặt* giữ nguyên nghĩa**: một lần hoàn trừ vào doanh thu của **phương thức đã
   thu**, rơi vào **ngày hoàn** (§6.4, chốt 2026-09-01). Không con số doanh thu nào đổi định nghĩa
   vì ADR này.
3. **Vết hoàn tiền ghi thêm phương thức trả lại** — câu thứ năm cạnh *bao nhiêu · đơn nào · ai bấm ·
   lý do*. Đây là **suy ra**, không phải lời chủ quán (§6.4 ghi rõ *cách đọc*): không có nó thì hai
   hạng tử ở điểm 1 không mở ra được thành danh sách từng khoản (`architecture.md` §6.4 luật 2).
4. **Một lần hoàn thiếu phương thức trả lại ⇒ ngày ấy CHƯA đối soát xong, không phải *lệch*** —
   cùng hình dạng ngày chưa có tiền đầu két (I-021) và ngày còn `N > 0` lượt trên giấy (**ADR-037**).

**Rejected alternatives:**

- **Định nghĩa lại *doanh thu tiền mặt* theo phương thức TRẢ RA** (hoàn tiền mặt thì trừ vào doanh
  thu tiền mặt, bất kể đã thu bằng gì). Số học khớp, nhưng lần hoàn chéo **biến mất** vào trong một
  con số tổng — đúng thứ `architecture.md` §6.4 luật 2 cấm — và *doanh thu tiền mặt* thành một con
  số dòng tiền chứ không còn là doanh thu.
- **Coi hoàn tiền mặt là một *khoản rút giữa buổi***. Bác: chủ quán chốt quán **không** có nghiệp
  vụ nộp bớt tiền giữa buổi (§8.5, 2026-09-04); gộp hai thứ vào một chữ là mở cửa cho một nghiệp vụ
  chủ quán đã nói không tồn tại.
- **Cấm hoàn chéo phương thức cho gọn công thức.** Bác — lật ngược lời chủ quán vừa chốt
  (`CLAUDE.md` §3.5).
- **Chỉ ghi thêm một dòng cảnh báo cạnh mệnh đề cũ.** Bác — chính I-021 viết *"viết lại chứ không
  phải viết thêm"*.

**Chỗ ADR này KHÔNG chốt:**
- **Phía chuyển khoản đối chiếu một lần hoàn chuyển khoản với nguồn nào.** §6.10 đối chiếu phần
  chuyển khoản với **tin nhắn báo có** — tức tiền **vào**; một lần hoàn chuyển khoản là tiền **ra**,
  và chưa lời nào nói nó được đối chiếu với cái gì. Chưa chặn bước nào của pha 1; phải chốt trước
  khi dựng màn đối soát.
- **Con số trên màn đối soát trông thế nào** — pha 4.

**Applies to:**
`quality/invariants.md` **I-021** (viết lại) · `master_plan/shop-facts.md` §6.4 · §7.1 · §8.5 ·
`docs/product/1-system-design/architecture.md` §6.4 · `06-so-rui-ro.md` `RR-3` ·
`docs/product/99-unknowns.md` (**U-044** đóng).

---

### ADR-047 — Dừng nhận đơn web khi mất kết nối là quyết định của NGƯỜI, không của một cửa sổ thời gian

**Trạng thái:** Đã chốt 2026-09-16, T-078. Nguồn là lời chủ quán cùng ngày đóng
`docs/product/99-unknowns.md` **U-043**: *"hiên thông báo để pos quyết định nếu dừng cần có nut mở
lại"*.

**Vấn đề nó giải quyết.**
`docs/product/1-system-design/05-realtime-va-du-phong.md` §3 (viết 2026-09-08, **ADR-045**) chốt
**bốn câu luật** cho cơ chế mà `quality/invariants.md` **I-008** giao lại, và câu luật thứ nhất
viết thẳng: *phán quyết đứng ở phía hệ thống, không phía quán* — lý do là đúng lúc phải phán quyết
thì quán là bên đã mất tiếng nói. Bước ấy **không tự chọn** độ dài cửa sổ; nó mở `U-043` và để chủ
quán trả lời. Lời chủ quán về **không** trả lời con số: nó trả lời rằng **không có con số nào cả**,
vì người quyết dừng là **POS**, không phải một cái đồng hồ. Hai câu — luật 1 của §3 và câu
*"có mạng lại thì ba kênh kia mở lại ngay"* ở phần *Verification* của `I-008` — nay **mâu thuẫn với
lời chủ quán**, và ADR này ghi lại chuyện xử chúng thế nào.

**Decision:**

1. **Lời chủ quán thắng lời của tài liệu thiết kế.** Hai câu trên sửa theo lời chốt, trong cùng
   thay đổi đóng `U-043` (`CLAUDE.md` §2: một sự thật, một chủ — hai chỗ nói ngược nhau là bug sửa
   ngay, không phải task sau).
2. **Luật 1 của §3 tách làm hai vế, không bị xoá.** *Phát hiện* vẫn ở phía hệ thống và vẫn không
   chờ quán báo — lý do cũ vẫn đúng. *Quyết dừng* thì ở phía **POS**: máy hiện một thông báo ở
   quầy, POS quyết ba kênh khách tự bấm có dừng hay không.
3. **Mở lại là một nút người bấm.** Không có đường tự mở lại khi tín hiệu về — đây là lời chủ quán
   nói thẳng, không phải suy ra.
4. **`I-008` KHÔNG đổi một chữ ở mệnh đề.** Đơn tạo ra trong lúc quán mù vẫn là đơn không được phép
   tồn tại; thứ đổi là **cơ chế**, và cơ chế chưa bao giờ thuộc mệnh đề ấy.
5. **Chỗ lý do cũ để lại thành một câu hỏi có tên, không thành một luật tự chọn.** Ca quán **mất
   mạng hẳn** — POS không nhìn thấy thông báo và không bấm được gì — là đúng ca `I-008` sinh ra để
   chặn. **Cập nhật 2026-09-25:** U-053 đã có lời — chủ quán dùng 5G bấm tắt
   (`shop-facts.md` §6.11); U-061 đã đóng 2026-09-27: tuân I-008 cả trước lúc bấm.

**Rejected alternatives:**

- **Giữ nguyên luật 1 và đọc lời chủ quán như *chỉ nói về ca chập chờn*.** Bác: đó là đọc hộ chủ
  quán một điều kiện mà lời chốt không có (`CLAUDE.md` §3.5), và nó để hai câu ngược nhau cùng sống
  trong repo — đúng hình `work/findings.md` **F-001**.
- **Suy ra một đường lai: máy tự dừng sau X phút, POS được bấm mở lại sớm hơn.** Bác: chữ **X** ấy
  chính là con số chủ quán vừa từ chối đọc ra.
- **Xoá hẳn luật 1 vì nó đã sai.** Bác: lý do của nó vẫn đúng và vẫn cần người trả lời — xoá đi thì
  ca *quán mất mạng hẳn* biến mất khỏi tài liệu thay vì thành `U-053`.
- **Chờ `U-053` có lời rồi sửa cả hai chỗ một lần.** Bác: trong lúc chờ, hai câu đã biết là sai vẫn
  đang được đọc như thiết kế đã chốt.

**Chỗ ADR này KHÔNG chốt:**
- **Ai dừng khi quán mất mạng hẳn** — U-053 đã đóng 2026-09-25; chủ quán dùng 5G bấm tắt. U-061 đã đóng 2026-09-27: tuân I-008 cả trước lúc bấm.
- **Thông báo ở quầy trông thế nào, POS bấm ở đâu** — pha 4.
- **Máy dựa vào dấu hiệu nào để nói *đang mất kết nối*** — luật 2 của §3 (chạy trên chính đường
  việc và đơn đang đi) đứng nguyên; con số chu kỳ vẫn là **pha 3**.

**Applies to:**
`docs/product/1-system-design/05-realtime-va-du-phong.md` §3 · §4 · §5 ·
`docs/product/1-system-design/03-bao-ve-invariant.md` §3 (bảng *bước sau*) ·
`docs/product/1-system-design/07-cong-chat-luong-pha-1.md` §4 · §7 · §8 ·
`quality/invariants.md` **I-008** · `master_plan/shop-facts.md` §6.11 · §7.1 ·
`docs/product/99-unknowns.md` (**U-043** đóng, **U-053** đóng 2026-09-25; U-061 đã đóng 2026-09-27: tuân I-008 cả trước lúc bấm).

---

### ADR-048 — Pha 1 viết hộ pha sau thì VIẾT LẠI, không khai thành ngoại lệ

**Trạng thái:** Đã chốt 2026-09-20, T-079. Chủ repo chọn **đường 2** trong ba đường
`work/findings.md` **F-040** ghi sẵn, sau khi bước **P1-12** (2026-09-16) đo ranh giới pha lần đầu
trên cả tám file pha 1 và **không tự sửa** — nó là một phép đo.

**Vấn đề nó giải quyết.**
**ADR-035** (2026-09-04) chia quyền sở hữu theo pha: lược đồ ở **pha 2**, hợp đồng API ở **pha 3**,
route ở **pha 4**. `docs/product/1-system-design/architecture.md` viết **trước** ranh giới ấy
(`cf8bd83`, 2026-08-31), và lúc P1-01 dựng ranh giới thì **chỉ §8** được viết lại cho khớp. Ba chỗ
không ai quét còn lại: **§3.1** chỉ định sẵn hình dạng một ràng buộc database, **§4** mang một
`bảng.cột` **trong tiêu đề mục**, **§12.2** kê thẳng một **hợp đồng API bốn dòng**. Chỗ đắt là
§12.2: pha 2 và pha 3 sẽ đọc nó như **đầu vào đã chốt**, tức thừa kế một quyết định chưa ai ra —
đúng ca **F-023**, ngược chiều.

Ba đường ra đã ghi trong F-040: **(1)** khai thêm vào ngoại lệ §12.3 · **(2)** viết lại bằng ngôn
ngữ tầng · **(3)** mở pha 3 sớm.

**Decision:**

1. **Đường 2.** Cả ba chỗ viết lại bằng **ngôn ngữ tầng** — nói *cái gì phải đúng* và *tầng nào
   giữ*, không nói *bảng nào, cột nào, endpoint nào*. Nghĩa giữ nguyên từng vế, kể cả vế đắt nhất
   của §3.1 (*ràng buộc phải phủ cả trạng thái đang thu tiền*), vì đó là **hành vi**, không phải
   lược đồ.
2. **Đường 1 bị loại, và lý do là lý do chung.** Khai thêm vào ngoại lệ thì rẻ, nhưng nó biến một
   **ngoại lệ có tên** thành một **vùng miễn trừ** — và **F-041** vừa chứng minh chuyện ấy xảy ra
   thật: dòng ignore duy nhất của Gate 1d ghi lý do *"§12.3"* trong khi dòng nó che nằm ở **§12.2**,
   tức một ngoại lệ đã đứng tên cho một dòng ngoài mục mình suốt chín ngày mà không ai thấy.
3. **Đường 3 bị loại vì nó mở pha sai lý do.** `docs/product/3-be/` mở ra khi pha 3 **bắt đầu**,
   kèm một dòng chủ sở hữu ở `CLAUDE.md` §2 trong cùng thay đổi — không phải để chứa bốn dòng chưa
   ai chốt.
4. **§12.3 giữ nguyên tư cách ngoại lệ có tên.** Nó tự khai *trong thân mục* rằng nó cố ý vượt ranh
   giới và là **đề xuất gửi sang pha 2**. Sau lượt này câu khai ấy vừa khít phạm vi nó tuyên bố:
   đúng hai thứ (*tên bảng, tên cột*), đúng một mục, không còn gánh hộ một endpoint ở mục khác.
5. **Một ngoại lệ sống trong THÂN TÀI LIỆU, không sống trong file ignore.** `scripts/check-phase-boundary.ignore`
   nay **rỗng**. Ignore là chỗ khai *một dòng cố ý*, và mỗi mục ở đó phải khớp một chuỗi có thật —
   khi chuỗi biến mất thì mục phải bị gỡ (`CLAUDE.md` §5), nếu không nó âm thầm che cả những dòng
   sinh sau.
6. **Cổng được vá trong cùng thay đổi, kèm ca hồi quy.** `PAT_API` nới từ
   *động từ HTTP + `/`* thành *động từ HTTP + chữ hoặc `/`*, cộng hai ca:
   một ca đòi **đỏ** trên đúng bốn dòng §12.2 cũ, một ca đòi **xanh** trên văn xuôi pha 1 thường.
   Không có ca thứ hai thì lần nới sau sẽ khép lại để cho êm. Đây là lần thứ **ba** trong một tuần
   một script đọc văn bản bằng phép lọc hẹp hơn thứ nó phải hiểu (**F-035** · **F-039** · **F-041**),
   nên `CLAUDE.md` §3.8 — *luật chỉ dựng sau khi cùng một vấn đề đã tốn hai lần* — đã đủ điều kiện.

**Hệ quả.** Ô **10** của cổng chất lượng pha 1 tick ⇒ cổng **10/10**; `F-040` và `F-041` đóng. Đủ
mười ô **không** phải câu *"được, sang pha 2"* — ký chuyển pha vẫn là quyền chủ repo
(`docs/product/1-system-design/07-cong-chat-luong-pha-1.md` §8).

**Pointer sửa trong cùng thay đổi** (`CLAUDE.md` §7.2):
`docs/product/1-system-design/architecture.md` §3.1 · §4 · §12.2 ·
`docs/product/1-system-design/07-cong-chat-luong-pha-1.md` §7 (ô 10) · §8 ·
`scripts/check-phase-boundary.sh` · `scripts/check-phase-boundary.ignore` ·
`scripts/check-phase-boundary.test.sh` (ca 9 · ca 10) ·
`master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §9 ·
`docs/private/work-flow-session/guidline/vi-du-mot-task-chay-that-P1-12.md` §10 ·
`work/backlog_done/backlog_AD.md` (hai pointer trỏ vào tiêu đề §4) ·
`work/findings.md` (**F-040** · **F-041** đóng).

### ADR-049 — Pha 2 có kế hoạch riêng ở `master_plan/`, mã bước là `P2-XX`, và đầu ra đi vào thư mục MỚI `docs/product/2-db/`

**Trạng thái:** Đã chốt 2026-09-20 (T-080). Chủ repo yêu cầu trong phiên: *"chuyển sang pha 2, hãy
làm master plan: mục tiêu của pha 2 là gì, làm thế nào để kiểm tra, các bước thực hiện pha 2, mục
tiêu các bước, cách kiểm tra"*. Nó **chép hình dạng** của **ADR-033** (kế hoạch pha 1) và **không**
sửa một câu nào của **ADR-035** hay **ADR-039** — hai ADR ấy đã đặt sẵn chỗ cho pha 2, quyết định
này chỉ dựng đường đi tới đó.

**Decision:**

1. **Kế hoạch pha 2 ở `master_plan/DB_master_plan_banh_cuon_ba_thanh.md`**, cạnh kế hoạch pha 1,
   và nó **không sở hữu sự thật nào**: thứ tự · mức · đầu ra kiểm chứng được là của nó; trạng thái
   là của `work/backlog.md`; lược đồ là của pha 2 khi pha 2 viết ra.
2. **Mã bước là `P2-01`…`P2-14`**, cùng hình với `P1-XX` (ADR-033). Không dùng `DB-XX`: bản nháp
   pha 1 đã cho thấy một tiền tố mang **hai** nghĩa (mã task và mã quyết định) là cái bẫy
   `work/findings.md` **F-015** · **F-021** · **F-022** ghi lại.
3. **Đầu ra vào thư mục mới `docs/product/2-db/`**, một chủ đề một file, và thư mục ấy **ra đời
   cùng dòng nội dung đầu tiên** — ở `P2-03`, không sớm hơn (`docs/product/00-index.md` → *Luật
   ghi*; **ADR-035** luật 2).
4. **Năm tầng bảo vệ của pha 1 dịch sang pha 2 thành năm thứ dựng được** — ràng buộc trong lược đồ ·
   ranh giới giao dịch · một đường ghi duy nhất · chỗ cất vết · một câu truy vấn ra 0 dòng — và
   **không được tự hạ tầng**: dựng không nổi ràng buộc cho một hàng *tầng 1* là một `F-XXX` gửi
   ngược pha 1, không phải lý do để hàng ấy tụt tầng (kế hoạch pha 2 §7).
5. **Mảng admin không nằm trong mười bốn bước**; nó chạy theo lane của nó (**ADR-036**). Hai chỗ
   giao nhau — *người và chỗ đứng theo thời điểm*, *quy ước dữ liệu* — được gọi tên trong kế hoạch
   §3 để không ai lấn.

**Why:**

- **Hình dạng đã chạy một pha và đã bắt được lỗi thật.** Kế hoạch pha 1 với sáu cột, từ vựng bắt
  buộc và cổng *mỗi ô một cách chứng minh* là thứ đã làm ô 10 của cổng pha 1 **không tick được**
  ngày 2026-09-16 thay vì tick trơn (**F-040** · **F-041**, đóng ở **ADR-048**). Chép hình dạng ấy
  rẻ hơn nhiều lần việc nghĩ ra một hình mới cho pha 2.
- **Pha 2 là pha đầu tiên đụng vào dữ liệu thật, nên chỗ sai đắt hơn hẳn.** Một quyết định pha 1
  viết sai thì sửa bằng cách sửa một đoạn văn; một lược đồ sai sau vài tuần quán chạy thật thì sửa
  bằng cách mang theo dữ liệu bán hàng thật qua một lần đổi lược đồ.
- **Cột *bước nào sinh ra nó* thay cho cột *hôm nay có chưa*.** Bảng §2 của kế hoạch pha 1 dùng cột
  trạng thái và cột ấy đã hết đúng mà không ai cập nhật — `work/findings.md` **F-033**. Một cột nói
  về **kế hoạch** thì không trôi; một cột nói về **trạng thái** trong một file không sở hữu trạng
  thái thì luôn trôi (**F-001**).
- **Gate 1d hôm nay mù với pha 2.** `scripts/check-phase-boundary.sh` chỉ đọc
  `docs/product/1-system-design/`, và bộ mẫu SQL của nó sẽ **đỏ** với đúng thứ pha 2 phải viết. Nên
  `P2-02` là một bước riêng trong bảng, không phải một ghi chú: không có nó, cả pha 2 viết endpoint
  mà không cổng nào đỏ — đúng hình **F-041**, lần này không có ai đứng đọc.

**Rejected alternatives:**

- *Không cần kế hoạch, cứ mở `docs/product/2-db/` rồi dựng lược đồ theo đề xuất 16 bảng.* Bác.
  `docs/product/1-system-design/architecture.md` §8 đã đo **tám** chỗ đề xuất ấy chưa có chỗ cất
  (vết hoàn tiền · nợ · vết thao tác · ai đang trực · note *đem về* · đã phục vụ · mẻ · lượt nhập
  bù). Thi công nó như một lược đồ đã chốt là rủi ro lớn nhất của cả pha (kế hoạch §10).
- *Gộp mười bốn bước thành bốn bước lớn theo bốn nhóm bảng của đề xuất.* Bác: biên nhận của một
  bước như thế là *"đã tạo xong nhóm bảng"*, thứ không chứng minh gì. Chẻ theo **nhóm mệnh đề** thì
  mỗi bước có sẵn phép chấm — cố tình dựng trạng thái sai và xem database có từ chối không.
- *Để mô tả dài của `P2-XX` ngay trong `work/backlog.md`.* Bác, cùng lý lẽ **ADR-034** và
  **ADR-036**: `scripts/brief.sh` cắt *Ready* ở sáu mục, nên mười bốn dòng đổ vào đó đẩy tám dòng
  ra khỏi tầm nhìn của mọi phiên mới (**F-012**).
- *Kéo lược đồ mảng admin vào cùng pha 2 cho đủ một lần.* Bác **tạm thời**: phần lớn lane admin
  đang chờ lời chủ quán, nên một lược đồ admin dựng hôm nay là một lược đồ đoán. Đây là chỗ kế
  hoạch **suy ra**, không phải lời chủ repo (kế hoạch §8) — chủ repo muốn ngược lại thì bảng §6 dài
  thêm, không bước nào đổi nghĩa.

**Ba chỗ quyết định này CHƯA chốt, và cố ý để lại cho chủ repo** (kế hoạch §8): lược đồ admin đi
cùng pha 2 hay đi theo lane của nó · ba hàng `CLAUDE.md` §2 đổi ở ba bước khác nhau hay đổi hết ở
lượt mở thư mục · nhà cho `work/findings.md` **F-034** (*mất hẳn bản ghi đã ghi*) là `P2-09`, pha 5,
hay một bước riêng.

**Pointer sửa trong cùng thay đổi** (`CLAUDE.md` §7.2): `CLAUDE.md` §2 (hàng *Schema* trỏ sang kế
hoạch pha 2) · `docs/product/00-index.md` (bảng *Sáu pha*) · `work/backlog.md` (T-080).

---

### ADR-050 — Năm tầng của pha 1 dịch sang pha 2 thành năm thứ DỰNG ĐƯỢC, mỗi thứ một phép chấm; và ba câu pha 2 không được viết ra

**Trạng thái:** Đã chốt 2026-09-22 (P2-01, bước 1/14 của pha 2 —
`master_plan/DB_master_plan_banh_cuon_ba_thanh.md` §6). Nó **không lật** một câu nào của
**ADR-035** (ranh giới sở hữu theo pha) hay **ADR-049** (kế hoạch pha 2): ADR-049 điểm 4 đã nêu
**tên** năm thứ ấy, quyết định này viết **nghĩa đầy đủ** và **phép chấm** của từng thứ — phần
ADR-049 cố ý để lại cho bước đầu tiên của pha.

Nó cũng **không sở hữu tầng**. Tầng giữ từng `I-0xx` là của pha 1
(`docs/product/1-system-design/03-bao-ve-invariant.md`, **ADR-035**). Quyết định này chỉ trả lời
một câu: *pha 2 nợ cái gì cho mỗi tầng, và biên nhận trông như thế nào.*

**Decision:**

**1. Từ vựng bắt buộc — năm tầng, mỗi tầng ba ô.** Mọi bước của pha 2 dùng đúng bảng này; bước nào
thấy mình cần một ô thứ tư thì đó là một `F-XXX`, không phải một cách đọc riêng.

| Tầng ở pha 1 | Pha 2 **nợ** cái gì | **Chấm** bằng | **KHÔNG** phải biên nhận |
|:--:|---|---|---|
| **1** — cơ sở dữ liệu giữ | một **ràng buộc thật trong lược đồ**: khoá duy nhất (kể cả khoá duy nhất chỉ áp cho vài trạng thái), điều kiện kiểm, khoá ngoại bắt buộc | cố tình dựng trạng thái sai **bằng tay** ⇒ database **từ chối**, và **dán nguyên lời từ chối** | *"đã tạo xong bảng"* · một dòng bình luận nói rằng nó sẽ từ chối · một phép kiểm nằm ở tầng ứng dụng |
| **2** — một giao dịch giữ | một **ranh giới giao dịch viết ra**: bảng nào cùng sống hoặc cùng chết trong một lần ghi | cắt giữa chừng ⇒ **không nửa nào sống sót**, dán output | *"vì hai lệnh chạy liền nhau"* · một thứ tự ghi không ai cưỡng chế được |
| **3** — miền nghiệp vụ giữ | lược đồ **không mở đường ghi thứ hai** tới ô ấy: con số tổng **cộng lại từ chi tiết**, không đứng thành một ô ai cũng ghi được | **liệt kê mọi đường ghi** tới ô đó ⇒ phải đúng **một** | một quy ước *"chỉ ghi qua chỗ này"* mà lược đồ vẫn để ngỏ đường thứ hai |
| **4** — người + thủ tục giữ | một **chỗ cất vết**: ai · lúc nào · lý do · bản trước và bản sau — và vết **sống độc lập** với bản ghi nó nói về | **xoá bản ghi gốc** ⇒ vết **vẫn đọc được** sau nhiều ngày, dán output | một cột *"ghi chú"* · một vết chết theo bản ghi gốc · một bản ghi lịch sử không có **bản trước** |
| **5** — phép đối chiếu bắt sau khi hỏng | **đúng một câu truy vấn ra 0 dòng**, gom vào bộ chạy sau khi đóng quán (`P2-11`) | **cài một lỗi thật vào dữ liệu** ⇒ đúng câu ấy ra **khác 0** | một câu truy vấn chưa bao giờ đỏ · một phép đối chiếu vẫn còn viết bằng lời |

**2. Ba luật khi dịch** — không luật nào là hình thức:

1. **Không tự hạ tầng.** Dựng không nổi ràng buộc cho một hàng *tầng 1* thì đó là một `F-XXX` gửi
   ngược pha 1, **không** phải một lý do để hàng ấy tụt xuống tầng 3. Hạ tầng trong im lặng là đúng
   thứ kế hoạch pha 1 §10 gọi là rủi ro lớn nhất của pha ấy, chỉ khác chiều: pha 1 sợ **ghi tầng
   cao hơn sự thật**, pha 2 sợ **hạ tầng cho dễ dựng**.
2. **Mỗi mệnh đề vẫn phải có câu truy vấn của nó, kể cả khi ràng buộc đã đứng ở tầng 1.** Ràng buộc
   cũng bị người ta gỡ; câu truy vấn là thứ phát hiện ra điều đó. Luật này chép nguyên luật đọc số
   2 của `03-bao-ve-invariant.md` §0 — cùng câu, đổi chiều thi hành.
3. **Một câu truy vấn chưa bao giờ ra khác 0 là một câu truy vấn chưa được chứng minh.** Bộ đối
   chiếu phải được chạy **một lần trên dữ liệu có lỗi cài sẵn**. Đây là bản pha 2 của luật *"sửa
   lỗi thì phải có test đỏ trước, xanh sau"*, và không có nó thì cả bộ đối chiếu chỉ là một lời hứa
   xanh (`work/findings.md` **F-017** — một bộ lọc rỗng vì viết sai trông y hệt một bộ lọc rỗng vì
   không có lỗi).

**3. Ba câu pha 2 KHÔNG được viết ra, và viết gì thay vào.** Cột thứ ba là chỗ quyết định này khác
một lời cấm trơn: ranh giới chỉ giữ được khi bên bị cấm có câu để nói.

| Không được viết ở pha 2 | Đầu ra của | Pha 2 viết gì thay vào |
|---|---|---|
| endpoint · tên hàm · chữ ký API · quyền theo vai của một đường gọi | pha 3 · BE (**ADR-035**) | *"đường ghi tới ô này phải là **một**, và lược đồ không mở đường thứ hai"* |
| route · component · cái gì hiện ở màn nào | pha 4 · FE (**ADR-035**) | *"con số này phải **đọc ra được** bằng một phép cộng từ chi tiết"* |
| compose · backup theo lịch · cách phục hồi khi hỏng máy | pha 5 · Deploy | *"mỗi migration phải có **đường lùi chạy thật được**"* (`P2-09`) |

**4. Hai thứ pha 2 không mở lại.** Gặp chỗ **nghiệp vụ** chưa rõ ⇒ hỏi chủ quán, hoặc một `U-XXX`
(`CLAUDE.md` §3.5 — **không có mức L0**). Gặp một hàng **tầng** sai ⇒ một `F-XXX` gửi ngược pha 1,
**không** tự hạ tầng cho dễ dựng. Hai sổ, không bao giờ trộn.

**5. Bước này không mở `docs/product/2-db/`.** Thư mục ấy ra đời cùng **dòng nội dung đầu tiên** của
pha, ở `P2-03` (**ADR-035** luật 2 · `docs/product/00-index.md` → *Luật ghi*). Sau lượt chốt
ADR này, **không** file nào dưới `docs/product/2-db/` tồn tại.

**Why:**

- **Chữ *"phải do cơ sở dữ liệu giữ"* là một câu GỬI SANG pha 2, và nó chưa có người dịch.**
  `03-bao-ve-invariant.md` §0 luật đọc 4 nói thẳng: *"Mọi câu **"tầng 1"** ở đây là YÊU CẦU gửi pha
  2, không phải một ràng buộc đã có."* Chừng nào câu ấy chưa được dịch thành một hình dạng chấm
  được, mỗi lát trong năm lát lược đồ (`P2-04`…`P2-08`) sẽ tự hiểu nó một kiểu — và năm lát ấy được
  phép **chạy song song** (kế hoạch §6), tức năm cách hiểu sẽ gặp nhau ở `P2-13` chứ không sớm hơn.
- **Cột *KHÔNG phải biên nhận* tồn tại vì chỗ hỏng thật nằm ở đó.** Rủi ro không phải một bước quên
  dựng ràng buộc; rủi ro là một bước dựng xong rồi tự khai là đạt bằng *"đã tạo xong bảng"* — thứ
  không chứng minh gì (**ADR-049**, *Rejected alternatives*). Một thước chỉ đo được khi nó nói cả
  cái **không** tính.
- **Ba luật dịch đều là luật đã có ở nơi khác, và đều đã mất hiệu lực một lần.** Luật 2 là luật đọc
  số 2 của pha 1; luật 3 là hình dạng của **F-017**, thứ đã để một vòng rà tin vào một bộ lọc im
  lặng. Gom chúng vào một chỗ mà mọi bước pha 2 trích được rẻ hơn để mỗi bước tự nhớ.
- **Cổng §9 của kế hoạch cần một thước trước khi có cái để chấm.** Ô thứ ba của cổng đòi *"dán
  nguyên lời từ chối của database khi cố dựng trạng thái sai"*. Không có bảng ở điểm 1, ô ấy được
  tick bằng cảm giác — đúng thứ cổng pha 1 mất nhiều lượt để bỏ (`work/findings.md` **F-033**).
- **Hậu quả ở quán nếu bỏ bước này.** Một mệnh đề chạm tiền tụt tầng mà không ai thấy nghĩa là cái
  duy nhất chặn nó là người thao tác nhớ đúng luật, lúc đông khách. `I-001` tụt tầng ⇒ hai phiên
  chưa thanh toán trên một bàn ⇒ một hoá đơn không ai thu.

**Rejected alternatives:**

- *Để mỗi lát lược đồ tự quyết nghĩa của **tầng 1**, rồi thống nhất lại ở `P2-13`.* Bác: năm lát
  chạy song song, nên năm cách hiểu chỉ gặp nhau ở cuối pha — lúc mỗi lát đã có pointer trỏ vào và
  sửa phải sửa cả năm. Đây đúng hình `work/findings.md` **F-010** · **F-014** mô tả cho `work/scope.txt`,
  chỉ khác chỗ áp dụng.
- *Gộp bước này vào `P2-03` (quy ước dữ liệu) cho gọn.* Bác: `P2-01` đặt **thước**, `P2-03` dùng
  thước để chốt *tiền cất bằng gì*. Một lượt vừa đặt vừa dùng thước là lượt tự chấm mình — và chữ
  *"và"* nối hai danh từ khác nhau là dấu hiệu chẻ việc sai mà kế hoạch §6 gọi tên.
- *Viết kèm một lược đồ mẫu nhỏ để "dễ hình dung".* Bác, và đây là phương án nguy hiểm nhất vì nó
  hữu ích nhất trong ngắn hạn: một ví dụ `CREATE TABLE` trong ADR này sẽ được mười ba bước sau đọc
  như lược đồ đã chốt — đúng cách đề xuất 16 bảng ngày 2026-08-31 suýt trở thành lược đồ thật (kế
  hoạch §10 · `architecture.md` §8 đã đo **tám** chỗ đề xuất ấy chưa có chỗ cất).
- *Cho phép hạ tầng khi dựng không nổi ràng buộc, miễn là ghi lý do.* Bác: một ngoại lệ có lý do
  vẫn là một ngoại lệ, và pha 1 vừa trả giá cho đúng đường ấy — **ADR-048** chốt *pha 1 viết hộ pha
  sau thì **viết lại**, không khai thành ngoại lệ*. Hạ tầng là đổi một câu của pha 1, nên nó phải
  đi qua pha 1.

**Ba chỗ quyết định này CỐ Ý không chạm, vẫn thuộc chủ repo** (**ADR-049**, kế hoạch §8): lược đồ
admin đi cùng pha 2 hay theo lane của nó · ba hàng `CLAUDE.md` §2 đổi ở ba bước khác nhau hay đổi
hết ở lượt mở thư mục · nhà cho `work/findings.md` **F-034** (*mất hẳn bản ghi đã ghi*).

**Pointer sửa trong cùng thay đổi** (`CLAUDE.md` §7.2): `scripts/check-links.sh` (lane `prompt/DB/`
vào danh sách Gate 1b chấm — **F-007**) · `prompt/DB/` → `README.md` mới · `work/backlog.md`
(`P2-01` → *Done*, `P2-02` · `P2-03` → *Ready*) · `work/backlog_done/backlog_DB.md` (entry `P2-01` + *Mục lục*).

---

### ADR-051 — Lane pha 2 thí điểm: entry ở `work/backlog_done/backlog_DB.md` là hồ sơ thực thi DUY NHẤT của một bước, và trạng thái chỉ sống ở `work/backlog.md`

**Sửa đổi 2026-12-24** (T-543, ADR-180): khuôn *một entry là hồ sơ duy nhất* áp cho mọi việc từ L1, không riêng lane pha 2. Vế thời điểm ở
điểm 1 (*Nghiệm thu chỉ viết khi mọi bước phụ thuộc đã `Done`*) không còn áp dụng: viết ngay khi lập backlog, soát lại lúc nhận việc (ADR-180 điểm 3).

**Trạng thái:** Đã chốt 2026-09-25 — chủ repo đồng ý trong phiên đề xuất tinh gọn *"một hồ sơ thực
thi cho mỗi task, một nơi giữ trạng thái"* (T-083). Phạm vi là **thí điểm trên lane pha 2**
(`P2-03`…`P2-14`); lane pha 1, lane admin và task `T-XXX` giữ luật cũ cho tới khi thí điểm được
đánh giá.

**Context:**
Đo ngày 2026-09-25, trước quyết định này:

- Trạng thái của một bước pha 2 nằm ở **ba** chỗ: dòng `- [ ]`/`- [x]` ở `work/backlog.md`, cột
  *Trạng thái* (**Mở**/**Đóng**) ở *Mục lục* của `work/backlog_done/backlog_DB.md`, và dòng *✅ Xong ngày…* ở đầu
  entry. **Mức** của bước chép thêm ở cột *Mức* của *Mục lục*, trong khi owner của nó là kế hoạch
  §6 (`master_plan/DB_master_plan_banh_cuon_ba_thanh.md`).
- Hình ba chỗ ấy **đã trôi một lần thật**: `work/findings.md` **F-032** (2026-09-07) — *Mục lục*
  `work/backlog_done/backlog_SD.md` ghi **Đóng** cho hai bước thiếu dòng *✅ Xong ngày…*, gate xanh suốt vì không
  cổng nào canh mẫu `P1-XX`. F-032 chọn vá dòng thiếu; quyết định này bỏ luôn hình dạng cho lane pha 2
  — không còn hai chỗ thì không còn gì để lệch, và không phải dựng phép so thứ tư ở Gate 1c.
- Một bước có **hai** hồ sơ: entry (vì sao, hỏng thì mất gì, mười bước) và một file prompt ở
  `prompt/DB/` giữ *Acceptance* · *Verify* (luật *entry TRỎ, prompt GIỮ* — `work/backlog.md` →
  *Task Detail Template*).
- Commit của `P2-02` (`d57cf4f`) chạm **năm** file; **ba** là giấy tờ (file prompt, hai sổ backlog),
  **hai** là việc thật (script và bộ test của nó). `P2-01` (`0715382`) cùng hình.
- Luật 2 của `work/backlog_done/backlog_DB.md` viện dẫn **ADR-008** cho quy tắc *"prompt chỉ viết khi mọi bước
  phụ thuộc đã Done"*. ADR-008 nói về lịch sử git; quy tắc ấy là của **T-051**. Không gate nào bắt
  được, vì đường dẫn vẫn mở — một ví dụ sống của việc nhiều bản cùng nói một chuyện (**F-001**).

**Decision:**

1. **Một bước pha 2 có đúng một hồ sơ: entry của nó ở `work/backlog_done/backlog_DB.md`.** Entry có **ba nửa**,
   mỗi nửa một thời điểm viết:
   - *lúc lập kế hoạch* — Goal · vì sao · hỏng thì mất gì · cách hoàn thành · bẫy (các khối đang
     có);
   - *lúc nhận việc*, **chỉ khi mọi bước ở *Cần xong trước* đã `Done`** — khối **Nhận việc**: Phạm
     vi · Nghiệm thu · Kiểm chứng. Quy tắc thời điểm của T-051 **giữ nguyên**, chỉ đổi chỗ viết:
     Nghiệm thu viết sớm hơn là đoán (**F-013** · **F-017**);
   - *lúc đóng* — khối **Bàn giao**: kết quả, output gate, phần còn thiếu kèm link tới owner.
2. **File prompt riêng cho một bước không còn bắt buộc.** Lời gọi một phiên chỉ cần *"làm P2-XX theo
   entry của nó ở `work/backlog_done/backlog_DB.md`"*. Prompt **tái sử dụng được** vẫn viết ở `prompt/DB/`; hai
   file prompt đã có (`P2-01`, `P2-02`) ở lại làm bằng chứng, không chuyển nội dung.
3. **Trạng thái chỉ sống ở `work/backlog.md`.** Bỏ cột *Trạng thái* của *Mục lục*; dòng *✅ Xong
   ngày…* của `P2-01` · `P2-02` đổi thành khối **Bàn giao** cuối entry — giữ **kết quả**, không giữ
   **trạng thái**.
4. **Mức và thứ tự chỉ sống ở kế hoạch §6.** Bỏ cột *Mức* của *Mục lục* và chữ mức trong dòng đầu
   entry. Dòng đầu entry vẫn nói *cần xong trước* / *chặn* như **bản đọc nhanh**; lệch với §6 thì §6
   thắng và dòng entry là bug của lượt thấy nó.

**Rejected alternatives:**

- *Chuyển cả bốn sổ cùng lúc.* Bác: thí điểm trên một lane trước, đo lại, rồi mới áp rộng — đề xuất
  gốc tự đặt thứ tự ấy, và bốn sổ cùng đổi là bốn chỗ cùng hỏng nếu khuôn sai.
- *Viết sẵn Nghiệm thu cho mười hai bước còn lại ngay lượt này, "cho đủ khuôn".* Bác: phần lớn các
  bước ấy chưa hết chặn — Nghiệm thu viết lúc này là đúng loại câu đoán **F-013** · **F-017** ghi.
- *Bỏ luôn dòng* cần xong trước / chặn *ở đầu entry cho sạch bản chép.* Bác lúc này: phiên nhận việc
  cần biết ngay bước có nhận được không mà không mở thêm file; đổi lại, §6 được nói rõ là bên thắng.

**Hệ quả:**

- Một bước pha 2 xong chạm **hai** sổ thay vì ba chỗ giấy tờ (không còn file prompt, không còn
  *Mục lục* phải đổi). Đo lại sau `P2-03` · `P2-04` — mốc gốc là commit `d57cf4f`.
- **Chưa giải quyết ở đây:** vòng đời `work/scope.txt` và việc Gate 7b im lặng khi scope trống; nhãn
  PASS/FAIL/SKIP/NOTE của gate; phần *việc đã xong* chiếm phần lớn `work/backlog.md`; rút gọn
  `CLAUDE.md`. Mỗi việc một dòng *Ready* ở `work/backlog.md`, thứ tự theo đề xuất gốc — `CLAUDE.md`
  **sau cùng**, vì nó mô tả quy trình và rút trước là viết hai lần.
- **Đo lại 2026-09-28 (T-119, Claude Code; chủ repo chọn *"đánh giá thí điểm trước"* T-087).** Bảy
  bước đã xong từ khi thí điểm bắt đầu: `P2-03` · `P2-12` · `P2-04` · `P2-05` · `P2-06` · `P2-07` ·
  `P2-10`. Đếm của phiên đo, không phải con số chốt:
  - *Giấy tờ bắt buộc* — mốc `d57cf4f` là ba file (file prompt + hai sổ). Sau thí điểm: **không
    bước nào** có file prompt; commit của bước chạm đúng hai sổ ở `P2-04` · `P2-07` · `P2-10`, thêm
    kế hoạch pha 2 ở `P2-06`, chỉ `work/backlog_done/backlog_DB.md` ở `P2-03` · `P2-12`. `work/findings.md` ở
    `P2-04` · `P2-07` là finding thật, không tính là giấy tờ.
  - *Chỗ giữ trạng thái* — *Mục lục* không còn cột trạng thái hay mức; không entry nào còn dòng
    *✅ Xong ngày…* (hai dòng còn thấy là bước 9 của `P2-01` · `P2-02`, viết theo luật cũ). Còn **một**
    bản chép: kế hoạch pha 2 §4 hàng `F-043` ghi *"`P2-04` (xong)"*. Mục tiêu *"một nơi giữ trạng
    thái"* đạt.
  - *Ba nửa của entry* — cả bảy entry có khối *Nhận việc* và *Bàn giao*. Git **không chứng minh
    được** Nghiệm thu viết trước khi dựng: khối ấy và việc thật vào cùng một commit.
  - *Lỗi thí điểm không bắt được* — dấu *Done* của **ba trên bảy** bước rơi vào commit của task
    khác: `P2-03` · `P2-12` trong `598d7ee` (T-101), và `P2-05` — cả migration lẫn test — trong
    `71f8705` (T-104). Trạng thái vẫn ở một nơi, nhưng lịch sử git nói sai commit nào mang bước
    nào: đúng hình **F-025**. Thí điểm không nhắm tới lỗi này; T-085 (scope mỗi task một file, Gate
    7b chấm theo mã trong subject) nhắm tới nó và chưa đo được, vì nhánh của nó chưa gộp.
  - *Chỗ trỏ bị sót* — kế hoạch pha 2 §5 vẫn đòi một file prompt mỗi bước và vẫn viện dẫn ADR-008
    cho quy tắc của T-051; không nằm trong danh sách *Pointer sửa* bên dưới. T-119 sửa.
  - **Chưa quyết — của chủ repo:** áp khuôn *một entry, trạng thái một nơi* cho lane admin
    (`work/backlog_done/backlog_AD.md`) và task `T-XXX`, hay giữ thí điểm ở lane pha 2. T-087 viết `CLAUDE.md`
    theo quyết định ấy.

**Pointer sửa trong cùng thay đổi** (`CLAUDE.md` §7.2): `work/backlog_done/backlog_DB.md` (luật đầu file ·
*Mục lục* · mọi entry · khuôn cuối file) · `work/backlog.md` (*Task Detail Template* nói ngoại lệ
của lane pha 2) · `prompt/DB/README.md` (luật 1) · `docs/prompt-guideline.md` (đầu file).


---

### ADR-052 — Claude Code và Codex dùng chung luật, mỗi worktree một người sửa

**Trạng thái:** Đã chốt 2026-09-25 — chủ repo yêu cầu triển khai đề xuất tích hợp hai công cụ (T-088).

**Context:** Quy trình đang tập trung trong `CLAUDE.md`; brief và kiểm tra báo cáo
được nối vào hook Claude. Codex chưa có điểm vào. Lệnh gate chạy trực tiếp không
đọc transcript và không thực hiện Gate 7/7b.

**Decision:** Thêm `AGENTS.md` làm điểm vào trỏ tới luật chung ở `CLAUDE.md`.
Claude giữ hook hiện có; Codex gọi brief và gate trực tiếp, tự kiểm khối commit.
Quy tắc vận hành và bàn giao duy nhất nằm ở `CLAUDE.md` §7.4: một người sửa trên
mỗi worktree, bàn giao trong entry task hiện có, review dựa trên nguồn và diff.

**Rejected alternatives:** Sao chép toàn bộ luật thành hai bộ dễ gây lệch;
di chuyển toàn bộ luật lúc này chồng lên T-087; xây hệ thống điều phối và chuyển
lõi Gate 7 ngay vượt phạm vi tích hợp tối thiểu, trong khi T-085 đang chờ giải
quyết nguồn scope sau Done.

**Hệ quả:** Gate 1b kiểm tra thêm điểm vào Codex. Hai công cụ dùng chung nguồn
và task state nhưng mức tự động hoá khác nhau. T-085 vẫn giữ việc xử lý scope;
không tuyên bố kiểm tra bàn giao Codex đã được tự động hoá.

---

### ADR-053 — Pha 2 dựng trên nền gì và cái gì chứng minh nó còn đúng: DBMS chốt trước lát lược đồ đầu tiên, migration thắng tài liệu, mỗi quy ước dữ liệu một lệnh gác

**Trạng thái:** **Đã chốt** 2026-09-25. Viết theo yêu cầu chủ repo trong phiên (*"làm cho tôi 2
prompt: 1 là làm các cải tiến, 2 là thực hiện các điểm cần cải thiện db"*, rồi *"hãy đọc kĩ prompt
trên và thực hiện từng bước"*); task **T-096**, prompt
`prompt/maintenance/02-quy-trinh-db-tu-du-an-cu-L2.md`. **Luật 1 và luật 3** chỉ đổi thứ tự và đầu
ra kiểm chứng của kế hoạch pha 2, đúng việc chủ repo giao, nên được thi hành từ lượt này. **Luật 2**
đổi nghĩa một hàng của `CLAUDE.md` §2 vào lúc hàng ấy được viết ở `P2-04`, nên nó cần lời của **chủ
repo**. Lời ấy có ngày **2026-09-25**, trong cùng phiên, khi được hỏi *"tài liệu và code dựng
database nói khác nhau thì tin bên nào"*; nguyên văn: *"code dựng database nói khác nhau thắng"*.

**Cái được bảo ≠ cái suy ra** (`CLAUDE.md` §7.2): lời ấy chốt **ý 1** của luật 2 — file migration
thắng về tên · kiểu · ràng buộc. **Ý 2** (file `.md` giữ ý định, lý do, ánh xạ) và **ý 3** (lệch ⇒
một dòng `F-XXX`, không lặng lẽ sửa bên nào) là phần phiên viết suy ra để ý 1 thi hành được, theo
cách `README.md` cũ §2 làm. Chủ repo đã được giải thích cả ba ý trước khi trả lời và không bác ý
nào, nhưng cũng không nói riêng về ý 2 · 3; ai muốn đổi hai ý ấy thì hỏi chủ repo, không cần mở lại
ý 1.

**Context:**
Nguồn đối chiếu là năm file DB của dự án cũ ở `work/proposals/from_old_project/data_base/` (chủ yếu
`nghien-cuu.md` và `README.md`). Chúng là **bằng chứng của dự án cũ, không phải dữ kiện của quán
này** (`CLAUDE.md` §2, hàng *Proposals*). Không tên bảng nào của dự án ấy đi vào kế hoạch hay
backlog pha 2. Đối chiếu với kế hoạch pha 2 ngày 2026-09-25, có ba lỗ:

1. **Năm lát lược đồ có thể chạy trước khi biết DBMS.** Kế hoạch §6 cho `P2-04`…`P2-08` bắt đầu
   sau `P2-03` (vài lát cần thêm lát khác). Stack chỉ được chốt ở `P2-12`, nhưng `P2-12` không nằm
   trong *Cần xong trước* của lát nào, và §6 còn viết *"`P2-02` và `P2-12` độc lập với cả dãy"*.
   Trong khi đó *Đầu ra kiểm chứng được* của năm lát đòi *cố tình dựng trạng thái sai ⇒ database từ
   chối, dán output*, tức là cần một database thật. Bằng chứng của dự án cũ (`nghien-cuu.md` §1.3,
   §2.7) cho thấy lời giải phụ thuộc chính DBMS: hệ họ dùng không có chỉ mục duy nhất có điều kiện
   nên phải mô phỏng bằng cột sinh trả `NULL`, còn ràng buộc kiểm chỉ được thực thi từ phiên bản
   8.0.16. Một ràng buộc dựng trước khi chốt DBMS và phiên bản là ràng buộc có thể phải dựng lại.
2. **Khi đã có file migration, lược đồ có hai bản mà không luật nào nói bản nào thắng.** Tên bảng
   và tên cột nằm cả trong `docs/product/2-db/` lẫn trong file migration. Hàng *Schema* của
   `CLAUDE.md` §2 (đổi ở `P2-04`, kế hoạch §5) chưa nói gì về chuyện này. Dự án cũ đã trả giá ba lần
   (`nghien-cuu.md` §4.1–§4.3): tài liệu nhắc một cột không tồn tại, gọi một cột bằng tên khác với
   migration (`pin_code` so với `pin_hash`), và ghi *chưa seed bàn* khi seed đã có mười một bàn. Họ
   phải thêm luật *migration thắng tài liệu*, cùng một lệnh đọc thẳng file migration (`README.md`
   cũ §2, và phép D ở §3).
3. **Quy ước dữ liệu chỉ đòi hậu quả, không đòi lệnh gác.** Hàng `P2-03` ở kế hoạch §6 đòi *mỗi quy
   ước một dòng, mỗi dòng một hậu quả nếu làm khác*. Dự án cũ đã viết sẵn một câu truy vấn trên
   `information_schema` để chặn cột tiền không phải kiểu nguyên, ghi *"thêm vào CI"*, rồi không lệnh
   nào gọi tới nó (`nghien-cuu.md` §1.1). Chính họ kết luận: *"luật không có lệnh gác thì tự trôi"*.

Ba lỗ này là **một** quyết định: *pha 2 dựng trên nền gì, và cái gì chứng minh nền ấy còn đúng*.

**Decision:**

1. **DBMS và phiên bản được chốt trước lát lược đồ đầu tiên, bằng cách đưa `P2-12` vào *Cần xong
   trước* của `P2-04`…`P2-08`.** `P2-12` giữ nguyên nội dung (stack · thư mục · đặt tên · khung
   test), nhưng **mục đầu tiên** của nó là *chọn DBMS + phiên bản*, và câu kiểm của mục ấy là một
   lệnh in ra phiên bản đang chạy. Thứ tự mới là `P2-03` → `P2-12` → năm lát; `P2-02` vẫn độc lập.
   Kế hoạch vẫn **mười bốn** dòng. Lượt này **không chọn DBMS**: chọn stack là việc của `P2-12` và là
   quyết định chủ repo phải thấy (**ADR-039**).
2. **Luật chủ sở hữu khi đã có file migration.** Ba câu, áp từ lúc file migration **đầu tiên** tồn
   tại. Tên file và vị trí thư mục migration là đầu ra của `P2-12`, không viết ở đây.
   1. **Tên bảng, tên cột, kiểu và ràng buộc: file migration thắng.** Nó là thứ database chạy; chữ
      trong `.md` chỉ là bản đọc.
   2. **File `.md` của `docs/product/2-db/` giữ ý định, lý do, và ánh xạ sang `I-0xx`/`YC-xx`**:
      ràng buộc nào mang mệnh đề nào, cái gì hỏng nếu làm khác. File ấy được nhắc tên bảng, nhưng
      không chép lại kiểu và ràng buộc thành bản thứ hai (**F-001**).
   3. **Hai bản lệch nhau ⇒ một dòng `F-XXX`.** Không sửa migration cho khớp chữ, và cũng không
      lặng lẽ sửa chữ cho khớp migration. Một chỗ lệch hoặc là ý định đã đổi (một quyết định), hoặc
      là migration sai (một lỗi), và finding là chỗ phân xử — đúng cách `README.md` cũ §2 xử cặp
      *luật ↔ migration*.

   **Phép kiểm, mô tả bằng lời:** mọi tên bảng mà các file `.md` của `docs/product/2-db/` nhắc tới
   đều có trong file migration, và mọi tên bảng file migration tạo ra đều được một file `.md` nhắc
   tới. Hai danh sách tên, `comm -3` ra **rỗng**. **`P2-09`** là bước biến phép này thành lệnh và
   nối lệnh ấy vào một cổng chạy mỗi lượt (`./scripts/gate.sh`). Lệnh phải **in cả danh sách chưa
   lọc cạnh kết quả đã lọc** (**F-017**). Trước `P2-09`, lát nào tạo migration thì tự chạy phép so
   này bằng tay và dán output vào khối *Bàn giao* của mình.

   Khi `P2-04` đổi hàng *Schema* của `CLAUDE.md` §2 (kế hoạch §5), hàng ấy viết theo ba câu trên:
   file migration là nhà của tên · kiểu · ràng buộc; file lát ở `docs/product/2-db/` là nhà của ý
   định và ánh xạ.
3. **Mỗi quy ước dữ liệu của `P2-03` kèm một phép kiểm chạy được** (một câu truy vấn hoặc một
   lệnh), bên cạnh hậu quả nếu làm khác. Vì DBMS chưa chốt ở `P2-03`, phép kiểm viết trên thứ không
   phụ thuộc DBMS: câu truy vấn trên `information_schema` chuẩn SQL, hoặc một lệnh đọc file
   migration. `P2-12` chạy lại từng phép trên DBMS vừa chọn (cơ sở dữ liệu rỗng ⇒ 0 dòng); phép nào
   không chạy nổi là bug của `P2-12`. `P2-11` **gom** các phép ấy vào bộ đối chiếu thành một nhóm
   riêng mang mã quy ước của file `P2-03`, không trộn vào phép so danh sách mã `I-0xx`, và chứng minh
   từng phép **biết kêu** theo **ADR-050** luật 3.

**Rejected alternatives:**

- *(Lỗ 1) Tách "chọn DBMS + phiên bản" thành một bước riêng, hoặc thành một mục của `P2-12` có
  trạng thái riêng.* Bác vì năm lát cần nhiều hơn tên DBMS. Chúng viết ràng buộc vào file migration,
  mà **thư mục và cách đặt tên** của file ấy cũng là đầu ra của `P2-12`. Tách riêng DBMS thì lát vẫn
  phải chờ nốt phần ấy, hoặc tự đặt tên thư mục — đúng ca *phiên đầu tiên tự bịa quy ước* mà hàng §2
  của quy ước code sinh ra để chặn. Một mục có trạng thái riêng bên trong một bước thì
  `work/backlog.md` không chứa được, vì trạng thái đi theo bước (**ADR-051**). Còn một bước riêng
  đẩy kế hoạch lên **mười lăm** dòng, vượt khuyến nghị mười hai thêm một dòng nữa, chỉ để phần thư
  mục và khung test chạy song song với lát — trong khi lát cần đúng phần ấy trước khi viết dòng đầu
  tiên.
- *(Lỗ 1) Để nguyên, lát đầu tiên tự chọn DBMS.* Bác: chọn stack là quyết định chủ repo phải thấy
  (**ADR-039**), và một bước L2 không được quyết thay.
- *(Lỗ 2) Tài liệu thắng, migration phải sửa theo.* Bác: tài liệu không chạy. Dự án cũ đo ba lần chữ
  trôi khỏi migration, và không lần nào database sai theo chữ.
- *(Lỗ 2) Bỏ tên bảng khỏi `.md`, chỉ để migration.* Bác: mất chỗ giữ ý định và ánh xạ
  `I-0xx`/`YC-xx`, thứ `P2-11` và `P2-13` phải đọc. File migration không nói *vì sao*.
- *(Lỗ 2) Giao lệnh đối chiếu cho `P2-11`.* Bác: `P2-11` chấm **dữ liệu** sau khi đóng quán, còn
  phép này chấm **chữ so với lược đồ**. Chỗ lệch sinh ra mỗi khi một migration đổi, tức ở `P2-09`,
  bước sở hữu dãy migration. Giao cho `P2-11` là để lệnh ra đời muộn hai bước, trong khi lệch có thể
  đã có từ `P2-04`.
- *(Lỗ 3) Chỉ cần hậu quả, lệnh gác để `P2-11` viết.* Bác: đó đúng là hình của dự án cũ — câu truy
  vấn nằm trong tài liệu, lời hứa *thêm vào CI*, và không lệnh nào gọi. Phép kiểm phải ra đời
  **cùng** quy ước.

**Chỗ ADR này KHÔNG chốt:**
- **DBMS nào, phiên bản nào** — `P2-12`, chủ repo thấy. Bản ở `master_plan/prompt-fullstack.md` §3.4
  vẫn chỉ là đề xuất để đối chiếu (**ADR-035** luật 3).
- **Tên file và vị trí thư mục migration** — `P2-12`.
- **Lệnh đối chiếu viết thế nào** — `P2-09`. ADR này chỉ nói nó so cái gì và phải ra cái gì.

**Applies to:** `master_plan/DB_master_plan_banh_cuon_ba_thanh.md` §5 · §6 · §8 ·
`work/backlog_done/backlog_DB.md` entry `P2-03` · `P2-04`…`P2-08` · `P2-09` · `P2-11` · `P2-12`.

---

### ADR-054 — Claude quyết, Codex thi công: chia vai giữa hai công cụ

**Trạng thái:** Đã chốt 2026-09-27 — chủ repo yêu cầu (*"claude sẽ là người làm những việc quan
trọng là sếp và codex sẽ là nhân viên"*), đọc đề xuất
`work/proposals/claude-sep-codex-nhan-vien.md` rồi bảo *"hãy áp dụng luật này cho dự án này luôn"*.
Task **T-100**.

**Context:** ADR-052 cho hai công cụ dùng chung luật và *mỗi worktree một người sửa*, nhưng không
nói ai quyết, ai làm, ai duyệt. Lỗi đắt nhất của repo nằm ở khâu quyết định và bàn giao: sự thật bị
bịa (F-003, F-004) và commit mang nhầm nội dung (F-025, F-031). Chỉ Claude có hook `SessionStart`
và `Stop`, nên chỉ lượt của Claude có Gate 7/7b chấm khối commit.

**Decision:** Claude giữ mọi khâu mà sai thì tốn tiền hoặc sai sự thật nghiệp vụ — chọn task và đổi
trạng thái, chấm mức, Acceptance, scope, thiết kế, ADR, unknowns, `shop-facts.md`, `invariants.md`,
ghi lời chủ quán, duyệt, tích hợp, viết khối commit. Codex thi công theo **phiếu giao việc** trong
worktree và scope riêng, chạy gate, báo cáo có bằng chứng; không quyết câu hỏi nghiệp vụ, không sửa
trạng thái task hay các owner trên, không commit. Claude là integrator mà `CLAUDE.md` §7.4 đòi, tự
đọc diff thật và tự chạy lại gate. `git commit` vẫn là của chủ repo (ADR-004). Luật ở `CLAUDE.md`
§7.4 *Roles*; quy trình, lệnh và mẫu phiếu ở `docs/prompt-guideline.md` §6.1.

**Rejected alternatives:** Hai công cụ ngang hàng, ai nhận task nấy tự quyết (hiện trạng từ ADR-052)
— giữ nguyên chỗ hở ở khâu quyết định. Codex làm cả task kể cả ghi lời chủ quán — đúng loại việc mà
kết quả là sự thật nghiệp vụ, không gate nào bắt được. Viết một script điều phối — chưa có lỗi nào
lặp hai lần để biện minh (`CLAUDE.md` §3.8).

**Hệ quả:** Việc ghi lời chủ quán mà Codex đã làm ở T-090…T-099 từ nay thuộc Claude. Phần giao được
cho Codex hôm nay còn ít vì repo phần lớn là tài liệu; sẽ tăng từ `P2-04` khi có migration và code.
Codex không có hook, nên brief và gate phía Codex vẫn dựa vào phiếu — bù bằng bước duyệt của Claude.
Cờ `codex exec` có thể đổi giữa các bản.

**Sửa đổi 2026-09-27 (T-101):** chủ repo: *"khi làm task mới claude chỉ đạo codex làm nhưng cũng có
những task nhỏ thì tôi và codex sẽ tự làm nên những công việc đó codex có thể sửa 1 số file"*. Task
L0/L1 chủ repo giao thẳng cho Codex, không qua phiếu, thì chủ repo là người dẫn: Codex được đổi trạng
thái của chính task ấy, viết entry chi tiết, khai/gỡ scope, thêm `F-XXX` và thêm `U-XXX` đang mở.
**Suy ra, chưa được xác nhận** (`CLAUDE.md` §7.2): danh sách *"một số file"* là do phiên chọn — vẫn
để ngoài tay Codex `docs/decisions.md`, `shop-facts.md`, `invariants.md`, việc đóng unknown và
`git commit`, vì đó là chỗ sự thật nghiệp vụ bị bịa (F-003, F-004); chủ repo muốn nới thêm thì chỉ
cần một câu. Task hoá ra L2+ hoặc cần các owner ấy thì trả về Claude.

**Applies to:** `CLAUDE.md` §7.4 · `AGENTS.md` · `docs/prompt-guideline.md` §6.1.

---

### ADR-055 — DBMS là PostgreSQL 17

**Trạng thái:** **Đã chốt** 2026-09-27, **giao cho phiên**. Chủ repo, khi được hỏi *"chọn DBMS
cho `P2-12`"*, trả lời nguyên văn: *"DBMS cho P2-12: làm theo đề xuất của bạn"*. Đó là lời **giao
việc chọn trước khi thấy phương án**, không phải lời xác nhận một phương án cụ thể (`CLAUDE.md`
§7.2 — *cái được bảo ≠ cái suy ra*): chủ repo đọc ADR này rồi muốn đổi thì chỉ cần một câu, và lượt
đổi phải xong **trước** khi lát đầu tiên (`P2-04`) có migration. Task **P2-12**.

**Context:**
**ADR-053** luật 1 buộc chọn DBMS + phiên bản trước lát lược đồ đầu tiên. Đề xuất duy nhất có sẵn là
*"MySQL 8.4 LTS"* ở `master_plan/prompt-fullstack.md` §3.4 (2026-08-31). Đó là bản xuất khẩu, không
sở hữu gì (**ADR-035** luật 3), và được viết **trước** phần lớn lời chốt của chủ quán. Năm lát cần
ba thứ từ DBMS: (1) `I-001` — *một bàn tối đa một phiên còn nợ tiền* — là một **khoá duy nhất chỉ
áp cho vài trạng thái**; (2) mỗi migration hoặc chạy trọn, hoặc không để lại gì; (3) một kiểu mốc
thoả cả ba điều kiện của `QD-30`. Bằng chứng dự án cũ, không phải dữ kiện quán này:
`work/proposals/from_old_project/data_base/nghien-cuu.md` §1.3 — MySQL **không có** khoá duy nhất
có điều kiện, phải mô phỏng bằng cột sinh trả `NULL` rồi đặt `UNIQUE` lên cột ấy; và dự án cũ đã
viết điều kiện theo **một giá trị trạng thái**, nên ràng buộc nhả ra đúng lúc quầy bấm tính tiền.

**Decision:** PostgreSQL, phiên bản chính **17**, cho mọi môi trường. Quy ước chi tiết — cách chạy,
vai, kiểu, migration, khung test, thư mục — ở `docs/product/2-db/10-quy-uoc-code.md` `QC-01`…`QC-10`.
Ba lý do, mỗi lý do một nhu cầu ở trên:
1. **Khoá duy nhất có điều kiện là cú pháp gốc** (`CREATE UNIQUE INDEX … WHERE …`): điều kiện viết
   theo **nghĩa** — *bàn còn nợ tiền*, gồm cả *chờ thanh toán* — đọc thẳng được, không qua một cột
   sinh mà người đọc phải giải mã. Ràng buộc kiểm được thực thi từ trước tới nay, không phụ thuộc
   bản vá.
2. **DDL chạy trong giao dịch:** một migration hỏng ở câu thứ năm thì bốn câu trước cũng lùi. MySQL
   tự chốt từng câu DDL, nên migration hỏng giữa chừng để lại một lược đồ nửa vời mà công cụ đánh
   dấu *dirty*.
3. **`timestamptz`** cất một thời điểm tuyệt đối, phạm vi tới năm 294276, micro giây — thoả cả ba
   điều kiện của `QD-30`. Kiểu `TIMESTAMP` của MySQL hết hạn năm 2038.

**17** chứ không 18: bản chính mới nhất đã qua hơn một năm vá, hỗ trợ tới tháng 11/2029. Việc lên
18 sau này là một ADR mới (`QC-01`). Bộ kiểm (`scripts/db-check.sh`) đã chạy trên 17.11:
`QD-01`…`QD-61` và `QC-01`…`QC-10` ra 0 dòng trên cơ sở dữ liệu rỗng; một bảng cố tình sai làm đỏ
mười phép `QD` dạng SQL, hai phép `QC` và cả hai phép dạng lệnh có dữ liệu để soi (output ở *Bàn giao*
của `P2-12`, `work/backlog_done/backlog_DB.md`).

**Rejected alternatives:**
- **MySQL 8.4 LTS** (đề xuất §3.4). Chạy được, và dự án cũ đã dùng nó. Bị loại vì cả ba lý do trên:
  `I-001` phải mô phỏng bằng cột sinh — đúng chỗ dự án cũ viết sai điều kiện; DDL không lùi được;
  `TIMESTAMP` có hạn 2038, buộc mọi lát phải nhớ tránh một kiểu.
- **SQLite.** Một file, không cần server — hợp với quán một máy. Bị loại vì quán có **nhiều máy ghi
  đồng thời** (năm kênh, bốn trạm, POS), SQLite khoá cả file mỗi lần ghi, và việc giữ đúng khi
  hai máy cùng ghi một bàn là việc năm lát muốn giao cho database, không cho ứng dụng.
- **PostgreSQL 18.** Mới hơn, hỗ trợ lâu hơn một năm. Không có tính năng nào năm lát cần mà 17
  thiếu; chọn 17 để bản đầu tiên chạy trên bản đã vá lâu nhất.

**Hệ quả:**
- Câu *"MySQL 8.4"* ở `master_plan/prompt-fullstack.md` §3.4 nay sai. File ấy không sở hữu gì, nên
  không sửa nội dung; một dòng ở đầu §3.4 trỏ về đây.
- Các phần khác của §3.4 (Go, Next.js, golang-migrate, Node 24) **không** được ADR này chốt.
  `QC-05` dùng golang-migrate và `QC-09` dùng Go · Next.js như **đề xuất**; chủ repo chưa đọc lại
  chúng sau ngày 2026-08-31.
- Các câu kiểm `QD-XX` của `01-quy-uoc-du-lieu.md` nay viết bằng cú pháp PostgreSQL (vế ASCII của
  `QD-01`, vế `PUBLIC` của `QD-50`, vế kiểu văn bản của `QD-60`); nghĩa của chúng không đổi.

**Chỗ ADR này KHÔNG chốt:** máy chạy thật, sao lưu (**F-034**), cách backend kết nối (`QC-06`, pha
3).

**Applies to:** `docs/product/2-db/10-quy-uoc-code.md` · `docs/product/2-db/01-quy-uoc-du-lieu.md`
§0 · `compose.yaml` · `db/` · `scripts/db-check.sh` · `scripts/verify.sh` ·
`master_plan/prompt-fullstack.md` §3.4 (một dòng trỏ).

### ADR-056 — Hai vế thiếu tầng của F-036: nước chấm · canh ở tầng 2, ngừng bán ở tầng 3, và bảng bảo vệ đếm theo vế

**Trạng thái:** **Đã chốt** 2026-09-27, **giao cho phiên**. Chủ repo giao `work/findings.md`
**F-036** với lời nguyên văn *"đọc kĩ và sửa"* — F-036 ghi *"chọn đường là quyết định của chủ
repo"*, và câu ấy là lời **giao việc chọn**, không phải lời xác nhận một phương án cụ thể (`CLAUDE.md`
§7.2). Chủ repo đọc ADR này rồi muốn đổi thì chỉ cần một câu; lượt đổi phải xong trước khi `P2-07`
dựng lát nổ đơn. Task **T-103**.

**Context:**
Lượt diễn P1-11 (2026-09-08) tìm ra hai vế có mặt trong lời mệnh đề ở `quality/invariants.md`
nhưng không có tầng lẫn tập đối chiếu ở `docs/product/1-system-design/03-bao-ve-invariant.md`:
việc **cấp đơn** của trạm `canh` (`I-004`) và *món đã ngừng bán thì không kênh nào đặt mới được*
(`I-009`). Luật của cả hai đã đủ, không cần hỏi thêm ai: `master_plan/shop-facts.md` §5.3 (nước
chấm đúng một mỗi đơn; canh đúng số bát khách chọn, `U-046` · `U-048`) và
`docs/product/0-ba/ban-hang/03-lat-cat.md` §3.3.4 (ngừng bán chặn đơn mới ở cả năm kênh, không rút
đơn cũ). Cái còn thiếu là **tầng**, và tầng là việc của pha 1 (**ADR-035**).

**Decision:**
1. **Nước chấm · canh của `I-004`: tầng 2**, trong **cùng** giao dịch nổ đơn đã giữ vế *đủ việc*.
   Lần nổ sinh đúng một việc nước chấm và một việc canh mang đúng con số trên dòng *canh bánh
   cuốn*; phép nhân *suất × thành phần* không áp cho trạm `canh`.
2. **Ngừng bán: ở lại hàng `I-009`, tầng 3** — cửa tạo lượt gọi, cửa đã đọc menu tại mốc để khoá
   giá (`I-009` · `I-013`), đọc luôn món còn đang bán tại mốc ấy và **từ chối** dòng của món đã
   ngừng.
3. **Đơn vị của bảng bảo vệ là vế** (luật đọc thứ năm ở §0 của file ấy): mỗi vế một tầng và một tập.
   Ô 1 của cổng pha 1 chấm thêm vế, không chỉ mã.

**Rejected alternatives:**
- **Tầng 1 cho *không đơn nào có hơn một việc nước chấm*** (một khoá duy nhất). Rẻ, nhưng nó chỉ giữ
  nửa **thừa**; nửa **thiếu** — đúng nửa đắt, khách mang đi về nhà không có nước chấm — vẫn chỉ
  giao dịch nổ đơn giữ được. Hai cơ chế cho một vế thì phép đối chiếu vẫn phải đọc cả hai chiều;
  thêm khoá không đổi tầng cao nhất đang giữ vế (§0 luật 1).
- **Tầng 1 cho ngừng bán** (database từ chối dòng đơn mới trỏ vào món đã ngừng). Mạnh hơn, và vế
  này chạm tiền: đặt được món đã ngừng là thu tiền rồi phải hoàn (`shop-facts.md` §6.4). Bị loại
  vì luật ấy là một phép so **mốc** giữa dòng đơn và trạng thái menu, mà menu **đổi theo thời
  gian** — một món ngừng rồi bán lại thì nghĩa của mốc ra sao chưa ai chốt. Đúng lý do `I-010` và
  `I-016` chọn tầng 3: luật đổi được mà không cần một migration. Cái máy **có** giữ thay vào: mốc
  ngừng bán được **cất** (lược đồ `P2-05` đã có, vì `QD-50` cấm xoá), nên tập đối chiếu của vế này
  đọc được từ dữ liệu.
- **Chuyển vế ngừng bán sang `I-010`**, đọc *món đã ngừng* thành một ca của *tổ hợp không hợp lệ*
  (F-036 việc 1 nêu đường này). Bị loại: lời `I-009` tự liệt *ngừng bán hẳn* trong bốn chiều và có
  kịch bản riêng cho nó; `I-010` nói về tổ hợp **tuỳ chọn**. Chuyển sang thì phải sửa lời hai mệnh
  đề để giữ một vế — và cùng cửa, cùng luật *từ chối, không sửa hộ* vẫn áp như nhau.

**Hệ quả:**
- `P2-07` dựng lát nổ đơn với hai loại việc trạm `canh`; tập đối chiếu của hai vế ấy có sẵn ở hàng
  `I-004`.
- `P2-05` không cần migration mới cho ngừng bán: cửa tạo lượt gọi là pha 3. Test
  `db/tests/i009_snapshot_survives_menu_change.sql` in đúng câu *database không chặn dòng mới cho
  món đã ngừng* — câu ấy nay là **thiết kế**, không phải chỗ trống.
- Lượt rà theo vế tìm thêm năm hàng cùng hình (`I-003` · `I-008` · `I-010` · `I-015` · `I-017`),
  tất cả đã có luật đủ và chỉ thiếu **tập đối chiếu**; lấp cùng lượt. Năm là phép đếm của lượt này,
  không phải ranh giới (**F-003**).

**Applies to:** `docs/product/1-system-design/03-bao-ve-invariant.md` §0 · §1 · §2 · §3 ·
`quality/invariants.md` `I-004` · `master_plan/SD_master_plan_banh_cuon_ba_thanh.md` §9 ·
`docs/product/1-system-design/07-cong-chat-luong-pha-1.md` §6 · §7.


### ADR-057 — Yêu cầu khôi phục ở pha 1, cơ chế thực hiện ở pha vận hành

**Trạng thái:** Đã chốt 2026-09-27, chủ repo chọn hướng thứ ba của F-034 và cho phép Codex
sửa tài liệu, ghi quyết định, đóng finding (T-108); ngoại lệ phân vai chỉ áp dụng việc này.

**Context:** sao lưu và phục hồi chỉ được nhắc ở tài liệu không sở hữu sự thật; RR-9 không
có yêu cầu chính thức để giao cho bước triển khai.

**Decision:** `docs/product/1-system-design/04-yeu-cau-du-lieu.md` §8 sở hữu **YC-21**.
Pha 5 — Deploy/vận hành nhận thiết kế, thực hiện và kiểm chứng cơ chế, theo việc **T-109**
ở `work/backlog.md`. Không đưa công cụ hoặc lịch sao lưu vào pha 1, không giao cho migration
của P2-09 thay thế phục hồi dữ liệu. Khi mở owner pha vận hành, cập nhật CLAUDE.md §2 cùng lượt.

**Rejected alternatives:** mở thêm bước pha 1 thiết kế cơ chế sẽ lẫn ranh giới; giao hết
sang vận hành mà không có yêu cầu pha 1 sẽ giữ nguyên khoảng trống đầu vào.

**Hệ quả:** đóng F-034 ở lỗi thiếu owner và yêu cầu, không tuyên bố RR-9 đã được chặn.
Các tiêu chí chưa chốt và bằng chứng phục hồi phải được hoàn tất theo YC-21 trước bán thật;
không có con số mức mất dữ liệu hoặc thời gian phục hồi nào được quyết định trong ADR này.

**Applies to:** `docs/product/1-system-design/04-yeu-cau-du-lieu.md` §8 ·
`docs/product/1-system-design/06-so-rui-ro.md` RR-9 · `work/backlog_done/backlog_DB.md` P2-09 ·
`work/backlog.md` T-109.

### ADR-058 — `I-022` vào nhóm VÒNG ĐỜI, bốn vế ở tầng 1, và `YC-22` cho chỗ cất

**Trạng thái:** **Đã chốt** 2026-09-28, **giao cho phiên**. Chủ repo giao `work/findings.md`
**F-038** với lời nguyên văn *"hãy đọc kĩ và làm từng bước 1"* — F-038 ghi *"nhóm nào nhận nó là
quyết định của chủ repo"*, và câu giao việc ấy là lời **giao việc chọn**, không phải lời xác nhận
một nhóm cụ thể (`CLAUDE.md` §7.2, cùng cách đọc với **ADR-056**). Chủ repo đọc ADR này rồi muốn
đổi thì chỉ cần một câu; lượt đổi phải xong trước khi `T-111` dựng migration. Task **T-110**.

**Context:**
Lượt diễn P1-11 (2026-09-08) tìm ra một luật đã chốt của pha 0 chưa từng thành mệnh đề:
`docs/product/0-ba/ban-hang/03-lat-cat.md` §3.2.1 bước 3 · §3.2.4 — *thiếu một trường bắt buộc thì
đơn không tạo được*, với mức tối thiểu theo kênh và cách trao hàng ở `master_plan/shop-facts.md`
§6.5 (chủ quán chốt 2026-08-30). Luật đủ, không cần hỏi ai; thiếu **mệnh đề**, **tầng** và **dòng
yêu cầu**. Mệnh đề sinh sau khi kế hoạch pha 1 chia nhóm — đúng hình **F-026**, lần thứ tư, sau
`I-019`/`I-020` (**ADR-042**, nhóm mới) và `I-021` (**ADR-044**, nhóm có sẵn).

**Decision:**
1. **Mệnh đề `I-022`** ở `quality/invariants.md` — bốn vế *thiếu thì không tồn tại được* (số điện
   thoại · địa chỉ khi giao tận nơi · giờ khách cần hàng · cách trao hàng của đơn hotline), chiều
   ngược *trường nên có không chặn*, và câu *mệnh đề nói thiếu, không nói sai*.
2. **Nhóm VÒNG ĐỜI** (§2 của `docs/product/1-system-design/03-bao-ve-invariant.md`), không mở nhóm
   thứ năm: câu hỏi của `I-022` là *một đơn có được tồn tại hay không*, cùng loại với `I-001` ·
   `I-004` vế 1 · `I-006`, và bảng ấy đã có sẵn ranh giới ba kênh không gắn bàn qua `I-006`/`I-007`.
3. **Tầng 1** cho bốn vế và cho vế *Delivery là giao, Pickup là tới lấy*: cả năm là điều kiện đọc
   trên chính một đơn, không đổi theo thời gian. **Tầng 3** cho chiều ngược. Chỗ **tầng 4** nói
   thẳng: câu trả lời *giao hay lấy* của đơn hotline do người bấm.
4. **`architecture.md` §8 thêm một dòng** — nền 16 bảng chỉ đòi số điện thoại — và
   `04-yeu-cau-du-lieu.md` §1 thêm **`YC-22`** (luật một-đối-một của P1-07). Mã nhảy qua `YC-21`
   vì mã ấy đã thuộc §8 của file đó (**ADR-057**).

**Rejected alternatives:**
- **Gấp vào `I-007`** (đơn mang đi là đơn vị thanh toán độc lập). Cùng lát cắt, cùng ba kênh — nhưng
  `I-007` là câu về **tiền** và ở nhóm TIỀN; gấp vào là đúng cái nhầm đã giấu luật này từ BA-04
  (`work/findings.md` **F-038** *Vì sao vòng rà trước không bắt*).
- **Gấp vào `I-008`** (khi nào không đơn nào được tạo). `I-008` nói điều kiện của **quán** — giờ
  bán, tạm dừng, mất kết nối — áp cho cả năm kênh; `I-022` nói điều kiện của **chính đơn**, áp cho
  ba kênh, và giữ cả lúc sửa chứ không chỉ lúc tạo. Gấp vào thì phải viết lại lời `I-008`.
- **Mở nhóm thứ năm** (như **ADR-042**). Một mệnh đề không đủ làm một nhóm, và nó không có trục
  riêng như sản xuất theo mẻ.
- **Tầng 3** cho bốn vế (cửa tạo đơn kiểm). Yếu hơn không có lý do: luật không đổi theo thời gian
  và kênh khách tự bấm là chỗ dữ liệu vào **không qua tay người của quán**; lại phải giữ cả lúc
  sửa, không chỉ lúc tạo.

**Hệ quả:**
- `T-111` dựng một migration **mới** (`QC-05`) cho chỗ cất bốn trường và ràng buộc tầng 1, kèm
  test: năm kịch bản âm, ba kịch bản dương, một kịch bản sửa của `I-022`.
- Cổng pha 2 (`P2-13`) chấm `YC-22` cùng `YC-01`…`YC-20`.
- **Không** có luật định dạng số điện thoại hay độ đúng của địa chỉ; cần thì hỏi chủ quán qua
  `docs/product/99-unknowns.md`.

**Applies to:** `quality/invariants.md` `I-022` ·
`docs/product/1-system-design/03-bao-ve-invariant.md` §2 ·
`docs/product/1-system-design/architecture.md` §8 ·
`docs/product/1-system-design/04-yeu-cau-du-lieu.md` §1 ·
`docs/product/1-system-design/07-cong-chat-luong-pha-1.md` §6 ·
`docs/product/2-db/02-luoc-do-ban-hang.md` §5.

### ADR-059 — Khoản trả trước vào công thức đối soát bằng BA dòng, `I-021` thêm hạng tử cho nó, và `YC-23` cho chỗ cất

**Trạng thái:** **Đã chốt** 2026-09-28, **giao cho phiên**. Chủ repo giao `work/findings.md`
**F-037** với lời nguyên văn *"hãy đọc kĩ và làm"*. F-037 bước 4 ghi *"bày ở đâu trên bảng là việc
thiết kế"* và **không** cần hỏi chủ quán thêm: hướng đã chốt ở **ADR-040**. Câu giao việc là lời
**giao việc chọn**, không phải lời xác nhận một cách bày cụ thể (`CLAUDE.md` §7.2, cùng cách đọc
với **ADR-056** · **ADR-058**). Chủ repo đọc ADR này rồi muốn đổi thì chỉ cần một câu; lượt đổi
phải xong trước khi `P2-06` dựng lát đường tiền. Task **T-112**.

**Context:**
**ADR-040** chốt doanh thu của khoản trả trước rơi vào **ngày giao/lấy hàng**, và tự khai *"câu chữ
và cơ chế của dòng mới trong công thức đối soát §6.4 — việc của bước đọc §2 của
`02-thoi-gian-ngay-ban.md`"*. Không bước nào nhận (**F-037**, đo ở P1-11 ngày 2026-09-08). Hệ quả:
tiền vào két hoặc tài khoản **hôm nay**, doanh thu thuộc **hôm khác**, nên phép trừ `I-021` và phép
so phần chuyển khoản của `I-015` cùng lệch ở hai ngày, ngược chiều — một ô đỏ có lý do biết trước,
đường thẳng tới `RR-5`. Cả ADR-040 lẫn F-037 đều viết *"thêm **một** dòng"*.

**Decision:**
1. **Ba dòng, không phải một.** Khoản trả trước lệch ở **hai** ngày ngược chiều, đúng hình của nợ —
   và nợ có **hai** dòng. Công thức `architecture.md` §6.4 thêm:
   - **+ trả trước nhận trong ngày** — có tiền, doanh thu **chưa** tính ⇒ két thừa (chiều ngược của
     *nợ ghi trong ngày*);
   - **− trả trước thành doanh thu trong ngày** — phần đã trả trước của các hoá đơn **đóng hôm
     nay**: doanh thu tính hôm nay, tiền đã về lúc nhận ⇒ két thiếu (chiều ngược của *nợ cũ thu
     được hôm nay*);
   - **− trả lại trả trước trong ngày** — đơn đã trả trước bị huỷ hoặc bớt **trước khi đóng**: tiền
     rời quán mà không ngày nào có doanh thu của nó để trừ.

   Chữ *"một dòng"* của ADR-040 và F-037 là **phép đếm của người viết**, không phải lời chủ quán
   (`CLAUDE.md` §7.2) — lời chủ quán chỉ nói *doanh thu ngày nào*.
2. **Ba dòng không có điều kiện ngày**, giống hai dòng nợ: một khoản trả trước nhận và đóng **cùng
   ngày** hiện ở cả dòng *nhận* lẫn dòng *thành doanh thu* và tự triệt tiêu. Vì thế công thức **không
   dựa** vào giới hạn *đặt trước tối đa một ngày* (`shop-facts.md` §6.26): giới hạn ấy chỉ bó khoảng
   tiền nằm chờ, không phải điều kiện để công thức đúng.
3. **`I-021` thêm bốn hạng tử tiền mặt**: trả trước nhận bằng tiền mặt (+), phần tiền mặt của trả
   trước thành doanh thu (−), trả lại trả trước bằng tiền mặt (−) — và **nợ cũ thu bằng tiền mặt**
   (+). Hạng tử cuối không thuộc F-037: lượt đọc lại ô `I-021` (F-037 bước 3) tìm ra phép trừ ấy
   chưa từng có hạng tử cho khoản nợ được trả bằng tiền mặt, trong khi công thức §6.4 có dòng *nợ cũ
   thu được hôm nay* từ 2026-08-31. Cùng một lỗ, cùng một lần sửa; để nguyên là để `I-021` đỏ mỗi
   ngày có khách trả nợ bằng tiền mặt.
4. **Phần chuyển khoản so với tin nhắn báo có theo lúc TIỀN TỚI**, không theo mốc tính tiền. Hai mốc
   chỉ khác nhau ở khoản trả trước; đọc theo mốc tính tiền thì tin nhắn của hôm nhận tiền không có
   gì để khớp.
5. **Trả lại một khoản trả trước chưa thành doanh thu KHÔNG trừ vào doanh thu ngày nào** — *suy ra,
   không phải lời chủ quán nói thẳng*. Hai lời chốt đặt cạnh nhau buộc ra câu này: doanh thu tính vào
   ngày **đem hàng cho khách** (ADR-040), nên đơn huỷ trước khi trao chưa từng là doanh thu; còn luật
   *hoàn trừ vào doanh thu ngày hoàn* (`shop-facts.md` §6.4) nói về một lần **bán đã xong**. Đọc
   ngược lại thì tổng doanh thu của một đơn chưa bao giờ bán ra **âm**. Lần trả lại ấy vẫn là một
   lần hoàn theo nghĩa **vết** — đủ năm câu của `YC-01`, POS quyết từng ca, ghi phương thức trả lại.
   Chủ quán nói khác thì đó là một câu `U-XXX` mới, và dòng thứ ba của công thức gấp vào dòng hoàn
   tiền.
6. **`architecture.md` §8 thêm một chỗ thiếu** — nền 16 bảng không có chỗ cho lúc quán nhận tiền
   tách khỏi mốc tính tiền — và `04-yeu-cau-du-lieu.md` §1 thêm **`YC-23`** (luật một-đối-một của
   P1-07).

**Rejected alternatives:**
- **Một dòng, như ADR-040 viết.** Chỉ đỡ được **hôm nhận tiền**; hôm giao hàng két thiếu đúng bằng
  khoản ấy mà không dòng nào gọi tên — lỗi F-037 dời sang ngày hôm sau.
- **Hai dòng có điều kiện ngày** (*nhận hôm nay, đơn chưa đóng hôm nay* · *nhận hôm trước, đơn đóng
  hôm nay*). Ít dòng hơn trên bảng trong ngày thường, nhưng mỗi dòng mang một phép so hai ngày; đơn
  huỷ phải đi qua dòng hoàn tiền, kéo theo câu *hoàn trừ doanh thu* áp nhầm lên tiền chưa từng là
  doanh thu. Ba dòng không điều kiện đọc được từ ba danh sách từng khoản, không cần so ngày.
- **Tính doanh thu ngày nhận tiền.** Đã bác ở ADR-040 — chủ quán chốt ngược lại.

**Hệ quả:**
- `P2-06` (lát đường tiền) dựng thêm chỗ cất cho `YC-23`; nó **hết** bị F-037 chặn. `P2-11` có
  phép đối chiếu cho ba dòng.
- Kịch bản kiểm của `I-021` có ca trả trước và ca trả nợ bằng tiền mặt.
- **Không** có luật mới cho đơn đã trả trước mà khách **không tới lấy**: khoản ấy nằm ở dòng
  *nhận* hôm nhận tiền và không đi đâu cho tới khi POS đóng hoặc trả lại — công thức vẫn đúng từng
  ngày. Có cần một cảnh báo cho khoản nằm chờ quá lâu không là câu của chủ quán, chưa hỏi.

**Applies to:** `docs/product/1-system-design/architecture.md` §6.4 · §8 · `quality/invariants.md`
`I-014` · `I-021` · `docs/product/1-system-design/03-bao-ve-invariant.md` §1 ·
`docs/product/1-system-design/04-yeu-cau-du-lieu.md` §1 ·
`docs/product/1-system-design/02-thoi-gian-ngay-ban.md` §4 ·
`docs/product/1-system-design/07-cong-chat-luong-pha-1.md` §6 · **ADR-040** · **ADR-046**.

### ADR-060 — `I-023` vào nhóm TIỀN, hai vế tầng 1, ba vế tầng 3, một giới hạn tầng 4, và `YC-24`

**Trạng thái:** **Đã chốt** 2026-09-28, **giao cho phiên**. Chủ repo giao `work/findings.md`
**F-042** với lời nguyên văn *"hãy đọc kĩ và làm"* — F-042 ghi việc của phiên nhận nó là *thêm
mệnh đề (hoặc nói rõ vì sao không cần) và chốt tầng*, và câu giao việc ấy là lời **giao việc
chọn**, không phải lời xác nhận một nhóm hay một tầng cụ thể (cùng cách đọc với **ADR-056** ·
**ADR-058**). Chủ repo đọc ADR này rồi muốn đổi thì chỉ cần một câu; lượt đổi phải xong trước khi
`T-114` dựng migration. Task **T-113**.

**Context:**
T-097 (2026-09-25) mang bài học của dự án cũ vào pha 2 và tìm ra một chỗ pha 1 chưa nói gì: kênh
`qr_table` gắn lượt gọi vào phiên bàn **theo mã dán ở bàn**, mà không mệnh đề, không hàng bảo vệ,
không dòng yêu cầu nào đòi mã ấy *không đoán được* hay *đổi được*. Nền 16 bảng
(`master_plan/prompt-fullstack.md` §3.5) đã có một mã ngẫu nhiên cho mỗi bàn — nhưng đó là một đề
xuất lược đồ, không phải một mệnh đề, và nó không có đường đổi, không giữ mã đã thay, lượt gọi
không ghi mã đã mang. Chủ quán **chưa** nói gì về mã QR của bàn (`grep` trên
`master_plan/shop-facts.md` 2026-09-28: không một dòng), nên mọi câu về *ai đổi, khi nào đổi* là
câu phải hỏi.

**Decision:**
1. **Mệnh đề `I-023`** ở `quality/invariants.md` — bốn vế: *bàn của lượt gọi do hệ thống tra từ
   mã* · *một mã, một bàn* · *không đoán được* · *đổi được, mã cũ chết ngay*. Mệnh đề **không**
   nói ai đổi, khi nào đổi, và mã sinh bằng gì.
2. **Nhóm TIỀN** (§1 của `docs/product/1-system-design/03-bao-ve-invariant.md`), không mở nhóm
   thứ năm: câu hỏi của `I-023` là *lượt gọi này đứng trên hoá đơn của ai* — cùng loại với `I-002`
   (tổng hoá đơn = mọi lượt gọi của phiên) và `I-013` (con số từ phía khách không bao giờ được
   dùng). Hỏng thì một bàn **trả tiền** cho thứ mình không gọi.
3. **Tầng**: *một mã một bàn* và *lần đổi có vết* — **tầng 1**, điều kiện đọc trên chính các bản
   ghi mã. *Bàn tra từ mã* và *mã cũ chết ngay* — **tầng 3**, ở cùng cửa tạo lượt gọi của `I-008`;
   trần của vế đầu là tầng 3 vì cơ sở dữ liệu không đọc được một số bàn **đến từ đâu**, đúng như
   `I-013`. *Không đoán được* — **tầng 3**, một cửa sinh mã; **chưa có tập đối chiếu** vì mã đoán
   được và mã không đoán được trông giống hệt nhau trong dữ liệu, nói thẳng theo §0 luật 5.
   **Tầng 4, nói thẳng**: người cầm **mã hiện hành** gọi được vào bàn ấy cho tới khi mã được đổi —
   rủi ro có tên `RR-10` ở `docs/product/1-system-design/06-so-rui-ro.md`.
4. **Mã cũ chết ngay lúc đổi là SUY RA**, không phải lời chủ quán: đổi mã chỉ có nghĩa nếu mã cũ
   hết dùng được, và quán không mất đường bán nào lúc tem mới chưa dán — khách gọi qua quầy đặt hộ
   (`docs/product/0-ba/ban-hang/03-lat-cat.md` §3.1.2).
5. **`U-062`** cho *ai được đổi mã, và quán đổi khi nào* — câu của chủ quán, không phải của pha 1.
   *(Đóng 2026-09-28, T-118: chủ quán đổi, khi quán bị hack — `master_plan/shop-facts.md` §6 quy
   tắc 2.)*
6. **`architecture.md` §8 thêm một dòng** và `04-yeu-cau-du-lieu.md` §1 thêm **`YC-24`** (luật
   một-đối-một của P1-07).

**Rejected alternatives:**
- **Gấp vào `I-013`** (giá do hệ thống tính lại). Cùng hình *không tin dữ liệu từ phía khách*,
  nhưng `I-013` nói **giá**; gấp vào thì phải viết lại lời của nó, và vế *đổi được* không có chỗ.
- **Gấp vào `I-001`** hay nhóm VÒNG ĐỜI. `I-001` nói *một bàn một phiên* — đổi mã đúng là không
  được chạm tới câu ấy, nhưng câu hỏi của `I-023` là tiền đứng sai hoá đơn, không phải bàn kẹt.
- **Nói rõ vì sao không cần mệnh đề** — lối thứ hai F-042 cho phép. Không chọn: quầy duyệt theo số
  bàn trên đơn, không biết ai cầm điện thoại, nên lớp người đang có không phủ ca *đơn chen vào một
  bàn đang có khách*.
- **Tầng 1 cho *mã cũ chết ngay*.** Điều kiện ấy so mốc tạo lượt gọi với mốc thay mã của một bản
  ghi khác — viết được thành ràng buộc, nhưng chọn cơ chế là việc pha 2; pha 1 ghi tầng **cao nhất
  thật sự đang giữ** (§0 luật 1), và cửa tạo lượt gọi là chỗ đã có. Pha 2 dựng cao hơn được thì
  tốt, không được dựng thấp hơn (**ADR-050** luật 1).

**Hệ quả:**
- `T-114` dựng một migration **mới** (`QC-05`) cho chỗ cất mã hiện hành, mã đã thay, vết đổi mã và
  mã đã mang của lượt gọi, kèm ràng buộc tầng 1 và test theo kịch bản của `I-023`; `P2-10` sinh mã
  cho dữ liệu mồi qua đúng một cửa sinh mã ấy.
- Cổng pha 2 (`P2-13`) chấm `YC-24` cùng các dòng khác.
- Quyền theo vai của thao tác đổi mã (pha 3) ~~chờ `U-062`~~ — `U-062` đóng 2026-09-28 (T-118):
  chỉ vai **chủ quán** được đổi mã.

**Applies to:** `quality/invariants.md` `I-023` ·
`docs/product/1-system-design/03-bao-ve-invariant.md` §1 ·
`docs/product/1-system-design/architecture.md` §8 ·
`docs/product/1-system-design/04-yeu-cau-du-lieu.md` §1 ·
`docs/product/1-system-design/06-so-rui-ro.md` RR-10 ·
`docs/product/1-system-design/07-cong-chat-luong-pha-1.md` §6 · §7 ·
`docs/product/99-unknowns.md` U-062 ·
`docs/product/2-db/02-luoc-do-ban-hang.md` §5.

### ADR-061 — `I-024` vào nhóm TIỀN, đồng nhất lần gửi bằng dấu chứ không bằng nội dung, hai vế tầng 1, ba vế tầng 3, và `YC-25`

**Trạng thái:** **Đã chốt** 2026-09-28, **giao cho phiên**. Chủ repo giao `work/findings.md`
**F-043** với lời nguyên văn *"hãy đoc kĩ và làm"* — F-043 ghi việc của phiên nhận nó là *thêm
mệnh đề và chốt tầng*, và câu giao việc ấy là lời **giao việc chọn**, không phải lời xác nhận một
nhóm hay một tầng cụ thể (cùng cách đọc với **ADR-058** · **ADR-060**). Chủ repo đọc ADR này rồi
muốn đổi thì chỉ cần một câu; lượt đổi phải xong trước khi `T-116` dựng migration. Task **T-115**.

**Context:**
T-097 (2026-09-25) mang bài học của dự án cũ vào pha 2 và tìm ra một chỗ pha 1 chưa nói gì: khách
bấm gửi hai lần, hay mạng chập chờn khiến máy gửi lại, thì hệ thống phải ghi **một** đơn — mà không
mệnh đề, không hàng bảo vệ, không dòng yêu cầu nào giữ vế ấy. Mọi chỗ nói *"hai lần"* ở pha 1 đều
nói về **tiền đếm hai lần**, không chỗ nào nói về **đơn tạo hai lần**. Lát bán hàng lõi (`P2-04`)
dựng xong không có khoá chống trùng nào và ghi đúng chỗ ấy thành *chỗ trống có tên*. Chủ quán
**chưa** nói gì về đơn trùng, và lượt này không cần hỏi: luật nguồn — mỗi đơn mang đi là một đơn vị
thanh toán (`I-007`), mỗi lượt gọi cộng vào hoá đơn phiên (`I-002`), khách gọi thêm là một lượt gọi
thật (`master_plan/shop-facts.md` §5.1), hai kênh của người quán nhập không qua duyệt (§6 quy tắc 2)
— đã đủ để viết mệnh đề.

**Decision:**
1. **Mệnh đề `I-024`** ở `quality/invariants.md` — năm vế: *một lần gửi, nhiều nhất một đơn* ·
   *mọi đơn đọc ra được lần gửi của nó* · *lần gửi lại nhận lại đúng đơn đã sinh* · *cùng dấu khác
   nội dung bị từ chối* · *nội dung giống hệt không phải là trùng*. Áp cho **cả năm** kênh, kể cả
   lượt gọi vào phiên bàn. Mệnh đề **không** nói dấu sinh bằng gì, cất ở đâu.
2. **Đồng nhất lần gửi bằng DẤU, không bằng nội dung.** Một lần gửi mang một dấu do phía gửi đặt
   **một lần**, lúc người bấm gửi, và giữ nguyên trên mọi lần gửi lại. Đây là lựa chọn quan trọng
   nhất của ADR này: so nội dung để đoán trùng thì **bỏ** một lượt gọi thêm có thật — thu thiếu —
   nên cách chữa ấy sinh ra đúng loại hỏng mà mệnh đề chống.
3. **Nhóm TIỀN** (§1 của `docs/product/1-system-design/03-bao-ve-invariant.md`), không mở nhóm
   thứ năm: câu hỏi của `I-024` là *một đơn vị tính tiền đếm một lần gửi bao nhiêu lần* — cùng loại
   với `I-002` (hoá đơn = mọi lượt gọi của phiên) và `I-007` (mỗi đơn mang đi một đơn vị thanh
   toán). Hỏng thì khách **trả tiền hai lần** cho một lần gọi.
4. **Tầng**: *một dấu một đơn* — **tầng 1**, không có hạn thời gian; *kiểm rồi mới ghi* ở tầng 3 thua
   đúng ca hai lần gửi lại tới gần như cùng lúc. *Không đơn nào thiếu dấu* — **tầng 1**, vì đơn không
   dấu là đường lách vế trên. *Gửi lại nhận lại đúng đơn*, *cùng dấu khác nội dung bị từ chối* và
   *giống hệt không phải là trùng* — **tầng 3**, ở cùng cửa tạo đơn của `I-008`; cửa ấy tra dấu
   **trước** mọi điều kiện của `I-008`, vì lần gửi lại không tạo đơn mới. **Tầng 4, nói thẳng**: hai
   ý định của người cho cùng một mong muốn là hai lần gửi thật, máy không phân biệt được — rủi ro
   có tên `RR-11` ở `docs/product/1-system-design/06-so-rui-ro.md`, nặng nhất ở hai kênh không qua
   duyệt.
5. **Hai vế là SUY RA**, không phải lời chủ quán: *lần gửi lại nhận lại đúng đơn* (một lời từ chối
   khiến khách đặt lại từ đầu, tức một lần gửi **mới** không vế nào chặn được) và *cùng dấu khác nội
   dung bị từ chối* (không thế thì gửi lại thành một đường sửa đơn không để vết của `I-018`).
6. **Không mở `U-XXX` nào.** Không vế nào đòi một dữ kiện quán chưa có; nếu chủ quán muốn quầy
   được **gộp** hai đơn giống nhau thay vì huỷ một, đó là một luật mới và mở `U-XXX` lúc ấy.
7. **`architecture.md` §8 thêm một dòng** và `04-yeu-cau-du-lieu.md` §1 thêm **`YC-25`** (luật
   một-đối-một của P1-07).

**Rejected alternatives:**
- **Đồng nhất bằng nội dung** (cùng món, cùng bàn hay cùng số điện thoại trong vài phút là trùng).
  Bỏ lượt gọi thêm có thật và đơn thứ hai có thật của cùng một khách — kịch bản đếm của `I-007` đã
  nói hai đơn tới lấy cách nhau mười phút là **hai** đơn. Và nó cần một ngưỡng *vài phút* — một dữ
  kiện quán không ai chốt.
- **Gấp vào `I-007`** hay `I-002`. Cùng câu hỏi về tiền, nhưng `I-007` nói **ranh giới** giữa hai
  loại đơn vị tính tiền và `I-002` nói **hoá đơn cộng từ gì**; câu *bao nhiêu đơn sinh từ một lần
  gửi* áp cho cả năm kênh, và gấp vào một trong hai thì bỏ sót nửa kia.
- **Nhóm VÒNG ĐỜI**, cạnh `I-022` (điều kiện để một đơn tồn tại). Cũng đọc được, nhưng nhóm ấy là
  nhóm **bàn kẹt, đơn kẹt**; đơn trùng không kẹt gì — nó chạy trơn tru tới tận lúc thu tiền hai lần.
- **Tầng 3 cho *một dấu một đơn*** — một cửa tạo đơn kiểm dấu rồi mới ghi. Thua khi hai lần gửi lại
  tới gần như cùng lúc (`work/proposals/from_old_project/data_base/nghien-cuu.md` §3.1, bằng chứng
  dự án cũ); pha 1 ghi tầng **cao nhất thật sự giữ được** (§0 luật 1), và điều kiện này đọc được trên
  chính các đơn, không đổi theo thời gian.
- **Một hạn thời gian cho dấu** (dấu chỉ duy nhất trong vài giờ). Cần một con số không ai chốt, và
  một dấu dùng lại sau hạn thì một lần gửi lại tới muộn thành đơn mới — đúng ca mệnh đề chống.

**Hệ quả:**
- `T-116` dựng một migration **mới** (`QC-05`) cho chỗ cất dấu lần gửi trên đơn và lượt gọi, kèm
  ràng buộc tầng 1 và test theo kịch bản của `I-024`; file của `P2-04` không sửa.
- Cổng pha 2 (`P2-13`) chấm `YC-25` cùng các dòng khác.
- Pha 3 dựng cửa tạo đơn tra dấu trước điều kiện của `I-008`; pha 4 dựng **một chỗ sinh dấu** ở phía
  gửi, đặt dấu lúc bấm và giữ nguyên qua mọi lần gửi lại.

**Applies to:** `quality/invariants.md` `I-024` ·
`docs/product/1-system-design/03-bao-ve-invariant.md` §1 ·
`docs/product/1-system-design/architecture.md` §8 ·
`docs/product/1-system-design/04-yeu-cau-du-lieu.md` §1 ·
`docs/product/1-system-design/06-so-rui-ro.md` RR-11 ·
`docs/product/1-system-design/07-cong-chat-luong-pha-1.md` §6 · §7 ·
`docs/product/2-db/02-luoc-do-ban-hang.md` §5.

### ADR-062 — Gate 8 chặn thêm một thứ: subject trùng từng chữ một commit đã có trong lịch sử

**Trạng thái:** **Đã chốt** 2026-09-28, **giao cho phiên**. Chủ repo giao `work/findings.md`
**F-031** với lời nguyên văn *"hãy đoc kĩ và làm"*. F-031 ghi rằng dựng cơ chế cho lỗi này *"là
quyết định của chủ repo"*; câu giao việc ấy là lời **giao việc chọn** (cùng cách đọc với
**ADR-058** · **ADR-060** · **ADR-061**), không phải lời xác nhận một luật cụ thể. Chủ repo đọc
ADR này rồi muốn đổi thì chỉ cần một câu. Task **T-117**. Sửa đổi **ADR-010** ở đúng vế *"chỉ chặn
cái rỗng nghĩa"*; mọi giới hạn khác của ADR-010 giữ nguyên.

**Context:**
`git log --format='%s' | sort | uniq -cd` (chạy lại 2026-09-28) vẫn cho đúng **năm** nhóm subject
bị dùng lại, không nhóm nào mới kể từ lần đo 2026-09-07 — bảng ở F-031. Ở mỗi nhóm nhiều nhất một
commit nói đúng về chính nó. Bốn trong năm nhóm là commit **sát nhau**, cách vài phút (`1b1d5f5` →
`0b3a337` 5 phút, `3f579f9` → `30abf8f` 11 phút, `b296268` → `510f092` 8 phút): message của commit
vừa làm bị chép lại. Gate 7 không đứng ở cửa terminal; Gate 8 đứng ở mọi cửa nhưng chỉ hỏi subject
có rỗng nghĩa không, nên cả năm nhóm đều lọt. `CLAUDE.md` §3.8 đòi hai lần để thêm luật — dạng lỗi
này có năm.

**Decision:**
1. `scripts/hooks/commit-msg` từ chối commit khi subject — sau khi cắt khoảng trắng hai đầu — **trùng
   từng chữ** subject của một commit **đi tới được từ `HEAD`**. So nguyên chuỗi, kể cả tiền tố
   `T-XXX:`; cùng mã task khác mô tả thì qua.
2. **`HEAD` cũng bị so**, vì đó là ca phổ biến nhất. Ngoại lệ duy nhất: `git commit --amend`. Khi
   amend, commit mới **thay** `HEAD` chứ không đứng cạnh nó, nên hook so với lịch sử **trước**
   `HEAD` — giữ nguyên subject thì qua, amend thành subject của một commit cũ hơn vẫn bị chặn.
   Git không báo amend cho hook, nên hook đọc dòng lệnh của tiến trình cha (và ông, nếu git chạy
   hook qua shell) để tìm `--amend`.
3. Những gì ADR-010 đã miễn vẫn miễn: `Merge …`, `Revert …`, `fixup!`, `squash!`, `amend!`. Repo
   chưa có commit nào, hay hook chạy ngoài repo git ⇒ không chặn.
4. Lời từ chối nêu **hash và ngày** của commit đã dùng subject ấy, F-031, và hai đường ra:
   `git commit --amend` (nếu đang định sửa commit vừa làm) và `git commit --no-verify`.
5. **Không sửa lịch sử** (ADR-008): năm nhóm cũ vẫn nằm nguyên; luật chỉ chặn nhóm thứ sáu.

**Rejected alternatives:**
- **Chỉ nhắc, không chặn.** Nhắc thì chạy ở terminal lúc người ta đang vội — đúng lúc năm nhóm kia
  ra đời. Khác với subject > 72 ký tự (vẫn nói được nó là gì), một subject trùng **nói sai** về
  commit của nó, nên chặn không phải *đỏ vì lý do sai* (ADR-003).
- **Bỏ `HEAD` khỏi phép so** để khỏi phải nhận ra amend. Đơn giản hơn, nhưng bỏ đúng bốn trong năm
  nhóm đã xảy ra.
- **So cả thân commit, hoặc so gần đúng** (khác vài chữ vẫn là trùng). So gần đúng sẽ chặn hai
  commit thật cùng task viết gần giống nhau — đỏ vì lý do sai; còn so thân thì không thêm gì: nhóm
  nào trùng thân cũng đã trùng subject.
- **Chỉ so với N commit gần nhất.** Nhóm 3 có một commit cách hai commit kia bảy tiếng; một con số N
  là một ngưỡng không ai chốt, còn so cả lịch sử của repo cỡ này tốn không đáng kể.
- **Đặt luật vào Gate 7b** (đọc khối commit của phiên). Gate 7b không đứng ở cửa terminal — đúng lỗ
  hổng ADR-010 đã nêu.

**Rủi ro đã chấp nhận:**
- **Nhận ra amend dựa vào `ps`.** Nếu `ps` không đọc được tiến trình cha, hook coi như không amend
  và một lần amend giữ nguyên subject sẽ bị chặn — đỏ vì lý do sai, nhưng lời từ chối in sẵn
  `--no-verify`. `scripts/commit-msg.test.sh` chấm cả hai ca amend bằng commit thật, nên nếu cách
  nhận ra này hỏng trên máy nào thì test đỏ trên máy ấy.
- **Chép subject rồi sửa một chữ vẫn qua.** Luật chặn *chép nguyên*, không chấm *đúng sai* — việc
  ấy vẫn là của Gate 7b và người đọc diff (giới hạn ADR-010 đã nhận).
- **`--no-verify` vẫn đi qua** và **hook vẫn phải cài mỗi bản clone** — hai giới hạn của ADR-010,
  không đổi.

**Applies to:** `scripts/hooks/commit-msg` · `scripts/commit-msg.test.sh` · `CLAUDE.md` §6.2 ·
`quality/review-gate.md` Gate 8 · `docs/private/work-flow-session/guidline/workflow-phien-lam-viec.md` ·
`work/findings.md` F-031.

### ADR-063 — Mỗi task một file scope, và Gate 7b chấm theo task trong subject

**Trạng thái:** Đã chốt 2026-09-27. Chủ repo: *"hãy mỗi 1 task tự tạo file scope riêng để không
bị xoá"*, rồi *"hãy làm theo đề xuất trên"* cho thiết kế Claude đề xuất trong cùng phiên (T-085).

**Context:** mọi phiên dùng chung một `work/scope.txt`. Ba lỗi cùng một gốc: một phiên gỡ hay
khôi phục file này là xoá scope của phiên khác (F-010, F-014 — lần mới nhất ngay 2026-09-27, khi
Gate 3 đỏ giữa chừng vì scope bị gỡ sạch); file bị git theo dõi nên pattern lọt vào commit ba lần
(F-020, ADR-043); và luật "gỡ scope lúc Done" làm Gate 7b mất thước đo đúng lúc giao khối commit
(T-085).

**Decision:**

1. Scope khai ở `work/scope/<MÃ-TASK>.txt`, một file mỗi task. `work/scope/.gitignore` bỏ qua mọi
   thứ trong thư mục trừ chính nó, nên file scope không vào commit bằng `git add` thường và
   không bị `git checkout --` hay `git stash` xoá.
2. Gate 3: một file đổi hợp lệ khi có ít nhất một file scope cho phép nó và chính file ấy không
   cấm nó. Gate 3 FAIL khi `work/scope.txt` còn pattern, và khi một file scope bị git theo dõi.
   *Sửa đổi 2026-11-11 (**ADR-143**, T-319): Gate 3 chỉ hợp file scope của mã đang ở In Progress và
   của mã chưa có dòng nào trong `work/backlog.md`; file scope của mã đã rời In Progress bị bỏ qua.*
3. Gate 7b: mã đứng đầu subject của mỗi `git commit -m "<MÃ>: …"` trong turn chọn file scope để
   chấm; không mã nào có file ⇒ chấm theo hợp mọi file scope. File scope trong khối ⇒ kêu.
4. File scope giữ qua *Done* tới khi task đã commit, rồi mới xoá. Brief liệt kê từng file scope và
   cảnh báo file nào có mã không nằm ở *In Progress*.
5. `work/scope.txt` ở lại thành stub chỉ-comment để các tài liệu lịch sử nhắc tới nó vẫn mở được.

**Rejected alternatives:** giữ file chung và cho 7b đọc mục *Phạm vi* của hồ sơ task vừa Done —
phải phân tích văn xuôi markdown, và không chữa được lỗi phiên này xoá scope của phiên kia. Chấp
nhận mất lớp 7b — bỏ đúng lớp đã bắt F-009. Chỉ dùng worktree riêng cho mỗi phiên — đúng hướng
(CLAUDE.md §7.4) nhưng không cưỡng chế được, còn file scope riêng thì không tốn gì.

**Hệ quả:** hai phiên chung một cây không còn ghi đè scope của nhau, và phép baseline HEAD của
ADR-043 được thay bằng `.gitignore`. Giới hạn còn lại: Gate 3 dùng hợp các scope, vì git không
biết phiên nào sửa file nào — hai phiên cùng sửa một file vẫn không tách được; muốn tách hẳn thì
dùng worktree riêng. Một file scope bị bỏ quên sau commit chỉ nới Gate 3, không chặn ai; brief
nêu đích danh nó.

**Applies to:** `scripts/check-scope.sh` · `scripts/check-commit-block.sh` · `scripts/brief.sh` và
test của chúng · `work/scope/.gitignore` · `work/scope.txt` · `CLAUDE.md` §2 · §3 · §5 · §6 · §7 ·
§8 · `AGENTS.md` · `docs/prompt-guideline.md` §6 · `quality/review-gate.md`.

---

### ADR-064 — `CLAUDE.md` chỉ giữ luật và con trỏ; cơ chế ở header script, lý do ở ADR

**Trạng thái:** Đã chốt 2026-09-29 — giao cho phiên. Hướng *"rút về luật đang có; giải thích cơ chế
về header script và ADR"* là lời của dòng T-087, mở từ đề xuất tinh gọn chủ repo đồng ý 2026-09-25
(ADR-051 *Hệ quả*); chủ repo giao làm 2026-09-29 (*"hãy đọc kĩ và hoàn thành task trên"*). Cách
chia từng đoạn dưới đây là của phiên (Claude Code), chưa review độc lập.

**Sửa đổi 2026-12-23** (T-537, ADR-179): §2 không giữ đủ hàng nữa, hàng sổ việc và danh sách lát lược đồ
chuyển sang hai file mục lục; file có trần 20 000 byte do Gate 1b chấm. Các điểm khác giữ nguyên.

**Context:** đo 2026-09-29, `CLAUDE.md` dài 607 dòng và nạp vào mọi phiên Claude Code lẫn Codex.
Phần dày nhất kể lại **cách cổng chạy** — §5 (84 dòng), §6.2 (32), §7.1 (43) — trong khi header của
`scripts/check-*.sh`, `scripts/brief.sh`, `scripts/hooks/commit-msg` đã giữ đúng những đoạn ấy.
Hai bản, và một bản đã trôi: §5 nói Gate 1d chỉ soát `docs/product/1-system-design/`, header nói
hai vùng (thêm `docs/product/2-db/` từ P2-02). `scripts/verify.sh` không có header nào, nên cơ chế
Gate 1 chỉ sống ở `CLAUDE.md`. Số mục của file được trỏ từ khắp repo (đếm cùng ngày: §2 hơn 240
lần, §3.5 hơn 110, §7.2 khoảng 80, §3.8 khoảng 75) nên không đổi được.

**Decision:**

1. `CLAUDE.md` giữ **luật** (phải làm gì, cấm gì, ai quyết) và **con trỏ** (owner nào giữ phần
   còn lại). **Cách một cổng chạy** thuộc header script của nó; **vì sao có luật** thuộc ADR hay
   finding mà luật trỏ tới.
2. Số mục §1…§8, ý 1…8 của §3, §6.1 · §6.2 · §7.1…§7.4 giữ nguyên số và nghĩa.
3. Bảng §2 giữ đủ hàng; mọi luật do chủ repo chốt bằng lời (ngôn ngữ trả lời · giải thích ngắn
   trước — T-105; chia vai Claude · Codex — ADR-054) giữ đủ ý, chỉ viết gọn câu.
4. Không đặt ngân sách dòng cứng: một con số không cổng nào đo là thêm một luật *tự giác*
   (§3). Ai thêm một đoạn cơ chế vào `CLAUDE.md` thì chuyển nó vào header ở lượt thấy nó.

**Luật đã đi đâu** (đối chiếu bản 607 dòng, commit `24d84ff`):

| Đoạn cũ | Giờ ở đâu |
|---|---|
| §5 bước 1–4, 6: điều kiện đỏ, ignore có hạn, đọc theo khối, luật Gate 7b | header `scripts/check-scope.sh` · `check-links.sh` · `check-doc-status.sh` · `check-phase-boundary.sh` · `check-commit-block.sh`; `CLAUDE.md` §5 giữ một dòng mỗi cổng + luật hành động (file chưa track của task mình, Codex tự kiểm khối commit, nhãn PASS/FAIL/SKIP/NOTE) |
| §5 bước 5: Gate 1 chạy gì, khi nào gọi `db-check.sh` | header **mới** của `scripts/verify.sh` |
| §6.2: luật chặn subject, lý do, lệnh cài | header `scripts/hooks/commit-msg`, ADR-010 · ADR-062; `CLAUDE.md` §6.2 giữ luật tóm tắt, đường thoát, lệnh cài |
| §7.1: ngưỡng cắt sáu/mười hai, các lúc hook chạy | header `scripts/brief.sh`; `CLAUDE.md` §7.1 giữ bốn luật đọc brief |
| §4: hợp đồng hình dạng câu hỏi mở | `docs/product/99-unknowns.md` → *Cách viết một câu ở đây* |
| §2: ngày mở `docs/product/2-db/`, lịch sử đổi hàng | ADR-035 · `work/backlog_done/backlog_DB.md`; câu *"chờ chủ repo xác nhận"* của kế hoạch pha 2 §5 giữ thành một con trỏ |
| §2: cây thư mục | bảng §2 và danh sách cổng ở §5 đã nêu đủ file; bỏ |
| §7.3: bốn gạch trùng checklist §8 | §8; §7.3 giữ luật link tới dòng của câu hỏi mở |

**Rejected alternatives:**

- *Rút về khoảng 120 dòng như đề xuất `work/proposals/updatee_sýstem.md`.* Bác: riêng bảng §2 và
  §8 đã gần 60 dòng, luật chia vai và luật ngôn ngữ là lời chủ repo — xuống 120 dòng phải bỏ luật,
  không chỉ bỏ cơ chế.
- *Tách `CLAUDE.md` thành nhiều file nạp theo nhu cầu.* Bác: luật phiên nào cũng cần thì phải nạp
  mọi phiên; file tách ra là file phiên không mở (§7.1 ra đời vì đúng lý do ấy).
- *Đánh số lại mục cho gọn.* Bác: hàng trăm con trỏ `CLAUDE.md §x` trong repo sẽ trỏ sai.

**Hệ quả:** `CLAUDE.md` từ 607 còn khoảng 410 dòng. Ngưỡng ≤ 300 phiên tự đặt ở Acceptance của
T-087 **không đạt**: đọc lại từng đoạn, phần còn lại là luật, và cắt tiếp là bỏ luật. Một phiên cần
biết *vì sao* một cổng đỏ phải mở header script — đổi lại, chỉ còn một bản của mỗi cơ chế. Quyết
định còn treo của T-119 (áp khuôn *một entry, trạng thái một nơi* cho lane admin và task `T-XXX`)
không đòi viết lại file này: `CLAUDE.md` trỏ về *Task Detail Template* của `work/backlog.md`, không
mô tả khuôn entry.

**Applies to:** `CLAUDE.md` · `scripts/verify.sh` (header) · `scripts/gate.sh` (header, con trỏ
`§2.2` cũ → §2).

---

### ADR-065 — Mỗi bước migration một bước lùi, và bước lùi chỉ gỡ chỗ còn rỗng

**Trạng thái:** **Đã chốt** 2026-09-29, **giao cho phiên**. Chủ repo giao `P2-09` với lời *"hãy
đọc kĩ và làm task trên"*; entry ấy đòi *mỗi bước có đường đi và đường lùi chạy thật được*, nhưng
không chọn cơ chế. Câu giao việc là lời **giao việc chọn**, không phải lời xác nhận cơ chế dưới
đây (`CLAUDE.md` §7.2, cùng cách đọc với **ADR-058**). Chủ repo muốn đổi thì một câu là đủ; lượt đổi
phải xong trước khi một bước migration nào chạy trên dữ liệu thật. Task **P2-09**.

**Context:**
`docs/product/2-db/10-quy-uoc-code.md` `QC-05` (phiên chọn 2026-09-27, `P2-12`) cấm file `.down.sql`,
với lý do đúng: *một file lùi của một lát lược đồ là một lệnh xoá bảng nằm sẵn cạnh dữ liệu bán
hàng thật* — đường mà `QD-50` đóng. Kế hoạch pha 2 §3 · §6 và entry `P2-09` lại đòi *mỗi migration
phải có đường lùi chạy thật được*, chứng minh bằng *chạy lùi một bước rồi xuôi lại ⇒ xanh*. Hai câu
cùng đúng về hai nỗi sợ khác nhau: một bước xuôi **sai về nghĩa** không có đường về, và một bước lùi
**xoá dữ liệu**. Thí nghiệm 2026-09-29 (database riêng) cho thêm một dữ kiện: bước xuôi **hỏng
giữa chừng** không cần file lùi — cả file là một giao dịch, nên lược đồ không đứng ở nửa bước; công
cụ chỉ đánh dấu *dirty* và chờ `force`.

**Decision:**
1. **Mỗi `.up.sql` có đúng một `.down.sql`**, gỡ đúng thứ bước xuôi dựng. *Đúng* đo bằng ảnh chụp
   `pg_dump --schema-only`: lược đồ sau khi lùi bước *N* giống từng dòng lược đồ trước khi xuôi bước
   *N*.
2. **Khoá chặn ở đầu mọi file lùi:** bảng sắp gỡ có dòng, hay cột ghi sắp gỡ có giá trị ⇒ `RAISE`,
   không gỡ gì. Nỗi sợ của `QC-05` cũ được giữ bằng khoá này thay vì bằng lệnh cấm.
3. **Lùi trên dữ liệu đã ghi là một migration mới đi tới** — luật *sửa lược đồ đã commit là một
   migration mới* của `QC-05` giữ nguyên.
4. **Bộ kiểm chứng minh ở mỗi lần chạy:** `scripts/db-check.sh` xuôi từng bước từ số không, lùi từng
   bước về số không (so ảnh chụp), xuôi lại cả dãy; rồi trên dữ liệu mồi, lùi một bước phải bị khoá
   chặn từ chối và `force` gỡ được dấu *dirty*.
5. **Phép so tên bảng của ADR-053 luật 2 thành Gate 1e** (`scripts/check-schema-names.sh`) trong
   `./scripts/gate.sh`, chạy mọi lượt vì chỉ đọc file; in hai danh sách đầy đủ trước `comm -3`
   (**F-017**).

**Rejected alternatives:**
- *Giữ luật chỉ đi tới; "đường lùi" = giao dịch + `force`.* Bác: chỉ phủ bước **hỏng giữa chừng**;
  bước chạy xong mà sai về nghĩa vẫn không có đường về, và đầu ra *lùi một bước rồi xuôi lại* của kế
  hoạch không chạy được.
- *File lùi không khoá chặn, chỉ dặn "đừng chạy trên máy thật".* Bác: đúng hình *luật không có lệnh
  gác thì tự trôi* (**ADR-053**); một lệnh gõ nhầm máy là mất dữ liệu bán hàng.
- *File lùi đặt ngoài `db/migrations/` (chỉ bộ kiểm dùng).* Bác: công cụ không thấy nó, nên đường lùi
  ở máy thật vẫn không có; hai bộ file cho một dãy là bản thứ hai (**F-001**).
- *Khoá chặn chỉ đếm dòng của bảng, kể cả với cột thêm vào bảng cũ.* Bác: một cột **có thể trống**
  chưa ai ghi vào thì gỡ không mất gì — đếm dòng của cả bảng sẽ chặn cả trường hợp ấy.

**Hệ quả:** `db-check` chậm thêm khoảng 17 giây (14 → 32 giây trên máy phát triển, 2026-09-29) vì mỗi
bước một lần gọi công cụ. Đường lùi thật sự dùng được ở máy thật chỉ trong khoảng ngắn sau khi triển
khai một bước, trước khi chỗ mới có dữ liệu; sau đó chỉ còn đường đi tới. Một lệnh lùi bị khoá chặn
để lại dấu *dirty* ở số của bước **dưới**, trong khi lược đồ vẫn ở bước trên —
`07-thu-tu-migration.md` §3 nói phải `force` về số nào. Không gì ở đây chạm **YC-21** (**ADR-057**):
đường lùi của lược đồ không phục hồi dữ liệu.

**Applies to:** `db/migrations/*.down.sql` · `compose.yaml` (service `migrate`) · `scripts/db-check.sh`
· `scripts/check-schema-names.sh` + test · `scripts/gate.sh` + test · `docs/product/2-db/10-quy-uoc-code.md`
`QC-05` · `docs/product/2-db/07-thu-tu-migration.md` · `CLAUDE.md` §2 · §5.

### ADR-066 — Bộ đối chiếu: một câu một TẬP, một lệnh sau khi đóng quán, chứng minh bằng ngày mẫu và lỗi cài

**Trạng thái:** **Đã chốt** 2026-09-30, **giao cho phiên**. Chủ repo giao `P2-11` với lời *"hãy đọc
kĩ và làm"*; entry đòi *mỗi phép đối chiếu thành đúng một câu, gom thành một lệnh, chứng minh biết
kêu*, nhưng không chọn hình dạng. Câu giao việc là lời **giao việc chọn**, không phải lời xác nhận
các lựa chọn dưới đây (`CLAUDE.md` §7.2, cùng cách đọc với **ADR-065**). Task **P2-11**.

**Context:**
Cột phải của `docs/product/1-system-design/03-bao-ve-invariant.md` viết mỗi phép đối chiếu bằng lời,
và một ô chứa tới chín tập *"phải rỗng"* (`§0` luật 5: đơn vị là **vế**, không phải mã). Hai mươi tư
mã, chín mươi hai tập (đếm 2026-09-30). Một câu cho mỗi **mã** sẽ là một phép `UNION` chín nhánh:
khi nó kêu, không đọc ra tập nào hỏng, và một lỗi cài không chứng minh được nhánh nào biết kêu. Dữ
liệu mồi (`P2-10`) không có đơn nào, nên *"cả bộ trên dữ liệu mồi ⇒ 0 dòng"* đúng cả với một câu
kêu oan ở mọi đơn thật.

**Decision:**
1. **Đơn vị là TẬP.** Mỗi tập là một câu mang mã `I-0xx/n`, `n` là thứ tự của tập trong ô pha 1. Câu ở
   `db/reconcile/`, một file một mệnh đề; tập không có câu có một dòng ở
   `docs/product/2-db/09-doi-chieu-bat-bien.md` §2 với lý do và người nợ. Phép `comm -3` của kế hoạch
   so **mã** (`I-0xx`), như kế hoạch nói.
2. **Một lệnh, hai nhóm:** `scripts/reconcile.sh` chạy nhóm `I-0xx/n` và nhóm quy ước `QD-XX` trong
   một phiên kết nối chỉ đọc. Khối `sql` dưới `### QD-XX` của `01-quy-uoc-du-lieu.md` đọc thẳng từ
   tài liệu; bốn phép *dạng lệnh* của `db-check.sh` (`QD-02` · `QD-31(b)` · `QD-32` · `QD-40(b)`)
   viết lại thành câu SQL ở `db/reconcile/qd.sql`, đọc danh sách từ owner qua bảng tạm lúc chạy, để cả
   nhóm quy ước cũng chạy được trên database làm việc và cũng chứng minh được biết kêu trong một giao
   dịch. `db-check.sh` bước 1 thôi chạy khối `QD` (một phép, một chỗ chạy).
3. **Chứng minh ở mỗi lần `db-check`:** (a) lệnh trên dữ liệu mồi ⇒ 0 dòng; (b) một **ngày bán mẫu
   đúng** (`db/reconcile/proof/baseline.sql`) ⇒ 0 dòng ở mọi câu — chống kêu oan; (c) mỗi file lỗi
   cài **một** chỗ sai vào dữ liệu hay lược đồ (gỡ ràng buộc trước nếu tầng 1 giữ), trạng thái sau lỗi
   qua `SET CONSTRAINTS ALL IMMEDIATE`, và tập câu kêu **bằng đúng** tập khai ở dòng `-- kêu:` —
   chống câu điếc và câu kêu lan; (d) mỗi câu là mã đầu của ít nhất một file lỗi.
4. **Không viết câu cho tập không có phần tử nào tồn tại được trong lược đồ** — một câu không cài lỗi
   nào làm kêu được là một câu không bao giờ được chấm (kế hoạch pha 2 §7 luật 3). Tập ấy ghi *(B)* ở
   file 09 §2.

**Rejected alternatives:**
- *Một câu một mã, `UNION` các tập.* Bác: lý do ở *Context*; và một lỗi cài chỉ chứng minh **một**
  nhánh.
- *Chứng minh bằng cách cài lỗi riêng từng câu trên database rỗng.* Bác: không chứng minh câu không kêu
  oan trên một ngày đúng — lỗi đắt nhất của một ngưỡng 0đ (`I-021` mục *Why*).
- *Chấp nhận "câu đích kêu" thay vì "đúng tập khai kêu".* Bác: một câu kêu lan ở lỗi của mệnh đề khác
  là một câu mà chủ quán không đọc ra chỗ hỏng. Khi một lỗi thật làm kêu nhiều câu (gỡ ràng buộc kiểm
  thì `QD-21` kêu cùng), file lỗi khai đủ và nói vì sao.
- *Giữ bốn phép `QD` dạng lệnh ở `db-check.sh`.* Bác: chúng không chạy được trên database làm việc, và
  không chứng minh được biết kêu mà không `COMMIT` một lỗi vào database của bộ kiểm.

**Hệ quả:** `db-check` thêm khoảng nửa phút (85 câu × 86 lần trong một giao dịch). Hai mươi chín tập
chưa có câu — phần lớn vì dữ liệu tập cần chưa có chỗ cất (số tiền mặt đếm được, tin nhắn báo có, dấu
đã đối soát, khoảng tạm dừng, lần từ chối): đó là danh sách việc của pha 3 và của một quyết định của
chủ repo (`04-luoc-do-duong-tien.md` §5), không phải bộ đã đủ. Lệnh đọc **toàn bộ lịch sử**: một chỗ
sai cũ kêu mỗi tối tới khi được sửa có vết.

**Applies to:** `db/reconcile/` · `scripts/reconcile.sh` · `scripts/db-check.sh` ·
`docs/product/2-db/09-doi-chieu-bat-bien.md` · `docs/product/2-db/01-quy-uoc-du-lieu.md` §0 ·
`docs/product/2-db/10-quy-uoc-code.md` `QC-07` · `QC-08`.

### ADR-067 — Cổng pha 2 ký bằng một bước chạy lại được: ba scenario COMMIT thật, đọc lại ở kết nối khác, chấm YC năm kết cục

**Trạng thái:** **Đã chốt** 2026-09-30, **giao cho phiên**. Chủ repo giao `P2-13` với lời *"hãy đọc
kĩ và làm"*; entry đòi *mỗi bước của ba scenario ghi/đọc được bằng dữ liệu thật, mỗi dòng YC hai câu,
mỗi ô cổng một output thật*, nhưng không chọn hình dạng. Câu giao việc là lời giao việc chọn, không
phải lời xác nhận các lựa chọn dưới đây (`CLAUDE.md` §7.2, cùng cách đọc với **ADR-065** · **ADR-066**).
Task **P2-13**.

**Context:**
Cổng pha 1 được ký bằng một lượt đọc: mỗi bước scenario trỏ vào một mục thiết kế
(`docs/product/1-system-design/07-cong-chat-luong-pha-1.md`). Pha 2 có thứ pha 1 không có — một
database chạy được — nên *"ghi được, đọc lại được"* chứng minh được bằng lệnh. Ba cách chấm sai dễ
nhất: diễn trong một giao dịch rồi ROLLBACK (ràng buộc hoãn chỉ được chấm một lần ở cuối, không phải ở
mỗi bước như cửa ghi thật); đọc lại trong cùng phiên đã ghi (bảng tạm và hàm tạm của lúc ghi che mất
chỗ thiếu); và chấm YC bằng hai nhãn *đạt / không đạt*, trong khi 04-yeu-cau-du-lieu.md §0 luật 2 nói
*"không xảy ra được" không có nghĩa là "database phải chặn"*.

**Decision:**
1. **Mỗi bước ở quán một giao dịch được COMMIT**, trên database kiểm riêng của `db-check` (có dữ liệu
   mồi), trong ngày bán giả định là *ngày mai*. Mốc của vết cập nhật đặt về giờ của bước — tiền lệ
   `db/reconcile/proof/i009_2.sql`. Hàm `pg_temp.sc_*` đứng thay cửa của pha 3, không quyết luật nào.
2. **Đọc lại ở một kết nối khác**, sau COMMIT, chỉ từ dữ liệu, neo vào ngày diễn; mỗi dòng *Kết quả mong
   đợi* kiểm bằng **quan hệ** (hoá đơn = tổng dòng, dòng mới − dòng cũ = số bánh × phần tăng giá gốc đọc
   từ vết) — **không chép con giá nào** (**ADR-001**). Phép cộng tay từ `shop-facts.md` ở file cổng.
3. **Bộ đối chiếu chạy lại trên ngày vừa diễn** ⇒ mọi câu rỗng: một buổi bán đúng không làm kêu câu nào.
4. **Chấm YC năm kết cục có tên** cho câu *dựng được trạng thái sai không*: TỪ CHỐI (lời database) ·
   KHÔNG CHỖ (lược đồ không có chỗ cho trạng thái ấy, in bằng chứng vắng mặt) · ĐI QUA (cái sai là chặn
   nhầm, việc hợp lệ ghi được) · GỌI TÊN (database không chặn, câu đối chiếu có lỗi cài chứng minh biết
   kêu gọi tên nó) · DỰNG ĐƯỢC / CHƯA TRẢ LỜI ĐƯỢC (kèm mã chỗ hở). Mỗi kết cục tự kiểm: một kết cục
   không còn đúng ⇒ FAIL, nên cổng đổi thì file chấm đổi cùng lượt.
5. **Tất cả là bước 7 của `scripts/db-check.sh`**, không phải một lượt chạy tay dán output: mã YC phải
   chấm đọc lúc chạy từ owner (các mã đứng trước §8 của `04-yeu-cau-du-lieu.md`), `comm -3` với mã có đủ
   hai dòng; mỗi `GỌI TÊN` phải trỏ tới một file lỗi cài còn đó và khai đúng mã.

**Rejected alternatives:**
- *Diễn trong một giao dịch ROLLBACK như ngày mẫu của P2-11.* Bác: lý do ở *Context*; ngày mẫu chứng
  minh bộ đối chiếu, không chứng minh từng bước ở quán ghi được.
- *Một lượt chạy tay, dán output vào file cổng.* Bác: output dán là bản chụp một ngày; lát sau đổi lược
  đồ thì ô đã ký vẫn xanh trên giấy (**F-001** · **F-033**).
- *Chấm YC hai nhãn đạt / không đạt.* Bác: gộp *database chặn* với *câu đối chiếu bắt* và với *lược đồ
  không có chỗ*, ba câu trả lời khác nhau cho người đọc cổng.
- *Kiểm con số tiền kỳ vọng trong SQL.* Bác: là bản chép thứ hai của `shop-facts.md` §4.

**Hệ quả:** `db-check` thêm khoảng hai mươi giây. Database kiểm sau bước 7 có một ngày bán thật đã
COMMIT — bước nào thêm sau bước 7 đọc database ấy phải biết điều đó. Test `i024` COMMIT một đơn qua
dblink trước bước 7, nên file đọc lại và file chấm neo mọi phép tìm vào ngày diễn, không giả định
database sạch.

**Applies to:** `db/scenario/` · `scripts/db-check.sh` · `docs/product/2-db/11-cong-chat-luong-pha-2.md` ·
`docs/product/2-db/10-quy-uoc-code.md` `QC-07` · `QC-08`.

---

### ADR-068 — Lược đồ admin được dựng cho phần ĐÃ ĐỦ LUẬT, trước khi mảng bán hàng chạy thật

**Trạng thái:** **Đã chốt** 2026-09-29. Điểm 1 là **lời chủ repo** trong phiên: *"tôi muốn làm luôn
db cho phần admin hãy kiểm tra xem đã dủ dữ liệu chưa nếu ròi hãy viết prompt để làm master pan,
back log"*, nhắc lại 2026-09-30 (*"tiếp tục"*) sau khi phiên báo lời ấy trái **ADR-031** và lời Đ-2.
Điểm 2 · 3 · 4 **giao cho phiên**: lời gốc không nêu phạm vi, mã bước hay chỗ đặt sổ (`CLAUDE.md`
§7.2). Task **T-122**.

**Context:**
**ADR-031** xếp ba mảng quản trị *sau* luồng bán hàng ở nghĩa thi công, và lời Đ-2 ngày 2026-09-20
(`work/backlog.md`, mục *Thứ tự làm giữa lane admin và các pha*) cho lane admin chạy song song pha 2
chỉ ở nghĩa **thu luật**. Từ đó tới 2026-09-30 hai việc đổi: chủ quán trả lời phần lớn các câu nhóm
B · C · D · E (`master_plan/shop-facts.md` §8.4 · §8.7 · §8.9 · §8.10), và mười bốn bước pha 2 của
mảng bán hàng đều `Done`. Lời đáp phủ không đều: sổ nguyên liệu, chấm công, tạm ứng, thưởng và khoản
chi có lời đủ để biết *phải ghi lại được gì*; lương, lãi/lỗ, nợ nhà cung cấp, quyền xem thì chưa.
Pha 1 lại chưa viết dòng yêu cầu dữ liệu hay invariant nào cho admin.

**Decision:**
1. **Được dựng lược đồ admin ngay**, không chờ luồng bán hàng chạy thật (lời chủ repo).
2. **Phạm vi đọc hẹp:** chỉ phần đã có lời chủ quán ở owner. Phần còn chờ lời **không** có bước và
   không có chỗ cất để sẵn. Pha 3 · pha 4 của admin không mở — chữ *"sau"* của ADR-031 còn nguyên
   cho chúng.
3. **Thứ tự pha không nhảy cóc:** bước đầu viết yêu cầu dữ liệu và invariant cho phần admin ấy vào
   chính các owner của pha 1, rồi mới tới lát lược đồ (**ADR-050**).
4. **Mã bước là `P2A-XX`**; thứ tự · mức · cổng ở `master_plan/AD_DB_master_plan_banh_cuon_ba_thanh.md`;
   mô tả dài ở `work/backlog_done/backlog_AD_DB.md`; trạng thái chỉ ở `work/backlog.md` (**ADR-002**).

**Rejected alternatives:**
- *Chờ đủ lời cho cả ba mảng rồi mới dựng.* Bác: trái lời chủ repo, và phần đã đủ luật không phụ
  thuộc phần chưa đủ.
- *Dựng luôn chỗ cất cho lương, lãi/lỗ, nợ nhà cung cấp "để sẵn".* Bác: một cột để sẵn là một luật
  nghiệp vụ không ai nói (`CLAUDE.md` §3.5); pha 3 sẽ đọc nó như đã chốt.
- *Nối thành `P2-15`… trong kế hoạch pha 2.* Bác: kế hoạch ấy đã ký cổng 12/12 cho mười bốn bước;
  thêm bước là mở lại một cổng đã ký, và §3 của nó nói rõ admin không thuộc mười bốn bước.
- *Dùng mã `ADM-XX` và ghi vào `work/backlog_done/backlog_AD.md`.* Bác: luật 5 của sổ ấy giữ nó ở tầng nghiệp vụ;
  một mã mang hai tầng là cái bẫy **F-015** · **F-021**.
- *Bỏ bước yêu cầu và invariant, dựng thẳng lát.* Bác: pha 2 thi hành tầng của pha 1; không có tầng
  thì mỗi lát tự quyết cái gì phải không xảy ra được, và cổng không có gì để chấm.

**Hệ quả:** `CLAUDE.md` §2 thêm hàng cho sổ mới; hàng *Schema* trỏ thêm kế hoạch mới. Lời Đ-2 có
vế thứ ba. Hai câu mới `U-065` · `U-066` chặn hai trong bốn lát.

**Applies to:** `master_plan/AD_DB_master_plan_banh_cuon_ba_thanh.md` · `work/backlog_done/backlog_AD_DB.md` ·
`work/backlog.md` · ADR-031 · ADR-036 · ADR-049.

### ADR-069 — Mệnh đề và yêu cầu dữ liệu của mảng admin đi vào MỤC RIÊNG CÓ NHÃN trong ba owner sẵn có, nối dãy mã; *máy không làm* thành vế có tên

**Trạng thái:** **Đã chốt** 2026-09-30. Phiên (Claude Code, bước `P2A-01`) đề xuất; **chủ repo đồng
ý** cùng ngày, nguyên văn: *"tôi đồng ý với đề xuất"*. Lời ấy xác nhận **hình dạng** ở mục
*Decision*; nó **không** biến năm chỗ suy ra ở điểm 6 thành lời chủ quán — chúng vẫn là suy ra về
nghiệp vụ (`CLAUDE.md` §7.2). Nó thi hành điểm 3 của **ADR-068** và không lật quyết định nào.

**Context:**
**ADR-068** điểm 3 đòi bước đầu của lược đồ admin viết yêu cầu dữ liệu và invariant *vào chính các
owner của pha 1*. Ba owner ấy — `quality/invariants.md`,
`docs/product/1-system-design/03-bao-ve-invariant.md`,
`docs/product/1-system-design/04-yeu-cau-du-lieu.md` — được viết cho mảng bán hàng và mỗi file có
luật riêng buộc vào mảng ấy: bốn nhóm mệnh đề có chủ từng nhóm, và luật *mỗi dòng §1 của file yêu
cầu khớp một-đối-một với `architecture.md` §8*. Lời chủ quán về admin lại có dạng khác lời về bán
hàng: phần lớn là bảng *máy làm / máy KHÔNG làm* (`master_plan/shop-facts.md` §8.4).

**Decision:**
1. **Mục riêng có nhãn, không chen vào mục của mảng bán hàng** (**ADR-013**): năm mệnh đề
   `I-025`…`I-029` nối cuối `quality/invariants.md`; tầng và phép đối chiếu của chúng là **§5 — nhóm
   QUẢN TRỊ** của `03-bao-ve-invariant.md`; tám dòng `YC-26`…`YC-33` là **§9** của
   `04-yeu-cau-du-lieu.md`. Luật một-đối-một với `architecture.md` §8 **không** áp cho §9.
2. **Nối dãy mã đang có**, không mở tiền tố riêng cho admin: mọi phép đọc mã — `scripts/reconcile.sh`,
   cổng chấm ngược dòng `YC` — đọc một dãy.
3. **Một dòng `YC` cho mỗi vế ở cột giữa bảng §2 của kế hoạch lược đồ admin**; vế đã có dòng từ
   trước (trực quầy theo thời điểm: `YC-04` · `YC-15`) thì **trỏ**, không viết dòng thứ hai.
4. **Câu *máy KHÔNG làm* thành vế *không xảy ra được* có tên** — không ngưỡng nhắc sắp hết, không
   định lượng suất, không kết luận thiếu, không khoản trừ vì chấm muộn. Những vế ấy **không có tập đối chiếu**: một chỗ
   cất thừa không phải một dòng dữ liệu sai, nên chúng kiểm bằng **đọc lược đồ** ở cổng của kế hoạch
   (ô 7), và bảng tầng nói thẳng điều đó (`03-bao-ve-invariant.md` §0 luật 5).
5. **Chỗ chủ quán chưa nói thì mệnh đề khai *không nói*, và trỏ mã của câu còn mở** — số mốc của một
   lần chấm công (**U-065**), nguồn tiền của khoản chi (**U-066**), nguồn tiền của tạm ứng và thưởng
   (**U-067**, mở ở bước này), nghĩa của *thời gian nhập* (**U-068**, mở ở bước này), đơn vị ghi
   (`work/backlog_done/admin-questions.md` câu `B12`). Không khoản nào của admin được nối vào phép trừ két của
   `I-021` chừng nào hai câu nguồn tiền còn mở.
6. **Năm chỗ suy ra được ghi tại chỗ**, trong mục *Why* của từng mệnh đề: một thứ đứng một lần trong
   danh mục; hiệu số âm không bị từ chối; số tiền của tạm ứng, thưởng và khoản chi lớn hơn 0; và
   *thời gian nhập* được giữ thành hai mốc.

**Why:**
- Mục riêng giữ cho một lần sửa admin không đọc nhầm một hàng bán hàng, và giữ nguyên *một nhóm, một
  chủ* của file tầng (`work/findings.md` **F-010** · **F-014**).
- Một dãy mã thì một mệnh đề admin thiếu câu đối chiếu tự bị bắt là *vắng mặt* — đúng cơ chế đã có
  (**F-018** · **F-026**). Giá của lựa chọn này lộ ngay: `work/findings.md` **F-052**.
- *Máy không làm* mà không thành vế có tên thì im lặng; một lát sau sẽ để sẵn một cột ngưỡng và pha 3
  đọc nó như luật đã chốt (kế hoạch lược đồ admin §9).
- Mệnh đề nói rõ chỗ nó **không** nói thì lát lược đồ biết chỗ nào phải để trống, thay vì lấp bằng
  một mặc định (`CLAUDE.md` §3.5).

**Rejected alternatives:**
- *Mở file invariant và file yêu cầu riêng cho admin.* Bác: **ADR-068** điểm 3 chỉ chính các owner
  sẵn có; hai nhà cho cùng một loại sự thật là thứ `CLAUDE.md` §2 cấm.
- *Tiền tố mã riêng (`IA-`, `YCA-`).* Bác: mọi phép đọc mã phải học thêm một hình dạng, và mệnh đề
  admin rơi khỏi phép so `comm -3` đang có.
- *Không viết mệnh đề cho chấm công và khoản chi vì lát của chúng còn chờ `U-065` · `U-066`.* Bác:
  phần đã có lời — mỗi lần chấm thuộc một người, không khoản trừ; mỗi khoản chi có loại, tiền hàng
  không đứng ở đó — không phụ thuộc hai câu ấy, và kế hoạch §5 đòi bốn mảng.
- *Biến lời `B20` (không ai ghi hỏng · đổ · cháy) thành vế "không có chức năng ghi".* Bác: §8.4 nói
  thẳng lời ấy là thực tế quán, chưa phải yêu cầu có hay không có chức năng.
- *Gộp năm mệnh đề thành một mệnh đề "sổ admin".* Bác: bốn lát chạy song song và mỗi lát phải trỏ
  được về mệnh đề của riêng nó.

**Applies to:** `quality/invariants.md` `I-025`…`I-029` ·
`docs/product/1-system-design/03-bao-ve-invariant.md` §5 ·
`docs/product/1-system-design/04-yeu-cau-du-lieu.md` §9 · `docs/product/0-ba/admin/01-ranh-gioi.md`
§1.6 · `master_plan/AD_DB_master_plan_banh_cuon_ba_thanh.md` · ADR-013 · ADR-050 · ADR-068.

### ADR-070 — Phép so mã của bộ đối chiếu nhận một danh sách *mệnh đề chưa có lát* có tên, tự hết hạn

**Trạng thái:** **Đã chốt** 2026-09-30, **giao cho phiên** (Claude Code, task `T-123`; thi công:
Codex) — không phải lời chủ repo (`CLAUDE.md` §7.2); chủ repo đổi được. `work/findings.md` **F-052**
ghi đây là việc chủ repo chọn; lời giao ngày 2026-09-30 là *"đọc kĩ finding trên, yêu cầu codex làm
và bạn kiểm tra"* — nó giao việc chữa, **không** nêu đường nào. Phiên chọn phần mà cả hai đường của
finding đều cần, và để nguyên phần còn lại (xem *Không quyết ở đây*).

**Context:**
`scripts/reconcile.sh` so mã `### I-0xx` ở `quality/invariants.md` với mã có câu ở `db/reconcile/`;
lệch là `FAIL` (**ADR-066**, **F-018** · **F-026**). **ADR-069** nối năm mệnh đề admin vào cùng dãy
mã, và kế hoạch lược đồ admin §5 giao câu của chúng cho `P2A-07`, sau bốn lát. Giữa hai mốc ấy
`db-check` đỏ ở mọi lát vì lý do không thuộc về lát (**F-052**). Hai lát còn chờ lời chủ quán
(`I-027` — **U-065**, `I-029` — **U-066**), nên dù câu được viết ở lát hay ở `P2A-07`, vẫn có mệnh
đề đứng không câu trong một khoảng không ai định trước được.

**Decision:**
1. Phép so mã nhận một danh sách **mệnh đề chưa có lát**. Mã có dòng trong danh sách ⇒ `NOTE` gọi
   tên mã và người nợ; **mọi mã khác thiếu câu vẫn `FAIL`** như cũ.
2. Danh sách nằm ở **owner sẵn có** của *"tập nào chưa có câu, vì sao, ai nợ"* —
   `docs/product/2-db/09-doi-chieu-bat-bien.md` §2.1 — và script **đọc lúc chạy** (**F-001**). Không
   mở file `.ignore` thứ tư.
3. Mỗi dòng là **một mã**, có *vì sao* và *ai nợ*; thiếu một trong hai ⇒ `FAIL`.
4. **Tự hết hạn:** mã có dòng mà đã có câu, hoặc không còn ở `quality/invariants.md` ⇒ `FAIL` cho tới
   khi dòng bị gỡ — cùng luật với ba file `.ignore` của Gate 1b · 1c · 1d (`CLAUDE.md` §5).
5. Dòng `PASS` của phép so và dòng tổng kết in **cả hai con số** (mã có câu · mã chưa có lát);
   `db-check` in lại dòng `NOTE`. Một lần chạy xanh không được đọc thành *mọi mệnh đề đã được chấm*.
6. Bước nào viết câu cho một mệnh đề thì **gỡ dòng của nó trong cùng thay đổi**.

**Không quyết ở đây:** câu đối chiếu của một mệnh đề admin được viết **ở lát của nó** (đường (a) của
**F-052**) hay **dồn về `P2A-07`** (kế hoạch §5 hiện hành). Cột *ai nợ* hôm nay ghi `P2A-07` vì đó
là lời kế hoạch đang có; chủ repo chọn đường (a) thì chỉ đổi hàng `P2A-02`…`P2A-07` của kế hoạch và
cột ấy, cơ chế không đổi.

**Why:**
- Cổng đỏ vì lý do đã biết trước là cổng người ta học cách bỏ qua (**F-052**, *Impact*).
- Ngoại lệ có tên, có người nợ và tự hết hạn thì không thành chỗ chôn nợ (**F-041**).
- Một owner: file 09 đã giữ bảng *tập chưa có câu*; một danh sách thứ hai ở `scripts/` là hai nhà
  cho một loại sự thật (`CLAUDE.md` §2).

**Rejected alternatives:**
- *Chỉ đường (a), không danh sách.* Bác: `I-027` · `I-029` vẫn đỏ cho tới khi có lời cho **U-065** ·
  **U-066**.
- *Chỉ so mã cho các mệnh đề bán hàng (`I-001`…`I-024`).* Bác: một mệnh đề admin thiếu câu thành vô
  hình, đúng điều **ADR-069** điểm 2 muốn tránh.
- *Dời việc viết mệnh đề tới khi có câu.* Bác: lát cần mệnh đề trước để biết phải thi hành gì
  (**ADR-050**).

**Applies to:** `scripts/reconcile.sh` · `scripts/reconcile.test.sh` · `scripts/db-check.sh` ·
`docs/product/2-db/09-doi-chieu-bat-bien.md` §2.1 · `master_plan/AD_DB_master_plan_banh_cuon_ba_thanh.md`
§5 · ADR-066 · ADR-069 · `work/findings.md` F-052.

### ADR-071 — Sổ nguyên liệu: một con số người gõ là MỘT dòng; tổng không có chỗ cất; con số là `numeric` đúng như gõ

**Trạng thái:** **Đã chốt** 2026-09-30, **giao cho phiên** (Claude Code, bước `P2A-02`; thi công:
Codex) — không phải lời chủ repo hay chủ quán (`CLAUDE.md` §7.2); chủ repo đổi được. Lời giao ngày
2026-09-30 là *"hãy đọc kĩ và hoàn thành task trên. yêu cầu codex làm bạn kiểm tra"*: nó giao việc
dựng lát, không nêu hình dạng nào. Nó thi hành `quality/invariants.md` `I-025` · `I-026` và không lật
quyết định nào; điểm 6 **sửa đổi** cách bộ kiểm chứng minh luật 2 của **ADR-065**, không đổi luật ấy.

**Context:**
`P2A-01` đã viết bốn dòng yêu cầu `YC-26`…`YC-29` và hai mệnh đề `I-025` · `I-026` cho sổ nguyên liệu
(**ADR-069**), cùng tầng giữ của từng vế ở `docs/product/1-system-design/03-bao-ve-invariant.md` §5.
Lát `P2A-02` phải chọn hình lược đồ thi hành chúng. Sáu chỗ không mệnh đề nào chọn hộ, và hai trong số
đó chỉ lộ ra khi đọc bộ kiểm: quy ước kiểu (`docs/product/2-db/10-quy-uoc-code.md` `QC-04`) chỉ cho
*số lượng* là số nguyên, còn danh mục của chủ quán mua theo cân; và bước khoá chặn của
`scripts/db-check.sh` giả định bước migration trên cùng luôn có dữ liệu mồi.

**Decision:**
1. **Hai bảng: danh mục, và con số ngày. Một con số người gõ là MỘT dòng** — của một thứ, một ngày,
   một loại (*mua vào* hoặc *đã dùng*) — mang **người nhập, ngày của con số và lúc gõ của riêng nó**.
   Khoá duy nhất trên (thứ, ngày, loại) là vế *một thứ, một ngày, một đáp số* của `I-026`. Tên bảng,
   cột, ràng buộc: file migration thắng (**ADR-053** luật 2); ý định ở
   `docs/product/2-db/12-luoc-do-nguyen-lieu.md`.
2. **Con số cất bằng `numeric` không khai độ chính xác, trong cột hậu tố `_measure`** — một vai trò
   mới ở `QD-03` và một dòng mới ở `QC-04`. Ràng buộc kiểm của lát giữ nó **không âm và hữu hạn**.
   *Không âm* là phiên chọn theo khuôn sẵn có của `QC-04` (*không âm là ràng buộc kiểm của lát*),
   không phải lời chủ quán: sửa một con số gõ nhầm đi bằng lần cập nhật có vết, không bằng số âm.
3. **Tổng đã nhập, tổng đã dùng và hiệu số KHÔNG có chỗ cất, và lát không dựng view hay hàm tổng
   nào.** Chúng đọc ra bằng một phép cộng trên các con số ngày — cùng hình bảng nhu cầu của `I-019`
   (`docs/product/2-db/05-luoc-do-san-xuat.md`). *Một chỗ tính tổng* (tầng 3 của `I-026`) là cửa đọc
   của pha 3.
4. **Danh mục: tên duy nhất đúng từng chữ, đơn vị mua trống được; không cột nào khác.** Không ngưỡng,
   không định lượng suất, không trạng thái *ngừng dùng*, không nhà cung cấp, không giá — test so danh
   sách cột của hai bảng **từng chữ**, nên thêm một cột là phải đổi mệnh đề trước.
5. **Vết sửa dùng lại trigger `record_revision_capture` sẵn có, ở chế độ mềm của nó**
   (`work/findings.md` **F-046**). Lát không tự làm nghiêm riêng cho hai bảng của mình.
6. **Bước khoá chặn của `scripts/db-check.sh` lùi TỪNG bước từ trên xuống**: bước mà chỗ cất còn rỗng
   thì lùi được (đúng luật 2 của **ADR-065**) và được gọi tên bằng một dòng `NOTE`; bước **đầu tiên**
   có dữ liệu phải từ chối; không bước nào từ chối ⇒ đỏ. Sau đó gỡ dấu *dirty*, xuôi lại tới đỉnh, và
   lược đồ phải giống hệt ảnh chụp trước bước ấy.

**Why:**
- *Điểm 1.* `I-025` đòi *ai · ngày nào · lúc nào* cho **từng con số**. Hai con số của một ngày có thể
  do hai người gõ ở hai lúc (người đi chợ buổi sáng, người ước lượng cuối buổi); một dòng mang hai cột
  chỉ có một người nhập và một lúc gõ, và con số thứ hai đến sau là một lần **sửa** dòng ấy — đi qua
  vết ở chế độ mềm, tức là có thể không để lại *ai*.
- *Điểm 2.* `shop-facts.md` §8.4: máy giữ **đúng con số người gõ**, không quy đổi đơn vị (`I-026`
  điều kiện biên, câu **B12** còn mở). Số nguyên buộc người gõ tự đổi nửa cân ra đơn vị nhỏ hơn —
  đúng phép quy đổi máy không được làm thay, nay đẩy sang người. Chủ quán chưa nói con số có lẻ hay
  không; `numeric` nhận cả hai nên không lấp hộ câu ấy.
- *Điểm 3.* Một con số tổng cất riêng là con số thứ hai cho cùng một câu hỏi (`I-026` *Why*). Một view
  trong schema thì các phép kiểm `QD-XX` đọc nó như một bảng (`QD-11` đòi khoá ngoại cho cột `_id`
  của nó) — nới các phép ấy để chứa một tiện ích của pha 3 là trả giá ở sai chỗ.
- *Điểm 4.* Rủi ro lớn nhất của kế hoạch lược đồ admin là *dựng rộng hơn lời* (kế hoạch §9).
- *Điểm 5.* Kế hoạch §3 điểm 3: lát admin **dùng lại** thứ pha 2 đã dựng, thấy thiếu thì gửi ngược
  một finding — finding ấy đã có. Hai chế độ vết trong một schema làm cùng một lệnh sửa có hai nghĩa
  tuỳ bảng.
- *Điểm 6.* Bước cũ lùi đúng một bước và đòi bị từ chối. Từ lát này, bước trên cùng có thể rỗng mãi
  (tạm ứng, khoản chi không bao giờ có dữ liệu mồi), nên bước cũ đỏ vì một lý do không thuộc về lát
  nào — cùng họ với **F-052**, ghi ở `work/findings.md` **F-053**.

**Rejected alternatives:**
- *Một dòng một ngày, hai cột mua vào · đã dùng.* Bác: lý do điểm 1.
- *Số nguyên (`integer`) theo dòng *số lượng* sẵn có của `QC-04`.* Bác: lý do điểm 2. *Số thực dấu
  phẩy động.* Bác: cộng dồn ra phần lẻ không ai gõ. *`numeric(p,s)`.* Bác: làm tròn im lặng con số
  vượt `s` — máy sửa con số người gõ mà không ai bấm gì.
- *Một view tổng trong schema.* Bác: lý do điểm 3.
- *Tên duy nhất không phân biệt hoa thường.* Bác: danh mục menu so đúng từng chữ; hai cách so cho hai
  danh mục là một bẫy. Chỗ hở (*Gạo* · *gạo*) có tên ở file lát §5.
- *Một cột trạng thái *ngừng dùng* cho danh mục.* Bác: chủ quán chưa nói gì về việc bỏ một thứ.
- *Làm nghiêm vết ngay trên hai bảng mới* (từ chối lần sửa không khai lý do). Hấp dẫn — bảng mới không
  có file test cũ nào phải sửa — nhưng bác: lý do điểm 5; nó gỡ cùng lượt với **F-046**.
- *Cho bước khoá chặn chèn một dòng giả vào bảng trên cùng.* Bác: bộ kiểm phải biết tên bảng của
  từng lát, và dòng giả ở lại database cho hai bước sau. *Gộp dữ liệu mồi `P2A-06` vào lát này.* Bác:
  không chữa được các lát không có dữ liệu mồi.

**Suy ra, không phải lời chủ quán** (`CLAUDE.md` §7.2): con số *không âm*; hai mã máy đọc của hai loại
con số; tên duy nhất *đúng từng chữ*. Không câu nào chặn việc dựng; không câu hỏi mới nào mở ra.

**Applies to:** `db/migrations/20260930100000_so_nguyen_lieu.up.sql` · `.down.sql` ·
`db/tests/i025_supply_numbers_entered_by_a_person.sql` · `db/tests/i026_supply_totals_from_day_entries.sql` ·
`docs/product/2-db/12-luoc-do-nguyen-lieu.md` · `docs/product/2-db/01-quy-uoc-du-lieu.md` `QD-03` ·
`docs/product/2-db/10-quy-uoc-code.md` `QC-04` · `docs/product/2-db/07-thu-tu-migration.md` §4 ·
`scripts/db-check.sh` bước 5 · ADR-050 · ADR-065 · ADR-069 · `work/findings.md` F-046 · F-053.

### ADR-072 — Chấm công: một ô *có đi làm* là MỘT dòng của một người một ngày; không có dòng là không có ô; ô tick nhầm được HUỶ tại chỗ, không xoá và không đổi

**Trạng thái:** **Đã chốt** 2026-09-30, **giao cho phiên** (Claude Code, bước `P2A-03`; thi công:
Codex) — không phải lời chủ repo hay chủ quán (`CLAUDE.md` §7.2); chủ repo đổi được. Lời giao ngày
2026-09-30 là *"hãy đọc kĩ và hoàn thành. codex làm bạn kiểm tra"*: nó giao việc dựng lát, không nêu
hình dạng nào. Nó thi hành `quality/invariants.md` `I-027` (viết lại cùng lượt theo lời chủ quán đóng
`U-069`) và không lật quyết định nào.

**Context:**
Chủ quán chốt 2026-09-30: *chủ quán tick hết* ô *có đi làm*, *mỗi người mỗi ngày một ô*
(`master_plan/shop-facts.md` §8.7, lời đóng `U-065` · `U-069`). Dòng yêu cầu `YC-30` và mệnh đề `I-027`
đã viết lại theo lời ấy. Lát `P2A-03` phải chọn hình lược đồ thi hành chúng. Bốn chỗ không mệnh đề nào
chọn hộ: một ô *chưa tick* có là một dòng không; *người tick là chủ quán* giữ ở đâu; một ô tick nhầm
được gỡ bằng hình nào; và tên các cột cùng trỏ về người. *Sửa cùng ngày, trước khi commit:* bản đầu của
quyết định này khoá hẳn đường gỡ vì chủ quán chưa nói; chủ quán rồi đóng **U-070** bằng lời *"làm thêm
nút huỷ, và có phần note lại để sau đó có thể kiểm"*, và điểm 4 viết lại theo lời ấy.

**Decision:**
1. **Một bảng; một ô *có đi làm* là MỘT dòng** — của một người, một ngày — mang **người được chấm,
   ngày của ô, người tick và lúc tick**. **Không có dòng là không có ô**: lát không cất ô *chưa tick*,
   không có cột có/không. Khoá duy nhất trên (người được chấm, ngày) **của các ô chưa huỷ** là vế *một
   người một ngày nhiều nhất một ô còn hiệu lực*. Tên bảng, cột, ràng buộc: file migration thắng (**ADR-053** luật 2); ý định ở
   `docs/product/2-db/13-luoc-do-cham-cong.md`.
2. **Người tick là cột *ai bấm* sẵn có của pha 2** — tên và mặc định như mọi bảng khác của `P2-08`
   (lấy từ người thao tác của giao dịch); **người được chấm mang tên riêng** có tiền tố nói vai của nó.
3. **Vế *người tick là chủ quán* KHÔNG do database xét** — đúng tầng 3 đã chốt ở
   `docs/product/1-system-design/03-bao-ve-invariant.md` §5, cùng hình vế *người duyệt là chủ quán* của
   `I-028`. Database giữ *có người tick, và người ấy là người của quán*; test in thẳng rằng một ô do
   người không phải chủ quán tick **được nhận**; tập đối chiếu của vế ấy là việc của `P2A-07`.
4. **Huỷ một ô là ba dấu ghi NGAY TRÊN dòng của ô: lúc huỷ, người huỷ, ghi chú.** Ô đã huỷ **ở lại** —
   đúng chữ *để sau đó có thể kiểm* — và không còn tính vào khoá duy nhất, nên tick lại đúng người,
   đúng ngày ấy được nhận. Lần huỷ phải có **người huỷ** (người của quán) và không đứng trước lúc tick;
   **ghi chú để trống được**, có thì không được trắng, và chỉ đứng trên một ô đã huỷ. Vai ghi của hệ
   thống **chèn** được một ô và **ghi được ba dấu huỷ**; **không** sửa được người hay ngày của ô và
   **không** xoá được ô (`QD-50`). Trigger vết vẫn gắn lên bảng như mọi bảng (`QD-52`).
5. **Ngày của ô là một ngày người khai, không phải ngày của đồng hồ**; lúc tick là mốc hệ thống ghi.
   Lát không buộc hai thứ trùng nhau và không cấm ô cho một ngày đã qua.
6. **Không cột nào khác.** Không giờ tới, giờ về, buổi, dấu đi muộn, ngưỡng, khoản trừ, đơn giá công —
   test so danh sách cột **từng chữ**, nên thêm một cột là phải đổi mệnh đề trước.

**Why:**
- *Điểm 1.* Lời chủ quán là *tick vào ô có đi làm*: thứ được ghi là việc **có đi làm**. Một cột
  có/không sinh ra trạng thái thứ ba không ai nói tới — *đã ghi là không đi làm* — và `I-027` nói thẳng
  một ngày không có ô không phải một ngày nghỉ đã ghi (`C30` còn hở vế nghỉ có báo trước).
- *Điểm 2.* Một tên cho một vai trò (`QD-03`): ở mọi bảng của `P2-08`, cột *ai bấm* là người thao tác.
  Đặt người được chấm vào cột ấy thì cùng một tên có hai nghĩa tuỳ bảng.
- *Điểm 3.* Pha 2 *thi hành* tầng pha 1 đã chốt, không nâng tầng hộ (**ADR-035**). Nâng lên database
  cần một trigger đọc cờ chủ quán — một hàm nhắc tới ô chấm công, đúng thứ phép đọc lược đồ của `I-027`
  dùng để chứng minh *không đường nào đi từ một ô tới thứ khác*.
- *Điểm 4.* Lời chủ quán đòi lần huỷ *kiểm lại được*, nên ô huỷ không được biến mất, và người huỷ
  cùng lúc huỷ phải đọc ra **không phụ thuộc** vết chung — vết ấy ở chế độ mềm (`work/findings.md`
  **F-046**): sửa không khai lý do thì không để lại gì. Cùng hình lần lùi mẻ của `P2-07` · `P2-08`
  (lúc lùi, ai lùi ngay trên dòng của mẻ). Đổi ngày hay người của một ô **là** huỷ ô này và tick ô
  khác; để ngỏ quyền sửa hai cột ấy là mở một đường gỡ thứ hai không có ghi chú. Ghi chú không bắt
  buộc vì lời chỉ nói *có phần note*: siết sau bằng một migration một dòng thì rẻ; nới sau một ràng
  buộc đã chặn người dùng thì không.
- *Điểm 5.* Cùng hình hai mốc của `YC-08` · `YC-28`. Một ràng buộc so ngày với đồng hồ không viết được
  thành ràng buộc kiểm, và lời chủ quán không nói chủ quán tick lúc nào trong ngày hay có tick bù không.
- *Điểm 6.* Rủi ro lớn nhất của kế hoạch lược đồ admin là *dựng rộng hơn lời* (kế hoạch §9).

**Rejected alternatives:**
- *Một dòng cho mỗi (người, ngày) với cột có/không.* Bác: lý do điểm 1; và nó đòi ai đó sinh sẵn dòng
  cho mọi người mọi ngày.
- *Xoá hẳn ô tick nhầm.* Bác: trái lời *để sau đó có thể kiểm* và trái `QD-50`.
- *Một bảng riêng cho các lần huỷ.* Bác: một ô huỷ nhiều nhất một lần; ba cột trên dòng của ô đủ, và
  cùng hình lần lùi mẻ đã có.
- *Ghi chú huỷ bắt buộc.* Bác lúc này: lý do điểm 4; chờ **U-071**.
- *Cấm tick lại sau khi huỷ.* Bác: huỷ nhầm một ô đúng thì không còn cách nào ghi lại ngày công ấy.
- *Trigger từ chối người tick không phải chủ quán.* Bác: lý do điểm 3.
- *Để nguyên quyền sửa như mọi bảng, dựa vào vết.* Bác: lý do điểm 4.
- *Ràng buộc cấm ngày của ô ở tương lai.* Bác: lý do điểm 5; không có lời nào cho nó.
- *Nối ô với khoảng trực quầy của `P2-08`.* Bác: `shop-facts.md` §8.8 nói thẳng hai việc khác nhau.

**Suy ra, không phải lời chủ quán** (`CLAUDE.md` §7.2): không có dòng nghĩa là không có ô; ghi chú
huỷ **để trống được** và người huỷ **không bị xét** có phải chủ quán không (cả hai chờ **U-071**); huỷ
rồi **tick lại được**; một ô đã huỷ không có đường *bỏ huỷ* riêng — vai ghi sửa được ba dấu huỷ, và
lần sửa ấy chỉ để lại vết ở chế độ mềm (**F-046**); ô cho ngày đã qua được nhận; chủ quán cũng là một
người được chấm được (lát không cấm, không đòi). Không câu nào chặn việc dựng.

**Applies to:** `db/migrations/20260930110000_cham_cong.up.sql` · `.down.sql` ·
`db/tests/i027_attendance_one_box_per_worker_day.sql` · `docs/product/2-db/13-luoc-do-cham-cong.md` ·
`docs/product/2-db/07-thu-tu-migration.md` §1 · `quality/invariants.md` `I-027` ·
`docs/product/1-system-design/04-yeu-cau-du-lieu.md` `YC-30` · ADR-035 · ADR-053 · ADR-065 · ADR-069 ·
`work/findings.md` F-046 · `docs/product/99-unknowns.md` U-071.

**Sửa đổi 2026-12-25** (Claude Code, `T-564`; không đổi quyết định): vế *"lời chủ quán không nói … có tick bù không"* ở điểm 5 nay
có lời — chủ repo chọn 2026-12-07 cho tick bù mọi ngày đã qua (`master_plan/shop-facts.md` §8.7). Lược đồ vốn đã nhận ô cho ngày đã qua.

### ADR-073 — Tạm ứng và thưởng: HAI bảng, mỗi khoản một dòng; người duyệt là một dấu riêng chỉ tạm ứng có; vai ghi chỉ sửa được số tiền · người nhận · ngày; không cột nào nối sang két

**Trạng thái:** **Đã chốt** 2026-09-30, **giao cho phiên** (Claude Code, bước `P2A-04`; thi công:
Codex) — không phải lời chủ repo hay chủ quán (`CLAUDE.md` §7.2); chủ repo đổi được. Lời giao ngày
2026-09-30 là *"hãy đọc kĩ và làm, yêu cầu để codex làm bạn kiểm tra"*: nó giao việc dựng lát, không
nêu hình dạng nào. Nó thi hành `quality/invariants.md` `I-028` đúng như đang viết và không lật quyết
định nào.

**Context:**
`C28` · `C29` (`master_plan/shop-facts.md` §8.7): *có thưởng lễ Tết*; *có tạm ứng, chủ quán duyệt*.
`I-028` và hai dòng yêu cầu `YC-31` · `YC-32` đã nói một khoản gồm gì: của ai, bao nhiêu, lúc nào, ai
ghi, và — riêng tạm ứng — ai duyệt; nên bẫy *lời không đủ để biết một khoản tạm ứng gồm gì* của entry
`P2A-04` không xảy ra, không câu `U-XXX` nào phải mở để dựng. Lát `P2A-04` phải chọn hình lược đồ thi
hành chúng. Năm chỗ không mệnh đề nào chọn hộ: hai loại khoản ở chung một bảng hay hai; *lúc nào* là
một ngày hay một mốc giờ; một khoản đã ghi thì vai ghi sửa được những gì; chế độ mềm của vết
(`work/findings.md` **F-046**) có bị siết riêng cho hai bảng tiền này không; và lát đứng thế nào với
két khi `U-067` đã có lời (*từ két bán hàng*) mà mệnh đề chưa viết lại (task `T-125` ở
`work/backlog.md`).

**Decision:**
1. **Hai bảng, mỗi khoản là MỘT dòng** — một bảng cho tạm ứng, một bảng cho thưởng lễ Tết. Mỗi dòng
   mang **người nhận, số tiền, ngày của khoản, người ghi và lúc ghi**; bảng tạm ứng mang thêm **người
   duyệt**, bắt buộc. Bảng thưởng **không có** cột người duyệt và **không có** cột loại thưởng. Tên
   bảng, cột, ràng buộc: file migration thắng (**ADR-053** luật 2); ý định ở
   `docs/product/2-db/14-luoc-do-khoan-cua-nguoi.md`.
2. **Người nhận mang cùng tên cột với người được chấm của lát chấm công** (**ADR-072** điểm 2) — cùng
   một vai: *người làm mà dòng này nói về*. **Người ghi là cột *ai bấm* sẵn có**, mặc định lấy từ
   người thao tác của giao dịch. **Người duyệt là cột thứ ba, phải khai, không có mặc định.**
3. **Vế *người duyệt là chủ quán* KHÔNG do database xét** — đúng tầng 3 đã chốt ở
   `docs/product/1-system-design/03-bao-ve-invariant.md` §5. Database giữ *có người duyệt, và người ấy
   là người của quán*; test in thẳng rằng một khoản do người không phải chủ quán duyệt **được nhận**;
   tập đối chiếu của vế ấy là việc của `P2A-07`.
4. ***Lúc nào* là một NGÀY người khai, đứng riêng với lúc ghi** do hệ thống cấp — cùng hình hai mốc
   của `YC-08` · `YC-28` và **ADR-072** điểm 5. Lát không buộc hai thứ trùng nhau, không cấm khoản cho
   một ngày đã qua.
5. **Số tiền là số nguyên đồng, lớn hơn 0** (`QD-20` · `QD-21`; vế *lớn hơn 0* là của `I-028`).
   **Không có khoá duy nhất nào**: một người nhận được hai khoản trong cùng một ngày.
6. **Vai ghi của hệ thống chèn được một khoản, sửa được đúng ba cột `I-028` nêu tên — số tiền, người
   nhận, ngày — và không xoá được** (`QD-50`). Người duyệt, người ghi và lúc ghi của một khoản đã có
   **không sửa được** bằng vai ấy.
7. **Vết sửa dùng nguyên cơ chế của `P2-08`, ở chế độ mềm như mọi bảng** (`QD-52`, **F-046**): lát
   không dựng một cơ chế nghiêm riêng cho hai bảng này. Test in thẳng *sửa không khai lý do: 0 vết*.
8. **Không cột, khoá ngoại, hàm hay trigger nào nối một khoản sang hoá đơn, tiền đã thu, ngày bán
   hay két.** Hai bảng chỉ trỏ về người. Nối két là việc của task `T-125`, làm bằng migration mới sau
   khi `I-021` · `I-028` viết lại. Test so danh sách cột **từng chữ**, và so số dòng của mọi bảng
   khác trước và sau khi ghi.

**Why:**
- *Điểm 1.* Hai loại khoản **khác hình**: tạm ứng có người duyệt, thưởng thì `I-028` nói thẳng *không
  nói ai duyệt*. Gộp một bảng thì cột người duyệt phải để trống được, và vế *tạm ứng không tồn tại
  được khi không có người duyệt* thành một ràng buộc kiểm đọc mã loại thay vì một dấu bắt buộc; cột
  ấy cũng là **chỗ cất sẵn** cho câu *ai duyệt thưởng* chưa ai trả lời. Một cột loại thưởng là chỗ
  cất sẵn cho *thưởng ngày đông khách*, đúng thứ `YC-32` cấm. Cái giá: phần lương sau này đọc hai
  bảng thay vì một — một phép hợp, rẻ hơn gỡ một chỗ cất sẵn.
- *Điểm 2.* Một tên cho một vai trò (`QD-03`). Người duyệt không lấy mặc định từ người thao tác vì
  người gõ khoản vào máy và người cho phép khoản ấy là hai việc; mặc định sẽ làm vế *có người duyệt*
  luôn đúng mà không ai khai gì.
- *Điểm 3.* Pha 2 *thi hành* tầng pha 1 đã chốt, không nâng tầng hộ (**ADR-035**); cùng lý do
  **ADR-072** điểm 3.
- *Điểm 4.* Lời chủ quán không nói giờ đưa tiền. Một ngày là thứ người nhớ được khi ghi lại sau, và
  là thứ phép trừ két của `T-125` cần để gắn khoản vào một ngày bán — nhưng lát **không** gọi nó là
  ngày bán, vì gọi thế là nối két trước khi mệnh đề cho phép.
- *Điểm 5.* Không lời nào giới hạn số lần ứng trong một ngày; một khoá duy nhất sẽ từ chối lần đưa
  tiền thật thứ hai và đẩy người ghi tới chỗ cộng tay hai khoản làm một.
- *Điểm 6.* `I-028` kể đúng ba thứ sửa được. Đổi người duyệt của một khoản đã ghi là viết lại *ai đã
  cho phép* — không lời nào nói việc ấy có; để ngỏ thì chế độ mềm cho nó đi qua không vết. Khoá lại
  rẻ: mở ra sau bằng một migration một dòng.
- *Điểm 7.* Chủ repo đã chọn chế độ mềm 2026-09-28 giữa ba đường, và **F-046** đã ghi đường gỡ là
  **một** migration cho mọi bảng. Siết riêng ở đây là lật lựa chọn ấy cho một góc, và sinh cơ chế vết
  thứ hai. Hệ quả nói thẳng: vế *không sửa đè* của `I-028` hôm nay **thấp hơn** tầng pha 1 đã chốt,
  cùng khoản nợ với F-046 — nặng hơn ở đây vì đây là tiền.
- *Điểm 8.* `I-028` viết: *cho tới khi `T-125` xong, không khoản nào ở đây được nối vào phép trừ
  két*. Một cột ngày bán hay mốc tính tiền dựng sẵn sẽ bị các phép cộng ngang lát đọc thấy trước khi
  có luật.

**Rejected alternatives:**
- *Một bảng với cột loại và cột người duyệt để trống được.* Bác: lý do điểm 1.
- *Bảng thưởng có cột tên dịp lễ.* Bác: không lời nào đòi; thêm được sau khi có lời.
- *Trigger từ chối người duyệt không phải chủ quán.* Bác: lý do điểm 3.
- *Trigger riêng từ chối lần sửa không khai lý do trên hai bảng này.* Bác: lý do điểm 7 — đáng làm,
  nhưng là việc của đường gỡ F-046, cho mọi bảng một lượt.
- *Không cấp quyền sửa cột nào của khoản đã ghi.* Bác: `I-028` nói thẳng sửa số tiền, người nhận hay ngày **là**
  một lần cập nhật có vết — đường sửa có trong mệnh đề.
- *Cột trạng thái đã trừ lương · đã trả lại.* Bác: khoản ấy trừ hay cộng vào lương thế nào chờ
  `C26` · `C33`; trả lại tạm ứng là một luật chưa ai nói (`I-028` mục Why).
- *Cột ngày bán hoặc khoá ngoại sang phiên két.* Bác: lý do điểm 8.

**Suy ra, không phải lời chủ quán** (`CLAUDE.md` §7.2): *lúc nào* là một ngày chứ không phải một giờ;
khoản cho ngày đã qua được nhận; một người nhận được nhiều khoản trong một ngày; người duyệt, người
ghi, lúc ghi không sửa được bằng vai ghi; chủ quán cũng là một người nhận được (lát không cấm, không
đòi); thưởng không mang tên dịp lễ. Không câu nào chặn việc dựng.

**Applies to:** `db/migrations/20260930120000_khoan_cua_nguoi.up.sql` · `.down.sql` ·
`db/tests/i028_advance_and_bonus_name_a_worker.sql` ·
`docs/product/2-db/14-luoc-do-khoan-cua-nguoi.md` · `docs/product/2-db/07-thu-tu-migration.md` §1 ·
`quality/invariants.md` `I-028` · `docs/product/1-system-design/04-yeu-cau-du-lieu.md` `YC-31` ·
`YC-32` · ADR-035 · ADR-053 · ADR-065 · ADR-069 · ADR-072 · `work/findings.md` F-046 · task `T-125`.

### ADR-074 — Tiền RA khỏi két trong ngày là MỘT hạng tử của `I-021`; nguồn tiền nằm trên LOẠI chi; không cột *ngày bán của két* trước khi `U-072` có lời

**Trạng thái:** **Đã chốt** 2026-10-01, **giao cho phiên** (Claude Code, task `T-125`) — không phải
lời chủ repo hay chủ quán (`CLAUDE.md` §7.2); chủ repo đổi được. Lời giao 2026-10-01 là *"P2A-05 …
hãy đọc kĩ và làm"*; phiên chỉ ra `P2A-05` bị chặn bởi `T-125`, chủ repo chọn *làm `T-125` trước*.
Task mức **L3**: đây là bản thiết kế, **chưa có dòng code nào**; chủ repo duyệt nó trước khi
`P2A-05` dựng lược đồ. **Chủ repo duyệt 2026-10-14** (T-188, nguyên văn *"P2A-05: duyệt"*) — `P2A-05`
hết bị chặn. Điểm 4 đã có lời từ `U-072` (ngày người ghi khai, **ADR-079** *Sửa đổi* 2026-10-09). Loại
*marketing* thêm 2026-10-14 mang nguồn **tiền riêng** (`U-093`) nên không vào hạng tử *chi từ két*.

**Context:**
Chủ quán chốt 2026-09-30 (đóng `U-066` · `U-067`, `master_plan/shop-facts.md` §8.7 · §8.10): điện,
nước, wifi, xăng xe, tạm ứng và thưởng lấy **từ két bán hàng**. Lời ấy không nói tiền rời két lúc
nào; nếu lấy từ tiền cuối buổi đã mang về (`E49`) thì két đếm cuối ngày không đổi và `I-021` không
thiếu gì. Phiên hỏi; chủ repo trả lời 2026-10-01: **trong ngày, trước lúc đếm két** (§8.10, dòng
`E46`). Vậy điều kiện biên thứ hai của `I-021` — *chỉ hai đường làm két vơi trong buổi* — sai, và
chính nó đòi mệnh đề **viết lại, không viết thêm**. Câu thứ hai phiên hỏi — khoản ấy trừ vào két
của **ngày bán nào** khi lấy một hôm mà ghi hôm khác — chủ repo trả lời *chưa biết, phải hỏi*: mở
**U-072**. Hai điều kiện ngoài: số tiền mặt đếm cuối ngày **chưa có chỗ cất** (`work/findings.md`
**F-048**), nên phép trừ két chưa có câu đối chiếu nào chạy được; và lát tạm ứng/thưởng đã dựng
(**ADR-073**) với ngày khai và lúc ghi, không cột nào nối két.

**Decision:**
1. **Một hạng tử mới, đứng cuối công thức `I-021`: *chi từ két*** — trừ tiền lấy khỏi két trong
   ngày để trả một khoản chi, một khoản tạm ứng hay một khoản thưởng. Điều kiện biên thứ hai viết lại
   thành **ba** đường. Lời `A4` (*không nộp bớt giữa buổi*) đứng nguyên.
2. **Mọi khoản tạm ứng và thưởng vào hạng tử; không dấu nguồn tiền trên hai bảng ấy.** Lời đóng
   `U-067` không có ngoại lệ.
3. **Nguồn tiền nằm trên LOẠI chi, bắt buộc; khoản chi vào hạng tử khi loại của nó mang nguồn két.**
   Bốn loại của `E44` mang nguồn két. Một loại không khai nguồn thì không tồn tại được.
4. **Mỗi khoản rời két trừ vào ĐÚNG MỘT ngày bán; luật chọn ngày chờ `U-072`.** Lược đồ giữ **cả**
   ngày khai lẫn lúc ghi (đã có ở `P2A-04`; `P2A-05` dựng cùng hình) và **không** dựng cột *ngày bán
   của két*. Lời tới thì phép đọc chọn một trong hai mốc, không đổi lược đồ.
5. **Hạng tử là phép cộng đọc thẳng các khoản, không con số tổng nào được cất** — cùng hình mọi
   hạng tử khác của `I-021` và luật 2 của `docs/product/1-system-design/architecture.md` §6.4.
6. **Không migration nào trong task này**, và lời *nối két bằng migration mới* của **ADR-073** điểm 8
   không còn cần: hai bảng đã mang đủ thứ hạng tử đọc. Điểm 8 ấy giữ nguyên ý *không cột nào nối két
   trước luật*; ADR này là luật, và nó không đòi cột.
7. **Câu đối chiếu của hạng tử chưa viết.** Phép trừ két không có câu chạy được tới khi `F-048` có
   chỗ cất; tập *trừ vào đúng một ngày bán* chờ `U-072`. `P2A-07` ghi chúng là *vắng, chờ câu nào*.

**Why:**
- *Điểm 1.* Không có hạng tử thì mọi ngày có trả tiền điện hay đưa tạm ứng đều đỏ đúng bằng số ấy —
  đỏ vì một lý do ai cũng biết, đúng thứ `I-021` mục *Why* nói sẽ dạy người dùng bỏ qua ngưỡng 0đ.
  Một hạng tử chung cho ba loại thay vì ba hạng tử: cả ba cùng chiều, cùng phương thức (tiền mặt),
  không loại nào bù chéo với doanh thu; tách ra không cho thêm lý do lệch nào đọc được mà danh sách
  từng khoản chưa cho.
- *Điểm 3.* `E46` cho nguồn **theo loại** (*điện, nước, wifi, xăng xe trả từ két*) và nói thẳng loại
  khác *chưa nói nguồn*. Đặt nguồn trên từng khoản thì mỗi lần ghi phải chọn lại một câu chủ quán đã
  trả lời một lần, và một lần chọn nhầm làm két lệch mà không loại nào sai. Đặt trên loại thì câu
  *nguồn của loại mới* buộc phải hỏi đúng lúc thêm loại — chỗ duy nhất nó còn mở.
- *Điểm 4.* Hai lời đều hợp lý — ngày tiền rời két, hay ngày người ghi khai — và chọn sai thì két
  lệch ở **hai** ngày ngược chiều. Giữ cả hai mốc rẻ hơn mọi cột đoán trước; cùng lý do **ADR-073**
  điểm 4 và 8.
- *Điểm 6.* Một migration không có luật để thi hành là chỗ cất sẵn (`ADR-035`).

**Rejected alternatives:**
- *Giữ `I-021` nguyên, coi khoản chi là chuyện của tiền mang về.* Bác: trái lời 2026-10-01.
- *Ba hạng tử riêng cho khoản chi, tạm ứng, thưởng.* Bác: lý do điểm 1.
- *Dấu nguồn tiền trên từng khoản chi.* Bác: lý do điểm 3; mở lại được nếu chủ quán nói một loại có
  lúc trả từ két, có lúc không.
- *Cột ngày bán của két, lấy mặc định từ lúc ghi.* Bác: chọn hộ `U-072`.
- *Câu đối chiếu rỗng giữ chỗ.* Bác: **F-017**, và bẫy `P2A-07` *lát còn bị chặn thì ghi vắng*.

**Suy ra, không phải lời chủ quán** (`CLAUDE.md` §7.2): một hạng tử chung thay vì ba; nguồn trên
loại; *loại không khai nguồn thì không tồn tại*; chi lặt vặt bằng tiền riêng là tiền hàng nên không
vào hạng tử (đọc từ `E45` · `E46` · *Giới hạn lời đáp* §8.10). Lời *trong ngày, trước lúc đếm két*
là **chủ repo** trả lời trong phiên bằng cách chọn phương án; phiên chưa được nói đó là lời chủ quán
chuyển lại — ghi đúng như thế ở §8.10.

**Applies to:** `quality/invariants.md` `I-021` · `I-028` · `I-029` ·
`docs/product/1-system-design/03-bao-ve-invariant.md` §1 · §5 ·
`docs/product/1-system-design/04-yeu-cau-du-lieu.md` `YC-31` · `YC-32` · `YC-33` · §9.1 ·
`docs/product/1-system-design/architecture.md` §6.4 · `docs/product/0-ba/admin/01-ranh-gioi.md` ·
`master_plan/shop-facts.md` §8.7 · §8.10 · `docs/product/99-unknowns.md` U-072 · ADR-035 · ADR-046 ·
ADR-059 · ADR-073 · `work/findings.md` F-017 · F-048 · task `P2A-05` · `P2A-07`.

### ADR-075 — Khách trả nợ dần: mỗi lần trả một dòng mang số còn thiếu, các lần trả nối thành chuỗi bằng khoá ngoại

**Trạng thái:** **Đã chốt** 2026-10-01, **giao cho phiên** (Claude Code, task `T-126`) — không phải
lời chủ repo hay chủ quán (`CLAUDE.md` §7.2); chủ repo đổi được. Lời giao 2026-10-01 là *"giao những
việc còn lại cho codex và bạn kiểm tra"*. Hình dạng thử trên `postgres:17` dùng một lần trong phiên
trước khi viết: năm ca sai bị từ chối, lần trả đủ một lần như cũ vẫn ghi được.

**Context:**
Chủ quán chốt 2026-09-30 (đóng `U-063`, `master_plan/shop-facts.md` §6.14): *"có. pos sẽ ghi lại tổng
số nợ và ngày giờ trả nợ với số tiền còn thiếu."* Lược đồ của `P2-06` chỉ nhận **một** lần thu, bằng
**đủ** số nợ: `debt_collection_one_per_debt_key UNIQUE (bill_id)` và điều kiện
`cash_vnd + transfer_vnd = debt_vnd`. Ba luật quanh nợ đứng nguyên cho từng lần trả: doanh thu tính
ngày ghi nợ, lần trả chỉ là tiền về, két ngày trả thừa đúng số nợ cũ thu được (§6.14, `I-014`).

**Decision:**
1. **Mỗi lần trả là một dòng `debt_collection`**, mang như hôm nay: hoá đơn, bản soi số nợ, tiền mặt,
   chuyển khoản, lúc trả (`booked_at` — *ngày giờ trả* của lời chủ quán), ngày bán của lần trả,
   người bấm. Số trả của một lần **lớn hơn 0**.
2. **Hai cột mới: *còn thiếu trước lần này* và *còn thiếu sau lần này*.** Cột sau là con số chủ quán
   gọi *số tiền còn thiếu*; một điều kiện kiểm buộc *sau = trước − tiền mặt − chuyển khoản* và
   *sau ≥ 0*. Cột trước **để trống ở lần trả đầu**, và khi trống thì *trước* đọc là số nợ của hoá
   đơn. Cột sau mặc định **0** (*trả đủ*): lần trả thiếu mà quên khai thì điều kiện kiểm từ chối, nên
   mặc định không ghi sai được.
3. **Chuỗi do database giữ, không do mã ứng dụng:** lần trả đầu duy nhất cho mỗi hoá đơn (chỉ mục
   duy nhất có điều kiện *cột trước trống*); lần sau có *(hoá đơn, còn thiếu trước)* là khoá ngoại tới
   *(hoá đơn, còn thiếu sau)* của một lần trả có thật; *(hoá đơn, còn thiếu trước)* duy nhất nên hai lần
   trả không nối vào cùng một chỗ. Còn thiếu giảm nghiêm ngặt, nên chuỗi không vòng và tổng đã trả
   không bao giờ vượt số nợ.
4. **Không cột trạng thái.** *Đã trả xong* = hoá đơn có một lần trả còn thiếu 0; *còn nợ bao nhiêu* =
   còn thiếu nhỏ nhất của chuỗi, hoặc số nợ khi chưa lần trả nào — cùng luật *trạng thái đọc từ việc
   có dòng* của `04-luoc-do-duong-tien.md` §2.
5. **Đối soát:** hạng tử *nợ cũ thu* của công thức `I-021` · `I-005/3` đọc mỗi lần trả **mức nợ giảm**
   (*còn thiếu trước − còn thiếu sau*) ở vế công thức, và tiền mặt + chuyển khoản ở vế tiền thực nhận
   — hai nhóm cột khác nhau như hôm nay đọc `debt_vnd`, nên lỗi cài gỡ điều kiện kiểm vẫn làm câu kêu.
6. **Migration mới, không sửa file cũ** (`QC`, **ADR-065**); dòng đã có là lần trả đủ một lần ⇒ trước
   trống, sau 0. Bước lùi có khoá chặn: hoá đơn nào có hơn một lần trả hay một lần trả còn thiếu khác 0
   thì từ chối lùi.

**Why:**
- *Điểm 2.* Chủ quán nói POS **ghi** số còn thiếu; cất nó rồi buộc bằng điều kiện kiểm là đúng lời mà
  không mở chỗ cho hai đáp số (`QD-22`). Một cột tự tính (generated) cũng giữ được phép trừ, nhưng
  nó chạy theo mọi lần sửa tiền, nên lỗi cài `i005_3` (gỡ điều kiện, sửa chuyển khoản) không còn làm
  `I-005/3` kêu — mất một bằng chứng bộ đối chiếu biết kêu.
- *Điểm 3.* Một trigger cộng tổng đã trả phải khoá dòng hoá đơn để hai lần trả cùng lúc không cùng
  lọt; khoá ngoại và khoá duy nhất làm việc ấy ở tầng 1 mà không cần mã nào nhớ khoá.
- *Mặc định 0 ở điểm 2.* Giữ nguyên mọi lần ghi *trả đủ một lần* đang có ở test, ngày mẫu và scenario
  — ít đường ghi phải đổi nhất, và không đường nào ghi sai được.

**Rejected alternatives:**
- *Giữ một dòng mỗi khoản nợ, cộng dồn số đã trả vào nó.* Bác: sửa đè mất *ngày giờ từng lần trả*
  chủ quán đòi.
- *Không cất số còn thiếu, đọc bằng phép trừ.* Bác: không chặn được trả vượt ở tầng 1 nếu không có
  trigger, và trái chữ *ghi lại* của lời chủ quán.
- *Trigger kiểm tổng.* Bác: lý do điểm 3.
- *Cột trạng thái chưa trả · trả một phần · trả xong.* Bác: đường ghi thứ hai cho một sự thật đọc
  được từ chuỗi.

**Suy ra, không phải lời chủ quán** (`CLAUDE.md` §7.2): mỗi lần trả một dòng; tách *trước · sau*;
chuỗi bằng khoá ngoại; mặc định 0; *đã trả xong* đọc từ chuỗi. Lời chủ quán chỉ có: trả dần được,
POS ghi tổng nợ, ngày giờ trả và số còn thiếu.

**Applies to:** `docs/product/1-system-design/04-yeu-cau-du-lieu.md` `YC-02` ·
`docs/product/2-db/04-luoc-do-duong-tien.md` §2 · §5 · `db/reconcile/i005.sql` ·
`db/tests/yc02_debt_paid_in_parts.sql` · `master_plan/shop-facts.md` §6.14 · U-063 · ADR-059 ·
ADR-065 · task `T-126`.

---

### ADR-076 — Pha 3 có kế hoạch riêng ở `master_plan/`, mã bước `P3-XX`, sổ `work/backlog_done/backlog_BE.md`, và không bước nào mở trước chữ ký chuyển pha của chủ repo

**Trạng thái:** **Đã chốt** 2026-10-01, **giao cho phiên** (Claude Code, task `T-120`; Codex thi công
hai file kế hoạch, Claude duyệt). Chủ repo yêu cầu 2026-09-29: *"phase db đã xong hãy kiểm tra lại và
làm viết prompt để thực hiện pha tiếp theo. pha tiếp theo cần master plan, backlog, hay làm tất cả các
bước cần thiết để thực hiện"*; ngày 2026-10-01 giao làm tiếp bản dở. Câu ấy là lời **giao việc**, không
phải lời xác nhận cách chia bước dưới đây (`CLAUDE.md` §7.2). Bản nháp 2026-09-29 tự đặt số
`ADR-065` — số ấy đã thuộc quyết định đường lùi migration của `P2-09`, nên quyết định này mang số 076.
Quyết định **chép hình dạng** của **ADR-049** (kế hoạch pha 2) và **ADR-051** (một entry là hồ sơ thực
thi, trạng thái một nơi), và không sửa câu nào của **ADR-035** (ranh giới sở hữu theo pha).

**Decision:**

1. **Kế hoạch pha 3 ở `master_plan/BE_master_plan_banh_cuon_ba_thanh.md`**, không sở hữu sự thật nào:
   thứ tự · mức · đầu ra kiểm chứng được là của nó; trạng thái là của `work/backlog.md`; hợp đồng API là
   của pha 3 khi pha 3 viết ra. Kế hoạch **không nêu tên endpoint nào** — hàng *Hợp đồng API* của
   `CLAUDE.md` §2 còn *chưa có owner*.
2. **Mã bước `P3-01`…`P3-14`**, cùng hình `P1-XX` · `P2-XX`. Mô tả dài ở **`work/backlog_done/backlog_BE.md`**, khuôn
   entry của **ADR-051**; khối *Nhận việc* để trống tới khi mọi bước phụ thuộc `Done`.
3. **Chẻ theo nhóm mệnh đề** (giá · tại bàn · mang đi · tiền · sản xuất · vết), không theo nhóm endpoint:
   mỗi lát mang danh sách vế tầng 2 · tầng 3 của `03-bao-ve-invariant.md` và chấm bằng **test từ chối
   qua cửa**. Đây là chỗ phiên **suy ra**, kế hoạch §8 ghi nó chờ chủ repo xác nhận.
4. **Đầu ra:** tài liệu vào `docs/product/3-be/`, ra đời ở `P3-04` cùng hàng §2 *Hợp đồng API*; code
   vào `be/` (`QC-08` · `QC-09`), ra đời ở `P3-03`.
5. **Mảng admin không nằm trong pha 3** — nguồn **ADR-068** (*"pha 3 · pha 4 của admin không mở"*).
6. **`P3-01` chỉ nhận được sau khi chủ repo ký chuyển pha.** Đo 2026-10-01: pha 2 xong cả mười bốn bước
   (2026-09-30), cổng tick 12/12 ở `docs/product/2-db/11-cong-chat-luong-pha-2.md` §7 — đủ ô **không**
   phải chữ ký. Không dòng `P3-XX` nào vào *Ready* trước chữ ký ấy (**F-012**); phiên không tự ký.

**Why:**

- **Hình dạng đã chạy hai pha.** Kế hoạch sáu cột, cổng mỗi ô một cách chứng minh, và một entry là hồ sơ
  duy nhất — không bước pha 2 nào cần file prompt riêng, trạng thái đứng một nơi (T-119).
- **Pha 3 là pha dễ bịa luật nhất.** Mỗi nhánh điều kiện trong code là một luật; buộc mỗi lát chấm ngược
  vế tầng 3 của mình và bắt cửa **từ chối kèm mã** khi luật chưa có là cách rẻ nhất để câu chưa hỏi
  không thành code.

**Rejected alternatives:**

- *Thi công danh sách đường gọi ở `master_plan/prompt-fullstack.md` §3.6 như hợp đồng đã chốt.* Bác: nó
  viết trước lược đồ pha 2 và thiếu dấu lần gửi, quyền theo chỗ đứng, nợ trả dần, hoàn tiền, vết.
- *Viết sẵn bảng tầng 2 · tầng 3 dịch sang code trong kế hoạch.* Bác: đó là đầu ra của `P3-01`; bản nháp
  ở kế hoạch sẽ được đọc như bản chốt (cùng lý lẽ *Rejected alternatives* thứ ba của **ADR-050**).
- *Giữ finding "pha 2 vừa cấm vừa đòi file lùi" của bản nháp.* Bác: mâu thuẫn ấy đã được giải ở `P2-09`
  bằng **ADR-065** trước khi bản nháp được gộp; ghi lại thành finding mở là ghi một chuyện đã xong.

**Còn để lại:** **hợp đồng thắng hay code thắng** khi lệch là ADR của `P3-04`, không suy ra từ **ADR-053**.

**Sửa đổi 2026-10-05 (chủ repo, T-136):** *"đồng ý chuyển sang pha 3. xác nhận cách chia mười bốn bước pha 3"*. Điểm 3 (cách chẻ mười bốn bước) thôi là chỗ phiên suy
ra — nay là lời chủ repo. Điểm 6 thoả: chữ ký chuyển pha có, `P3-01` vào *Ready* cùng lượt. Lời
không chốt nội dung từng bước.

**Applies to:** `master_plan/BE_master_plan_banh_cuon_ba_thanh.md` · `work/backlog_done/backlog_BE.md` · `CLAUDE.md` §2
(hàng sổ pha 3; hàng *Hợp đồng API* trỏ sang kế hoạch) · `docs/product/00-index.md` (hàng *Pha 3*) · kế
hoạch pha 2 (đoạn cuối) · `work/backlog.md` · task `T-120`.

---

### ADR-077 — Bánh làm sai: mỗi ghi chú một dòng gắn vào đúng một thứ đã làm của đơn đã huỷ; ghi nhầm thì huỷ tại chỗ, dòng ở lại

**Trạng thái:** **Đã chốt** 2026-10-01, **giao cho phiên** (Claude Code thiết kế và viết test trước, task
`T-127`; Codex thi công migration, bộ đối chiếu và tài liệu lát tới khi hết hạn mức sử dụng; Claude sửa
nốt và chạy database). Hai vế nghiệp vụ là **lời chủ repo** trong phiên cùng ngày, Claude hỏi lại vì lời
chủ quán ngắn hơn quyết định cần có (`CLAUDE.md` §7.2): *ghi chú gồm gì* ⇒ *"dấu + chữ tuỳ chọn"*; *ghi
nhầm, hay sau đó có bàn gọi đúng thứ ấy* ⇒ *"gỡ được, có vết"*. Ghi ở `master_plan/shop-facts.md` §5.4.

**Context:**
Chủ quán chốt 2026-09-30 (đóng `U-064`, `shop-facts.md` §5.4): đơn huỷ sau khi bếp đã làm xong, không bàn
nào chờ đúng thứ ấy ⇒ *"pos note thông tin bánh làm sai"*. Lược đồ của `P2-07` để thứ ấy ở *đã làm* với
đơn đã huỷ, và tập `I-004/6` của bộ đối chiếu không phân biệt được nó với một lần quầy **quên chuyển**.

**Decision:**
1. **Một bảng `wrong_make_note`; một ghi chú là MỘT dòng** gắn vào **một đơn vị việc trạm** (`station_job`)
   — đơn vị đếm của phần đã làm, cùng đơn vị mà lần chuyển của `U-033` dùng. Dòng mang đơn của đơn vị ấy,
   **người ghi** (cột *ai bấm* của `P2-08`, mặc định người thao tác), **lúc ghi**, và **chữ tuỳ chọn**:
   trống được, có thì không trắng. Tên cột, ràng buộc: file migration thắng (**ADR-053** luật 2).
2. **Ghi chú chỉ đứng trên thứ đã làm của đơn đã Huỷ** — tầng 1, bằng khoá ngoại: (đơn vị, đơn) khớp
   nhau; đơn trỏ tới cột tự tính *mã nếu đã huỷ* của `sales_order` (cùng hình *mã nếu đã duyệt* của `P2-07`);
   ghi chú **còn hiệu lực** trỏ tới *mã nếu đã làm hoặc đã ra bàn* của đơn vị. Hệ quả: đơn đã có ghi chú
   không rời trạng thái Huỷ (Huỷ là trạng thái kết thúc, `05-vong-doi.md`), và đơn vị đang mang ghi chú
   **không** về *chưa làm* — không chuyển, không lùi mẻ — cho tới khi ghi chú bị huỷ.
3. **Một đơn vị nhiều nhất một ghi chú còn hiệu lực** — khoá duy nhất trên cột tự tính *đơn vị nếu chưa huỷ*.
4. **Ghi nhầm thì huỷ tại chỗ**: hai dấu trên chính dòng ghi chú — lúc huỷ, người huỷ (có khi và chỉ khi
   cùng nhau, lúc huỷ không đứng trước lúc ghi). Dòng **ở lại** làm vết (`QD-50`); vai ghi chỉ sửa được
   hai cột ấy, không sửa chữ, không xoá; trigger vết như mọi bảng (`QD-52`). Cùng hình huỷ ô chấm công
   (**ADR-072** điểm 4), trừ ghi chú khi huỷ — lời *"có vết"* không đòi.
5. **`I-004/6` loại đơn vị có ghi chú còn hiệu lực**; ghi chú đã huỷ thì đơn vị về lại tập. Thứ chưa chuyển,
   chưa ghi chú vẫn kêu.
6. **Không bàn nào chờ đúng thứ ấy là quyết định của người đứng quầy** (tầng 4, cùng hình chọn bàn nhận của
   `I-004`): database không so khoá gom với các bàn đang chờ. **Ai được huỷ ghi chú** là quyền theo vai — pha 3.
7. **Không cột nào về số phận của cái bánh** (bỏ hay giữ cho khách sau): lời không nói.

**Why:**
- *Điểm 1 · 2.* Ghi chú là câu trả lời cho đúng câu mà `I-004/6` hỏi — *thứ đã làm này của đơn huỷ đi đâu* —
  nên nó phải gắn vào cùng đơn vị tập ấy liệt kê, và chỉ đứng được ở chỗ câu hỏi có nghĩa.
- *Điểm 2 · 4.* *"Gỡ được"* mà để ghi chú còn hiệu lực trên một thứ đã chuyển đi là hai câu trả lời cùng
  lúc; buộc huỷ trước rồi mới chuyển giữ một câu trả lời mỗi lúc, và lần huỷ có tên người.
- *Cột tự tính trên `sales_order` thay vì một cột hằng trên ghi chú.* Bản đầu (cột `order_status` hằng
  `'cancelled'` + khoá ngoại hai cột) bị `QD-60` bắt: cột văn bản không phải mã, không phải `status`.
  Cột tự tính dùng lại đúng thành ngữ đã có và không thêm chữ nào để giữ đồng bộ.

**Rejected alternatives:**
- *Một trạng thái mới `wrong_make` trên `station_job`.* Bác: đổi tập trạng thái của vòng đời việc trạm
  (`QD-40`, `I-016`) cho một ghi chú; và mất người ghi, lúc ghi, vết huỷ.
- *Ghi chú là chữ tự do trên đơn.* Bác: một đơn huỷ có nhiều thứ đã làm, mỗi thứ một số phận (chuyển hay
  làm sai); ghi trên đơn thì `I-004/6` không biết thứ nào đã đối soát.

**Applies to:** `db/migrations/20261001130000_banh_lam_sai.up.sql` · `.down.sql` · `db/reconcile/i004.sql`
(`I-004/6`) · `db/reconcile/proof/baseline.sql` · `db/tests/yc07_wrong_make_note.sql` ·
`docs/product/2-db/05-luoc-do-san-xuat.md` · `07-thu-tu-migration.md` (bước 13) · `09-doi-chieu-bat-bien.md` ·
`docs/product/1-system-design/04-yeu-cau-du-lieu.md` `YC-07` · `master_plan/shop-facts.md` §5.4 · U-064 · task `T-127`.

### ADR-078 — Hai khoảng ngừng nhận đơn — tạm dừng và quán đang mù — mỗi khoảng một bảng, chỉ khép được, không dời, không xoá

**Trạng thái:** **Đã chốt** 2026-10-01. **Hướng** là lời chủ repo trong phiên cùng ngày: chọn lựa chọn (a) của
`work/findings.md` **F-050** — *thêm cặp dòng yêu cầu ở pha 1 (`architecture.md` §8 và
`04-yeu-cau-du-lieu.md` §1) rồi một migration pha 2 dựng chỗ cất hai khoảng, kèm câu đối chiếu cho ba tập
`I-008`*. **Hình bảng** giao cho phiên (Claude Code, task `T-132`), test viết trước migration.

**Context:**
Bước P1-08 viết luật *mỗi lần quán đang mù phải đọc lại được sau nhiều ngày* (`05-realtime-va-du-phong.md`
§3 luật 4) và giao dòng yêu cầu cho *"P1-07 hoặc pha 2"*; không bước nào viết nó, nên pha 2 không chấm nó
và hai tập đối chiếu của `I-008` (*đơn tạo trong lúc tạm dừng* · *đơn ba kênh khách tự bấm tạo trong lúc
quán mù*) không có gì để đọc. Khoảng *tạm dừng nhận đơn* (`shop-facts.md` §6.8) thiếu đúng cùng một thứ.

**Decision:**
1. **Một dòng yêu cầu `YC-34`** phủ cả hai khoảng, cặp một-đối-một với một dòng mới của `architecture.md` §8.
2. **Hai bảng, không một.** `order_intake_pause`: lúc bật, **người bật bắt buộc** (mặc định người thao tác
   của giao dịch), lúc tắt, người tắt. `shop_blind_spell`: lúc bắt đầu **không có mặc định** — nó là lúc
   quán hết nhìn thấy (`U-061`), có thể sớm hơn lúc ghi; người khai **trống được** (trống = máy phát hiện,
   có tên = người bấm tắt trước khi máy thấy); lúc mở lại, người bấm mở lại.
3. **Kết thúc khi và chỉ khi có người kết thúc**, trên cả hai bảng — với khoảng mù đó là *mở lại là một
   nút, không tự mở khi tín hiệu về* (`U-043`, **ADR-047**) giữ ở tầng 1. Kết thúc đứng **sau** bắt đầu.
4. **Một thời điểm, một câu trả lời cho mỗi loại**: ràng buộc loại trừ trên `[bắt đầu, kết thúc)`, cùng hình
   trực quầy. Hai **loại** chồng nhau được — hai điều kiện độc lập của `I-008`.
5. **Chỉ khép được**: vai ghi sửa được hai cột kết thúc, không dời lúc bắt đầu, không đổi người bật, không
   xoá (`QD-50`); trigger vết như mọi bảng (`QD-52`). Đường lùi có khoá chặn.
6. **Câu `I-008/2` · `I-008/3`** đọc hai bảng; tập 3 chỉ ba kênh khách tự bấm. **Tập 5 vẫn chưa thành câu**:
   nó cần *lý do huỷ đọc được bằng máy*, thứ không thuộc F-050 — viết một câu đoán sẽ kêu oan mọi lần khách
   tự huỷ trong khoảng. Tập 4 cần lần từ chối để lại bản ghi — vẫn pha 3.
7. **Cửa tạo lượt gọi đọc hai bảng tại mốc tạo** là tầng 3 của `I-008`, pha 3 (`P3-12`); cách máy phát hiện
   quán mù và quyền ai được bật, tắt, mở lại cũng thế.

**Why:**
- *Hai bảng.* Hai khoảng khác nhau ở **tập kênh bị chặn** (năm và ba), ở **ai bắt đầu** (luôn là người, và
  có khi không ai) và ở **mốc bắt đầu** (lúc bấm, và lúc hết nhìn thấy). Một bảng có cột loại sẽ cần ràng
  buộc theo loại cho từng vế và một ràng buộc loại trừ có điều kiện theo loại; hai bảng nói thẳng mỗi luật
  ở một chỗ, và câu đối chiếu mỗi tập đọc đúng một bảng.
- *Người kết thúc bắt buộc.* Đó là cách duy nhất để vế *không tự mở lại* có một lời từ chối của database
  thay vì một lời hứa của code pha 3.

**Rejected alternatives:**
- *Một bảng `order_intake_stop` có cột loại.* Bác: lý do ở *Why*.
- *Cờ "đang tạm dừng" trên một bảng cấu hình.* Bác: ghi đè — mất đúng thứ `YC-34` đòi (*đọc lại sau nhiều
  ngày*), cùng lý do trực quầy là khoảng chứ không phải một ô.
- *Ghi cả lần POS bấm tắt khi máy đã thấy trước.* Bác: không đổi khoảng nào, `YC-34` không đòi.

**Applies to:** `db/migrations/20261001140000_khoang_chan_tao_don.up.sql` · `.down.sql` ·
`db/tests/yc34_order_intake_stops.sql` · `db/reconcile/i008.sql` · `db/reconcile/proof/baseline.sql` ·
`db/reconcile/proof/i008_2.sql` · `db/reconcile/proof/i008_3.sql` · `db/scenario/yc.sql` · `docs/product/2-db/02-luoc-do-ban-hang.md` §7 ·
`07-thu-tu-migration.md` (bước 14) · `09-doi-chieu-bat-bien.md` · `docs/product/1-system-design/architecture.md`
§8 · `04-yeu-cau-du-lieu.md` `YC-34` · `05-realtime-va-du-phong.md` §4 · §5 · F-050 · task `T-132`.

### ADR-079 — Số tiền mặt đếm cuối ngày cùng hình tiền đầu két; dấu *ngày đã đối soát xong* đứng trên số đếm và tiền đầu két, không đòi phép trừ ra 0

**Trạng thái:** **Đã chốt** 2026-10-05. **Hướng** là lời chủ repo trong phiên 2026-10-01: chọn lựa chọn (a)
của `work/findings.md` **F-048** — *một bước pha 2 mới dựng chỗ cất số đếm két và dấu đối soát xong bằng
một migration mới, rồi `P2-11` thêm ba câu còn thiếu*. **Hình bảng và cách đọc ba câu** giao cho phiên
(Claude Code, task `T-133`), test viết trước migration. Mã task là `T-133`, không `P2-15`: kế hoạch pha 2 đã
ký cổng 12/12 và **ADR-068** đã bác nối bước vào nó; cùng tiền lệ `T-126` · `T-127` · `T-132`.

**Context:**
Đối soát ngưỡng 0đ (`shop-facts.md` §6.10) cần **số tiền mặt đếm được** ở két cuối ngày — vế trái của
`I-021` — và **dấu một ngày đã đối soát xong** (**ADR-037**: ngày còn lượt giấy chưa nhập là ngày *chưa*
xong). Lược đồ pha 2 không cất cả hai; `P2-13` chấm `YC-03` · `YC-08` ra *chưa trả lời được* và ghi
**F-048**. Ba tập đối chiếu chờ chúng: `I-012` tập 2 · `I-014` tập 5 · `I-021` tập 1. Lời chủ quán đã có
cho cách đếm: *"tổng của từng mệnh giá và tổng của tất cả các mệnh giá"* (đóng `U-038`, §8.5 — bảng mệnh
giá là cách đếm và kiểm cuối ngày, phép trừ dùng tổng).

**Decision:**
1. **Số đếm cùng hình tiền đầu két**: `cash_count` mỗi ngày bán một dòng (người đếm, lúc ghi),
   `cash_count_line` mỗi dòng một mệnh giá, số tiền là bội của mệnh giá; con số của ngày là **tổng các
   dòng**, không ô tổng thứ hai (**ADR-050** tầng 3). Đếm lại một xấp là một lần sửa có vết (`I-018`).
2. **Dấu đối soát xong** `reconciled_day`: mỗi ngày nhiều nhất một dấu, người bấm và lúc bấm. Hai khoá ngoại
   trên `sale_date` — về `cash_count` và về `opening_float` — làm *đối soát xong mà thiếu số đếm hay thiếu
   tiền đầu két* không tồn tại được (điều kiện biên thứ nhất của `I-021`, **ADR-037**). Vai ghi không sửa,
   không xoá dấu.
3. **Còn lượt giấy chưa nhập** là phép trừ qua nhiều dòng: câu `I-014/5` giữ, không ràng buộc nào.
4. **Dấu không đòi phép trừ két ra 0.** Một ngày lệch mà đã tìm ra lý do có được bấm xong không là câu của
   chủ quán — **U-073**. Ngày lệch thì `I-021/1` kêu, có dấu hay không.
5. **Phép trừ két** là hàm tạm `pg_temp.ket_ngay` của `db/reconcile/prelude.sql`, cộng từng hạng tử từ chi
   tiết, chỉ cho ngày có **cả** số đếm lẫn tiền đầu két. Hạng tử *chi từ két* đọc tạm ứng và thưởng theo
   ngày khai; **một ngày chạm một khoản mà ngày khai khác ngày ghi** (theo múi giờ quán) thì hai câu dùng
   hàm không kết luận ngày ấy — chọn ngày nào là **U-072**. Khoản chi của `I-029` vào hàm khi `P2A-05` dựng.
6. **`I-012/2` đọc hẹp**: một chỗ lệch *chỉ ra được* một thao tác khi trong ngày có **đúng một** thao tác
   chạm tiền mang một phần tiền bằng đúng độ lớn chỗ lệch; không có hay nhiều hơn một là chỗ lệch vô danh.
   Chỉ vế tiền mặt — tin nhắn báo có vẫn không có chỗ cất (`I-015` tập 5).
7. **Dấu không mang con số nào**, nên `I-014` tập 6 (*con số dựng lại khác con số đã đối soát*) vẫn chưa có
   câu: con số nào được chụp lúc đóng ngày là việc của cửa đóng ngày, `P3-09`.

**Why:**
- *Điểm 1.* Lời đóng `U-038` cho cách đếm; dựng khác tiền đầu két là hai cách đọc cho cùng một loại con số.
- *Điểm 2.* Ngày thiếu một vế của phép trừ thì không có gì để gọi là *xong*; khoá ngoại là lời từ chối của
  database thay vì một lời hứa của cửa pha 3.
- *Điểm 4.* §6.10 nói *lệch 1 đồng cũng phải tìm ra lý do*, không nói tìm ra rồi thì đóng được hay không;
  buộc lệch 0 là chọn hộ chủ quán, và dấu không buộc gì vẫn để `I-021/1` kêu.
- *Điểm 5.* Không loại ngày chờ `U-072` thì câu phải chọn một trong hai ngày — đúng thứ **ADR-074** điểm 4
  cấm; loại cả mọi ngày có tạm ứng thì câu im lặng đúng những ngày đắt nhất.
- *Điểm 6.* Cả hai câu cùng đọc chỗ lệch; nếu `I-012/2` chỉ là *có chỗ lệch* thì nó là `I-021/1` lần hai.
  Phép khớp số tiền là cách máy đọc được *"tìm ra lý do"* trên dữ liệu: lỗi một thao tác (ghi nhầm phương
  thức, một khoản đã ghi mà tiền chưa rời két) để lại chỗ lệch đúng bằng phần tiền của nó.

**Rejected alternatives:**
- *Chỉ một cột tổng trên `cash_count`.* Bác: trái lời `U-038`; thêm bảng mệnh giá sau là ô tổng thứ hai.
- *Cột `is_reconciled` trên `cash_count`.* Bác: hai việc khác người, khác lúc (đếm tối, chấm lại sau nhập
  bù — §6.27); và một cờ ghi đè mất người bấm và lúc bấm.
- *Dấu đòi lệch 0 bằng ràng buộc.* Bác: lý do điểm 4 — và ràng buộc ấy cũng không đọc được nhiều bảng.
- *Chụp doanh thu vào dấu để viết `I-014` tập 6.* Bác lúc này: chọn con số là việc của cửa đóng ngày.
- *Cột ngày bán của két trên tạm ứng và thưởng.* Bác: chọn hộ `U-072` (**ADR-074**).

**Suy ra, không phải lời chủ quán** (`CLAUDE.md` §7.2): số đếm cuối ngày đếm theo mệnh giá như tiền đầu két
(lời `U-038` nói về con số nhập vào máy và gọi bảng mệnh giá là *cách đếm và kiểm cuối ngày*); mỗi ngày một
lần đếm; *đối soát xong* đòi có số đếm; cách đọc `I-012/2`.

**Applies to:** `db/migrations/20261001150000_dem_ket_doi_soat.up.sql` · `.down.sql` ·
`db/tests/i021_cash_count_and_reconciled_day.sql` · `db/reconcile/prelude.sql` · `db/reconcile/i012.sql` ·
`i014.sql` · `i021.sql` · `db/reconcile/proof/` (ngày mẫu, ba lỗi cài mới, mười ba dòng `-- kêu:`) ·
`db/scenario/yc.sql` (`YC-03` · `YC-08`) · `docs/product/2-db/04-luoc-do-duong-tien.md` §7 ·
`06-luoc-do-nguoi-va-vet.md` · `07-thu-tu-migration.md` (bước 15) · `09-doi-chieu-bat-bien.md` ·
`14-luoc-do-khoan-cua-nguoi.md` · `quality/invariants.md` `I-021` · U-072 · U-073 · F-048 · task `T-133`.

### ADR-080 — Ngày đã đối soát xong thì số đếm và tiền đầu két của nó đứng yên với mọi vai; dấu không đứng trên một số đếm hay tiền đầu két rỗng

**Trạng thái:** **Đã chốt** 2026-10-05. **Hướng** là mục *Decision / Fix* của `work/findings.md` **F-056** và
**F-057** (cách đọc của phiên review T-133), được chủ repo đưa vào phiếu việc T-134 ngày 2026-10-05 với lời
*"bạn có thể đổi, nhưng phải ghi lý do vào ADR"*. Phiên không đổi hướng. **Hình trigger, mã lỗi và vai miễn**
giao cho phiên (Claude Code, task `T-134`); test viết trước migration, Codex thi công.

**Context:**
**ADR-079** dựng dấu `reconciled_day` với hai khoá ngoại về số đếm và tiền đầu két, nhưng không gì giữ hai thứ
ấy sau khi dấu đứng: thêm một xấp vào số đếm của ngày đã ký đi qua và không để vết (**F-056**, cùng họ
**F-047**). Khoá ngoại chỉ đòi **dòng đầu**, nên một số đếm không dòng mệnh giá nào vẫn đóng dấu được — *chưa
đếm* đọc ra như *đếm ra 0đ* (**F-057**). `shop-facts.md` §6 mục 4: con số đã ký của một ngày đọc lại lúc nào
cũng bằng chính nó.

**Decision:**
1. **Ngày đã ký đứng yên.** Một hàm trigger `BEFORE` từ chối mọi `INSERT` · `UPDATE` · `DELETE` trên
   `cash_count` · `cash_count_line` · `opening_float` · `opening_float_line` khi **bản trước hoặc bản sau** của
   dòng thuộc một `sale_date` đã có `reconciled_day` (dòng mệnh giá đọc ngày qua dòng đầu của nó, nên dời một
   xấp từ ngày chưa ký sang ngày đã ký cũng bị từ chối). `TRUNCATE` không đi qua trigger dòng, nên một trigger
   câu lệnh từ chối `TRUNCATE` bốn bảng ấy khi có bất kỳ dấu nào. Lời từ chối mang mã `restrict_violation`.
2. **Không vai nào miễn.** Trigger bắn với mọi vai ghi dữ liệu, kể cả `shop_owner` (chủ lược đồ, chạy
   migration). Đi qua khoá chỉ có một đường: một migration mới gỡ hay đổi trigger — tức một quyết định có file,
   có số bước, có đường lùi (`07-thu-tu-migration.md` luật 3), không phải một câu `UPDATE` lúc nửa đêm.
3. **Dấu không đứng trên số rỗng.** Trigger `BEFORE INSERT OR UPDATE OF sale_date` trên `reconciled_day` từ
   chối (`check_violation`) khi dòng đầu số đếm hay tiền đầu két của ngày có mà **không có dòng mệnh giá nào**.
   Khi chính dòng đầu thiếu, trigger để khoá ngoại của **ADR-079** từ chối như cũ (`foreign_key_violation`).
   Một dòng mệnh giá ghi 0đ vẫn là một lần đếm: *đếm ra 0* khác *chưa đếm*.
4. **Không dựng đường sửa số đã ký** — câu ấy là **U-074**. **Không đòi phép trừ két ra 0** — vẫn là
   **U-073**; ngày lệch có dòng ở cả hai vế vẫn ký được, và `I-021/1` vẫn kêu.
5. **Đường lùi có khoá chặn**: có dù một `reconciled_day` thì từ chối gỡ. Bước này không cất dữ liệu, nhưng gỡ
   nó trên ngày đã ký là mở lại đúng chỗ hở của F-056 — tức chọn hộ U-074 bằng một lệnh lùi.

**Why:**
- *Điểm 1.* Khoá ở tầng 1 vì mọi tầng trên (cửa đóng ngày của pha 3, giao diện) đều có đường vòng: một lệnh SQL
  tay, một job nhập bù, một bản sửa lỗi. Bắt cả bản trước lẫn bản sau vì một lần sửa có hai đầu.
- *Điểm 2.* Miễn `shop_owner` là để ngỏ đúng vai mạnh nhất — vai mà người sửa tay sẽ dùng. Vai ấy vẫn đổi được
  trigger bằng DDL, nên khoá không thay sao lưu hay quyền hệ điều hành; nó biến *sửa số đã ký* từ một câu
  lệnh thành một bước migration ai cũng thấy.
- *Điểm 3.* Mã `check_violation` riêng với `foreign_key_violation` để cửa pha 3 nói được hai lời khác nhau:
  *chưa có số đếm* và *số đếm chưa có dòng nào*.

**Rejected alternatives:**
- *Chỉ thu quyền `INSERT` · `UPDATE` của `shop_app` trên bốn bảng.* Bác: chặn cả ngày chưa ký (đếm lại trước
  khi ký là việc thường, ADR-079 điểm 1), và không chặn `shop_owner`.
- *Ràng buộc `CHECK` hay cột cờ trên dòng đầu.* Bác: `CHECK` không đọc được bảng khác; cờ là ô thứ hai cho
  cùng sự thật mà `reconciled_day` đã giữ.
- *Cho đổi số đã ký kèm vết.* Bác lúc này: đó là đường sửa của **U-074**, chủ quán chưa trả lời.
- *Ràng buộc trì hoãn (`CONSTRAINT TRIGGER … DEFERRABLE`) kiểm lúc commit.* Bác: lời từ chối đến lúc commit, xa câu
  lệnh gây ra nó, và không có gì cần hoãn — khoá đọc dấu đã đứng; `BEFORE` từ chối ngay câu lệnh.

**Suy ra, không phải lời chủ quán** (`CLAUDE.md` §7.2): không vai nào miễn; `TRUNCATE` cũng bị chặn; dời một
xấp sang ngày đã ký là sửa ngày đã ký; một dòng mệnh giá 0đ đủ để ký; khoá chặn đường lùi theo dấu.

**Không phủ:** chủ lược đồ vẫn xoá được chính dấu `reconciled_day` (vai ghi thì không — **ADR-079**), rồi sửa
số đếm. Chặn cả đường ấy là chọn hộ U-074 (gỡ dấu có phải một cách *đối soát lại* không) — để ngỏ, ghi ở đây.

**Applies to:** `db/migrations/20261005120000_khoa_so_dem_ngay_da_ky.up.sql` · `.down.sql` ·
`db/tests/i021_reconciled_day_frozen.sql` · `db/tests/i021_cash_count_and_reconciled_day.sql` (đếm lại trước
khi ký) · `db/reconcile/proof/` · `docs/product/2-db/04-luoc-do-duong-tien.md` §7 · `07-thu-tu-migration.md`
(bước 16) · F-056 · F-057 · U-073 · U-074 · task `T-134`.

**Sửa đổi 2026-11-23 (T-343; chủ repo duyệt thiết kế của Claude Code: *"Duyệt, giao Codex"*):** điểm 1 và 3 thêm **khoá ngày**.
Bản đánh giá database 2026-11-16 mục 6: `cash_day_reconciled_guard` đọc `reconciled_day` không lấy khoá, nên dưới READ COMMITTED một
lần ghi số đếm và một lần ký cùng ngày chạy song song đều qua — lần ghi không thấy dấu chưa commit, lần ký không thấy xấp chưa commit.
Backend đã khoá ngày (`be/internal/ngayban/service.go` `Khoa`: khoá tư vấn namespace `309`, khoá chung cho cửa ghi tiền, khoá riêng
cho cửa ký và sửa số đếm), nên chỉ đường vượt backend lọt — đúng đường điểm 1 đặt khoá ở tầng 1 để chặn.
1. **Trigger ghi lấy khoá chung.** `cash_day_reconciled_guard`, ở nhánh dòng, lấy `pg_advisory_xact_lock_shared(309, ngày − DATE
   '2000-01-01')` cho từng ngày khác rỗng, khác nhau của bản trước/sau, **theo thứ tự ngày tăng dần**, **trước** khi đọc
   `reconciled_day`. Khoá và công thức khoá **giống từng ký tự** khoá của backend: namespace `309` từ nay là hợp đồng của database,
   không còn chỉ là quy ước của `ngayban`.
2. **Trigger ký lấy khoá riêng.** `reconciled_day_nonempty_guard` (`BEFORE INSERT OR UPDATE OF sale_date` trên `reconciled_day`) lấy
   `pg_advisory_xact_lock(309, …)` cho ngày mới (và ngày cũ khi `UPDATE`, cùng thứ tự tăng dần) **trước** khi đọc dòng mệnh giá.
3. **Vì sao không sinh deadlock với backend.** Cửa ghi tiền đã giữ khoá chung của ngày, cửa ký và `SuaSoDem` đã giữ khoá riêng; khoá
   tư vấn trong cùng giao dịch không chặn chính nó, nên trigger lấy lại được ngay. Không đường nào nâng khoá chung lên khoá riêng
   trong một giao dịch: cửa ký lấy khoá riêng **đầu tiên**.
4. **Kết quả.** Lần ghi và lần ký của cùng một ngày chạy nối tiếp. Ghi trước ⇒ lần ký chờ, rồi thấy xấp đã commit. Ký trước ⇒ lần ghi
   chờ, rồi câu đọc dấu (ảnh chụp mới của câu lệnh, READ COMMITTED) thấy dấu và từ chối như điểm 1.
5. **Không đổi:** mã lỗi, tên ràng buộc, luật mở lại số đếm (ADR-096), nhánh `TRUNCATE` — `TRUNCATE` lấy `ACCESS EXCLUSIVE` trên bảng,
   xung đột với khoá bảng mà lần ký lấy khi đọc dòng đầu và dòng mệnh giá, nên đã nối tiếp sẵn. Lần mở lại ngày
   (`reconciled_day_reopening`) chỉ nới khoá; một lần ghi chạy cùng lúc thì đọc *chưa mở* và bị từ chối — sai về phía an toàn,
   không cần khoá.
6. **Giới hạn, ghi rõ không chặn:** khoá chỉ đủ ở READ COMMITTED (mức backend dùng, mặc định của PostgreSQL). Một giao dịch
   REPEATABLE READ chụp ảnh từ câu lệnh đầu, nên lần ghi của nó vẫn có thể không thấy dấu commit sau ảnh ấy. Chặn mọi lần ghi bốn bảng
   ngoài READ COMMITTED bị bác: đổi hành vi của mọi công cụ nhập tay để bịt một đường hẹp hơn chỗ hở đang sửa.

*Bác:* khoá dòng `reconciled_day` (`SELECT … FOR SHARE`) — không khoá được dòng **chưa có**, mà chỗ hở chính là dấu đang được chèn;
khoá bảng `reconciled_day` — chặn ký mọi ngày khi một ngày đang ghi; `SERIALIZABLE` trong trigger — không đổi được mức cô lập giữa
giao dịch. Áp dụng: migration `T-343` sau `20261122120000`, `db/tests/t343_reconciled_day_lock.sql` (Claude viết trước migration),
`docs/product/2-db/07-thu-tu-migration.md`, `docs/product/2-db/04-luoc-do-duong-tien.md` §7.

### ADR-081 — Thêm một dòng con vào một bản ghi đã có để lại vết trên bản ghi cha, cùng chế độ mềm với vết sửa

**Trạng thái:** **Đã chốt** 2026-10-05. **Làm ngay ở tầng database**, không chờ `P3-11`, là lời chủ repo
cùng ngày (*"F-047 đọc kĩ và hoàn thành"*, rồi chọn *"Làm ngay ở tầng DB"*). Kế hoạch pha 3 giao việc chọn
cách gỡ cho Claude (`master_plan/BE_master_plan_banh_cuon_ba_thanh.md`, hàng F-047); **hình vết** dưới đây
là phiên chọn (Claude Code, task `T-137`).

**Context:**
Vết cập nhật của bước 8 (`record_revision_capture`, `AFTER UPDATE`) chụp lần **sửa** một dòng. Ba thay
đổi nội dung của một bản ghi đã có đi bằng lần **thêm** một dòng con: món vào đơn đã tạo (sửa đơn,
`shop-facts.md` §6.19) · thành phần vào suất đã có (`I-011`) · xấp mệnh giá vào tiền đầu két đã khai
(`I-021`). Không gì ghi *ai thêm · lúc nào · từ gì sang gì*, nên ba câu `I-024/3` · `I-011/1` · `I-021/7`
kêu cả lần thêm hợp lệ (**F-047**), và `I-018` không giữ được cho lần sửa đơn thường gặp nhất.

**Decision:**
1. **Vết nằm trên bản ghi cha.** Một hàm trigger `AFTER INSERT` (`record_revision_capture_added_line`)
   trên `order_line` · `menu_item_component` · `opening_float_line` ghi một dòng `record_revision` với
   `target_table_code` là bảng **cha** (`sales_order` · `menu_item` · `opening_float`), `target_row` là
   cha. Bản trước = dòng cha cùng một khoá mang tên bảng con chứa các dòng con có **khoá tự sinh nhỏ hơn**
   dòng mới; bản sau = như thế cộng đúng dòng mới. Người là `actor_person_id()`, lý do là
   `shop.revision_reason` — cùng hai cài đặt giao dịch với bước 8.
2. **Chỉ lần thêm vào cha đã có.** Dòng có mốc tạo **không muộn hơn** cha là nội dung lúc tạo, không vết —
   đúng cách ba câu đối chiếu đã định nghĩa *nội dung lúc tạo*.
3. **Chế độ mềm, như bước 8.** Không khai lý do ⇒ không vết, lần thêm vẫn đi qua; khai lý do mà không
   khai người ⇒ lần thêm bị từ chối cùng vết (`not_null_violation`). Chế độ nghiêm cho cả sửa lẫn thêm
   vẫn là việc của **F-046** · `P3-11`.
4. **Ba câu đối chiếu đọc vết của chính dòng.** Một dòng thêm sau cha bị gọi tên khi **không** có vết
   của cha mà bản sau có dòng ấy và bản trước không — tức lần thêm không khai lý do.
5. **Đường lùi có khoá chặn**: có dù một vết thêm dòng con thì từ chối gỡ (cùng lối bước 16, ADR-080
   điểm 5).

**Why:**
- *Điểm 1, cha thay vì chính dòng con.* Lần thêm đổi nội dung **của cha** (đơn, suất, tiền đầu két), và
  người đọc hỏi *đơn này đổi gì*. Vết trên dòng con (bản trước rỗng) còn làm kêu oan các câu đọc vết
  `order_line` như một lần đổi giá (`I-009/1` so `unit_price_vnd` bản trước với bản sau) và vỡ các câu
  `YC-13` đòi đúng một vết của `menu_item_component`.
- *Điểm 1, bản trước theo khoá tự sinh.* Một câu lệnh thêm nhiều dòng thì mỗi dòng có đúng bản trước
  của nó; *mọi dòng trừ dòng này* sẽ nhét anh em cùng câu lệnh vào bản trước.
- *Điểm 3.* Bật nghiêm riêng cho lần thêm trong khi lần sửa còn mềm là hai luật cho một vết; và chủ repo
  đã chọn hoãn chế độ nghiêm (F-046, 2026-09-28).
- *Không cần cột hay bảng mới:* `record_revision_images_of_target_check` và
  `record_revision_changes_something_check` đứng nguyên — hai bản đều mang `id` của cha và khác nhau ở
  khoá bảng con.

**Rejected alternatives:**
- *(a) của F-047 — cửa sửa đơn ghi một lần sửa cha (cột đếm phiên bản nội dung).* Bác: thêm một cột vào ba
  bảng, và cần cửa pha 3 mới có tác dụng; vết chỉ mang con số phiên bản, không mang dòng nào được thêm.
- *Vết trên chính dòng con, bản trước chỉ có `id`.* Bác: lý do ở *Why* điểm 1.
- *Chụp cả `DELETE` dòng con.* Không làm: `QD-50` — vai ghi của hệ thống không có quyền xoá trên bảng
  nghiệp vụ nào, nên không có lần xoá nào của hệ thống để chụp.

**Suy ra, không phải lời chủ quán** (`CLAUDE.md` §7.2): vết nằm trên cha; mốc tạo phân biệt *lúc tạo* với
*thêm sau*; bản trước theo khoá tự sinh; khoá chặn đường lùi theo vết.

**Không phủ:** `table_session_member` (bàn ghép vào phiên — `06-luoc-do-nguoi-va-vet.md` §5),
`cash_count_line` (xấp thêm vào số đếm trước khi ký; sau khi ký thì ADR-080 chặn), `order_line_component`
· `order_line_option` (ghi cùng dòng đơn). Mỗi bảng thêm vào là một migration mới.

**Applies to:** `db/migrations/20261005130000_vet_them_dong_con.up.sql` · `.down.sql` ·
`db/tests/i018_added_line_leaves_trail.sql` · `db/reconcile/i024.sql` · `i011.sql` · `i021.sql` ·
`db/reconcile/proof/i011_1.sql` · `i021_7.sql` · `docs/product/2-db/06-luoc-do-nguoi-va-vet.md` §2 ·
`07-thu-tu-migration.md` (bước 17) · `09-doi-chieu-bat-bien.md` §4 · F-047 · F-046 · task `T-137`.

---

### ADR-082 — Tầng 2 · tầng 3 của pha 1 dịch sang pha 3 thành CỬA GHI sở hữu ô ghi, mỗi thứ một phép chấm; lời từ chối của database tới người dùng qua tên của nó

**Trạng thái:** Đã chốt 2026-10-05, **giao cho phiên** (task `P3-01`, bước 1/14 của pha 3 —
`master_plan/BE_master_plan_banh_cuon_ba_thanh.md` §6; chủ repo giao *"hãy đọc kĩ và làm yêu cầu codex
làm bạn kiểm tra"*). Codex kiểm kê và soạn bản nháp ở chế độ chỉ đọc; Claude đối chiếu nguồn, sửa, và
chốt (`docs/prompt-guideline.md` §6.1 — *chốt ADR* không giao). Cùng vai **ADR-050** ở pha 2: quyết
định này **không sở hữu tầng** — tầng của từng `I-0xx` là của
`docs/product/1-system-design/03-bao-ve-invariant.md` (**ADR-035**). Nó trả lời một câu: *pha 3 nợ
gì cho tầng 2 và tầng 3, và biên nhận trông thế nào* — ba câu kế hoạch pha 3 §7 đặt ra.

**Decision:**

**1. Hai chữ bắt buộc.** Mọi bước pha 3 dùng đúng nghĩa này; bước nào cần nghĩa khác thì đó là một
`F-XXX`, không phải một cách đọc riêng.

- **Ô ghi** = một bảng × một loại ghi: *thêm dòng vào bảng* là một ô; *sửa cột X của bảng* là một ô
  cho mỗi cột sửa được. **Không có ô xoá** — `shop_app` không xoá được (`10-quy-uoc-code.md` `QC-03`).
  Ô do database tự ghi (trigger vết của **ADR-081**, khoá của **ADR-080**) thuộc **migration**, và
  backend **không** có đường ghi nào tới nó.
- **Cửa ghi** = một lối vào có tên của backend, nơi **duy nhất** phát lệnh ghi tới các ô nó sở hữu. Tại
  cửa, theo thứ tự: xét vai theo **chỗ đứng** (`architecture.md` §4), lấy mốc từ nguồn thời gian của
  hệ thống (`02-thoi-gian-ngay-ban.md` §2), mở giao dịch, đọc trạng thái hiện tại, rồi ghi hoặc từ
  chối kèm mã. **Mỗi ô đúng một cửa; một cửa sở hữu được nhiều ô.**

Vì sao là *ô*, không phải *bảng*: một bảng đơn được ghi hợp lệ bởi cửa tạo đơn (thêm dòng) **và** cửa
chuyển trạng thái của `I-016` (sửa cột trạng thái). Luật *mỗi bảng một cửa* hoặc ép hai việc vào một
cửa khổng lồ, hoặc đỏ oan. Ô cổng *"mỗi ô ghi có đúng một cửa"* ở kế hoạch §9 đọc theo nghĩa này.

**2. Hai tầng, mỗi tầng ba ô** — hình của ADR-050 điểm 1.

| Tầng ở pha 1 | Pha 3 **nợ** cái gì | **Chấm** bằng | **KHÔNG** phải biên nhận |
|:--:|---|---|---|
| **2** — một giao dịch giữ | một **ranh giới giao dịch mở ở cửa**, bao lần đọc quyết định và mọi ô mà vế đòi cùng sống hoặc cùng chết | gọi **qua cửa** trên PostgreSQL thật, **cắt** sau lần ghi đầu ⇒ cửa báo lỗi và database **y như trước**, dán output; vế có lần đọc quyết định (kiểu `I-017`) thêm một ca **hai lời gọi chen nhau** ⇒ điều kiện vẫn đúng tại mốc ghi | *"hai lệnh chạy liền nhau"* · một giao dịch mở **bên trong** một hàm con, không bao lần đọc · ca thành công chưa từng bị cắt · chỉ nhìn mã lỗi trả về mà không đọc lại database |
| **3** — miền nghiệp vụ giữ | một **cửa ghi** sở hữu ô ấy, và **không đường ghi thứ hai** tới ô ấy trong backend | (a) **lệnh liệt kê** (điểm 3) ⇒ ô ấy đúng một cửa; (b) test gọi **qua cửa**, với vai **và** trạng thái thật, dựng trạng thái sai ⇒ **từ chối kèm mã** và database **không đổi**, dán lời từ chối | một `if` trong code · test gọi thẳng hàm bên trong cửa, bỏ qua quyền · test trên database giả · test chỉ kiểm mã trả về · một quy ước *"chỉ gọi cửa này"* mà lệnh liệt kê không chấm · một lệnh liệt kê chưa bao giờ đỏ |

Vế tầng 2 **có điều kiện** — *"nếu lưu tổng làm bản đệm"* (`I-019`, `I-026`) — chỉ đòi phép chấm khi
migration **có** cột ấy. Không có thì lát chạm nó dán bằng chứng *không có* (đọc từ migration), không
viết test rỗng; migration nào thêm cột ấy sau này mang phép chấm tầng 2 cùng lượt.

**3. Câu 1 của kế hoạch §7 — đường ghi được liệt kê bằng một LỆNH, chạy trong gate.** Lệnh ấy in mỗi
ô ghi kèm cửa sở hữu nó, và **đỏ** khi: một lệnh ghi nằm ngoài mọi cửa · một ô có hai cửa · một lệnh ghi
không nhận ra được bảng đích · backend ghi tới một ô thuộc migration. Lệnh **được dựng ở `P3-03`**, cùng
lượt chọn cách backend truy cập database — vì hình của lệnh phụ thuộc lựa chọn ấy — và vào
`./scripts/gate.sh` **cùng lượt**, có ca hồi quy cài một đường ghi thứ hai ⇒ đỏ. Quyết định này **không**
chọn cơ chế của lệnh. Nếu `P3-03` thấy cách truy cập nó chọn **không** cho dựng được lệnh này, đó là lý
do đổi lựa chọn hoặc quay về ADR này, **không** phải lý do chạy tay.

**4. Ô cổng thứ nhất (§9) đếm cái gì.** Danh sách vế lấy bằng lệnh đọc **cột giữa** của
`03-bao-ve-invariant.md` **§1–§4**: hàng `I-0xx` có nhắc tầng 2 hoặc tầng 3. **§5 (mảng QUẢN TRỊ,
`I-025`…`I-028`) nằm ngoài cổng pha 3** — đọc theo **ADR-068** (*"pha 3 · pha 4 của admin không mở"*)
và kế hoạch §3; lệnh in các hàng bị loại ra **riêng**, không giấu. Đo 2026-10-05, bằng lệnh `awk` trên
cột giữa (bản kiểm kê của Codex, Claude đếm lại): **25 hàng** ở §1–§5, trong đó **4** ở §5 ⇒ **21 hàng**
vào cổng. Số đo, không phải quyết định — đếm lại lúc `P3-13`.

**Giới hạn có tên:** một hàng gói nhiều vế (`I-004` năm vế, bốn tầng; `I-009` trộn bốn tầng trong một ô).
Lệnh chỉ chạm tới mức **hàng**; tách vế là mắt người. Vì vậy mỗi lát, ở khối *Nhận việc*, liệt kê các vế
tầng 2 · tầng 3 của mỗi hàng nó chạm, kèm số dòng nguồn, và `P3-13` đối chiếu test với danh sách vế ấy.
Mỗi test phải truy được về một `I-0xx` **bằng lệnh**; hình của dấu truy ấy chọn ở `P3-03` (khung test).

**5. Câu 3 của kế hoạch §7 — lời từ chối của database tới người dùng qua TÊN của nó.**

1. Ràng buộc database là thứ **giữ**; cửa được kiểm trước để báo sớm, **không** thay ràng buộc (kế hoạch
   §3, *Không mở lại lược đồ bằng tay*).
2. Cửa bắt lời từ chối, đọc **tên** (`QC-10`: `<bảng>_<ý>_<loại>`), tra **bảng ánh xạ tên → mã lỗi
   công khai**, trả theo hình lỗi của hợp đồng. Nguyên văn lỗi database **không** tới người dùng.
3. Tên chưa có trong bảng ánh xạ ⇒ một **lỗi hệ thống chung**, ghi lại tên ràng buộc, **không bao giờ**
   là ghi thành công. Lệnh so hợp đồng với code của `P3-04` **đỏ** khi một tên trong migration chưa có
   dòng ánh xạ (hoặc chưa được ghi rõ *không tới người dùng*).
4. **Lời từ chối do trigger phát ra cũng phải mang tên theo hình `QC-10`.** Hôm nay bốn lệnh
   `RAISE EXCEPTION` của migration `20261005120000_khoa_so_dem_ngay_da_ky` chỉ mang mã lỗi chung và một
   câu tiếng Việt ⇒ backend chỉ nhận ra luật bằng cách đọc chữ. Chỗ hổng ấy là **F-058**, sửa bằng một
   migration **mới đi tới** (`QC-05`), không sửa file cũ.
5. **Owner của bảng ánh xạ** là hợp đồng API ở `docs/product/3-be/`, ra đời ở **`P3-04`** (`CLAUDE.md`
   §2 hàng *Hợp đồng API*). Quyết định này **không** viết một dòng nào của bảng ấy, không đặt tên một mã
   lỗi nào.

**6. Ranh giới viết của pha 3** — bảng *không được viết / đầu ra của / viết gì thay vào* là
**kế hoạch pha 3 §3**; quyết định này nhận bảng ấy làm của mình và **không chép** (**F-001**). Thêm một
câu §3 chưa có: **trước `P3-04`, không tài liệu nào — kể cả ADR này và kế hoạch — viết tên một endpoint,
một chữ ký hay một mã lỗi** (ranh giới sở hữu, **ADR-035**).

**7. Ba luật khi dịch** — chép hình ba luật của ADR-050 điểm 2, đổi chiều thi hành:

1. **Không tự hạ hay nâng tầng.** Một vế tầng 2 không dựng nổi ranh giới, hay một vế tầng 3 còn đường
   ghi tắt, là **chưa đạt** — một `F-XXX` gửi ngược pha 1, không sửa cột giữa cho dễ dựng.
2. **Một vế nhiều tầng thì chấm đủ mọi tầng.** Test cửa xanh không thay ràng buộc tầng 1; ràng buộc
   tầng 1 đứng không chứng minh cửa xét đúng vai, đúng mốc.
3. **Phép chấm chưa bao giờ đỏ là phép chấm chưa được chứng minh.** Lệnh liệt kê và mỗi test từ chối
   được chạy một lần trên lỗi cài sẵn (đường ghi thứ hai, trạng thái sai) ⇒ đỏ đúng chỗ (**F-017**).

**Why:**

- **Chữ *"miền nghiệp vụ giữ"* là YÊU CẦU gửi sang pha 3, chưa có người dịch** — đúng hình chữ *"cơ sở
  dữ liệu giữ"* trước ADR-050. Tám lát pha 3 mỗi lát viết cửa của mình; không thước chung thì mỗi lát tự
  hiểu *"một cửa"*, và cách hiểu chỉ gặp nhau ở `P3-13` — lúc đã có tiền lệ.
- **Cột *KHÔNG phải biên nhận* là chỗ hỏng thật.** Rủi ro của pha 3 không phải quên viết cửa, mà là tự
  khai đạt bằng một test gọi hàm trong — thứ không chứng minh cửa từ chối khi người gọi đi vòng.
- **Lệnh liệt kê vào gate từ `P3-03`, không chờ cổng cuối:** giữa `P3-03` và `P3-13` có tám lát; một đường
  ghi thứ hai thêm ở lát thứ hai mà tới lát thứ chín mới thấy thì đã có sáu lát dựng trên nó.
- **Bốn `RAISE EXCEPTION` không tên** được tìm thấy khi viết điểm 5 (Claude, `grep` migration 2026-10-05) —
  bản nháp của Codex không đọc migration nên không thấy; hậu quả ở quán: ca đóng ngày bị chặn mà màn quầy
  chỉ hiện *"lỗi hệ thống"*, người đứng quầy không biết vì sao.

**Rejected alternatives:**

- *Mỗi bảng một cửa* (lời kế hoạch §9 trước quyết định này). Bác: đỏ oan với mọi bảng có cả thêm dòng
  lẫn chuyển trạng thái — xem điểm 1.
- *Để mỗi lát tự gọi một hàm trong là "cửa", thống nhất ở `P3-13`.* Bác: cùng lý lẽ ADR-050 *Rejected*
  thứ nhất — các lát gặp nhau muộn, khi sửa phải sửa cả tám.
- *Chạy lệnh liệt kê bằng tay ở cổng cuối.* Bác: xem *Why* thứ ba.
- *Chọn luôn cơ chế của lệnh liệt kê ở đây* (chẳng hạn dồn mọi đường ghi vào database và chấm bằng quyền
  của `shop_app`). Bác **ở bước này**, không bác phương án: cơ chế phụ thuộc cách truy cập database,
  là việc của `P3-03`; chốt ở đây là chọn thư viện hộ bước sau.
- *Viết kèm một đoạn code mẫu, một cửa mẫu hay vài dòng bảng mã lỗi "cho dễ hình dung".* Bác — ADR-050
  *Rejected* thứ ba: mười ba bước sau sẽ đọc mẫu như bản đã chốt.
- *Gộp mảng admin vào cổng pha 3 cho đủ "mọi vế".* Bác: **ADR-068** chưa mở pha 3 của admin; đếm nó vào
  cổng là ép cổng chờ một mảng không ai được làm.

**Applies to:** mọi bước `P3-02`…`P3-14`; kế hoạch pha 3 §7 (rút còn con trỏ về đây) và ô thứ nhất ·
thứ ba của §9; `P3-03` (lệnh liệt kê, dấu truy test → `I-0xx`); `P3-04` (bảng ánh xạ, lệnh so); **F-058**.

### ADR-083 — Backend nói chuyện với database bằng pgx v5 và SQL viết tay; mọi câu ghi nằm trong file `.sql` của một cửa, nên đường ghi liệt kê được bằng cách đọc file

**Trạng thái:** Đã chốt 2026-10-06, **giao cho phiên** (task `P3-03`, bước 3/14 của pha 3; chủ repo giao
*"hãy đọc kĩ và làm yêu cầu codex làm bạn kiểm tra"*). Claude chọn, Codex thi công theo
`docs/prompt-guideline.md` §6.1. Quyết định này **không sở hữu quy ước** — chữ của từng quy ước là
`docs/product/2-db/10-quy-uoc-code.md` `QC-11`…`QC-17`; ở đây chỉ giữ **vì sao** và **cái bị loại**.

**Sửa đổi 2026-10-10 (chủ repo; ghi 2026-10-11 ở T-149):** điểm 1 ở vế *không sinh code* và điểm 6 **bị thay
bởi ADR-093** — Gin v1.12.0, sqlc v1.31.1 sinh code từ chính file `.sql` của cửa, Go 1.27.2, cấu trúc kết hợp.
Điểm 3 giữ luật *một hàm mở giao dịch*; hàm ấy chuyển sang `be/internal/platform/postgres/` ở `T-151`. Các
điểm 2, 4, 5 và mục *Rejected* về ORM, database giả giữ nguyên. Hai mục *Rejected* đầu (sqlc, Gin) là lý lẽ
của ngày 2026-10-06, giữ làm lịch sử.

**Decision:**

1. **Truy cập database: pgx v5, SQL viết tay, không ORM, không sinh code.** Mọi câu **ghi** (thêm, sửa)
   là một file `.sql` dưới `be/internal/<gói>/sql/<cửa>/`; thư mục ấy **là** cửa ghi của **ADR-082**
   điểm 1, và Go nạp câu bằng `embed`. Câu đọc được viết ở đâu cũng được.
2. **Lệnh liệt kê đường ghi** (ADR-082 điểm 3) = `scripts/check-write-paths.sh`, Gate 1f, chạy **mọi
   lượt** sau Gate 1e: đọc file `.sql` của các cửa ra ô ghi; đỏ khi một ô có hai cửa, một câu ghi nằm
   ngoài mọi cửa (chuỗi Go không phải test, file `.sql` ngoài thư mục cửa), bảng đích không có trong
   migration, cột sửa không đọc ra được, câu xoá · `TRUNCATE` · `MERGE` · `COPY`, hay ô thuộc migration
   (bảng mà hàm trigger trong migration ghi, hoặc loại ghi đã thu hồi khỏi `shop_app`).
3. **Một cách mở giao dịch:** một hàm ở `be/internal/db/`; gọi `Begin` ở chỗ khác là đỏ.
4. **Kết nối:** chỉ `shop_app`; hàm kết nối đặt `TimeZone` từ cấu hình và **từ chối** khi thiếu múi
   giờ, khi vai khác `shop_app`, hay khi là superuser (`QC-03` · `QC-06`).
5. **Test:** thư viện chuẩn `testing`, trên PostgreSQL thật do `scripts/be-check.sh` dựng — mỗi lần một
   compose project riêng (**F-045**), migration từ số 0. Không có database ⇒ test **đỏ**, không `Skip`.
   Tên test mang mã mệnh đề (`TestI017_…`, `TestQC15_…`) — dấu truy về `I-0xx` của ADR-082 điểm 4.
6. **Go 1.27.1** (bản ổn định mới nhất ngày chọn) ghim ở dòng `go` của `be/go.mod`; **web bằng
   `net/http`** của thư viện chuẩn.

**Why:**

- **Lệnh liệt kê phải chạy được không cần database và không cần biên dịch**, như Gate 1e — để chạy cả
  ở lượt chỉ đổi tài liệu. Câu ghi nằm trong file `.sql` có thư mục là cửa thì *ô → cửa* đọc thẳng
  từ cây file; câu ghi rải trong chuỗi Go thì phải phân tích mã Go, và một ORM sinh câu lúc chạy thì
  không đọc được bằng gì cả.
- **Một hàm mở giao dịch** là trả lời cho rủi ro kế hoạch pha 3 §6 hàng `P3-03`: *bốn lát có bốn cách
  mở giao dịch*. Ranh giới tầng 2 (ADR-082 điểm 2) chỉ chấm được khi nó trông giống nhau ở mọi cửa.
- **Từ chối kết nối sai vai** biến `QC-03` từ quy ước thành điều backend tự kiểm: chạy nhầm bằng
  `shop_owner` thì `QD-50` không còn giữ gì — và không ai biết.
- **Test đỏ khi thiếu database**: một test tự `Skip` là một test không ai biết đã không chạy (**F-007**,
  cùng lý lẽ `QC-07`); test trên database giả xanh vì không có ai để từ chối (`P3-03` *Bẫy*).
- **`net/http`**: từ Go 1.22 bộ định tuyến chuẩn nhận phương thức và tham số đường dẫn; cửa ghi là hàm
  Go thường, không cần framework — thêm một phụ thuộc là thêm một thứ phải ghim và theo dõi.

**Rejected alternatives:**

- *sqlc (sinh code Go từ SQL) — đề xuất của `master_plan/prompt-fullstack.md` §3.4.* Cũng giữ câu trong
  file `.sql`, nên lệnh liệt kê dựng được y như vậy. Bác vì cái nó thêm — kiểm cột lúc sinh code — đã
  có ở chỗ khác: ADR-082 bắt mọi cửa có test trên PostgreSQL thật, câu sai cột đỏ ở đó. Cái nó tốn là
  một công cụ nữa phải ghim (cgo hay image Docker) và một cổng nữa để code sinh ra không lệch file
  `.sql`. Đổi được về sau bằng một ADR mới mà không đổi luật *file `.sql` dưới thư mục cửa*.
- *Gin (cùng §3.4).* Bác: xem *Why* thứ năm; §3.4 là bản xuất khẩu, đọc như đề xuất (**ADR-035** luật 3).
- *ORM (GORM, ent).* Bác: câu ghi sinh lúc chạy ⇒ lệnh liệt kê không dựng được — ADR-082 điểm 3 nói thẳng
  đó là lý do đổi lựa chọn.
- *Dồn mọi đường ghi vào hàm database và chấm bằng quyền của `shop_app`* (phương án ADR-082 *Rejected*
  thứ tư để ngỏ). Bác: đưa logic cửa — vai theo chỗ đứng, mốc, mã từ chối — vào PL/pgSQL, xa khung test
  Go và xa hợp đồng của `P3-04`; thêm một lớp migration cho mỗi lần sửa cửa.
- *Test dùng chung `scripts/db-check.sh`.* Bác: database của db-check sau bước 4 đã mang dữ liệu mồi và
  scenario, test Go cần lược đồ rỗng; và một thay đổi chỉ ở `be/` không nên trả ~36 giây của db-check.
- *Database giả trong bộ nhớ, hay mock pgx.* Bác: tầng 1 và tầng 2 không tồn tại ở đó.

**Giới hạn có tên:** lệnh liệt kê không thấy một lần ghi đi qua **hàm database** gọi bằng `SELECT`, hay
một câu ghi ghép từ mảnh chuỗi tách rời từ khoá. Hôm nay `shop_app` không có hàm nào như thế; lát nào
thêm một hàm ghi vào migration thì hàm ấy là ô thuộc migration và lát ấy nói rõ ở *Nhận việc*.

**Applies to:** `P3-04`…`P3-14`; `docs/product/2-db/10-quy-uoc-code.md` `QC-06` · `QC-09` · `QC-11`…`QC-17`;
`scripts/verify.sh` · `scripts/gate.sh` · `CLAUDE.md` §5.

### ADR-084 — Hợp đồng API thắng code; migration thắng hợp đồng về tên ràng buộc; một lệnh chấm cả hai mọi lượt

**Trạng thái:** Đã chốt 2026-10-06, **giao cho phiên** (task `P3-04`, bước 4/14 của pha 3; chủ repo giao
*"hãy đọc kĩ và làm task này"*). Claude chọn và thi công. Quyết định này **không sở hữu hợp đồng** — chữ
của khuôn là `docs/product/3-be/01-hop-dong-api.md`, hợp đồng là `docs/product/3-be/openapi.yaml`; ở đây
chỉ giữ **vì sao** và **cái bị loại**. Kế hoạch pha 3 §5 đòi câu này thành ADR, **không** tự suy ra từ
**ADR-053**.

**Decision:**

1. **Hợp đồng thắng code.** Code khác hợp đồng là lỗi của code; đổi hợp đồng là sửa `openapi.yaml` trước
   (tăng `info.version`), rồi code, cùng một lượt.
2. **Migration thắng hợp đồng về tên ràng buộc** — **ADR-053** luật 2 không đổi. Bảng *tên từ chối → mã*
   của hợp đồng đi theo migration: mọi tên migration dựng có đúng một dòng; giá trị là một mã công khai,
   `internal` (đã xét, không phải luật người dùng chạm tới) hoặc `unreviewed` (chưa lát nào xét). Hai giá
   trị sau đều chạy như `internal_error` (**ADR-082** điểm 5.3).
3. **Định dạng:** OpenAPI 3.1, **một** file YAML, viết theo một khuôn con (thụt hai dấu cách, không neo)
   để một bộ đọc khuôn đọc được; bắt đầu `paths: {}` — mỗi lát thêm đường gọi của mình.
4. **Hình lỗi** `{code, field?}`, không trường chữ; mỗi mã một status khai trong hợp đồng; khuôn chỉ mở
   hai mã chung (`internal_error` · `invalid_request`), mã của luật do lát thêm.
5. **Lệnh chấm** = `scripts/check-api-contract.sh`, **Gate 1g**, chạy **mọi lượt** sau Gate 1f, chỉ đọc
   file: đường gọi hai phía · mã và status hai phía · tên migration ↔ dòng ánh xạ · dòng mang mã ↔ bảng
   ở `be/internal/apierr/` · phiên bản tăng khi file khác `HEAD`. Test `TestQC10_…` qua `be-check.sh` so
   tập tên đọc từ database sống với bảng, và chứng minh lời từ chối của trigger mang tên.
6. **F-058 sửa cùng lượt**: migration bước 18 cho mười lời từ chối của hai hàm trigger một tên `QC-10`
   (`USING CONSTRAINT`, chuỗi trần), giữ nguyên mã lỗi và câu; `QC-10` có phép kiểm trên thân hàm sống.

**Why:**

- **Pha 4 sinh type từ hợp đồng** (bảng sáu pha, hàng pha 4). Nếu code thắng, một lần đổi code đổi luôn
  thứ FE dựa vào mà không ai thấy cho tới khi màn vỡ — đúng *Không làm thì mất gì* của `P3-04`. Hợp đồng
  thắng thì lệch là lỗi có chỗ đứng: phía code, đỏ ở Gate 1g.
- **Migration vẫn thắng về tên** vì tên là thứ database **phát ra** lúc từ chối — hợp đồng không quyết
  được database nói gì, chỉ quyết được cửa dịch nó thành gì.
- **`unreviewed` thay vì đoán 200+ mã ngay ở khuôn:** nghĩa người dùng của một ràng buộc phụ thuộc cửa nào
  chạm nó — thứ chưa tồn tại ở `P3-04`. Đoán bây giờ là đặt luật hộ tám lát sau (cùng lý lẽ **ADR-082**
  *Rejected* thứ năm). Đòi một dòng cho mọi tên thì vẫn giữ được điều **ADR-082** điểm 5.3 cần: thêm một
  ràng buộc mà quên quyết nó đi tới người dùng thế nào thì gate đỏ. Bảng không trôi vì test từ chối qua
  cửa kiểm **mã**: dòng còn `unreviewed` ở đúng chỗ cửa từ chối làm test ấy đỏ.
- **Lệnh chỉ đọc file và chạy mọi lượt:** `docs/` là lượt *chỉ tài liệu* với `scripts/gate.sh`, Gate 1
  bỏ qua — một lượt chỉ sửa hợp đồng sẽ không ai chấm nếu lệnh nằm trong Gate 1. Cùng lý lẽ Gate 1e · 1f.
- **Một file YAML, khuôn con:** đọc được bằng Perl như Gate 1f, không thêm phụ thuộc; OpenAPI 3.1 là
  định dạng các công cụ sinh type cùng đọc, nên pha 4 không bị khoá vào một công cụ.

**Rejected alternatives:**

- *Code thắng — sinh hợp đồng từ code (chú thích, phản chiếu struct).* Bác: `net/http` chuẩn (`QC-12`)
  không mang chú thích đường gọi, phải thêm một công cụ sinh và ghim nó; và hợp đồng đi theo code là đúng
  thứ pha 4 không được gặp — đổi im lặng.
- *Bảng ánh xạ ở file riêng (CSV, hay trong `be/`).* Bác: **ADR-082** điểm 5.5 giao owner cho hợp đồng; tách
  ra là hai file một owner, và FE sinh type từ hợp đồng không thấy mã nào có thể về.
- *Chỉ liệt kê tên có mã, tên vắng mặt hiểu ngầm là lỗi hệ thống.* Bác: một ràng buộc mới thêm vào
  migration sẽ không bao giờ buộc ai quyết nó tới người dùng thế nào — đúng chỗ **ADR-082** điểm 5.3 đòi đỏ.
- *Đặt ngay mã công khai cho mọi `check` · `key`.* Bác: xem *Why* thứ ba.
- *Phiên bản trong đường dẫn (`/v1`).* Bác: một backend, một FE, triển khai cùng nhau; hai bản song song
  không ai dùng mà phải giữ.
- *Đọc file migration để chấm luật "mọi `RAISE EXCEPTION` mang tên".* Bác: file của bước 16 không sửa
  được (`QC-05`) mà thân hàm của nó đã bị bước 18 thay — chấm trên thân hàm sống trong database mới đúng.

**Giới hạn có tên:** Gate 1g không so thân request · response với struct Go — lát thêm đường gọi chứng
minh hình trả về bằng test qua cửa. Bộ đọc khuôn không phải trình đọc YAML đầy đủ; viết ngoài khuôn §2
của `01-hop-dong-api.md` thì đỏ hoặc không thấy, nên khuôn là luật, không phải gợi ý.

**Applies to:** `P3-05`…`P3-14`; `docs/product/3-be/`; `be/internal/apierr/`;
`docs/product/2-db/10-quy-uoc-code.md` `QC-10` · `QC-14`; `scripts/check-api-contract.sh` ·
`scripts/gate.sh` · `CLAUDE.md` §2 · §5; **F-058**.

### ADR-085 — Quyền là một lớp của CỬA, đọc tại mốc giao dịch của chính cửa ấy; danh tính tách khỏi cách đăng nhập, và cách đăng nhập chờ chủ quán

**Trạng thái:** Đã chốt 2026-10-06, **giao cho phiên** (task `P3-05`, bước 5/14 của pha 3; chủ repo giao
*"hãy đọc kĩ task trên và làm yêu cầu codex làm bạn kiểm tra"*). Claude thiết kế và viết test từ chối
trước; phiếu giao Codex không chạy được (model trong cấu hình Codex không dùng được với tài khoản), chủ
repo chọn để Claude tự thi công. Quyết định này **không sở hữu ma trận** — dòng của nó ở
`docs/product/3-be/02-vai-va-quyen.md`; ở đây chỉ giữ **vì sao** và **cái bị loại**.

**Decision:**

1. **Quyền gắn vào cửa, không gắn vào người.** Mỗi cửa ghi khai **đúng một lớp quyền** trong code
   (`authz.Door{Code, Need}`), và ma trận ở `02-vai-va-quyen.md` có **đúng một dòng** cho mỗi cửa — mã
   cửa `<gói>/<cửa>` của **ADR-083**. Ba tập — thư mục cửa dưới `be/internal/*/sql/`, dòng ma trận, khai
   báo `authz.Door` — phải bằng nhau từng phần tử, và lớp ở ma trận phải bằng lớp ở code. Gate 1g chấm
   điều ấy mọi lượt (mở rộng **ADR-084** điểm 5).
2. **Hai lớp mở ở lát này:** `quay` — người bấm có một khoảng `counter_duty` chứa **mốc giao dịch của
   cửa** (`now()` trong giao dịch ấy, `02-thoi-gian-ngay-ban.md`); `chu_quan` — `person.is_owner`. Hai lớp
   đọc độc lập, nên chủ quán đứng quầy qua được cả hai (`YC-16`) và chủ quán không đứng quầy **không** qua
   được `quay` (`architecture.md` §4). Lớp mới (ví dụ *quầy hoặc chủ quán* của sổ giấy) do lát cần nó
   thêm, cùng lượt, kèm nguồn.
3. **Một hàm chạy cửa có quyền:** `authz.Run` mở giao dịch qua `db.InTx`, kiểm người tồn tại, kiểm lớp
   tại mốc giao dịch, khai `shop.actor_person_id` bằng **chính người đã kiểm**, rồi mới chạy thân cửa.
   Người bấm và người được kiểm quyền vì thế không thể khác nhau, và cột *ai bấm* (`I-012` tầng 1) lấy
   đúng người ấy. Không người ⇒ `unauthenticated`, thân cửa không chạy.
4. **Khách QR không phải một người:** đường của khách mang **mã**, không mang bàn; bàn tra từ mã hiện
   hành tại mốc giao dịch (`I-023`). Khách gửi kèm một định danh bàn ⇒ `invalid_request`, không dùng.
5. **Danh tính tách khỏi cách đăng nhập.** Cửa nhận *người đã được xác định* qua một giao diện
   `authz.Authenticator`; cách xác định (chọn tên, mã số, mật khẩu…) là **U-075**, chưa có lời. Lát này
   **không** dựng cửa đăng nhập, không bảng phiên, không `be/cmd/` — test cấp danh tính bằng một
   `Authenticator` chỉ sống trong file `_test.go`.
6. **Đổi mã QR** là cửa đầu tiên mang lớp `chu_quan` (**U-062** đã đóng: chỉ chủ quán). Cửa gọi
   `qr_code_issue` sẵn có — không câu ghi mới vào `qr_code`.

**Why:**

- **Quyền đọc trong giao dịch của cửa, không đọc ở tầng HTTP trước đó:** *chỗ đứng tại thời điểm bấm*
  chỉ có một nghĩa đo được — mốc mà thao tác được ghi. Đọc ở một bước riêng trước giao dịch để hở một
  khoảng mà người vừa rời quầy vẫn ghi được.
- **Một lớp mỗi cửa và ba tập phải bằng nhau:** một cửa không khai lớp là một cửa ai cũng bấm được — đúng
  thứ `P3-05` *Không làm thì mất gì*. Đòi bằng nhau thì quên khai là đỏ, không phải im.
- **Không đoán cách đăng nhập:** đây là câu về cách quán làm việc (máy quầy dùng chung, người đổi giữa
  buổi), không phải câu kỹ thuật; `CLAUDE.md` §3 luật 5. Tách danh tính khỏi cách đăng nhập để sáu lát sau
  không chờ lời này.

**Rejected alternatives:**

- *Cột vai trên `person`, kiểm vai lúc bấm.* Bác: `architecture.md` §4 và `P3-05` *Bẫy* — chức vụ không
  mở cửa nào.
- *Người thao tác mặc định là người đang đứng quầy.* Bác ở `06-luoc-do-nguoi-va-vet.md` §2 (tầng 4 của
  `I-012`): đoán thay xoá dấu của ca hai người dùng chung một chỗ đứng.
- *Kiểm quyền ở middleware HTTP, giao dịch mở sau.* Bác: xem *Why* thứ nhất.
- *Ma trận chỉ trong code (bảng Go), không có file tài liệu.* Bác: `CLAUDE.md` §2 hàng *Hợp đồng API* đã
  hẹn file của `P3-05`, và pha 4 cần đọc ai được bấm gì mà không đọc Go.
- *Dựng sẵn đăng nhập bằng mã số ngắn của `prompt-fullstack.md` §3.6.* Bác: đề xuất viết trước, chủ quán
  chưa nói — **U-075**.

**Giới hạn có tên:** chưa có cửa nào thuộc lớp `quay` ở lát này — test của lớp ấy chạy qua `authz.Run` trên
PostgreSQL thật, chưa qua một cửa thật; lát đầu có cửa của quầy (`P3-07`) thêm test qua cửa. Mở · khép khoảng
trực quầy là cửa của `P3-11`. Hai người dùng chung một danh tính thì máy không phân biệt được (`I-012` tầng 4).

**Applies to:** `P3-05`…`P3-12`; `docs/product/3-be/02-vai-va-quyen.md`; `be/internal/authz/` ·
`be/internal/qr/`; `scripts/check-api-contract.sh`; **U-075** · **U-062**.

**Sửa đổi 2026-10-10 (T-143 — lời chủ quán đóng U-075, ghi ở T-139; Claude thiết kế và viết test đỏ, Codex
thi công).** Điểm 5 có bản thật; điểm 1–4, 6 đứng nguyên.
- *Điểm 5, cách đăng nhập (U-075, `shop-facts.md` §8.8):* người cho máy biết mình là ai bằng **chọn tên** —
  không mã, không mật khẩu. Bản thật `authz.ChonTen` đọc người từ header **`X-Person-Id`** (số nguyên dương
  thập phân thuần; khác thế ⇒ không có người). Không bảng phiên, không token: không có bí mật nào để giữ,
  nên token chỉ là một id đổi tên. `authz.RunAs` vẫn là chỗ duy nhất kiểm người có thật
  (`unauthenticated`). Đường đọc `GET /people` trả danh sách tên để chọn.
- *Mở · khép khoảng trực quầy (lấy từ `P3-11`, theo `C36` · `U-056`):* cửa **`nguoi/vao_quay`**
  (`POST /counter-duty`, lớp `nguoi_quan`) — người vừa chọn tên ở máy quầy vào quầy: trong **một** giao dịch,
  khoảng đang mở của người khác khép ở `now()` và khoảng của người gọi mở ở chính `now()` ấy — một mốc, hai
  vế *ai ra · ai vào*; lần khép có vết (`vongdoi.CoVet`, người của vết là người vào). Người đang đứng chọn lại
  tên mình ⇒ 200, không mốc mới. Hai người vào cùng lúc ⇒ người sau nhận **409 `counter_duty_changed`**, không
  khoảng nào chồng hay đứt. Cửa **`nguoi/roi_quay`** (`POST /counter-duty/end`, lớp `quay`) — người đang đứng
  rời quầy mà không ai thay (cuối buổi). Đường đọc `GET /counter-duty/current`.
- *Suy ra của phiên, không phải lời chủ quán* (`CLAUDE.md` §7.2): *chọn tên ở máy quầy là mốc đổi người* —
  lời U-075 chỉ nói chọn tên, lời C36 nói POS khai mốc đổi; hai lời gộp thành một lần bấm. Vào quầy mở cho
  mọi người của quán (`nguoi_quan`) vì lời không giới hạn ai được đứng quầy. Rời quầy không người thay là cửa
  riêng vì lời C36 có vế *ai ra* mà không phải lúc nào cũng có người vào.

**Why (sửa đổi):** mốc vào và mốc ra là **cùng một** `now()` nên chuỗi khoảng không hở, không chồng — ràng
buộc `counter_duty_one_at_a_time_excl` giữ vế chồng, cửa giữ vế hở. Không mật khẩu nghĩa là ai chọn tên nào
máy tin người ấy, kể cả tên chủ quán: mọi việc chỉ chủ quán làm được chỉ được giữ bằng việc chọn đúng tên —
chủ quán đã chọn cách ấy (`shop-facts.md` §8.8), nên `I-012` tầng 4 (hai người dùng chung một danh tính) vẫn
là giới hạn có tên, không phải lỗi.

**Rejected (sửa đổi):** *bảng phiên đăng nhập + token* — thêm một bảng và một vòng đời cho một bí mật không có;
*vào quầy đòi người ra bấm trước* — người ra thường đã đi (A đi ăn), lời C36 không đòi; *người thao tác mặc
định là người đang đứng quầy* — vẫn bác như trên. **Không phủ:** chương trình chạy `be/cmd/` (kế hoạch đổi
stack); ai được đọc `GET /debts` (`06-duong-tien.md`); nhập bù sổ giấy (`P3-11`).

### ADR-086 — Một hàm tính giá, gọi từ tính thử, menu và cửa ghi đơn; một cửa tạo lượt gọi cho cả năm kênh; cửa không bao giờ tự điền hay sửa tuỳ chọn

**Trạng thái:** Đã chốt 2026-10-06, **giao cho phiên** (task `P3-06`, bước 6/14 của pha 3; chủ repo giao
*"hãy đọc kĩ và làm yêu codex làm bạn kiểm tra"*). Claude thiết kế và viết test đỏ trước; Codex thi
công trong worktree riêng; Claude duyệt. Quyết định này **không sở hữu** luật giá — luật ở
`master_plan/shop-facts.md` §4.2–§4.8 — và không sở hữu tầng của `I-009` · `I-010` · `I-013` (của
`03-bao-ve-invariant.md`). Cách đọc hàm và chỗ trống: `docs/product/3-be/03-ham-gia.md`.

**Decision:**

1. **Một hàm tính giá** — `gia.Tinh` ở `be/internal/gia/`. Nó đọc menu **trong giao dịch của người gọi**,
   tại `now()` của giao dịch ấy, từ đúng các bảng của `03-luoc-do-menu-gia.md` §1, và trả giá dòng cùng
   ảnh chụp thành phần · tuỳ chọn đã tính. Ba đường gọi nó: **tính thử** (`POST /price-quotes`),
   **đọc menu** (`GET /menu` — giá của mọi tổ hợp hợp lệ, tính bằng chính hàm ấy) và **cửa tạo lượt
   gọi**. Không chỗ nào khác cộng giá; cửa ghi chép kết quả của hàm vào cột ảnh chụp và không có
   trường giá nào nhận từ người gọi (`I-013`).
2. **Một cửa tạo lượt gọi cho cả năm kênh** — `don/tao_luot_goi`, chủ của các ô *thêm dòng* vào
   `sales_order` · `order_line` · `order_line_component` · `order_line_option`. Đây là *"cửa tạo lượt
   gọi"* mà hàng `I-008` · `I-009` · `I-010` · `I-013` · `I-023` của `03-bao-ve-invariant.md` đều nói
   là **một**. `P3-06` dựng phần **giá** của cửa (tổ hợp, ngừng bán, ảnh chụp) và một lối vào duy nhất:
   lượt gọi người đứng quầy đặt hộ vào một phiên bàn đã có, lớp `quay`, **chưa có đường gọi HTTP**.
   `P3-07` · `P3-08` thêm phần **kênh** (mở phiên từ lượt gọi đầu, khách QR, bốn kênh ngoài bàn, dấu
   lần gửi, giờ bán và tạm dừng) vào **chính cửa này**; kênh nào cần một lớp quyền khác thì đổi lớp
   của cửa (lớp mới theo `02-vai-va-quyen.md` §2), **không** mở cửa thứ hai ghi các ô ấy.
3. **Cửa từ chối, không sửa hộ, không tự điền.** Mỗi nhóm tuỳ chọn *có mặt* trên một dòng phải có
   **đúng một** lựa chọn (`shop-facts.md` §4.6 luật 7), nhóm *không có mặt* thì không có lựa chọn nào
   (luật 3, đọc theo tập ở `option_group_prerequisite`); sai bất kỳ ⇒ cả yêu cầu bị từ chối
   (`option_combination_invalid`). Thiếu lựa chọn **không** được điền mặc định: mặc định *Thịt ·
   Thường* (luật 8) chưa có chỗ cất trong dữ liệu (`03-luoc-do-menu-gia.md` §5), và điền nó bằng tên
   lựa chọn viết trong code là bản thứ hai của sự thật — **F-059**. *Sửa đổi 2026-10-11 (T-169):* mặc định
   đã có chỗ cất (**ADR-094**); vế *cửa không tự điền* của điểm này giữ nguyên.
4. **Bốn cửa sửa menu của chủ quán**, lớp `chu_quan`: giá thành phần, phụ thu, số lượng của một thành
   phần trong suất, ngừng bán. Mỗi cửa **bắt buộc lý do** và khai nó cho trigger vết trong cùng giao
   dịch, nên mỗi lần sửa để lại *cái gì · bản trước · bản sau · ai · lúc nào* (`I-018` · `I-012` ·
   `I-011`) — **chặt hơn** chế độ mềm của **F-046** cho riêng bốn cửa này. **Không** cửa nào nhận giá
   của một suất (`architecture.md` §6.1) — lược đồ cũng không có ô ấy.
5. **Mã của lát:** `menu_item_not_found` · `menu_option_not_found` · `menu_component_not_found` ·
   `menu_item_component_not_found` (404) · `menu_item_discontinued` (409) ·
   `option_combination_invalid` (422). Dòng `x-constraint-errors` của bảng menu và bảng dòng đơn thành
   `internal` (cửa kiểm trước hoặc tự dựng giá trị); dòng `sales_order_*` **giữ `unreviewed`** cho
   lát dựng phần kênh xét.

**Why:**

- **Hai đường tính giá là cách chắc nhất để khách thấy một số, quầy thu số khác** — tên của chính
  `P3-06`. Gọi chung một hàm thì hai con số chỉ khác được khi menu đổi giữa hai lần gọi, và khi ấy
  con số của đơn là con số đúng tại mốc của nó (`I-009`).
- **Một cửa tạo lượt gọi, không phải mỗi kênh một cửa:** luật *mỗi ô đúng một cửa* (**ADR-082**) và
  năm hàng của pha 1 cùng nói *một cửa*; năm cửa ghi dòng đơn là năm chỗ phải nhớ gọi đúng hàm giá.
- **Dựng phần giá trước phần kênh, không dựng đường gọi HTTP:** hình request trên dây (phiên mở từ
  lượt gọi đầu — `05-vong-doi.md` §5.3; khách mang mã — `I-023`; dấu lần gửi — `I-024`) là của
  `P3-07` · `P3-08`; chốt nó ở đây là viết hộ lát sau. Không có chương trình chạy nào (`be/cmd/` chờ
  **U-075**), nên cửa chưa xét giờ bán không mở được cho ai.
- **Từ chối chứ không điền mặc định:** `I-010` cấm *thêm* tuỳ chọn để biến yêu cầu thành hợp lệ; một
  dòng thiếu nhân mà cửa tự thêm *Thịt* là đúng hình ấy khi cửa không đọc được mặc định từ dữ liệu.

**Rejected alternatives:**

- *Mỗi kênh một cửa ghi đơn, cùng gọi `gia.Tinh`.* Bác: hai cửa chung một ô (**ADR-082** điểm 1), và
  *"cùng gọi"* chỉ còn là quy ước.
- *Hàm giá viết bằng hàm SQL trong một migration.* Bác ở bước này: hàm của pha 2 là *chỗ cất*, không
  phải luật (`03-luoc-do-menu-gia.md` — *hàm tính giá là đầu ra của pha 3*); và lời từ chối của
  `I-010` cần mã theo dòng, việc của cửa.
- *Điền mặc định Thịt · Thường theo tên lựa chọn.* Bác: xem *Why* thứ tư và **F-059**.
- *Trả FE bảng phụ thu để FE tự cộng.* Bác: `01-hop-dong-api.md` §5 — FE nhận kết quả, không nhận công
  thức; menu trả giá của từng tổ hợp.
- *Dựng luôn `POST /orders` cho quầy.* Bác: xem *Why* thứ ba.

**Giới hạn có tên:** cửa tạo lượt gọi chưa xét giờ bán · tạm dừng (`I-008`, `P3-08` · `P3-12`), chưa
xét dấu lần gửi trùng (`I-024`, `P3-07`), chưa có lối vào của khách QR và bốn kênh ngoài bàn; lời nhắc
*đang trong giờ bán* trước khi đổi thành phần (`I-011`) là của pha 4 và cần nguồn giờ bán của cửa
`I-008`; thêm · bỏ một thành phần của suất, đổi tên món, bán lại món đã ngừng chưa có cửa.

**Applies to:** `P3-06`…`P3-08`; `be/internal/gia/` · `be/internal/don/` · `be/internal/menu/`;
`docs/product/3-be/03-ham-gia.md` · `openapi.yaml` · `02-vai-va-quyen.md`; **F-059** · **F-046**.

### ADR-087 — Luồng tại bàn: cửa tạo lượt gọi tìm phiên từ bàn; mỗi cột trạng thái một cửa chuyển chạy trong giao dịch của cửa gọi; đóng phiên và ghi hoá đơn là một cửa, một giao dịch

**Trạng thái:** Đã chốt 2026-10-06, **giao cho phiên** (task `P3-07`, bước 7/14 của pha 3; chủ repo giao
*"hãy đọc kĩ và làm yêu cầu codex làm bạn kiểm tra"*). Claude thiết kế và viết test đỏ trước; Codex thi
công trong worktree riêng; Claude duyệt. Quyết định này **không sở hữu** vòng đời — bảng ở
`docs/product/0-ba/ban-hang/05-vong-doi.md` §5.2 · §5.3 — và không sở hữu tầng của `I-001` `I-002` `I-003`
`I-006` `I-016` `I-017` `I-024` (của `03-bao-ve-invariant.md`). Đường gọi và mã: `openapi.yaml`; cách đọc
lát: `docs/product/3-be/04-luong-tai-ban.md`.

**Decision:**

1. **Người gọi không chọn đơn vị tính tiền.** Lượt gọi tại bàn mang **bàn** (người đứng quầy) hoặc
   **mã QR** (khách), không mang phiên; cửa `don/tao_luot_goi` tìm phiên chưa đóng của bàn ấy và gắn lượt
   gọi vào đó (`I-002` tầng 3 · `I-006` tầng 3). Bàn chưa có phiên ⇒ cửa mở phiên ở **chính** lượt gọi
   ấy (`05-vong-doi.md` §5.3 dòng đầu). Hai lượt gọi đầu chen nhau ở một bàn trống: **không** kiểm *"bàn
   đã có phiên chưa"* rồi mới ghi — chỉ mục `table_session_member_one_unpaid_session_key` (`I-001` tầng 1)
   từ chối lần ghi thứ hai, và cửa **chạy lại** cả giao dịch, lần sau tìm thấy phiên vừa mở. Bàn mà phiên
   gần nhất đã đóng và chưa dọn ⇒ từ chối `dining_table_needs_cleaning` (`I-003` tầng 3: không dòng nào
   của §5.3 đi từ *Bàn cần dọn* tới *Mở*).
2. **Dấu lần gửi tra trước mọi điều kiện của việc tạo đơn** (`I-024`, **ADR-061**): sau lớp quyền, cửa tìm
   đơn mang dấu ấy; có thì so **nội dung yêu cầu** (bàn hoặc mã, từng dòng: món · số suất · tập lựa chọn
   · dấu đem về) — khớp ⇒ trả đúng đơn ấy với trạng thái hiện tại, khác ⇒ `submission_code_conflict`. Hai
   lần gửi cùng dấu chen nhau: ràng buộc `sales_order_submission_code_key` từ chối lần sau, cửa chạy lại
   và đi đường trả lại đơn. **Quyền đứng trước dấu**: một lần gửi lại của người đã rời quầy, hay của khách
   cầm mã đã bị thay, bị từ chối như một lần gửi mới — giới hạn có tên, không phải đường mất đơn (đơn
   đã có vẫn nằm trong phiên).
3. **Mỗi cột trạng thái đúng một cửa chuyển** (`I-016`; **ADR-082** điểm 1 đã gọi tên *cửa chuyển trạng
   thái*): `vongdoi/chuyen_don` sở hữu ô sửa `sales_order.status`; `vongdoi/chuyen_phien` sở hữu ô sửa
   `table_session.status` và `table_session_member.session_closed` (bản soi phải đổi cùng lệnh đóng). Hai
   cửa này **không có lối vào riêng**: chúng chạy **trong giao dịch** của cửa gọi (tạo lượt gọi, duyệt,
   từ chối, tính tiền, đóng), khoá dòng, tra bảng (nguồn, đích) của đúng vòng đời rồi mới ghi; cặp ngoài
   bảng ⇒ `order_transition_not_allowed` · `table_session_transition_not_allowed`. Lớp quyền của chúng là
   lớp mới `theo_cua_goi`: `authz.Run` **từ chối** chạy một cửa mang lớp ấy như một lối vào. Bảng (nguồn,
   đích) trong code là bản thứ hai của §5.2 · §5.3, nên test **đọc lúc chạy** hai bảng ấy cùng bảng tên → mã
   của `02-luoc-do-ban-hang.md` §4 và đỏ khi hai bên lệch.
4. **Trạng thái đầu của đơn do kênh quyết, ghi thẳng lúc tạo.** *Mới* là một khoảnh khắc (§5.2): cửa tra
   hai dòng *Mới → …* theo kênh và ghi luôn trạng thái đích — đặt hộ ⇒ *Đã xác nhận*, khách QR ⇒ *Chờ xác
   nhận*. Đơn đặt hộ của `P3-06` từng dừng ở *Mới* vì phần kênh chưa có; test của `P3-06` đổi điều kiện ấy
   **có chủ ý** ở lát này.
5. **Chuyển trạng thái do người bấm để lại vết**: cửa chuyển khai lý do (mã cửa và cặp chuyển) cho trigger
   vết đúng quanh câu sửa của mình rồi gỡ ngay, nên mỗi lần chuyển có *bản trước · bản sau · người · lúc*
   — nguyên liệu của phép đối chiếu `I-016` — mà các câu thêm dòng con trong cùng giao dịch không sinh vết
   thừa (**ADR-081**). Chuyển do **khách** kích (*Chờ thanh toán → Đang phục vụ* khi khách quét QR gọi thêm)
   không có người để ghi: nó đi **không vết**, chế độ mềm — **F-060**.
6. **Đóng phiên là một cửa, một giao dịch** — `hoadon/dong`, lớp `quay`, chủ ô thêm dòng vào `bill`
   (`I-017` tầng 2). Thứ tự, bên trong một giao dịch: khoá phiên → phiên phải ở *Chờ thanh toán* → khoá
   **mọi** đơn của phiên (mọi bàn của nhóm ghép, vì đơn gắn phiên) → còn đơn chưa *Hoàn thành* / *Huỷ* ⇒
   `table_session_has_open_orders` → cộng thành tiền mọi dòng của mọi đơn không Huỷ (`I-002`: hoá đơn
   cộng lại từ lượt gọi, không nhận con số từ người gọi) → ghi hoá đơn với phần tiền người gọi khai →
   chuyển phiên sang *Đã đóng* qua `vongdoi/chuyen_phien`. **Tiền chưa thu không chặn**: khai nợ kèm tên
   người nợ là đường chính thức (§5.3, `I-017` vế ba); ràng buộc của `bill` giữ *phần tiền cộng đúng số
   phải trả* và *có nợ ⟺ có tên* ở tầng 1, cửa dịch tên của chúng ra `payment_parts_mismatch` ·
   `debtor_name_mismatch`. Mọi cửa ghi vào một phiên khoá **dòng phiên trước, rồi tới đơn** — cùng một thứ
   tự để đóng và gọi thêm chen nhau thì một bên chờ bên kia, không bên nào đọc trạng thái cũ.
   Cửa này mang tên **hoá đơn**, không mang tên phiên: đơn lẻ Hoàn thành cũng phải có hoá đơn
   (`sales_order_bill_fkey`), và ô thêm dòng vào `bill` chỉ được một cửa — `P3-09` thêm nhánh đơn lẻ, giảm
   giá (**U-058**) và nhập bù vào **chính** cửa này.
7. **Dọn bàn**: cửa `ban/da_don` sở hữu ô sửa `table_session_member.cleaned_at`, chỉ cho dòng mà phiên đã
   đóng và chưa dọn (`I-003`); khác thế ⇒ `dining_table_not_needing_cleaning`. Trạng thái của cái bàn
   (*empty* · *in_session* · *needs_cleaning*) **đọc ra** từ chi tiết bằng một câu đọc dùng chung cho
   `GET /dining-tables` và cho kiểm tra *bàn cần dọn* của cửa tạo lượt gọi — không cột nào cất nó
   (`02-luoc-do-ban-hang.md` §3). Lớp của cửa là lớp mới `nguoi_quan`: **một người của quán đã xác định
   được**. Lý do: §5.3 giao việc này cho *người canh & dọn* ở trạm `don_ban`, nhưng bốn trạm ngoài quầy
   **không** ghi mốc ai đứng đâu (**U-055**), nên máy không kiểm được chỗ đứng ấy; lớp yếu nhất kiểm được
   là *có người*, và vết của lần dọn mang người ấy. Đây là **suy luận của phiên**, không phải lời chủ quán.
8. **Khách QR mang mã, không mang bàn** (`02-vai-va-quyen.md` §1 câu 5): cửa tạo lượt gọi đổi lớp từ
   `quay` sang lớp mới `quay_hoac_ma_ban` — qua khi người bấm đang đứng quầy, **hoặc** không có người và
   yêu cầu mang một mã đang hiện hành (bàn tra từ mã tại mốc giao dịch, `I-023`). Đây là cách **ADR-086**
   điểm 2 đã hẹn (*đổi lớp của cửa, không mở cửa thứ hai*). Yêu cầu của khách mang định danh bàn, hay yêu
   cầu đặt hộ mang định danh phiên ⇒ `invalid_request` với `field`, không dùng.

**Why:**

- **Phiên do cửa tìm, không do người gọi chọn** là đúng câu tầng 3 của `I-002` (*chỉ một cửa ghi quyết định
  một lượt gọi thuộc đơn vị tính tiền nào*); nhận một định danh phiên từ máy gửi là để máy gửi quyết.
- **Để tầng 1 từ chối rồi chạy lại** thay vì *đọc rồi ghi* — đúng cái bẫy của entry `P3-07` và lý lẽ của
  `I-024`: kiểm trước thua đúng ca hai máy bấm cùng lúc.
- **Cửa chuyển không lối vào riêng**: luật *mỗi ô một cửa* buộc mọi lần đổi `status` đi qua một chỗ, mà
  lần đổi ấy xảy ra **giữa** việc của một cửa khác (duyệt đổi đơn *và* phiên; gọi thêm đổi phiên). Một cửa
  có lối vào riêng mà các cửa kia gọi qua HTTP thì tách một giao dịch làm hai — đúng thứ `I-017` cấm.
- **Đóng phiên và ghi hoá đơn không tách được**: lược đồ đã buộc *phiên Đã đóng ⟺ có hoá đơn* bằng hai
  khoá ngoại hoãn (`table_session_bill_fkey` · `bill_table_session_fkey`); hai cửa thì cả hai đều phải
  ghi cả hai ô.

**Rejected alternatives:**

- *Một cửa `phien/mo` riêng trước lượt gọi đầu.* Bác: §5.3 mở phiên **bằng** lượt gọi đầu; một phiên mở
  mà chưa có lượt gọi là một trạng thái §5 không có, và hai cửa cùng thêm dòng `table_session_member`.
- *Ghi `new` rồi sửa sang trạng thái theo kênh trong cùng giao dịch.* Bác: lần sửa ấy mang người của
  giao dịch, mà khách QR không có người — vết hoặc thiếu người (bị từ chối), hoặc phải tắt riêng cho khách;
  hai dòng *Mới → …* là việc của hệ thống trong cùng khoảnh khắc tạo.
- *Cửa đóng nhận `due_vnd` từ quầy.* Bác: `I-002` và `01-hop-dong-api.md` §5 — FE không cộng tiền.
- *Lớp `quay` cho cửa dọn bàn.* Bác: bắt người canh & dọn chạy ra quầy, hay bắt quầy bấm thay, là đổi luật
  §5.3 bằng một lựa chọn kỹ thuật.

**Giới hạn có tên:** **cửa ghép bàn chưa dựng** — nó thêm dòng `table_session_member`, ô đã thuộc cửa tạo
lượt gọi; chọn cửa nào sở hữu ô ấy (gộp ghép vào một cửa *bàn vào phiên* hay chuyển ô sang cửa ghép) để
lát dựng ghép bàn quyết, có ADR; test của lát này dựng nhóm ghép bằng tay. Duyệt đơn **chưa** nổ việc trạm
và đơn chưa đi được tới *Đang thực hiện* · *Hoàn thành* (`P3-10`); huỷ đơn đã xác nhận trở đi chưa có cửa
(`P3-09` hoàn tiền · `P3-10` phần đã làm). Chuyển do khách kích không vết — **F-060**. Lần gửi lại sau khi
rời quầy / sau khi mã bị thay bị từ chối (điểm 2).

**Applies to:** `P3-07`…`P3-10`; `be/internal/don/` · `be/internal/vongdoi/` · `be/internal/phien/` ·
`be/internal/hoadon/` · `be/internal/ban/` · `be/internal/authz/`; `docs/product/3-be/04-luong-tai-ban.md` ·
`openapi.yaml` · `02-vai-va-quyen.md`; **F-060** · **F-046** · **U-055**.

### ADR-088 — Luồng ngoài bàn: ba kênh không gắn bàn qua chính cửa tạo lượt gọi; cửa xét I-008 cho cả năm kênh sau dấu lần gửi; cửa rời quán không đoán S-6

**Trạng thái:** Đã chốt 2026-10-09, **giao cho phiên** (task `P3-08`, bước 8/14 của pha 3; chủ repo giao
*"hãy đọc kĩ va làm yêu cầu codex làm bạn kiểm tra"*). Claude thiết kế và viết test đỏ trước; Codex thi
công trong worktree riêng; Claude duyệt. Quyết định này **không sở hữu** mức liên hệ tối thiểu
(`master_plan/shop-facts.md` §6.5, ràng buộc ở migration bước `lien_he_don_mang_di`), giờ bán
(`shop-facts.md` §1), vòng đời (`05-vong-doi.md` §5.2), hay tầng của `I-007` `I-008` `I-022` `I-024`
(của `03-bao-ve-invariant.md`). Đường gọi và mã: `openapi.yaml`; cách đọc lát:
`docs/product/3-be/05-luong-mang-di.md`.

**Decision:**

1. **Không mở cửa thứ hai.** `delivery` · `pickup` (khách tự gửi trên web) và `phone_preorder` (người
   đứng quầy nhập hộ) đi qua **chính** cửa `don/tao_luot_goi` (**ADR-086** điểm 2), bằng hai đường gọi:
   `POST /online-orders` (khách, không người) và `POST /phone-orders` (người). Lớp của cửa đổi từ
   `quay_hoac_ma_ban` thành **`quay_hoac_khach`**: người đang đứng quầy; hoặc không người mà mang mã QR
   hiện hành; hoặc không người là khách web gửi đơn `delivery` / `pickup`. Hai kênh web được mở cho
   người lạ vì đó là luật kênh — *khách tự bấm trên web* (`02-kenh-ban.md`) — và chính vì thế chúng phải
   qua quầy duyệt (`shop-facts.md` §6.2). Đơn hotline đi nhánh người đứng quầy: `05-vong-doi.md` §5.2
   dòng đầu ghi *người đứng quầy* nhập đơn hotline.
2. **Thiếu liên hệ là thiếu trường bắt buộc.** Đường gọi kiểm hình trước quyền: số điện thoại, địa chỉ khi
   giao tận nơi, giờ cần hàng khi tới lấy hoặc hotline, cách trao hàng của hotline — thiếu hay chỉ có
   khoảng trắng ⇒ `invalid_request` kèm tên trường. Tầng 1 (năm ràng buộc trên `sales_order`) vẫn là chỗ
   giữ thật; cửa không để database từ chối theo chúng, nên năm dòng ấy là `internal`. Cửa đòi **đúng** mức
   §6.5, không hơn (vế ngược của `I-022`): tên, ghi chú, giờ cần hàng của đơn giao không chặn.
3. **Thứ tự trong cửa: hình → quyền → dấu → I-008 → kênh → giá → ghi.** Dấu đứng trước I-008 vì lần gửi
   lại không tạo đơn mới (`I-024` tầng 3, **ADR-061**): gửi lại lúc đã tạm dừng hay đã hết giờ vẫn nhận
   lại đơn cũ. I-008 xét ba điều kiện **theo thứ tự, dừng ở cái đầu tiên chặn** — tạm dừng
   (`order_intake_pause`, khoảng `[)`) ⇒ `order_intake_paused`; ngoài giờ bán, hai đầu tính là trong giờ
   như `db/reconcile/i008.sql` tập 1 ⇒ `outside_selling_hours`; quán mù (`shop_blind_spell`, `[)`), chỉ ba
   kênh khách tự bấm ⇒ `shop_not_seeing_orders`. Áp cho **cả năm** kênh, kể cả hai kênh tại bàn của
   `P3-07`: `I-008` nói *không đơn nào*, và tập 1 · 2 của phép đối chiếu đọc mọi đơn. I-008 đứng trước mọi
   lần đọc hay mở phiên bàn, nên lời từ chối không ghi dòng nào.
4. **Mốc là `now()` của giao dịch, qua một đồng hồ test thay được.** Mốc xét giờ bán phải là mốc ghi
   `created_at` — cùng một `now()` — không phải đồng hồ của máy gửi (`02-thoi-gian-ngay-ban.md` §3, *bẫy*
   của entry `P3-08`). Cửa đọc nó qua `don.DongHo`; bản thật trả `now()` của chính giao dịch, test giữ
   điều ấy, và mọi test khác thay nó bằng một mốc cố định. Giờ mở và giờ đóng là hằng trong code, trỏ
   `shop-facts.md` §1; test đọc shop-facts lúc chạy nên hai bản lệch là đỏ (cùng cách bảng chuyển của
   **ADR-087** điểm 3). Giờ cần hàng khách gửi lên bị cắt về micro giây ngay lúc đọc — độ chính xác
   của cột — để lần gửi lại so đúng mốc đã ghi (thêm lúc duyệt, 2026-10-09; Codex nêu ca nano giây).
5. **Cửa đọc khoảng quán mù đã có chỗ cất, không phát hiện nó.** Entry `P3-08` bước 5 giao vế *mất kết
   nối* cho `P3-12`; phần của `P3-12` là cách máy biết quán mù và cửa ghi khoảng mù. Bảng
   `shop_blind_spell` đã có từ **ADR-078**, và mệnh đề chỉ đòi *một khi hệ thống đã xác định quán đang mù,
   cửa phải chặn đúng ba kênh* — nên chỗ nối đúng nhất là cửa **đọc** bảng ấy ngay từ lát này. `P3-12`
   không phải sửa cửa tạo lượt gọi, chỉ phải ghi khoảng.
6. **Cửa rời quán `don/roi_quan`** (lớp `quay`): đơn giao tận nơi *Đang thực hiện → Đang giao*, do người
   đứng quầy bấm lúc đơn rời quán (`05-vong-doi.md` §5.2, `shop-facts.md` §6.7, U-023 đã đóng). Đơn tới
   lấy, đơn tại bàn, đơn chưa *Đang thực hiện* ⇒ `order_transition_not_allowed`.
7. **S-6 bị từ chối kèm mã, không đoán.** Suy luận S-6 (`shop-facts.md` §7.2) đặt mốc *"đã ra bàn"* của đơn
   giao vào **đúng** lần bấm rời quán. Nếu đơn còn một việc trạm chưa *served* thì cửa rời quán buộc phải
   chọn: tự ghi *đã ra bàn* (theo suy luận) hay để nguyên (theo cách đọc ngược — *tới tay khách*). Cửa
   không chọn: còn việc chưa ra bàn ⇒ `delivery_served_mark_undecided`, không đổi gì; không còn ⇒ chuyển
   bình thường. Cửa **không bao giờ** ghi `station_job`. Hệ quả nói thẳng: khi `P3-10` nổ việc trạm, đơn
   giao sẽ không rời quán được qua máy cho tới khi chủ quán trả lời S-6 — đó là giá của việc không đoán, và
   là lý do câu ấy phải được hỏi trước `P3-10`.

**Why:**

- **Một cửa cho năm kênh** giữ đúng một chỗ xét I-008, một chỗ tra dấu và một hàm giá — ba kênh thêm một
  cửa thì có hai chỗ phải nhớ thứ tự tạm dừng → giờ bán → quán mù.
- **Dấu trước I-008** là câu của `03-bao-ve-invariant.md` hàng `I-024`; đặt I-008 trước thì một khách mất
  mạng gửi lại lúc 11:00:05 nhận lời *hết giờ* cho một đơn quán đã nhận.
- **Đồng hồ thay được** là cách duy nhất để test giờ bán tất định mà không đổi `now()` của PostgreSQL;
  bản thật vẫn là `now()`, và một test giữ điều ấy.

**Rejected alternatives:**

- *Một cửa `don/tao_don_mang_di` riêng.* Bác — **ADR-086** điểm 2 đã hẹn đổi lớp, không mở cửa thứ hai.
- *Để database từ chối thiếu liên hệ và dịch tên ràng buộc ra một mã.* Bác: lời từ chối của ràng buộc
  không mang tên trường, nên FE không biết ô nào thiếu; thiếu trường bắt buộc đã có mã `invalid_request`
  kèm `field` (`01-hop-dong-api.md` §3).
- *Chỉ xét I-008 ở ba kênh ngoài bàn.* Bác: `I-008` nói *không đơn nào*; tập 1 · 2 của phép đối chiếu
  đọc cả đơn tại bàn.
- *Mốc xét giờ bán lấy từ Go (`time.Now()`).* Bác: hai đồng hồ — Go và database — là đúng thứ §3 của
  `02-thoi-gian-ngay-ban.md` cấm; đơn tạo lúc 11:00:00.4 có thể qua bên này mà rơi ngoài giờ bên kia.
- *Cửa rời quán tự ghi "đã ra bàn" cho mọi việc trạm của đơn.* Bác — đó là S-6 đọc thành luật.

**Giới hạn có tên:** cửa bật · tắt **tạm dừng nhận đơn** chưa có — *ai bấm* chưa có lời
(`architecture.md` §7 dòng *Hết nguyên liệu → tạm dừng nhận đơn*), khoảng tạm dừng hôm nay chỉ ghi tay ở
database; **phát hiện quán mù** và cửa ghi khoảng mù — `P3-12`; **Hoàn thành** của đơn lẻ cần hoá đơn đơn
lẻ (`sales_order_bill_fkey`) — `P3-09` · `P3-10`; giới hạn *đặt trước tối đa một ngày* (U-036) và giờ cần
hàng ở quá khứ — cửa không xét, chưa có luật cho máy; **đường đọc** *quán đang nhận đơn không* cho web
(`shop-facts.md` §6 quy tắc 8) chưa có.

**Applies to:** `P3-08`…`P3-12`; `be/internal/don/` · `be/internal/authz/` · `be/internal/apierr/`;
`docs/product/3-be/05-luong-mang-di.md` · `openapi.yaml` · `02-vai-va-quyen.md`; **S-6** · **ADR-078**.

**Sửa đổi 2026-11-04 (T-223, Claude thiết kế; lời quán của chủ repo) — thay điểm 7.** S-6 có lời 2026-10-21
(mốc *"đã ra bàn"* của đơn giao = lúc rời quán) và chủ repo chọn 2026-11-04 *"Từ chối rời quán"* khi bếp còn
món chưa làm xong (`shop-facts.md` §7.2 · nhật ký lời). Cửa `don/roi_quan`, sau khoá đơn và kiểm cặp chuyển:
(a) khoá **mọi** `station_job` của đơn `FOR UPDATE` theo id (thứ tự phiên → đơn → việc của
`07-san-xuat-theo-me.md` §3; đơn giao không có phiên); (b) còn việc `pending` ⇒ **`delivery_jobs_not_made`**
409, không đổi gì; (c) mỗi việc `made` ⇒ `served` qua `vongdoi.ChuyenViec` trong cùng giao dịch, vết mang
người quầy; `served` · `cancelled` · `discarded` để nguyên; (d) rồi `vongdoi.ChuyenDon(..., "delivering")`.
Mã `delivery_served_mark_undecided` bỏ khỏi hợp đồng (chỗ hỏi đã đóng); hợp đồng 0.60.0 → 0.61.0. Cửa vẫn
**không sở hữu** ô ghi nào: `station_job.status` vẫn chỉ `vongdoi/chuyen_viec` ghi, như cửa `sanxuat/ra_ban`.
*Suy ra của Claude, nằm trong câu hỏi chủ repo đã chọn:* việc đã huỷ/bỏ không chặn đơn rời quán. *Phiên
chọn (không phải lời quán):* tên mã mới; lời từ chối không kê từng món — quầy xem món nào chưa làm trên bảng
sản xuất, vì hình lỗi chung (`apierr.Error`) chỉ có `code` · `field`. *Không đổi:* cửa `sanxuat/ra_ban` vẫn
nhận đơn giao trước khi rời quán. *Bác:* (i) giữ tên cũ — tên nói *chưa có lời*, nay sai nghĩa; (ii) ghi
`served` cả việc `pending` — chủ repo đã bác; (iii) câu `UPDATE` riêng dưới `sql/roi_quan/` — thành cửa thứ
hai ghi `station_job.status` (Gate 1f, ADR-082).

---

### ADR-089 — Đường tiền: mỗi lần tiền đổi tay một cửa có người; một đồng hồ cho ngày bán; cửa đóng ngày không đóng ngày lệch; không ghi tiền vào ngày đã ký

**Trạng thái:** Đã chốt 2026-10-09, **giao cho phiên** (task `P3-09`, bước 9/14 của pha 3; chủ repo giao
*"hãy đọc kĩ và làm yêu cầu codex làm"*). Claude thiết kế và viết test đỏ trước; Codex thi công trong
worktree riêng; Claude duyệt và tích hợp. Quyết định này **không sở hữu** chỗ cất (`04-luoc-do-duong-tien.md`
và migration — lát này không thêm migration), công thức đối soát (`architecture.md` §6.4, `I-021`), hay tầng
của `I-005` `I-012` `I-014` `I-015` `I-021` (`03-bao-ve-invariant.md`). Đường gọi và mã: `openapi.yaml`; cách
đọc lát: `docs/product/3-be/06-duong-tien.md`.

**Context:**
`P3-07` dựng cửa đóng phiên ghi hoá đơn có thu chia phương thức và nợ (`hoadon/dong`). Mọi đường tiền còn
lại chưa có cửa: hoá đơn của đơn lẻ (lược đồ buộc đơn lẻ *Hoàn thành* phải có hoá đơn —
`sales_order_bill_fkey`), trả trước và trả lại trả trước (chuỗi số dư `prepayment_use`), hoàn tiền, thu nợ
dần (chuỗi **ADR-075**), tiền đầu két, số đếm két và dấu đối soát xong (**ADR-079**). Ngưỡng 0đ
(`shop-facts.md` §6.10) chỉ chạy được khi **mọi** đồng tiền vào hay ra két đi qua một cửa mang người
(`I-012`), và mọi dòng của cùng một ngày mang **cùng** ngày bán.

**Decision:**

1. **Mười ba cửa, ba gói; mỗi ô ghi đúng một cửa (ADR-082).** Cửa có lối vào — mỗi lần tiền đổi tay một
   cửa: `hoadon/dong` (đã có), **`trao_tai_quay`** (đơn tới lấy — `pickup`, và `phone_preorder` trao tại quán —
   từ *Đang thực hiện* tới *Hoàn thành*, lớp `quay`), **`giao_xong`** (đơn giao tận nơi từ *Đang giao* tới
   *Hoàn thành* — người đi giao bấm *đã giao + đã thu tiền*, lớp `nguoi_quan`, `shop-facts.md` §6.7, lời đóng
   U-057), **`hoan`** (hoàn cho một hoá đơn, lớp `quay`, §6.4), **`thu_no`** (một lần trả của chuỗi **ADR-075**,
   lớp `quay`, §6.14), **`tra_lai`** (trả lại phần trả trước chưa thành doanh thu, lớp `quay`, §6.4 · **ADR-059**);
   `tratruoc/` **`nhan`** (POS xác nhận đã nhận tiền, lớp `quay`, §6.3); `ket/` **`khai_dau_ket`** · **`dem`** ·
   **`doi_soat_xong`**, lớp mới **`quay_hoac_chu_quan`**. Ba ô có nhiều cửa vào cần chúng nên câu ghi nằm ở
   **cửa không lối vào** (`theo_cua_goi`, khuôn `vongdoi/chuyen_don` của **ADR-087** điểm 3), chạy trong giao
   dịch của cửa gọi: **`hoadon/ghi`** thêm `bill` (gọi từ `dong` · `trao_tai_quay` · `giao_xong`);
   **`hoadon/ghi_hoan`** thêm `refund` (gọi từ `hoan` · `tra_lai`); **`tratruoc/dung`** thêm `prepayment_use`
   (gọi từ `hoadon/ghi` khi hoá đơn có phần trả trước, và từ `hoadon/tra_lai`). `tra_lai` ở gói `hoadon` để
   chỉ có một chiều phụ thuộc `hoadon → tratruoc` (Go không cho hai gói import lẫn nhau). Cửa có lối vào của ba ô ấy chỉ đọc,
   khoá và xét; nó không mang câu ghi của ô ấy. Mỗi cửa một thư mục `sql/<cửa>/` (`QC-13`), một dòng ma trận,
   một `authz.Door`. *Sửa đổi 2026-10-09 (cùng ngày, trước khi có dòng code nào):* bản đầu để ba cửa cùng thêm
   `bill` — Codex dừng ở Gate 1f, đúng; bản thứ hai để `tra_lai` ở `tratruoc` gây vòng import — Codex dừng, đúng.
2. **Hoá đơn đơn lẻ = tổng dòng đơn, và chuyển đơn sang *Hoàn thành* trong cùng giao dịch** qua
   `vongdoi.ChuyenDon`. Đơn trao tại quầy phải không còn việc trạm chưa ra bàn (`05-vong-doi.md` §5.2 dòng
   *Đang thực hiện → Hoàn thành*), không thì `order_jobs_not_served`. Đơn giao tận nơi chỉ đi `giao_xong`,
   đơn trao tại quầy chỉ đi `trao_tai_quay`; đi nhầm ⇒ `order_handover_mismatch`. Phần trả trước dùng cho
   hoá đơn do **người bấm khai** (`prepaid_cash_vnd` · `prepaid_transfer_vnd`), cửa nối đúng một mắt chuỗi;
   cửa **không tự chia** số dư — phần dư đi `tra_lai` khi POS quyết.
3. **Một đồng hồ cho ngày bán.** Gói `ngayban` giữ `DongHo` (bản thật: `now()` của chính giao dịch; chỉ
   test thay, như `don.DongHo` của **ADR-088** điểm 4). Mọi cửa ghi tiền ghi `booked_at` bằng mốc ấy và
   `sale_date` bằng ngày lịch của nó theo múi giờ của quán (`QD-31` · `QD-32`) — **tường minh**, không để
   mặc định của cột. Lý do: một ngày bán giả phải dựng được trọn trong test mà không chạm ngày thật, và
   mọi phần của một lần thu chung một mốc (`YC-19`) dù cửa nào ghi.
4. **Không cửa nào ghi tiền vào một ngày đã ký.** Mọi cửa ghi tiền xét `reconciled_day` của ngày bán mình
   sắp ghi, trong cùng giao dịch, có ⇒ `sale_day_reconciled`, không ghi gì. Đây là phần tầng 3 của
   *doanh thu ngày đã đối soát không bao giờ đổi* (`shop-facts.md` §6.4, `I-014`): **thay cho** chụp con
   số vào dấu — `I-014` tập 6 vẫn không có câu, và một lần sửa tay ngoài cửa vẫn không bị bắt (tầng 4,
   ghi ở `09-doi-chieu-bat-bien.md`). *Suy ra, không phải lời chủ quán:* việc tiền xảy ra sau lúc ký mà
   cùng ngày lịch thì chờ sang ngày sau mới ghi được.
5. **Cửa đóng ngày tính phép trừ két, và không đóng ngày lệch.** Thứ tự xét: có số đếm **và** tiền đầu
   két ⇒ không thì `cash_day_incomplete`; chưa có dấu ⇒ không thì `sale_day_already_reconciled`; không
   còn lượt sổ giấy chưa nhập (**ADR-037**) ⇒ không thì `paper_entries_pending`; không có khoản chi mà
   ngày khai khác ngày ghi chạm ngày ấy (**U-072**, **ADR-079** điểm 5) ⇒ không thì
   `cash_day_expense_date_undecided`; két − tiền đầu két = vế phải ⇒ không thì `cash_day_not_balanced`.
   Vế cuối là `architecture.md` §6.4 luật 3 (*không có nút "đóng ca dù lệch"*) đọc cho tới khi **U-073**
   có lời — cửa không chọn hộ chủ quán phần *đã tìm ra lý do*. Đường đọc
   `GET /sale-days/{sale_date}/cash-reconciliation` trả bốn con số của cùng phép tính.
6. **Phép trừ két ở cửa là bản thứ hai của `pg_temp.ket_ngay`** (`db/reconcile/prelude.sql`), có chủ ý: cửa
   chạy bằng vai ghi trong giao dịch, bộ đối chiếu chạy sau giờ đóng bằng hàm tạm. Chúng được giữ bằng nhau
   bằng **test**, không bằng lời hứa: test dựng một ngày đủ mọi hạng tử qua cửa, nạp prelude bằng
   `scripts/reconcile.sh --emit-prelude` và so hai con số; cài một lần thu ghi nhầm phương thức thì cả hai
   cùng kêu đúng một số.
7. **Hai thao tác chờ lời bị từ chối kèm mã.** Giảm giá cả đơn (`discount_vnd` > 0 ở ba cửa đóng) ⇒
   `order_discount_undecided` (**U-058**); nợ trên hoá đơn đơn lẻ ⇒ `standalone_debt_undecided` (**U-076**).
   Không ghi gì.
8. **Lớp `quay_hoac_chu_quan`** cho ba cửa của két: `shop-facts.md` §6.27 — *POS hoặc chủ quán* chấm con số
   của ngày cuối buổi; **ADR-079** đọc số đếm cùng nguồn. *Suy ra:* khai tiền đầu két cũng thuộc lớp ấy — chủ
   quán bỏ tiền cho POS (§8.5), không lời nào nói ai gõ con số.
9. **Không làm ở lát này:** huỷ đơn từ *Đã xác nhận* trở đi (cùng lượt với việc trạm và bánh làm sai — `P3-10`;
   trả lại trả trước của đơn huỷ đi `tra_lai`); sửa một dòng tiền đã ghi và sửa tiền đầu két (cửa cập nhật có
   lý do — `P3-11`); nhập bù sổ giấy (`P3-11`); khoản chi của `I-029` (`P2A-05`); tin nhắn báo có (`I-015`
   tập 5, chưa có chỗ cất).

**Sửa đổi 2026-10-09 (T-140 — lời chủ quán đóng U-072 · U-073 · U-076, ghi ở T-139; Claude thiết kế, Codex
thi công).** Ba vế của điểm 5, 7, 8 đổi theo lời; phần còn lại đứng nguyên.
- *Điểm 7, vế nợ (U-076):* đơn lẻ **được nợ** ở cả hai cửa trao — quầy (`trao_tai_quay`) và người đi giao
  tại chỗ khách (`giao_xong`). Nợ dương đòi `debtor_name` như nợ tại bàn **và** một ghi chú không rỗng
  (`debt_note`) — thiếu ⇒ `debt_note_required` (422); ghi chú mà không nợ ⇒ `invalid_request` field
  `debt_note`. Database giữ cùng luật ở tầng 1 bằng một migration mới: cột `bill.debt_note`,
  `bill_standalone_debt_note_check` (hoá đơn đơn lẻ có nợ ⇒ có ghi chú) và `bill_debt_note_only_with_debt_check`.
  Nợ tại bàn **không** đòi ghi chú — lời chỉ nói về đơn không ngồi bàn. `GET /debts` trả `debt_note`.
  Mã `standalone_debt_undecided` bị gỡ.
- *Điểm 5 và 8, cửa đóng ngày (U-073):* `ket/doi_soat_xong` đổi lớp sang **`chu_quan`** — người đứng quầy bị
  từ chối `owner_only`, mọi ngày, kể cả ngày khớp 0đ. Thứ tự xét: `cash_day_incomplete` →
  `sale_day_already_reconciled` → `paper_entries_pending` → **ngày lệch mà thân không có `gap_explanation`
  không rỗng ⇒ `gap_explanation_required` (422)**. Dấu đối soát cất con số lệch lúc ký (`gap_vnd`) và lời giải
  thích (`gap_explanation`); database giữ *lệch ≠ 0 ⇒ có giải thích* (`reconciled_day_gap_explained_check`).
  Mã `cash_day_not_balanced` bị gỡ. *Suy ra của phiên:* ngày khớp 0đ nhận giải thích nếu chủ quán gõ, không
  đòi. Hai cửa `khai_dau_ket` · `dem` giữ lớp `quay_hoac_chu_quan`. Đường sửa số đếm đã ký: **U-078** đóng 2026-10-10 (sửa ⇒ bấm đối soát xong lại, ghi lý do) — dựng ở `T-146`.
- *Điểm 5, khoản chi (U-072):* khoản rời két trừ vào két của **ngày người ghi khai** (`paid_date`), dù ghi vào
  máy hôm khác. Bỏ vế `cash_day_expense_date_undecided` ở cửa, bỏ cột `cho_u072` của `pg_temp.ket_ngay` và
  điều kiện `NOT cho_u072` ở `db/reconcile/i012.sql` · `i021.sql`; điểm 6 (hai bản phép trừ bằng nhau, giữ
  bằng test) đứng nguyên.

**Why:**
- *Điểm 1.* Mỗi lần tiền đổi tay là một hạng tử riêng của §6.4; gộp hai hạng tử vào một cửa là hai lớp quyền
  trong một cửa, hoặc một cửa đọc cờ để biết mình đang làm gì.
- *Điểm 2.* Lược đồ đã buộc *Hoàn thành ⇒ có hoá đơn*; chuyển trạng thái ở cửa khác là một giao dịch không
  `COMMIT` được. Chia số dư trả trước theo một thứ tự là luật mà chủ quán chưa nói.
- *Điểm 4.* Không chụp con số thì không cần migration, và lời từ chối đứng **trước** lần ghi hỏng thay vì một
  câu đối chiếu đứng sau nó. Cái giá đã ghi ở điểm 4.
- *Điểm 5.* Cửa đóng một ngày lệch là chọn hộ U-073; cửa từ chối mọi ngày là vô dụng. Ngày 0đ thì cả hai
  câu trả lời có thể của U-073 đều cho đóng.
- *Điểm 6.* Một hàm SQL chung bằng migration là bản tốt hơn, nhưng nó đổi bộ đối chiếu của `P2-11` và thêm
  một bước migration cho một việc mà một test so được; ghi ở đây để lát sau đổi được.

**Rejected alternatives:**
- *Một cửa `thu_tien` nhận cờ kênh.* Bác: hai lớp quyền (quầy · người đi giao), hai trạng thái nguồn.
- *Cửa đóng ngày cho đóng ngày lệch nếu kèm lý do.* Bác: chọn hộ U-073 và trái §6.4 luật 3.
- *Chụp doanh thu và số két vào dấu đối soát.* Bác lúc này: cần migration và vẫn không bắt được lần sửa tay.
- *Cột ngày bán để mặc định.* Bác: test không dựng được một ngày riêng; một lần thu chạy qua nửa đêm giữa hai
  câu ghi có thể mang hai ngày.

**Applies to:** `P3-09`…`P3-11`; `be/internal/hoadon/` · `be/internal/tratruoc/` · `be/internal/ket/` ·
`be/internal/ngayban/` · `be/internal/authz/` · `be/internal/apierr/`; `docs/product/3-be/06-duong-tien.md` ·
`openapi.yaml` · `02-vai-va-quyen.md`; **U-058** · **U-073** · **U-076**.

### ADR-090 — Sản xuất theo mẻ: duyệt nổ đơn trong cùng giao dịch; mẻ, lùi mẻ, đã ra bàn và đổi chủ đều là cửa của quầy; "đã ra bàn" nhận số cái từng thứ cho một bàn (sửa đổi 2026-10-09)

**Trạng thái:** Đã chốt 2026-10-09, **giao cho phiên** (task `P3-10`, bước 10/14 của pha 3; chủ repo giao
*"hãy đọc kĩ và làm yêu cầu codex làm bạn kiểm tra"*). Điểm 4 là **lựa chọn của chủ repo** trong phiên cùng
ngày, giữa ba đường Claude đưa ra (nhận danh sách đơn vị · từ chối kèm mã như kế hoạch · đi hỏi chủ quán
trước). Claude thiết kế và viết test đỏ trước; Codex thi công trong worktree riêng; Claude duyệt và tích hợp.
Quyết định này **không sở hữu** chỗ cất (`05-luoc-do-san-xuat.md` và migration — lát này không thêm
migration), vòng đời (`05-vong-doi.md` §5.2 · §5.4), hay tầng của `I-004` `I-016` `I-019` `I-020`
(`03-bao-ve-invariant.md`). Đường gọi và mã: `openapi.yaml`; cách đọc lát:
`docs/product/3-be/07-san-xuat-theo-me.md`.

**Context:**
`P2-07` dựng chỗ cất của sản xuất theo mẻ: mỗi đơn vị việc trạm một dòng, mẻ không mang con số, khoá ngoại
hai chiều giữa đơn vị và thứ đã làm, lần chuyển là vết; `T-127` thêm ghi chú bánh làm sai (**ADR-077**).
`P3-07` · `P3-08` dựng duyệt đơn nhưng chưa nổ việc trạm; ba cửa đã có — đóng phiên (`I-017`), trao đơn lẻ
tại quầy (`P3-09`), rời quán (**S-6**, ADR-088 điểm 7) — đều đòi mọi việc trạm của đơn đã ra bàn. Kế hoạch pha 3
đặt cửa *đã ra bàn* chờ **S-5** (`shop-facts.md` §7.2 — bấm theo bàn hay theo mẻ, chưa hỏi). Đo trong phiên:
nổ việc trạm mà cửa ấy từ chối thì **không đơn nào** tới *Hoàn thành* qua cửa, không phiên nào đóng được.

**Decision:**
1. **Cửa nổ đơn `sanxuat/no_don` (lớp `theo_cua_goi`)** chạy trong giao dịch của **mọi** cửa đưa đơn vào
   *Đã xác nhận* — `don/duyet`, và `don/tao_luot_goi` với hai kênh của người (`staff_pos` · `phone_preorder`):
   chuyển *Đã xác nhận → Đang thực hiện* qua `vongdoi/chuyen_don` rồi ghi **mọi** đơn vị — số suất × số
   thành phần ở mọi trạm thành phần ấy chạm tới (`menu_component_station`), cộng **đúng một** nước chấm cấp
   đơn (**ADR-056**). Cắt ở bất kỳ đâu ⇒ cả lần duyệt lùi. Gửi lại cùng dấu trả đơn cũ, không nổ lần hai.
   Đơn đặt trước nổ ngay lúc tạo — đúng chữ `05-vong-doi.md` §5.2; giờ khách cần hàng chưa có lời: **U-077**.
   *Sửa đổi 2026-10-09 (T-142, lời đóng U-077):* `phone_preorder` **không** nổ lúc tạo nữa — nó nổ ở lần nhắc
   đầu, qua cửa nhả đơn hẹn của **ADR-091**; `staff_pos` vẫn nổ lúc tạo.
2. **Mỗi ô ghi một cửa** (ADR-082): *thêm* `station_job` → `sanxuat/no_don`; *thêm* `production_batch` ·
   `production_batch_item` → `sanxuat/bam_me` (`POST /production-batches`); *sửa* `production_batch`
   (mốc và người lùi) · `production_batch_item.batch_rolled_back` → `sanxuat/lui_me`; *thêm*
   `station_job_transfer` · *sửa* `production_batch_item.station_job_id` → `sanxuat/chuyen`; *thêm*
   `wrong_make_note` → `sanxuat/ghi_lam_sai`; *sửa* hai cột huỷ của `wrong_make_note` → `sanxuat/huy_ghi_lam_sai`;
   *sửa* `station_job.status` → `vongdoi/chuyen_viec`. Huỷ đơn từ *Đã xác nhận* · *Đang thực hiện* là cửa
   `don/huy` (`POST /orders/{id}/cancellation`), qua `vongdoi/chuyen_don`.
3. **Vòng đời việc trạm có đúng một hàm xác thực** `vongdoi.ChuyenViec`, bảng `CapViec()` bằng bốn cặp của
   §5.4 (*sinh ra → Chưa làm* · *Chưa làm → Đã làm xong* · *Đã làm xong → Đã ra bàn* · *Đã làm xong → Chưa làm*),
   test so với owner đọc lúc chạy. Đơn vị của đơn **đã huỷ** không vào mẻ, không ra bàn; nó chỉ rời *đã làm*
   qua lần đổi chủ (điểm 6) — lúc ấy nó đã nằm ngoài mọi phép đếm, nên đó không phải một cặp của §5.4 mà là
   hệ quả của *"việc trạm sống chết theo đơn"* (§5.4 cuối mục). Lùi một mẻ có đơn vị đã ra bàn bị từ chối
   (§5.4 không có *Đã ra bàn → Chưa làm*; `05-luoc-do-san-xuat.md` §3).
   *Sửa đổi 2026-10-09 (Claude, lúc duyệt bản thi công — Codex nêu mâu thuẫn giữa câu trên và điểm 5):* đơn
   vị của đơn đã huỷ **cũng** rời *đã làm* khi mẻ của nó bị lùi (`vongdoi.LuiViecCuaMe`, chỉ cặp *Đã làm xong →
   Chưa làm*). Lùi mẻ nghĩa là mẻ ấy không có thật; giữ đơn vị ở *đã làm* để lại một thứ không ai làm mà cửa
   chuyển sẽ đem cộng cho bàn khác (`I-019` · `I-020`). Ghi chú bánh làm sai còn hiệu lực vẫn chặn lùi.
   *Suy ra của phiên*, không phải lời chủ quán; test `TestI020_LuiMeTraCaDonViCuaDonDaHuy`.
4. **Cửa `sanxuat/ra_ban` (`POST /served-marks`) nhận đúng tập đơn vị quầy chọn** — một danh sách mã việc
   trạm, mọi đơn vị ở *Đã làm xong* của đơn chưa huỷ, cả lần bấm hoặc không gì. Cửa **không** chọn *theo bàn*
   hay *theo mẻ*: lời của chủ quán cho **S-5** chỉ đổi cách màn quầy (pha 4) gom danh sách, không đổi cửa.
   Mỗi đơn vị đổi trạng thái để lại vết mang người và lý do (`I-018`, chế độ hiện hành). Đơn vị cuối của một
   đơn **gắn bàn** ra bàn ⇒ đơn *Hoàn thành* trong cùng giao dịch (§5.2: *mọi việc trạm đã ra tới tay khách*,
   người đứng quầy, trên POS — lần bấm cuối chính là thao tác ấy). Đơn **lẻ** không tự *Hoàn thành* ở đây:
   *Hoàn thành* của nó ghi hoá đơn ở cửa trao (ADR-089 điểm 2).
   *Sửa đổi 2026-10-09 (S-5 có lời, cùng ngày, trước khi tích hợp):* chủ quán — POS **nhập số cái của từng
   thứ, cho một bàn**, rồi bấm *đã bưng ra bàn* (`shop-facts.md` §5.4). Cửa đổi thân: `{"dining_table_id"}`
   **hoặc** `{"sales_order_id"}` (đơn không bàn) cùng `items: [{station_code, menu_component_id,
   filling_option_ids, quantity}]` — một item là đúng một hàng của bảng nhu cầu, khoá đọc từ **cùng** định
   nghĩa khoá của hàm gom (điểm 8), không định nghĩa thứ hai. Cửa khoá phiên rồi đơn của phần ấy, chọn
   `quantity` đơn vị *Đã làm xong* đúng khoá, **lượt gọi sớm hơn trước** (đơn rồi mã việc), đổi sang *Đã ra
   bàn*; thiếu cái đã làm cho một item ⇒ từ chối cả lần (`served_quantity_exceeds_made`), không ghi gì.
   Danh sách mã đơn vị bị bỏ: pha 4 không có đường đọc nào trả mã ấy, và lời chủ quán là con số.
   *Suy ra của phiên* (không phải lời chủ quán): thứ tự *lượt gọi sớm hơn trước* — các cái cùng thứ cùng bàn
   như nhau, chỉ đổi lúc đơn nào *Hoàn thành*; đơn không bàn bấm theo mã đơn.
   *Sửa đổi 2026-12-29 (`VDB-08`, Claude, theo ADR-188 điểm 2):* `sales_order_id` nhận cả đơn có bàn, nghĩa là đem ra
   đúng **một lượt** của bàn; trước đó cửa trả `invalid_request`. Cần vì lượt gấp gửi sau vẫn phải ra trước, còn bấm theo
   bàn thì luôn lấy cái của lượt sớm hơn. Khoá, đếm số đã làm và *Hoàn thành* giữ nguyên, chỉ thu tập đơn về một.
5. **Một lần bấm *đã làm xong* là một mẻ** — danh sách đơn vị *Chưa làm* của đơn chưa huỷ, có thể của nhiều
   bàn; cả lần hoặc không gì; khoá các đơn vị trước khi xét để hai lần bấm chen nhau không cùng giữ một đơn
   vị. Lùi trả **mọi** đơn vị của mẻ cùng lúc, mang mốc và người lùi. Máy không đề xuất, không chia mẻ
   (`shop-facts.md` §5.4 — *máy không làm, để người làm*).
6. **Đổi chủ phần đã làm của đơn huỷ**: máy **bày ra** đơn vị đang chờ đúng thứ ấy
   (`GET /station-jobs/{id}/transfer-candidates` — *Chưa làm*, cùng khoá gom, đơn chưa huỷ); quầy chọn; cửa
   `sanxuat/chuyen` ghi lần chuyển, đổi chủ hiện tại, nguồn về *Chưa làm*, đích sang *Đã làm xong* trong
   **một** giao dịch. Cửa **không** so khoá gom hai bên (tầng 4, `I-004`): chuyển nhầm thứ ghi được, vết và câu
   `I-004/7` bắt. *Suy ra của phiên:* đích là đơn vị của **mọi** đơn chưa huỷ đang chờ, kể cả đơn lẻ — lời
   chủ quán nói *"bàn khác"* (`U-033`) mà không nói tới đơn mang đi.
7. **Ghi chú bánh làm sai** theo **ADR-077**: `sanxuat/ghi_lam_sai` trên thứ đã làm của đơn đã huỷ, chữ tuỳ
   chọn; `sanxuat/huy_ghi_lam_sai` ghi mốc và người huỷ. Cả hai lớp `quay` — *suy ra của phiên* cho câu *ai
   được huỷ ghi chú* mà ADR-077 điểm 6 để cho pha 3: cùng chỗ đứng đã ghi. Ghi chú còn hiệu lực chặn chuyển và
   lùi mẻ (mã riêng). **Huỷ đơn đã *Hoàn thành*** (§5.2, `shop-facts.md` §6.19) **chưa dựng**: tiền đã thu nên
   đường của nó là hoàn tiền (`P3-09`) — cửa từ chối kèm mã `completed_order_cancel_not_ready`.
   *Sửa đổi 2026-10-10 (T-147, Claude; đường hoàn của `P3-09` đã dựng):* cửa `don/huy` nhận cả đơn
   *Hoàn thành* → *Huỷ*, cùng lớp `quay`, cùng vết mang người và mốc; mã `completed_order_cancel_not_ready` bị
   gỡ. Cửa huỷ **không** đụng tiền: hoá đơn, nợ, trả trước giữ nguyên; tiền chỉ đổi khi quầy bấm cửa hoàn
   (`POST /bills/{bill_id}/refunds`, `POST /prepayments/{id}/returns`) — §6.19 *"POS quyết định trong thực
   tế"* và §6.4 *quầy quyết từng ca*, nên cửa không tự hoàn, không đòi hoàn kèm. Đơn vị việc trạm ở lại
   (QD-50); đơn huỷ rời bảng nhu cầu (**F-044**); tiền của phiên chưa thu đã bỏ đơn huỷ (`phien.TongTien`).
8. **Một hàm gom** (`I-019` tầng 3): bảng nhu cầu `GET /production-board` (lọc được theo trạm) và danh sách
   ứng viên của điểm 6 đọc khoá gom từ **một** hàm — trạm + thành phần gốc + tập mã tuỳ chọn khi thành phần
   nhận nhân, từ ảnh chụp của dòng đơn. Mỗi hàng một khoá, mang năm con số (*đã gọi · chưa làm · đã làm xong ·
   đã ra bàn · còn thiếu*) và phần của từng bàn — đơn lẻ là một phần riêng mang mã đơn; tổng là phép cộng các
   phần trong cùng câu đọc. Đơn đã huỷ không có phần nào (`I-004` tầng 3, cách đọc của **F-044**).
9. **Ba trạm bếp không có cửa ghi nào**: mọi ô ghi của năm bảng sản xuất thuộc cửa lớp `quay` hoặc
   `theo_cua_goi`; test đọc lệnh liệt kê đường ghi (Gate 1f) và ma trận quyền.

**Why:**
- *Điểm 1.* §5.2 nói hai trạng thái cách nhau một khoảnh khắc và không ai bấm *"bắt đầu làm"*; một cửa nổ
  riêng là một nút không ai bấm, hoặc một đơn đứng ở *Đã xác nhận* không việc nào.
- *Điểm 4.* Lược đồ đã ghi được mọi tập (`05-luoc-do-san-xuat.md` §5 hàng S-5) và không có bản ghi nào cho
  một lần bấm, nên cửa nhận danh sách không chọn hộ chủ quán điều gì mà lược đồ chưa chọn. Từ chối kèm mã
  thì luồng bán dừng ở *Đang thực hiện* cho tới khi có lời.
- *Điểm 6 · 7.* Tầng 4 là chỗ người quyết; cửa so khoá gom thì máy quyết thay.

**Rejected alternatives:**
- *Cửa đã ra bàn từ chối kèm mã chờ S-5* (đường của kế hoạch). Bác ở điểm 4 — chủ repo chọn.
- *Cửa đã ra bàn nhận một bàn, hoặc một mẻ.* Bác: đó là chọn S-5 thay chủ quán.
- *Cửa nổ đơn có lối vào riêng.* Bác ở điểm 1.
- *Cửa chuyển kiểm cùng khoá gom.* Bác ở điểm 6.
- *Huỷ đơn Hoàn thành bằng cùng cửa, để tiền cho người đứng quầy tự lo.* Bác: một lần huỷ chạm tiền đã thu mà
  không đi qua cửa tiền nào là đúng thứ `I-012` chặn. *Sửa đổi 2026-10-10 (T-147):* lý do này không còn đứng —
  cửa huỷ không đổi một đồng nào (hoá đơn giữ nguyên, test `TestI014_HuyDonLeDaThuGiuHoaDonHoanDoQuayQuyet`),
  tiền chỉ đổi qua cửa hoàn mang người và lý do (`I-012`); phương án được nhận ở điểm 7.
- *Cửa huỷ đơn Hoàn thành đòi hoàn kèm trong cùng giao dịch* (T-147). Bác: §6.4 · §6.19 để quầy quyết từng ca
  có hoàn hay không, hoàn bao nhiêu; cửa đòi hoàn là máy quyết thay.

**Sửa đổi 2026-12-21 (T-515, lời chủ repo):** nguyên văn *"Theo luật đã có, mẻ do người đứng quầy bấm và do chủ quán
bấm."* Cửa `sanxuat/bam_me` (`POST /production-batches`) chuyển từ `quay` sang `quay_hoac_chu_quan`: chủ quán bấm mẻ mà không
cần nhận ca, mẻ mang người là chủ quán; người ngoài quầy không phải chủ quán vẫn bị `not_on_counter_duty`. Luật ghi trước
đó (ADR này điểm 2 và `shop-facts.md` §5.4 sửa đổi 2026-11-06) chỉ mở *đã ra bàn* cho chủ quán, nên đây là sửa đổi chứ không
phải đọc lại luật cũ. Cửa đọc `GET /counter/station-jobs` mở cùng lớp — chủ repo chọn trong câu hỏi có sẵn phương án
*"Mở cả cửa đọc"* cùng ngày, vì ngăn *Bắt đầu phục vụ* (T-514) đọc việc chờ ở đây. **Không đổi:** `sanxuat/lui_me`,
`sanxuat/chuyen`, `sanxuat/ghi_lam_sai`, `sanxuat/huy_ghi_lam_sai`, `don/huy` và các cửa tiền giữ `quay` — chủ repo chỉ nói
*"bấm mẻ"*. Test `TestI012_ChuQuanKhongNhanCaBamMe`, `TestI012_CuaSanXuatPhaiDungQuay`, `TestI019_QuayDocLaiViecTramVaMe`.

**Sửa đổi 2026-12-22 (T-525, chủ repo chọn trong câu hỏi có sẵn phương án):** hai câu T-515 để mở có lời — *"Mở cả ba"*:
`sanxuat/lui_me`, `sanxuat/chuyen`, `sanxuat/ghi_lam_sai`, `sanxuat/huy_ghi_lam_sai` sang `quay_hoac_chu_quan`; *"Mở cả hai"*:
`phien/tinh_tien` và `hoadon/dong` (hai cửa tiền ở trang Vận hành, ADR-089) cũng sang lớp ấy. Mọi vết và hoá đơn vẫn mang người
bấm (I-012), nên mở quyền không làm mất câu *ai bấm*. Câu *"Không đổi"* của sửa đổi 2026-12-21 hết hiệu lực cho sáu cửa này; còn
giữ `quay`: `don/huy`, tạo đơn hộ tại bàn, `hoadon/trao_tai_quay`, `hoadon/hoan`, `hoadon/thu_no`, `hoadon/tra_lai` — chủ repo
chỉ được hỏi về *Tính tiền* và *Thu tiền*. Test `TestI012_ChuQuanKhongNhanCaLuiChuyenGhiLamSai`,
`TestI012_ChuQuanKhongNhanCaTinhVaThuTien`, `TestI012_CuaTaiBanPhaiDungQuay`, `TestI012_CuaSanXuatPhaiDungQuay`.

**Giới hạn:** đơn đặt trước cho ngày sau nằm trên bảng bếp từ lúc nhận (**U-077**); lần bấm *đã ra bàn* không
có bản ghi riêng — nếu lời S-5 cần vết từng lần bấm thì là một bảng mới bằng migration mới; S-6 vẫn đọc như
ADR-088 điểm 7 (rời quán đòi mọi việc đã ra bàn).

**Applies to:** `P3-10`…`P3-13`; `be/internal/sanxuat/` · `be/internal/vongdoi/` · `be/internal/don/` ·
`be/internal/authz/` · `be/internal/apierr/`; `docs/product/3-be/07-san-xuat-theo-me.md` · `openapi.yaml` ·
`02-vai-va-quyen.md`; **S-5** · **S-6** · **U-077** · **F-044** · **ADR-056** · **ADR-077** · **ADR-087** · **ADR-088** · **ADR-089**.

### ADR-091 — Đơn đặt trước qua điện thoại nổ ở lần nhắc đầu, qua một cửa máy POS tự gọi

**Trạng thái:** Đã chốt 2026-10-09 (task `T-142`; chủ repo giao *"bạn toàn quyền quyết định"* cho phần thiết
kế). Claude thiết kế và viết test đỏ; Codex thi công trong worktree riêng; Claude duyệt và tích hợp.
Quyết định này không sở hữu luật quán (`shop-facts.md` §5.2 điểm 5), vòng đời (`05-vong-doi.md` §5.2) hay
cách bày màn quầy và bếp (pha 4).

**Context:**
Lời chủ quán đóng **U-077** (2026-10-09): đơn đặt trước *không* làm ngay; máy nhắc POS và bếp hai lần, trước
giờ khách cần hàng 20 và 10 phút; bếp làm lúc ấy; không ai phải bấm cho đơn xuống bếp. **ADR-090** điểm 1 nổ
`phone_preorder` lúc tạo. Backend chưa có kênh đẩy (`P3-12`) và chưa có tiến trình chạy theo giờ; mọi lần ghi
đều cần một người thao tác (`I-012`) để vết *Đã xác nhận → Đang thực hiện* mang người.

**Decision:**
1. Cửa tạo lượt gọi để đơn `phone_preorder` ở *Đã xác nhận*, **không** nổ — trừ khi lần nhắc đầu đã tới lúc
   nhận (giờ cần − 20 phút ≤ đồng hồ của cửa), khi ấy nổ ngay trong cùng giao dịch như trước.
2. Cửa mới **`don/nha_hen`** — `POST /preorder-releases`, lớp `quay`, thân rỗng: khoá mọi đơn `phone_preorder`
   *Đã xác nhận* có giờ cần − 20 phút ≤ đồng hồ (theo `customer_needed_at`, rồi mã đơn), xét lại trạng thái
   sau khoá, nổ từng đơn qua `sanxuat.NoDon`; trả `released_order_ids`. Không có đơn tới hạn ⇒ 200, danh sách
   rỗng. Hai lần gọi chen nhau ⇒ mỗi đơn nổ đúng một lần. Đồng hồ là `don.DongHo` (**ADR-088** điểm 4).
3. **Máy POS tự gọi cửa ấy theo nhịp** (pha 4 chọn nhịp; `P3-12` có thể thay bằng tiến trình nền) — người đứng
   quầy không bấm gì, nên lời *không ai phải bấm* đứng; người thao tác của vết là người đang đăng nhập máy POS.
4. Đường đọc **`GET /preorder-reminders`**: mọi đơn `phone_preorder` *Đã xác nhận* hoặc *Đang thực hiện*, mỗi
   đơn mang `customer_needed_at`, `status`, `remind_at` (hai mốc: −20 và −10 phút) và `due_reminders` (các mốc
   đã tới theo đồng hồ: `[20]`, `[20, 10]`). Lần nhắc thứ hai **không ghi gì**. Đơn chưa nổ không có trên bảng
   nhu cầu của bếp — nó chỉ ở danh sách nhắc.
5. Kênh `pickup` của khách (web) không đổi: nổ lúc duyệt. Lời chỉ nói về `phone_preorder`.

**Why:**
- *Điểm 2–3.* Một tiến trình nền không có người cho vết, và backend chưa có chỗ chạy theo giờ; một cửa mà máy
  gọi giữ mọi luật sẵn có (quyền, khoá, vết) và để `P3-12` thay người gọi mà không đổi cửa.
- *Điểm 1, nhận sát giờ — suy ra của phiên, không phải lời chủ quán:* khi lần nhắc đầu đã qua lúc nhận, chờ
  thêm là làm muộn hơn lời *bếp làm lúc ấy*.
- *Phương án bị loại:* nổ lúc đọc bảng nhu cầu (đường đọc ghi), nổ ở lần nhắc thứ hai (trái *9h20 làm*), để
  người đứng quầy bấm *xuống bếp* (trái *không ai phải bấm*).

**Applies to:** `T-142`; `be/internal/don/` · `be/internal/sanxuat/` · `be/internal/authz/` ·
`be/internal/apierr/`; `docs/product/3-be/openapi.yaml` · `02-vai-va-quyen.md` · `05-luong-mang-di.md` ·
`07-san-xuat-theo-me.md`; **U-077** · **ADR-088** · **ADR-090** · **P3-12**.

**Sửa đổi 2026-12-14 (T-448, theo ADR-158 điểm 4):** điểm 5 không còn đúng cho đơn web có giờ hẹn. Đơn `pickup` ·
`delivery` có `customer_needed_at` mà mốc nhắc đầu (giờ hẹn − 20 phút) còn ở tương lai thì duyệt xong ở *Đã xác nhận*,
không nổ; cửa `don/nha_hen` nổ nó cùng đơn `phone_preorder`, và danh sách nhắc gồm nó. Đơn web không giờ hẹn hay hẹn
gần vẫn nổ lúc duyệt. Lời gốc ở ADR-158; dòng này chỉ trỏ để người đọc ADR-091 không dừng ở điểm 5.

**Sửa đổi 2026-12-29 (VDB-06, Claude chọn, chủ repo đồng ý cùng ngày):** cửa `don/nha_hen` nới từ `quay` sang `quay_hoac_chu_quan`, và trang Vận hành cũng tự gọi. Người đứng quầy nay làm ở
trang ấy (`T-468`), nên chỉ trang Quầy gọi thì đơn hẹn có thể nằm im tới lúc khách tới lấy. Ở bước này không ai quyết gì, máy chỉ làm việc của một đơn đã duyệt. Mỗi đơn vẫn nhả một lần nhờ khoá dòng đơn.

---

### ADR-092 — Vết cập nhật bật chế độ nghiêm: sửa hay thêm dòng con không khai lý do bị database từ chối; một ngoại lệ hẹp cho lượt gọi thêm của khách QR; ghép bàn mang người

**Trạng thái:** **Đã chốt** 2026-10-09; *đánh số lại 2026-10-10* — bản đầu mang số ADR-091 trên nhánh `claude/T-138` (`f4f64f8`), số ấy đã về T-142 trước khi nhánh được đưa về, nên ADR này là ADR-092 và migration của nó đi sau bước 19 của T-140, thành **bước 20**. **Làm ngay ở tầng database**, không chờ `P3-11`, là lời chủ repo
cùng ngày (*"F-046 hãy đọc kĩ và hoàn thành"*) — cùng tiền lệ `T-137` với F-047 (**ADR-081**). Hình của
chế độ nghiêm, ngoại lệ và cột người dưới đây là phiên chọn (Claude Code, task `T-138`). Phần nhập bù và
trực quầy của `P3-11` ở lại bước ấy.

**Context:**
Bước 8 (`record_revision_capture`) và bước 17 (`record_revision_capture_added_line`) chụp vết khi giao
dịch khai `shop.revision_reason`; không khai thì lần sửa đi qua **không vết** — chế độ mềm chủ repo chọn
2026-09-28 (**F-046**), vì lúc ấy chưa cửa nào khai lý do và chế độ nghiêm sẽ làm vỡ mọi file test. Tới
2026-10-09 mọi cửa sửa của `be/` đều khai lý do (`vongdoi.CoVet`, bốn cửa sửa menu), trừ đúng một đường:
khách QR gọi thêm lúc phiên *Chờ thanh toán* kéo phiên về *Đang phục vụ*, và khách không phải người của quán
(**ADR-087** điểm 5, **F-060**). Hai chỗ trống cùng nguyên nhân: cửa đổi mã QR (`qr_code_issue`) sửa mã cũ
trong thân hàm mà không ai khai lý do, và `table_session_member` chưa ghi ai mở phiên, ai ghép bàn (`I-012`).

**Decision:**
1. **Chế độ nghiêm, một tên.** Bước 20 thay thân hai hàm vết: lần sửa **đổi nội dung** dòng, hay lần thêm
   dòng con vào bản ghi cha **đã có**, mà giao dịch không khai lý do ⇒ `RAISE … USING ERRCODE =
   'check_violation', CONSTRAINT = 'record_revision_reason_declared_check'`. Câu sửa không đổi gì vẫn đi qua
   (không có gì để giữ vết); dòng con ghi cùng lúc với cha vẫn không vết (bước 17). Khai lý do mà không
   người ⇒ vẫn bị từ chối như cũ (`not_null_violation` của vết).
2. **Một ngoại lệ, kiểm trong database.** Lần sửa `table_session` đi qua không vết **chỉ khi** cùng lúc:
   giao dịch không người, không lý do; chỉ cột trạng thái đổi, đúng cặp *awaiting_payment → serving*; và
   chính giao dịch ấy đã thêm một đơn `qr_table` vào phiên (`sales_order.created_at = now()`). Lượt gọi ấy
   là bằng chứng của lần chuyển — **F-060** vế b.
3. **Cửa đổi mã QR tự khai lý do** khi người gọi chưa khai (`qr_code_issue: thay mã của bàn N`), rồi trả
   cài đặt về như cũ; người của vết vẫn là người của giao dịch, không người thì bị từ chối.
4. **`table_session_member.person_id`**, mặc định là người của giao dịch, khoá ngoại về `person`. Dòng
   **mở** phiên được trống (khách QR mở phiên bằng lượt gọi, **ADR-087** điểm 1); dòng gắn vào phiên **đã
   có** bàn — ghép bàn — trống người ⇒ `table_session_member_merge_person_required_check`.
5. **Đường lùi có khoá chặn**: có dù một dòng bàn của phiên mang người thì từ chối gỡ cột. Trên database
   rỗng, lùi trả thân ba hàm về đúng chữ của bước 5 · 8 · 17.
6. **Dựng dữ liệu cũng theo luật.** File test, dữ liệu mồi, scenario khai lý do và người trước khi sửa; lỗi
   cài của bộ đối chiếu cần một lần đổi **không vết** thì tắt đúng các trigger vết của một bảng
   (`pg_temp.bc_vet`, cùng lối `i021_7` tắt khoá ngày) — dữ liệu một đường vượt database để lại; fixture
   Go chạy câu dựng trong một giao dịch có khai người và lý do (hàm `coVet` của từng file test).

**Why:**
- *Điểm 1.* `I-018` đòi **mọi** lần cập nhật giữ bản trước, bản sau, lý do, người sửa, ở tầng 1 · 2 (pha 1
  đã chốt); chế độ mềm để vế ấy cho cửa và câu đối chiếu (**F-046** *Impact*). Một tên cho cả sửa lẫn thêm
  vì cái lời từ chối giữ là một: *không lần đổi nào thiếu vết* (**QC-10**: `<bảng>` là bảng lời từ chối giữ).
- *Điểm 2.* Bỏ ngoại lệ thì cửa khách QR vỡ ở đúng ca vòng đời §5.3 cho phép. Vết không người thì phải nới
  `record_revision.person_id` — đổi hình của `I-018` tầng 1 cho mọi bảng để phục vụ một cặp chuyển (F-060
  vế a). Ngoại lệ đọc được bằng máy: điều kiện nằm trong một hàm, mọi biến thể khác bị từ chối
  (`db/tests/i018_strict_revision.sql` §7).
- *Điểm 3.* Hàm là cửa duy nhất của ô ấy (bước 5), nên lý do của lần sửa là chính cửa; đòi người gọi khai
  thì mỗi đường gọi chép một câu lý do giống nhau.
- *Điểm 4.* Lời của F-046 là *cột người bắt buộc*; P3-07 sau đó cho khách mở phiên, nên *bắt buộc* chỉ đứng
  được cho ghép bàn — thao tác `I-012` gọi tên.

**Rejected alternatives:**
- *Chờ `P3-11`.* Bác: chủ repo chọn làm ngay; mỗi cửa mới viết dưới chế độ mềm là một cửa có thể quên lý do
  mà không test nào đỏ.
- *F-060 vế a — vết mang dấu "hệ thống" thay người.* Hoãn: đổi `record_revision` cho mọi bảng; mở lại khi
  phép đối chiếu `I-016` cần đọc lần chuyển ấy từ vết.
- *Tắt chế độ nghiêm cho vai chủ lược đồ.* Bác: chủ lược đồ là đường vượt mọi cửa; luật áp cho cả nó, và lỗi
  cài muốn vượt thì tắt trigger tường minh.
- *Bộ kiểm tự khai lý do cho mọi file test.* Bác: test phải tự nói lần sửa của nó là gì; một lý do chung
  do script chèn là lỗ mà test không thấy.

**Suy ra, không phải lời chủ quán** (`CLAUDE.md` §7.2): hình ngoại lệ (cặp, *chỉ cột trạng thái*, *đơn QR của
chính giao dịch*); câu lý do tự khai của cửa đổi mã; *mở phiên được trống người*; khoá chặn đường lùi theo
cột người.

**Không phủ:** phép đối chiếu `I-016` vẫn không dựng lại lần chuyển do khách kích từ vết — đọc nó từ lượt
gọi là phần còn lại của **F-060**; ai tạo đơn `staff_pos` (`U-026`, `06-luoc-do-nguoi-va-vet.md` §5).

**Applies to:** `db/migrations/20261010120000_vet_che_do_nghiem.up.sql` · `.down.sql` ·
`db/tests/i018_strict_revision.sql` và mọi file `db/tests/` có lần sửa · `db/scenario/yc.sql` ·
`db/reconcile/proof/` · fixture `_test.go` dưới `be/internal/` · `openapi.yaml` `x-constraint-errors` ·
`docs/product/2-db/06-luoc-do-nguoi-va-vet.md` §3 · §5 · `07-thu-tu-migration.md` (bước 20) · F-046 · F-060 ·
**ADR-081** · **ADR-087** · task `T-138`.

### ADR-093 — Backend đổi sang Gin và sqlc, cấu trúc kết hợp: handler · service · repository nằm trong từng miền, code sinh riêng mỗi miền; câu ghi vẫn ở thư mục của một cửa

**Trạng thái:** **Đã chốt** 2026-10-10 — stack và cấu trúc kết hợp **chủ repo chọn** (*"đổi từ chia ngang
sang kết hợp, chủ repo chọn"*, kế hoạch `docs/private/be_feature/be-stack-migration-steps.md` §0–§2). Ghi vào
owner 2026-10-11 (Claude Code, task `T-149`, bước 01/09). Bản ghim do Claude tra trên `proxy.golang.org` và
`go.dev/dl` ngày 2026-10-10. Luật chuyển tiếp ở điểm 3 và cách chia mười bảy task là phiên chọn (Claude, T-149).
**Thay điểm 1 và điểm 6 của ADR-083**; các điểm khác của ADR-083 và toàn bộ ADR-082 · ADR-084 · ADR-085 giữ
nguyên. Chữ của từng quy ước là `docs/product/2-db/10-quy-uoc-code.md` `QC-05` · `QC-11`…`QC-14`; ở đây
chỉ giữ **vì sao** và **cái bị loại**.

**Context:**
ADR-083 (2026-10-06) chọn `net/http` và pgx với SQL viết tay, bác sqlc và Gin vì thêm công cụ phải ghim.
Tới 2026-10-10 backend có mười ba miền dưới `be/internal/` (danh sách: `QC-14`). Mỗi miền tự dựng cách đọc
dòng, quét cột và đăng ký đường gọi. Chủ repo chọn đổi sang Gin và sqlc, theo file mẫu
`be-structure-guidline.md` cạnh kế hoạch (chưa track, không phải owner), nhưng đặt ba tầng trong từng miền. Mẫu đến
từ dự án khác, nên năm điểm giữ tiền và dữ liệu đúng (kế hoạch §1) không đổi.

**Decision:**

1. **Bản ghim:** Go `1.27.2` (dòng `go` của `be/go.mod`) · `github.com/gin-gonic/gin v1.12.0` ·
   `github.com/sqlc-dev/sqlc v1.31.1` là **công cụ**, ghim bằng dòng `tool` của `be/go.mod` và chạy
   `go tool sqlc` · `github.com/jackc/pgx/v5 v5.11.0` giữ, sqlc sinh với `sql_package: pgx/v5` ·
   golang-migrate `v4.20.1` (image ở `compose.yaml`). Thay điểm 6 của ADR-083.
   *Sửa đổi 2026-12-23 (chủ repo, `T-534`):* Go lên `1.27.5` để vá lỗ hổng; các bản ghim khác giữ nguyên.
2. **Truy cập database: pgx v5 và code sqlc sinh từ chính file `.sql`.** Thay điểm 1 của ADR-083 ở vế *không
   sinh code*. Vế còn lại giữ nguyên: mỗi câu ghi là **một** file `.sql` dưới `be/internal/<miền>/sql/<cửa>/`,
   và thư mục ấy là cửa ghi của ADR-082 điểm 1. Thêm: mỗi file mang đúng một dòng `-- name:`, tên duy nhất
   trong miền. sqlc đọc lược đồ thẳng từ `db/migrations/`, không chép tay. Code sinh nằm ở
   `be/internal/<miền>/internal/sqlcgen/`, mỗi miền một gói, không sửa tay; `scripts/verify.sh` sinh lại rồi so.
3. **Chuyển tiếp từng miền.** Một miền *đã chuyển* khi và chỉ khi nó có mục trong `sqlc.yaml` ở gốc `be/`;
   danh sách đọc từ chính file ấy, không khai ở chỗ thứ hai (Claude chốt 2026-10-10, phiếu bước 02). Luật
   `-- name:` của Gate 1f áp cho miền đã chuyển; miền chưa chuyển giữ luật cũ tới bước 08 (`T-165`). Nếu sqlc
   không nhận một cấu hình chưa có mục nào thì file sinh cùng mục `menu` ở `T-152`; thiếu file nghĩa là chưa
   miền nào chuyển.
4. **Cấu trúc kết hợp:** mỗi miền có `handler.go` (Gin, file duy nhất của miền được import Gin) →
   `service.go` (logic cửa, `authz.Door`, `authz.Run`) → `repository.go` (nhận `pgx.Tx`, gọi `sqlcgen`, không
   mở, không commit giao dịch). Phụ thuộc đi một chiều. `cmd/server` là composition root, `middleware/` chỉ gắn
   người vào `gin.Context`. Mã cửa `<miền>/<cửa>` giữ nguyên vì ma trận quyền và `openapi.yaml` dùng nó.
5. **Hàm mở giao dịch đổi chỗ, không đổi luật** (điểm 3 của ADR-083): vẫn đúng **một** hàm. Nó chuyển từ
   `be/internal/db/` sang `be/internal/platform/postgres/` (`InTx`, cùng `Open` của `QC-15`) ở bước 03
   (`T-151`). Tới lúc ấy owner vẫn là chỗ cũ; ADR này không tuyên bố đã chuyển.
6. **Đường gọi:** mỗi đường gọi đăng ký một lần trong `handler.go` của miền, bằng phương thức Gin và đường dẫn
   viết liền một chuỗi; không `Group`, `Any`, `Handle`, không nối chuỗi, không wildcard. Gate 1g đọc cả khuôn
   cũ lẫn khuôn Gin tới `T-165`, rồi khuôn cũ thành đỏ. Hình lỗi `{code, field?}` giữ nguyên (ADR-084);
   `apierr` không import Gin, handler truyền `c.Writer` (Claude chốt 2026-10-10).
7. **Giữ nguyên, không đem từ mẫu:** PostgreSQL 17 + golang-migrate ở `db/migrations/`; quyền kiểm trong cùng
   giao dịch (`authz.Run`, ADR-085); test trên PostgreSQL thật, thiếu database thì đỏ, tên mang mã mệnh đề
   (ADR-083 điểm 5, `QC-16` · `QC-17`). Không Redis, rate limit, JWT, SSE, jobs, `pkg/`, Dockerfile/Air, quy
   ước UUID của mẫu. Không bước nào đổi hành vi của cửa, migration hay dữ liệu.

**Why — chủ repo chọn kết hợp vì bốn lý do (kế hoạch §1):**

- **Package là ranh giới thật của Go.** Code sinh đặt trong `<miền>/internal/` thì trình biên dịch tự chặn
  miền khác gọi câu ghi của miền này. Luật *mỗi ô ghi đúng một cửa* (ADR-082) được giữ mà không cần phép kiểm
  phân tích code Go.
- **Chia ngang thì cả `service/` là một package**, mọi service thấy mọi câu ghi, ranh giới chỉ còn một luật gate.
- **Một cửa sửa ở một thư mục**, không phải ba.
- **Thư mục `sql/<cửa>/` giữ nguyên tên và vị trí**, nên Gate 1f không đổi khuôn đường dẫn.

Cái ADR-083 lo khi bác sqlc là thêm một công cụ phải ghim và thêm một cổng chống lệch. Hai việc ấy nay có chỗ:
dòng `tool` của `go.mod` ghim mà không cần cgo hay image riêng, và `verify.sh` sinh lại rồi so (`QC-13`).
Gin thêm một phụ thuộc trực tiếp nhưng chỉ ở tầng handler. Cửa ghi vẫn là hàm Go thường ở `service.go`,
test cửa không phải dựng framework (lo ngại của `QC-12` cũ).

**Rejected alternatives:**

- *Chia ngang đúng như mẫu* — `internal/handler/`, `internal/service/`, `internal/repository/`, câu SQL gom ở
  `be/query/`. Bác vì lý do một và hai ở trên: mất ranh giới package, mọi service nhìn thấy mọi câu ghi.
- *Mỗi cửa một gói sinh* (đề xuất lát 0 của Codex, `docs/private/be_feature/BE-STACK-de-xuat-codex.md`):
  khoảng 35 gói làm `sqlc.yaml` quá dài. Chọn mỗi miền một gói. Trong một miền, gọi đúng cửa vẫn do duyệt và
  test cửa giữ (ADR-082).

**Hệ quả có tên:** Gin từ chối lúc đăng ký nếu hai đường gọi cùng tiền tố, cùng vị trí mang hai tên tham số
khác nhau. Hợp đồng ngày 2026-10-11 không có cặp nào như thế. Một lần đổi hợp đồng sau phải giữ điều ấy
(`QC-12`), và test dựng router ở bước 03 đỏ khi phạm. Mười bảy task `T-150`…`T-166`, mỗi task một commit lùi
được riêng: `work/backlog.md` → `T-149`.

**Applies to:** `docs/product/2-db/10-quy-uoc-code.md` `QC-05` · `QC-11`…`QC-14`; `be/` · `compose.yaml` ·
`scripts/check-write-paths.sh` · `scripts/check-api-contract.sh` · `scripts/verify.sh`; task `T-149`…`T-166`;
**ADR-083** điểm 1 · 6 (thay) · điểm 3 (đổi chỗ ở `T-151`).

### ADR-094 — Mặc định của nhóm tuỳ chọn là dữ liệu trên `menu_option`, chỉ để màn gọi món chọn sẵn; cửa vẫn không tự điền

**Trạng thái:** Đã chốt 2026-10-11, **giao cho phiên** (task `T-169`; chủ repo giao *"F-059 … hãy đọc kĩ và
hoàn thành"*). Claude Code thiết kế và thi công. Quyết định này **không sở hữu** luật mặc định — luật ở
`master_plan/shop-facts.md` §4.6 luật 8 (lời chủ quán) — và không đổi tầng của `I-010` (tầng 3, cửa từ chối).

**Decision:**

1. **Chỗ cất:** cột `menu_option.is_default` (`boolean`, mặc định `false`) và khoá duy nhất từng phần
   `menu_option_one_default_per_group_key` trên `option_group_id` khi cờ bật — mỗi nhóm **nhiều nhất một**
   mặc định; nhóm không có mặc định là hợp lệ. Migration bước 21 `20261011120000_mac_dinh_lua_chon`; file lùi
   từ chối khi có cờ đã bật.
2. **Ai ghi:** dữ liệu mồi (`db/seed/seed.pl`) đọc luật 8 **lúc chạy** — mỗi nhóm lấy cụm *"chữ đầu tên nhóm +
   tên lựa chọn"* dài nhất trong câu luật; câu nêu một tên không có ở §4.4, mất chữ *mặc định* hay không nêu
   nhóm nào ⇒ bộ dựng dừng. Không tên lựa chọn nào viết trong `db/` hay `be/` (**F-001**). **Chưa có cửa**
   cho chủ quán đổi mặc định: đổi là sửa owner rồi dựng lại dữ liệu mồi, như mọi phần menu chưa có cửa.
   Vì không đường gọi nào ghi cờ, dòng `x-constraint-errors` của khoá mới là `internal`.
3. **Ai đọc:** `GET /menu` trả `is_default` trên **mỗi** lựa chọn của mỗi nhóm (hợp đồng 0.13.0) để màn gọi
   món chọn sẵn. `gia.Tinh` — và vì thế tính thử cùng cửa tạo lượt gọi — **không đọc** cờ: dòng thiếu lựa
   chọn vẫn bị từ chối `option_combination_invalid` (**ADR-086** điểm 3).

**Why:**

- **Luật 8 có lời chủ quán nhưng không chỗ nào trong máy giữ** (**F-059**): màn gọi món muốn chọn sẵn phải
  tự viết *Thịt · Thường* — bản thứ ba của một sự thật mà owner là `shop-facts.md`, gãy im lặng khi chủ quán
  đổi tên lựa chọn.
- **Chọn sẵn ở màn hình, không điền ở cửa:** `I-010` cấm hệ thống *thêm* tuỳ chọn để biến yêu cầu thành hợp
  lệ. Chọn sẵn thì khách **thấy** lựa chọn trước khi gửi và đổi được; điền ở cửa thì đơn mang một lựa chọn
  khách không bấm, đúng hình *sửa hộ* mà `I-010` đóng.
- **Cờ trên lựa chọn thay vì khoá ngoại trên nhóm:** một cột và một khoá duy nhất từng phần giữ trọn luật
  *nhiều nhất một*; khoá ngoại `option_group.default_menu_option_id` cần thêm khoá hai cột để buộc lựa chọn
  thuộc đúng nhóm ấy, và `GET /menu` vẫn phải nối lại để đánh dấu từng lựa chọn.

**Rejected alternatives:**

- *Cửa tạo lượt gọi tự điền mặc định khi dòng thiếu nhóm.* Bác: *Why* thứ hai; giữ **ADR-086** điểm 3.
- *Mặc định theo từng món (`menu_item_option_group.default_menu_option_id`).* Bác: luật 8 nói một mặc định cho
  mọi suất, và nhóm dùng chung là thiết kế của `03-luoc-do-menu-gia.md` §1 — khai lại mỗi suất là năm chỗ
  phải sửa cùng lúc.
- *`option_group.default_menu_option_id`.* Bác: *Why* thứ ba.
- *Migration tự bật cờ theo tên lựa chọn.* Bác: tên lựa chọn trong migration là bản chép của owner (**F-001**);
  owner được đọc lúc chạy bởi dữ liệu mồi.

**Giới hạn có tên:** không cửa nào đổi mặc định (thêm khi chủ quán cần, lớp `chu_quan`, bắt buộc lý do như bốn
cửa sửa menu của **ADR-086** điểm 4); database **không** buộc tổ hợp các mặc định là một tổ hợp hợp lệ — test
`TestI010_MenuChoBietMacDinhDeChonSan` chấm điều ấy trên menu thật.

**Applies to:** `T-169`; `db/migrations/20261011120000_mac_dinh_lua_chon.*` · `db/seed/seed.pl` ·
`be/internal/gia/`; `docs/product/2-db/03-luoc-do-menu-gia.md` · `07-thu-tu-migration.md` · `08-du-lieu-moi.md` ·
`docs/product/3-be/03-ham-gia.md` · `openapi.yaml`; **F-059** · **ADR-086**.

### ADR-095 — Vết sửa, sổ giấy và F-060 ở pha 3: test vết theo từng cửa sửa, đối chiếu I-016 từ lượt gọi QR, khai sổ giấy và chặn ký ngày còn lượt giấy

**Trạng thái:** Đã chốt 2026-10-12, **giao cho phiên** (bước `P3-11`; chủ repo 2026-10-12: *"hãy làm nốt tất cả
task còn lại của pha này tôi cho bạn toàn quyền"*). Claude Code thiết kế, Codex thi công. Quyết định này **không
sở hữu** luật sổ giấy — luật ở `master_plan/shop-facts.md` §6 quy tắc 11 và 27 (lời chủ quán) và **ADR-037** — và
không đổi tầng của `I-016` · `I-018`.

**Decision:**

1. **Vết theo từng cửa sửa.** Mỗi cửa có một file `UPDATE` dưới `be/internal/<miền>/sql/<cửa>/` có **một** test
   gọi cửa qua HTTP (hoặc qua cửa gọi nó, với cửa lớp `theo_cua_goi`) rồi đọc `record_revision` của đúng dòng ấy:
   bản trước, bản sau, lý do không trắng, người là người đã qua `authz.Run`. Một test liệt kê đọc thư mục `sql/`
   lúc chạy, lấy tập cửa có câu `UPDATE`, và so với tập ca của bảng test — cửa sửa mới không có ca thì đỏ.
   Không migration: chế độ nghiêm đã bật ở bước 20 (**ADR-092**).
2. **F-060 theo hướng (b).** Phép đối chiếu `I-016` (`db/reconcile/i016.sql`) coi một khoảng hở giữa hai vết
   liền nhau của một phiên — bản sau của vết trước là *Chờ thanh toán*, bản trước của vết sau là *Đang phục vụ* —
   là hợp lệ **khi và chỉ khi** có một đơn `qr_table` của phiên ấy tạo trong khoảng giữa hai mốc vết. Khoảng hở
   khác vẫn là một dòng lệch. Không người hệ thống, không migration.
3. **Khai sổ giấy.** Cửa `ket/khai_so_giay` (`POST /sale-days/{sale_date}/paper-ledger`, thân `entry_count`), lớp
   `quay_hoac_chu_quan` — người giữ sổ là *POS hoặc chủ quán* (§6 quy tắc 11). Ngày sau hôm nay ⇒ `invalid_request`
   field `sale_date`; số lượt không dương ⇒ `invalid_request` field `entry_count`; ngày đã có sổ ⇒ mã ánh xạ từ
   `paper_ledger_one_per_day_key`; ngày đã ký ⇒ `sale_day_reconciled`. Cửa giữ khoá tư vấn chung của ngày như
   mọi cửa tiền (**ADR-089**, `06-duong-tien.md` §2), nên không chen được vào giữa lần ký.
4. **Ký ngày còn lượt giấy.** Cửa `ket/doi_soat_xong` đọc *còn N* (số khai − số hoá đơn của sổ) sau khoá riêng
   của ngày; `N > 0` ⇒ 409 `paper_entries_pending` (**ADR-037** điểm 2; mã và status có sẵn từ `P3-09`, lượt này giữ nguyên). `GET /sale-days/{sale_date}/cash-reconciliation`
   trả `paper_entries_declared` (null khi ngày không có sổ) và `paper_entries_pending`.
5. **Cửa nhập bù hoá đơn chưa dựng.** Một lượt trên giấy gõ lại thành gì là câu cho chủ quán (**U-079**); ngày đã
   khai sổ vì thế không ký được cho tới khi câu ấy có lời và cửa được dựng — cửa **từ chối kèm mã**, không đoán.

**Why:**

- **Test theo cửa, so bằng lệnh:** `I-018` tầng 2 do database giữ; cái pha 3 nợ là chứng minh *mọi* cửa sửa đi qua
  đường ấy với lý do và người thật. Một danh sách viết tay sẽ trôi khi thêm cửa (**F-017**); đọc thư mục lúc chạy thì không.
- **Hướng (b) thay (a):** (a) cần một hàng `person` không phải người của quán, hoặc nới `record_revision.person_id`
  `NOT NULL` — cả hai làm yếu `I-012` (*cái tên trong vết là người thật*). (b) đọc một sự thật đã có chỗ cất — đơn QR
  và mốc tạo của nó — và chỉ tha đúng một cặp trạng thái, đúng ngoại lệ hẹp **ADR-092** đã cho qua ở tầng database.
- **Từ chối ký ngày đã khai sổ:** đúng chữ **ADR-037** điểm 2; ngày ấy chưa tới lúc chấm, không phải *lệch được tha*.
- **Khai sổ cho ngày đã ký bị từ chối:** *suy luận của phiên, không phải lời chủ quán* — một ngày đã ký mà mang
  `N > 0` là đúng trạng thái ADR-037 nói không được tồn tại. Đường mở lại ngày đã ký là của `T-146` (lời **U-078**).

**Rejected alternatives:**

- *Người hệ thống cho vết do khách QR kích (hướng (a) của F-060).* Bác: *Why* thứ hai.
- *Cửa nhập bù nhận một số tiền gõ tay.* Bác: số tiền do hệ thống tính từ món (`I-013`); và đó là chọn hộ chủ quán.
- *Cửa nhập bù tạo đơn mang đi với món theo menu hiện tại.* Bác ở lượt này: đoán ba vế của **U-079**.
- *Cửa sửa số lượt đã khai.* Không dựng: khoá ngoại ba cột của `bill` soi số lượt; sửa cần một quyết định riêng khi
  có ca thật.

**Giới hạn có tên:** chưa có cửa nhập bù hoá đơn (**U-079**); chưa có cửa sửa số lượt đã khai.

**Applies to:** `P3-11`; `be/internal/ket/` · `be/internal/*/…_test.go` (test vết) · `db/reconcile/i016.sql`;
file lát mới `08-vet-va-nhap-bu.md` cùng `06-duong-tien.md` trong thư mục `3-be` · `02-vai-va-quyen.md` · `openapi.yaml`;
**F-060** · **ADR-037** · **ADR-087** · **ADR-089** · **ADR-092** · **U-079**.

### ADR-096 — Chủ quán sửa số đếm két của ngày đã ký: lần sửa mở lại dấu bằng một dòng mở lại có lý do, dấu mới nối vào dấu cũ, các cửa tiền khác vẫn coi ngày từng ký là đóng

**Trạng thái:** Đã chốt 2026-10-12, **giao cho phiên** (task `T-146`; chủ repo 2026-10-12 giao toàn quyền làm nốt
pha 3). Claude Code thiết kế, Codex thi công. Luật ở `master_plan/shop-facts.md` §6.10 (lời **U-074** · **U-078**);
quyết định này **sửa điểm 4 của ADR-080** (*không dựng đường sửa số đã ký*) và thay hàm khoá của điểm 1 bằng một
migration mới; điểm 2, 3, 5 của ADR-080 giữ nguyên.

**Decision:**

1. **Bảng mới `reconciled_day_reopening`** — một lần mở lại một dấu: `reconciled_day_id` (duy nhất, khoá ngoại),
   `sale_date` (khoá ngoại hai cột về dấu), `reason` không trắng, `person_id` mặc định người thao tác, `created_at`.
   Một dấu mở lại nhiều nhất một lần; không sửa, không xoá (`QD-50`).
2. **Dấu nối thành chuỗi.** `reconciled_day` thêm `previous_reconciled_day_id` (duy nhất, khoá ngoại hai cột
   `(previous_reconciled_day_id, sale_date)` về `reconciled_day_reopening (reconciled_day_id, sale_date)`); khoá
   `reconciled_day_one_per_day_key` thay bằng khoá duy nhất từng phần trên `sale_date` khi `previous_reconciled_day_id`
   trống. ⇒ mỗi ngày có **nhiều nhất một dấu đang đứng** (dấu chưa bị mở lại), dấu thứ hai chỉ ghi được khi dấu
   trước đã mở lại, chuỗi không rẽ nhánh — tất cả ở tầng 1.
3. **Khoá của ADR-080 đổi một vế.** `cash_count` · `cash_count_line` bị khoá khi ngày có **dấu đang đứng**;
   `opening_float` · `opening_float_line` vẫn bị khoá khi ngày có **bất kỳ** dấu nào (đường sửa chỉ mở cho số đếm).
   Không vai nào miễn, giữ điểm 2 của ADR-080.
4. **Cửa `ket/sua_dem`** (`PUT /sale-days/{sale_date}/cash-count`, lớp `chu_quan`): thân là danh sách xấp đủ như
   cửa đếm (`ket/dem`) cộng `reason` bắt buộc không trắng. Ngày chưa từng ký ⇒ `sale_day_not_reconciled` (dùng cửa
   đếm). Trong một giao dịch, sau khoá riêng của ngày (khoá của cửa ký): nếu ngày có dấu đang đứng thì ghi một dòng
   mở lại; rồi đặt số đếm mới — xấp có trong yêu cầu nhận số mới, xấp cũ không có trong yêu cầu về 0đ (không xoá
   dòng) — với `reason` là lý do vết (`I-018`). Ngày đã mở lại mà chưa ký lại thì sửa tiếp được, mỗi lần một vết.
5. **Ký lại.** Cửa `ket/doi_soat_xong` ghi dấu mới với `previous_reconciled_day_id` là dấu đã mở lại gần nhất;
   ngày có dấu đang đứng ⇒ `sale_day_reconciled` như cũ. Luật giải thích khi lệch (U-073) và luật sổ giấy (ADR-095)
   áp như lần ký đầu.
6. **Cửa tiền khác không đổi.** `ngayban.DaKy` vẫn trả *ngày đã có dấu* (đã từng ký) ⇒ mọi cửa ghi tiền vào ngày ấy
   vẫn `sale_day_reconciled`, kể cả lúc ngày đang mở lại.
7. **Đường đọc.** `GET /sale-days/{sale_date}/cash-reconciliation` trả trạng thái ký (`reconciled` · `reopened` ·
   không) và chuỗi dấu (người, lúc, lệch, giải thích, lý do mở lại).
8. **Migration mới, đường lùi có khoá chặn:** có dù một dòng mở lại hay một dấu có `previous_reconciled_day_id` thì
   từ chối lùi.

**Why:**

- *Dòng mở lại thay cho xoá hay sửa dấu:* lời U-078 đòi bấm lại **và** ghi lý do; dấu cũ, con số cũ phải đọc lại
  được (`I-018`, `QD-50`). Dấu cũ đứng nguyên, dòng mở lại nói *ai, lúc nào, vì sao*, số cũ nằm trong vết.
- *Chuỗi ở tầng 1:* một cờ *đang đứng* trên dấu là ô thứ hai cho cùng sự thật; khoá duy nhất từng phần + khoá ngoại
  về dòng mở lại giữ *nhiều nhất một dấu đang đứng* mà không trigger nào.
- *Cửa tiền khác vẫn đóng:* lời không nói được ghi thêm tiền vào ngày đang mở lại (`shop-facts.md` §6.10, cách đọc
  của phiên); mở nhiều nhất có thể là chọn hộ chủ quán. Đóng là hướng an toàn và đổi được về sau.
- *Một cửa sửa gộp mở lại + đếm:* lời gắn hai việc vào một lần sửa; tách hai cửa thì có trạng thái *đã mở lại mà
  số chưa đổi* không ai muốn.

**Rejected alternatives:**

- *Xoá dấu cũ rồi ký lại.* Bác: `QD-50`, và mất vết.
- *Cột `reopened_at` trên `reconciled_day`.* Bác: `shop_app` không có quyền `UPDATE` trên dấu (ADR-079), mở quyền là
  mở cả việc dời dấu.
- *Mở lại cho mọi cửa tiền.* Bác ở lượt này: *Why* thứ ba.

**Suy ra, không phải lời chủ quán** (`CLAUDE.md` §7.2): lần sửa mở lại ngày; cửa tiền khác vẫn đóng; xấp không có
trong yêu cầu về 0đ; tiền đầu két không sửa được qua đường này.

**Applies to:** `T-146`; `db/migrations/` (bước 22) · `db/tests/` · `be/internal/ket/`; `docs/product/2-db/04-luoc-do-duong-tien.md` ·
`07-thu-tu-migration.md` · `docs/product/3-be/06-duong-tien.md` · `02-vai-va-quyen.md` · `openapi.yaml`;
**ADR-079** · **ADR-080** · **ADR-089** · **U-074** · **U-078**.

### ADR-097 — Realtime và dự phòng: đường đẩy SSE chỉ mang tín hiệu "đọc lại", đường kéo 20 giây đọc cùng chỗ; quán còn nhìn thấy = còn một màn quầy đang nối đường đẩy

**Trạng thái:** Đã chốt 2026-10-12, **giao cho phiên** (bước `P3-12`; chủ repo 2026-10-12 giao toàn quyền làm nốt pha 3).
Claude Code thiết kế, Codex thi công. Luật ở `docs/product/1-system-design/05-realtime-va-du-phong.md` §1 · §3,
`01-ranh-gioi-he-thong.md` §3 và `master_plan/shop-facts.md` §6 quy tắc 8 · 11 (lời U-035 · U-043 · U-053 · U-061);
ràng buộc RB-1…RB-4 (**ADR-041** · **ADR-045**) giữ nguyên.

**Decision:**

1. **Đường đẩy là Server-Sent Events, chỉ mang tín hiệu.** Hai luồng: `GET /production-board/events` (màn trạm) và
   `GET /counter/events` (màn quầy, lớp `quay`). Mỗi sự kiện là `changed` (không mang dữ liệu nghiệp vụ, chỉ mốc của
   database) — màn nhận thì gọi lại đường đọc của nó. Sự kiện `hello` ngay khi nối (màn đọc lại ngay khi nối lại — bắt
   lại trạng thái mà không mất việc), và `heartbeat` mỗi 10 giây (tính chất *nói được là còn sống*, §1.1). Một bộ phát
   trong bộ nhớ của **một** tiến trình (RB-1), không hàng đợi (RB-2).
2. **Phát sau COMMIT, cho mọi cửa ghi.** `authz.Run` (hoặc lớp bọc giao dịch duy nhất) gọi bộ phát **sau** khi giao
   dịch của cửa ghi commit thành công, cho cả hai luồng — thừa tín hiệu chỉ tốn một lần đọc lại; thiếu tín hiệu thì
   đường kéo bù. Giao dịch lùi thì không phát.
3. **Đường kéo đọc cùng chỗ, một chu kỳ cho cả hệ thống.** `GET /production-board` và đường đọc mới
   `GET /counter/queue` (đơn chờ xác nhận + trạng thái nhận đơn: đang tạm dừng từ lúc nào, quán đang mù từ lúc nào)
   trả `read_at` (mốc `now()` của database) và `poll_interval_seconds` = **20** — một hằng số trong code, trong hợp
   đồng; số 20 là đề xuất của `master_plan/prompt-fullstack.md` §6.8, pha 3 nhận làm con số.
4. **Quán còn nhìn thấy = có ít nhất một luồng `GET /counter/events` đang mở** của một người qua lớp `quay` hoặc chủ quán đang mở trang Vận hành (sửa đổi 2026-11-06, T-308). Bộ phát
   giữ số luồng nhận đơn đang mở và mốc luồng cuối cùng đóng (hoặc mốc tiến trình khởi động). Không cửa sổ thời gian nào
   cho phép nhận đơn khi không có luồng (U-061: không tự chọn thời gian phát hiện); `heartbeat` là cách luồng biết nó
   còn sống, không phải khoảng chờ được nhận đơn.
5. **Khi một đơn của ba kênh khách tự bấm (`delivery` · `pickup` · `qr_table`) tới lúc không có luồng nhận đơn nào của quầy hoặc chủ quán,** cửa
   tạo lượt gọi ghi một khoảng `shop_blind_spell` (`started_at` = mốc **muộn hơn** giữa lúc luồng nhận đơn cuối cùng đóng và lúc khoảng mù gần nhất đã khép, chặn trên bởi `now()` — nên khoảng mới không chồng khoảng cũ; nút mở lại không bị chặn khi chưa có luồng nhận đơn vì đó là quyết định của người (U-043), và nếu quán vẫn mù thì đơn tự bấm kế tiếp mở khoảng mới từ lúc bấm mở lại — Claude chốt 2026-10-12 theo câu hỏi của Codex;
   `declared_by_person_id` trống) trong **giao dịch riêng đã commit**, rồi từ chối đơn bằng mã quán mù hiện có. Đã có
   khoảng mở thì không ghi thêm. Hai kênh của người (`staff_pos` · `phone_preorder`) không xét điều kiện này (I-008).
   Khoảng chỉ ghi khi có một đơn bị từ chối — lần mất kết nối không ai đặt thì không có doanh thu nào bị mất.
6. **Ba nút có người.** `POST /order-intake/pause` · `POST /order-intake/resume` (tạm dừng nhận đơn — nút **của chủ
   quán**, §6 quy tắc 8 ⇒ lớp `chu_quan`); `POST /shop-blind/declaration` (POS hoặc chủ quán qua 5G bấm tắt ba kênh,
   U-043 · U-053 ⇒ lớp `quay_hoac_chu_quan`, ghi `declared_by_person_id`); `POST /shop-blind/reopening` (nút mở lại,
   U-043 ⇒ lớp `quay_hoac_chu_quan`, khép khoảng đang mở với người bấm). Không gì tự mở lại khi tín hiệu về.
7. **Máy báo:** luồng nhận đơn, khi có khoảng mù mở, phát `changed` để màn đọc `GET /counter/queue` và thấy `blind_since`;
   màn hiện gì là việc của pha 4.
8. **Cắt thử từng phụ thuộc** (`01-ranh-gioi-he-thong.md` §2): mỗi `PT-x` một test tên `TestI008_…`/`TestYC…_…` theo
   mệnh đề nó chấm, dán output vào file lát `09-realtime-du-phong.md`.

**Why:**

- *Tín hiệu thay dữ liệu:* luật 3 của §1.2 — hai đường trả về cùng một sự thật. Đường đẩy không mang con số nào thì
  không thể khác đường kéo.
- *Phát cho mọi cửa:* một bảng *cửa nào chạm màn nào* là bản thứ hai của ma trận ghi, sẽ trôi; một quán một tiến trình
  thì đọc lại thừa không đáng kể.
- *Dấu hiệu là luồng nhận đơn:* §3 luật 2 — dấu hiệu chạy trên **cùng** đường mà đơn mới tới quầy hoặc chủ quán.
- *Ghi khoảng mù lúc có đơn bị từ chối:* §3 luật 4 đòi đọc lại được lần hệ thống tự chuyển sang mù; lần từ chối là
  lúc hệ thống thật sự chuyển. Ghi ở mỗi lần luồng chớp tắt thì một lần khởi động lại tiến trình đòi bấm nút dù không
  ai đặt — bắt quán bấm nút vô cớ.

**Rejected alternatives:**

- *WebSocket.* Bác: chỉ cần một chiều (§1.1); SSE là HTTP thường, Gin có sẵn.
- *Đẩy dữ liệu đầy đủ qua luồng.* Bác: *Why* thứ nhất.
- *Một cửa sổ chờ N giây trước khi coi là mù.* Bác: U-061.
- *LISTEN/NOTIFY của PostgreSQL.* Bác lúc này: RB-1 một tiến trình; thêm một kết nối và một phụ thuộc mà không đổi
  hành vi. Mở lại khi RB-1 bị xem lại.

**Chọn khi thi công, Claude chấp nhận khi duyệt (2026-10-12):** mọi giao dịch có hạn 5 giây (`postgres.InTx`) để cửa không treo khi database không trả lời (vế PT-2); luồng SSE đọc mốc database ở mỗi `heartbeat`, database không trả lời thì luồng đóng — khi không còn luồng nhận đơn của quầy hoặc chủ quán, đó là quán mù.

**Suy ra, không phải lời chủ quán** (`CLAUDE.md` §7.2): nút tạm dừng lớp `chu_quan`; nút báo mù và mở lại lớp
`quay_hoac_chu_quan`; khoảng mù chỉ ghi khi có đơn bị từ chối; chu kỳ 20 giây; nhịp `heartbeat` 10 giây.

**Sửa đổi 2026-11-06 (T-308, chủ repo):** chủ quán yêu cầu trang Vận hành cũng nhận được đơn và có quyền điều hành.
Trang ấy mở chính `GET /counter/events`, đọc `GET /counter/queue` và `GET /service-board` khi có tín hiệu;
không dùng luồng trạm làm dấu hiệu nhìn thấy đơn. Hai cửa đọc nhận lớp `quay_hoac_chu_quan`.
Chủ quán không đứng quầy được duyệt/từ chối đơn còn Chờ xác nhận và ghi đem ra từng thứ cho bàn
qua các cửa hiện có; cửa huỷ đơn sau xác nhận, thu và hoàn tiền giữ lớp `quay`. Hàng chờ hiển thị
trực tiếp trên Vận hành, nên luồng của trang này được đếm như một người quán đang nhìn thấy đơn.
Khi cả quầy và Vận hành đều đóng, I-008 vẫn chặn ba kênh khách tự bấm; khoảng mù đã ghi chỉ khép
bằng nút người bấm. Quyền mới được kiểm trong giao dịch, vết ghi đúng người thao tác (I-012).
Chủ repo xác nhận cách triển khai này 2026-11-08 (chọn *"Duyệt và tích hợp T-308"*); Claude duyệt diff và chạy lại gate.

**Applies to:** `P3-12`; `be/` (bộ phát, hai luồng, đường đọc quầy, ba nút, cửa tạo lượt gọi); `docs/product/3-be/09-realtime-du-phong.md` ·
`openapi.yaml` · `02-vai-va-quyen.md`; **ADR-041** · **ADR-045** · **ADR-047** · **ADR-078** · **ADR-088**.

### ADR-098 — Giảm giá cả đơn: cột trên hoá đơn, chỉ chủ quán nhập, kèm tên khách; doanh thu là số sau giảm

**Trạng thái:** Đã chốt 2026-10-12, **giao cho phiên** (task `T-175`; lời **U-058** ở `master_plan/shop-facts.md` §8.9 D41).
Claude Code thiết kế, Codex thi công. Sửa điểm *giảm giá từ chối kèm mã* của **ADR-089**.

**Decision:**

1. **Chỗ cất:** migration mới thêm vào `bill` hai cột `discount_vnd` (`bigint NOT NULL DEFAULT 0`, không âm) và
   `discount_customer_name` (văn bản); `bill_discount_customer_name_check`: có giảm (`> 0`) ⇔ tên không trắng.
   `bill_parts_equal_due_check` thay bằng bản mới cùng tên: tiền mặt + chuyển khoản + trả trước + nợ + giảm = `due_vnd`.
   `due_vnd` vẫn là tổng các dòng đơn (giá trước giảm); giảm không vượt `due_vnd` vì mọi phần không âm.
2. **Doanh thu và đối soát:** doanh thu của hoá đơn = `due_vnd − discount_vnd`; két chỉ đọc phần tiền mặt nên phép
   trừ két không đổi. Mọi câu ở `db/reconcile/` và đường đọc cộng doanh thu từ `due_vnd` phải trừ giảm giá.
3. **Ai nhập:** ba cửa trao tiền (`hoadon/dong` · `hoadon/trao_tai_quay` · `hoadon/giao_xong`) nhận `discount_vnd` và
   `discount_customer_name`. Giảm dương mà người đã qua quyền **không phải chủ quán** ⇒ `owner_only` (lời: *chủ quán
   nhập*). Không trần, không lý do (lời chọn U-058). Thiếu tên khi có giảm ⇒ `invalid_request` field
   `discount_customer_name`; tên khi không giảm ⇒ `invalid_request` cùng field. Mã `order_discount_undecided` bị gỡ.
4. **Không có cửa sửa giảm giá sau khi hoá đơn đã ghi** — hoá đơn không sửa (đã là luật); sai thì hoàn (`hoadon/hoan`).
5. Migration lùi có khoá chặn: có dòng giảm dương thì từ chối lùi.

**Why:** cột trên hoá đơn vì giảm là *của một lần thu tiền cả đơn* (§8.9: cho cả đơn); doanh thu đọc được ngay từ một
dòng. Giữ `due_vnd` là tổng dòng để phép đối chiếu *hoá đơn = tổng dòng đơn* (I-002) đứng nguyên. Chủ quán là người duy
nhất giảm vì lời nói *chủ quán nhập* — người đứng quầy không đặt giá (§8.9 *Những điều chưa suy ra*).

**Rejected alternatives:** *giảm trên từng dòng đơn* — lời nói cả đơn; *bảng giảm giá riêng* — một hoá đơn nhiều nhất
một lần giảm, bảng riêng là thêm một nối không cần; *trừ thẳng vào `due_vnd`* — phá phép đối chiếu tổng dòng.

**Suy ra, không phải lời chủ quán:** giảm không vượt tổng đơn; lời từ chối `owner_only` cho người khác chủ quán; tên
khách bắt buộc khi có giảm (lời nói *ghi tên khách được giảm giá*).

**Applies to:** `T-175`; `db/migrations/` · `db/tests/` · `db/reconcile/` · `be/internal/hoadon/`;
`docs/product/2-db/04-luoc-do-duong-tien.md` · `07-thu-tu-migration.md` · `docs/product/3-be/06-duong-tien.md` ·
`openapi.yaml`; **ADR-089** · **U-058**.

### ADR-099 — Cửa nhập bù hoá đơn từ sổ giấy: gõ lại từng món như đã bán, giá dựng lại ở mốc bán, không sinh việc bếp

**Trạng thái:** Đã chốt 2026-10-13, **giao cho phiên** (task `T-174`; lời **U-079** ở `master_plan/shop-facts.md` §6
quy tắc 11, đóng ở `T-173`). Claude Code thiết kế, Codex thi công. Thực hiện điểm 5 của **ADR-095**.

**Decision:**

1. **Một đường gọi:** `POST /sale-days/{sale_date}/paper-entries`, lớp `quay_hoac_chu_quan` (người giữ sổ và nhập lại:
   POS hoặc chủ quán). Thân: `paper_position` (1…số khai), `sold_at` (giờ trên giấy — thuộc `sale_date` theo múi giờ quán,
   trước `now()`), `kind` = `table` (kèm `dining_table_id`) hoặc `takeaway` (kèm đúng các trường liên hệ của đơn hotline:
   điện thoại, cách trao, giờ cần, địa chỉ khi giao — `I-022`), `items` cùng hình lượt gọi, phần trả như cửa trao tiền
   (`cash_vnd` · `transfer_vnd` · `debt_vnd` + `debtor_name`/`debt_note`; giảm giá như **ADR-098**).
2. **Mang đi trên giấy là đơn `phone_preorder`** (*cách đọc của phiên*: khi mất mạng khách đặt qua hotline và quán ghi
   giấy cùng POS — §6 quy tắc 11, lời U-035; không kênh mang đi nào khác không gắn bàn mà người của quán nhập). **Tại bàn
   là một phiên bàn của bàn ấy mở và đóng ở `sold_at`**, một đơn `staff_pos`.
3. **Giá ở mốc bán, cùng một hàm giá** (`gia.Tinh`, **ADR-086**) đọc menu **tại một mốc**: dòng menu có vết sửa sau mốc
   thì dùng bản trước của vết sửa sớm nhất sau mốc; dòng tạo sau mốc thì không có ở mốc; món ngừng bán sau mốc vẫn bán
   được ở mốc. Đường hiện tại gọi hàm ấy với mốc `now()`. Không đường tính giá thứ hai (`grep` chứng minh).
4. **Không sinh việc bếp, không đi vòng đời từng bước:** đơn tạo ở `completed`, phiên `closed`, bàn đã dọn ở `sold_at`;
   hoá đơn `booked_at = sold_at`, `sale_date` của sổ, `paper_ledger_id` · `paper_entry_count` · `paper_position`, người là
   người nhập bù. Một giao dịch; mọi câu sửa khai lý do vết *nhập bù sổ giấy*. Khoá chung của ngày như mọi cửa tiền.
5. **Từ chối:** ngày chưa khai sổ ⇒ `paper_ledger_missing`; vị trí đã nhập ⇒ ánh xạ `bill_paper_position_key`; vị trí
   ngoài 1…N ⇒ `invalid_request` field `paper_position`; `sold_at` ngoài ngày ⇒ `invalid_request` field `sold_at`; ngày đã
   ký ⇒ `sale_day_reconciled`; bàn có phiên chồng lên `sold_at` ⇒ ánh xạ ràng buộc chồng phiên.

**Why:** lời chủ quán *bán như nào nhập như thế* — từng món, bàn hoặc mang đi, giá lúc bán; doanh thu rơi vào ngày bán
(**ADR-037**). Bếp đã làm trên giấy, sinh việc trạm là sinh việc ma. Vết sửa giá (`I-018`) đã giữ bản trước của mọi lần
đổi, nên không cần bảng lịch sử giá.

**Rejected alternatives:** *nhập số tiền tay* — trái `I-013` và lời; *giá hiện tại* — trái lời chọn; *bảng lịch sử giá
riêng* — bản thứ hai của sự thật vết đã giữ; *nổ việc rồi đánh dấu đã ra bàn* — sinh việc trạm không ai làm.

**Suy ra, không phải lời chủ quán:** mang đi = `phone_preorder`; phiên tại bàn mở và đóng cùng `sold_at`; dọn bàn ở `sold_at`.

**Applies to:** `T-174`; `be/internal/hoadon/` · `be/internal/gia/` · `be/internal/don/` (nếu cần) ·
`docs/product/3-be/08-vet-va-nhap-bu.md` · `openapi.yaml`; **ADR-037** · **ADR-086** · **ADR-095** · **ADR-098** · **U-079**.

**Sửa đổi 2026-10-13 (Claude Code, lúc thi công T-174 — Codex dừng vì điểm 2 · 5 không khớp lược đồ):** `table_session`
không có cột mốc mở/đóng, và lược đồ không có ràng buộc chồng phiên theo thời gian — chỉ mục
`table_session_member_one_unpaid_session_key` chỉ chặn hai phiên **chưa đóng** của một bàn. Đọc lại, không migration:
(a) phiên nhập bù được **tạo thẳng ở `closed`** (dòng `table_session_member` `session_closed = true`, `cleaned_at = sold_at`)
trong cùng giao dịch với hoá đơn — khoá ngoại hoãn `table_session_bill_fkey` giữ "phiên đóng thì có hoá đơn"; không đi qua
`open`/`serving`, nên không câu UPDATE nào trên phiên; (b) mốc bán của phiên **là** `bill.booked_at = sold_at`, các
`created_at` là lúc gõ; (c) vì phiên sinh ra đã đóng, nó không chạm chỉ mục một-phiên-chưa-đóng: nhập bù cho bàn đang có
khách ngồi là được — **bỏ lời từ chối *bàn có phiên chồng lên `sold_at`*** ở điểm 5 (không có dữ liệu để biết chồng). Bàn
không tồn tại ⇒ `invalid_request` field `dining_table_id`. Lý do: thêm cột mốc phiên là đổi lược đồ cho một kiểm không lời
chủ quán nào đòi; hoá đơn đã mang mốc bán.

### ADR-100 — Pha 4 dựng giao diện bằng shadcn/ui: mọi primitive lấy từ CLI shadcn, không bộ UI thứ hai

**Trạng thái:** Đã chốt 2026-10-13, **chủ repo quyết** (*"yêu cầu dung shadcn"*, ngay sau khi ký mở pha 4 ở `T-176`).
Ghi ở `T-178` (Claude Code). Là nền của bước chốt nền tảng pha 4; các phần còn để mở nói ở cuối ADR này.

**Decision:**

1. **Primitive giao diện của `fe/` là shadcn/ui** (nền Radix, Tailwind CSS 4) — nút, ô nhập, hộp thoại, bảng, nhãn, thông báo…
   Mỗi primitive được thêm bằng CLI shadcn vào `fe/src/components/ui/`, **từng cái khi một màn cần**, không thêm cả bộ.
2. **Không bộ UI thứ hai** (MUI, Ant Design, Chakra, Mantine, Headless UI…) và **không tự viết lại** một primitive shadcn đã
   có. Cần hành vi khác ⇒ biến thể `cva`, class, token theme, hoặc component bọc ở tầng trên — không sửa tay focus,
   bàn phím hay accessibility của primitive.
3. **Ghim phiên bản**: CLI shadcn chạy theo một bản ghim ghi ở file cấu hình shadcn và file gói của `fe/`; `latest` không
   phải phiên bản đã duyệt. Bản ghim chốt ở lượt dựng khung `fe/`.
4. Phần còn lại của stack đã được chủ repo chọn cùng ngày và ghi ở tài liệu tham khảo pha 4
   (`docs/private/fe/fe_guidance/fe-01-rendering.md` §1): Next.js 16.4 App Router + TypeScript, TanStack Query cho dữ liệu
   server, Zustand cho trạng thái client. ADR này chỉ chốt vế UI; chép lại các vế kia vào owner pha 4 là việc của bước chốt
   nền tảng.

**Why:** chủ repo yêu cầu. Lý lẽ đi kèm: code primitive nằm trong repo (không phải hộp đen trong `node_modules`) nên Codex
và Claude đọc, duyệt và sửa biến thể được; Radix lo bàn phím và accessibility; một bộ UI duy nhất giữ mọi màn — quầy, bếp,
khách, chủ quán — cùng một ngôn ngữ, và phiếu việc không phải đoán dùng thư viện nào.

**Rejected alternatives:** *bộ UI đóng gói sẵn (MUI, Ant Design)* — chủ repo không chọn; *tự viết primitive* — tốn công và
dễ hỏng accessibility; *trộn shadcn với một bộ khác cho màn admin* — hai ngôn ngữ giao diện, review phải đọc hai cách.

**Còn để mở (không phải ADR này quyết):** thư viện form (React Hook Form + Zod mới là đề xuất), khung test frontend, công cụ
sinh type từ `docs/product/3-be/openapi.yaml`, theme và token màu. **Đã chốt 2026-10-13 ở ADR-102** điểm 5 (P4-01).

**Applies to:** mọi bước pha 4 có giao diện; `fe/` (chưa tồn tại); `docs/private/fe/fe_guidance/fe-04-shared-components.md`
§1–§2 (đề xuất ba tầng component và danh sách primitive — tham khảo, chưa phải owner); **T-176**.

### ADR-101 — Pha 4 có kế hoạch riêng ở `master_plan/`, mã bước `P4-XX`, sổ `work/backlog_FE.md`; trang chủ quán *Menu & giá* là trang thử

**Trạng thái:** **Đã chốt** 2026-10-13, **giao cho phiên** (Claude Code, task `T-178`). Chủ repo ký mở pha 4 cùng ngày
(`T-176`, *"mở phase 4"*), rồi hỏi *"backlog của phase 4 đâu"* — lời **giao việc**, không phải lời xác nhận cách
chia bước dưới đây (`CLAUDE.md` §7.2). Chép hình dạng của **ADR-076** (pha 3) · **ADR-049** (pha 2) · **ADR-051**.

**Decision:**

1. **Kế hoạch pha 4 ở `master_plan/FE_master_plan_banh_cuon_ba_thanh.md`**, không sở hữu sự thật nào: thứ tự · mức ·
   đầu ra kiểm chứng được là của nó; trạng thái là của `work/backlog.md`.
2. **Mã bước `P4-01`…`P4-12`**, mô tả dài ở **`work/backlog_FE.md`**, khuôn entry của **ADR-051**.
3. **Ba thứ pha 4 không được làm:** đổi hợp đồng API (gửi ngược `F-XXX` về pha 3), tính tiền ở trình duyệt
   (**ADR-086**), đoán luật quán (`U-XXX`).
4. **Thứ tự:** nền (`P4-01` ADR · `P4-02` khung `fe/` · `P4-03` cổng frontend · `P4-04` danh tính) rồi **trang thử
   *Menu & giá*** (`P4-05`) trước màn quầy — theo yêu cầu chủ repo *"build page product với crud trước"*. Phạm vi
   trang đọc từ cửa của pha 3: xem, sửa có lý do, ngừng bán; không tạo món, không xoá.
5. **`docs/product/4-fe/` và `fe/` ra đời ở `P4-02`**, cùng lượt hàng §2 *Route, component* có owner.
6. **Mảng admin không nằm trong pha 4** — backend admin chưa mở (**ADR-068**).

**Why:** hình dạng đã chạy ba pha; trang *Menu & giá* có ít cửa nhất mà vẫn chạm tiền, nên khuôn rút từ nó đã qua
một lần duyệt chạm tiền trước khi nhân sang màn quầy; cổng frontend đứng trước mọi màn vì không có nó thì báo cáo
của Codex không có bằng chứng (`CLAUDE.md` §5).

**Rejected alternatives:** *dựng theo danh sách trang của `docs/private/fe/PAGES_INDEX.md`* — bản chép dự án khác,
trang không khớp cửa của quán này; *làm trang sản phẩm trước khi có khung và cổng* — trang thử không có bằng chứng
và khuôn rút ra chưa qua cổng; *đưa mảng admin vào pha 4* — không có cửa backend.

**Suy ra, chờ chủ repo xác nhận:** cách chia mười hai bước; trang thử đứng sau danh tính; mảng admin ngoài pha 4.

**Applies to:** `T-178`; `master_plan/FE_master_plan_banh_cuon_ba_thanh.md` · `work/backlog_FE.md` · `CLAUDE.md` §2;
**ADR-035** · **ADR-068** · **ADR-076** · **ADR-100**.

### ADR-102 — Thước của pha 4: màn đọc từ backend, ghi xong thì đọc lại, không cache giá; trình duyệt chỉ nói với Next, danh tính đi bằng header trên cả luồng quầy

> **Vế danh tính đã bị ADR-109 thay** — điểm 4 *tên đang chọn* và cả điểm 7 không còn hiệu lực; danh tính là cookie
> phiên. Đọc *Sửa đổi 2026-10-19* cuối ADR này.

**Trạng thái:** Đã chốt 2026-10-13, **giao cho phiên** (Claude Code, bước `P4-01`; chủ repo bảo *"hãy hoàn thành task
trên"* cùng ngày). Codex được giao phần kiểm kê chỉ đọc nhưng hết hạn mức trước khi chạy; Claude tự kiểm kê. Đóng bốn
phần *Còn để mở* của **ADR-100**; vế stack chủ repo chọn (Next.js App Router, TanStack Query, Zustand, shadcn/ui) đọc ở
`docs/product/2-db/10-quy-uoc-code.md` `QC-09` và **ADR-100**, không chép lại ở đây. Đề xuất gốc:
`docs/private/fe/fe_guidance/` (tham khảo, không owner) — ADR này chọn và bác từ đó.

**Decision:**

1. **Bốn nhóm người dùng, bốn cột.** Mỗi màn của pha 4 thuộc đúng một nhóm và đọc dòng của nhóm ấy; ô không ghi
   nguồn là lựa chọn của ADR này.

   | Nhóm | Cách lấy dữ liệu | Ghi xong làm gì | Mất kết nối bày gì | Dữ liệu chạm tiền đọc từ đâu |
   |---|---|---|---|---|
   | **Trạm chỉ đọc** | `GET /production-board` (công khai), kéo lại mỗi `poll_interval_seconds` **kể cả khi luồng sống**; `GET /production-board/events` chỉ là tín hiệu *đọc lại* (**ADR-097** điểm 1 · 3; `09-realtime-du-phong.md` §3) | Không ghi — màn không có nút (`05-realtime-va-du-phong.md` §1.3; bấm mẻ ở quầy) | Luôn hiện mốc `read_at` của lần đọc thành công cuối và phân biệt *rỗng vì hết việc* với *rỗng vì không đọc được* (`05-realtime-va-du-phong.md` §1.3); không nút thử lại | Không có số tiền |
   | **Quầy** | Đường đọc lớp `quay` kèm `X-Person-Id` (điểm 7); `GET /counter/queue` kéo theo chu kỳ của nó; `GET /counter/events` mở **suốt ca** ở vùng không bị tháo khi đổi phần nội dung, vì luồng ấy là dấu hiệu *quán còn nhìn thấy* (**ADR-097** điểm 4) | Chờ backend trả thành công rồi đọc lại mọi đường đọc màn đang dùng; không cập nhật lạc quan (điểm 2) | Dải báo mất luồng luôn nhìn thấy; *quán mù* và *tạm dừng* chỉ hiện theo `blind_since` · `paused_since` backend trả, không tự suy từ một lần lỗi luồng (**ADR-097** điểm 7; `09-realtime-du-phong.md` §3) | Số backend trả trên đường đọc hoặc `POST /price-quotes` (`01-hop-dong-api.md` §5, **I-013**) |
   | **Chủ quán** | Đường đọc lớp `chu_quan` kèm `X-Person-Id`; riêng trang Vận hành đọc `GET /counter/queue` và giữ `GET /counter/events` (lớp `quay_hoac_chu_quan`, T-308); đọc khi mở màn, khi quay lại cửa sổ, khi mạng về, sau mỗi lần ghi; kéo theo chu kỳ chỉ khi đường đọc trả `poll_interval_seconds` | Như quầy (điểm 2) | Lỗi đọc giữ bản cũ **kèm** cảnh báo và mốc, không bày bản cũ như hiện tại | Số backend trả; giá trên `GET /menu` (`03-ham-gia.md`) |
   | **Khách** | Đường đọc công khai (`GET /menu`, `GET /qr-codes/{code}`) không danh tính; được lấy trước ở server **cho từng request**, không cache trang hay dữ liệu ở tầng Next (điểm 3) | Hiện đúng thứ backend trả; mỗi lần bấm gửi sinh **một** `submission_code` và giữ nó cho mọi lần gửi lại của lần bấm ấy (`01-hop-dong-api.md` §8, **I-024**) | Lần gửi mất phản hồi là *chưa rõ kết quả*, không là *thất bại*; không tự gửi lại — người bấm lại thì gửi đúng dấu cũ | `POST /price-quotes` ngay trước khi gửi; số trên màn là số tính thử mới nhất, không cộng ở trình duyệt |

2. **Ghi xong thì đọc lại từ backend.** Không cập nhật lạc quan cho thao tác chạm đơn hay tiền; không ghi tay số hay
   trạng thái nào vào cache dữ liệu server từ phía trình duyệt — kể cả từ thân phản hồi của lệnh ghi hay từ dữ liệu
   kèm tín hiệu SSE; cache chỉ được làm mất hiệu lực rồi đọc lại. Lệnh ghi đã thành công mà lần đọc lại lỗi thì màn nói
   *đã ghi, chưa cập nhật được* — không mời gửi lại. Lệnh ghi không thử lại ngầm; đường đọc không thử lại lời từ chối có
   `code`.
3. **Dữ liệu chạm tiền không được giữ cũ.** Mọi dữ liệu server có thời gian còn tươi bằng không và đọc lại khi quay lại
   cửa sổ, khi mạng về; không cơ chế cache nào của Next (cache trang, cache theo thời gian, cache thành phần) bọc dữ liệu
   có giá, đơn, bàn, trạm hay tiền — cache của thư viện truy vấn là chỗ duy nhất giữ dữ liệu server ở phía FE. **Phép
   chấm:** `P4-03` thêm vào cổng frontend một phép chặn tĩnh cho (a) cú pháp cache của Next trong `fe/` và (b) lệnh ghi
   tay vào cache dữ liệu server, mỗi phép một ca hồi quy biết đỏ; `P4-05` chứng minh trên app thật cùng backend: chủ quán
   đổi giá ⇒ màn hiện số mới mà không tải lại trang.
4. **State ở ba chỗ, mỗi thứ một chỗ.**
   - *Dữ liệu server* (menu, đơn, hàng chờ, trạm, người, két, nợ…) — **chỉ** ở cache của TanStack Query; Zustand không
     bao giờ giữ bản sao.
   - *Nháp của người dùng* (giỏ, lượt gọi đang soạn) — Zustand, theo khoá ngữ cảnh (bàn, mã QR, đơn điện thoại…) để giỏ
     bàn này không đổ sang bàn khác; **chỉ món, số lượng, tuỳ chọn — không một số tiền nào**; không lưu xuống bộ nhớ
     trình duyệt ở bản đầu. Nháp một form, hộp thoại đang mở: state cục bộ của form. Bộ lọc, ngày bán đang xem, mục
     đang mở: trên URL.
   - *(Không còn hiệu lực — **ADR-109** thay, *Sửa đổi 2026-10-19*.)* *Tên đang chọn* — Zustand, lưu trên máy (lời **U-075**: *"chọn tên"*, máy tin tên được chọn); chỉ giữ mã người
     và nhãn lúc chọn, không cờ quyền — quyền đọc từ backend (`02-vai-va-quyen.md`). Server không đọc tên đang chọn.
   - **Đổi người** (chọn tên khác, hay bỏ chọn): xoá **toàn bộ** cache dữ liệu server, bỏ mọi nháp, đóng rồi mở lại
     luồng quầy với người mới. Lý do: đường đọc lớp `quay` · `chu_quan` trả theo người gọi, và một nháp người trước soạn
     mà gửi dưới tên người sau là ghi sai người gửi. Lệnh ghi đang bay không huỷ được trên dây; kết quả của nó không ghi
     vào cache của người mới vì cache đã xoá và sẽ đọc lại.
5. **Bốn phần mở của ADR-100.**
   - *Thư viện form:* **React Hook Form + Zod**, ghép qua thành phần form mà bản shadcn đã ghim cung cấp (ADR-100 điểm 1 ·
     2). Zod chỉ kiểm **hình** theo hợp đồng (bắt buộc, kiểu, độ dài); luật và giá là của backend — lời từ chối có
     `field` gắn vào đúng ô (`01-hop-dong-api.md` §3). Lý do: tài liệu form của shadcn dựng trên hai thư viện này, nên
     không phải viết lớp nối riêng.
   - *Khung test frontend:* **Vitest + React Testing Library** trên môi trường DOM giả lập, chạy trong cổng frontend
     (`P4-03`). Lý do: chạy TypeScript và ESM không cần bước biên dịch riêng, một khung cho cả lớp gọi API lẫn thành
     phần. Kiểm trên trình duyệt thật (cắt backend, luồng thật) **không** chọn công cụ ở đây: `P4-06` · `P4-12` chạy app
     thật cùng backend và dán bằng chứng; cần tự động hoá thì bước ấy mở ADR.
   - *Sinh type từ `openapi.yaml`:* **openapi-typescript** sinh type (không sinh code chạy), **openapi-fetch** là lớp
     gọi có kiểu theo đường gọi của hợp đồng. Lý do: không đường gọi nào phải gõ kiểu tay (ô cổng §9 thứ nhất), và lớp
     gọi mỏng đủ để `P4-02` bọc thêm việc đọc `Error`. Số `int64` của hợp đồng sinh thành số của JavaScript — chấp nhận
     vì mã và số tiền của một quán nằm xa giới hạn số nguyên an toàn; `P4-02` ghi điều ấy cạnh lệnh sinh.
   - *Theme và token:* **biến CSS của shadcn** là token màu duy nhất, một theme sáng, bảng màu trung tính mặc định của
     lệnh khởi tạo; màn không gõ thẳng mã màu. Đổi màu thương hiệu là sửa token một chỗ — sở thích của chủ repo, không
     chặn bước nào. Theme tối cho màn trạm: `P4-09` quyết sau khi xem trên thiết bị thật.
6. **Ba phần nền.**
   - *Trình quản lý gói:* **npm**, lockfile của npm nằm trong `fe/` và được commit, cổng cài bằng lệnh cài đúng
     lockfile. Lý do: đi kèm Node (`QC-09`), không thêm một công cụ phải ghim. **Cách ghim:** phiên bản chính xác
     trong file gói của `fe/` cho Next, React, shadcn CLI và các thư viện của điểm 5, không dải phiên bản; số cụ thể là của
     `P4-02` (**ADR-100** điểm 3).
   - *Cách gọi backend:* **cùng origin.** Trình duyệt chỉ gọi server Next; Next chuyển tiếp sang backend, địa chỉ backend
     là biến môi trường phía server. Lý do: `be/` không có CORS (đo 2026-10-13: không middleware hay header
     `Access-Control-*` nào dưới `be/`), và pha 4 không đổi backend (**ADR-101** điểm 3); cùng origin cũng là cách
     `tools/swagger/` đã đứng trước server Go. Cơ chế chuyển tiếp do `P4-02` chọn, với một ràng buộc: **không đệm** luồng
     `text/event-stream`.
   - *Telemetry và phản hồi cho agent của Next:* tắt ở `P4-02`; bật lại là quyết của chủ repo — không gửi dữ liệu ra
     ngoài khi chưa ai đồng ý.
7. *(Không còn hiệu lực — **ADR-109** thay, *Sửa đổi 2026-10-19*.)* **Danh tính trên luồng quầy: không đổi hợp đồng, không đổi backend.** Trình duyệt mở `GET /counter/events` bằng
   **fetch đọc luồng**, không bằng `EventSource`, nên gửi `X-Person-Id` trong header như mọi đường gọi khác
   (`openapi.yaml` `PersonIdentity`; `authz.ChonTen` (gỡ ở `T-190`, 2026-10-14) chỉ đọc header, không đọc query hay cookie). Vì vậy
   **không cần `F-XXX`** gửi về pha 3. `EventSource` vẫn dùng được cho luồng trạm công khai, nhưng lớp realtime của
   `P4-06` dùng một cách nối cho cả hai luồng. Ba điều `P4-06` phải chứng minh trên app thật: (a) đóng tab quầy ⇒ backend
   thấy luồng quầy đóng — một tầng chuyển tiếp giữ luồng lên backend sau khi trình duyệt đã đi sẽ làm sai dấu hiệu
   *quán còn nhìn thấy* của **ADR-097** điểm 4; (b) tự nối lại, và mỗi lần nối lại đọc lại nhờ `hello`; (c) luồng không
   bị đệm. Chứng minh được (a) hay (c) là **không** làm được qua Next ⇒ lúc ấy mới là `F-XXX` gửi về pha 3.
8. **Câu hỏi còn mở của `fe_guidance` đi đâu** (mỗi câu một chỗ; *ADR* = điểm của ADR này):

   | Câu | Đi đâu |
   |---|---|
   | fe-01 §8.1 · fe-02 §7.2 · fe-03 §8.4 (vế SSE) · nextjs §4.4 — danh tính SSE, origin, CORS, URL theo môi trường | ADR điểm 6 · 7; biến môi trường cụ thể: `P4-02` |
   | fe-01 §8.2 · fe-03 §8.4 (vế giá) — khách biết giá vừa đổi | ADR điểm 1 dòng *Khách* · 3: không tín hiệu riêng; đọc lại khi quay lại cửa sổ và tính thử ngay trước khi gửi. Cần hơn thế ⇒ `F-XXX` gửi pha 3 ở `P4-10` |
   | fe-01 §8.3 · fe-02 §7.1 — tín hiệu → nhóm dữ liệu đọc lại, chu kỳ trước lần đọc đầu, ngưỡng thiếu `heartbeat`, tab nền | `P4-06` |
   | fe-01 §8.4 · fe-03 §8.1 — lưu tên, dọn cache khi đổi người, lệnh ghi đang bay | ADR điểm 4; nhiều tab cùng máy: ~~`P4-04`~~ → `P4-06` (*Sửa đổi 2026-10-19*) |
   | fe-01 §8.4 (vế owner) · nextjs §4.5 — owner FE nhận cách render, cache, realtime | `docs/product/4-fe/`, mở ở `P4-02` (**ADR-035**), dựa trên ADR này |
   | fe-01 §8.5 · fe-02 §7.5 · fe-03 §8.5 · fe-04 §7.5 · nextjs §4.1 · §4.2 — bản ghim, khung test, sinh type, form, gói | ADR điểm 5 · 6; số phiên bản: `P4-02`; nối `fe/` vào cổng: `P4-03` |
   | fe-01 §8.5 (vế API thiếu) · fe-02 §7.3 · fe-03 §8.3 · fe-04 §7.1 — đường đọc hay enum hợp đồng còn thiếu | bước gặp nó (`P4-07` · `P4-08` · `P4-09` · `P4-11`) ghi `F-XXX` gửi pha 3; màn chờ (**ADR-101** điểm 3) |
   | fe-02 §7.4 · fe-04 §7.2 — chữ theo `ErrorCode`, gắn `field`, nhãn trạng thái | lớp đọc lỗi: `P4-02`; mỗi mã có chữ: ô cổng §9 (`P4-03` chấm, mỗi bước thêm chữ cho mã của mình). **Chữ hiện cho khách** (kể cả lúc ngừng nhận đơn) là luật quán (kế hoạch §2) ⇒ `U-XXX` mở ở `P4-10` |
   | fe-02 §7.5 (vế cấu hình sau đo) | `P4-05` — trang thử rút khuôn |
   | fe-03 §8.2 — dấu gửi lại sống qua tải lại trang, bỏ nháp sau lỗi | `P4-07` (đơn điện thoại, POS) · `P4-10` (khách) |
   | fe-04 §7.3 — cài đặt máy trạm, theme tối, cỡ chữ trên thiết bị thật | `P4-09`; token: ADR điểm 5 |
   | fe-04 §7.4 — thành phần dùng chung thật, danh mục ở đâu | danh mục ở `docs/product/4-fe/` (`P4-02`); nâng lên dùng chung khi có nơi dùng thứ hai |
   | fe-04 §7.5 (vế kiểm accessibility) | ~~`P4-03`~~ → `P4-05` (*Sửa đổi 2026-10-19*) |
   | nextjs §4.3 — thư viện nhận, ranh giới state | ADR điểm 4 · 5 và **ADR-100** |
   | nextjs §4.6 — trang tĩnh, hoãn prefetch | mặc định không; `P4-10` xét sau khi đo |
   | nextjs §4.7 — telemetry, ai duyệt đổi phiên bản | ADR điểm 6; đổi phiên bản là một task, Claude duyệt (**ADR-054**) |

**Why:**

- *Đọc lại thay vì vá cache:* rủi ro lớn nhất của pha là màn giữ giá cũ (kế hoạch §10). Một nguồn số duy nhất — backend —
  và một cách duy nhất để màn biết số mới — đọc lại — là cùng lý lẽ **ADR-097** dùng cho SSE: tín hiệu không mang số thì
  không thể khác đường đọc. Ghi vào cache từ trình duyệt là bản thứ hai của sự thật.
- *Xoá sạch khi đổi người:* máy quầy dùng chung, tên là lời tự khai (U-075); dọn một phần thì phải biết đường đọc nào
  phụ thuộc người — một danh sách sẽ trôi, như bảng *cửa nào chạm màn nào* **ADR-097** đã bác.
- *Cùng origin + fetch đọc luồng:* giải được danh tính trên SSE mà không chạm hợp đồng hay backend — hai thứ pha 4 không
  được đổi; mỗi phương án khác đều cần một trong hai.

**Rejected alternatives:**

- *Cập nhật lạc quan, hay ghi phản hồi của lệnh ghi vào cache.* Bác: *Why* thứ nhất; nhanh hơn một lần đọc trên mạng nội
  bộ của một quán không đáng một bản số thứ hai.
- *Danh tính SSE qua tham số trên đường dẫn hay cookie.* Bác: backend chỉ đọc header — cả hai là đổi hợp đồng và backend.
- *Next tự thêm header ở tầng chuyển tiếp từ cookie của riêng FE.* Bác lúc này: thêm một chỗ cất danh tính thứ hai; giữ
  làm đường lùi nếu `P4-06` chứng minh fetch đọc luồng không đi được.
- *Khác origin + CORS ở backend.* Bác: đổi backend; thêm cấu hình theo môi trường mà một quán một máy không cần.
- *pnpm hay Yarn.* Bác: thêm một công cụ phải ghim, không đổi điều gì quán thấy.
- *Jest.* Bác: cần thêm bước biên dịch TypeScript/ESM; Vitest làm cùng việc ít cấu hình hơn.
- *Sinh cả client đầy đủ từ hợp đồng (bộ sinh code).* Bác: sinh nhiều code không ai đọc; type + lớp gọi mỏng đủ cho ô cổng
  *không gõ tay*.
- *Lưu nháp có giá tạm.* Bác: `01-hop-dong-api.md` §5, **I-013**.

**Suy ra, không phải lời chủ quán hay chủ repo** (`CLAUDE.md` §7.2): mọi lựa chọn ở điểm 5 · 6 · 7; *bỏ nháp khi đổi
người*; *khách không có tín hiệu đổi giá riêng*; *không tự gửi lại lần gửi chưa rõ kết quả*; *telemetry tắt*. Chủ repo
đổi bất kỳ điểm nào thì sửa ADR này trước khi bước dựa vào nó bắt đầu.

**Applies to:** `P4-01`; mọi bước `P4-02`…`P4-12`; `fe/` (chưa tồn tại); `docs/product/2-db/10-quy-uoc-code.md` `QC-09`;
`master_plan/FE_master_plan_banh_cuon_ba_thanh.md` §6 · §10; **ADR-054** · **ADR-086** · **ADR-097** · **ADR-100** ·
**ADR-101** · **U-075** · **I-013** · **I-024**.

**Sửa đổi 2026-10-19 (Claude Code, `T-202`; chủ repo bảo *"hãy làm theo đề xuất của bạn"* cùng ngày):**

- *Danh tính.* **ADR-109** (chủ repo duyệt 2026-10-14) thay danh tính chọn tên bằng tài khoản và cookie phiên; `T-190`
  gỡ `X-Person-Id` ở backend, `P4-04` gỡ ở `fe/`. Vì vậy vế *tên đang chọn* của điểm 4 và **cả điểm 7** không còn hiệu
  lực; chữ *kèm `X-Person-Id`* ở dòng *Quầy* · *Chủ quán* của điểm 1 đọc là *kèm cookie phiên*. Vế *đổi người thì xoá
  sạch cache* của điểm 4 vẫn đứng: nay là đăng nhập · đăng xuất · đổi mật khẩu (`docs/product/4-fe/01-khung-fe.md` §3.1).
  Ba điều điểm 7 bắt `P4-06` chứng minh trên luồng quầy — (a) đóng tab thì backend thấy đóng, (b) tự nối lại và đọc lại,
  (c) không đệm — vẫn là việc của `P4-06`, chỉ là luồng mang cookie thay header.
- *Hai việc điểm 8 giao mà bị rơi.* `P4-03` · `P4-04` đã Done mà không làm *kiểm accessibility* (`fe-04` §7.5) và *nhiều
  tab cùng máy*. Giao lại: accessibility → `P4-05` (trang đầu có hộp thoại sửa, rút khuôn cho mọi trang sau); nhiều tab
  → `P4-06` (lớp chung của màn sống). Bước nhận ghi ở `work/backlog_FE.md`.
- *Điểm 3 trong code.* `fe/src/lib/api/provider.tsx` đã tắt *đọc lại khi quay lại cửa sổ* cho mọi query, trái điểm 3;
  `T-202` gỡ, kèm test.
- **Suy ra, không phải lời chủ repo:** chọn `P4-05` · `P4-06` làm bước nhận.

### ADR-103 — Mảng admin vào sổ pha 4 dưới dạng mười một bước bị chặn, theo đúng danh sách trang của `PAGES_INDEX.md`

**Trạng thái:** **Đã chốt** 2026-10-13, **chủ repo** (Claude Code, task `T-179`). Nguyên văn: *"work/backlog_FE.md
hãy cập nhật file trên làm cả phần admin kết hợp với docs/private/fe/PAGES_INDEX.md docs/private/fe/fe_guidance"*.
Claude hỏi lại hai câu; chủ repo chọn **"Thêm bước admin bị chặn"** (không chọn *mở backend admin trước*, không chọn
*chỉ ghi làm tham khảo*) và chọn phạm vi **"Đúng các trang trong PAGES_INDEX"**, kể cả trang không có dữ kiện quán.
Đây là câu của chủ repo về FE admin mà **ADR-101** mục *Suy ra* còn chờ.

**Decision:**

1. **Sửa ADR-101 điểm 6.** Mảng admin **có** bước trong pha 4: mười một bước `P4A-01`…`P4A-11`, mô tả dài ở **sổ
   riêng `work/backlog_done/backlog_FE_AD.md`** — chủ repo cùng ngày: *"hãy tạo thêm 1 file backlo_fe_ad.md cho các task của
   admin"* (tên chuẩn hoá theo `backlog_FE.md` · `backlog_AD_DB.md`, cùng khuôn ADR-051); thứ tự · mức · chặn ở
   `master_plan/FE_master_plan_banh_cuon_ba_thanh.md` §6a; hàng §2 của `CLAUDE.md`.
2. **Không mở backend admin.** ADR-068 vẫn đúng ở tầng API: chưa có cửa admin nào trong
   `docs/product/3-be/openapi.yaml`. Mỗi bước `P4A-XX` vì thế **bị chặn**, và chỉ được *Ready* khi đủ ba điều:
   (a) chủ repo mở một kế hoạch backend admin và cửa mà trang cần đã có trong hợp đồng; (b) câu `U-XXX` của bước,
   nếu có, đã đóng; (c) `P4-04` đã *Done*. Pha 4 vẫn không đổi hợp đồng (ADR-101 điểm 3).
3. **Danh sách trang lấy đúng từ `PAGES_INDEX.md`, cách làm thì không.** Bản ấy chép dự án khác: đăng nhập JWT,
   WebSocket, CRUD tự do. Pha 4 vẫn theo **ADR-102** (danh tính bằng chọn tên, đọc lại sau ghi, luồng SSE) và
   `docs/private/fe/fe_guidance/`. Tên route trong `PAGES_INDEX.md` chỉ là **tên nguồn của trang**, không phải route
   đã chốt — owner của route ra đời ở `P4-02` (**ADR-035**).
4. **Trang không có dữ kiện quán không được bịa luật.** Mỗi nhóm như vậy có một câu mở: báo cáo tổng kết (**U-081**),
   thêm · xoá món, combo, danh mục, topping (**U-082**), tài khoản nhân viên (**U-083**), giao việc (**U-084**),
   marketing (**U-085**), đào tạo (**U-086**). Chỗ `PAGES_INDEX.md` trái với dữ kiện đã có thì dữ kiện thắng: trang
   kho không có *dự kiến hết* vì máy không kết luận thiếu (`master_plan/shop-facts.md` §8.4, `U-045` đã đóng).
5. **Bước admin không chặn cổng pha 4.** Cổng §9 và `P4-12` không chờ `P4A-XX`.

**Why:** chủ repo muốn thấy phần admin trong sổ frontend ngay; viết mô tả trước mà không cho bước nào *Ready* giữ
được cả lời ấy lẫn sự thật là chưa có cửa backend để gọi. Ghi bước bị chặn rẻ hơn mở một lane backend chưa ai lên
kế hoạch, và không màn nào bị dựng trên một cửa không tồn tại.

**Rejected alternatives:** *mở backend admin trước rồi mới viết bước frontend* — chủ repo không chọn; *chỉ trỏ tới
`PAGES_INDEX.md` làm tham khảo* — chủ repo không chọn; *chỉ giữ trang có dữ kiện quán* — chủ repo chọn đúng danh sách
`PAGES_INDEX.md`, nên trang chưa có luật nhận một câu `U-XXX` thay vì bị bỏ.

**Suy ra, chờ chủ repo xác nhận:** cách gộp trang thành mười một bước và mức của từng bước; điều (c) ở điểm 2;
điểm 5. Ba nhóm admin đã có dữ kiện và lược đồ nhưng **không có trang** trong `PAGES_INDEX.md` — chấm công (§8.7),
khoản của người, khoản chi (§8.10) — chưa có bước; thêm hay không là lời của chủ repo.

**Applies to:** `T-179`; `work/backlog_FE.md` · `master_plan/FE_master_plan_banh_cuon_ba_thanh.md`;
**ADR-035** · **ADR-051** · **ADR-068** · **ADR-101** · **ADR-102**.

**Sửa đổi 2026-11-22 (T-363, chủ repo):** vế *trang kho không có dự kiến hết* của điểm 4 không còn đứng. Chủ repo chọn
cho máy hiện *ước tính còn dùng N ngày* (chỉ để xem, không nhắc, không chặn bán) và gộp trang Kho cùng trang Nguyên liệu
vào trang Khoản chi — lời ở `master_plan/shop-facts.md` §8.10 *Lượt 2026-11-22*; thiết kế dựng ở `work/backlog_done/backlog_KC.md` KC-01.

**Sửa đổi 2026-12-24 (T-557, chủ repo).** `PAGES_INDEX.md` và bốn file mục lục cùng nguồn trong `docs/private/fe/shared/` rời repo; chủ repo, khi được
hỏi có bỏ năm file ấy không, trả lời: *"bỏ"*. Các câu trên giữ nguyên làm lịch sử. Đọc lại bản cũ: `git show 5bc13842:docs/private/fe/PAGES_INDEX.md`.

### ADR-104 — Lời chủ quán 2026-10-14 lật hai luật đã dựng: tài khoản có mật khẩu thay chọn tên, SSE thay Telegram

**Trạng thái:** **Đã chốt** 2026-10-14 — lời chủ quán do chủ repo chuyển trong hội thoại (Claude Code, task `T-180`).
Nguyên văn: U-083 *"mỗi nhân viên 1 tk có mật khẩu riêng"*; U-080 *"sse event"*. Lời U-083 trái lời U-075 đã chốt
2026-10-09 (*"chọn tên"*, không mã, không mật khẩu); Claude hỏi lại, chủ repo chọn **"Thay U-075 hoàn toàn"** — mọi
người làm, kể cả chủ quán, vào máy bằng tài khoản và mật khẩu riêng.

**Decision:**

1. **Danh tính đổi từ chọn tên sang tài khoản có mật khẩu riêng.** `master_plan/shop-facts.md` §8.8 là owner của lời;
   đoạn *chọn tên* ở đó giữ làm vết. ADR-085 đã tách *danh tính* khỏi *cách đăng nhập* (`authz.Authenticator`), nên
   lời mới đổi **cách đăng nhập**, không đổi ma trận vai × cửa của `docs/product/3-be/02-vai-va-quyen.md`.
2. **Code đã dựng theo U-075 đứng nguyên tới khi thiết kế mới được duyệt.** T-143 (`authz.ChonTen` đọc header
   `X-Person-Id`) và ADR-102 điểm 7 (danh tính đi bằng header) là luật cũ còn chạy; không ai sửa chúng, và không ai
   dựng đăng nhập mật khẩu, trước khi có một task thiết kế mức **L3** (danh tính chạm mọi cửa ghi tiền, chạm hợp đồng
   API) được chủ repo duyệt và `U-088` đã đóng.
3. **`P4-04` dừng.** Bước *Danh tính và khung theo vai* của pha 4 dựng màn chọn tên — đúng thứ vừa bị thay. Nó rời đầu
   *Ready* và chờ thiết kế ở điểm 2. `P4A-06` (trang nhân viên) chờ thêm `U-088`.
4. **Đường báo đơn web về quầy là sự kiện SSE của màn quầy** (`GET /counter/events`, ADR-097), thay Telegram mà
   ADR-041 đặt tên 2026-09-07. `master_plan/shop-facts.md` §1 là owner; ADR-041 đứng nguyên ở vế PT-2 (một VPS).
   `P4-07` hết chờ U-080.

**Why:** lời chủ quán là sự thật nghiệp vụ (CLAUDE.md §3.5) — khi nó lật một luật đã có code, chỗ nguy hiểm là một
phiên sau đọc `P4-04` ở đầu *Ready* rồi dựng tiếp màn chọn tên. Ghi một ADR chặn đường ấy rẻ hơn gỡ màn sau.

**Rejected alternatives:** *chỉ áp mật khẩu cho trang admin, quầy vẫn chọn tên* — chủ repo không chọn; *để U-083 mở
và hỏi lại chủ quán* — chủ repo không chọn; *giao Codex dựng đăng nhập ngay* — chưa có thiết kế, `U-088` còn mở, và
CLAUDE.md §7.4 giữ thiết kế ở Claude.

**Suy ra, chờ chủ repo xác nhận:** Telegram không còn làm gì trong hệ thống (lời chỉ nói *sse event*); màn quầy có
phát tiếng khi có đơn mới hay không là việc thiết kế của `P4-07`, không phải dữ kiện quán; mức L3 của task thiết kế.

**Applies to:** `T-180`; `P4-04` · `P4-07` · `P4A-06`; **ADR-041** · **ADR-085** · **ADR-097** · **ADR-102** điểm 7;
`master_plan/shop-facts.md` §1 · §8.8; `docs/product/99-unknowns.md` U-088.

**Sửa đổi 2026-10-14 (T-182, chủ quán lượt hai; đóng `U-088`).** Người làm **tự đăng ký**, **chủ quán duyệt** và gán
vai; người làm tự đặt mật khẩu; **Gmail chỉ để nhận thư đặt lại mật khẩu** (không đăng nhập bằng Google); ở máy quầy
dùng chung, **lần đăng nhập là mốc đổi người** của `C36` — nút *vào quầy* riêng của T-143 không còn là luật. Owner:
`master_plan/shop-facts.md` §8.8. Điểm 2 đứng nguyên: không ai code trước khi thiết kế `T-181` được chủ repo duyệt;
`T-181` hết chờ `U-088`. *Suy ra, chờ chủ repo xác nhận:* màn trạm chỉ đọc giữ công khai như hợp đồng hiện tại; thư đặt
lại mật khẩu là một phụ thuộc ngoài mới, phải vào `docs/product/1-system-design/01-ranh-gioi-he-thong.md` cùng
đường suy giảm của nó trong thiết kế `T-181`.

### ADR-105 — Mệnh đề lượt hai của mảng admin: ai được làm giữ ở cửa backend, mỗi lần đánh dấu là một sự kiện, và năm chỗ suy ra có tên

**Trạng thái:** **Đã chốt** 2026-10-14, **giao cho phiên** (Claude Code, task `P2A-10`; thi công hai file pha 1:
Codex) — chủ repo giao *"yêu cầu codex làm và bạn kiểm tra"*, không chọn từng điểm; mọi điểm dưới đây là lựa chọn
của phiên, không phải lời chủ quán (`CLAUDE.md` §7.2), chủ repo đổi được.

**Context:** lời chủ quán 2026-10-14 (`master_plan/shop-facts.md` §8.7 · §8.9 · §8.10; đóng `U-082` · `U-084` ·
`U-085` · `U-086` · `U-089` · `U-090` · `U-091` · `U-092` · `U-093`) đưa giao việc, đào tạo, danh mục món · combo và
loại chi marketing sang *đủ luật*. Lời nói **ai được làm** và **làm gì**, giao trường của một việc và của một ghi
nhận cho thiết kế. Bước `P2A-10` phải viết mệnh đề trước khi ba lát `P2A-11`…`P2A-13` dựng.

**Decision:**

1. **Vế *người làm là chủ quán hoặc POS* (`I-030` · `I-031`) và *người làm là chủ quán* (`I-032`) giữ ở tầng 3** —
   cửa ghi của backend xét lớp quyền, như vế *người tick là chủ quán* của `I-027` và *người duyệt là chủ quán* của
   `I-028`. Database giữ tầng 1 phần nó giữ được: mọi người được nhắc tới là **một người có thật thuộc tập người của
   quán**. *POS* là người đang đứng quầy — một trạng thái theo thời điểm (`C36`), và cách nhận ra nó đang được thiết
   kế lại ở `T-181` (**ADR-104**); một ràng buộc database đọc trực quầy sẽ buộc lược đồ vào tín hiệu sắp đổi.
2. **Một việc giao có đúng một người nhận** (`I-030`). Giao cho hai người là hai việc.
3. **Đánh dấu xong là một sự kiện mang người và lúc; gỡ một lần đánh dấu nhầm là một sự kiện *bỏ đánh dấu***
   (`I-030`). *Đã xong* đọc ra từ sự kiện mới nhất. Suy ra từ quyền *sửa* của lời `U-089`.
4. **Ghi nhận đào tạo đứng trên một người, không gắn một việc giao;** một ghi nhận mang nhận xét, đánh giá
   *đạt · chưa*, hoặc cả hai, không rỗng cả hai (`I-031`). Hướng dẫn công việc thì gắn đúng một việc giao — đó là
   lời (`U-091`), không phải lựa chọn.
5. **Một món thuộc nhiều nhất một danh mục, món chưa xếp vẫn bán được; một combo gồm ít nhất một món, mỗi món kèm số
   phần lớn hơn 0; giá combo là số nguyên đồng lớn hơn 0** (`I-032`).
6. **Câu đối chiếu của mỗi mệnh đề mới viết ở lát dựng nó** — `I-030` ở `P2A-11`, `I-031` ở `P2A-12`, `I-032` ở
   `P2A-13` — và lát ấy gỡ dòng *chưa có lát* của mệnh đề mình ở `docs/product/2-db/09-doi-chieu-bat-bien.md` §2.1
   (**ADR-070**) trong cùng thay đổi. `P2A-15` còn lại việc rà `comm -3` và diễn một ngày lượt hai. Đây là đường (a)
   của `work/findings.md` **F-052**, áp cho lượt hai.
7. **Vế tài khoản đăng nhập không có mệnh đề** cho tới khi thiết kế `T-181` được chủ repo duyệt; file yêu cầu ghi
   một dòng *chờ*.

**Why:** điểm 1 giữ lược đồ khỏi một tín hiệu đang thiết kế lại mà vẫn có một nơi duy nhất chặn người ngoài vai;
điểm 3 giữ lịch sử *ai nói đã xong* khi người làm và chủ quán nhớ khác nhau; điểm 2, 4, 5 chọn hình hẹp nhất đủ
cho lời, để lời sau mở rộng được mà không phải gỡ; điểm 6 tránh để mệnh đề chỉ có trên giấy qua ba lát.

**Rejected alternatives:** *trigger database đọc trực quầy để chặn người không đứng quầy* — buộc lược đồ vào cách
nhận POS sắp đổi ở `T-181`; *cờ đã xong ghi đè* — mất lần xong trước; *nhiều người nhận một việc* — lời không nói,
và một việc nhiều người thì *ai đánh dấu xong cho ai* là câu mới; *bắt mọi món có danh mục* — menu hôm nay chưa có
danh mục, bắt buộc sẽ chặn bán; *dồn câu đối chiếu về `P2A-15`* — ba mệnh đề đứng không câu qua ba lát.

**Applies to:** `P2A-10` · `P2A-11` · `P2A-12` · `P2A-13` · `P2A-15`; `quality/invariants.md` `I-029` …`I-032`;
`docs/product/1-system-design/03-bao-ve-invariant.md` §5; `docs/product/1-system-design/04-yeu-cau-du-lieu.md` §9;
**ADR-070** · **ADR-104**.

### ADR-106 — Lát khoản chi: nguồn tiền là cờ bắt buộc trên loại, không sửa được; khoản giữ đúng bốn câu của `I-029`

**Trạng thái:** **Đã chốt** 2026-10-14, **giao cho phiên** (Claude Code, task `P2A-05`; thi công: Codex) — chủ repo
duyệt **ADR-074** và giao *"yêu cầu codex làm bạn kiểm tra"*; hình bảng dưới đây là lựa chọn của phiên, không phải lời
chủ quán (`CLAUDE.md` §7.2), chủ repo đổi được.

**Context:** **ADR-074** đặt nguồn tiền trên **loại** chi, bắt buộc. `I-029` đòi mỗi khoản đọc ra loại · số tiền · ngày ·
ai ghi. Loại hôm nay: điện, nước, wifi, xăng xe (nguồn két, `E46`) và marketing (tiền riêng, `U-093`), danh sách thêm
được (§8.10).

**Decision:**
1. **Hai bảng:** `expense_category` (tên, cờ `paid_from_till`) và `expense` (loại, `amount_vnd`, `paid_date`, người ghi
   `person_id` mặc định từ người thao tác, `created_at`) — cùng hình `staff_advance` của **ADR-073**.
2. **Nguồn là một cờ boolean `NOT NULL` không mặc định** — chỉ hai nguồn có lời (két · không phải két); không mã chữ,
   vì không owner nào viết mã máy đọc cho nguồn (`QD-02`).
3. **Vai `shop_app` không sửa được cờ nguồn của một loại đã có, chỉ sửa được tên.** Đổi nguồn là viết lại két của
   mọi ngày cũ; loại đổi nguồn thì thêm loại mới.
4. **Vai `shop_app` sửa được loại · số tiền · ngày của một khoản, có vết (chế độ nghiêm); không xoá loại hay khoản**
   (`QD-50`).
5. **Không cột ghi chú, kỳ, nhà cung cấp hay ngày bán của két** — lời chưa đòi; ngày két là `paid_date` (ngày người ghi
   khai, `U-072`).
6. **Hạng tử *chi từ két* của bộ đối chiếu cộng khoản của loại có `paid_from_till`**, theo `paid_date`.

**Why:** cờ bắt buộc làm *loại không khai nguồn thì không tồn tại* thành ràng buộc database; khoá cờ sau khi ghi giữ
phép trừ két của ngày đã đối soát không đổi ngầm.

**Rejected alternatives:** *nguồn trên từng khoản* — bác ở **ADR-074** điểm 3; *mã chữ `source_code`* — thêm một tập
mã không owner; *cho sửa nguồn có vết* — vết không cứu được ngày đã đối soát (**ADR-079**).

**Applies to:** `db/migrations/` (lát khoản chi) · file lát `15-` của `docs/product/2-db/` (sinh ra ở `P2A-05`) · `db/reconcile/prelude.sql`
· `quality/invariants.md` `I-029` · `I-021` · task `P2A-05`.

### ADR-107 — Lát đào tạo: tệp ảnh · video nằm ngoài database, trên chính nơi hệ thống chạy; database cất một khoá tệp

**Trạng thái:** **Đã chốt** 2026-10-14, **giao cho phiên** (Claude Code, task `P2A-12`; thi công: Codex) — chủ repo
giao *"yêu cầu codex làm bạn kiểm tra"*, không chọn từng điểm; mọi điểm dưới đây là lựa chọn của phiên, không phải
lời chủ quán (`CLAUDE.md` §7.2), chủ repo đổi được.

**Context:** `I-031` đòi hướng dẫn công việc là chữ, ảnh hoặc video, gắn đúng một việc giao (lời đóng `U-091`), và
ảnh · video là **chỗ trỏ tới tệp**; kế hoạch lược đồ admin §5 giao *chỗ giữ tệp* cho bước này kèm một ADR. Quán có
một nơi chạy hệ thống (`PT-2`, `01-ranh-gioi-he-thong.md`); chưa có dịch vụ lưu tệp nào.

**Decision:**
1. **Tệp ảnh · video nằm ngoài database, trong một kho tệp trên chính nơi hệ thống chạy (`PT-2`)** — backend ghi tệp
   vào kho và phát nó ra; không dịch vụ lưu tệp bên ngoài. Vì kho nằm cùng `PT-2`, đây **không** phải phụ thuộc ngoài
   thứ bảy: `PT-2` chết thì kho chết cùng, đường suy giảm là của `PT-2`. Cách dựng kho (thư mục, volume, sao lưu) là
   việc của backend và vận hành.
2. **Database cất một *khoá tệp* ở cột `file_code`: tên tương đối ngắn trong kho** — chữ thường, số, `.` `_` `-` `/`,
   mở đầu bằng chữ hoặc số, dài nhiều nhất 255 ký tự, không chứa `..`. Khoá tệp là định danh máy đọc nên mang hậu tố
   `_code` và so từng byte (`QD-61`), không theo cách so tiếng Việt của `QD-60`. Không URL, không đường tuyệt đối, không dữ liệu nhúng; không cột
   `bytea` hay large object. Giới hạn độ dài là cái làm *cất tệp trong dữ liệu thay chỗ trỏ* (`YC-36`) thành ràng buộc.
3. **Hướng dẫn: một dòng mỗi mẩu**, loại `text` · `image` · `video`; `text` có chữ không trắng và không khoá tệp,
   `image` · `video` có khoá tệp và không chữ. Một việc mang nhiều mẩu; mỗi mẩu gắn đúng một việc, không chuyển sang
   việc khác, không đổi loại. Mẩu mang người gắn, lúc gắn, dấu ẩn có người và lúc.
4. **Ghi nhận đào tạo: một dòng về đúng một người** — nhận xét (không trắng nếu có), đánh giá `pass` · `not_yet` (nếu
   có), không rỗng cả hai; người ghi mặc định từ người thao tác, lúc ghi do database cấp; về ai, ai ghi, lúc ghi không
   sửa được bằng vai ghi — ghi nhầm người thì ẩn rồi ghi lại.
5. **Sửa có vết theo `I-018`** (trigger vết chung, chế độ nghiêm **ADR-092**); không quyền xoá (`QD-50`).

**Why:** điểm 1 chọn đường không thêm phụ thuộc mới cho một quán một máy chủ — thêm một dịch vụ lưu tệp là thêm một
thứ có thể chết mà chỉ để giữ vài ảnh hướng dẫn; điểm 2 làm câu *không cất tệp* kiểm được bằng database, không chỉ
bằng đọc lược đồ; điểm 3, 4 chọn hình hẹp nhất đủ cho lời, mở rộng được mà không phải gỡ.

**Hệ quả phải nhớ:** bản sao lưu database **không** chứa tệp — sao lưu kho tệp là việc riêng của vận hành; một khoá
tệp trỏ tới tệp đã mất vẫn hợp lệ ở database (đọc ra *tệp không mở được*, chữ của hướng dẫn vẫn đọc được).

**Rejected alternatives:** *cất tệp trong database* (`bytea`) — trái `I-031`, phình bản sao lưu; *dịch vụ lưu tệp bên
ngoài* (kho đối tượng trên mạng) — phụ thuộc ngoài mới, cần đường suy giảm và tài khoản riêng, chưa có lý do; *dán
liên kết video bên ngoài* — tệp hướng dẫn của quán nằm ở nơi quán không giữ, link chết không ai biết; *ghi nhận gắn
việc giao* — bác ở **ADR-105** điểm 4.
Riêng **bài học theo vị trí** thì nhận link YouTube từ **ADR-189** (2026-12-29); hướng dẫn gắn việc giao đứng nguyên.

**Applies to:** `db/migrations/` (lát đào tạo) · file lát `17-` của `docs/product/2-db/` (sinh ra ở `P2A-12`) ·
`quality/invariants.md` `I-031` · `docs/product/1-system-design/01-ranh-gioi-he-thong.md` `PT-2` · task `P2A-12`.

### ADR-108 — Lát danh mục và combo: thêm bốn bảng cạnh lát menu, combo mang giá riêng, *ít nhất một món* kiểm lúc kết thúc giao dịch

**Trạng thái:** **Đã chốt** 2026-10-14, **giao cho phiên** (Claude Code, task `P2A-13`; thi công: Codex) — chủ repo
giao *"yêu cầu codex làm bạn kiểm tra"*; hình bảng dưới đây là lựa chọn của phiên, không phải lời chủ quán
(`CLAUDE.md` §7.2), chủ repo đổi được.

**Context:** `I-032` (lời đóng `U-082` · `U-092`, lời chủ repo T-188) đòi danh mục do chủ quán đặt, món nhiều nhất một
danh mục, combo gồm ít nhất một món với số phần, giá combo riêng nguyên đồng lớn hơn 0, ẩn chứ không xoá. Kế hoạch lược
đồ admin §3 điểm 5: lát **thêm** bảng cạnh lát menu `P2-05`, không sửa bảng giá của món.

**Decision:**
1. **Bốn bảng mới, không thêm cột vào bảng món:** `menu_category` (tên, người lập, lúc lập, dấu ẩn) · `menu_item_category`
   (món — khoá duy nhất, danh mục, người xếp, lúc xếp) · `menu_combo` (tên, `price_vnd`, người lập, lúc lập, dấu ẩn) ·
   `menu_combo_item` (combo, món, số phần — mỗi món một dòng trong một combo).
2. **Món nhiều nhất một danh mục = khoá duy nhất trên món ở bảng xếp**; chưa xếp = không dòng. Chuyển danh mục là sửa
   có vết; **bỏ xếp về *chưa xếp* chưa có đường** — lời không nói, và không có quyền xoá (`QD-50`).
3. **Tên danh mục duy nhất trong các danh mục chưa ẩn** (chỉ mục duy nhất có điều kiện); danh mục đã ẩn nhường tên.
   Tên combo **không** buộc duy nhất — mệnh đề không đòi.
4. **Giá combo là cột `price_vnd` bigint lớn hơn 0 trên combo**, thành phần combo không cất giá; đổi giá có vết.
5. **Combo ít nhất một món: trigger ràng buộc `DEFERRABLE INITIALLY DEFERRED` trên lần chèn combo**, từ chối với
   `check_violation` và tên `menu_combo_has_item_check` (`USING CONSTRAINT`, theo khuôn **ADR-082** điểm 5.4); thành phần
   combo không xoá được, không chuyển sang combo khác, không đổi món — chỉ đổi số phần. Đổi thành phần là lập combo mới
   và ẩn combo cũ. *Vế "không đổi món" bị **ADR-142** thay 2026-11-10 (T-315): món rút ra được giữ bằng `retired_at`.*
6. **Vế *người làm là chủ quán* và *không đổi giá giữa buổi* giữ ở cửa backend (tầng 3)** — như **ADR-105** điểm 1;
   database nhận, câu đối chiếu bắt.
7. **Lát không chạm đơn và hàm giá:** đơn bán combo cần chỗ cất của dòng đơn và hàm giá học combo — việc của backend
   (`docs/product/3-be/03-ham-gia.md`), có migration riêng khi tới.

**Why:** bảng xếp riêng giữ bảng món và mọi truy vấn đang đọc nó nguyên vẹn, nên *món chưa xếp vẫn bán được* đúng theo
cấu tạo; trigger hoãn là cách duy nhất database giữ *ít nhất một dòng con* khi cha và con chèn trong cùng giao dịch;
khoá thành phần combo làm *ít nhất một món* đúng mãi sau lúc lập, không cần trigger trên xoá.

**Rejected alternatives:** *cột danh mục trên bảng món* — sửa bảng của `P2-05`, đổi code sinh của backend món; *giá
combo cộng từ món* — bác ở lời đóng `U-092`; *cho xoá thành phần combo có kiểm còn ít nhất một* — thêm đường xoá trái
`QD-50` cho một nhu cầu lời chưa nói; *trigger xét giờ bán ở database* — buộc lược đồ vào định nghĩa buổi bán của
backend, cùng lý do **ADR-105** điểm 1.

**Applies to:** `db/migrations/` (lát danh mục và combo) · file lát `18-` của `docs/product/2-db/` (sinh ra ở
`P2A-13`) · `quality/invariants.md` `I-032` · `docs/product/3-be/03-ham-gia.md` (việc sau của backend) · task `P2A-13`.

### ADR-109 — Đăng nhập bằng tài khoản: mật khẩu băm argon2id, phiên là cookie mang mã ngẫu nhiên, đăng nhập ở quầy mở trực quầy

**Trạng thái:** **Đã chốt** 2026-10-14 — chủ repo duyệt nguyên bản trong hội thoại (nguyên văn *"duyệt"*), gồm cả năm điểm ở *Suy ra* (Claude Code, task `T-181`, mức **L3**). Lời quán ở `master_plan/shop-facts.md` §8.8 (*Lượt hai 2026-10-14*, đóng `U-088`); mọi điểm dưới đây là **thiết kế của phiên được chủ repo duyệt**, không phải lời chủ quán. **ADR-104** điểm 2 được gỡ: code đi theo ba lát của điểm 12, bắt đầu từ `P2A-14`.

**Context:** lời chủ quán đã nói bốn điều — tự đăng ký, chủ quán duyệt và gán vai; tự đặt mật khẩu; Gmail chỉ để nhận
thư đặt lại; ở máy quầy dùng chung, lần đăng nhập là mốc đổi người `C36`. Code hiện tại tin header `X-Person-Id`
(`authz.ChonTen`, T-143) — ai gửi số nào máy tin người ấy. **ADR-085** đã tách *danh tính* (`authz.Authenticator`) khỏi
*quyền* (lớp của cửa, đọc `counter_duty` và cờ `is_owner` trong giao dịch), nên thiết kế này thay **cách nhận ra
người**, không đổi ma trận vai × cửa của `docs/product/3-be/02-vai-va-quyen.md`.

**Decision:**

1. **Một tài khoản gắn đúng một `person`, một `person` có nhiều nhất một tài khoản.** Bảng `person` giữ nguyên: tên
   hiển thị và cờ `is_owner` vẫn ở đó, mọi cột *ai bấm* vẫn trỏ `person`. Tài khoản là bảng mới của lát `P2A-14`.
2. **Bốn trạng thái của tài khoản: `cho_duyet` → `hoat_dong` ↔ `khoa`, và `tu_choi`.** Tự đăng ký tạo tài khoản
   `cho_duyet` **chưa gắn `person`**, mang tên đăng nhập, tên hiển thị người ấy khai, Gmail và mật khẩu đã băm. Chủ quán
   duyệt thì hoặc gắn vào một `person` sẵn có chưa có tài khoản, hoặc tạo `person` mới từ tên đã khai; cùng lúc gán vai.
   Chỉ tài khoản `hoat_dong` mở được phiên. Khoá là đổi trạng thái có người và lúc, không xoá (`QD-50`); khoá xong mọi
   phiên đang mở của tài khoản ấy hết hiệu lực ngay. `tu_choi` giữ vết một lần đăng ký chủ quán không nhận.
3. **Vai được gán là một trong bốn vai của `shop-facts.md` §3** (`quay` · `trang_banh` · `gap_banh` · `canh_don_ban`),
   cất trên tài khoản. **Vai không mở cửa nào** (**ADR-085**, chức vụ không mở cửa): nó chỉ chọn khung màn mặc định ở
   pha 4 (`P4-04`). Quyền vẫn là chỗ đứng (`counter_duty`) và cờ chủ quán. Đặt cờ chủ quán **không** có đường qua màn
   duyệt — chỉ đường khởi tạo ở điểm 10.
4. **Tên đăng nhập và Gmail đều duy nhất, so không phân biệt hoa thường;** người làm đăng nhập bằng tên đăng nhập và
   mật khẩu, không bằng Gmail, không bằng Google (lời §8.8 vế 3). Địa chỉ không bị buộc đuôi `@gmail.com` — xem *Suy ra*.
5. **Mật khẩu chỉ cất dạng băm argon2id** (chuỗi PHC `$argon2id$v=19$m=…` có muối riêng), không cột nào cất mật khẩu
   thô hay mã hoá hai chiều; database kiểm cột băm mang tiền tố `$argon2id$`. Mật khẩu tối thiểu 8 ký tự, không luật ký
   tự đặc biệt. Năm lần sai liền cho một tài khoản thì tài khoản ấy chặn đăng nhập 15 phút (không phải trạng thái
   `khoa`, tự hết).
6. **Phiên đăng nhập là một dòng ở database, trình duyệt giữ mã ngẫu nhiên 32 byte trong cookie** `HttpOnly` ·
   `Secure` · `SameSite=Strict`; database chỉ cất băm SHA-256 của mã. Mỗi yêu cầu, `Authenticator` mới tra băm → phiên
   còn hạn, chưa kết thúc, tài khoản `hoat_dong` → `person_id`. Phiên hết hạn sau **7 ngày** kể từ lúc đăng nhập (không
   gia hạn trượt); đăng xuất, đổi mật khẩu, đặt lại mật khẩu, khoá tài khoản đều kết thúc phiên có lý do. Cửa ghi còn
   kiểm thêm header `Origin` trùng nguồn của quán. Header `X-Person-Id` và `authz.ChonTen` bị gỡ ở cùng thay đổi bật
   đăng nhập — không có thời kỳ chạy cả hai.
7. **Đăng nhập ở máy quầy là mốc `C36`:** yêu cầu đăng nhập mang cờ `tai_quay`; có cờ thì trong **cùng giao dịch** với
   lần mở phiên, backend gọi đúng logic của cửa `nguoi/vao_quay` sẵn có (khép khoảng của người đang đứng, mở khoảng
   mới) và phiên ghi lại khoảng trực nó đã mở. Đăng xuất **của chính phiên ấy** khép khoảng ấy (`nguoi/roi_quay`).
   Đăng xuất ở máy khác không đụng trực quầy. Không mở bảng mốc thứ hai — `counter_duty` là chỗ duy nhất (`YC-15`).
   Cửa `POST /counter-duty` công khai bị gỡ khỏi hợp đồng; `POST /counter-duty/end` giữ cho trường hợp rời quầy mà
   không đăng xuất. Người quên đăng xuất thì lần đăng nhập `tai_quay` của người sau thay khoảng như hôm nay.
8. **Đặt lại mật khẩu qua thư:** người quên nhập Gmail; máy **luôn trả cùng một câu** dù địa chỉ có tài khoản hay không
   (không để lộ ai làm ở quán). Có tài khoản `hoat_dong` thì máy gửi một mã ngẫu nhiên, database cất băm, sống **30
   phút**, dùng **một lần**; đặt lại xong mọi phiên của tài khoản kết thúc. Mỗi Gmail nhiều nhất 3 thư một giờ. Thư gửi
   qua SMTP của một dịch vụ gửi thư; tên dịch vụ là cấu hình triển khai, không phải luật.
9. **Thư đặt lại là phụ thuộc ngoài mới `PT-7`** của `docs/product/1-system-design/01-ranh-gioi-he-thong.md`, cùng
   đường suy giảm: dịch vụ gửi thư chết thì **không ai tự đặt lại được**, mọi thứ khác chạy; người quên mật khẩu nhờ
   chủ quán **khoá rồi mở lại tài khoản kèm mật khẩu tạm** mà người ấy phải đổi ở lần đăng nhập kế. Dòng `PT-7` và
   đường suy giảm được viết ở `P2A-14`, bước thi công đầu tiên.
10. **Khởi tạo chủ quán đầu tiên:** không ai duyệt được người duyệt đầu tiên, nên một lệnh chạy trên máy chủ (không phải
    cửa HTTP) tạo tài khoản `hoat_dong` cho một `person` có `is_owner`. Chủ quán thứ hai trở đi cũng qua lệnh ấy.
11. **Đọc công khai giữ như hợp đồng hiện tại:** màn trạm chỉ đọc, khách QR và khách web không đăng nhập. `GET /people`
    thôi công khai (lớp `nguoi_quan`) vì danh sách tên chỉ còn dùng cho người đã đăng nhập (giao việc, khai người giao).
12. **Chia thi công làm ba lát, đúng thứ tự:** (a) `P2A-14` — lược đồ bốn bảng *tài khoản* · *bản mật khẩu* · *phiên đăng
    nhập* · *mã đặt lại* (sửa chữ 2026-10-14: bản đầu ghi *ba bảng*, lát dựng bốn — mật khẩu tách bảng riêng chỉ thêm), cột liên kết phiên → `counter_duty`, mệnh đề mới ở `quality/invariants.md` và dòng `YC` ở
    `04-yeu-cau-du-lieu.md` (Claude viết, thay dòng *chờ* của **ADR-105** điểm 7), dòng `PT-7`, test hồi quy viết trước;
    (b) một task backend mới — cửa đăng ký · đăng nhập · đăng xuất · đặt lại · duyệt · khoá, `Authenticator` mới, gỡ
    `ChonTen`, đổi hợp đồng `openapi.yaml` (đổi khớp nối ⇒ tăng phiên bản phụ); (c) `P4-04` dựng lại màn
    đăng nhập thay màn chọn tên. Lát (b) và (c) chưa có mã trong backlog — tạo khi (a) xong. *(a) xong 2026-10-14 (`3419303`); lát (b) đăng ký là `T-190`.*

**Why:** tách tài khoản khỏi `person` giữ nguyên mọi khoá ngoại *ai bấm* và cho phép người đăng ký trước khi chủ quán
quyết họ là ai trong quán; phiên cất ở database (thay vì mã tự chứa như JWT) để khoá tài khoản và đăng xuất có hiệu lực
ngay, điều quán cần khi người nghỉ việc; gắn đăng nhập quầy vào cửa `vao_quay` sẵn có dùng lại đúng luật một người một
lúc đã có ràng buộc `counter_duty_one_at_a_time_excl` (`YC-15`) thay vì viết luật thứ hai; trả cùng một câu ở đặt lại chặn việc dò Gmail của
người làm.

**Rejected alternatives:** *JWT ký, không bảng phiên* — không thu hồi được trước hạn, trái nhu cầu khoá ngay; *bcrypt*
— chạy được nhưng argon2id là lựa chọn mặc định hiện nay cho mật khẩu mới, cùng gói `golang.org/x/crypto`; *đăng nhập
bằng Google* — lời §8.8 vế 3 nói rõ không; *cột mật khẩu trên `person`* — trộn người với cách đăng nhập, và người chờ
duyệt sẽ là một `person` mà mọi cột *ai bấm* trỏ tới được; *đăng ký máy quầy bằng mã thiết bị để chỉ máy ấy mở trực
quầy* — chặt hơn, nhưng hôm nay ai cũng vào quầy được từ mọi máy (`nguoi/vao_quay` lớp `nguoi_quan`), nên đây là luật
mới cần lời quán, không phải phần của thiết kế này; *giữ `X-Person-Id` song song một thời gian* — một đường tin lời
người gửi còn mở là cả thiết kế vô nghĩa.

**Suy ra, chủ repo xác nhận 2026-10-14 cùng lần duyệt:** (1) Gmail không bị buộc đuôi `@gmail.com` — lời nói *google mail*, phiên đọc là
*một địa chỉ thư nhận được*; (2) hạn phiên 7 ngày, chặn 15 phút sau 5 lần sai, mã đặt lại 30 phút, 3 thư một giờ, mật
khẩu tối thiểu 8 ký tự — con số của phiên; (3) đường *chủ quán khoá rồi mở lại kèm mật khẩu tạm* khi thư không đi —
lời chỉ nói người làm tự đặt lại; (4) vai không mở quyền, chỉ chọn khung màn; (5) chủ quán cũng đăng nhập bằng tài
khoản như mọi người (đã có lời **ADR-104**: *kể cả chủ quán*).

**Applies to:** task `T-181` → `P2A-14` · task backend sau nó · `P4-04` · `P4A-06`; **ADR-085** (`Authenticator`) ·
**ADR-102** điểm 7 (danh tính đi bằng header — bị thay ở lát b) · **ADR-104** · **ADR-105** điểm 7;
`master_plan/shop-facts.md` §3 · §8.8; `docs/product/3-be/02-vai-va-quyen.md`; `be/internal/authz/`.

**Sửa đổi 2026-10-14 (P2A-14, Claude Code; chủ repo xác nhận cùng ngày, nguyên văn *"owner cho chủ quán"*).** Điểm 3 thêm một mã vai thứ năm,
`owner`, chỉ cho tài khoản của chủ quán: `shop-facts.md` §3 gọi chủ quán (`owner`) là **một vai riêng ngoài năm trạm**,
nên tài khoản chủ quán không phải mang một trong bốn vai trạm. Chỉ lệnh khởi tạo ở điểm 10 đặt được mã ấy, màn duyệt
không; quyền vẫn đọc từ cờ `is_owner`, không từ mã vai. Mã bốn vai trạm: `quay` · `trang_banh` · `gap_banh` ·
`canh_don_ban` (vai *canh & dọn* của §3 không có mã ở owner; `canh_don_ban` là tên của phiên).

**Sửa đổi 2026-10-27 (T-262; chủ repo duyệt ADR-131 cùng ngày).** `shop-facts.md` §8.8 *lượt ba* lật điểm 4: đăng
nhập bằng **số điện thoại hoặc Gmail**, không còn bằng tên đăng nhập; tên đăng nhập và Gmail thành tuỳ chọn, thêm số
điện thoại. Điểm 4 **bị ADR-131 thay**; mọi điểm khác giữ nguyên. Code chạy theo điểm 4 cũ cho tới khi lát `T-264` vào.

### ADR-110 — Backend admin mở thi công theo trang: mỗi trang admin ứng các cửa nó cần, lớp đọc từ mệnh đề

**Trạng thái:** **Đã chốt** 2026-10-14. Điểm 1 là **lời chủ repo** trong phiên: *"mở một task lập kế hoạch backend
admin rồi làm các cửa API mà từng trang cần"*. Điểm 2 · 3 · 4 **giao cho phiên** (Claude Code, task `T-191`) — lời gốc
không nêu mã bước, lớp quyền hay thứ tự.

**Context:** vế 2026-10-14 của **Đ-2** (`work/backlog.md`, *Thứ tự làm*) ghi *backend admin sẽ làm, chưa có kế hoạch*.
Lát lược đồ admin `P2A-02`…`P2A-14` đã dựng; mười một trang `P4A-01`…`P4A-11` (**ADR-103**) bị chặn bởi điều (a) —
*backend admin có cửa*.

**Decision:**

1. **Backend admin mở thi công** — kế hoạch `master_plan/AD_BE_master_plan_banh_cuon_ba_thanh.md`, sổ
   `work/backlog_done/backlog_AD_BE.md`, mã bước `P3A-XX`.
2. **Chia theo trang, không theo bảng:** mỗi bước làm đủ cửa một trang (hay một phần trang) cần, đứng trên một lát đã
   dựng. Trang vỏ (`P4A-01`) và trang nhân viên (`P4A-06`) đã có cửa ở `T-190`; lát chấm công và khoản của người chưa
   trang nào cần nên không có bước.
3. **Lớp quyền của cửa đọc từ mệnh đề** `I-025`…`I-033` (vế *ai được ghi*). Mệnh đề không nói ⇒ lớp **hẹp nhất**
   `chu_quan` cùng một `U-XXX` — hẹp là đường lùi, không phải luật. Lần đầu: khoản chi (`I-029`) ⇒ `U-095`.
4. **Các bước chạy nối tiếp**, không song song: cùng chạm `openapi.yaml`, ma trận vai và `apierr`
   (`docs/prompt-guideline.md` §6.1).

**Why:** chia theo trang cho mỗi bước một đầu ra người dùng thấy được (trang mở được), và giữ pha 4 khỏi dựng trang
trên cửa chưa có; lớp hẹp khi chưa có lời không mở quyền mà chủ quán chưa cho.

**Rejected alternatives:** *một bước CRUD cho mỗi bảng* — đẻ cửa không trang nào gọi; *lớp `quay_hoac_chu_quan` cho
khoản chi vì két ở quầy* — là suy ra về người ghi, chưa ai nói.

**Applies to:** `P3A-01`…`P3A-10`; `work/backlog_done/backlog_FE_AD.md` điều (a); **ADR-068** · **ADR-085** · **ADR-103**.

### ADR-111 — Cửa khoản chi: chỉ chủ quán, nguồn khai một lần, ngày đã đối soát khoá két

**Trạng thái:** **Đã chốt** 2026-10-15. Điểm 1 theo **lời chủ repo** đóng `U-095` cùng ngày (*"chỉ chủ quán dc ghi"*).
Điểm 2–5 là **lựa chọn của phiên** (Claude Code, phiếu `P3A-01`), không phải lời quán.

**Context:** lát `P2A-05` dựng `expense_category` · `expense` (**ADR-106**, nguồn trên loại — **ADR-074**) mà chưa có cửa.
Khi thiết kế cửa, Claude thấy `be/internal/ket/sql/ket_ngay.sql` chưa trừ khoản chi từ két trong khi bộ đối chiếu
`db/reconcile/prelude.sql` đã trừ — chưa sai chỉ vì chưa cửa nào ghi khoản chi.

**Decision:**

1. **Mọi đường của khoản chi lớp `chu_quan`**, kể cả hai đường đọc (`authz.Read`) — người đứng quầy không ghi, kể
   cả khoản trả từ két; sửa cũng là ghi.
2. **Loại mới bắt buộc khai `paid_from_till`**; không có đường đổi nguồn hay đổi tên loại (database đã cấm đổi nguồn).
3. **Khoản của loại trả từ két không vào ngày đã đối soát** (`ngayban.DaKy` ⇒ `sale_day_reconciled`), cả khi ghi lẫn
   khi sửa — xét ngày cũ và ngày mới, khoá theo thứ tự ngày tăng dần. Cùng luật với mọi cửa tiền đã có (ADR-089,
   ADR-096): sửa két của ngày đã ký đi qua đường mở lại, không qua cửa khác. Khoản tiền riêng không chạm két nên
   không bị khoá.
4. **Ngày khai sau hôm nay của quán bị từ chối** (`invalid_request`), như cửa khai sổ giấy.
5. **Cửa đọc két backend thêm hạng tử chi từ két**, cùng hình bộ đối chiếu; test so hai bản trên cùng ngày.

**Why:** điểm 3 giữ con số đã ký không đổi sau lưng người ký (`I-021`, `I-014` tập 6); điểm 5 giữ một ngày bán chỉ
có một đáp số cho két.

**Rejected alternatives:** *cho ghi vào ngày đã ký rồi để đối soát lại kêu* — con số chủ quán đã ký đổi mà không ai
mở lại ngày; *mở đường đọc khoản chi cho quầy* — chưa ai cho, và khoản chi là tiền của chủ quán.

**Applies to:** `be/internal/khoanchi/`, `be/internal/ket/sql/ket_ngay.sql`; **ADR-110** · **ADR-074** · **ADR-089**.

### ADR-112 — Cửa sổ nguyên liệu: con số là chuỗi thập phân, một chỗ tính tổng, đơn vị đặt một lần

**Trạng thái:** **Đã chốt** 2026-10-15. Mọi điểm là **lựa chọn của phiên** (Claude Code, phiếu `P3A-02`), không phải lời
quán; lớp quyền theo kế hoạch backend admin §4 (**ADR-110** điểm 3), đọc từ `master_plan/shop-facts.md` §8.4 —
*chủ quán tự nhập số liệu* (2026-09-04).

**Context:** lát `P2A-02` (**ADR-071**) cất con số `numeric` không âm và để *một chỗ tính tổng*, *ai được nhập* cho pha 3
(`docs/product/2-db/12-luoc-do-nguyen-lieu.md` §3 · §5).

**Decision:**

1. **Mọi đường lớp `chu_quan`**, kể cả đọc. Bước `P3A-08` (nhắc POS) mở đường đọc riêng khi cần.
2. **Con số trên dây là chuỗi thập phân**: gửi lên tối đa 9 chữ số nguyên và 3 chữ số lẻ, không âm, không mũ; đọc ra
   do PostgreSQL viết, không số 0 thừa. Không qua `float64` — một phép cộng số thực lệch chữ số cuối, và hiệu số là
   con số chủ quán dùng để tự kết luận thiếu.
3. **Một câu SQL** tính tổng đã nhập, tổng đã dùng và hiệu số cho cả danh sách lẫn chi tiết (`I-026` tầng 3).
4. **Đơn vị đặt một lần** cho thứ chưa có; đã có thì từ chối `supply_item_unit_already_set` — đổi đơn vị làm hai con số
   của một thứ ghi theo hai đơn vị, vế hiệu số của `I-026` hỏng. Lý do của vết do cửa khai.
5. **Sửa chỉ đổi con số**; thứ, ngày, loại đứng nguyên — muốn đổi thì đó là một con số khác.

**Why:** giữ máy ở mức *chép con số người gõ* (`I-025`) và giữ một thứ một đáp số (`I-026`).

**Rejected alternatives:** *số JSON* — tiện cho FE nhưng đi qua số thực; *cho đổi đơn vị có lý do* — chưa có lời về quy
đổi (câu **B12**), nên đổi là làm sai phép trừ mà không ai thấy.

**Applies to:** `be/internal/nguyenlieu/`; **ADR-110** · **ADR-071**; bước sau `P3A-08`.

### ADR-113 — Cửa giao việc: chủ quán hoặc người đứng quầy, đánh dấu thừa bị từ chối, việc đã ẩn đứng yên

**Trạng thái:** **Đã chốt** 2026-10-15. Lớp quyền đọc từ `I-030` (lời đóng `U-084` · `U-089`, 2026-10-14) theo
**ADR-110** điểm 3; mọi điểm khác là **lựa chọn của phiên** (Claude Code, phiếu `P3A-03`) — chủ repo giao *"yêu cầu codex
làm còn bạn kiểm tra"*, không chọn từng điểm; không phải lời quán.

**Context:** lát `P2A-11` (**ADR-105** điểm 1–3) dựng `assigned_task` · `assigned_task_mark` và để vế *người làm là chủ
quán hoặc POS* cho tầng 3. `I-030` không nói ai được **đọc** việc, không nói đánh dấu *xong* hai lần liền có nghĩa gì,
và không nói việc đã ẩn còn sửa được không.

**Decision:**

1. **Mọi đường lớp `quay_hoac_chu_quan`, kể cả hai đường đọc** — POS phải đọc việc mới đánh dấu được; lời không cho ai
   khác đọc. Người nhận không đứng quầy không tự đánh dấu (`I-030` *Mệnh đề không nói*).
2. **Đánh dấu thừa bị từ chối:** *xong* khi đang xong ⇒ `assigned_task_already_done`; *bỏ* khi chưa xong ⇒
   `assigned_task_not_done`. Mỗi sự kiện là một lần trạng thái đổi thật, nên đọc chuỗi sự kiện là đọc lịch sử. Cửa khoá
   dòng việc trước khi đọc sự kiện mới nhất để hai người bấm cùng lúc không cùng lọt.
3. **Việc đã ẩn đứng yên:** không sửa, không đánh dấu, không ẩn lần nữa (`assigned_task_hidden`); vẫn đọc lại được.
   Không có đường *bỏ ẩn* — lời không nói.
4. **Sửa và ẩn đều đòi lý do người gõ** (vết `I-018`); sửa thay cả nội dung lẫn người nhận, không đổi người tạo.
5. **Người nhận là một `person` có thật** (`person_not_found`) — cùng tập người của `I-027`; không lọc thêm theo tài
   khoản.

**Why:** điểm 1 chọn lớp hẹp nhất đủ cho việc đánh dấu; điểm 2 giữ *ai nói đã xong* trả lời được bằng một sự kiện, không
phải bằng sự kiện trùng; điểm 3 giữ việc đã xoá khỏi bị đổi sau lưng người đọc lại.

**Rejected alternatives:** *đọc chỉ cho chủ quán* — POS không thấy việc để đánh dấu; *nhận đánh dấu thừa như no-op* —
lời 201 mà không có sự kiện làm người bấm tưởng đã ghi; *cho người nhận tự đánh dấu* — lời chỉ nêu chủ quán và POS.

**Applies to:** `be/internal/giaoviec/`; **ADR-110** · **ADR-105**; bước sau `P3A-04`.

### ADR-114 — Cửa đào tạo: kho tệp là một thư mục khai bằng biến môi trường, loại tệp nhận bằng nội dung, không tệp mồ côi

**Trạng thái:** **Đã chốt** 2026-10-15. Lớp quyền đọc từ `I-031` (*chủ quán hoặc POS ghi*, lời đóng `U-086` · `U-090` ·
`U-091`, 2026-10-14) theo **ADR-110** điểm 3; mọi điểm khác là **lựa chọn của phiên** (Claude Code, phiếu `P3A-04`) — chủ
repo giao *"yêu cầu codex làm còn bạn kiểm tra"*, không chọn từng điểm; không phải lời quán. Hai con số cỡ tệp là đoán,
chủ repo đổi được.

**Context:** **ADR-107** đặt tệp ảnh · video ngoài database, trên chính nơi hệ thống chạy, và để *cách dựng kho* cho
backend. `I-031` không nói ai được đọc hướng dẫn và ghi nhận, không nói cỡ hay loại tệp.

**Decision:**

1. **Mọi đường lớp `quay_hoac_chu_quan`, kể cả đọc và tải tệp** — người làm xem ghi nhận về mình là quyền xem chưa ai
   cho (`I-031` *Mệnh đề không nói*).
2. **Kho tệp là một thư mục khai bằng `BANHCUON_FILE_DIR`**; thiếu thì server không chạy. Khoá tệp
   `guides/<32 hex ngẫu nhiên>.<đuôi>`, không mang tên tệp người gửi.
3. **Loại tệp nhận bằng nội dung**, không bằng tên hay Content-Type người gửi khai: ảnh jpg · png · webp, video mp4 · webm
   và mov (máy iPhone quay ra mov). Cỡ tối đa: ảnh 10 MiB, video 100 MiB (`file_too_large`).
4. **Không tệp mồ côi:** tệp ghi vào kho trước giao dịch; giao dịch lỗi vì bất kỳ lý do nào thì xoá tệp. Ẩn không xoá
   tệp; tệp mất thì đường tải trả `assigned_task_guide_file_missing`, chữ của hướng dẫn vẫn đọc được.
5. **Chỉ mẩu chữ sửa được;** đổi ảnh là ẩn mẩu cũ rồi gắn mẩu mới — vết của lần đổi là hai dòng đọc được, không phải
   một khoá tệp bị thay.
6. **Ghi nhận sửa thay cả nhận xét lẫn đánh giá** (vắng nghĩa là không còn), vẫn không rỗng cả hai; người được ghi nhận
   không đổi — ghi nhầm người thì ẩn rồi ghi lại (**ADR-107** điểm 4).
7. **Mẩu hướng dẫn và ghi nhận đã ẩn đứng yên**, như việc đã ẩn (**ADR-113** điểm 3); không gắn hướng dẫn vào việc đã ẩn.

**Why:** điểm 3 chặn một tệp lạ đội tên ảnh đi vào kho rồi được phát ra cho máy quầy; điểm 4 giữ kho và database nói
cùng một tập tệp; điểm 5 giữ lịch sử hướng dẫn đọc được bằng chính các dòng.

**Rejected alternatives:** *tin Content-Type người gửi* — ai cũng khai được; *tải tệp riêng rồi gắn khoá sau* — sinh tệp
không dòng nào trỏ tới khi bước gắn không xảy ra; *cho sửa khoá tệp* — mất ảnh cũ khỏi lịch sử.

**Applies to:** `be/internal/daotao/`, `be/cmd/server/`; **ADR-110** · **ADR-107** · **ADR-113**.

### ADR-115 — Cửa danh mục món: chỉ chủ quán, đọc riêng khỏi hàm giá, ẩn được danh mục còn món

**Trạng thái:** **Đã chốt** 2026-10-15. Lớp `chu_quan` đọc từ `I-032` vế 6 (lời đóng `U-082`, 2026-10-14: chủ quán tự
quản lý menu) theo **ADR-110** điểm 3; mọi điểm khác là **lựa chọn của phiên** (Claude Code, phiếu `P3A-05`) — chủ repo
giao *"codex làm bạn kiểm tra, bạn toàn quyền làm"*, không chọn từng điểm; không phải lời quán.

**Context:** lát `P2A-13` cất danh mục và dòng xếp món (`menu_item_category`, nhiều nhất một dòng mỗi món), vai ứng dụng
không có quyền xoá dòng xếp và lát không cho danh mục rỗng. `GET /menu` thuộc hàm giá duy nhất (`docs/product/3-be/03-ham-gia.md`).
`I-032` không nói ai đọc được danh mục, không nói ẩn danh mục còn món thì món ra sao.

**Decision:**

1. **Mọi đường lớp `chu_quan`, kể cả đọc** — danh mục là việc quản trị menu của chủ quán.
2. **Đọc riêng ở `GET /menu-categories`**, mỗi món của bảng món (kể cả đã ngừng bán) đứng đúng một chỗ: trong danh mục
   của nó, hoặc ở `uncategorized_items`. `GET /menu` không đổi — khách và quầy chưa thấy món theo nhóm.
3. **Ẩn được danh mục còn món;** dòng xếp ở lại, đọc mặc định đưa món ấy về nhóm *chưa xếp*, đọc kèm ẩn trả nó về danh mục
   đã ẩn. Danh mục đã ẩn không đổi tên, không ẩn lần nữa, không nhận món — như việc đã ẩn (**ADR-113** điểm 3).
4. **Xếp lần đầu không đòi lý do; chuyển sang danh mục khác đòi lý do** — chỉ lần chuyển là sửa có vết (`I-018`). Xếp lại
   đúng danh mục cũ bị từ chối `menu_item_already_in_category`. Lời từ chối thiếu lý do khi chuyển nằm sau lần đọc dòng
   xếp — ngoại lệ duy nhất của QC-14 ở cửa này.
5. **Không có đường bỏ một món khỏi danh mục** — lược đồ không cho; muốn gom lại thì chuyển sang danh mục khác hoặc ẩn
   danh mục.

**Why:** điểm 2 giữ hàm giá (L2) ngoài một bước L1; điểm 3 để chủ quán bỏ một nhóm mà không phải chuyển từng món trước;
điểm 4 không bắt lý do cho việc chưa sửa gì.

**Rejected alternatives:** *thêm danh mục vào `GET /menu`* — đổi hợp đồng của hàm giá và đặt quyền xem nhóm cho khách
khi chưa ai nói; *từ chối ẩn danh mục còn món* — món không bỏ xếp được nên chủ quán sẽ kẹt; *mở đường bỏ xếp* — đòi đổi
lược đồ.

**Applies to:** `be/internal/danhmuc/`; **ADR-110** · **ADR-108** · **ADR-113**. Câu còn mở cho chủ repo: khách và quầy
có thấy menu chia theo danh mục không — chưa mở thành `U-XXX` vì chưa bước nào cần.

### ADR-116 — Cửa combo của chủ quán: lập, đổi giá ngoài giờ bán, ẩn; bán combo tách sang bước sau

**Trạng thái:** **Đã chốt** 2026-10-15. Lớp `chu_quan` đọc từ `I-032` vế 6 theo **ADR-110** điểm 3; *giá đặt riêng* là lời
đóng `U-092`; *không đổi giá giữa buổi* là lời chủ repo T-188; *tách hai bước* là lựa chọn của chủ repo trong câu hỏi có sẵn
phương án (2026-10-15). Mọi điểm khác là **lựa chọn của phiên** (Claude Code, phiếu `P3A-06`), không phải lời quán.

**Context:** lát `P2A-13` cất combo và thành phần (`menu_combo` · `menu_combo_item`), vai ứng dụng sửa được tên, giá, dấu ẩn
và số phần, không xoá. Bán một combo cần dòng đơn mang combo — bảng `order_line` bắt buộc đúng một món — và phụ thu mà chủ
quán đặt theo từng món của combo (`master_plan/shop-facts.md` §8.9, lượt bảy), chưa có chỗ cất. Một lựa chọn chưa đặt mức thì
tính sao là `U-096`.

**Decision:**

1. **Bước `P3A-06` chỉ mở cửa quản trị:** `GET /menu-combos`, `POST /menu-combos`, `PUT /menu-combos/{id}/price`,
   `POST /menu-combos/{id}/hiding`; ba cửa `combo/them` · `combo/doi_gia` · `combo/an`; mọi đường lớp `chu_quan`, kể cả đọc.
   `GET /menu` và `gia.Tinh` không đổi — combo chưa bán được.
2. **Lập combo một lần, đủ món:** tên, giá nguyên đồng dương, ít nhất một món có thật và chưa ngừng bán, mỗi món một lần,
   số phần nguyên dương; món đọc lại theo thứ tự gửi. Không cửa đổi tên hay đổi thành phần — đổi thành phần là lập combo mới
   rồi ẩn combo cũ (**ADR-108** điểm 5).
3. **Đổi giá đòi lý do, có vết, và bị từ chối trong giờ bán** (`menu_combo_price_in_sales_hours`); hai đầu giờ bán tính là
   trong giờ, như `I-008`. Lập và ẩn không bị khoá theo giờ.
4. **Giờ bán ở một chỗ:** phép *trong giờ bán* chuyển sang `be/internal/ngayban` (nguồn thời gian của quán, ADR-089) và cửa
   nhận đơn dùng lại nó; con số giờ không có bản thứ hai trong `be/`.
5. **Combo đã ẩn đứng yên:** không đổi giá, không ẩn lần nữa; đọc kèm ẩn vẫn trả nó kèm món.
6. **Bán combo là bước `P3A-11` (L3):** chỗ cất phụ thu theo món của combo, dòng đơn mang combo, `gia.Tinh` học combo, bếp
   và hoá đơn — thiết kế viết thành ADR riêng, chủ repo duyệt trước khi có code; chờ lời `U-096`.

**Why:** điểm 1 và 6 để trang `P4A-05` có cửa ngay mà không đụng đường tiền của đơn; điểm 2 giữ *ít nhất một món* bằng
một lần ghi; điểm 4 tránh hai bản giờ bán lệch nhau.

**Rejected alternatives:** *làm một bước cả quản trị lẫn bán* — một thay đổi L3 chạm đơn, bếp, két chặn trang quản trị;
*cho lập combo với món đã ngừng bán* — combo không bán được ngay từ lúc lập; *khoá cả ẩn theo giờ bán* — lời chỉ khoá giá.

**Applies to:** `be/internal/combo/` · `be/internal/ngayban/` · `be/internal/don/` (đọc giờ bán) · `P3A-06` · `P3A-11`;
**ADR-108** · **ADR-110** · **ADR-115**.

### ADR-117 — Bán combo: mức phụ thu theo món của combo là bảng riêng; combo trên đơn là một dòng combo cùng các dòng suất con trong chính `order_line`

**Trạng thái:** **Đã chốt** 2026-10-15 — chủ repo duyệt trong hội thoại (viết cùng ngày, Claude Code, `P3A-11`). Lời quán: giá combo đặt riêng (`U-092`),
phụ thu cộng thêm và giá không đổi giữa buổi (T-188), nhân riêng từng món và mức theo món của combo (lượt bảy), *cộng 0đ* ·
*mỗi suất chọn riêng* · *mỗi suất một lần* · *khoá như giá combo* (lượt tám, đóng `U-096`) — `master_plan/shop-facts.md`
§8.9, mệnh đề `I-034`. Mọi điểm dưới đây là **lựa chọn của phiên**, không phải lời quán.

**Context:** `P3A-06` cho chủ quán lập combo (`menu_combo` · `menu_combo_item`) mà chưa bán được. Bảng `order_line` bắt buộc
đúng một món và ít nhất một thành phần; bếp sinh việc từ thành phần của dòng đơn (`sanxuat/no_don`); hoá đơn, phiên và két
cộng `order_line.line_total_vnd` (`be/internal/hoadon/sql/giao_xong/tong.sql`, `be/internal/hoadon/sql/trao_tai_quay/tong.sql`,
`be/internal/phien/sql/tong_tien.sql`). Không cửa nào hôm nay sửa hay huỷ một dòng
đơn riêng lẻ — huỷ theo đơn, hoàn theo hoá đơn, bánh làm sai theo việc bếp.

**Decision:**

1. **Mức phụ thu theo món của combo là một bảng mới** `menu_combo_item_option_surcharge` (món của combo · lựa chọn · mức
   nguyên đồng ≥ 0 · người · lúc), mỗi cặp một dòng, sửa có vết (`record_revision_capture`), không xoá — bỏ mức là đặt 0.
   Lựa chọn phải thuộc một nhóm mà món ấy mang. Không cặp nào ⇒ mức 0đ (lượt tám vế 1). Không đụng `menu_option.surcharge_vnd`
   — đó là phụ thu của món lẻ (§4.4).
2. **Combo trên đơn là hai tầng trong chính `order_line`:**
   - **dòng combo**: mang `menu_combo_id`, không món, không thành phần; `item_name` = tên combo đã chụp; `unit_price_vnd` =
     giá combo tại mốc; `quantity` = số combo;
   - **dòng suất con**: dòng thường (món, thành phần, lựa chọn chụp như hôm nay) thêm `parent_order_line_id` trỏ về dòng
     combo **cùng đơn**; `unit_price_vnd` = tổng mức của các lựa chọn của **một** suất; `quantity` = số suất cùng tổ hợp;
     `order_line_option.surcharge_vnd` chụp **mức combo đã áp**.

   Vì thế tổng đơn vẫn là Σ `line_total_vnd`: mọi chỗ cộng tiền đúng mà **không sửa**, và chỗ đọc nào chưa học combo chỉ hiện
   sai *hình* (dòng combo kèm các dòng con) chứ không sai *tiền*. Bếp sinh việc từ thành phần của dòng con như mọi dòng —
   dòng combo không thành phần nên không sinh việc.
3. **Ràng buộc ở database:** đúng một trong `menu_item_id` · `menu_combo_id`; dòng combo không cha, không thành phần, không
   lựa chọn; dòng con trỏ về một dòng combo cùng đơn; mỗi dòng combo có ít nhất một dòng con (trigger hoãn tới cuối giao
   dịch, như `menu_combo_has_item_check`); dòng con và dòng combo cùng dấu *đem về*. *Đủ suất* (số suất mỗi món = số phần ×
   số combo) kiểm ở **cửa** và ở phép kiểm ngược của test — không viết thành trigger, vì nó đọc combo tại mốc.
4. **`gia.Tinh` học combo, vẫn một hàm:** dòng vào thêm loại *combo* — mã combo, số combo, danh sách suất (*món · số suất ·
   mã lựa chọn*). Kiểm thêm, sau sáu bước hiện có và theo thứ tự: combo không tồn tại `menu_combo_not_found`; combo đã ẩn tại
   mốc `menu_combo_hidden`; suất mang món không thuộc combo hoặc số suất một món khác số phần × số combo
   `combo_portions_mismatch`; rồi **mỗi suất** qua bước 3–6 của món ấy (`I-010` áp từng suất). Đọc combo và mức **tại cùng
   mốc** như menu (vết sớm nhất sau mốc), nên nhập bù đúng giá ngày bán. Giá gửi kèm bị bỏ (`I-013`).
5. **Ba đường gọi:** `POST /price-quotes` nhận dòng combo; cửa `don/tao_luot_goi` ghi dòng combo và dòng con trong **cùng
   giao dịch**, năm kênh như nhau, rồi nhập bù `hoadon/nhap_bu` dùng chung; `GET /menu` thêm danh sách combo đang bán (chưa
   ẩn, mọi món còn bán): tên, giá combo, món kèm số phần, nhóm tuỳ chọn của từng món và **mức của từng lựa chọn**. Menu
   **không** liệt kê giá mọi tổ hợp của combo như với món lẻ — số tổ hợp nhân theo số suất; con số khách thấy trước khi gửi
   lấy từ `POST /price-quotes`.
6. **Cửa đặt mức của chủ quán:** `PUT /menu-combos/{menu_combo_id}/surcharges` — đặt mức của nhiều cặp *món · lựa chọn*
   một lần, lớp `chu_quan`, đòi lý do, bị từ chối trong giờ bán (`menu_combo_surcharge_in_sales_hours`, dùng phép giờ bán của
   `ngayban`), combo đã ẩn đứng yên; `GET /menu-combos` trả mức kèm món.
7. **Một combo trên đơn đi nguyên khối:** cửa nào sau này sửa, huỷ hay chuyển một dòng đơn riêng lẻ phải từ chối dòng con
   của combo hoặc làm trên cả combo. Hôm nay không cửa nào như vậy; việc bếp (làm, phục vụ, chuyển, làm sai) vẫn theo từng
   suất.
8. **Tách bốn lát, mỗi lát một phiếu Codex, Claude viết test đỏ trước và chạy `db-check` · `be-check`:**
   `T-193` lược đồ (L2) → `T-194` cửa đặt mức (L2) → `T-195` hàm giá, tính thử, menu (L2) → `T-196` ghi đơn năm kênh, đọc
   đơn lồng, bếp, nhập bù (L2).

**Why:** điểm 2 chọn hình mà **tiền đúng do cấu tạo**: mọi chỗ cộng `line_total_vnd` đã có và sẽ có đều đúng mà không ai
phải nhớ cộng thêm một bảng. Điểm 1 giữ mức combo tách khỏi phụ thu món lẻ nên đổi một bên không kéo bên kia (`I-013`).
Điểm 4 giữ *một hàm cộng giá* (**ADR-086**). Điểm 5 tránh trả hàng trăm tổ hợp cho một combo hai món.

**Rejected alternatives:**
- *Bảng `order_combo` riêng mang giá combo, dòng con ở `order_line`* — mọi chỗ cộng tiền phải cộng hai bảng; quên một chỗ là
  sai tiền mà test cũ vẫn xanh.
- *Combo là một dòng, các suất là thành phần và lựa chọn của dòng ấy* — `order_line_component_once_key` và
  `order_line_option_once_key` cấm hai suất cùng thành phần hay cùng lựa chọn, và bếp mất *tổ hợp nhân theo suất*.
- *Chia giá combo xuống các dòng con* — con số chia là bịa; lời quán nói giá combo không cộng từ món.
- *Một lựa chọn chung cho mọi suất của một món* — trái lượt tám vế 2.

**Applies to:** `db/migrations/` (lát mới) · `docs/product/2-db/` (file lát mới) · `be/internal/gia/` · `be/internal/don/` ·
`be/internal/hoadon/` · `be/internal/combo/` · `docs/product/3-be/03-ham-gia.md` · `openapi.yaml`; `I-034` · `I-009` ·
`I-010` · `I-013` · `I-032`; **ADR-086** · **ADR-108** · **ADR-116**.

<a id="adr-118"></a>
### ADR-118 — Mục tổng quan đủ số: số tối thiểu của ngày, tạm tính theo đơn vị bán đã ra hết, bánh là thành phần nhận nhân

**Trạng thái:** **Đã chốt** 2026-10-18 — Claude Code viết theo lời chủ repo cùng ngày (`T-199`). Lời quán: `master_plan/shop-facts.md`
§8.6, khối *Năm vế còn hở* (2026-10-16, đóng U-097…U-101) và *Ba vế thi công* (2026-10-18). Mọi điểm dưới đây là **lựa chọn
của phiên**, không phải lời quán.

**Context:** `GET /owner-overview` (P3A-09, `be/internal/tongquan`) trả *chưa có* cho khách, tiến độ, tạm tính, thiếu người,
thiếu món, và chỉ đếm phần của bàn. Lời quán nay đủ, nhưng máy chưa có chỗ cất số tối thiểu chủ quán nhập mỗi ngày, và
việc trạm (`station_job`) đếm theo **thành phần**, còn tiền nằm ở **dòng đơn** (`order_line.line_total_vnd`; dòng combo mang
giá combo, dòng con mang mức — ADR-117).

**Decision:**

1. **Bảng mới `daily_minimum`**: một dòng cho một ngày bán (khoá duy nhất), `minimum_banh` và `minimum_workers` là số nguyên
   dương, người ghi và lúc ghi; sửa có vết (`record_revision_capture`), không xoá. Cửa ghi `PUT /daily-minimums/{sale_date}`
   lớp `chu_quan`, tạo hoặc sửa cả hai số một lần. Ngày chưa có dòng ⇒ mục cần nó trả *chưa có* với lý do
   `daily_minimum_missing`; không lấy số ngày trước.
2. **Khách đang phục vụ** = số `table_session` chưa `closed` (đang mở, đang phục vụ, chờ trả tiền).
3. **Đã ra · còn thiếu** đọc từ `sanxuat.DocGom` như P3A-09 nhưng không bỏ phần không bàn: tách hai nhóm, **tại quán**
   (phần có `dining_table_id`, kể cả dòng đem về của bàn) và **online** (phần không bàn: giao hàng, tới lấy, đặt trước
   qua điện thoại).
4. **Bánh** = thành phần có `takes_filling` — theo §4.2 đúng bánh cuốn và trứng nhận nhân, giò và canh thì không. **Tiến độ**
   = số việc trạm `served` của thành phần ấy, trên đơn không huỷ của ngày bán hiện tại, so với `minimum_banh`.
5. **Tạm tính** = Σ `line_total_vnd` của mọi **đơn vị bán** đã ra hết trong ngày bán hiện tại, đơn không huỷ. Đơn vị bán là
   một dòng không cha cùng mọi dòng con của nó (combo = dòng combo + suất con); *đã ra hết* = mọi việc trạm của các dòng ấy
   `served`. Không chia giá combo ra thành phần, không trừ giảm giá cả đơn; nhãn *tạm tính* giữ nguyên.
6. **Thiếu món** = mỗi món (hoặc combo) trên các đơn đang sống có số việc trạm `served` ít hơn số việc đã đặt; trả tên,
   số đặt, số đã ra.
7. **Thiếu người** = số người đang làm < `minimum_workers`. Số người đang làm chưa có chỗ cất (`T-197`) ⇒ tới khi nó xong,
   mục trả *chưa có* với lý do `workers_present_missing` kèm `minimum_workers` nếu đã nhập.

**Rejected alternatives:** *chia giá combo theo tỉ lệ thành phần* — trái lời *"không tính giá thành phần"*; *cộng tạm tính
theo từng cái bánh đã ra* — cùng lý do, và dòng thường cũng mất phụ thu; *thêm cột "là bánh" cho thành phần* — một cột
mới để nói điều `takes_filling` đã nói; xem lại nếu quán thêm một thành phần nhận nhân mà không phải bánh; *lấy số tối
thiểu của ngày trước khi ngày này chưa nhập* — chủ quán nói *mỗi ngày* nhập.

**Applies to:** `db/migrations/` (lát mới) · `docs/product/2-db/` (file lát mới) · `be/internal/tongquan/` · cửa ghi mới ·
`docs/product/3-be/openapi.yaml` · `docs/product/3-be/02-vai-va-quyen.md`; **ADR-117** · `T-197`.

### ADR-119 — Lời nhắc kiểm tra kho tới POS: một đường đọc riêng cho quầy, chỉ tên thứ cần kiểm, nhận tín hiệu sẵn có

**Trạng thái:** **Đã chốt** 2026-10-18 — Claude Code (`T-201`, duyệt lại `P3A-08`). Lời quán: người nhận nhắc là **POS**,
việc của POS là **kiểm tra**, nhắc khi phần còn lại dưới tỉ lệ của lần nhập gần nhất (`master_plan/shop-facts.md` §8.4
*Sửa 2026-10-14* và lượt bốn). Mọi điểm dưới đây là **lựa chọn của phiên**, không phải lời quán.

**Context:** `P3A-08` tính cờ `check_reminder` trong `GET /supply-stock`, nhưng cửa ấy chỉ lớp `chu_quan` đọc, kèm tổng
nhập, tổng dùng, hiệu số và cả sổ ngày. POS đứng quầy không đọc được gì, nên lời nhắc chưa tới người chủ quán chỉ định.
Màn quầy đã nhận tín hiệu `changed` sau mọi cửa ghi qua `GET /counter/events` (**ADR-097** điểm 1–2).

**Decision:**

1. **Đường đọc mới `GET /supply-check-reminders`**, lớp `quay_hoac_chu_quan` (POS đang đứng quầy, hoặc chủ quán). Không mở
   `GET /supply-stock` cho POS.
2. **Chỉ trả thứ đang cần kiểm**: mỗi dòng `supply_item_id` · `name` · `purchase_unit`, cho đúng các thứ có
   `reminder_status = ready` và `check_reminder = true`; kèm `read_at`. Con số (tổng nhập, tổng dùng, hiệu số, tỉ lệ, lần
   nhập gần nhất) vẫn chỉ chủ quán đọc: POS cần biết **thứ nào** phải kiểm, không cần con số để kiểm bằng mắt; mở rộng sau
   là thêm trường, không phải lùi quyền.
3. **Một chỗ tính cờ**: đường mới đọc từ cùng truy vấn `be/internal/nguyenlieu/sql/doc.sql` (hoặc lọc kết quả của nó),
   không chép phép so sánh. Thứ ở ba trạng thái chưa có mốc (**U-102**) không xuất hiện — đúng hành vi hiện tại, không
   quyết thay chủ quán.
4. **Không đường đẩy mới**: màn quầy gọi lại đường đọc này khi nhận `changed` hay `hello` từ `GET /counter/events`, và theo
   chu kỳ kéo sẵn có. Ghi sổ ngày hay đổi tỉ lệ đã là cửa ghi, nên đã phát tín hiệu.
5. Máy vẫn **không** kết luận thiếu, không tắt món, không đặt hàng; POS không có cửa ghi nào mới.

**Rejected alternatives:** *cho POS đọc `GET /supply-stock`* — lộ toàn bộ con số và sổ ngày cho người chỉ cần biết thứ nào
phải kiểm; *một luồng SSE riêng cho kho* — ADR-097 đã có tín hiệu đọc lại cho quầy, thêm luồng là thêm một thứ phải giữ sống;
*bày lời nhắc trên `GET /counter/queue`* — trộn kho vào hàng đơn chờ xác nhận, hai thứ đổi theo nhịp khác nhau.

**Applies to:** `be/internal/nguyenlieu/` · `docs/product/3-be/openapi.yaml` · `docs/product/3-be/01-hop-dong-api.md` ·
`docs/product/3-be/02-vai-va-quyen.md` · `fe/src/lib/api/schema.ts`; **ADR-097** · **ADR-112** · `P3A-08` · **U-102**.

**Sửa đổi 2026-10-19 (T-204, Claude):** `U-102` đóng (`master_plan/shop-facts.md` §8.4) — điểm 2 và 3 không còn lọc theo
`reminder_status = ready`: đường quầy trả mọi thứ có `check_reminder = true`, gồm thứ chưa có lần nhập hay lần nhập gần nhất
bằng 0. Một chỗ tính cờ (`be/internal/nguyenlieu/sql/doc.sql`) đứng nguyên.

### ADR-120 — Đọc tổng kết: một đường theo ngày bán, bốn mục, số đếm theo người không chấm điểm

**Trạng thái:** **Đã chốt** 2026-10-19 — Claude Code (`P3A-10`). Lời quán: trang tổng kết bày **KPI doanh thu · món bán
chạy · hiệu suất nhân viên · cảnh báo sắp hết**, báo cáo **theo ngày**; hiệu suất nhân viên là **số đếm, không chấm
điểm, không xếp hạng** — ngày công, số đơn ghi lúc người ấy đứng quầy, số lần đi giao, số lần huỷ · hoàn tiền người ấy
bấm; cảnh báo sắp hết là máy nhắc POS kiểm tra (`master_plan/shop-facts.md` §8.6 *Bổ sung 2026-10-14* và *Lượt hai*).
Luật cộng doanh thu: `quality/invariants.md` **I-014**. Mọi điểm dưới đây là **lựa chọn của phiên**; chỗ nào là suy ra
thì ghi rõ.

**Context:** mô tả `P3A-10` viết 2026-10-14 trước lượt hai, nên còn ghi vế hiệu suất *chưa có lời*; lượt hai cùng ngày đã
chốt cách đếm, nên vế ấy làm được. Chưa có đường nào đọc doanh thu của một ngày bán: `GET /sale-days/{sale_date}/
cash-reconciliation` chỉ đọc phần két tiền mặt.

**Decision:**

1. **Một đường đọc `GET /sale-days/{sale_date}/summary`**, lớp `chu_quan` (không mệnh đề nào nói ai đọc tổng kết ⇒ lớp hẹp
   nhất, như `GET /owner-overview`). Một ngày bán mỗi lần gọi — *theo ngày* đọc hẹp nhất; khoảng ngày là thêm tham số sau,
   không đổi nghĩa con số. Package riêng `be/internal/tongket`, chỉ đọc, không cửa ghi, không migration.
2. **Doanh thu** = Σ `bill.due_vnd` của hoá đơn có `sale_date` là ngày ấy, tách **phiên bàn** · **đơn lẻ** (I-014: cộng cả
   hai nguồn), trừ Σ `refund.amount_vnd` của hoàn cho hoá đơn (`bill_id` có mặt) có `sale_date` là ngày ấy (hoàn rơi vào
   ngày hoàn). Nợ đã nằm trong `due_vnd` (doanh thu ngày ghi nợ); thu nợ, trả trước nhận, trả lại trả trước **không** vào
   phép này (`docs/product/1-system-design/architecture.md` §6.4 luật 1, **ADR-059** điểm 5). Hoá đơn nhập bù mang ngày
   bán trên giấy nên tự rơi đúng ngày. Kèm trạng thái đối soát và số lượt giấy chưa nhập của ngày, đọc từ chỗ sẵn có —
   để màn không bày một ngày chưa đóng như thể đã đối soát.
3. **Món bán chạy** đếm `quantity` trên dòng đơn của các đơn **không huỷ** thuộc hoá đơn của ngày (đơn lẻ có hoá đơn; đơn
   của phiên bàn có hoá đơn). Món: dòng món, **kể cả suất con của combo** (`quantity` của dòng con đã là số suất — `docs/
   product/2-db/20-luoc-do-ban-combo.md`); combo: dòng combo, đếm **riêng** (`P3A-11` bàn giao). Xếp số giảm rồi mã tăng;
   tên đọc từ món · combo hiện hành, gom theo mã nên đổi tên không tách một món làm hai. Đếm suất, không đếm tiền — *suy
   ra*: `E48` nói *món bán chạy*, không nói theo tiền.
4. **Cảnh báo sắp hết** = đúng tập của `GET /supply-check-reminders` (**ADR-119**), gọi cùng hàm, đọc tại lúc gọi chứ
   không theo ngày — kho không có trạng thái theo ngày bán.
5. **Số đếm theo người**, mỗi người có ít nhất một số khác 0, xếp theo `person_id`, **không trường điểm, hạng hay tổng**:
   - `worked` — ô chấm công chưa huỷ của người ấy, `work_date` là ngày ấy (§8.7);
   - `counter_orders` — đơn có `created_at` nằm trong một khoảng trực quầy của người ấy và ngày của `created_at` là ngày
     ấy, **mọi kênh** — *suy ra* từ §8.8 hàng 3 (*đơn nào … cũng truy ra được người đang đứng quầy lúc ấy*);
   - `deliveries` — hoá đơn của đơn giao tận nơi (`is_door_delivery`) có `sale_date` là ngày ấy, `bill.person_id` là
     người ấy — *suy ra* từ lời đóng `U-057` (*người giao thực hiện thao tác đã giao + đã thu tiền*);
   - `cancellations` — vết `record_revision` đổi `sales_order.status` sang `cancelled`, người sửa là người ấy, ngày của
     lúc sửa là ngày ấy;
   - `refunds` — dòng `refund` (hoàn và trả lại trả trước, mỗi lần bấm một dòng) `person_id` là người ấy, `sale_date` là
     ngày ấy.
   Ngày của một mốc đọc như `be/internal/ngayban` (`::date` theo múi giờ phiên database).

**Rejected alternatives:** *gộp vào `GET /owner-overview`* — tổng quan là *trong buổi*, tạm tính tách khỏi doanh thu
(**ADR-118**); trộn thì một màn bày hai con số tiền khác nghĩa; *một đường cho mỗi mục* — trang cần cả bốn cùng một ngày,
bốn lần gọi là bốn ngày bán có thể lệch nhau; *đếm đơn theo người tạo* — `sales_order` không có cột người tạo, thêm cột là
lát lược đồ, ngoài ranh giới của kế hoạch (§3); *xếp người theo số* — lời quán cấm xếp hạng.

**Applies to:** `be/internal/tongket/` · `be/cmd/server/` · `docs/product/3-be/openapi.yaml` ·
`docs/product/3-be/01-hop-dong-api.md` · `docs/product/3-be/02-vai-va-quyen.md` · `fe/src/lib/api/schema.ts`;
**I-014** · **ADR-059** · **ADR-118** · **ADR-119** · `P3A-10`.

### ADR-121 — Số người đang làm: POS khai từng lần, lần mới nhất của ngày bán thắng

**Trạng thái:** **Đã chốt** 2026-10-19 — Claude Code (`T-197`). Lời quán: con số là **số người thực tế đang làm ở quán**,
**POS khai và cập nhật**, máy không tự tính từ vai, trạm hay chấm công, lời không nói nhịp cập nhật
(`master_plan/shop-facts.md` §8.6 hàng 6, đóng **U-060**); thiếu người là so với số tối thiểu chủ quán nhập mỗi ngày
(**ADR-118** điểm 1 · 7). Mọi điểm dưới đây là **lựa chọn của phiên**.

**Context:** `GET /owner-overview` trả *chưa có* `workers_present_missing` cho cả `workers_present` lẫn `shortages.workers`
vì chưa có chỗ cất con số POS khai.

**Decision:**

1. **Bảng chỉ thêm `workers_present_declaration`**: mỗi lần POS khai là một dòng — `worker_count` nguyên dương, `sale_date`,
   `created_at` (lúc khai — tên cột theo QD-34, hợp đồng trả là `declared_at`; sửa 2026-10-19 khi đối chiếu QD-34 đỏ),
   `person_id` (người khai, mặc định từ `actor_person_id()`). Vai ghi không `UPDATE`, không `DELETE`; có trigger
   vết như mọi bảng (QD-52). *Cập nhật* = khai lần mới; lịch sử các lần khai đọc lại được. Số nguyên dương — *suy ra*:
   người khai đang đứng quầy nên ít nhất có một người làm.
2. **Cửa ghi `POST /workers-present-declarations`**, lớp `quay` — lời nói *POS* khai, nên lớp hẹp nhất khớp lời; chủ quán
   đứng quầy vẫn qua (lớp cộng nhau, `docs/product/3-be/02-vai-va-quyen.md` luật 3). Không kiểm giờ bán: lời không nói.
3. **Đường đọc `GET /workers-present`**, lớp `quay_hoac_chu_quan`: lần khai mới nhất của ngày bán hiện tại hoặc `null` — để màn
   quầy biết con số mình đang sửa sau khi tải lại.
4. **Con số hiện hành** = lần khai có `created_at` lớn nhất (bằng nhau thì `id` lớn nhất) **của ngày bán hiện tại**. Ngày chưa
   có lần khai ⇒ *chưa có* `workers_present_missing`; không lấy số của ngày trước — cùng lý do ADR-118 với số tối thiểu.
5. **Thiếu người** (`shortages.workers`) có số khi có cả con số hiện hành lẫn `minimum_workers` của ngày: `short` =
   `worker_count < minimum_workers`, `missing_workers` = phần thiếu, 0 khi đủ. Thiếu lần khai ⇒ `workers_present_missing`
   (kèm `minimum_workers` nếu có); có lần khai mà chưa nhập tối thiểu ⇒ `daily_minimum_missing`. Người đi giao vẫn tính là
   đang làm — máy chỉ bày con số POS khai (U-050: đi giao không là thiếu người).

**Rejected alternatives:** *một dòng mỗi ngày, sửa có vết* — mỗi lần đổi là một lần sửa, lịch sử nằm trong vết thay vì trong
dữ liệu, và cửa phải phân nhánh tạo/sửa; *đếm từ chấm công hay `counter_duty`* — lời cấm tự tính; *lớp
`quay_hoac_chu_quan` cho cửa ghi* — rộng hơn lời *POS khai*.

**Applies to:** `db/migrations/` (bước 32) · `docs/product/2-db/` (file lát mới) ·
`docs/product/2-db/07-thu-tu-migration.md` · `be/internal/tongquan/` · `docs/product/3-be/openapi.yaml` ·
`docs/product/3-be/02-vai-va-quyen.md` · `fe/src/lib/api/schema.ts`; **ADR-118** · **U-060** · **U-050** · `T-197`.

### ADR-122 — Topping: chủ quán thêm, ẩn, bật lại lựa chọn trong nhóm có sẵn

**Status:** Đã chốt 2026-10-19 (Claude Code, theo lời chủ repo ở `master_plan/shop-facts.md` §8.9 *QUẢN LÝ TOPPING*).

**Context:** chủ quán cần tự quản lý *topping* — ở quán này là lựa chọn phụ thu của §4.4 · §4.6. Chủ repo chọn: thêm lựa chọn vào
nhóm có sẵn (không nhóm mới), chủ quán tích lựa chọn mới có mở nhóm khác không (lượng nhân), phụ thu như lựa chọn cũ, ẩn có lý do
và bật lại được.

**Decision:**
1. Thêm là `INSERT menu_option` (không mặc định) cùng một dòng `option_group_prerequisite` cho mỗi nhóm được tích — dùng lại
   mô hình *nhóm có mặt theo tập* của bước 2, không bảng mới, hàm giá không đổi công thức.
2. Ẩn là `hidden_at` · `hidden_by_person_id` (bước 34). Ẩn và bật lại là **một cửa** `menu/an_lua_chon` với hai đường gọi —
   hai cột ẩn chỉ có một cửa ghi (Gate 1f, cùng khuôn khoá · mở tài khoản).
3. Hàm giá đọc mốc ẩn qua vết như mọi cột khác của `doc_mon.sql`: đã ẩn **tại mốc tính** ⇒ `409 menu_option_hidden
   field=option_ids`, xét sau *tồn tại*, trước *tổ hợp*; menu và nhóm của món không bày lựa chọn đã ẩn. Nhập bù tính theo mốc
   bán trên giấy nên lựa chọn ẩn sau ngày ấy vẫn nhập được.
4. Lựa chọn đang là mặc định không ẩn được (`menu_option_is_default`) — cách đọc của phiên, ghi ở §8.9.

*Thêm theo **ADR-190** điểm 3, từ khi `SMN-02` xong (2026-12-29, Claude):* chỉ tích được nhóm vốn đã có điều kiện.

**Rejected alternatives:** *xoá lựa chọn* — mất mã gốc mà ảnh chụp đơn cũ trỏ tới; *hai cửa ẩn · bật lại* — hai cửa chung một ô;
*nhóm mới do chủ quán tạo* — chủ repo không chọn.

**Applies to:** `db/migrations/` (bước 34) · `be/internal/menu/` · `be/internal/gia/` · `docs/product/3-be/openapi.yaml` ·
`docs/product/3-be/02-vai-va-quyen.md` · `fe/src/app/chu-quan/topping/`; **ADR-086** · **ADR-094** · `T-210`.

### ADR-123 — Hai đường đọc của quầy: việc trạm kèm mẻ, và hàng chờ kèm món, tiền, đơn đang làm

**Status:** Đã chốt 2026-10-20 (Claude Code, thiết kế cho `T-217` · `T-218`, theo lời chủ repo *"đóng hai finding đang chặn"*).

**Context:** F-073 — bấm mẻ, lùi mẻ, chuyển phần và ghi làm sai đòi mã việc trạm hay mã mẻ, mà không đường `GET` nào trả hai mã ấy;
`GET /production-board` công khai và chỉ trả số đã gom. F-074 — `GET /counter/queue` không trả món, số lượng, tổng tiền, và không đường
đọc nào kê đơn ngoài bàn đang làm cho nút *rời quán* · *trao tại quầy*. Pha 4 không được đổi hợp đồng (ADR-102 điểm 8), nên đây là việc pha 3.

**Decision:**
1. **`GET /counter/station-jobs`**, miền `sanxuat`, lớp `quay` (`authz.Read`). Bảng trạm công khai **giữ nguyên**, không thêm mã nào.
   Trả `read_at`, `poll_interval_seconds` và hai danh sách:
   `jobs` — từng việc trạm còn sống, cùng điều kiện *còn sống* với `gom.sql` (đơn `in_progress` hoặc phiên bàn chưa đóng), cộng mọi việc
   đã làm của đơn đã huỷ còn là nguồn chuyển hợp lệ (đúng điều kiện `available` của `gom.sql`): mã việc, mã đơn, bàn, trạm, khoá gom
   (`menu_component_id`, `component_name`, `filling_option_ids`), trạng thái việc, trạng thái đơn, `production_batch_id` của thứ đã làm còn
   hiệu lực (null nếu không), `wrong_make_note_id` còn hiệu lực (null nếu không), `transferable`; sắp theo mã việc.
   `batches` — mẻ chưa lùi có ít nhất một thứ đang ở một việc của `jobs`: mã mẻ, `made_at`, `station_job_ids` (việc đang giữ thứ của mẻ,
   đúng tập `viec_cua_me.sql` mà cửa lùi chạm), `has_served_units`; sắp theo mã mẻ.
   Khoá gom đọc từ **cùng đoạn đánh dấu** của `gom.sql` — bản thứ ba ở `viec_quay.sql`, `TestI019_KhoaGomMotDinhNghia` so cả ba (I-019 tầng 3).
2. **`GET /counter/queue`** thêm, cho mỗi đơn chờ, `total_vnd` và `lines` (`PriceLine`), đọc từ ảnh chụp `order_line*` đúng như `doc_don.sql`
   — không gọi lại hàm giá (I-009). Thêm `active_orders`: đơn **ngoài bàn** (`table_session_id` null) ở `confirmed` · `in_progress` ·
   `delivering`, kèm kênh, cách trao, trạng thái, liên hệ, giờ cần hàng, `total_vnd`, `lines`, `unserved_jobs` (số việc chưa ra bàn — cửa rời
   quán từ chối khi còn); sắp theo mốc tạo rồi mã. Đơn tại bàn không vào đây: chúng đi theo phiên bàn.
3. Không đường đọc mới nào có quyền ghi; FE chọn nút theo trạng thái và cách trao, backend vẫn là người từ chối.

**Rejected alternatives:** *thêm mã vào `GET /production-board`* — bảng công khai, màn trạm không cần mã, và mã việc là chìa để ghi;
*`GET /orders/{sales_order_id}`* — quầy phải gọi N lần cho N đơn chờ, mỗi lần một mốc đọc khác nhau; *tính lại tiền bằng hàm giá* — lệch ảnh
chụp khi menu đã sửa (I-009).

**Applies to:** `be/internal/sanxuat/` · `be/internal/nhandon/` · `docs/product/3-be/openapi.yaml` · `docs/product/3-be/02-vai-va-quyen.md` ·
`docs/product/3-be/07-san-xuat-theo-me.md` · `docs/product/3-be/09-realtime-du-phong.md`; **ADR-090** · **ADR-097** · **ADR-102** · F-073 · F-074 · `T-217` · `T-218`.

### ADR-124 — Đường đọc trang Vận hành: từng phiên bàn theo đơn vị, tiền đã ra bằng đoạn tạm tính dùng chung, lịch sử đem ra đọc từ vết

**Status:** Đã chốt 2026-10-21 (Claude Code, thiết kế cho `T-225`, theo lời chủ repo *"tôi chốt thiết kế hiện tại của trang vận hành hãy làm
các task để hoàn thành trang trên"* và *"yêu cầu codex làm bạn kiểm tra"*). Lời quán dùng ở đây: *sắp phục vụ* · *đã đem ra*
(`master_plan/shop-facts.md` §5.4, chủ repo xác nhận 2026-10-21), tạm tính cộng phần đã ra, combo không tính giá thành phần (§8.6, U-099 ·
T-199). Mọi điểm dưới đây là **lựa chọn của phiên**, không phải lời quán.

**Context:** thiết kế trang Vận hành (`docs/product/4-fe/thiet_ke/chu_quan/van_hanh/component.md`) cần, cho từng bàn, mỗi thứ đặt · đã ra ·
thiếu, tiền đơn, tiền đã ra, và lịch sử từng lần đem ra. `GET /dining-tables` chỉ có trạng thái bàn, `GET /counter/queue` không có số theo nhân,
`GET /owner-overview` chỉ có tổng. `station_job` không có cột giờ ra bàn. Nhưng chỉ một câu đổi trạng thái việc trạm
(`be/internal/vongdoi/sql/chuyen_viec/chuyen.sql`), nó luôn chạy trong `vongdoi.CoVet`, và vết ở chế độ nghiêm từ 2026-10-10 (ADR-092): mỗi lần
`made → served` đã để lại một dòng `record_revision` có người bấm, và `created_at` của dòng ấy là mốc giao dịch — chung cho mọi việc của một lần bấm.

**Decision:**
1. **`GET /service-board`**, miền `tongquan`, lớp `quay_hoac_chu_quan` (`authz.Read`): chủ quán đọc, và người đang đứng quầy đọc — `T-228` bấm ô
   số trên chính trang này. Không cửa ghi. Ảnh hiện tại của ngày bán hiện tại (cùng phép quy ngày với `GET /owner-overview`), không nhận ngày lịch sử.
2. **`sessions`** — mỗi `table_session` chưa `closed`: mã phiên, trạng thái phiên, **mọi** bàn của phiên (`table_session_member`, bàn ghép hiện đủ),
   và `service_group`: `serving` khi ít nhất một đơn vị của phiên đã ra hết; `waiting` (*sắp phục vụ*) khi phiên có đơn không huỷ mà chưa đơn vị
   nào ra; `no_order` khi phiên chưa có đơn không huỷ nào — lời §5.4 nói *đã gửi lượt gọi*, phiên chưa gửi gì thì không tự xếp vào nhóm nào.
3. **`items` của một phiên** đếm theo **đơn vị** như `sales_progress` của ADR-118: một đơn vị là `(order_line_component_id, position)` qua mọi trạm
   (bánh cuốn có việc ở tráng và gấp là **một** cái), việc không thành phần (nước chấm) là một đơn vị; *đã ra* = mọi trạm của đơn vị `served`. Gom
   theo thành phần gốc + tập tuỳ chọn nhân — khoá gom (I-019 tầng 3) **bỏ trạm**, đọc từ **cùng đoạn đánh dấu** của `be/internal/sanxuat/sql/gom.sql` (bản thứ tư,
   `TestI019_KhoaGomMotDinhNghia` so cả bốn). Mỗi dòng: `menu_component_id` · `component_name` · `filling_option_ids` · `options` (tên nhóm và tên
   lựa chọn đã chụp ở `order_line_option`) · `extra_filling` · `ordered` · `served` · `missing`. Đơn huỷ không vào. Backend **không** chia cột Thịt ·
   Mộc nhĩ · Chay: đó còn là cách hiểu chưa xác nhận của thiết kế, việc của màn (`T-226`).
4. **`extra_filling`** = dòng có tuỳ chọn đã chụp thuộc nhóm tên `Lượng nhân` mà không phải lựa chọn mặc định của nhóm (§4.6 luật 3 · 8: lượng
   *Thường* là mặc định). Một chỗ tính, ở backend.
5. **Tiền:** `order_total_vnd` = `phien.TongTien` (một chỗ cộng tiền phiên, I-002). `served_amount_vnd` = phép cộng tạm tính của ADR-118 điểm 5 trên
   đơn của phiên: đoạn *đơn vị bán + đã ra hết* tách khỏi `be/internal/tongquan/sql/tong.sql` thành **một đoạn đánh dấu** đọc từ tập đơn nguồn, giống từng byte
   ở hai file, một test so hai bản — không có phép cộng thứ hai. Nhãn vẫn là *tạm tính*; không là số phải thu (`T-227` còn bị chặn bởi U-103).
6. **`empty_tables`** — bàn không thuộc phiên chưa đóng nào: mã và nhãn. Trạng thái dọn bàn vẫn ở `GET /dining-tables`.
7. **`serve_history`** — đọc từ `record_revision` (`target_table_code = 'station_job'`, ảnh trước `made`, ảnh sau `served`), đơn có bàn, mốc trong
   ngày bán hiện tại, kể cả phiên đã đóng. Một mục = một lần bấm cho một bàn và một khoá gom của một trạm: `served_at` (`record_revision.created_at`),
   `person_id` · `person_name`, `dining_table_id` · `table_label`, `station_code`, `menu_component_id` · `component_name` · `filling_option_ids`,
   `quantity` = số việc trạm của lần bấm ấy. Mới nhất trước. Không khớp theo chuỗi lý do — khớp theo hai ảnh.

**Rejected alternatives:** *thêm bảng ghi từng lần đem ra* — chép lại điều vết đã ghi trong cùng giao dịch, và thêm một chỗ phải giữ khớp với
`station_job`; xem lại nếu vết đổi chế độ hay một đường mới đổi việc trạm ngoài `vongdoi`. *Cột `served_at` trên `station_job`* — đổi lược đồ
bảng sản xuất để có thứ đã có. *Đếm theo việc trạm như `GET /production-board`* — một cái bánh thành hai. *Màn tự đọc tên nhóm để ra cờ nhiều* —
hai chỗ biết tên nhóm. *Mở `GET /owner-overview` cho quầy* — lộ tạm tính cả ngày và số người, quầy cần từng bàn.

**Applies to:** `be/internal/tongquan/` · `be/internal/sanxuat/khoa_gom_test.go` · `docs/product/3-be/openapi.yaml` · `docs/product/3-be/02-vai-va-quyen.md` ·
`fe/src/lib/api/schema.ts`; **ADR-118** · **ADR-092** · **ADR-123** · I-002 · I-019 · `T-225` · `T-226` · `T-228`.

### ADR-125 — Hoá đơn phiên bàn chỉ cộng suất đã ra hết; đóng phiên huỷ mọi việc trạm chưa ra

**Status:** Đã chốt 2026-10-22 — Claude Code đề xuất, chủ repo duyệt trong hội thoại (nguyên văn *"duyệt"*), gồm cả hai đề xuất (a) · (b)
ở dưới; điểm 3 làm rõ cùng ngày, sau khi đọc khoá hai chiều của mẻ. Lời quán dùng ở đây
(`master_plan/shop-facts.md` §6.1): thanh toán chỉ thu phần đã bưng ra (2026-10-21); phần chưa ra bị **huỷ, bếp dừng làm**; áp cho **mọi**
lần đóng phiên bàn; suất ra dở **không thu** (cả ba 2026-10-22, đóng U-103). Mọi điểm dưới đây ngoài ba lời ấy là **lựa chọn của phiên**.

**Context:** `phien.TongTien` cộng `line_total_vnd` của mọi đơn không huỷ; `hoadon/dong` từ chối phiên còn đơn chưa xong
(`table_session_has_open_orders`); `station_job.status` chỉ có `pending · made · served`, không có trạng thái huỷ. Tạm tính của ADR-118 điểm 5
tính **cả dòng** — dòng 3 cái ra 2 cộng 0 — trong khi số người đứng quầy bấm để thanh toán (`served_amount_vnd` của ADR-124) phải bằng số hoá đơn thu.

**Decision (đề xuất):**
1. **Suất** = một đơn vị của dòng gốc (`order_line` không cha, `k` trong `1…quantity`) cùng phần tương ứng của mọi dòng con. Số suất đã ra của
   một dòng gốc = `min` trên mọi thành phần của nó và của dòng con, của `floor(số đơn vị thành phần đã ra hết ở mọi trạm / số đơn vị thành phần
   mỗi suất)`. Đếm, không dựa vào thứ tự `position`. Giá một suất = Σ `line_total_vnd` của dòng gốc và dòng con / `quantity` của dòng gốc.
2. **Một đoạn tính tiền đã ra** thay đoạn *tạm tính* đánh dấu của ADR-118 · ADR-124: Σ suất đã ra × giá suất. Dùng chung cho `phien.TongTien`,
   `due_vnd` của `phien/tinh_tien`, hoá đơn của `hoadon/dong`, `served_amount_vnd` của `GET /service-board` và `amount_vnd` của
   `GET /owner-overview`. Hệ quả: tạm tính tổng quan đổi từ *cả dòng* sang *từng suất* — cùng lời U-099, chỉ đếm mịn hơn. Giảm giá cả đơn vẫn trừ
   ở hoá đơn như hôm nay, trên số mới.
3. **`station_job` thêm hai trạng thái**: `cancelled` (huỷ lúc còn `pending` — chưa làm) và `discarded` (bỏ lúc đã `made` — đã làm, không
   bưng). Hai tên vì khoá hai chiều của mẻ (`station_job_made_in_batch_fkey` ⟷ `production_batch_item_live_station_job_fkey`): việc đã làm giữ
   đúng một mục mẻ còn hiệu lực, việc chưa làm không giữ mục nào. Migration đổi `station_job_status_check` và cột sinh `id_if_made_or_served`
   phủ `made · served · discarded`; mục mẻ của việc `discarded` giữ nguyên — đã làm là đã làm. `vongdoi` thêm `pending → cancelled` và
   `made → discarded`, có vết. Lùi một mẻ có việc `discarded` bị từ chối (tên từ chối mới, mã công khai 409). Bảng sản xuất, hàng chờ, gom,
   chuyển phần và tạm tính bỏ hai trạng thái này. Phần nước chấm cấp đơn (không dòng đơn) không mang tiền; chưa ra thì cũng huỷ.
4. **`hoadon/dong`** trong cùng giao dịch, sau khoá phiên và mọi đơn: huỷ mọi việc trạm chưa `served` của phiên; đơn có ít nhất một việc `served`
   sang `completed`, đơn không còn việc nào ra sang `cancelled` (gồm đơn QR chưa duyệt); rồi tính hoá đơn bằng đoạn ở điểm 2. Bỏ từ chối
   `table_session_has_open_orders` khỏi cửa này (hợp đồng đổi phiên bản). Không có cửa đóng thứ hai: màn quầy và trang Vận hành gọi cùng cửa.
5. **Màn hiện trước khi xác nhận** số phần sẽ bị huỷ, tách *chưa làm* và *đã làm xong chưa bưng*, để người đứng quầy bấm đem ra trước nếu phần ấy
   đã thật ra bàn. Trang Vận hành: bấm số *Tiền bánh đã ra* mở cùng hộp thanh toán; quyền theo lớp `quay` như `T-228`.
6. **I-002** viết lại: tổng của phiên = Σ suất đã ra hết của mọi đơn thuộc phiên; vế *một phiên đúng một hoá đơn* giữ. Test hồi quy: suất dở
   không vào, dòng 3 cái ra 2 thu 2, combo ra dở thu 0, đóng xong không còn việc `pending`/`made` của phiên, số `GET /service-board` bằng hoá đơn.

**Làm rõ điểm 4 (2026-10-22, Claude, sau câu hỏi của Codex khi thi công; không thêm luật quán):** điểm 4 chỉ đổi đơn **chưa** ở
`completed`/`cancelled`. Đơn đã `cancelled` trước lúc đóng giữ nguyên `cancelled` và không vào hoá đơn, như hôm nay — kể cả khi có việc đã
ra (luật huỷ đơn và chuyển phần đã làm của U-033 không đổi). Đơn chưa xong sang `completed` khi nó có ít nhất một việc `served` **hoặc** ít nhất
một suất được đoạn tiền ở điểm 2 tính là đã ra (gồm suất chỉ có thành phần không trạm, điểm (b)); còn lại sang `cancelled`. Như thế mọi suất
đoạn tiền đếm đều nằm trên đơn không huỷ, và đơn huỷ không mang suất nào.
Đơn **chưa duyệt** (`id_if_approved` rỗng) không mang suất nào — điểm (b) không vượt qua bước duyệt của `master_plan/shop-facts.md` §6
quy tắc 2 — và lúc đóng luôn sang `cancelled`.

**Hai điểm chủ repo duyệt cùng thiết kế (2026-10-22):** (a) *đã làm xong chưa bưng* cũng không thu và bị bỏ (`discarded`); (b) một thành phần
**không có trạm** (`menu_component_station` không bắt buộc) không tham gia phép `min` của điểm 1; suất chỉ gồm thành phần không trạm tính là đã ra.

**Rejected alternatives:** *xoá việc trạm chưa ra* — trái luật không xoá cứng, mất vết; *giữ tạm tính cả dòng và thêm phép cộng thứ hai cho hoá
đơn* — số bấm để thanh toán khác số thu; *chia giá combo theo thành phần* — trái lời *"Không thu suất đó"* và U-099; *cửa đóng riêng cho trang Vận
hành* — trái lời *"Mọi lần đóng phiên"*.

**Chia thi công (sau khi duyệt):** `T-227` phần A, L2 — migration, `vongdoi`, đoạn tiền, `phien`, `hoadon/dong`, hợp đồng, I-002 và test;
phần B, L1 — màn quầy và trang Vận hành. Codex thi công theo phiếu việc; Claude duyệt diff và chạy lại gate.

**Applies to:** `db/migrations/` · `be/internal/{vongdoi,phien,hoadon,tongquan,sanxuat}/` · `docs/product/3-be/openapi.yaml` ·
`docs/product/3-be/04-luong-tai-ban.md` §4 · `quality/invariants.md` I-002 · `fe/`; **ADR-118** · **ADR-124** · `T-227`.

### ADR-126 — Bán lại món đã ngừng: xoá mốc ngừng bán trên chính dòng món, lịch sử nằm trong vết

**Status:** Đã chốt 2026-10-24 — Claude Code chọn, theo lời chủ repo đóng `U-104` cùng ngày (`master_plan/shop-facts.md` §8.9,
đoạn *bán lại món đã ngừng*): *"trả lời có"*, rồi *"giữ món cũ cùng tên, cùng thành phần, cùng lịch sử"*. Mọi điểm dưới đây ngoài lời ấy là
**lựa chọn của phiên**.

**Context:** ngừng bán (`menu/ngung_ban`, P3-06) đặt `menu_item.discontinued_at = now()` một lần, có lý do; lần thứ hai bị từ chối
`menu_item_discontinued`. Hợp đồng không có cửa nào xoá mốc ấy. Mọi bảng của lược đồ mang `record_revision_capture()`: một lần sửa có khai
`shop.revision_reason` để lại ảnh trước, ảnh sau, lý do và người sửa (I-018 tầng 2).

**Decision:**
1. Cửa mới `menu/ban_lai`, lớp `chu_quan`: `POST /menu-items/{menu_item_id}/resumption`, thân `{ reason }` bắt buộc không rỗng sau cắt
   khoảng trắng. Khoá dòng món; không có trả 404 `menu_item_not_found`; món **chưa** ngừng trả 409 mã mới `menu_item_not_discontinued`, không
   ghi gì. Còn lại: khai lý do rồi `UPDATE menu_item SET discontinued_at = NULL` trên **chính dòng ấy** — tên, thành phần, danh mục, đơn cũ
   không đổi. Trả `{ menu_item_id }`.
2. Lịch sử là vết sẵn có: lần bán lại sinh một dòng `record_revision` với ảnh trước mang mốc ngừng bán cũ, ảnh sau rỗng mốc. Không bảng mới,
   không migration.
3. Đã bán lại thì ngừng bán lần nữa được (cửa ngừng bán chỉ từ chối khi mốc đang có). Combo chứa món ấy tự hiện lại ở `GET /menu` khi mọi
   món của nó còn bán — không có cửa riêng.
4. Trang Sản phẩm (T-238) thay câu *"Chưa có cách bán lại"* bằng form *Bán lại* có lý do.

**Rejected alternatives:** *tạo món mới* — trái lời *"giữ món cũ"*; *bảng sự kiện ngừng/bán lại riêng* — thêm một nơi giữ lịch sử khi vết
`record_revision` đã giữ đủ cái gì · ai · lúc nào; *`DELETE /menu-items/{id}/discontinuation`* — hợp đồng dùng cặp `POST` cho hành động đối
nhau (`/hiding` · `/unhiding`) và một `DELETE` mang thân lý do là hình lạ.

**Sửa đổi 2026-11-04 (T-223→T-243, Claude; Codex phát hiện lúc thi công) — thay câu ghi của điểm 1.** Ô `menu_item.discontinued_at` đã có
chủ là cửa `menu/ngung_ban` (Gate 1f), nên cửa bán lại ghi thẳng ô ấy là hai cửa chung một ô (ADR-082). Theo khuôn `vongdoi/chuyen_viec`
(ADR-090): cửa nội bộ mới **`menu/moc_ngung_ban`** (lớp `theo_cua_goi`) sở hữu ô ấy, hai câu — đặt mốc `now()` và xoá mốc về NULL — dưới
`be/internal/menu/sql/moc_ngung_ban/`; `menu/ngung_ban` và `menu/ban_lai` thành cửa công khai **không ô riêng**: mỗi cửa khoá dòng, kiểm mốc,
khai lý do rồi gọi cửa nội bộ trong cùng giao dịch. Hành vi và hợp đồng của cửa ngừng bán không đổi. Ma trận thêm hai dòng (`menu/ban_lai`
`chu_quan`, `menu/moc_ngung_ban` `theo_cua_goi`). *Bác:* đặt câu xoá mốc trong thư mục của `ngung_ban` — qua gate nhưng ghi sai chủ ô.


## ADR-127 — Hạn hoàn thành của việc giao là instant, bắt buộc ở cửa tạo

**Status:** chốt 2026-10-24, Codex chọn cách triển khai theo quyền chủ repo trao trong hội thoại T-246. Lời chủ repo: hạn có ngày và giờ, bắt buộc khi giao việc; các điểm chuyển tiếp dưới đây là lựa chọn của phiên.

**Context:** việc giao trước đây không có hạn (ADR-105); không có dữ kiện để tự đặt hạn cho việc cũ.

**Decision:** thêm `assigned_task.due_at` kiểu `timestamptz`, nullable cho lịch sử; không backfill. API trả `due_at` luôn có khoá, null khi việc cũ chưa có hạn. POST bắt buộc RFC3339 có offset; thiếu/null/rỗng/không hợp lệ trả `invalid_request` field `due_at`. Service cũng chặn thiếu hạn trước ghi. PUT nhận trường tuỳ chọn: không gửi giữ nguyên; có gửi phải hợp lệ, không null/rỗng. Không mở thao tác xoá hạn. Trigger vết hiện có ghi cả hạn trước/sau cùng lý do sửa. Màn FE nhập ngày giờ Việt Nam, luôn chuyển +07:00 độc lập múi giờ máy, bắt nhập khi tạo hoặc sửa việc đã có hạn; việc cũ được giữ trống hoặc bổ sung hạn. Không thêm điều kiện phải sau hiện tại/lúc tạo vì lời chưa yêu cầu.

**Alternatives:** NOT NULL và tự gán hạn cho việc cũ tạo dữ kiện giả; chặn mọi INSERT trực tiếp sẽ đòi thay toàn bộ dữ liệu dựng/kịch bản lịch sử, không cần cho cửa giao việc có kiểm API/service; lưu ngày giờ không múi giờ làm hạn lệch theo máy.

**Consequences:** schema cho phép null dù cửa tạo bắt buộc; đây là giới hạn rõ ở I-030. Migration cấp quyền sửa đúng cột mới; rollback từ chối nếu còn bất kỳ hạn nào để không làm mất dữ liệu. Triển khai migration trước backend, backend trước frontend; hợp đồng tăng 0.50.0, sinh lại sqlc và type FE.

## ADR-128 — Khoản con và xoá mềm Khoản chi, giữ lịch sử và phép tính két

**Status:** chốt 2026-10-24, Codex chọn cách triển khai theo quyền chủ repo trao ở T-248. Chủ repo chọn cho phép nguyên liệu trong Khoản chi; xoá mềm có lý do, chặn ngày đã đối soát.

**Decision:** thêm `expense_item` dưới loại; khoản chi tham chiếu khoản con nullable để giữ dữ liệu cũ. FK ghép bảo đảm khoản con thuộc loại. Ba đối tượng có dấu xoá và người xoá, cập nhật qua cửa riêng có revision/lý do; không cấp DELETE. Loại/khoản con đang có khoản chi chưa xoá bị chặn trên mọi ngày; loại không còn khoản chi được xoá mềm cùng các khoản con trong cùng giao dịch. Khoá hàng loại/khoản con khi tạo/ghi/xoá ngăn race. Xoá khoản giữ khoá ngày và kiểm đã ký cho mọi nguồn; không thay luật ghi/sửa tiền riêng hiện hành. Hai phép tính két và API chỉ cộng khoản chưa xoá; backend trả tổng chung, tổng mục và khoản con, ngày chi gần nhất. Nguồn loại không đổi, UNIQUE tên giữ cả lịch sử, không tự tạo danh mục/nguồn cho nguyên liệu. Đổi tên cần lý do và giữ tiền đã ghi.

**Alternatives:** xoá cứng mất lịch sử; ẩn ở FE vẫn cộng vào két; tự backfill khoản con hoặc nguồn nguyên liệu tạo dữ kiện giả; đổi sang UNIQUE chỉ trên bản ghi còn hiệu lực mở thêm hành vi tái dùng tên chưa cần thiết.

**Consequences:** thay giới hạn tiền hàng của I-029 theo lời mới; không tạo luồng chi nguyên liệu thứ hai. Hợp đồng 0.51.0, migration 37 chạy trước backend và FE; rollback không gỡ lịch sử đã phát sinh. Chưa có thao tác khôi phục bản ghi đã xoá trong yêu cầu này.

## ADR-129 — Bảy suất Đầy đủ · Suất giò · Suất trứng là `menu_combo` thật, mỗi suất con chọn nhân riêng

**Status:** chốt 2026-10-25. Chủ repo duyệt thiết kế T-244 trong hội thoại và giao T-250 (phần a) cho Codex làm, Claude duyệt tích hợp. Phần (b) T-251 và phần (c) T-252 mở sau khi (a) xanh.

**Decision:** chuyển bảy dòng *Đầy đủ trứng chín/tái/vàng · Suất giò · Suất trứng chín/tái/vàng* khỏi `menu_item`; dựng lại thành bảy `menu_combo` + `menu_combo_item` ghép từ ba `menu_item` nền *Bánh cuốn · Bánh trứng {loại} · Giò bán rời*. `menu_combo.price_vnd` = ô cột *Chay* §4.3 của suất ấy (26.000 · 21.000 · 20.000). `menu_combo_item_option_surcharge.surcharge_vnd` = `menu_option.surcharge_vnd` **mỗi suất, không nhân `menu_combo_item.quantity`** — hàm tính giá đã nhân với số phần nhận nhân (`be/internal/gia/service.go:324`) đúng §8.9 lượt tám vế 3 (*"mức phụ thu cộng mỗi suất một lần"*). Dòng mức chèn cho **mọi** `menu_option` mà `menu_item` nền mang (U-096 đóng *"cộng 0đ"*), không gõ số, không gõ tên. Khách chọn nhân **riêng từng suất con** (§8.9 lượt bảy vế 2, lượt tám vế 2).

**Alternatives:** (1) giữ bảy `menu_item`, chỉ chia nhóm trình bày trên trang chủ quán — bỏ 2026-10-24 trong hội thoại T-244 vì không mở đường cho *mỗi suất chọn nhân riêng*. (2) gõ sẵn số 26.000/21.000/20.000 vào seed — vi phạm F-001 (không chép giá), bỏ. (3) Lưu phụ thu nhân theo `menu_combo_item.quantity` (ví dụ bánh ×3 cho dòng mức ×3) — tạo lớp nhân thứ hai với mã backend đã nhân theo quantity khi tính, hỏng ca 9 và ca 10, bỏ.

**Consequences:**
- §4.3 · §4.5 · §4.8 ca 1–14 không đổi. Shop-facts §4.9 (cột *Nhóm trên menu*) và §8.9 (lượt bảy · lượt tám) đọc lại thành *áp cho mọi `menu_combo`*, kể cả bảy suất cũ.
- Giá combo và mức phụ thu *khi mọi suất con cùng một nhân* khớp từng ô §4.3 — Codex đã đối chiếu 35/35 tổ hợp bảng chủ repo trong database tạm T-250 (log `/private/tmp/t250-all-prices.log`). Tổ hợp trộn nhân là ô mới của §4.6, không phải luật mới; ca 15 trộn nhân vào §4.8 ở T-251 cùng mở rộng parser `seed.pl --price-cases-tsv` để đọc lựa chọn theo từng suất con.
- Fixtures và kịch bản `db/scenario/*.sql`, `db/reconcile/proof/{baseline,i004_7,i009_4,i018_3}.sql`, `be/internal/don/scenario_test.go`, `be/cmd/server/realtime_test.go`, `be/internal/gia/gia_test.go` đang gọi bảy suất như `menu_item` phải chuyển sang `menu_combo` — việc của T-251 (phần b). TSV phát thêm cột `item|combo` cuối (seed.pl đã in; consumer backend đọc len 6 ở T-251).
- Dữ liệu thử `db/seed/du-lieu-thu.pl` bỏ *Combo ghép món (thử)* vì bảy combo thật đã có — việc của T-251.
- Không đổi migration, `openapi.yaml` hay cửa backend; đường giá combo đã có từ T-193…T-196 và `be/internal/gia/combo_test.go` đã có bộ kiểm hồi quy. Thiết kế không đẻ luật mới nên không cần cập nhật `quality/invariants.md`.

## ADR-130 — Thêm thành phần vào món đã có đi qua cửa `menu/them_mon`, thành phần mới bắt chọn trạm

**Status:** chốt 2026-10-26. Chủ repo yêu cầu trong hội thoại (*"tôi muốn thêm thành phần nhưng nút cập nhật không có"*) và chọn *làm đủ* (T-257, gộp T-256); Claude thiết kế, Codex thi công, Claude duyệt. **Sửa 2026-12-29 bởi ADR-190 điểm 2** (`SMN-01`): thành phần mới có một hay nhiều trạm, `POST /menu-items` cũng bắt chọn trạm và nhận nhóm lựa chọn.

**Decision:** (1) cửa mới `POST /menu-items/{menu_item_id}/components`, lớp `chu_quan`, thân `{quantity, reason, menu_component_id}` **hoặc** `{quantity, reason, component: {name, base_price_vnd, takes_filling, station_code}}` — đúng một trong hai. Câu ghi dùng lại thư mục cửa **`menu/them_mon`** (cùng ô *thêm* của `menu_component` · `menu_item_component`, như `don/tao_luot_goi` vừa tạo đơn vừa thêm lượt gọi), cộng ô mới *thêm* `menu_component_station` cũng thuộc cửa ấy. Lý do khai bằng `khaiLyDo` trước câu chèn, nên trigger `menu_item_component_added_line_trg` ghi vết I-018 trên `menu_item`. (2) Thành phần **mới** bắt buộc một `station_code` trong năm trạm §3, vì thành phần không trạm thì không sinh việc bếp; chủ quán chọn, hệ thống không đoán. (3) `GET /menu-categories` trả thêm `components` (id, tên, số lượng, giá gốc, nhận nhân) cho mỗi món, để trang Sản phẩm liệt kê thành phần mà không tính thử từng món lúc tải.

**Alternatives:** (a) thư mục cửa riêng `menu/them_thanh_phan` — Gate 1f đỏ vì hai cửa chung ô *thêm* `menu_item_component`, bỏ. (b) FE gọi `POST /price-quotes` từng món lúc tải trang để lấy thành phần — trái test hồi quy P4A-04 (*không tính thử khi chưa mở ngăn*), bỏ. (c) Gắn nhóm lựa chọn có sẵn vào món trong cùng đợt — `menu_item_option_group` chưa có vết thêm dòng con nên lần gắn không giữ được I-018; để sau, nhóm *Rau* của canh đi qua seed (T-255).

**Consequences:** hợp đồng tăng phiên bản phụ; ma trận quyền không thêm dòng (cửa cũ); món đã ngừng bán bị từ chối `menu_item_discontinued`; thành phần đã có trong món bị từ chối bằng ràng buộc khoá đôi của bảng (tên từ chối ánh xạ trong hợp đồng). `POST /menu-items` vẫn tạo thành phần **không** trạm — khoảng trống có từ trước, chưa sửa ở đây.

*Đổi theo **ADR-190** điểm 2, từ khi `SMN-01` xong (2026-12-29, Claude):* món mới bắt buộc trạm, một thành phần nhiều trạm, nhóm lựa chọn gắn được và có vết.

## ADR-131 — Đăng nhập bằng số điện thoại hoặc Gmail; khách có tài khoản riêng, tách hẳn khỏi tài khoản người làm

**Status:** **Đã chốt** 2026-10-27 — Claude Code thiết kế (task `T-262`, mức **L3**), chủ repo duyệt nguyên bản trong
hội thoại cùng ngày (nguyên văn *"duyệt"*). Lời quán: `master_plan/shop-facts.md` §8.8 *lượt ba* (chủ repo chuyển lời chủ quán và
chọn vế). Mọi điểm dưới đây là thiết kế của phiên, không phải lời chủ quán; chỗ lời chưa phủ là `U-105`…`U-108`, mỗi
điểm dùng mặc định hẹp ghi ở câu ấy.

**Context:** **ADR-109** điểm 4 cho người làm đăng nhập bằng tên đăng nhập, Gmail chỉ để nhận thư đặt lại. Lời mới:
đăng nhập bằng **số điện thoại hoặc Gmail gõ vào ô, kèm mật khẩu**; đăng ký khai **một trong hai**; **khách** cũng có
tài khoản — tuỳ chọn, không chờ duyệt, được xem lại đơn và được nhớ tên, số điện thoại, địa chỉ giao. Khách là người
ngoài quán: mọi khoá ngoại *ai bấm* trỏ `person`, quyền đọc `person.is_owner` và `counter_duty` (**ADR-085**).

**Decision:**

1. **Một ô định danh, một phép chuẩn hoá dùng chung** (gói Go thuần mới `be/internal/dinhdanh`, không import Gin):
   có `@` ⇒ thư — cắt khoảng trắng hai đầu, viết thường, phải có chữ trước và sau `@`; không có `@` ⇒ số điện thoại —
   bỏ khoảng trắng, `.`, `-`, `(`, `)`; đầu `+84` hoặc `84` (11–12 chữ số) đổi thành `0`; kết quả phải khớp
   `^0[1-9][0-9]{8,9}$`. Sai cả hai ⇒ từ chối `identifier_invalid`. Database cất **dạng đã chuẩn hoá** và kiểm lại bằng
   CHECK cùng mẫu, nên `0912 345 678` và `+84912345678` là một người.
2. **Tài khoản người làm** (`account`, lát `P2A-14`): thêm `phone` (tuỳ chọn, duy nhất); `email` và `username` thành
   tuỳ chọn; CHECK *có ít nhất số điện thoại hoặc thư*. Đăng ký thôi hỏi tên đăng nhập; đăng nhập thôi nhận tên đăng
   nhập — tài khoản cũ đều đã có thư nên không ai bị khoá ngoài. Cột `username` giữ để không mất vết. Mọi điểm khác của
   ADR-109 (duyệt, vai, argon2id, phiên 7 ngày, chặn 15 phút sau 5 lần sai, đăng nhập `tai_quay` là mốc `C36`, đặt lại
   qua thư 30 phút) **giữ nguyên**.
3. **Khách ở bảng riêng, không bao giờ là `person`:** `customer_account` (số điện thoại · thư · tên, cùng luật điểm 1),
   `customer_password` (chỉ thêm, argon2id), `customer_session` (băm SHA-256 của mã 32 byte, 7 ngày, không trực quầy),
   `customer_password_reset` (30 phút, một lần). Khách đăng ký xong **mở phiên luôn**, không trạng thái chờ duyệt. Một số
   điện thoại có thể vừa là tài khoản người làm vừa là tài khoản khách — hai không gian tách nhau, hai màn đăng nhập.
4. **Phiên khách đi cookie riêng** `banhcuon_khach` (`HttpOnly` · `Secure` · `SameSite=Strict`) và **lớp quyền mới
   `khach`** ở `docs/product/3-be/02-vai-va-quyen.md`: cửa lớp `khach` chỉ đọc cookie khách; `Authenticator` của người
   làm không bao giờ đọc nó. Cookie khách gửi tới cửa người làm ⇒ `unauthenticated`, và ngược lại.
5. **Đơn web gắn tài khoản khách:** `sales_order.customer_account_id` tuỳ chọn, chỉ cho kênh `delivery` · `pickup`
   (CHECK), chỉ cửa `POST /online-orders` đặt và chỉ lúc tạo. Phiên khách hỏng hay hết hạn thì đơn **vẫn đi**, như khách
   chưa đăng nhập — đăng nhập là tuỳ chọn. Đơn giữ `customer_name` · `customer_phone` · `delivery_address` của riêng nó;
   sửa thông tin đã nhớ không đổi đơn cũ. Lượt gọi QR **không** gắn (mặc định hẹp của `U-106`).
6. **Thông tin giao đã nhớ:** **một** bộ tên · số điện thoại · địa chỉ trên `customer_account`, khách tự sửa ở trang
   tài khoản; form đặt điền sẵn, sửa ở form chỉ cho đơn ấy (mặc định hẹp của `U-107`). Để trống là xoá bộ đã nhớ.
7. **Lịch sử đơn:** `GET /customer-accounts/current/orders` trả đơn có `customer_account_id` của chính phiên, mới nhất
   trước, chia trang; chỉ đọc. Không ghép đơn ẩn danh cũ theo số điện thoại — người khác có thể đã gõ số ấy.
8. **Quên mật khẩu:** đường thư như ADR-109 điểm 8 (cùng một câu trả lời dù có tài khoản hay không, 3 thư một giờ),
   cho cả người làm lẫn khách, chỉ khi tài khoản có thư. Tài khoản chỉ có số điện thoại: người làm nhờ chủ quán (đường
   mật khẩu tạm sẵn có); khách **chưa có đường** — màn nói thẳng điều đó (`U-105`). Không SMS, không OTP.
9. **Lỗi đăng nhập không lộ ai có tài khoản:** sai định danh hay sai mật khẩu đều là `login_failed`. Đăng ký trùng
   trả `phone_taken` / `email_taken` (409) — chấp nhận lộ *số này đã đăng ký*, vì đăng ký không thể vừa từ chối vừa
   im lặng.
10. **Ba lát nối tiếp:** `T-263` lược đồ (L2) → `T-264` backend + hợp đồng (L2, tăng phiên bản phụ `openapi.yaml`)
    → `T-265` giao diện (L2). Mỗi lát một phiếu Codex; lát sau giao khi lát trước đã vào nhánh.

**Why:** một ô định danh khớp lời *số điện thoại hoặc Gmail* mà không bắt người dùng chọn loại; chuẩn hoá ở cả Go lẫn
CHECK để hai cách gõ một số không thành hai tài khoản. Tách khách khỏi `person` giữ bất biến *mọi `person` là người của
quán* mà ma trận quyền dựa vào — một tài khoản khách không có đường nào thành người đứng quầy, kể cả khi code sai một
chỗ. Mật khẩu thay vì OTP vì chủ quán chọn vậy, và vì SMS tốn tiền mỗi tin, cần nhà cung cấp mới và chết thì không ai
vào được máy.

**Rejected alternatives:** *một bảng `account` có cột loại `khach`* — một nhánh `if` sai là khách mở được cửa người
làm, và mọi CHECK của `account` phải mang thêm vế loại; *OTP qua SMS* — chủ quán không chọn, thêm phụ thuộc ngoài tốn
tiền; *nút Đăng nhập với Google* — chủ quán không chọn, cần tên miền cố định (`U-094` còn mở); *giữ đăng nhập bằng tên
đăng nhập song song* — ba cách gõ cho một ô, không ai yêu cầu; *ghép đơn cũ theo số điện thoại* — lộ đơn của người khác.

**Consequences:** sửa **ADR-109** điểm 4 khi được duyệt; `I-033` mở rộng và thêm một invariant cho tài khoản khách
(Claude viết cùng test hồi quy trước khi giao `T-263`); `docs/product/1-system-design/01-ranh-gioi-he-thong.md` **PT-7**
giờ cũng phục vụ khách; `docs/product/4-fe/01-khung-fe.md` thêm nhánh `/khach/…`. Không đổi giá, két hay luồng trạm.

**Applies to:** `T-263` · `T-264` · `T-265`; `db/migrations/`; `be/internal/taikhoan/`, `be/internal/khach/` (mới),
`be/internal/dinhdanh/` (mới), `be/internal/authz/`, cửa `POST /online-orders`; `docs/product/3-be/openapi.yaml` ·
`02-vai-va-quyen.md`; `fe/src/app/dang-nhap`, `dang-ky`, `quen-mat-khau`, `dat-mon`, `khach/` (mới).

**Sửa đổi 2026-10-28 (T-264; chủ repo chọn *"Giữ vết, người sửa để trống"*).** Điểm 3 dựng bốn bảng khách có
trigger vết như mọi bảng (QD-52), nhưng `record_revision.person_id` bắt buộc người của quán nên mọi lần khách tự sửa
đều vỡ — lỗ hổng của thiết kế T-263, lộ ra khi T-264 chạy test. Chọn: `person_id` được rỗng **chỉ** với bốn bảng
`customer_*` (CHECK `record_revision_person_check`, migration `20261028090000_vet_cua_khach`); ai sửa đọc qua dòng
đích. Bác *bỏ trigger vết khỏi bảng khách*: mất bản trước của địa chỉ giao đã nhớ, và phải mở ngoại lệ cho QD-52.
I-018 ghi sửa đổi cùng ngày.

**Sửa đổi 2026-10-28 (T-267; chủ repo chọn *"đồng ý đổi"*).** Phương án bị loại *nút Đăng nhập với Google* được lấy
lại **cho khách** — thiết kế ở **ADR-132**. Người làm và chủ quán vẫn theo điểm 2, không có nút Google.

**Sửa đổi 2026-12-10 (T-435; chủ repo trả lời `U-107`, `U-108`, `U-126`).** Lời ở `master_plan/shop-facts.md` §8.8
*lượt bảy* **thay mặc định hẹp của điểm 6** (nhớ một bộ → tối đa 5 địa chỉ, khách chọn một cái mặc định) và mở hai việc
điểm này chưa có: khách tự đổi tên · số · Gmail (kiểm trùng, gõ mật khẩu, Gmail mới xác nhận qua thư) và khách tự xoá
tài khoản (giữ dòng, ghi đã xoá, số và Gmail được đăng ký mới — chạm luật *mỗi số, mỗi Gmail đứng một lần* của điểm 3).
Code hiện tại vẫn theo điểm 6 cũ cho tới khi thi công; thiết kế lược đồ và hợp đồng cho ba việc ấy là việc của **T-436**,
chưa chọn ở đây — đã chốt ở **ADR-156** (2026-12-10).

## ADR-132 — Khách đăng ký và đăng nhập bằng nút Google

**Status:** **Đã chốt** 2026-10-29 — Claude Code thiết kế (task `T-267`, mức **L2**), chủ repo duyệt trong hội
thoại (nguyên văn *"duyệt"*). Hướng do chủ repo chọn trong câu
hỏi có sẵn phương án cùng ngày: nút đặt *"chỉ trang khách"*, *"đồng ý đổi"* phương án ADR-131 đã loại. Lời:
`master_plan/shop-facts.md` §8.8 *lượt bốn*. Mọi điểm dưới đây là thiết kế của phiên.

**Context:** ADR-131 loại nút Google vì chủ quán chưa chọn và vì cần tên miền cố định (`U-094`). Chủ repo nay muốn khách
bấm một nút là máy dùng tài khoản Google đang đăng nhập trên trình duyệt để tạo tài khoản và đăng nhập luôn. Tên miền
vẫn chưa có, nhưng Google cho khai `http://localhost:3000` làm origin lúc phát triển; tên miền thật chỉ cần lúc triển
khai và được thêm vào cùng Client ID. `QC-11` ghim đúng hai phụ thuộc Go trực tiếp.

**Decision:**

1. **Chỉ khách.** Nút *Tiếp tục với Google* ở `/khach/dang-ky` và `/khach/dang-nhap`. Màn và cửa của người làm không
   đổi; `account` không có cột Google.
2. **Luồng ID token, không Client Secret.** FE nạp Google Identity Services (`https://accounts.google.com/gsi/client`),
   vẽ nút bằng Client ID; Google trả một ID token (JWT) cho trình duyệt, FE gửi nguyên chuỗi tới
   `POST /customer-sessions/google` `{credential}`. Không dùng luồng mã uỷ quyền nên không cất bí mật nào.
3. **BE tự kiểm token bằng thư viện chuẩn** (gói Go thuần mới `be/internal/google`, không import Gin, không thêm phụ
   thuộc): tiêu đề `alg` = `RS256`, `kid` có trong JWKS `https://www.googleapis.com/oauth2/v3/certs` (giữ trong bộ nhớ
   theo `Cache-Control: max-age`, gặp `kid` lạ thì nạp lại một lần); chữ ký đúng; `iss` ∈ {`accounts.google.com`,
   `https://accounts.google.com`}; `aud` = Client ID; `exp` chưa qua (lệch đồng hồ cho phép 60 giây); `sub` không rỗng;
   `email_verified` = true. Sai bất kỳ điều nào ⇒ `google_token_invalid`. Bộ kiểm là một interface để test thay bằng
   khoá RSA sinh tại chỗ.
4. **Nối bằng `sub`, không bằng thư.** Bảng chỉ thêm `customer_google_identity` (`customer_account_id` duy nhất,
   `google_sub` duy nhất, không UPDATE, không khoá ngoại tới người của quán). `sub` đã nối ⇒ mở phiên cho đúng tài khoản
   ấy. `sub` mới và thư chưa thuộc tài khoản khách nào ⇒ một giao dịch tạo `customer_account` (thư = thư Google đã
   viết thường, tên = `name` của token, trống thì phần trước `@`), dòng nối và phiên. Tài khoản tạo bằng Google **không
   có mật khẩu**; đăng nhập bằng mật khẩu với thư ấy là `login_failed` cho tới khi khách tự đặt mật khẩu qua đường quên
   mật khẩu (ADR-131 điểm 8).
5. **Thư đã thuộc một tài khoản khách chưa nối Google ⇒ từ chối `email_taken`, không tự nối, không ghi gì.** Màn nói
   khách đăng nhập bằng mật khẩu. Tự nối mở đường chiếm trước: người khác đăng ký sẵn bằng thư của nạn nhân và giữ mật
   khẩu, nạn nhân bấm Google rồi dùng tài khoản mà kẻ kia vẫn vào được. Nối Google vào tài khoản mật khẩu có sẵn là
   việc sau, khi có màn *nối từ trang tài khoản* (đã đăng nhập bằng mật khẩu rồi mới nối).
6. **Cấu hình:** BE đọc `BANHCUON_GOOGLE_CLIENT_ID`, FE đọc `NEXT_PUBLIC_GOOGLE_CLIENT_ID` (cùng giá trị). Trống ⇒ FE
   không vẽ nút, cửa trả `google_login_disabled`; mọi đường đăng nhập khác chạy như cũ.
7. **Phụ thuộc ngoài mới PT-8** (`docs/product/1-system-design/01-ranh-gioi-he-thong.md`): Google chết hay chặn ⇒ chỉ
   nút Google hỏng; khách đăng nhập bằng mật khẩu (nếu đã đặt) hoặc đặt món không đăng nhập — đăng nhập là tuỳ chọn.

**Why:** ID token + JWKS là đường Google khuyên cho đăng nhập từ trình duyệt, không cần bí mật phía máy chủ; tự kiểm bằng
`crypto/rsa` giữ `QC-11` nguyên và đủ ngắn để test hết các nhánh từ chối. Nối bằng `sub` vì thư Google có thể đổi còn
`sub` thì không. Từ chối thay vì tự nối vì một tài khoản khách bị chiếm lộ địa chỉ giao và lịch sử đơn.

**Rejected alternatives:** *thư viện `google.golang.org/api/idtoken`* — kéo cả module lớn, phải sửa `QC-11`, đổi lấy
khoảng trăm dòng; *luồng mã uỷ quyền với Client Secret* — thêm bí mật cần cất và một vòng chuyển hướng, không được gì
cho đăng nhập; *tự nối theo thư đã xác minh* — chiếm trước như điểm 5; *nút Google cho người làm* — chủ repo chọn chỉ
trang khách, và tài khoản người làm còn phải chờ duyệt.

**Consequences:** `I-035` thêm một kịch bản ở Verification (bảng nối mới vẫn không trỏ tới người của quán — phép kiểm
ngược `customer\_%` sẵn có phủ nó); test hồi quy `i035_google_identity.sql` viết trước lược đồ. Hợp đồng tăng phiên bản
phụ. Triển khai thật cần chủ repo tạo Client ID ở Google Cloud Console và thêm tên miền khi `U-094` có lời.

## ADR-133 — Xác nhận Gmail khách qua thư; Gmail chưa xác nhận không giữ chỗ

**Status:** **Đã chốt** 2026-10-29 — Claude Code thiết kế (task `T-270`, mức **L2**). Ba vế hành vi do chủ repo chọn
trong câu hỏi có sẵn phương án cùng ngày: *"Dùng được ngay, Gmail treo"*, *"Chỉ khách"*, *"24 giờ"*. Lời:
`master_plan/shop-facts.md` §8.8 *lượt năm*. Phần còn lại là thiết kế của phiên.

**Context:** ADR-131 lưu Gmail khách gõ lúc đăng ký mà không kiểm ai sở hữu nó. Ai cũng đăng ký được bằng Gmail người
khác; chủ thật sau đó đăng ký bị `email_taken`, bấm nút Google cũng bị từ chối (ADR-132 điểm 5), và thư đặt lại mật
khẩu của tài khoản kia gửi vào hộp thư của chủ thật.

**Decision:**

1. **Hai cột:** `customer_account.email` là Gmail **đã xác nhận** (duy nhất, dùng để đăng nhập, nhận thư đặt lại);
   cột mới `pending_email` là Gmail **chờ xác nhận** — **không** duy nhất, không đăng nhập được bằng nó, không nhận thư
   đặt lại. CHECK *có liên lạc* đổi thành *số điện thoại hoặc `email` hoặc `pending_email`*; `pending_email` viết
   thường, có `@`, khác `email` của chính dòng.
2. **Đăng ký bằng form có Gmail:** Gmail vào `pending_email`, tạo mã xác nhận, mở phiên ngay (khách dùng được ngay),
   gửi thư sau khi giao dịch xong; gửi hỏng hay chưa cấu hình SMTP **không** làm hỏng đăng ký (đường suy giảm PT-7).
   Kiểm trùng lúc đăng ký chỉ so với `email` đã xác nhận.
3. **Mã xác nhận:** bảng `customer_email_verification` (Gmail của lần gửi, băm SHA-256 của mã 32 byte, sống tối đa
   **24 giờ**, dùng **một lần**, chỉ thêm, chỉ `used_at` được sửa). Thư mang link
   `<BANHCUON_ORIGIN>/khach/xac-nhan-gmail?ma=<mã>`.
4. **Bấm link:** cửa công khai nhận mã — mã lạ, hết hạn, đã dùng, hay Gmail của mã không còn là `pending_email` của
   tài khoản ⇒ `verification_invalid`; Gmail đã là `email` của tài khoản khác ⇒ `email_taken`. Hợp lệ ⇒ một giao dịch:
   dùng mã, `email` ← `pending_email`, `pending_email` ← rỗng. Không cần đang đăng nhập (mở link trên máy khác vẫn được).
5. **Gửi lại:** khách đang đăng nhập có Gmail chờ ⇒ gửi lại thư mới, tối đa **3 thư một giờ** cho mỗi tài khoản (cùng
   mức thư đặt lại); mã cũ vẫn sống tới hạn.
6. **Gmail từ nút Google** đã được Google xác nhận (`email_verified`) ⇒ vào thẳng `email`, không thư. Vì Gmail chờ
   không giữ chỗ, chủ thật bấm Google khi kẻ khác đang *chờ* Gmail ấy thì tạo được tài khoản; kẻ kia xác nhận sau sẽ bị
   `email_taken`.
7. **Tài khoản cũ** (tạo trước T-270, chỉ có ở máy dev) giữ `email` như đã có — chưa chạy thật nên không có dữ liệu
   thật để chuyển.
8. **Vết:** lần khách tự xác nhận để lại vết người sửa rỗng như bốn bảng khách khác — `record_revision_person_check`
   thêm `customer_email_verification`.

**Why:** để Gmail chờ ở cột riêng, không duy nhất, nên kẻ gõ nhầm hay cố ý không chặn được chủ thật mà vẫn giữ vế
*dùng được ngay*; luật *chỉ Gmail đã xác nhận mới đăng nhập và nhận thư đặt lại* chặn đường chiếm tài khoản qua thư.

**Rejected alternatives:** *chặn đăng nhập tới khi xác nhận* — chủ repo chọn dùng được ngay; *một cột `email` cộng cờ
`email_verified_at`* — Gmail chờ vẫn giữ chỗ duy nhất, chủ thật vẫn bị chặn; *mã gõ tay như thư đặt lại* — link một
lần bấm là đủ và ít sai.

**Consequences:** `I-035` thêm kịch bản ở Verification, test hồi quy `i035_email_verification.sql` viết trước lược đồ;
PT-7 nay phục vụ cả thư xác nhận (đường suy giảm không đổi: mất thư thì Gmail cứ chờ, khách vẫn dùng bằng phiên và số
điện thoại); hợp đồng tăng phiên bản phụ; muốn nhận thư thật ở máy dev phải cấu hình `BANHCUON_SMTP_*`.

## ADR-134 — Lựa chọn *Mộc nhĩ* trong nhóm Nhân cùng giá *Thịt*; chế độ *Hỗn hợp* ở trang gọi combo chia ceil/floor các phần nhận nhân (bánh cuốn + bánh trứng con) giữa Thịt và Mộc nhĩ bằng portions sẵn có

**Status:** **Đã chốt** 2026-10-29 — Claude Code thiết kế (task `T-271`, mức **L2**). Chủ repo chốt
2026-10-29 trong hội thoại: *"bánh nhân mộc nhĩ RIÊNG và bánh nhân thịt RIÊNG trong cùng combo"*,
*"chia đôi số bánh, nếu số bánh lẻ thì thịt nhiều hơn một bánh (3 → 2 thịt + 1 mộc nhĩ, 4 → 2+2)"*,
và *"nhân mộc nhĩ riêng có CÙNG GIÁ VÀ PHỤ THU với nhân thịt"*. Cùng ngày, chủ repo đóng thêm hai
câu bỏ ngỏ ở phiên trước: *"coi bánh trứng như bánh cuốn cũng dc"* ⇒ chế độ *Hỗn hợp* áp cho cả
bánh trứng con (đóng `U-110`); trả lời *"có"* cho câu *Mộc nhĩ* hiện ở trang gọi món lẻ hay không
(đóng `U-109`). Phần còn lại là thiết kế của phiên.

**Context:** Nhóm *Nhân* hôm nay có ba lựa chọn (Chay, Thịt, Thịt + mộc nhĩ) — xem `master_plan/shop-facts.md`
§4.4. *Thịt + mộc nhĩ* là **hai nguyên liệu trộn trong một cái bánh**; không có cách nào gọi được
một suất combo mà **mỗi bánh có một loại nhân riêng**. ADR-129 đã chốt bảy *Đầy đủ* · *Suất giò* ·
*Suất trứng* là `menu_combo` thật, mỗi suất con chọn nhân riêng; ADR-117 điểm 2 lưu đơn combo
thành **dòng combo + dòng con** mỗi tổ hợp lựa chọn khác nhau. Chủ repo giờ muốn khách gọi một
combo chia **bánh cuốn** thành hai nhóm: một phần nhân thịt, một phần nhân mộc nhĩ, phụ thu bằng
đúng *Thịt*.

**Decision:**

1. **Thêm lựa chọn thứ tư *Mộc nhĩ* vào nhóm Nhân** (`master_plan/shop-facts.md` §4.4). Đây là
   **loại nhân riêng**, không phải nhãn hỗn hợp: một bánh có đúng nhân mộc nhĩ. Phụ thu +1.000 đồng
   ở ô *Món lẻ* và +4.000 đồng ở ô *Combo* — **bằng đúng *Thịt***. §4.6 luật 4 giữ hình (loại nhân
   không đổi giá). Nhóm *Lượng nhân* vẫn gắn vì *Mộc nhĩ ≠ Chay* (§4.6 luật 3). Thêm bằng cách sửa
   §4.4 của owner; `db/seed/seed.pl` sinh dòng `menu_option` ở lần chạy kế tiếp — **không migration
   mới**.

2. **Chế độ *Hỗn hợp* ở giao diện khách gọi combo** là **lối tắt UI**, không phải lựa chọn thứ năm
   của nhóm Nhân. Khi khách bấm *Hỗn hợp* ở một combo có tổng **N phần nhận nhân** cộng từ mọi
   suất con mang nhóm *Nhân* (bánh cuốn + bánh trứng; giò không có nhóm Nhân nên không đếm — đóng
   `U-110` 2026-10-29: chủ repo *"coi bánh trứng như bánh cuốn cũng dc"*), giao diện đặt:
   - **ceil(N/2)** phần đầu danh sách suất con mang Nhân = *Thịt*;
   - **floor(N/2)** phần còn lại mang Nhân = *Mộc nhĩ* (bánh trứng con rơi về cuối ⇒ thường nhận
     Mộc nhĩ khi combo có ít nhất một suất bánh cuốn);
   - Suất không có nhóm Nhân (giò) không bị đụng.

   Khách gửi đơn ⇒ các dòng con của combo trong `order_line` tách thành **nhiều dòng con** cùng
   `menu_item_id` nhưng khác `menu_option_id` — cùng chỉ về dòng combo cha (ADR-117 điểm 2). Hàm
   giá đã cộng theo portions (`be/internal/gia/service.go`): không bước mới, không ca `I-013` mới.
   Vì phụ thu Mộc nhĩ bằng Thịt, tổng tiền một combo *Hỗn hợp* **bằng đúng** tổng tiền combo ấy
   khi mọi phần chọn Thịt (bằng chứng ở `db/tests/i034_moc_nhi_hon_hop_combo.sql`, viết trước).
   **Chia theo mỗi combo trước khi nhân với số combo**: tăng dòng combo từ k lên k+1 ⇒ FE sinh
   thêm đúng một bộ (ceil Thịt + floor Mộc nhĩ) nữa, không gom N × k rồi chia lại — khớp cách bếp
   gói từng combo một.

3. **Không khoá *Hỗn hợp* vào loại combo nào.** Combo có tổng phần nhận nhân `N ≥ 2` (cộng mọi
   suất con có nhóm Nhân) ⇒ nút *Hỗn hợp* hiện; `N ≤ 1` ⇒ không hiện (degenerate về một lựa chọn
   duy nhất). Combo không có suất con nhận nhân nào ⇒ không hiện. Giao diện tính N tại chỗ từ
   `GET /menu` (combo thật đã trả về `items` kèm `quantity` theo ADR-129) và chỉ hiện nút khi mọi
   suất con nhận nhân có cả hai lựa chọn *Thịt* và *Mộc nhĩ* trong `option_groups.options`.

4. **Backend không đổi:** không sửa `openapi.yaml`, không migration, không cửa mới. Mọi phép tính
   đã sẵn. Chỉ seed và FE phải đổi.

5. **Mộc nhĩ hiện ở cả trang gọi món lẻ.** Chủ repo chốt 2026-10-29 (đóng `U-109`): nhóm *Nhân* là
   nhóm dùng chung, nên *Mộc nhĩ* xuất hiện ở mọi món nhận nhân (bánh cuốn, suất trứng, bánh trứng
   rời, bánh trong suất giò) tự nhiên qua FE hiện có — không cần lát mới hay bộ lọc theo món.

**Why:** điểm 1 giữ nguyên luật *loại nhân không đổi giá* (§4.6 luật 4) và cho bếp phân biệt được
hai cái bánh trên cùng một suất — một bánh thịt, một bánh mộc nhĩ — vì mỗi bánh là một `order_line`
con có lựa chọn Nhân riêng. Điểm 2 chọn **lối tắt UI** thay vì một lựa chọn thứ năm *Mộc nhĩ và
thịt*: lựa chọn thứ năm chỉ cho bếp một nhãn trộn, không cho biết trong 3 bánh thì ai thịt ai mộc
nhĩ, nên bếp sẽ gói bừa và tiền combo *Hỗn hợp* vẫn đúng chỉ nhờ phụ thu bằng nhau — cấu tạo đúng
tiền nhưng sai hàng (ADR-117 Why). Dùng portions sẵn có ⇒ tiền đúng do cấu tạo (ADR-117 Why) **và**
bếp đọc đúng số bánh từng loại. Điểm 3 ẩn nút ở combo một bánh để khách không gặp lựa chọn vô
nghĩa; điểm 4 giữ phạm vi lát ở FE + seed, không chạm hợp đồng.

**Rejected alternatives:**
- *Thêm lựa chọn thứ năm "Mộc nhĩ và thịt" cùng nhóm Nhân, phụ thu bằng Thịt* — bếp chỉ thấy một
  nhãn trộn, không biết chia bánh cho ai; `menu_combo_item_option_surcharge` lưu một hàng cho nhãn
  này ở mỗi suất con, nhưng dòng con trong `order_line` không nói ra số bánh thịt vs số bánh mộc
  nhĩ. Tiền combo trùng với Thịt nhưng kitchen tickets kém chính xác và không mở đường cho combo
  tỉ lệ khác (ví dụ sau này chủ repo muốn 1 thịt + 2 mộc nhĩ).
- *Mở một nhóm option_group mới "Hỗn hợp" riêng cho combo, chọn tỉ lệ* — thêm nhóm, thêm cột, thêm
  luật áp theo món. Cấu trúc đã cho phép làm việc này qua portions; thêm nhóm chỉ nhân đôi lối gọi
  tên.
- *Chỉ sửa UI, không thêm option Mộc nhĩ, giao diện gửi dòng con với lựa chọn giả* — mọi dòng con
  phải trỏ về một `menu_option` thật (khoá ngoại); nếu Mộc nhĩ không có trong `menu_option` thì
  dòng con bánh mộc nhĩ gửi là bịa.

**Consequences:** `master_plan/shop-facts.md` §4.4 có bốn lựa chọn trong Nhân, §4.6 luật 4 nêu thêm
*Mộc nhĩ*; §4.8 thêm ca 18 (Combo Đầy đủ chín · Mộc nhĩ · Thường = 30.000, bằng ca 9) và một
test SQL riêng chứng minh combo *Hỗn hợp* 2 Thịt + 1 Mộc nhĩ ra đúng giá combo thuần Thịt
(`db/tests/i034_moc_nhi_hon_hop_combo.sql`, viết trước code). `menu_combo_item_option_surcharge`
có một hàng mới cho mỗi (suất con có nhóm Nhân) × *Mộc nhĩ* khi seed chạy lại — giá trị khởi tạo
bằng `menu_option.surcharge_vnd` = +1.000, nhân với số bánh ở hàm giá đã có.

## ADR-135 — Nút Google ở `/dang-nhap` không tạo tài khoản người làm; Gmail chưa có vai làm việc đi về không gian khách; chủ quán cấp quyền sau

**Sửa đổi 2026-12-25 (T-548, Claude Code; lời chủ repo ở `master_plan/shop-facts.md` §8.8 *lượt tám*): bị ADR-183 thay.** Nội dung dưới giữ
làm vết, không thi công theo.

**Status:** **Đã chốt** 2026-11-01 — Claude Code thiết kế (task `T-278`, mức **L2**). Hai vế quyết định do chủ repo
trả lời `U-111` cùng ngày trong hội thoại: lượt một *"cho đang kí bằng gmail không cần duyệt"* (Gmail chưa có tài
khoản người làm thì không chờ ai duyệt), lượt hai *"Dùng ngay như khách; chủ quán cấp quyền làm việc khi cần"* (chọn
giữa *dùng ngay như khách* và *vai trò nhân viên mặc định*); cùng ngày chủ repo mở nút Google ở `/dang-nhap` cho **cả
người làm và chủ quán** (thay vế 1 lượt bốn của `master_plan/shop-facts.md` §8.8 ở chỗ *"chỉ trang khách"*). Nguyên văn
và chỗ ở `master_plan/shop-facts.md` §8.8 *lượt sáu* (ghi cùng thay đổi này, không hoãn thành L0 doc riêng — `CLAUDE.md`
§7.2). Phần còn lại là thiết kế của phiên.

**Context:** ADR-131 vẫn giữ *tài khoản người làm phải được chủ quán duyệt* (ADR-109 điểm 1); ADR-132 loại nút Google
cho người làm vì luật ấy. Chủ repo giờ cho nút Google chạy cho mọi đối tượng ở `/dang-nhap` nhưng vẫn không muốn Google
tự tạo tài khoản người làm — Gmail chưa có vai làm việc thì vào không gian khách như một đăng ký khách bình thường. Chủ
quán cấp quyền sau là một hành động **thủ công** của chủ quán, bằng cách tạo `account` theo luồng cũ (tự đăng ký +
duyệt, hoặc chủ quán tạo tay nếu lát sau mở) rồi gắn `sub` của người ấy vào `account` ở trang nhân viên. ADR-131 điểm
3 câu *"Một số điện thoại có thể vừa là tài khoản người làm vừa là tài khoản khách — hai không gian tách nhau"* vẫn
đúng với Gmail: một người có thể có cả hai, và chúng không bao giờ tự chuyển thành nhau.

**Decision:**

1. **Một cửa `POST /customer-sessions/google`** phục vụ nút Google ở **cả hai** trang `/dang-nhap` và `/khach/dang-nhap`.
   Thân `{credential}` giữ nguyên như ADR-132 điểm 2; bộ kiểm JWKS/RS256 giữ nguyên (`be/internal/google/verifier.go` của
   T-267). Mã lỗi của ADR-132 (`google_login_disabled`, `google_token_invalid`, `email_taken`) giữ nguyên; cộng thêm
   `account_not_active` (xem điểm 4) và `account_counter_only` (xem điểm 6). Vì cửa nằm trong `be/internal/khach/` và
   mở phiên người làm, service phải nhận inject của `taikhoan` service (ô ghi `login_session` tiếp tục ở
   `be/internal/taikhoan/`, không copy ra ô khác — Gate 1f).
2. **Phân nhánh theo `sub` chỉ ở BẢNG NGƯỜI LÀM:** sau khi xác thực token lấy `sub`, cửa đọc
   `account_google_identity.google_sub_code = sub` (tên theo QD-60/61, `COLLATE "C"`). **Có** →
   nhánh người làm (điểm 4). **Không có** → nhánh khách (điểm 5). Hai nhánh không chồng chéo: `sub` nằm
   trong `account_google_identity` không nhìn ra `customer_google_identity`, và ngược lại. Một người có cả
   tài khoản khách và tài khoản người làm cùng một Google thì **cả hai bảng cùng có `sub`** (hai bản ghi riêng, hai
   không gian riêng); cửa ưu tiên nhánh người làm.
3. **Response có thêm `space: "khach" | "nguoi_lam"`** để FE biết điều hướng mà không cần hai cửa. FE `/dang-nhap`
   nhận `space=nguoi_lam` → `sauDangNhap(data)` như form mật khẩu; nhận `space=khach` → một thông báo *"Chưa gắn vai
   làm việc. Bạn đang dùng không gian khách; chủ quán cấp quyền khi cần."* rồi chuyển `/khach/tai-khoan`. FE
   `/khach/dang-nhap` nhận `space=nguoi_lam` → thông báo tương tự rồi chuyển trang người làm; `space=khach` →
   `/khach/tai-khoan` như ADR-132.
4. **Nhánh người làm (sub có trong `account_google_identity`):**
   - **Kiểm `account.status = 'hoat_dong'`** trong cùng giao dịch, trùng với gate `login_session_account_guard`
     (`db/migrations/20261014170000_tai_khoan.up.sql` dòng 83–105). Account `cho_duyet`, `tu_choi` hoặc `khoa` → trả
     `account_not_active`, **không fallback khách** (không mở `customer_session` cho `sub` cũng đã có ở
     `customer_google_identity`): dùng phiên khách để đi vòng qua khoá tài khoản người làm là phá luật khoá.
   - **Mở `login_session` mới** cho `account` (token hash như form mật khẩu), KHÔNG mở `counter_duty` (điểm 6).
     Response body tương đương `POST /sessions` (ADR-109 điểm 2): `account_id`, `role_code`, `is_owner`,
     `must_change_password`, kèm `space="nguoi_lam"`.
   - **`must_change_password`** đọc theo luật `I-033` qua `account_password` của account ấy: có bản mật khẩu tạm còn
     hiệu lực (chủ quán đặt, `is_temporary=true` chưa đổi) → `true`; không có bản mật khẩu nào (Google-only) → `false`
     (không có mật khẩu tạm thì không có mật khẩu nào buộc đổi); bản mật khẩu đã đổi → `false`. **Không hardcode false
     cho phiên Google** — bỏ cờ *buộc đổi* vòng qua Google là lách `I-033`. Hệ quả: tài khoản Google-only mở phiên qua
     Google xong vẫn gọi được `GET /sessions/current` (sessionResult vẫn chạy khi `account_password` rỗng — Lát B phải
     sửa truy vấn hiện tại để không FAIL `no rows` ở `be/internal/taikhoan/service.go:137–146`).
   - **Khoá/thu hồi:** cùng ngắt mọi `login_session` của account như đường mật khẩu (`I-033` vế 4). `customer_session`
     của khách cùng Gmail KHÔNG bị ngắt — hai không gian tách.
5. **Nhánh khách (sub không có trong `account_google_identity`):** như ADR-132 điểm 4 không đổi. `sub` có trong
   `customer_google_identity` → mở `customer_session`; `sub` mới → giao dịch tạo `customer_account` +
   `customer_google_identity` + `customer_session`; Gmail đã có `customer_account` mật khẩu nhưng chưa nối Google thì
   từ chối `email_taken` (ADR-132 điểm 5). Response có `space="khach"`.
6. **`tai_quay` giữ nguyên:** chỉ form mật khẩu có checkbox *Đăng nhập tại quầy* (ADR-109 điểm 7). Nút Google không
   mở `counter_duty`. Tài khoản `account` chỉ có Google (chưa đặt mật khẩu) muốn đứng quầy thì phải đặt mật khẩu
   trước **rồi** đăng nhập lại bằng mật khẩu + `tai_quay`. Hai đường đặt mật khẩu đã có hoặc sẽ có:
   - **Đường quên mật khẩu** (có từ ADR-109): yêu cầu `account.email`. Tài khoản tạo bằng chủ quán có `account.email`
     → chạy được.
   - **Đường tự đặt khi đã có phiên** (lát sau): `POST /accounts/current/password` (NeedPerson). Mở ADR phụ khi làm
     cửa gắn Google (xem điểm 7).
   Trường hợp cấp vai *quầy* cho tài khoản chưa có mật khẩu thì chủ quán **phải báo người ấy đặt mật khẩu trước ca
   đứng quầy**; đây là nghiệp vụ (không phải máy chặn). Nếu người ấy bấm Google rồi tick `tai_quay` ở form mật khẩu
   thiếu mật khẩu, form mật khẩu từ chối như hiện nay (`invalid_credentials`); không có đường mở `counter_duty` ngoài
   form mật khẩu trong lát này. (Mã mới `account_counter_only` dành cho ca Lát B cân nhắc đổi hành vi; cho tới đó
   không dùng.)
7. **Bảng mới `account_google_identity` (`id` UUID, `account_id` FK duy nhất, `google_sub_code` text `COLLATE "C"`
   duy nhất, `created_at`, `created_by_account_id` FK, `created_by_person_id` FK có thể NULL)**: chỉ thêm, không
   UPDATE, không khoá ngoại tới `person` (quyền vẫn đọc qua `account` → `person`). Hai cột *ai gắn* mang vết `I-018`
   cho hành động cấp quyền. Dòng chỉ được tạo bằng **cửa chủ quán** (điểm 8), **không** bằng cửa Google ở điểm 1:
   tránh chiếm tài khoản bằng cách tạo `account.email` khớp Gmail của nạn nhân rồi bấm Google.
8. **Cửa chủ quán gắn Google với một `account` — thiết kế cùng ADR này, thi công ở Lát B:**
   - `POST /accounts/{account_id}/google-link` — `NeedOwner`, body `{credential}` (JWT Google của người ấy, chủ quán
     đưa người ấy bấm nút Google trên máy chủ quán). Service kiểm `credential` qua `google.Verifier` lấy `sub`,
     kiểm `account.status = 'hoat_dong'`, kiểm `sub` chưa nằm trong `account_google_identity` (một `sub` chỉ gắn một
     `account`); chèn `account_google_identity`. Trả `201 Created`. Mã lỗi: `account_not_found`, `account_not_active`,
     `google_token_invalid`, `google_sub_taken`, `account_already_linked`. Cùng `sub` có trong `customer_google_identity`
     KHÔNG chặn gắn (đó là tài khoản khách của người ấy).
   - **Chủ quán gắn chính Google của mình**: cùng cửa, `account_id` là của chủ quán, chủ quán tự bấm Google trên máy
     chủ quán. Vì cửa `NeedOwner` nên chủ quán phải đang có phiên — tức là chủ quán đã đăng nhập bằng mật khẩu một lần
     để gắn Google; sau đó mới dùng Google đăng nhập được.
   - **Trang nhân viên** của chủ quán thêm thao tác *"Gắn Google"* bên cạnh tài khoản `account` đã *hoat_dong*; chi
     tiết UI dời sang task FE Lát C.
   - **Gỡ liên kết** `DELETE /accounts/{account_id}/google-link` — `NeedOwner`, mở ở Lát B nếu dễ ghép; mặc định
     mở sau. Gỡ không khoá account; chỉ xoá dòng `account_google_identity`.
9. **Chia bốn lát:**
   - **Lát D (L1, gộp vào `T-278` — không mở task riêng):** cập nhật bản mẫu HTML
     `docs/product/4-fe/thiet_ke/chu_quan/dang_nhap/dang-nhap.html` theo lời lượt sáu (bỏ chú thích *"chờ chủ quán
     duyệt"* và *"U-111 còn mở"*, thêm thông báo không gian khách, thêm trạng thái minh hoạ `space_khach`); cùng lượt
     commit với owner updates (shop-facts, ADR này, invariants) — ghi vào CÙNG thay đổi theo `CLAUDE.md` §7.2.
   - **Lát A (L2, `T-281` khi mở):** migration `account_google_identity` theo điểm 7 + `db/tests/i037_staff_google_identity.sql`
     viết trước lược đồ, đóng vào `scripts/check-schema-names` & `check-write-paths`. Thêm invariant `I-037` chuyên về bảng
     này (song song `I-035` cho khách Google). **Độc lập, chạy trên HEAD được** — không phụ thuộc T-264/T-267/T-270.
   - **Lát B (L2, `T-282` khi mở):** BE — (i) mở rộng `POST /customer-sessions/google` theo điểm 2–6 (nhánh người
     làm thêm vào trong `be/internal/khach/google.go`, inject `taikhoan` service, sửa `sessionResult` ở
     `be/internal/taikhoan/service.go` chịu được `account_password` rỗng); (ii) thêm cửa `POST /accounts/{id}/google-link`
     theo điểm 8 (file mới `be/internal/taikhoan/google_link.go`, cập nhật `02-vai-va-quyen.md` và `openapi.yaml`
     tăng phiên bản phụ). **Phụ thuộc T-264/T-267 commit** (file `be/internal/khach/google.go` và `be/internal/google/`
     của T-267 phải nằm ở HEAD) **và Lát A commit** (bảng `account_google_identity`).
   - **Lát C (L2, `T-284` khi mở, giữ `T-283` cho chat):** FE — (i) `GoogleNguoiLam` trong
     `fe/src/components/tai-khoan/form-dang-nhap.tsx` gọi cùng endpoint, điều hướng theo `space`; (ii) thao tác
     *"Gắn Google"* ở `fe/src/app/chu-quan/_components/nhan-vien.tsx` cho tài khoản đã *hoat_dong*; (iii) chủ quán
     tự gắn Google cho mình. **Phụ thuộc T-265/T-267 commit** (component `GoogleKhach` làm khuôn) và Lát B commit.

**Why:** cùng một cửa và một luồng Google cho hai không gian giữ *hai không gian tách nhau* của ADR-131 mà không mở
đường tự tạo `account`; `account.email` chủ quán nhập không được tự dùng làm chứng cớ ai sở hữu Gmail (chủ quán có thể
nhập nhầm hoặc chép từ CV), nên cấp quyền phải là một hành động thủ công có kiểm. Gmail chưa có vai làm việc vẫn đi
qua cửa Google (không bắt người ta chuyển sang trang khác) — họ dùng được ngay như khách, và chủ quán cấp quyền sau mà
không phá luật *tài khoản người làm phải được chủ quán duyệt*. Kiểm `account.status='hoat_dong'` ở nhánh người làm và
không fallback khách khi khoá giữ luật khoá/thu hồi của `I-033` một đường duy nhất, không mở lỗ cho Google đi vòng.
Đọc `account_password` theo nguyên trạng cho `must_change_password` giữ ràng buộc *mật khẩu tạm phải đổi lần sau* ở
`I-033` ngay cả khi phiên mở bằng Google.

**Rejected alternatives:** *tự liên kết nếu Gmail Google khớp `account.email`* — rủi ro chiếm trước (chủ quán vô ý
tạo `account.email` khớp Gmail người khác, kẻ ấy bấm Google là vào vai nhân viên); *tạo `account` trạng thái `cho_duyet`
qua Google* — chủ repo đã loại bằng câu *"dùng ngay như khách"*; *hai cửa Google riêng cho hai không gian* — FE phải
đoán hai lần, backend trùng lặp kiểm JWKS, không giảm rủi ro gì so với một cửa phân nhánh theo `sub`; *gắn tạm quyền
mặc định cho tài khoản mới* — chủ repo đã loại bằng lời chọn thứ nhất giữa hai phương án; *hardcode `must_change_password=false`
cho phiên Google* — tắt một ràng buộc hiện có của `I-033` mà không có lời chủ quán cho phép, review độc lập chặn;
*mở `counter_duty` tự động khi bấm Google nếu vai có quầy* — lời đáp không nói mở, và vé 4 lượt hai (2026-10-14) đang
dành chữ *đăng nhập ở quầy là mốc đổi người* cho form mật khẩu + checkbox.

**Consequences:** `I-033` thêm hai ca Verification (phiên Google kiểm `account.status`; `must_change_password` đọc
`account_password` không khác đường mật khẩu); `I-035` thêm vé *hai bảng Google tách nhau* (một `sub` có thể tồn tại
ở cả hai bảng là hai bản ghi độc lập cho hai không gian). `I-037` mới sinh ra ở Lát A chuyên về `account_google_identity`.
Hợp đồng tăng phiên bản phụ ở Lát B khi thêm `space` và cửa `/accounts/{id}/google-link`. `master_plan/shop-facts.md`
§8.8 lượt sáu đã ghi lời chủ repo (cùng thay đổi này, không phải L0 doc riêng). `fe/src/app/dang-nhap/page.tsx` và
`fe/src/components/tai-khoan/form-dang-nhap.tsx` đổi ở Lát C; `fe/src/app/chu-quan/_components/nhan-vien.tsx` thêm
thao tác gắn Google ở Lát C. Cửa `sessionResult` của `be/internal/taikhoan/service.go` phải sửa ở Lát B để chịu được
account không có `account_password` (truy vấn hiện tại dùng JOIN sẽ 0 rows với Google-only; cần LEFT JOIN hoặc câu
tách).

**Applies to:** `T-278` (gộp Lát D) · `T-281` (Lát A, khi mở) · `T-282` (Lát B, khi mở) · `T-284` (Lát C, khi mở —
tránh `T-283` của ADR-136); `db/migrations/`, `db/tests/i037_staff_google_identity.sql`; `be/internal/khach/`,
`be/internal/google/`, `be/internal/taikhoan/`, `be/cmd/server/router.go`; `docs/product/3-be/openapi.yaml` ·
`02-vai-va-quyen.md`; `fe/src/components/tai-khoan/`, `fe/src/components/khach/`, `fe/src/app/chu-quan/_components/`;
`fe/src/lib/auth/`; `docs/product/4-fe/thiet_ke/chu_quan/dang_nhap/dang-nhap.html`.

---

## ADR-136 — Chat là một mặt mới, không phải một đường ghi mới

**Status:** **Đã chốt** 2026-11-01 — Claude Code thiết kế (task `T-283`, tính năng mức **L3**), chủ repo chọn *"Duyệt, có trợ lý AI"* trong câu hỏi có sẵn phương án (CHAT-01).
Mong muốn là của chủ repo (nguyên văn ở `work/backlog.md` entry `T-283`); mọi điểm dưới đây là thiết kế của phiên, chưa
phải lời quán. Không bước thi công nào của lane `CHAT` được bắt đầu trước khi ADR này chuyển sang *Đã chốt*.

**Decision:**
1. **Hai thứ, không phải một.** *Trợ lý* (khách hỏi quán, đặt món; người làm hỏi số liệu, ra lệnh bằng lời) và *hộp tin
   nội bộ* (POS nhắn trạm, trạm báo lại POS) là hai năng lực dùng chung một ô chat.
2. **Trợ lý chỉ gọi cửa đã có.** Công cụ của trợ lý nối vào service của các domain, chạy dưới **chính phiên** người đang
   chat; `authz` kiểm lớp trong giao dịch tại mốc ghi như mọi cửa (ADR-085). Trợ lý không có tài khoản, không có quyền
   riêng, không có câu SQL ghi riêng; Gate 1f và 1g tiếp tục giữ một cửa cho một việc.
3. **Danh sách công cụ do backend chọn theo phiên**, không do model chọn: khách không bao giờ được đưa công cụ của
   người làm. Lời khách chèn vào chat không mở được thứ không có trong danh sách.
4. **Lời model không tự ghi.** Mọi lệnh ghi hiện thành **thẻ xác nhận** có nội dung đọc được; người bấm mới chạy cửa, và
   người bấm là người vào vết (`I-012`). Cửa chạm tiền chưa mở qua chat cho tới khi `U-115` có lời.
5. **Giá, món, tồn, trạng thái đơn chỉ lấy từ công cụ đọc.** Model không được tự nói một con số; giá vẫn qua hàm giá duy
   nhất (ADR-086), đơn vẫn qua duyệt của POS (`shop-facts.md` §6.2).
6. **Tin báo trạm ↔ POS là dữ liệu riêng, không phải tiến độ.** POS vẫn là nơi duy nhất ghi tiến độ (ADR-011); `U-113`
   quyết có lật hay không.
7. **Model là phụ thuộc ngoài có đường suy giảm.** Hỏng, chậm hay hết trần chi phí thì ô chat nói thẳng và chỉ sang màn
   tay; không màn nào phụ thuộc chat. Không giữ giao dịch database trong lúc chờ model. Phụ thuộc mới được ghi vào
   `01-ranh-gioi-he-thong.md` ở bước của nó.
8. **Thứ tự rủi ro tăng dần:** chỉ đọc trước, rồi tới ghi có xác nhận; khách trước khi đặt món phải qua được bộ kiểm
   chữ (eval) gồm cả lời chèn lệnh.

**Why:** chép luật vào một đường riêng cho chat là đúng họ lỗi `F-001`, lại ở chỗ đắt nhất (đơn, tiền, quyền). Ba đôi tay
ở bếp đang bận là lý do chủ quán bỏ nút báo xong ngày 2026-08-31, nên chat không được âm thầm đưa nút ấy trở lại. Đo
2026-11-01: backend đã có đủ khung cho điểm 2 (`authz.Door`, SSE `platform/realtime`, `GET /service-board`,
`GET /production-board`, `/assigned-tasks`, tài khoản khách); chưa có gì về model, ô chat, tin báo hay báo nghỉ.

**Rejected alternatives:** *cho model một tài khoản dịch vụ quyền rộng* — mất luật quyền gắn chỗ đứng và mất người chịu
trách nhiệm trong vết; *trợ lý tự ghi không cần xác nhận* — một câu hiểu sai thành một đơn hoặc một việc giao sai, không ai
biết; *chat người với người thuần tuý, không model* — rẻ hơn nhưng không làm được phần hỏi đáp và ra lệnh bằng lời mà lời
yêu cầu nói tới, vẫn là phương án lùi nếu `U-112` trả lời không dùng model.

**Consequences:** thêm một phụ thuộc ngoài có chi phí theo lượt dùng; thêm bộ kiểm chữ phải chạy khi đổi prompt hoặc model.
`02-vai-va-quyen.md` thêm dòng cho từng cửa mới, không thêm lớp quyền nào cho trợ lý. Kế hoạch ở
`master_plan/CHAT_master_plan_banh_cuon_ba_thanh.md`, mô tả từng bước ở `work/backlog_CHAT.md`.

**Applies to:** `T-283` · lane `CHAT` · `U-112`…`U-117`.

**Sửa đổi 2026-11-01 (CHAT-01; chủ repo chọn từng vế trong câu hỏi có sẵn phương án).** `U-115`: việc chạm tiền không qua chat ⇒ `CHAT-27` · `CHAT-28` · `CHAT-29` loại khỏi lộ trình. `U-114`: giữ luật quầy. `U-117`: khách chỉ giao · đến lấy, không bắt đăng nhập, không nhắn POS. `U-113`: chỉ tin báo, điểm 6 giữ nguyên. `U-112`: trần 10 USD/tháng, không gửi dữ liệu cá nhân ra ngoài; **chưa chọn model** nên mọi bước gọi model (`CHAT-03`, `05`…`11`, `15`…`26`) còn đóng. *Suy ra của phiên, chưa ai xác nhận:* `CHAT-26` (đổi giá qua chat) không nằm trong danh sách câu hỏi `U-115`, phải hỏi lại trước khi mở.

**Sửa đổi 2026-11-04 (T-286; chủ repo).** Chủ repo nói *"tiếp tục xây để thành app đã"*, mua khoá API sau, rồi chọn *"Mở, dùng model giả"* trong câu hỏi có sẵn phương án. Từ ngày này các bước gọi model (`CHAT-03`, `05`…`11`, `15`…`25`) **được thi công với nhà cung cấp giả lập chạy cục bộ**; điểm 7 giữ nguyên. **Không gọi hãng thật nào, không gửi dữ liệu nào ra ngoài** cho tới khi `U-112` chọn hãng và model; hãng thật chỉ được cắm vào qua cấu hình sau lời ấy. `CHAT-26` vẫn phải hỏi lại trước khi mở. *Suy ra của phiên, chưa ai xác nhận:* (1) lời này không thay cổng thiết kế — nhánh model vẫn cần lượt thiết kế thứ hai của `CHAT-02` được duyệt trước `CHAT-03`; (2) phép kiểm chất lượng của `CHAT-06` chạy trên bộ giả chỉ chứng minh luồng, không chứng minh model; phải chạy lại khi có model thật, và khách thật chưa dùng `CHAT-07` trước lần chạy ấy.

## ADR-137 — Nhánh chat không model: vỏ ô chat, việc của tôi, hộp tin trạm ↔ quầy

**Status:** **Đã chốt** 2026-11-01 — Claude Code thiết kế (CHAT-02 lượt một, mức **L3**), chủ repo chọn *"Duyệt, giao Codex làm"* trong câu hỏi có sẵn phương án. Thiết bị: điện thoại riêng (`U-113`). Chỉ phủ các
bước không gọi model: `CHAT-04`, `CHAT-34`, `CHAT-12`, `CHAT-13`, `CHAT-14`. Thẻ xác nhận lệnh ghi và lớp model thiết kế ở lượt
sau, khi `U-112` có lời. Báo nghỉ chờ `U-116`.

**Context:** lời `shop-facts.md` §8.11. Tài khoản mang `role_code`, nhưng vai không chứng minh người đang đứng trạm, và ngoài
quầy không có mốc trực (§8.8). `listAssignedTasks` lớp `quay_hoac_chu_quan` trả cả quán nên người được giao không đọc được việc của mình.

**Decision:**

1. **Vỏ ô chat** là một component FE dùng chung, gắn ở layout `/quay`, `/tram`, `/chu-quan`; trang khách chưa gắn. Sau cờ
   `NEXT_PUBLIC_CHAT_ENABLED`, tắt mặc định. Mở · đóng · Esc trả focus về nút mở; đóng mở không đụng `TinHieuProvider`. Nháp chỉ ở
   state của component, không vào bộ nhớ trình duyệt; đổi người xoá sạch (ADR-102).
2. **Việc của tôi:** `GET /assigned-tasks/mine`, lớp `nguoi_quan`, người lấy từ phiên, không có tham số người. Trả việc chưa ẩn
   của chính người ấy: nội dung, hạn, đã xong chưa, và hướng dẫn **dạng chữ** chưa ẩn. Hình và video chưa mở vì đường tệp đang
   có lớp riêng. Không có đường ghi mới; `I-030` giữ nguyên.
3. **Bảng chỉ thêm `station_message`:** `sender_person_id` (mặc định `actor_person_id()`), `recipient_person_id` (rỗng = gửi về
   quầy), `work_code` ∈ `canh` · `don_ban` · `trang_banh` · `gap_banh` · `khac`, `body` 1–500 ký tự, `dining_table_id` tuỳ chọn,
   `reply_to_message_id` tuỳ chọn, `submission_code` duy nhất, `created_at`. Người gửi khác người nhận. Không `UPDATE`, không xoá,
   không trạng thái đã đọc. Không khoá ngoại tới việc trạm, phiên hay việc giao, nên ghi tin không có đường nào đổi tiến độ.
4. **POS chọn người nhận từng lần** từ `listPeople`; máy không định tuyến theo vai và không có lịch trực (đúng *"máy không gom,
   người gom"* §5.4, §3). Vai chỉ dùng để gợi ý. Người canh + dọn nhận mỗi tin một lần, nhãn `work_code` phân biệt hai việc. Người
   đi giao hay POS gánh trạm thì POS tự quyết không gửi hoặc gửi người khác. Người nhận phải có tài khoản `hoat_dong`, không thì từ
   chối `message_recipient_invalid`.
5. **Bốn cửa.** `hoptin/quay_gui` (`POST /station-messages`, lớp `quay`) gửi tới một người. `hoptin/gui_ve_quay`
   (`POST /station-messages/to-counter`, lớp `nguoi_quan`) gửi về quầy. `GET /station-messages/mine` (`nguoi_quan`) trả tin gửi tới
   và do chính người ấy gửi. `GET /station-messages/counter` (`quay_hoac_chu_quan`) trả tin về quầy và tin quầy đã gửi. Cả hai đường đọc
   chia trang `before_id`/`limit`, trả `read_at` và `poll_interval_seconds`. Khách và cookie khách bị từ chối ở cả bốn.
6. **Gửi lại an toàn:** cùng người gửi và cùng `submission_code` trả đúng tin cũ, không thêm dòng; mã trùng của người khác bị từ chối.
7. **Tín hiệu:** cửa ghi phát `changed` sau COMMIT qua đường hiện có (ADR-097), không mang nội dung; hộp cá nhân kéo 20 giây, không
   thêm luồng SSE, không đưa tin lên `GET /production-board/events`.
8. **Thẻ tin ở FE:** trước khi gửi hiện nội dung · loại việc · người nhận; bấm xác nhận mới gọi cửa. Không có nút báo xong ghi tiến độ;
   màn tay `cleanTable` giữ nguyên. Model không có công cụ gửi tin.
9. **Bất biến mới `I-038`:** tin báo không đổi tiến độ, bàn hay việc giao; test hồi quy Claude viết trước.

**Why:** tách bảng và không có khoá ngoại tới tiến độ làm luật ADR-011 đúng bằng cấu trúc, không phải bằng kỷ luật code. Để POS chọn
người tránh phải dựng lịch trực bốn trạm mà chủ quán chưa bao giờ nói tới.

**Rejected alternatives:** *gửi theo vai* — vai không chứng minh ai đang đứng trạm, và tin riêng lọt tới người nghỉ; *dùng
`assigned_task` làm tin* — lẫn việc giao có đánh dấu `I-030` với tin báo; *luồng SSE theo người* — thêm một đường đẩy trái RB-1, kéo 20
giây đủ cho tin không gấp hơn việc POS nhìn màn; *trạng thái đã đọc* — chưa ai yêu cầu, thêm cột cập nhật được.

**Consequences:** `02-vai-va-quyen.md` thêm hai dòng cửa ghi; hợp đồng tăng phiên bản phụ; tin riêng đi vào phạm vi sao lưu khi pha vận
hành mở (`T-109`).

**Applies to:** lane `CHAT` · `CHAT-04` · `CHAT-12` · `CHAT-13` · `CHAT-14` · `CHAT-34`.

**Sửa đổi 2026-11-05 (CHAT-07; chủ repo yêu cầu *"làm ô chat ở tất cả các page client side và admin side để tôi kiểm tra"*).** Điểm 1
*"trang khách chưa gắn"* hết hiệu lực ở `CHAT-07`: trang khách có vỏ riêng `OChatKhach` gắn ở layout gốc, ẩn trên `/quay` · `/tram` ·
`/chu-quan` (ba khung ấy giữ `OChat`), chứa phần hỏi đáp `HoiQuan` gọi `askChat`; `OChat` thêm thẻ *Hỏi quán* dùng cùng `HoiQuan`. Cùng
cờ `NEXT_PUBLIC_CHAT_ENABLED`, vẫn tắt mặc định — ADR-136 *Sửa đổi 2026-11-04* giữ nguyên: khách thật chưa dùng trước khi `CHAT-06` chạy
lại trên model thật. *Suy ra của phiên:* người làm hỏi qua thẻ ấy chỉ có công cụ đọc công khai cho tới `CHAT-08` (ADR-139 điểm 9).
Cùng ngày (`T-299`, chủ repo không thấy nút sau `make dev`): **máy dev** bật chat mặc định — `Makefile` đặt `NEXT_PUBLIC_CHAT_ENABLED ?= true`,
`CHAT_MODEL_PROVIDER ?= gia`; cờ trong code không đổi, nên mọi lần chạy không qua `Makefile` vẫn tắt chat khi không đặt biến.

## ADR-138 — Báo nghỉ: một bảng riêng, chặn tick ở database, không đường nào tới tiền

**Status:** **Đã chốt** 2026-11-04 — Claude Code thiết kế (CHAT-30 lượt thiết kế, mức **L3**), chủ repo chọn *"Duyệt, giao Codex làm"* trong câu hỏi có sẵn phương án. Phủ `CHAT-30`
(lược đồ), `CHAT-31` (cửa), `CHAT-32` (mẫu FE); không gọi model.

**Context:** lời `master_plan/shop-facts.md` §8.11 điểm 7 (2026-11-03 và *Lời thêm* 2026-11-04). Nhân viên báo cho chủ quán, đủ 3 ngày
lịch là báo trước, muộn hơn là nghỉ đột xuất; không có từ chối; không trả lương ngày nghỉ; báo xong là máy chặn tick ô *có đi làm*;
nhân viên huỷ được tới hết ngày trước ngày nghỉ, chủ quán lúc nào cũng được; không ghi hộ. Ô có đi làm là `attendance_day` (ADR-072,
`I-027`); hiện chưa có cửa backend nào tick ô, nên chặn chỉ chắc khi đặt ở database. Lương chưa có công thức (§8.7) và không có bảng tiền
nào đọc ô chấm công.

**Decision:**

1. **Bảng `leave_notice`**, một dòng là một người nghỉ một ngày: `person_id` (mặc định `actor_person_id()` — người báo **là** người nghỉ,
   một cột nên không có đường ghi hộ), `leave_date`, `submission_code` duy nhất theo người, `created_at`; dấu *đã biết*
   `acknowledged_at` · `acknowledged_by_person_id`; dấu huỷ `cancelled_at` · `cancelled_by_person_id`. Mỗi cặp dấu có cả hai hoặc
   không có gì. Không cột lý do, không cột trạng thái, không cột tiền. Nghỉ nhiều ngày là nhiều dòng.
2. **Loại báo trước / đột xuất không cất**: suy khi đọc từ `leave_date − ngày lịch Asia/Ho_Chi_Minh của created_at ≥ 3`. Một sự kiện,
   một nơi; không có cột nào lệch với hai mốc.
3. **Luật ở tầng 1 (trigger, tên từ chối có trong hợp đồng):** một dòng còn hiệu lực cho một người một ngày; `leave_date` không trước
   ngày lịch hôm nay (giờ Việt Nam) lúc ghi — *phiên chọn*, lời không nói báo nghỉ cho ngày đã qua; chỉ chủ quán ghi *đã biết*; người
   huỷ là chủ quán, hoặc chính người nghỉ khi ngày lịch lúc huỷ còn trước `leave_date`; dấu *đã biết* và dấu huỷ ghi một lần, không xoá
   trắng — báo lại là một dòng mới. Vai ghi chỉ được chèn và cập nhật hai cặp dấu; không quyền xoá; vết qua cơ chế sẵn có (QD-50, QD-52).
4. **Chặn tick hai chiều, cùng khoá:** chèn hay làm sống lại một ô `attendance_day` của người đang có báo nghỉ còn hiệu lực ngày ấy bị
   từ chối; chèn báo nghỉ cho ngày người ấy đang có ô còn hiệu lực cũng bị từ chối (*phiên chọn*: một ngày không vừa đi làm vừa nghỉ;
   muốn nghỉ thì chủ quán huỷ ô trước, đúng luật huỷ ô của `U-071`). Hai trigger lấy cùng một khoá giao dịch theo (người, ngày) nên hai
   phiên chạy song song không lọt qua nhau. Huỷ báo nghỉ thì ô ngày ấy tick lại được.
5. **Không đường nào tới tiền:** không khoá ngoại, hàm hay view từ `leave_notice` sang lương, khoản của người hay két. *Không trả lương*
   đến tự nhiên từ việc ngày ấy không có ô; báo nghỉ không tự sinh khoản trừ, không phạt.
6. **Cửa (CHAT-31):** báo nghỉ cho chính mình (lớp `nguoi_quan`, có dấu gửi lại như ADR-137 điểm 6); huỷ (lớp `nguoi_quan`, luật ở
   điểm 3); *đã biết* (lớp `chu_quan`). Đọc: báo nghỉ của tôi (`nguoi_quan`), mọi báo nghỉ theo khoảng ngày (`chu_quan`). Mỗi dòng
   trả loại báo trước / đột xuất do backend suy. Người luôn lấy từ phiên; khách và cookie khách bị từ chối. Tên đường và mã lỗi Claude chốt
   ở phiếu CHAT-31.
7. **Mẫu (CHAT-32):** trong `OChat`, không model: chọn ngày, thẻ kiểm nói trước là báo trước hay đột xuất (gợi ý của FE, backend quyết),
   bấm xác nhận mới gửi; danh sách báo nghỉ của tôi với nút huỷ khi còn được huỷ. Ở `/chu-quan`: danh sách báo nghỉ, nút *Đã biết* và *Huỷ*.
8. **Bất biến mới `I-039`:** một người một ngày không vừa có ô có đi làm còn hiệu lực vừa có báo nghỉ còn hiệu lực; báo nghỉ không đổi
   ô chấm công nào và không chạm tiền. Test hồi quy Claude viết trước lược đồ; câu đối chiếu như `db/reconcile/i027.sql`.

**Why:** đặt chặn ở database vì chưa có cửa tick nào để đặt nó, và một cửa sau này quên kiểm cũng không lọt. Suy loại nghỉ khi đọc thay
vì cất để không có hai bản của một sự thật. Một cột người làm *không ghi hộ* đúng bằng cấu trúc.

**Rejected alternatives:** *cất cột loại nghỉ* — lệch được với mốc ghi; *chỉ chặn ở cửa* — chưa có cửa tick, sửa tay hay cửa mới lọt;
*cột người nghỉ tách người báo* — mở đường ghi hộ mà lời không cho; *trạng thái chờ duyệt / bị từ chối* — lời nói không có từ chối;
*cho báo nghỉ đè lên ô đã tick* — một ngày mang hai sự thật trái nhau.

**Consequences:** `attendance_day` thêm một trigger (đổi hành vi của lát `P2A-03`, test `I-027` chạy lại); migration mới có đường lùi
chặn mất dữ liệu; hợp đồng tăng phiên bản phụ ở CHAT-31; `02-vai-va-quyen.md` thêm ba dòng cửa ghi.

**Applies to:** lane `CHAT` · `CHAT-30` · `CHAT-31` · `CHAT-32`.

## ADR-139 — Nhánh chat có model, phần chỉ đọc: lớp gọi model, sổ ngân sách, dữ liệu gửi ra ngoài

**Status:** **Đã chốt** 2026-11-04 — Claude Code thiết kế (CHAT-02 lượt hai, mức **L3**), chủ repo chọn *"Duyệt, giao Codex làm"* trong câu hỏi có sẵn phương án. Phủ lát lược đồ mới `CHAT-35`
(sổ gọi model), `CHAT-03` (lớp model) và các lát chỉ đọc `CHAT-05`…`CHAT-09`. Thẻ xác nhận lệnh ghi (`CHAT-10`, `CHAT-11`, nhóm
`CHAT-15`…`CHAT-25`) thiết kế ở lượt ba, không ở đây.

**Context:** ADR-136 điểm 2 · 3 · 5 · 7 và *Sửa đổi 2026-11-04* (xây với nhà cung cấp giả, chưa gọi hãng thật); `master_plan/shop-facts.md`
§8.11 điểm 5 (trần **10 USD/tháng**, không gửi tên, số điện thoại, địa chỉ khách hay tên nhân viên ra ngoài); kế hoạch CHAT §6–§7. Đo
2026-11-04: backend chưa có dòng nào về model; bộ thử ngoài repo của `T-286` chạy giao thức gọi công cụ bằng JSON trên 18 ca.

**Decision:**

1. **Một gói `troly`, một giao diện nhà cung cấp:** nhận lời hệ thống, lịch sử đã lọc, danh sách công cụ, trần đầu ra; trả chữ hoặc lời
   gọi công cụ, kèm số token vào và ra. Trong repo chỉ có hai cài đặt: `tat` (mặc định, không gọi gì, lượt trả suy giảm) và `gia` (giả lập
   cục bộ, kịch bản do test đặt, có bảng giá giả để sổ ngân sách chạy thật). Chọn bằng biến `CHAT_MODEL_PROVIDER`; giá trị khác hai giá trị
   ấy thì server từ chối khởi động. Hãng thật chỉ thêm sau `U-112` và `U-118`.
2. **Một lượt hỏi là một yêu cầu HTTP; server không giữ hội thoại.** Trình duyệt gửi câu mới kèm tối đa 6 lượt trước, chỉ chữ của người dùng
   và chữ trợ lý; server không nhận kết quả công cụ hay lời hệ thống từ trình duyệt. Không bảng hội thoại, không log nội dung, nên không có hạn
   lưu dữ liệu riêng phải giữ; đổi người là mất như ADR-137 điểm 1. *Phiên chọn.*
3. **Vòng công cụ có trần:** tối đa 4 lần gọi model mỗi lượt, 800 token đầu ra mỗi lần, câu người dùng 1–500 ký tự, hạn 20 giây mỗi lần gọi
   và 45 giây mỗi lượt. Lỗi hãng, quá hạn hay sai khuôn thì dừng lượt, **không thử lại**. Đóng chat là huỷ yêu cầu HTTP, huỷ lần gọi đang chờ.
   Các con số là *phiên chọn*; đổi bằng sửa ADR này.
4. **Không giao dịch database nào mở trong lúc chờ model.** Mỗi công cụ đọc trong giao dịch chỉ đọc của riêng nó, đóng trước khi kết quả tới
   model; giữ chỗ và chốt ngân sách là hai giao dịch ngắn riêng. Phép chứng minh: test với nhà giả dừng giữa lần gọi, đọc `pg_stat_activity`
   không thấy kết nối nào của app ở trạng thái `idle in transaction`.
5. **Sổ gọi model — lát `CHAT-35`, trước `CHAT-03`:** bảng chỉ thêm, một dòng mỗi lần gọi, ghi **trước** khi gọi: tháng và ngày tính theo
   giờ Việt Nam, nhà cung cấp, model, tiền giữ chỗ (đầu vào ước tính + 800 token đầu ra, theo bảng giá cấu hình). Sau lần gọi ghi **một lần**
   phần chốt: token vào, token ra, chi phí thật, mốc chốt. Chi phí cất số nguyên **phần triệu USD**, vai cột mới hậu tố `_microusd` ở
   `QD-03`, vì trần được nói bằng USD và quy ra đồng cần một tỷ giá chưa ai cho. Không cột nội dung, không người, không phiên.
6. **Kiểm ngân sách trước mỗi lần gọi**, trong giao dịch ngắn có khoá theo tháng: tổng của tháng (chi phí chốt, hoặc tiền giữ chỗ khi dòng
   chưa chốt) cộng giữ chỗ mới không vượt trần tháng; tổng của ngày không vượt **trần ngày = một phần mười trần tháng** (*phiên chọn*: một
   người phá chỉ đốt được một ngày, không cần định danh ai). Không qua thì không gọi, lượt trả suy giảm. Dòng chưa chốt (server chết giữa
   chừng, lỗi không có số dùng) tính bằng tiền giữ chỗ mãi mãi, nên khởi động lại không mở lại ngân sách. Không có bảng giá cho model đang
   cấu hình thì không gọi. Trần tháng 10 USD là lời §8.11; cấu hình chỉ được hạ, không được nâng.
7. **Dữ liệu gửi ra (G6), hai lớp.** (a) Công cụ trả **danh sách trường được phép**: không trường nào là tên, số điện thoại, địa chỉ khách hay
   tên nhân viên; người làm được nói bằng vai hay trạm, đơn bằng số đơn. (b) Câu người dùng gõ qua bộ lọc trước khi tới nhà cung cấp: số điện
   thoại Việt Nam và địa chỉ thư thay bằng `[đã ẩn]`. Bộ lọc không nhận ra tên người hay địa chỉ gõ tự do; chỗ hở ấy là `U-118`, chặn việc
   cắm hãng thật, không chặn thi công với nhà giả. Nhà giả giữ lại đúng gói nó nhận để test G6 đọc.
8. **Nguồn đọc không có cache.** Mỗi lượt đọc lại; mỗi kết quả công cụ mang `read_at`; câu trả lời có số thì kèm danh sách nguồn và mốc đọc
   để FE hiện. Ngưỡng *quá cũ* của `CHAT-05` và `CHAT-08` là **chính lượt ấy**: kết quả công cụ không dùng sang lượt sau và không cất ở đâu
   (RB-3). Nguồn lỗi thì công cụ trả lỗi và trợ lý nói chưa biết.
9. **Danh sách công cụ theo phiên.** Không phiên hoặc phiên khách: chỉ công cụ đọc công khai (`CHAT-05`: món đang bán và giá qua
   `docs/product/3-be/03-ham-gia.md`). Phiên người làm: thêm công cụ đọc gọi đúng service của cửa `GET` mà lớp của người ấy qua được
   (`CHAT-08`, danh sách chốt ở phiếu). Công cụ chạy dưới chính phiên, `authz` kiểm như màn tay, không câu SQL riêng. **Lượt này không có công
   cụ ghi nào.**
10. **Một đường hỏi** (`CHAT-05`): lớp `cong_khai`, tự chọn danh sách công cụ theo phiên nếu có. Không ghi dữ liệu nghiệp vụ; sổ gọi model
    ghi qua hai cửa ghi nội bộ. Trả câu trả lời và nguồn, hoặc trạng thái suy giảm có mã lý do (tắt, hết ngân sách, quá hạn, lỗi hãng) và đường
    về màn tay. Tên đường, tên cửa và mã lỗi Claude chốt ở phiếu, ghi vào `openapi.yaml`.
11. **Bất biến mới `I-040`:** chi phí gọi model của một tháng (dòng chưa chốt tính bằng tiền giữ chỗ) không vượt trần; không lần gọi nào tới
    nhà cung cấp mà không có dòng giữ chỗ ghi trước. Test hồi quy Claude viết trước lược đồ `CHAT-35`.
12. **Phụ thuộc ngoài** ghi vào `docs/product/1-system-design/01-ranh-gioi-he-thong.md` ở `CHAT-03`: model có đường suy giảm *tắt thì về màn tay*.

**Why:** đếm ngân sách trong database và giữ chỗ trước khi gọi là cách duy nhất để khởi động lại hay hai lượt song song không vượt trần.
Không giữ hội thoại ở server thì không phải trả lời câu hạn lưu và xoá dữ liệu riêng mà chưa ai yêu cầu. Lọc ở hai lớp vì công cụ thì ta kiểm
được trường, còn chữ người gõ thì không.

**Rejected alternatives:** *đếm trong bộ nhớ* — khởi động lại mở lại trần; *lưu hội thoại ở server* — thêm dữ liệu riêng phải giữ hạn và xoá;
*trần theo người* — phải cất định danh người gọi, khách không đăng nhập; *quy chi phí ra đồng* — cần tỷ giá; *thử lại tự động* — một lỗi tính
phí hai lần; *gửi nguyên câu người gõ* — trái §8.11 điểm 5 khi khách gõ số điện thoại.

**Consequences:** thêm một bảng và một vai cột ở `QD-03`; hợp đồng thêm một đường ở `CHAT-05`; eval `CHAT-06` trên nhà giả chỉ chứng minh luồng,
phải chạy lại khi có model thật (ADR-136 *Sửa đổi 2026-11-04*).

**Applies to:** lane `CHAT` · `CHAT-35` · `CHAT-03` · `CHAT-05`…`CHAT-09` · `U-112` · `U-118`.

**Sửa đổi 2026-11-06 (CHAT-08, Claude Code, trong khung điểm 7 · 9 — không đổi quyết định):** danh sách công cụ đọc nội bộ mà điểm 9 để
*chốt ở phiếu*. Phiên người làm nhận công khai cộng `doc_bang_tram` (`getProductionBoard`, công khai, lọc `station_code`, trả đúng thân cửa);
qua lớp `quay_hoac_chu_quan` thêm `doc_bang_phuc_vu` (`getServiceBoard`); qua lớp `chu_quan` thêm `doc_tong_quan` (`getOwnerOverview`). Lớp
đọc bằng `authz` như màn tay lúc dựng danh sách, và **kiểm lại** ở giao dịch của chính công cụ khi model gọi. Hai công cụ có người được
chiếu qua danh sách trường được phép (điểm 7(a)): bảng phục vụ bỏ `serve_history` (mang tên người đem ra) và số tiền; tổng quan bỏ
`person_id` · `person_name`. Cookie khách không mở công cụ nội bộ. **Chưa đưa** — lý do của phiên, mở lại ở bước sau nếu cần:
`getSaleDaySummary` (danh sách nhân viên, doanh thu ngày), `listAssignedTasks` · `listMyAssignedTasks` (chữ tự do do người gõ, có thể mang
tên — chỗ hở `U-118`), `counterStationJobs` (trùng số của bảng trạm), `getSupplyStock` (tổng quan đã có phần thiếu nguyên liệu),
`getDiningTables` (bảng phục vụ đã có bàn trống). Bất biến `I-043`.

## ADR-140 — Nhánh chat có model, phần ghi: thẻ chỉ là đề xuất, người bấm gọi đúng cửa màn tay

**Status:** **Đã chốt** 2026-11-08 — Claude Code thiết kế (CHAT-02 lượt ba, mức **L3**), chủ repo chọn *"Duyệt, giao Codex làm"* trong câu hỏi có sẵn
phương án. Phủ `CHAT-10`, `CHAT-11` và khung chung cho nhóm `CHAT-15`…`CHAT-25`; **không mở nhóm ghi nào**. Mọi điểm dưới đây là thiết kế của phiên, không phải
lời quán; các số có nhãn *phiên chọn* đổi bằng sửa ADR này.

**Context:** ADR-136 điểm 2–4 (trợ lý chỉ gọi cửa đã có; lời model không tự ghi; người bấm là người vào vết); ADR-139 điểm 2 (server không
giữ hội thoại), điểm 7 (dữ liệu gửi ra), điểm 9 (lượt đọc không có công cụ ghi); sổ CHAT *Acceptance chung* G2 · G3; `master_plan/shop-facts.md`
§8.11 (việc chạm tiền không qua chat). Đo 2026-11-08 trên `0411354`: hợp đồng có 108 đường POST · PUT · DELETE, chỉ bảy cửa có
`submission_code` (`createLeaveNotice`, `sendStationMessage`, `sendStationMessageToCounter`, `createOnlineOrder`, `createPhoneOrder`,
`createTableOrder`, `createQrOrder`); `askChat` trả `answer` · `sources` · `degraded_reason`, chưa có chỗ cho một đề xuất.

**Decision:**

1. **Không có đường thực thi của chat.** Bấm *Xác nhận* trên thẻ gọi **chính cửa màn tay** — cùng `operationId`, cùng lớp gọi API sinh từ
   hợp đồng — dưới cookie phiên đang mở. Backend không thêm cửa ghi, lớp quyền hay bảng nào; quyền, luật, vết, tín hiệu SSE và lùi giao dịch là
   của cửa ấy, y như bấm trên màn tay (ADR-082, ADR-085). Người vào vết là người của phiên lúc bấm.
2. **Công cụ ghi chỉ sinh đề xuất.** Model gọi một công cụ ghi thì backend không chạy service ghi nào. Nó (a) kiểm tên có trong danh sách của
   phiên — tên ngoài danh sách bị từ chối như công cụ đọc (`I-041`); (b) kiểm hình tham số theo khuôn của công cụ; (c) đổi tham chiếu model nói
   (số bàn, số đơn, tên món — thứ model được thấy theo ADR-139 điểm 7) thành id bằng service đọc dưới chính phiên, trong giao dịch chỉ đọc của
   riêng nó; (d) trả đề xuất. Lượt **dừng ngay**, không gọi model thêm; chữ trả lời là một câu cố định nói chưa có gì được ghi, để model không có
   chỗ nói *đã ghi*. Một lượt nhiều nhất một đề xuất (*phiên chọn*). Đề xuất và kết quả bấm không quay lại model ở lượt sau (lịch sử chỉ có
   chữ, ADR-139 điểm 2).
3. **Hình đề xuất.** `ChatTurnResponse` thêm một trường đề xuất (rỗng, hoặc một đối tượng): tên công cụ, `operationId` của cửa, tham số đường,
   thân lệnh đúng khuôn của cửa ấy, và các dòng hiện cho người đọc (nhãn · giá trị · nguồn · `read_at`) do backend dựng từ lần đọc ở điểm 2(c).
   Thẻ hiện *người bấm* lấy từ phiên ở FE, không từ đề xuất. Tên trường và phiên bản hợp đồng Claude chốt ở phiếu `CHAT-10`.
4. **Trường về người không do model điền.** Thân lệnh cần một người (người nhận việc, người được ghi đào tạo…) thì đề xuất để trống trường ấy và
   đánh dấu *cần chọn*; thẻ cho người bấm chọn từ đúng nguồn đọc màn tay dùng. Model không thấy tên hay id người (`I-043`), nên không có cách đúng
   để nó điền. Thẻ còn trường bắt buộc trống, hoặc tham chiếu không đổi ra đúng một id, thì **không có nút ghi**.
5. **Thẻ là bản chụp bất biến ở FE.** Thân gửi đi đúng bằng thân hiện trên thẻ. Đổi bất cứ trường nào (kể cả chọn người ở điểm 4) là dựng thẻ mới
   phải bấm lại, không sửa tại chỗ rồi gửi. Một lúc chỉ một thẻ sống: lượt mới, đóng chat, đổi người, hoặc quá 10 phút từ mốc đọc thì thẻ cũ bị
   loại (*phiên chọn*). Ràng buộc này **nằm ở FE** và đủ: người bấm vẫn gọi được cửa màn tay với thân bất kỳ bằng quyền của chính mình, nên ký thẻ
   ở server không chặn thêm ai.
6. **Gửi lại.** Cửa có `submission_code`: FE sinh dấu khi dựng thẻ (không phải model); bấm lại sau mất phản hồi dùng đúng dấu và thân ấy. Cửa
   chưa có dấu: bấm một lần là thẻ khoá hẳn; mất phản hồi thì hiện *chưa rõ kết quả* cùng link màn tay để đọc lại; không gửi lại ngầm, không cho
   bấm lại trên thẻ ấy. Không thêm cơ chế chống lặp nào cho cửa cũ (G3); cửa nào cần đẹp hơn thì thêm dấu ở chính cửa ấy, là việc của cửa.
7. **Danh sách công cụ ghi theo phiên, mở theo nhóm.** Một công cụ ghi chỉ vào danh sách khi (a) nhóm của nó (`CHAT-15`…`CHAT-25`) đã có phiếu
   được duyệt, và (b) lớp của người trong phiên qua được lớp của cửa — đọc bằng `authz` lúc dựng danh sách như công cụ đọc. Cửa chạm tiền không
   bao giờ vào danh sách (§8.11); đổi giá chờ hỏi lại (ADR-136 *Sửa đổi 2026-11-01*). Không phiên và cookie khách không có công cụ ghi của người
   làm. `CHAT-10` dựng khung với danh sách **rỗng** ở bản chạy; công cụ ghi thử chỉ có trong test.
8. **Bất biến mới `I-044`:** một lượt chat không đổi dữ liệu nghiệp vụ nào, kể cả khi model gọi công cụ ghi; mọi lần ghi bắt nguồn từ chat đi qua
   đúng cửa màn tay, do người bấm, dưới phiên lúc bấm. Test hồi quy Claude viết trước `CHAT-10`: nhà giả gọi công cụ ghi thử thì service ghi thử
   không được gọi, bảng nghiệp vụ không đổi, câu trả lời có đề xuất.
9. **Acceptance dự kiến của `CHAT-10` · `CHAT-11` chia lại khi duyệt.** `CHAT-10` (BE) chứng minh: không ghi khi model gọi công cụ ghi, tên ngoài
   danh sách bị từ chối, tham chiếu đổi dưới phiên, hình đề xuất, lượt dừng sau đề xuất. Các dòng *thẻ gắn phiên và thân*, *đổi phiên giữa hai
   mốc*, *bấm lặp* chuyển sang `CHAT-11` (FE: thân gửi bằng thân hiện, đổi người loại thẻ, cửa không dấu khoá thẻ) và sang test sẵn có của từng
   cửa (quyền tại mốc giao dịch, `I-012`).

**Why:** ADR-136 đặt tên chat là *mặt mới, không phải đường ghi mới*. Một cửa thực thi riêng cho chat phải chép lại phép chọn service, quyền và
luật của hàng trăm cửa — đúng họ lỗi `F-001`, ở chỗ đắt nhất. Gọi thẳng cửa màn tay thì mọi test quyền, vết và tín hiệu đã có tự phủ phần ghi
của chat. Server không giữ hội thoại (ADR-139 điểm 2), nên giữ đề xuất ở server là thêm dữ liệu riêng mà chưa ai yêu cầu.

**Rejected alternatives:** *cửa chung `POST /chat/commands` nhận mã thẻ ký rồi gọi service* — một đường ghi chung cho mọi cửa, Gate 1f mất nghĩa
*một cửa một việc*, và chữ ký chỉ chặn chính người bấm, người vẫn gọi được cửa màn tay; *bảng đề xuất dùng một lần trong database* — chống lặp tự
nhiên nhưng cất nội dung có thể mang địa chỉ khách (`CHAT-21`), thêm lát DB và hạn lưu chưa ai yêu cầu; *model điền người theo tên trong câu gõ* —
trái `I-043` và chỗ hở `U-118`, một tên trùng là giao việc sai người; *cho model chạy tiếp sau đề xuất* — model nói được *đã ghi* khi chưa ghi.

**Consequences:** hợp đồng `askChat` thêm một trường (đổi phiên bản ở `CHAT-10`); một bất biến mới; FE cần bảng `operationId` → hàm gọi API sinh
sẵn cho từng công cụ ghi được mở (`CHAT-11` dựng khung, mỗi nhóm thêm dòng của nó). Cửa chưa có dấu gửi lại cho trải nghiệm *chưa rõ kết quả*
thô hơn. Lùi một nhóm: bỏ công cụ khỏi danh sách, không đụng dữ liệu.

**Applies to:** lane `CHAT` · `CHAT-10` · `CHAT-11` · `CHAT-15`…`CHAT-25` · `I-044`.

## ADR-141 — Máy dev bỏ được điều kiện giờ bán của I-008 bằng một cờ khởi động

**Status:** **Đã chốt** 2026-11-09 — chủ repo chọn *"Cho máy dev bỏ giờ bán"* trong câu hỏi có sẵn phương án (T-312); Claude Code thiết kế
(mức **L2**). Phần cơ chế dưới đây là thiết kế của phiên, không phải lời quán.

**Context:** chủ repo hai lần đặt món ở `/ban/3` vào buổi chiều (2026-11-08 17:07, 2026-11-09 13:05) rồi không thấy đơn ở
`/chu-quan/van-hanh`. Đo cả hai lần: cửa đơn trả 409 `outside_selling_hours`, không đơn nào được tạo — đúng `I-008` và
`master_plan/shop-facts.md` §1 (giờ bán 06:00–11:00). Máy dev chỉ thử được luồng khách → Vận hành trong năm giờ buổi sáng. Đồng hồ của cửa là
`now()` của giao dịch (`don.DongHo`, `02-thoi-gian-ngay-ban.md` §3); chỉ test thay được nó. Kiểm giờ bán của luồng nhận đơn nằm đúng một chỗ:
`xetNhanDon` ở `be/internal/don/service.go`. Combo cũng gọi `ngayban.NgoaiGio`, nhưng để **chỉ cho** đổi giá ngoài giờ.

**Decision:**

1. **Một cờ khởi động, chỉ cho máy dev.** `BANHCUON_DEV_BO_GIO_BAN`: rỗng hoặc `0` ⇒ tắt; `1` ⇒ bật; giá trị khác ⇒ server không khởi
   động. Bật chỉ hợp lệ khi `BANHCUON_ORIGIN` là `http://localhost` hoặc `http://127.0.0.1` (có cổng hay không); origin khác ⇒ server không
   khởi động. Đọc ở `be/cmd/server` (`docBoGioBan`), in một dòng cảnh báo khi bật.
2. **Chỉ bỏ điều kiện giờ bán.** `don.Service.WithBoGioBan(true)` làm `xetNhanDon` bỏ bước giờ bán; tạm dừng (điều kiện 1) và quán mù
   (điều kiện 3) giữ nguyên thứ tự và lời từ chối. Combo, ngày bán, đồng hồ, database và hợp đồng API không đổi.
3. **`make dev` / `make be` bật sẵn** (`BANHCUON_DEV_BO_GIO_BAN ?= 1` trong `BE_ENV`); muốn thử lời ngoài giờ trên máy dev thì chạy
   `make dev BANHCUON_DEV_BO_GIO_BAN=0`. Test (`be-check`, `db-check`) không đặt cờ, nên luôn chạy với luật thật.

**Consequences:** máy dev đặt được đơn buổi chiều; đơn ấy có `created_at` ngoài giờ bán, nên phép đối chiếu `I-008/1`
(`db/reconcile/i008.sql`) chạy trên database dev sẽ kêu — đúng, vì đơn ấy thật sự ngoài giờ. Rủi ro còn lại: một bản chạy thật đặt origin
`localhost` và cờ `1` cùng lúc; pha 5 (triển khai, `T-109`) phải kiểm cờ này tắt. Lùi: bỏ cờ khỏi `Makefile`, server về luật thật.

**Applies to:** `I-008` · `T-312` · `be/cmd/server` · `be/internal/don` · `Makefile`.

## ADR-142 — Sửa combo tại chỗ: tên, giá, món và ảnh; món rút ra được giữ lại, thay ADR-108 điểm 5

**Status:** **Đã chốt** 2026-11-10 — chủ repo chọn trong câu hỏi có sẵn phương án (T-315): làm đủ, chia lát; đổi món trong combo
**chỉ ngoài giờ bán**; ảnh combo **tải lên từ máy**; "giá" là giá combo + phụ thu theo món; **dùng bản cũ của T-309 · T-307 làm
nền**. Claude Code thiết kế (mức **L3**). Phần cơ chế dưới đây là thiết kế của phiên, không phải lời quán.

**Context:** chủ repo muốn mỗi combo ở `/chu-quan/combo` có nút Sửa, sửa được ảnh, giá và các món. ADR-108 điểm 5 cấm đổi món
trong combo (đổi là lập combo mới và ẩn combo cũ). Hai việc trước làm phần lớn đường này nhưng chưa vào nhánh chính và mất entry
backlog: `T-309` (commit `8156aa4`, nhánh `codex/T-309`: cửa sửa tên · giá · món, cột `menu_combo_item.retired_at`) và `T-307`
(chưa commit, worktree `../lean_wt/T-307`: ảnh món trong `BANHCUON_FILE_DIR`). Đơn đã lưu dòng combo và dòng suất con trong
`order_line` (ADR-117 điểm 2 · 3), nên đơn cũ không đọc lại thành phần hiện hành.

**Decision:**

1. **Một cửa sửa combo** `PUT /menu-combos/{menu_combo_id}` (lấy từ T-309): `name` · `price_vnd` · `items` (món + số suất) ·
   `reason`, kiểm hình như `POST /menu-combos` cộng `reason`. Trong một giao dịch: khoá combo; không có ⇒ 404
   `menu_combo_not_found`; đã ẩn ⇒ 409 `menu_combo_hidden`; **trong giờ bán ⇒ 409 `menu_combo_update_in_sales_hours`** (mã mới,
   không mượn mã đổi giá); món không có hoặc ngừng bán ⇒ như lúc lập. Chỉ ghi phần đổi, có lý do và vết. Cửa `PUT …/price` giữ
   nguyên.
2. **Món rút khỏi combo không bị xoá:** đặt `menu_combo_item.retired_at`; khoá duy nhất *một dòng đang dùng mỗi món* chỉ tính dòng
   chưa rút; *ít nhất một món đang dùng* kiểm lúc COMMIT. Đọc combo hiện hành bỏ dòng đã rút; đường đọc giá và đối chiếu tại một
   mốc đọc dòng còn dùng **tại mốc ấy**. Thêm lại món đã rút là một dòng mới, chưa có mức phụ thu (cộng 0đ theo `U-096`) — suy ra
   của phiên.
3. **Ảnh combo** theo đúng khuôn ảnh món của T-307: cột `menu_combo.image_code` (kiểm dạng `images/menu-combos/<32 hex>.<jpg|png|webp>`),
   tệp ngẫu nhiên trong `BANHCUON_FILE_DIR`; cửa `PUT /menu-combos/{menu_combo_id}/image` (multipart `file` + `reason`, lớp
   `chu_quan`, JPEG · PNG · WebP tối đa 5 MiB, kiểm nội dung tệp; combo ẩn ⇒ `menu_combo_hidden`); đọc công khai
   `GET /menu-combos/{menu_combo_id}/image`, `no-store`, chưa có ⇒ `menu_combo_image_missing`. `MenuCombo` và combo của thực
   đơn khách mang `image_url` (null khi chưa tải); FE dùng ảnh tải lên, chưa có thì về ảnh trình bày sẵn. Đổi ảnh **không** khoá
   theo giờ bán — suy ra của phiên: ảnh không phải tiền hay thành phần.
4. **Ảnh món của T-307** vào cùng lượt (cửa `PUT /menu-items/{menu_item_id}/image`, `GET …/image`), vì ảnh combo dùng chung kho
   tệp và khuôn của nó.
5. **FE: một nút Sửa cho mỗi combo chưa ẩn** mở hộp thoại *Sửa combo* có ba phần, mỗi phần lưu bằng cửa của nó và lý do riêng:
   tên · giá · món (cửa điểm 1), ảnh (cửa điểm 3), phụ thu theo món (cửa có sẵn). Nút *Đổi giá* và *Đặt phụ thu* rời ở khung chi
   tiết nhường chỗ cho nút Sửa; *Ẩn combo* giữ nguyên.
6. **ADR-108 điểm 5 bị thay** ở vế *không đổi món — đổi thành phần là lập combo mới*; vế trigger *ít nhất một món* giữ, nay tính
   món đang dùng.

**Consequences:** chủ quán sửa combo tại chỗ thay vì lập lại; lịch sử giá, đơn và đối chiếu tại mốc giữ đúng nhờ dòng rút không
bị xoá. Rủi ro: một đường đọc quên lọc `retired_at` sẽ bán món đã rút — test của T-309 cho `I-034/4` · `I-034/5` và đọc combo phải
phủ. Tệp ảnh cũ không bị dọn (giữ cho lượt đọc đang chạy). Lùi: down migration bỏ hai cột và trigger; cửa và form gỡ theo.

**Applies to:** `I-032` · `I-009` · `I-034` · `T-315` · `T-309` · `T-307` · `be/internal/combo` · `be/internal/menu` · `fe/src/app/chu-quan`.

## ADR-143 — Gate 3 và brief chỉ tính file scope của việc đang làm; file scope của việc đã rời In Progress bị bỏ qua

**Status:** **Đã chốt** 2026-11-11 — chủ repo yêu cầu thực hiện các bước của `work/proposals/danh-gia-he-thong-2026-11-11.md`
(Bước 2 · 3, task T-319). Phần cơ chế dưới đây là thiết kế của Claude Code, chủ repo chưa xác nhận từng điểm.

**Context:** ADR-063 cho Gate 3 hợp **mọi** file `work/scope/<MÃ>.txt`, và ghi rõ cái giá: *một file scope bị bỏ quên sau
commit chỉ nới Gate 3*. Việc xoá file ấy được hẹn sau commit, lúc không phiên nào chạy, và từ 2026-10-26 phiên không được chạy
lệnh xoá. Đo 2026-11-11: 249 file scope, 221 của việc đã xong, mười sáu file khai cả `be/` · `db/` · `fe/`; Gate 3 cho qua 12 trên
13 đường dẫn bịa ra; brief in đủ pattern và bốn dòng cảnh báo cho từng file nên dài 141 KB, trong khi hook `SessionStart` của
Claude Code chỉ đưa khoảng 2 KB đầu vào phiên.

**Decision:**

1. Một file scope có ba trạng thái, đọc từ `work/backlog.md` — *dòng của mã* là dòng mở đầu `- [ ] <MÃ>` hay `- [x] <MÃ>`:
   **đang làm** khi mã có dòng trong mục In Progress, đã tick hay chưa (việc Done chưa commit vẫn cần scope tới khi commit);
   **mồ côi** khi mã không có dòng ở In Progress nhưng có dòng ở mục khác; **chưa ghi** khi mã không có dòng nào.
2. Gate 3 và `check-scope.sh --match` không kèm `--task` chỉ hợp scope *đang làm* và *chưa ghi*. Scope *mồ côi* bị bỏ qua và
   được đếm trong một dòng `NOTE`; file vi phạm mà chỉ khớp scope mồ côi thì lời đỏ nêu mã ấy.
3. *Chưa ghi* được tính, không bị bỏ: worktree của Codex cắt từ `HEAD` trước khi dòng task được commit, nên ở đó mã của chính
   task đang làm không có dòng nào. Gate in tên các mã *chưa ghi* trong một dòng `NOTE` mỗi lượt.
4. `--match --task <MÃ>` (Gate 7b, Gate 9) không đổi: chấm theo file của đúng mã ấy bất kể trạng thái; không mã nào có file thì
   lùi về hợp ở điểm 2.
5. Phép phân loại có **một** chủ, `scripts/check-scope.sh --list`; `scripts/brief.sh` hỏi nó. Brief chỉ in pattern của scope
   *đang làm* và *chưa ghi*, gộp scope mồ côi thành một dòng, và `scripts/brief.test.sh` đỏ khi brief vượt 9 000 byte.
6. Mục scope của brief có trần: sáu file mới sửa nhất, sáu pattern mỗi file, phần còn lại được nói ra là đã cắt. Bản trước cố
   ý không cắt mục này (*scope bị ẩn là scope không ai tuân*), và chính nó làm brief không tới được phiên. Cắt ở brief không đổi
   điều Gate 3 chấm: cổng đọc file scope thật.

**Phương án đã bỏ:** *chỉ tính mã ở In Progress* (đúng lời Bước 3) — chặn mọi worktree Codex ngay file đầu tiên; *cho scope
"chưa ghi" hết hạn theo tuổi file* — cổng đổi kết quả theo đồng hồ, đúng họ lỗi F-051.

**Consequences:** việc dọn trễ không còn pha loãng Gate 3 với task có dòng trong backlog; brief trở lại cỡ vài KB. Giới hạn còn
lại: file scope mang tên không gắn task (lượt đo có 52 file `L0-…`) là *chưa ghi* nên vẫn được tính cho tới khi bị xoá — hook
`post-commit` của T-320 chỉ in gợi ý xoá cho loại này, không tự xoá (F-014: xoá scope của phiên đang chạy). Trần 9 000 byte dựa
trên suy luận rằng hook nạp khoảng 10 000 ký tự; kiểm bằng phiên Claude mới sau khi tích hợp. Lùi: trả `scripts/check-scope.sh`
và `scripts/brief.sh` về bản trước T-319.
*Kiểm 2026-11-13 và 2026-11-16 (Claude Code):* mở lại phiên hai lần, hook `SessionStart` đưa trọn brief (khoảng 7 KB) vào ngữ
cảnh, tới hết mục *UNCOMMITTED* — trước T-319 phiên chỉ nhận 2 KB đầu. Trần 9 000 byte vì thế đã được quan sát là đủ thấp; con số
giới hạn thật của hook vẫn chưa đo.

**Applies to:** ADR-063 · ADR-002 · F-010 · F-014 · `T-319` · `T-320` · `scripts/check-scope.sh` · `scripts/brief.sh` · `CLAUDE.md` §5 · §7.1.

## ADR-144 — Mỗi gói test Go chạy trên một database riêng, sao từ database đã migrate của chính lượt `be-check` ấy

**Status:** **Đã chốt** 2026-11-12 — chủ repo yêu cầu làm các bước của `work/proposals/danh-gia-he-thong-2026-11-11.md` (Bước 9,
task T-323 lát 2) và dặn *"tiếp tục yêu cầu codex làm, bạn kiểm tra"*. Phương án và cơ chế dưới đây là thiết kế của Claude Code
(mức **L2**), chủ repo chưa xác nhận từng điểm.

**Context:** `scripts/be-check.sh` dựng một compose project riêng cho mỗi lượt (F-045 đã chữa va chạm giữa hai lượt), rồi chạy
`go test -count=1 -p 1 -v ./...` — mọi gói nối tiếp nhau trên **một** database `banhcuon`. Dữ liệu một gói để lại là đầu vào của
gói sau: F-072 (fixture của `menu` làm đỏ `gia`), và có thể F-078. Đo 2026-11-12 (Claude, cài lỗi trong worktree riêng): một ca
`counter_duty` mở bắt đầu ở tương lai, dựng trong gói `combo`, làm đỏ thêm ít nhất tám gói khác trong cùng lượt. Sáu finding
"đỏ rồi chạy lại thì xanh" (F-045, F-051, F-063, F-072, F-076, F-078) không chung một nguyên nhân; quyết định này chỉ chữa phần
*dữ liệu lan giữa các gói*.

**Decision:**

1. Sau khi migrate từ số 0, `be-check` coi database `banhcuon` là **database mẫu** và không cho test nào chạy trên nó. Với mỗi
   gói Go có test, nó tạo một database riêng bằng `CREATE DATABASE … TEMPLATE banhcuon`, cấp lại quyền mức database y như
   `db/init/001-vai-va-schema.sql` làm với `banhcuon` (`REVOKE ALL … FROM PUBLIC`, `GRANT CONNECT … TO shop_app`), rồi chạy
   `go test -count=1 -v <gói>` với hai chuỗi kết nối trỏ database ấy.
2. Các gói vẫn chạy **nối tiếp**, một lệnh `go test` mỗi gói. Một gói đỏ không dừng các gói sau; cuối lượt `be-check` đỏ và nêu
   tên từng gói đỏ.
3. `be/internal/testhelper` không đổi: test vẫn đọc ba biến môi trường. Tên biến, tên vai, schema `shop`, compose project riêng
   theo lượt và `BE_CHECK_KEEP_DB` giữ nguyên; khi giữ database, lời nhắc nêu database của từng gói đỏ.
4. Test hồi quy viết trước: `TestQC16_GoiTestChayTrenDatabaseRiengKhongPhaiDatabaseMau` (`be/internal/testhelper/`, trên
   PostgreSQL thật) và các ca *mỗi gói một database* của `scripts/be-check.test.sh` (không Docker, `docker` và `go` giả).

**Phương án đã bỏ:** *schema riêng cho từng gói* — schema `shop` nằm cứng trong quyền, `search_path`, migration và nhiều câu SQL
của test; *bọc mỗi test trong một giao dịch rồi lùi* — test đi qua cửa thật, cửa tự COMMIT; *xoá dữ liệu giữa hai gói* — cần một
danh sách bảng và thứ tự phải giữ đúng mãi, sai thì im lặng; *một compose project cho mỗi gói* — chậm hơn nhiều lần mà không cô
lập hơn.

**Consequences:** lỗi dữ liệu của một gói không còn làm đỏ gói khác, nên một lần F-078 tái diễn sẽ khoanh được vào chính gói
`combo`. Không chữa: dữ liệu lan giữa các test **trong cùng một gói**; hai phiên cùng một cây (F-063); `next build` (F-076); phụ
thuộc giờ trong ngày của `db-check` (F-051). `QC-16` đổi lời cho khớp. Thời gian `be-check` (đo 2026-11-12: 188–208 giây) có thể
tăng vì mỗi gói thêm một lần sao database và một lần khởi động `go test` — đo lại khi tích hợp. Lùi: trả `scripts/be-check.sh`
về một lệnh `go test ./...`.

**Applies to:** ADR-082 điểm 2 · 7 · ADR-083 · `QC-16` · F-045 · F-072 · F-078 · `T-323` · `scripts/be-check.sh` · `be/internal/testhelper`.

## ADR-145 — Món yêu thích và bộ món của khách lưu theo tài khoản, không lưu giá, cùng hình một dòng giỏ

**Status:** **Đã chốt** 2026-11-19 — chủ repo chọn *"Duyệt, giao Codex làm"* trong câu hỏi có sẵn phương án (YT-02); Claude Code
thiết kế (mức **L2**). Lời chủ repo 2026-11-18 (nguyên
văn ở `work/backlog.md`, *Vế 2026-11-18*): dựng trang `favourite.html` từ database, backend tới FE, dữ liệu theo database quán.
Mọi cơ chế dưới đây là thiết kế của phiên, không phải lời quán.

**Context:** bản thiết kế `docs/product/4-fe/thiet_ke/khach_hang/favourite/favourite.html` (YT-01) có ba thứ khách giữ lại: món
đã thả tim kèm số lượng, *Bộ món riêng* khách tự chọn món và đặt tên, và *Bộ đã lưu* chụp cả danh sách tim thành một bộ có tên.
Tài khoản khách đã có (ADR-131); đơn lưu món và combo theo hai tầng trong `order_line` (ADR-117); giá chỉ một hàm tính (ADR-086).
Database cấm `jsonb` ngoài cột `_image` (`QC` kiểu cột) và cấm xoá cứng (`QD-50`).

**Decision:**

1. **Lưu theo tài khoản khách.** Mọi dữ liệu yêu thích thuộc đúng một `customer_account`; chỉ chính khách của phiên đọc và ghi
   (đường dưới `/customer-accounts/current/`, lớp khách). Người làm không đọc. Khách chưa đăng nhập bấm ♥ hay mở trang: **mời đăng
   nhập, không lưu gì trên máy** — chủ repo chọn 2026-11-19, đóng U-119.
   *Làm rõ ở `VDB-19` (2027-01-01, chọn của Claude):* bữa vừa ăn ở bàn được giữ tạm trên máy ba giờ, chỉ mã món, lựa chọn và số lượng, không tên, không tiền, để khách đăng nhập rồi lưu thành bộ món. Yêu thích và bộ món vẫn chỉ nằm ở tài khoản.
2. **Một dòng yêu thích có đúng hình một dòng giỏ** (`PriceLineRequest`): món + các lựa chọn, hoặc combo + các suất (mỗi suất là món
   + lựa chọn + số suất), cộng số lượng. Cất **quan hệ**, theo khuôn hai tầng của `order_line`: một bảng dòng (món **hoặc** combo,
   không cả hai; dòng suất con trỏ dòng combo cha cùng chủ), một bảng lựa chọn của dòng món. Khoá ngoại tới món, combo, lựa chọn.
3. **Không lưu giá, tên hay ảnh.** Giá tính lại mỗi lần đọc bằng `POST /price-quotes` (FE gọi như giỏ); tên và ảnh đọc từ
   `GET /menu`. Tổng của một bộ là tổng giá các dòng — bộ món của khách **không** phải combo của quán, không có giá riêng hay giảm giá.
   *Sửa đổi 2026-12-21 (ADR-168, YEUTHICHMOI-09):* bộ món cất thêm **khoá ảnh trình bày khách tự chọn** (`image_key`); đó
   không phải ảnh của thực đơn — ảnh món vẫn đọc từ `GET /menu`, không chụp vào yêu thích.
   *Sửa đổi 2026-12-22 (ADR-169, YEUTHICHMOI-13):* **tên** món · combo · lựa chọn không còn đọc từ `GET /menu` mà đi kèm
   dòng yêu thích lúc đọc (`item_name`, `option_names`), backend đọc từ bảng thực đơn kể cả dòng đã ngừng bán; vẫn **không
   cất** tên vào bảng yêu thích. Giá và ảnh món giữ như trên.
   *Sửa đổi 2026-12-22 (ADR-171, YEUTHICHMOI-14):* **ảnh** món · combo cũng không còn đọc từ `GET /menu` cho dòng đã lưu mà
   đi kèm dòng lúc đọc (`image_url`, đường đọc ảnh hiện hành, null khi chưa có ảnh), kể cả dòng đã ngừng bán; vẫn **không
   cất** khoá ảnh vào bảng yêu thích. Giá giữ như trên.
4. **Kiểm khi ghi bằng đúng bước kiểm của hàm giá**: món/combo/lựa chọn không có, nhóm thiếu lựa chọn, suất không khớp combo ⇒ cùng mã
   lỗi với `price-quotes`. Không viết bước kiểm thứ hai.
5. **Món ngừng bán, combo ẩn, lựa chọn ẩn sau khi đã lưu:** dòng vẫn giữ và vẫn đọc ra, kèm cờ *không còn bán* do backend tính tại lúc
   đọc; FE hiện nhãn *Hết bán*, không cho vào giỏ, không hiện giá. Bán lại thì dòng tự trở lại.
6. **Hai loại bộ cùng một chỗ cất:** một bảng bộ (chủ, tên 1–60 ký tự không rỗng sau btrim, loại `rieng` = *Bộ món riêng* · `da_luu` =
   *Bộ đã lưu*); dòng của bộ dùng chung bảng dòng ở điểm 2, dòng tim không thuộc bộ nào. Hai loại hiện ở hai danh sách như bản thiết kế.
7. **Không xoá cứng** (`QD-50`): bỏ tim, xoá bộ, bỏ một dòng khỏi bộ là đặt mốc gỡ; sửa bộ = gỡ các dòng cũ và thêm dòng mới trong một
   giao dịch. Thả tim lại cùng món + cùng lựa chọn khi đang có dòng chưa gỡ ⇒ cộng số lượng vào dòng ấy; việc này do **cửa ghi
   backend** làm dưới khoá theo khách, không phải khoá duy nhất ở database (lựa chọn nằm ở bảng con nên một khoá duy nhất không
   phủ được hình dòng — sửa 2026-11-19, Claude, lúc viết test YT-03). Mỗi bảng có trigger vết (`QD-52`). Dữ liệu này là dữ liệu riêng của khách: khi **U-108** có lời về
   xoá tài khoản, nó đi theo lời ấy.
8. **Giới hạn chống phình** (suy ra của phiên, đổi được): tối đa 50 dòng tim chưa gỡ, 20 bộ chưa gỡ mỗi khách, 20 dòng mỗi bộ, số lượng
   1–99. Vượt ⇒ 422 với mã riêng.
9. **Không dựng** đặt lại đơn cũ (U-106), đồng bộ giỏ, chia sẻ bộ cho người khác.

*Sửa 2026-11-20 (YT-04, Claude Code):* thêm bất biến **I-045** (dữ liệu yêu thích chỉ chủ đọc/sửa, không mang giá) — QC-17 đòi test backend mang
mã mệnh đề; trước đó phiên ghi ở `work/backlog_done/backlog_YT.md` là không thêm bất biến.

**Consequences:** trang Yêu thích luôn hiện giá và tên hiện hành, không bao giờ giá cũ; thêm vào giỏ chỉ là chép dòng, giá tính lại ở
giỏ như mọi đường khác. Ba bảng mới trong lát khách, không chạm bảng tiền, đơn hay menu. Rủi ro: một đường đọc quên cờ *không còn bán*
sẽ cho món ngừng bán vào giỏ — nhưng `price-quotes` và cửa tạo đơn vẫn từ chối, nên không sai tiền. Lùi: down migration bỏ ba bảng
(khoá chặn khi đã có dữ liệu), gỡ đường API và trang.

**Applies to:** `YT-02`…`YT-07` · ADR-131 · ADR-117 · ADR-086 · `QD-50` · `QD-52` · U-108 · `be/internal/khach` ·
`work/backlog_done/backlog_YT.md`.

## ADR-146 — Ngày bán của bốn bảng tiền được database buộc khớp mốc tính tiền bằng ràng buộc kiểm, quy bằng múi giờ quán

**Status:** **Đã chốt** 2026-11-20 — chủ repo mở T-342 (*"làm song song"*), Claude Code thiết kế (mức **L2**). Phần cơ chế dưới
đây là thiết kế của phiên, không phải lời quán.

**Context:** QD-31 định nghĩa `sale_date` là ngày lịch của `booked_at` quy bằng múi giờ quán (`master_plan/shop-facts.md` §1),
tính một lần lúc ghi. `bill` · `debt_collection` · `prepayment` · `refund` mang `booked_at DEFAULT now()` và
`sale_date DEFAULT CURRENT_DATE` độc lập; backend tính `sale_date = $n::timestamptz::date` theo múi giờ **của kết nối**. Chỉ câu
`QD-31/b` của bộ đối chiếu bắt lệch, sau khi tiền đã ghi. Database dev để `TimeZone = Etc/UTC`: một kết nối quên đặt múi giờ quán,
hay một lệnh nhập tay truyền một cột mà quên cột kia, cộng tiền của 0h–7h sáng sang ngày khác (T-342, bản đánh giá 2026-11-16 mục 5).

**Decision:**

1. Mỗi bảng trong bốn bảng có ràng buộc kiểm `<bảng>_sale_date_of_booked_at_check`:
   `CHECK (sale_date = (booked_at AT TIME ZONE 'Asia/Ho_Chi_Minh')::date)`. Kiểm, không suy: các đường ghi hiện có vẫn truyền
   `sale_date`, và một dòng sai bị từ chối lúc ghi thay vì được sửa thầm.
2. Không chọn cột sinh (`GENERATED … STORED`): đổi hợp đồng ghi của bốn cửa và mọi file lỗi cài, và đổi một cột đã cất thành
   cột sinh phải dựng lại cột. Không chọn trigger tự tính: che lỗi của kết nối sai múi giờ thay vì làm nó lộ ra.
3. Múi giờ gõ cứng trong ràng buộc như hai migration trước (`bao_nghi`, `so_goi_model`); owner vẫn là `shop-facts.md` §1. Đổi múi
   giờ quán là một migration mới, gỡ và dựng lại bốn ràng buộc.
4. `QD-31/b` của bộ đối chiếu giữ nguyên làm lớp thứ hai; file lỗi cài `qd31_b.sql` gỡ ràng buộc của `bill` trước khi cài lỗi
   (khuôn `i002_1.sql`).
5. Nhập bù sổ giấy không bị chặn: lượt nhập bù mang mốc buổi bán trên giấy (U-032), nên hai cột vẫn cùng một ngày.

**Consequences:** lệch ngày bán bị chặn ở nơi ghi trên mọi đường, kể cả SQL thẳng; một kết nối sai múi giờ nay ghi **thất bại**
ở các giờ lệch ngày thay vì ghi sai — lỗi hiện ra ngay ở lượt ghi tiền. Lùi: down gỡ bốn ràng buộc.

**Applies to:** `QD-31` · `I-014` · `I-021` · `T-342` · `bill` · `debt_collection` · `prepayment` · `refund`.

## ADR-147 — Gộp Kho và Nguyên liệu vào Khoản chi: mục chi mang cờ theo dõi lượng, khoản con nối đúng một thứ của sổ, sổ lượng giữ nguyên luật

**Status:** **Đã chốt** 2026-11-22 — Claude Code thiết kế ở `KC-01` (mức **L3**); chủ repo chọn *"Duyệt, giao Codex làm"*
trong câu hỏi có sẵn phương án, rồi trả lời năm điểm phiên đã nêu (điểm 12). Lời quán là `master_plan/shop-facts.md` §8.10
*Lượt 2026-11-22* vế 1–15; mọi cơ chế dưới đây là thiết kế của phiên.

**Context:** Bản thiết kế `docs/product/4-fe/thiet_ke/chu_quan/khoan-chi/khoan-chi.html` (T-350…T-362) bày tiền mua và lượng
của nguyên liệu trên một trang. Hệ thống đang để hai nửa riêng: tiền ở `expense_category` · `expense_item` · `expense`
(ADR-106, T-248), lượng ở `supply_item` · `supply_day_entry` (ADR-071). Chủ repo chọn: cùng một thứ; trang Khoản chi thay cả
Kho lẫn Nguyên liệu; mục chi nào theo dõi lượng do chủ quán chọn lúc tạo; thứ đã có do chủ quán tự xếp; ngày nhập ghi riêng;
số còn là hiệu số; máy hiện ước tính còn dùng; xoá thứ đã dùng là ngừng dùng; thêm thứ kèm tiền một lần bấm; ô lượng đặt con
số của ngày, không cộng dồn. Database đang chạy ngày 2026-11-22: 5 mục chi (Điện, Nước, Wifi, Xăng xe, Marketing), 0 khoản
con, 30 thứ trong sổ, 1 khoản chi, 2 con số — chưa có cặp nào để ghép.

**Decision:**

1. **Cờ theo dõi lượng trên mục chi.** `expense_category` thêm một cờ bắt buộc khai lúc tạo, không sửa được — cùng hình
   `paid_from_till` (ADR-106 điểm 1). Năm mục đang có nhận *không theo dõi*. Tên cột, ràng buộc: migration thắng (ADR-053).
2. **Khoản con của mục theo dõi lượng nối đúng một thứ của sổ, và ngược lại.** `expense_item` thêm khoá ngoại tới
   `supply_item`, duy nhất trên toàn bảng: một thứ đứng dưới nhiều nhất một khoản con. Database giữ cả hai chiều — khoản con
   của mục theo dõi phải có nối, khoản con của mục thường không được có — ưu tiên ràng buộc khai báo (khoá ngoại ghép
   *mục + cờ*), trigger chỉ khi khai báo không đủ; `KC-02` chọn và chứng minh bằng test. Thứ chưa có khoản con nối là nhóm
   *Chưa xếp mục*; **xếp mục** là tạo khoản con nối nó, chủ quán làm từng thứ. Migration không tạo dòng, không ghép theo tên.
3. **Một tên.** Tên khoản con nối luôn bằng tên thứ trong sổ. Đổi tên đi qua **một** cửa đổi cả hai trong cùng giao dịch,
   có lý do và vết; database bắt lệch nếu một lệnh SQL thẳng chỉ đổi một bên. `supply_item.name` vốn duy nhất (I-026 vế
   *một thứ đứng một lần*), nên hai mục theo dõi không thể có hai thứ trùng tên.
4. **Ngừng dùng thay cho xoá, chỉ với thứ có theo dõi lượng.** `supply_item` thêm cặp dấu xoá mềm `deleted_at` ·
   `deleted_by_person_id` (khuôn T-248). Ngừng dùng một thứ = xoá mềm thứ ấy **và** khoản con nối trong cùng giao dịch, có lý
   do; được phép cả khi đã có tiền chi hay con số. Sau đó **khoá hẳn phần lượng**: không ghi con số mới, không sửa con số
   cũ; không ghi khoản chi mới cho nó; khoản chi, con số, tổng cũ đọc như cũ. **Dùng lại** được: một cửa có lý do gỡ dấu
   ngừng của thứ và khoản con nối, thứ trở về đúng mục cũ cùng toàn bộ lịch sử (tên cũ vẫn giữ chỗ vì khoá duy nhất tính cả
   dòng đã ngừng). Khoản con của mục thường giữ luật chặn xoá của T-247. **Sửa ADR-071 điểm 4** (*không trạng thái ngừng
   dùng*): danh mục nay có dấu ngừng dùng; test so cột của lát đổi theo trong `KC-02`.
5. **Ngày nhập trên khoản chi.** `expense` thêm một cột ngày nhập trống được. Khoản thuộc khoản con có nối: cửa ghi điền bằng
   ngày chi khi người không đổi; khoản cũ và khoản của mục thường để trống. Không ràng thứ tự với ngày chi. Sửa ngày nhập đi
   qua cửa sửa khoản sẵn có, cùng luật lý do · vết · khoá ngày đã đối soát.
6. **Ô lượng đặt con số của ngày, sổ giữ nguyên luật.** Cửa ghi khoản chi của khoản con có nối nhận tuỳ chọn con số *mua vào*
   của (thứ, ngày nhập): chưa có con số thì tạo, đã có mà khác thì là **một lần sửa** con số ấy — phải kèm lý do như cửa sửa
   sổ hiện nay. Cùng giao dịch với khoản chi. Sửa hay xoá khoản chi về sau **không** đổi sổ: con số thuộc sổ, không thuộc
   khoản. I-025, I-026 và ADR-071 điểm 1–3 đứng nguyên.
7. **Thêm thứ kèm tiền: một cửa nguyên khối.** Tạo thứ trong sổ (tên, đơn vị mua tuỳ chọn) + khoản con nối + tuỳ chọn khoản
   chi (tiền, ngày chi, ngày nhập) + tuỳ chọn con số mua vào, thành công cả hoặc không có gì. Repo chưa có khoá chống gửi lặp
   chung; lần gửi thứ hai cùng tên bị `supply_item_name_key` từ chối nên không sinh khoản chi thứ hai. FE khoá nút khi đang
   gửi; mất phản hồi thì đọc lại danh mục rồi mới cho gửi tiếp.
8. **Ước tính còn dùng tính lúc đọc, không cất.** Backend trả cho mỗi thứ: mức dùng = trung bình các con số *đã dùng* của tối
   đa 7 ngày gần nhất có con số *đã dùng* (con số 0 đã ghi là một ngày có ghi), tính tới ngày bán hôm nay; ít hơn 7 ngày thì
   trên số ngày có; số ngày còn = hiệu số ÷ mức dùng, **làm tròn xuống tới một chữ số thập phân** (FE hiện *2,5 ngày*).
   Không có ngày nào hoặc mức dùng 0 ⇒ *chưa tính được*; hiệu số ≤ 0 ⇒ *Hết theo sổ*. Phép tính dùng
   `numeric`, không qua số thực. Không nhắc, không vào lời nhắc POS, không đổi `reminder_ratio`. **Sửa I-025 vế 3** trong cùng
   thay đổi: máy được *hiện* ước tính tính lúc đọc; vẫn không cất, không kết luận *thiếu*, không tự tắt món.
9. **Một trang, cửa cũ dùng lại.** Trang Khoản chi gánh mọi việc của trang Kho và Nguyên liệu — danh mục, sổ từng thứ, thêm và
   sửa con số có lý do, đơn vị lần đầu, tỉ lệ nhắc — bằng **các cửa `supply-*` đang có**, không dựng cửa thứ hai cho cùng
   việc. Hai route cũ gỡ ở `KC-14`, sau khi trang mới làm được hết. Mọi cửa vẫn lớp `chu_quan`; `GET /supply-check-reminders`
   của POS không đổi.
10. **Tiền theo ngày do backend tính.** Tổng tiền theo ngày và lịch sử chi đọc ngoài bộ lọc chung là phần mở rộng hợp đồng đọc
    của `KC-05`; FE không cộng tiền (`docs/product/4-fe/01-khung-fe.md`).
11. **Bất biến mới đi cùng lát của nó.** Mệnh đề *khoản con theo dõi ⇔ đúng một thứ, một tên* vào `quality/invariants.md` ở
    `KC-02`, cùng dòng của bộ đối chiếu `docs/product/2-db/09-doi-chieu-bat-bien.md` và test hồi quy viết trước — không viết
    mệnh đề trước lát (F-080: bất biến không kèm dòng đối chiếu làm `db-check` đỏ).

12. **Chuyển mục.** Một thứ chuyển được sang mục khác, có lý do và vết: khoản con nối đổi mục, và mọi khoản chi của nó đổi mục
    theo trong cùng giao dịch. **Chỉ giữa hai mục cùng theo dõi lượng và cùng nguồn tiền**; khác nguồn thì từ chối — chuyển
    sẽ viết lại nguồn của tiền đã chi, đổi số két của những ngày đã qua (I-021). *Vế cùng nguồn là phiên chọn theo hướng chặt,
    chủ repo nới được.* Một thứ ở **đúng một** mục (lời chủ repo chọn điểm (a)).

**Năm điểm phiên nêu, chủ repo trả lời 2026-11-22:** (a) một thứ một mục — *đồng ý*; (b) chuyển mục — *"Có, làm trong đợt
này"* ⇒ điểm 12; (c) thứ đã ngừng sửa số cũ — *"Không, khoá hẳn"* ⇒ điểm 4; (d) hiệu số ≤ 0 — *"Hiện 'Hết theo sổ'"*, số ngày
một chữ số thập phân ⇒ điểm 8; (e) mở lại — *"Được mở lại"* ⇒ điểm 4. *Suy ra, chưa ai xác nhận:* làm tròn **xuống**; khoản
chi cũ của thứ đã ngừng giữ luật T-248 hiện hành cho khoản con đã xoá mềm.

**Rejected alternatives:** gộp hai bảng thành một — đổi khoá của mọi khoản chi và con số cũ, đụng I-026 và mọi test của hai
lát, trong khi nối bằng khoá ngoại đủ cho cùng hành vi; ghép theo tên lúc migration — chủ repo chọn tự xếp; cộng dồn lượng
theo từng lần mua — chủ repo không chọn, và phải viết lại I-025 · I-026; cất mức dùng hay số ngày — đều suy được từ sổ.

**Consequences:** thứ tự thi công `KC-02` → `KC-03` → `KC-05` → `KC-06` → `KC-07` → FE (`work/backlog_done/backlog_KC.md`). Hai lát cũ
(ADR-071, ADR-106) thêm cột, không đổi cột nào. Trong lúc lane chạy, trang Kho và Nguyên liệu vẫn chạy như cũ trên cùng dữ
liệu. Lùi: mỗi migration lùi được tới lúc có dòng dùng cột mới (khoá chặn, ADR-065).

**Applies to:** `KC-01`…`KC-14` · `I-025` · `I-026` · `I-029` · ADR-071 · ADR-103 · ADR-106 · T-247 · T-248.

## ADR-148 — Trang Theo dõi món của khách đọc phiên bàn qua mã QR hiện hành, cùng nguồn với trang Vận hành; số lượt gọi trước chỉ để tham khảo

**Status:** **Đã chốt** 2026-11-23 — Claude Code thiết kế ở `T-372` (mức **L2**) theo yêu cầu của chủ repo; bốn điểm sản phẩm là
lời chủ repo ghi ở `T-369` (câu hỏi có sẵn phương án), bảng số bánh và đơn đã đặt thu gọn ở `T-370`. Chưa phải lời chủ quán.
Điểm 3 **đã đổi** 2026-12-29 (`VDB-07`, **ADR-188** điểm 3): `orders_ahead` đếm trên hàng chờ chung mà màn quán bày, xếp đơn gấp trước, rồi giờ khách tới, rồi giờ gửi;
phiên không có đơn nào của ngày bán hiện tại trong hàng thì `null`. Phần còn lại của điểm 3 (chỉ để tham khảo, không hứa giờ) giữ nguyên. Điểm 5 được thiết kế lại ở `VDB-14`.

**Context:** Khách ngồi bàn quét QR, đặt món, rồi không biết quán đã nhận chưa, còn bao nhiêu lượt trước mình, đã ra bao
nhiêu bánh, còn thiếu gì. Trang Vận hành (`GET /service-board`, ADR-124, ADR-125) đã tính đúng các con số ấy cho từng phiên
nhưng chỉ người đứng quầy và chủ quán đọc được, và trả cả tên người đem ra. `master_plan/shop-facts.md` §6.24 chốt máy không
xếp thứ tự bưng: người đứng quầy quyết, ai tới trước ăn trước, đôi khi ưu tiên khách vội.

**Decision:**

1. **Một đường đọc công khai `GET /qr-codes/{code}/progress`**, cùng lớp với `GET /qr-codes/{code}`: không cần phiên, mã
   phải là mã **hiện hành** (I-023) — mã đã thay hoặc lạ trả `qr_code_not_current`. Mã chỉ tới bàn; trang đọc **phiên chưa
   đóng** của bàn ấy, gồm mọi bàn ghép. Bàn không có phiên mở trả `session: null`. Không ghi gì, nên không có cửa ghi mới.
2. **Một nguồn số liệu với trang Vận hành.** `items`, `lines`, `lines_total_vnd`, `served_amount_vnd` lấy từ chính `docBang`
   của gói `tongquan` rồi lọc đúng phiên — không chép đoạn SQL khoá gom hay đoạn tiền theo suất (ADR-125). Hai trang không
   thể lệch nhau; test so từng trường. Đổi lại mỗi lần đọc chạy cả bảng của ngày; với một quán mười một bàn và trang tự đọc
   lại mỗi 15 giây thì chấp nhận được — đông lên thì tách truy vấn theo phiên, giữ test so sánh.
3. **`orders_ahead` — số lượt gọi trước bạn còn chờ món, chỉ để tham khảo.** Mốc của bàn = `created_at` sớm nhất trong các
   đơn của phiên đã duyệt (`id_if_approved` khác null), chưa huỷ, còn ít nhất một việc trạm `pending` hoặc `made`. Đếm các
   đơn **khác phiên này, mọi kênh**, đã duyệt, trạng thái không phải `cancelled` · `delivering` · `completed`, còn ít nhất một
   việc `pending` hoặc `made`, `created_at` **nhỏ hơn hẳn** mốc và thuộc **ngày bán hiện tại** (quy như `docBang`) — đơn ngày
   trước còn treo không làm lệch số. Phiên không có đơn nào như thế ⇒ `null` (chưa duyệt, hoặc
   đã ra hết). Trang luôn kèm câu *chỉ để tham khảo — quán phục vụ theo ai tới trước ăn trước, đôi khi ưu tiên khách vội*.
   Máy **không** xếp thứ tự bưng, không hứa vị trí, không đoán giờ: §6.24 giữ nguyên.
4. **Đơn chờ duyệt** (khách gửi, quầy chưa nhận) trả riêng trong `pending_lines`, cùng hình `lines`; chưa có việc trạm nên
   không vào `items`, không vào tiền.
5. **Không lộ gì ngoài bàn mình:** không tên hay id người, không lịch sử đem ra, không bàn khác — chỉ con số `orders_ahead`.
   Người giữ đường dẫn của mã thấy phiên hiện tại của bàn cho tới khi chủ quán đổi mã (U-062) — cùng mức với việc người ấy
   đã gọi món được bằng mã ấy.

**Consequences:** hợp đồng lên 0.81.0. FE thêm `/ban/[ma]/theo-doi` và nút ở `/ban/[ma]`. Gói `tongquan` có một hàm đọc
không qua `authz` — lớp công khai, như `qr.BanCuaKhach`. Nếu chủ quán không muốn khách thấy số lượt hay tiền, bỏ trường ở FE
trước, hợp đồng sau.

**Applies to:** `T-369` · `T-370` · `T-372` · ADR-124 · ADR-125 · I-023 · `master_plan/shop-facts.md` §6.24.

## ADR-149 — Tổng kết theo kỳ của chủ quán: một cửa đọc cộng trên khoảng ngày bán bằng chính truy vấn tổng kết một ngày, gợi ý mua tính lúc đọc, sáu luật đề xuất cố định

**Status:** **Đã chốt** 2026-12-01 — Claude Code thiết kế ở `TQ-01` (mức **L3**, lane `work/backlog_done/backlog_TQ.md`). Chỗ bày tuần, tháng
đổi theo **ADR-186** từ 2026-12-29 (`TKY-16`); cách tính đứng nguyên. Bốn lời nền là
lời chủ repo ở `master_plan/shop-facts.md` §8.6 *Lượt 2026-12-01*; số ngày muốn đủ (U-127) và danh sách luật (U-128) chủ repo
chọn cùng ngày trong câu hỏi có sẵn phương án. Cách tính (điểm 2–8) là thiết kế của Claude, chưa phải lời chủ quán.

**Context:** Bản mẫu `docs/product/4-fe/thiet_ke/chu_quan/tong_quan/tong-quan.html` (T-388, TQ-02) bày tổng kết *Hôm nay ·
Tuần này · Tháng này*. Backend chỉ có `GET /sale-day-summary` cho một ngày (ADR-120, gói `tongket`) và `GET /supply-stock`
cho tổng mọi lúc kèm ước tính còn dùng (ADR-147 điểm 8). Viết phép tiền thứ hai cho khoảng ngày sẽ lệch với tổng một ngày.

**Decision:**

1. **Một cửa đọc `GET /owner-period-summary?period=day|week|month`**, gói `tongket`, lớp chủ quán (`authz.NeedOwner`), không
   ghi gì. Thiếu hay sai `period` ⇒ lỗi kiểm đầu vào. Không nhận ngày lịch sử: kỳ luôn tính tới **ngày bán hôm nay**.
2. **Khoảng ngày bán.** Hôm nay = ngày bán theo đồng hồ giao dịch và múi giờ quán (gói `ngayban`, ADR-089). `day`: hôm nay;
   `week`: thứ Hai của tuần → hôm nay; `month`: mùng 1 → hôm nay. Số ngày `n` = số ngày của khoảng. Kỳ trước: `day` ⇒ hôm
   qua; `week` ⇒ thứ Hai tuần trước + `n` ngày; `month` ⇒ mùng 1 tháng trước + `n` ngày, **cắt ở ngày cuối tháng trước** (31/3
   so với 1/2–28/2). Phản hồi trả `from`, `to`, `previous_from`, `previous_to`, `days`.
3. **Doanh thu một nguồn.** Truy vấn `DocTongKet` của `tongket` đổi từ một `sale_date` sang khoảng `[from, to]`; cửa
   `/sale-day-summary` gọi nó với `from = to`, phản hồi của nó giữ nguyên từng byte (test T-347 đứng nguyên). Kỳ và kỳ trước
   là hai lần gọi cùng truy vấn. Thêm vào phần doanh thu của cửa mới: `order_count` = số bill trong khoảng (một phiên bàn là
   một bill), và `by_channel`: nhóm `table_session` (bill của phiên — gộp `qr_table` và `staff_pos`, không chia) cùng ba kênh
   mang đi `delivery` · `pickup` · `phone_preorder` theo `sales_order.channel_code` của bill đơn lẻ; hoàn trừ vào nhóm của bill
   bị hoàn. Mỗi nhóm có tiền kỳ này và kỳ trước. Phép tính phần trăm thay đổi để FE.
4. **Đối soát.** `unreconciled_dates` = danh sách tăng dần các ngày trong khoảng mà trạng thái ngày của `ket` chưa phải
   `reconciled` (đọc từng ngày bằng `ket.DocTrangThaiNgay`, tối đa 31 lần), gồm cả hôm nay. FE chỉ được viết *đã đối soát*
   khi danh sách rỗng.
5. **Món bán chạy** và **người làm** cộng trên khoảng bằng cùng truy vấn: mỗi người thêm `work_days` = số dòng
   `attendance_day` chưa huỷ trong khoảng; `worked` giữ nghĩa cũ (có ít nhất một ngày công). Tổng: `people` = số người có ít
   nhất một ngày công, `work_days` = tổng ngày công. Hiệu quả: `revenue_per_work_day_vnd` = `total_vnd` ÷ `work_days` làm
   tròn xuống tới đồng; `orders_per_person` = `order_count` ÷ `people` làm tròn xuống một chữ số thập phân, chuỗi như
   `days_left`; mẫu số 0 ⇒ `null`. Xếp theo `person_id`; không điểm, không hạng (§8.6 T-182).
6. **Nguyên liệu theo kỳ**, mỗi thứ chưa ngừng dùng: `purchased` và `used` = tổng `supply_day_entry` có `entry_date` trong
   khoảng; số còn, cờ nhắc và `usage_estimate` lấy **nguyên** từ phép của `nguyenlieu` (ADR-147 điểm 8), không chép SQL.
7. **Số ngày muốn đủ: cột `supply_item.target_days integer NULL`**, ràng buộc `> 0`; `NULL` nghĩa là mặc định **3** — hằng số
   trong backend, phản hồi trả `target_days` đã áp mặc định kèm `target_days_is_default`. Sửa qua một cửa ghi riêng của gói
   `nguyenlieu`, chủ quán, kèm lý do, vết bằng trigger `record_revision_capture` sẵn có của `supply_item` (I-018); đặt lại về
   mặc định là ghi `NULL`.
8. **Gợi ý mua tính lúc đọc, không cất** (I-025 *Sửa 2026-12-01*). Mức dùng ngày = `used_in_window ÷ usage_days` của điểm 6.
   `suggested_quantity` = max(0, mức dùng × `target_days` − max(số còn, 0)), **làm tròn lên một chữ số thập phân**, chuỗi
   không đuôi 0 thừa (`"7"`, `"0.8"`); sổ âm (*Hết theo sổ*) coi số còn là 0; mức dùng chưa tính được ⇒ `null`. Tính bằng số
   hữu tỉ, không qua số thực. Giá mua gần nhất = ngày `D` muộn nhất có cả con số *mua vào* > 0 của thứ ấy và khoản chi chưa xoá
   của khoản con nối thứ ấy có `received_date = D`; đơn giá = tổng tiền các khoản ấy ÷ con số, làm tròn nửa lên tới đồng. Không có
   ⇒ `unit_price_vnd` và `estimated_cost_vnd` `null`. `estimated_cost_vnd` = đơn giá × lượng gợi ý, làm tròn nửa lên tới đồng. Phản hồi
   luôn kèm nghĩa *gợi ý, chủ quán quyết*; máy không đặt hàng, không tắt món.
9. **Sáu luật đề xuất, ngưỡng là hằng số trong code** (U-128): hàm thuần trong `tongket` nhận số của kỳ, trả danh sách
   `{rule_code, params}` theo thứ tự R1→R6, mỗi luật bật nhiều nhất một mục (R2, R3 gom các kênh / các thứ vào `params`).
   R1: kỳ trước > 0 và tổng giảm ≥ 10%. R2: nhóm kênh có kỳ trước > 0 và giảm ≥ 20%. R3: `days_left` < `target_days`. R4:
   ngày có `daily_minimum` mà khai `workers_present_declaration` **gần nhất** của ngày ấy nhỏ hơn `minimum_workers`. R5: ngày
   trong khoảng không có dòng `daily_minimum`. R6: `unreconciled_dates` có ngày **trước hôm nay** (hôm nay đang bán thì chưa đối soát là thường). Câu chữ do FE ghép từ `rule_code` và `params`;
   không luật nào mang tên hay id người.

**Consequences:** một migration nhỏ (TQ-03), một cửa đọc và một cửa ghi mới, hợp đồng tăng version ở từng bước. Phép tiền
vẫn một chỗ; đổi `DocTongKet` phải giữ nguyên phản hồi một ngày. Phần trăm, câu tóm tắt và câu đề xuất chỉ ghép ở FE từ số
backend trả. Đổi ngưỡng luật hay mặc định 3 ngày là sửa hằng số kèm task mới. Cắt kỳ trước ở cuối tháng làm kỳ trước ngắn hơn
vài ngày cuối tháng 3, 5, 7…; FE hiện đúng `previous_from`–`previous_to`.

**Applies to:** `TQ-01`…`TQ-14` · ADR-089 · ADR-120 · ADR-147 · I-014 · I-018 · I-025 · `master_plan/shop-facts.md` §8.6.

**Sửa đổi 2026-12-03** (Claude Code, `TQ-08`; thiết kế, không phải lời chủ quán): làm rõ điểm 9. Phản hồi thêm `proposals` ở cấp
trên, tính trên kỳ này `[from, to]`. `params` luôn đủ ba mảng `group_codes`, `supply_item_ids`, `dates` (rỗng khi luật không
dùng); số tiền không lặp vào `params` vì FE đã có ở `current`/`previous`. Ngưỡng so bằng số nguyên: R1 bật khi
`(trước − nay) × 10 ≥ trước`, R2 khi `(trước − nay) × 5 ≥ trước`, đúng 10% / 20% là bật. R3 so `days_left` bằng số hữu tỉ, thiếu
`days_left` thì không bật. R4: *khai gần nhất* = dòng `workers_present_declaration` của ngày có `created_at` muộn nhất, trùng thì
`id` lớn hơn; ngày có số tối thiểu mà **chưa ai khai** thì R4 không bật — máy không đoán là thiếu người. R5 gồm cả hôm nay như
chữ của điểm 9.

**Sửa đổi 2026-12-04** (Claude Code, `TQ-14`; chủ repo chọn *"Thêm bảng từng ngày"* khi nghiệm thu `TQ-13`, hình mảng là thiết kế
của Claude): phản hồi thêm `staffing_days` ở cấp trên — mỗi ngày bán của kỳ này `[from, to]` một dòng, tăng dần, đúng `days`
dòng: `{sale_date, minimum_workers, declared_workers}`. Nguồn là **chính** truy vấn R4 · R5 đọc (số tối thiểu của
`daily_minimum`, khai gần nhất như sửa đổi trên), nên bảng FE bày và luật không thể lệch nhau. Không đặt / chưa khai ⇒ `null`,
không phải 0. Không thêm phép tính nào; chỉ đọc. FE bày bảng trong khối `ky-nguoi-lam` làm căn cứ của R4 · R5.

## ADR-150 — Trang Nhân viên: giờ đến là mốc tuỳ chọn trên ô công, ngày bắt đầu là một cột của người, đánh giá và ghi chú là hai bảng riêng chỉ chủ quán đọc, sáu nhóm cửa mới đều lớp chủ quán

**Status:** **Đã chốt** 2026-12-03 — Claude Code thiết kế ở `NV-01` (mức **L3**, lane `work/backlog_done/backlog_NV.md`); chủ repo duyệt
cùng ngày trong câu hỏi có sẵn phương án, chọn *một đánh giá mỗi kỳ, sửa được* (điểm 3) và *huỷ ô công rồi tick lại* (điểm 1).
Bốn lời nền là lời chủ repo ở `master_plan/shop-facts.md` §8.7 *Lượt 2026-12-03* (đóng U-129, U-130). Mọi điểm dưới là
thiết kế của Claude, chưa phải lời chủ quán.

**Context:** Bản mẫu `docs/product/4-fe/thiet_ke/chu_quan/nhan-vien/nhan-vien.html` (T-393) bày danh sách và hồ sơ nhân viên.
Database có `attendance_day` (ADR-072), `staff_advance` và `holiday_bonus` (ADR-073), `training_record`, `assigned_task`,
nhưng hợp đồng 0.86.0 **không có cửa** chấm công, tạm ứng hay thưởng (`master_plan/AD_BE_master_plan_banh_cuon_ba_thanh.md`:
*lát đã dựng mà chưa trang nào cần*). Không có chỗ lưu giờ đến, ngày bắt đầu, đánh giá hay ghi chú.

**Decision:**

1. **Giờ đến: cột `attendance_day.arrived_at timestamptz NULL`** (QD-30, hậu tố `_at`). Chỉ ghi lúc tick; ô cũ giữ `NULL`.
   Vai ghi **không** có quyền `UPDATE` cột này: ghi sai giờ thì huỷ ô (ghi chú bắt buộc, ADR-072 điểm 4) rồi tick lại — giữ
   một đường sửa duy nhất có vết. Backend (tầng 3) từ chối `arrived_at` không rơi vào `work_date` theo múi giờ quán hay ở
   tương lai, mã `invalid_request`, `field = arrived_at`; database không xét vì phép đổi múi giờ không bất biến.
2. **Ngày bắt đầu: cột `person.start_date date NULL`** (hậu tố `_date` như `work_date`; QD-03 cấm `_on`). `NULL` = chủ quán
   chưa nhập; FE không thay bằng `created_at`. Backend từ chối ngày sau hôm nay. Vai ghi được cấp `UPDATE (start_date)`; vết
   bằng `record_revision_capture` của `person` (QD-52). **Không** thêm số điện thoại (lời 2026-12-03 điểm 3).
3. **Bảng `staff_review`** — một đánh giá của chủ quán cho một người một kỳ: `worker_person_id` → `person`; `period_code`
   `day|week|month`; `period_start_date` — ràng buộc kiểm: `week` ⇒ thứ Hai (`isodow = 1`), `month` ⇒ mùng 1; `rating_code`
   `good|ok|needs_work` (*Tốt · Đạt · Cần cố gắng*); `remark` chữ, `NULL` được, có thì không trắng; người viết `person_id`,
   `created_at`, `hidden_at`, `hidden_by_person_id` theo khuôn `training_record`. **Một đánh giá sống mỗi người mỗi kỳ**
   (chỉ mục duy nhất trên `(worker_person_id, period_code, period_start_date) WHERE hidden_at IS NULL`); sửa mức và nhận xét
   tại chỗ có vết, không xoá. Ba loại kỳ độc lập: một ngày trong tuần có đánh giá ngày lẫn đánh giá tuần là bình thường.
4. **Bảng `staff_note`** — sổ ghi chú: `worker_person_id`, `body` không trắng, `person_id`, `created_at`, `hidden_at`,
   `hidden_by_person_id`. Thêm và ẩn; **không sửa** (bản mẫu chỉ có Ẩn), ghi lại là một dòng mới.
5. **Cửa chấm công**, gói mới `chamcong`: `GET /attendance-days?from&to[&worker_person_id]` (khoảng ≤ 62 ngày, gồm ô đã huỷ
   kèm ghi chú và người huỷ); `POST /attendance-days` `{worker_person_id, work_date, arrived_at?}`; `POST
   /attendance-days/{attendance_day_id}/cancellation` `{cancel_note}`. Từ chối: trùng ô sống (`attendance_day_one_live_per_worker_day_key`)
   ⇒ `attendance_day_already_ticked` (409); ngày đã báo nghỉ (`attendance_day_on_leave_check`, nay `unreviewed`) ⇒
   `attendance_day_on_leave` (409); huỷ ô đã huỷ ⇒ `attendance_day_not_live` (409); người là chủ quán ⇒ `invalid_request`.
6. **Cửa hồ sơ và ngày bắt đầu**, gói mới `nhanvien`: `GET /staff-profiles` — mỗi người không phải chủ quán: `person_id`,
   `display_name`, `start_date`; `PUT /people/{person_id}/start-date` `{start_date: date|null}`. `Person` và `GET /people`
   **giữ nguyên** (nhiều màn và vai trạm đang dùng; ngày bắt đầu là thông tin của chủ quán).
7. **Cửa đánh giá và ghi chú**, gói `nhanvien`: `GET /staff-reviews?worker_person_id[&period_code]`, `POST /staff-reviews`,
   `PUT /staff-reviews/{staff_review_id}` `{rating_code, remark}`, `POST /staff-reviews/{staff_review_id}/hiding`; `GET
   /staff-notes?worker_person_id`, `POST /staff-notes`, `POST /staff-notes/{staff_note_id}/hiding`. Trùng kỳ ⇒
   `staff_review_period_taken` (409); kỳ sai thứ Hai / mùng 1 ⇒ `invalid_request`, `field = period_start_date`.
8. **Cửa đọc tạm ứng và thưởng**, gói `nhanvien`: `GET /staff-payments?worker_person_id&from&to` ⇒ `{advances: [{staff_advance_id,
   amount_vnd, paid_date, approver_person_id}], holiday_bonuses: [{holiday_bonus_id, amount_vnd, paid_date}]}`, xếp theo
   `paid_date` rồi id. **Không tổng**, không cửa ghi (cách đọc 6 của sổ NV; C26 · C33 còn mở). *Sửa 2026-12-25 (`T-563`):* thưởng có cửa ghi, cửa sửa và
   thêm `spread_days` (ADR-182 điểm 6); tạm ứng vẫn chỉ đọc.
9. **Quyền: mọi cửa ở điểm 5–8, kể cả đọc, lớp chủ quán (`authz.NeedOwner`)** — lời *chỉ chủ quán xem* (điểm 2, 4 của lượt
   2026-12-03), C34 (*chỉ chủ quán xem bảng lương*) và §8.7 (*chủ quán tick hết*). Mỗi cửa một dòng ma trận ở
   `docs/product/3-be/02-vai-va-quyen.md`. **Không** thêm mệnh đề `I-0xx` mới: quyền đọc là luật cửa, test `owner_only` của
   từng cửa đọc giữ nó (NV-05…NV-08).
10. **Số máy đếm** trong hồ sơ đọc dòng `staff` của `GET /owner-period-summary` (ADR-149 điểm 5); không cửa đếm thứ hai.
    **Cần đào tạo** = ghi nhận `training_record` sống mới nhất của người ấy có `rating_code = not_yet` (cách đọc 3 của sổ NV),
    FE tính từ `GET /training-records?trainee_person_id=`; không cột mới.

**Consequences:** hai migration (NV-03 hai cột, NV-04 hai bảng), hai gói backend mới, 13 đường gọi mới, bốn mã lỗi mới, hợp
đồng tăng version ở từng bước. Sửa giờ đến phải qua huỷ rồi tick lại — thêm một thao tác, đổi lại không có đường sửa không
lý do. Đánh giá một-mỗi-kỳ nghĩa là đổi ý thì sửa, lịch sử đổi nằm ở vết chứ không ở danh sách.

**Applies to:** `NV-01`…`NV-13` · ADR-072 · ADR-073 · ADR-105 · ADR-149 · QD-03 · QD-30 · QD-50 · QD-52 · `master_plan/shop-facts.md`
§8.7.

**Sửa đổi 2026-12-04** (Claude Code, `NV-05`; thiết kế hợp đồng, không phải lời chủ quán — không đổi quyết định): làm rõ điểm 5.
Huỷ một ô công không có ⇒ `attendance_day_not_found` (404), cùng khuôn `*_not_found` của các cửa khác; mã thứ năm ngoài bốn mã
ở *Consequences*. Người được tick là chủ quán ⇒ `invalid_request`, `field = worker_person_id`. Đọc xếp theo `work_date` rồi id,
gồm cả ô đã huỷ (FE cần dấu huỷ để hiện). Tick cho `work_date` sau hôm nay của quán **chưa quyết** — cửa để database xét như
hiện có, test không chạm.

**Sửa đổi 2026-12-24** (Claude Code, `TQ3-17`): điểm 1 vẫn đúng cho giờ **đến**. Giờ **về** là cột thứ hai của ô công, ghi thêm và sửa được có lý do mà không phải
huỷ ô — **ADR-182** điểm 2.

**Sửa đổi 2026-12-05** (Claude Code, `NV-07`; thiết kế hợp đồng, không phải lời chủ quán — không đổi quyết định): làm rõ điểm 7.
Ngoài `staff_review_period_taken` thêm bốn mã theo khuôn `training_record_*`: `staff_review_not_found`, `staff_note_not_found`
(404), `staff_review_hidden`, `staff_note_hidden` (409, sửa hay ẩn một dòng đã ẩn). Hai cửa đọc nhận thêm `include_hidden`
(`true|false`, mặc định chỉ dòng sống). Đánh giá xếp `period_start_date` giảm dần rồi id giảm dần; ghi chú mới nhất trước.
Người được đánh giá hay ghi chú là chủ quán ⇒ `invalid_request`, `field = worker_person_id`. Sửa và ẩn đặt lý do vết cố định
do backend (QD-52).

**Sửa đổi 2026-12-29** (Claude Code, `TKY-16`, theo ADR-186 điểm 10): làm rõ điểm 1. Cửa và cách tính đứng nguyên, chỉ đổi nơi bày: tuần, tháng không còn khối riêng ở Quản lý hôm nay.
Đề xuất R1–R6 và *Số người từng ngày* ở trang Tổng kết, chỉ khi xem tuần hay tháng đang chạy, vì cửa này không nhận ngày lịch sử. Số máy đếm của từng người theo tuần, tháng ở hồ sơ trên trang Nhân viên.

---

## ADR-151 — Khách chưa đăng nhập đọc lại đơn web đặt trên chính máy mình bằng `submission_code` máy đã sinh, qua một cửa tra công khai chỉ mở kênh delivery · pickup

**Status:** **Đã chốt** 2026-12-05 — Claude Code thiết kế ở `T-403` (mức **L2**). Lời nền: chủ repo 2026-12-04, sau ảnh thanh tab
ở `/khach/dang-nhap`, *"không cần đăng nhập cũng có thể vào xem đơn đã đặt được"*; hỏi lại cách nhận ra đơn, chủ repo chọn
**"Đơn đặt trên máy này"** (trình duyệt giữ một mã bí mật của đơn; đổi máy hay xoá dữ liệu trình duyệt thì mất; người khác không
xem được), bác tra theo số điện thoại và chỉ mời đăng nhập. Mọi điểm dưới là thiết kế của Claude, chưa phải lời chủ quán.

**Context:** `/khach/don` đọc `GET /customer-accounts/current/orders` (ADR-131), không phiên ⇒ 401 ⇒ chuyển đăng nhập. Đơn web
ẩn danh vẫn được tạo (`POST /online-orders`, cookie thiếu thì `customer_account_id` rỗng — I-035). Mỗi đơn web đã mang
`sales_order.submission_code`: UUID chữ thường do máy khách sinh (`crypto.randomUUID()`), backend kiểm đúng dạng, giữ duy nhất
(`sales_order_submission_code_key`), **không cửa nào trả ra**, và gửi lại cùng mã đã trả lại đơn cũ — tức mã đã là chìa khoá của
riêng máy gửi. Kênh `delivery` · `pickup` chỉ cửa đơn web tạo (`handler.go` `docNgoaiBan`; migration chỉ cho đơn hai kênh ấy
gắn tài khoản khách).

**Decision:**

1. **Mã đọc là chính `submission_code`.** Không cột, không migration, không mã thứ hai. Máy khách đã giữ mã từ lúc gửi.
2. **Cửa `POST /online-orders/lookup`**, `security: []`, lớp công khai. Thân `{ submission_codes: [UUID…] }`, 1…50 phần tử, mỗi
   phần tử đúng dạng `submissionPattern` của cửa tạo đơn; sai ⇒ 400 `invalid_request`, `field = submission_codes`. POST để mã
   không nằm trên URL hay log truy cập. Cửa **không đọc** cookie khách hay phiên người làm.
3. **Chỉ trả đơn kênh `delivery` · `pickup`** có `submission_code` nằm trong danh sách; đơn QR, quầy, điện thoại không bao giờ ra,
   dù mã khớp. Mã không khớp bị bỏ qua lặng lẽ — 200 với danh sách ngắn hơn, không phân biệt *không có* với *không được xem*.
4. **Hình trả** `{ orders: [...] }`, mỗi phần tử **đúng hình** một đơn của `CustomerOrders` (sales_order_id, created_at,
   channel_code, status, total_vnd, lines) — tách thành schema có tên dùng chung, không nhân bản. **Không** mang
   `submission_code`, số điện thoại, địa chỉ hay tài khoản. Xếp `sales_order_id` giảm dần. Tiền là số backend đã ghi.
5. **FE giữ tối đa 50 mã** trong `localStorage` của máy, mới nhất trước, chỉ ghi sau khi `POST /online-orders` trả 201 hoặc
   200; mã cũ hơn rơi khỏi danh sách. `/khach/don`: có phiên ⇒ như cũ (đơn của tài khoản); 401 ⇒ **không** chuyển đăng nhập
   nữa mà đọc cửa tra bằng mã trên máy, kèm câu mời đăng nhập để xem đơn của tài khoản; không có mã ⇒ trạng thái rỗng. Cửa
   tra lỗi giữ bản cũ kèm mốc và Đọc lại như mọi màn khách.
6. **Không làm ở đây:** lượt gọi QR (U-106 đang mở; trang Theo dõi món đã có — ADR-148), gộp đơn trên máy vào tài khoản khi
   đăng nhập, xoá mã khi đăng xuất. Ba điều này cần lời chủ repo trước khi làm.

**Rejected alternatives:**
- *Mã đọc riêng sinh ở backend, lưu băm* — an toàn ngang (UUID 122 bit ngẫu nhiên, không lộ), thêm migration, cột và một mã nữa
  phải giữ trên máy; không được gì thêm.
- *Tra theo số điện thoại* — chủ repo bác: ai biết số là đọc được đơn và địa chỉ người khác.
- *`GET` với mã trên query* — mã lọt vào log truy cập và lịch sử trình duyệt.

**Consequences:** Ai cầm được mã của một đơn web đọc được món, trạng thái và tổng của đơn ấy (không liên hệ) — đúng bằng người
đã gửi đơn. Bất biến **I-047** giữ điều này ở tầng 3.

**Applies to:** `T-403` · ADR-131 · ADR-148 · I-035 · I-047 · U-106 · `docs/product/3-be/openapi.yaml` · `docs/product/3-be/02-vai-va-quyen.md` ·
`docs/product/4-fe/01-khung-fe.md` §2 dòng `/khach/don`

## ADR-152 — Trang chủ quán nhìn gọn theo bảy nguyên tắc đo được; màu nhấn cam thành token; bốn component dùng chung cho điện thoại

**Status:** **Đã chốt** 2026-12-09 — chủ repo đồng ý (*"tôi đông ý tiếp tục làm"*) sau khi xem hai bản đề xuất:
`docs/product/4-fe/thiet_ke/chu_quan/triet-ly-thiet-ke.html` (T-414) và
`docs/product/4-fe/thiet_ke/styke/component-dung-chung.html` (T-413). Claude đọc lời đồng ý là đồng ý mọi điểm hai bản **đã
đề xuất cụ thể**. Ba câu hai bản chỉ hỏi mà không đề xuất thì giữ hiện trạng; đó là suy luận của Claude, không phải lời chủ
repo, xem điểm 8. Mức **L2**: đổi luật giao diện của mọi trang chủ quán.

**Context:** Chủ repo muốn trang chủ quán *"gọn gàng và sạch sẽ dễ nhìn"*, ưu tiên điện thoại. Trước ADR này chỉ có §6 hàng
*Bề rộng điện thoại* của `docs/product/4-fe/01-khung-fe.md` (T-409). Thang chữ, thang lề và vùng chạm nằm rải trong lớp
Tailwind của từng màn. Bản đo T-411 thấy nút cao 24–36 px và mục điều hướng 36 px. Bản đo T-413 thấy mã màu cam
`#EA6A0C`/`#FF7A1A` viết thẳng ở nhiều file, trái ADR-102 điểm 5.

**Decision:**

1. **Việc trước số.** Trên mỗi trang chủ quán, việc cần xử lý (cờ, cảnh báo, việc chờ) đứng trước khối số liệu.
2. **Chữ năm bậc.** Cỡ chữ do màn đặt chỉ lấy `text-sm` 14/20 · `text-base` 16/24 · `text-xl` 20/28 · `text-2xl` 24/32 ·
   `text-3xl` 30/36. Cỡ riêng của primitive shadcn (vd `Badge` `text-xs`) giữ nguyên theo ADR-100. Ô nhập trên điện thoại giữ
   16 px.
3. **Lề năm bậc.** Padding, gap và `space-*` do màn đặt chỉ lấy 4/8/12/16/24 px (`1`·`2`·`3`·`4`·`6`). Hai lớp chung
   `leChu` và `theSatMep` giữ nguyên.
4. **Màu có nghĩa.** Nền, thẻ và chữ dùng token trung tính. Màu báo (`destructive` hay màu nhấn) chỉ dành cho trạng thái cần
   chú ý, và luôn đi kèm chữ. Gọn không có nghĩa là xoá tín hiệu cảnh báo. Mã màu viết thẳng không được thêm mới.
5. **Một kiểu thẻ.** Dùng `Card` shadcn phẳng, không bóng. Dưới `sm` dùng `theSatMep`; từ `sm` bo và viền như primitive.
6. **Chạm đủ rộng.** Điều khiển chính trên trang chủ quán phải có hộp chạm ≥ 44 CSS px (`min-h-11`) ở mọi bề rộng: nút, ô
   nhập, mục điều hướng, nút trong hàng. Lớp này đặt ở nơi dùng hoặc trong component tầng 2; **không** sửa size của primitive
   (ADR-100). Mốc 44 px lấy theo Apple HIG, chỉ là tham khảo ngoài.
7. **Gọn mà đủ dòng.** Làm gọn chỉ đổi cách bày: không bớt dòng, không đổi thứ tự backend, không gộp hay ẩn khối nghiệp vụ.
   Muốn bỏ hay gộp khối phải hỏi chủ repo trước.
8. **Giữ hiện trạng ở ba câu chưa có đề xuất** (suy luận của Claude): khối Tổng quan không gộp, lề cộng dồn 48 px từ `sm`
   giữ nguyên, bản mẫu `tong_quan/tong-quan.html` không sửa theo code.
9. **Màu nhấn cam thành token.** Thêm cặp token `--brand` (sáng `#EA6A0C`, tối `#FF7A1A`, đúng hai mã đang có) vào
   `fe/src/app/globals.css` (`:root`, `.dark`, `@theme`). Mọi nơi đang viết thẳng hai mã ấy chuyển sang token.
10. **Bốn component tầng 2** ở `fe/src/components/shared/`. Tên lấy theo bản T-413: `KhoiTrangThaiDoc` (tải lần đầu / lỗi +
    Đọc lại / rỗng, theo §6), `BoChonLocCham` (nhóm nút chọn có `aria-pressed`), `ThanhHanhDongDay` (nút của form dài),
    `DongDanhSachDiDong` (dòng thay bảng dưới `sm`). Mỗi cái làm cùng lượt với **hai** màn đầu dùng nó (ADR-102 điểm 8) và
    thêm dòng §4 cùng lượt.

**Rejected alternatives:**
- *Sửa size mặc định của `Button`/`Input` lên 44 px* — sửa tay primitive, trái ADR-100. Nó còn đổi cả trang khách vốn có mẫu
  riêng (`style.md`).
- *Giữ cam dưới dạng biến cục bộ của từng màn* (`--vh-accent`, `--sp-accent`, …) — cùng một màu khai ở nhiều chỗ, đổi một
  chỗ là lệch.

**Consequences:** Màn chủ quán đang có sẽ được sửa từng màn theo checklist của T-414. Màn mới làm theo ngay. Chữ, lề và vùng
chạm thành phép kiểm mắt người của skill `fe-nhat-quan` (U4, U8); máy chưa chặn.

**Applies to:** T-413 · T-414 · ADR-100 · ADR-102 · `docs/product/4-fe/01-khung-fe.md` §4, §6 hàng *Nhìn gọn (chủ quán)*

**Sửa đổi 2026-12-23** (Claude Code, `T-531`; lời chủ repo ở `T-530`): điểm 1 *Việc trước số* **không** áp cho `/chu-quan` (từ 2026-12-24 là `/chu-quan/hom-nay`, `T-555`). Trang ấy bỏ khối
việc gom ở đầu trang, mỗi khối tự báo bằng nhãn cạnh tên khối — **ADR-175**. Các trang chủ quán khác giữ điểm 1.

**Sửa đổi 2026-12-09** (Claude Code, `YEUTHICH-02`; chủ repo chọn *"Đổi --brand cả app"* trong câu hỏi có hai phương án):
điểm 9 đổi mã sáng của `--brand` từ `#EA6A0C` sang cam đậm `#C2410C`, như bản thiết kế
`docs/product/4-fe/thiet_ke/styke/yeu-thich-ui-ux-pro-max.html`. Lý do: chữ trắng trên `#EA6A0C` chỉ khoảng 3.2:1, dưới
mức 4.5:1 cho chữ thường; trên `#C2410C` khoảng 5.2:1. Một token cho cả app, không thêm token thứ hai (phương án bị bỏ:
giữ `--brand` và thêm token nút đậm — hai token phải nhớ chọn đúng). Nút mở trợ lý chat (`o-chat-khach.tsx`) đang viết
thẳng `#EA6A0C` chuyển sang token cùng lượt. **Chưa quyết** (suy ra của Claude, không phải lời chủ repo): mã tối
`#FF7A1A` với chữ trắng chỉ khoảng 2.6:1; lời chọn này chỉ nói về chế độ sáng.

**Sửa đổi 2026-12-11** (Claude Code, T-450; chủ repo yêu cầu *mọi giá trị thiết kế có tên và nằm một chỗ*): một nguồn và máy
chặn màu.
(a) `fe/src/app/globals.css` thêm bốn cặp token theo kiểu shadcn, giá trị sáng / tối, tương phản đo theo WCAG:
`--brand-foreground` (chữ trên `--brand`; `oklch(0.985 0 0)` 4,96:1 / `oklch(0.205 0 0)` 6,87:1 — đúng giá trị
`--primary-foreground` mà Yêu thích và Vận hành đang mượn, nên đổi sang không đổi màu thấy được), `--brand-soft` +
`--brand-soft-foreground` (nền nhấn nhạt cho huy hiệu và báo cần chú ý; `#FDECDC`/`#9A3412` 6,34:1 · `#3A2A18`/`#FF7A1A`
5,28:1), `--success` + `--success-foreground` (báo ổn; `#15803D` 5,02:1 trên nền · `#4ADE80` 11,36:1; chữ trên nó trắng 5,02:1
· `#052E16` 8,55:1), `--overlay` + `--overlay-foreground` (lớp phủ trên ảnh `#000000A6`, chữ trắng ≥ 7:1). Không đổi giá
trị token nào có sẵn.
(b) Thang chữ điểm 2 và bước lề điểm 3 luôn có trong `:root` qua `@theme static` (tên và giá trị của Tailwind, chỉ khai lại):
CSS thường dùng `font-size: var(--text-sm); line-height: var(--text-sm--line-height)` và `calc(var(--spacing) * N)`, N ∈
1·2·3·4·6. Không đặt tên lề mới.
(c) Điểm 4 *mã màu viết thẳng không được thêm mới* thành luật máy: `scripts/check-fe-rules.sh` luật `ma-mau` đỏ với hex,
`rgb()`/`hsl()`/`oklch()`… có số, tên màu CSS trong file `.css`, lớp Tailwind màu cứng, ở file dưới `fe/src/` trừ
`globals.css` và test; `color-mix()` chỉ trộn token không bị bắt. File còn nợ nằm trong `scripts/check-fe-rules.ignore`, mỗi
dòng một file kèm lát dọn; dòng hết khớp thì đỏ. Cỡ chữ, lề, bo góc, bóng, thời gian chuyển động chưa bị máy chặn.
**Chưa quyết** (suy ra của Claude): luật áp cả file của trang khách (`/ban`, Yêu thích, Giới thiệu) vì ADR-102 điểm 5 áp cho
mọi màn; thang chữ và thang lề của điểm 2 · 3 vẫn chỉ nói trang chủ quán. Các trang đang chữ trắng trên `#FF7A1A` ở chế độ tối
(2,61:1) sẽ đổi sang chữ tối khi dọn — đổi màu thấy được, cần chủ repo xem ở lát dọn.

**Lời chủ repo 2026-12-11** (sau báo cáo T-450): *"đồng ý hãy tiếp tục"* — duyệt chín lát dọn T-451…T-459. Trang Khoản chi
theo nút sáng/tối như mọi trang chủ quán (chọn *"Theo nút sáng/tối"*), dù bản thiết kế `khoan-chi.html` chỉ có nền tối. Claude
đọc lời đồng ý là cũng chấp nhận chữ tối trên cam ở chế độ tối (`--brand-foreground`) — suy luận, chủ repo sửa nếu sai.

**Sửa đổi 2026-12-17** (Claude Code, T-454; chủ repo chọn hướng *thêm token bóng đổ* Claude đề xuất 2026-12-17 —
*"hãy làm theo đề xuất của bạn tiếp tục"*): `fe/src/app/globals.css` thêm `--shadow: #000000` ở `:root` và `.dark` — màu gốc
của bóng đổ, giống nhau hai chế độ như bóng đang có. Bóng trong CSS thường viết
`color-mix(in srgb, var(--shadow) N%, transparent)`, N là độ đậm cũ; hình bóng (lệch, nhoè) không thành token ở đây.
Không mượn `--overlay`: token ấy là lớp phủ trên ảnh, đổi nó không được kéo theo bóng. Không đổi giá trị token nào có sẵn.

## ADR-153 — Trang gọi món QR: cửa theo dõi bàn trả thêm danh sách lượt, huy hiệu *Đang mở* đọc từ chính phép xét nhận đơn của server, thông tin quán tĩnh là hằng số FE một chỗ

**Status:** **Đã chốt** (2026-12-09, Claude Code viết ở `QR-01`, mức **L3**; chủ repo duyệt cùng ngày khi chọn *"Thêm cửa
backend"* cho huy hiệu *Đang mở* và *"Đủ như thiết kế"* cho ngăn *Theo lượt* trong câu hỏi có sẵn phương án).

**Context:** Bản thiết kế `docs/product/4-fe/thiet_ke/styke/ban-qr-ui-ux-pro-max.html` (chủ repo *chốt ý tưởng* 2026-12-09,
lane `work/backlog_done/backlog-qr.md`) có ba khối mà dữ liệu hiện nay không nuôi được: ngăn *Theo lượt* (mỗi lượt gọi một giờ, một nhãn
*Bếp đã làm xong · Bếp đang làm · Chờ quầy duyệt*, các dòng và tiền của lượt), huy hiệu *Đang mở*, và ngăn *Giới thiệu quán*
(giờ, wifi, gọi ship, Zalo, giờ nhận ship). `GET /qr-codes/{code}/progress` (ADR-148) trả `lines` và `pending_lines`
**phẳng**, không mốc, không trạng thái mỗi lượt. Không có cửa công khai nào nói quán đang nhận đơn; FE chỉ biết khi bị từ
chối `order_intake_paused` · `outside_selling_hours` · `shop_not_seeing_orders` lúc gửi. `01-khung-fe.md` §2 cấm suy ngày bán
hay giờ bán từ đồng hồ máy khách.

**Decision:**

1. **Một lượt = một đơn của phiên chưa huỷ.** `TableProgressSession` thêm trường bắt buộc `rounds` (mảng, rỗng là `[]`), theo
   `created_at` rồi id đơn **tăng dần** — FE tự đảo để lượt mới nhất lên trên. Mỗi phần tử:
   - `round_no` — số thứ tự 1, 2, 3… trong mảng này (không phải id đơn; không lộ id);
   - `created_at` — mốc tạo đơn (`Instant`), FE hiện giờ Việt Nam;
   - `status` — enum `awaiting_counter` (chưa duyệt) · `in_kitchen` (đã duyệt, còn ít nhất một việc trạm `pending`) ·
     `kitchen_done` (đã duyệt, không còn việc `pending`; việc `cancelled` · `discarded` không tính);
   - `lines` — `PriceLine[]` của đơn, cùng hình và cùng nguồn với `lines` / `pending_lines` hiện nay;
   - `total_vnd` — tổng `line_total_vnd` các dòng của lượt.
   Đơn huỷ **không** hiện (giống `lines` hiện nay). Hai trường phẳng `lines` · `pending_lines` **giữ nguyên** để
   `/ban/[ma]/theo-doi` không đổi; phép kiểm: tổng `total_vnd` các lượt khác `awaiting_counter` = `lines_total_vnd`, và nối
   `lines` của các lượt `awaiting_counter` = `pending_lines`. Không thêm người, bàn khác hay lịch sử đem ra — luật điểm 5 của
   ADR-148 giữ nguyên. Thêm trường là đổi **cộng thêm** ⇒ hợp đồng tăng bậc phụ (0.92.0 → 0.93.0).
2. **Huy hiệu *Đang mở* đọc từ server, không từ đồng hồ máy.** Một cửa đọc công khai mới `GET /order-intake/status`
   (không cần phiên, không ghi) trả `{accepting_orders: boolean, reason: null | "order_intake_paused" |
   "outside_selling_hours" | "shop_not_seeing_orders", read_at}`. Nó gọi **chính** hàm `xetNhanDon` của gói `don` với kênh
   `qr_table` trong một giao dịch chỉ đọc, rồi đổi lỗi trả về thành `reason` — một phép xét cho cả đường gửi lẫn đường đọc,
   nên huy hiệu không thể nói *mở* trong khi gửi bị từ chối (cùng mốc thì cùng kết quả). Thứ tự ưu tiên vì thế là thứ tự
   của `xetNhanDon`: tạm dừng thắng giờ bán (shop-facts §6.8), rồi ngoài giờ, rồi quán mù. Lý do là mã đã có trong
   `ErrorCode`, không thêm tên mới. FE đọc lại theo nhịp kéo đang có của trang (không thêm SSE cho khách).
3. **Thông tin quán tĩnh là hằng số FE, đúng một chỗ:** giờ bán, hotline, wifi (tên, mật khẩu), Zalo, giờ nhận ship, địa
   chỉ nằm cạnh `SHOP_ADDRESS` · `SHOP_OPENING_HOURS` trong `fe/src/lib/seo.ts`, chép từ `master_plan/shop-facts.md` §1 kèm
   ghi chú trỏ về đó. Ngăn *Giới thiệu quán*, `/gioi-thieu`, SEO và hai câu `CAU_TAM_DUNG` (đang chép hotline hai lần ở
   `fe/src/app/ban/mau-khach.ts` và `fe/src/app/ban/_components/loi-khach.ts`) đọc từ chỗ ấy — gộp ở QR-10.
4. **Lớp quyền.** Cả hai đường ở điểm 1 · 2 là **đường đọc công khai**, không phải cửa ghi, nên không thêm dòng vào ma trận
   cửa × lớp; `docs/product/3-be/02-vai-va-quyen.md` thêm một câu văn xuôi cho `GET /order-intake/status` (như các câu
   *cửa đọc* đã có ở file ấy) cùng bước QR-03. Đường progress giữ lớp cũ: mã phải hiện hành (`I-023`).

**Rejected alternatives:**
- *Suy *Đang mở* từ đồng hồ máy khách và hằng số giờ bán.* Trái `01-khung-fe.md` §2, và nói sai khi chủ quán bấm tạm dừng —
  đúng lúc khách cần biết nhất.
- *Bỏ huy hiệu, chỉ hiện giờ tĩnh `6:00–11:00`.* Rẻ nhất, nhưng bản thiết kế đã chốt có huy hiệu; giữ làm đường lùi nếu chủ
  repo không muốn thêm cửa.
- *Viết lại phép xét giờ bán · tạm dừng trong cửa đọc mới.* Hai bản của một luật sẽ lệch; gọi chung `xetNhanDon` thì không.
- *Thay `lines` · `pending_lines` bằng `rounds`.* Gọn hơn nhưng là đổi phá vỡ `/theo-doi`; để dành khi FE thôi dùng hai trường.
- *Cửa đọc thông tin quán từ database.* Chưa có màn nào cho chủ quán sửa wifi hay giờ; thêm bảng là xây trước nhu cầu.

**Consequences:** QR-02 là L2 trong gói `tongquan` (truy vấn lượt theo phiên, test hai lượt một duyệt một chờ). QR-03 là L2 ở
gói `don` (tách `xetNhanDon` thành dùng được trong giao dịch chỉ đọc, test bốn ca: mở, tạm dừng, ngoài giờ, quán mù). Còn
mở, không chặn ADR này: chữ của huy hiệu khi **không** nhận đơn (đề xuất ở QR-10: *Tạm dừng nhận đơn* / *Ngoài giờ bán*,
chủ repo chọn lúc ấy). Câu đơn giao 07:00–09:00 đã có lời cùng ngày (*vẫn nhận, báo giao sau 9h* — shop-facts §1); câu báo
ấy trên `/dat-mon` là việc **T-428**, ngoài lane QR; trang QR chỉ hiện giờ nhận ship.

**Applies to:** `QR-01` · `QR-02` · `QR-03` · `QR-10` · `QR-11` · ADR-148 · ADR-097 · I-023 · `master_plan/shop-facts.md` §1,
§6.8 · `docs/product/4-fe/01-khung-fe.md` §2.

**Sửa đổi 2026-12-10** (Claude Code, `T-428`, mức L2; theo lời chủ repo 2026-12-09 *"Vẫn nhận, báo giao sau 9h"* ở
`master_plan/shop-facts.md` §1 dòng *Giờ nhận ship*; phần dưới đây là thiết kế của Claude, không phải lời chủ repo):
`IntakeStatus` thêm trường bắt buộc `delivery_deferred: boolean` — `true` khi giờ quán của `read_at` nằm trong
**[07:00, 09:00)**, khung quán không đi ship. Luật giờ đặt ở file SQL `hoan_giao.sql` của gói `ngayban` (`HoanGiao`), cạnh
`ngoai_gio.sql`, cùng phép đổi múi giờ theo phiên kết nối; test đọc hai mốc từ dòng *Giờ nhận ship* của shop-facts, không gõ
lại số. Trường **độc lập** với `accepting_orders` (chỉ nói giờ, không nói kênh): không chặn, không đổi lời từ chối nào, đơn
giao trong khung vẫn được nhận. `/dat-mon` đọc cửa này lúc mở trang, khi quay lại cửa sổ và mỗi 60 giây; `true` thì hiện một câu
báo phía trên phiếu (không trong `PhieuKhach` dùng chung với trang QR), không khoá nút đặt, câu còn đó sau khi gửi xong. Chữ
giờ trong câu đọc từ hằng số `SHOP_DELIVERY_HOURS` ở `fe/src/lib/seo.ts` (điểm 3). Hợp đồng cộng thêm ⇒ bậc phụ.
**Suy ra, chưa phải lời:** đúng 07:00 tính là trong khung, đúng 09:00 là *sau 9h* (ngoài khung); câu chỉ báo cho đơn **web**
— đơn hotline giờ ấy chưa có lời. *Bị bỏ:* báo trong phản hồi gửi đơn (không báo được trước khi khách đặt); suy từ đồng hồ
máy khách (trái `01-khung-fe.md` §2).

## ADR-154 — Mỗi khoá ngoại có chỉ mục đứng đầu bằng một cột của nó hoặc một dòng miễn có lý do; danh sách miễn là file `*.ignore`, phép kiểm là một bước của `db-check`

**Status:** **Đã chốt** (2026-12-09, Claude Code viết ở `T-423`, mức **L1**; chủ repo giao Claude chọn chỗ đặt danh sách miễn —
*"hãy chọn cách nào tốt nhất theo ý của bạn"* — nên phần chọn ấy là của Claude, chưa có lời duyệt riêng).

**Context:** PostgreSQL không tự tạo chỉ mục cho cột khoá ngoại. Bản rà 2026-12-09 theo checklist plugin `database-design`
(`work/proposals/improve/data-base/danh-gia-db-2026-12-09.md`) đếm 108 trên 163 khoá ngoại của schema `shop` không có chỉ mục
nào đứng đầu bằng một cột của khoá. Không xoá cứng (`QD-50`) nên giá khi xoá dòng cha bằng không; giá còn lại là đọc. Hai
lần sửa cùng loại: `T-340` (bảy chỉ mục đường đọc) và `T-422` (chín chỉ mục; câu *việc của tôi* 4 321 → 14 ms trên ba năm
dữ liệu giả) — đủ điều kiện *"đã tốn hai lần"* của `CLAUDE.md` §3.8. Không quy ước hay gate nào buộc khoá ngoại mới tính tới
chỉ mục.

**Decision:**

1. **Luật `QC-19`** (`docs/product/2-db/10-quy-uoc-code.md` §11): mỗi khoá ngoại của schema `shop` có một chỉ mục (kể cả
   duy nhất, từng phần) mà cột đầu là một cột của khoá, hoặc có đúng một dòng `<tên ràng buộc>  # <lý do>` trong
   `scripts/db-check-fk-index.ignore`. Thêm chỉ mục vì một đường đọc thì đo `EXPLAIN (ANALYZE)` có/không trước (khuôn T-340 ·
   T-422); không tự động thêm chỉ mục cho mọi khoá.
2. **Danh sách miễn là file `*.ignore`, không nằm trong file test.** Cùng khuôn `scripts/check-links.ignore` ·
   `check-doc-status.ignore` · `check-phase-boundary.ignore`: mỗi dòng một lý do, dòng hết khớp làm đỏ cho tới khi xoá. Tách
   dữ liệu miễn khỏi code kiểm, và người đọc repo đã quen một khuôn.
3. **Phép kiểm là bước *2b* của `scripts/db-check.sh`**, chạy sau khi migration lên đỉnh, không phải file `db/tests/*.sql`:
   câu SQL chạy trong container không đọc được file của repo. Phần so sánh là hàm thuần `db_check_fk_index_compare` để
   `scripts/db-check.test.sh` test bốn hướng lệch (thiếu dòng, dòng thừa, dòng không lý do, dòng lặp) mà không cần Docker.
4. **"Có chỉ mục" nghĩa là cột đầu của một chỉ mục nằm trong các cột của khoá** — đủ cho câu tìm dòng con theo một cột của
   khoá nhiều cột. Chỉ mục từng phần cũng tính: nó là một lựa chọn đã đo (hai chỉ mục phiên của T-422).
5. **Danh sách đầu** do Claude lập 2026-12-09 từ catalog sau bước 57: 97 khoá, bốn nhóm lý do ghi ở header file miễn. Hai
   nhóm *chưa đo* chỉ dựa vào `grep` câu SQL dưới `be/internal/`, không phải số đo — xét lại trên dữ liệu thật ở `T-425`.

**Rejected alternatives:**
- *Danh sách miễn ngay trong một file `db/tests/*.sql`.* Gọn một chỗ, nhưng lệch khuôn ba gate có `*.ignore`, và trộn dữ liệu
  miễn vào câu kiểm.
- *Chỉ mục cho mọi khoá ngoại.* 97 chỉ mục phần lớn không câu nào đọc; mỗi lần ghi phải cập nhật thêm, và T-422 đã đo được
  trường hợp có chỉ mục còn chậm hơn (tạm ứng, thưởng lễ tết).
- *Một khối `sql` dưới `### QC-19` liệt kê tên miễn trong `VALUES`.* Đặt dữ liệu miễn vào tài liệu quy ước; mỗi lần thêm khoá
  phải sửa owner tài liệu thay vì một file dữ liệu.

**Applies to:** `QC-19` · `T-422` · `T-423` · `T-425` · `QD-50` · `scripts/db-check.sh` · `scripts/db-check.test.sh` ·
`scripts/db-check-fk-index.ignore`.

## ADR-155 — Chữ người gõ có trần độ dài theo năm nhóm; trần đặt ở database bằng CHECK tên `<bảng>_<cột>_length_check`, ánh xạ `invalid_request`, hợp đồng mang `maxLength`

**Status:** **Đã chốt** (2026-12-10, Claude Code viết ở `T-432`, mức **L2**; chủ repo chọn con số *"Theo đề nghị"* 2026-12-10).

**Context:** Lượt rà database thứ ba (`work/proposals/improve/data-base/danh-gia-db-2026-12-09.md` §6, DB-F) đếm 76 cột `text`
không có ràng buộc độ dài; hợp đồng chỉ có `maxLength` ở bốn trường chat; backend chỉ kiểm độ dài câu chat, tin hộp tin, tên
bộ Yêu thích. `sales_order.customer_name` và `sales_order.contact_note` không có CHECK nào. T-431 đã chặn thô thân request quá
64 KiB, nhưng một tên 60 000 chữ vẫn lọt, rồi bị chụp hai lần vào `record_revision` mỗi lần sửa dòng và hiện lên màn quầy.

**Decision:**

1. **Năm nhóm, con số chủ repo chọn 2026-12-10:** tên (người, món, loại, đơn vị mua, nhãn bàn) **100** chữ · số điện thoại
   người gõ tự do **20** · địa chỉ giao **300** · ghi chú, lý do, nhận xét, nội dung việc giao **500** · nội dung hướng dẫn
   đào tạo bằng chữ **5 000**. Thêm một nhóm Claude suy ra, không phải lời chủ repo: **thư điện tử 254** — giới hạn kỹ thuật
   của địa chỉ thư (RFC 5321), không phải quyết định kinh doanh. Xếp *nội dung việc giao* vào nhóm 500 là suy luận của Claude.
2. **"Chữ" là ký tự Unicode, đo bằng `char_length`**, không phải byte — khớp `maxLength` của JSON Schema và
   `utf8.RuneCountInString` mà backend đã dùng.
3. **Trần đặt ở database** bằng một CHECK riêng mỗi cột, tên `<bảng>_<cột>_length_check` (`QC-10`), định nghĩa đúng
   `char_length(<cột>) <= N`. Cột đã có CHECK khác giữ nguyên; trần là ràng buộc thứ hai, để tên từ chối chỉ đúng một lý do.
   Database là lớp duy nhất mọi đường ghi đều qua (cửa, trợ lý chat, nhập tay) — đặt ở đây thì không đường nào lọt.
4. **Mỗi tên mới ánh xạ `invalid_request`** ở `x-constraint-errors` của `openapi.yaml`; không thêm kiểm độ dài vào từng
   handler. Hệ quả có tên: lời từ chối đi qua database **không mang `field`** (khuôn `FromDB` hôm nay). Giao diện tự chặn trước
   bằng `maxLength` của hợp đồng nên người dùng thường không gặp lời này.
5. **Hợp đồng mang `maxLength`** đúng số ở mọi trường thân request ghi vào các cột ấy; tăng phiên bản phụ, sinh lại
   `schema.ts`. Ô nhập ở `fe/` dùng số ấy là việc riêng sau task này.
6. **Quy ước `QD-62`** (`docs/product/2-db/01-quy-uoc-du-lieu.md` §7) giữ luật cho cột về sau: mỗi cột văn bản cho người đọc
   (`QD-60`) có trần độ dài, hoặc được chặn bởi CHECK dạng danh sách giá trị hay biểu thức chính quy có độ dài; phép kiểm chạy
   trong `db-check` như mọi `QD`.
7. **Ngoài phạm vi, có tên:** mã máy sinh mà máy khách gửi (`submission_code` của đơn, báo nghỉ, tin hộp tin) chưa có trần —
   chúng theo `QD-61`, không theo nhóm chữ người gõ; cột chép tên lúc bán (`order_line.item_name`…) được trần 100 vì chép từ
   tên menu đã có trần.

**Rejected alternatives:**
- *Đổi cột sang `varchar(N)`.* Cùng tác dụng nhưng lệch `QC-04` (một vai trò cột một kiểu `text`), đổi kiểu là viết lại bảng,
  và lời từ chối `string_data_right_truncation` không mang tên ràng buộc để ánh xạ.
- *Chỉ kiểm ở backend.* Phải sửa từng handler và từng công cụ ghi của trợ lý chat; đường ghi mới quên kiểm thì lọt.
- *Một CHECK gộp mọi cột của một bảng.* Tên từ chối không còn nói cột nào quá dài.

**Applies to:** `QD-60` · `QD-62` · `QC-04` · `QC-10` · `T-431` · `T-432` · `I-018` · `openapi.yaml` `x-constraint-errors`.

## ADR-156 — Khách tự đổi số · Gmail, tự xoá tài khoản bằng cách dời số và Gmail sang cột *đã xoá*, và giữ tối đa 5 địa chỉ giao ở một bảng riêng

**Status:** **Đã chốt** 2026-12-10 — Claude Code thiết kế (task `T-436`, mức **L3**); chủ repo chọn *"Duyệt như đề
xuất"* trong câu hỏi có sẵn phương án cùng ngày, chọn **(a)** ở điểm 7 và xác nhận mọi chỗ đánh dấu *(lời xác nhận)*
bên dưới. Lời quán: `master_plan/shop-facts.md` §8.8 *lượt bảy* (chủ repo trả lời `U-107`, `U-108`, `U-126`, chọn ba
vế, rồi xác nhận cách đọc). Mọi cơ chế dưới đây là thiết kế của phiên.

**Context:** ADR-131 điểm 3 cho mỗi số, mỗi Gmail đứng **một lần** trong tài khoản khách (`UNIQUE` thường:
`customer_account_phone_key`, `customer_account_email_key`), điểm 6 nhớ **một** bộ giao (`delivery_*` trên
`customer_account`, cửa `PUT /customer-accounts/current/delivery-profile`). Vai ghi `shop_app` hiện **không** có quyền
UPDATE cột `phone`; mọi truy vấn tìm theo định danh (`DinhDanh`: `WHERE phone=$1 OR email=$1`, `:one`) giả định một
định danh chỉ trúng một dòng. `customer_google_identity.google_sub_code` là `UNIQUE` thường. ADR-133 đã có đúng hình
*Gmail đã xác nhận ở `email`, Gmail chờ ở `pending_email` không giữ chỗ*. Lời mới: đổi tên · số · Gmail; xoá tài khoản
mà giữ dòng, ghi đã xoá, số và Gmail đăng ký lại được; tối đa 5 địa chỉ, một cái mặc định.

**Decision:**

1. **Dấu đã xoá = dời số và Gmail sang cột riêng** (chọn **B**, bác **A** ở *Rejected*). `customer_account` thêm
   `deleted_at`, `deleted_phone`, `deleted_email`. Xoá là một giao dịch: `deleted_phone` ← `phone`, `deleted_email` ←
   `email`, rồi `phone`, `email`, `pending_email` ← rỗng, `deleted_at` ← `now()`. Hai `UNIQUE` cũ **giữ nguyên tên và
   hình** — dòng đã xoá không còn giữ số hay Gmail nào ở cột sống, nên số và Gmail ấy tự rảnh cho tài khoản mới, và
   mọi truy vấn tìm theo định danh hiện có (đăng nhập, quên mật khẩu, nút Google, xác nhận Gmail) **tự** không thấy tài
   khoản đã xoá mà không phải sửa câu nào. CHECK mới `customer_account_deleted_check`: chưa xoá ⇒ hai cột `deleted_*`
   rỗng; đã xoá ⇒ `phone`, `email`, `pending_email` rỗng và ít nhất một cột `deleted_*` có giá trị.
   `customer_account_contact_check` thêm vế `deleted_at IS NOT NULL OR …`. Trigger `customer_account_deleted_guard`:
   dòng có `deleted_at` thì **không cột nào sửa được nữa** — *không mở lại được* do database giữ, không do cửa.
   Chủ quán đọc dấu ấy qua `deleted_at` và hai cột `deleted_*` (chỗ hiện cho chủ quán xem: điểm 9).
2. **Nút Google của tài khoản đã xoá cũng rảnh.** `customer_google_identity` thêm `released_at` (ghi một lần, trong
   cùng giao dịch xoá); `customer_google_identity_sub_key` đổi từ `UNIQUE` thường sang chỉ mục duy nhất **có điều kiện**
   `WHERE released_at IS NULL` (giữ tên, nên ánh xạ lỗi không đổi); truy vấn `GoogleAccount` thêm `released_at IS NULL`
   — đây là truy vấn duy nhất tìm theo `sub`. `customer_google_identity_account_key` giữ nguyên: tài khoản đã xoá không
   nối lại. *(Lời xác nhận 2026-12-10: xoá xong, cùng tài khoản Google tạo được tài khoản mới.)*
3. **Xoá kết thúc mọi thứ đang sống của tài khoản, không chạm dữ liệu đã có.** Cùng giao dịch với điểm 1: mọi phiên
   chưa đóng ⇒ `end_reason = 'xoa_tai_khoan'` (mở rộng `customer_session_end_reason_check`); cookie khách bị xoá ở
   phản hồi. Lớp thứ hai: `authz.CustomerSession` chỉ nhận phiên của tài khoản `deleted_at IS NULL`. Mã đặt lại mật khẩu
   chưa dùng: cửa `POST /customer-password-resets` từ chối `reset_token_invalid` khi tài khoản đã xoá. Mã xác nhận Gmail
   chưa dùng tự hỏng vì `pending_email` đã rỗng (luật sẵn của ADR-133 điểm 4). Món yêu thích (ADR-145 điểm 7), sổ địa
   chỉ, mật khẩu băm và đơn cũ **ở nguyên** — lời *"vẫn lưu trong database"*; không còn phiên nào đọc được chúng. Đơn cũ
   giữ `customer_account_id` (trigger bất biến của `sales_order` sẵn có) và tên · số · địa chỉ của riêng đơn.
   *(Lời xác nhận 2026-12-10: xoá phải gõ mật khẩu hiện tại và đăng xuất mọi máy.)*
4. **Đổi tên:** cửa riêng, không cần mật khẩu, không kiểm trùng *(lời xác nhận 2026-12-10)*. Luật độ dài như cũ (≤ 100, không rỗng sau btrim).
5. **Đổi số điện thoại:** gõ mật khẩu hiện tại; chuẩn hoá bằng `be/internal/dinhdanh` (ADR-131 điểm 1); trùng số của
   tài khoản khách chưa xoá khác ⇒ `phone_taken` (409, từ chính `customer_account_phone_key`); có hiệu lực **ngay** —
   không có OTP (lời lượt ba). Thêm số cho tài khoản chỉ có Gmail đi cùng cửa này. **Không cho bỏ trống** số đã có
   (mặc định hẹp — lời nói *đổi*, không nói *bỏ*; bỏ thì `invalid_request` trường `phone`). GRANT UPDATE (`phone`).
6. **Đổi Gmail = dùng lại `pending_email` của ADR-133, không thêm cột.** Gõ mật khẩu hiện tại; Gmail mới chuẩn hoá;
   trùng `email` đã xác nhận của tài khoản chưa xoá khác ⇒ `email_taken` ngay (kiểm lại lúc xác nhận như cũ);
   ghi vào `pending_email`, tạo mã 24 giờ, gửi thư sau khi giao dịch xong (gửi hỏng không làm hỏng cửa — PT-7); tính
   chung hạn mức 3 mã một giờ (`verification_rate_limited`). Trong lúc chờ, `email` cũ **vẫn đăng nhập và nhận thư đặt
   lại**; bấm link thì cửa `POST /customer-email-verifications` **không đổi** làm `email` ← `pending_email`. Đổi lần
   nữa trước khi xác nhận thì Gmail chờ cũ bị thay và mã của nó tự hỏng (luật sẵn). Gõ đúng Gmail đang dùng ⇒ bỏ Gmail
   chờ (huỷ lần đổi). Tài khoản nối Google đổi Gmail: nối theo `sub` nên nút Google vẫn vào đúng tài khoản; Gmail mới
   vẫn qua thư *(lời xác nhận 2026-12-10)*.
7. **Tài khoản không có mật khẩu** (tạo bằng nút Google, ADR-132 điểm 4) không gõ được *mật khẩu hiện tại* cho điểm
   3, 5, 6. Chủ repo chọn **(a)** *"Bấm lại nút Google"* 2026-12-10: **(a)** gửi kèm một ID token Google mới, backend kiểm bằng bộ kiểm sẵn có và
   so `sub` với dòng nối — không cơ chế mới ngoài một trường thay thế `google_credential`; **(b)** bắt khách tự đặt mật
   khẩu trước qua đường quên mật khẩu (thư về Gmail Google) — bị bác: xoá tài khoản thành ba bước. Mỗi cửa của điểm
   3, 5, 6 nhận **đúng một** trong `current_password` · `google_credential`; tài khoản có mật khẩu vẫn phải gõ mật
   khẩu; token sai hay `sub` khác dòng nối ⇒ `google_token_invalid`.
8. **Sổ địa chỉ: bảng mới `customer_delivery_address`** — `customer_account_id`, `label` (tên gợi nhớ, 1–40),
   `recipient_name` (tuỳ chọn, ≤ 100), `recipient_phone` (chuẩn hoá như điểm 5), `address` (1–300), `is_default`,
   `created_at`, `removed_at`; CHECK độ dài đặt tên theo ADR-155. Khách **thêm, sửa, bỏ** (bỏ = `removed_at`, QD-50;
   sửa tại chỗ, trigger vết QD-52 giữ bản trước; đơn cũ không đổi vì đơn chép chữ của riêng nó).
   - **Trần 5 chặn ở database:** trigger `customer_delivery_address_limit_check` BEFORE INSERT khoá dòng
     `customer_account` (`FOR NO KEY UPDATE`) rồi đếm dòng chưa bỏ — đúng khuôn trần yêu thích của ADR-145 điểm 8, hai
     lần ghi song song không lọt thành 6. Cùng trigger từ chối thêm vào tài khoản đã xoá. Cửa ánh xạ
     `delivery_address_limit_reached` (422).
   - **Nhiều nhất một mặc định chặn ở database:** chỉ mục duy nhất có điều kiện `customer_delivery_address_default_key`
     trên `(customer_account_id) WHERE is_default AND removed_at IS NULL`, CHECK *đã bỏ thì không mặc định*.
     **Ít nhất một mặc định khi sổ không trống** do cửa ghi giữ: địa chỉ đầu tiên tự thành mặc định; chọn mặc định là
     một giao dịch bỏ cờ cũ rồi đặt cờ mới; bỏ địa chỉ đang mặc định thì địa chỉ **thêm sớm nhất còn lại** thành mặc
     định *(lời chủ repo 2026-12-10, "Địa chỉ cũ nhất thành mặc định")*. Database không giữ vế *ít nhất một* vì CHECK một dòng không thấy dòng khác và
     trigger hoãn tới cuối giao dịch là cơ chế chưa dùng ở repo; test cửa ghi giữ nó.
   - Form đặt món điền sẵn địa chỉ mặc định, cho chọn địa chỉ khác đã nhớ; sửa ở form **chỉ cho đơn ấy**, không ghi
     ngược vào sổ *(lời xác nhận 2026-12-10; giữ cách của ADR-131 điểm 6)*. `POST /online-orders` **không đổi**.
   - Vết: `record_revision_person_check` thêm `customer_delivery_address` (khách tự sửa, người sửa rỗng như bốn bảng
     khách — ADR-131 *Sửa đổi 2026-10-28*).
9. **Chủ quán biết tài khoản đã xoá bằng thông báo bật lên** — xem *Sửa đổi 2026-12-10 (U-134)* cuối ADR.
10. **Chuyển hợp đồng không gãy FE đang chạy — cửa cũ thành lớp đệm rồi mới bỏ.** Lát BE thêm cửa mới (bảng dưới) và
    giữ `PUT …/delivery-profile` làm **lớp đệm**: ghi vào địa chỉ mặc định (chưa có thì thêm, ba chuỗi rỗng thì bỏ địa
    chỉ mặc định); `CustomerProfile.delivery_*` đọc từ địa chỉ mặc định. Migration lát DB chép bộ `delivery_*` đang có
    thành một địa chỉ mặc định nhãn *Nhà*, **chưa** thu quyền ba cột ấy — backend cũ còn ghi chúng cho tới khi lát BE
    vào (chưa triển khai, nên lần ghi giữa hai lát chỉ là dữ liệu máy dev). Lát FE chuyển sang cửa mới. **Lát dọn** cuối
    bỏ cửa đệm, ba trường `delivery_*` của `CustomerProfile` và các cột `delivery_*` của `customer_account`. `MAJOR`
    còn `0` nên mỗi lát tăng `MINOR` (`01-hop-dong-api.md` §7).

    | Cửa | Mã cửa | Trả | Từ chối mới hoặc dùng lại |
    |---|---|---|---|
    | `PUT /customer-accounts/current/display-name` | `khach/doi_ten` | 200 `CustomerProfile` | `invalid_request` |
    | `PUT /customer-accounts/current/phone` | `khach/doi_so` | 200 `CustomerProfile` | `phone_taken` · `identifier_invalid` · `login_failed` (sai mật khẩu, như đổi mật khẩu) · `google_token_invalid` |
    | `PUT /customer-accounts/current/email` | `khach/doi_gmail` | 202 `CustomerProfile` | `email_taken` · `identifier_invalid` · `verification_rate_limited` · `login_failed` · `google_token_invalid` |
    | `POST /customer-accounts/current/deletion` | `khach/xoa_tai_khoan` | 200, xoá cookie | `login_failed` · `google_token_invalid` |
    | `GET /customer-accounts/current/delivery-addresses` | — (đọc) | 200 danh sách | — |
    | `POST /customer-accounts/current/delivery-addresses` | `khach/them_dia_chi` | 201 | **`delivery_address_limit_reached`** (mới) |
    | `PUT /customer-accounts/current/delivery-addresses/{id}` | `khach/sua_dia_chi` | 200 | **`delivery_address_not_found`** (mới; cũng cho id của khách khác — không lộ) |
    | `POST /customer-accounts/current/delivery-addresses/{id}/removal` | `khach/bo_dia_chi` | 200 | `delivery_address_not_found` |
    | `POST /customer-accounts/current/delivery-addresses/{id}/default` | `khach/dat_mac_dinh` | 200 | `delivery_address_not_found` |

    Mọi cửa lớp `khach`, chỉ đọc cookie khách, chỉ chạm dữ liệu của tài khoản của phiên — mỗi cửa một dòng ở
    `docs/product/3-be/02-vai-va-quyen.md`. Đường dưới `/customer-accounts/current/` theo khuôn yêu thích (ADR-145).
11. **Bất biến:** `I-035` vế 3 đổi thành *mỗi số, mỗi Gmail đứng một lần **trong các tài khoản khách chưa xoá***, thêm
    vế *tài khoản đã xoá không giữ số, Gmail, `sub` sống nào, không có phiên mở, không sửa được nữa*; bất biến mới cho
    sổ địa chỉ (≤ 5 chưa bỏ, ≤ 1 mặc định, chỉ chủ đọc và ghi). Claude viết cả hai cùng test hồi quy **trước** lược đồ,
    ở lát DB.
12. **Bốn lát nối tiếp:** DB (L2) → BE + hợp đồng (L2) → FE (L2) → dọn cửa đệm và cột cũ (L1). Mỗi lát một dòng
    backlog có Acceptance và scope; lát sau giao khi lát trước đã vào nhánh.

**Why:** dời số và Gmail sang cột `deleted_*` biến *tài khoản đã xoá không đăng nhập được và không giữ chỗ* thành
**hình của dữ liệu** thay vì một bộ lọc mỗi truy vấn phải nhớ; các câu tìm theo định danh hiện có đúng luôn. Dùng lại
`pending_email` vì ADR-133 đã đúng luật lời mới đòi (Gmail cũ đăng nhập tới khi Gmail mới được xác nhận, Gmail chờ không
giữ chỗ). Trần 5 và *một mặc định* ở database vì hai máy của cùng khách bấm song song là chuyện thường, và repo đã có
khuôn khoá-rồi-đếm. Lớp đệm vì repo chưa triển khai nhưng FE trên `main` đang gọi cửa cũ giữa hai lát.

**Rejected alternatives:**
- **A — giữ số và Gmail tại chỗ, đổi `UNIQUE` thành chỉ mục duy nhất có điều kiện `WHERE deleted_at IS NULL`.** Đúng
  ở database, nhưng mọi truy vấn tìm theo số, Gmail hay xác nhận Gmail phải thêm `deleted_at IS NULL`; quên một câu là
  tài khoản đã xoá đăng nhập lại được, hoặc `DinhDanh :one` gặp hai dòng và vỡ. Lợi duy nhất — dấu ở một cột — không
  đáng đổi lấy một luật mỗi câu SQL phải nhớ.
- **Thêm cột `new_email` riêng cho lần đổi Gmail.** Trùng nghĩa với `pending_email`; hai đường chờ cho một việc.
- **Con trỏ `default_delivery_address_id` trên `customer_account`.** Giữ *nhiều nhất một* bằng hình, nhưng phải khoá
  ngoại ghép để không trỏ địa chỉ của khách khác, phải dọn con trỏ khi bỏ địa chỉ, và thêm một cột ghi được trên bảng
  tài khoản; chỉ mục có điều kiện ngắn hơn và cùng sức.
- **Trần 5 chỉ ở backend.** Hai lần thêm song song lọt; repo đã chọn database cho trần yêu thích.
- **Thay hợp đồng một lần trong lát BE.** FE trên `main` gọi `PUT …/delivery-profile` gãy cho tới khi lát FE vào.
- **Xoá cứng hoặc xoá trắng dữ liệu cá nhân của tài khoản đã xoá.** Trái lời *"vẫn lưu trong database"* và QD-50.

**Consequences:** `I-035` đổi một vế và thêm vế; một bất biến mới; `docs/product/2-db/` thêm một file ý định lược đồ
cho lát DB; hợp đồng tăng `MINOR` hai lần (thêm, rồi bỏ đệm); `02-vai-va-quyen.md` thêm tám dòng cửa. Rủi ro còn lại:
một phiên khách bị lộ cookie đoán được mật khẩu qua cửa đổi số — cùng mức rủi ro của cửa đổi mật khẩu hiện có (không
chặn sau N lần sai ở cửa khách đã đăng nhập); không mở rộng ở đây. Lùi: down migration trả `UNIQUE` thường cho `sub`, bỏ
bảng sổ địa chỉ và ba cột mới — khoá chặn khi đã có tài khoản xoá hay địa chỉ thật (`07-thu-tu-migration.md`).

**Applies to:** `T-436` và các lát tách ra · ADR-131 điểm 3, 6 · ADR-132 · ADR-133 · ADR-145 điểm 7 · ADR-155 ·
`QD-50` · `QD-52` · `I-035` · `U-134` · `be/internal/khach/` · `be/internal/authz/` · `docs/product/3-be/openapi.yaml` ·
`fe/src/components/khach/` · `fe/src/app/ban/_components/phieu-khach.tsx`.

**Sửa đổi 2026-12-10 (T-436; chủ repo đóng `U-134`, chọn *"Báo bật lên cho chủ quán"*).** Thay điểm 9. Lời:
`master_plan/shop-facts.md` §8.8 *lượt bảy*. Cơ chế dưới đây là thiết kế của phiên; phần *ai thấy, tới khi nào, ghi gì*
là cách đọc chưa xác nhận ghi ở chỗ ấy.

- **Đã biết cất ở bảng riêng `deleted_customer_ack`**, không ở `customer_account`: dòng đã xoá đứng yên (trigger điểm 1),
  và bảng tên `customer_%` không được trỏ người của quán (kiểm ngược `I-035`). Cột: `customer_account_id` (duy nhất, khoá
  ngoại), `acknowledged_by_person_id` (khoá ngoại tới người của quán), `acknowledged_at`; chỉ thêm, không UPDATE; trigger
  từ chối dòng cho tài khoản chưa xoá. Thêm chỉ mục có điều kiện `customer_account_deleted_idx (deleted_at) WHERE
  deleted_at IS NOT NULL` cho phép tìm *đã xoá chưa biết*.
- **Hai cửa lớp chủ quán:** `GET /customer-account-deletions` — tài khoản đã xoá chưa có dòng *đã biết*, mới nhất trước,
  tối đa 50, mỗi dòng tên, `deleted_phone`, `deleted_email`, `deleted_at`; `POST /customer-account-deletions/acknowledgements`
  `{customer_account_ids}` — ghi *đã biết* cho từng id; id đã có dòng thì bỏ qua (hai thẻ trình duyệt bấm cùng lúc không
  lỗi); id chưa xoá hay không có ⇒ `invalid_request` trường `customer_account_ids`.
- **FE:** khung trang chủ quán đọc cửa GET khi mở trang và khi thẻ được nhìn lại; có dòng thì bật hộp thoại liệt kê,
  nút *Đã biết* gọi cửa POST với đúng các id đang hiện. Không đẩy tin thời gian thực, không gửi ra ngoài app.
- **Bác:** *cột `deletion_seen_at` trên `customer_account`* — phải mở lỗ trong trigger đóng băng dòng đã xoá và không ghi
  được ai đã biết; *dùng hộp tin `station_message` (ADR-137)* — hộp tin là tin giữa người của quán, khách không phải người
  gửi; *chỉ đếm ở localStorage* — đổi máy là hiện lại hoặc mất.
- Lát: bảng và chỉ mục vào TKK-01, hai cửa vào TKK-02, hộp thoại vào TKK-03 (2026-12-21 chuyển sang TKK-05).

**Sửa đổi 2026-12-21 (TKK-03) — `CustomerProfile.has_password`.** Khi nhận TKK-03, Claude thấy FE không có cách biết tài
khoản có mật khẩu hay tạo bằng nút Google, nên không chọn được giữa `current_password` và `google_credential` của điểm 7.
Thêm trường bắt buộc `has_password` (boolean) vào `CustomerProfile` — đúng khi tài khoản có dòng `customer_password`; backend
đọc bằng truy vấn mật khẩu sẵn có, không thêm cột hay câu SQL; hợp đồng `0.115.0` → `0.116.0`. *Bác:* thử mật khẩu rồi đổi
sang nút Google khi nhận `invalid_request` trường `google_credential` — khách phải gõ sai một lần mới thấy đúng nút. Hai lựa
chọn giao diện chủ repo chọn cùng ngày trong câu hỏi có sẵn phương án: tài khoản không mật khẩu **ẩn** *Đổi mật khẩu*;
*Đăng xuất* **hỏi lại** trước khi thoát. Ghi ở dòng `/khach/tai-khoan` của `docs/product/4-fe/01-khung-fe.md`.

## ADR-157 — Số lượt trước một đơn web: `orders_ahead` trên `CustomerOrder`, mốc là chính đơn, cùng phép đếm với bàn QR

**Status:** **Đã chốt** 2026-12-10 — Claude Code (task `DKL-02`, mức **L2**). Lời quán: `master_plan/shop-facts.md` §6.24
*lượt 2026-12-10* (chủ repo trả lời DKL-01 (b): *ai tới trước ăn trước* áp cả cho đơn web; đơn gấp và đơn khách bận để
`T-442`). Cơ chế dưới đây là thiết kế của phiên.

**Context:** trang theo dõi đơn khách `/khach/don` (lane DKL, `work/backlog_done/backlog-don-khach-luot.md`) cần trả lời *bao giờ tới
lượt mình*. ADR-153 điểm 3 đã có `orders_ahead` cho bàn QR với mốc là đơn sớm nhất còn chờ của phiên; đơn web (giao tận nơi,
đến lấy) không có phiên, và `CustomerOrder` — hình chung của `GET /customer-accounts/current/orders` và
`POST /online-orders/lookup` — chưa có số này.

**Decision:**
1. `CustomerOrder` thêm trường bắt buộc `orders_ahead` (`integer | null`), dùng cho **cả hai** cửa (cùng `readOrder`).
2. **Mốc là `created_at` của chính đơn**, chỉ khi đơn đã duyệt (`id_if_approved` khác null), không `cancelled` ·
   `delivering` · `completed`, còn ít nhất một việc trạm `pending` hoặc `made`, và thuộc ngày bán hiện tại; không có mốc ⇒
   `null`.
3. **Đếm như bàn QR**: đơn **khác đơn này**, mọi kênh, cùng điều kiện duyệt · trạng thái · còn việc, `created_at` trước hẳn
   mốc, cùng ngày bán. Câu SQL `LuotTruocDon` nằm ở `be/internal/tongquan/sql/luot_truoc_don.sql`, cùng gói với `LuotTruoc`
   (mỗi file một câu — Gate 1f); gói `khach`
   gọi `tongquan.LuotTruocDon` — một chỗ giữ nghĩa *lượt trước*, không chép sang `khach`.
4. Chỉ để tham khảo, không hứa vị trí, không đoán giờ (§6.24, ADR-153 điểm 3); không lộ gì ngoài con số (ADR-153 điểm 5).
   Dấu *gấp* chưa có nên chưa ảnh hưởng số; `T-442` sửa phép đếm khi dấu ấy có.

**Consequences:** hợp đồng `0.97.0` → `0.98.0`, type FE sinh lại. Mỗi đơn trong trang lịch sử thêm một câu đếm (≤ 50 đơn một
trang) — chấp nhận được với một quán; đông lên thì gom theo ngày bán. Đơn ngày khác (đặt trước) luôn `null`; chữ *lượt đầu
tiên của ngày ấy* (DKL-01 (c)) là việc của FE và `T-442`.

**Bác:** *mốc là đơn sớm nhất của khách hôm nay* — hai đơn của cùng khách sẽ cùng một số, không nói được đơn sau còn bao
lâu; *chỉ đếm đơn web* — bếp làm chung mọi kênh, số sẽ thấp hơn thực tế; *tính ở FE từ hàng chờ* — khách không có quyền
đọc hàng chờ của quầy.

**Applies to:** `DKL-02` · `DKL-05` · ADR-153 điểm 3, 5 · `T-442`.

## ADR-158 — Đơn gấp là một dấu người bấm ở bảng riêng; mọi hàng chờ và phép đếm lượt xếp theo một khoá chung; đơn khách bận là đơn web có giờ hẹn, tạm gác như đơn hotline đặt trước

**Status:** **Đã chốt** 2026-12-10 (Claude Code viết ở `T-442`, mức **L3**; chủ repo duyệt cùng ngày khi chọn *"Duyệt, mở
các lát"* và trả lời ba câu còn hở trong câu hỏi có sẵn phương án). Lời quán: `master_plan/shop-facts.md` §6.24 *lượt 2026-12-10* và *lượt hai* (chủ repo chọn trong câu hỏi
có sẵn phương án, đóng `U-135` · `U-136`). Mọi cơ chế dưới đây là thiết kế của phiên, không phải lời.

**Context:** lời chủ repo: *ai tới trước ăn trước* áp cho mọi đơn; người đứng quầy hoặc chủ quán bấm **gấp**, đơn gấp đứng
đầu hàng và **được đếm** vào *lượt trước bạn* của khách khác; đơn **khách bận** được tạm gác tới giờ hẹn rồi mới vào hàng;
đơn đặt trước mà khách tới lấy muộn thì chuyển thành gấp. Máy hôm nay: hàng chờ của quầy (`be/internal/nhandon/sql/hang_cho.sql`)
và phép đếm lượt (`LuotTruoc` ở `be/internal/tongquan/sql/theo_doi.sql`, ADR-157 `LuotTruocDon` ở `luot_truoc_don.sql` cùng thư mục) đều xếp theo
`sales_order.created_at` rồi id; không có dấu gấp. **ADR-091** đã có đúng cơ chế *tạm gác*: đơn `phone_preorder` *Đã xác nhận*
không nổ việc trạm cho tới giờ khách cần − 20 phút, cửa `POST /preorder-releases` (máy POS tự gọi theo nhịp) nổ nó. Đơn chưa
nổ không có việc trạm, nên các phép đếm lượt (đòi còn việc `pending` · `made`) **đã** không tính nó.

**Decision:**
1. **Dấu gấp ở một bảng riêng `sales_order_urgency`**, không ở cột của `sales_order`: mỗi lần bấm một dòng — đơn, lúc bấm,
   người bấm (khoá ngoại tới `person`), lý do (`staff` · `late_pickup`), và cặp *lúc bỏ · người bỏ* khi người ta bỏ dấu. Một
   đơn có **nhiều nhất một** dấu còn sống (chỉ mục duy nhất một phần trên đơn, điều kiện *chưa bỏ*). Bỏ dấu là ghi *lúc bỏ*,
   không xoá dòng (`QD` không xoá cứng) — vết ai bấm, ai bỏ, lúc nào đọc lại được (shop-facts §6.24 *cách đọc*: chỗ người
   quyết từng ca phải truy ngược được). Dấu chỉ đặt được cho đơn **đã duyệt**, chưa `delivering` · `completed` · `cancelled`.
2. **Hai cửa ghi, lớp `quay_hoac_chu_quan`** (cùng lớp với *đã ra bàn*, ADR-090 sửa đổi T-308): `POST /sales-orders/{id}/urgency`
   (thân `{reason: "staff" | "late_pickup"}`) và `POST /sales-orders/{id}/urgency/clear`. Bấm lại khi đã gấp ⇒ 200, không ghi
   dòng mới; bỏ khi không gấp ⇒ 200. Đơn không hợp lệ ⇒ lời từ chối có tên ở migration, ánh xạ mã như ADR-084.
3. *(Thứ tự giữa đơn thường đổi 2026-12-29, `VDB-07`: giờ khách tới, rồi giờ gửi, rồi id — ADR-188 điểm 3. Đơn gấp giữ nguyên.)*
   **Một khoá xếp hàng chung, một chỗ định nghĩa:** đơn gấp đứng trước đơn thường; giữa các đơn gấp, ai bấm trước đứng
   trước; giữa đơn thường, `created_at` rồi id như hôm nay. Khoá đặt ở **một** hàm SQL (hay một view) trong lược đồ, và mọi
   chỗ xếp hay đếm đều đọc nó: hàng chờ của quầy (`orders`, `active_orders`), bảng Vận hành, `LuotTruoc` và `LuotTruocDon`
   (đếm đơn có khoá **nhỏ hơn** khoá của đơn này, thay cho `created_at <`). Đơn gấp vì thế làm số *lượt trước bạn* của khách
   khác tăng — đúng lời *"Có, đếm cả đơn gấp"*. Bếp vẫn làm theo mẻ do người gom (§5.4): khoá chỉ đổi **thứ tự bày**, máy
   không tự gom hay tự chọn mẻ.
4. **Đơn khách bận = đơn web (`pickup`, `delivery`) có giờ hẹn, tạm gác theo ADR-091.** Duyệt một đơn web có
   `customer_needed_at` mà giờ ấy − 20 phút còn ở tương lai thì đơn ở *Đã xác nhận*, **không** nổ; `POST /preorder-releases`
   nổ nó như đơn hotline (mở điểm 5 của ADR-091 — *pickup không đổi* — cho đơn có giờ hẹn xa). Không giờ hẹn hay giờ hẹn đã
   gần ⇒ nổ lúc duyệt như hôm nay. Người đứng quầy **đổi giờ hẹn** của một đơn chưa nổ qua một cửa mới
   `POST /sales-orders/{id}/needed-at` (lớp `quay_hoac_chu_quan`, ghi vết người đổi) — khi khách gọi báo bận. Đơn tạm gác
   không có việc trạm nên không vào hàng và không ai đếm nó — đúng *"không tính vào lượt của người khác cho tới gần giờ
   ấy"*. Khi nổ, đơn giữ khoá theo `created_at` của nó (xem câu hỏi 2).
5. **Đặt trước tới lấy muộn ⇒ người bấm, không phải máy tự đoán.** Máy không biết khách đã tới. Thẻ đơn đặt trước (hotline
   hay web có giờ hẹn) đã qua giờ hẹn mà chưa trao hiện nút *Khách tới — làm gấp*; bấm là gọi cửa ở điểm 2 với lý do
   `late_pickup`. Lời *"máy KHÔNG tự xếp thứ tự bưng thay người"* (§6.24 gốc) giữ nguyên: mọi dấu gấp đều có người bấm.
6. **Đơn cho ngày khác** hiện *lượt đầu tiên của ngày ấy* kèm giờ hẹn là việc chữ của FE (ADR-157 *Consequences*); không
   thêm trường.

**Lát** (mở 2026-12-10: `T-446` DB · `T-447` BE gấp · `T-448` BE tạm gác · `T-449` FE; Claude viết test trước ở lát L2,
Codex làm, Claude duyệt):
- **DB, L2** — migration `sales_order_urgency` + hàm khoá xếp hàng + test SQL (một dấu sống mỗi đơn, không dấu cho đơn chưa
  duyệt hay đã xong, khoá xếp gấp trước thường); một file lát mới ở `docs/product/2-db/` (số kế tiếp, tạo ở T-446).
- **BE, L2** — hai cửa gấp · bỏ gấp, hai dòng ma trận quyền; hàng chờ, bảng Vận hành, `LuotTruoc` · `LuotTruocDon` đọc khoá
  chung và trả `urgent_since` (`Instant | null`) trên thẻ đơn của quầy; hợp đồng bậc phụ.
- **BE, L2** — tạm gác đơn web có giờ hẹn xa (sửa đường duyệt và `nha_hen`), cửa đổi giờ hẹn; `GET /preorder-reminders` gồm
  cả đơn web tạm gác.
- **FE, L1** — Vận hành và quầy: nút *Gấp* / *Bỏ gấp*, nhãn *Gấp* trên thẻ, nút *Khách tới — làm gấp*, ô đổi giờ hẹn.

**Rejected alternatives:**
- *Cột `urgent_at` trên `sales_order`.* Gọn nhưng mất vết khi bỏ dấu rồi bấm lại, và trộn quyết định người vào bảng đơn.
- *Cột `queue_position` người kéo thả.* Linh hoạt nhất nhưng là máy giữ một hàng do người xếp tay từng vị trí — trái lời
  *máy không giữ hàng chờ* (§6.25) và tốn thao tác giờ cao điểm.
- *Máy tự gấp đơn đặt trước khi qua giờ hẹn.* Máy không biết khách đã tới; tự gấp sẽ đẩy đơn của khách chưa tới lên đầu.
- *Khoá xếp viết riêng ở từng câu SQL.* Bốn chỗ sẽ lệch nhau; ADR-153 điểm 2 đã chọn một nguồn số liệu.

**Ba câu đã có lời** (chủ repo 2026-12-10, ghi ở `master_plan/shop-facts.md` §6.24 *lượt ba*): (1) *gần giờ hẹn* là **20
phút**, cùng mốc nhắc đầu của ADR-091; (2) đơn tạm gác khi nổ đứng **theo giờ đặt** (`created_at`), lên trước người đặt sau
nó — đúng điểm 4; (3) **bỏ dấu gấp được**, máy ghi vết — đúng điểm 1 · 2.

**Applies to:** `T-442` · `T-446` · `T-447` · `T-448` · `T-449` · ADR-091 · ADR-090 · ADR-153 · ADR-157 · `master_plan/shop-facts.md` §6.24 · §6.25 · §5.4.

**Sửa đổi 2026-12-11** (Claude Code, khi viết test trước cho `T-447` · `T-448`; không đổi lời quán):
1. **Đường cửa theo dạng sẵn có của hợp đồng.** Mọi cửa đơn hôm nay là `/orders/{sales_order_id}/…` (`approval`,
   `rejection`, `cancellation`…), không có `/sales-orders`. Ba cửa ở điểm 2 · 4 vì thế là
   `POST /orders/{sales_order_id}/urgency`, `POST /orders/{sales_order_id}/urgency/clearing` và
   `POST /orders/{sales_order_id}/needed-at`. Phản hồi hai cửa gấp: `OrderUrgency {sales_order_id, urgent_since}`.
2. **Đơn không đủ điều kiện gấp** (chưa duyệt, đang giao, xong, huỷ) ánh xạ về mã sẵn có `order_transition_not_allowed`
   (409), không thêm mã.
3. **Danh sách nhắc** (`GET /preorder-reminders`) gồm đơn web `pickup` · `delivery` có giờ hẹn, ở *Đã xác nhận* hoặc *Đang
   thực hiện* — cùng luật với đơn hotline, không chỉ đơn đang tạm gác (đơn đã nổ không phân biệt được đã từng gác hay
   chưa).
4. **Cửa đổi giờ hẹn** chỉ nhận đơn *Đã xác nhận* chưa có việc trạm, kênh `pickup` · `delivery` · `phone_preorder`; đổi giờ
   không tự nổ đơn — lần nhả kế tiếp lo.

**Sửa đổi 2026-12-14** (chủ repo chọn *"Chờ T-468 xong"* trong câu hỏi có sẵn phương án, khi Claude Code chuẩn bị `T-449`):
lát FE (`T-449`) **chỉ** làm ở trang Vận hành `/chu-quan/van-hanh`, bỏ màn hàng chờ quầy `/quay` — cùng lý do *Sửa đổi
2026-12-13* của ADR-159: `T-468` cho người đứng quầy mở trang Vận hành để nhận và duyệt đơn. Hệ quả: `T-449` làm sau `T-468`.
Ba cửa và lớp quyền của điểm 2 · 4 không đổi.

## ADR-159 — Đơn web bị quán bỏ vào danh sách *Cần gọi lại* bằng một trigger trên `sales_order`; *Đã gọi* ghi người, giờ và kết quả trên cùng dòng

**Status:** **Đã chốt** 2026-12-11 (Claude Code viết ở `T-445`, mức **L2**; chủ repo duyệt cùng ngày). Lời quán:
`master_plan/shop-facts.md` §6.24 *lượt hai* và *lượt bốn* (chủ repo chọn trong câu hỏi có sẵn phương án). Mọi cơ chế dưới đây
là thiết kế của phiên, không phải lời.

**Context:** lời chủ repo: đơn web bị từ chối hay huỷ thì trang Vận hành có mục *Cần gọi lại* kèm số điện thoại khách; ai gọi
xong bấm *Đã gọi*, máy ghi người gọi và giờ gọi. Lượt bốn: danh sách gồm **mọi đơn web quán bỏ** — đơn `delivery` · `pickup`
bị từ chối lúc chờ duyệt (`POST /orders/{id}/rejection`) và đơn đã nhận rồi bị huỷ (`POST /orders/{id}/cancellation`); mục
**chỉ rời** khi có người bấm *Đã gọi*, kể cả qua ngày sau; khách không nghe máy thì vẫn bấm *Đã gọi*, ghi *không nghe máy*.
Máy hôm nay: cả hai cửa đưa đơn về `cancelled` qua `vongdoi.ChuyenDon`; khách **không** có cửa tự huỷ (§6.13); số liên hệ
nằm ở `sales_order.customer_phone`, bắt buộc với `delivery` · `pickup` (`sales_order_takeaway_phone_check`). Chưa có chỗ
nào ghi một đơn đã được gọi.

**Decision:**
1. **Một bảng `sales_order_callback`, một dòng mỗi đơn cần gọi:** khoá chính là đơn (khoá ngoại tới `sales_order`), loại bỏ
   (`rejected` khi đơn đi từ `pending_confirmation`, `cancelled` khi từ trạng thái khác), lúc vào danh sách, và bộ ba *lúc gọi
   · người gọi (khoá ngoại tới `person`) · kết quả* (`reached` · `no_answer`) — cả ba cùng rỗng hoặc cùng có (một ràng buộc
   kiểm). Mục *đang chờ gọi* là dòng chưa có lúc gọi. Không xoá dòng (QD không xoá cứng): danh sách đã gọi đọc lại được.
2. **Dòng sinh bằng trigger** `AFTER UPDATE OF status ON sales_order`, khi trạng thái **vào** `cancelled` từ trạng thái khác
   và kênh là `delivery` · `pickup`; chèn `ON CONFLICT DO NOTHING`. Một chỗ duy nhất, không cửa nào quên được — cùng cách
   `record_revision` chụp vết. Cửa từ chối, cửa huỷ, và mọi đường sau này đưa đơn web về `cancelled` đều vào danh sách mà
   không sửa code Go. Đơn web đã bỏ **trước** migration không vào (không bịa dòng *đã gọi* cho chúng, không đổ cả lịch sử
   lên danh sách).
3. **Cửa *Đã gọi*:** `POST /orders/{sales_order_id}/callback` (thân `{outcome: "reached" | "no_answer"}`), lớp
   `quay_hoac_chu_quan` — người đứng quầy hoặc chủ quán, đúng *"1 trong 2 sẽ gọi"*. Người gọi là người của giao dịch, giờ là
   giờ máy. Bấm lại khi đã gọi ⇒ 200 trả dòng như cũ, không ghi đè người gọi đầu tiên. Đơn không có dòng gọi lại ⇒ lời từ
   chối có tên (ánh xạ mã như ADR-084).
4. **Cửa đọc:** `GET /order-callbacks` (lớp `quay_hoac_chu_quan`) trả mọi mục chưa gọi, **không lọc theo ngày bán**, xếp lúc
   vào danh sách tăng: mã đơn, kênh, loại bỏ, lúc vào danh sách, số điện thoại, tên khách (có thì trả), giờ hẹn (có thì trả).
   Không trả tiền.
5. **Chỗ hiện** (chủ repo chọn 2026-12-11, lượt bốn): khối *Cần gọi lại* trên trang Vận hành (chủ quán) **và** cùng khối trên
   màn hàng chờ quầy `/quay`, vì người đứng quầy không mở trang Vận hành. Số điện thoại hiện đủ, là link `tel:` (thẻ đơn chờ
   của Vận hành đã hiện đủ số, VH-01). Nút *Đã gọi* mở chọn *Nói được với khách* · *Không nghe máy*. Danh sách đọc lại cùng
   nhịp với hàng chờ (tín hiệu `changed`, quay lại cửa sổ, kéo 20 giây) — không thêm loại tín hiệu.
6. **Lời cảm ơn trên trang của khách** thuộc lane DKL (trang theo dõi đơn), không thuộc ADR này.

**Lát** (mở 2026-12-11; Claude viết test trước ở lát L2, Codex làm, Claude duyệt):
- **DB, L2 — `T-461`**: migration bảng + trigger; test SQL; một file lát mới ở `docs/product/2-db/` (số kế tiếp sau lát
  của `T-446`).
- **BE, L2 — `T-462`**: cửa đọc và cửa *Đã gọi*, hai dòng ma trận quyền, hợp đồng bậc phụ.
- **FE, L1 — `T-463`**: khối *Cần gọi lại* ở Vận hành và màn quầy.

**Rejected alternatives:**
- *Suy danh sách từ `sales_order` đã huỷ, chỉ lưu dòng *đã gọi*.* Không cần trigger, nhưng ngày migration đổ mọi đơn web đã
  huỷ trong lịch sử lên danh sách, hoặc phải bịa dòng *đã gọi* để chặn.
- *Chèn dòng trong cửa từ chối và cửa huỷ ở Go.* Hai chỗ ghi cùng một bảng (Gate 1f một cửa mỗi ô) và đường huỷ mới sau này
  dễ quên.
- *Cột `callback_at` trên `sales_order`.* Trộn việc chăm khách vào bảng đơn; không có chỗ cho kết quả và người gọi gọn gàng.
- *Giữ mục khi không nghe máy, đếm số lần gọi.* Chủ repo chọn bấm *Đã gọi* kèm *không nghe máy* (lượt bốn).

**Applies to:** `T-445` · `T-461` · `T-462` · `T-463` · ADR-084 · ADR-085 · `master_plan/shop-facts.md` §6.24 · §6.13.

**Sửa đổi 2026-12-12** (Claude Code, khi viết test trước cho `T-461`; không đổi lời quán): điểm 1 nói *khoá chính là đơn*.
Hàm vết chung `record_revision_capture` (QD-52) ghi `NEW.id` của dòng bị sửa, nên bảng có cột `id` riêng làm khoá chính và
`sales_order_id` là khoá **duy nhất** (`sales_order_callback_sales_order_key`) — vẫn một dòng mỗi đơn, và lần ghi *Đã gọi*
để lại vết như mọi bảng khác. Trigger chèn dùng `ON CONFLICT (sales_order_id) DO NOTHING`.

**Sửa đổi 2026-12-13** (chủ repo chọn trong câu hỏi có sẵn phương án, khi Claude Code chuẩn bị `T-463`): điểm 5 bỏ màn
hàng chờ quầy `/quay`. Khối *Cần gọi lại* **chỉ** ở trang Vận hành `/chu-quan/van-hanh`, vì `T-468` cho người đứng quầy
mở trang ấy để nhận và duyệt đơn (lời chủ repo 2026-12-11: *"không cần làm quá nhiều page"*). Hệ quả: `T-463` làm sau
`T-468`. Lớp quyền của hai cửa (điểm 3 · 4) không đổi.

## ADR-160 — Tin giờ đến là một bảng riêng, một tin hiệu lực mỗi người mỗi ngày làm; *báo chủ quán mỗi giờ* do backend tính lúc đọc từ lúc gửi, không lưu, không chạy nền

**Status:** **Đã chốt** 2026-12-14 (Claude Code viết ở `QLN-02`, mức **L2**). Lời quán: `master_plan/shop-facts.md` §8.12
điểm 1 — lượt hai, ba (2026-12-10) và **lượt năm** (2026-12-14, chủ repo chọn trong câu hỏi có sẵn phương án). Mọi cơ chế
dưới đây là thiết kế của phiên, không phải lời.

**Context:** chủ quán gửi giờ đến cho từng người qua hộp tin của app khi bấm *Gửi* (máy không tự gửi); người làm bấm
*Xác nhận*; người chưa xác nhận thì **chủ quán** nhận thông báo **trên app mỗi giờ một lần**; máy không tự nhắc chính người
làm; xác nhận không thay ô *có đi làm* (§8.7). Lượt năm: gửi giờ khác cho cùng người, cùng ngày làm thì **tin mới thay tin
cũ**; thông báo dừng khi người ấy xác nhận **hoặc hết ngày làm**. Máy hôm nay: hộp tin `station_message` (ADR-137) chỉ có chữ
trơn, không trạng thái xác nhận, cửa gửi là lớp quầy; `attendance_day.arrived_at` (ADR-150) là giờ **đã** đến do chủ quán
tick, không phải giờ hẹn.

**Decision:**
1. **Bảng `arrival_notice`, một dòng mỗi lần chủ quán bấm *Gửi*:** người nhận · ngày làm · giờ đến · mã gửi
   (`submission_code`, duy nhất) · người gửi · lúc gửi · lúc và người xác nhận · lúc bị thay. Không dùng `station_message`:
   bảng ấy chỉ thêm, không có cột trạng thái, và đổi nó kéo theo I-038.
2. **Một tin hiệu lực mỗi người mỗi ngày làm** — chỉ mục duy nhất trên (người, ngày) `WHERE replaced_at IS NULL`. Gửi lại
   là **ghi `replaced_at` lên tin đang hiệu lực rồi thêm tin mới**, trong một giao dịch; tin cũ ở lại làm vết. Chỉ chính
   người nhận xác nhận (`CHECK` người xác nhận = người nhận), một lần, và chỉ tin chưa bị thay (trigger). Xác nhận **không**
   ghi `attendance_day`. Vai ghi chỉ được `UPDATE` ba cột xác nhận · thay; không xoá (QD-50); sửa có vết (QD-52).
3. **Cửa** (lát BE của `QLN-02`): chủ quán gửi (`owner_only`), gửi lại cùng mã ⇒ trả đúng tin cũ, mã của tin khác người
   khác ⇒ từ chối có tên; người nhận xác nhận tin của mình, bấm lần hai ⇒ trả lại tin như cũ, tin người khác hay tin đã bị
   thay ⇒ từ chối có tên; chủ quán đọc mọi tin của một ngày làm; người làm đọc tin đang hiệu lực của mình. Backend (tầng 3)
   kiểm giờ đến thuộc ngày làm theo múi giờ quán, như `arrived_at` (ADR-150 điểm 1).
4. **Báo mỗi giờ là con số backend tính lúc đọc**, không bảng thông báo, không tác vụ chạy nền, không dịch vụ ngoài: với
   mỗi tin **đang hiệu lực, chưa xác nhận, ngày làm chưa qua** (so với ngày hôm nay theo múi giờ quán), cửa đọc của chủ quán
   trả `reminder_count` = số giờ tròn đã trôi từ lúc gửi (0 trong giờ đầu). Tin đã xác nhận, đã bị thay, hay có ngày làm đã
   qua ⇒ không có `reminder_count` (dừng báo). FE của chủ quán đọc lại theo nhịp sẵn có (quay lại cửa sổ, kéo định kỳ) và
   hiện một thông báo trong app mỗi khi con số của một tin **tăng** — nhớ con số đã báo trên máy. Mốc tính từ **lúc gửi**,
   không theo giờ chẵn: tin gửi 20:40 báo lúc 21:40, 22:40… Tin mới thay tin cũ thì đếm lại từ lúc gửi tin mới.

**Rejected alternatives:**
- *Thêm cột xác nhận vào `station_message`.* Bảng chỉ thêm theo I-038; tin chữ trơn không cần xác nhận; quyền gửi khác lớp.
- *Bảng thông báo + tác vụ nền mỗi giờ chèn dòng.* Thêm một tiến trình phải sống, phải chống chạy trùng, và thông báo vẫn chỉ
  hiện khi chủ quán mở app — con số tính lúc đọc cho cùng kết quả trên app mà không thêm phần chạy nền.
- *Đẩy thông báo ra ngoài (web push, SMS).* Lời là *"trên app"*; thêm phụ thuộc ngoài trái `01-ranh-gioi-he-thong.md`.
- *Báo theo giờ chẵn.* Tin gửi 20:55 sẽ báo lúc 21:00 sau năm phút — không đúng *"1 tiếng 1 lần"*.
- *Nhiều tin độc lập cho cùng người cùng ngày.* Chủ repo chọn *tin mới thay tin cũ* (lượt năm).

**Applies to:** `QLN-02` · `QLN-11` · I-050 · ADR-137 · ADR-150 · `master_plan/shop-facts.md` §8.12 điểm 1.

## ADR-161 — Cửa gọi món QR không đọc danh tính: trình duyệt đang đăng nhập tài khoản quán vẫn gọi món như khách

**Status:** **Đã chốt** 2026-12-16 (Claude Code viết ở `T-498`, mức **L2**). Lời chủ repo 2026-12-16: *"bỏ feature trên ai
đặt món cũng dc"* — bỏ câu báo T-485 và việc chặn đứng sau nó. Cách làm dưới đây là thiết kế của phiên.

**Context:** `POST /qr-codes/{code}/orders` truyền người của phiên (cookie) cùng mã QR vào lớp `quay_hoac_khach`; có người
thì lớp đòi người ấy đang đứng quầy, nên chủ quán hay nhân viên ngoài ca mở trang `/ban/[ma]` trên máy mình đã đăng nhập bị
403 `not_on_counter_duty` (T-485 chỉ đổi câu báo). Đường web `POST /online-orders` đã bỏ qua danh tính từ ADR-088; hợp đồng
cũng khai `security: []` cho cửa QR.

**Decision:** handler đường QR dựng `authz.Caller` chỉ với mã QR, không đọc người của phiên — mọi lượt qua mã hiện hành là
lượt của khách, bàn tra từ mã, không khai người thao tác. Đặt hộ tại quầy (`POST /table-orders`, có `dining_table_id`, không
mã) giữ nguyên: đòi người đứng quầy. Lớp `quay_hoac_khach` và `authz` không đổi.

**Consequences:** người của quán gọi qua QR thì đơn ghi như khách (`qr_table`, chờ duyệt), không mang tên người ấy — muốn đơn
mang tên người thì đứng quầy và đặt hộ. Câu báo T-485 ở `fe/src/app/ban/_components/loi-khach.ts` không còn đường nào chạm tới.

**Rejected:** *cho người ngoài quầy qua lớp khi có mã QR nhưng vẫn khai người thao tác* — đơn QR sẽ mang tên một người không
đứng quầy, lẫn với đơn đặt hộ; *đổi lớp của cả cửa `don/tao_luot_goi`* — mở luôn đặt hộ tại quầy cho người ngoài ca.

**Applies to:** `T-498` · `T-485` · ADR-088 · `docs/product/3-be/02-vai-va-quyen.md` dòng `quay_hoac_khach`.

## ADR-162 — Thời tiết một ngày bán là một dòng mỗi ngày, năm ô là năm cột cờ; chủ quán chỉ ghi cho ngày mai, ghi lại là sửa có vết

**Status:** **Đã chốt** 2026-12-15 (Claude Code viết ở `QLN-03`, mức **L2**; viết lúc đầu với số `ADR-161`, đổi thành
`ADR-162` ngày 2026-12-16 ở T-506 vì T-498 đã dùng số 161 trên `P4A-01` — đầu file migration `20261215120000_thoi_tiet.up.sql`
vẫn ghi số cũ, QC-05 cấm sửa; chủ repo giao *"làm tiếp QLN-12"*, Claude tự
làm luôn bước backend nó chờ). Lời quán: `master_plan/shop-facts.md` §8.12 lượt ba — giữ năm ô thời tiết, tick được nhiều ô,
ở bước *Cuối buổi*; thời tiết do chủ quán tự ghi cho mai. Mọi cơ chế dưới đây là thiết kế của phiên, không phải lời.

**Context:** khối `ThoiTietNgayMai` của bản thiết kế cho chủ quán tick năm ô (nắng · mưa · rét · nồm · gió to) và ghi thêm,
hôm sau dải *Hôm nay: …* ở đầu *Việc giao* đọc lại. Chưa có chỗ cất. `QC-04` không có kiểu mảng cho vai trò cột nào; cờ có/không
là `boolean`; văn bản người đọc là `text COLLATE "vi-x-icu"` (`QD-60`).

**Decision:**
1. **Bảng `weather_day`, một dòng mỗi ngày bán** (khoá duy nhất `sale_date`): năm cột cờ `sunny · rainy · cold · humid ·
   strong_wind` ứng với mã hợp đồng `nang · mua · ret · nom · gio_to`, ghi thêm `note` (null hoặc có chữ, tối đa 200 ký tự),
   người và lúc ghi của lần mới nhất. Mã ngoài năm mã không biểu diễn được ở tầng 1; cửa ghi từ chối mã lạ và mã lặp (tầng 3).
2. **Ghi lại cùng ngày là `UPDATE` có vết** (`record_revision_capture`, lý do mã cửa `thoitiet/ghi`), không thêm dòng; vai ghi
   chỉ được sửa năm cờ, ghi thêm, người và lúc ghi; không xoá (QD-50).
3. **Cửa** `PUT /weather-days/{sale_date}` (`chu_quan`) tạo hoặc sửa nguyên tử, như `PUT /daily-minimums/{sale_date}`: PUT
   ghi đè cả trạng thái nên gửi lại là vô hại, không cần dấu gửi lại. Chỉ nhận **ngày mai** theo lịch Việt Nam (ngày bán kế
   tiếp, `02-thoi-gian-ngay-ban.md` §1); ngày khác trả `invalid_request` field `sale_date`. `GET /weather-days/{sale_date}`
   (`chu_quan`) trả `weather_day` hoặc null; dải *Hôm nay* đọc ngày bán hiện tại qua cùng cửa.

**Rejected alternatives:**
- *Cột `text[]` có CHECK tập con.* Trái `QC-04` (không vai trò nào là mảng) và cần hàm riêng để chặn mã lặp.
- *Bảng con một dòng mỗi mã.* Năm mã cố định; bảng con thêm một giao dịch xoá-thêm mỗi lần sửa, trái QD-50.
- *Mỗi lần tick là một dòng mới.* Hai nguồn cho cùng một ngày; dải *Hôm nay* phải chọn dòng nào. Vết đã giữ lịch sử.
- *Nhận mọi ngày từ hôm nay.* Phiếu chỉ cần *ngày mai*; mở rộng khi có lời.

**Applies to:** `QLN-03` · `QLN-12` · `master_plan/shop-facts.md` §8.12 lượt ba · `QC-04` · `QD-60`.

## ADR-163 — Câu nhắc nhanh là một sổ của chủ quán; gửi một câu thêm một dòng lượt gửi và mỗi người làm một tin hộp tin qua `hoptin/ghi`

**Status:** **Đã chốt** 2026-12-16 (Claude Code viết ở `QLN-04`, mức **L2**; chủ repo giao *"bạn tự làm hết"*). Lời quán:
`master_plan/shop-facts.md` §8.12 điểm 4 (a) — danh sách câu nhắc **do chủ quán soạn**, máy không sinh câu — và lượt bốn điểm 5
— một câu gửi tới **mọi tài khoản người làm đang hoạt động, kể cả người hôm nay nghỉ**. Mọi cơ chế dưới đây là thiết kế của phiên.

**Context:** khối *Nhắc nhanh* của bản thiết kế `quan-ly-ngay-ui-ux-pro-max.html` cho chủ quán bấm một câu soạn sẵn để gửi tới
mọi người. Hộp tin đã có (ADR-137): `station_message` chỉ thêm, `hoptin/ghi` là chủ duy nhất của INSERT, chạy trong giao dịch
của cửa gọi; `submission_code` duy nhất trên toàn bảng. Chưa có chỗ cất câu nhắc.

**Decision:**
1. **Bảng `quick_reminder`**: một dòng mỗi câu — chữ (`QD-60`, 1–500 ký tự có chữ, bằng giới hạn thân tin để câu nào cũng gửi
   được), người và lúc tạo, cặp ẩn `hidden_at` · `hidden_by_person_id` theo khuôn `assigned_task`. Sửa chữ và ẩn là `UPDATE` có
   vết (`record_revision_capture`, lý do là mã cửa); không xoá (QD-50). Thứ tự là thứ tự tạo (`id`).
2. **Bảng `quick_reminder_send`**: một dòng mỗi lần bấm gửi — câu, dấu `submission_code` (duy nhất), người gửi, lúc gửi. Bảng
   này giữ phép *gửi lại không tạo thêm*: dấu trùng là lần gửi lại.
3. **Cửa** (cả năm lớp `chu_quan`): `GET /quick-reminders` đọc câu chưa ẩn; `POST /quick-reminders` thêm (`nhacnhanh/them`);
   `PUT /quick-reminders/{id}` sửa chữ (`nhacnhanh/sua`); `POST /quick-reminders/{id}/hiding` ẩn (`nhacnhanh/an`);
   `POST /quick-reminders/{id}/sendings` gửi (`nhacnhanh/gui`). Câu đã ẩn hay không có trả `quick_reminder_not_found` (404)
   ở sửa, ẩn và gửi.
4. **Gửi**: xét hình → quyền → dấu → luật → ghi. Dấu đã có: cùng câu trả **200** lượt gửi cũ và các tin của nó, khác câu trả
   `submission_code_conflict`. Dấu mới: thêm một dòng `quick_reminder_send`, rồi với mỗi người có tài khoản `hoat_dong` mà
   `person.is_owner` là false (không lọc theo chấm công hay báo nghỉ) gọi `hoptin.Ghi` với `work_code = 'khac'`, thân là chữ câu
   lúc gửi, dấu tin `<dấu>:<person_id>`. Trả **201**. Tranh chấp khoá duy nhất của dấu chạy lại cả giao dịch, tối đa bốn lần.

**Rejected alternatives:**
- *Thêm cột `quick_reminder_id` vào `station_message`.* Đổi bảng tin dùng chung chỉ để một nguồn biết mình; I-038 giữ bảng tin
  không trỏ tới bảng nghiệp vụ khác.
- *Không bảng lượt gửi, nhận lần gửi lại bằng tiền tố dấu tin.* So *cùng câu* phải suy từ thân tin, mà chữ câu sửa được.
- *Một tin về quầy (người nhận rỗng).* Lời là *mọi người làm*, không phải quầy; người nghỉ hôm nay vẫn nhận.
- *Gửi cả chủ quán khác.* Người mang cờ chủ quán là người gửi, không phải người làm; ràng buộc tin cũng cấm gửi cho chính mình.

**Applies to:** `QLN-04` · `QLN-13` · `master_plan/shop-facts.md` §8.12 · ADR-137 · `I-038` · `QD-50` · `QD-60`.

## ADR-164 — Ghi nhanh là một sổ chỉ chủ quán, mỗi ghi chú thuộc ngày bán lúc ghi; đánh dấu xong, bỏ đánh dấu và ẩn là sửa có vết; cuối buổi đọc ghi chú chưa xong của ngày

**Status:** **Đã chốt** 2026-12-16 (Claude Code viết ở `QLN-05`, mức **L2**; chủ repo giao Claude tự làm từ thiết kế tới nhập
`P4A-01`). Lời quán: `master_plan/shop-facts.md` §8.12 điểm 4 (b) — một **mục ghi nhanh** của chủ quán — và (c) — **cuối buổi**
máy **nhắc lại** các ghi chú ấy để chủ quán nhớ làm; lượt bốn điểm 4 — ghi âm *"làm luôn, giữ tới khi xoá"*, tệp giữ tới khi chủ
quán đánh dấu xong hoặc ẩn ghi chú. Mọi cơ chế dưới đây là thiết kế của phiên; ghi âm là `QLN-08`, không làm ở đây.

**Context:** bản thiết kế `quan-ly-ngay-ui-ux-pro-max.html` có khối *Ghi nhanh* và bước *Cuối buổi*. `staff-notes` là ghi chú
**về một người** (NV-04), không dùng được cho việc chủ quán tự nhớ. Chưa có chỗ cất ghi chú của chủ quán.

**Decision:**
1. **Bảng `quick_note`**: một dòng mỗi ghi chú — chữ (`QD-60`, 1–500 ký tự có chữ, bằng trần câu nhắc nhanh của ADR-163 để FE
   dùng một ô nhập), người và lúc ghi (`created_at`, `QD-34`), **ngày bán** `sale_date`, cặp xong `done_at` ·
   `done_by_person_id`, cặp ẩn `hidden_at` · `hidden_by_person_id` theo khuôn `quick_reminder`. Chữ không sửa (cửa không có,
   vai ghi không có quyền cột); không xoá (QD-50).
2. **"Ngày" của ghi chú là ngày bán theo lịch Việt Nam lúc ghi** (`QD-31`, `02-thoi-gian-ngay-ban.md` §1): cột `sale_date`
   mặc định `(now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date`, và database buộc `sale_date` khớp `created_at` quy bằng múi giờ
   quán (`quick_note_sale_date_of_created_at_check`, khuôn ADR-146). Ghi chú không dời ngày.
3. **Đánh dấu xong và bỏ đánh dấu là một cửa `ghinhanh/danh_dau`** (`PUT /quick-notes/{id}/done`, thân `{ done }`): cả hai
   ghi cùng ô `done_at` · `done_by_person_id`, mà Gate 1f đòi một ô một cửa. Đánh dấu ghi `now()` và người của phiên; bỏ đánh
   dấu đặt cả hai về null. Đổi trạng thái là `UPDATE` có vết (`record_revision_capture`, lý do là mã cửa). Đặt đúng trạng thái
   đang có là không đổi: trả 200, không ghi, không thêm vết.
4. **Ẩn là cửa `ghinhanh/an`** (`POST /quick-notes/{id}/hiding`), `UPDATE` có vết ghi `hidden_at` · `hidden_by_person_id`.
   Ghi chú không có hoặc đã ẩn trả `quick_note_not_found` (404) ở cả đánh dấu và ẩn; ẩn rồi không bỏ ẩn được.
5. **Hai cửa đọc** (cả hai lớp `chu_quan`, tham số `sale_date` tuỳ chọn, mặc định hôm nay theo lịch Việt Nam):
   `GET /quick-notes` trả mọi ghi chú **chưa ẩn** của ngày, xong và chưa xong, cho khối *Ghi nhanh*;
   `GET /quick-notes/end-of-day` trả ghi chú **chưa xong, chưa ẩn** của ngày được hỏi, cho bước *Cuối buổi*. Cùng hình
   `{ sale_date, notes, read_at }`, theo thứ tự ghi.
6. **Thêm là cửa `ghinhanh/them`** (`POST /quick-notes`, thân `{ body }`): ngày bán và người do database và phiên quyết, thân
   không mang ngày.
7. **Đường cho `QLN-08`**: ghi âm sẽ là bảng riêng trỏ tới `quick_note(id)`; luật *"giữ tới khi đánh dấu xong hoặc ẩn"* đọc
   được từ `done_at` · `hidden_at` của bảng này, nên `QLN-08` không phải đổi `quick_note`. Bỏ đánh dấu xong sau khi tệp đã bị
   xử lý thế nào là câu của ADR ghi âm.

**Rejected alternatives:**
- *Cột `status` (mở · xong · ẩn).* Mất người và lúc của từng bước; cặp mốc giữ cả hai, đúng khuôn ẩn đã có.
- *Hai cửa `xong` và `bo_xong`.* Hai cửa chung ô `done_at` — Gate 1f đỏ (ADR-082 điểm 3).
- *Cuối buổi gom cả ghi chú chưa xong của những ngày trước.* Lời chỉ nói *cuối buổi nhắc lại*; gom ngày cũ là luật mới chưa có
  lời. FE muốn xem ngày cũ thì hỏi `sale_date` của ngày ấy.
- *Ngày do FE gửi.* Một ghi chú ghi lúc 23:30 giờ máy khách lệch múi sẽ rơi sang ngày khác; ngày lấy từ mốc database (QD-31).
- *Cho sửa chữ ghi chú.* Phiếu không đòi; ghi chú sai thì ẩn và ghi lại.

**Applies to:** `QLN-05` · `QLN-08` · `QLN-13` · `QLN-14` · `master_plan/shop-facts.md` §8.12 · ADR-146 · ADR-163 · `QD-31` ·
`QD-34` · `QD-50` · `QD-60`.

## ADR-165 — Nhịp ngày là số đơn trung bình mỗi nửa giờ của bốn ngày cùng thứ gần nhất, chỉ chia cho ngày có bán; *Đông nhất* và *Vắng từ* là luật cố định tính ở backend

**Status:** **Đã chốt** 2026-12-17 (Claude Code viết ở `QLN-07`, mức **L2**; chủ repo giao *"làm tiếp và giao việc cho gemini"*;
Gemini thi công theo phiếu, Claude duyệt). Lời quán: `master_plan/shop-facts.md` §8.12 điểm 3 — giờ đông, giờ vắng **máy tự
tính từ đơn đã bán thật**, chủ quán không tự đặt. Giờ bán 06:00–11:00 (§1). Chọn bao nhiêu tuần, có tách theo thứ không, đơn
nào tính, luật *Đông nhất* · *Vắng từ* đều là thiết kế của phiên (§8.12 điểm 3 ghi rõ *"là thiết kế, không phải lời"*).

**Context:** khối *Nhịp ngày* của bản thiết kế `quan-ly-ngay-ui-ux-pro-max.html` vẽ mười cột đơn trung bình mỗi nửa giờ trong
giờ bán, chữ *Đông nhất 07:00–08:30* và *Vắng từ …*. Chưa có cửa đọc nào trả số theo nửa giờ.

**Decision:**
1. **Ngày mẫu** của ngày được hỏi `D` là bốn ngày **cùng thứ** ngay trước nó: `D−7`, `D−14`, `D−21`, `D−28`. Không tính chính
   `D` (đang bán dở). Quán bán mọi ngày, nhịp thứ Bảy, Chủ nhật khác ngày thường, nên tách theo thứ; bốn tuần đủ gần để theo mùa.
2. **Đơn tính** là đơn đã bán thật, cùng định nghĩa đếm đơn của Tổng kết kỳ: `sales_order` có `status <> 'cancelled'` và có
   hoá đơn — `bill.sales_order_id` trỏ tới nó, hoặc nó thuộc phiên bàn có hoá đơn (`bill.table_session_id = sales_order.table_session_id`).
   Mốc của đơn là `sales_order.created_at` quy giờ Việt Nam; ngày của đơn là ngày lịch của mốc ấy.
3. **Mười ô nửa giờ** 06:00, 06:30, …, 10:30; đơn có mốc ngoài `[06:00, 11:00)` không vào ô nào.
4. **Ngày không bán không kéo trung bình xuống**: chỉ ngày mẫu có ít nhất một đơn tính trong giờ bán mới là *ngày tính*
   (`days_counted`). Trung bình một ô = tổng đơn của ô trên các ngày tính ÷ `days_counted`, trả chuỗi thập phân **đúng một chữ số
   sau dấu chấm**, làm tròn nửa xa 0 (`"2.5"`, `"3.0"`). `days_counted = 0` ⇒ mọi trung bình là `null`.
5. **Đông nhất** (tính trên tổng đơn, cùng mẫu số nên so tổng là so trung bình): gọi `M` là tổng lớn nhất của một ô. `M = 0`
   ⇒ không có *Đông nhất*. Ngược lại, khoảng đông là dãy ô liền nhau chứa ô **đầu tiên** đạt `M`, mỗi ô có tổng ≥ 80% `M`
   (so nguyên: `10 × tổng ≥ 8 × M`); `peak_from` là giờ đầu ô đầu, `peak_to` là giờ cuối ô cuối (giờ đầu + 30 phút).
6. **Vắng từ**: ô đầu tiên **sau** khoảng đông có tổng ≤ 50% `M` (`2 × tổng ≤ M`); `quiet_from` là giờ đầu ô ấy, không có ⇒ `null`.
7. **Cửa**: `GET /day-rhythm?sale_date=YYYY-MM-DD` (tuỳ chọn, mặc định hôm nay theo lịch Việt Nam), lớp `chu_quan`, chỉ đọc.
   Trả `{ sale_date, sample_dates, days_counted, slots: [{ start, order_count, average_orders }], peak_from, peak_to,
   quiet_from, read_at }`. `sample_dates` theo thứ tự cũ → mới. Sai hình `sale_date` ⇒ `invalid_request` field `sale_date`, xét
   trước quyền.

**Rejected alternatives:**
- *Mọi ngày trong 28 ngày, không tách thứ.* Cuối tuần đông hơn ngày thường thì trung bình chung sai cả hai.
- *Chia cho bốn ngày cố định.* Một ngày nghỉ (Tết, quán đóng) kéo cả cột xuống — phiếu đòi không được thế.
- *FE tự tính Đông nhất · Vắng từ.* Luật nằm hai nơi; backend trả sẵn để mọi màn đọc cùng một kết quả.
- *Đếm theo `bill.booked_at`.* Mốc thu tiền trễ hơn lúc khách gọi; nhịp đông là lúc khách tới.

**Sửa đổi 2026-12-24 (TQ3-08, Claude; thiết kế, không phải lời quán).** Cửa trả thêm số của **chính ngày được hỏi** để màn so hôm nay với mức
thường. Bốn ngày mẫu, trung bình, *Đông nhất* và *Vắng từ* của mức thường không đổi.
1. *Đơn của chính ngày ấy* là đơn đã duyệt và chưa huỷ (`id_if_approved` có giá trị, `status <> 'cancelled'`), **kể cả chưa thu tiền**; đơn mới và
   đơn chờ duyệt không tính. Khác điểm 2 vì ngày đang chạy: luật *phải có hoá đơn* sẽ làm bàn đang ăn biến mất khỏi biểu đồ. Mốc, ngày và mười ô theo
   điểm 2 và 3. Hệ quả: đơn đã duyệt mà không bao giờ thu tiền được đếm ở đây nhưng không vào mức thường của tuần sau.
2. Ô chưa bắt đầu tính theo lúc đọc, và mọi ô của ngày ở tương lai, là `null`; ô đã bắt đầu mà không có đơn là 0.
3. Khoảng đông và giờ vắng của chính ngày ấy theo đúng luật ở điểm 5–6, chỉ có khi ngày đã hết giờ bán (lúc đọc từ 11:00 của ngày ấy); trước đó là `null`,
   vì đỉnh của nửa buổi chưa phải đỉnh của ngày.
4. Lúc đọc lấy từ `ngayban.DongHo` như mọi cửa khác, để một phản hồi chỉ có một mốc.

**Applies to:** `QLN-07` · `QLN-15` · `TQ3-08` · `master_plan/shop-facts.md` §1 · §8.12 điểm 3 · ADR-149.

## ADR-166 — Tiền công là sổ ghi chủ quán điền: nhịp trả là thuộc tính của người; mỗi dòng một người làm · một kỳ (một ngày, hoặc một tuần kết thúc thứ Bảy) · một số nguyên VND > 0; sửa số và bỏ dòng có lý do, không xoá; sổ không chạm két

**Status:** **Đã chốt** 2026-12-17 (Claude Code viết ở `QLN-06`, mức **L2**; chủ repo giao *"tiếp tục làm các task trên"*).
Lời quán: `master_plan/shop-facts.md` §8.12 điểm 5 (lượt hai · ba 2026-12-10) và lượt bốn điểm 1 · 1(a) (2026-12-11): máy
**không** tính tiền công, chủ quán tự điền; mỗi người một nhịp trả **theo ngày** hoặc **theo tháng**; người trả theo ngày nhắc
mỗi cuối buổi, người trả theo tháng nhắc mỗi thứ Bảy và điền **số của tuần đó**; tiền công **chỉ là sổ ghi, không lấy từ
két**; tuần vắt hai tháng thuộc **tháng của ngày thứ Bảy**. Phần dưới ngoài các câu ấy là thiết kế của phiên.

**Context:** khối *Tiền công — chủ quán tự điền* của bản thiết kế `quan-ly-ngay-ui-ux-pro-max.html` cần biết ai trả theo
nhịp nào và đã điền số cho kỳ nào. `GET /staff-payments` chỉ đọc tạm ứng · thưởng (ADR-073), không có chỗ ghi tiền công.

**Decision:**
1. **Nhịp trả** là cột `person.pay_rhythm_code` (`theo_ngay` · `theo_thang`, rỗng = chủ quán chưa đặt, máy không nhắc người ấy).
   Chỉ người làm có nhịp; chủ quán (`is_owner`) không. Đổi nhịp là UPDATE có vết với lý do là mã cửa (QD-52), không giữ bảng
   lịch sử riêng — vết đủ để biết ai đổi lúc nào.
2. **Một dòng tiền công** (`wage_entry`) là: người làm · loại kỳ `period_kind_code` (`ngay` · `tuan`) · ngày của kỳ · số nguyên VND > 0 · người ghi
   · lúc ghi. Kỳ `ngay` là chính ngày công; kỳ `tuan` mang **ngày thứ Bảy** kết thúc tuần (database buộc thứ Bảy). Loại kỳ
   theo nhịp của người **lúc ghi** (`theo_ngay` → `ngay`, `theo_thang` → `tuan`), cửa quyết, client không gửi; người chưa có
   nhịp thì không ghi được. Ngày của kỳ không sau hôm nay theo lịch Việt Nam (tầng 3).
3. **Tháng của một dòng** là tháng của ngày của kỳ — với kỳ tuần đó là tháng của ngày thứ Bảy, đúng lời lượt bốn (a), không
   cần cột thứ hai. Máy **không** cộng dòng thành lương tháng; cửa đọc trả dòng.
4. **Mỗi người, mỗi kỳ nhiều nhất một dòng sống** (chỉ mục duy nhất trên dòng chưa bỏ). Bấm lặp hay hai máy cùng điền thì lần
   sau bị từ chối `wage_entry_exists`, không cần dấu gửi lại.
5. **Sửa số** là UPDATE `amount_vnd` có lý do chủ quán gõ (1–500 ký tự) làm lý do vết. **Bỏ dòng** ghi `voided_at` ·
   `voided_by_person_id`, lý do chủ quán gõ là lý do vết; dòng đã bỏ không sửa, không bỏ lại (trigger). Không xoá (QD-50).
6. **Không chạm két**: `wage_entry` chỉ có khoá ngoại tới `person`, không bảng nào trỏ tới nó; không phép đối chiếu két nào
   đọc nó (I-051).
7. **Cửa** (gói `tiencong`, lớp `chu_quan`): `PUT /pay-rhythms/{person_id}` (đặt hay bỏ nhịp), `POST /wage-entries`,
   `PUT /wage-entries/{wage_entry_id}` (sửa số có lý do), `POST /wage-entries/{wage_entry_id}/voiding` (bỏ có lý do),
   `GET /wage-book?from=&to=` (người làm kèm nhịp, và dòng sống có ngày của kỳ trong khoảng, tối đa 62 ngày; không tổng).

**Rejected alternatives:**
- *Bảng nhịp trả có hiệu lực theo ngày.* Lời không hỏi nhịp của quá khứ; dòng tiền công đã mang loại kỳ của nó.
- *Kỳ tuần mang ngày thứ Hai đầu tuần.* Lời gắn tuần với thứ Bảy (ngày nhắc, tháng của tuần); mang thẳng thứ Bảy thì lọc tháng
  là lọc ngày.
- *Cho cùng người nhiều dòng một kỳ rồi cộng.* Máy không cộng tiền công (§8.12 điểm 5); hai dòng một kỳ chỉ sinh nhầm.
- *Ghi tiền công qua két như tạm ứng.* Lời lượt bốn điểm 1 nói không.

**Applies to:** `QLN-06` · `QLN-14` · `master_plan/shop-facts.md` §8.12 điểm 5 · lượt bốn điểm 1 · I-051 · ADR-073.

## ADR-167 — Ghi âm của ghi nhanh là một tệp mỗi ghi chú trong kho tệp chung; chỉ chủ quán tải lên và nghe; thôi phát khi ghi chú xong hoặc ẩn, tệp không bị xoá

**Status:** **Đã chốt** 2026-12-20 (Claude Code viết ở `QLN-08`, mức **L2**; chủ repo giao *"hãy tiếp tục task trong backlog
trên"*, không chọn từng điểm). Lời quán: `master_plan/shop-facts.md` §8.12 điểm 4 (b) — ghi nhanh *"nếu được thì có phần ghi
âm"* — và lượt bốn điểm 4 — *"Làm luôn, giữ tới khi xoá"*, tệp giữ tới khi chủ quán đánh dấu xong hoặc ẩn ghi chú. Mọi cơ chế
dưới đây là thiết kế của phiên; hai con số (cỡ tệp, độ dài) là đoán, chủ repo đổi được.

**Context:** ADR-164 điểm 7 để đường cho ghi âm: bảng riêng trỏ tới `quick_note(id)`, luật *giữ tới khi xong hoặc ẩn* đọc từ
`done_at` · `hidden_at`. Hệ thống đã có kho tệp bền vững `BANHCUON_FILE_DIR` cho ảnh món, ảnh combo và tệp đào tạo (ADR-107,
ADR-114). Điện thoại ghi âm trong trình duyệt bằng `MediaRecorder`: Chrome và Android ra WebM (Opus), Safari trên iPhone ra MP4
âm thanh, Firefox ra Ogg.

**Decision:**
1. **Bảng `quick_note_recording`**, một dòng mỗi tệp: ghi chú (`quick_note_id`, **duy nhất** — mỗi ghi chú nhiều nhất một ghi
   âm), khoá tệp `file_code` (`QD-61`, dạng `recordings/quick-notes/<32 hex>.<webm|m4a|ogg>` buộc ở database, khuôn
   `menu_item_image_code_format_check`), cỡ `byte_size` (1 byte tới 10 MiB), người và lúc tải lên. Chỉ thêm: vai ghi có
   SELECT, INSERT, không UPDATE, không DELETE; không xoá (`QD-50`). Bảng vẫn mang trigger vết (`QD-52`) để một lần sửa tay
   của chủ lược đồ cũng để lại dấu.
2. **Cửa `ghinhanh/ghi_am`** (`POST /quick-notes/{quick_note_id}/recording`, multipart một trường `file`), lớp `chu_quan`.
   Thứ tự xét: hình (mã ghi chú, có đúng một tệp không rỗng — `invalid_request` field `file`; quá 10 MiB — `file_too_large`;
   loại tệp không nhận — `invalid_request` field `file`) → quyền → ghi chú chưa ẩn (`quick_note_not_found`) → chưa xong
   (`quick_note_done`, 409) → chưa có ghi âm (`quick_note_recording_exists`, 409, từ chỉ mục duy nhất) → ghi. Ghi âm gắn
   **sau** khi ghi chú đã có: ghi chú vẫn cần chữ (ADR-164 điểm 1), cửa thêm ghi chú giữ nguyên.
3. **Loại tệp nhận bằng nội dung** (ADR-114 điểm 3), không bằng tên hay Content-Type người gửi khai: đầu EBML ⇒ `.webm`,
   hộp `ftyp` ở byte 4 ⇒ `.m4a`, `OggS` ⇒ `.ogg`. Phát lại với `audio/webm` · `audio/mp4` · `audio/ogg` theo đuôi khoá.
4. **Cỡ tối đa 10 MiB; độ dài tối đa 5 phút do trang ghi tự dừng.** Máy chủ không đọc độ dài trong tệp; 10 MiB đủ cho 5 phút
   AAC 128 kbps của iPhone và dư cho Opus. Hai số là đoán của phiên.
5. **Không tệp mồ côi** (ADR-114 điểm 4): tệp ghi vào kho trong giao dịch, sau các bước kiểm ghi chú và trước câu thêm
   dòng; giao dịch lỗi vì bất kỳ lý do nào thì xoá tệp — khuôn cửa ảnh món.
6. **Cửa nghe `GET /quick-notes/{quick_note_id}/recording`**, lớp `chu_quan`, `Cache-Control: no-store`. Ghi chú không có trả
   `quick_note_not_found`; ghi chú **đã xong hoặc đã ẩn**, chưa có ghi âm, hay tệp mất khỏi kho đều trả
   `quick_note_recording_missing` (404).
7. **"Giữ tới khi xoá" là thôi phát, không xoá tệp.** Lúc chủ quán đánh dấu xong hoặc ẩn, cửa nghe thôi trả tệp và
   `QuickNote.has_recording` thành `false`; tệp và dòng vẫn còn. Bỏ đánh dấu xong thì nghe lại được, vì tệp chưa mất. *Suy ra,
   chưa xác nhận* (F-004): lời *"giữ tới khi xoá"* không nói phải xoá hẳn khỏi máy chủ; xoá hẳn cần một cửa xoá tệp mà QD-50 và
   các kho tệp khác đều chưa có. Dọn kho định kỳ là việc sau, nếu chủ repo muốn.
8. **`QuickNote.has_recording`** (boolean, luôn có): `true` khi ghi chú có ghi âm **và** chưa xong, chưa ẩn — tức đúng lúc cửa
   nghe trả tệp. Hai cửa đọc danh sách và các cửa ghi trả cùng trường này.

**Rejected alternatives:**
- *Ghi chú và tệp trong một lời gọi multipart.* Đổi hình cửa `POST /quick-notes` đang dùng; lời gọi lớn dễ đứt trên mạng di
  động mà không biết ghi chú đã thêm chưa. Hai bước để chữ luôn lưu được trước, tệp gửi lại riêng.
- *Cho ghi chú chỉ có tiếng, không chữ.* Phải nới `quick_note_body_check` và cửa thêm; trang tự đặt chữ thay khi người dùng
  chỉ ghi âm.
- *Nhiều ghi âm mỗi ghi chú.* Phiếu nói *tệp ghi âm gắn với một ghi nhanh*; ghi thêm ý thì thêm ghi chú mới.
- *Xoá hẳn tệp lúc xong hoặc ẩn.* Bỏ đánh dấu xong thì mất tiếng không lấy lại được; cần quyền xoá trong kho mà hệ thống chưa
  cấp cho cửa nào.
- *Tin Content-Type người gửi.* Ai cũng khai được (ADR-114).

**Applies to:** `QLN-08` · `QLN-13` · ADR-107 · ADR-114 · ADR-164 · `QD-50` · `QD-52` · `QD-61`.

## ADR-168 — Ảnh bộ món yêu thích là một khoá trong danh sách ảnh trình bày cố định; khoá rời danh sách thì bộ về ô trống; đổi ảnh đi qua cửa lưu bộ đang có

**Status:** **Đã chốt** 2026-12-21 (Claude Code viết ở `YEUTHICHMOI-08`, mức **L3**). Chủ repo chọn trong câu hỏi có sẵn
phương án cùng ngày: nguồn ảnh là **danh sách cố định** (không phải ảnh món · combo trên thực đơn), và ảnh bị bỏ khỏi danh
sách thì bộ **về ô trống** (không giữ ảnh cũ). Lời gốc (2026-12-20, `T-513`): *"món yêu thích có ảnh có thể đem 1 số ảnh có
sẵn để cho khách chọn nếu không chọn dc hãy để mặc định ô trống"*. Điểm 3–7 là thiết kế của phiên, chủ repo chưa duyệt
từng điểm.

**Context:** Bản thiết kế `docs/product/4-fe/thiet_ke/styke/yeu-thich-ui-ux-pro-max-v2.html` cho khách chọn ảnh cho bộ từ
chín ảnh trình bày có sẵn trong `fe/public/images/san-pham/` (khối `ChonAnhBo`), ô đầu *Không ảnh*. `FavouriteSet`
(`docs/product/3-be/openapi.yaml`) và bảng `customer_favourite_set` chưa có trường ảnh. Ảnh món và ảnh combo chủ quán tải
lên đã sống trong kho tệp `BANHCUON_FILE_DIR` (ADR-142); `AnhSanPham` dùng chính các ảnh trình bày kia làm ảnh dự phòng.

**Decision:**
1. **Bộ lưu một khoá ảnh**, cột `customer_favourite_set.image_code text NULL` (hậu tố `_code` theo `QD-61`; API gọi trường là
   `image_key` — tên cột sửa 2026-12-21 ở `YEUTHICHMOI-09`): `NULL` = chưa chọn, FE vẽ ô trống viền đứt có
   biểu tượng và chữ *Thêm ảnh*. Áp cho cả bộ `rieng` và `da_luu`. Không tệp nào của khách, không ảnh tải lên.
2. **Danh sách ảnh hợp lệ có một owner: enum `FavouriteSetImageKey` trong `docs/product/3-be/openapi.yaml`** (hợp đồng thắng
   code, ADR-084). Lượt đầu chín khoá, theo đúng chín ảnh của bản thiết kế: `suat-trung` · `suat-gio` · `suat-day-du` ·
   `day-du-trung-chin` · `dia-banh-cuon` · `banh-cuon-canh` · `gio` · `banh-trung` · `mam-combo`. Backend giữ một hằng số
   cùng tập và một test đọc enum từ hợp đồng lúc chạy để hai bên không lệch; FE ánh xạ khoá → tệp trong
   `fe/public/images/san-pham/` bằng một `Record` trên kiểu sinh ra, nên thiếu một khoá thì không biên dịch được. **Thêm hay
   bỏ ảnh là việc của lập trình** (đổi hợp đồng, tăng phiên bản), chủ quán không tự thêm trên trang.
3. **Database chỉ kiểm dạng khoá** (`customer_favourite_set_image_code_format_check`: `^[a-z0-9-]{1,40}$`), không chép danh
   sách: bỏ một khoá khỏi danh sách không cần migration và không làm hỏng dòng cũ.
4. **Khoá rời danh sách thì bộ về ô trống** (lời chủ repo): backend **đọc** trả `image_key: null` cho khoá không còn trong
   danh sách; dòng trong database giữ nguyên tới lần khách lưu bộ kế tiếp. Nhờ vậy FE không bao giờ nhận khoá lạ, và lần lưu
   sau tự dọn.
5. **Ghi:** thân `POST /customer-accounts/current/favourite-sets` và `PUT …/favourite-sets/{favourite_set_id}` nhận
   `image_key` (khoá trong danh sách hoặc `null`; **thiếu = `null`**, đúng nghĩa `PUT` thay cả bộ). Khoá ngoài danh sách bị
   từ chối `invalid_request`, `field` = `image_key` — đây là lỗi hình, không cần mã mới.
6. **Đổi ảnh từ ô ảnh của thẻ bộ đi qua chính `PUT` ấy**, gửi lại tên và các dòng đang có cùng khoá mới — không mở cửa
   riêng. Một cửa ghi bộ, một dòng ma trận quyền như cũ (ADR-082, ADR-085).
7. **Ảnh không đổi giá, không vào đơn**: `image_key` không đi vào `POST /price-quotes`, giỏ hay cửa tạo lượt gọi.

**Rejected alternatives:**
- *Khách chọn ảnh của một món hay combo trên thực đơn (lưu mã món/combo).* Ảnh chủ quán tải lên tự hiện, nhưng bộ phụ thuộc
  thực đơn: món ẩn, chưa có ảnh, đổi ảnh đều phải xử lý; chủ repo chọn danh sách cố định.
- *Giữ ảnh cũ khi khoá rời danh sách.* Phải giữ tệp mãi; chủ repo chọn về ô trống.
- *Bảng danh sách ảnh trong database, chủ quán thêm được.* Cần trang quản trị và cửa tải tệp; chưa ai yêu cầu.
- *Danh sách trong CHECK của database.* Bỏ một ảnh phải dọn dữ liệu trước khi đổi ràng buộc, trái điểm 4.
- *Cửa riêng `PUT …/image`.* Thêm một cửa ghi cho một trường; `PUT` bộ đã thay cả bộ.

**Applies to:** `YEUTHICHMOI-08` · `YEUTHICHMOI-09` · `YEUTHICHMOI-10` · ADR-082 · ADR-084 · ADR-085 · ADR-102 · ADR-142.

## ADR-169 — Dòng yêu thích mang tên món, combo và lựa chọn, đọc từ bảng thực đơn lúc đọc kể cả dòng đã ngừng bán; không cất tên

**Status:** **Đã chốt** 2026-12-22 (Claude Code viết ở `YEUTHICHMOI-13`, mức **L2**). Chủ repo chọn trong câu hỏi có sẵn
phương án cùng ngày: **đổi hợp đồng** để dòng yêu thích mang tên (không giữ như cũ rồi chỉ đổi chữ), và **giữ chữ *Tạm hết
hôm nay*** cho cả món đã ngừng bán. Điểm 2–5 là thiết kế của phiên, chủ repo chưa duyệt từng điểm.

**Context:** ADR-145 điểm 3 cho FE đọc tên món từ `GET /menu`. Món chủ quán ngừng bán, combo ẩn hay lựa chọn ẩn rời
`GET /menu`, còn `FavouriteLine` chỉ mang mã, nên thẻ yêu thích hiện *Món không còn trên thực đơn* đúng lúc khách cần biết
món nào để bỏ (thấy ở nghiệm thu `YEUTHICHMOI-11`). Database không xoá cứng (`QD-50`), nên tên của mọi mã dòng yêu thích trỏ
tới vẫn còn trong `menu_item` · `menu_combo` · `menu_option`.

**Decision:**
1. **`FavouriteLine` thêm `item_name`** (tên món; với dòng combo là tên combo, như `PriceLine.item_name`) và **`option_names`**
   (tên lựa chọn, cùng thứ tự `option_ids`). Mỗi suất của dòng combo là schema mới `FavouriteLinePortion` = hình
   `PriceLinePortion` cộng `item_name`, `option_names`. Cả hai trường bắt buộc, không null.
2. **Tên đọc lúc đọc, từ chính bảng thực đơn**, trong câu đọc dòng của `GET /customer-accounts/current/favourites`, không lọc
   theo ngừng bán hay ẩn; tên chủ quán sửa thì dòng yêu thích theo tên mới. **Không cất tên** vào bảng yêu thích, không
   migration.
3. **FE lấy tên từ dòng đọc ra**, không tra `GET /menu` cho dòng đã lưu; chỉ dòng khách đang soạn ở màn dựng (chưa lưu) còn
   tra thực đơn. Ảnh món và nhóm lựa chọn để đổi vẫn từ `GET /menu`.
   *Sửa đổi 2026-12-22 (ADR-171, YEUTHICHMOI-14):* ảnh món · combo của dòng đã lưu nay cũng đi kèm dòng (`image_url`), FE
   không tra `GET /menu` để lấy ảnh dòng đã lưu nữa; nhóm lựa chọn để đổi vẫn từ `GET /menu`.
4. **Lệnh ghi và tính giá không đổi**: thân `POST` · `PUT` yêu thích và `POST /price-quotes` vẫn chỉ mang hình dòng; FE không
   gửi tên (trường lạ vẫn bị bỏ qua như cũ).
5. **Chữ hiện không đổi**: dòng không còn bán vẫn ghi *Tạm hết hôm nay* bất kể `unavailable_code` (lời chủ repo).

**Rejected alternatives:**
- *Giữ hợp đồng, chỉ đổi chữ dự phòng.* Khách vẫn không biết món nào; chủ repo không chọn.
- *Cất tên vào bảng yêu thích lúc thả tim.* Lệch khi chủ quán đổi tên, thêm cột và migration; tên đã có sẵn ở bảng thực đơn.
- *`GET /menu` trả cả món ngừng bán.* Đổi nghĩa thực đơn cho mọi màn khách chỉ để phục vụ một trang.
- *Đường đọc tên riêng theo danh sách mã.* Thêm một lời gọi và một cửa đọc cho đúng dữ liệu đã đọc trong cùng giao dịch.

**Applies to:** `YEUTHICHMOI-13` · ADR-145 · ADR-084 · ADR-102.

## ADR-170 — Bước lùi của một bước bỏ cột được so không tính thứ tự cột của đúng bảng ấy, qua một dòng miễn có hạn

**Status:** Đã chọn 2026-12-22 — chủ repo chọn *"Ngoại lệ hẹp"* và *"Ghi chú không cần chặn"* khi TKK-04 bỏ bốn cột
`delivery_*` của `customer_account` (ADR-156 điểm 10). Cách viết hàm và file miễn là thiết kế của Claude. Viết ở nhánh TKK-04 với số 169; đổi thành 170 khi gộp P4A-01 2026-12-22 vì YEUTHICHMOI-13 đã lấy số 169. Chú thích trong `20261221120000_bo_cot_giao_cu.down.sql` còn ghi ADR-169 vì migration đã commit không được sửa (QC-05); đọc là ADR-170.

**Decision:**
1. `scripts/db-check.sh` vẫn so lược đồ sau mỗi lần lùi với ảnh chụp trước bước ấy (ADR-065). Bảng có dòng
   `<bước>  <bảng>  # <lý do>` ở `scripts/db-check-down-order.ignore` được so **không tính thứ tự cột** từ lần lùi bước
   ấy trở xuống: dòng cột trong `CREATE TABLE shop.<bảng>` và mỗi loạt dòng `GRANT`/`REVOKE … ON TABLE shop.<bảng>` được
   xếp lại trước khi so. Kiểu, mặc định, collation, ràng buộc, chỉ mục, trigger và quyền của bảng ấy vẫn phải trùng; bảng
   khác so nguyên văn.
2. Lý do duy nhất được nhận: bước ấy bỏ cột. PostgreSQL chỉ thêm cột vào cuối bảng, nên bước lùi dựng lại đủ cột mà
   không trả được vị trí cũ; các lần lùi thấp hơn thấy cùng chỗ lệch cho tới khi bảng bị gỡ.
3. Dòng miễn có hạn như file miễn QC-19 (ADR-154): thiếu bảng, thiếu lý do, trỏ tới bước không còn file, hay lần lùi
   bước ấy đã giống hệt ảnh chụp ⇒ db-check đỏ. `scripts/db-check.test.sh` kiểm ba hàm
   `db_check_down_order_tables` · `db_check_down_order_lint` · `db_check_relax_order`.
4. Bước lùi chỉ thêm lại cột rỗng, ràng buộc và quyền thì không có khoá chặn; file lùi ghi rõ điều đó trong một dòng chú
   thích có cụm *đường lùi từ chối* để phép grep của QC-05 thấy câu trả lời thay vì im lặng (khuôn
   `20261124100000_combo_cap_nhat.down.sql`).

**Why:**
Bỏ cột là cách duy nhất làm lược đồ gọn sau một lát đệm (ADR-156 điểm 10); không có ngoại lệ thì mọi bước bỏ cột về sau
đều chặn gate. Thứ tự cột không đổi nghĩa của lược đồ với code của repo — mọi câu SQL đều nêu tên cột; vị trí cột chỉ
hiện ra ở `SELECT *` hay `INSERT` không danh sách cột, mà QC-13 và Gate 1f đã không dùng.

**Rejected alternatives:**
- *Bước lùi dựng lại cả bảng đúng thứ tự* (chép dữ liệu sang bảng mới, dựng lại khoá ngoại từ nhiều bảng khác, trigger,
  quyền). Gate giữ nguyên nhưng file lùi dài, dễ sai và giữ khoá lớn trên bảng khách.
- *Giữ cột, chỉ thu quyền UPDATE.* Không đụng gate nhưng để lại bốn cột chết và sáu CHECK trên lược đồ mãi.
- *So mọi bảng không tính thứ tự cột.* Một lần lùi đổi thứ tự cột ngoài ý muốn ở bảng khác sẽ lọt.
- *Khoá chặn giả* (từ chối khi có tài khoản). Không bảo vệ dữ liệu nào, chỉ làm đường lùi hỏng trên máy dev có dữ liệu.

**Applies to:** `TKK-04` · `scripts/db-check.sh` · `scripts/db-check-down-order.ignore` · ADR-065 · ADR-154 · `QC-05`.

## ADR-171 — Dòng yêu thích mang đường ảnh của món hay combo, đọc lúc đọc kể cả dòng đã ngừng bán; không cất ảnh

**Status:** **Đã chốt** 2026-12-22 (Claude Code viết ở `YEUTHICHMOI-14`, mức **L2**). Chủ repo nêu lỗi cùng ngày: *"Món ngừng
bán không hiện ảnh"*. Cách sửa là thiết kế của phiên theo đúng khuôn ADR-169; chủ repo chưa duyệt từng điểm. Không hỏi lại vì
điều tra chỉ ra một phương án (xem *Context*).

**Context:** ADR-169 điểm 3 để ảnh món của dòng yêu thích vẫn đọc từ `GET /menu`. Món ngừng bán và combo ẩn rời `GET /menu`,
nên thẻ yêu thích của chúng hiện khung *Chưa có ảnh* thay vì ảnh làm xám như bản thiết kế
(`docs/product/4-fe/thiet_ke/styke/yeu-thich-ui-ux-pro-max-v2.html`, thẻ `TheDong` có `data-off="true"`). Ảnh cất trong kho
tệp (ADR-142), khoá ở `menu_item.image_code` · `menu_combo.image_code`; hai cửa công khai `GET /menu-items/{id}/image` ·
`GET /menu-combos/{id}/image` đọc khoá theo mã, **không lọc** ngừng bán hay ẩn (`be/internal/menu/anh_mon.go`,
`be/internal/combo/anh_combo.go`). Vậy thiếu đúng một thứ: FE không biết món ngừng bán có ảnh hay không.

**Decision:**
1. **`FavouriteLine` thêm `image_url`** (bắt buộc, chuỗi hay null): `/menu-items/{id}/image` cho dòng món,
   `/menu-combos/{id}/image` cho dòng combo khi có `image_code`; null khi chưa có ảnh. Cùng hình `image_url` của `GET /menu`.
   Suất của combo (`FavouriteLinePortion`) **không** mang ảnh — thẻ chỉ hiện ảnh combo.
2. **Đọc lúc đọc**, trong cùng câu đọc dòng của ADR-169, không lọc ngừng bán hay ẩn; chủ quán đổi ảnh thì dòng theo ảnh mới.
   **Không cất** khoá ảnh vào bảng yêu thích, không migration; thân đọc vẫn không lộ `image_code` (khoá tệp).
3. **Không mở cửa ảnh mới, không đổi hai cửa ảnh**: chúng đã trả ảnh cho món ngừng bán và combo ẩn.
4. **FE ưu tiên ảnh dòng mang** cho dòng đã lưu; dòng khách đang soạn ở màn dựng vẫn tra `GET /menu`. Dòng hết bán hiện ảnh
   làm xám bằng CSS có sẵn. Lệnh ghi và `POST /price-quotes` không mang ảnh.

**Rejected alternatives:**
- *Giữ khung "Chưa có ảnh" như lệch cố ý.* Chủ repo nêu đúng chỗ này là lỗi.
- *FE tự ghép `/menu-items/{id}/image` cho mọi dòng.* Không biết món có ảnh hay không, nên món chưa có ảnh sẽ gọi một cửa trả
  lỗi `menu_item_image_missing` và hiện ảnh gãy thay vì khung trống.
- *`GET /menu` trả cả món ngừng bán.* Như ADR-169: đổi nghĩa thực đơn cho mọi màn khách.

**Applies to:** `YEUTHICHMOI-14` · ADR-169 · ADR-145 · ADR-142 · ADR-084.

## ADR-172 — Trang Nhân viên theo bản thử v2: trang chính chỉ còn việc chờ và danh sách tick công, chi tiết dời vào ngăn

**Status:** **Đã chốt** 2026-12-22 (Claude Code viết ở `NV2-01`, mức **L1**). Chủ repo nhận bố cục cùng ngày: *"commit đi, viết
backlog để code theo html docs/product/4-fe/thiet_ke/styke/nhan-vien-ui-ux-pro-max-v2.html"*, rồi chọn đề xuất của Claude ở cả
tám câu NV2-01 (hỏi bằng câu hỏi có lựa chọn, 2026-12-22).

**Context:** Trang `/chu-quan/nhan-vien` đo ở 390 px ngày 2026-12-22 cao khoảng 11.300 px, mở một hồ sơ thì khoảng 16.500 px:
bốn thẻ số xếp chồng, mỗi người sáu cặp chi tiết, hồ sơ chèn giữa trang với chín phần, lịch chấm công 31 dòng, tài khoản trải
cuối trang. Bản thử v2 (`docs/product/4-fe/thiet_ke/styke/nhan-vien-ui-ux-pro-max-v2.html`, commit `60ca0937`) bớt dòng ở trang
chính — điều ADR-152 điểm 7 bảo phải hỏi chủ repo trước.

**Decision:**
1. **Bố cục.** Đầu trang (một nút đọc lại) → *Cần xử lý* (chỉ khi có việc) → *Người làm* → dòng *Tài khoản đăng nhập*. Hồ sơ,
   ô công, tài khoản, form và xác nhận mở bằng `NganDay`. Không mất dòng dữ liệu nào: sáu cặp chi tiết mỗi người, chín phần hồ
   sơ và bốn nhóm tài khoản **dời** vào ngăn. Đây là sửa đổi ADR-152 điểm 7 cho riêng trang này.
2. **Hồ sơ là ngăn, giữ `?nguoi=`.** `?nguoi=` hợp lệ mở ngăn; đóng ngăn xoá tham số bằng `router.replace`; `?thang=` vẫn chọn
   tháng của mục Chấm công; mục đang mở trong ngăn không lên URL; giá trị lạ vẫn báo ở trang chính.
3. **Ô lọc *Cần chú ý*** = người còn việc quá hạn hoặc đang *Cần đào tạo*. Cách bày, không phải luật quán.
4. **Một nút đọc lại** ở đầu trang đọc lại mọi nguồn của trang chính; nguồn lỗi báo trong một `Alert` dưới đầu trang, nói đúng
   nguồn kèm mốc bản cũ; số phụ thuộc nguồn lỗi hiện `–`, không thành 0. Trong ngăn hồ sơ mỗi mục giữ nút đọc lại riêng.
5. **Việc quá hạn lên *Cần xử lý*:** mỗi người một dòng *{tên} · N việc quá hạn*, chạm mở hồ sơ ở mục *Việc được giao*.
6. **Dạng xem mặc định *Danh sách*;** *Thẻ* và *Gọn* vẫn còn, không nhớ qua lần mở trang.
7. **Lịch tháng là lưới bảy cột ở mọi bề rộng**, mỗi ngày một nút ≥ 44 px có dấu; chi tiết ô hiện trong ngăn khi chạm ngày.
   Thay lựa chọn danh sách 31 dòng của NV-15 (ADR-152 điểm 10 vẫn áp cho bảng dữ liệu khác).
8. **Màn rộng bỏ bảng tám cột**, dùng cùng ba dạng xem trong vùng rộng hơn; ngăn thành hộp giữa màn theo `NganDay`.
9. **Tick ngay ở danh sách:** mỗi dòng có nút tick/huỷ ô công **hôm nay** (cùng hai cửa của lịch tháng); ngăn tick có nút
   *Bây giờ* điền giờ máy theo giờ Việt Nam, chủ quán vẫn sửa hoặc để trống.

**Rejected alternatives:**
- *Chỉ làm gọn từng khối, giữ bố cục.* Lane NV-15 đã làm vậy; trang vẫn cao trên 11.000 px.
- *Giữ bảng tám cột ở màn rộng.* Hai cách bày cho một danh sách, chủ repo chọn bỏ.
- *Giữ danh sách 31 dòng.* Chủ repo chọn lưới bảy cột.

**Applies to:** `NV2-01`…`NV2-09` (`work/backlog_done/backlog-nhan-vien-v2.md`) · ADR-152 · ADR-102 · ADR-109 · ADR-166 ·
`docs/product/4-fe/01-khung-fe.md` §1 và §2 dòng `/chu-quan/nhan-vien`.

## ADR-173 — Nhận xét của một phiên bàn là hai sổ: sao của khách theo khoá máy và mã phiên ngẫu nhiên, chữ của người quán theo người; cùng hạn hết ngày bán, chỉ chủ quán ẩn có lý do

**Status:** **Đã chốt** 2026-12-21 (số cũ ADR-168 trên nhánh T-519…T-524; đổi thành ADR-173 khi nhập `P4A-01` 2026-12-23 vì trùng số với *ảnh bộ món*) — Claude Code viết ở `T-519`, mức **L3**; chủ repo duyệt cùng ngày (*"duyệt ADR-168"*),
không đổi điểm nào, kể cả ba chỗ *suy ra* ở điểm 3 · 7 · 8. Lời quán: `master_plan/shop-facts.md` §5.5 (chủ repo chọn 2026-12-21, đóng U-140…U-151). Mọi cơ chế dưới
đây là thiết kế của phiên; chỗ nào là suy ra thì ghi rõ.

**Context:** Chủ repo muốn *"lấy thêm nhận xét của khách nữa hoặc chủ comment cho lượt phục vụ này"*. Lời §5.5: gắn vào
**phiên bàn**; khách chấm **sao 1–5**, mỗi điện thoại một lượt, không đăng nhập; chủ quán, người đứng quầy, nhân viên khác
**ghi chữ**; hạn **tới hết ngày bán** của phiên; **chủ quán và người đứng quầy** xem, nhân viên đọc lại dòng mình; **chủ quán
ẩn có lý do**, không ai sửa. Hệ thống đã có: phiên bàn `table_session` (`open → serving ⇄ awaiting_payment → closed`), cửa
theo dõi bàn công khai `GET /qr-codes/{code}/progress` **không lộ id** (ADR-148, ADR-153), khoá do trình duyệt sinh cho lần gửi
(`submission_code`, I-024), trần độ dài chữ (ADR-155), lớp `nguoi_quan` · `quay_hoac_chu_quan` · `chu_quan`
(`docs/product/3-be/02-vai-va-quyen.md`). Hai khó: (a) sau khi thu tiền, mã QR của bàn trỏ sang phiên của khách **sau**, nên
khách không tìm lại phiên mình qua mã QR được; (b) không đăng nhập thì *"mỗi điện thoại"* phải nhận bằng thứ máy tự giữ.

**Decision:**
1. **Hai sổ, không một.** `table_session_rating` — sao của khách; `table_session_note` — chữ của người quán. Khác người viết,
   khác nội dung, khác quyền đọc (nhân viên đọc lại ghi chú mình, không đọc sao), nên tách bảng thay vì một bảng có cột rỗng.
   Cả hai chỉ có khoá ngoại tới `table_session` (và `person` cho người quán); **không** bảng tiền nào trỏ tới chúng — nhận
   xét không chạm hoá đơn, két, đối soát.
2. **Mã phiên cho khách — `rating_ref`.** `table_session` thêm cột `rating_ref`: 32 chữ hex ngẫu nhiên, duy nhất, sinh lúc mở
   phiên (phiên cũ được điền trong cùng migration). `TableProgressSession` của `GET /qr-codes/{code}/progress` thêm trường
   `rating_ref` (cộng thêm ⇒ bậc phụ). Trang QR giữ mã ấy trong `localStorage` theo mã bàn; sau khi phiên đóng, trang vẫn
   chấm cho **phiên của mình** bằng mã đã giữ. Mã ngẫu nhiên, không đoán được phiên người khác, không lộ id (giữ luật ADR-153).
3. **Khoá máy — `device_key`.** Trang QR sinh một UUID v4 lần đầu và giữ trong `localStorage`; đó là *"một điện thoại"*
   (**suy ra**: xoá dữ liệu trình duyệt là thành máy mới — chủ repo đã chọn không đăng nhập nên không có cách chắc hơn). Mỗi
   (phiên, khoá máy) **nhiều nhất một dòng sao hiện hành**. Chấm lại là **thêm dòng mới** và đánh `replaced_at` lên dòng cũ
   trong cùng giao dịch — số cũ còn trong máy (vết), không `UPDATE` số sao.
4. **Cửa của khách, công khai.** `POST /table-session-ratings` `{rating_ref, device_key, stars}` (sao nguyên 1…5); trả lượt
   hiện hành. `GET /table-session-ratings/{rating_ref}?device_key=…` trả `{can_rate, my_stars}` để trang biết còn hạn và máy
   đã chấm mấy sao. Không trả sao của máy khác (khách không xem — §5.5 điểm 6). Mã lạ ⇒ `table_session_not_found`; quá hạn ⇒
   mã mới `table_session_feedback_closed` (409).
5. **Hạn chung, xét ở backend.** Một dòng sao hay ghi chú chỉ thêm được khi phiên **chưa đóng**, hoặc **đã đóng mà ngày bán
   của phiên bằng ngày bán hiện tại** (ngày bán lúc phiên mở; không phiên nào bắc qua 00:00 —
   `docs/product/1-system-design/02-thoi-gian-ngay-ban.md`). Đọc giờ từ database, không từ máy khách. Một hàm xét dùng cho cả
   cửa khách lẫn cửa người quán.
6. **Ghi chú của người quán.** Cửa `phien/ghi_chu` — `POST /table-sessions/{table_session_id}/notes` `{body}`, lớp
   `nguoi_quan` (mọi người có thật của quán: chủ quán, người đứng quầy, nhân viên trạm). Chữ 1…500 ký tự (nhóm *ghi chú, nhận
   xét* của ADR-155, CHECK `table_session_note_body_length_check`). Người viết là người của phiên đăng nhập, không do thân yêu
   cầu khai. Chữ đã ghi **không sửa** (vai ghi không có `UPDATE` cột chữ).
7. **Đọc.** `GET /table-sessions/feedback?sale_date=…` (mặc định ngày bán hiện tại), lớp `quay_hoac_chu_quan`: mỗi phiên
   của ngày có sao hoặc ghi chú — bàn, giờ mở, giờ đóng, các lượt sao hiện hành (từng lượt, **không** cộng trung bình), các
   ghi chú (người, giờ, chữ). Dòng đã ẩn: chủ quán thấy kèm *đã ẩn · ai · lúc · lý do*; người đứng quầy không thấy.
   `GET /table-session-notes/mine?sale_date=…`, lớp `nguoi_quan`: chỉ ghi chú của chính người đọc. **Suy ra:** người đứng
   quầy được đọc ngày cũ như chủ quán — lời chỉ nói *ai xem*, không nói *xem tới đâu*; chủ repo đổi được.
8. **Ẩn.** `POST /table-session-ratings/{id}/hiding` · `POST /table-session-notes/{id}/hiding` `{reason}`, lớp `chu_quan`; ghi
   `hidden_at` · `hidden_by` · `hidden_reason` (lý do 1…500 ký tự) **một lần** — ẩn lại ⇒ `…_already_hidden`; không bỏ ẩn,
   không xoá (`QD-50`). Ẩn không có hạn ngày (**suy ra**). Khách chấm lại sau khi dòng của máy mình bị ẩn thì dòng mới **hiện**
   (**suy ra**: lời cho khách chấm lại trong hạn, không nói gì về dòng đã ẩn; chủ repo đổi được).
9. **Bất biến đề xuất — viết vào `quality/invariants.md` ở `T-520`** cùng test hồi quy và câu đối chiếu (Gate 1i đòi cả ba
   cùng lúc): *Mỗi (phiên, khoá máy) nhiều nhất MỘT lượt sao hiện hành, sao nguyên 1…5; chữ ghi chú không đổi sau khi ghi;
   dòng ẩn mang đủ người, lúc, lý do và không bỏ ẩn; không bảng tiền nào có khoá ngoại tới hai sổ.* Vế *hạn hết ngày bán* là
   luật của cửa, giữ ở tầng 3 bằng test backend `T-521`.

**Rejected alternatives:**
- *Gắn vào từng lượt gọi hay vào hoá đơn.* Chủ repo chọn phiên bàn (U-140).
- *Một bảng chung cho sao và chữ.* Hai nhóm người viết, hai quyền đọc; cột rỗng theo loại dòng làm khó ràng buộc.
- *Khách tìm phiên qua mã QR hiện hành.* Sau khi thu tiền mã trỏ phiên của khách sau — khách vừa ăn xong sẽ chấm nhầm bàn mới.
- *Trả `table_session_id` cho khách.* Lộ id, đoán được phiên người khác; ADR-153 đã giữ không lộ id.
- *Bắt khách đăng nhập để chấm.* Chủ repo chọn không (U-144).
- *Sửa số sao tại chỗ.* Mất vết số cũ; quy ước dữ liệu của repo là sửa có vết.
- *Cộng trung bình sao ở backend hay FE.* Chưa ai hỏi; hiện từng lượt là đủ để chủ quán đọc. Thêm sau là đổi cộng thêm.
- *Cho nhân viên trạm đọc mọi ghi chú.* Trái lời U-150.

**Consequences:** năm task con, mỗi task revert được riêng (task sau chỉ thêm, không sửa task trước): `T-520` DB (L2) —
`rating_ref`, hai bảng, CHECK, chỉ mục duy nhất một phần, quyền vai, bất biến; `T-521` BE + hợp đồng (L2) — năm cửa ghi/đọc,
mã lỗi mới, dòng ma trận quyền, trường `rating_ref` ở progress; `T-522` FE khách (L1) — khối chấm sao ở `/ban/[ma]`; `T-523`
FE Vận hành (L1) — sao, ghi chú, ô ghi chú, nút ẩn; `T-524` FE trạm (L1) — ô ghi chú và danh sách *ghi chú của tôi* ở `/tram`
(trang đang *không một nút* — task ghi lệch có lời). Hợp đồng tăng bậc phụ.

**Applies to:** `T-519` · `T-520` · `T-521` · `T-522` · `T-523` · `T-524` · `master_plan/shop-facts.md` §5.5 · ADR-148 ·
ADR-153 · ADR-155 · I-024 · `QD-50`.

## ADR-174 — Hàng chờ của quầy tự đếm số cái của đơn chưa duyệt từ ảnh chụp dòng đơn; test giữ nó bằng bảng phục vụ

**Status:** **Đã chốt** 2026-12-23 (Claude Code, `VH3-10`, mức **L2**; chưa có người duyệt độc lập). Chủ repo chọn mở bước
backend này 2026-12-22 ở `VH3-03` và chốt *Cộng thử* chỉ đơn có bàn (VH3-01 câu 5); nơi đếm và cách giữ cho khớp là thiết kế của
Claude. Số 174 vì nhánh `P4A-01` đã dùng 172 và 173.

**Context:** Nút *Cộng thử* trên một đơn chờ (bản thử v3) cần biết đơn ấy thêm mấy cái vào từng cột của bếp. Bảng phục vụ đếm số
ấy từ `station_job`, mà việc trạm chỉ sinh **lúc duyệt** (`sanxuat.NoDon`), nên đơn chờ chưa có gì để đếm. `lines` của hàng chờ
có đủ thành phần và lựa chọn, nhưng để FE tự tách là chép phép nổ đơn sang tầng thứ hai.

**Decision:**
1. `GET /counter/queue`: mỗi `orders[]` mang `items`, cùng hình `ServiceBoardItem` và cùng thứ tự với `GET /service-board`;
   `served` luôn 0, `missing` = `ordered`. Mọi kênh đều có; màn tự quyết đơn nào được cộng. `active_orders` không đổi.
2. Đếm ngay trong `hang_cho.sql`, từ ảnh chụp `order_line` × `order_line_component`, bằng đúng phép nổ đơn: chỉ thành phần có
   trạm, số cái = dòng × thành phần, một thành phần qua nhiều trạm vẫn là một cái, mỗi đơn một *nước chấm*. Gom theo thành phần +
   tập tuỳ chọn nhân như CTE `thu` của `bang_van_hanh.sql`. Không ghi gì, không tính tiền.
3. Hai phép đếm được giữ bằng nhau bằng test, không bằng lời: `TestI019_DonChoMangSoCaiNhuBangPhucVu` so `items` trước khi duyệt
   với bảng phục vụ sau khi duyệt; `TestI019_KhoaGomMotDinhNghia` giữ phép tập tuỳ chọn nhân giống `gom.sql`.

**Rejected alternatives:**
- *FE tự tách từ `lines`.* Trùng logic backend; đổi trạm hay cách nổ đơn thì màn sai lặng lẽ.
- *Sinh việc trạm ngay khi khách gửi.* Bếp thấy việc của đơn chưa duyệt — trái `shop-facts.md` §6 quy tắc 2.
- *Đưa phép nổ đơn vào một hàm hay view database cho cả ba câu.* Sạch hơn về một định nghĩa, nhưng phải có migration và đổi đường
  ghi lúc duyệt đơn chỉ để phục vụ một con số xem thử; làm khi có nơi thứ tư cần phép này.
- *Một cửa đọc riêng cho mỗi đơn.* Thêm lời gọi mỗi lần bấm, và số đọc lệch mốc với hàng chờ đang hiện.

**Giới hạn đã biết:** phần có trạm đọc từ cấu hình **lúc đọc**. Chủ quán đổi trạm của một thành phần giữa lúc xem và lúc duyệt thì
số theo cấu hình lúc duyệt, giống chính việc trạm sẽ sinh.

**Applies to:** `VH3-10` · `GET /counter/queue` · ADR-090 điểm 8 · ADR-124 điểm 3 · ADR-176 · I-019.

## ADR-175 — Tổng quan đi theo một ngày bán: bỏ khối việc gom, mỗi khối tự báo bằng nhãn; đề xuất theo ngày là bảy luật cố định ở backend

**Status:** **Đã chốt** 2026-12-23 (Claude Code viết ở `T-531`, mức **L1**; phần backend thi công ở các bước **L2** của lane `TQ3`). Lời chủ
repo: `master_plan/shop-facts.md` §8.6 *Lượt 2026-12-23* — trang cho thấy một ngày bán và tổng kết ngày ấy, bỏ khối *N việc cần để ý*,
*phải mua ngay* là còn dùng dưới 1 ngày, tuần và tháng bày đủ ở cuối trang, bảy luật theo ngày, bàn đợi 10 phút, bốn ngày cùng thứ, thứ
v3 không có chỗ thì dời vào ngăn. Cách làm dưới đây là thiết kế của Claude.

**Context:** `/chu-quan` đang theo bản thử 2 (T-510): dải *N việc cần để ý* đứng đầu, rồi bốn thẻ số, ba danh sách gập và phần kỳ có cả kỳ
một ngày. Bản thử v3 (`docs/product/4-fe/thiet_ke/styke/tong-quan-ui-ux-pro-max-v3.html`, commit `86aca9c4`) bỏ dải ấy, trái ADR-152
điểm 1, và cần vài con số backend chưa trả.

**Decision:**
1. **Bố cục.** Đầu trang → *Lúc này* → *Doanh thu hôm nay* (hết giờ: *Tổng kết ngày*) → *Giờ có khách* → *Nguyên liệu* → *Con người* → *Thời
   tiết* → *Chuẩn bị ngày mai* → *Hiệu quả và đề xuất* → *Tuần này, tháng này*. Chi tiết mở bằng `NganDay`.
2. **Không có danh sách việc gom.** Tín hiệu nằm ở nhãn cạnh tên khối (*Phải mua 3 thứ*, *Thiếu 1 người*, *Còn 2 việc*), luôn là chữ. Đây là sửa
   đổi ADR-152 điểm 1 **chỉ** cho `/chu-quan`. Khối việc cũ chỉ gỡ khi mỗi cờ của nó đã có nhãn hoặc câu thay.
3. **Lúc của ngày** đọc từ `read_at` backend theo giờ Việt Nam: trước 06:00, đang bán 06:00–11:00, từ 11:00 là tổng kết ngày. Còn bàn chưa thu
   sau 11:00 thì *Lúc này* vẫn bày.
4. **Tuần và tháng bày đủ, không gập.** `?ky=tuan|thang`; thiếu, lạ hay `ngay` ⇒ tuần, vì kỳ một ngày đã là các khối ở trên.
5. **Không mất dòng nào** (ADR-152 điểm 7 giữ): thứ v3 không vẽ thì vào ngăn của khối tương ứng; câu R5 ở lại đề xuất trong kỳ.
6. **Đề xuất theo ngày: bảy luật, ngưỡng là hằng số backend**, trả `{rule_code, params}`, tính lúc đọc, không cất. *Mức thường* là trung bình
   các ngày có bán trong bốn ngày cùng thứ gần nhất (ADR-165 điểm 1, 4). Thứ tự trả là thứ tự trong bảng. Thiếu dữ liệu thì luật **không** bật.

   | Mã | Bật khi | Xét lúc |
   |---|---|---|
   | N7 | bàn có đơn đã duyệt, còn thiếu món, tạo từ **10 phút** trở lên; đợi tính từ đơn còn thiếu cũ nhất; bàn đợi lâu nhất trước | còn phiên mở |
   | N4 | còn đơn giao tận nơi đã nhận, chưa đi giao, và đã tới 30 phút trước *Vắng từ* của hôm nay | tới 11:00 |
   | N6 | số đơn trước 08:30 ≤ **70%** mức thường trước 08:30 | 08:30–11:00 |
   | N5 | số đơn cả ngày ≤ **80%** mức thường cả ngày | từ 11:00 |
   | N2 | số người khai gần nhất < số tối thiểu của hôm nay | cả ngày |
   | N1 | có báo nghỉ chưa huỷ cho ngày mai | cả ngày |
   | N3 | có ngày từ mùng 1 tới hôm qua chưa đối soát | từ 11:00 |

   N1 là luật **duy nhất** mang tên người, và chỉ tên người đã báo nghỉ — khác ADR-149 điểm 9 vốn chỉ nói R1–R6. Không luật nào chấm điểm
   hay so người với người; không câu nào gợi ý tên ai đứng thay. R1–R6 không đổi.
7. **Số do backend trả.** FE không cộng tiền, không đoán số bánh, không giữ ngưỡng N1–N7. Sáu chỗ hợp đồng thiếu được thêm ở `TQ3-06`…`TQ3-11`: đọc
   số tối thiểu một ngày, tổng tiền mua, đơn hôm nay theo nửa giờ, số cái đã bán và đơn mỗi kênh, món cho ngày mai, đề xuất theo ngày. Chưa
   có số thì khối chưa bày chỗ ấy, không thay bằng số suy ra.

**Rejected alternatives:**
- *Giữ dải việc và thêm khối của v3.* Cùng một chuyện nói hai lần; chủ repo bảo bỏ.
- *Luật theo ngày ở FE.* Ngưỡng sẽ nằm hai nơi và mỗi màn một kết quả; ADR-149, ADR-165 đã để luật ở backend.
- *Thêm N1–N7 vào `/owner-period-summary`.* Cửa ấy tính trên kỳ; luật ngày đọc bàn đang ăn và báo nghỉ ngày mai.
- *So với hôm qua, hoặc theo từng ô nửa giờ.* Lượt thử trên dữ liệu máy sinh (bảng ở `work/backlog.md` T-530) báo nhầm nhiều hơn.

**Consequences:** mười sáu bước `TQ3`. Giới hạn đã biết: N3 chỉ nhìn từ mùng 1 như lượt đã thử, nên ngày mùng 1 không nhắc ngày cũ của tháng
trước. Các ngưỡng mới đo trên dữ liệu máy sinh, riêng 10 phút chưa đo; đổi ngưỡng là sửa hằng số kèm task mới. Số 174 bỏ trống ở nhánh này vì
nhánh `VH3` đã dùng.

**Sửa đổi 2026-12-23 (T-532, lời chủ repo: `master_plan/shop-facts.md` §8.6 điểm 7).** Thứ tự ở điểm 1 đổi thành: Đầu trang → *Nguyên liệu*
→ *Con người* → *Lời lãi trong ngày* → *Lúc này* → *Doanh thu hôm nay* (*Tổng kết ngày*) → *Giờ có khách* → *Thời tiết* → *Chuẩn bị ngày mai* →
*Hiệu quả và đề xuất* → *Tuần này, tháng này*. *Lời lãi trong ngày* là khối mới; đặt nó sau *Con người* là chọn của Claude, vì nó cộng hai
khối trên. Cách tính giờ về, tiền công và lời lãi chủ
repo chốt cùng ngày (T-533, §8.6 điểm 11–14); thiết kế của phần ấy là **ADR-182** (`TQ3-17`). Các điểm khác giữ nguyên.

**Sửa đổi 2026-12-24 (T-551).** Lời chủ repo: *"không cần làm tổng quan ui nữa, toàn bộ nội dung của tổng quan ui đã chuyển sang /chu-quan/hom-nay"*,
rồi *"hãy làm /chu-quan/hom-nay giống với tong-quan-ui-ux-pro-max-v3.html, có thể làm backlog mới hoặc sửa backlog-tong-quan-v3"*. Trang dựng v3 là
*Quản lý hôm nay*, không phải `/chu-quan`. Cách đọc của Claude, chưa phải lời: bốn khối việc mà v3 không vẽ (*Cần làm bây giờ*, *Việc giao*, *Ghi
nhanh*, *Cuối buổi*) giữ là thẻ, đứng sau *Hiệu quả*, trước phần kỳ; thứ tự khối không đổi theo pha nữa; `/chu-quan` còn nguyên tới khi chủ repo
quyết bỏ hay chuyển hướng.

**Sửa đổi 2026-12-24 (T-555).** Chủ repo trả lời câu còn mở ở trên: trang Tổng quan **bỏ**, `/chu-quan` chuyển thẳng phía server sang
`/chu-quan/hom-nay`, giữ `?ky=tuan|thang`. `/chu-quan` vẫn là tên khung và nơi đăng nhập xong đi vào. Menu bỏ mục *Tổng quan*. Khối việc cũ đã gỡ
đúng điều kiện ở điểm 2: mỗi cờ của nó có chỗ báo trên mặt trang mới, giữ bằng `fe/src/app/chu-quan/canh-bao.test.tsx`. Bốn chỗ trang mới từng
thiếu được thêm, là chọn của Claude: hàng *Đơn giao, đến lấy, đặt trước còn thiếu N phần*; hàng *Khách tại quán còn thiếu N phần* khi bảng bàn đọc
lỗi; tên từng thứ ở dòng *nguyên liệu cần kiểm tra*; câu kênh bán giảm (R2) của ngày, ngoài mặt trang chỉ nói từ 11:00 vì trước đó so nửa ngày
với cả ngày hôm qua thì kênh nào cũng giảm. Ở điểm 2, *chỉ cho `/chu-quan`* đọc là chỉ cho `/chu-quan/hom-nay`.

**Sửa đổi 2026-12-24 (TQ3-10, thiết kế của Claude).** *Món nên chuẩn bị cho mai* (chủ repo chốt trung bình bốn ngày cùng thứ, U-153): ngày mẫu theo
ADR-165 điểm 1, nhưng *ngày có bán* ở đây là ngày có ít nhất một **hoá đơn**, không phải một đơn trong 06:00–11:00, vì số cái đếm theo hoá đơn của
tổng kết kỳ; tử và mẫu phải cùng một tập ngày. Danh sách gồm mọi món, combo **đang bán** kể cả số 0; thành phần đếm cả phần từng làm cho món
nay đã ngừng.

**Sửa đổi 2026-12-24 (TQ3-11, thiết kế của Claude, làm rõ điểm 6).** *Vắng từ của hôm nay* ở N4 là giờ vắng của **mức thường** cùng thứ, vì giờ vắng
của chính hôm nay chỉ có sau 11:00. Đơn giao của N4 là đơn đã xác nhận hoặc đang làm, hẹn tới hết hôm nay; đơn đặt cho ngày sau không tính. N5, N6
so tổng đơn hôm nay theo ADR-165 *Sửa đổi 2026-12-24* với tổng ngày mẫu chia số ngày tính, bằng số nguyên; mức thường bằng 0 thì không bật.

**Sửa đổi 2026-12-25 (T-571).** Chủ repo duyệt bản mẫu gom sáu khối có Ẩn/Hiện: **ADR-184** thay bố cục ở điểm 1 và *không gập* ở điểm 4. Các điểm 2, 3, 5,
6, 7 đứng nguyên. Trang đổi dần theo lane `HNG`.

**Applies to:** `T-531` · `T-532` · `T-551` · `T-555` · `TQ3-01`…`TQ3-16` (`work/backlog_done/backlog-quan-ly-hom-nay-v3.md`) · ADR-149 · ADR-152 · ADR-165 · I-025 ·
`docs/product/4-fe/01-khung-fe.md` §1, §2 dòng `/chu-quan/hom-nay`, §6 hàng *Nhìn gọn*.

## ADR-176 — Trang Vận hành bày theo vòng đời một bàn (bản thử v3); khối trùng bỏ, mỗi việc một chỗ

**Status:** **Đã chốt** 2026-12-22 (Claude Code viết ở `VH3-01`, mức **L1**). Chủ repo nhận bố cục: *"ok với v3 hãy làm task
để chuyển thành code có thể làm thành backlog"* (T-526), và trả lời bảy câu để mở cùng ngày qua hộp chọn (ghi nguyên văn ở
`work/backlog_done/backlog-van-hanh-v3.md` → VH3-01). Phần *Decision* không do chủ repo trả lời là cách đọc của Claude theo bản thiết kế.
Điểm 1 và điểm 2 đổi theo **ADR-188**: *Cộng thử* thêm ở thẻ bàn khi `VDB-02` xong, *Việc tiếp theo* thôi giữ việc của bàn khi `VDB-08` xong.
Viết ở nhánh `VH3` với số 172; đổi thành 176 khi gộp `P4A-01` 2026-12-23 (chủ repo đồng ý đổi số) vì trang Nhân viên v2 đã lấy số 172, Tổng quan v3 lấy số 175.

**Context:** Lane VH (2026-12-09…12-11) và T-334 · T-512 · T-514 dựng trang `/chu-quan/van-hanh` thành chín khối: dải bốn thẻ
số, thanh nhảy năm mục, *Tổng thiếu theo bàn* (thẻ *Tổng còn thiếu* + thẻ từng bàn), *Cộng thử ghép đơn* (chứa hàng chờ và bàn
sắp phục vụ), *Thu tiền và dọn bàn*, *Bàn đang phục vụ*, *Sơ đồ bàn*, hai *Lịch sử*. Cùng một số (còn thiếu, đơn chờ, bàn đang
phục vụ) hiện ở hai ba chỗ, và một bàn bị rải ở năm khối. Bản thử v3
(`docs/product/4-fe/thiet_ke/styke/van-hanh-ui-ux-pro-max-v3.html`, commit `c2213da0`) gom lại theo câu *bây giờ cần làm gì*.

**Decision:**
1. **Bố cục, từ trên xuống:** đầu trang + báo (giữ VH-03) → **thanh còn thiếu** dính năm ô → **Việc tiếp theo** bốn nhóm theo
   vòng đời một bàn (Duyệt → Bàn đang phục vụ → Thu tiền → Dọn bàn) → **Bếp cần làm** (chỉ *Thử thêm bàn*, bảng so sánh, ghi
   chú trứng và nhiều nhân) → **Từng bàn** (sáu ô lọc, bốn dạng Thẻ · Danh sách · Gọn · Sơ đồ).
   *Bổ sung 2026-12-23 (chủ repo, khi gộp `P4A-01`):* khối *Nhận xét hôm nay* (T-523, ADR-173) đứng cuối trang, sau *Từng bàn*.
2. **Mỗi việc một chỗ.** Tổng còn thiếu chỉ ở thanh; đơn chờ chỉ ở nhóm Duyệt; cộng thử một bàn chỉ ở *Thử thêm bàn*; mọi thứ
   của một bàn ở thẻ bàn. Bỏ: thẻ số, thanh nhảy, *Cộng thử ghép đơn*, thẻ *Tổng còn thiếu* và thẻ bàn của Tổng thiếu, *Bàn đang
   phục vụ*, *Lịch sử* cả ngày, khối *Thu tiền và dọn bàn*, *Sơ đồ bàn* khối riêng, ngăn *Đem ra* chạm từng ô.
3. **Đem ra một lệnh cho cả bàn** qua ngăn *Chọn số*; nút số dừng ở số bếp đã báo xong (chủ repo, câu 2), không có *Hoàn tác*
   (câu 3). Trang đọc thêm số bếp làm xong khi mở, kéo cùng nhịp hàng chờ (câu 1). Nguồn là `GET /production-board`
   (Claude chọn khi làm `VH3-04`, 2026-12-22, thay `GET /counter/station-jobs` ghi lúc đầu): cửa công khai, đã gom sẵn `made`
   theo từng bàn ở `rows[].parts[]` đúng khoá gom (trạm, thành phần, nhân) mà `POST /served-marks` nhận, và là nguồn ngăn
   ghi đem ra cũ đã dùng; `station-jobs` trả từng việc trạm, FE sẽ phải tự đếm trạng thái để ra cùng số. Một thứ qua nhiều trạm thì phần
   đem ra được là nhỏ nhất của `made` qua mọi hàng trạm khớp; thân `POST /served-marks` gửi mỗi hàng trạm cùng `quantity`.
4. *Chờ N phút* là `read_at − first_ordered_at`, FE trừ giờ chỉ để hiện (câu 4). *Cộng thử* chỉ đơn có bàn (câu 5). Sơ đồ bốn
   cột (câu 7). T-449 · T-463 làm sau lane, gắn vào nhóm Duyệt, thẻ bàn và nhóm *Cần gọi lại* đứng trước Duyệt (câu 6).
   **Sửa 2026-12-25 (T-449):** chủ repo chọn *"Nhóm mới Đơn đang làm"* ngay sau Duyệt cho nhãn và nút *Gấp*, thay hai chỗ của
   câu 6 — cửa gấp từ chối đơn chưa duyệt, và `GET /service-board` không trả mã đơn hay dấu gấp để gắn vào thẻ bàn.
5. **Giữ nguyên** mọi luật dữ liệu của màn: nguồn đọc, lớp quyền `quay_hoac_chu_quan`, hàng chờ chạy khi bảng phục vụ lỗi
   (T-334), khoảng mù chỉ khép khi bấm, ghi xong chỉ invalidate (ADR-102), tiền nguyên số backend, FE chỉ cộng đếm, thang
   ADR-152. Ca test của khối bỏ **dời** sang khối nhận việc, không xoá.

**Rejected alternatives:**
- *Giữ bố cục VH, chỉ thêm thanh còn thiếu.* Còn nguyên chỗ trùng chủ repo yêu cầu bỏ khi rà v2.
- *Bản v2 (bốn khối).* Chủ repo xem cả hai và chọn v3.
- *Cho chọn số vượt phần bếp báo xong bằng hai lệnh.* Chủ repo chọn không (câu 2); giữ một lần bấm một lệnh.

**Applies to:** `VH3-01`…`VH3-11` · thay phần bố cục của VH-04 · VH-05 · VH-08 · VH-09 · VH-14 · VH-22 · T-334 · T-512 ·
ADR-102 · ADR-152.

## ADR-177 — Server Go tắt êm, ghi một dòng mỗi request, có đường kiểm sống

**Status:** **Đã chốt** 2026-12-23 (chủ repo giao: *"làm luôn phần vận hành cho server Go đi"*; các con số và cách làm là Claude Code chọn, `T-541`, mức **L2**).

**Context:** `main.go` gọi thẳng `ListenAndServe`: SIGTERM cắt ngang request, kết nối gửi header chậm giữ chỗ mãi, panic làm đứt kết nối thay
vì trả lỗi, không có nhật ký request và không có đường nào để máy giám sát hỏi server còn sống không.

**Decision:**
1. **Tắt êm** khi nhận SIGTERM hay SIGINT: thôi nhận kết nối mới, đóng luồng realtime ngay, chờ request đang chạy tối đa **8 giây** (Docker giết
   sau 10 giây; giao dịch dài nhất 5 giây), rồi cắt và thoát mã 1. Xong gọn thì thoát mã 0. Lệnh tắt thứ hai giết ngay.
2. **Hạn chờ:** đọc header 10 giây, kết nối rảnh 2 phút. Không đặt `WriteTimeout` · `ReadTimeout`: chúng cắt luồng realtime và việc tải video.
3. **Nhật ký:** một dòng mỗi request bằng `log` chuẩn — mã, phương thức, **mẫu** đường, status, thời gian. Không ghi đường thật, query, thân,
   cookie, IP hay người. Mã do server sinh, trả ở `X-Request-Id`, và có trong dòng lỗi hệ thống của cùng request.
4. **Panic** thành `internal_error` kèm vết trong nhật ký; đã gửi dở lời đáp thì cắt kết nối.
5. **`GET /healthz`** công khai, hỏi cả database (hạn 2 giây), nằm trong hợp đồng như mọi đường gọi; lượt đạt không ghi nhật ký.

**Rejected alternatives:**
- *`gin.Logger` và `gin.Recovery` có sẵn.* Chúng ghi đường thật kèm query, và header của request khi panic: lộ mã QR và phiên đăng nhập.
- *Để `/healthz` ngoài hợp đồng.* Phải né Gate 1g; một đường gọi không ai khai là thứ cổng ấy sinh ra để chặn.
- *Đường kiểm sống không hỏi database.* Trả "sống" trong khi không nhận nổi một đơn.

**Applies to:** `be/cmd/server/` · `be/internal/middleware/` · QC-12 · ADR-097 · T-109.

## ADR-178 — Gate 1 kiểm theo nội dung, dấu dùng chung mọi worktree; hook không chạy bộ kiểm nặng và không bao giờ im

**Status:** **Đã chốt** 2026-12-23 (Claude Code, T-536, mức **L2**). Chủ repo duyệt hướng này sau khi đọc báo cáo
`docs/private/report/AI-system/bao-cao-he-thong-ai-2026-12-23.md` (bước 5 và 6): *"có, hãy làm tất cả những gì cần làm để cải
thiện"*. Cách làm chi tiết dưới đây là chọn của Claude.

**Context:** `verify.sh` chọn phần phải kiểm theo `git status`. Commit xong hay nhập nhánh xong thì cây sạch, nên gate xanh mà không
test nào chạy: 169 trên 174 lượt hook xanh từ 2026-12-15 (F-092). Khi cây không sạch thì hook lại tự chạy phần nặng, dài hơn hạn 180
giây của nó, và bị cắt trong im lặng: 639 trên 685 lượt trong nửa đầu tháng 12 (F-091). Nhiều phiên cùng chạy phần nặng thì đỏ giả
(F-088).

**Decision:**
1. **Kiểm theo nội dung.** Bốn phần nặng — `fe` · `test` · `be` · `db` — mỗi phần gắn với mã băm của đúng những file nó đọc; danh sách
   file khai một chỗ, ở `declared()` của `scripts/gate-stamp.sh`. Xanh thì ghi một *dấu* trong thư mục git chung của mọi worktree. Nội
   dung đã có dấu thì không chạy lại, đã commit hay chưa, ở worktree nào cũng vậy. Mỗi `scripts/*.test.sh` là một phần riêng.
2. **Chỉ `verify.sh` ghi dấu**, sau khi bộ kiểm chạy đủ và xanh, và chỉ khi cây chưa đổi từ lúc bắt đầu chạy.
3. **Ba cách chạy.** `./scripts/gate.sh` kiểm phần đang đổi so với `HEAD`; `--full` kiểm mọi phần chưa có dấu, dùng sau khi rebase hay
   nhập nhánh và ở CI; `--hook` không chạy phần nặng nào. `./scripts/verify.sh --only <phần>` chạy riêng một phần.
4. **Không im lặng.** Mọi cách chạy nêu tên phần chưa kiểm ở dòng tổng; brief nêu trạng thái của bản ở `HEAD`. Hook gặp nội dung chưa
   kiểm thì chặn lượt đúng một lần cho mỗi nội dung và nói phải chạy gì. Hook tự dừng ở giây 150 và báo *chưa kiểm xong*.
5. **Commit có code phải có dấu** cho đúng nội dung đang stage (Gate 8 luật 6). Cố ý commit trước khi kiểm thì ghi `Chưa kiểm: <lý do>`
   ở thân commit, để lịch sử còn thấy. Không hỏi commit chỉ đổi tài liệu, merge, và rebase.
6. **`be` và `db` chạy lần lượt trên một máy**, bằng một khoá đi theo tiến trình đang chạy; phiên chờ xong mà nội dung của mình vừa được
   kiểm thì không chạy lại (F-088, hướng 1).

**Rejected alternatives:**
- *Nâng hạn hook.* Mỗi lượt có đổi backend hay database phải chờ 4–11 phút, và commit xong thì vẫn xanh rỗng.
- *Hook chạy phần nặng ở nền rồi báo sau.* Kết quả về khi lượt đã kết thúc, không ai đọc, và các lượt chạy chồng lên nhau.
- *Để `be-check.sh`, `db-check.sh`, `fe-check.sh` tự ghi dấu.* Bộ test của chúng chạy với Docker và npm giả ngay trong repo thật, nên sẽ
  có ngày đóng dấu giả.
- *Commit file dấu vào repo.* Mọi lane cùng sửa một file ở mỗi commit; dấu cũng chỉ đúng với máy đã chạy.
- *Chặn `git merge` khi bản nhập chưa kiểm.* Git không gọi hook nào có quyền chặn khi fast-forward; điểm 4 báo ngay ở lượt ấy.

**Consequences:** Rebase xong mà nhánh chung đã đổi cùng phần thì nội dung là mới, phải kiểm lại trước khi nhập. Chủ repo gõ commit tay
cũng bị hỏi dấu. Lời chặn về bản ở `HEAD` có thể rơi vào một phiên không liên quan; phiên ấy chỉ cần báo lại một câu. Dấu không thấy
thứ nằm ngoài git (bản Go, Node, Docker, `node_modules`) và test phụ thuộc ngày giờ — header `gate-stamp.sh` kể đủ. Dấu chống quên,
không chống gian dối.

**Sửa đổi 2026-12-24** (Claude, T-547, sau lượt duyệt độc lập của T-536; F-093). Danh sách file mỗi phần đọc viết tay và thiếu, nên cổng
từng nói *đã kiểm trên đúng nội dung này* khi giá ở `shop-facts.md` đã đổi. Nay:
1. **Danh sách phải đủ, và có máy canh.** File test của script chạy trong một bản chép chỉ có đầu vào đã khai: đọc file khác là đỏ. `be`,
   `fe`, `db` thì mọi lượt có code đổi đều dò đường dẫn mà script và test của chúng nêu (`gate-stamp.sh audit`).
2. **`shop-facts.md` chỉ băm những mục bộ kiểm đọc**: mục 1–4 và mọi mục `seed.pl` gọi tên. Trong 60 ngày, 45 commit sửa file ấy mà chỉ 13
   commit chạm các mục này. File mới muốn đọc `shop-facts.md` phải ghi tên vào danh sách, không thì đỏ.
3. **Khối `sh` của quy ước code chạy ở mọi lượt**, cây sạch và `--only` cũng vậy (`db-check.sh --sh-only`, 2,5 giây). Chúng soi `be/` và `fe/` mà trước đây
   chỉ chạy trong `db-check`, nên sửa Go sai quy ước giao dịch (`QC-13`) hay thêm `t.Skip` (`QC-16`) không ai thấy tới lần đổi `db/` sau.
4. **Cuối lượt so lại với cây đang có.** Sửa code trong lúc một phần đang chạy thì phần đã nói *đã kiểm* bị rút lại.

Loại: *băm cả `shop-facts.md`* (mỗi lời mới của chủ quán đòi 14 phút); *chạy cả `be` và `db` trong bản chép* (`db-check` dọn database cũ và
chừa những cái có dấu giữ nằm ở `.git` thật; bản chép không thấy dấu ấy nên sẽ xoá nhầm); *khai `be/` cho `db`* (mỗi lần sửa Go thêm chín
phút). Biết mà chấp nhận: `git commit --amend` chỉ sửa lời thì hook không hỏi dấu, nên có thể làm mất dòng `Chưa kiểm:`; nội dung ấy vẫn bị
nêu là *bản ở HEAD chưa kiểm* ở mọi lượt.

**Applies to:** `T-536` · `T-547` · F-088 · F-091 · F-092 · F-093 · ADR-005 · ADR-010 · ADR-144 · `CLAUDE.md` §5, §6.2 · `scripts/gate-stamp.sh`.

## ADR-179 — `CLAUDE.md` chỉ giữ luật đang hiệu lực, dưới 20 000 byte; việc L2 trở lên phải có người thứ hai duyệt

**Status:** **Đã chốt** 2026-12-23 (Claude Code, T-537, mức L1). Chủ repo duyệt hướng này sau khi đọc báo cáo
`docs/private/report/AI-system/bao-cao-he-thong-ai-2026-12-23.md` (bước 9 và 10): *"có, hãy làm tất cả những gì cần làm để cải
thiện"*. Câu chữ của bản gọn là chọn của Claude.

**Context:** `CLAUDE.md` nạp vào mọi phiên. ADR-064 đưa nó về 24 528 byte ngày 2026-09-29; tới 2026-12-23 nó lên 38 001 byte. Hai
nguồn phình: mỗi lần một luật đổi, phiên ấy viết câu sửa **bên cạnh** câu cũ, nên §6 có ba câu về ai được commit và phiên phải tự suy ra
câu nào thắng; và mỗi lane, mỗi lát lược đồ mới thêm một dòng vào §2. Việc duyệt chéo thì phụ thuộc Codex: khi Codex hết hạn mức,
nhiều việc nhập thẳng mà chỉ người viết đọc lại.

**Decision:**
1. **`CLAUDE.md` chỉ nêu luật đang hiệu lực.** Đổi một luật là thay câu cũ. Ngày, người quyết và câu cũ ghi ở bảng lịch sử dưới đây hoặc
   ở ADR riêng.
2. **Trần 20 000 byte, máy chấm** (Gate 1b, `scripts/check-links.sh`). Vượt trần thì rút câu hoặc chuyển chỗ. Nâng trần là sửa ADR này.
3. **Danh sách dài dần thì ở file mục lục:** sổ việc của từng lane ở `work/backlog_index.md`, lát lược đồ ở `docs/product/00-index.md`.
4. **Số mục giữ nguyên** (§1–§8, §3.1–§3.8, §6.1, §6.2, §7.1–§7.4), vì hơn một nghìn chỗ trong repo trỏ tới chúng (ADR-064). Riêng §5
   nay là một bảng theo mã cổng, không còn đánh số bước.
5. **Việc L2 trở lên phải có người không viết nó đọc diff:** công cụ AI còn lại, hoặc một phiên mới không biết gì về lượt làm. Chạm tiền,
   dữ liệu đã lưu hay quyền thì không có ngoại lệ. Cách làm: `docs/prompt-guideline.md` §6.3.

**Lịch sử các luật làm việc chung.** Câu nguyên văn trước khi rút gọn: `git show 3bb87001:CLAUDE.md`.

| Ngày | Luật | Ai quyết | Nay |
|---|---|---|---|
| 2026-08-30 | Chỉ commit khi người dùng yêu cầu; phiên viết sẵn khối commit (ADR-004) | chủ repo | thay ngày 2026-12-08 |
| 2026-09-25 | Claude và Codex dùng chung một bộ luật (ADR-052) | chủ repo | còn, §7.4 |
| 2026-09-27 | Trả lời bằng tiếng Việt, văn xuôi; giải thích thì ngắn trước (T-105) | chủ repo | còn, §1 |
| 2026-09-27 | Claude quyết, Codex thi công (ADR-054) | chủ repo | còn, §7.4 |
| 2026-10-19 | Gate 9: một commit nằm trong scope của một task (F-025) | chủ repo | còn, §6.2 |
| 2026-10-23 | Khối commit mở bằng `git reset -q`; file chung tách theo task (T-241) | chủ repo | còn, §6.1 |
| 2026-10-26 | Chạy mọi lệnh không cần hỏi, trừ lệnh xoá và `git commit` | chủ repo | vế xoá còn, §6; vế commit thay ngày 2026-12-08 |
| 2026-11-11 | Hook dọn file scope sau commit; script chuyển việc xong sang *Done* (T-320) | Claude | còn, §6.2 |
| 2026-11-25 | Khối stage nội dung dựng sẵn phải có `set -e` và chặn theo `HEAD` (F-084) | chủ repo | còn, §6.1 |
| 2026-12-02 | Chạm `fe/` thì nạp skill `fe-nhat-quan` trước (T-392) | chủ repo | còn, §3.1 |
| 2026-12-08 | Claude tự commit task của mình khi gate xanh; không push (T-410) | chủ repo | còn, §6 |
| 2026-12-11 | Phiên tự commit thì làm trong worktree riêng (T-465, F-089) | chủ repo | còn, §6 |
| 2026-12-23 | Gate kiểm theo nội dung; commit có code phải có dấu (T-536, ADR-178) | chủ repo duyệt hướng, Claude chọn cách làm | còn, §5, §6.2 |
| 2026-12-23 | Khối commit không mang chú thích `#`: zsh của chủ repo coi `#` là một tham số, nên `git reset -q # …` báo lỗi và stage cũ ở lại | Claude | còn, §6.1 |
| 2026-12-23 | Nhánh chung là `P4A-01`: tách nhánh từ đó, nhập về đó; `main` dừng ở 2026-08-30 nên không tách từ `main` (T-542) | chủ repo | còn, §6 |

**Rejected alternatives:**
- *Chia `CLAUDE.md` thành nhiều file nạp theo thư mục.* Codex không nạp chúng, và một luật nằm ở file không được nạp thì coi như không có.
- *Chuyển luật sang skill.* Skill chỉ nạp khi phiên nhớ gọi; luật commit và luật duyệt phải có sẵn từ câu đầu.
- *Chỉ nhắc "viết gọn".* ADR-064 đã nhắc; sau 85 ngày file dài hơn trước lần rút gọn ấy.

**Consequences:** Mỗi phiên đọc ít đi khoảng một nửa. Ai trích `CLAUDE.md` §5 theo số bước thì phải trích theo mã cổng. Trần sát với cỡ
thật nên thêm một luật nghĩa là bỏ hoặc rút một luật khác, đó là chủ ý.

**Applies to:** `T-537` · ADR-004 · ADR-052 · ADR-054 · ADR-064 · ADR-178 · `CLAUDE.md` · `work/backlog_index.md` · `quality/review-gate.md`
Gate 5, Gate 6 · `docs/prompt-guideline.md` §6.

## ADR-180 — Model và effort chọn theo điều prompt yêu cầu; entry là prompt; phiên lệch bậc thì giao phiên phụ

**Status:** **Đã chốt** 2026-12-24 (Claude Code, T-543, mức L1). Chủ repo yêu cầu cùng ngày: *"tôi muốn mỗi prompt sẽ có yêu cầu dùng opus và
sonnet với mỗi effort khác nhau, hãy làm guideline dựa trên yêu cầu của mỗi prompt đầu vào, và nêu trong trường hợp tôi viết prompt thì hệ thống
sẽ xử lý thế nào để chọn model và effort"*. Các hàng của bảng và cách xử lý câu gõ tự do là chọn của Claude.

**Context:** Từ 2026-11-23 tới 2026-12-24 repo chạy 156 phiên, gần như toàn Opus: việc sửa một câu chữ và việc thiết kế một lane dùng cùng model,
cùng effort. Claude Code không đọc prompt để chọn model. Hook `UserPromptSubmit` chỉ chặn được câu hoặc thêm ngữ cảnh, `PreModelSwitch` chỉ
chặn được việc đổi; không hook nào đặt được model hay effort (tài liệu Claude Code, đọc 2026-12-24). Cùng lúc, sổ việc còn giữ luật *entry trỏ,
prompt giữ* đòi mỗi việc một file prompt, trong khi file prompt cuối cùng được viết ngày 2026-09-29; mọi lane sau đó đã làm theo khuôn thí điểm của
ADR-051.

**Decision:**
1. **Bảng chọn có một owner:** `docs/prompt-guideline.md` §5. Model theo câu hỏi *còn phải nghĩ xem thế nào là đúng không*; effort theo câu hỏi *nếu
   sai thì bao giờ mới biết*.
2. **Dòng việc trong sổ mang mức, model và effort** ngay sau tên, để brief in ra được và chủ repo biết mở phiên nào.
3. **Entry là prompt của việc.** Mở rộng ADR-051 từ lane pha 2 ra mọi việc từ L1. Không còn file prompt riêng; phiếu cho Codex và Gemini là ngoại lệ,
   vì hai công cụ ấy khởi động nguội trong sandbox riêng. Khi được bảo làm backlog, Claude viết entry đủ để một phiên mới chạy được ngay.
   Việc nối nhau cũng có Acceptance từ đầu; phiên nhận bước sau soát lại theo kết quả thật của bước trước. Rủi ro viết sớm thành đoán (F-013,
   F-017) chặn bằng lượt soát ấy và bằng mục *Chưa rõ*, thay cho việc để trống (Claude, 2026-12-24, sau lượt duyệt độc lập T-543).
4. **Câu gõ tự do thì phiên xét việc trước khi sửa:** xếp hạng theo bảng, nói lại một câu cho chủ repo, so với model và effort của chính mình. Yếu hơn
   thì giao phần khó cho phiên phụ mạnh hơn hoặc mời chủ repo đổi; mạnh hơn mà việc dài và rõ thì giao phiên phụ rẻ hơn; còn lại thì tự làm.
5. **Hai phiên phụ có sẵn model và effort** ở `.claude/agents/`: `thi-cong` (Sonnet medium) và `duyet` (Opus high). Chúng giữ luôn luật làm việc và
   khuôn báo cáo, nên lời giao ngắn và người duyệt không bị mất báo cáo.
6. **Một phiên một việc; quá 200 nghìn token thì bàn giao và mở phiên mới.** Bảy mươi phần trăm số phiên đã vượt ngưỡng ấy.

**Rejected alternatives:**
- *Hook đọc câu gõ rồi nhắc phiên đang lệch bậc.* Một câu ngắn có thời điểm rõ trong `CLAUDE.md` đã được theo gần như mọi lần (báo cáo đánh giá
  `CLAUDE.md` 2026-12-23). Luật này bị quên hai lần thì mới dựng hook (`CLAUDE.md` §3.8).
- *Hai lệnh gạch chéo, một cho Sonnet, một cho Opus.* Model của một skill chỉ giữ trong lượt ấy; câu "tiếp tục" sau đó quay về model cũ và đọc lại cả
  lịch sử.
- *Chế độ `opusplan` của Claude Code.* Mỗi lần ra vào chế độ kế hoạch là một lần đổi model giữa phiên.
- *Đặt Sonnet làm mặc định cho mọi phiên.* Câu gõ tự do phần lớn là ý muốn còn chung, và chưa có số đo chất lượng Sonnet ở repo này.
- *Viết thêm một prompt dài cho mỗi việc trong sổ.* Hai bản của một điều thì lệch nhau (F-001).

**Consequences:** Chủ repo phải chọn đúng hai chữ ở đáy ô nhập khi mở phiên; quên thì bước 4 bắt lại. Phiên phụ dùng chung hạn mức với phiên chính, nên
giao đi chỉ lợi khi việc dài. Bảng là bản đầu, viết khi chưa có số đo Sonnet; `docs/prompt-guideline.md` §8 nói khi nào sửa nó.

**Applies to:** `T-543` · `T-544` · ADR-051 · ADR-054 · ADR-179 · F-001 · `CLAUDE.md` §3, §7.4 · `docs/prompt-guideline.md` §3, §5, §6.3, §6.4, §7, §8 ·
`.claude/agents/` · `work/backlog.md` *Task Detail Template*.

## ADR-181 — Repo trên GitHub giữ công khai

**Status:** **Đã chốt** 2026-12-24 (chủ repo). Được hỏi *"Repo trên GitHub có nên tiếp tục công khai không?"*, sau khi đã được báo rằng `docs/private/` có 568 file
đã đẩy lên đó và ai cũng đọc được, chủ repo trả lời: *"để công khai"*.

**Decision:**
1. Repo giữ công khai. Mọi file được commit là file cả thế giới đọc được, kể cả `docs/private/`: chữ *private* ở đó nghĩa là ghi chép riêng của chủ repo, không phải nội dung kín.
2. Không commit khoá, mật khẩu, file `.env`, hay thông tin riêng của khách và người làm. Thứ ấy đã lỡ đẩy lên thì coi như đã lộ: đổi khoá trước, dọn lịch sử sau.

Điểm 2 là hệ quả Claude rút ra từ lời chốt, chủ repo chưa nói riêng.

**Why:** GitHub cho repo công khai dùng Actions miễn phí, nên bộ kiểm trên máy sạch (T-539) không tốn hạn mức. Kiểm 2026-12-24: *secret scanning* và *push protection* đang bật, nên khoá của các nhà cung cấp phổ biến
bị chặn lúc đẩy; file `.env`, mật khẩu tự đặt và khoá riêng thì không ai chặn (T-562).

**Rejected alternatives:** *chuyển sang riêng tư* — Claude gợi ý nếu `docs/private/` có thứ không muốn người lạ đọc; chủ repo không chọn.

**Applies to:** `CLAUDE.md` §6 · `docs/private/` · `T-539` · `T-560` · `T-562`.

## ADR-182 — Lời lãi một ngày tính lúc đọc từ sổ người đã ghi; mỗi đồng chi trừ đúng một lần; giờ hẹn về đi cùng tin giờ đến, giờ thực về ghi thêm vào ô công, mức mỗi giờ có ngày hiệu lực

**Status:** **Đã chốt** 2026-12-24 (Claude Code viết ở `TQ3-17`, mức **L1**, chỉ thiết kế; thi công ở các bước **L2** `TQ3-18`…`TQ3-21`). Lời chủ repo:
`master_plan/shop-facts.md` §8.6 điểm 8–19. Chỗ nào ghi *(chọn của Claude)* là thiết kế hay suy ra.
Chủ repo đồng ý mọi chỗ ấy cùng ngày: *"đồng ý các chỗ bạn chọn"*.
Tiền thuê nhà và công của chủ quán vào *khoản tháng* từ 2026-12-26: **ADR-187** điểm 1.

**Context:** Chủ quán muốn thấy bốn mốc giờ của từng người, tiền công theo giờ và lời lãi của một ngày. `attendance_day` mới có giờ đến và không cho sửa
(ADR-150), `arrival_notice` mới có giờ hẹn đến (ADR-160), người làm chưa có mức mỗi giờ, khoản chi không biết hoá đơn thuộc tháng nào. Tên bảng, tên cột
dưới đây là ý định; migration thắng (ADR-053).

**Decision — giờ và mức:**
1. **Giờ quán hẹn về là cột `arrival_notice.leave_at`**, trống được, sau `arrive_at`, cùng ngày làm theo múi giờ quán. Người làm xác nhận cả tin. Đổi giờ
   về là gửi tin mới thay tin cũ và xác nhận lại, đúng luật I-050; chỉ chủ quán gửi. Tin cũ giữ trống. Không có giờ mặc định ở hồ sơ. Ở lại làm thêm thì
   **không** gửi tin mới: phần quá giờ hẹn đọc ra từ giờ thực về.
2. **Giờ thực về là cột `attendance_day.left_at`**, trống được, chủ quán ghi sau lúc tick qua một cửa riêng *(chọn của Claude)*. Vai ghi được `UPDATE`
   đúng thêm cột này, chỉ trên ô chưa huỷ. Ghi lần đầu không cần lý do; sửa hay bỏ giờ đã ghi thì có lý do, có vết. Phải sau giờ đến, thuộc ngày làm,
   không ở tương lai. Giờ đến giữ luật cũ: sai thì huỷ ô rồi tick lại, và ghi lại giờ về trên ô mới.
3. **Mức mỗi giờ là một bảng riêng có ngày hiệu lực** (người làm · số nguyên đồng > 0 · hiệu lực từ ngày), không phải một cột của người *(chọn của
   Claude)*. Mức của một ngày là dòng còn sống có ngày hiệu lực muộn nhất mà không sau ngày ấy. **Đổi mức không đổi gợi ý của ngày trước ngày hiệu lực.**
   Mỗi người mỗi ngày hiệu lực một dòng sống; sửa số hay bỏ dòng có lý do; chủ quán không có mức.
4. **Tiền công gợi ý của một ngày** = số phút từ giờ thực đến tới giờ thực về × mức ÷ 60, làm tròn nửa lên tới đồng. Làm thêm = số phút quá giờ hẹn về, cùng
   mức, nằm sẵn trong số ấy. Chưa ghi giờ về thì tính tới giờ hẹn về và là *tạm tính*. Thiếu giờ đến, thiếu mức, thiếu cả hai giờ về, hoặc giờ về
   đem tính không sau giờ đến ⇒ `null`, không phải 0. Số gợi ý không tự thành dòng `wage_entry` (I-051).
   *Thêm 2026-12-25 (`TQ3-19`, chọn của Claude; chủ repo đồng ý cùng ngày: "đồng ý cả năm chỗ bạn chọn ở TQ3-19"):* đến sau cả giờ hẹn về thì làm thêm đếm từ giờ thực đến, để phần thêm luôn nằm trong số phút làm;
   chưa ghi giờ về hay tin không hẹn giờ về thì làm thêm là `null`. Tổng của ngày cộng các gợi ý tính được và nêu số người có ô công chưa tính được; có người đi làm mà không ai tính được
   thì tổng là `null`. Số đã điền của một người là dòng của đúng ngày, không có thì dòng tuần chứa ngày ấy. Ngày hiệu lực của mức được ở quá khứ hay tương lai. Mức có trần kỹ thuật
   1 000 000 000 đồng để phép nhân không tràn.

**Decision — khoản tháng và khoản chia ngày:**
5. **Loại chi mang cờ *trả theo tháng*.** Chủ quán bật cho Điện, Nước, Wifi; đổi được, có lý do và vết. Khoản chi mới của loại ấy phải mang **tháng của hoá đơn**
   (mùng 1 của tháng). Khoản cũ để trống, không ai đoán. Khoản nào mang tháng thì chia theo tháng; không mang thì theo điểm 6, dù loại của nó có cờ hay
   không: **cách chia đọc từ chính khoản chi**, nên bật hay tắt cờ không tính lại khoản cũ.
6. **Khoản chi mang số ngày chia**, mặc định 1, từ 1 tới 366 *(trần là chọn của Claude)*, đếm từ ngày chi. Không dùng cùng tháng của hoá đơn, không
   dùng cho loại có theo dõi lượng. Tiền thưởng cũng chia được, cùng trần: `holiday_bonus.spread_days`, ghi ở cửa thưởng mở tại `T-563` (2026-12-25);
   khoản thưởng cũ chia 1 ngày. Khoản thưởng ghi nhầm thì sửa được mọi ô kể cả người nhận, chưa có cửa huỷ hẳn (chọn của Claude, chủ repo chưa xem).
7. Tháng của hoá đơn và số ngày chia **không** đổi ngày chi, nguồn tiền hay phép đối soát két (I-021, I-029), nên sửa được cả khi ngày chi đã đối soát, có lý do. Người nhận
   của khoản thưởng cũng vậy, vì két không đổi (`T-563`, chọn của Claude).

**Decision — công thức của một ngày D:** `lãi = tiền bán − nguyên liệu − tiền công − khoản tháng − chi khác − thưởng`

| Khoản | Vào công thức thế nào |
|---|---|
| Tiền bán | `revenue.total_vnd` của ngày D, đúng số trang đang bày: sau hoàn, một nguồn với tổng kết ngày (ADR-149 điểm 3) |
| Nguyên liệu | **vào**, theo lượng dùng của D × giá mua gần nhất **tính tới D** (điểm 8) |
| Tiền công | **vào**, theo điểm 9 |
| Điện, nước, wifi | **vào**: tổng hoá đơn của tháng chứa D, từng loại, chia số ngày của tháng. Tháng ấy chưa có hoá đơn thì tạm lấy tổng tháng liền trước, vẫn chia số ngày của tháng chứa D; tháng trước cũng chưa có ⇒ `null` |
| Chi khác | **vào**: mọi khoản chưa xoá, không mang tháng hoá đơn, của loại **không** theo dõi lượng — xăng xe, marketing, đồ mua không theo dõi lượng, và loại thêm sau này — phần của D theo số ngày chia |
| Tiền thưởng | **vào**, phần của D |
| Tiền mua thứ có theo dõi lượng | **không vào**: đã trừ theo lượng dùng |
| Tạm ứng | **không vào**: là tiền công trả trước |
| Tiền đầu két, tiền cuối buổi mang về, lệch két | **không vào**: không phải khoản chi |

8. **Nguyên liệu.** Đơn giá là tổng tiền ÷ lượng của lần nhập gần nhất không sau D (cách tìm như ADR-149 điểm 8), giữ dạng phân số tới phép nhân cuối rồi
   mới làm tròn nửa lên tới đồng; giá mua sau này không đổi lãi của ngày cũ. Có con số *đã dùng* của D thì dùng nó, kể cả 0. Chưa có thì lấy mức dùng
   trung bình tính tới D (ADR-147 điểm 8), là *dự tính*, và chỉ khi D có hoá đơn hoặc có người đi làm: ngày nghỉ không bị trừ nguyên liệu đoán. Thứ chưa có
   giá, hoặc có mua mà chưa tính được lượng dùng, thì **nêu tên riêng**, không tính là 0.
   *Thêm 2026-12-25 (`TQ3-21`, chọn của Claude, chủ repo chưa xem):* Thứ đã ngừng dùng trước hay trong ngày D chỉ tính khi D có con số *đã dùng*. *Tiền đã mua hôm nay* lấy theo ngày nhập hàng.
   *Sửa 2026-12-25 (`T-570`; chủ repo: "sửa chỗ tiền rau bị trừ hai lần"):* khoản chi của loại có theo dõi lượng **không bao giờ trừ ở chi khác**, kể cả khi chưa gắn
   thứ nào; bản đầu trừ nó hết ngày chi, nên tiền rau bị trừ thêm một lần bên cạnh lượng dùng. *Chọn của Claude:* ngày trả nêu tên mục và số tiền, dòng nguyên
   liệu thành *tạm tính*, vì máy không biết thứ ấy đã có lượng dùng hay chưa. Gắn thứ cho khoản ấy ở Khoản chi là hết; khoản trả từ két của ngày đã đối soát thì không
   sửa được nữa, nên lời nhắc của ngày ấy ở lại, còn lãi vẫn đúng.
9. **Tiền công của một người ở D**, dừng ở dòng đúng đầu tiên: (a) có số đã điền cho ngày D ⇒ số ấy; (b) có số đã điền cho tuần chứa D ⇒ phần của D; (c) có ô
   công ⇒ số gợi ý; (d) không có gì ⇒ không có khoản. Tuần là bảy ngày kết thúc ở thứ Bảy của dòng (ADR-166). Phần của D chia theo số phút làm của các ngày có ô
   công chưa có số riêng. Còn một ngày trong số ấy không tính được phút thì chia đều cho chúng; không có ngày nào thì cả số vào thứ Bảy. Vế chia đều và vế
   thứ Bảy là chọn của Claude, để tổng luôn đúng bằng số đã điền.
   *Thêm 2026-12-25 (`TQ3-21`, chọn của Claude, chủ repo chưa xem):* thứ Bảy phải gánh số tuần mà chính nó đã có số riêng thì cộng cả hai, vì bỏ số tuần là một khoản
   chi không ngày nào trừ. Số gợi ý luôn là *tạm tính*, kể cả khi đủ giờ: chủ quán chưa điền.
   *Thêm 2026-12-29 (`TKY-17`, suy luận của Claude từ điểm 12, chủ repo chưa xem):* vế (d) nói về một người. Ngày có tiền bán mà **không ai** có khoản nào, tuần ấy cũng chưa
   có số tuần của ai, thì tiền công của ngày là *còn thiếu* (`null`), không phải 0 đồng đã chốt: quên tick công không được làm lãi trông đủ số. Ngày chủ quán bán một mình cũng rơi vào đây: `U-174`.
10. **Chia không mất đồng nào.** Phần thứ *i* khi chia số tiền *A* theo trọng số là `floor(A × cộng dồn tới i ÷ tổng) − floor(A × cộng dồn tới i−1 ÷ tổng)`. Áp cho
    tháng, số ngày chia và tuần công: cộng mọi phần lại đúng bằng *A*.
11. **Phần trăm** tính trên tiền bán, số nguyên. Lãi ≥ 0 thì phần trăm của các khoản và của lãi cộng đúng 100, chia phần dư cho số lẻ lớn nhất. Lãi âm thì từng
    khoản làm tròn riêng và không hứa cộng ra 100. Tiền bán bằng 0 ⇒ `null`; tiền bán âm (hoàn nhiều hơn bán) cũng `null` (chọn của Claude, `TQ3-21`).
12. **Thiếu số thì nói thiếu.** Mỗi khoản mang trạng thái *đã chốt*, *tạm tính* hay *còn thiếu*, kèm tên thứ và người còn thiếu. Phần chưa biết không được
    trừ, nên khi còn khoản thiếu thì trang phải nói lãi đang **cao hơn thật**, không được bày như số chốt.
13. **Tính lúc đọc, không cất** (I-025): một cửa đọc một ngày ở gói `tongket`, lớp chủ quán. Ghi hoá đơn, giờ về hay số tiền công muộn thì lãi của ngày cũ đổi
    theo, đúng lời *ghi rồi thì mọi ngày của tháng tính lại*. FE không cộng, không chia, không tính phần trăm.

**Rejected alternatives:**
- *Trừ khoản lớn hết ngày chi*, *chia đều cả tháng* · *chia số tuần đều theo ngày*, *luôn dùng số gợi ý* · *giờ về cố định ở hồ sơ* — chủ repo không chọn.
- *Mức mỗi giờ là cột của người.* Tăng mức là viết lại tiền công gợi ý, tức viết lại lãi, của mọi ngày cũ chưa điền số.
- *Huỷ ô rồi tick lại để ghi giờ về.* Ngày nào cũng phải huỷ mọi ô; vết đầy những lần huỷ không phải sửa sai.
- *Đoán tháng của hoá đơn từ ngày chi.* Tiền điện tháng 11 thường trả trong tháng 12.
- *Trừ theo tiền mua nguyên liệu.* Trái lời *"tính theo lượng đã dùng"*, và ngày mua nhiều sẽ lỗ giả.
- *Cất lãi mỗi ngày vào một bảng.* Hoá đơn tháng ghi muộn sẽ phải viết lại ba mươi dòng, và có hai nguồn cho một số.

**Consequences:** `TQ3-18` thêm hai cột giờ và bảng mức `hourly_rate`; bản đầu của ADR này sót **I-027**, mệnh đề cấm ô công mang giờ về, nên `TQ3-18` sửa mệnh đề ấy; `TQ3-19` thêm cửa ghi và số gợi ý; `TQ3-20` thêm cờ tháng, tháng hoá đơn, số ngày chia; chọn của Claude ở `TQ3-20`, 2026-12-25: loại đã tắt cờ vẫn đọc hoá đơn của tháng có hoá đơn, nhưng không tạm tính cho tháng sau; `TQ3-21` là cửa lời
lãi. Mệnh đề *mỗi khoản chi vào lãi đúng một lần, các phần cộng lại bằng cả khoản* vào `quality/invariants.md` cùng lát của nó, kèm câu đối chiếu (F-080).
Giới hạn đã biết: hai hoá đơn một tháng của cùng loại thì cộng lại, nên mới ghi một trong hai thì trang vẫn nói *đã ghi hoá đơn*; giá
mua chỉ có khi lần nhập ghi cả tiền lẫn lượng.

**Applies to:** `TQ3-17`…`TQ3-23` · `T-563` · ADR-147 · ADR-149 · ADR-150 · ADR-160 · ADR-166 · ADR-175 · I-021 · I-025 · I-027 · I-029 · I-050 · I-051 · I-053 · I-054 · U-156.

## ADR-183 — Người làm có trang đăng nhập riêng; Google mới bấm ở đó là một yêu cầu chờ duyệt; người có mật khẩu tự gắn Google

**Status:** **Đã chốt** 2026-12-25 — Claude Code thiết kế (task `T-548`, mức **L2**) từ lời chủ repo cùng ngày,
`master_plan/shop-facts.md` §8.8 *lượt tám*. **Thay ADR-135**; điểm nào của ADR-135 còn giữ thì ghi rõ ở dưới. Địa chỉ ở `T-565`, DB ở `T-566`, backend ở `T-567`; còn FE (`T-568`).

**Context:** ADR-135 cho cả hai trang dùng chung một cửa Google, ưu tiên nhánh người làm, và chủ quán gắn hộ trên máy mình. Người
vừa làm vừa là khách của quán vì thế không vào được không gian khách bằng Google. Chủ repo nay tách hẳn hai trang. Bản nháp của
Codex (nhánh `T-548-google-nhap`, `ef228644`) có cửa riêng, nhưng liên kết trỏ `customer_google_identity`; ADR-156 điểm 2 (2026-12-10)
nhả dòng ấy khi khách xoá tài khoản, nên một Google có thể gắn hai tài khoản làm việc.

**Decision:**

1. **Hai cửa, mỗi cửa một không gian.** `POST /customer-sessions/google` giữ nguyên như ADR-132, chỉ mở phiên khách, không tra bảng
   người làm. Cửa mới `POST /sessions/google` ở `be/internal/taikhoan/`, công khai, thân `{credential, tai_quay?}`, chỉ phục vụ trang
   nhân viên và không bao giờ mở phiên khách. Bộ kiểm `be/internal/google/` dùng chung.
2. **Bảng `account_google_identity` giữ `sub` riêng** (giữ từ ADR-135): `id` bigint identity, `account_id`, `google_sub_code`
   `COLLATE "C"`, `created_at`, `released_at`; trong các dòng chưa nhả, mỗi `sub` và mỗi tài khoản đứng một lần. Không xoá, chỉ ghi
   mốc nhả một lần; không khoá ngoại tới bảng khách. Gắn vào tài khoản đã có là một lần sửa tài khoản, có vết theo I-018. Bỏ hai cột *ai gắn* của ADR-135, vì dòng chỉ ra đời từ chính người ấy.
3. **`sub` đã gắn:** `hoat_dong` ⇒ mở `login_session` như mật khẩu; `cho_duyet` ⇒ từ chối `account_pending`; `tu_choi`, `khoa` ⇒
   từ chối `account_not_active`. Không nhánh nào rơi về phiên khách.
4. **`sub` chưa gắn:** một giao dịch tạo `account` `cho_duyet` (tên và Gmail lấy từ token đã kiểm, không mật khẩu, không `person`) và
   dòng liên kết; trả 202 `{status: "cho_duyet"}`, không phiên, không trực quầy. Chủ quán duyệt bằng cửa duyệt đang có. Hai lần bấm
   cùng lúc chỉ ra một yêu cầu. Gmail đã thuộc một `account` khác ⇒ `email_taken`, **không tự nối theo Gmail**: lời báo mời đăng
   nhập bằng mật khẩu rồi tự gắn.
5. **Tự gắn:** `POST /accounts/current/google-link`, lớp `nguoi_quan`, thân `{credential, current_password}`, chỉ gắn vào tài khoản của
   phiên đang mở, kể cả chủ quán. Sai mật khẩu ⇒ `invalid_credentials`; `sub` đang ở một tài khoản `cho_duyet` hay
   `tu_choi` ⇒ nhả ở đó rồi gắn vào tài khoản này, cùng giao dịch; `sub` của tài khoản `hoat_dong` hay `khoa`, hay tài khoản này đã có
   Google khác ⇒ `google_identity_taken`; gắn lại đúng `sub` cũ ⇒ thành công, không thêm dòng. Gmail Google không cần trùng `account.email`.
6. **Đứng quầy:** `tai_quay` đi cùng logic và cùng giao dịch với đường mật khẩu (ADR-109 điểm 7), nên `C36` vẫn có một nguồn.
7. **Tài khoản không có mật khẩu:** `sessionResult` trả `must_change_password=false` khi không có bản mật khẩu nào, mọi lỗi khác vẫn là
   lỗi; đang có mật khẩu tạm thì vẫn `true` (giữ từ ADR-135). Muốn có mật khẩu thì dùng đường quên mật khẩu qua Gmail.
8. **Địa chỉ:** `/dang-nhap`, `/dang-ky` là của khách; `/nhan-vien/dang-nhap`, `/nhan-vien/dang-ky` là của người làm. `/khach/dang-nhap`,
   `/khach/dang-ky` chuyển sang địa chỉ mới, giữ nguyên query. Trang khách có một liên kết nhỏ sang trang nhân viên. `/quen-mat-khau`,
   `/doi-mat-khau` và các trang khách khác không đổi.

9. **Gỡ Google** (thêm 2026-12-25, chủ repo đóng `U-157`: chủ quán và chính người ấy đều gỡ được). Chính chủ:
   `POST /accounts/current/google-link/release`, thân `{current_password}`. Chủ quán: `POST /accounts/{account_id}/google-link/release`,
   với tài khoản `hoat_dong` hay `khoa`. Cả hai để lại vết và kết thúc mọi phiên của tài khoản ấy (`go_google`), để người gắn trộm rơi
   ra ngay. Tài khoản chưa có mật khẩu thì từ chối `google_last_login_way`: gỡ là mất lối vào. Đổi Google là gỡ rồi gắn lại. *Suy ra của
   phiên:* gõ lại mật khẩu, kết thúc phiên và chặn gỡ lối vào cuối.
10. **Từ chối có lý do, từ chối rồi duyệt lại được** (thêm 2026-12-28, chủ repo đóng `U-158`; thi công ở `T-583`). Cửa từ chối nhận `reason`
   bắt buộc, giữ ở `account`; chỉ cửa danh sách của chủ quán trả nó ra. Cửa duyệt đang có nhận thêm tài khoản `tu_choi`, cùng luật chọn vai, nối người
   và `conLoiVao`; không có cửa mới. Duyệt lại thì lý do cũ rời dòng `account` và còn trong vết I-018. Dòng bị từ chối trước ngày có cột thì
   không có lý do, máy không điền hộ. Người bị từ chối bấm Google vẫn nhận `account_not_active` như điểm 3, không kèm lý do. Yêu cầu đã mất
   Google vì người ấy tự gắn ở tài khoản khác (điểm 5) thì duyệt lại nhận `account_no_login_way`. Chủ repo xác nhận 2026-12-28: áp cho mọi yêu cầu đăng ký làm việc, lý do bắt buộc, chỉ chủ quán đọc. Phần còn lại của điểm này là suy ra của phiên.

**Why:** trang người ta mở đã nói họ muốn vào không gian nào, nên máy không phải đoán. Yêu cầu chờ duyệt dùng lại đúng luồng đăng ký,
màn duyệt và luật I-033 đang chạy, nên không cần màn gắn hộ. Mật khẩu hiện tại ở điểm 5 chặn người sau gắn Google của mình vào phiên
người trước để quên trên máy quầy; lối vào ấy sẽ sống lâu hơn cả lần đổi mật khẩu.

**Rejected alternatives:** *một cửa chung, ưu tiên người làm* (ADR-135) — khoá người làm khỏi không gian khách; *trỏ sang
`customer_google_identity`* (bản nháp) — vòng đời của nó thuộc khách, ADR-156 nhả được; *tự nối khi trùng Gmail* — `account.email` do
người ta tự gõ và chưa xác nhận; *chủ quán chọn Gmail trong danh sách khách* (bản nháp) — tên do khách tự đặt, dễ gắn nhầm; *chủ quán
gắn hộ trên máy mình* (ADR-135) — chủ repo chọn tự gắn.

**Consequences:** nhân viên phải lưu lại địa chỉ mới. Yêu cầu thừa đã mất Google nằm lại chờ chủ quán từ chối; cửa duyệt không nhận tài khoản không còn lối vào.
Người bị từ chối không gửi lại yêu cầu bằng Google ấy được; chủ quán duyệt lại yêu cầu cũ (điểm 10). Trang chưa đọc lại mà bấm *Duyệt* thì duyệt được cả
yêu cầu máy khác vừa từ chối, vì cửa duyệt nhận `tu_choi`; vết còn đủ hai lần quyết (T-583, 2026-12-28, suy ra của phiên). Mệnh đề của bảng mới vào
`quality/invariants.md` cùng lát DB; mã `account_google_identity` ở hai đoạn *T-278* của I-033 và I-035 được sửa lại lúc ấy.

**Sửa 2026-12-25 (T-566, phiên phụ `duyet` đọc phản biện, Claude Code chốt):** bản đầu để `sub` duy nhất vĩnh viễn. Người đã có tài khoản mật
khẩu mà lỡ bấm Google trước thì `sub` kẹt ở một yêu cầu thừa, không bao giờ tự gắn được, trái lời chủ repo. Vì thế thêm `released_at` theo
khuôn ADR-156 điểm 2. Nhả bằng token Google của chính người ấy và mật khẩu của tài khoản nhận nên không mở đường chiếm tài khoản.

**Bổ sung 2026-12-25 (T-567, Claude Code, chi tiết khi dựng cửa):** chưa có mật khẩu mà tự gắn hay đổi mật khẩu ⇒ `password_not_set`; duyệt yêu cầu đã mất cả
Google lẫn mật khẩu ⇒ `account_no_login_way`; gỡ khi chưa gắn ⇒ `google_not_linked`. Chủ quán gỡ Google của **chính mình** phải đi cửa có mật khẩu; cửa gỡ hộ từ chối
`invalid_request`, nếu không thì phiên chủ quán để quên trên máy quầy gỡ được. Gỡ Google không khép khoảng trực quầy, như đổi mật khẩu. `Session` và `Accounts` thêm
`google_linked` để FE biết vẽ nút gắn hay gỡ. Các điều này là suy ra của phiên từ điểm 5 và 9.

**Applies to:** `T-565` (địa chỉ) · `T-566` (DB) · `T-567` (BE, hợp đồng) · `T-568` (FE) · `T-583` (duyệt lại) · ADR-109 · ADR-131 · ADR-132 · ADR-135 · ADR-156 ·
I-018 · I-033 · I-035.

## ADR-184 — Quản lý hôm nay gom còn sáu khối có Ẩn/Hiện; khối đang ẩn vẫn phải báo việc của nó; mỗi việc một chỗ làm

**Status:** **Đã chốt** 2026-12-25 (Claude Code viết ở `T-571`, mức **L1**, chỉ FE). Chủ repo xem bản mẫu
`docs/product/4-fe/thiet_ke/styke/quan-ly-hom-nay-ui-ux-pro-max.html` (commit `c00942cb`) rồi nói: *"duyệt bản này, làm backlog làm trang thật
đi"* (`master_plan/shop-facts.md` §8.6 điểm 20, 21). Bản mẫu quyết bố cục; các vế không có trong bản mẫu là thiết kế của Claude. Sửa **ADR-175**
điểm 1 và điểm 4. Khối *Tuần này, tháng này* thu còn một dòng theo **ADR-186** từ 2026-12-29 (`TKY-16`).

**Context:** Trang dựng theo v3 có mười bốn khối mở hết, dài 11.953 px ở 390 px với dữ liệu máy dev. Một chuyện nhắc ở nhiều nơi: *phải mua
nguyên liệu* ở bốn khối, *tick có đi làm* ở ba khối mà muốn làm lại phải mở ngăn. Trang Vận hành (ADR-176) đã có Ẩn/Hiện và chủ repo muốn cùng cách ấy.

**Decision:**
1. **Sáu khối, thứ tự cố định:** *Nguyên liệu* → *Người và việc* → *Bán hàng* → *Lời lãi* → *Cuối buổi, ngày mai* → *Tuần này, tháng này*. Mười bốn khối cũ
   thành phần của sáu khối này. Vùng nội dung rộng từ 800 px thì hai cột, ba khối mỗi cột.
2. **Ẩn/Hiện hai tầng**, khối và phần, cùng nút với trang Vận hành. Ẩn không gỡ nội dung, nên chữ đang gõ và ghi âm không mất. Thân của phần dựng ở
   lần mở đầu rồi giữ, vì có phần tốn mỗi người một lượt đọc.
3. **Mở sẵn theo lúc của ngày** (`read_at`, ADR-175 điểm 3), đặt **một lần** khi mở trang; đổi lúc trong khi trang đang mở không tự mở hay đóng khối nào.
   Không nhớ qua lần mở sau.
4. **Khối đang ẩn vẫn phải báo.** Cờ gấp nhất ở nhãn cạnh tên khối, cờ khác ở dòng tóm tắt; thêm một dải năm số dính trên cùng, chạm số nào tới khối ấy.
   ADR-175 điểm 2 vì thế vẫn đúng: dải là số và lối đi, không phải danh sách việc gom.
5. **Mỗi việc một chỗ làm.** Nơi khác chỉ dẫn tới, không mở ngăn trùng. Việc bản mẫu vẽ làm tại chỗ thì làm tại chỗ; danh sách dài và thứ bản mẫu không vẽ
   giữ ngăn đang có.
6. **Tuần và tháng:** hai nút kỳ, số chính và ba ô luôn hiện khi khối hiện; sáu phần chi tiết gập, mỗi phần một dòng tóm tắt. Thay ADR-175 điểm 4.
7. **Giữ nguyên** ADR-175 điểm 2, 3, 5, 6, 7; ADR-152; mọi luật của tiền công, giờ đến, lời lãi (ADR-160, ADR-166, ADR-182). Không API mới, không đổi hợp
   đồng. Số nào bản mẫu vẽ mà backend không trả thì trang không bày, không tự tính.

**Why:** chủ quán mở trang này nhiều lần một ngày, mỗi lần để làm một việc. Gập lại thì tới việc nhanh; nhưng gập mà giấu cờ thì tệ hơn trang dài, nên
điểm 4 là điều kiện để điểm 2 được phép.

**Rejected alternatives:**
- *Mở sẵn tất cả như Vận hành.* Vận hành có ít khối; ở đây trang lại dài như cũ.
- *Nhớ khối nào đang ẩn.* Hôm sau mở ra có thể thiếu đúng khối đang có việc.
- *Bỏ hết ngăn trượt.* Bảng khách theo giờ, tiền từng thứ, bốn lọc nguyên liệu bày thẳng thì mất phần gọn vừa có.
- *Tách thành nhiều trang con.* Chủ repo xin gom tập trung, không xin chia ra.

**Consequences:** mười bước `HNG`, làm tuần tự vì cùng sửa một file. Ngăn *Đã dùng và cần mua*, *Người làm hôm nay*, *Người làm ngày mai*, *Thời tiết ngày
mai* không còn. `fe/src/app/chu-quan/canh-bao.test.tsx` thành phép kiểm cho điểm 4. Tới khi lane xong, trang đang chạy còn theo ADR-175.

**Sửa đổi 2026-12-29** (Claude Code, `TKY-16`, theo ADR-186 điểm 10; lời chủ repo ở `master_plan/shop-facts.md` §8.6 điểm 22). Điểm 1: còn **năm khối** gập được, *Tuần này, tháng này* là một thẻ không
gập ở cuối cột phải. Điểm 6 không còn: thẻ ấy chỉ có tiền tuần, phần trăm đổi, số ngày chưa đối soát, số đề xuất và hai nút mở Tổng kết. Điểm 4 vẫn đúng: thẻ không ẩn được nên cờ luôn thấy, và
nguồn cờ lỗi thì gọi tên. Chỗ mới của từng thứ: `work/backlog_done/backlog-tong-ket-ky.md`, mục `TKY-16`.

**Applies to:** `T-571` · `HNG-01`…`HNG-10` (`work/backlog_done/backlog-quan-ly-hom-nay-gon.md`) · ADR-152 · ADR-175 · ADR-176 · ADR-182 · `docs/product/4-fe/01-khung-fe.md` §1,
§2 dòng `/chu-quan/hom-nay`, §6 hàng *Nhìn gọn*.

## ADR-185 — `clean-up.sh --apply-drafts` được gỡ worktree bằng `--force`, vì script tự xét lại ngay trước khi gỡ

**Status:** **Đã chốt** 2026-12-25 (Claude Code viết ở `T-561`, mức **L2**; chủ repo giao việc). Thay lời hứa *lệnh dọn không bao giờ kèm
`--force`* ở header của `scripts/clean-up.sh` (T-538). Lời hứa ấy còn nguyên với `--apply`.

**Context:** Worktree của việc nhập bằng patch còn thay đổi chưa commit, dù mọi nội dung đã có trong lịch sử nhánh chung. Git không gỡ worktree như vậy nếu
thiếu `--force`. Script chỉ gợi ý gõ tay từng lệnh: ngày 2026-12-24 nhóm này có 104 worktree. Tới 2026-12-25 nhóm trống; 17 cái cuối chủ repo gỡ bằng một
vòng lặp `git worktree remove --force` tự gõ, không có bước nào xét lại.

**Decision:**
1. **Một lựa chọn riêng, một chữ xác nhận riêng.** `--apply-drafts` chỉ gỡ nhóm này và hỏi chữ `NHAP`. `--apply` hỏi `XOA` và không đụng tới nhóm.
2. **Xét lại thay cho git.** `--force` bỏ mất lớp chặn của git, nên ngay trước khi gỡ từng worktree, script xét lại nó từ đầu bằng đúng phép đã xếp nó vào nhóm.
   Script cũng so tên và quyền các file đang đổi với lúc in danh sách. Khác đi thì giữ và nêu tên.
3. **Nhóm hẹp hơn trước.** Worktree có file riêng git bỏ qua, mới dùng trong 24 giờ, hay có file nháp vừa đổi, vừa xoá trong 24 giờ thì
   không còn thuộc nhóm. Đang rebase dở, có submodule, có worktree khác nằm lồng bên trong cũng vậy: đó là những thứ `--force` không chặn giúp.
4. **Không chứng minh được thì coi như chưa lưu.** Lệnh git hỏng, mất danh sách object gặp liên kết mềm hay file mang cờ `skip-worktree`, `assume-unchanged` đều làm worktree được giữ. Trước đó `in_history`
   trả lời *đã có* khi mất danh sách; vô hại lúc câu trả lời chỉ để in, không còn vô hại khi nó cho phép xoá.
5. **Chỉ gỡ worktree, giữ nhánh.** Nhánh đã nhập thì lần `--apply` sau dọn.

**Why:** bản nháp đã có đủ trong lịch sử thì bỏ đi không mất gì, và vòng lặp gõ tay nguy hiểm hơn một lệnh biết dừng khi file vừa đổi.

**Rejected alternatives:** *gộp nhóm vào `--apply`* — người quen gõ `XOA` sẽ gỡ cả thứ git đang từ chối; *trả file về `HEAD` rồi gỡ không `--force`* — cũng là
bỏ thay đổi, chỉ khác là qua hai bước; *in sẵn một khối lệnh để dán* — khối ấy cũ đi giữa lúc in và lúc dán.

**Consequences:** giữa lần xét lại và lệnh gỡ vẫn còn một khoảng dưới một giây mà script không canh được. Chỉ nội dung file được bảo toàn: đổi quyền chạy, đổi tên hay
xoá file chưa commit thì mất cùng worktree. Đổi tên, xoá trong 24 giờ qua thì được giữ; đổi quyền không để lại dấu giờ nên chỉ được giữ nếu làm sau lúc in danh sách.
Như với `--apply`, commit chỉ còn trong reflog của một `HEAD` rời hay ở `refs/worktree/*`, và file đặt trong thư mục dựng lại được (`build/`, `.next/`…) không được canh.

**Applies to:** `scripts/clean-up.sh` · `scripts/clean-up.test.sh` ca 12–15 · `CLAUDE.md` §6 · `T-538` · `T-558` · `T-561`.

## ADR-186 — Tổng kết có bốn kỳ Ngày, Tuần, Tháng, Năm; số cả kỳ cộng từ phép của một ngày; thiếu số thì nói chưa đủ, không kết luận

**Status:** **Đã chốt** 2026-12-25 (Claude Code viết ở `T-575`, mức **L3**: thêm cửa đọc và một bảng). Chủ repo nhận bốn đề xuất: *"làm theo đề xuất của
bạn"* (`master_plan/shop-facts.md` §8.6 điểm 22–25). Bản mẫu: `docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html`. Mốc ở điểm 23, 24 của
§8.6 là số đã nhận; các vế còn lại dưới đây là thiết kế của Claude. Sửa **ADR-184** điểm 1, 6 và **ADR-149** điểm 1, có hiệu lực từ 2026-12-29 (`TKY-16`).
Thêm sáu góc nhìn, cách đóng ngày không đếm két và tám bước `TKY-18`…`TKY-25`: **ADR-187**.

**Context:** Chủ repo muốn nhìn cả quán theo tuần, tháng, năm: món, thời tiết, nguyên liệu, khách, vận hành, bài học, có nên mở rộng. `/owner-period-summary` chỉ
tính tới hôm nay, không nhận kỳ cũ, không có năm, không có lãi. Lãi mới tính được từng ngày (`DocLoiLai`). Nhiều số vận hành có cửa ghi mà chưa có màn nhập:
số người POS khai, dừng nhận đơn, huỷ đơn, hoàn tiền, đếm két (đối chiếu `fe/src` ở `037b1ca9`).

**Decision:**
1. **Một trang, bốn kỳ.** `/chu-quan/tong-ket?ky=ngay|tuan|thang|nam&ngay=YYYY-MM-DD`; thiếu `ky` là *ngày*, nên mọi liên kết `?ngay=` đang có còn đúng. Kỳ là kỳ chứa
   `ngay`: tuần từ thứ Hai, tháng từ mùng 1, năm từ 01/01, cắt ở ngày bán hôm nay.
2. **Mỗi khối một cửa đọc**, cùng tham số `period=week|month|year` và `date`, cùng một phần đầu do backend trả: khoảng ngày, kỳ trước, số ngày bán của hai kỳ, ngày
   đầu tiên có số. Lớp chủ quán. Khối nào lỗi thì chỉ khối ấy báo. `/owner-period-summary` giữ nguyên.
3. **Một phép tính.** Tiền bán cả kỳ dùng chính truy vấn của một ngày trên khoảng ngày (ADR-149 điểm 3); lãi cả kỳ bằng **tổng lãi từng ngày** của ADR-182. Test
   so tổng kỳ với tổng các ngày, lệch một đồng là đỏ. Tính lúc đọc, không cất; chậm thì viết truy vấn theo khoảng, giữ nguyên test ấy.
   Ngày trước ngày đầu tiên có số không vào lãi kỳ: lúc ấy quán chưa ghi vào máy, trừ tiền nhà của chúng là lỗ giả; `profit.from` nói lãi tính từ ngày nào *(Claude, `TKY-02`, 2026-12-26)*.
   Cũng từ ngày ấy mới nhắc chưa đối soát, đóng mà không đếm két và chưa đặt số người; quán chưa bán lần nào thì chỉ nhắc hôm nay *(Claude, `TKY-17`, 2026-12-29)*.
4. **So kỳ trước.** Cùng số ngày, theo ADR-149 điểm 2. Hai kỳ khác số ngày **có bán** (nghỉ Tết, tháng thiếu) thì so tiền mỗi ngày bán và nói cả hai số ngày. Năm đầu
   không có năm trước thì nói chưa có, không so.
5. **Chưa ghi khác với không có.** Mỗi điều kiện vận hành có ba giá trị: đạt, vướng, **chưa ghi**. Ngày còn điều kiện chưa ghi thì không phải ngày trơn tru, cũng không
   phải ngày vướng: đếm riêng thành *chưa đủ số*, kèm tên thứ còn thiếu.
6. **Đủ số mới kết luận.** Thời tiết so với trung bình các ngày **cùng thứ** trong khoảng, mỗi loại từ **3** ngày trở lên mới có phần trăm. Kỳ tuần lấy **28 ngày** gần nhất cho
   thời tiết và giờ đông. Món lên hay xuống từ **8%** mỗi ngày bán. Phần mở rộng không hiện ở kỳ tuần, và cần đủ ba tháng số.
7. **Ngưỡng nằm ở backend**, là hằng số có tên; FE chỉ bày và ghép câu theo mã, như R1–R6. Không câu nào nêu tên người làm.
8. **Khách quay lại** đếm theo số điện thoại đã chuẩn hoá hoặc tài khoản của đơn web và điện thoại. Phản hồi chỉ có con số: không tên, không số máy, không mã khách. Khách
   ngồi bàn không để lại dấu nên không đếm. Nhóm khách đặt tên theo việc họ làm; không đoán tuổi hay nghề.
   Luật chia sáu nhóm nằm ở `nhomCua` (`be/internal/tongket/khach_ky.go`): loại đơn trước, rồi thứ, giờ gọi món đầu và số suất. Đơn gắn tài khoản là của chủ tài
   khoản, dù số người nhận khác; đơn của tài khoản đã xoá không là của ai, dù trên đơn còn số máy; khách cũ là người có đơn trước ngày đầu kỳ *(Claude, `TKY-08`, 2026-12-26)*.
9. **Bài học là sổ có số đo.** Một bảng mới: việc thử, ngày bắt đầu, số dùng để đo. Kết quả tính lúc đọc: 28 ngày trước so với tối đa 28 ngày sau; dưới 14 ngày là
   *đang thử*; đổi từ 8% theo hướng tốt là *có tác dụng*. Ẩn có vết, không xoá.
   Ngày ghi nửa trước nửa sau lúc thử nên không thuộc bên nào; số suất của một món chỉ tính những ngày món còn trong menu *(Claude, 2026-12-28, sau lượt duyệt)*.
10. **Quản lý hôm nay đổi sau cùng.** Lane `HNG` làm xong như đã duyệt. Khi trang Tổng kết chạy đủ, khối *Tuần này, tháng này* mới thu còn một dòng tóm tắt và nút mở.

**Why:** chủ quán dựa vào trang này để quyết chuyện lớn, nên một kết luận sai tốn hơn một ô trống. Điểm 5 và 6 là chỗ trang được phép nói *chưa biết*.

**Rejected alternatives:**
- *Mở rộng `/owner-period-summary`.* Một cửa ôm tám khối thì chậm khối nào cả trang chờ khối ấy, và trang đang chạy phải đổi theo.
- *Cất sẵn số từng ngày vào bảng tổng hợp.* Sổ cũ vẫn sửa được (tiền công, giá mua, số đếm két), bản cất sẽ lệch. Chỉ nghĩ lại khi đo thấy truy vấn theo khoảng vẫn chậm.
- *Nhờ dịch vụ AI viết nhận xét.* Câu theo luật cố định thì kiểm được và luôn trỏ về con số.
- *Coi ngày chưa nhập là không có chuyện gì.* Trang sẽ khen quán trơn tru đúng lúc không ai ghi sổ.

**Consequences:** thêm khoảng bảy cửa đọc, một bảng và ba cửa của sổ bài học, qua mười bảy bước `TKY`. Khối vận hành và phần mở rộng còn nhiều *chưa đủ số* tới khi có màn nhập
(`TKY-10`, `P4-08`, `P4-11`). Năm đầu dùng máy chưa có so sánh năm.

**Applies to:** `T-575` · `TKY-01`…`TKY-17` (`work/backlog_done/backlog-tong-ket-ky.md`) · ADR-149 · ADR-152 · ADR-182 · ADR-184 · `docs/product/4-fe/01-khung-fe.md` §2 dòng
`/chu-quan/tong-ket` · `P4-11`.

## ADR-187 — Lãi trừ cả tiền thuê nhà và công của chủ quán qua loại chi trả theo tháng; ngày quên đếm két đóng được mà không gọi là khớp; trang Tổng kết nhìn quán từ sáu góc

**Status:** **Đã chốt** 2026-12-26 (Claude Code viết ở `T-578`, mức **L3**, chỉ thiết kế; thi công ở `TKY-18`…`TKY-25`). Lời chủ repo: `master_plan/shop-facts.md` §8.6 điểm 26–31,
*"các câu hỏi còn lại làm theo đề xuất của bạn"*. Chỗ ghi *(chọn của Claude)* là thiết kế hay suy ra. Mốc lãi **20%**: §8.6 điểm 32 (đóng U-162, `T-579`).

**Context:** Công thức lãi của ADR-182 chưa kể hai khoản lớn nhất ngoài nguyên liệu và tiền công. Ngày quên đếm két trả `cash_day_incomplete` mãi mãi. Bản mẫu Tổng kết theo kỳ có thêm bốn khối và
sáu phần, cần thứ chưa ghi ở đâu: nợ mối, chứng từ mua, việc định kỳ, ai làm được trạm nào.

**Decision:**
1. **Tiền thuê nhà và công của chủ quán là hai loại chi *trả theo tháng*** của ADR-182 điểm 5, nên vào `khoản tháng`: chia đều cho số ngày của tháng, tháng chưa ghi thì tạm lấy tháng trước.
   **Không đổi công thức, không đổi backend**: màn Khoản chi đang chạy tạo được loại ấy. Chỉ tiêu đề ngăn chi tiết của trang lãi còn ghi cứng
   *Điện, nước, wifi*, sửa ở `TKY-04`. Chủ quán không có dòng ở sổ tiền công (ADR-182 điểm 3 đứng nguyên) *(chọn của Claude)*.
2. **Công của chủ quán mang một cờ trên loại chi** *(chọn của Claude)*, vì đó là khoản trừ trên sổ mà tiền không rời tay chủ quán. Cờ chỉ dùng cho phép *lãi có thành tiền không* và *tiền đã chi ra*, không
   đổi lãi. Loại mang cờ không được trả từ két. Thêm ở `TKY-23`.
   Dựng ở `TKY-23` (2026-12-28), các chỗ sau là chọn của Claude: cờ có cửa bật tắt riêng, loại mang cờ không ghi mua nợ; máy không ghi lúc trả công nên coi công của kỳ đã trả đủ, và màn nói thẳng điều ấy;
   hoà vốn, nhịp lãi chỉ tính ngày đã hết giờ bán; ước hết kỳ lấy trung bình cùng thứ trong 28 ngày, mỗi thứ cần 3 ngày, thứ quán không bán thì bỏ qua; *một tháng* của phép thử là 30 ngày bán.
   Mức hoà vốn và phép thử chỉ hiện khi nguyên liệu và tiền công mỗi thứ có tiền ở ít nhất **50%** ngày bán đã xong (`PhanNgayCoChi`); ít hơn thì nói chưa đủ số, vì khoản mới ghi vài ngày chia cho cả kỳ ra mức hoà vốn
   thấp giả *(chọn của Claude, `TKY-17`, 2026-12-29)*.
   Phép *Thử đổi một thứ* tính ở màn, bằng **một** hàm có test trên hệ số backend trả, không ghi gì: ngoại lệ của ADR-102 điểm 3, khai đích danh file ở `scripts/check-fe-rules.ignore`; ngoại lệ thứ hai là hàm so hai số của ADR-190 điểm 4.
   Lược đồ `docs/product/2-db/54-luoc-do-cong-chu-quan.md`.
3. **Đóng ngày không đếm két** là một kết cục riêng cạnh *đối soát xong*: chỉ chủ quán, chỉ ngày bán đã qua và chưa có số đếm, bắt buộc lý do. Ngày ấy khoá như ngày đã đối soát *(chọn của Claude)*, nhưng không
   có số lệch, không bao giờ hiện là *khớp*, và không là ngày trơn tru: điều kiện két của ADR-186 điểm 5 ở giá trị *chưa ghi*. Còn lượt bán trên giấy chưa nhập thì chưa đóng được.
4. **Đếm két** giữ quyền đang có: người đứng quầy hoặc chủ quán. Màn đếm có ở cả hai nơi.
5. **Nợ mối:** một lần mua ghi **một** chỗ, có hay chưa trả tiền. Mua nợ vẫn vào lượng nhập và giá mua như mua trả ngay; trả nợ là tiền ra, không trừ lãi lần nữa. Trả dần được, như khách nợ *(chọn của
   Claude; `B16` chưa nói)*. Số chứng từ là chữ tự do, trống được. Không đọc tin nhắn của mối.
   Dựng ở `TKY-19` (2026-12-28), các chỗ sau là chọn của Claude: lần mua nợ là một khoản chi mang cờ, trả theo **mối** chứ không theo từng lần mua, không trả vượt số đang nợ nên chưa ghi được tiền đặt cọc;
   mỗi lần trả khai từ két hay tiền riêng; chỉ chủ quán ghi; mối hết nợ thì ẩn được và mở lại được; hoá đơn trả theo tháng không ghi là mua nợ. Lược đồ `docs/product/2-db/52-luoc-do-no-moi.md`, bất biến I-055.
6. **Việc định kỳ:** tên, khoảng cách tính bằng ngày, lần làm gần nhất; ngày hẹn tính lúc đọc. Trong app, không gửi ra ngoài. Không có sẵn việc nào: bốn việc ở bản mẫu là ví dụ, trang không nói đó là
   nghĩa vụ theo luật.
7. **Sáu góc** chỉ ghép số các khối đã có, không có phép tính riêng. Góc nào thiếu nguồn thì nói *chưa đủ số*, không nói *Ổn*. Mốc *Để ý* là hằng số ở backend (ADR-186 điểm 7).
8. **Khối Con người theo trạm, không theo tên**, chủ quán xem. *Ai thay được ai* cần một sổ nhỏ: người nào làm được trạm nào, chủ quán tick. Trang chỉ hiện số người của mỗi trạm. Không so người với người.
   Dựng ở `TKY-22` (2026-12-28), các chỗ sau là chọn của Claude: đến muộn tính từ 5 phút sau giờ hẹn; hai thứ chênh nhau từ 12% mỗi giờ công thì gọi là không đều, mỗi thứ cần 3 ngày trong 28 ngày;
   nhắc *không ai nghỉ* khi kỳ có từ 7 ngày bán; giờ của chủ quán không tính, ngày còn ô thiếu giờ đứng ngoài phép chia. Bản mẫu bày giờ và tiền của từng vai, khối này không bày: quán mỗi vai một người, nên
   đó là bày lương từng người. Lược đồ `docs/product/2-db/53-luoc-do-tram-lam-duoc.md`.
9. **Không tính giá vốn hay lãi từng món** (`B22`). **Không tính thuế**, không nói quán phải mở sổ nào: chỉ gom số theo quý để đưa kế toán. Tên mẫu sổ theo Thông tư 152/2025/TT-BTC, kiểm lại văn bản
   lúc dựng `TKY-24`.
   Dựng ở `TKY-24` (2026-12-28): tên bốn mẫu S2b, S2c, S2d, S2e-HKD đã đối chiếu với Điều 6 của bản đăng Công báo số 51 ngày 23/01/2026. Các chỗ sau là chọn của Claude: tiền trả trước tính theo cách khách đã
   đưa, vào ngày thành hoá đơn; tiền hoàn khách đứng ngoài *tiền đã chi ra*; công của kỳ coi như đã trả đủ; ngày mở lại két là chưa đối soát; lời giải thích số lệch không hiện vì có thể nêu tên người; tệp tải về là
   CSV từng ngày, dựng ở trình duyệt từ số backend trả.

**Why:** thiếu tiền nhà và công của chính chủ quán thì lãi trông cao hơn thật, và mọi kết luận dựa vào nó đều lạc quan sai. Điểm 1 dùng đúng thứ đang chạy, nên số đúng từ hôm chủ quán ghi hai khoản.

**Rejected alternatives:**
- *Ghi công của chủ quán vào sổ tiền công.* Sổ ấy cho người làm: có ô chấm công, mức giờ, xác nhận tin. Chủ quán không có những thứ ấy.
- *Một ô cài đặt "chi cố định mỗi tháng".* Thành nguồn thứ hai của khoản chi, không có vết, và đổi số hôm nay sẽ đổi lãi năm ngoái.
- *Cho ghi bù số đếm két.* Con số nhớ lại sau nhiều ngày không phải số đếm; nó làm két trông khớp đúng lúc không ai biết.
- *Giữ mốc lãi 30%.* Mốc ấy đặt cho phép tính cũ; chủ repo nhận 20% cùng ngày (§8.6 điểm 32).

**Consequences:** lãi ngày trên trang đang chạy giảm từ tháng chủ quán bắt đầu ghi hai khoản; tháng cũ muốn đúng thì ghi cả tháng cũ. Mỗi tháng phải ghi lại hai khoản: quên một tháng thì máy tạm lấy tháng
trước, quên hai tháng thì ngày ấy báo còn thiếu. `docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html` là bản mẫu của cả bốn khối.

**Applies to:** `T-576` · `T-578` · `TKY-02` · `TKY-11` · `TKY-15` · `TKY-17`…`TKY-25` · `P4-11` · ADR-079 · ADR-089 · ADR-182 · ADR-186 · I-021.

## ADR-188 — Trang Vận hành quản lý một bàn theo năm bước: nút chỉ ở thẻ bàn, hàng chờ theo giờ khách tới, bàn bỏ quên và khách đổi bàn đóng bằng chính cửa thu tiền

**Status:** **Đã chốt** 2026-12-28 (Claude Code viết ở `T-584`, mức **L3**, chỉ thiết kế; thi công ở `VDB-01`…`VDB-20`). Chủ repo xem bản bấm thử rồi nói *"chọn theo đề xuất hết,
làm backlog để dựng trang thật"*. Lời về luật quán ở `master_plan/shop-facts.md` §6.13, §6.16, §6.24, §6.25; chỗ ghi *(chọn của Claude)* là thiết kế hay suy ra. Bản mẫu:
`docs/product/4-fe/thiet_ke/styke/vong-doi-ban/`. Mỗi điểm sửa ADR cũ có hiệu lực **từ khi bước ghi trong ngoặc xong**.

**Context:** Thẻ bàn đang chạy chỉ có một chữ trạng thái, cộng lẫn bánh với canh, và hai số tiền luôn bằng nhau. *Việc tiếp theo* và *Từng bàn* nói gần như cùng một chuyện. Màn quán xếp theo
lượt đầu của bàn, điện thoại khách đếm theo giờ từng lượt, nên hai bên nói khác nhau về ai trước. `GET /service-board` cộng cả phiên, không tách lượt. Đơn web đã nhận thì không màn nào thu
tiền, giao xong hay huỷ được. Bàn 03 mở từ 15/12 vẫn cộng 42 cái vào số bếp phải làm.

**Decision:**
1. **Năm bước của một bàn:** gọi món, duyệt đơn, ra món, thu tiền, dọn bàn. Bàn đứng ở bước **sớm nhất còn việc chưa xong**, nên khách gọi thêm thì bàn quay về *Duyệt đơn*. Bước là phép suy từ
   trạng thái đang có, không cất vào database *(chọn của Claude)*. Mục *Từng bàn* chia năm nhóm ấy; *Sơ đồ* chia bốn nhóm theo lời chủ repo. (`VDB-02`, `VDB-03`)
2. **Mỗi việc một chỗ bấm, là thẻ bàn.** *Việc tiếp theo* chỉ còn đơn web và khách cần gọi lại. Đầu trang có một dòng *Làm trước*, chạm là tới thẻ, không có nút làm ngay tại dòng. Sửa **ADR-176**
   điểm 1. (`VDB-08`) *Cộng thử* có thêm ở thẻ bàn, cùng một phép tính với *Thử thêm bàn*; sửa **ADR-176** điểm 2. (`VDB-02`)
3. **Một hàng chờ, xếp theo giờ khách tới.** Giờ khách tới của một phiên là giờ tạo sớm nhất của mọi đơn chưa huỷ, kể cả lượt chưa duyệt; của đơn lẻ là giờ đặt. Để xếp hàng thì chỉ kể đơn
   cùng ngày bán, nên khách mới ngồi vào bàn bỏ quên không đứng trước cả quán *(suy ra của Claude, `VDB-07`, 2026-12-29)*. Trong một bàn thì lượt gửi trước ra trước. Đơn gấp đứng đầu. Backend xếp một lần cho cả hai màn; `orders_ahead` đếm theo đúng hàng ấy. Sửa **ADR-148** điểm 3. (`VDB-07`) Máy chỉ bày thứ tự, bưng cho ai vẫn do người đứng quầy (§6.24).
4. **Báo vàng khi quá 7 phút, đỏ khi quá 15 phút.** Tính từ việc chờ lâu nhất của bàn: lượt chưa duyệt hoặc chưa ra đủ, khách mới đợi bàn, chờ trả tiền, chờ dọn. Khách đang ăn thì không báo
   *(mốc bắt đầu là chọn của Claude)*.
5. **Bàn bỏ quên** là phiên mở từ trước ngày bán hiện tại do backend trả. Báo đỏ ở Vận hành và Quản lý hôm nay; món chưa ra của nó không cộng vào số bếp phải làm mà ghi riêng một dòng. Máy không
   tự đóng. (`VDB-04`)
6. **Đóng bàn bỏ quên** đi qua chính cửa `POST /table-sessions/{id}/closing`, không có đường tiền thứ hai. Khách đã trả: tiền vào ngày đóng, hoá đơn mang ghi chú *khách trả từ ngày dd/mm*, và bảng
   đối soát nêu tên khoản ấy, vì két hôm nay không có số tiền này. Khách không ai nhớ: phần tiền thứ tư của hoá đơn, *quán mất*, buộc có lý do, không có tên người nợ, không vào danh sách thu
   nợ. Cách tính vào doanh thu và ai được ghi chờ **U-170**. (`VDB-10`)
   *Làm rõ ở `VDB-10` (2026-12-29, chọn của Claude):* ghi chú là một ngày do backend suy từ lượt đã duyệt sớm nhất, không phải chữ người bấm gõ. Phiên có lượt của hôm nay thì không ghi chú được,
   vì tiền của lượt ấy có trong két; quán chọn *Khách vẫn đang ngồi* rồi thu như thường. Phép trừ két giữ nguyên, bảng đối soát chỉ nêu tên khoản. *Khách vẫn đang ngồi* không cất vào database, chỉ nhớ trong lần mở trang.
7. **Đổi bàn không phải một phép chuyển.** Quán đóng phiên cũ bằng cửa thu tiền đang có: thu phần đã ra, bỏ phần chưa ra; bàn cũ sang chờ dọn, khách quét mã bàn mới thành phiên mới. Điện thoại
   khách chép phần chưa ra vào giỏ để gửi lại *(chọn của Claude)*. (`VDB-18`)
8. **Khách mới ở bàn chưa trống** là việc L3 riêng: `VDB-14` thiết kế và viết ADR trước mọi dòng code, vì chạm I-001, I-002, I-023 và ADR-148 điểm 5.
9. **Bước sau đọc dữ liệu của bước trước, FE không tự ghép.** Số phút, bước và thứ tự lấy từ `read_at` và hàng do backend trả; tiền nguyên số backend; FE chỉ cộng đếm (ADR-102, ADR-176 điểm 5).

**Why:** người đứng quầy cần thấy món và tiền của bàn ngay cạnh nút, nhất là lúc duyệt và thu. Hàng chờ xếp ở một nơi thì hai màn không thể cãi nhau trước mặt khách. Dùng lại một cửa đóng phiên thì
hoá đơn, két và đối soát vẫn chỉ có một nguồn.

**Rejected alternatives:**
- *Nút việc kế tiếp ngay trong Sơ đồ.* Không thấy đủ món trước khi bấm, dễ duyệt hay thu nhầm bàn.
- *Nút ở cả thẻ lẫn đầu trang.* Một đơn hiện hai chỗ, hai người dễ bấm trùng.
- *Xếp theo giờ gửi từng lượt.* Trái lời *khách gọi thêm trước khách mới*.
- *Ghi tiền bàn bỏ quên vào ngày cũ.* Ngày đã đối soát thì khoá (§6.4), phải mở lại sổ.
- *Ghi nợ với tên "không rõ".* Khoản nợ không ai đòi được nằm mãi trong danh sách thu nợ.
- *Chuyển hoá đơn theo khách sang bàn mới.* Chủ repo chọn huỷ bàn cũ.

**Consequences:** hợp đồng tăng ở `VDB-07`, `VDB-10`, `VDB-12`, `VDB-13`, `VDB-15`, `VDB-17`. Hoá đơn có thêm một phần tiền và ghi chú, nên I-015, bảng đối soát và tổng kết đổi theo ở `VDB-10`. Khách mới có
thể đợi lâu khi bàn cũ gọi thêm liên tục; báo vàng, đỏ cho thấy bàn nào đang như thế.

**Applies to:** `T-581` · `T-584` · `VDB-01`…`VDB-20` (`work/backlog-vong-doi-ban.md`) · ADR-125 · ADR-148 · ADR-158 · ADR-174 · ADR-176 · I-001 · I-002 · I-015 · U-170.

## ADR-189 — Quán có kho bài học theo vị trí với video YouTube; ghi nhận gắn từng bài; người làm đọc được lời ghi của bài mình học

**Status:** **Đã chốt** 2026-12-29 (Claude Code viết ở `T-587`, mức **L3**, chỉ thiết kế; thi công ở `DTN-01`…`DTN-10`). Chủ repo xem hai bản bấm thử rồi nói *"nhận 3 đề xuất"*, đóng U-171, U-172, U-173.
Lời về luật quán ở `master_plan/shop-facts.md` §8.7 lượt 2026-12-29; chỗ ghi *(chọn của Claude)* là thiết kế hay suy ra. Bản mẫu: `docs/product/4-fe/thiet_ke/styke/nhan-vien/`. **Chưa có người duyệt
độc lập:** phiên nhận `DTN-01` soát mục này trước mọi dòng code.

**Context:** hướng dẫn hôm nay gắn từng việc đã giao, nên dạy người mới phải giao một việc giả rồi viết lại. Ghi nhận đào tạo là lời rời về một người, không biết thuộc bài nào, nên không trả lời được còn
thiếu gì. Vai nằm ở tài khoản, người chưa có tài khoản thì không biết phải dạy gì. **ADR-107** đã bác link video bên ngoài, trước khi chủ repo nói sẽ quay và để video trên YouTube.

**Decision:**
1. **Bài học là một thứ riêng**, thuộc đúng một phần: *ai cũng học*, một trong năm trạm, hoặc *đi giao* *(bảy phần là chọn của Claude)*. Bài có tên, các bước, thế nào là làm được, lỗi hay gặp, và nhiều nhất
   một video. Hướng dẫn gắn việc giao vẫn còn. (`DTN-01`)
2. **Video là mã YouTube, không phải tệp và không phải URL.** Backend rút mã 11 ký tự từ link rồi chỉ cất mã. Thay vế bác *dán liên kết video bên ngoài* của **ADR-107**, chỉ cho bài học: chủ repo muốn đăng
   YouTube, và mất video thì vẫn còn các bước bằng chữ. Máy không gọi API của YouTube, nên không tự biết video đã xoá *(chọn của Claude)*. (`DTN-01`, `DTN-03`)
3. **Chỉ chủ quán thêm, sửa, ẩn bài.** Người đứng quầy đọc bài và ghi nhận như hôm nay (U-173). Người làm chỉ đọc bài trong lộ trình của mình, vì bài có thể chứa tỉ lệ bột và nước chấm *(vế lộ trình là chọn
   của Claude)*. (`DTN-01`, `DTN-02`)
4. **Ghi nhận trỏ được tới một bài.** Có bài thì buộc có đánh giá *làm được* hay *chưa*, và *chưa* buộc nói chỗ nào. Ghi nhận cũ không gắn bài giữ nguyên nghĩa, đứng riêng *(chọn của Claude)*. (`DTN-02`)
5. **Bốn trạng thái của một bài là phép suy ở backend**, không cất: lần ghi sống cuối cùng thắng; chưa ghi mà người học đã bấm xem thì *chờ kèm*; còn lại *chưa học*. **Xem xong không bao giờ tự thành làm
   được.** Làm được hết bài của một trạm thì máy chỉ nhắc, chủ quán tick (**ADR-187** điểm 8). (`DTN-02`)
6. **Lộ trình của một người** gồm *ai cũng học*, trạm của vai trong tài khoản, *đi giao* trừ người đứng quầy, và những trạm chủ quán chọn thêm cho người ấy. Người chưa có tài khoản dùng riêng phần chọn thêm;
   không cất vai thứ hai cạnh vai của tài khoản *(chọn của Claude)*. (`DTN-02`)
7. **Sửa bài không xoá kết quả cũ.** Bài ẩn thì rời lộ trình, ghi nhận vẫn còn. Sửa có vết, ẩn có lý do (I-018) *(chọn của Claude)*. (`DTN-01`)
8. **Việc giao trỏ tới bài có sẵn** (U-171), để trống được. Người nhận đọc được đúng bài ấy kể cả khi ngoài lộ trình *(chọn của Claude)*. (`DTN-08`)
9. **Người học đọc lời ghi của chính bài mình học** (U-172), kèm ngày. Đánh giá theo kỳ, ghi chú riêng và ghi nhận cũ không gắn bài không ra khỏi cửa của người làm: lời cũ viết khi chưa ai nói người làm sẽ đọc
   *(vế ghi nhận cũ là chọn của Claude)*. (`DTN-02`, `DTN-05`)

**Why:** một bài viết một lần, dùng cho mọi người vào sau. Trạng thái suy từ lần ghi nên trang Đào tạo, hồ sơ và điện thoại người học không thể nói khác nhau. Giữ các bước bằng chữ thì YouTube hỏng cũng không
mất nội dung.

**Rejected alternatives:**
- *Bài học thay hẳn hướng dẫn gắn việc.* Trái lời 2026-10-14; có việc chỉ làm một lần, không đáng thành bài.
- *Tải video lên máy của quán.* Vẫn còn cho việc giao; với bài học thì chủ repo chọn YouTube, và kho tệp giới hạn 100 MiB một video.
- *Tính bài là làm được khi xem hết video.* Xem không chứng minh biết làm.
- *Cất phần trăm hay điểm của từng người.* Máy không chấm điểm (§8.6).
- *Thêm cột vai vào hồ sơ người.* Thành nguồn thứ hai cạnh vai của tài khoản, hai nơi sẽ lệch.

**Consequences:** YouTube thành một phụ thuộc ngoài, có dòng ở `docs/product/1-system-design/01-ranh-gioi-he-thong.md` khi `DTN-01` xong. Video *Không công khai* thì ai có link vẫn xem được, nên công thức của quán
chỉ viết trong bài. Hợp đồng tăng ở `DTN-01`, `DTN-02`, `DTN-08`. Lúc mới mở, mọi người đều là *chưa học*: chủ quán dùng *Đánh dấu nhanh* cho người đã làm lâu.

**Applies to:** `T-585` · `T-586` · `T-587` · `DTN-01`…`DTN-10` (`work/backlog-dao-tao.md`) · ADR-105 · ADR-107 · ADR-114 · ADR-172 · ADR-187 · I-018 · I-031 · U-171 · U-172 · U-173.

## ADR-190 — Bốn trang soạn menu: món và combo mới đủ trạm, đủ phụ thu ngay lúc tạo; *chưa bán* là ngừng bán từ đầu; máy nhắc xem lại giá combo chứ không tự đổi

**Status:** **Đã chốt** 2026-12-29 (Claude Code viết ở `T-593`, mức **L3**, chỉ thiết kế; thi công ở `SMN-01`…`SMN-19`). Chủ repo xem bản bấm thử rồi nói *"ok hãy làm backlog"*. Lời về luật quán ở
`master_plan/shop-facts.md` §8.9 lượt mười; mọi điểm dưới đây là thiết kế hay suy ra của Claude, trừ chỗ ghi lời. Bản mẫu: `docs/product/4-fe/thiet_ke/styke/ban-hang/`. Mỗi điểm sửa ADR cũ có hiệu lực **từ khi bước
ghi trong ngoặc xong**. Duyệt độc lập 2026-12-30 (subagent `duyet`): không trái luật quán; các chỗ sửa theo lời duyệt ghi *sau duyệt*.

**Context:** *Thêm món* tạo thành phần không trạm, nên bếp không nhận việc mà tiền vẫn thu được (hở từ **ADR-130**). Một ô tích ở Topping khoá được phần chọn nhân của mọi món (**ADR-122** không chặn). Combo mới bán ngay với phụ
thu 0đ mà mức chỉ sửa được ngoài giờ bán. Đổi giá gốc không động tới giá combo, và không gì nhắc. Năm việc bấm được ở hai trang. Không chỗ nào giữ thứ tự, combo và danh mục đã ẩn không có đường về.

**Decision:**
1. **Bốn trang, mỗi việc một chỗ sửa** (U-175). Bảng *Mỗi việc một trang* ở `san-pham.md` §2 là bố cục; trang khác chỉ hiện số và trỏ sang. `/chu-quan/danh-muc` chuyển hướng về Sản phẩm. (`SMN-06`, `SMN-07`, `SMN-08`, `SMN-11`)
2. **Món mới khai đủ trong một giao dịch:** thành phần mới có ít nhất một trạm, nhiều trạm được; dùng lại được thành phần có sẵn; các nhóm lựa chọn gắn cùng lúc. Có phần nhận nhân thì phải có nhóm lựa chọn; nhóm chỉ hiện sau
   một lựa chọn khác thì nhóm chứa lựa chọn ấy phải đi cùng. Gắn thêm trạm hay nhóm cho thứ đã có thì để vết trên thành phần hay món, cùng khuôn `record_revision_capture_added_line`. Sửa **ADR-130**: vế *một trạm*, vế
   gác lại nhóm lựa chọn, và câu *`POST /menu-items` vẫn tạo thành phần không trạm*. (`SMN-01`)
   **Thêm khi thi công (Claude suy ra, 2026-12-29, `SMN-01`):** gắn trạm **đầu tiên** cho một thành phần bị từ chối (`menu_component_in_open_order`) khi còn đơn chưa xong mang nó mà chưa có việc bếp, vì đơn ấy sẽ không bao giờ được
   tính là đã ra. Thành phần chưa có trạm thì không dùng lại được cho món khác. Hai cửa gắn thêm đi chung cửa ghi `menu/them_mon`, như ADR-130.
   **Sau duyệt (Claude, 2026-12-30):** thêm phần nhận nhân vào món đã có cũng phải có nhóm lựa chọn trước. Máy chỉ biết món có nhóm hay không, **không** biết nhóm nào là nhóm nhân, vì không cột nào ghi điều ấy; form tích sẵn đúng nhóm, còn
   gọi thẳng cửa với riêng nhóm *Rau* thì vẫn lọt. Muốn chặn nốt thì đánh dấu trên `option_group`, xét khi làm `SMN-17`, bước vốn cần biết nhóm *Nhân* để chặn gỡ.
3. **Lựa chọn mới chỉ mở được nhóm vốn đã có điều kiện.** Nhóm đang luôn hiện thì backend từ chối. Thêm vào **ADR-122** điểm 1. (`SMN-02`)
4. **Một hàm so hai số, và chỉ một.** Form đổi giá được nói *tăng 1.000đ*, và hỏi lại khi giá mới từ gấp đôi trở lên hoặc từ một nửa trở xuống. Hàm nằm một file riêng, miễn luật `cong-tien` theo khuôn **ADR-187** điểm 2; kết
   quả của nó không bao giờ là số khách phải trả. (`SMN-03`)
5. **Lập combo mang luôn mức phụ thu** trong cùng giao dịch. Không gửi thì vẫn là 0đ như §8.9 lượt tám. Số gợi ý theo món lẻ do backend tính, vì nó nhân mức với số phần nhận nhân của món. (`SMN-04`)
   **Thêm khi thi công (Claude, 2026-12-30, `SMN-04`):** mức ghi trong cửa `combo/them`, không mở cửa ghi mới; số gợi ý ở cửa đọc riêng `GET /menu-combos/surcharge-suggestions`, trả theo **một suất** như khuôn mức của combo.
6. **Thứ tự là một cột vị trí** ở `menu_category` và ở `menu_item_category`; chưa xếp thì đứng cuối, theo lúc tạo. Một cửa lưu cả menu một lần. Không hỏi lý do: cửa tự khai lý do cho vết. Backend xếp, mọi màn theo; luật *canh
   cuối cùng* viết cứng ở màn khách chuyển thành vị trí ban đầu. Combo ở dưới, theo tên (§4.9). (`SMN-12`)
7. **Hiện lại là xoá mốc ẩn trên chính dòng cũ**, có lý do, như bán lại món (**ADR-126**). Làm được cả trong giờ bán, vì lập combo mới cũng vậy. Combo đang hiện không được trùng tên nhau. (`SMN-13`)
8. ***Chưa bán* không phải trạng thái thứ ba.** Món mới sinh ra đã ngừng bán, combo mới sinh ra đã ẩn, cộng một cột ghi lúc bán lần đầu, còn trống nghĩa là chưa bán bao giờ. Mọi chỗ đang chặn món ngừng, combo ẩn chạy đúng mà không
   phải sửa. *Bắt đầu bán* đi qua cửa bán lại, hiện lại; không hỏi lý do: cửa tự khai lý do cho vết khi mốc bán lần đầu còn trống, các lần sau
   vẫn bắt buộc `reason`. Sửa **ADR-126** điểm 1 *(sau duyệt, 2026-12-30)*. (`SMN-14`)
   **Thêm khi thi công (Claude suy ra, 2026-12-30, `SMN-14`):** combo chưa bán lần nào sửa được dù đang ẩn và đang giờ bán, vì chưa khách nào thấy; món chưa bán cũng thêm được thành phần. Tên combo trùng cái đang hiện bị từ chối
   ngay lúc lập, không đợi tới lúc bấm bán. Giá để soát đi từ chính hàm giá, ở cửa đọc riêng `GET /menu-drafts` chỉ chủ quán vào được; trang Menu & giá bày món chưa bán ở bảng riêng. Chưa có cách bỏ hẳn một món soạn dở.
9. **Combo cần xem lại giá là phép suy**, không cất cờ: so giá gốc và phụ thu món lẻ hôm nay với lúc chủ quán quyết giá combo ấy lần cuối, đọc qua vết. Về lại như cũ thì hết nhắc. Combo vừa hiện lại cũng vào danh sách. *Giữ giá cũ* và
   *Hoàn tác* là hai dòng của một sổ chỉ thêm, dòng sau cùng thắng. Lần đổi giá trước khi cửa này chạy thì không nhắc. Đổi số
   lượng, thêm hay gỡ thành phần của món lẻ cũng làm giá món đổi mà phép so này không thấy; `SMN-15` phải so cả suất *(sau duyệt, 2026-12-30)*. (`SMN-15`)
   **Thêm khi thi công (Claude suy ra, 2026-12-30, `SMN-15`):** *Hoàn tác* trỏ vào đúng lần giữ giá, chỉ lần sau cùng còn hiệu lực, và so lại với lần quyết trước đó. *Giữ giá cũ* gửi kèm dấu của danh sách lý do đang thấy; danh sách
   đã khác thì từ chối, nên hai người cùng bấm không ra hai kết quả trái nhau. Bấm *Bắt đầu bán* cũng là một lần quyết giá. Tám giây là của màn hình; máy chủ không đếm giờ.
10. **Lịch sử giá đọc thẳng `record_revision`**, một cửa đọc cho giá gốc, phụ thu và giá combo, chỉ chủ quán. (`SMN-16`)
    **Thêm khi thi công (Claude, 2026-12-30, `SMN-16`):** không thêm chỉ mục. Với 1 triệu vết (1,2 GB), các chỉ mục theo bảng đang có của `record_revision` đủ đọc trong 1–4 ms; chỉ trả lần sửa có đổi giá.
11. **Gỡ thành phần hay nhóm lựa chọn là đặt mốc rút**, như món rút khỏi combo (**ADR-142**), không xoá (QD-50). Mọi chỗ đọc suất đọc theo mốc. Trạm gắn nhầm vào thành phần
    cũng rút bằng mốc: trạm thừa sinh việc không ai làm, và món đã bưng không được tính tiền tới khi có người bấm xong việc ấy *(sau duyệt, 2026-12-30)*. (`SMN-17`)
    **Thêm khi thi công (Claude suy ra, 2026-12-30, `SMN-17`):** ba cửa `PUT` nhận trạng thái cần tới, gửi lại thì không đổi gì; đổi số lượng, thêm và gỡ thành phần đi chung một lần lưu. `option_group.chooses_filling` đánh dấu nhóm chọn
    nhân, đóng nốt chỗ hở ghi ở điểm 2: món nhận nhân mà chỉ mang nhóm khác thì bị từ chối. Nhóm mở ra nhóm khác thì phải gỡ cùng nhau. Gắn lại nhóm thì mức phụ thu combo từng đặt cho nó có hiệu lực lại, và trang Combo nói rõ
    lúc nó đang không tính. Dòng cuối cùng do database giữ lúc COMMIT.
12. **Đổi tên lựa chọn** như đổi tên món. **Đổi lựa chọn mặc định** chờ **U-178**. (`SMN-18`)
    **Thêm khi thi công (Claude suy ra, 2026-12-30, `SMN-18`):** màn bếp xếp ô bánh theo tên nhân đã chụp trên đơn, nên đổi tên *Thịt*, *Mộc nhĩ*, *Chay* là
    bánh ấy rời ô riêng sang phần *Khác*, dưới tên mới. Máy không chặn mà nói trước khi lưu; mọi con số tổng đếm bằng `demBanh` nên không hụt. Muốn ô đi theo
    nhân sau khi đổi tên thì dòng của bảng phục vụ phải mang mã lựa chọn, là việc khác.

**Why:** bắt khai đủ ngay lúc tạo thì không có khoảng thời gian nào món bán được mà bếp hay két chưa biết. Dùng lại mốc ngừng và mốc ẩn cho *chưa bán* thì không chỗ đọc nào có thể quên trạng thái mới. Suy lời nhắc từ vết thì hai
trang không thể nói khác nhau về một combo.

**Rejected alternatives:**
- *Tự đổi giá combo theo giá gốc.* Trái lời §8.9: giá combo do chủ quán đặt.
- *Cho thêm món trước, gắn trạm sau, kèm cảnh báo.* Vẫn còn lúc bán được mà bếp không thấy, tức là lỗi đang có.
- *Cột trạng thái ba giá trị cho món và combo.* Mọi câu đọc `discontinued_at`, `hidden_at` phải học lại, sót một chỗ là khách đặt được món chưa bán.
- *Cờ "cần xem lại" cất trên combo.* Đổi giá rồi đổi về thì cờ sai, và mỗi cửa đổi giá phải nhớ bật nó.
- *Bảng lịch sử giá riêng.* Hai nguồn cho một chuyện, vết đã giữ đủ.
- *Đọc thứ tự từ một danh sách cất nguyên khối.* Thêm món là danh sách cũ ngay, và câu SQL không nối được.
- *Giữ năm trang, hoặc một trang bốn thẻ.* Hai cách B và C ở `san-pham.md` §2; chủ repo nhận A.

**Consequences:** hợp đồng tăng ở `SMN-01`, `SMN-04`, `SMN-12`…`SMN-18`. `POST /menu-items` thôi nhận thành phần không trạm, là thay đổi vỡ với bên gọi cũ, mà bên gọi duy nhất là form của chính app. `quality/invariants.md` I-032 đổi ở
`SMN-12`, `SMN-13`, `SMN-14`. Món mới thêm một lần bấm mới lên menu.

**Applies to:** `T-589`…`T-593` · `SMN-01`…`SMN-19` (`work/backlog-soan-menu.md`) · ADR-117 · ADR-122 · ADR-126 · ADR-130 · ADR-142 · ADR-152 · ADR-187 · I-004 · I-009 · I-010 · I-018 · I-032 · I-034 · U-175 · U-176 · U-177 · U-178.

## ADR-191 — Bớt món sau khi gọi là một sổ chỉ thêm, dòng đơn không đổi; *gói mang về* sửa ngay trên dòng

**Status:** **Đã chốt** 2026-12-30 (Claude Code, `VDB-12`, mức L2, viết trước code). Chủ repo giao *"Lựa chọn kỹ thuật khác thì tự quyết và ghi vào ADR"*. Lời quán: `master_plan/shop-facts.md` §6.19, §6.20, §6.22, §6.1, §5.4. Mọi điểm
dưới đây là thiết kế của Claude, trừ hai giới hạn chủ repo nêu khi giao: giá đã chụp của dòng còn lại giữ nguyên, và bớt một phần của combo chưa có luật (**U-179**).
Cùng ngày, chủ repo nhận hai điểm ấy trong hội thoại (*"làm theo đề xuất của bạn"*): combo chỉ bớt nguyên suất, phần còn lại giữ giá lúc gọi. U-179 đóng.

**Context:** Quầy chỉ huỷ được cả đơn. `order_line.quantity` không hạ được: việc trạm trỏ vào đúng con số ấy bằng khoá ngoại, và vai ứng dụng đã bị thu quyền sửa dòng (`T-341`, I-034). Mười mấy câu đọc lấy số suất và tiền thẳng từ dòng đơn.

**Decision:**
1. **Bảng `order_line_cut`, chỉ thêm.** Một dòng là một lần bớt của một dòng gốc: số suất bớt, trong đó mấy suất đã đem ra, lý do, người bấm, lúc bấm, dấu gửi. `order_line` cùng giá đã chụp đứng nguyên, nên *khách gọi gì lúc đầu* và *ai bớt, lúc nào,
   vì sao* đều đọc lại được. Database chặn tổng số bớt vượt số đã gọi, và chặn bớt thẳng vào dòng con của combo.
2. **View `order_line_remaining` là chỗ duy nhất tính *còn lại*:** số suất và tiền của dòng gốc trừ phần đã bớt, dòng con giảm theo cùng tỉ lệ, dòng hết suất thì không còn trong view. Mọi câu đọc tiền, số món và tổng kết đọc view; chỉ phép nổ
   việc, so lần gửi lại và đường đọc lại đơn gốc đọc bảng.
3. **Việc trạm.** Mỗi thành phần nhả đúng số đơn vị của phần bớt, lấy cái ít tiến độ nhất trước: chưa làm, rồi đã làm, rồi mới tới đã đem ra. `pending → cancelled` · `made → discarded` · `served → returned`. `returned` là trạng thái mới: món đã ra bàn
   mà khách không trả tiền; nó vẫn giữ mục mẻ, và mẻ có nó thì không lùi được. Hai cặp đầu đã có từ **ADR-125**.
4. **Phần bếp làm xong mà bị bớt** chuyển được cho bàn đang chờ đúng thứ ấy chừng nào phiên chưa đóng, như phần của đơn huỷ (§5.4, **ADR-090** điểm 3); chuyển xong thì việc nguồn về `cancelled`. Không ai nhận thì nó đã nằm ở phần bỏ, lý do bớt là lời
   giải thích, không đòi thêm ghi chú *bánh làm sai*.
5. **Một cửa, `don/bot_mon`,** `POST /table-sessions/{table_session_id}/order-line-cuts`, nhiều dòng một lần, được cả hoặc không. Người bấm gửi kèm số còn lại đang thấy; máy khác đã đổi số ấy thì từ chối 409. Phần bớt chạm suất đã đem ra mà thân không nói
   *đã biết* thì cũng từ chối 409. Cùng dấu gửi, cùng nội dung thì trả lại đúng lần cũ. Lớp quyền `quay`, như `don/huy`.
6. **Đơn nào bớt được:** lượt gọi tại bàn đã duyệt, chưa huỷ, của phiên chưa đóng. *Đơn đã kết thúc* đọc là đơn huỷ hay phiên đã đóng: lượt tại bàn tự sang `completed` khi suất cuối ra bàn trong khi khách còn ngồi, mà A3 đòi bớt được suất đã đem ra. Lượt chưa duyệt
   thì duyệt hay từ chối; đơn ngoài bàn đứng ngoài việc này.
7. **Sau khi bớt:** đơn không còn suất nào thì sang `cancelled`, nước chấm của nó nhả theo cùng luật; đơn mà mọi việc còn lại đã ra thì sang `completed`.
8. **Combo bớt theo cả combo.** Dòng nhiều combo mà một món có hơn một kiểu chọn thì chỉ bớt được cả dòng (**U-179**): đơn chỉ giữ tổng theo kiểu chọn, nên *2 thịt + 2 chay* có thể là hai combo lẫn đều hay một combo thịt, một combo chay, và giá
   phần còn lại khác nhau.
9. ***Gói mang về* là cột `is_takeaway` của dòng gốc và mọi dòng con,** sửa bằng cửa `don/mang_ve`, `PUT /order-lines/{order_line_id}/takeaway`, chỉ khi dòng còn suất chưa đem ra. Vai ứng dụng được sửa **đúng cột ấy**, không cột nào khác. Người và lúc đổi nằm ở `record_revision`;
   phép so lần gửi lại đọc dấu lúc gọi từ vết đầu tiên ở đó.
10. **Đọc lại:** bảng vận hành mang các lần bớt của phiên đang mở; sau khi đóng thì `GET /order-line-cuts?sale_date=` và mục *Món đã bớt* ở Sổ một ngày. Điện thoại khách chỉ thấy phần còn lại, không thấy lý do hay tên người.
11. **Backend tắt JIT của PostgreSQL trên mọi kết nối nó mở.** Database vừa dựng chưa có thống kê thì PostgreSQL đoán câu đọc bảng vận hành rất nặng rồi biên dịch nó. Đo 2026-12-30 trên database trống: câu trước `VDB-12` mất 1,5 giây, câu sau
    `VDB-12` 1,8 giây, gần hết là biên dịch; tắt JIT thì dưới 1 mili giây. Máy bận thì vượt hạn 5 giây và quầy nhận lỗi. `TKY-02` đã gặp cùng chuyện ở một câu khác, nên sửa ở chỗ mở kết nối thay vì sửa từng câu.

**Why:** dòng đơn là ảnh chụp lúc gọi (I-009); một sổ riêng để nguyên ảnh ấy mà vẫn có vết đúng hình §6.22. Đặt phép *còn lại* vào một view thì tiền, số còn thiếu và tổng kết không thể trừ theo hai cách.

**Rejected alternatives:**
- *Hạ `order_line.quantity`, đọc lại qua `record_revision`.* Phải bỏ khoá ngoại giữ số việc trạm (I-004, I-020) và trả lại quyền sửa dòng mà `T-341` vừa thu.
- *Huỷ đơn rồi tạo đơn mới không có món ấy.* Mất chỗ trong hàng, việc đã làm phải chuyển sang đơn mới, giá bị chụp lại.
- *Dòng đơn số âm.* Trái ràng buộc số suất dương, và mọi câu đếm việc phải học số âm.
- *Cột `cut_quantity` trên dòng.* Hai lần bớt gộp thành một con số, lý do đầu mất chỗ đứng.
- *Dùng `discarded` cho cả suất đã đem ra.* Máy sẽ mời chuyển món khách đã nhận sang bàn khác.
- *Tính lại giá phần còn lại theo lúc sửa (§6.19, U-026).* Chủ repo giao việc này với giới hạn giữ giá đã chụp: phần còn lại không phải thứ khách vừa đổi.

**Consequences:** hợp đồng thêm hai đường ghi, một đường đọc, một trạng thái việc trạm và mấy lời từ chối; I-002, I-004, I-020 đọc *số đã gọi* là số còn lại sau khi bớt. Câu đọc mới nào lấy số suất từ `order_line` thay vì view là sai. Bớt nhầm thì gọi lại món ấy, giá theo lúc
gọi lại.

**Applies to:** `VDB-12` · ADR-090 · ADR-117 · ADR-125 · ADR-188 · I-002 · I-004 · I-009 · I-018 · I-020 · I-034 · U-026 · U-179.

## ADR-192 — Đơn ngoài bàn chuyển thành lượt ở bàn: một giao dịch huỷ đơn cũ và chép sang đơn quầy mới, giữ giá và giờ lúc đặt, phần bếp đã làm đi theo

**Status:** **Đã chốt** 2026-12-30 (Claude Code, `VDB-13`, mức L2, viết trước code). Lời chủ repo cùng ngày, chọn trong câu hỏi có sẵn phương án: *"Giá lúc đặt"* (`master_plan/shop-facts.md` §2). Việc có nút này, món giữ chỗ theo giờ đặt,
trả lại tiền trả trước rồi mới chuyển và chỉ người đang đứng quầy bấm là lời nhận đề xuất ở **ADR-188**. Mọi điểm còn lại là thiết kế của Claude.

**Context:** Luật không cho nối đơn ngoài bàn vào phiên (§2, §6.15, I-007), nên khách đặt trước rồi muốn ngồi thì quầy huỷ đơn, gõ lại từng món, bếp làm lại từ đầu, và đơn huỷ rơi vào *Cần gọi lại*. Bản chụp giá nằm ở dòng đơn (I-009); hàm giá
chỉ biết giá đang hiệu lực.

**Decision:**
1. **Một cửa, `don/vao_ban`,** `POST /orders/{sales_order_id}/seating`, thân là dấu gửi và bàn. Lớp quyền `quay`, như `don/huy`. Trong một giao dịch: huỷ đơn cũ, tạo một đơn `staff_pos` đã duyệt ở phiên của bàn (chưa có phiên thì mở). Lỗi ở bước nào thì đơn cũ
   còn nguyên.
2. **Đơn cũ không vào phiên nào.** Nó sang `cancelled` với `table_session_id` rỗng, nên I-007 giữ nguyên chữ. Bảng `sales_order_seating`, chỉ thêm, nối đơn cũ với đơn mới: mỗi đơn đứng ở mỗi vế nhiều nhất một lần, có người và giờ bấm. Database buộc vế cũ là đơn
   ngoài bàn đã huỷ và vế mới là đơn của một phiên, bằng ba khoá ngoại; vế *đã huỷ* xét lúc COMMIT và còn giữ về sau, nên đơn đã chuyển không sống lại được.
3. **Đơn nào chuyển được:** ba kênh ngoài bàn, đang `confirmed` hoặc `in_progress`. Đơn chờ duyệt thì duyệt hay từ chối trước; đơn đang giao, đã trao, đã huỷ thì bị từ chối. Đơn hẹn giờ chưa xuống bếp thì xuống bếp ngay, vì khách đã ở quán.
4. **Giá, tên món, thành phần, lựa chọn chép nguyên từ ảnh chụp của đơn cũ, kể cả mốc khoá giá.** Không gọi hàm giá: tính lại sẽ ra giá hôm nay. Món vừa ngừng bán vẫn chuyển được. Dấu *gói mang về* của mọi dòng mới là không, vì khách ngồi ăn; muốn gói thì dùng nút của
   `VDB-12`.
5. **Phần bếp đã làm đi theo.** Lượt mới nhận đúng tập việc đơn cũ đã nổ, không nổ lại theo trạm hôm nay: trạm có thể đổi giữa lúc đặt và lúc chuyển (ADR-190 điểm 11), nổ lại thì thứ đã làm không có việc nào để về
   *(chi tiết kỹ thuật sửa lúc thi công 2026-12-31)*. Đơn hẹn giờ chưa nổ thì lượt mới nổ như mọi đơn. Rồi từng việc `made` hay `served` của đơn cũ giao thứ đã làm cho đúng việc tương ứng (cùng dòng, thành phần, trạm, vị trí; nước chấm sang nước chấm) bằng vết `station_job_transfer` đang có, và việc mới mang đúng
   trạng thái ấy. Mọi việc của đơn cũ về `cancelled`: không ai còn chờ chúng, và chúng không hiện như bánh thừa mời chuyển cho bàn khác.
6. **Giờ khách tới của lượt mới là giờ đặt của đơn cũ,** đọc qua bảng nối trong chính hai hàm `table_session_arrived_at` và `sales_order_arrived_at`; `created_at` của đơn mới vẫn là lúc chuyển. Đơn đặt từ ngày bán khác thì tính từ lúc chuyển, cùng luật *chỉ kể đơn cùng ngày bán*
   của ADR-188 điểm 3. Dấu *Gấp* đang sống đi theo.
7. **Trả trước:** còn đồng nào chưa trả lại thì từ chối 409 có tên. Quầy trả bằng cửa `hoadon/tra_lai`, rồi bấm lại. Máy không tự trả và không mang tiền sang bàn (§6.3).
8. **Không vào *Cần gọi lại*.** Trigger của ADR-159 bỏ qua đơn đã có dòng ở `sales_order_seating`; dòng ấy được ghi trước lúc huỷ. Huỷ thường và từ chối vẫn vào. Số đơn huỷ ở tổng kết và ở từng người cũng không đếm đơn này: quán không mất khách.
   *Số đơn lúc đứng quầy* đếm nó một lần, theo lúc khách đặt. Lượt mới không vào thống kê thời gian đợi: khách đặt từ xa, máy không biết họ ngồi đợi từ lúc nào *(hai câu này thêm lúc duyệt 2027-01-01)*.
9. **Bấm lại:** cùng dấu, cùng đơn và bàn thì trả đúng lượt cũ; cùng dấu khác nội dung thì 409; dấu khác mà đơn đã chuyển thì 409 *đơn đã đổi trạng thái*. Tạm dừng nhận đơn và ngoài giờ bán **không** chặn: quán đã nhận đơn này rồi.
   Chủ repo chọn *"Cho phép"* 2027-01-01 (`master_plan/shop-facts.md` §6.8), khớp I-008: *đơn đã tạo trước đó không bị chạm tới*. I-008/1, I-008/2 xét lượt mới theo giờ đặt của đơn gốc *(2027-01-01)*.
10. **Điện thoại khách** đang theo dõi đơn cũ được báo món đã chuyển vào bàn nào, thay cho câu quán huỷ đơn; lượt ở bàn mà bị huỷ thì trở lại câu huỷ. Không trả tên người bấm.
11. **Liên hệ và ghi chú của khách ở lại đơn cũ.** Phiên bàn không mang danh tính khách (YC-11), mà ghi chú là chữ tự do có thể chứa tên hay địa chỉ. Ngăn chọn bàn hiện ghi chú trước lúc bấm để quầy đọc *(2027-01-01)*.

**Why:** khách trả đúng số đã thấy lúc đặt, bếp không làm lại, và mọi đồng của bữa ăn nằm ở đúng một hoá đơn bàn. Đơn cũ vẫn là một đơn huỷ thật nên không câu đọc tiền nào phải học loại đơn mới.

**Rejected alternatives:**
- *Gắn phiên và bàn vào chính đơn cũ.* Trái I-007 và luật §2; đơn đổi nguồn doanh thu giữa đường, vết đơn web biến mất.
- *FE gọi cửa huỷ rồi cửa gọi hộ.* Đứt giữa chừng thì khách mất đơn; giá bị tính lại; bếp làm lại.
- *Gọi hàm giá với mốc là giờ đặt.* Phải dò lại mọi lịch sử giá để ra đúng con số đã chụp sẵn.
- *Tự trả tiền trả trước trong cùng nút.* Máy không biết trả tiền mặt hay chuyển khoản; đó là việc tay của quầy.

**Consequences:** hợp đồng thêm một đường ghi, một mã lỗi và một trường ở trang theo dõi đơn. Trong một hoá đơn bàn, cùng một món có thể mang hai giá. Khách đặt từ sáng sớm rồi tới ngồi thì đứng trước bàn tới sau giờ đặt ấy; người đứng quầy vẫn quyết bưng cho ai (§6.24).

**Applies to:** `VDB-13` · ADR-015 · ADR-090 · ADR-159 · ADR-188 · ADR-191 · I-001 · I-004 · I-007 · I-008 · I-009 · I-014 · I-020.
