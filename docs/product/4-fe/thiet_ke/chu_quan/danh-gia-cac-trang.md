# Rà các trang thiết kế chủ quán — chức năng, lý do tồn tại, thừa và thiếu

> **Đề xuất, không phải luật** (2026-12-07, Claude Code rà theo yêu cầu chủ repo).
> File này chỉ nhận xét bản thiết kế tĩnh trong thư mục này. Route và component thật
> thuộc `docs/product/4-fe/01-khung-fe.md` §1–§2; luật nghiệp vụ thuộc `docs/product/`
> và `master_plan/shop-facts.md`. Mọi chỗ "nên" dưới đây là lời khuyên — muốn làm thì
> mở task, việc nào chạm luật nghiệp vụ thì hỏi chủ quán trước (`CLAUDE.md` §3 điều 5).

## 1. Bức tranh chung

Thư mục có 15 trang thiết kế khác nhau (cùng một số bản cũ và bản sao). Khung điều hướng
thật hiện có 12 mục, chia bốn nhóm, đọc từ `fe/src/app/chu-quan/_components/muc-chu-quan.ts`:

| Nhóm | Trang | Bản thiết kế | Trang thật |
|---|---|---|---|
| Hôm nay | Tổng quan | `tong_quan/tong-quan.html` | `/chu-quan` |
| Hôm nay | Vận hành | `van_hanh/van-hanh.html` | `/chu-quan/van-hanh` |
| Hôm nay | Tổng kết | `tong-ket/tong-ket.html` | `/chu-quan/tong-ket` |
| Thực đơn | Sản phẩm | `san_pham/san-pham.html` | `/chu-quan/san-pham` |
| Thực đơn | Menu & giá | `menu-gia.html` | `/chu-quan/menu-gia` |
| Thực đơn | Danh mục | `danh_mục/danh-muc.html` | `/chu-quan/danh-muc` |
| Thực đơn | Combo | `combos/combo.html` | `/chu-quan/combo` |
| Thực đơn | Topping | `topping/topping.html` | `/chu-quan/topping` |
| Con người | Nhân viên | `nhan-vien/nhan-vien.html` | `/chu-quan/nhan-vien` |
| Con người | Giao việc | `giao-viec/giao-viec.html` | `/chu-quan/giao-viec` (quầy dùng chung) |
| Con người | Đào tạo | `dao_tao/dao-tao.html` | `/chu-quan/dao-tao` (quầy dùng chung) |
| Hàng & tiền | Khoản chi | `khoan-chi/khoan-chi.html` | `/chu-quan/khoan-chi` |
| — | Nguyên liệu | `nguyen-lieu/nguyen-lieu.html` | chỉ chuyển hướng về Khoản chi (KC-14) |
| — | Kho | `kho/kho.html` | chỉ chuyển hướng về Khoản chi (KC-14) |
| — | Đăng nhập | `dang_nhap/dang-nhap.html` | `/nhan-vien/dang-nhap` — chung cho mọi người làm, không riêng chủ quán |

Ngoài ra `index.html` là mục lục thiết kế, không phải trang của ứng dụng.

Cách chia bốn nhóm là hợp lý vì nó đi theo đúng ba mảng quản trị của quán (hàng, người,
tiền) cộng một nhóm "hôm nay" cho việc đang diễn ra. Vấn đề lớn nhất không nằm ở từng
trang mà ở chỗ **các bản thiết kế đã cũ lệch với trang thật**: nhiều mẫu vẫn vẽ thanh
điều hướng có Nguyên liệu và Kho, tên mục không thống nhất giữa các mẫu, và có nhiều bản
sao không ai còn dùng (xem §4).

## 2. Từng trang

### 2.1 Tổng quan (`/chu-quan`)

**Chức năng.** Phần *Lúc này*: số bàn đang phục vụ, món đã ra và còn thiếu theo kênh
(tại quán, giao hàng trực tuyến), dải cảnh báo "còn thiếu gì" (nguyên liệu, thiếu
người, số tối thiểu của ngày). Phần *Tổng kết theo kỳ* (ngày · tuần · tháng): doanh thu,
món bán chạy, theo kênh, nguyên liệu đã dùng và cần mua, người làm, hiệu quả, đề xuất
cải thiện.

**Giúp ai.** Chủ quán mở máy là biết ngay quán đang ổn hay đang kẹt ở đâu, không phải
đi qua từng trang. Nhân viên không trực tiếp xem trang này, nhưng được lợi gián tiếp vì
chủ quán phát hiện sớm việc thiếu nguyên liệu hay thiếu người.

**Thừa.** Trang gánh hai việc khác nhịp: *Lúc này* cần mới từng phút, còn *Tổng kết
theo kỳ* là nhìn lại. Khi chọn kỳ *Hôm nay*, vài khối trùng ý với trang Tổng kết một
ngày — chi tiết từng mục và cách tách vai ở §6.

**Thiếu.** Mỗi cảnh báo nên có lối bấm thẳng tới chỗ xử lý (thiếu nguyên liệu → Khoản
chi mở sẵn nguyên liệu đó; thiếu người → Nhân viên; đơn chờ duyệt → Vận hành).

**Lời khuyên.** Xem §6. (Bản đầu của file này khuyên dồn mọi phần nhìn lại sang Tổng
kết; lời đó bị rút lại vì chủ repo đã chọn *"Giữ cả hai"* ngày 2026-12-04, TQ-13.)

### 2.2 Vận hành (`/chu-quan/van-hanh`)

**Chức năng.** Bảng *Tổng thiếu theo bàn* (bấm ô để báo đã đem ra), *Cộng thử ghép đơn*
với hàng chờ và nút duyệt · từ chối, *Bàn đang phục vụ*, sơ đồ 15 bàn, lịch sử phục vụ,
xác nhận thanh toán.

**Giúp ai.** Đây là trang làm việc trong giờ bán: chủ quán (hoặc người đứng quầy) biết
bàn nào còn thiếu gì, duyệt đơn online, ghi đã đem ra. Nhân viên bếp và chạy bàn được
lợi trực tiếp vì thứ tự ra món rõ hơn, ít sót bàn.

**Thừa.** Một bảng *Tổng thiếu theo bàn*, một sơ đồ bàn và một danh sách *Bàn đang phục
vụ* đều cùng trả lời câu "bàn nào đang thế nào" — ba cách nhìn một dữ liệu trên một màn
dễ rối khi quán đông. Mẫu còn đánh dấu vài khối "đề xuất — chưa có trong hợp đồng" và
một khối *Giả định của bản thiết kế*.

**Thiếu.** Bản mẫu chưa thể hiện rõ trạng thái mất kết nối của luồng tín hiệu và việc
"mở lại nhận đơn" mà dòng route đã có (T-308).

**Lời khuyên.** Chọn một cách nhìn chính (bảng thiếu theo bàn hoặc sơ đồ bàn), cách kia
để dạng thu gọn. Ưu tiên chữ to, ít bước bấm, vì trang này dùng lúc tay bận. Bỏ khối
"giả định" khỏi mẫu khi đã chốt.

### 2.3 Tổng kết (`/chu-quan/tong-ket`)

**Chức năng.** Nhìn lại một ngày bán: nhịp bán theo giờ, tiền thu và chi, khách và thời
gian ăn, hiệu quả làm việc, bảng chi tiết theo giờ, diễn biến trong ngày, thời tiết và
ghi chú.

**Giúp ai.** Chủ quán hiểu vì sao hôm nay bán được hay không (mưa, thiếu người, hết
nguyên liệu), để rút kinh nghiệm cho hôm sau.

**Thừa.** Bản mẫu có bộ chọn *Ngày · Tuần · Tháng*, trong khi trang thật chỉ đọc một ngày
(`?ngay=`) và phần theo kỳ đã nằm ở Tổng quan — hai nơi cùng làm "tổng kết theo kỳ".

**Thiếu / cần chốt.** *Khách & thời gian ăn* và *Thời tiết & ghi chú* là ý mới, chính bản
mẫu ghi "cần được duyệt trước khi triển khai"; hệ thống chưa có chỗ lưu chúng. Đây là câu
hỏi nghiệp vụ, không phải việc giao diện.

**Lời khuyên.** Giữ trang là "sổ một ngày" như chủ repo đã chốt, bỏ bộ chọn kỳ khỏi bản
mẫu; chi tiết ở §6. Muốn có thời tiết và ghi chú thì hỏi chủ quán trước rồi mới thiết kế
lưu trữ.

### 2.4 Sản phẩm (`/chu-quan/san-pham`)

**Chức năng.** Xem danh sách món, thêm món, đổi tên; bản mẫu mới còn có form sửa toàn bộ
thuộc tính (ảnh, mô tả, thành phần).

**Giúp ai.** Chủ quán đưa món mới lên thực đơn; khách thấy đúng tên và ảnh; nhân viên
quầy gọi đúng món.

**Thừa.** Form sửa thành phần và giá trong mẫu trùng với Menu & giá — dòng route ghi rõ
"sửa giá · thành phần · ngừng bán vẫn ở màn của P4-05". Hai nơi sửa một thứ là nguồn lỗi.

**Lời khuyên.** Xem 2.5 — nên gộp hoặc vạch ranh thật rõ.

### 2.5 Menu & giá (`/chu-quan/menu-gia`)

**Chức năng.** Giá của từng tổ hợp, thành phần và số lượng, phụ thu nhóm lựa chọn; đổi
giá gốc, phụ thu, số lượng có lý do; ngừng bán.

**Giúp ai.** Chủ quán đổi giá an toàn (có lý do, có vết); khách và quầy luôn thấy cùng
một giá vì giá tính ở một hàm duy nhất phía backend.

**Thừa / lệch.** Bản thiết kế `menu-gia.html` còn nằm ở gốc thư mục, cũ từ 2026-10-20,
chưa theo phong cách các mẫu mới và dùng chỗ trống kiểu `[GIÁ]`.

**Lời khuyên.** Với chủ quán, "một món" là một thứ: tên, ảnh, giá, thành phần, còn bán
hay không. Nên gộp Sản phẩm và Menu & giá thành **một trang Món** có danh sách bên trái
và chi tiết bên phải (thông tin · giá và thành phần · ngừng bán), giữ nguyên luật "đổi
giá phải có lý do". Nếu giữ hai trang thì Sản phẩm chỉ nên có tên, ảnh, mô tả, danh mục,
và mỗi món có nút "Sửa giá" dẫn sang Menu & giá. Đây là đổi cây route nên cần một task
và có thể một ADR.

### 2.6 Danh mục (`/chu-quan/danh-muc`)

**Chức năng.** Thêm, đổi tên, ẩn danh mục; xếp và chuyển món giữa danh mục; nhóm "Chưa
xếp danh mục".

**Giúp ai.** Thực đơn khách xem có thứ tự dễ tìm; chủ quán dồn món mới vào đúng nhóm.

**Nhận xét.** Đây là bản mẫu đầy đủ nhất về trạng thái (đang tải, mất kết nối, lỗi có bản
cũ, tên trùng) — nên lấy làm khuôn trạng thái cho các mẫu khác. Trang nhỏ; nếu làm trang
Món gộp như 2.5 thì Danh mục có thể thành một ngăn trong đó thay vì một mục điều hướng
riêng.

### 2.7 Combo (`/chu-quan/combo`)

**Chức năng.** Lập combo với giá riêng, thành phần (loại bánh, trứng, topping, số suất),
phụ thu theo món, ảnh, ẩn · hiện, lọc.

**Giúp ai.** Chủ quán bán gói có giá tốt, tăng giá trị mỗi đơn; khách chọn nhanh.

**Lệch.** Mẫu ghi "Lưu bản xem thử" và "giá lẻ chỉ để tham khảo" — đúng tinh thần, nhưng
trang thật từ T-315/T-404 đã đổi thành hộp thoại *Sửa combo* ba phần; mẫu chưa cập nhật.

**Lời khuyên.** Cập nhật mẫu theo hộp thoại ba phần đã chốt; không thêm gì mới.

### 2.8 Topping (`/chu-quan/topping`)

**Chức năng.** Nhóm tuỳ chọn (Nhân, Lượng nhân) và lựa chọn, phụ thu mỗi phần nhận nhân,
mặc định, ẩn · bật lại có lý do.

**Giúp ai.** Khách chọn chay · thịt · nhiều nhân đúng giá; quầy và bếp hiểu cùng một tên.

**Lệch nhỏ.** Tên mục không thống nhất giữa các mẫu: "Topping" ở đây, "Đồ thêm" trong mẫu
Tổng quan; tương tự "Combo"/"Suất kết hợp", "Menu & giá"/"Thực đơn và giá".

**Lời khuyên.** Chốt một bộ tên điều hướng duy nhất (theo `muc-chu-quan.ts`) và sửa các
mẫu theo. Nếu làm trang Món gộp, Topping và Combo vẫn nên đứng riêng vì chúng là cấu hình
dùng chung cho nhiều món.

### 2.9 Nhân viên (`/chu-quan/nhan-vien`)

**Chức năng.** Số tổng, danh sách người làm, hồ sơ một người gồm bảy phần (thông tin,
chấm công, đánh giá, tiền công, việc được giao, đào tạo, ghi chú) và quản lý tài khoản
(duyệt, từ chối, khoá, mở lại).

**Giúp ai.** Chủ quán thấy trọn một người ở một chỗ: có đi làm không, làm tốt không, đã
trả bao nhiêu, cần dạy gì. Nhân viên được lợi vì công và tiền ghi rõ, ít tranh cãi; đánh
giá và ghi chú chỉ chủ quán đọc.

**Thừa.** Phần 5 (việc được giao) và phần 6 (đào tạo) lặp lại hai trang Giao việc và Đào
tạo. Nếu hồ sơ cũng cho sửa ở đó thì có hai nơi sửa một thứ.

**Lời khuyên.** Trong hồ sơ chỉ hiện tóm tắt chỉ đọc (số việc chưa xong, quá hạn; ghi
nhận đào tạo gần nhất) kèm lối "Xem tất cả" mở Giao việc hoặc Đào tạo đã lọc sẵn người
đó. Tài khoản chờ duyệt nên được đẩy lên dải cảnh báo của Tổng quan.

### 2.10 Giao việc (`/chu-quan/giao-viec`)

**Chức năng.** Danh sách việc, lọc theo người và trạng thái, giao mới, sửa có lý do,
đánh dấu xong, ẩn có lý do. Quầy dùng chung trang này.

**Giúp ai.** Nhân viên biết rõ việc của mình và hạn; chủ quán theo dõi việc gì chưa xong.

**Thiếu.** Bản mẫu **không có hạn hoàn thành**, trong khi dòng route đã bắt buộc hạn ngày
giờ khi giao mới (T-246, 2026-10-24). Cũng chưa có nhãn *Quá hạn*.

**Lời khuyên.** Thêm cột hạn và nhãn quá hạn vào mẫu; sắp việc quá hạn lên đầu.

### 2.11 Đào tạo (`/chu-quan/dao-tao`)

**Chức năng.** Ghi nhận xét *làm được · chưa* cho một người; hướng dẫn chữ · ảnh · video
gắn với từng việc được giao; sửa, ẩn có lý do. Quầy dùng chung.

**Giúp ai.** Người mới học đúng cách làm của quán; chủ quán biết ai cần kèm thêm.

**Nhận xét.** Hai khối (ghi nhận theo người, hướng dẫn theo việc) phục vụ hai câu hỏi khác
nhau; mẫu đặt chung một trang là chấp nhận được. Nhân viên hiện chỉ thấy hướng dẫn qua
trang Cá nhân; nên kiểm tra nhân viên có xem được hướng dẫn ngay khi mở việc không.

### 2.12 Khoản chi (`/chu-quan/khoan-chi`)

**Chức năng.** Tổng chi theo khoảng ngày (7 · 10 · 14 · 30), mục chi và khoản con, tiền
nguyên liệu, nguồn tiền (két hay tiền riêng), ghi · đổi tên · sửa · xoá mềm có lý do, ước
tính ngày nguyên liệu còn dùng, lịch sử mua. Từ KC-14 trang này đã nuốt luôn Nguyên liệu
và Kho.

**Giúp ai.** Chủ quán biết tiền đi đâu, két có khớp không, khi nào cần mua; người đi chợ
ghi lại được khoản đã trả.

**Thừa.** Mẫu rất lớn (88 KB) và gánh ba việc: sổ chi, danh mục nguyên liệu, theo dõi tồn.
Có ba bản: `khoan-chi.html`, `khoan-chi copy.html`, `khoan-chi-gemini.html`.

**Lời khuyên.** Giữ một bản mẫu. Trong trang, tách bằng hai ngăn rõ: *Sổ chi* (tiền) và
*Nguyên liệu* (còn bao nhiêu, bao giờ hết, lịch sử mua) — vì chủ quán hỏi hai câu đó vào
hai lúc khác nhau.

### 2.13 Nguyên liệu và Kho (đã bỏ)

Hai mẫu này mô tả trang đã không còn: route thật chỉ chuyển hướng về Khoản chi (KC-14,
2026-11-24). Ý hay còn sót trong chúng — tỉ lệ nhắc khi lần nhập gần nhất sắp hết,
"nhắc POS kiểm tra" — nên được kiểm xem đã có trong Khoản chi chưa; nếu có rồi thì hai mẫu
nên chuyển vào chỗ lưu trữ hoặc ghi banner "đã thay bằng Khoản chi".

### 2.14 Đăng nhập (`/nhan-vien/dang-nhap`)

**Chức năng.** Đăng nhập bằng số điện thoại hoặc Gmail và mật khẩu, Google (chưa bật),
"Đăng nhập tại quầy (bắt đầu đứng quầy)", lối đăng ký và quên mật khẩu.

**Nhận xét.** Đây là trang chung cho mọi người làm, không thuộc khung chủ quán; nên đặt
cạnh các mẫu dùng chung chứ không trong `chu_quan/`.

## 3. Còn thiếu trong cả nhóm

Các điểm dưới đây là chỗ trống tôi thấy khi đặt các trang cạnh nhau; điểm nào chạm luật
nghiệp vụ cần chủ quán quyết trước.

1. **Lối đi từ cảnh báo tới chỗ xử lý.** Tổng quan báo vấn đề nhưng chưa dẫn người xem tới
   đúng trang, đúng dòng.
2. **Ranh rõ giữa Tổng quan theo kỳ và Tổng kết một ngày**, cùng lối đi qua lại giữa
   hai trang (§6).
3. **Ngày nghỉ của nhân viên.** Nhân viên báo nghỉ ở trang Cá nhân; phía chủ quán mới thấy
   trong phần chấm công của hồ sơ. Chưa có góc nhìn "tuần tới ai nghỉ ngày nào" để chủ quán
   xếp người.
4. **Trạng thái mất kết nối và lỗi** chỉ mẫu Danh mục và Sản phẩm có đủ; các mẫu khác nên
   theo cùng khuôn.
5. **Giao diện điện thoại** cho các trang chủ quán hay dùng lúc đứng quán (Tổng quan, Vận
   hành) chưa được vẽ riêng.

## 4. Dọn dẹp thư mục

Các file sau là bản cũ hoặc bản sao, dễ làm người đọc so nhầm mẫu. Nên chuyển vào một thư
mục lưu trữ hoặc xoá (việc xoá do chủ repo tự chạy):

- `danh-muc.html`, `san-pham.html` ở gốc thư mục — đã có bản mới trong `danh_mục/` và `san_pham/`.
- `menu-gia.html` ở gốc — chưa có bản mới; nên chuyển vào thư mục `menu_gia/` cho cùng khuôn.
- `khoan-chi/khoan-chi copy.html`, `khoan-chi/khoan-chi-gemini.html`, `van_hanh/van-hanh-copy.html`.
- `nguyen-lieu/`, `kho/` — trang đã bỏ (2.13).
- Tên thư mục không thống nhất (`danh_mục` có dấu, `combos` số nhiều, `giao-viec` gạch ngang
  trong khi phần lớn dùng gạch dưới; file `comman.md` trong thư mục `kho` sai chính tả "command").
- Thanh điều hướng vẽ trong từng mẫu còn mục Nguyên liệu và Kho và tên khác nhau — nên sửa
  theo `fe/src/app/chu-quan/_components/muc-chu-quan.ts`.

## 5. Thứ tự nên làm (đề xuất)

1. Dọn thư mục và thống nhất tên điều hướng (rẻ, giảm nhầm ngay).
2. Thêm hạn hoàn thành vào mẫu Giao việc (mẫu đang lệch với trang thật).
3. Làm ba việc nhỏ ở §6.4 để Tổng quan và Tổng kết bổ sung nhau thay vì lặp nhau.
4. Chốt có gộp Sản phẩm + Menu & giá (+ Danh mục) thành trang Món hay không.
5. Tách hai ngăn trong Khoản chi; rút hồ sơ Nhân viên về tóm tắt + lối dẫn.

## 6. Tổng quan và Tổng kết — từng khối, và hai trang bổ sung nhau thế nào

Viết thêm 2026-12-07 (Claude Code, theo câu hỏi của chủ repo). Nguồn đã đọc: dòng route
của hai trang ở `docs/product/4-fe/01-khung-fe.md` §2, code thật
`fe/src/app/chu-quan/_components/tong-quan.tsx`, `tong-ket-ky.tsx`, `khoi-*-ky.tsx`,
`form-toi-thieu.tsx`, `tong-ket.tsx`, và hai bản mẫu `tong_quan/tong-quan.html`,
`tong-ket/tong-ket.html`.

**Đã chốt, không bàn lại ở đây:** trang Tổng kết một ngày `/chu-quan/tong-ket` ở lại
song song với phần kỳ trên `/chu-quan` — chủ repo chọn *"Giữ cả hai"* ngày 2026-12-04
(TQ-13, `work/backlog_done/backlog_TQ.md`). Mục này vì thế không đề nghị gộp, mà chỉ ra mỗi trang trả
lời câu hỏi nào để hai trang bớt lặp.

### 6.1 Ba câu hỏi, ba chỗ trả lời

Chủ quán có ba câu hỏi khác nhau, mỗi câu hợp với một chỗ:

| Câu hỏi của chủ quán | Chỗ trả lời | Nhịp đọc |
|---|---|---|
| "Ngay lúc này quán có ổn không, có gì cần xử lý?" | Tổng quan → **Lúc này** | mới từng lần mở, sau mỗi lần ghi |
| "Hôm nay / tuần này / tháng này đi lên hay đi xuống, cần làm gì khác?" | Tổng quan → **Tổng kết theo kỳ** | khi đổi kỳ hay bấm Đọc lại |
| "Riêng ngày X đã xảy ra chuyện gì, ai làm gì, tiền khớp chưa?" | trang **Tổng kết** (`?ngay=`) | một ngày bất kỳ, kể cả ngày đã qua |

Tóm một câu: **Tổng quan nhìn xu hướng và việc cần làm; Tổng kết là sổ của một ngày để đối
chiếu.**

### 6.2 Trang Tổng quan (`/chu-quan`) — từng khối

**Chức năng cả trang.** Màn đầu tiên chủ quán thấy khi vào khu quản trị. Trên là tình hình
tức thời, dưới là con số theo kỳ có so với kỳ trước và câu đề xuất. Mục đích là phát hiện
vấn đề, không phải đọc chi tiết.

**Phần A — Lúc này** (đọc `GET /owner-overview`, mốc *Đọc lúc* riêng, không cộng vào kỳ)

| Khối | Cho chủ quán biết | Vì sao cần |
|---|---|---|
| Ngày bán · Đọc lúc | Số đang xem là của ngày bán nào, đọc lúc mấy giờ | Tránh nhầm bản cũ với bản mới khi mạng chập chờn |
| Dải cần chú ý | Những số chưa có và lý do (chưa nhập số tối thiểu, POS chưa khai số người) | Biết ngay số nào đang trống để đi bổ sung |
| Khách đang được phục vụ | Số bàn đang ăn | Đo độ đông lúc này |
| Đã ra | Số phần đã ra theo thành phần, tách tại quán và giao hàng | Biết bếp đã làm được bao nhiêu |
| Còn thiếu | Số phần khách đặt mà chưa ra | Biết bếp đang nợ bao nhiêu — nối sang Vận hành để xử lý theo bàn |
| Tiến độ bán | Số bánh đã ra / số bánh tối thiểu của ngày | Hôm nay đã đạt mức tối thiểu chưa |
| Tiền bán tạm tính | Tiền bán đến giờ, **chưa đối soát** | Cảm giác doanh thu trong ngày; con số chốt ở Tổng kết |
| Người đang làm | Số người POS khai đang làm | So với số người tối thiểu |
| Còn thiếu gì | Nguyên liệu sắp hết (và *Nên kiểm tra*), thiếu bao nhiêu người, món khách đặt so với đã ra | Gom mọi chỗ thiếu vào một nơi |
| Số tối thiểu của ngày (form) | Nhập số bánh và số người tối thiểu cho ngày bán | Cái mốc để *Tiến độ bán* và *thiếu người* có nghĩa |

**Phần B — Tổng kết theo kỳ** (đọc `GET /owner-period-summary`, kỳ *Hôm nay · Tuần này ·
Tháng này* trên URL `?ky=`)

| Khối | Cho chủ quán biết | Vì sao cần |
|---|---|---|
| Bộ chọn kỳ + tiêu đề kỳ | Đang xem từ ngày nào tới ngày nào, mấy ngày | Mọi số bên dưới đều theo khoảng này |
| Tóm tắt kỳ | Một câu ghép các số chính | Đọc lướt trong năm giây |
| Doanh thu trong kỳ | Tổng sau hoàn, số đơn, % so kỳ trước | Đang lên hay xuống |
| Theo kênh | Doanh thu từng kênh trong năm kênh | Kênh nào kéo, kênh nào yếu |
| Đối soát | Ngày nào trong kỳ chưa đối soát | Biết con số kỳ đã đáng tin chưa |
| Món bán chạy | Món và combo bán nhiều nhất trong kỳ | Quyết món nên đẩy, món nên bỏ |
| Nguyên liệu trong kỳ | Nhập và dùng theo từng thứ trong kỳ | Xem hao hụt, dùng nhiều bất thường |
| Cần mua thêm | Lượng gợi ý, ước tiền, nhãn *gợi ý, chủ quán quyết*; sửa số ngày muốn đủ có lý do | Đi chợ đúng lượng; đây là chỗ ghi duy nhất của phần kỳ |
| Người làm trong kỳ | Số người, ngày công, bảng *Số người từng ngày* (tối thiểu so với POS khai) | Ngày nào thiếu người |
| Hiệu quả công việc | Doanh thu trên ngày công, đơn trên người | Xếp người có hợp với lượng khách không |
| Đề xuất cải thiện | Câu theo sáu luật R1–R6, mỗi câu dẫn tới khối căn cứ | Biến số thành việc cần làm |

### 6.3 Trang Tổng kết (`/chu-quan/tong-ket?ngay=…`) — từng khối

**Chức năng cả trang.** Sổ của **một ngày bán** bất kỳ, kể cả ngày đã qua (thiếu `?ngay=`
thì lấy ngày bán hiện tại). Dùng để đối chiếu tiền, xem từng người đã làm gì, và quay lại
một ngày cụ thể khi có chuyện cần hỏi.

**Trang thật hiện có** (đọc `GET /sale-days/{sale_date}/summary`):

| Khối | Cho chủ quán biết | Vì sao cần — điều Tổng quan không có |
|---|---|---|
| Chọn ngày | Ngày đang xem | Tổng quan chỉ có kỳ tính tới hôm nay; ở đây mở được **bất kỳ ngày nào** |
| Doanh thu | Tách *Phiên bàn* · *Đơn lẻ* · *Hoàn tiền* · *Tổng*; trạng thái đối soát; số mục sổ giấy còn chờ | Kỳ chỉ có tổng và theo kênh; đây là bảng tách để **đối chiếu với két và sổ giấy** |
| Món bán chạy | Món và combo bán trong ngày ấy | Cùng loại số với kỳ, nhưng của đúng một ngày đã chọn |
| Hiệu suất nhân viên | Từng người: có đi làm không, số đơn ghi ở quầy, lần đi giao, lần huỷ, lần hoàn tiền | Kỳ chỉ có số gộp; đây là **từng người, từng việc** — để hỏi lại khi có huỷ hay hoàn bất thường |
| Cảnh báo sắp hết | Nguyên liệu máy đang nhắc, **kết quả hiện tại**, không phải của ngày đang xem | — (xem 6.4 điểm 2) |

**Bản mẫu đề xuất thêm** (chưa có trong hợp đồng, chính mẫu ghi cần duyệt): nhịp bán theo
giờ, tiền thu & chi, khách & thời gian ăn, hiệu quả làm việc theo suất/giờ công, bảng chi
tiết theo giờ, diễn biến trong ngày, thời tiết & ghi chú. Mẫu còn vẽ bộ chọn *Ngày · Tuần ·
Tháng* — **lệch** với trang thật và với quyết định "giữ cả hai", vì kỳ đã ở Tổng quan.

### 6.4 Chỗ hai trang lặp nhau và lời khuyên

Khi Tổng quan đang ở kỳ *Hôm nay*, bốn thứ xuất hiện ở cả hai nơi:

| Thứ lặp | Ở Tổng quan | Ở Tổng kết | Nên giữ thế nào |
|---|---|---|---|
| Doanh thu ngày | Tổng + % so kỳ trước + theo kênh | Tổng tách phiên bàn · đơn lẻ · hoàn tiền | Giữ cả hai vì góc nhìn khác (xu hướng ↔ đối chiếu); thêm liên kết "Xem sổ ngày này" từ Tổng quan sang Tổng kết |
| Món bán chạy | Theo kỳ | Theo ngày | Giữ cả hai; số ngày là dữ liệu nền của số kỳ |
| Người làm | Số gộp, ngày công, bảng thiếu người theo ngày | Từng người, từng việc | Giữ cả hai; mỗi ngày trong bảng *Số người từng ngày* nên dẫn sang Tổng kết của ngày đó |
| Nguyên liệu sắp hết | *Còn thiếu gì* (Lúc này) và *Cần mua thêm* (kỳ) | *Cảnh báo sắp hết* — kết quả **hiện tại** | Đây là chỗ lặp thật sự, và dễ gây hiểu lầm vì nó nằm trên trang của một ngày cũ |

Ba việc nhỏ đề nghị làm — **đã làm ở `T-407`** (chủ repo yêu cầu 2026-12-07; việc 2 chọn *thay bằng dòng
dẫn*; việc 3 chỉ sửa bộ chọn và tiêu đề, các khối mới của mẫu chưa làm và chưa mở câu hỏi):

1. **Nối hai trang bằng liên kết hai chiều.** Từ Tổng quan: tiêu đề kỳ *Hôm nay*, mỗi ngày
   trong *Đối soát* và *Số người từng ngày* dẫn sang `/chu-quan/tong-ket?ngay=…`. Từ Tổng
   kết: một lối "Về tổng quan kỳ". Chủ quán thấy bất thường ở kỳ thì bấm vào là thấy chi
   tiết ngày.
2. **Bỏ *Cảnh báo sắp hết* khỏi Tổng kết**, hoặc thay bằng một dòng dẫn sang *Còn thiếu
   gì* / *Cần mua thêm*. Lý do: trên trang một ngày cũ, khối này không nói về ngày ấy — chính
   code phải ghi chú *"Đây không phải của ngày …"*. Đây là đổi phạm vi hiển thị đã ghi ở dòng
   route (P4A-03), nên cần chủ repo quyết.
3. **Sửa bản mẫu `tong-ket/tong-ket.html`**: bỏ bộ chọn *Ngày · Tuần · Tháng*, đổi tiêu đề
   thành sổ một ngày. Các khối mới của mẫu (thời tiết, ghi chú, thời gian ăn, nhịp theo giờ)
   là ý nghiệp vụ mới: muốn làm thì mở câu hỏi cho chủ quán trước, vì hệ thống chưa lưu những
   thứ này.

Sau ba việc này, hai trang có vai rõ: **Tổng quan phát hiện, Tổng kết giải thích.**
