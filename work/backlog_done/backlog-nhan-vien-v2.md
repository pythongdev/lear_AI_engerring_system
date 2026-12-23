<a id="top"></a>
# Sổ mô tả — trang Nhân viên `/chu-quan/nhan-vien` theo bản thử v2 (`NV2-01`…`NV2-09`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ; sổ này không giữ trạng thái. Mở **2026-12-22 bởi T-527**.
Lane **NV2**. Mỗi entry là mô tả để giao bước, không phải lời cho phép làm ngay; **Nhận việc** để trống tới lúc nhận.

**Bản thiết kế — nguồn so duy nhất của lane:** [nhan-vien-ui-ux-pro-max-v2.html][v2] (commit `60ca0937`). Bản
[v1][v1] chỉ để so. Mở ở 390 px, bật *Hiện tên các khối* để gọi đúng tên khối (`data-component`), thử công tắc *Không có
việc chờ*, sáng và tối, ba dạng xem, mọi ngăn (hồ sơ và tám mục, ô công, lịch tháng, tài khoản, form, xác nhận). Cột *Ghi chú
thiết kế v2* bên cạnh bản thiết kế nói khối nào của trang thật đi về đâu và năm chỗ cần chủ repo chốt.

**Lời chủ repo 2026-12-22 (nguyên văn):** *"update file html trên dung ui-ux-pro-max-skill dựa trên
http://localhost:3000/chu-quan/nhan-vien hãy làm nội dung trên dược tập trung hơn tương tác đơn giản hơn hãy làm các slide
open,"*; sau khi xem v2: *"commit đi, viết backlog để code theo html
docs/product/4-fe/thiet_ke/styke/nhan-vien-ui-ux-pro-max-v2.html"*.

## Lời đã có và cách đọc

*Viết backlog để code theo html* = chủ repo nhận **bố cục** v2: đầu trang có **một** nút đọc lại → **Cần xử lý** (chỉ khi có
việc) → **Người làm** (bốn ô lọc có số, một dòng vai, ba dạng xem, mỗi người một dòng và **một** nút công bên phải) → dòng
**Tài khoản đăng nhập**. Mọi chi tiết mở bằng **ngăn**: *Hồ sơ* (ô công hôm nay + tám mục, mục trượt vào từ phải), *Ô công*
(tick hay huỷ, dùng chung cho lịch tháng), *Tài khoản* (bốn nhóm có số), *Form* và *Xác nhận*.

Cách đọc của Claude, chưa phải lời (F-004):

1. Bố cục này **thay** bố cục đang ghi ở dòng `/chu-quan/nhan-vien` của [01-khung-fe.md][khung] §1 và §2 (*số tổng → danh sách
   → hồ sơ chèn trang khi có `?nguoi=` → Tài khoản*, NV-09 · NV-10 · NV-15). Nó cũng bớt dòng ở trang chính (sáu cặp chi tiết
   mỗi người, bốn thẻ số), điều [ADR-152][adr] điểm 7 bảo phải hỏi chủ repo trước: lời trên là câu trả lời về bố cục, và
   NV2-01 ghi nó thành một ADR. Mỗi bước sửa câu tương ứng ở §2 **cùng** bước, không để câu cũ nói ngược.
2. Các luật **giữ nguyên** (đọc ở dòng §2 của màn và sổ lane NV `work/backlog_done/backlog_NV.md`): trang chỉ của chủ quán;
   **không** cửa mới, hợp đồng [`0.122.0`][api] không đổi; đường ghi là cửa sẵn có của tài khoản, ô công, ngày bắt đầu, đánh giá,
   ghi chú; sau ghi chỉ invalidate rồi đọc lại (ADR-102) — tick/huỷ làm mất hiệu lực tiền tố `attendance-days`, tài khoản đọc lại
   `accounts` và `people`; mất phản hồi báo chưa rõ kết quả, không gửi lại ngầm; mỗi nguồn lỗi không thành 0 và giữ bản cũ kèm
   mốc; ô công hay đào tạo lỗi không suy thành *chưa tick* hay *không cần đào tạo*; **hôm nay** là ngày lịch Việt Nam trên máy
   (ngoại lệ của NV-09); giờ HH:mm Việt Nam, giờ nhập ghép `+07:00`; không tick ngày tương lai; huỷ ô công bắt buộc ghi chú, sửa
   giờ là huỷ rồi tick lại; một ngày bày ô sống trước ô huỷ; đánh giá ba mức *Tốt · Đạt · Cần cố gắng*, không điểm; tiền công
   máy không tính, không cộng dòng thành tổng (NV-16, ADR-166); không nút khoá chính mình (`GET /sessions/current`), không bày
   mật khẩu, không xoá tài khoản, mật khẩu tạm ≥ 8 ký tự (ADR-109); chữ 14/16/20/24/30, lề 4/8/12/16/24, nút ≥ 44 px, màu chỉ qua
   token, việc trước số (ADR-152).
3. Dùng lại component tầng 2 có sẵn ở [01-khung-fe.md][khung] §4 trước khi tạo mới: `NganDay` (mọi ngăn), `ChuyenDangXem`
   (ba dạng), `BoChonLocCham` (bốn ô lọc), `KhoiTrangThaiDoc`, `ThanhHanhDongDay`. Thiếu gì ở `NganDay` (ngăn cao, đầu ngăn có
   nút quay lại) thì sửa `NganDay` có test và sửa dòng §4, **không** chép một bản ngăn riêng. *Kéo xuống để đóng* của bản thử
   không bắt buộc ở lane này: nút *Đóng*, chạm nền tối và Esc (Radix) là đủ; muốn có thì là bước riêng cho `NganDay`.
4. Số minh hoạ của bản thiết kế (tên người, giờ, số ngày, số việc, *22/12/2026*) **không** chép vào code.
5. Những chỗ v2 cần lời mà chưa có thì **không** tự quyết; NV2-01 hỏi chủ repo (xem bước ấy).

**Chung cho mọi bước.** Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, đọc entry và owner liên quan trước khi nhận. Bước chạm
`fe/` nạp skill `fe-nhat-quan` và `ui-ux-dien-thoai`, mở [v2][v2] ở 390 px bên cạnh trang thật. Mọi bước FE chạm
`fe/src/app/chu-quan/_components/nhan-vien.tsx` hoặc `nhan-vien-danh-sach.tsx` nên Claude giao **tuần tự**, không hai phiếu
song song. Test hiện có của màn ở `fe/src/app/chu-quan/nhan-vien/` (`nhan-vien.test.tsx`, `nhan-vien-danh-sach.test.tsx`,
`nhan-vien-nhin-gon.test.tsx`, `nhan-vien-cham-cong.test.tsx`, `nhan-vien-danh-gia.test.tsx`, `nhan-vien-ghi-chu.test.tsx`,
`nhan-vien-ngay-bat-dau.test.tsx`, `nhan-vien-so-dem.test.tsx`, `nhan-vien-tien-cong.test.tsx`, `nhan-vien-viec.test.tsx`,
`nhan-vien-dao-tao.test.tsx`) chỉ sửa ở chỗ bày thay đổi; **không** bỏ ca nguồn lỗi không thành 0, giữ bản cũ, `?nguoi=` lạ,
gửi trùng, mất phản hồi, đọc lại sau ghi, `field` vào ô, không tick tương lai, `+07:00`, `account_not_*`, khoá chính mình, mật
khẩu tạm, tiền công không tổng. Ca của khối bị bỏ thì **dời** sang khối nhận việc ấy, không xoá. Chung cho mọi acceptance FE:

- **Ax-1** — `./scripts/check-fe-rules.sh` và `fe-check` xanh; `./scripts/gate.sh` xanh.
- **Ax-2** — Claude chụp 390 px sáng và tối, đặt cạnh ảnh cùng khối của [v2][v2]; khác chỗ nào thì có lý do ở dòng §2 của màn.
- **Ax-3** — đo bằng Playwright: không cuộn ngang ở 390 px, mọi nút của khối và của ngăn ≥ 44 px; ngăn nhận focus khi mở,
  Tab không ra nền sau, đóng thì focus về đúng nút đã mở.

## Bảng đối chiếu

Đối chiếu ngày **2026-12-22** trên nhánh `P4A-01` (nền `60ca0937`), đọc [hợp đồng][api] `0.122.0`,
`fe/src/app/chu-quan/_components/nhan-vien.tsx`, `nhan-vien-danh-sach.tsx`, `nhan-vien-cham-cong.tsx`, `nhan-vien-tai-khoan.tsx`,
`du-lieu-nhan-vien.ts` và dòng §2 của màn.

| Khối v2 (`data-component`) | API | FE thật hôm nay | Bước |
|---|---|---|---|
| `DauTrang` — *Nhân viên*, dòng ngày, **một** nút đọc lại | các đường đọc của trang chính | `h1` trơn; bốn nút *Đọc lại* ở bốn thẻ số | NV2-02 |
| `DanhSachNhanVien` — bốn ô lọc có số, dòng *Vai: …*, câu *Ô công do chủ quán tick…*, ba dạng, mỗi người chữ đầu · tên · vai · nhãn chỉ khi có chuyện | `GET /staff-profiles`, `GET /attendance-days` hôm nay, `GET /training-records`, `GET /accounts`, `GET /assigned-tasks` | `TongQuanNhanVien` (bốn `OSoTong`) + `DanhSachNhanVien` (bảng tám cột từ `sm`, sáu cặp `dt/dd` dưới `sm`, đọc `GET /staff-reviews` từng người) | NV2-02 |
| nút công mỗi dòng → `OCongHomNay` (tick có *Giờ đến (tuỳ chọn)* và *Bây giờ*, huỷ có ghi chú bắt buộc) | `POST /attendance-days`, `POST /attendance-days/{attendance_day_id}/cancellation` | chỉ có trong lịch tháng của hồ sơ (`TickChamCong`, `HuyChamCong`) | NV2-03 |
| `HoSoNhanVien` — ngăn cao: ô công hôm nay, tám mục có dòng tóm tắt, mục trượt vào từ phải, nút quay lại | các đường đọc của hồ sơ hôm nay, không thêm | `Card` chèn giữa trang, chín phần nối nhau, nút *Đóng hồ sơ* | NV2-04 |
| mục *Chấm công* — lưới tháng bảy cột, chạm ngày mở ngăn ô công của ngày | `GET /attendance-days?from&to&worker_person_id` | `ChamCongThang`: bảng từ `sm`, 31 dòng dưới `sm` (NV-15) | NV2-05 |
| `NganForm` · `NganXacNhan` của hồ sơ — đánh giá, ẩn đánh giá, ghi chú, ẩn ghi chú, ngày bắt đầu | `POST /staff-reviews`, `PUT /staff-reviews/{staff_review_id}`, `…/hiding`, `POST /staff-notes`, `…/hiding`, `PUT /people/{person_id}/start-date` | `HopThoaiNhanVien` và `FormAnNhanVien` (hộp `Dialog` giữa màn), `SuaNgayBatDau` | NV2-06 |
| `TaiKhoanNhanVien` (dòng có tóm tắt) + `NganTaiKhoan` (bốn nhóm có số, mỗi dòng một việc chính) + form duyệt · từ chối · khoá · mở lại | `GET /accounts`, `GET /people`, `GET /sessions/current`, bốn cửa `POST /accounts/{account_id}/…` | khối `TaiKhoanNhanVien` cuối trang, bốn nhóm nối nhau, `id="tai-khoan"` | NV2-07 |
| `ViecCanXuLy` — tài khoản chờ duyệt, việc quá hạn; chạm mở đúng ngăn; không có việc thì không hiện | `GET /accounts`, `GET /assigned-tasks` | đoạn *N tài khoản chờ duyệt.* + link `#tai-khoan` | NV2-08 |
| Bỏ: bốn thẻ số, bảng tám cột, sáu cặp chi tiết mỗi người, hồ sơ chèn trang, *Đóng hồ sơ*, link `#tai-khoan`, lịch 31 dòng | — | đang có | bỏ ở bước nhận việc của khối, NV2-09 kiểm không còn |

## Thứ tự

`NV2-01` → `NV2-02` → `NV2-03` → `NV2-04` → `NV2-05` → `NV2-06` → `NV2-07` → `NV2-08` → `NV2-09`. NV2-02 cần câu 2, 3, 5, 7 của
NV2-01; NV2-03 cần câu 8; NV2-04 cần câu 1; NV2-05 cần câu 6; NV2-08 cần câu 4. Lane không chạm trang nào khác; liên kết
`/chu-quan/nhan-vien` từ `can-chu-y.tsx` và thanh điều hướng giữ nguyên.

<a id="nv2-01"></a>
## NV2-01 — Chốt các câu v2 còn để mở, ghi ADR đổi bố cục và đổi đích của dòng §2

**Vì sao.** v2 dựa trên những thứ owner chưa nói, và đổi bố cục mà ADR-152 điểm 7 giữ. Code không được tự chọn (CLAUDE.md §3.5).

**Câu hỏi cho chủ repo** (Claude hỏi, mỗi câu kèm đề xuất để chủ repo chỉ cần đồng ý hay sửa; câu nào là luật quán thì ghi
`U-XXX` ở `docs/product/99-unknowns.md` *Đang mở* trước khi hỏi, trả lời xong thì đóng và ghi vào owner):

1. **Hồ sơ thành ngăn, giữ `?nguoi=`.** Đề xuất: `?nguoi=` hợp lệ thì mở ngăn hồ sơ; đóng ngăn xoá tham số bằng
   `router.replace`; `?thang=` vẫn chọn tháng của mục Chấm công; mục đang mở trong ngăn không lên URL; giá trị lạ vẫn báo
   *Không tìm thấy người này trong danh sách.* ở trang chính.
2. **Ô lọc *Cần chú ý*.** Đề xuất: người còn việc quá hạn hoặc đang *Cần đào tạo* (theo `canDaoTao`). Là cách bày, không phải
   luật quán; ghi ở dòng §2.
3. **Một nút đọc lại thay bốn.** Đề xuất: nút ở đầu trang đọc lại mọi nguồn của trang chính; nguồn nào lỗi thì một `Alert` dưới
   đầu trang nói đúng nguồn ấy kèm mốc bản cũ; ô lọc và nhãn phụ thuộc nguồn lỗi hiện `–` hay *Chưa đọc được*, không thành 0.
   Trong ngăn hồ sơ, mỗi mục giữ nút đọc lại riêng như hôm nay.
4. **Việc quá hạn lên *Cần xử lý*.** Đề xuất: mỗi người có việc quá hạn một dòng *{tên} · N việc quá hạn*, chạm mở hồ sơ ở mục
   *Việc được giao*.
5. **Dạng xem mặc định.** Đề xuất: *Danh sách* (bản thử), *Thẻ* và *Gọn* vẫn còn; không nhớ qua lần mở trang.
6. **Lịch tháng bảy cột trên điện thoại** thay danh sách 31 dòng mà NV-15 chọn theo ADR-152 điểm 10. Đề xuất: mỗi ngày một nút
   ≥ 44 px có số và dấu (có đi làm · đã huỷ · chưa tick), ngày tương lai tắt; giờ đến, ghi chú huỷ và người huỷ hiện trong ngăn
   khi chạm ngày.
7. **Màn rộng** (từ `sm`, chủ quán dùng máy tính). Đề xuất: bỏ bảng tám cột, dùng cùng ba dạng xem trong vùng làm việc rộng
   hơn; ngăn theo `NganDay` thành hộp giữa màn. Hay giữ bảng ở màn rộng?
8. **Tick ngay ở danh sách và nút *Bây giờ*.** Đề xuất: trang chính có thêm đường ghi tick/huỷ ô công **hôm nay** (cùng hai cửa
   của lịch tháng); *Bây giờ* điền giờ máy theo giờ Việt Nam vào ô giờ đến, chủ quán vẫn sửa được hoặc để trống.

**Lời chủ repo 2026-12-22:** chọn đề xuất của Claude ở cả tám câu (câu hỏi có lựa chọn). Ghi ở ADR-172 và dòng §2 *đích v2*
của [01-khung-fe.md][khung]; các bước sau coi đề xuất trên là luật.

**Acceptance.**
- A1 — Mỗi câu có lời chủ repo ghi ngày, hoặc một `U-XXX` mở đúng khuôn; không câu nào được code tự chọn.
- A2 — Claude ghi một ADR ở `docs/decisions.md`: trang Nhân viên theo v2 — trang chính chỉ còn việc chờ và danh sách tick công,
  chi tiết dời vào ngăn (không mất dòng nào, chỉ đổi chỗ), sửa đổi ADR-152 điểm 7 cho trang này, kèm câu trả lời 1–8.
- A3 — Dòng `/chu-quan/nhan-vien` của [01-khung-fe.md][khung] §1 và §2 nói bản thiết kế đích là [v2][v2] (lane NV2); cột đọc ghi
  đúng các đường trang chính đọc sau khi đổi (thêm `GET /assigned-tasks`, bỏ đánh giá gần nhất từng người khỏi trang chính).

**Ai làm.** Claude; L1. **Scope.** `docs/product/4-fe/01-khung-fe.md`, `docs/decisions.md`, `docs/product/99-unknowns.md`,
`work/backlog.md`, sổ này.

<a id="nv2-02"></a>
## NV2-02 — Đầu trang một nút đọc lại; Người làm có bốn ô lọc, ba dạng và một dòng mỗi người

**Vì sao.** Khối `DanhSachNhanVien` của v2 trả lời *hôm nay ai đi làm, còn ai chưa tick*. Bốn thẻ số thành bốn ô lọc; sáu cặp
chi tiết mỗi người dời vào hồ sơ, trang chính chỉ còn nhãn khi có chuyện.

**Acceptance.**
- A1 — `DauTrang`: `h1` *Nhân viên*, dòng *{Thứ}, dd/mm/yyyy* của hôm nay (NV-09) và mốc đọc gần nhất giờ Việt Nam; **một** nút
  đọc lại có biểu tượng + `aria-label` *Đọc lại nhân viên*, 44 px, tắt khi đang đọc, đọc lại mọi nguồn của trang chính. Nguồn
  lỗi bày theo câu 3 của NV2-01. Test.
- A2 — Bốn ô lọc `BoChonLocCham` *Tất cả · Có đi làm · Chưa tick · Cần chú ý*, mỗi ô có số người (FE đếm người, không phải
  tiền), `aria-pressed`, lọc chỉ trên màn; nguồn ô công lỗi thì số *Có đi làm* / *Chưa tick* là `–` và không lọc đoán. Test
  từng ô.
- A3 — Dòng *Vai: …* giữ phân bổ vai hôm nay (bốn vai trạm, *Chưa có tài khoản: N*; tài khoản lỗi thì *Vai: Chưa đọc được*) và
  câu *Ô công do chủ quán tick, không phải số người đang ở quán.* Test.
- A4 — `ChuyenDangXem` *Danh sách · Thẻ · Gọn*, mặc định theo câu 5. Mỗi người: chữ đầu tên, tên, vai, nhãn hình + chữ **chỉ khi
  có chuyện** (*N quá hạn*, *Cần đào tạo*, *Đã khoá*, *Ô công đã huỷ*); bên phải trạng thái ô công hôm nay (*Chưa tick* ·
  *✓ HH:MM* · *Có*). Chạm tên mở hồ sơ theo `?nguoi=` như cũ (`aria-label` *Xem hồ sơ {tên}*). Ba dạng cùng số người, cùng nhãn.
  Test.
- A5 — Bỏ `TongQuanNhanVien` (bốn `OSoTong`), bảng tám cột, sáu cặp `dt/dd` và việc đọc đánh giá gần nhất từng người ở trang
  chính. Ca của thẻ số dời sang ô lọc và đầu trang (nguồn lỗi *Chưa đọc được* không thành 0, giữ bản cũ kèm mốc, lỗi tài khoản
  vẫn giữ tổng người), không xoá. Dòng §2 sửa cùng bước.
- A6 — Ax-1…Ax-3.

**Bàn giao (2026-12-23).** Claude làm (Codex hết hạn mức), worktree `../lean_wt/NV2`, nhánh `NV2`; chưa duyệt độc lập. A1–A5 có test ở
`nhan-vien-danh-sach.test.tsx` (khối *NV2-02*), `nhan-vien-viec.test.tsx`, `nhan-vien-nhin-gon.test.tsx`; ca *NV-11 — cột Đánh giá gần nhất*
để `it.skip`, NV2-04 dựng lại thành tóm tắt mục. Ax-2/Ax-3 chưa chạy (chưa dựng trang thật từ worktree), dồn sang NV2-09.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** `fe/src/app/chu-quan/_components/nhan-vien.tsx`, `nhan-vien-danh-sach.tsx`,
`nhan-vien-hien-thi.ts`, `fe/src/app/chu-quan/nhan-vien/`, dòng §2 của màn.

<a id="nv2-03"></a>
## NV2-03 — Nút công ở mỗi dòng và ngăn ô công hôm nay

**Vì sao.** Việc hằng ngày của chủ quán trên trang này là tick công; hôm nay phải mở hồ sơ rồi tìm ngày trong 31 dòng.

**Acceptance.**
- A1 — Nút công bên phải mỗi dòng (mọi dạng): chưa tick là *Tick* (`aria-label` *Tick có đi làm {tên} hôm nay*), đã tick là
  *✓ HH:MM* hoặc *Có* khi không ghi giờ; 44 px; mở `NganDay` *Ô công* (`OCongHomNay`). Test.
- A2 — Ngăn tick: tiêu đề *{tên} · hôm nay*, ô *Giờ đến (tuỳ chọn)* + câu *Giờ Việt Nam (GMT+7). Có thể để trống.*, nút
  *Bây giờ* theo câu 8, nút *Tick có đi làm*. Gửi **một** `POST /attendance-days` cho hôm nay, giờ ghép `+07:00` hoặc không giờ;
  bấm lặp không gửi hai lần; `field` vào ô; mất phản hồi báo chưa rõ, không gửi lại ngầm; ghi xong invalidate tiền tố
  `attendance-days`, đóng ngăn, `role="status"` *Đã tick có đi làm.*, focus về nút công của đúng dòng. Test.
- A3 — Ngăn huỷ (ô đã tick): giờ đến, câu *Muốn sửa giờ đến, hãy huỷ ô công rồi tick lại.*, ô *Ghi chú huỷ (bắt buộc)*; trống thì
  báo tại ô, không gửi; gửi **một** `…/cancellation`; sau ghi như A2. Test.
- A4 — Form tick và huỷ là **một** bản dùng chung với lịch tháng (tách thân từ `TickChamCong` · `HuyChamCong`), không chép hai
  bản. Ca của `nhan-vien-cham-cong.test.tsx` giữ.
- A5 — Ax-1…Ax-3.

**Bàn giao (2026-12-23).** Claude, worktree `../lean_wt/NV2`; chưa duyệt độc lập. Mới: `nhan-vien-o-cong.tsx` (`NutOCong`, nhận ngày bất kỳ để
NV2-05 dùng lại); `FormHuyCong` tách từ `HuyChamCong`. Test: khối *NV2-03* ở `nhan-vien-danh-sach.test.tsx`. Hộp huỷ ở lịch tháng
thôi chặn đóng khi đang gửi (nút đã tắt trong lúc gửi).

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như NV2-02, thêm `nhan-vien-cham-cong-form.tsx`,
`nhan-vien-cham-cong-du-lieu.ts`.

<a id="nv2-04"></a>
## NV2-04 — Hồ sơ thành ngăn: ô công hôm nay, tám mục có tóm tắt, mục trượt vào

**Vì sao.** Hồ sơ hôm nay chèn giữa trang, chín phần nối nhau làm trang cao khoảng 16.500 px ở 390 px. v2 gói vào một ngăn,
mỗi phần một dòng có tóm tắt, chạm mới mở.

**Acceptance.**
- A1 — Chạm tên mở `NganDay` cao *{tên}*, dòng phụ vai · đã làm bao lâu. Đóng (nút *Đóng*, nền tối, Esc) xoá `?nguoi=` theo câu 1
  và trả focus về dòng người ấy. Mở trang với `?nguoi=` hợp lệ thì ngăn mở sẵn; giá trị lạ báo ở trang chính, không mở ngăn. Test.
- A2 — Đầu thân ngăn là thẻ ô công hôm nay (trạng thái + *Tick* hay *Huỷ ô công*), mở ngăn của NV2-03 chồng lên hồ sơ. Test.
- A3 — Tám dòng mục theo thứ tự v2, mỗi dòng một nút 44 px có tên + một dòng tóm tắt: *Chấm công* (số ngày có công tháng này,
  số ô đã huỷ — FE đếm ô), *Đánh giá của chủ quán* (mức gần nhất và kỳ, hay *Chưa có đánh giá*), *Việc được giao* (N đang giao
  · M quá hạn), *Đào tạo*, *Tiền công* (nhịp trả · N dòng trong kỳ — không tổng tiền), *Số máy đếm hôm nay*, *Ghi chú của chủ
  quán* (N ghi chú), *Thông tin* (ngày bắt đầu · đã làm bao lâu, hay *chưa nhập*). Nguồn lỗi thì tóm tắt *Chưa đọc được*, không
  đoán. Không thêm đường đọc so với hồ sơ hôm nay. Test.
- A4 — Chạm mục: phần mục trượt vào từ phải **trong cùng ngăn**, đầu có nút quay lại 44 px và tiêu đề mục nhận focus; nội dung
  là khối hôm nay dời nguyên (`ThongTinNhanVien` + `SuaNgayBatDau`, `ChamCongThang`, `DanhGiaChuQuan`, `ViecDuocGiao`,
  `DaoTaoNguoi`, `TienCong`, `SoMayDem`, `GhiChuChuQuan`) — không đổi chữ, luật, đường đọc. Quay lại (nút, hoặc Esc khi đang ở
  mục) về danh mục, focus về dòng mục vừa mở; Esc lần nữa mới đóng ngăn. `prefers-reduced-motion` thì không trượt. Test.
- A5 — Bỏ `Card` hồ sơ chèn trang và nút *Đóng hồ sơ*; ca *tiêu đề hồ sơ nhận focus khi đổi người* dời thành focus vào ngăn;
  ca `?nguoi=` giữ. Thiếu gì ở `NganDay` thì theo cách đọc 3.
- A6 — Ax-1…Ax-3.

**Bàn giao (2026-12-23).** Claude, worktree `../lean_wt/NV2`; chưa duyệt độc lập. `nhan-vien-ho-so.tsx` mới; ngăn có `key` theo người nên đổi
người mở lại danh mục. Lệch có lý do: tóm tắt *Tiền công* là câu cố định (không đọc sổ chỉ để đếm dòng). Test: ca *NV2-04* ở
`nhan-vien-danh-sach.test.tsx`, `nhan-vien-viec.test.tsx`, `nhan-vien-danh-gia.test.tsx` (thay ca cột cũ); helper của
`nhan-vien-cham-cong.test.tsx` mở mục *Chấm công* và bỏ lượt đọc của dòng tóm tắt khỏi bộ đếm.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như NV2-02, thêm `fe/src/components/shared/ngan-day.tsx` và test của nó nếu
cần, dòng §4 `NganDay`.

<a id="nv2-05"></a>
## NV2-05 — Lịch tháng bảy cột trong mục *Chấm công*

**Vì sao.** Danh sách 31 dòng là phần dài nhất của hồ sơ; lưới bảy cột cho thấy cả tháng trong một màn và chạm ngày là tick
hay huỷ.

**Chờ.** NV2-01 câu 6.

**Acceptance.**
- A1 — Lưới bảy cột *T2 … CN* ở mọi bề rộng; mỗi ngày một nút ≥ 44 px có số ngày và dấu hình + chữ, tên đọc *Ngày dd/mm: có đi
  làm HH:MM* / *ô đã huỷ* / *chưa ghi nhận*; hôm nay `aria-current="date"`; ngày tương lai tắt. Test.
- A2 — Chạm ngày mở ngăn ô công của NV2-03 cho ngày ấy: chưa có ô sống thì tick (không nút *Bây giờ* nếu không phải hôm nay),
  có ô sống thì xem và huỷ; ô đã huỷ của ngày hiện trong ngăn (ghi chú, người huỷ), ô sống trước. Đóng ngăn thì focus về nút
  ngày. Test.
- A3 — *Tháng trước* · *Tháng sau* giữ `?thang=` và `?nguoi=`, focus ở lại nút điều hướng (hay nút còn bật nếu nút ấy tắt);
  câu *Muốn sửa giờ đến, hãy huỷ ô công rồi tick lại.* và nút đọc lại chấm công giữ. Test.
- A4 — Bỏ danh sách 31 dòng và bảng từ `sm` của `ChamCongThang`; ca dời (không tick tương lai, `+07:00`, `field`, lỗi đọc lại
  sau ghi), không xoá. Dòng §4 `DongDanhSachDiDong` bỏ *Lịch chấm công tháng* khỏi nơi dùng.
- A5 — Ax-1…Ax-3.

**Bàn giao (2026-12-23).** Claude làm (Codex hết hạn mức), worktree `../lean_wt/NV2`; chưa duyệt độc lập. `NutOCong` nhận thêm `huy` (ô đã
huỷ của ngày) và `nut` (cách bày nút) nên lịch tháng, danh sách và hồ sơ dùng một ngăn; `HuyChamCong` (hộp `Dialog`) bỏ. Test: 30 ca ở
`nhan-vien-cham-cong.test.tsx`, ca *NV2-05* ở `nhan-vien-nhin-gon.test.tsx` và `nhan-vien-danh-sach.test.tsx`. Sửa kèm hai lỗi trình duyệt thật
mới thấy: nền tối của nút `outline` đè màu ô có công; dòng mục *Việc được giao* của NV2-04 lồng nút *Đọc lại* trong nút. Ax-2/Ax-3 chạy
bằng Playwright với API giả (`../lean_wt/_claude_logs/NV2/chung.mjs`): 390 px sáng/tối và 1280 px không cuộn ngang, không nút < 44 px,
đóng ngăn focus về nút ngày.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như NV2-03, thêm `nhan-vien-cham-cong.tsx`, dòng §4 `DongDanhSachDiDong`.

<a id="nv2-06"></a>
## NV2-06 — Form và xác nhận của hồ sơ thành ngăn

**Vì sao.** v2 dùng một kiểu ngăn cho mọi form; hộp giữa màn hôm nay đè lên ngăn hồ sơ trông như hai kiểu khác nhau.

**Acceptance.**
- A1 — Thêm và sửa đánh giá, thêm ghi chú (`HopThoaiNhanVien`) mở `NganDay` chồng lên ngăn hồ sơ, chân ngăn hai nút; giữ kỳ, ba
  mức không điểm, *Nhận xét (tuỳ chọn)*, lời lỗi theo mã. Đóng thì focus về nút đã mở. Test.
- A2 — Ẩn đánh giá, ẩn ghi chú (`FormAnNhanVien`) thành ngăn xác nhận `role="alertdialog"`: *Mục này sẽ ẩn khỏi danh sách, nội
  dung vẫn được giữ.* + *Xác nhận ẩn*; ẩn từ trong form sửa thì xong đóng cả form, focus về mục. Test.
- A3 — Sửa ngày bắt đầu (`SuaNgayBatDau`) thành ngăn form: ngày hoặc để trống, backend xét ngày tương lai. Test.
- A4 — Không đổi cửa, khoá đọc, lời lỗi; ca của `nhan-vien-danh-gia.test.tsx`, `nhan-vien-ghi-chu.test.tsx`,
  `nhan-vien-ngay-bat-dau.test.tsx` giữ, chỉ đổi cách tìm hộp.
- A5 — Ax-1…Ax-3.

**Bàn giao (2026-12-23).** Claude, worktree `../lean_wt/NV2`; chưa duyệt độc lập. `HopThoaiNhanVien` thay bằng `NganFormNhanVien` và
`NganAnNhanVien`; `FormMenu` thêm `trongNgan` · `nutDong` (trang khác không đổi); `NganDay` thêm `role` · `focusThay`. Ẩn đánh giá đi từ trong
ngăn sửa như v2 (A2), nên mỗi dòng đánh giá còn một nút *Sửa*. Nút đóng ở xác nhận là *Giữ lại*, ở huỷ công là *Giữ ô công* (chữ của v2).
Test mới đỏ 15 ca trên code cũ, nay 195 ca của màn xanh. Đo thấy và sửa: ngăn hồ sơ NV2-04 thiếu lớp vùng chạm nên nút kỳ, *Đọc lại* cao
32 px. Ax-2/Ax-3: 390 px sáng/tối và 1280 px không cuộn ngang, không nút < 44 px, Esc từng bậc trả focus đúng nút.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như NV2-02, thêm `nhan-vien-danh-gia-chung.tsx`, `nhan-vien-danh-gia.tsx`,
`nhan-vien-ghi-chu.tsx`, `nhan-vien-ngay-bat-dau.tsx`.

<a id="nv2-07"></a>
## NV2-07 — Tài khoản thành một dòng và một ngăn

**Vì sao.** Bốn nhóm tài khoản trải ở cuối trang; việc thật sự cần làm (duyệt người mới) đã có ở *Cần xử lý*.

**Acceptance.**
- A1 — Trang chính có dòng *Tài khoản đăng nhập* (nút 44 px) với tóm tắt *N chờ duyệt · N đang làm · N đã khoá* (FE đếm); lỗi
  đọc thì *Chưa đọc được danh sách tài khoản*, không thành 0. Test.
- A2 — Ngăn cao *Tài khoản đăng nhập*: bốn nút nhóm theo `nhomTaiKhoan`, mỗi nút chữ + số, `aria-pressed`; mặc định nhóm *Chờ
  duyệt* nếu có, không thì *Đang làm*. Mỗi dòng tên, vai và **một** việc chính: chờ duyệt *Từ chối* + *Duyệt*; đang làm *Khoá*
  (không có ở chính mình); đã khoá *Mở lại*; đã từ chối không nút. Test.
- A3 — *Duyệt* mở ngăn form: *Vai* (bốn vai trạm) + *Người trong quán* (*Tạo người mới* hay người chưa có tài khoản từ
  `GET /people`), thiếu vai báo tại ô; *Từ chối* và *Khoá* mở ngăn xác nhận với câu hiện có; *Mở lại* mở form mật khẩu tạm,
  `password_too_short` vào ô; sau ghi đọc lại `accounts` + `people`; `account_not_*` hiện *Trạng thái tài khoản đã đổi. Đã đọc
  lại danh sách.* Mọi ca của tài khoản ở `nhan-vien.test.tsx` giữ. Test.
- A4 — Bỏ khối `TaiKhoanNhanVien` cuối trang và `id="tai-khoan"`. Không bày mật khẩu, không xoá. Đóng ngăn thì focus về nút đã
  mở; nút ấy biến mất sau ghi thì về nút đầu tiên còn trong ngăn.
- A5 — Ax-1…Ax-3.

**Bàn giao (2026-12-23).** Claude, worktree `../lean_wt/NV2`; chưa duyệt độc lập. `TaiKhoanNhanVien` là dòng + ngăn, `DongTaiKhoan` mỗi việc
một `NganDay`. Ca cũ của `nhan-vien.test.tsx` giữ điều kiện kiểm, chỉ đổi đường tới nút (mở ngăn, chọn nhóm) và *Huỷ* thành *Giữ lại* ở hỏi
lại; ba ca danh sách đổi theo cách bày (tên nhóm là nút, tên tài khoản là `h3`). Thêm 6 ca *NV2-07*. *Nút đầu tiên còn trong ngăn* (A4) đọc là
nút đầu của thân ngăn (nhóm *Chờ duyệt*), không phải nút *Đóng*. Sửa kèm: giờ của bản đọc trước nay theo giờ Việt Nam. Test đỏ 34 ca trên
code cũ, nay 201 ca của màn xanh. Ax-2/Ax-3: 390 px sáng/tối và 1280 px không cuộn ngang, không nút < 44 px.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như NV2-02, thêm `nhan-vien-tai-khoan.tsx`, `du-lieu-nhan-vien.ts`.

<a id="nv2-08"></a>
## NV2-08 — Khối *Cần xử lý*

**Vì sao.** ADR-152 điểm 1: việc trước số. v2 gom mọi việc đang chờ chủ quán vào một khối đầu trang, chạm là mở đúng ngăn.

**Chờ.** NV2-01 câu 4.

**Acceptance.**
- A1 — `ViecCanXuLy` dưới đầu trang, trước *Người làm*, chỉ hiện khi có việc; mỗi việc một nút 44 px: *N tài khoản chờ duyệt* →
  ngăn tài khoản ở nhóm *Chờ duyệt*; *{tên} · N việc quá hạn* → ngăn hồ sơ người ấy ở mục *Việc được giao*. Test.
- A2 — Nguồn lỗi không suy thành *không có việc*: tài khoản hay việc lỗi thì báo ở `Alert` đầu trang (câu 3), khối không nói
  *0*. Test.
- A3 — Bỏ đoạn *N tài khoản chờ duyệt.* và link `#tai-khoan`. Đóng ngăn thì focus về nút ở *Cần xử lý*; nút đã biến mất (đã xử lý
  hết) thì về tiêu đề *Người làm*. Test.
- A4 — Ax-1…Ax-3.

**Bàn giao (2026-12-23).** Claude, worktree `../lean_wt/NV2`; chưa duyệt độc lập. Khối ở `nhan-vien-can-xu-ly.tsx`; hàm đếm `demQuaHan` ở
`nhan-vien-viec.tsx` dùng chung với ô lọc và nhãn. Nguồn đọc lại lỗi thì khối giữ việc của bản đọc trước (ô lọc vẫn `–` như NV2-02). Khác
v2 có lý do: mỗi người quá hạn một dòng có số việc, không mỗi việc một dòng (NV2-01 câu 4). Test mới `nhan-vien-can-xu-ly.test.tsx` 8 ca; ca
*NV-15 — việc trước số* giữ. 209 ca của màn xanh.

**Ai làm.** Codex làm, Claude duyệt; L1. **Scope.** như NV2-02.

<a id="nv2-09"></a>
## NV2-09 — Nghiệm thu trang so với v2

**Acceptance.**
- A1 — Claude chụp trang thật và [v2][v2] với dữ liệu tương đương ở 390 px sáng/tối, có và không có việc chờ, mất kết nối, một
  nguồn lỗi, mọi ngăn; thêm một ảnh màn rộng theo câu 7. Mỗi khác biệt có lý do ở dòng §2 hoặc thành bước sửa.
- A2 — `grep` không còn `TongQuanNhanVien`, `OSoTong`, `cotGiua`, `Đóng hồ sơ`, `id="tai-khoan"`, `href="#tai-khoan"`; không còn
  lớp hay hàm chết của khối đã bỏ.
- A3 — Dòng `/chu-quan/nhan-vien` của [01-khung-fe.md][khung] §1 và §2 không còn câu nói về khối đã bỏ; checklist `fe-nhat-quan`
  L1–L10, U1–U9 ghi đạt/lệch kèm bằng chứng.
- A4 — Sổ này chuyển sang `work/backlog_done/` và dòng §2 của `CLAUDE.md` đổi đường dẫn cùng lượt.

**Bàn giao (2026-12-23).** Claude, worktree `../lean_wt/NV2`; chưa duyệt độc lập (Codex hết hạn mức tới 2027-01-10). Cách đo: trang thật từ
`next dev` của worktree, API giả ở trình duyệt, Playwright (`../lean_wt/_claude_logs/NV2/chung.mjs`, `nv2-05.mjs`…`nv2-09.mjs`, ảnh ở `anh/`).

- **A1.** 34 tình huống: có việc, không việc, mất kết nối, một nguồn lỗi, ba dạng xem, ngăn hồ sơ và tám mục, mỗi thứ sáng và tối ở 390 px; trang
  chính ở 1280 px. Không cuộn ngang, không điều khiển < 44 px, 25 lần Tab không ra khỏi ngăn. Khác v2 đã **sửa**: ô lọc một hàng bốn ô số trên
  chữ dưới, nhãn có màu, nút đã tick viền xanh, chữ đầu hai tiếng, biểu tượng tám mục, *Gọn* chia hai nhóm, kẻ thừa trên tiêu đề mục. Khác v2
  **có lý do**: ghi ở dòng §2 của màn. Sửa kèm: tick làm dòng đổi nhóm hay rời ô lọc thì focus theo người ấy, không còn thì về *Người làm*.
- **A2.** `grep` sạch `TongQuanNhanVien`, `OSoTong`, `cotGiua`, `Đóng hồ sơ`, `id="tai-khoan"`, `href="#tai-khoan"` trong code (một ca test còn nhắc
  neo cũ để giữ nó không quay lại); bỏ hàm chết `useDanhGiaGanNhat`; `HuyChamCong`, `HopThoaiNhanVien`, `OViecNhanVien` đã bỏ ở NV2-05, NV2-06.
- **A3.** Checklist `fe-nhat-quan`: L1 đạt (không thêm khoá đọc). L2 đạt (ca `field`, `account_not_*`). L3 đạt (chỉ đếm người, ô, việc;
  `check-fe-rules` xanh). L4 đạt (ca bấm lặp, mất phản hồi). L5 đạt (chỉ invalidate; ca đọc lại lỗi sau ghi). L6 đạt. L7 đạt trên bộ giả mất mạng,
  chưa thử rút mạng thật. L8 đạt (`+07:00`, ngày Việt Nam; giờ bản đọc trước của tài khoản nay theo giờ Việt Nam). L9, L10 đạt (không đổi cửa, hợp
  đồng). U1 đạt (`NganDay`, `BoChonLocCham`, `ChuyenDangXem`, `ThanhHanhDongDay`). U2 đạt; dòng mở ngăn là `<button>` thường như dòng mục NV2-04.
  U3, U4 đạt (không CSS riêng, chỉ token). U5 đạt. U6 đạt (`alertdialog`, focus về nút mở). U7 không đổi. U8, U9 đạt (đo ở A1).
- **A4.** Sổ này chuyển sang `work/backlog_done/`, dòng §2 của `CLAUDE.md`, ADR-172 và `work/backlog.md` trỏ đường mới.
- **Còn lại.** Duyệt độc lập NV2-02…NV2-09. Thử tay trên điện thoại thật với backend thật. Lúc mất mạng, `loiNhanVien` ghép câu của lệnh ghi
  (*Chưa xác nhận được kết quả…*) vào lỗi đọc, lặp cho từng nguồn; chữ có từ NV-09, lane này không đổi.

**Ai làm.** Claude; L1.

[↑ đầu file](#top)

[v2]: ../../docs/product/4-fe/thiet_ke/styke/nhan-vien-ui-ux-pro-max-v2.html
[v1]: ../../docs/product/4-fe/thiet_ke/styke/nhan-vien-ui-ux-pro-max.html
[khung]: ../../docs/product/4-fe/01-khung-fe.md
[api]: ../../docs/product/3-be/openapi.yaml
[adr]: ../../docs/decisions.md
