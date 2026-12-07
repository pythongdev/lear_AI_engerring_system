# Khung frontend — cây route, nguồn dữ liệu mỗi màn, lớp gọi API, danh mục component

Pha 4 · bước `P4-02` · viết 2026-10-13 (Claude Code). Owner của hàng *Route, component* ở `CLAUDE.md` §2
(**ADR-035**). Thước của pha 4 — mỗi nhóm người dùng lấy dữ liệu thế nào, ghi xong làm gì, state ở đâu:
`docs/decisions.md` **ADR-102**; file này **áp** thước ấy vào từng route, không chép lại nó.

**File này sở hữu:** cây route của `fe/` · nguồn dữ liệu của từng màn · cách lớp gọi API đọc hợp đồng ·
danh mục component dùng chung.

**File này KHÔNG sở hữu:**
- **hợp đồng API** — đường gọi, thân, mã lỗi: [`../3-be/openapi.yaml`](../3-be/openapi.yaml), luật đọc ở
  [`../3-be/01-hop-dong-api.md`](../3-be/01-hop-dong-api.md);
- **ai được bấm gì** — [`../3-be/02-vai-va-quyen.md`](../3-be/02-vai-va-quyen.md);
- **dựng bằng gì, ghim bản nào** — `QC-09` · `QC-18` ở [`../2-db/10-quy-uoc-code.md`](../2-db/10-quy-uoc-code.md);
- **chữ hiện cho khách** — luật quán, mở `U-XXX` ở bước gặp nó (kế hoạch pha 4 §2).

> Đổi số hay tên mục §1–§6, hàng của §6, hay thêm/đổi component điều hướng ở §4 ⇒ xem lại `.claude/skills/fe-nhat-quan/SKILL.md` cùng lượt (mục *Cập nhật skill khi dự án đổi*).

---

## 1. Cây route

Mỗi màn thêm **một dòng** ở đây cùng lượt dựng nó, và nhóm người dùng của nó là một trong bốn nhóm của
**ADR-102** điểm 1. Thư mục là `fe/src/app/`.

| Route | Nhóm (ADR-102) | Là gì | Bước dựng |
|---|---|---|---|
| `/ban/[ma]` | khách | Nhãn bàn và bộ soạn gọi món qua QR; mã cũ mời quét lại (2026-10-21, theo phiếu Claude) | `P4-10` |
| `/ban/[ma]/theo-doi` | khách | Theo dõi phiên của bàn qua mã QR hiện hành: lượt gọi trước, bảng số bánh, dòng chờ duyệt và đơn đã đặt thu gọn; vào từ header hoặc sau gửi lượt gọi QR (2026-11-23, theo phiếu Claude, ADR-148) | `T-372` |
| `/gioi-thieu` | khách | Trang giới thiệu quán với địa chỉ, giờ bán và số liên hệ; `?ban=` giữ đường về menu bàn | `T-288` |
| `/dat-mon` | khách | Trang công khai cho máy tìm kiếm; đơn giao tận nơi hoặc đến lấy, giờ cần hàng theo giờ quán (2026-10-21, chủ repo, T-222) | `P4-10` |
| `/thuc-don/[loai]/[id]` | khách | Chi tiết combo hoặc món lẻ từ menu; `loai` = `combo`/`mon`, tham số `ban` giữ đường về menu bàn (2026-10-26, chủ repo, T-258) | `T-258` |
| `/` | — | trang giữ chỗ của khung, không dữ liệu, không màn nghiệp vụ | `P4-02` |
| /robots.txt | — | chỉ dẫn thu thập cho máy tìm kiếm | `T-189` |
| /sitemap.xml | — | danh sách URL công khai | `T-189` |
| `/api/[...path]` | — | **tầng chuyển tiếp** cùng origin, không phải màn (§3.2) | `P4-02` |
| `/khach/dang-nhap` | khách | một ô số điện thoại hoặc Gmail và mật khẩu; đăng nhập tuỳ chọn (2026-10-28, phiếu Claude, ADR-131) | `T-265` |
| `/khach/dang-ky` | khách | tên, ít nhất số điện thoại hoặc Gmail, mật khẩu; mở phiên ngay sau đăng ký | `T-265` |
| `/khach/xac-nhan-gmail` | công khai | đọc ma từ query, xác nhận một lần, link về tài khoản | `T-270` |
| `/khach/tai-khoan` | khách | theo `docs/product/4-fe/thiet_ke/khach_hang/profile/profile.html` (2026-11-24, T-375): khối đầu chữ cái đầu · tên, tên · số · thư chỉ đọc (sửa chờ `U-126`), bộ giao đã nhớ chỉ đọc kèm nút *Cập nhật thông tin* mở form có Huỷ (để trống cả ba là xoá), mục *Của tôi* sang Yêu thích · Đơn đã đặt, đổi mật khẩu gập sau nút, đăng xuất; không có nút đổi ảnh | `T-265` · `T-375` |
| `/khach/don` | khách | lịch sử đơn của phiên, mới nhất trước, Xem thêm theo con trỏ backend; không phiên thì đơn web đặt trên máy này kèm lời mời đăng nhập, không chuyển trang (2026-12-05, Claude, T-403, ADR-151) | `T-265` · `T-403` |
| `/khach/yeu-thich` | khách | Món đã thả tim và bộ món của khách theo `docs/product/4-fe/thiet_ke/khach_hang/favourite/favourite.html`; đọc `GET /customer-accounts/current/favourites` · `GET /menu`, giá từ `POST /price-quotes`; chưa đăng nhập thì mời đăng nhập, không lưu trên máy (2026-11-20, phiếu Claude, ADR-145). Tạo và sửa bộ riêng là màn dựng đĩa bốn bước theo `docs/product/4-fe/thiet_ke/khach_hang/favourite/dung-dia.html`: khung đĩa hiện ảnh bánh cuốn theo số cái, phiếu bếp lấy tiền từ `POST /price-quotes`; lệnh ghi và luật lưu bộ như cũ (2026-11-30, chủ repo chọn, T-386) | `YT-05` · `T-386` |
| `/khach/quen-mat-khau` | khách | xin mã qua Gmail; nói rõ khách chỉ có số chưa có cách lấy lại mật khẩu | `T-265` |
| `/khach/dat-lai-mat-khau` | khách | đặt mật khẩu bằng mã trong thư; nhận `token` trên URL hoặc nhập mã | `T-265` |
| `/dang-nhap` | — | đăng nhập; *tại quầy* mở trực quầy (mốc `C36`, **ADR-109** điểm 7) | `P4-04` |
| `/dang-ky` | — | tự đăng ký, chờ chủ quán duyệt | `P4-04` |
| `/quen-mat-khau` | — | xin mã đặt lại (luôn cùng một câu) và đặt lại bằng mã trong thư | `P4-04` |
| `/doi-mat-khau` | — | đổi mật khẩu; bắt buộc khi đang dùng mật khẩu tạm | `P4-04` |
| `/quay` | quầy | khung quầy; màn chính là **hàng chờ quầy** (2026-10-20, `P4-07` đợt một): đơn chờ xác nhận · duyệt · từ chối, tạm dừng · quán mù và *Mở lại nhận đơn*, đơn hẹn; đợt hai bày món, tổng backend và đơn đang làm, rời quán (2026-10-21, theo phiếu Claude) | `P4-04` · `P4-07` |
| `/quay/goi-mon` | quầy | Gọi món tại bàn: chọn bàn, món lẻ, lựa chọn, số lượng và mang về (2026-10-21, theo phiếu Claude) | `P4-07` |
| `/quay/dien-thoai` | quầy | Nhập đơn điện thoại, cách trao và giờ cần hàng theo Asia/Ho_Chi_Minh (2026-10-21, theo phiếu Claude) | `P4-07` |
| `/quay/san-xuat` | quầy | **Sản xuất** (2026-10-20, `P4-09`): cùng bảng của trạm + *Ra bàn* theo bàn · đơn không bàn; bấm mẻ · lùi mẻ · chuyển · ghi làm sai theo mã việc và mẻ backend trả | `P4-09` |
| `/quay/*` (layout) | quầy | vỏ chung (2026-10-20, `P4-06`): `KhungTheoVai` gác một chỗ, `TinHieuProvider` giữ `GET /counter/events` **suốt ca** — đổi trang con không đóng mở lại luồng (luồng quầy là dấu hiệu *quán còn nhìn thấy*, **ADR-097** điểm 4), `BaoMatKetNoi` dính đầu màn; trang con không tự bọc khung | `P4-06` |
| `/quay/giao-viec` · `/quay/dao-tao` | quầy | POS giao việc và ghi đào tạo từ quầy (2026-10-19, `T-212`): **cùng** `TrangGiaoViec` · `TrangDaoTao` của chủ quán trong khung quầy; `/quay` có hai lối vào | `T-212` |
| `/chu-quan` | chủ quán | khung chủ quán — màn nghiệp vụ dựng từ `P4-05`; trang **Tổng quan** của admin (`P4A-02`) | `P4-04` |
| `/chu-quan/van-hanh` | chủ quán | trang **Vận hành** — năm khối, hàng chờ và nút duyệt/từ chối nằm trong *Cộng thử ghép đơn* (T-334, chủ repo 2026-11-16); chủ quán nhận tín hiệu, duyệt/từ chối đơn, mở lại nhận đơn và ghi đem ra cho bàn (T-308, 2026-11-06); bấm tiền là `T-227` | `T-226`, `T-228`, `T-306`, `T-308`, `T-313`, `T-314`, `T-316`, `T-318`, `T-326`, `T-334` |
| `/chu-quan/*` (layout) | chủ quán | vỏ chung mọi trang chủ quán (sửa 2026-10-19, `P4A-01`): gác một chỗ bằng `KhungTheoVai`, thanh điều hướng đọc từ `fe/src/app/chu-quan/_components/muc-chu-quan.ts`. Trang admin là route con của `/chu-quan` — **không** khung `/admin` thứ hai (`khungCua` chỉ biết ba khung); `/chu-quan/tong-ket` dành cho `P4A-03` | `P4A-01` |
| `/chu-quan/san-pham` | chủ quán | trang **Sản phẩm** (2026-10-19, `P4A-04`): xem · thêm · đổi tên món; sửa giá · thành phần · ngừng bán vẫn ở màn của `P4-05` | `P4A-04` |
| `/chu-quan/menu-gia` | chủ quán | trang **Menu & giá** (2026-10-20, `P4-05`) — trang thử chạm tiền, khuôn ở §6: giá mỗi tổ hợp · thành phần · phụ thu; đổi giá gốc · phụ thu · số lượng thành phần suất có lý do, ngừng bán; không thêm món, không xoá | `P4-05` |
| `/chu-quan/danh-muc` | chủ quán | trang **Danh mục** (2026-10-19, `P4A-05`): thêm · đổi tên · ẩn danh mục, xếp · chuyển món; không xoá, không gieo sẵn danh mục | `P4A-05` |
| `/chu-quan/combo` | chủ quán | trang **Combo** (2026-10-19, `P4A-05`): xem · lập combo với giá riêng · đổi giá ngoài giờ bán · ẩn; mức phụ thu theo món đặt được từ `T-211` (lựa chọn theo món đọc `GET /option-groups`); từ `T-315` (2026-11-24, ADR-142) mỗi thẻ có nút *Sửa* và khung chi tiết có *Sửa combo* thay hai nút giá · phụ thu rời: hộp thoại ba phần, mỗi phần một nút lưu và lý do riêng — tên · giá · món (ngoài giờ bán), ảnh (chọn tệp, xem trước), phụ thu theo món; cột *Thành phần* của bảng gọn một dòng mỗi món (số suất × tên, nhãn ngừng bán, số phụ thu), mức phụ thu chi tiết chỉ ở khung chi tiết (2026-12-04, chủ repo yêu cầu, Claude chọn cách gọn, T-404) | `P4A-05` · `T-315` · `T-404` |
| `/chu-quan/topping` | chủ quán | trang **Topping** (2026-10-19, `T-210`): nhóm tuỳ chọn và lựa chọn, phụ thu mỗi phần nhận nhân; thêm lựa chọn vào nhóm có sẵn kèm nhóm nó mở; ẩn · bật lại có lý do; mặc định không ẩn | `T-210` |
| `/chu-quan/nhan-vien` | chủ quán | trang **Nhân viên**: số tổng → danh sách người làm → hồ sơ chỉ đọc khi có `?nguoi=` hợp lệ → Tài khoản; chọn/đóng hồ sơ bằng `router.replace`, tiêu đề hồ sơ nhận focus khi đổi người. Tài khoản giữ nhóm và duyệt · từ chối · khoá · mở lại kèm mật khẩu tạm (**ADR-109**); không bày mật khẩu, không xoá (2026-12-06, NV-09, theo phiếu Claude) | `P4A-06` · `NV-09` |
| `/chu-quan/giao-viec` | chủ quán | trang **Giao việc** (2026-10-19, `P4A-07`): việc mới nhất trước, lọc người nhận · giao · sửa có lý do · đánh dấu xong và bỏ đánh dấu · xoá là ẩn có lý do; hạn hoàn thành ngày giờ bắt buộc khi giao mới (T-246, 2026-10-24, giờ Việt Nam), việc cũ chưa có hạn giữ trống; không hướng dẫn (của `P4A-11`) | `P4A-07` |
| `/chu-quan/nguyen-lieu` | chủ quán | chuyển hướng về `/chu-quan/khoan-chi` (KC-14, 2026-11-24), giữ `?thu=` hợp lệ để mở sẵn nguyên liệu | `P4A-08` · `KC-14` |
| `/chu-quan/kho` | chủ quán | chuyển hướng về `/chu-quan/khoan-chi` (KC-14, 2026-11-24) | `P4A-09` · `KC-14` |
| `/chu-quan/khoan-chi` | chủ quán | trang **Khoản chi** (2026-10-24, T-248): mục/khoản con, tiền nguyên liệu, nguồn két · tiền riêng; ghi, đổi tên, sửa/xoá mềm có lý do; lọc ngày · loại · nguồn; chi phí marketing là một loại chi ở đây, không có trang riêng; đọc `?thu=` mở sẵn nguyên liệu (KC-14, 2026-11-24) | `P4A-10` |
| `/chu-quan/dao-tao` | chủ quán | trang **Đào tạo** (2026-10-19, `P4A-11`): ghi nhận xét và đánh giá *làm được · chưa* về một người, sửa · ẩn có lý do; hướng dẫn chữ · ảnh · video gắn từng việc được giao, sửa chữ · ẩn có lý do; màn quầy cho POS chưa có | `P4A-11` |
| `/tram` | trạm (chỉ đọc) | **Bảng trạm** (2026-10-20, `P4-09`): bảng sản xuất gom theo trạm, không một nút | `P4-04` · `P4-09` |
| `/quay/ca-nhan` · `/tram/ca-nhan` | quầy · trạm | trang **Cá nhân** (2026-11-24, T-376): tên, vai, dấu đang đứng quầy; việc được giao chỉ đọc (chưa xong trước, hạn giờ Việt Nam, *Quá hạn*); ngày nghỉ của tôi qua `BaoNghi`; lối đổi mật khẩu; lối vào là liên kết *Cá nhân* trên thanh đầu khung; khung chủ quán không có (Claude quyết) | `T-376` |
| `/tram/*` (layout) | trạm (chỉ đọc) | vỏ chung (2026-10-20, `P4-06`): `KhungTheoVai` + `TinHieuProvider` trên `GET /production-board/events` + `BaoMatKetNoi` | `P4-06` |

### Hiện trên máy tìm kiếm

Bổ sung 2026-10-14 theo phiếu `T-189`: layout gốc mặc định ẩn khỏi máy tìm kiếm. Trang công khai phải nằm
trong `PUBLIC_ROUTES` ở `fe/src/lib/seo.ts`, gọi `publicPageMetadata(path)` tại trang và thêm dòng vào bảng
route cùng lượt. Nội dung trang công khai phải render ở server, không chỉ tải bằng React Query phía trình duyệt.
Biến phía server `BANHCUON_SITE_URL` đọc lúc build; thiếu biến thì không có địa chỉ canonical, sitemap rỗng và
robots.txt không khai sitemap. Cách kiểm và phần còn chờ: [báo cáo SEO](02-toi-uu-seo.md).

## 2. Nguồn dữ liệu mỗi màn

Ô cổng §9 thứ ba của kế hoạch pha 4 đối chiếu từng màn với bảng này. Mỗi màn một dòng, viết ở bước dựng nó;
ô *Đọc lại sau ghi* và *Mất kết nối* chép đúng dòng nhóm của **ADR-102** điểm 1 trừ khi màn có lý do khác —
khi ấy ghi lý do.

**Ngày bán không suy từ đồng hồ máy** (2026-10-19, `T-202`, theo `fe-03` §6 và
`docs/product/1-system-design/02-thoi-gian-ngay-ban.md`): màn cần *ngày bán hôm nay* lấy ngày backend trả
(ví dụ `sale_date` của `GET /owner-overview`), không dựng từ `new Date()` của trình duyệt; ngày người dùng chọn để
xem đi trên URL (**ADR-102** điểm 4).

| Màn (route) | Đường đọc của hợp đồng | Đường ghi | Đọc lại khi | Mất kết nối bày gì | Bước |
|---|---|---|---|---|---|
| `/khach/yeu-thich` — Yêu thích | `GET /customer-accounts/current/favourites` · `GET /menu` (tên và lựa chọn) · `POST /price-quotes` một lần cho danh sách tim và mỗi bộ, chỉ dòng còn bán | `PUT /customer-accounts/current/favourites/{favourite_line_id}` · `POST /customer-accounts/current/favourites/{favourite_line_id}/removal` · `POST /customer-accounts/current/favourite-sets` · `PUT /customer-accounts/current/favourite-sets/{favourite_set_id}` · `POST /customer-accounts/current/favourite-sets/{favourite_set_id}/removal` | mở màn · quay lại cửa sổ · mạng về · sau ghi bằng invalidate · nút Đọc lại; không retry tự động | `LoiDocKhach` giữ bản cũ kèm mốc và Đọc lại; lỗi giá thay số bằng chữ lỗi; ghi mất phản hồi báo chưa rõ, không gửi lại ngầm; 401 mời đăng nhập, không chuyển trang hay lưu trên máy. Thêm giỏ chép dòng còn bán vào giỏ nháp web (2026-11-20, phiếu Claude) | `YT-05` |
| `/thuc-don/[loai]/[id]` | `GET /menu` phía server, `no-store` từng request | — | mở trang chi tiết | lỗi đọc có lời báo và đường về; sai loại/id hoặc không còn trong menu trả 404; chọn nhân/lượng và số lượng, thêm món/combo vào giỏ nháp chung theo bàn hoặc web qua `ChonMonChiTiet`; món lẻ hiện giá tổ hợp từ menu, giá combo không tự cộng và tính lại ở giỏ; quay lại bằng Link giữ giỏ nháp (2026-10-26, chủ repo) | `T-258` |
| `/ban/[ma]` | `GET /qr-codes/{code}` · `GET /menu` ở server từng request với `no-store`; menu vào Query bằng `initialData`, khoá `menu` | `POST /price-quotes` cả giỏ · `POST /qr-codes/{code}/orders` | menu khi mở màn · quay lại cửa sổ · mạng về · sau ghi; tổng khi giỏ đổi | giữ nháp; gửi mất phản hồi khoá phiếu, *Gửi lại* giữ thân và dấu; tổng chỉ lấy backend (2026-10-21, theo phiếu Claude) | `P4-10` |
| `/ban/[ma]/theo-doi` | `GET /qr-codes/{code}/progress` ở server từng request với `no-store`, vào Query bằng `initialData`, khoá `qr-codes` + mã + `progress` | — | mỗi 15 giây · quay lại cửa sổ · mạng về · Đọc lại | giữ số cũ và mốc đọc khi lỗi mạng; mã cũ mời quét lại; tiền từ backend, cột số bánh dùng `cotVanHanh` như Vận hành (2026-11-23, theo phiếu Claude, ADR-148) | `T-372` |
| `/dat-mon` | `GET /menu` ở server từng request với `no-store`, `initialData`, khoá `menu` chung; `GET /customer-sessions/current` phía trình duyệt để điền sẵn một lần tên · số · địa chỉ đã nhớ (2026-10-28, phiếu Claude) | `POST /price-quotes` cả giỏ · `POST /online-orders` | như màn QR | cùng khuôn giữ thân và dấu; thành công xoá giỏ và form; giờ gửi `+07:00` (2026-10-21, theo phiếu Claude); không phiên hoặc lỗi đọc phiên vẫn đặt ẩn danh, sửa form chỉ cho đơn ấy, không ghi bộ đã nhớ; trong lúc đọc phiên vẫn render tên món từ menu server | `P4-10` |
| `/khach/dang-nhap` · `/khach/dang-ky` | — | `POST /customer-sessions` · `POST /customer-accounts` | thành công dọn cache và nháp khách, chuyển tài khoản để đọc phiên mới | báo chưa rõ kết quả khi mất phản hồi; không gửi lại ngầm | `T-265` |
| `/khach/tai-khoan` | `GET /customer-sessions/current` | `PUT /customer-accounts/current/delivery-profile` · `PUT /customer-accounts/current/password` · `POST /customer-sessions/current/end` · `POST /customer-accounts/current/email-verification` | mở màn · quay lại cửa sổ · mạng về · sau ghi đọc lại phiên; 401 chuyển đăng nhập khách; đổi mật khẩu giữ phiên hiện tại | giữ bản đọc cũ kèm lỗi, mốc đọc và nút Đọc lại; lưu xong nhưng đọc lại lỗi báo rõ đã lưu | `T-265` |
| `/quay/ca-nhan` · `/tram/ca-nhan` | `GET /sessions/current` · `GET /assigned-tasks/mine` (khoá `["assigned-tasks","mine",person_id]`, chung cache với `HopTin`) · `GET /leave-notices/mine` (qua `BaoNghi`) | `POST /leave-notices` · `/cancel` (qua `BaoNghi`); không cửa ghi việc nào | mở màn · quay lại cửa sổ · mạng về | lỗi đọc việc có câu lỗi và nút Đọc lại | `T-376` |
| `/khach/don` | `GET /customer-accounts/current/orders`; Xem thêm gửi `before_id` bằng `next_before_id`, null thì ẩn nút | — | mở màn · quay lại cửa sổ · mạng về · Xem thêm; giữ thứ tự backend, 401 không chuyển trang mà đọc `POST /online-orders/lookup` bằng mã gửi máy giữ (`fe/src/lib/khach/don-tren-may.ts`, ≤ 50 mã, ghi sau khi `POST /online-orders` trả ok), khoá `online-orders` + `lookup` + mã; không mã thì câu báo rỗng, không Xem thêm (2026-12-05, Claude, T-403, ADR-151) | giữ trang cũ kèm lỗi, mốc đọc và nút Đọc lại | `T-265` |
| `/khach/quen-mat-khau` · `/khach/dat-lai-mat-khau` | — | `POST /customer-password-reset-requests` · `POST /customer-password-resets` | xin mã luôn cùng câu khi thành công; đặt lại xong dọn cache và nháp khách, mời đăng nhập | báo chưa rõ kết quả, không gửi lại ngầm | `T-265` |
| `/chu-quan` — Tổng quan | `GET /owner-overview` cho **Lúc này**, đứng trước **Tổng kết theo kỳ** đọc `GET /owner-period-summary` với `period=day`, `week` hoặc `month`; kỳ xem trên URL `?ky=ngay`, `tuan` hoặc `thang`, thiếu hoặc lạ ⇒ `day`, đổi bằng `router.replace`; khoá `["owner-period-summary", period]`; khoảng ngày, số ngày và kỳ trước chỉ lấy từ `period` backend trả (2026-12-03, theo phiếu Claude); khối doanh thu · kênh · đối soát · món bán chạy · người làm · hiệu quả bày nguyên số backend, phần trăm thay đổi so kỳ trước FE tính ở **một** hàm `phanTramDoi` (ADR-149 điểm 3: kỳ trước ≤ 0 không so, làm tròn số nguyên gần nhất, nửa xa 0), chữ *đã đối soát* chỉ khi `unreconciled_dates` rỗng, người theo thứ tự backend (2026-12-03, Claude Code, `TQ-10`); khối nguyên liệu trong kỳ · cần mua bày nguyên lượng, số còn, ước tính, lượng gợi ý, đơn giá, ước tiền backend trả — không cộng tiền các dòng, `null` ⇒ *Chưa tính được* / *Chưa có giá*, nhãn *gợi ý, chủ quán quyết* cạnh mỗi lượng mua (2026-12-03, Claude Code, `TQ-11`); khối *Cần mua thêm* chỉ hiện thẳng thứ có `suggested_quantity` khác `"0"` (kể cả `null`) và thứ R3 nhắc, thứ gợi ý `"0"` gom vào mục *Xem các thứ đã đủ* đóng sẵn (chủ repo chọn *"Chỉ hiện thứ cần mua"* 2026-12-04; `null` và R3 là cách đọc của Claude, `TQ-13`); tóm tắt kỳ chỉ ghép số đã có, đề xuất ghép câu từ `rule_code` + `params` theo thứ tự backend, không nhắc người, mỗi câu có liên kết tới id khối căn cứ (R1 `ky-doanh-thu`, R2 `ky-kenh`, R3 `ky-can-mua`, R4 · R5 `ky-nguoi-lam`, R6 `ky-doi-soat`); R4 · R5 chỉ có ngày trong `params`, câu liệt kê các ngày ấy (2026-12-03, Claude Code, `TQ-12`); chủ repo chọn *"Thêm bảng từng ngày"*: khối `ky-nguoi-lam` bày bảng *Số người từng ngày* từ `staffing_days` (số tối thiểu, số người POS khai, nguyên số backend, `null` ⇒ *Chưa đặt* / *Chưa khai*), cột *Đề xuất* chỉ đánh dấu ngày có trong `params.dates` của R4 · R5 — FE không tự so hai số (2026-12-04, Claude Code, `TQ-14`); trang **Tổng kết** một ngày `/chu-quan/tong-ket` giữ song song với phần kỳ, không gộp, không bỏ (chủ repo chọn *"Giữ cả hai"* 2026-12-04, `TQ-13`); lối sang sổ một ngày `/chu-quan/tong-ket?ngay=<SaleDate backend trả>`: *Xem sổ ngày này* dưới tiêu đề kỳ khi `period=day` (ngày `period.from`), mỗi ngày trong *Đối soát* và mỗi ngày của bảng *Số người từng ngày* (chủ repo yêu cầu 2026-12-07, `T-407`) | `PUT /daily-minimums/{sale_date}` (`sale_date` của lần đọc); phần kỳ chỉ ghi `PUT /supply-items/{supply_item_id}/target-days` qua hộp thoại có lý do (`target_days` số nguyên ≥ 1, hay `null` khi bấm *Về mặc định*), ghi xong làm mất hiệu lực `owner-period-summary` mọi kỳ, `supply-items`, `supply-stock` rồi đọc lại; mất phản hồi báo chưa rõ, không gửi lại (`TQ-11`) | mở màn · quay lại cửa sổ · mạng về; tổng quan sau ghi, phần kỳ khi đổi kỳ · nút Đọc lại; **không** kéo theo chu kỳ — hợp đồng không trả `poll_interval_seconds` | tổng quan giữ bản cũ kèm `Alert` có mốc `read_at`; phần kỳ giữ bản cũ của cùng khoá, `Alert` ghi khoảng `from`–`to` đang hiện và nút Đọc lại (hợp đồng kỳ không có `read_at`); lỗi hai phần độc lập, lỗi quyền dịch theo `code`; kỳ không đơn vẫn hiện tiêu đề kỳ | `P4A-02` · `TQ-09` · `TQ-10` · `TQ-11` · `TQ-12` · `TQ-13` · `TQ-14` · `T-407` |
| `/chu-quan/van-hanh` — Vận hành | Cộng thử ghép đơn và chi tiết bàn ở Tổng thiếu hiện dòng món từ `lines` của `GET /service-board` (T-313). Tổng thiếu theo bàn mặc định hiện dòng món mỗi bàn; nút Chi tiết đem ra của từng bàn chuyển sang ô cột và ô đem ra (T-314). Dòng món ở chế độ mặc định của Tổng thiếu và ở thẻ Cộng thử hiện gọn "số + tên ngắn + lựa chọn", không giá, không suất combo, không tổng (T-316). Tổng thiếu theo bàn không có cột Khác (giò, nước chấm), chủ repo chốt 2026-11-11; Bàn đang phục vụ vẫn có (T-318). Ở Tổng thiếu, cột Canh thay bằng cột Giò (thành phần tên đã chụp "Giò"), chủ repo chốt 2026-11-12; Bàn đang phục vụ giữ cột Canh (T-326). Thẻ đơn QR, giao hàng và đến lấy cùng nút duyệt/từ chối nằm trong *Cộng thử ghép đơn*, không có khối *Đơn chờ xác nhận* riêng; hàng chờ vẫn dùng được khi bảng phục vụ lỗi (T-334, chủ repo 2026-11-16). `GET /service-board`; `GET /counter/events` (tín hiệu nhận đơn); `GET /counter/queue` (hàng chờ, kéo 20 giây); `GET /sessions/current` (bật nút), `GET /production-board` (lúc mở ô chọn); cột Thịt · Mộc nhĩ · Trứng · Chay · Canh xếp theo tên thành phần và lựa chọn đã chụp, thứ không khớp vào cột Khác — suy ra 2026-10-21, Claude Code, chờ chủ repo | `POST /orders/{sales_order_id}/approval` · `/rejection` (đơn chờ), `POST /shop-blind/reopening` (nút người bấm), `POST /served-marks` (ghi đem ra); chủ quán qua lớp `quay_hoac_chu_quan` (T-308) | mở màn · `hello`/`changed` · quay lại cửa sổ · mạng về · nút *Đọc lại*; hàng chờ kéo 20 giây, bảng bàn không kéo (T-308) | giữ bản cũ kèm `Alert` giờ `read_at`; đứt luồng hiện `BaoMatKetNoi`, tự nối lại; hàng chờ và tiền đọc từ backend, không tính giá; khoảng mù chỉ khép khi bấm *Mở lại nhận đơn* (T-308) | `T-226`, `T-228`, `T-306`, `T-308`, `T-313`, `T-314`, `T-316`, `T-318`, `T-326`, `T-334` |
| `/chu-quan/tong-ket` — Tổng kết | `GET /sale-days/{sale_date}/summary`; ngày xem là `?ngay=YYYY-MM-DD`, thiếu thì `sale_date` của `GET /owner-overview` | — | mở màn · đổi ngày · quay lại cửa sổ · mạng về; **không** kéo theo chu kỳ — đọc theo kỳ, ngày đã qua ít đổi | `Alert`; `400 invalid_request` ⇒ *Ngày không hợp lệ*, không bày mục; ~~`supply_reminders` luôn ghi là kết quả hiện tại kèm `read_at` (2026-10-19, Claude Code)~~ — **không bày** `supply_reminders` nữa: trên sổ một ngày cũ nó không nói về ngày ấy; thay bằng một dòng dẫn sang *Còn thiếu gì* (`/chu-quan`) và *Cần mua thêm* (`/chu-quan#ky-can-mua`), cùng lối *Về tổng quan kỳ* tới `/chu-quan` (chủ repo yêu cầu 2026-12-07, Claude chọn *thay bằng dòng dẫn* thay vì bỏ trơn, `T-407`) | `P4A-03` · `T-407` |
| `/chu-quan/san-pham` — Sản phẩm | `GET /menu-categories` (mặc định; món của danh mục ẩn nằm trong `uncategorized_items`) | `POST /menu-items` · `PUT /menu-items/{menu_item_id}` (có lý do) · `PUT /menu-items/{menu_item_id}/image` (multipart `file` + `reason`; ảnh đọc qua `GET /menu-items/{menu_item_id}/image` theo `image_url`, chưa có thì về ảnh sẵn theo tên — 2026-11-20, T-307) | mở màn · quay lại cửa sổ · mạng về · sau ghi; **không** kéo theo chu kỳ | `Alert` *Chưa đọc được danh sách món*, không bày form; trang **không** bày giá, không gọi `/price-quotes` — giá do backend tính từ thành phần (2026-10-19, Claude Code) | `P4A-04` |
| `/chu-quan/menu-gia` — Menu & giá | `GET /menu` (giá mỗi tổ hợp) · `POST /price-quotes` **một lần cho mỗi món**, dòng `{menu_item_id, quantity: 1, option_ids: prices[0].option_ids}` — đọc `lines[0].components` (mã, tên, số lượng, giá gốc), vì hợp đồng không có đường đọc thành phần riêng · `GET /option-groups` (phụ thu) | `PUT /menu-components/{menu_component_id}/base-price` · `PUT /menu-options/{menu_option_id}/surcharge` · `PUT /menu-items/{menu_item_id}/components/{menu_component_id}` · `POST /menu-items/{menu_item_id}/discontinuation` — cả bốn có lý do | mở màn · quay lại cửa sổ · mạng về · sau ghi (khoá `menu` · `price-quotes` · `option-groups`, thêm `menu-categories` khi ngừng bán); **không** kéo theo chu kỳ | `Alert` *Chưa đọc được menu* kèm giờ của bản cũ; món tính thử lỗi bày *Chưa đọc được thành phần* và không nút sửa thành phần; số là số backend, màn chỉ định dạng `35.000đ`. Lời nhắc giờ bán trước khi đổi số lượng **luôn** hiện — hợp đồng không có đường đọc giờ bán, màn không đoán từ đồng hồ máy (`03-ham-gia.md` §4; suy ra 2026-10-20, Claude Code, chờ chủ repo) | `P4-05` |
| `/quay` — Hàng chờ quầy | `GET /counter/queue` (`tuyChonKeo`) · `GET /dining-tables` (nhãn bàn) · `GET /preorder-reminders` (kéo 20 giây — đường này không trả chu kỳ) | `POST /orders/{sales_order_id}/approval` · `/rejection` · `/departure` · `POST /shop-blind/reopening`; layout gọi `POST /preorder-releases` thân `{}` mỗi 20 giây (*máy POS tự gọi*, `05-luong-mang-di.md` §2) | tín hiệu `hello` · `changed` · chu kỳ backend · sau ghi | `BaoMatKetNoi` của layout; tạm dừng · quán mù chỉ theo `paused_since` · `blind_since`; đơn chờ và `active_orders` bày `lines` · `total_vnd` backend trả; rời quán chỉ ở `door_delivery` + `in_progress`, lỗi còn món chưa ra bàn thì báo và đọc lại (2026-10-21, theo phiếu Claude) | `P4-07` |
| `/quay/goi-mon` — Gọi món tại bàn | `GET /menu` · `GET /dining-tables` | `POST /table-orders` · `POST /price-quotes` (dòng combo) | mở màn · quay lại cửa sổ · mạng về · sau ghi; không kéo theo chu kỳ | lỗi đọc có nút đọc lại; mất phản hồi giữ nguyên thân và `submission_code`, khoá phiếu, chỉ gửi lại khi bấm *Gửi lại*; thành công xoá dòng, giữ bàn; tổng lấy backend (2026-10-21, theo phiếu Claude) | `P4-07` |
| `/quay/dien-thoai` — Đơn điện thoại | `GET /menu` | `POST /phone-orders` · `POST /price-quotes` (dòng combo) | mở màn · quay lại cửa sổ · mạng về · sau ghi; không kéo theo chu kỳ | cùng khuôn giữ dấu và thân gửi; giờ nhập gửi với `+07:00`; không trường bàn, phiên bàn hay mang về; thành công xoá phiếu (2026-10-21, theo phiếu Claude) | `P4-07` |
| `/quay/san-xuat` — Sản xuất · `/tram` — Bảng trạm | `GET /production-board` (`tuyChonKeo`) · `GET /menu` (tên nhân) · `GET /dining-tables` (nhãn bàn) — cả ba công khai; riêng quầy: `GET /counter/station-jobs` lớp `quay` (`tuyChonKeo`) · `GET /station-jobs/{id}/transfer-candidates` khi mở hộp thoại chuyển | quầy: `POST /served-marks` · `POST /production-batches` · `POST /production-batches/{id}/rollback` · `POST /station-job-transfers` · `POST /wrong-make-notes`; trạm: không | tín hiệu · chu kỳ backend · sau ghi đọc lại cả việc trạm và bảng sản xuất | luôn hiện *Cập nhật lúc* của `read_at`; *Hết việc* chỉ khi đọc được mà rỗng; đọc lỗi giữ bản cũ kèm cảnh báo (`05-realtime-va-du-phong.md` §1.3) | `P4-09` |
| `/chu-quan/danh-muc` — Danh mục | `GET /menu-categories` (mặc định, **cùng khoá** với Sản phẩm) | `POST /menu-categories` · `PUT /menu-categories/{menu_category_id}` · `POST /menu-categories/{menu_category_id}/hiding` (có lý do) · `PUT /menu-items/{menu_item_id}/category` (lý do chỉ khi chuyển) | mở màn · quay lại cửa sổ · mạng về · sau ghi; **không** kéo theo chu kỳ | `Alert` *Chưa đọc được danh mục*, không bày form (2026-10-19, Claude Code) | `P4A-05` |
| `/chu-quan/combo` — Combo | `GET /menu-combos` (mặc định) · `GET /menu-categories` (món chọn được khi lập, cùng khoá) | `POST /menu-combos` · `PUT /menu-combos/{menu_combo_id}/price` · `PUT /menu-combos/{menu_combo_id}` (tên · giá · món, T-315) · `PUT /menu-combos/{menu_combo_id}/image` (multipart, T-315) · `POST /menu-combos/{menu_combo_id}/hiding` (có lý do) | mở màn · quay lại cửa sổ · mạng về · sau ghi; **không** kéo theo chu kỳ | `Alert` *Chưa đọc được danh sách combo*; giá là `price_vnd` backend trả — **không** cộng giá món, không gọi `/price-quotes` (giá combo đặt riêng, `master_plan/shop-facts.md` §8.9) (2026-10-19, Claude Code) | `P4A-05` |
| `/chu-quan/topping` — Topping | `GET /option-groups` | `POST /option-groups/{option_group_id}/options` · `POST /menu-options/{menu_option_id}/hiding` · `…/unhiding` | mở màn · quay lại cửa sổ · mạng về · sau ghi; **không** kéo theo chu kỳ | phụ thu là số backend trả, không nhân theo suất ở màn; không tính giá (2026-10-19, Claude Code) | `T-210` |
| `/chu-quan/nhan-vien` — Nhân viên | `GET /staff-profiles` (mọi người không phải chủ quán) · `GET /attendance-days?from=<hôm nay>&to=<hôm nay>` · `GET /training-records` không lọc người, chỉ ghi nhận sống · `GET /accounts` (không lọc, chia nhóm theo `status`) · `GET /people` (người gắn được khi duyệt: chưa có tài khoản, không phải chủ quán) · `GET /sessions/current` (không nút khoá chính mình) | `POST /accounts/{account_id}/approval` · `/rejection` · `/lock` · `/unlock` (mật khẩu tạm ≥ 8 ký tự); các khối mới chỉ đọc | mở màn · quay lại cửa sổ · mạng về · nút Đọc lại từng nguồn; tài khoản sau ghi đọc lại như cũ; **không** kéo theo chu kỳ | mỗi số tổng có trạng thái riêng: cửa tương ứng lỗi hiện *Chưa đọc được*, không thành 0; lỗi tài khoản làm phần vai chưa đọc được nhưng vẫn giữ tổng người từ hồ sơ; nguồn khác và tài khoản vẫn hiện. Giữ danh sách hồ sơ cũ kèm cảnh báo và mốc; ô công/đào tạo lỗi không suy thành chưa tick/không cần đào tạo. Tài khoản giữ `Alert` *Chưa đọc được danh sách tài khoản*, `account_not_*` ⇒ *trạng thái đã đổi* và đọc lại. **Hôm nay** là ngày lịch Việt Nam trên máy, đúng khuôn `lichVietNam` của `BaoNghi` (ngoại lệ nguồn ngày cho màn này theo phiếu); `start_date` null hiện *Chưa nhập*, không thay ngày tạo; giờ đến HH:mm Việt Nam. `?nguoi=` thiếu không mở hồ sơ, giá trị lạ/người ngoài danh sách chỉ báo *Không tìm thấy người này trong danh sách.* (2026-12-06, NV-09, theo phiếu Claude) | `P4A-06` · `NV-09` |
| `/chu-quan/giao-viec` — Giao việc | `GET /assigned-tasks` (không `include_hidden`; lọc `?assignee_person_id=` trên URL) · `GET /people` (mọi người, không lọc) | `POST /assigned-tasks` · `PUT /assigned-tasks/{assigned_task_id}` · `/hiding` · `/marks` | mở màn · đổi lọc · quay lại cửa sổ · mạng về · sau ghi; **không** kéo theo chu kỳ | `Alert` *Chưa đọc được danh sách việc*; `assigned_task_*` đã đổi ⇒ báo rồi đọc lại; `person_not_found` gắn ô người nhận (2026-10-19, Claude Code) | `P4A-07` |
| `/chu-quan/nguyen-lieu` — Nguyên liệu | chuyển hướng về `/chu-quan/khoan-chi` (KC-14, 2026-11-24), giữ `?thu=` hợp lệ | — | — | — | `P4A-08` · `KC-14` |
| `/chu-quan/kho` — Kho | chuyển hướng về `/chu-quan/khoan-chi` (KC-14, 2026-11-24) | — | — | — | `P4A-09` · `KC-14` |
| `/chu-quan/khoan-chi` — Khoản chi | `GET /expense-categories` · `GET /expenses` theo `?tu` · `?den` · `?loai` · `?nguon`; ngày thiếu lấy `sale_date` của `GET /owner-overview`; đọc `?thu=` mở sẵn nguyên liệu | `POST /expense-categories` · `PUT`/`DELETE /expense-categories/{expense_category_id}` · `POST /expense-items` · `PUT`/`DELETE /expense-items/{expense_item_id}` · `POST /expenses` · `PUT`/`DELETE /expenses/{expense_id}` | mở màn · quay lại cửa sổ · mạng về · sau ghi; **không** kéo theo chu kỳ | tổng chung/theo mục/khoản con là `total_vnd`/`category_totals`/`item_totals` backend, không cộng ở trình duyệt; kỳ nhanh 7/10/14/30 ngày tính cả ngày kết thúc, từng mục lọc ngày riêng trong bộ lọc chung; hộp thoại có focus và chặn đóng khi đang ghi; bảng và mục có ẩn/hiện; nguồn của loại bắt buộc chọn, không chọn sẵn; ngày chi không mặc định; `sale_day_reconciled` gắn ô ngày (2026-10-19, Claude Code) | `P4A-10` |
| `/chu-quan/dao-tao` — Đào tạo | `GET /training-records` (lọc `?nguoi=` · `?an=1`) · `GET /people` · `GET /assigned-tasks` · hướng dẫn mở bằng `?viec=` đọc `GET /assigned-tasks/{assigned_task_id}/guides` (`?an-hd=1`); ảnh · video phát từ `GET /assigned-task-guides/{assigned_task_guide_id}/file` | `POST /training-records` · `PUT /training-records/{training_record_id}` · `POST /training-records/{training_record_id}/hiding` · `POST /assigned-tasks/{assigned_task_id}/guides` (multipart) · `PUT /assigned-task-guides/{assigned_task_guide_id}` · `POST /assigned-task-guides/{assigned_task_guide_id}/hiding` | mở màn · quay lại cửa sổ · mạng về · sau ghi; **không** kéo theo chu kỳ | sửa ghi nhận gửi **cả hai** trường vì vắng nghĩa là không còn; trường trống khi thêm thì không gửi khoá; không tự kiểm cỡ tệp, `file_too_large` báo cỡ theo hợp đồng (2026-10-19, Claude Code) | `P4A-11` |

## 3. Lớp gọi API

### 3.1 Một lớp, sinh từ hợp đồng

- **Type sinh, không gõ tay.** `fe/src/lib/api/schema.ts` sinh từ `openapi.yaml` bằng `npm run gen:api` trong `fe/`
  (openapi-typescript, cờ `--enum-values` để có danh sách mã lỗi lúc chạy). Hợp đồng đổi ⇒ chạy lại lệnh và
  commit file sinh cùng lượt; `scripts/fe-check.sh` (`P4-03`) làm cổng đỏ khi file sinh lệch hợp đồng.
- **`int64` sinh thành số JavaScript** (`number`). Chấp nhận vì mã và số tiền của một quán nằm xa giới hạn số
  nguyên an toàn (**ADR-102** điểm 5).
- **Mọi lời gọi đi qua `fe/src/lib/api/client.ts`** (openapi-fetch có kiểu theo đường gọi): `createApi` dựng
  client, `call` đổi kết quả thành `ApiResult`. Không màn nào tự viết `fetch` tới backend.
- **Ba hình thất bại** (`ApiFailure`), theo `01-hop-dong-api.md` §3 và **ADR-102** điểm 1 · 2:

  | `kind` | Khi nào | Màn làm gì |
  |---|---|---|
  | `rejected` | backend trả hình `Error` với một `code` có trong `ErrorCode` | chọn chữ **theo `code`**, không theo status; có `field` thì gắn vào đúng ô |
  | `no_response` | không có phản hồi của backend — mất mạng, hay tầng chuyển tiếp không nối được backend | lệnh ghi: *chưa rõ kết quả*, không mời gửi lại ngầm; đường đọc: giữ bản cũ kèm cảnh báo theo nhóm |
  | `unexpected` | có phản hồi nhưng lạ hình — mã không có trong hợp đồng, thân không phải `Error` | coi như lỗi hệ thống; mã lạ là dấu hợp đồng và code lệch ⇒ `F-XXX` |

- **Không thử lại** ở lớp này — lệnh ghi không thử lại ngầm, đường đọc không thử lại lời từ chối có `code`
  (**ADR-102** điểm 2). Đường đọc gặp `no_response` **cũng không** thử lại ngầm (chốt 2026-10-20, `P4-05`, Claude Code):
  `retry: false` giữ nguyên; màn giữ bản cũ kèm cảnh báo và đọc lại khi quay lại cửa sổ, khi mạng về, hay khi người bấm
  *Đọc lại*. Màn sống (quầy, trạm) còn kéo theo chu kỳ của `P4-06`.
- **Một `QueryClient`** ở `fe/src/lib/api/provider.tsx` (sửa 2026-10-19, `T-202`): `retry: false`; *đọc lại khi quay
  lại cửa sổ* để mặc định của TanStack Query (bật) — **ADR-102** điểm 3. Màn nào muốn tắt cho một query phải ghi lý do
  ở dòng của nó trong §2. Test: `fe/src/lib/api/provider.test.tsx`.
- **Danh tính** (sửa 2026-10-14, `P4-04`, **ADR-109** điểm 6): cookie phiên `banhcuon_phien` `HttpOnly` do backend
  đặt; trình duyệt tự gửi tới `/api` cùng origin (`credentials: "same-origin"`), code **không** đọc hay cất mã phiên.
  Header chọn tên `X-Person-Id` đã gỡ ở `T-190`. Phiên đọc bằng `usePhien()` (`fe/src/lib/auth/session.ts`,
  `GET /sessions/current`; 401 ⇒ chưa đăng nhập); đăng nhập, đăng xuất, đổi mật khẩu xoá sạch cache của người trước.
  Khung theo vai chọn ở `fe/src/lib/auth/khung.ts` — vai chọn màn, **không** mở quyền.
- **Test:** `fe/src/lib/api/client.test.ts` — lời từ chối mẫu `option_combination_invalid` kèm `field`, mã lạ,
  thân không phải JSON, mất kết nối, tầng chuyển tiếp không nối được backend, không gửi header danh tính.

**Phiên khách** (2026-10-28, phiếu Claude, ADR-131): `usePhienKhach()` ở `fe/src/lib/khach/session.ts`
đọc `GET /customer-sessions/current` bằng cookie HttpOnly riêng của backend; không đọc/lưu cookie trong JavaScript.
Cache khách dùng khoá `customer-sessions` và `customer-accounts`, tách khỏi người làm. Đăng nhập, đăng xuất và đặt lại
mật khẩu khách huỷ truy vấn đang chạy, dọn cache khách và giỏ nháp web (giữ nháp QR); không kết thúc phiên người làm. Form tài khoản
và lịch sử gặp 401 chuyển về `/khach/dang-nhap`; form đăng nhập sai chỉ hiện lỗi. Query không thử lại ngầm.

**Trang `/chu-quan/nhan-vien`** (2026-12-06, NV-09, theo phiếu Claude): `useHoSoNhanVien` dùng khoá
`["staff-profiles"]`; `useCongNhanVien(from, to)` dùng `["attendance-days", from, to]`, hai ngày đều là hôm nay
ở §2. Dùng lại `useGhiNhan(undefined, false)` của trang Đào tạo, khoá `["training-records", { nguoi, an }]`,
không tạo hook đọc thứ hai. Ba cửa đọc dùng type sinh từ hợp đồng và mặc định đọc lại khi mở màn · quay lại cửa sổ ·
mạng về của `ApiProvider`; không polling, không ghi tay cache. `?nguoi=` ở URL, không sao chép vào state;
lỗi từng nguồn qua `loiNhanVien` theo `code`, `unauthenticated`/`owner_only` có lời riêng, mã khác hiện *Mã: …*.

### 3.2 Tầng chuyển tiếp cùng origin

Trình duyệt chỉ gọi server Next (**ADR-102** điểm 6): `/api/<đường gọi của hợp đồng>` → backend ở
`BANHCUON_BE_URL` (biến môi trường **phía server**, không tiền tố `NEXT_PUBLIC_`; mặc định
`http://127.0.0.1:8080`, cổng mặc định của `be/cmd/server`). File: `fe/src/app/api/[...path]/route.ts`.

- Chạy cho từng request, không cache; trả nguyên status, thân, `Content-Type`, `Cache-Control`, `Allow`.
- Chuyển `Accept`, `Content-Type`, `Cookie`, `Origin`, `Last-Event-ID` — không header nào khác lên backend
  (sửa 2026-10-14, `P4-04`: `Origin` để backend chặn cửa ghi khác nguồn; `X-Person-Id` thôi chuyển). Trả về mọi
  dòng `Set-Cookie` riêng rẽ, không gộp. Test: `fe/src/app/api/[...path]/route.test.ts`.
- Thân backend đi ra dưới dạng luồng, nén tắt (`fe/next.config.ts`) ⇒ `text/event-stream` không bị đệm.
- Đường dẫn lấy nguyên từ URL, không giải mã lại — `%2F` trong mã QR tới backend như cũ (`QC-12`).
- Không nối được backend ⇒ `502` kèm header `x-banhcuon-upstream-unreachable` (lớp gọi API đọc thành
  `no_response`). Backend không bao giờ đặt header ấy.
- Trình duyệt đi ⇒ lời gọi lên backend huỷ theo. Điều này và *luồng quầy đóng thì backend thấy đóng* là việc
  `P4-06` chứng minh trên app thật (**ADR-102** điểm 7).

Đo 2026-10-13 (Claude Code, `P4-02`, backend thật + `next start`): `GET /menu` qua Next ra cùng `shasum` với gọi
thẳng backend; `/counter/queue` không danh tính `401 unauthenticated`, có `X-Person-Id` thì backend đọc người
(`403 not_on_counter_duty`) — header tới nơi; `POST /price-quotes` lời từ chối kèm `field` đi nguyên; mã QR
`a%2Fb` ra cùng lời backend; `405` giữ `Allow`; sự kiện `hello` của luồng trạm tới sau 0,01 giây — không đệm;
backend tắt ⇒ `502` kèm header trên.

### 3.3 Lớp realtime và nhiều tab (`P4-06`, 2026-10-20)

- **Luồng là tín hiệu đọc lại** (**ADR-097**): `TinHieuProvider` mở luồng bằng client của `useApi()` (`parseAs: "stream"`,
  không `EventSource`), đọc khung SSE; `hello` · `changed` ⇒ `invalidateQueries()` **mọi** query (không bảng tín hiệu → query,
  ADR-097 bác bảng ấy); `heartbeat` chỉ giữ mốc còn sống. Dữ liệu kèm tín hiệu không vào cache.
- **Đứt** = luồng kết thúc, lỗi, trả khác 200, mất phản hồi, hay **im 25 giây** (2,5 nhịp heartbeat 10 giây — chốt ở đây, câu fe-01 §8.3
  của ADR-102 điểm 8). Đứt ⇒ huỷ lời gọi, `BaoMatKetNoi` hiện (`role="alert"`, không nút, dính đầu màn), nối lại sau 1 · 2 · 4 · 8 rồi
  10 giây, về lại 1 giây sau một `hello`. Lần nối đầu chưa hiện banner. Tab nền giữ luồng (luồng quầy là dấu hiệu *quán còn nhìn thấy*).
- **Kéo theo chu kỳ:** đường đọc sống trải `tuyChonKeo()` — `poll_interval_seconds × 1000`, chưa có lần đọc thì 20 giây (hằng của
  hợp đồng), cả khi tab nền, cả khi luồng sống (**ADR-102** điểm 1).
- **Nhiều tab:** đăng nhập thành công và đăng xuất gửi `{ loai: "doi-phien", tab }` trên `BroadcastChannel("banhcuon-phien")`;
  `KhungTheoVai` của tab **khác** xoá sạch cache rồi về `/dang-nhap`; tin của chính tab hay tin lạ bị bỏ qua.
- **Đo trên app thật** 2026-10-20 (Claude Code, backend thật + `next dev` + Chromium): qua Next, `hello` của luồng trạm tới sau 29 ms —
  không đệm; POS đứng quầy mở `/quay` ⇒ đơn web `201`, tín hiệu `changed` ⇒ màn đọc lại; tắt backend ⇒ banner; bật lại ⇒ nối lại,
  đọc lại, banner tắt; **đóng tab quầy ⇒ đơn web kế tiếp `409 shop_not_seeing_orders`** — backend thấy luồng quầy đóng qua Next
  (ba điều của **ADR-102** điểm 7 đều làm được qua Next, không cần `F-XXX`); hai tab chủ quán, đăng xuất ở tab A ⇒ tab B về
  `/dang-nhap` sau 168 ms. `next dev` mở luồng hai lần lúc vào màn vì React chạy hiệu ứng hai lần ở chế độ phát triển; lần đầu bị huỷ.

## 4. Danh mục component dùng chung

**Ba tầng và chiều import** — chủ repo chọn 2026-10-19 (`T-202`, lấy đề xuất `fe-04` §1):

| Tầng | Thư mục | Giữ gì |
|---|---|---|
| 1 | `fe/src/components/ui/` | primitive shadcn sinh bằng CLI; không fetch, không đọc store, không quyết quyền |
| 2 | `fe/src/components/shared/` | thành phần nghiệp vụ dùng ở **≥ 2** nhóm màn hay khung; nâng lên khi có nơi dùng thứ hai |
| 3 | `fe/src/app/<route>/_components/` | thành phần riêng một màn, đặt cạnh route |

Import chỉ đi **3 → 2 → 1** (tầng 3 dùng thẳng tầng 1 được); tầng 2 không import route hay thành phần riêng của route.
Thư mục theo miền đã có (`fe/src/components/tai-khoan/`, `P4-04`) giữ nguyên tới khi một bước chạm nó thì chuyển về
đúng tầng cùng lượt — không dời hàng loạt chỉ để cho gọn.

Primitive giao diện là shadcn/ui, thêm bằng CLI ghim của `fe/` (`npx shadcn add <tên>` trong `fe/`) vào
`fe/src/components/ui/`, **từng cái khi một màn cần** (**ADR-100**). Một thành phần được nâng lên dùng chung khi
có nơi dùng thứ hai (**ADR-102** điểm 8) và thêm một dòng ở đây cùng lượt.

| Component | Ở đâu | Làm gì | Ai dùng | Bước |
|---|---|---|---|---|
| `Table` (tầng 1) | `fe/src/components/ui/table.tsx` | primitive bảng của shadcn (`npx shadcn add table`), mọi bảng dữ liệu dùng nó thay `<table>` tự dựng; khung `data-slot="table-container"` tự cuộn ngang, nhưng nằm trong vùng cuộn đã nhận focus (`role="region"` có `tabindex`) thì để vùng ấy cuộn (luật ở `fe/src/app/globals.css`); trang có CSS riêng trung hoà nowrap, chiều cao ô tiêu đề và nền khi rê chuột của primitive trong CSS của trang (2026-12-04, Claude, F-086) | Theo dõi món của khách · Vận hành · Combo · Giao việc · Sản phẩm · Khoản chi · Tổng kết theo kỳ | `T-397` |
| `OChat` (tầng 2) | `fe/src/components/shared/o-chat.tsx` | nhận `khung`, ba thẻ Tin nhắn · Báo nghỉ · Hỏi quán, chứa `HopTin`, `BaoNghi` và `HoiQuan`; vỏ không chặn màn, mở/đóng và Esc trả focus; mở focus Nội dung tin; giữ state khi đóng, xoá khi đổi người; cờ `NEXT_PUBLIC_CHAT_ENABLED` chỉ bật khi bằng `"true"`; ngoài `TinHieuProvider` (2026-11-05, theo phiếu Claude); truyền `khung` vào `HoiQuan` để hiện mặt người làm (2026-11-08, theo phiếu Claude); truyền `nguoiBam` từ `display_name` của phiên cho thẻ đề xuất, đổi người tháo cả hội thoại (2026-11-09, theo phiếu Claude) | layout `/quay` · `/tram` · `/chu-quan` | `CHAT-04` · `CHAT-14` · `CHAT-32` · `CHAT-07` · `CHAT-09` · `CHAT-11` |
| `HoiQuan` (tầng 2) | `fe/src/components/shared/hoi-quan.tsx` | hỏi `POST /chat/turns`, chỉ gửi sáu lượt có câu trả lời thật; đóng huỷ yêu cầu hỏi, hội thoại chỉ ở state; không `khung` giữ mặt khách: nguồn, giờ:phút Việt Nam và link menu khi suy giảm/lỗi (2026-11-05, theo phiếu Claude); có `khung` hiện mặt người làm: chữ dẫn chỉ đọc theo quyền tài khoản, tên nguồn và mốc giờ:phút:giây Việt Nam, lời mốc đọc hoặc cảnh báo không nguồn; câu trả lời, suy giảm/lỗi kèm link màn tay theo `khung`, 401 `unauthenticated` nhắc đăng nhập lại, không tự gọi lại (2026-11-08, theo phiếu Claude); nhận `nguoiBam` và bảng `cuaGhi` (mặc định rỗng), hiện `TheDeXuat` cho mọi lượt có `proposal` ở mặt người làm, chỉ lượt cuối khi mở được bấm; lượt hỏi mới hoặc đóng loại thẻ cũ vĩnh viễn, lệnh ghi đang gửi vẫn chờ kết quả; mặt khách bỏ qua đề xuất (2026-11-09, theo phiếu Claude) | `OChat` · `OChatKhach` | `CHAT-07` · `CHAT-09` · `CHAT-11` |
| `TheDeXuat` (tầng 2) | `fe/src/components/shared/the-de-xuat.tsx` | bản chụp đề xuất bất biến: dòng kiểm, nguồn và giờ Việt Nam, người bấm từ phiên, link màn tay theo `CuaGhi.manTay` hoặc khung; chỉ xác nhận qua `goi` của bảng `operationId` → `CuaGhi`, `cuaGhiChat` có bốn cửa giao việc (CHAT-15) và thêm sáu cửa đào tạo (CHAT-16): gắn/sửa/ẩn hướng dẫn, tạo/sửa/ẩn ghi nhận; thêm năm cửa nguyên liệu (CHAT-17): thêm nguyên liệu, đặt đơn vị, ghi/sửa con số ngày, đặt tỉ lệ nhắc, với link *Xem Nguyên liệu* chỉ ở khung chủ quán (`/chu-quan/nguyen-lieu`) (2026-11-10, theo phiếu Claude); gắn hướng dẫn gửi multipart chỉ chữ, đúng hai phần `kind=text` rồi `body`, không gửi tệp hay tải URL; `CuaGhi.chonNguoi` cho ô chọn người nhận khi giao việc hoặc người được ghi khi tạo ghi nhận đọc `GET /people` khi chỉ thiếu đúng trường ấy, giữ đủ danh sách và mốc đọc, gửi bản chụp cộng người đang chọn, đã bấm thì khoá lựa chọn; thiếu dòng/người, còn trường cần chọn hoặc đủ 10 phút từ mốc đọc sớm nhất của đề xuất thì không ghi; sinh dấu khi dựng thẻ cho cửa có dấu, chưa rõ kết quả chỉ gửi lại cùng dấu và thân khi thẻ còn sống; chặn bấm lặp, không huỷ lệnh đã gửi, không đọc lại số sau ghi (2026-11-09, theo phiếu Claude) | `HoiQuan` ở mặt người làm | `CHAT-11` · `CHAT-15` · `CHAT-16` · `CHAT-17` |
| `OChatKhach` (tầng 2) | `fe/src/components/shared/o-chat-khach.tsx` | nút nổi tròn *Trợ lý bánh cuốn* góc phải dưới, bấm lại để đóng; mở lười, đóng ẩn và trả focus, Esc đóng; chứa `HoiQuan`, khoá theo tài khoản khách; cùng cờ chat, ẩn ở ba khung nội bộ (2026-11-05, theo phiếu Claude); ở trang có `ThanhTabKhach` (`coThanhTabKhach`) nút và bảng nâng lên trên thanh (2026-11-24, phiếu Claude) | layout gốc trong `ApiProvider` | `CHAT-07` · `T-300` · `T-374` |
| `BaoNghi` · `useBaoNghi` (tầng 2) | `fe/src/components/shared/bao-nghi.tsx` · `fe/src/components/shared/du-lieu-bao-nghi.ts` | `/tram` và `/quay` đọc `GET /leave-notices/mine`, tự báo `POST /leave-notices`; `/chu-quan` chỉ đọc `GET /leave-notices` từ hôm nay tới hôm nay + 30 ngày, ghi `POST /leave-notices/{leave_notice_id}/acknowledge`; cả ba huỷ qua `POST /leave-notices/{leave_notice_id}/cancel` theo `can_cancel`; ngày lịch Việt Nam, loại danh sách theo backend; thẻ kiểm trước gửi, chưa rõ kết quả giữ dấu và thân để gửi lại, huỷ/đã biết luôn đọc lại; chỉ đọc khi thẻ đang mở, ngày/thẻ/dấu ở state (2026-11-04, theo phiếu Claude) | `OChat` ở ba khung | `CHAT-32` |
| `HopTin` · `useHopTin` (tầng 2) | `fe/src/components/shared/hop-tin.tsx` · `fe/src/components/shared/du-lieu-hop-tin.ts` | `/tram` đọc `GET /station-messages/mine`, gửi `POST /station-messages/to-counter`; `/quay` và `/chu-quan` đọc `GET /station-messages/counter`, `GET /people`, gửi `POST /station-messages`; cả ba đọc `GET /dining-tables` và `GET /assigned-tasks/mine`; thẻ kiểm trước gửi, chưa rõ kết quả giữ dấu và thân để gửi lại; nháp chỉ ở state, query hộp kéo theo `tuyChonKeo()` và khoá theo người; *Việc của tôi* không nút; chỉ quầy có link màn tay Sản xuất cho canh/tráng/gấp, Gọi món cho tin khác có bàn (2026-11-04, theo phiếu Claude) | `OChat` ở ba khung | `CHAT-14` |
| `ChuyenGiaoDien` (tầng 2) | `fe/src/components/shared/chuyen-giao-dien.tsx` | nút sáng / tối, lưu lựa chọn ở localStorage; chưa chọn thì theo hệ thống (2026-10-22, theo phiếu Claude); ở thanh đầu `KhungTheoVai` đứng trước *Đăng xuất*, nút nổi góc dưới của root layout tự ẩn khi trang có nút ở thanh đầu (2026-10-22, chủ repo), nâng lên trên `ThanhTabKhach` khi trang có thanh ấy (2026-11-24, Claude) | root layout (nổi) · `KhungTheoVai` | `T-229` · `T-230` · `T-374` |
| Primitive shadcn: `Button` · `Input` · `Label` · `Checkbox` · `Field` · `Card` · `Alert` · `Separator` | `fe/src/components/ui/` | sinh bằng CLI ghim, không sửa tay focus, bàn phím, accessibility (**ADR-100** điểm 2) | mọi màn | `P4-04` |
| `TheTaiKhoan` · `Truong` · `Bao` · `NutGui` | `fe/src/components/tai-khoan/khung-form.tsx` | khung, ô nhập kèm lỗi, dòng báo, nút gửi của màn tài khoản — ghép từ primitive trên | năm màn tài khoản | `P4-04` |
| `KhungKhach` · `LoiDocKhach` | `fe/src/components/khach/khung.tsx` | khung khách, không còn điều hướng trên đầu — dùng `ThanhTabKhach`, đệm đáy 9rem để thanh tab và hai nút nổi (chat, sáng/tối) không che nội dung cuối trang (2026-11-24, chủ repo; 9rem: Claude, T-374); lỗi đọc kèm mốc và nút đọc lại | các trang `/khach/…` | `T-265` · `T-374` |
| `ThanhTabKhach` · `coThanhTabKhach` | `fe/src/components/khach/thanh-tab-khach.tsx` | thanh tab cố định dưới đáy, đọc **một** danh sách bốn mục Đặt món · Đơn đã đặt · Tài khoản · Yêu thích (thứ tự và chỗ hiện: chủ repo 2026-11-24); biểu tượng trên, nhãn dưới, mục khớp đường dẫn mang `aria-current` và màu cam; Tài khoản luôn trỏ `/khach/tai-khoan` và sáng ở các trang đăng nhập · đăng ký · quên/đặt lại mật khẩu · xác nhận Gmail (Claude quyết); hiện cả ở màn QR `/ban/[ma]` với đúng bốn mục web, không ở `/ban/[ma]/theo-doi` (chủ repo 2026-12-01, T-390, thay quyết định 2026-11-24 *không hiện ở màn QR*) | `KhungKhach` · `DatMonKhach` · `/ban/[ma]` | `T-374` · `T-390` |
| `NutTim` | `fe/src/components/khach/nut-tim.tsx` | nút thả/bỏ tim dùng chung cache trang Yêu thích, nhận diện món theo tập lựa chọn và combo theo suất mỗi combo; ghi xong đọc lại, 401 mời đăng nhập, mất phản hồi báo chưa rõ; chỉ hiện trên web, thẻ món và combo dùng mặc định, chi tiết món dùng lựa chọn đang chọn (2026-11-21, theo phiếu Claude) | `ThucDonKhach` · `ChonMonChiTiet` | `YT-06` |
| `FormKhach` | `fe/src/components/khach/form.tsx` | React Hook Form + Zod, primitive shadcn; gắn lỗi vào ô, chặn gửi trùng, 401 ở form riêng tư chuyển đăng nhập | các form khách | `T-265` |
| `DangNhapKhach` · `TaiKhoanKhach` · `DonKhach` · `QuenMatKhauKhach` · `DatLaiMatKhauKhach` | `fe/src/components/khach/` | các màn theo nguồn dữ liệu §2; miền khách trong phạm vi phiếu Claude 2026-10-28 | nhánh khách | `T-265` |
| `DatMonKhach` | `fe/src/app/dat-mon/dat-mon-khach.tsx` | đọc phiên tuỳ chọn, lối vào tài khoản qua `ThanhTabKhach` (thay `nav` góc trên, 2026-11-24, T-374), truyền prop `initialDelivery` cho `PhieuKhach`; refetch cùng khách không ghi đè nháp; QR không truyền prop | `/dat-mon` | `T-265` |
| `KhungTheoVai` | `fe/src/components/tai-khoan/khung-theo-vai.tsx` | gác lối vào khung theo phiên, thanh đầu có nút đăng xuất; ở `/quay` · `/tram` có liên kết *Cá nhân* (không đọc `usePathname`, 2026-11-24, T-376) | `/quay` · `/chu-quan` · `/tram` | `P4-04` · `T-376` |
| `TrangCaNhan` (tầng 2) | `fe/src/components/shared/trang-ca-nhan.tsx` | trang Cá nhân của người làm theo §2; nhãn vai khai riêng (tầng shared không import `app/chu-quan`), cùng chữ với màn Nhân viên | `/quay/ca-nhan` · `/tram/ca-nhan` | `T-376` |
| `ThanhDieuHuong` (tầng 3) | `fe/src/app/chu-quan/_components/thanh-dieu-huong.tsx` | `nav` giữa các trang chủ quán, đọc **một** danh sách mục; ba lối Tổng quan · Vận hành · Tổng kết hiện trực tiếp, các lối còn lại ở ba nhóm Bán hàng · Nhân sự · Kho & chi (T-335, chủ repo 2026-11-16); mục khớp đúng đường dẫn mang `aria-current`, nút nhóm hiện tên trang đang mở; thêm trang ⇒ thêm mục cùng lượt (test đỏ khi mục trỏ route chưa có `page.tsx`) | layout `/chu-quan/*` | `P4A-01`, `T-335` |
| `TongKetKy` · `BoChonKy` (tầng 3) | `fe/src/app/chu-quan/_components/tong-ket-ky.tsx` | khung tổng kết kỳ sau phần Lúc này; ba `Button` Hôm nay · Tuần này · Tháng này theo URL, `aria-pressed`, tiêu đề kỳ backend trong `aria-live`; tải, lỗi có Đọc lại, rỗng có chữ; dữ liệu ở `fe/src/app/chu-quan/_components/du-lieu-tong-ket-ky.ts` (2026-12-03, theo phiếu Claude) | `/chu-quan` | `TQ-09` |
| `KhoiDoanhThuKy` · `KhoiNguoiLamKy` · `KhoiKy` · `phanTramDoi` (tầng 3) | `fe/src/app/chu-quan/_components/khoi-doanh-thu-ky.tsx` · `khoi-nguoi-lam-ky.tsx` · `phan-tram-doi.ts` | khối của tổng kết theo kỳ, mỗi khối một `section` có id cố định (`ky-doanh-thu`, `ky-kenh`, `ky-doi-soat`, `ky-ban-chay`, `ky-nguoi-lam`, `ky-hieu-qua`) để đề xuất trỏ tới; nhận `OwnerPeriodSummary` qua props (2026-12-03, Claude Code); `ky-nguoi-lam` có thêm bảng *Số người từng ngày* (2026-12-04, Claude Code) | `TongKetKy` | `TQ-10` · `TQ-14` |
| `KhoiNguyenLieuKy` · `HopThoaiSoNgay` (tầng 3) | `fe/src/app/chu-quan/_components/khoi-nguyen-lieu-ky.tsx` · ghi qua `useDatSoNgay` ở `du-lieu-tong-ket-ky.ts` | khối `ky-nguyen-lieu` và `ky-can-mua`; hộp thoại theo khuôn `HopThoaiSuaCoLyDo` (focus, lý do bắt buộc, field gắn ô, một bấm một lời gọi), thêm nút *Về mặc định* gửi `null` (2026-12-03, Claude Code); `ky-can-mua` chia hai danh sách *Thứ cần mua* và *Thứ đã đủ*, danh sách sau trong `<details>` gốc như *Sản phẩm* — chưa có primitive shadcn tương ứng (2026-12-04, Claude Code) | `TongKetKy` | `TQ-11` · `TQ-13` |
| `TomTatKy` · `KhoiDeXuatKy` (tầng 3) | `fe/src/app/chu-quan/_components/khoi-de-xuat-ky.tsx` | tóm tắt `ky-tom-tat` và khối `ky-de-xuat`; câu đề xuất ghép ở FE, nhãn *Gợi ý, chủ quán quyết.* (2026-12-03, Claude Code) | `TongKetKy` | `TQ-12` |
| Primitive shadcn `Dialog` | `fe/src/components/ui/dialog.tsx` | hộp thoại: focus vào khi mở, trả về nút mở khi đóng, `Esc` đóng (Radix) | hộp thoại sửa có lý do | `P4-05` |
| `HopThoaiSuaCoLyDo` (tầng 3, khuôn) | `fe/src/app/chu-quan/_components/hop-thoai-sua-co-ly-do.tsx` | một hộp thoại cho bốn lệnh sửa có lý do của *Menu & giá* — §6 | `/chu-quan/menu-gia` | `P4-05` |
| `TinHieuProvider` · `BaoMatKetNoi` · `tuyChonKeo` · `chuKyKeoMs` | `fe/src/lib/realtime/tin-hieu.tsx` | lớp realtime chung — §3.3 | layout `/quay` · `/tram`, trang `/chu-quan/van-hanh`; màn quầy · trạm trải `tuyChonKeo()` vào `useQuery` | `P4-06`, `T-306` |
| `BangSanXuat` · `useSanXuat` (tầng 2) | `fe/src/components/shared/bang-san-xuat.tsx` · `du-lieu-san-xuat.ts` | bảng sản xuất **không nút**; nút của quầy nằm ngoài | `/tram` · `/quay/san-xuat` | `P4-09` |
| `TuNhaDonHen` (tầng 3) | `fe/src/app/quay/_components/tu-nha-don-hen.tsx` | máy quầy tự nhả đơn hẹn theo chu kỳ; lỗi thì nói ra | layout `/quay` | `P4-07` |
| `BoSoanMon` (tầng 2) | `fe/src/components/shared/bo-soan-mon.tsx` | món lẻ, radio mặc định, số lượng, mang về tuỳ màn; nhóm có điều kiện chỉ có mặt khi chọn ít nhất một mã trong tập điều kiện, vắng thì bỏ lựa chọn, có mặt lại thì chọn mặc định nếu có; món lẻ tra đúng tập `option_ids` trong `prices`; combo chọn riêng từng suất, gom suất cùng món và tổ hợp, lấy giá dòng từ `POST /price-quotes`, chưa có giá thì chưa gửi; không tính tiền ở FE (2026-10-21, theo phiếu Claude) | `/quay/goi-mon` · `/quay/dien-thoai`; dành để `P4-10` dùng lại | `P4-07` |
| `DongMonDaGhi` (tầng 2) | `fe/src/components/shared/dong-mon-da-ghi.tsx` | bày dòng món và định dạng tiền backend bằng `Intl.NumberFormat("vi-VN")` + `đ` | hàng chờ · đơn đang làm; hàm định dạng dùng cả bộ soạn | `P4-07` |
| `PhieuKhach` (tầng 3) · `loiKhach` | `fe/src/app/ban/_components/phieu-khach.tsx` · `loi-khach.ts` | dùng `ThucDonKhach` (2026-10-23, theo phiếu Claude, T-232), tính thử cả giỏ, gửi giữ dấu; lời từ chối theo phiếu; h1 màn QR có biểu tượng `QrCode` ẩn với trình đọc màn hình và chữ `Bàn {số}` khi nhãn chỉ gồm chữ số sau trim, nhãn khác giữ nguyên; màn `/dat-mon` giữ h1 `Đặt món` không biểu tượng (2026-10-21, chủ repo, T-222). Trên màn QR, ảnh dưới tên quán liên kết tới `/gioi-thieu?ban=…` (T-288). Nút Đặt món trên màn QR mở hộp xem lại bàn, món, lựa chọn, số lượng và tổng (mỗi dòng giỏ hiện như tóm tắt: một dòng lựa chọn gộp theo nhóm và giá dòng do backend tính, không liệt kê từng suất combo — 2026-12-04, chủ repo, T-402); huỷ giữ giỏ, đồng ý mới gửi; Gửi lại sau mất phản hồi giữ luồng cũ (2026-11-05, chủ repo, T-302). Menu có *Canh bánh cuốn* mà giỏ chưa có dòng canh thì nút Đặt món (QR) và Đặt đơn (web) mở hộp nhắc *Chọn canh* / *Không lấy canh, vẫn đặt* — chỉ nhắc, đơn 0 bát vẫn hợp lệ theo `master_plan/shop-facts.md` §4.5; Gửi lại không nhắc (2026-12-04, chủ repo chọn *nhắc, vẫn cho đặt* cho cả hai màn, T-401). | `/ban/[ma]` · `/dat-mon` | `P4-10` |
| `ThucDonKhach` (tầng 3) | `fe/src/app/ban/_components/thuc-don-khach.tsx` | Thẻ combo/món lẻ theo mẫu Gemini: ảnh ngang phía trên dùng `AnhSanPham`, dẫn tới `/thuc-don/[loai]/[id]` và giữ mã bàn qua `ban`; tên/giá cùng hàng, combo có nút Thành phần, một nút gộp lựa chọn mở các nhóm ngay trong thẻ (`LuaChonThe`), chọn xong bảng giữ mở, Chay ẩn Lượng nhân; thanh cam hiển thị số lượng và tổng báo giá API của các dòng thuộc thẻ, chưa có báo giá thì báo đang tính. Chỉ đổi hai khối menu, giữ nguyên tóm tắt (2026-10-29, chủ repo, T-269). Nhãn Thường/Nhiều nhân hiển thị Vừa/Nhiều; giá, mặc định và mã lựa chọn theo menu. Chọn nhóm ngay trước khi thêm; combo chọn chung cho mọi suất phù hợp, mỗi lần thêm giữ lựa chọn riêng, mặc định theo menu (thịt + Thường hiển thị Vừa); tóm tắt chỉ đọc lựa chọn, giữ sửa số lượng/xoá (2026-10-26, chủ repo, T-258). Món lẻ cùng mã món và tập lựa chọn gộp số lượng khi đọc/ghi nháp, áp dụng cả thêm từ trang chi tiết; khác lựa chọn giữ dòng riêng (2026-10-28, chủ repo, T-268). Hàng thẻ danh mục theo API lọc cùng ô tìm món, nhóm món theo danh mục và Món khác; danh mục rỗng giữ bố cục COMBO rồi MÓN LẺ (2026-11-04, theo phiếu Claude), bước `T-237`. Tìm tên không dấu, dải giỏ và tóm tắt giữ chỉ số dòng; token sáng/tối và kiểu trong CSS thường `fe/src/app/ban/_components/thuc-don-khach.css` có lớp gốc `.khach-menu` + Tailwind (2026-10-23, theo phiếu Claude, T-233); CSS module bị luật Turbopack đọc như CSS thường (F-075). Cột Số lượng của tóm tắt có nút − / + quanh ô gõ tay; − tắt ở 1, bỏ dòng bằng thùng rác (2026-12-04, chủ repo yêu cầu, Claude quyết cách tắt, T-400) | `/ban/[ma]` · `/dat-mon` | `T-232` |
| `ChonMonChiTiet` (tầng 3) | `fe/src/app/thuc-don/chon-mon-chi-tiet.tsx` | Bộ chọn nhóm theo menu, số lượng nguyên dương, giá món lẻ theo tổ hợp; thêm vào giỏ nháp chung theo bàn/web, combo áp lựa chọn chung từng suất phù hợp; xác nhận tại chỗ rồi về menu xem giỏ (2026-10-26, chủ repo, T-258) | `/thuc-don/[loai]/[id]` | `T-258` |
| `useNhapKhach` · `dungLai` | `fe/src/lib/nhap-khach.ts` | Zustand theo `qr:{ma}` và `web`, chỉ mã món/combo, số lượng, lựa chọn và suất; dựng lại với menu hiện tại, bỏ dòng không còn; `xoaHet()` xoá mọi khoá; không lưu bộ nhớ trình duyệt (2026-10-21, theo phiếu Claude) | hai màn khách | `P4-10` |
| `SoanDon` · `useMenuSoan` (tầng 3) | `fe/src/app/quay/_components/soan-don.tsx` · `du-lieu-soan-don.ts` | hai phiếu dùng chung khuôn gửi một lần, giữ dấu và thân khi chưa rõ kết quả (2026-10-21, theo phiếu Claude) | `/quay/goi-mon` · `/quay/dien-thoai` | `P4-07` |
| `TrangNhanVien` · `TongQuanNhanVien` · `DanhSachNhanVien` · `HoSoNhanVien` · `ThongTinNhanVien` · `TaiKhoanNhanVien` (tầng 3) | `fe/src/app/chu-quan/_components/nhan-vien.tsx` · `fe/src/app/chu-quan/_components/nhan-vien-danh-sach.tsx` · `fe/src/app/chu-quan/_components/nhan-vien-tai-khoan.tsx` | Ghép số tổng, bảng shadcn có vùng cuộn nhận focus, hồ sơ theo URL chỉ đọc vai · ngày bắt đầu · thời gian đã làm · trạng thái tài khoản; giữ nguyên phần tài khoản ở cuối. Hàm lịch Việt Nam, số tháng đã làm và người cần đào tạo ở `fe/src/app/chu-quan/_components/nhan-vien-hien-thi.ts`; chưa có sửa ngày bắt đầu, chấm công, đánh giá, tiền công, việc hay ghi chú (2026-12-06, NV-09, theo phiếu Claude) | `/chu-quan/nhan-vien` | `NV-09` |
| `TrangSanPham` · `FormBanLai` (tầng 3) | `fe/src/app/chu-quan/_components/san-pham.tsx` · `fe/src/app/chu-quan/_components/form-ban-lai.tsx` | Ngăn Cập nhật có form Bán lại cho món đã ngừng, bắt buộc lý do, xong báo và đọc lại danh sách cùng giá (2026-11-04, theo phiếu Claude). | `/chu-quan/san-pham` | `T-243` |
| `FormAnhSanPham` (tầng 3) | `fe/src/app/chu-quan/_components/form-anh-san-pham.tsx` | Phần *Ảnh sản phẩm* trong ngăn Cập nhật: chọn JPEG · PNG · WebP ≤ 5 MiB, xem trước, lý do bắt buộc, lưu xong đọc lại danh sách; `AnhSanPham` ưu tiên ảnh tải lên (món `/menu-items/…`, combo `/menu-combos/…`) → `anhMenu` → ảnh sẵn (2026-11-20, Codex làm, Claude duyệt; đổi thứ tự 2026-11-24, Claude, T-315: ảnh combo chủ quán tải lên phải hiện ở menu khách, chưa có thì về ảnh trình bày chung). | `/chu-quan/san-pham` | `T-307` |

## 5. Bước sau đọc gì ở đây

| Bước | Lấy gì |
|---|---|
| `P4-03` | §3.1 lệnh sinh type để so lệch; §3.2 để biết tầng chuyển tiếp là chỗ duy nhất gọi `fetch` thẳng |
| `P4-04` | §3.1 danh tính bằng cookie phiên (đã làm; chữ *`personId` · tên đang chọn* cũ bỏ 2026-10-19, `T-202`) |
| `P4-05` | §1 · §2 thêm dòng màn đầu tiên; §3.1 cấu hình thư viện truy vấn; §4 primitive đầu tiên |
| `P4-06` | §3.2 ba điều phải chứng minh trên luồng thật |

## 6. Khuôn một màn — rút từ trang thử *Menu & giá* (`P4-05`, 2026-10-20)

Trang đầu chạm tiền đã qua test viết trước, duyệt diff và chạy thật cùng backend; màn sau làm **theo** khuôn này, khác
thì ghi lý do ở dòng §2 của mình. File mẫu: `fe/src/app/chu-quan/_components/du-lieu-menu-gia.ts` · `menu-gia.tsx` ·
`hop-thoai-sua-co-ly-do.tsx`; test mẫu: `fe/src/app/chu-quan/menu-gia/menu-gia.test.tsx`.

| Phần | Khuôn |
|---|---|
| Dữ liệu | một file `du-lieu-<màn>.ts`: mỗi đường đọc một `useQuery`, khoá bắt đầu bằng tên đường gọi (`["menu"]`, `["option-groups"]`, `["price-quotes", id, …]`) để màn khác cùng đọc thì cùng khoá; lời từ chối đổi chữ trong **một** hàm `loi<Màn>(failure)` theo `code`, không theo status |
| Danh sách | giữ thứ tự backend, không tự xếp; mỗi mục một `section` có `aria-label` là tên — test tìm bằng `getByRole("region")` |
| Số tiền | chỉ định dạng số backend trả (`toLocaleString("vi-VN")` + `đ`); không cộng, không nhân, không suy giá — `check-fe-rules` chặn phần bắt được |
| Sửa có lý do | `Dialog` của shadcn mở từ nút có `aria-label` *động từ + tên*; ô số chỉ nhận chữ số; lý do bỏ khoảng trắng đầu cuối, rỗng ⇒ lỗi ở ô, không gửi; lỗi ô gắn `aria-invalid` và `aria-describedby`; `field` của lời từ chối gắn đúng ô, không có `field` thì bày trong hộp thoại |
| Gửi | một lần bấm một lời gọi (cờ chặn + nút tắt, chữ *Đang lưu…* kèm vòng quay); `no_response` ⇒ *chưa xác nhận được kết quả*, không gửi lại ngầm |
| Sau ghi | thành công ⇒ đóng hộp thoại, báo `role="status"`, chỉ `invalidateQueries` các khoá của màn rồi đọc lại; đọc lại lỗi ⇒ *Đã lưu nhưng chưa đọc lại được*; `*_not_found` hay trạng thái đã đổi ⇒ báo rồi đọc lại |
| Chỉ báo tải | lần đọc đầu: khung xương `role="status"` *Đang tải …*; đang ghi: vòng quay trên nút; đọc lại mà còn bản cũ: dòng nhỏ *Đang cập nhật…*, bản cũ giữ trên màn |
| Mất kết nối | lỗi đọc giữ bản cũ kèm `Alert` có giờ của bản ấy; nút *Đọc lại* |
| Test viết trước | backend giả bằng `fetch` tiêm vào `ApiProvider`, trả được lời hứa chưa giải để thử trạng thái chờ; mỗi ca kiểm **thân** lệnh ghi đúng hợp đồng và **số lần** đọc lại; cài lỗi *bỏ đọc lại* phải làm test đỏ |


## Nút Google cho khách — T-267, 2026-10-28

Theo ADR-132, `GoogleKhach` ở `fe/src/components/khach/google.tsx` dùng chung
cho `/khach/dang-ky` và `/khach/dang-nhap`, trên form với dòng ngăn “hoặc”.
Chỉ hiện khi có NEXT_PUBLIC_GOOGLE_CLIENT_ID; Makefile truyền biến này cho FE.
Script Google Identity Services nạp một lần bằng next/script; nút continue_with dùng locale vi.
Callback gửi credential qua lớp API tới POST /customer-sessions/google; thành công
dọn cache khách và chuyển /khach/tai-khoan như đăng nhập mật khẩu. email_taken
nhắc đăng nhập bằng mật khẩu; các lỗi khác qua hàm dịch lỗi tài khoản.
Không có CSP hoặc COOP trong next.config.ts nên không thêm header mới.

### Xác nhận Gmail khách (2026-10-29, phiếu Claude, T-270)

XacNhanGmail đọc ma từ query ở /khach/xac-nhan-gmail, gọi POST /customer-email-verifications một lần,
không tự gửi lại khi mất phản hồi; thiếu ma không gọi. Hiện thành công, verification_invalid hoặc email_taken
bằng câu của phiếu; thành công làm mới cache phiên khách, không lấy hồ sơ trả về làm phiên đăng nhập.
Trang tài khoản đọc pending_email từ GET /customer-sessions/current, báo đã gửi thư và Gmail đang chờ,
nút gửi lại gọi POST /customer-accounts/current/email-verification; verification_rate_limited báo thử sau một giờ.
