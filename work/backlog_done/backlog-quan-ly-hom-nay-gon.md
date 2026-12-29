<a id="top"></a>
# Sổ mô tả — trang Quản lý hôm nay `/chu-quan/hom-nay` gom còn sáu khối (`HNG-01`…`HNG-10`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ; sổ này không giữ trạng thái. Mở **2026-12-25 bởi T-571**. Lane **HNG**. Mỗi entry là prompt của bước ấy:
phiên mới chỉ cần câu *Làm HNG-01*. **Nhận việc** để trống tới lúc nhận. **Lane đóng 2026-12-26 ở HNG-10**; chủ repo nhận trang 2026-12-29 (A7).

**Bản mẫu, nguồn so duy nhất của lane:** [quan-ly-hom-nay-ui-ux-pro-max.html][mau] (commit `c00942cb`). Mở ở 390 px, bật *Hiện tên các khối*, thử cả ba lúc xem,
sáng và tối, *Màn rộng*. Mã của phần (`nl-gap`, `cuoi-mai`…) trong sổ này là mã trong bản mẫu (`p-<mã>`). Trang đang chạy theo [bản thử v3][v3], lane TQ3 đã
đóng; bản ấy chỉ còn để tra lý do.

## Lời đã có và cách đọc

**Lời chủ repo 2026-12-25, nguyên văn.** Lúc xin bản mẫu: *"đơn giản gom tập trung, dùng các function hide and show kiển như trong vận hành"*. Sau khi xem bản
mẫu: *"duyệt bản này, làm backlog làm trang thật đi"*. Ghi ở [shop-facts][sf] §8.6 điểm 20, 21; cơ chế ở [ADR-184][adr].

Cách đọc của Claude, chưa phải lời (F-004):

1. *Duyệt bản này* gồm cả hai chỗ bản mẫu ghi *Cần chủ repo chọn*, theo đúng cách bản mẫu đang vẽ: phần tuần và tháng gập sáu phần chi tiết, chỉ số chính luôn
   hiện; mỗi lúc trong ngày mở sẵn những khối khác nhau.
2. Bản mẫu quyết **bố cục và chỗ làm**. Luật nghiệp vụ, cách tính, câu báo lỗi và dữ liệu của trang đang chạy giữ nguyên.
3. Thứ trang đang có mà bản mẫu không vẽ thì vẫn phải có chỗ (ADR-152 điểm 7). Bản mẫu bỏ hết ngăn trượt; trang thật chỉ bỏ ngăn của những việc bản mẫu vẽ làm
   tại chỗ: tick có đi làm, tiền công, thời tiết, số tối thiểu và giờ đến ngày mai, *Đã biết*. Danh sách dài và thứ bản mẫu không vẽ vẫn mở bằng ngăn, vì bày
   hết ra thì trang dài lại như cũ. Bảng *Ngăn nào giữ, ngăn nào bỏ* ở dưới.

## Chung cho mọi bước

Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, nạp skill `fe-nhat-quan` và `ui-ux-dien-thoai`, mở bản mẫu cạnh trang thật. Mọi bước chạm
`fe/src/app/chu-quan/_components/hom-nay.tsx` nên làm **tuần tự**, không hai phiên song song. Lane không thêm API, không đổi hợp đồng, không thêm nhịp kéo. Được
sửa ở mọi bước: `fe/src/app/chu-quan/_components/`, test trong `fe/src/app/chu-quan/`, và `docs/product/4-fe/01-khung-fe.md` (dòng của trang ở §1, §2, hàng
component ở §4). Không đụng: `be/`, `db/`, `docs/product/3-be/`, `van-hanh.tsx`, `van-hanh.css`. Câu ở §2 nói về khối nào thì sửa trong bước đổi khối ấy.

**Sáu luật chung.**

- **L1** — Ẩn là ẩn, không phải gỡ: chữ đang gõ, ghi âm đang chạy, ô đang mở còn nguyên khi hiện lại.
- **L2** — Cờ nào backend bật cũng phải thấy được khi khối của nó **đang ẩn**: ở nhãn cạnh tên khối, ở dòng tóm tắt, hoặc ở dải năm số. Cờ gấp nhất nằm ở nhãn,
  các cờ khác ở dòng tóm tắt, không nhắc hai lần. Bảng *Cờ nào báo ở đâu* ở dưới.
- **L3** — Màn không cộng tiền, không chia phần trăm, không đặt ngưỡng; chỉ đếm dòng và đếm cái backend trả ([khung FE][khung] §6).
- **L4** — Nguồn chưa đọc được thì nói đúng nguồn ấy; tóm tắt và dải hiện `–`. Không bao giờ thành 0, *Đủ* hay *Đã xong*. Đọc lại lỗi thì giữ bản cũ.
- **L5** — Mỗi việc một chỗ làm. Nơi khác chỉ có nút dẫn tới: mở khối, mở phần, cuộn tới, đưa focus vào tiêu đề phần ấy.
- **L6** — Ca test của khối bị đổi chỗ thì **dời** sang khối nhận việc, không xoá: gửi trùng, mất phản hồi, lời từ chối theo mã, đọc lại sau ghi.

**Acceptance chung**, tính vào mọi bước:

- **Ax-1** — `./scripts/verify.sh --only fe` và `./scripts/gate.sh` xanh.
- **Ax-2** — Ảnh trang thật ở 390 px, sáng và tối, cả ba lúc trong ngày, đặt cạnh ảnh cùng khối của bản mẫu. Đổi lúc bằng cách thay `read_at` trong phản hồi,
  như TQ3-16 đã làm. Khác chỗ nào thì có lý do ở dòng §2 của trang.
- **Ax-3** — Đo bằng Playwright ở 360 và 390 px với mọi phần mở: không cuộn ngang, nút và ô cao từ 44 px, chữ chỉ 14 · 16 · 20 · 24 · 30 px.
- **Ax-4** — `canh-bao.test.tsx` xanh; cờ thuộc khối của bước có thêm ca *khối đang ẩn vẫn thấy*.

## Bảng đối chiếu

Đối chiếu ngày **2026-12-25** với code ở `c00942cb`, [hợp đồng][api] `0.138.0`.

### Mười bốn khối cũ đi đâu

| Khối cũ (`data-component`) | Chỗ mới | Bước |
|---|---|---|
| `NguyenLieu`: ba ô nhóm, danh sách phải mua ngay | `nl-gap` · `nl-them` · `nl-du` | HNG-03 |
| `TienNguyenLieu` (thẻ thứ hai của khối trên) | `nl-tien` | HNG-03 |
| `ConNguoi`: bảng Đến · Về, vai, câu POS khai | `ng-mat`; cột *Tiền công* sang `ng-cong` | HNG-04 |
| `ViecGiao`: thời tiết hôm nay, việc theo ba lúc, *Nhắc nhanh* | `ng-viec` · `ng-nhac` | HNG-04 |
| `HieuQuaDeXuat`: ba số, thẻ từng người và đánh giá | `ng-hq`; bảy đề xuất N1–N7 tạm đứng trên sáu khối, rồi chia theo bảng cờ | HNG-01, 04, 05, 07, 08 |
| `LucNay` | `ban-ban`; tiến độ và số tối thiểu hôm nay sang `ban-thu` | HNG-05 |
| `DoanhThuNgay` | `ban-thu` | HNG-05 |
| `GioCoKhach` | `ban-gio` | HNG-05 |
| `LoiLaiNgay` | khối *Lời lãi* | HNG-06 |
| `ThoiTiet` | hôm nay ở `ng-viec`, ngày mai ở `cuoi-mai` | HNG-04, 07 |
| `ChuanBiNgayMai`: sáu dòng | `cuoi-mai` | HNG-07 |
| `CuoiBuoi`: chín bước, ghi nhanh chưa xong, `TraLuong` | sáu bước ở `cuoi-dong`, ba bước của ngày mai ở `cuoi-mai`; `cuoi-ghi`; `ng-cong` | HNG-04, 07, 08 |
| `GhiNhanh` | `cuoi-ghi` | HNG-08 |
| `CanLamBayGio` | mỗi dòng về khối của nó theo bảng cờ, hết dòng thì gỡ | HNG-03, 04, 07, 08 |
| `TongKetKy` | khối *Tuần này, tháng này*: số chính và sáu phần | HNG-09 |

### Ngăn nào giữ, ngăn nào bỏ

| Ngăn hôm nay | Sau lane |
|---|---|
| *Nguyên liệu* (`NganNguyenLieu`: bốn lọc, ba dạng xem, đặt số ngày) | giữ, mở từ `nl-du`; thêm lượng đã dùng hôm nay của từng thứ |
| *Đã dùng và cần mua* (`NguyenLieuTab`) | bỏ: hai tab đầu cuối là ba nhóm của khối, tab *Đã dùng* sang ngăn trên |
| *Tiền nguyên liệu* (`NganTienNguyenLieu`) | giữ, mở từ `nl-tien` |
| *Người làm hôm nay* (`NguoiLam`) | bỏ: nội dung ra `ng-mat`, danh sách báo nghỉ sang `cuoi-mai` |
| *Người làm ngày mai* · *Thời tiết ngày mai* · *Số tối thiểu* của ngày mai | bỏ: làm ngay trong `cuoi-mai` |
| *Gửi giờ đến* (`HopGuiGioDen`) | giữ ở `ng-mat` cho **hôm nay**; ngày mai có ô ngay trong `cuoi-mai` |
| *Giờ làm và việc từng người* (`NganGioLam`) | giữ, mở từ `ng-cong` |
| *Món cần làm và từng bàn* (`NganTungBan`) | giữ, mở từ `ban-ban` |
| *Số tối thiểu* của hôm nay · *Đã bán hôm nay* | giữ, mở từ `ban-thu` |
| *Khách theo giờ* (`NganGio`) | giữ, mở từ `ban-gio`, và từ dòng giờ đông của `cuoi-mai` |
| *Điện, nước, wifi* · *Chi khác và tiền thưởng* | giữ, mở từ khối *Lời lãi* |
| *Việc giao ngày mai* · *Món nên chuẩn bị* | giữ, mở từ dòng của nó ở `cuoi-mai` |
| *Số người từng ngày* · *Đã nhập, đã dùng* | giữ, mở từ `ky-nguoi` · `ky-nl` |

<a id="bang-co"></a>
### Cờ nào báo ở đâu khi khối đang ẩn

| Cờ | Nguồn | Chỗ báo | Bước |
|---|---|---|---|
| N thứ phải mua ngay | `supply`, nhóm `gap` của `nhomMua` | nhãn *Phải mua N thứ*; tóm tắt nêu tên; dải *Mua ngay* | HNG-03 |
| Thứ nên kiểm tra | `supply[].check_reminder` | tóm tắt *Nên kiểm tra …* | HNG-03 |
| Thiếu người · POS chưa khai · N2 | `shortages.workers`, `workers_present` | nhãn *Người và việc* | HNG-04 |
| Chưa xác nhận giờ đến · chưa tick | `/arrival-notices`, `/attendance-days` | nhãn, tóm tắt, dải *Người* | HNG-04 |
| Việc hạn hôm nay chưa xong | `/assigned-tasks` | tóm tắt *việc giao xong x/y* | HNG-04 |
| Thời tiết đã ghi cho hôm nay | `/weather-days/{sale_date}` | tóm tắt *Người và việc* | HNG-04 |
| Bàn đợi lâu, N7 | `/owner-day-proposals` | nhãn *N bàn đợi lâu*; dải *Bán* | HNG-05 |
| Phần còn thiếu tại quán · của đơn giao, đến lấy, đặt trước | `/service-board`, `missing_portions` | tóm tắt *Bán hàng* | HNG-05 |
| Chưa nhập số tối thiểu của hôm nay | `sales_progress` | tóm tắt *Bán hàng* | HNG-05 |
| N4 · N5 · N6 · kênh giảm (R2) của ngày, từ 11:00 | `/owner-day-proposals`, `period=day` | tóm tắt *Bán hàng* | HNG-05 |
| Còn thiếu số · khoản mua chưa ghi là thứ gì | `/sale-days/{sale_date}/profit` | nhãn *Còn thiếu số*; tóm tắt | HNG-06 |
| Báo nghỉ chưa xem · N1 · mua cho mai, từ 11:00 | `/leave-notices`, `/owner-day-proposals`, `supply` | tóm tắt *Cuối buổi, ngày mai* | HNG-07 |
| Ngày cũ chưa đối soát, N3 · ghi nhanh chưa xong | `/owner-day-proposals`, `/quick-notes/end-of-day` | tóm tắt *Cuối buổi, ngày mai* | HNG-08 |
| R1–R6 · ngày chưa đối soát trong kỳ | `/owner-period-summary` của kỳ | dòng đầu của phần; tóm tắt *Tuần này, tháng này* | HNG-09 |

<a id="khac-mau"></a>
### Chỗ trang thật sẽ khác bản mẫu, đã biết trước

| Bản mẫu vẽ | Trang thật | Vì sao |
|---|---|---|
| *Mua ngay*, *Mua thêm* ghi tổng tiền của nhóm | tiền ở từng thứ; tổng của mọi thứ cần mua ở `cuoi-mai` | `purchase_total` chỉ có một tổng chung, màn không cộng tiền (L3) |
| *Tại bàn 71% tiền bán* ở `ky-kenh` | số tiền của kênh *Tại bàn* | hợp đồng không trả phần trăm theo kênh |
| *Đã dùng khoảng … đ* ở `ky-nl` | *N thứ đã nhập, M thứ đã dùng* | kỳ chỉ có lượng, không có tiền nguyên liệu |
| *Đủ 4 người* khi tick đủ | *Đủ* hay *Thiếu N người* chỉ theo số POS khai | luật đã có của `shortages.workers` (ADR-175 điểm 2) |
| Ô điền tiền công chỉ có từ 11:00 | trước 11:00 có nút *Điền* ở từng người | trang đang cho điền bất cứ lúc nào |
| Không còn ngăn trượt nào | ngăn cho danh sách dài và thứ bản mẫu không vẽ | bày thẳng ra thì trang dài lại như cũ |
| Không vẽ nhóm *chưa tính được* | một dòng gọi tên ở `nl-du` | nguồn trả `null` thì không được xếp vào *Đủ dùng* |

## Thứ tự

`HNG-01` → `HNG-02` → `HNG-03` → `HNG-04` → `HNG-05` → `HNG-06` → `HNG-07` → `HNG-08` → `HNG-09` → `HNG-10`. Sau HNG-01 trang đã gọn và dùng được; HNG-02 thêm
dải số; từ HNG-03 mỗi bước đổi bên trong một khối cho giống bản mẫu. Dừng ở sau bước nào trang cũng chạy đủ.

<a id="hng-01"></a>
## HNG-01 — Khung sáu khối có Ẩn/Hiện, nội dung cũ dời nguyên vào trong

**Vì sao.** Trang có mười bốn khối mở hết, dài 11.953 px ở 390 px với dữ liệu máy dev (đo 2026-12-25), nên muốn làm một việc phải cuộn qua mười ba khối khác.
Bước này chỉ gom và gập, chưa đổi hình bên trong: làm xong là chủ quán dùng được ngay, các bước sau sửa từng khối.

**Đọc:** [ADR-184][adr] · bản mẫu, hàm `khoi`, `phan`, `anHien`, `toiKhoi` và hằng `MO_SAN` · `hom-nay.tsx`, `khoi-ngay.tsx` · nút `NutAnHien` ở `van-hanh.tsx`
(cùng chữ, cùng `aria`; không sửa file ấy).

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Trang có đúng sáu khối, theo thứ tự: *Nguyên liệu* · *Người và việc* · *Bán hàng* · *Lời lãi* · *Cuối buổi, ngày mai* · *Tuần này, tháng này*. Mười bốn
  khối cũ nằm bên trong đúng chỗ theo bảng đối chiếu, mỗi khối cũ tạm là một phần. Riêng *Cần làm bây giờ* và bảy đề xuất N1–N7 (tách khỏi `HieuQuaDeXuat`) tạm
  đứng trên sáu khối, luôn hiện, tới HNG-08.
- A2 — Mỗi khối và mỗi phần có tên, dòng tóm tắt và nút *Ẩn* / *Hiện* (`aria-expanded`, `aria-controls`, tên đọc *Ẩn {tên}* / *Hiện {tên}*); chạm chỗ trống trên
  hàng đầu cũng đổi. Một nút *Hiện cả 6 khối* / *Ẩn cả 6 khối*. Dòng tóm tắt nào trùng với thân thì chỉ hiện khi khối ẩn. Test.
- A3 — Luật L1: gõ dở ở *Ghi nhanh* và ở ô tiền công, đang ghi âm, rồi ẩn và hiện lại: còn nguyên. Test.
- A4 — Mở sẵn theo `phaTu(read_at)`, đúng `MO_SAN` của bản mẫu (`ban` là `dang`, `sau` là `cuoi`). Đặt một lần, khi có `read_at` đầu tiên; khối người dùng đã tự
  bấm trước đó giữ theo người dùng. Đọc lại qua mốc 11:00 chỉ đổi chữ, không tự mở hay đóng khối nào. Mở lại trang thì theo lúc ấy, không nhớ lần trước. Chưa
  đọc được ngày bán thì khối nào cũng ẩn nhưng vẫn mở tay được. Test cả ba lúc và lúc lỗi.
- A5 — Phần chưa mở lần nào thì chưa gọi cửa chỉ riêng nó dùng: mở trang lúc đang bán không có `GET /staff-reviews`, bấm hiện phần đánh giá mới có. Nhãn, tóm
  tắt vẫn đủ số dù thân chưa dựng. Test.
- A6 — Mọi lối nhảy mở khối, mở phần, cuộn tới và đưa focus vào tiêu đề: liên kết trong trang, và `/chu-quan/hom-nay#nguyen-lieu` mở từ trang Tổng kết. Ca *mọi
  lối nhảy trong trang dẫn tới khối có thật* mở rộng thành *dẫn tới chỗ đang hiện*. Test.
- A7 — Vùng nội dung rộng từ 800 px, như bản mẫu, thì chia hai cột: trái *Nguyên liệu*, *Người và việc*, *Bán hàng*; phải ba khối còn lại. Thứ tự đọc của trình
  đọc màn hình giữ như trên điện thoại.
- A8 — Mọi ca cờ của `canh-bao.test.tsx` chạy lại với cả sáu khối ẩn. Cờ nào chưa có chỗ ở nhãn hay dòng tóm tắt thì khối chứa nó tạm mở sẵn ở mọi lúc, tới bước
  nhận cờ ấy; ghi tên các khối tạm mở ở dòng §2. Không có lúc nào giữa lane mà một cờ biến mất.
- A9 — Ax-1…Ax-4.

**Phiên.** L1 · Sonnet high. **Nhận việc.** 2026-12-25, Claude Opus 5.6, worktree `../lean_wt/HNG`, nhánh `HNG`, gốc `9535b21c`.

**Đã làm 2026-12-25.** A1 đọc hẹp ở hai khối: *Lời lãi* và *Tuần này, tháng này* chỉ có một khối cũ nên bày thẳng, không thêm nút gập thứ hai (bản mẫu cũng vẽ thế).
Khối *Nguyên liệu* cũ tách hai phần vì vốn là hai thẻ. A8: mọi cờ đã có chỗ ở nhãn hay tóm tắt, không khối nào phải tạm mở. Tóm tắt của phần chỉ hiện khi phần gập.
Bằng chứng: `sau-khoi.test.tsx` (A1–A6, A8); chạy trang thật với backend dev ở 320 · 360 · 390 · 1280 px: không cuộn ngang, chữ chỉ 14 · 16 · 20 · 24 · 30 px, chỉ mười cột
biểu đồ hẹp hơn 44 px (đã biết từ v3). Chiều dài 390 px mở sẵn: 6.428 · 4.641 · 7.253 px theo ba lúc. Bộ chụp: `../lean_wt/_claude_logs/HNG/chup.mjs`.

<a id="hng-02"></a>
## HNG-02 — Đầu trang dính, dải năm số và nút Ghi nhanh

**Vì sao.** Khối đã gập thì phải có một chỗ luôn thấy để biết khối nào đang có việc. Bản mẫu đặt năm số dính trên cùng, chạm số nào tới khối ấy.

**Đọc:** bản mẫu, hàm `dai`, `toiKhoi`, `buocXong` · `dau-trang-ngay.tsx` · cách `van-hanh.tsx` đo chiều cao đầu trang bằng `ResizeObserver`.

| Ô | Số · dòng dưới | Nguồn | Nền cam khi |
|---|---|---|---|
| *Mua ngay* | số thứ nhóm mua ngay · *thứ* | `period=day`, `supply` | lớn hơn 0 |
| *Người* | đã tick / số người đi làm hôm nay · *có mặt* | `/staff-profiles`, `/attendance-days`, `/leave-notices` | còn người chưa tick |
| *Bán* | `order_count` · *đơn*, có N7 thì *N bàn đợi* | `period=day`, `/owner-day-proposals` | có N7 |
| *Lãi* | `profit_percent` % · *tiền bán*; chưa bán là `–`; lỗ là chữ *Lỗ* · *hôm nay* | `/sale-days/{sale_date}/profit` | đang lỗ |
| *Cuối buổi* | số việc xong / số việc · *việc xong* | bảy việc ở A2 | từ 11:00 mà chưa đủ |

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Năm ô đúng bảng trên. Lời lãi còn thiếu số thì dòng dưới của ô *Lãi* là *thiếu số*. Test từng ô, gồm lúc nguồn của ô đang đọc và đọc lỗi: ô ấy hiện `–`
  kèm chữ, bốn ô kia vẫn có số.
- A2 — Bảy việc cuối buổi đếm ở **một** hàm trong `du-lieu-hom-nay.ts`, HNG-07 và HNG-08 dùng lại: tick đủ người · việc giao xong hết · không còn ghi nhanh chưa
  xong · tiền công đã điền (`tienCongXong`) · thời tiết mai đã ghi · số tối thiểu mai đã đặt · mọi người đi làm ngày mai đều có tin giờ đến còn hiệu lực. Phiên
  không phải chủ quán thì không có việc tiền công. Việc nào chưa đọc được nguồn thì ô hiện `–`, *chưa đọc đủ*. Test.
- A3 — Đầu trang và dải dính khi cuộn. Chạm một ô: mở khối, khối nằm ngay dưới dải, cách 8 px, không bị che; ô *Mua ngay* mở luôn phần `nl-gap`. Tên đọc của nút
  đủ nghĩa, ví dụ *Mua ngay: 3 thứ, tới khối Nguyên liệu*.
- A4 — Nút bút chì cạnh nút đọc lại mở `cuoi-ghi` và đưa con trỏ vào ô chữ. Thông báo *chưa xác nhận giờ đến* mỗi giờ vẫn hiện, nằm dưới dải.
- A5 — Ở 320 px dải không tràn, không rớt chữ. Ax-1…Ax-4.

*Suy ra của Claude, chưa phải lời* (F-004): người báo nghỉ hôm nay không nằm trong mẫu của ô *Người* và không bị nhắc tick. Hôm nay trang vẫn đếm họ, nên ngày
nào có người nghỉ thì bước *Tick có đi làm* không bao giờ xong. Việc thứ bảy (tin giờ đến) trước nay để *máy không biết*; nay tính được từ tin của ngày mai.

**Phiên.** L1 · Sonnet high, sau HNG-01. **Nhận việc.** Claude Opus 5.6, nhánh `HNG`, gốc `b2d28f36`.

**Đã làm 2026-12-25.** Lúc này ô *Mua ngay* tới phần `nguyen-lieu`; HNG-03 đổi sang `nl-gap`. Tóm tắt *Người và việc* đếm cùng mẫu với dải. Ngày bán và vai do trang đưa
xuống qua `useNgayTrang`: component nào tự nghe nguồn thì vẽ lại ở nhịp khác và gọi thừa một lượt đọc, nên phần mới nào cần ngày bán ở nhãn, tóm tắt hay dải thì dùng hook ấy.
Nhãn lúc của ngày cạnh nút *Hiện cả 6 khối* (bản mẫu vẽ) để HNG-05, vì khối *Bán hàng* đang mang nhãn ấy. Bằng chứng: `dai-nam-so.test.tsx`; chạy trang thật ở 320 · 360 · 390 ·
1280 px: không tràn, khối nằm cách dải đúng 8 px (`../lean_wt/_claude_logs/HNG/dai.mjs`).

<a id="hng-03"></a>
## HNG-03 — Khối *Nguyên liệu*: mua ngay, mua thêm, đủ dùng, tiền

**Vì sao.** *Phải mua nguyên liệu* đang nhắc ở bốn khối, còn muốn xem đủ lượng và tiền thì phải mở ngăn. Bản mẫu cho cả hai vào một khối.

**Đọc:** bản mẫu, hàm `kNguyenLieu` · `nguyen-lieu-ngay.tsx`, `tien-nguyen-lieu.tsx`, `hom-nay-the.tsx` (`NguyenLieuTab`) · I-025 ở `quality/invariants.md`.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Bốn phần `nl-gap` · `nl-them` · `nl-du` · `nl-tien`, tiêu đề mang số thứ. Mỗi thứ ở hai phần đầu có: còn bao nhiêu, dùng được khoảng mấy ngày, lượng gợi
  ý, tiền ước của **riêng** thứ ấy hoặc *chưa có giá*. Có câu *Lượng mua là gợi ý, chủ quán quyết* và nút sang Khoản chi. Không có tổng tiền của nhóm. Test.
- A2 — `nl-du` nhóm theo loại chi; thứ chưa tính được lượng đứng riêng, gọi tên, không nằm trong số *đủ dùng*. Nút *Mọi thứ, đặt số ngày muốn đủ* mở ngăn
  *Nguyên liệu* với bốn lọc, ba dạng xem và nút đặt số ngày; ngăn có thêm lượng đã dùng hôm nay của từng thứ. Test.
- A3 — `nl-tien`: đã mua mấy thứ hết bao nhiêu, dùng cả ngày bao nhiêu kèm *dự tính* · *theo lượng đã ghi* · *chưa đủ số*, năm thứ tốn nhất với `cost_percent`,
  khoản mua chưa ghi là thứ gì (T-570), nút mở ngăn từng thứ. Cửa tổng kết lỗi thì phần này vẫn có số, và ngược lại. Test.
- A4 — Ngăn *Đã dùng và cần mua* và `NguyenLieuTab` không còn; ca của nó dời sang ba phần và ngăn *Nguyên liệu*. Hai dòng *chỉ đủ dưới 1 ngày* và *cần kiểm tra*
  rời *Cần làm bây giờ*; khối ẩn vẫn thấy cả hai cờ. Test.
- A5 — Ax-1…Ax-4.

**Phiên.** L1 · Sonnet high, sau HNG-02. **Nhận việc.** Claude Opus 5.6, nhánh `HNG`, gốc `c4964a33`.

**Đã làm 2026-12-25.** Neo `#nguyen-lieu` cũ thành `#nl` (R3 của kỳ và trang Tổng kết theo cùng hằng `KHOI_NGUYEN_LIEU`). Dòng *Gợi ý mua cho mai* ở *Cần làm bây giờ* còn tới HNG-07.
Thanh màu *đủ mấy ngày* của tab cũ bỏ, số ngày vẫn ghi bằng chữ. Bản mẫu vẽ biểu tượng trước tên mỗi phần, trang thật chưa có: làm một lượt cho mọi phần ở HNG-09, sau khi phần nào
cũng đã ở chỗ cuối của nó. Bằng chứng: `nguyen-lieu-ngay.test.tsx`, `loi-lai-ngay.test.tsx`, `sau-khoi.test.tsx`, `canh-bao.test.tsx`; đo ở 320 · 360 · 390 · 1280 px bằng
`KHOI=nl TEN=n3 node ../lean_wt/_claude_logs/HNG/phan.mjs`: không tràn, nút từ 44 px, chữ 14 · 16 · 20 px.

<a id="hng-04"></a>
## HNG-04 — Khối *Người và việc*

**Vì sao.** Tick có đi làm phải mở ngăn, nhưng được nhắc ở ba khối; tiền công của một người nằm ở hai khối cách nhau mười khối. Bản mẫu gom về một khối năm
phần.

**Đọc:** bản mẫu, hàm `kNguoi` · `con-nguoi.tsx`, `hom-nay.tsx` (`NguoiLam`), `gio-den.tsx`, `gio-ve.tsx`, `cuoi-buoi.tsx` (`TraLuong`), `nhac-nhanh.tsx`,
`hieu-qua-ngay.tsx`, `nhan-vien-tien-cong.tsx` · ADR-160, ADR-163, ADR-166, ADR-182 · I-051.

**Giữ nguyên:** xác nhận giờ đến không thay ô *có đi làm*; máy gợi ý tiền công nhưng ô luôn trống tới khi chủ quán gõ; sửa và bỏ dòng tiền công phải có lý do;
đánh giá chỉ chủ quán thấy; không xếp hạng, không so người với người.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — `ng-mat`: mỗi người một hàng có tên, vai, giờ hẹn đến và về, đã xác nhận hay chưa, giờ đến và lệch so với hẹn; nút *Nhắc lại*, ô *Có đi làm* mở form tick
  như hôm nay, ghi và sửa giờ về. Người báo nghỉ hôm nay mang nhãn *Báo nghỉ*, vẫn tick được. Có nút *Gửi giờ đến hôm nay*, câu POS khai, câu bố trí trạm. Test.
- A2 — `ng-viec`: thời tiết hôm nay, việc theo ba lúc, tick một lần một lời gọi, lối *Mở Giao việc*. `ng-nhac`: câu nhắc và *Sửa danh sách* như hôm nay. Test.
- A3 — `ng-cong` chỉ có với chủ quán: số đã điền thắng số gợi ý; từ 11:00 ô điền mở sẵn, trước đó có nút *Điền*; đặt nhịp trả, đặt mức mỗi giờ, sửa và bỏ có lý
  do, tổng gợi ý, nút mở *Giờ làm và việc từng người*. Mọi ca QLN-14 và TQ3-22 dời nguyên sang đây. Test.
- A4 — `ng-hq`: *Tiền mỗi người* · *Đơn mỗi người* · *Việc giao xong*, thẻ từng người, ba mức đánh giá, bấm lại mức đang chọn là bỏ. Test.
- A5 — Nhãn khối lấy cờ đầu tiên đúng: *Thiếu N người* → *N chưa xác nhận* (trước giờ mở) → *Chưa tick N* → *Điền tiền công* (từ 11:00) → *Đủ N người* hoặc lý
  do chưa biết. Tóm tắt có số người có mặt và việc giao xong. Đề xuất N2 và bốn dòng giờ đến, tick, việc, thời tiết rời chỗ cũ; khối ẩn vẫn thấy cờ. Test.
- A6 — Trang Nhân viên đang ghi *Điền tiền công ở trang Hôm nay, khối Cuối buổi*: đổi thành khối *Người và việc*, bấm vào mở đúng `ng-cong`. Test.
- A7 — Ax-1…Ax-4.

**Phiên.** L1 · Sonnet high, sau HNG-03. **Nhận việc.** Claude Opus 5.6, nhánh `HNG`, gốc `b91c4b16`.

**Đã làm 2026-12-25.** Ngăn *Người làm hôm nay* và thẻ ba bước bỏ; tiền công sang `tien-cong-ngay.tsx`. Hai thứ đứng tạm ở *Có mặt* cho tới HNG-07: *Báo nghỉ sắp tới* kèm
nút *Đã biết* (dòng *báo nghỉ chưa xem* dẫn tới đây) và nút *Gửi giờ đến ngày mai*. Cờ bị nhãn khác che thì xuống tóm tắt khối, thêm *Còn N người chưa điền tiền công*. Khối
đề xuất chỉ còn N2 thì nói việc ở khối *Người và việc*. Bằng chứng: `con-nguoi.test.tsx`, `hom-nay.test.tsx`, `sau-khoi.test.tsx`, `hieu-qua-ngay.test.tsx`,
`nhan-vien-tien-cong.test.tsx`; đo ở 320 · 360 · 390 · 1280 px bằng `KHOI=ng TEN=n4 node ../lean_wt/_claude_logs/HNG/phan.mjs`: không tràn, chữ 14 · 16 · 20 px, ô tick 24 px
nằm trong nhãn chạm được cao 44 px.

<a id="hng-05"></a>
## HNG-05 — Khối *Bán hàng*

**Vì sao.** Bàn đang ăn, tiền bán và giờ đông là ba mặt của cùng một câu hỏi *đang bán thế nào*, nhưng nằm ở ba khối và một khối đề xuất.

**Đọc:** bản mẫu, hàm `kBan` · `luc-nay.tsx`, `doanh-thu-ngay.tsx`, `nhip-ngay.tsx`, `hieu-qua-ngay.tsx` (`cauDeXuatNgay`) · ADR-165, ADR-175 điểm 3, 6.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Ba phần. Còn phiên bàn đang mở hoặc đang trong giờ bán: *Bàn đang ăn* → *Đã bán* → *Đông nhất*; ngoài ra *Đã bán* → *Đông nhất* → *Bàn*. Test.
- A2 — `ban-ban`: sơ đồ bàn, bàn đợi lâu **đúng danh sách N7 backend trả** với số phút và món còn thiếu, đơn hẹn giờ, câu N4 khi có, nút *Mở Vận hành* và nút mở
  *Món cần làm và từng bàn*. Màn không tự đặt mốc 10 phút. Test.
- A3 — `ban-thu`: tổng, số đơn, so với hôm qua chỉ từ 11:00, nhãn *Tạm tính* · *Đã đối soát* · *Chưa đối soát*, ba ô bánh · trứng · giò, thanh tiến độ với số
  tối thiểu và nút đặt số ấy cho hôm nay, bốn kênh, ba suất nhiều nhất, nút mở phần còn lại của *Đã bán hôm nay*. Test.
- A4 — `ban-gio`: biểu đồ mười cột chạm được, câu giờ đông và giờ vắng, nút mở bảng số. Hiện lại sau khi ẩn thì cột đang chọn còn nguyên. Test.
- A5 — Nhãn *N bàn đợi lâu*, không có thì tên lúc trong ngày. Tóm tắt có tiền, số đơn, số bàn, rồi các cờ của bảng. Mọi ca bảng bàn lỗi trong
  `canh-bao.test.tsx` còn đúng, kể cả focus về đúng nút khi đóng ngăn. N4–N7 rời khối đề xuất cũ. Test.
- A6 — Ax-1…Ax-4.

**Phiên.** L1 · Sonnet high, sau HNG-04. **Nhận việc.** Claude Opus 5.6, nhánh `HNG`, gốc `e5912a4a`.

**Đã làm 2026-12-25.** Khối đề xuất cũ chỉ còn N1 và N3. Tiến độ và ngăn *Số tối thiểu* của hôm nay sang phần *Đã bán*; bốn kênh ra khỏi ngăn. Nhãn lúc của ngày nay đứng cạnh
nút *Hiện cả 6 khối*. Đề xuất đọc lỗi thì tóm tắt nói *Chưa đọc được bàn nào đợi lâu*. Bằng chứng: `luc-nay.test.tsx`, `doanh-thu-ngay.test.tsx`, `gio-co-khach.test.tsx`,
`canh-bao.test.tsx`, `sau-khoi.test.tsx`, `hieu-qua-ngay.test.tsx`; đo ở 320 · 360 · 390 · 1280 px bằng `KHOI=ban TEN=n5 node ../lean_wt/_claude_logs/HNG/phan.mjs`: không tràn,
chữ 14 · 16 · 20 px, nút từ 44 px trừ mười cột giờ (37 px ở 390 px, như trước).

<a id="hng-06"></a>
## HNG-06 — Khối *Lời lãi* dẫn tới chỗ làm thay vì mở ngăn trùng

**Vì sao.** Dòng *Nguyên liệu* và *Tiền công* của khối này mở hai ngăn bày lại đúng thứ đã có ở hai khối trên.

**Đọc:** bản mẫu, hàm `kLai` · `loi-lai-ngay.tsx` · ADR-182 điểm 8–12, T-570.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Khối ẩn: tóm tắt là *Lãi …, bằng N% tiền bán* hoặc *Lỗ …*; chưa bán thì *Dự tính chi …*. Khối hiện: không nhắc lại dòng ấy. Test.
- A2 — *Nguyên liệu* và *Tiền công* có nút *Xem* đưa tới `nl-tien`, `ng-cong`. *Điện, nước, wifi* và *Chi khác và tiền thưởng* vẫn mở ngăn của nó. Test.
- A3 — Giữ đủ câu của trang đang chạy: nhãn *Đủ số* · *Tạm tính* · *Còn thiếu số*, *Lãi này đang cao hơn thật* kèm tên thứ thiếu, khoản mua chưa ghi là thứ gì,
  tạm theo hoá đơn tháng trước, lối ghi lượng đã dùng từ 11:00. Mọi ca của `loi-lai-ngay.test.tsx` xanh; chỉ sửa ca mở hai ngăn đã đổi.
- A4 — Ax-1…Ax-4.

**Phiên.** L1 · Sonnet medium, sau HNG-05. **Nhận việc.** Claude Opus 5.6, nhánh `HNG`, gốc `75a998a1`.

**Đã làm 2026-12-25.** A1 và A3 đã có từ HNG-01, nay thêm ca. Cả dòng là vùng chạm của lối *Xem*, không chỉ chữ. Bằng chứng: `loi-lai-ngay.test.tsx`, `sau-khoi.test.tsx`; đo ở
320 · 360 · 390 · 1280 px bằng `KHOI=lai TEN=n6 node ../lean_wt/_claude_logs/HNG/phan.mjs`: không tràn.

<a id="hng-07"></a>
## HNG-07 — Phần *Chuẩn bị ngày mai* làm được ngay trong khối

**Vì sao.** Chuẩn bị cho mai đang là sáu dòng mở sáu ngăn, thời tiết ở khối khác, gửi giờ đến ở khối khác nữa. Chủ quán làm việc này mỗi ngày một lần, nên để
một chỗ, làm từ trên xuống.

**Đọc:** bản mẫu, hàm `kCuoi` phần `cuoi-mai` · `chuan-bi-ngay-mai.tsx`, `thoi-tiet.tsx`, `form-toi-thieu.tsx`, `gio-den.tsx`, `hom-nay.tsx` (`BaoNghiSapToi`) ·
ADR-160, ADR-162.

**Giữ nguyên:** máy không tự gửi tin; mỗi người một lời gọi có dấu riêng, mất phản hồi thì giữ dấu và thân để gửi lại; tin mới thay tin cũ kể cả giờ về; năm ô
thời tiết tick được nhiều ô.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Năm dòng đầu: *Mua N thứ* với tổng tiền của `purchase_total` và nút tới `nl-gap`; người đi làm; món nên chuẩn bị; giờ đông; việc đã giao. Dòng nào còn
  chi tiết thì mở ngăn đang có. Test.
- A2 — Báo nghỉ sắp tới nằm dưới dòng người đi làm, ngày mai đứng đầu, mỗi báo nghỉ một nút *Đã biết*. N1 thành câu *Xếp người thay …* ở đúng dòng ấy, không gợi
  ý tên ai. Test.
- A3 — Form thời tiết và form số tối thiểu của ngày mai mở sẵn trong phần, điền sẵn thứ đã ghi. Form số tối thiểu của hôm nay (ngăn ở `ban-thu`) mở cùng lúc thì
  không trùng `id`, nhãn vẫn trỏ đúng ô. Test.
- A4 — Giờ đến ngày mai: mỗi người đi làm có ô giờ đến và ô giờ về không bắt buộc; người báo nghỉ không có ô. Có tin của ngày mai thì điền sẵn theo tin ấy, chưa
  có thì điền sẵn giờ hẹn của hôm nay; xoá giờ đến của ai thì không gửi cho người ấy. Nút ghi *Gửi cho N người*, đã gửi hết thì *Gửi lại*. Các ca gửi trùng, mất
  phản hồi, lời từ chối theo ô, giờ về không sau giờ đến dời sang đây. Test.
- A5 — Đầu phần nói còn việc gì trong ba việc: thời tiết, số tối thiểu, giờ đến; đọc từ hàm bảy việc của HNG-02. Dòng *báo nghỉ chưa xem*, *Gợi ý mua cho mai*
  và N1 rời chỗ cũ; khối ẩn vẫn thấy cờ. Test.
- A6 — Ax-1…Ax-4.

*Suy ra của Claude, chưa phải lời* (F-004): bản mẫu vẽ sẵn giờ trong ô; lấy giờ ấy từ giờ hẹn hôm nay là để chủ quán khỏi gõ lại, và chưa bấm *Gửi* thì chưa ai
nhận gì.

**Phiên.** L1 · Sonnet high, sau HNG-06. **Nhận việc.** Claude Opus 5.6, nhánh `HNG`, gốc `00182e0a`.

**Đã làm 2026-12-25.** Ô giờ của ngày mai và ngăn *Gửi giờ đến* của hôm nay dùng chung một hook gửi; ngăn ấy bỏ ô chọn ngày. *Suy ra của Claude, chưa phải lời:* người đã có
tin mà không ai sửa giờ thì không gửi lần hai, *Gửi lại* chỉ tới người chưa xác nhận, vì tin mới làm mất lời xác nhận cũ. `fe/src/app/chu-quan/_components/thoi-tiet-ngay.tsx`
không còn ai dùng; xoá tệp là việc của chủ repo. Bằng chứng: `chuan-bi-ngay-mai.test.tsx`, `hom-nay.test.tsx` (QLN-11, QLN-12), `sau-khoi.test.tsx`; đo ở 320 · 360 · 390 ·
1280 px bằng `KHOI=cuoi TEN=n7 node ../lean_wt/_claude_logs/HNG/phan.mjs`: không tràn.

<a id="hng-08"></a>
## HNG-08 — *Đóng ngày*, *Ghi nhanh*, và gỡ *Cần làm bây giờ*

**Vì sao.** Tới bước này mọi dòng nhắc đã có chỗ ở khối của nó, nên danh sách gom và khối đề xuất cũ chỉ còn là chỗ nhắc lần hai.

**Đọc:** bản mẫu, hàm `kCuoi` phần `cuoi-dong` và `cuoi-ghi` · `cuoi-buoi.tsx` (`ThuTuDongNgay`), `ghi-nhanh.tsx`, `du-lieu-hom-nay.ts` (`canLamBayGio`) ·
ADR-164, ADR-167.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — `cuoi-dong` sáu bước theo bản mẫu. Bốn bước đầu có dấu xong từ hàm bảy việc của HNG-02; hai bước *Đếm két và đối soát*, *Ghi nguyên liệu nhập* không có
  dấu, mở trang của nó. Đầu phần nói bước kế tiếp chưa xong. N3 nêu ngày cũ chưa đối soát ở bước đếm két, mở sổ của ngày cũ nhất. Phiên không phải chủ quán
  không có bước tiền công. Test.
- A2 — `cuoi-ghi`: một ô ghi, nút ghi âm, một danh sách của ngày bán; ghi chú chưa xong chỉ hiện một lần. Ghi âm tối đa 5 phút, tệp lỗi thì giữ bản ghi, *Gửi
  lại ghi âm*, nghe lại, ẩn, đánh dấu xong như hôm nay. Mọi ca QLN-08 và QLN-13 dời sang đây. Test.
- A3 — Nhãn khối từ 11:00 là *Còn N việc* hoặc *Đã xong*, cùng con số với ô *Cuối buổi* của dải. Test.
- A4 — `CanLamBayGio`, `DanhSachCanLam`, `canLamBayGio` và khối `HieuQuaDeXuat` không còn. Mỗi dòng của [bảng cờ](#bang-co) có một ca trong `canh-bao.test.tsx`:
  ẩn cả sáu khối mà vẫn thấy cờ; không cờ nào bật thì không có câu nào. Chạy lại ca ấy với một chỗ báo bị gỡ thì phải đỏ.
- A5 — Ax-1…Ax-4.

**Phiên.** L1 · Sonnet high, sau HNG-07. **Nhận việc.** Claude Opus 5.6, nhánh `HNG`, gốc `f9486996`.

**Đã làm 2026-12-25.** N3 có hơn bốn ngày thì nêu ba ngày cũ nhất và số ngày còn lại. Bằng chứng: `canh-bao.test.tsx` có 26 ca, mỗi cờ một ca, cùng một ca ngày yên;
gỡ thử bốn chỗ báo (N3, báo nghỉ, đơn giao còn thiếu, chưa xác nhận giờ) thì ca của đúng cờ ấy đỏ. Đo ở 320 · 360 · 390 · 1280 px bằng `KHOI=cuoi TEN=n8 node
../lean_wt/_claude_logs/HNG/phan.mjs`: không tràn.

<a id="hng-09"></a>
## HNG-09 — *Tuần này, tháng này*: số chính luôn hiện, sáu phần gập

**Vì sao.** Phần này dài nhất trang và mỗi ngày chỉ xem vài con số đầu. Chủ repo 2026-12-23 bảo không thu gọn; bản mẫu được duyệt 2026-12-25 vẽ gập phần chi
tiết, nên lời sau thay lời trước (ADR-184 điểm 6).

**Đọc:** bản mẫu, hàm `kKy` · `tong-ket-ky.tsx`, `khoi-doanh-thu-ky.tsx`, `khoi-nguoi-lam-ky.tsx`, `khoi-de-xuat-ky.tsx`, `khoi-nguyen-lieu-ky.tsx` · ADR-149.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Khối hiện thì luôn có: hai nút kỳ, khoảng ngày backend trả, tổng tiền, so kỳ trước, câu *mới tính tới HH:MM*, ba ô *Đơn* · *Ngày công* · *Tiền mỗi công*.
  Test.
- A2 — Sáu phần gập, mỗi phần một dòng tóm tắt: *Theo kênh bán* · *Món bán chạy* (*Suất*, *Món lẻ*, *Combo*) · *Người làm* · *Nguyên liệu nhập và dùng* · *Chưa
  đối soát N ngày* · *Đề xuất · N*. Tóm tắt không có phần trăm theo kênh, không có tiền nguyên liệu ([lý do](#khac-mau)). Ngăn *Số người từng ngày* và *Đã nhập,
  đã dùng* mở từ phần của nó. Test.
- A3 — Mỗi đề xuất R1–R6 đưa tới đúng căn cứ và mở phần ấy ra; R3 sang khối *Nguyên liệu*. Test.
- A4 — `?ky=tuan|thang` như cũ, thiếu hay lạ là tuần. Đổi kỳ không cuộn trang, không đóng phần đang mở. Đọc lỗi thì giữ kỳ cũ, nói đúng khoảng ngày đang hiện.
  Test.
- A5 — Khối ẩn: tóm tắt có tổng, phần trăm đổi, số đề xuất và số ngày chưa đối soát. Ax-1…Ax-4.

**Phiên.** L1 · Sonnet high, sau HNG-08. **Nhận việc.** Claude Opus 5.6, nhánh `HNG`, gốc `037b1ca9`.

**Đã làm 2026-12-25.** R4 và R5 nay mở phần *Người làm*, nơi câu nêu ngày thiếu đứng đầu; bảng từng ngày ở ngăn ngay trong phần ấy. Biểu tượng trước tên phần làm cho mọi
phần của trang ở bước này. Bằng chứng: A1, A2, A3 (R4), A4 ở `tong-ket-ky.test.tsx`; đích của R1, R2, R3, R4, R6 ở `tong-ket-ky-de-xuat.test.tsx`; A5 ở `sau-khoi.test.tsx`; phần
nguyên liệu không có tiền ở `tong-ket-ky-nguyen-lieu.test.tsx`. Đo ở 320 · 360 · 390 · 1280 px bằng `KHOI=ky TEN=n9 node ../lean_wt/_claude_logs/HNG/phan.mjs`: không tràn.

<a id="hng-10"></a>
## HNG-10 — Nghiệm thu so với bản mẫu, đóng lane

**Vì sao.** Mười bốn khối đã dời chỗ qua chín bước. Phải có người không viết chúng đi hết trang một lần, trên số thật của backend.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Chạy trang thật với backend thật và dữ liệu bán thử (T-408), 360 · 390 · 1280 px, sáng và tối, ba lúc trong ngày. Đi hết bốn bảng đối chiếu, mỗi dòng
  *khớp* hoặc *khác, vì sao*.
- A2 — Cho từng cửa đọc lần lượt trả 500: trang không vỡ, khối dùng cửa ấy nói đúng nguồn, dải và tóm tắt không ra 0 hay *Đã xong*.
- A3 — Đối chiếu mười con số trên trang với phản hồi API cùng lúc đọc, gồm cả năm ô của dải.
- A4 — Chiều dài trang ở 390 px, mở sẵn theo từng lúc, không quá **một nửa** trang trước lane trên cùng dữ liệu; ghi cả hai số.
- A5 — Dùng bàn phím đi hết: Ẩn/Hiện, dải số, mở và đóng ngăn trả focus về đúng nút. Ẩn khối khi con trỏ đang ở trong khối ấy thì focus về nút *Hiện*.
- A6 — Dòng §1 · §2 · §4 của [khung FE][khung] viết lại thành một mô tả theo sáu khối; hàm và component chết đã gỡ, file rỗng thì đưa lệnh xoá cho chủ repo. Sổ
  này chuyển sang `work/backlog_done/`, đổi dòng ở `work/backlog_index.md`. `./scripts/gate.sh --full` xanh.
- A7 — Chủ repo mở `/chu-quan/hom-nay` trên điện thoại và nói được hay chưa; lời ghi vào đây.

**Phiên.** L1 · Opus high, người không viết các bước trên, sau HNG-09. **Nhận việc.** 2026-12-26, Claude Opus 5.6 (phiên không viết HNG-01…HNG-09), nhánh `HNG`, gốc `c368c8d3`.

**Đã làm 2026-12-26.** Chạy trang thật với backend thật, dữ liệu T-408 trong một database riêng, đồng hồ của database đặt ở 08:45, 11:20 và 05:20 hôm sau nên không phải
sửa phản hồi. Bộ đo ở `../lean_wt/_claude_logs/HNG10/`.

*Năm chỗ lệch tìm được, đã sửa, mỗi chỗ có test:*

1. Ẩn khối khi con trỏ đang ở trong thì focus rơi khỏi trang, hoặc nằm lại trong ô đã ẩn (chạm trên iPhone không đưa focus vào nút). Nay về đúng nút *Hiện*, cả với
   *Ẩn cả 6 khối*. `sau-khoi.test.tsx`, nhóm *HNG-10 A5*.
2. Khối ẩn im lặng khi nguồn của một cờ lỗi: giờ hẹn, sổ tiền công, thời tiết hôm nay, đề xuất N1 và N3, thứ cần mua, ghi nhanh, ngày bán. Nay gọi tên nguồn ấy.
   `canh-bao.test.tsx`, nhóm *HNG-10*, bảy ca.
3. Tóm tắt ghi *Đóng ngày xong 0/7 việc* cạnh phần *Đóng ngày · xong 0/4*, lại đếm ba việc của ngày mai hai lần. Nay *0/4 bước*, đúng bản mẫu; nhãn và dải vẫn bảy việc.
4. Vào trang bằng `#neo` từ trang khác: có lúc tiêu đề dừng dưới dải số (lệch tới 18 px), và `#ky-ds` không nhận focus, vì trang cuộn lại trước khi khối kịp vẽ. Nay cuộn theo
   chiều cao thật của trang; đo ba lượt đều cách dải 8 px, riêng `#ky-ds` ở cuối trang nên trang hết chỗ cuộn, tiêu đề vẫn nằm trọn dưới dải.
5. Nút *Ẩn* của ghi chú rộng 40 px, nay từ 44 px.

*Bằng chứng từng dòng:*

- A1 — Không cuộn ngang ở 360, 390, 1280 px, sáng và tối, ba lúc; chữ chỉ 14 · 16 · 20 · 24 · 30 px; không lỗi JavaScript. Bốn bảng đối chiếu: *mười bốn khối cũ* **khớp** cả 15 dòng
  (21 phần có mặt đúng khối, *Lời lãi* bày thẳng, `CanLamBayGio` không còn); *ngăn giữ, bỏ* **khớp** cả 13 dòng (15 nút mở đúng ngăn, năm ngăn đã bỏ không còn); *bảng cờ* **khớp** cả
  14 dòng (26 ca *ẩn cả sáu khối* của `canh-bao.test.tsx` xanh, trang thật có mặt cờ của cả 14 dòng), riêng *mua cho mai* lấy số từ `purchase_total` chứ không đếm `supply`, vì đó là tổng
  backend trả; *khác bản mẫu* **khớp** cả 7 dòng. Dưới 44 px còn ô vuông của checkbox (24 px, nằm trong nhãn cao 44 px) và mười cột giờ (34–37 px, lý do ở §2 khung FE).
- A2 — Cho 27 cửa đọc lần lượt trả 500: không vỡ, dải là `–`, không khối nào thành 0 hay *Đã xong*, nguồn lỗi được gọi tên. `sessions/current` lỗi thì khung chủ quán từ chối
  cả trang, như mọi trang khác. Đọc lại lỗi hết thì giữ nguyên bản cũ kèm giờ đọc.
- A3 — 20 con số lúc 11:20 và 20 con số lúc 05:20 trùng phản hồi API cùng lượt đọc, gồm năm ô của dải, tiền bán, lãi, chi, tuần, bốn kênh.
- A4 — Ở 390 px, trang cũ là commit `9535b21c` trên cùng dữ liệu:

| Lúc | Trước lane | Sau lane | Còn |
|---|---|---|---|
| Trước giờ mở, 05:20 | 9.479 px | 3.475 px | 37% |
| Đang bán, 08:45 | 10.969 px | 3.013–3.142 px | 27–29% |
| Hết giờ, 11:20 | 11.966 px | 3.596 px | 30% |

- A5 — Năm ô của dải, nút bút chì, Ẩn/Hiện chạy bằng bàn phím; 15 ngăn đều nhận focus khi mở và trả về đúng nút khi đóng.
- A6 — §1, §2, §4 của khung FE viết lại theo sáu khối. Không còn hàm hay component chết của trang, trừ file `thoi-tiet-ngay.tsx` không ai gọi: chủ repo đã xoá ở cây chính, chưa commit.
- A7 — **Đạt 2026-12-29**: Claude hỏi trang trên điện thoại đã được chưa, chủ repo trả lời *"được rồi, đóng HNG-10"*.

**Đo lại 2026-12-29** (Claude, chủ repo bảo *"làm tiếp HNG-10 để mở đường cho TKY-16"*), trên `c014887c`, vì 26 commit đã chạm component chủ quán từ ngày nghiệm thu. Không phải sửa gì. Bộ đo:
`../lean_wt/_claude_logs/HNG10b/`.

- Ba lúc (08:45, 11:20, 05:20 hôm sau), 360 · 390 · 1280 px, 390 và 1280 px cả sáng và tối: không cuộn ngang, không lỗi JavaScript, vẫn năm cỡ chữ. Dài 2.900 · 3.638 · 3.459 px ở 390 px.
- 19, 20 và 20 con số khớp phản hồi API cùng lượt đọc. 28 cửa đọc lần lượt trả 500: không vỡ, nguồn hỏng được gọi tên, kể cả cửa mới `/recurring-tasks`; `sessions/current` vẫn từ chối cả trang.
- Bàn phím: năm ô của dải, Ẩn/Hiện và 15 ngăn đều đúng focus. Việc định kỳ quá hẹn (TKY-20) hiện ở phần của nó và ở cờ của khối 5.
- Bẫy khi đo: `make seed-ban-thu` ghi hai tháng bán trong một lượt, nên cả 16.580 việc trạm mang vết *ra món hôm nay* và `/service-board` quá 5 giây, trả 500. Đưa vết về đúng ngày bán
  (`vet.sh` của bộ đo) thì còn khoảng 0,1 giây; quán bán từng ngày không gặp.
- Lúc đo xong chỉ còn A7, chủ repo trả lời cùng ngày.

[mau]: ../../docs/product/4-fe/thiet_ke/styke/quan-ly-hom-nay-ui-ux-pro-max.html
[v3]: ../../docs/product/4-fe/thiet_ke/styke/tong-quan-ui-ux-pro-max-v3.html
[khung]: ../../docs/product/4-fe/01-khung-fe.md
[api]: ../../docs/product/3-be/openapi.yaml
[sf]: ../../master_plan/shop-facts.md
[adr]: ../../docs/decisions.md
