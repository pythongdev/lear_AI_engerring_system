<a id="top"></a>
# Sổ mô tả — trang Nhân viên quản lý nhân viên (`NV-01`…`NV-16`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ; sổ này không giữ trạng thái. Mở **2026-12-03 bởi T-394**.
Lane **NV**. Mỗi entry là mô tả để giao bước, không phải lời cho phép làm ngay; **Nhận việc** để trống tới lúc nhận.

**Lời chủ repo 2026-12-03 (nguyên văn):** *"hãy làm backlog để reflect html trên vào trong code ở dưới
fe/src/app/chu-quan/nhan-vien"* — "html trên" là bản mẫu [nhan-vien.html][html] sau T-393.

## Lời đã có và cách đọc

Bốn lời chọn của chủ repo cùng ngày ở [shop-facts §8.7 *Lượt 2026-12-03*][facts]: chủ quán tick ô *có đi làm* **kèm
giờ đến, không bắt buộc** (đóng U-129); chủ quán đánh giá từng người theo kỳ ngày · tuần · tháng, **ba mức Tốt · Đạt ·
Cần cố gắng + nhận xét, chỉ chủ quán xem** (đóng U-130); **ngày bắt đầu làm do chủ quán nhập, không lưu số điện
thoại**; **sổ ghi chú riêng, chỉ chủ quán**. Còn hở: đơn giá và cách tính tiền công (C26 · C33, `work/backlog_done/admin-questions.md`
§3) — lane **không** tính tổng lương.

Cách đọc của Claude, chưa phải lời (F-004):

1. Trang thật là route `/chu-quan/nhan-vien` hiện có ([page][fe-page], `TrangNhanVien` ở
   [nhan-vien.tsx][fe-comp] + [du-lieu-nhan-vien.ts][fe-data]); phần duyệt · từ chối · khoá · mở lại tài khoản
   (P4A-06, ADR-109) **giữ nguyên hành vi và test**, chỉ dời xuống cuối trang như bản mẫu.
2. *Người làm* của danh sách là tập `person` không phải chủ quán (shop-facts §8.7: người của §3, không danh sách thứ
   hai); vai đọc từ tài khoản (`role_code`). Người chưa có tài khoản vẫn hiện, vai để trống.
3. *Cần đào tạo* = ghi nhận đào tạo mới nhất của người ấy có `rating_code = not_yet`, nhận xét của nó là "cần đào tạo
   gì"; không thêm trường kỹ năng. *Đã đào tạo* = ghi nhận `pass`.
4. *Số máy đếm* trong hồ sơ là dòng của người ấy trong `staff` của `GET /owner-period-summary` (TQ-06) — không viết
   phép đếm thứ hai; kỳ của nó là kỳ của cửa ấy (hôm nay · tuần này · tháng này), độc lập với kỳ của đánh giá.
5. Kỳ của một đánh giá do chủ quán chọn lúc viết: một ngày, một tuần (thứ Hai → Chủ nhật, như TQ) hoặc một tháng. Một
   người một kỳ có nhiều đánh giá hay một là câu NV-01 chốt.
6. Tạm ứng và thưởng: lane chỉ **đọc** theo người theo khoảng; cửa ghi hai khoản ấy (người duyệt, nối két — ADR-073,
   ADR-074) là lane khác, chưa có lời chủ repo yêu cầu.

**Chung cho mọi bước.** Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, đọc entry và owner liên quan trước khi nhận. Bước
chạm `fe/` hay bản mẫu nạp skill `fe-nhat-quan`. Đụng dữ liệu lưu, hợp đồng hay tiền là ít nhất L2: Claude viết test hồi
quy **trước**, Codex làm cho xanh trong worktree riêng, Claude đọc diff thật và tự chạy `be-check` · `db-check`
(sandbox Codex không tới Docker). Không gộp DB · BE · FE trong một bước. Hợp đồng, code và test của một cửa đi **cùng**
bước (Gate 1g). Phạm vi trong từng entry là dự kiến để Claude lập phiếu, không phải scope của T-394.

## Bảng đối chiếu

Đối chiếu ngày **2026-12-03** trên cây chính (nền `8d7cd2a` cộng thay đổi chưa commit), đọc migration, [hợp đồng][api]
0.86.0 và `fe/`; **chưa** chạy database hay trình duyệt.

| Khối của bản mẫu | DB | API | FE thật | Thiếu gì → bước |
|---|---|---|---|---|
| Số tổng: tổng người, hôm nay đi làm, chờ duyệt, cần đào tạo | `person`, `account`, `attendance_day`, `training_record` có | `GET /people`, `GET /accounts`, `GET /training-records`; **không** cửa đọc chấm công | Chỉ ba số tài khoản | Cửa đọc chấm công → NV-05; khối → NV-09 |
| Danh sách: tên, vai, ngày bắt đầu + đã làm bao lâu | Không có ngày bắt đầu (`person.created_at` là ngày tạo trên máy) | `Person` chỉ `person_id`, `display_name`, `is_owner` | Chưa có | Cột ngày bắt đầu → NV-03; đọc + sửa → NV-06; khối → NV-09 |
| Danh sách / hồ sơ: hôm nay có đi làm + giờ đến; lịch công tháng, ô huỷ kèm ghi chú | `attendance_day` (ô, huỷ, ghi chú huỷ); **không** giờ đến | **Không** cửa nào | Chưa có | Cột giờ đến → NV-03; cửa đọc · tick · huỷ → NV-05; khối → NV-10 |
| Đánh giá của chủ quán theo kỳ (ba mức + nhận xét) | Không có bảng | Không có | Chưa có | Bảng → NV-04; cửa → NV-07; khối → NV-11 |
| Số máy đếm (ngày công, đơn đứng quầy, đi giao, huỷ, hoàn) | Có | Có: `staff` của `GET /owner-period-summary` | Trang Tổng kết · Tổng quan | Không thiếu; khối trong hồ sơ → NV-11 |
| Tiền công: ngày công, tạm ứng, thưởng; đơn giá và tổng chờ C26 | `staff_advance`, `holiday_bonus`, `attendance_day` có | **Không** cửa đọc tạm ứng · thưởng | Chưa có | Cửa đọc theo người theo khoảng → NV-08; khối → NV-12 |
| Việc được giao (hạn, xong, quá hạn) | `assigned_task` có | Có: `GET /assigned-tasks?assignee_person_id=` | Trang Giao việc | Không thiếu; khối → NV-12 |
| Đào tạo (đã làm được, cần đào tạo, nhận xét) | `training_record` có | Có: `GET /training-records?trainee_person_id=` | Trang Đào tạo | Không thiếu (cách đọc 3); khối → NV-12 |
| Ghi chú của chủ quán | Không có bảng | Không có | Chưa có | Bảng → NV-04; cửa → NV-07; khối → NV-11 |
| Tài khoản: chờ duyệt · đang làm · đã khoá · đã từ chối, ngăn duyệt | Có | Có (P4A-06) | Có | Giữ nguyên; dời chỗ → NV-09 |
| Liên hệ (số điện thoại) trong bản mẫu | — | — | — | **Bỏ** theo lời 2026-12-03 → NV-02 |

## Thứ tự

`NV-01` → (`NV-02` song song) → `NV-03` ‖ `NV-04` → `NV-05` ‖ `NV-06` ‖ `NV-07` ‖ `NV-08` → `NV-09` → `NV-10` ‖
`NV-11` ‖ `NV-12` → `NV-13`. Các cửa BE song song được khi khác gói và không chạm chung file sinh (`schema.ts`,
`openapi.yaml`) — Claude đưa về từng cái một, chạy gate sau mỗi lần.

## Các bước

<a id="nv-01"></a>
### NV-01 — Thiết kế dữ liệu và cửa của trang Nhân viên

**Mức** L3 (dữ liệu lưu, hợp đồng, quyền đọc riêng tư). **Ai** Claude; chủ repo duyệt. **Chờ** —.
**Làm** ADR mới: kiểu và tên cột giờ đến (`attendance_day`, giờ trong ngày theo múi giờ quán hay mốc đầy đủ) và ngày
bắt đầu (`person`, `date` cho phép `NULL`); bảng đánh giá (người được đánh giá, loại kỳ `day|week|month`, ngày đầu kỳ,
mức `good|ok|needs_work`, nhận xét, người viết, ẩn có vết; một hay nhiều đánh giá mỗi kỳ — cách đọc 5); bảng ghi chú
(người, nội dung, người viết, ẩn có vết); hình các cửa NV-05…NV-08 và lớp quyền mỗi cửa (đánh giá, ghi chú đọc và ghi
**chỉ chủ quán**; tick · huỷ công chỉ chủ quán theo §8.7); có cần mệnh đề `I-0xx` mới cho *đánh giá chỉ chủ quán đọc*
không (`quality/invariants.md`). Cập nhật [bản mẫu][html] không thuộc bước này (NV-02).
**Acceptance** ADR có đủ các mục trên; mỗi dòng bảng đối chiếu có nguồn; chủ repo duyệt.
**Nhận việc 2026-12-03:** Claude. Thiết kế là **ADR-150**, chủ repo duyệt cùng ngày (một đánh giá mỗi kỳ, sửa được; sửa giờ
đến bằng huỷ ô rồi tick lại). Hệ quả cho các bước sau: tên cột `attendance_day.arrived_at`, `person.start_date`; hai bảng
`staff_review`, `staff_note`; gói mới `chamcong` (NV-05) và `nhanvien` (NV-06…NV-08); `Person` không đổi nên NV-06 không chạm
màn khác; không mệnh đề `I-0xx` mới.

<a id="nv-02"></a>
### NV-02 — Sửa bản mẫu theo lời 2026-12-03

**Mức** L1 (HTML tĩnh). **Ai** Codex, Claude duyệt. **Chờ** NV-01 cho tên mức (phần còn lại làm trước được).
**Làm** trên [nhan-vien.html][html]: bỏ nhãn *đề xuất, chờ chủ quán chốt · U-129 / U-130*, thay bằng lời đã chốt; giờ
đến là ô tuỳ chọn khi tick; đánh giá ba mức *Tốt · Đạt · Cần cố gắng* + nhận xét, ghi *chỉ chủ quán xem*; bỏ dòng *Liên
hệ*; ngày bắt đầu là ô chủ quán sửa; tiền công giữ nhãn chờ C26.
**Acceptance** không còn chữ U-129, U-130 hay số điện thoại; gate xanh; Claude chụp 1440px và 390px.
**Nhận việc 2026-12-04:** thực hiện Codex (phiên `01a23ece-1387-7972-9713-d9fbf65127d2`, `../lean_wt/NV-02` nhánh `codex/NV-02` nền
`d447ed1`; phiếu, log, báo cáo `../lean_wt/_claude_logs/NV-02/`), duyệt Claude. File đổi: `nhan-vien.html` (+86 −30). Codex bỏ
nhãn U-129/U-130 và mọi dòng liên hệ, đổi đánh giá về ba mức kèm "Chỉ chủ quán xem", thêm ô giờ đến tuỳ chọn khi tick (trống
hiện "—"), nút *Sửa ngày bắt đầu*, nút *Ẩn* ghi chú; giữ ba nhãn chờ C26. Gate trong worktree đỏ chỉ ở Gate 1b vì liên kết của
HOCDB-01 trỏ vào `../lean_wt/`. Claude kiểm: Playwright 1440px và 390px, `scrollWidth` bằng bề rộng sau khi đổi hồ sơ và kỳ, không
lỗi console; đọc ảnh chụp hồ sơ. Còn lệch nhỏ để NV-11 xử lý: khối *Số máy đếm* ghi *riêng ngày 24/10* trong khi ADR-150 điểm 10
đọc theo kỳ hôm nay · tuần · tháng của `/owner-period-summary`.

<a id="nv-03"></a>
### NV-03 — Cột giờ đến và ngày bắt đầu

**Mức** L2 (dữ liệu lưu). **Ai** Claude viết test trước, Codex migration, Claude chạy `db-check`. **Chờ** NV-01.
**Làm** migration theo ADR của NV-01: cột giờ đến trên `attendance_day` (cho phép `NULL`, ô đã có giữ `NULL`), cột
ngày bắt đầu trên `person` (cho phép `NULL`, không sau ngày hôm nay nếu ADR chọn); quyền cột cho vai ghi; tài liệu lát
mới `docs/product/2-db/32-…` và dòng ở `07-thu-tu-migration.md`; ánh xạ tên ràng buộc mới ở hợp đồng và `apierr.go`.
**Acceptance** xuôi · lùi · xuôi lại xanh; ô cũ đọc được; Gate 1e, 1g xanh.
**Nhận việc 2026-12-04:** thực hiện Codex (phiên `01a23ecf-c644-7d53-ad79-23653d0cf0c3`, `../lean_wt/NV-03` nhánh `codex/NV-03`
nền `6f77f9b`; phiếu, log, báo cáo `../lean_wt/_claude_logs/NV-03/`), duyệt Claude. Claude viết trước
`db/tests/nv03_arrival_start_date.sql`. Codex viết migration `20261204120000_gio_den_ngay_bat_dau` (không GRANT mới: `person` đã có
UPDATE toàn bảng từ `db/init/`, `attendance_day` giữ ba cột UPDATE của lần huỷ), lát 32, dòng bước 55, sinh lại 28 `models.go`; dừng
đúng luật ở hai chỗ ngoài phiếu. Vòng sửa 1: sinh lại `taikhoan/.../doc_nguoi.sql.go` (kiểu `DocNguoiRow`, code gọi không phải sửa).
Claude sửa I-027 (*Sửa 2026-12-04*: ô mang giờ đến tuỳ chọn) và danh sách cột của `db/tests/i027_…sql`; thêm lát 32 vào dòng §2 của
`CLAUDE.md`. Claude chạy trong worktree: `db-check` PASS (54 bước xuôi · lùi · xuôi lại, test NV-03 và I-027 xanh), `be-check` 33/33.
Đưa về repo chính: chép file mới, chèn dòng 55 sau dòng 54 của TQ-03, sinh lại sqlc trên cây chính (`check-sqlcgen` PASS).

<a id="nv-04"></a>
### NV-04 — Bảng đánh giá và sổ ghi chú

**Mức** L2 (dữ liệu lưu). **Ai** Claude viết test trước, Codex migration, Claude chạy `db-check`. **Chờ** NV-01.
**Làm** hai bảng theo ADR của NV-01, ẩn thay xoá (QD về không xoá cứng), vết sửa (QD-52), quyền vai ghi; tài liệu lát
`docs/product/2-db/33-…`; dữ liệu mồi tối thiểu.
**Acceptance** ràng buộc từ chối mức lạ, nhận xét rỗng, ẩn không người ẩn; Gate 1e xanh.

<a id="nv-05"></a>
### NV-05 — Cửa chấm công: đọc theo khoảng, tick kèm giờ đến, huỷ có ghi chú

**Mức** L2 (cửa ghi, hợp đồng). **Ai** Claude viết test trước, Codex làm, Claude chạy `be-check`. **Chờ** NV-03.
**Làm** hợp đồng + dòng ma trận vai + code: đọc ô theo khoảng ngày (mọi người hay một người, gồm ô đã huỷ và ghi chú);
tick một ô (người, ngày, giờ đến tuỳ chọn) — chủ quán; huỷ một ô với ghi chú bắt buộc — chủ quán (§8.7); từ chối tick
trùng ô sống và ngày đã báo nghỉ (`attendance_day_on_leave_check`, đang `unreviewed`) bằng mã công khai.
**Acceptance** test: tick hai lần → mã từ chối; huỷ không ghi chú → từ chối có `field`; người không phải chủ quán →
`owner_only`; ô huỷ vẫn đọc được; Gate 1f, 1g xanh, version hợp đồng tăng.

<a id="nv-06"></a>
### NV-06 — Ngày bắt đầu: đọc và sửa

**Mức** L2 (cửa ghi, hợp đồng). **Ai** Claude viết test trước, Codex làm. **Chờ** NV-03.
**Làm** thêm ngày bắt đầu vào phản hồi đọc người (hình do NV-01 chọn: trường mới của `Person` hay cửa đọc riêng cho
chủ quán — `Person` đang được nhiều màn dùng) và một cửa sửa — chủ quán, có vết.
**Acceptance** sửa xong đọc lại thấy ngày; người không phải chủ quán bị từ chối; màn đang dùng `Person` không gãy
(vitest xanh).

<a id="nv-07"></a>
### NV-07 — Cửa đánh giá và ghi chú

**Mức** L2 (cửa ghi, hợp đồng, quyền đọc riêng tư). **Ai** Claude viết test trước, Codex làm. **Chờ** NV-04.
**Làm** đọc (theo người, theo loại kỳ), thêm, sửa, ẩn đánh giá; đọc, thêm, ẩn ghi chú — mọi cửa, kể cả đọc, chỉ chủ
quán.
**Acceptance** test: vai trạm đọc đánh giá → `owner_only`; mức lạ → `invalid_request` có `field`; ẩn rồi không còn
trong danh sách mặc định; Gate 1f, 1g xanh.

<a id="nv-08"></a>
### NV-08 — Cửa đọc tạm ứng và thưởng theo người

**Mức** L2 (đọc tiền, hợp đồng). **Ai** Claude viết test trước, Codex làm. **Chờ** NV-01.
**Làm** cửa đọc khoản tạm ứng (số tiền, ngày, người duyệt) và thưởng lễ Tết theo người và khoảng ngày — chủ quán (C34:
chỉ chủ quán xem bảng lương); không cộng thành lương, không cửa ghi (cách đọc 6).
**Acceptance** số tiền trả nguyên VND nguyên từ bảng; khoảng rỗng trả `[]`; vai trạm bị từ chối.

<a id="nv-09"></a>
### NV-09 — Khung trang: số tổng, danh sách nhân viên, chọn hồ sơ, tài khoản dời xuống

**Mức** L1 (FE, chỉ đọc; phần tài khoản giữ nguyên). **Ai** Codex, Claude duyệt. **Chờ** NV-05, NV-06.
**Làm** tách `nhan-vien.tsx` thành khối; số tổng và danh sách theo bản mẫu đọc các cửa đã có + NV-05 · NV-06; chọn hồ
sơ qua `?nguoi=` trên URL; bảng tài khoản và ngăn duyệt dời xuống, giữ nguyên test P4A-06; dòng §2 của
[01-khung-fe.md][khung-fe] cập nhật đường đọc.
**Acceptance** `nhan-vien.test.tsx` cũ xanh không sửa ca; ca mới cho số tổng, danh sách, `?nguoi=`; `check-fe-rules`
xanh.
**Nhận việc** 2026-12-06 (Claude, theo phiếu `../lean_wt/_claude_logs/NV-09/phieu.md`): *hôm nay* là ngày lịch giờ Việt
Nam trên máy (khuôn `bao-nghi.tsx`, ngày bán là ngày lịch — `02-thoi-gian-ngay-ban.md` §1); cột *Đánh giá gần nhất* để
NV-11 và *Việc đang giao / quá hạn* để NV-12 (cần gọi theo từng người); hồ sơ ở NV-09 chỉ có tiêu đề và khối *Thông tin*
đọc. Nút *Sửa ngày bắt đầu* (`PUT /people/{person_id}/start-date`, NV-06) chưa thuộc bước FE nào — dời vào NV-10.
**Xong** 2026-12-06 (Codex làm, Claude duyệt): `nhan-vien.tsx` ghép bốn khối, `nhan-vien-danh-sach.tsx`,
`nhan-vien-tai-khoan.tsx` (phần P4A-06 dời nguyên), `nhan-vien-hien-thi.ts` (ngày Việt Nam, *đã làm bao lâu*, *cần đào
tạo*); test cũ chỉ thêm ba đường giả, không sửa khẳng định; 33 ca mới ở `nhan-vien-danh-sach.test.tsx`. Hai điểm để NV-13
xem trên trình duyệt: *đã làm* tròn năm hiện *1 năm 0 tháng*; bốn nhóm tài khoản vẫn là h2 nằm dưới h2 *Tài khoản*.

<a id="nv-10"></a>
### NV-10 — Hồ sơ: chấm công tháng, tick kèm giờ đến, huỷ có ghi chú

**Mức** L2 (FE ghi). **Ai** Codex, Claude duyệt. **Chờ** NV-09, NV-05.
**Làm** sửa ngày bắt đầu trong khối *Thông tin* (dời từ NV-09, 2026-12-06); lịch tháng theo ngày bán, giờ Việt Nam; tick (giờ đến tuỳ chọn) và huỷ (ghi chú bắt buộc) theo khuôn gửi một lần,
không gửi lại ngầm, đọc lại sau ghi (ADR-102).
**Acceptance** ca bấm lặp, mất phản hồi, lỗi có `field`; ô huỷ hiện ghi chú.
**Xong** 2026-12-07 (Codex làm, Claude duyệt; phiếu `../lean_wt/_claude_logs/NV-10/phieu.md`): `nhan-vien-ngay-bat-dau*.tsx`
(sửa và xoá ngày bắt đầu), `nhan-vien-cham-cong*.tsx` (lịch tháng theo `?thang=YYYY-MM`, tick kèm giờ đến gửi `+07:00`, huỷ
bằng hộp thoại có ghi chú bắt buộc); không có nút tick cho ngày sau hôm nay vì tick ngày tương lai chưa quyết (ADR-150
*Sửa đổi 2026-12-04*); 33 ca test mới, test NV-09 không đổi.

<a id="nv-11"></a>
### NV-11 — Hồ sơ: đánh giá theo kỳ, số máy đếm, ghi chú

**Mức** L2 (FE ghi). **Ai** Codex, Claude duyệt. **Chờ** NV-09, NV-07.
**Làm** bộ chọn kỳ *Ngày · Tuần · Tháng* của đánh giá; thêm · sửa · ẩn đánh giá; khối *Số máy đếm* đọc dòng của người ấy
từ `/owner-period-summary`, tách riêng, không xếp hạng; sổ ghi chú thêm · ẩn.
**Acceptance** đổi kỳ đổi danh sách; không chữ điểm hay hạng; ca ghi theo khuôn.
**Xong** 2026-12-07 (Codex làm, Claude duyệt và ráp; phiếu `../lean_wt/_claude_logs/NV-11/phieu.md`): `nhan-vien-danh-gia*.tsx`
(bộ chọn kỳ `?ky_dg=`, mặc định tuần; thêm · sửa · ẩn; đầu kỳ thứ Hai · mùng 1 là hàm có test), `nhan-vien-so-dem.tsx`
(`useTongKetKy("day")`, dòng của người), `nhan-vien-ghi-chu.tsx`; cột *Đánh giá gần nhất* gọi `GET /staff-reviews` theo từng
người. Không chữ điểm hay hạng.

<a id="nv-12"></a>
### NV-12 — Hồ sơ: tiền công, việc được giao, đào tạo

**Mức** L1 (FE, chỉ bày số backend trả). **Ai** Codex, Claude duyệt. **Chờ** NV-09, NV-08.
**Làm** tiền công: ngày công trong kỳ, tạm ứng, thưởng, đơn giá và tổng ghi *chờ chốt* (C26), không phép cộng tiền ở FE;
việc được giao và đào tạo đọc cửa đã có, liên kết sang trang Giao việc và Đào tạo.
**Acceptance** `check-fe-rules` không bắt phép tiền; không ô tổng lương có số.
**Xong** 2026-12-07 (Codex làm, Claude duyệt và ráp; phiếu `../lean_wt/_claude_logs/NV-12/phieu.md`): `nhan-vien-tien-cong*.tsx`
(kỳ mùng 1 → hôm nay; ngày công đếm ô sống; từng khoản tạm ứng và thưởng, không tổng — C26), `nhan-vien-viec.tsx` (dùng lại
`useViec`, quá hạn là hàm nhận `now`), `nhan-vien-dao-tao.tsx` (dùng lại `useGhiNhan`, `canDaoTao`). Ráp ba bước làm 14 ca
đỏ vì backend giả thiếu đường và phép đếm quá rộng; Codex sửa riêng test (`../lean_wt/_claude_logs/NV-rap/`), không đổi code.

<a id="nv-13"></a>
### NV-13 — Nghiệm thu

**Mức** L1. **Ai** Claude. **Chờ** NV-10…NV-12.
**Làm** chạy dev với dữ liệu mồi, chụp 1440px và 390px, đối chiếu từng khối với [bản mẫu][html]; rà `fe-nhat-quan` toàn
trang; hỏi chủ repo phần còn hở (C26).
**Acceptance** ảnh chụp và bảng đối chiếu từng khối; lệch thành task hoặc câu hỏi đúng owner.

**Nhận việc 2026-12-07 → 2026-12-22:** Claude, chưa duyệt độc lập. Lượt đầu (2026-12-07, `../lean_wt/_claude_logs/NV-13/`) chụp
1440 · 390 px sáng, sinh [NV-14](#nv-14); lượt chụp lại sau NV-14 giao Codex bị sandbox chặn Chromium, Claude chạy ngoài sandbox
2026-12-09 (`sau-NV-14/`). Lượt cuối 2026-12-22 (`lan-2026-12-22/`, `chup.js` + `ket-qua.json`): code trang không đổi từ `1d3803e`
(NV-14); `make dev` với dữ liệu mồi, đăng nhập chủ quán qua `POST /api/sessions`, chụp trang và hồ sơ ở 1440 · 390 px, **sáng và
tối**. Số đo cả bốn lần: không lỗi console, `scrollWidth` bằng bề rộng (không cuộn ngang trang), không chữ *Chưa đọc được*, lớp
`dark` có khi chọn tối; bốn phép đo NV-14 đạt (nút kỳ đang chọn khác lớp, một nút *Đọc lại tiền công*, không *năm 0 tháng*, tiêu đề
h2 › h3 › h4). Lưu ý môi trường: lúc đầu dev server lặp *HMR hash mismatch* do một tab Vận hành mở từ bản trước, bật lại `make dev`
là hết. Đối chiếu từng khối với [bản mẫu][html]:

| Khối bản mẫu | Trang thật | Kết luận |
|---|---|---|
| Bốn ô số (Tổng người làm · Hôm nay có đi làm · Tài khoản chờ duyệt · Người cần đào tạo) | Đủ bốn, cùng tên, có *Đọc lại* | Khớp |
| Danh sách nhân viên, tám cột | Đủ tám cột cùng thứ tự; cột *Giờ đến* bỏ chữ *· tuỳ chọn* | Khớp (khác chữ nhỏ) |
| Hồ sơ: Thông tin · Chấm công tháng · Đánh giá · Số máy đếm · Tiền công · Việc được giao · Đào tạo · Ghi chú | Đủ tám khối, cùng thứ tự; tiêu đề không đánh số *1.*…*7.* | Khớp |
| Tài khoản, bốn nhóm | Đủ bốn nhóm Chờ duyệt · Đang làm · Đã khoá · Đã từ chối | Khớp |
| Hộp thoại huỷ ô công có ghi chú | Có (NV-10, test `nhan-vien-cham-cong.test.tsx`) | Khớp |
| Giao diện tối | Bản mẫu không có; trang dùng token, ảnh tối đọc rõ | Đạt |

Rà `fe-nhat-quan`: `check-fe-rules` PASS; lệch ở **U8 · U9** (ADR-152, chốt 2026-12-09, sau khi trang dựng xong): mọi nút cao 32 px,
link 17–20 px (điểm 6); thẻ không dùng `theSatMep` dưới `sm` (điểm 5); danh sách và lịch là bảng cuộn ngang trong khối ở 390 px
thay vì `DongDanhSachDiDong` (điểm 10); *Tài khoản chờ duyệt* — việc cần xử lý — đứng sau khối số (điểm 1) ⇒ mở [NV-15](#nv-15).
**C26 không hỏi lại:** [shop-facts][facts] §8.12 điểm 5 (2026-12-10) đã chốt máy không tính tiền công, chủ quán tự điền, nhịp trả
theo ngày hoặc theo tháng; nhưng khối Tiền công còn chữ *"chờ chủ quán chốt (C26)"* và chưa bày sổ tiền công ⇒ mở [NV-16](#nv-16).
<a id="nv-14"></a>
### NV-14 — Bốn chỗ lệch nhỏ của hồ sơ thấy lúc nghiệm thu

**Mức** L1 (FE, chỉ bày). **Ai** Codex, Claude duyệt. **Chờ** NV-13.
**Làm** bộ chọn kỳ đánh giá tô nút đang chọn theo khuôn `tong-ket-ky.tsx`; khối Tiền công một nút *Đọc lại* chung cho hai
nguồn; *đã làm* tròn năm hiện *N năm*; bốn nhóm tài khoản là h3 dưới h2 *Tài khoản*.
**Acceptance** ca test cho từng chỗ; test P4A-06 xanh (chỉ đổi cấp tiêu đề nếu ca nào hỏi cấp); `check-fe-rules` xanh.
**Xong** 2026-12-07 (Claude tự làm theo lời chủ repo vì Codex hết hạn mức; chưa ai duyệt độc lập): `nhan-vien-danh-gia.tsx`
nút kỳ đang chọn `variant="default"`; `TrangThaiDocNhanVien` thêm `docLai` (mặc định bật, Việc và Đào tạo giữ nút riêng),
Tiền công tắt nút từng nguồn và có một nút *Đọc lại tiền công* đọc lại cả hai; `daLamBaoLau` tròn năm trả *N năm*; nhóm tài
khoản h3, tên tài khoản h4 (để thứ bậc không có h3 trong h3; bộ chọn `tenTrong` của test P4A-06 đổi `h3` → `h4`). Ca test:
*NV-14: nút kỳ đang chọn tô khác…* (`nhan-vien-danh-gia.test.tsx`), *lỗi nguồn %s độc lập; một nút Đọc lại tiền công…*
(`nhan-vien-tien-cong.test.tsx`), hai ca `1 năm` (`nhan-vien-danh-sach.test.tsx`), khẳng định cấp tiêu đề trong ca chia bốn
nhóm (`nhan-vien.test.tsx`). Hai câu §2 và §4 của `01-khung-fe.md` sửa theo.
**Thứ tự commit** (Claude, 2026-12-07): NV-10 → NV-12 → NV-11 → NV-14, dựng trên nền lane TQ đã commit (`d2a69e5`)
vì `nhan-vien-so-dem.tsx` đọc qua `du-lieu-tong-ket-ky.ts` (TQ-09); script `../lean_wt/_claude_logs/NV-commit-14/build.py`.
Phần ráp của test Việc đi cùng NV-11 (cột *Đánh giá gần nhất* thêm chữ *Chưa đọc được* vào bảng); của test chấm công và test
trang (tiện ích `duLieuNhanVienRong`) đi cùng NV-14.

<a id="nv-15"></a>
### NV-15 — Trang Nhân viên theo luật nhìn gọn ADR-152

**Mức** L1 (FE chỉ bày). **Ai** Codex, Claude duyệt. **Chờ** NV-13. Mở 2026-12-22 từ số đo NV-13 (`../lean_wt/_claude_logs/NV-13/lan-2026-12-22/ket-qua.json`, trường `nutDuoi44`).
**Vì sao** ADR-152 chốt 2026-12-09, sau khi trang dựng xong 2026-12-07; trang chưa qua lượt áp luật như Quản lý hôm nay (QLN-16).
**Làm** theo ADR-152 và §6 hàng *Nhìn gọn (chủ quán)* của [01-khung-fe.md][khung-fe]: `min-h-11` ở nơi dùng cho nút, link hành động
và ô nhập (điểm 6, không sửa primitive); thẻ dưới `sm` dùng `theSatMep` (điểm 5); danh sách nhân viên dưới `sm` dùng
`DongDanhSachDiDong` (điểm 10) — lịch chấm công dưới `sm` cần cách bày riêng, Claude chọn trong phiếu; việc chờ (tài khoản chờ duyệt)
đứng trước khối số (điểm 1). Không bớt dòng, khối hay đổi thứ tự backend (điểm 7).
**Acceptance** đo lại ở 390 px sáng · tối: không điều khiển chính nào dưới 44 px, không cuộn ngang trang; test trang và
`check-fe-rules` xanh; dòng §2 · §4 của `01-khung-fe.md` sửa theo.

**Nhận việc 2026-12-22:** Claude tự làm (Codex hết hạn mức tới 2027-01-10), chưa duyệt độc lập; worktree `../lean_wt/NV-15`,
nhánh `NV-15` từ `P4A-01` (`ba7f09f`). Test viết trước `nhan-vien-nhin-gon.test.tsx` (8 ca, 5 đỏ trước khi sửa). Cách làm:
`vungCham` và `lienKetCham` ở `nhan-vien-hien-thi.ts` — lớp đặt trên vỏ trang và trên `DialogContent` của hai hộp thoại
(`nhan-vien-danh-gia-chung.tsx`, `nhan-vien-cham-cong-form.tsx`), không sửa primitive; `voTrang` · `leChu` · `theSatMep`; vùng
*Việc cần xử lý* chỉ hiện khi có tài khoản chờ duyệt; danh sách nhân viên và lịch chấm công tháng dưới `sm` là
`DongDanhSachDiDong`, lấy ô từ cùng hàm với bảng (lịch: mọi ngày của tháng, ngày sau hôm nay không có nút); `text-lg` → `text-base`,
`pt-5` → `pt-6`, `space-y-5` → `space-y-6`; dòng §2 của [01-khung-fe.md][khung-fe]. Bằng chứng: vitest `nhan-vien` 170/170,
`chu-quan` 759/759; `check-fe-rules` PASS; `./scripts/gate.sh` trong worktree xanh mọi cổng, gồm `fe-check` có `next build` (log
`../lean_wt/_claude_logs/NV-15-gate.log`). Đo trên dev thật (backend 8091, FE 3117 chạy từ worktree,
`node_modules` chép kiểu APFS clone): `../lean_wt/_claude_logs/NV-15/ket-qua.json` — 1440 · 390 px sáng · tối, 0 điều khiển chính
dưới 44 px (trước: mọi nút 32 px, link 17–20 px), `scrollWidth` bằng bề rộng, không lỗi console; 390 px có danh sách dòng và 31 dòng
lịch, 1440 px vẫn là bảng.

<a id="nv-16"></a>
### NV-16 — Khối Tiền công bày nhịp trả và sổ tiền công chủ quán đã điền

**Mức** L1 (FE chỉ bày số backend). **Ai** Codex, Claude duyệt. **Chờ** NV-13. Mở 2026-12-22 từ NV-13.
**Vì sao** [shop-facts][facts] §8.12 điểm 5 (2026-12-10) chốt máy không tính tiền công, chủ quán tự điền ở Cuối buổi (QLN-06,
`GET /wage-book`, `PUT /pay-rhythms/{person_id}`); khối Tiền công của hồ sơ (`nhan-vien-tien-cong.tsx`) vẫn ghi *"Đơn giá và tổng
tiền công: chờ chủ quán chốt (C26)"* và không bày số đã điền.
**Làm** bỏ câu chờ C26; bày nhịp trả của người (hoặc *chưa đặt*) và các dòng sổ tiền công của người trong kỳ đang xem từ
`GET /wage-book` (lọc theo `worker_person_id` ở FE là lọc, không phải tính). `WageBook` **không có trường tổng** và FE không cộng tiền
(§6 hàng *Số tiền*): muốn có tổng thì phải đổi hợp đồng — câu ấy hỏi chủ repo trước khi làm, không tự thêm.
**Acceptance** không còn chữ *C26* trên trang; dòng sổ bày nguyên số backend, rỗng có chữ, lỗi đọc lại tách khỏi các nguồn khác
của khối; test component; `fe-check` xanh; dòng §2 của `01-khung-fe.md` sửa theo.

**Xong 2026-12-22:** Claude tự làm (Codex hết hạn mức tới 2027-01-10; chủ repo giao *"hãy làm tiếp các task trong backlog trên"*),
chưa duyệt độc lập; worktree `../lean_wt/NV-16`, nhánh `NV-16` từ `P4A-01` (`d2378e1`). Không đổi hợp đồng, không thêm tổng.
`useSoTienCongTrongKy(from, to)` ở `nhan-vien-tien-cong-du-lieu.ts` đọc `GET /wage-book` cùng kỳ của khối, khoá `["wage-book", from, to]`
(theo kỳ, không theo người; cùng tiền tố với Cuối buổi). Khối Tiền công có mục *Sổ tiền công* giữa Ngày công và Tạm ứng: *Nhịp trả:
theo ngày · theo tháng (thứ Bảy điền số của tuần) · chưa đặt*, người không có trong sổ có chữ riêng; từng dòng sống của người theo thứ tự
backend, *Ngày dd/mm/yyyy* hay *Tuần kết thúc thứ Bảy dd/mm/yyyy* · số định dạng VND; rỗng *Chưa có dòng tiền công nào trong kỳ.*;
câu *Máy không tính tiền công…* và link `/chu-quan/hom-nay` (*…trang Hôm nay, khối Cuối buổi*). Câu C26 bỏ; nút *Đọc lại tiền công*
đọc lại cả ba nguồn. Link **không** neo `#tra-luong`: đo trên dev, mở từ hồ sơ thì trang Hôm nay dựng khối sau khi đọc dữ liệu nên
trình duyệt không cuộn tới (`top` 2157 px ở 390 px). Bằng chứng (Acceptance → bằng chứng):

| Acceptance | Bằng chứng |
|---|---|
| Không còn chữ *C26* | ca *không còn chữ C26 hay câu chờ chủ quán chốt…* (`nhan-vien-tien-cong.test.tsx`); đo dev `coC26: false` ở cả bốn ảnh |
| Dòng sổ bày nguyên số backend, không cộng | ca *bày nhịp trả và nguyên từng dòng sống của đúng người…; không cộng thành tổng* (không có `1.700.000`, không chữ *tổng*) |
| Rỗng có chữ | ca *người %s: …; không có dòng thì có chữ rỗng* (9 · 11 · 42); dev: *Nhịp trả: chưa đặt* + chữ rỗng (database dev chưa có dòng) |
| Lỗi đọc lại tách khỏi các nguồn khác | ca *lỗi nguồn /wage-book độc lập; một nút Đọc lại tiền công đọc lại cả ba nguồn* (một `alert`, hai nguồn kia vẫn bày) |
| Test component | 10 ca mới đỏ trước khi sửa; vitest `src/app/chu-quan/nhan-vien/` 178/178 sau khi sửa |
| `fe-check` xanh | `./scripts/gate.sh` trong worktree xanh mọi cổng chạy, gồm `fe-rules` và `fe-check` có `next build` (log `../lean_wt/_claude_logs/NV-16/gate.log`) |
| Dòng §2 của `01-khung-fe.md` | đoạn *Bổ sung §2 … NV-16*; câu C26 ở đoạn NV-12, §3.1 (khoá) và hàng §4 `TienCong` sửa theo |

Đo trên dev thật (backend 8092 · FE 3118 chạy từ worktree, database dev `5433`, chỉ đọc): `../lean_wt/_claude_logs/NV-16/ket-qua.json`
và ảnh `tien-cong-*.png` — 1440 · 390 px sáng · tối, `GET /wage-book?from=2026-12-01&to=2026-12-22` trả 200, không lỗi console,
`scrollWidth` bằng bề rộng, 0 điều khiển dưới 44 px (link 44 px), thứ tự mục Ngày công › Sổ tiền công › Tạm ứng › Thưởng lễ Tết.
Test cũ đổi đúng chỗ Acceptance đòi: bỏ khẳng định câu C26; ca đầu lọc riêng lời gọi theo người; ca lỗi nguồn thêm `/wage-book`
(lời gọi nguồn khác 2 → 4); tiện ích `duLieuNhanVienRong` thêm sổ rỗng cho test trang.

[↑ đầu file](#top)

[html]: ../../docs/product/4-fe/thiet_ke/chu_quan/nhan-vien/nhan-vien.html
[facts]: ../../master_plan/shop-facts.md
[api]: ../../docs/product/3-be/openapi.yaml
[fe-page]: ../../fe/src/app/chu-quan/nhan-vien/page.tsx
[fe-comp]: ../../fe/src/app/chu-quan/_components/nhan-vien.tsx
[fe-data]: ../../fe/src/app/chu-quan/_components/du-lieu-nhan-vien.ts
[khung-fe]: ../../docs/product/4-fe/01-khung-fe.md
