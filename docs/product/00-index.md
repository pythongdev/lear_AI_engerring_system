# Product — mục lục

Hành vi nghiệp vụ của sản phẩm, cắt theo **pha** ở tầng ngoài và **mảng** ở tầng trong
(`docs/decisions.md` **ADR-014**).

> **File này không sở hữu sự thật nào.** Nó chỉ đường và ghi luật viết. Không một con số, một
> luật nghiệp vụ hay một tên trạng thái nào được chép về đây — chép là thành bản copy thứ hai,
> đúng `work/findings.md` **F-001**. **Sự thật đọc ở file của nó.**

## Sáu pha

| Pha | Thư mục | Tình trạng |
|---|---|---|
| 0 — BA (nghiệp vụ) | `0-ba/` | **đang mở** — xem bảng dưới |
| 1 — System design | [`1-system-design/`](1-system-design/architecture.md) | **đang mở** — xem bảng dưới |
| 2 — Database | [`2-db/`](2-db/01-quy-uoc-du-lieu.md) | **đang mở** — xem bảng dưới (mở 2026-09-26, `P2-03`) |
| 3 — Backend | [`3-be/`](3-be/01-hop-dong-api.md) | **đang mở** — xem bảng dưới (mở 2026-10-06, `P3-04`); [kế hoạch pha 3](../../master_plan/BE_master_plan_banh_cuon_ba_thanh.md) (ADR-076) |
| 4 — Frontend | [`4-fe/`](4-fe/01-khung-fe.md) | **đang mở** — xem bảng dưới (mở 2026-10-13, `P4-02`); [kế hoạch pha 4](../../master_plan/FE_master_plan_banh_cuon_ba_thanh.md) (ADR-101) |
| 5 — Deploy | `5-deploy/` | **chưa mở** |

Thư mục của pha **5** chưa tồn tại và cố ý chưa tồn tại: nó ra đời cùng dòng nội dung đầu tiên
của pha ấy, không sớm hơn. Một file "chưa có gì" là tài liệu nghi lễ (`CLAUDE.md` §3.8), và một
thư mục rỗng không gỡ được dòng nào cho ai.

**Thứ tự việc của pha 2** — mười bốn bước `P2-01`…`P2-14`, mức của từng bước, đầu ra kiểm chứng
được và cổng sang pha 3 — ở `master_plan/DB_master_plan_banh_cuon_ba_thanh.md` (viết 2026-09-20,
`docs/decisions.md` **ADR-049**). Kế hoạch ấy **không sở hữu sự thật nào**; thư mục `2-db/` mở ở
bước `P2-03`, lượt viết dòng nội dung đầu tiên (2026-09-26).

**Lược đồ của mảng admin** — mười sáu bước `P2A-01`…`P2A-16` (bảy bước cuối thêm 2026-10-14), chỉ cho phần đã đủ lời chủ quán — có
thứ tự và cổng ở `master_plan/AD_DB_master_plan_banh_cuon_ba_thanh.md` (viết 2026-09-30,
`docs/decisions.md` **ADR-068**). Kế hoạch ấy cũng **không sở hữu sự thật nào**; file lát của nó
ra đời ở từng bước, trong `2-db/`.

## Pha 0 — BA

**Mảng bán hàng** — [`0-ba/ban-hang/`](0-ba/ban-hang/01-actors-pham-vi.md)

| Mục | File |
|---|---|
| §1 Actor và phạm vi hệ thống | [01-actors-pham-vi.md](0-ba/ban-hang/01-actors-pham-vi.md) |
| §2 Kênh bán | [02-kenh-ban.md](0-ba/ban-hang/02-kenh-ban.md) |
| §3 Bốn lát cắt nghiệp vụ | [03-lat-cat.md](0-ba/ban-hang/03-lat-cat.md) |
| §4 Giá và thanh toán | [04-gia-thanh-toan.md](0-ba/ban-hang/04-gia-thanh-toan.md) |
| §5 Vòng đời nghiệp vụ | [05-vong-doi.md](0-ba/ban-hang/05-vong-doi.md) |
| §6 Ngoại lệ | [06-ngoai-le.md](0-ba/ban-hang/06-ngoai-le.md) |
| §7 Phạm vi MVP | [07-pham-vi-mvp.md](0-ba/ban-hang/07-pham-vi-mvp.md) |
| §8 Scenario nghiệm thu BA | [08-scenario.md](0-ba/ban-hang/08-scenario.md) |

**Mảng quản trị (admin)** — [`0-ba/admin/`](0-ba/admin/01-ranh-gioi.md)

| Mục | File |
|---|---|
| §1.6 Ranh giới của mảng admin | [01-ranh-gioi.md](0-ba/admin/01-ranh-gioi.md) |

## Pha 1 — System design

| Nội dung | File |
|---|---|
| §1–§14 — cấu trúc hệ thống, ba mặt, quyền, tiền, nợ, mảng admin | [1-system-design/architecture.md](1-system-design/architecture.md) |
| Ranh giới hệ thống — actor (trỏ pha 0) · **phụ thuộc ngoài** · **đường suy giảm** của từng phụ thuộc | [1-system-design/01-ranh-gioi-he-thong.md](1-system-design/01-ranh-gioi-he-thong.md) |
| Thời gian — định nghĩa **một ngày bán** cho mọi phép cộng tiền · **mốc tính tiền** của từng việc · **nguồn thời gian** | [1-system-design/02-thoi-gian-ngay-ban.md](1-system-design/02-thoi-gian-ngay-ban.md) |
| Bảo vệ invariant — **tầng** giữ từng mệnh đề `I-0xx` và **phép đối chiếu** bắt nó khi hỏng (một file, sáu chủ: P1-04 · P1-05 · P1-06 · P1-13 · P1-14, và §5 — nhóm QUẢN TRỊ — của P2A-01) | [1-system-design/03-bao-ve-invariant.md](1-system-design/03-bao-ve-invariant.md) |
| Yêu cầu hình dạng dữ liệu — mỗi chỗ thiếu ở [`architecture.md`](1-system-design/architecture.md) §8 một câu *phải ghi lại được X* / *phải không thể xảy ra Y*, cộng nợ · vết · trực trạm · mốc tính tiền (P1-07) · §9 — yêu cầu của mảng admin đã đủ luật, `YC-26`…`YC-33` (P2A-01) | [1-system-design/04-yeu-cau-du-lieu.md](1-system-design/04-yeu-cau-du-lieu.md) |
| Realtime và đường dự phòng — **đường đẩy** · **đường kéo** tự chạy · **bốn ràng buộc kiến trúc** `RB-1`…`RB-4` mỗi cái một **dấu hiệu đo được** · hệ thống dựa vào cái gì để nói *quán đang mất kết nối* (P1-08) | [1-system-design/05-realtime-va-du-phong.md](1-system-design/05-realtime-va-du-phong.md) |
| Sổ rủi ro — **chín rủi ro** `RR-1`…`RR-9`, mỗi rủi ro một **cơ chế chặn đã viết ra ở một mục pha 1** (hoặc một dòng ⛔ *chưa có cơ chế*), **người chịu** và **dấu hiệu nó đang xảy ra** (P1-10) | [1-system-design/06-so-rui-ro.md](1-system-design/06-so-rui-ro.md) |
| Cổng chất lượng pha 1 — **biên bản lượt diễn** ba scenario nghiệm thu BA qua thiết kế (mỗi bước trỏ vào cơ chế giữ nó, hoặc một mã `F-XXX`), tiền cộng lại từ nhà thật, và **mười ô cổng sang pha 2** đã ký kèm bằng chứng (P1-11) | [1-system-design/07-cong-chat-luong-pha-1.md](1-system-design/07-cong-chat-luong-pha-1.md) |

Đây là **đặc tả, không phải mã**: nó nói *cái gì phải đúng* và *ai được ghi cái gì*, không nói tên
hàm, tên file hay thư viện. **Số mục §1–§14 không đánh lại** — `docs/decisions.md` ADR-012 (mục
*Nợ* = §12) và ADR-013 (mục *admin* = §14) gọi tên mục bằng số ấy.

**Thứ tự việc còn lại của pha 1 ở `master_plan/SD_master_plan_banh_cuon_ba_thanh.md`** — kế hoạch
pha 1, viết 2026-09-03 (`docs/decisions.md` **ADR-033**). Nó giữ mười bốn bước `P1-01`…`P1-14`,
chỗ đang bị chặn và cổng sang pha 2; nó **không sở hữu sự thật nào**, và trạng thái từng bước đọc ở
`work/backlog.md`. Đầu ra của mỗi bước vào một **file mới** trong thư mục này, một chủ đề một file,
kèm một dòng vào bảng trên trong cùng thay đổi (mục *Luật ghi* dưới đây).

`master_plan/phase_1_system_design_banh_cuon_ba_thanh.md` là **bản nháp pha 1 và không sở hữu gì**;
nó ở lại `master_plan/` (ADR-014, khối *SỬA ĐỔI 2026-09-03*). Đừng đọc nó như một owner. Nó dùng
`SD-01`…`SD-10` làm mã task **và** `SD-01`…`SD-07` làm mã quyết định, nên kế hoạch pha 1 cố ý dùng
tiền tố khác — `P1-XX` (ADR-033).

## Pha 2 — Database

| Nội dung | File |
|---|---|
| Quy ước dữ liệu — **cất bằng gì**: đặt tên · khoá · tiền · mốc và múi giờ · trạng thái · không xoá cứng · văn bản và định danh; mỗi quy ước một mã `QD-XX`, một hậu quả nếu làm khác và một phép kiểm (P2-03) | [2-db/01-quy-uoc-du-lieu.md](2-db/01-quy-uoc-du-lieu.md) |
| Lược đồ lát bán hàng lõi — bàn · phiên bàn · bàn của phiên · đơn · dòng đơn · dấu *đem về*: ý định, lý do và ánh xạ `I-001` `I-002` `I-003` `I-006` `I-007` `I-016` `I-017` `YC-05`; tên · kiểu · ràng buộc ở file migration (P2-04, ADR-053 luật 2) | [2-db/02-luoc-do-ban-hang.md](2-db/02-luoc-do-ban-hang.md) |
| Lược đồ lát menu · giá · ảnh chụp giá lúc đặt — thành phần có giá · suất bán · nhóm tuỳ chọn dùng chung · luật *Lượng nhân* theo tập · ảnh chụp giá, tên, thành phần, tuỳ chọn trên dòng đơn: ý định, lý do và ánh xạ `I-009` `I-010` `I-011` `I-013`; tên · kiểu · ràng buộc ở file migration (P2-05, ADR-053 luật 2) | [2-db/03-luoc-do-menu-gia.md](2-db/03-luoc-do-menu-gia.md) |
| Lược đồ lát đường tiền — hoá đơn (lần đóng một đơn vị tính tiền) · thu chia phương thức · nợ và thu nợ · hoàn tiền · khoản trả trước và chuỗi số dư của nó · tiền đầu két: ý định, lý do và ánh xạ `I-005` `I-012` `I-014` `I-015` `I-021` `YC-01` `YC-02` `YC-09` `YC-10` `YC-11` `YC-19` `YC-23`; thay thế `1-system-design/architecture.md` §12.3; tên · kiểu · ràng buộc ở file migration (P2-06, ADR-053 luật 2) | [2-db/04-luoc-do-duong-tien.md](2-db/04-luoc-do-duong-tien.md) |
| Lược đồ lát sản xuất theo mẻ — trạm của thành phần · việc trạm một dòng một đơn vị · mẻ (một lần bấm *đã làm xong*) và lần lùi mẻ · thứ mẻ đã làm, phần của từng bàn · lần chuyển phần đã làm của đơn huỷ sang bàn khác; không ô tổng nào: ý định, lý do và ánh xạ `I-004` `I-019` `I-020` `YC-06` `YC-07`; `S-5` · `S-6` là ô trống có mã; tên · kiểu · ràng buộc ở file migration (P2-07, ADR-053 luật 2) | [2-db/05-luoc-do-san-xuat.md](2-db/05-luoc-do-san-xuat.md) |
| Lược đồ lát người · chỗ đứng theo thời điểm · vết — người và cờ chủ quán · khoảng trực quầy (ai vào, ai ra, lúc nào) · *ai bấm* bắt buộc trên thao tác chạm tiền, mẻ, lần chuyển, mã QR · vết cập nhật bản trước / bản sau / lý do / người sửa (chế độ nghiêm từ bước 20, T-138, ADR-092) · ai ghép bàn · sổ giấy và lượt nhập bù: ý định, lý do và ánh xạ `I-012` `I-018` `YC-04` `YC-08` `YC-12`…`YC-17`; tên · kiểu · ràng buộc ở file migration (P2-08, ADR-053 luật 2) | [2-db/06-luoc-do-nguoi-va-vet.md](2-db/06-luoc-do-nguoi-va-vet.md) |
| Lược đồ lát sổ nguyên liệu — danh mục hàng mua vào · từng con số ngày và người nhập · tổng và hiệu số đọc từ con số ngày: ý định, lý do và ánh xạ `I-025` · `I-026` · `YC-26`…`YC-29`; tên · kiểu · ràng buộc ở file migration (P2A-02, ADR-071, ADR-053 luật 2) | [2-db/12-luoc-do-nguyen-lieu.md](2-db/12-luoc-do-nguyen-lieu.md) |
| Lược đồ lát chấm công — một ô có đi làm của một người một ngày, người tick và lúc tick · huỷ một ô tick nhầm: ai huỷ, lúc huỷ, ghi chú, ô ở lại: ý định, lý do và ánh xạ `I-027` · `YC-30`; tên · kiểu · ràng buộc ở file migration (P2A-03, ADR-072, ADR-053 luật 2) | [2-db/13-luoc-do-cham-cong.md](2-db/13-luoc-do-cham-cong.md) |
| Lược đồ lát giao việc — việc có người nhận, sự kiện xong/bỏ đánh dấu, sửa có vết và ẩn: ý định, lý do và ánh xạ `I-030` · `YC-35` (P2A-11, ADR-105) | [2-db/16-luoc-do-giao-viec.md](2-db/16-luoc-do-giao-viec.md) |
| Lược đồ lát đào tạo — hướng dẫn chữ · ảnh · video gắn việc, ghi nhận về người, sửa có vết và ẩn: ý định, lý do và ánh xạ `I-031` · `YC-36` (P2A-12, ADR-107) | [2-db/17-luoc-do-dao-tao.md](2-db/17-luoc-do-dao-tao.md) |
| Lược đồ danh mục món và combo — xếp món, giá riêng, sửa có vết và ẩn; ánh xạ `I-032` · `YC-37` (P2A-13, ADR-108) | [2-db/18-luoc-do-danh-muc-combo.md](2-db/18-luoc-do-danh-muc-combo.md) |
| Lược đồ tài khoản đăng nhập — tài khoản, bản mật khẩu, phiên và mã đặt lại; I-033 · YC-38 (P2A-14, ADR-109) | [2-db/19-luoc-do-tai-khoan.md](2-db/19-luoc-do-tai-khoan.md) |
| Lược đồ bán combo — mức phụ thu theo món của combo, dòng combo và dòng suất con trên đơn; I-034 (T-193, ADR-117) | [2-db/20-luoc-do-ban-combo.md](2-db/20-luoc-do-ban-combo.md) |
| Lược đồ lát khoản của người — tạm ứng và thưởng lễ Tết, người nhận, người duyệt và vết sửa: ý định, lý do và ánh xạ `I-028` · `YC-31` · `YC-32`; tên · kiểu · ràng buộc ở file migration (P2A-04, ADR-073, ADR-053 luật 2) | [2-db/14-luoc-do-khoan-cua-nguoi.md](2-db/14-luoc-do-khoan-cua-nguoi.md) |
| Lược đồ lát khoản chi — loại và nguồn tiền, khoản theo ngày khai, người ghi và vết sửa; I-029 · YC-33 (P2A-05, ADR-106) | [2-db/15-luoc-do-khoan-chi.md](2-db/15-luoc-do-khoan-chi.md) |
| Lược đồ lát số tối thiểu của ngày; I-018 (T-199, ADR-118) | [2-db/21-luoc-do-so-toi-thieu.md](2-db/21-luoc-do-so-toi-thieu.md) |
| Lược đồ lát số người đang làm (T-197, ADR-121) | [2-db/22-luoc-do-so-nguoi-dang-lam.md](2-db/22-luoc-do-so-nguoi-dang-lam.md) |
| Lược đồ lát tài khoản khách và định danh điện thoại; I-033 · I-035 (T-263, ADR-131) | [2-db/23-luoc-do-tai-khoan-khach.md](2-db/23-luoc-do-tai-khoan-khach.md) |
| Lược đồ lát đăng nhập Google của khách (T-267, ADR-132) | [2-db/24-luoc-do-khach-google.md](2-db/24-luoc-do-khach-google.md) |
| Lược đồ lát xác nhận Gmail của khách (T-270, ADR-133) | [2-db/25-luoc-do-xac-nhan-gmail.md](2-db/25-luoc-do-xac-nhan-gmail.md) |
| Lược đồ lát hộp tin trạm ↔ quầy; I-038 (CHAT-12, ADR-137) | [2-db/26-luoc-do-hop-tin.md](2-db/26-luoc-do-hop-tin.md) |
| Lược đồ lát báo nghỉ, một người nghỉ một ngày; I-039 (CHAT-30, ADR-138) | [2-db/27-luoc-do-bao-nghi.md](2-db/27-luoc-do-bao-nghi.md) |
| Lược đồ lát sổ gọi model: giữ chỗ trước, chốt một lần; I-040 (CHAT-35, ADR-139) | [2-db/28-luoc-do-so-goi-model.md](2-db/28-luoc-do-so-goi-model.md) |
| Lược đồ lát món yêu thích và bộ món của khách (YT-03, ADR-145) | [2-db/29-luoc-do-yeu-thich.md](2-db/29-luoc-do-yeu-thich.md) |
| Lược đồ lát gộp Kho và Nguyên liệu vào Khoản chi (KC-02, ADR-147) | [2-db/30-luoc-do-gop-kho-khoan-chi.md](2-db/30-luoc-do-gop-kho-khoan-chi.md) |
| Lược đồ lát số ngày muốn đủ của nguyên liệu; I-018 · I-025 (TQ-03, ADR-149) | [2-db/31-luoc-do-so-ngay-muon-du.md](2-db/31-luoc-do-so-ngay-muon-du.md) |
| Lược đồ lát giờ đến và ngày bắt đầu làm (NV-03, ADR-150) | [2-db/32-luoc-do-gio-den-ngay-bat-dau.md](2-db/32-luoc-do-gio-den-ngay-bat-dau.md) |
| Lược đồ lát đánh giá theo kỳ và sổ ghi chú về người làm (NV-04, ADR-150) | [2-db/33-luoc-do-danh-gia-ghi-chu.md](2-db/33-luoc-do-danh-gia-ghi-chu.md) |
| Lược đồ lát đổi số, xoá tài khoản khách và sổ địa chỉ giao; I-035 · I-048 (TKK-01, ADR-156) | [2-db/34-luoc-do-doi-xoa-tai-khoan-khach.md](2-db/34-luoc-do-doi-xoa-tai-khoan-khach.md) |
| Lược đồ lát dấu gấp và khoá xếp hàng của đơn (T-446, ADR-158) | [2-db/35-luoc-do-don-gap.md](2-db/35-luoc-do-don-gap.md) |
| Lược đồ lát danh sách *Cần gọi lại* của đơn web (T-461, ADR-159) | [2-db/36-luoc-do-goi-lai-don-web.md](2-db/36-luoc-do-goi-lai-don-web.md) |
| Lược đồ lát tin giờ đến của người làm; I-050 (QLN-02, ADR-160) | [2-db/37-luoc-do-tin-gio-den.md](2-db/37-luoc-do-tin-gio-den.md) |
| Lược đồ lát thời tiết (QLN-03, ADR-162) | [2-db/38-luoc-do-thoi-tiet.md](2-db/38-luoc-do-thoi-tiet.md) |
| Lược đồ lát câu nhắc nhanh (QLN-04, ADR-163) | [2-db/39-luoc-do-nhac-nhanh.md](2-db/39-luoc-do-nhac-nhanh.md) |
| Lược đồ lát ghi nhanh (QLN-05, ADR-164) | [2-db/40-luoc-do-ghi-nhanh.md](2-db/40-luoc-do-ghi-nhanh.md) |
| Lược đồ lát tiền công; I-051 (QLN-06, ADR-166) | [2-db/41-luoc-do-tien-cong.md](2-db/41-luoc-do-tien-cong.md) |
| Lược đồ lát ghi âm của ghi nhanh (QLN-08, ADR-167) | [2-db/42-luoc-do-ghi-am.md](2-db/42-luoc-do-ghi-am.md) |
| Lược đồ lát ảnh bộ món của khách (YEUTHICHMOI-09, ADR-168) | [2-db/43-luoc-do-anh-bo-mon.md](2-db/43-luoc-do-anh-bo-mon.md) |
| Lược đồ lát nhận xét phiên bàn; I-052 (T-520, ADR-173) | [2-db/44-luoc-do-nhan-xet-phien-ban.md](2-db/44-luoc-do-nhan-xet-phien-ban.md) |
| Lược đồ lát giờ về và mức mỗi giờ; I-053 (TQ3-18, ADR-182) | [2-db/45-luoc-do-gio-ve-muc-gio.md](2-db/45-luoc-do-gio-ve-muc-gio.md) |
| Lược đồ khoản trả theo tháng và khoản chia nhiều ngày (TQ3-20, ADR-182) | [2-db/46-luoc-do-khoan-thang-chia-ngay.md](2-db/46-luoc-do-khoan-thang-chia-ngay.md) |
| Lược đồ số ngày chia của khoản thưởng (T-563, ADR-182) | [2-db/47-luoc-do-thuong-chia-ngay.md](2-db/47-luoc-do-thuong-chia-ngay.md) |
| Lược đồ liên kết Google của tài khoản người làm (T-566, ADR-183) | [2-db/48-luoc-do-google-nguoi-lam.md](2-db/48-luoc-do-google-nguoi-lam.md) |
| Lược đồ lý do từ chối người đăng ký (T-583, ADR-183 điểm 10) | [2-db/49-luoc-do-ly-do-tu-choi.md](2-db/49-luoc-do-ly-do-tu-choi.md) |
| Lược đồ sổ bài học của chủ quán (TKY-13, ADR-186) | [2-db/50-luoc-do-so-bai-hoc.md](2-db/50-luoc-do-so-bai-hoc.md) |
| Lược đồ việc định kỳ của quán (TKY-20, ADR-187) | [2-db/51-luoc-do-viec-dinh-ky.md](2-db/51-luoc-do-viec-dinh-ky.md) |
| Lược đồ nợ mối và số chứng từ (TKY-19, ADR-187, I-055) | [2-db/52-luoc-do-no-moi.md](2-db/52-luoc-do-no-moi.md) |
| Lược đồ ai làm được trạm nào (TKY-22, ADR-187) | [2-db/53-luoc-do-tram-lam-duoc.md](2-db/53-luoc-do-tram-lam-duoc.md) |
| Lược đồ cờ công của chủ quán (TKY-23, ADR-187) | [2-db/54-luoc-do-cong-chu-quan.md](2-db/54-luoc-do-cong-chu-quan.md) |
| Lược đồ hàng chờ theo giờ khách tới (VDB-07, ADR-188) | [2-db/55-luoc-do-hang-theo-gio-khach-toi.md](2-db/55-luoc-do-hang-theo-gio-khach-toi.md) |
| Lược đồ kho bài học theo vị trí (DTN-01, ADR-189, I-056) | [2-db/56-luoc-do-bai-hoc.md](2-db/56-luoc-do-bai-hoc.md) |
| Lược đồ ghi nhận theo bài, dấu đã xem, phần học chọn thêm (DTN-02, ADR-189, I-031, I-057) | [2-db/57-luoc-do-ghi-nhan-theo-bai.md](2-db/57-luoc-do-ghi-nhan-theo-bai.md) |
| Lược đồ ghi chú khách trả từ hôm trước trên hoá đơn (VDB-10, ADR-188) | [2-db/58-luoc-do-khach-tra-tu-truoc.md](2-db/58-luoc-do-khach-tra-tu-truoc.md) |
| Lược đồ vết gắn nhóm lựa chọn và trạm (SMN-01, ADR-190) | [2-db/59-luoc-do-vet-gan-nhom-tram.md](2-db/59-luoc-do-vet-gan-nhom-tram.md) |
| Lược đồ thứ tự menu (SMN-12, ADR-190 điểm 6, I-032) | [2-db/60-luoc-do-thu-tu-menu.md](2-db/60-luoc-do-thu-tu-menu.md) |
| Lược đồ việc giao trỏ tới bài học (DTN-08, ADR-189, I-030, I-057) | [2-db/61-luoc-do-viec-tro-bai.md](2-db/61-luoc-do-viec-tro-bai.md) |
| Lược đồ sổ bớt món, view phần còn lại, trạng thái việc `returned` (VDB-12, ADR-191) | [2-db/62-luoc-do-bot-mon.md](2-db/62-luoc-do-bot-mon.md) |
| Lược đồ tên combo đang hiện (SMN-13, ADR-190 điểm 7, I-032) | [2-db/63-luoc-do-combo-trung-ten.md](2-db/63-luoc-do-combo-trung-ten.md) |
| Lược đồ món, combo chưa bán lần nào (SMN-14, ADR-190 điểm 8, I-032) | [2-db/64-luoc-do-chua-ban.md](2-db/64-luoc-do-chua-ban.md) |
| Lược đồ xem lại giá combo (SMN-15, ADR-190 điểm 9, I-032) | [2-db/65-luoc-do-xem-gia-combo.md](2-db/65-luoc-do-xem-gia-combo.md) |
| Lược đồ gỡ thứ gắn nhầm (SMN-17, ADR-190 điểm 11, I-004, I-010) | [2-db/66-luoc-do-go-thu-gan-nham.md](2-db/66-luoc-do-go-thu-gan-nham.md) |
| Lược đồ chuyển đơn đặt trước vào bàn (VDB-13, ADR-192, I-007, I-049) | [2-db/67-luoc-do-vao-ban.md](2-db/67-luoc-do-vao-ban.md) |
| Thứ tự migration và đường lùi — mười một bước theo thứ tự dựng và bước nào đứng trên bước nào · mỗi bước xuôi một bước lùi có khoá chặn (chỉ gỡ chỗ còn rỗng) · cách gỡ một lệnh hỏng (*dirty*, `force`) · dựng lại từ số không · chỗ chứng minh trong `db-check` và Gate 1e; không phải phục hồi dữ liệu — YC-21 (P2-09, ADR-065) | [2-db/07-thu-tu-migration.md](2-db/07-thu-tu-migration.md) |
| Dữ liệu mồi — menu thật, bàn và mã QR, trạm của thành phần, danh mục hàng mua vào (P2A-06): sinh lúc chạy từ `master_plan/shop-facts.md` bởi `db/seed/seed.pl`, không cất con giá nào; các ca giá bắt buộc tính lại từ database; *người* dựng ở `P2-08` (P2-10) | [2-db/08-du-lieu-moi.md](2-db/08-du-lieu-moi.md) |
| Bộ đối chiếu bất biến — mỗi tập *"phải rỗng"* của `03-bao-ve-invariant.md` thành một câu `I-0xx/n` ở `db/reconcile/`, một lệnh `scripts/reconcile.sh` sau khi đóng quán (cả nhóm quy ước `QD-XX`) · tập chưa có câu, vì sao, ai nợ · chứng minh biết kêu bằng ngày bán mẫu và lỗi cài (P2-11, ADR-066) | [2-db/09-doi-chieu-bat-bien.md](2-db/09-doi-chieu-bat-bien.md) |
| Quy ước code — **dựng và kiểm bằng gì**: DBMS + phiên bản · cách chạy database · vai · kiểu · migration · múi giờ kết nối · khung test · thư mục · stack · tên ràng buộc; mỗi quy ước một mã `QC-XX` và một phép kiểm (P2-12, ADR-055) | [2-db/10-quy-uoc-code.md](2-db/10-quy-uoc-code.md) |
| Cổng chất lượng pha 2 — **biên bản lượt diễn** ba scenario nghiệm thu qua lược đồ (mỗi bước một giao dịch COMMIT, đọc lại ở kết nối khác, bộ đối chiếu rỗng trên ngày ấy), tiền cộng tay từ `shop-facts.md`, **chấm ngược hai mươi bốn dòng `YC`** mỗi dòng hai câu, và **mười hai ô cổng sang pha 3** đã ký kèm bằng chứng; chạy lại ở bước 7 của `db-check` (P2-13, ADR-067) | [2-db/11-cong-chat-luong-pha-2.md](2-db/11-cong-chat-luong-pha-2.md) |

Các lát lược đồ sau **thêm** dòng vào bảng này, không ghi đè dòng của lát trước (kế hoạch pha 2 §6).

**Câu hỏi chưa có lời giải** — [99-unknowns.md](99-unknowns.md), dùng chung cho mọi pha.

## Pha 3 — Backend

| Mục | File |
|---|---|
| Hợp đồng API — **khuôn, luật đọc, luật đổi**: định dạng OpenAPI 3.1 · khuôn viết để Gate 1g đọc được · hình lỗi chung và mã kèm status · bảng tên từ chối → mã · tiền, mốc, ngày bán, dấu lần gửi trên dây · phiên bản · hợp đồng thắng code và lệnh chấm (P3-04, ADR-084) | [3-be/01-hop-dong-api.md](3-be/01-hop-dong-api.md) |
| Hợp đồng API **máy đọc** — nguồn duy nhất cho FE, pha 4 sinh type từ đây; mỗi lát thêm đường gọi của mình | [3-be/openapi.yaml](3-be/openapi.yaml) |
| **Vai và quyền** — luật đọc quyền theo chỗ đứng, lớp quyền, ma trận cửa × lớp một dòng mỗi cửa (P3-05, ADR-085; dòng thêm muộn ở P3-06) | [3-be/02-vai-va-quyen.md](3-be/02-vai-va-quyen.md) |
| **Hàm tính giá** — một hàm, ba đường gọi (tính thử · menu · cửa tạo lượt gọi), thứ tự kiểm, bảng ca test đọc §4.8 lúc chạy, chỗ trống (P3-06, ADR-086) | [3-be/03-ham-gia.md](3-be/03-ham-gia.md) |
| **Luồng tại bàn** — cửa và ô ghi, khoá phiên trước đơn, gửi lại cùng dấu, đóng nguyên tử, dọn từng bàn (P3-07, ADR-087) | [3-be/04-luong-tai-ban.md](3-be/04-luong-tai-ban.md) |
| **Luồng mang đi** — liên hệ, dấu lần gửi, giờ bán và khoảng ngừng nhận đơn, rời quán và chỗ trống S-6 (P3-08, ADR-088) | [3-be/05-luong-mang-di.md](3-be/05-luong-mang-di.md) |
| **Đường tiền** — hoá đơn đơn lẻ, hoàn, thu nợ, trả trước, đồng hồ ngày bán, đếm két và ký ngày ở ngưỡng 0đ (P3-09, ADR-089) | [3-be/06-duong-tien.md](3-be/06-duong-tien.md) |
| **Sản xuất theo mẻ** — nổ đơn, bấm/lùi mẻ, ra bàn, chuyển phần đã làm, ghi chú bánh làm sai, huỷ đơn và một hàm gom nhu cầu (P3-10, ADR-090) | [3-be/07-san-xuat-theo-me.md](3-be/07-san-xuat-theo-me.md) |
| **Vết sửa và sổ giấy** — test từng cửa cập nhật, đối chiếu bước QR, khai sổ, cửa nhập bù từng lượt giấy và chặn ký khi còn lượt giấy (P3-11, ADR-095) | [3-be/08-vet-va-nhap-bu.md](3-be/08-vet-va-nhap-bu.md) |
| **Realtime và dự phòng** — SSE chỉ báo đọc lại, đường kéo 20 giây, khoảng tạm dừng/quán mù và bảng cắt thử PT-1…PT-6 (P3-12, ADR-097) | [3-be/09-realtime-du-phong.md](3-be/09-realtime-du-phong.md) |
| **Cổng chất lượng pha 3** — ba scenario diễn qua API thật, một ngày bán giả qua cửa lệch 0đ, trạng thái ký của mười hai ô sang pha 4 (P3-13) | [3-be/10-cong-chat-luong-pha-3.md](3-be/10-cong-chat-luong-pha-3.md) |

Các lát `P3-05`…`P3-13` **thêm** dòng vào bảng này cùng file của mình (kế hoạch pha 3 §5).

## Pha 4 — Frontend

| Mục | File |
|---|---|
| **Khung frontend** — cây route · nguồn dữ liệu mỗi màn · lớp gọi API sinh từ hợp đồng và ba hình thất bại · tầng chuyển tiếp cùng origin · danh mục component dùng chung (P4-02, áp ADR-102) | [4-fe/01-khung-fe.md](4-fe/01-khung-fe.md) |

Các bước `P4-03`…`P4-12` **thêm** dòng vào bảng này cùng file của mình (kế hoạch pha 4 §5).

## Kịch bản bấm thử

[test-senerio/README.md](test-senerio/README.md) — bốn mươi kịch bản có hình để một người lần lượt đóng vai khách tại quán, khách online,
đứng quầy và chủ quán (T-594, 2026-12-30), kèm [báo cáo lần đi thử đầu](test-senerio/bao-cao-2026-12-30.md) (T-596). Thư mục ấy **không sở hữu sự thật nào**: luật và giá đọc ở owner của nó.

## Luật ghi

- **Một sự thật, một owner** (`CLAUDE.md` §2). Sửa ở file của mục, không sửa ở bản lưu.
- **Số mục không đánh lại.** Tên file giữ nguyên số cũ vì cả repo đã trỏ theo số ấy; đánh số lại
  là làm sai nghĩa hàng loạt câu mà `grep` không bắt được (**ADR-014**, *Rejected alternatives*).
- **Nội dung mảng admin đi vào file của mảng admin**, tên thư mục mang chữ `admin` — không trộn
  vào file của mảng bán hàng (`docs/decisions.md` **ADR-013**).
- **Câu hỏi chưa có lời giải đi vào `99-unknowns.md`**, đúng hình dạng mà mục ấy quy định —
  `scripts/brief.sh` đọc nó theo cấu trúc (**ADR-007**), nên viết sai hình dạng là viết một câu
  không phiên nào thấy.
- **Pha mới**: tạo thư mục của pha cùng lúc với dòng nội dung đầu tiên, rồi thêm dòng vào bảng
  *Sáu pha* ở trên trong cùng một thay đổi.
- **`docs/product.md` là bản lưu**, giữ lại làm ảnh chụp ngày tách. Nó không sở hữu gì và
  **không được trỏ về như một owner**.
