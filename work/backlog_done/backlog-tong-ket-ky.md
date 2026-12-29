<a id="top"></a>
# Sổ mô tả — trang Tổng kết `/chu-quan/tong-ket` theo Ngày, Tuần, Tháng, Năm (`TKY-01`…`TKY-25`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ. Mở **2026-12-25 bởi T-575**. Mỗi entry là prompt của bước ấy: phiên mới chỉ cần câu *Làm TKY-01*.
**Nhận việc** để trống tới lúc nhận.

**Bản mẫu, nguồn so duy nhất của lane:** ba kỳ dài [tong-ket-tuan-thang-nam.html][mau]; kỳ Ngày [tong-ket-v2.html][ngay]. Mở ở 390 px, bật *Hiện tên các khối* và *Đánh
dấu chỗ chưa có số thật*, thử cả công tắc *lúc mới dùng*, sáng và tối, *Màn rộng*. Mã phần trong sổ này (`nhin-nhip`, `vh-vuong`…) là mã trong bản mẫu (`p-<mã>`).

**Lời đã có:** [shop-facts][sf] §8.6 điểm 22–25. **Cơ chế:** [ADR-186][adr]. Bản mẫu quyết bố cục; luật tính ở ADR-149, ADR-182, ADR-186. Số trong bản mẫu là minh hoạ.

**Phần mang nhãn *Thêm 26/12*** (T-576, duyệt cùng ngày ở T-578, [ADR-187][adr]) do `TKY-18`…`TKY-25` dựng, không bước nào trước đó làm thay. Kê ở [Sáu góc nhìn](#cho-duyet).

## Chung cho mọi bước

Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, đọc ADR-186 trọn. Bước chạm `fe/` nạp skill `fe-nhat-quan` và `ui-ux-dien-thoai`. Bước BE đọc `docs/product/3-be/01-hop-dong-api.md`
§2, §7 trước khi sửa hợp đồng; code mới ở `be/internal/tongket/` hoặc gói mới nếu file quá dài, bước ấy tự chọn và ghi lại.

- **L1** — Màn không cộng tiền, không chia phần trăm, không giữ ngưỡng ([khung FE][khung] §6). Tổng, trung bình, phần trăm, mốc do backend trả.
- **L2** — Chưa ghi khác với không có (ADR-186 điểm 5). Không bao giờ hiện 0, *Đủ* hay *Trơn tru* khi nguồn thiếu.
- **L3** — Mỗi khối đọc cửa của mình. Khối ẩn vẫn có dòng tóm tắt; khối lỗi báo riêng, giữ bản cũ.
- **L4** — Không câu nào nêu tên người làm; phản hồi phần khách không mang tên, số máy hay mã khách.
- **L5** — Danh sách món, nguyên liệu, nhóm khách có nút *Thẻ · Danh sách · Gọn*; ba dạng cùng dữ liệu, cùng thứ tự.

**Acceptance chung:**
- **Ax-1** — `./scripts/gate.sh` xanh; bước BE thêm `./scripts/verify.sh --only be`, bước có migration thêm `db`, bước FE thêm `fe`.
- **Ax-2** (BE) — Test viết trước. Có ca: kỳ trống, kỳ có ngày nghỉ, tháng 2 so tháng 1, tuần vắt qua hai tháng, ngày trước ngày đầu tiên có số, không phiên, sai vai.
- **Ax-3** (FE) — Ảnh trang thật cạnh bản mẫu ở 390 px, sáng và tối; đo ở 320, 390, 1280 px: không cuộn ngang, nút và ô cao từ 44 px, chữ chỉ 14 · 16 · 20 · 24 · 30 px.

## Số nào có, số nào chưa

Đối chiếu ngày **2026-12-25** với code ở `037b1ca9`, [hợp đồng][api] `0.140.0`.

| Số trong bản mẫu | Nguồn gốc | Còn thiếu | Bước |
|---|---|---|---|
| Tiền bán, đơn, kênh, món của kỳ | truy vấn `DocTongKet` | kỳ cũ, năm, từng ngày | TKY-01 |
| Lãi, tiền đi đâu | `DocLoiLai`, một ngày một lần | cộng cả kỳ | TKY-02 |
| Món lên, xuống; khách lưu; gọi thêm trong bữa | `order_line`, `customer_favourite_line` | cửa đọc | TKY-05 |
| Thời tiết, thứ, giờ | `weather_day`, giờ tạo đơn | cửa đọc nhiều ngày | TKY-06 |
| Lượng dùng, lượng mua, giá mua | `supply_day_entry`, khoản chi | tiền theo kỳ, giá hai kỳ. Lượng hỏng **chưa ghi ở đâu** | TKY-07 |
| Nhóm khách, khách quay lại, nhu cầu, sao | đơn, lựa chọn đã chụp, `table_session_rating` | cửa đọc. Khách từ đâu tới, đi mấy người **chưa ghi** | TKY-08 |
| Phút chờ, bàn đợi | vết `made` → `served` | cửa đọc nhiều ngày | TKY-11 |
| Đủ người | `workers_present_declaration`, `daily_minimum` | **chưa màn nào khai** | TKY-10 |
| Dừng nhận đơn, huỷ, hoàn, két | có cửa ghi | **chưa màn nào nhập** | `P4-08`, `P4-11` |
| Bài học | không có | bảng, cửa, màn | TKY-13, TKY-14 |

<a id="cho-duyet"></a>
## Sáu góc nhìn — phần thêm 2026-12-26

Nguồn đối chiếu 2026-12-26 với migration ở `522e54ca`. Lời: [shop-facts][sf] §8.6 điểm 26–31.

| Phần trong bản mẫu | Nguồn đã có | Chưa ghi ở đâu | Bước |
|---|---|---|---|
| Đóng ngày không đếm két (bản Ngày) | `reconciled_day` | kết cục *không đếm* | TKY-18, màn ở `P4-11` |
| Nợ mối, chứng từ (`kt-no`, `tc-dong`) | `expense`, lượng nhập | nợ mối, số chứng từ | TKY-19 |
| Việc định kỳ (`vh-may`) | — | tất cả | TKY-20 |
| `vh-khau`, `vh-ban`, `vh-giao`, `vh-may` | `station_job` theo trạm, `table_session`, giờ hẹn và giờ giao xong, `shop_blind_spell` | khách bỏ đi vì hết bàn; người giao nộp tiền về lúc nào (`E51`) | TKY-21 |
| `ng` Con người | giờ đến, giờ về, tiền công, `staff_review`, `assigned_task_mark` | ai làm được trạm nào | TKY-22 |
| `tc` Tài chính | lãi của TKY-02, `bill`, `expense`, `staff_advance` | cờ công chủ quán; đường đi của tiền mang về nhà (`E49`) | TKY-23 |
| `kt` Kế toán | `cash_count`, `bill`, `expense` | số dư ngân hàng | TKY-24 |
| `goc`, `nhin-kenh`, `bh-rui` | số của các khối khác | mối thứ hai của một thứ | TKY-25 |

Hai việc bản mẫu nêu mà **chưa bước nào làm**: theo dõi người giao nộp tiền về (`E51`) và đường đi của tiền sau khi mang về nhà (`E49`). Chủ quán đã nói cần, chưa nói cách; phần liên quan ghi *chưa ghi*.

## Thứ tự

`TKY-01` → `TKY-02` → `TKY-03` là phần dùng được đầu tiên: ba kỳ có khối *Nhìn chung*. Sau đó `TKY-04`…`TKY-09` độc lập nhau về nghĩa nhưng cùng sửa trang, nên làm tuần tự.
`TKY-10` → `TKY-11` → `TKY-12`; `TKY-13` → `TKY-14`; `TKY-15` cần số của các khối trước. `TKY-16` sau `HNG-10` và `TKY-15`. `TKY-18`, `TKY-19`, `TKY-20` làm
được ngay; `TKY-21` → … → `TKY-25` theo thứ tự ấy. `TKY-17` cuối cùng, sau cả `TKY-16` và `TKY-25`. Dừng sau bước nào trang cũng dùng được:
khối chưa dựng thì không hiện, không để khung trống.

<a id="tky-01"></a>
## TKY-01 — Cửa đọc *Nhìn chung* của tuần, tháng, năm bất kỳ

**Vì sao.** `/owner-period-summary` chỉ tính tới hôm nay, nên không xem lại được tháng trước, và không có năm. Mọi khối sau dùng lại phần đầu của cửa này.

**Đọc:** `be/internal/tongket/ky.go`, `repository.go`, `sql/doc.sql` · ADR-149 điểm 2, 3 · ADR-186 điểm 1–4 · `docs/product/1-system-design/02-thoi-gian-ngay-ban.md` · I-014.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Một cửa nhận `period=week|month|year` và `date`; trả khoảng ngày, kỳ trước cùng số ngày, số ngày **có bán** của hai kỳ, ngày đầu tiên có số. `date` sau hôm nay hay sai hình
  thì từ chối có `field`. Phần đầu là một schema dùng chung.
- A2 — Tiền bán, số đơn, từng kênh của hai kỳ, và từng ngày: tiền, số đơn, thời tiết (`null` là chưa ghi). Kỳ năm trả thêm từng tháng: tiền, số ngày bán, tiền mỗi ngày bán.
- A3 — Test: tổng kỳ bằng tổng các ngày của `/sale-days/{sale_date}/summary`; tuần và tháng này bằng `/owner-period-summary` cùng lúc đọc.
- A4 — Phần trăm đổi do backend tính; hai kỳ khác số ngày bán thì tính trên mỗi ngày bán và có cờ nói vậy.
- A5 — Đo kỳ năm trên dữ liệu bán thử (`make seed-ban-thu`, nhân ra đủ 365 ngày trong database tạm): ghi số mili giây. Quá 1 giây thì sửa truy vấn trước khi xong. Ax-1, Ax-2.

**Phiên.** L2 · Opus high, làm được ngay. **Nhận việc.** Claude, 2026-12-26, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-26.** Cửa `GET /owner-periods/overview`, code ở `be/internal/tongket/ky_dai.go`; `DocDauKy` là phần đầu các cửa sau dùng lại.
A1, A2 → `TestI014_KyDaiChuaNgayBatKyCatOHomNay`, `TestQC14_NhinChungHinhTruocQuyen`. A3 → `TestI014_NhinChungBangTongTungNgayVaBangKyCu`, `TestI014_TungNgayCungPhepVoiMotNgay`. A4 → `TestI014_DoiKyKhacSoNgayBanThiTinhTrenMoiNgay`.
A5 → 7 564 hoá đơn trên 420 ngày: kỳ năm 187–358 ms, tháng 152 ms, tuần 249 ms kể cả mở kết nối. *Chọn của Claude:* kỳ trước chỉ so được khi máy có số từ đúng ngày đầu của nó
hay sớm hơn; *ngày bán* là ngày có ít nhất một hoá đơn, ngày chỉ có hoàn tiền thì không.

<a id="tky-02"></a>
## TKY-02 — Lãi cả kỳ và *Tiền đi đâu*

**Vì sao.** Lãi mới tính được từng ngày. Một năm là 365 lần gọi `DocLoiLai`, mỗi lần nhiều truy vấn.

**Đọc:** `be/internal/tongket/loi_lai.go`, `be/internal/khoanchi/`, `be/internal/tiencong/` · ADR-182 điểm 8–13 · ADR-186 điểm 3.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Cửa của TKY-01 thêm lãi, từng khoản chi và phần trăm trên tiền bán của hai kỳ; các phần trăm cộng đúng 100.
- A2 — Test bất biến: lãi kỳ **bằng đúng** tổng lãi từng ngày của `/sale-days/{sale_date}/profit`, từng khoản cũng vậy, trên tháng có tiền công trả theo tuần, tiền thuê nhà và công chủ quán (hai loại trả theo tháng, ADR-187 điểm 1), khoản chia nhiều ngày, hoá đơn
  điện nước chưa ghi, ngày lỗ.
- A3 — Ngày còn thiếu số thì đếm và nêu thiếu gì; lãi của kỳ mang cờ *tạm tính*. Từng tháng của kỳ năm có lãi và phần trăm.
- A4 — Cả năm dưới 2 giây trên dữ liệu của TKY-01 A5, ghi số đo. Phải viết truy vấn theo khoảng thì A2 vẫn nguyên. Ax-1, Ax-2.

**Phiên.** L2 · Opus high (tiền), sau TKY-01. **Nhận việc.** Claude, 2026-12-26, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-26.** Cửa `GET /owner-periods/overview` thêm `profit`, `previous_profit`, và lãi của từng tháng ở kỳ năm (`be/internal/tongket/lai_ky.go`, hợp đồng `0.143.0`). Lãi một ngày và lãi cả kỳ nay đi chung một hàm đọc theo khoảng ngày `DocLoiLaiKhoang`, một ngày là khoảng dài một ngày.
- A1: phần trăm chia bằng cùng hàm làm tròn với lãi một ngày; test so tổng bằng 100 khi không lỗ.
- A2: `TestI054_LaiKyBangDungTongLaiTungNgay` so tổng kỳ và từng khoản với cộng tay từng ngày, có đủ các trường hợp A2 nêu.
- A3: `missing` nêu thứ thiếu và số ngày thiếu; `status` lấy trạng thái kém chắc nhất trong các ngày. Test cùng file.
- A4: đo 420 ngày, 7.564 hoá đơn: năm 1,2–1,3 giây, tháng 0,24 giây, tuần 0,21 giây. Viết truy vấn theo khoảng, giữ nguyên test A2.
- Chọn của Claude: ngày trước ngày đầu tiên có hoá đơn không vào lãi, vì trừ tiền nhà của những ngày chưa dùng máy thì ra lỗ giả; tiền công thiếu thì chỉ nói số ngày, không nêu tên người; khoản theo tháng và chi khác tách theo từng loại chi.

**Duyệt 2026-12-26 (TKY-01 và TKY-02).** Agent `duyet` (Opus), phiên lạnh, commit `82fa4b00..ac3a8841`: không thấy số tiền sai hay hở quyền; ba điểm sửa trước khi nhập, đã sửa cùng ngày:
- Kỳ năm mất 4,6 giây khi có đủ hai năm số, sát trần 5 giây của `InTx`: giá nguyên liệu nay gom một lần cho cả khoảng (`nguyen_lieu_ngay.sql`), 12 990 dòng giống hệt bản cũ,
  đo lại trên cùng dữ liệu nhân đôi còn 0,86 giây.
- `TestI054_LaiKyBangDungTongLaiTungNgay` đỏ khi chạy một mình: dữ liệu của ca nay tự có hoá đơn trước tháng 1.
- Cờ của kỳ chưa có test canh: thêm `TestI054_CoCuaKyTheoNgayKemNhat`.
- Không sửa: các câu đọc trong một phản hồi có thể lệch khi hoá đơn chốt đúng lúc đang đọc, đọc lại là hết; `DocKy` đã vậy từ trước.

<a id="tky-03"></a>
## TKY-03 — Trang Tổng kết có bốn kỳ và khối *Nhìn chung*

**Vì sao.** Từ bước này chủ quán xem được tuần, tháng, năm. Kỳ Ngày giữ nguyên nội dung đang chạy.

**Đọc:** bản mẫu, hàm `kNhin`, `nhip`, `dai` · `fe/src/app/chu-quan/_components/tong-ket.tsx`, `tong-ket-ky.tsx`, `an-hien.tsx`, `dai-nam-so.tsx` · ADR-186 điểm 1.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Nút *Ngày · Tuần · Tháng · Năm* và hai nút kỳ trước, kỳ sau, đều theo URL. `?ngay=` cũ mở kỳ Ngày như trước. Đổi kỳ giữ khối đang mở. Test.
- A2 — *Nhìn chung* có: tiền bán, câu so kỳ trước, ba ô, *Ba điều đáng chú ý* (chỉ điều có số; chạm thì tới khối), *Từng ngày* (cột cho tuần, lịch cho tháng, 12 cột cho năm), *Tiền đi đâu*. Chạm
  một ngày mở được sổ ngày ấy.
- A3 — Dải năm số chỉ hiện ô có nguồn; ô *Chờ*, *Sao* vào dải ở TKY-12, TKY-09.
- A4 — Mới dùng máy, kỳ chưa đủ ngày: nói *số có từ dd/mm* và *chưa có kỳ trước đủ ngày để so*. Test từng trạng thái: tải, lỗi, trống, một ngày.
- A5 — Dòng của trang ở [khung FE][khung] §1, §2 viết lại. Ax-1, Ax-3.

**Phiên.** L1 · Sonnet high, sau TKY-02. **Nhận việc.** Claude, 2026-12-26, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-26.** Khung bốn kỳ ở `_components/tong-ket.tsx`, khối ở `khoi-nhin-chung-ky.tsx`, đường đọc và cách viết số ở `du-lieu-tong-ket-dai.ts`; `KhungAnHien`, dải số và nút liền đoạn của Quản lý hôm nay nay nhận bộ khối khác để dùng chung.
- A1–A4: `fe/src/app/chu-quan/tong-ket/ky-dai.test.tsx`, mỗi nhóm test mang mã của dòng Acceptance. Test của kỳ Ngày giữ nguyên.
- A5 và Ax-3: chụp trang thật với 420 ngày số mồi ở 390 px sáng và tối, đo 320, 390, 1280 px: không cuộn ngang, nút từ 44 px, chữ chỉ 14 · 16 · 20 · 24 · 30 px. Ảnh nằm ngoài repo.
- Khác bản mẫu, chọn của Claude: *Ba điều đáng chú ý* mới có hai điều nên tiêu đề là *Đáng chú ý*, điều thứ ba tới khi các khối sau có số; bỏ câu *bán 100.000 đ thì lãi…* vì màn không được nhân tiền, thay bằng phần trăm; hôm nay còn đang bán không bị gọi là ngày bán ít nhất; *Bán qua đâu* thuộc TKY-25.

<a id="tky-04"></a>
## TKY-04 — Kỳ Ngày: lời lãi, so cùng thứ tuần trước, giờ đông, người làm, chuyện trong ngày

**Vì sao.** Sổ một ngày đang chỉ có ba khối; backend đã đọc được các số này cho ngày cũ. **Không** làm khối *Két và đối soát*: phần ấy ở `P4-11`, theo ADR-187 điểm 3, 4.

**Đọc:** bản mẫu Ngày, hàm `kBan`, `kLai`, `kNguoi`, `kChuyen` · các cửa `/sale-days/{sale_date}/profit`, `/day-rhythm`, `/weather-days/{sale_date}`, `/quick-notes`, `/table-sessions/feedback`, `/day-wages/{work_date}`.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Bốn khối theo bản mẫu, dùng lại component của Quản lý hôm nay khi cùng nghĩa. Chỗ bản mẫu ghi *Cần thêm backend* thì không bày, kê vào entry.
- A2 — Câu so *cùng thứ tuần trước* lấy từ backend; hợp đồng chưa trả thì thêm vào `summary` trong bước này và nâng mức thành L2.
- A3 — Sát mép điện thoại, tiêu đề *Món*, *Combo* không đứng trống khi chưa bán. Ax-1, Ax-3.
- A thêm 2026-12-26 (ADR-187 điểm 1) — Ngăn khoản tháng ở `fe/src/app/chu-quan/_components/loi-lai-ngay.tsx` thôi ghi cứng *Điện, nước, wifi*: tên từng loại lấy từ phản hồi, có ca test với tiền thuê nhà và công
  chủ quán.

**Phiên.** L2 (nâng từ L1 vì A2 thêm vào hợp đồng) · Opus high, sau TKY-03. **Nhận việc.** Claude, 2026-12-26, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-26.** Kỳ Ngày có bốn khối ở `fe/src/app/chu-quan/_components/so-mot-ngay.tsx`; `GET /sale-days/{sale_date}/summary` thêm `order_count` và `last_week` (hợp đồng 0.144.0).
- A1, A3 → `fe/src/app/chu-quan/tong-ket/tong-ket.test.tsx` (nhóm *TKY-04 A1*, *A3*); chụp 390 sáng tối, đo 320, 390, 1280: không cuộn ngang, điều khiển từ 44 px, chữ trong năm bậc (nút chuyển dạng dùng chung nâng 12,8 lên 14 px).
- A2 → nhóm *TKY-04 A2* cùng file, và `TestI014_` ở `be/internal/tongket/ky_dai_http_test.go`: `last_week` bằng đúng sổ của hôm ấy, hôm nghỉ thì `revenue_percent` là null.
- Ngăn khoản tháng → `fe/src/app/chu-quan/loi-lai-ngay.test.tsx`, ca *tiền thuê nhà và công chủ quán*.
- **Không bày vì chưa có nguồn:** tiền bán từng kênh của một ngày, danh sách lần huỷ và lần hoàn kèm lý do, lý do người vắng, *Két và đối soát* (`P4-11`).

<a id="tky-05"></a>
## TKY-05 — *Món khách thích*

**Đọc:** bản mẫu, hàm `kMon`, `lenXuong` · ADR-186 điểm 4, 6 · `be/internal/yeuthich/`.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Cửa đọc: suất và từng món, số bán mỗi ngày bán, đổi bao nhiêu so kỳ trước; kỳ năm so ba tháng đầu năm. Cách đếm món **bằng** `best_sellers` của cùng khoảng. Test.
- A2 — Món đổi từ 8% mới vào danh sách lên, xuống. Món mới bán hay đã ngừng thì nói vậy, không ra phần trăm vô nghĩa.
- A3 — *Dấu hiệu khách thấy ngon*: số tài khoản đang lưu món, phần trăm phiên bàn gọi lại đúng món ấy ở đơn sau. Trang nói rõ khách không chấm từng món. Ax-1…Ax-3.

**Phiên.** L2 · Opus high (BE + hợp đồng, rồi FE), sau TKY-03. **Nhận việc.** Claude, 2026-12-26, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-26.** `GET /owner-periods/dishes` (hợp đồng 0.145.0), code `be/internal/tongket/mon_ky.go`, khối `fe/src/app/chu-quan/_components/khoi-mon-ky.tsx`, vỏ chung `khoi-ky.tsx` cho các khối sau.
- A1, A2, A3 (backend) → `TestI014_MonCuaKyBangBestSellersVaDoiTheoNgayBan`; hình tham số, phiên, vai → `TestQC14_CuaTheoKyHinhTruocQuyen` (chung cho mọi cửa theo kỳ).
- A1–A3 (màn) → `fe/src/app/chu-quan/tong-ket/mon-ky.test.tsx`; chụp ba kỳ ở 390 sáng tối, đo 320, 390, 1280 đạt.
- **Chọn của Claude:** kỳ năm chỉ so khi đã hết tháng 3 và máy có số từ đầu năm. Món *mới* tính theo ngày sớm hơn giữa lúc tạo và đơn đầu tiên. Bàn *gọi lại* là phiên có đúng món ấy ở hai đơn khác nhau, kể cả phần nằm trong suất; trang nói rõ mấy trên mấy bàn.
- Khác bản mẫu: dạng *Danh sách* hiện phần trăm đổi thay cho phần trăm tiền bán, vì A1 không đòi tiền theo món.
- **Sửa 2026-12-28** (duyệt độc lập, cùng lượt TKY-11): hôm nay chưa bán xong thì khoảng so cũng bỏ ngày tương ứng. Trước đó sáng thứ Bảy đem năm ngày thường so với sáu ngày có thứ Bảy đông, nên món bán đều bị báo đang xuống. Test: `TestI014_CuoiTuanDongKhongLamMonThanhXuong`.

<a id="tky-06"></a>
## TKY-06 — *Thời tiết, thứ và giờ*

**Đọc:** bản mẫu, hàm `theoTroi`, `thuGio`, `kTroi` · `be/internal/nhipngay/` · ADR-186 điểm 6.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Mỗi loại thời tiết: số ngày, tiền mỗi ngày, lệch so với ngày **cùng thứ**, lệch của đơn giao. Dưới 3 ngày thì `null`. Test một ca mưa toàn rơi vào thứ Hai: lệch phải là 0.
- A2 — Trung bình theo thứ và lưới thứ × nửa giờ 06:00–11:00. Kỳ tuần lấy 28 ngày, trang ghi rõ. Số ngày chưa ghi thời tiết hiện ra.
- A3 — Lưới là bảng có tiêu đề hàng, cột; đọc được khi không thấy màu. Ax-1…Ax-3.

**Phiên.** L2 · Opus high (BE + hợp đồng, rồi FE), sau TKY-05. **Nhận việc.** Claude, 2026-12-26, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-26.** `GET /owner-periods/rhythm` (hợp đồng 0.146.0), code `be/internal/tongket/nhip_ky.go`, khối `fe/src/app/chu-quan/_components/khoi-nhip-ky.tsx`.
- A1 → `TestI014_ThoiTietSoNgayCungThu` (mưa toàn thứ Hai lệch 0, hai ngày rét `null`). A2 → `TestI014_ThuVaGioDong`, `TestI014_KhoangNhip`, `TestI014_NhipKyDocDungSo`. A3 và phần màn → `fe/src/app/chu-quan/tong-ket/nhip-ky.test.tsx`; chụp 390 sáng tối, đo 320, 390, 1280 đạt. Kỳ năm đọc 55 ms trên hai năm số.
- **Chọn của Claude:** lệch là tổng thật của các ngày ấy so với tổng nếu ngày nào cũng bán bằng trung bình thứ của nó, nên thứ đông nặng hơn thứ vắng; bản mẫu lấy trung bình các phần trăm. Hôm nay chưa tới 11:00 thì đứng ngoài, vì nửa buổi kéo thứ ấy xuống. Lúc đông, lúc vắng dùng đúng luật ADR-165 của nhịp trong ngày, thay cho mốc 07:00 và 09:00 viết sẵn ở bản mẫu.

<a id="tky-07"></a>
## TKY-07 — *Nguyên liệu* của kỳ

**Đọc:** bản mẫu, hàm `kNL`, `giaDoi` · `be/internal/tongket/nguyen_lieu.go`, `loi_lai.go` (`tienMotThu`) · ADR-149 điểm 6, 8 · I-025.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Từng thứ: lượng dùng, tiền dùng, lượng mua. Tổng tiền dùng **bằng** khoản nguyên liệu của TKY-02. Test.
- A2 — Giá mua cuối kỳ so cuối kỳ trước, tiền tốn thêm vì lên giá. Chưa có giá thì nói chưa có, không coi là 0.
- A3 — *Mua so với dùng* nói phần dư *còn trong kho hoặc đã hỏng*, không gọi là hao hụt. Ax-1…Ax-3.

**Phiên.** L2 · Opus high (tiền; BE + hợp đồng, rồi FE), sau TKY-06. **Nhận việc.** Claude, 2026-12-26, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-26.** `GET /owner-periods/supplies` (hợp đồng 0.147.0), code `be/internal/tongket/nguyen_lieu_ky.go`, khối `fe/src/app/chu-quan/_components/khoi-nguyen-lieu-dung.tsx`.
- A1, A2 → `TestI025_NguyenLieuKyBangKhoanCuaLai` (từng thứ cộng lại bằng dòng nguyên liệu của lời lãi từng ngày; giá, tiền tốn thêm, thứ chưa có giá), `TestI025_GiaDoiXepLenTruocDoiNhieuTruoc`. A3 và phần màn → `fe/src/app/chu-quan/tong-ket/nguyen-lieu-dung.test.tsx`; chụp 390 sáng tối, đo 320, 390, 1280 đạt. Kỳ năm đọc 0,8 giây trên hai năm số.
- **Chọn của Claude:** giá cũ là giá dùng tới hết hôm trước kỳ này; quán mở máy giữa kỳ thì lấy ngày đầu tiên có số. Tốn thêm là tiền đã dùng trừ tiền của đúng lượng ấy theo giá cũ, nên chỉ tính những ngày thật sự dùng giá mới; bản mẫu nhân cả kỳ. Giá đổi chưa tới nửa phần trăm thì coi là giữ giá.
- Tiền mua chưa ghi là thứ nào không nằm trong danh sách; trang nói rõ số tiền ấy.

**Duyệt 2026-12-26 (TKY-02 bản sửa, TKY-04 tới TKY-07).** Agent `duyet` (Opus), phiên lạnh, commit `ac3a8841..41e0ef44`: tiền và quyền đúng; năm chỗ trang kết luận khi chưa đủ số, sửa cùng ngày, mỗi chỗ một test:
- TKY-05: hôm nay đang bán dở làm gần như món nào cũng *đang xuống*. Nay số mỗi ngày và lên xuống chỉ tính ngày đã bán xong (`pace`); trang nói tính tới ngày nào. Tóm tắt không còn lấy suất bán 0.
- TKY-06: kỳ tuần nói rõ từ ngày nào tới ngày nào, và vẫn bày khi tuần chưa có hoá đơn.
- TKY-07: chưa thứ nào tính được tiền thì `used_vnd` là null, không phải 0. Thứ có mua mà thiếu tiền hay thiếu lượng nay nằm ở *chưa có giá mua*; `price_compared_items` cho biết có thứ nào so được không.
- Thêm test cho ba chỗ cài lỗi mà không đỏ: khoản chi đã xoá, đúng mốc 8%, đơn huỷ của bàn có hoá đơn.
- **Không sửa:** `/sale-days/0001-01-01…07/summary` trả 500 vì lùi tuần ra trước năm 1; không màn nào gọi tới ngày ấy.

<a id="tky-08"></a>
## TKY-08 — Cửa đọc *Khách và nhu cầu*

**Vì sao.** Phần này đụng số điện thoại khách, nên tách riêng để duyệt kỹ.

**Đọc:** ADR-186 điểm 8 · [shop-facts][sf] §8.6 điểm 25 · I-035 · bản mẫu, hàm `nhomKhach`, `kKhach` · `be/internal/nhanxet/`.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Sáu nhóm theo thứ, giờ, số suất, kênh; mỗi đơn vào **đúng một** nhóm, tổng đơn và tiền bằng tổng kỳ. Test.
- A2 — Khách quay lại: gộp số đã chuẩn hoá với tài khoản mang cùng số thành một người. Trả số người, đơn mỗi người, phần đơn của khách cũ, khách mới. Test: phản hồi và log không có số máy, tên, mã
  khách; tài khoản đã xoá không đếm lại được thành người.
- A3 — Nhu cầu: phần trăm chọn từng loại nhân, nhiều nhân, mức rau; số đơn giao đặt 07:00–09:00; phân bố sao, sao của bàn đợi quá 10 phút và bàn khác (mỗi bên từ 3 bàn mới trả).
- A4 — Chỉ chủ quán đọc được. Ax-1, Ax-2.

**Phiên.** L2 · Opus high (dữ liệu khách), sau TKY-07; duyệt độc lập trước khi nhập. **Nhận việc.** Claude, 2026-12-26, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-26.** `GET /owner-periods/customers` (hợp đồng 0.148.0), code `be/internal/tongket/khach_ky.go`.
- A1 → `TestI014_MoiHoaDonVaoDungMotNhomKhach`, `TestI035_KhachKyBangSoCaKyVaKhongLoKhach` (đơn, tiền sáu nhóm bằng số cả kỳ, kể cả khoản hoàn của hoá đơn kỳ trước). A2 → `TestI035_GopKhachTheoSoVaTaiKhoan` và test vừa nêu (tìm số máy, tên, mã trong phản hồi và nhật ký). A3 → test vừa nêu, `TestI014_SaoBanPhaiDoi`, `TestI014_SaoDocDungBanVaVetDemRa`. A4 → `TestQC14_CuaTheoKyHinhTruocQuyen`. Kỳ năm đọc 75 ms trên hai năm số.
- **Luật chia nhóm (Claude đặt, theo bản mẫu):** đơn là hoá đơn. Bàn thứ Hai tới thứ Sáu gọi 06:30–08:00, nhiều nhất 2 suất là *ăn nhanh ngày thường*; bàn thứ Bảy, Chủ nhật từ 3 suất là *bàn đông cuối tuần*; bàn còn lại là
  *khách ngồi bàn khác*. Gọi điện từ 3 suất là *đặt trước nhiều suất*, ít hơn thì vào nhóm giao hay nhóm ghé lấy theo cách nhận. Suất là suất trong menu; bàn chỉ gọi món lẻ thì tính 0 suất.
- **Khách quay lại (Claude đặt):** khách cũ là người có đơn trước ngày đầu kỳ. Đơn gắn tài khoản là của chủ tài khoản, dù số người nhận khác. Tài khoản chỉ có Gmail là một người riêng. Đơn của tài khoản đã xoá vào
  *không nhận ra*, dù trên đơn còn số máy. Kỳ đầu tiên dùng máy thì không nói ai cũ, ai mới.
- **Bàn đợi:** mốc 10 phút là `ChoMonToiThieu` của luật N7, đợi tính từ lúc gọi tới lần đem ra cuối của đơn ấy.
- **Duyệt độc lập 2026-12-28** (subagent `duyet`, Opus, tới `828cf7f3`): nhập được sau khi sửa. Bàn có món không bao giờ ra không còn vào nhóm phục vụ nhanh của phần sao; thêm test cho sao đã ẩn và đơn huỷ (chi tiết ở TKY-11).

<a id="tky-09"></a>
## TKY-09 — Khối *Khách và nhu cầu*

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Năm phần theo bản mẫu; nhóm khách có ba dạng. *Điều máy chưa biết* có ba câu hỏi và nút đưa vào Ghi nhanh, bấm hai lần không ra hai ghi chú. Test.
- A2 — Câu *máy chia nhóm theo giờ đến, số suất và cách đặt* và câu *khách ngồi bàn không đếm được* luôn hiện. Ô *Sao* vào dải. Ax-1, Ax-3.

**Phiên.** L1 · Sonnet high, sau TKY-08. **Nhận việc.** Claude, 2026-12-26, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-26.** Khối `fe/src/app/chu-quan/_components/khoi-khach-ky.tsx`, đọc cửa của TKY-08.
- A1, A2 → `fe/src/app/chu-quan/tong-ket/khach-ky.test.tsx`: ba dạng cùng nhóm, hai câu luôn hiện, bấm liền hai lần chỉ một ghi chú, đọc lại thấy có thì nút nhường chỗ cho câu *đã có*. Chụp 390 sáng tối, đo 320, 390, 1280 đạt.
- **Chọn của Claude:** ba câu hỏi vào **một** ghi chú của hôm nay. Chưa đọc được Ghi nhanh thì nút khoá, vì không biết đã có chưa. Số bàn đợi ở *Khách cần gì* chỉ đếm bàn có chấm sao; đếm mọi bàn là việc của TKY-11.
- Thứ tự khối theo bản mẫu: Nhìn chung, Món, Khách bên trái; Thời tiết, Nguyên liệu bên phải; màn hẹp đọc đúng thứ tự ấy.

<a id="tky-10"></a>
## TKY-10 — Màn quầy có chỗ khai số người đang làm

**Vì sao.** Cửa `/workers-present-declarations` có từ T-199 nhưng chưa màn nào gọi, nên Quản lý hôm nay luôn báo *POS chưa khai số người* và cờ thiếu người không bật được.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Người đang đứng quầy khai số người, thấy số vừa khai và lúc khai, khai lại được trong ngày. Một chạm mở, hai chạm xong. Ngoài quầy thì nói lời từ chối theo mã. Test gửi trùng, mất phản hồi.
- A2 — Quản lý hôm nay đọc được số mới và cờ thiếu người bật đúng. Ax-1, Ax-3.

**Phiên.** L1 · Sonnet high, làm được ngay, không chờ bước nào. **Nhận việc.** Claude, 2026-12-26, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-26.** Thẻ *Người đang làm* ở đầu `/quay`: `fe/src/app/quay/_components/so-nguoi-dang-lam.tsx`.
- A1 → `fe/src/app/quay/so-nguoi-dang-lam.test.tsx` (7 ca). A2 → chạy thật bằng tài khoản quầy thử, quán cần 4 người: khai 2 thì Quản lý hôm nay hiện *Thiếu 2 người*, khai 4 thì `short: false`.
- **Chưa phủ:** chủ quán đứng quầy vẫn bị khung đưa về `/chu-quan` nên không mở được `/quay`; cửa thì nhận. Muốn chủ quán khai được thì cần một chỗ ở trang của họ, chủ repo chọn.

<a id="tky-11"></a>
## TKY-11 — Cửa đọc *Quán chạy có trơn tru không*

**Đọc:** ADR-186 điểm 5, 7 · [shop-facts][sf] §8.6 điểm 23 · `be/internal/tongquan/sql/bang_van_hanh.sql` (vết `made` → `served`) · luật N7 ở `be/internal/tongquan/de_xuat_ngay.go` (`choMonToiThieu`) · bản mẫu, hàm `vuongCua`, `kVanHanh`.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Mỗi ngày bán, bảy điều kiện, mỗi điều kiện *đạt*, *vướng* hay *chưa ghi*. Ngày trơn tru là đủ bảy điều *đạt*. Trả ba số: trơn tru, vướng, chưa đủ số; hôm nay không tính. Test từng điều kiện ở
  cả ba giá trị.
- A2 — Phút chờ: từ lúc đơn tại bàn được duyệt tới lần đem ra cuối; giờ đông là 07:00–09:00. Bàn đợi quá 10 phút dùng cùng mốc với N7. Đơn huỷ, bàn chưa ra món không làm lệch trung bình. Test.
- A3 — *Chưa ghi* quyết thế nào cho từng điều kiện thì viết thành bảng trong entry này trước khi code: ví dụ không dòng nào trong `order_intake_pause` nghĩa là không dừng, hay chưa ai bấm. Điều nào không
  phân biệt được từ dữ liệu thì nói rõ ở trang.
- A4 — Kỳ trước, sáu nếp (n trên N ngày), danh sách ngày vướng gần nhất. Không tên người. Ax-1, Ax-2.

**Phiên.** L2 · Opus high, sau TKY-09, TKY-10. **Nhận việc.** Claude, 2026-12-26, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-26.** `GET /owner-periods/operations` (hợp đồng 0.150.0), code `be/internal/tongket/van_hanh_ky.go`, sql `van_hanh_ngay.sql`, `doi_ky.sql`.

Bảng quyết từng điều kiện (A3):

| Điều kiện | Đạt | Vướng | Chưa ghi |
|---|---|---|---|
| Đủ người | số quầy khai lần cuối ≥ số tối thiểu | khai ít hơn | thiếu một trong hai số |
| Bàn đợi lâu (từ 10 phút) | nhiều nhất 3 bàn, kể cả khi mọi bàn thiếu vết đều đợi lâu | quá 3 bàn | số bàn thiếu vết đủ làm đổi kết luận |
| Không huỷ (đơn đã duyệt) · không hoàn · không dừng nhận đơn trong giờ bán | có màn để ghi mà sổ trống | có một lần | sổ trống mà **chưa màn nào ghi được** |
| Không làm sai món | sổ trống; quầy ghi được ở trang Sản xuất | có một lần | như dòng trên, hiện không xảy ra |
| Két đã đối soát | có đối soát còn hiệu lực | đã đếm mà chưa đối soát, hay đang mở lại | chưa đếm (chưa có màn đếm) |

- Máy không phân biệt được *không ai làm sai* với *không ai ghi*: dòng làm sai món phải nói rõ ở trang (TKY-12).
- **Hiện nay không ngày nào trơn tru được**, vì ba việc huỷ, hoàn, dừng chưa có màn. Đúng ý ADR-186 điểm 5. Màn nào dựng xong (`P4-08`, `P4-11`) thì gỡ mã khỏi `chuaCoManGhi` trong cùng task; đã ghi ở hai mục ấy.
- A1, A4 → `TestI021_BayDieuKienBaGiaTri`, `TestI021_NgayTronTruVuongHayChuaDuSo`. A2 → `TestI021_PhutChoGioDong`, `TestI021_VanHanhKyDocDungSo`. Quyền và hình tham số → `ky_dai_http_test.go`. Kỳ năm đọc 0,3 giây trên hai năm số.
- **Chọn của Claude:** ngày còn điều chưa ghi vẫn đếm vào *vướng* của riêng điều đã vướng, nên trang nêu được chỗ vướng dù cả ngày là *chưa đủ số*. Giờ duyệt là giờ việc của trạm sinh ra. Từ chối đơn chưa nhận không phải huỷ. Nếp *đặt số tối thiểu* đòi đặt trước ngày bán; *ghi nguyên liệu* là có ít nhất một thứ; *tiền công* là mọi người đi làm đều có dòng.
- Đổi kèm: lần đợi của phần chấm sao (TKY-08) tính từ lúc duyệt, cùng phép với cửa này, có test so hai phép.
- **Duyệt độc lập 2026-12-28** (subagent `duyet`, Opus, `41e0ef44..828cf7f3`, gồm TKY-08 và bản sửa TKY-07): nhập được sau khi sửa hai lỗi. Đã sửa cùng ngày:
  1. Đóng bàn biến việc chưa ra thành `cancelled` hay `discarded`, mà `doi_ky.sql` chỉ nhìn `pending`, `made`, nên bàn có món không ra trông như đợi ngắn. Nay mọi việc của đơn không huỷ đều được nhìn, món không ra là *không biết đợi bao lâu*; `khach_sao.sql` theo cùng phép. Dữ liệu mẫu của test đi qua đúng trạng thái sau khi đóng bàn.
  2. Khoảng so của món vào sáng cuối tuần (ghi ở TKY-05).
  - Thêm test cho phần đọc sổ của `van_hanh_ngay.sql`, `khach_sao.sql`, `khach_nhom.sql`, `khach_lua_chon.sql`; cài lại 11 lỗi mà lượt duyệt nêu thì test bắt cả 11.

<a id="tky-12"></a>
## TKY-12 — Khối *Quán chạy có trơn tru không*

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Ba phần theo bản mẫu, thêm dòng *N ngày chưa đủ số* kèm thứ còn thiếu và lối tới chỗ nhập. Nhãn khối không xanh khi còn ngày chưa đủ số. Test.
- A2 — Ô *Chờ* vào dải; *Ba điều đáng chú ý* có điều về vận hành. Ax-1, Ax-3.

**Phiên.** L1 · Sonnet high, sau TKY-11. **Nhận việc.** Claude, 2026-12-26, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-26.** `KhoiVanHanhKy` (`fe/src/app/chu-quan/_components/khoi-van-hanh-ky.tsx`), ba phần *Vướng ở đâu*, *So với kỳ trước*, *Sáu nếp*. A1, A2 → `fe/src/app/chu-quan/tong-ket/van-hanh-ky.test.tsx` (sáu ca). Đo thật ở 320, 390 sáng và tối, 1280 px: không tràn ngang, nút từ 44 px, năm bậc chữ.
- Hai kỳ khác số ngày thì không nói hơn kém về số lần; phút chờ là trung bình nên vẫn so. Đơn huỷ và lần hoàn để hai dòng vì trang không cộng số.
- Bỏ dòng *đi muộn* của bản mẫu: cửa này chưa trả số ấy, thuộc TKY-22.
- **Duyệt 2026-12-28** (phiên riêng `duyet`, Opus, chưa viết dòng nào; `828cf7f3..2b9e458d`): không thấy lỗi ở khối này.

<a id="tky-13"></a>
## TKY-13 — Sổ bài học: bảng, cửa ghi và kết quả trước, sau

**Đọc:** ADR-186 điểm 9 · `docs/product/2-db/01-quy-uoc-du-lieu.md`, `07-thu-tu-migration.md`, `10-quy-uoc-code.md` · bảng `quick_note` làm khuôn (ADR-164) · bản mẫu, hàm `xetBai`, `DO`, `canSua`.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Một bảng: việc thử, ngày bắt đầu, mã số đo, người ghi, ẩn có vết. Migration lên, xuống, dựng lại từ đầu đều chạy. File `luoc-do` mới và dòng của nó ở `docs/product/00-index.md`.
- A2 — Ghi, đọc, ẩn; chỉ chủ quán; ghi có dấu lần gửi nên gửi lại không ra hai dòng. Test.
- A3 — Kết quả tính lúc đọc theo ADR-186 điểm 9, từng số đo có hướng tốt riêng. Chưa đủ ngày trước hoặc sau thì *đang thử*, không phần trăm. Test bốn kết quả.
- A4 — *Nên sửa gì trước*: tối đa bốn việc, theo luật cố định trả mã kèm số làm chứng. Ax-1, Ax-2.

**Phiên.** L2 · Opus high (DB + BE + hợp đồng), sau TKY-12; duyệt độc lập trước khi nhập. **Nhận việc.** Claude, 2026-12-26, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-26.** Bảng `improvement_trial` (migration 77, `docs/product/2-db/50-luoc-do-so-bai-hoc.md`); gói `be/internal/baihoc`; phép đo `be/internal/tongket/so_do.go`, luật chọn việc `nen_sua.go`; hợp đồng 0.151.0: `GET` · `POST /improvement-trials`, `POST /improvement-trials/{id}/hiding`, `GET /owner-periods/fixes`.
- A1 → `db/tests/tky13_improvement_trial.sql` và `db-check` (lên, xuống, dựng lại). A2 → `TestI024_SoBaiHocGhiGuiLaiKhongRaHaiDong` (kể cả tám lần gửi cùng lúc), `TestI018_SoBaiHocAnCoVetKhongXoa`, `TestQC14_SoBaiHocHinhTruocQuyen`. A3 → `TestI021_KetQuaTruocSauTheoHuongTot`, `TestI014_SoDoBangSoCuaKhoiVaDoiKetQuaKhiDuNgay`. A4 → `TestI021_ChonViecNenSua`.
- **Chọn của Claude, 2026-12-26:** *14 ngày* của ADR-186 điểm 9 đếm ngày bán **đo được** và áp cho cả hai bên, nên ngày nghỉ hay ngày thiếu số không đẩy ra kết luận sớm. Ngày bắt đầu luôn là hôm nay, không cho chọn lùi. Hôm nay chưa xong nên không vào số đo.
- **Khác bản mẫu:** chờ món chỉ thành việc cần sửa khi có ngày quá 3 bàn đợi lâu; món xuống chọn theo số suất mất mỗi ngày, không theo phần trăm, nên món bán lác đác không chiếm chỗ; món xuống được đo bằng chính món ấy. Ngày chưa đếm két chỉ thành việc cần sửa khi đã có màn đếm (`P4-11`).
- `improvement_trial` trỏ tới combo nên được khai vào danh sách bảng được phép của `db/tests/i032_category_and_combo_own_price.sql`, như `customer_favourite_line`; nó chỉ đọc lại, không chặn món nào (2026-12-28).
- **Duyệt 2026-12-28** (phiên riêng `duyet`, Opus, chưa viết dòng nào; `828cf7f3..2b9e458d`): nhập được sau khi sửa. Đã sửa: món thêm hay ngừng giữa khoảng đo không còn chia cho ngày chưa có món (`TestI014_SoDoMonChiTinhNgayMonConTrongMenu`); ngày ghi đứng ngoài cả hai bên, khớp câu *từ ngày mai máy bắt đầu đo*; thêm ca đi qua sổ thật cho *Nên sửa*, đơn giao, nguyên liệu (`TestI014_NenSuaVaHaiSoDoDocDungSo`). Còn lại: ký tự NUL trong chữ gửi lên trả 500, có lẽ chung cả repo, ngoài lane này.

<a id="tky-14"></a>
## TKY-14 — Khối *Bài học và việc cần sửa*

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Ba phần theo bản mẫu. *Thử việc này* ghi vào sổ rồi nút thành *Đang thử*, còn nguyên sau khi tải lại trang. Form bắt buộc có việc; mất phản hồi thì nói chưa rõ kết quả. Test.
- A2 — Câu *hai thứ đổi cùng lúc thì không biết nhờ việc nào* luôn hiện. Ẩn một bài có hỏi lại. Ax-1, Ax-3.

**Phiên.** L1 · Sonnet high, sau TKY-13. **Nhận việc.** Claude, 2026-12-26, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-28.** Khối `bh` ở `fe/src/app/chu-quan/_components/khoi-bai-hoc.tsx`, đường gọi ở `du-lieu-bai-hoc.ts`; dòng `/chu-quan/tong-ket` của `docs/product/4-fe/01-khung-fe.md`.
- A1 và A2 → sáu ca của `fe/src/app/chu-quan/tong-ket/bai-hoc.test.tsx` (thử rồi tải lại vẫn *Đang thử*; form trống bị chặn; mất phản hồi thì bấm lại gửi đúng dấu cũ; *Giữ lại* không gửi gì).
- Bấm thật trên backend thử: *Thử việc này*, tải lại, ghi form, ẩn một việc. Ax-3: 320, 390 sáng và tối, 1280 không cuộn ngang, nút từ 44 px, năm cỡ chữ; ảnh đã xem.
- Nút *Đang thử* mở lại khi hết 28 ngày đo, để gợi ý còn đúng thì thử được lần nữa (Claude chọn, 2026-12-28).
- **Duyệt 2026-12-28** (phiên riêng `duyet`, Opus, chưa viết dòng nào; `828cf7f3..2b9e458d`): nhập được sau khi sửa. Đã sửa: đang thử hỏi giá một nguyên liệu không còn khoá gợi ý của nguyên liệu khác; có ca riêng. Người duyệt không mở trang thật.

<a id="tky-15"></a>
## TKY-15 — *Có nên mở rộng chưa*

**Đọc:** [shop-facts][sf] §8.6 điểm 24 · ADR-186 điểm 6, 7 · bản mẫu, hàm `dieuKien`, `kMoRong`.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Năm điều kiện, mỗi điều *đạt*, *chưa* hay *chưa đủ số*, kèm số. Kín bàn: lúc đông nhất cả 15 bàn cùng có phiên mở; số bàn đọc từ `dining_table`, không viết cứng. Mốc lãi **20%** (§8.6 điểm 32), kèm câu nói lãi đã trừ những khoản tháng
  nào; tháng có khoản trả theo tháng còn thiếu số thì *chưa đủ số*. Test từng điều.
- A2 — Kỳ tuần chỉ có lối sang tháng, năm. Chưa đủ ba tháng số thì nói vậy, không đưa bốn hướng.
- A3 — Bốn hướng theo bản mẫu. Hướng giao 07:00–09:00: chi phí một người lấy từ mức mỗi giờ đang có; chưa có thì để trống ô ấy, không đặt số. Trang nói rõ giờ nhận giao hiện nay là luật chủ quán đã
  chốt (§1), đổi thì chủ quán đổi. Hướng quán thứ hai nêu thứ máy không biết. Ax-1…Ax-3.

**Phiên.** L2 · Opus high (BE + hợp đồng, rồi FE), sau TKY-14. **Nhận việc.** Claude, 2026-12-26, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-28.** Cửa `GET /owner-periods/expansion` (hợp đồng 0.152.0) và khối `khoi-mo-rong.tsx`.
Phần Claude tự chọn, chưa hỏi chủ quán: *ba tháng liền* là ba tháng dương lịch trọn gần nhất, không tính tháng đang chạy; ngày đang bán không vào điều kiện nào; mức giờ của người giao thêm là mức cao nhất đang trả, không nêu tên ai;
tiền xăng không có nguồn từng chuyến nên câu nói rõ chưa gồm; tháng có tiền nguyên liệu hay tiền công bằng 0 là *chưa ghi*, không phải không tốn; bàn tính là có khách từ lúc khách vào phiên tới lúc ra hoá đơn, bàn nhập từ sổ giấy thì không rõ giờ;
bán thêm món không nói lãi, vì máy chưa có giá vốn từng món.
**Lỗi chạm phải và sửa ở đây:** từ lần gọi thứ sáu trên một kết nối, Postgres dùng kế hoạch chung không biết khoảng ngày; `DocDoiKy` của kỳ năm từ 0,5 giây thành hơn hai phút, nên khối vận hành, việc nên sửa và mở rộng trả 500. Mọi giao dịch đọc của gói nay lập kế hoạch riêng (`doc_theo_ky.go`), có test đếm số kế hoạch chung.
Đo trên sổ thử 360 ngày bán, tám cửa của kỳ năm cùng lúc: 2,1–2,6 giây.
A1, A2, A3 → `mo-rong.test.tsx` (6 test), `mo_rong_test.go`, `ky_dai_http_test.go`; ảnh thật 390 sáng, tối, 320, 1280 không tràn, điều khiển đủ 44 px.
**Duyệt độc lập 2026-12-28** (subagent `duyet`, Opus, `2b9e458d..75165a20`, cùng TKY-18): nhập được sau khi sửa hai lỗi, đã sửa cùng ngày. Điều kiện lãi báo *Đạt* khi không tháng nào có khoản trả theo tháng, hay có khoản mà hụt tháng: nay là *chưa đủ số*, vì mốc 20% đặt cho số đã trừ tiền nhà và công chủ quán.
Câu *chưa trừ khoản tháng nào* sai khi có khoản mà hụt tháng, và khi đem ba tháng trọn nói cho kỳ đang xem: nay tách hai câu, hướng quán thứ hai chỉ sang khối Nhìn chung. Test: `TestI021_LaiBaThangLien`, `mo-rong.test.tsx`.
- **Duyệt bản sửa 2026-12-28** (phiên riêng `duyet`, Opus, chưa viết dòng nào; đọc đúng nội dung các commit TKY-19, TKY-15, TKY-18, TKY-22, T-580): không lỗi. Còn một giới hạn: quán chỉ ghi một loại trả theo tháng (ví dụ tiền điện) đủ ba tháng thì điều kiện lãi vẫn có thể *Đạt* dù chưa ghi tiền nhà hay công chủ quán, vì máy không biết loại chi nào là tiền nhà. Trang chỉ nêu tên các khoản đã trừ để chủ quán tự thấy.

<a id="tky-16"></a>
## TKY-16 — Quản lý hôm nay chỉ còn một dòng về tuần, tháng

**Vì sao.** [shop-facts][sf] §8.6 điểm 22. Làm sau cùng để lúc nào chủ quán cũng còn một chỗ xem tuần, tháng.

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Khối *Tuần này, tháng này* còn một dòng: tiền tuần này, đổi bao nhiêu, số đề xuất, nút mở Tổng kết đúng kỳ. Mọi thứ đang có trong khối có chỗ ở Tổng kết hoặc ở khối khác; kê từng dòng vào entry,
  gồm R1–R6, *Số người từng ngày*, *Đã nhập, đã dùng*, ngày chưa đối soát.
- A2 — `?ky=tuan|thang` cũ và mọi liên kết trong app dẫn tới đúng chỗ mới. `canh-bao.test.tsx` xanh, không cờ nào mất.
- A3 — Component chết được gỡ; `/owner-period-summary` còn ai gọi thì ghi rõ. ADR-184 điểm 1, 6 và ADR-149 điểm 1 thêm dòng *Sửa đổi*. Ax-1, Ax-3.

**Phiên.** L1 · Sonnet high, sau `HNG-10`, TKY-15. **Nhận việc.** Claude (Opus 5.6), 2026-12-29, worktree `../lean_wt/TKY`, gốc `3ec48b64`.

**Đã làm 2026-12-29.** Khối thứ sáu của Quản lý hôm nay thành một thẻ không gập (`tong-ket-ky.tsx`). Ba thứ trang Tổng kết chưa có thì thêm trước khi gỡ. Chỗ mới của từng thứ trong khối cũ:

| Thứ ở khối cũ | Chỗ mới |
|---|---|
| Hai nút kỳ, khoảng ngày | Thanh chọn kỳ và đầu trang Tổng kết |
| Tổng tiền, so kỳ trước | Thẻ một dòng (tuần); khối *Nhìn chung* |
| Số đơn; đơn và tiền của kỳ trước | *Nhìn chung*; câu *Kỳ trước bán …* ở cuối *Bán qua đâu*, **thêm mới** |
| Người, ngày công, tiền mỗi công, đơn mỗi người | Cuối phần *Số người từng ngày* của khối *Con người*, **thêm mới** |
| Tiền theo kênh | *Bán qua đâu* (`#nhin-kenh`) |
| Món bán chạy | Khối *Món khách thích* |
| *Số người từng ngày* (số tối thiểu, số POS khai, dấu R4, R5) | `#nk-ngay`, khối *Con người*, **thêm mới** |
| Số máy đếm của từng người trong kỳ | Hồ sơ ở trang Nhân viên, *Số máy đếm*, thêm nút Tuần này, Tháng này. Không để ở *Con người* vì ADR-187 điểm 8 |
| *Đã nhập, đã dùng* | *Mua so với dùng* (`#nl-mua`) của Tổng kết |
| Số còn, dùng được mấy ngày, nhắc kiểm tra | Khối *Nguyên liệu* của Quản lý hôm nay, vì là số của lúc này |
| Ngày chưa đối soát | Số ngày ở thẻ một dòng; *Két khớp hay lệch* (`#kt-ket`); đủ từng ngày trước hôm nay ở câu R6 |
| R1 tiền giảm | `#nhin-dx`, dẫn tới *Từng ngày* |
| R2 kênh giảm | `#nhin-dx`, dẫn tới *Bán qua đâu* |
| R3 nguyên liệu sắp thiếu | `#nhin-dx`, dẫn tới *Nguyên liệu* của Quản lý hôm nay |
| R4 thiếu người, R5 chưa đặt số tối thiểu | `#nhin-dx`, dẫn tới *Số người từng ngày*; mỗi ngày tới sổ của nó |
| R6 ngày trước chưa đối soát | `#nhin-dx`, dẫn tới *Két khớp hay lệch*; mỗi ngày tới sổ của nó |

**Chọn của Claude:** đề xuất và số người từng ngày chỉ có ở tuần, tháng đang chạy, vì `/owner-period-summary` không nhận ngày cũ; câu R1 ghi *Cộng cả kỳ*, vì *Nhìn chung* có lúc so tiền mỗi ngày bán.

- A1 → `tong-ket-ky.test.tsx`, `tong-ket-ky-de-xuat.test.tsx`, `tong-ket-ky-doanh-thu.test.tsx`, `tong-ket-ky-nguyen-lieu.test.tsx`, `nhan-vien-so-dem.test.tsx`. Trang thật: tuần 1.444.000 đ bằng API và bằng 704.000 + 740.000 của hai ngày.
- A2 → `chuyen-huong.test.tsx`; trang thật cả bốn đường chuyển đúng. `canh-bao.test.tsx` xanh, cờ của tuần thành liên kết trên thẻ.
- A3 → Đã gỡ `KhoiDoanhThuKy`, `KhoiKenhKy`, `KhoiMonKy`, `KhoiDoiSoatKy`, `PhanKy`, `KhoiNguoiLamKy`, `NganSoNguoiKy`, `KhoiNguyenLieuKy`, `NganNguyenLieuKy`, `KhoiDeXuatKy`, `BoChonKy`; không file nào rỗng.
  `/owner-period-summary` còn được gọi: `day` ở dải số, *Nguyên liệu*, *Bán hàng*, *Người và việc*, *Cuối buổi* và hồ sơ nhân viên; `week` ở thẻ một dòng; `week`, `month` ở `#nhin-dx`, `#nk-ngay` và hồ sơ nhân viên.
- Ax-3 → Backend thật, dữ liệu bán thử, 320 · 390 · 1280 px (390 và 1280 cả sáng, tối): không cuộn ngang, nút mới từ 44 px, chữ 14 · 16 · 20 · 24 · 30 px, không lỗi JavaScript. Ảnh ở `../lean_wt/_claude_logs/TKY16/anh/`. Bản mẫu không vẽ thẻ này nên không có gì để so cạnh.
  Còn dưới 44 px bề ngang ở 320 px: cột của biểu đồ *Từng ngày* (39–42 px, cao từ 56 px), có từ trước; `TKY-17` xét.
- Ax-1 → `./scripts/gate.sh --full` xanh sau khi rebase. Chưa có người khác duyệt diff (L1, không bắt buộc); `TKY-17` là phiên khác đọc lại.
- **Lỗi chạm phải và sửa ở đây:** dải số của Tổng kết tràn ngang 2–17 px ở 320 px khi có ô *Sao*; nay câu dưới số xuống dòng. Đo lại bốn kỳ đều đúng 320 px.

<a id="tky-17"></a>
## TKY-17 — Nghiệm thu so với bản mẫu, đóng lane

**Acceptance** (viết 2026-12-25, trước khi sửa):
- A1 — Trang thật, backend thật, dữ liệu bán thử, 320 · 390 · 1280 px, sáng và tối, bốn kỳ, gồm kỳ cũ và lúc mới dùng máy. Đi hết bản mẫu, mỗi phần *khớp* hoặc *khác, vì sao*.
- A2 — Từng cửa đọc lần lượt trả 500: chỉ khối ấy báo. Đối chiếu hai mươi con số với phản hồi API; tiền tháng so với cộng tay từng ngày.
- A3 — Dòng §1, §2, §4 của [khung FE][khung] thành một mô tả. Sổ này sang `work/backlog_done/`, đổi dòng ở `work/backlog_index.md`. `./scripts/gate.sh --full` xanh.
- A4 — Chủ repo mở trang trên điện thoại và nói được hay chưa; lời ghi vào đây.

**Phiên.** L1 · Opus high, người không viết các bước trên, sau TKY-16, TKY-25. **Nhận việc.** Claude, 2026-12-29, worktree `../lean_wt/TKY-17`. Phiên này đã viết nhiều bước của lane, nên việc
đo và so do một người duyệt độc lập làm (subagent `duyet`); phiên này chỉ sửa điều người ấy tìm ra. Có đổi hợp đồng và luật tính nên phần sửa duyệt như L2.

**Nghiệm thu lượt một, 2026-12-29: chưa đạt**, mười một lỗi, tám chỗ chữ dễ hiểu nhầm. Đã sửa cùng ngày, có test:
cửa tổng kết ngày lỗi thì mất cả bốn khối; kỳ Năm ghi *Tháng NaN*; Tài chính kết luận hoà vốn 0 đ khi gần như chưa ghi chi phí (`break_even_status`, hợp đồng 0.167.0, ADR-187 điểm 2); *Lãi cao nhất* của kỳ toàn lỗ;
hai số khác nhau cùng tên *Tiền bán*; không ai được tick công thành 0 đồng (sửa ở backend cho cả bốn kỳ, ADR-182 điểm 9); lãi còn thiếu số bị gọi là tạm tính; cửa giờ công lỗi mà thẻ ghi *chưa ghi*; bàn phím mất chỗ khi sang tuần khác; *Xem két* không dẫn tới đâu; quán mới
bị nhắc những ngày trước khi dùng máy (ADR-186 điểm 3).

**Duyệt lượt hai, cùng ngày: chưa cho nhập**, hai điểm. Ba kỳ dài vẫn coi ngày không ai tick công là đủ số; bỏ luật nhắc hay bỏ vế nguyên liệu của hoà vốn mà test vẫn xanh. Đã sửa: `TestI054_HoaVonCanDuKhoanChi`,
`TestI054_LaiBangTienBanTruMoiKhoan` thêm ca không ai tick, `TestQC14_DeXuatHTTPHinhVaKhongGhiSoNguoiLam` có ngày trước hoá đơn đầu. Bỏ từng luật trên bản chép thì test đỏ, cả bốn lần. **Duyệt lượt ba: được nhập**, tám lỗi người duyệt tự cài đều đỏ; còn một câu hỏi chủ quán, `U-174`.

**Bằng chứng.**
- A1 → Playwright trên trang và backend thật, bộ dữ liệu bán thử và bộ quán mới tinh, 320 · 390 · 1280 px, sáng và tối, bốn kỳ và kỳ cũ: không cuộn ngang, nút và ô cao từ 44 px, chữ đúng năm cỡ, không lỗi JavaScript. Bảng so bản mẫu ở dưới.
  Chưa nhìn được trên trang thật: bốn hướng mở rộng (`mr-giao`, `mr-mon`, `mr-gio`, `mr-hai`) vì cần đủ ba tháng số; mới có `mo-rong.test.tsx`.
- A2 → từng cửa trả 500 ở cả bốn kỳ: chỉ khối ấy báo. 34 số khớp phản hồi API. Tiền bán, lãi cả tháng bằng cộng tay từng ngày: tháng 11 24.586.000 và −10.483.460, tháng 12 23.645.000 và −9.888.713.
- A3 → khung FE dòng `/chu-quan/tong-ket` ở §2 và ba dòng §4; sổ này đã chuyển chỗ; cổng đầy đủ ghi ở thân commit.
- A4 → chủ repo, 2026-12-29, trả lời câu *"trang Tổng kết như vậy đã được chưa?"* sau khi nhận lệnh mở trên điện thoại: *"được rồi hãy tiếp tục"*. Không nói xem trên máy nào.

**So với bản mẫu, từng phần.** *Có entry* là lý do đã ghi ở entry của bước ấy; lý do khác do Claude chọn, 2026-12-29.

| Phần của mẫu | Kết quả |
|---|---|
| Đầu trang, nút kỳ | khớp; tuần đang chạy ghi tới hôm nay, sửa ở TKY-17 |
| Dải năm số, ba ô | khớp |
| Ba điều đáng chú ý | khác, có entry TKY-03, TKY-12 (còn hai điều thì đổi tiêu đề) |
| Thứ tự khối trên điện thoại, hai cột màn rộng | khớp, sửa ở TKY-17: một cột theo đúng thứ tự mẫu, hai cột sáu khối mỗi bên |
| Câu tóm tắt khi mở phần | khác: câu ấy nói lại điều thân đã có, nên chỉ hiện khi gập; cùng luật với Quản lý hôm nay (ADR-184) |
| Lúc mới dùng | khớp, sửa ở TKY-17 |
| nhin-nhip | khớp |
| nhin-kenh | khớp; thêm câu kỳ trước, có entry TKY-16 |
| nhin-lai | khác, có entry TKY-03 (bỏ câu bán 100.000 đ) |
| nhin-dx, nk-ngay | mẫu không có; thêm theo TKY-16 |
| goc (sáu góc) | khác, có entry TKY-25 |
| mon-ban | khớp; Danh sách bày % đổi, có entry TKY-05 |
| mon-doi, mon-ngon | khớp |
| kh-nhom, kh-can, kh-quen, kh-sao | khớp |
| kh-hoi | khác, có entry TKY-09 (ba câu vào một ghi chú) |
| tt-troi, tt-thu, tt-gio | khác cách tính lệch, có entry TKY-06; bố cục khớp |
| nl-dung | khớp |
| nl-gia | khác giá gốc, có entry TKY-07 |
| nl-du (trang: nl-mua) | khác, có entry TKY-07 |
| vh-vuong | khác, có entry TKY-12 |
| vh-khau | khớp; không có câu khuyên thêm tay ở khâu lâu nhất: phút chờ chưa đủ để biết thêm người thì nhanh hơn |
| vh-ban, vh-giao, vh-may | khác, có entry TKY-21 |
| vh-so, vh-nep | khớp |
| ng-cong (nk-cong) | khác, có entry TKY-22, ADR-187 điểm 8: không nêu từng vai |
| ng-suat, ng-den, ng-thay, ng-hoc (nk-suat, nk-den, nk-thay, nk-viec) | khớp, không tên ai; có entry TKY-22 |
| tc-hv, tc-chi, tc-dong, tc-du | khớp |
| tc-nhip | khớp |
| tc-thu | khác, có entry TKY-23 (tính ở màn) |
| kt-du, kt-ket, kt-chi | khớp |
| kt-tra | khớp |
| kt-no | khác: chỉ có tổng, tên khách nợ không bày ở trang tổng kết; tên từng mối có lối sang Khoản chi |
| kt-thue | khác, có entry TKY-24 |
| bh-sua, bh-rui, bh-bai, bh-ghi | khớp; có entry TKY-13, TKY-14 |
| mr-dk | khớp ở trạng thái chưa đủ ba tháng, có entry TKY-15 |
| mr-giao, mr-mon, mr-gio, mr-hai | chưa nhìn được trên trang thật: dữ liệu thử chưa đủ ba tháng trọn; chỉ có `mo-rong.test.tsx` |
| Ngày: dải số | khác: ô Két chờ P4-11; không có ô Chuyện vì khối ấy là chữ, không có một con số |
| Ngày: dòng ngày khác chưa đối soát | khác: danh sách ấy ở *Đề xuất* và *Két khớp hay lệch* của kỳ Tuần, Tháng |
| Ngày: ket-dau, ket-dem, ket-so, ket-giay, ket-vet, ket-ck | khác, có entry TKY-04: chờ P4-11 |
| Ngày: ban-mon | khác: hợp đồng một ngày không trả số tuần trước của từng món, món lên xuống có ở kỳ Tuần; tên Combo có entry |
| Ngày: ban-gio | khớp |
| Ngày: ban-kenh, ban-huy | khác, có entry TKY-04: chưa có nguồn |
| Ngày: lai-khoan | khác: khoản tháng gộp một dòng, chạm thì mở ngăn có từng khoản |
| Ngày: lai-nl (nl-tien) | khớp |
| Ngày: lai-chi | khác: chạm dòng *Chi khác* thì ngăn có từng khoản và lối mở Khoản chi |
| Ngày: người làm | khớp; thiếu lý do người vắng, có entry TKY-04 |
| Ngày: ch-troi, ch-sao, ch-ghi | khớp |

**Để lại, ngoài lane.** Câu *Cần bán thêm … mới đủ tiền chi* ở khối Lời lãi (`loi-lai-ngay.tsx`, dùng chung với Quản lý hôm nay) chưa tính nguyên liệu của phần bán thêm, nên thấp hơn thật; chưa có owner nào định câu này. Hai chỗ chữ còn để: *281 bàn, kỳ trước 282: tốt hơn*, và ngày không có bàn nào thì `vh-ban` ghi là có lượt không ghi giờ ngồi.

<a id="tky-18"></a>
## TKY-18 — Cửa đóng ngày cũ không đếm két

**Vì sao.** Quên đếm một buổi thì ngày ấy nằm mãi trong danh sách chưa đối soát.

**Đọc:** ADR-187 điểm 3 · ADR-079, ADR-089, ADR-096 · I-021 · `docs/product/3-be/06-duong-tien.md` · migration `20261001150000_dem_ket_doi_soat`, `20261012120000_mo_lai_so_dem`.

**Acceptance** (viết 2026-12-26, trước khi sửa):
- A1 — Một cửa của chủ quán đóng một ngày bán **đã qua, chưa có số đếm**, bắt buộc lý do, có vết. Test từ chối: hôm nay, ngày đã đếm, ngày đã đóng, còn lượt giấy chưa nhập, thiếu lý do, sai vai.
- A2 — Mọi thứ đang khoá theo ngày đã đối soát cũng khoá theo ngày này; test đi hết danh sách ấy. Không cửa nào trả ngày này là khớp hay lệch 0 đồng: trả đúng kết cục *không đếm*.
- A3 — Ngày ấy rời danh sách chưa đối soát. I-021 thêm mệnh đề cho kết cục mới, có test và câu đối chiếu. Đếm két hôm nay không đổi. Ax-1, Ax-2.

**Phiên.** L2 · Opus high (tiền, DB + BE + hợp đồng), làm được ngay. **Nhận việc.** Claude, 2026-12-28, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-28.** Bảng `uncounted_day` (bước 78), cửa `ket/dong_khong_dem` · `POST /sale-days/{sale_date}/uncounted-closing` (hợp đồng 0.153.0), mệnh đề thứ tư của `I-021`, câu `I-021/8`; `I-014/5` đọc thêm bảng này.
Hai khối đang có trên trang (nhãn tiền của ngày, phần đối soát của *Tuần này, tháng này*) đổi chữ, vì trước đó danh sách chưa đối soát rỗng thì trang tự viết *Đã đối soát*: nay là *Không đếm két*.
Phần Claude tự chọn: ngày có số đếm mà thiếu tiền đầu két thì không đóng đường này; ngày không bán vẫn đóng được, vì danh sách chưa đối soát tính cả ngày ấy; đóng rồi **không mở lại được**; sổ bài học vẫn đếm ngày ấy là chưa đối soát, để không ai cải thiện con số bằng cách
bỏ đếm; điều kiện két của ngày trơn tru vẫn là *chưa ghi*. **Chưa có màn bấm**: nút nằm ở màn két của `P4-11`.
A1 → `TestI021_DongNgayKhongDemTuChoi`, `db/tests/tky18_uncounted_day.sql`; A2 → `TestI021_NgayKhongDemKhoaNhuNgayDaDoiSoat`, `TestI021_KhoanChiTuKetVaoNgayDongKhongDemBiTuChoi`, `TestI021_ThuongVaoNgayDongKhongDemBiTuChoi`, `TestI021_NgayKhongDemKhongBaoGioLaKhop`; A3 → test kỳ `tq04_http_test.go`, câu `I-021/8` với lỗi cài.
**Duyệt độc lập 2026-12-28** (subagent `duyet`, Opus, `2b9e458d..75165a20`): không lỗi chặn. Sửa cùng ngày: lời từ chối của khoản chi, thưởng, nợ mối gọi ngày bị khoá là *đã đóng sổ két* thay cho *đã đối soát két*; ca đi hết danh sách thêm đóng phiên, thu nợ, trả lại trả trước;
`TestI021_DongKhongDemDoiLanGhiDangDo` giữ khoá riêng của cửa đóng (bỏ khoá thì đỏ). **Hỏi chủ repo trước khi làm nút ở `P4-11`:** cửa nhận cả ngày không bán và không mở lại được, nên gõ nhầm ngày là khoá luôn khoản chi, thưởng của ngày ấy.
- **Duyệt bản sửa 2026-12-28:** cùng lượt với TKY-22, không lỗi; bỏ khoá thì test đỏ.

<a id="tky-19"></a>
## TKY-19 — Nợ mối và số chứng từ khi mua hàng

**Vì sao.** Quán mua lúc trả ngay lúc nợ (`B16`), mà máy chỉ ghi được lúc trả tiền.

**Đọc:** ADR-187 điểm 5 · [shop-facts][sf] §8.4 (`B16`, `B17`) · `be/internal/khoanchi/` · I-025, I-029 · ADR-182 điểm 8 · trang Khoản chi ở [khung FE][khung].

**Acceptance** (viết 2026-12-26, trước khi sửa):
- A1 — Lược đồ viết trước, có người duyệt trước khi viết code: mối, lần mua nợ, lần trả. Một lần mua chỉ ghi một chỗ; test ghi mua nợ rồi trả hết cho cùng lãi, cùng lượng nhập, cùng giá mua như trả ngay.
- A2 — Trả dần được; tổng trả không vượt nợ. Trả từ két thì vào phép đối soát của ngày trả, trả tiền riêng thì không. Có bất biến mới, test và câu đối chiếu.
- A3 — Số chứng từ trống được, sửa được có lý do. Màn Khoản chi: ghi mua nợ, trả nợ, danh sách còn nợ từng mối, ba dạng xem. Ax-1…Ax-3.

**Phiên.** L2 · Opus high (tiền, DB + BE + hợp đồng, rồi FE), làm được ngay. **Nhận việc.** Claude, 2026-12-28, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-28.** Lược đồ có người duyệt trước khi viết code (`duyet`, Opus, hai lượt, 2026-12-28: lượt một trả về sửa, lượt hai cho viết với bốn điều kiện, đã làm đủ). Migration 80, `docs/product/2-db/52-luoc-do-no-moi.md`; gói `be/internal/nomoi`; ba ô mua hàng ở `be/internal/khoanchi/mua_hang.go`; hợp đồng 0.156.0; I-055; phần *Nợ mối* của trang Khoản chi (`fe/src/app/chu-quan/_components/no-moi.tsx`).
- A1 → `TestI055_MuaNoRoiTraHetCungLaiVaGiaNhuTraNgay` (so nguyên văn cửa lãi của hai ngày, danh sách nguyên liệu và lượng nhập); một lần mua nợ là một dòng `expense`.
- A2 → `TestI055_TraDanTraDungHetKhongTraThua`, `TestI055_NhieuNguoiTraCungLucKhongTraThua`, `TestI021_MuaNoKhongVoiKetTraNoMoiVoi` (cửa két bằng bộ đối chiếu), `TestI021_NoMoiVaNgayDaDoiSoat`; `db/tests/i055_supplier_debt_never_overpaid.sql`; `I-055/1`, `I-055/2` có lỗi cài sẵn.
- A3 → `TestI055_MuaNoSaiHinhVaSaiQuyenBiTuChoi`, năm ca `TestI018_MoiCuaSuaCoVet`, `fe/src/app/chu-quan/khoan-chi/no-moi.test.tsx` (chín ca). Đo thật ở 320, 390 sáng và tối, 1280: không cuộn ngang, nút từ 44 px; ảnh đã xem.
- **Chọn của Claude, 2026-12-28:** trả theo mối, không theo từng lần mua; không trả vượt số đang nợ nên chưa ghi được tiền đặt cọc; mối hết nợ thì ẩn được, mở lại được; hoá đơn trả theo tháng không ghi là mua nợ; lần trả bằng tiền riêng xoá được ở ngày đã đối soát, từ két thì không; *Sửa khoản chi* không đổi ba ô mua hàng, chúng có hộp riêng. Nợ có từ trước khi dùng máy: `U-163`.
- **Duyệt 2026-12-28:** cùng lượt với TKY-22, không lỗi; năm phép phá mã đều làm test đỏ.

<a id="tky-20"></a>
## TKY-20 — Việc định kỳ có ngày hẹn

**Đọc:** ADR-187 điểm 6 · ADR-164 (`quick_note` làm khuôn) · ADR-184 (mỗi việc một chỗ làm) · bản mẫu, hằng `DINH_KY`.

**Acceptance** (viết 2026-12-26, trước khi sửa):
- A1 — Thêm, sửa, ẩn việc; đánh dấu đã làm vào một ngày. Ngày hẹn tính lúc đọc từ lần gần nhất. Chưa làm lần nào thì nói *chưa ghi lần gần nhất*. Không việc nào có sẵn. Test, gồm đánh dấu hai lần một ngày.
- A2 — Việc tới hẹn hay quá hẹn hiện ở Quản lý hôm nay, **một** chỗ, theo ADR-184; nút đánh dấu làm ngay tại đó. Ax-1…Ax-3.

**Phiên.** L2 · Opus high (DB + BE + hợp đồng, rồi FE), làm được ngay. **Nhận việc.** Claude, 2026-12-28, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-28.** Bảng `recurring_task`, `recurring_task_completion` (migration 79, `docs/product/2-db/51-luoc-do-viec-dinh-ky.md`); gói `be/internal/dinhky`; hợp đồng 0.154.0; phần `#cuoi-dinhky` của khối *Cuối buổi, ngày mai* (`fe/src/app/chu-quan/_components/viec-dinh-ky.tsx`).
- A1 → `be/internal/dinhky/dinh_ky_test.go` (ngày hẹn theo lần gần nhất, đánh dấu hai lần một ngày, sáu lần bấm cùng lúc, ẩn, hình sai, vai), `db/tests/tky20_recurring_task.sql` (kể cả *không việc nào có sẵn*), ba cửa sửa ở `TestI018_MoiCuaSuaCoVet`.
- A2 → `fe/src/app/chu-quan/viec-dinh-ky.test.tsx` (sáu ca), `canh-bao.test.tsx` (nguồn lỗi vẫn báo ở khối đang ẩn). Đo thật ở 320, 390 sáng và tối, 1280: không cuộn ngang, nút từ 44 px; ảnh đã xem.
- **Chọn của Claude, 2026-12-28:** *tới hẹn* là đúng ngày hẹn, không báo sớm một ngày như bản mẫu; việc chưa ghi lần nào thì *Chưa hẹn* và không tính là tới hẹn; thêm *Bỏ đánh dấu* cho lần bấm nhầm; chỉ chủ quán thấy phần này; việc định kỳ không vào bảy việc cuối buổi nên không đổi số ở dải.

<a id="tky-21"></a>
## TKY-21 — Vận hành: khâu chậm, lượt bàn, giao hàng, điện và mạng

**Đọc:** bản mẫu, hàm `kVanHanh`, bốn phần `vh-khau`, `vh-ban`, `vh-giao`, `vh-may` · ADR-186 điểm 5, 6 · bảng `station_job`, `table_session`, `shop_blind_spell`.

**Acceptance** (viết 2026-12-26, trước khi sửa):
- A1 — Phút chờ tách theo trạm, cộng lại đúng bằng phút chờ của TKY-11; trạm không có vết thì nói thiếu, không chia đoán. Ngày thường và cuối tuần riêng.
- A2 — Lượt bàn, phút ngồi, phút kín bàn đọc từ phiên bàn; số bàn không viết cứng. Sức chứa là ước lượng, nói rõ cách tính.
- A3 — Đơn giao đúng hẹn đo bằng giờ hẹn và giờ giao xong. *Khách bỏ đi vì hết bàn*, *người giao nộp tiền* hiện *chưa ghi*. Ax-1…Ax-3.

**Phiên.** L2 · Opus high (BE + hợp đồng, rồi FE), sau TKY-12, TKY-20. **Nhận việc.** Claude, 2026-12-28, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-28.** `GET /owner-periods/operations` thêm `stages`, `tables`, `deliveries`, `outages` (hợp đồng 0.155.0): `be/internal/tongket/chay_ban.go`, bốn câu `khau_ky`, `luot_ban`, `giao_hen`, `mat_may`. FE: `fe/src/app/chu-quan/_components/phan-chay-ban-ky.tsx`.
- A1 → `TestI021_ChiaLanDoiTheoKhau`, `TestI021_CacKhauCongDungBangPhutCho` (cả ba cột, có số lẻ), `TestI021_ChayBanDocDungSo`; FE hai ca *A1*.
- A2 → `TestI021_LuotBanVaSucChuaGioDong` (đúng 90% và 89%), `TestI021_LuotBanGiaoHenTinhTay` (đọc bảng thật, tính tay); FE ca *A2*. Số bàn đọc từ `dining_table` của từng ngày.
- A3 → `TestI021_GiaoDungHenKhongLamTronLen`, `TestI021_LuotBanGiaoHenTinhTay` (đúng giây hẹn, muộn một giây, không hẹn, nhập bù); FE ca *A3*. Ax-1…3: đo ở 320, 390 sáng và tối, 1280, không cuộn ngang, nút từ 44 px; năm đọc 0,8 giây.
- **Khác bản mẫu, chọn của Claude, 2026-12-28:** chặng của khâu nào xong sau cùng thì tính cho khâu ấy, gồm cả lúc món nằm đợi; quầy bấm xong hai khâu cùng một lần thì là *Chưa rõ khâu nào*, nên quán quen bấm gộp sẽ thấy phần lớn phút ở dòng ấy. *Nhận đơn vào bếp* không có vết nên không có dòng. Sức chứa chưa trừ lúc dọn. *Xăng xe cho một đơn* không bày: tên loại chi do chủ quán đổi được, máy không biết loại nào là xăng. Ngưỡng gần hết chỗ 90% lấy theo mẫu.
- **Duyệt 2026-12-28** (phiên riêng `duyet`, Opus, chưa viết dòng nào; `75165a20..e1352744`, gồm cả bản sửa TKY-13 và TKY-20): TKY-13 và TKY-20 không có lỗi về tiền, dữ liệu hay quyền; TKY-21 nhập được sau khi sửa. Đã sửa: ngày ghi bù từ sổ giấy hay thiếu giờ ngồi không còn bị đọc thành ngày vắng khách, sức chứa chỉ tính trên ngày biết đủ giờ ngồi và nói rõ là mấy ngày (`seated_days`, `peak_days`, `full_unknown_days`, hợp đồng 0.161.0; TKY-15 dùng chung phép này); thêm ca cho ghi muộn trong ngày, bàn mua sau, đơn khách tới lấy, mẻ đã huỷ (`TestI021_KhauDocTuMeConHieuLuc`), món thêm giữa kỳ; phần mất điện, mất mạng hiện cả khi kỳ chưa có ngày xong; lời báo việc định kỳ nói rõ ngày. Cài lại 14 lỗi vào mã, cả 14 làm test đỏ.

<a id="tky-22"></a>
## TKY-22 — Khối *Con người*

**Đọc:** ADR-187 điểm 8 · [shop-facts][sf] §8.7 (`C25`, `C34`), §8.6 điểm 11, 12 · ADR-182 điểm 4, 9 · bản mẫu, hàm `kNguoi`.

**Acceptance** (viết 2026-12-26, trước khi sửa):
- A1 — Tiền công của khối **bằng đúng** khoản tiền công của TKY-02 trong cùng kỳ. Giờ công thiếu giờ về thì là tạm tính, nói số ô thiếu. Test.
- A2 — Phản hồi không có tên, không có mã người; test đọc thẳng JSON. Trạm chỉ có một người thì vẫn đoán ra được: chỉ vai chủ quán gọi được cửa này.
- A3 — Sổ *ai làm được trạm nào*: chủ quán tick ở trang Nhân viên, có vết. Chưa tick ai thì phần *Ai thay được ai* nói chưa có số.
- A4 — *Một giờ công bán được bao nhiêu* là số của cả quán. Không xếp hạng, không so người. Ax-1…Ax-3.

**Phiên.** L2 · Opus high (DB + BE + hợp đồng, rồi FE), sau TKY-21. **Nhận việc.** Claude, 2026-12-28, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-28.** Bảng `station_skill`, hai cửa `GET /staff-stations` và `PUT /people/{person_id}/stations/{station_code}`, cửa đọc `GET /owner-periods/people`, hợp đồng 0.156.0. A1: `TestI053_ConNguoiKyDungSoCuaSo` so tiền công với khoản của TKY-02 và đếm ô thiếu giờ. A2: cùng test đọc thẳng JSON, không có tên hay mã người; vai khác chủ quán bị từ chối. A3: `be/internal/nhanvien/tky22_test.go`, `db/tests/tky22_station_skill.sql`, `nhan-vien-tram.test.tsx`; chưa tick ai thì khối nói chưa có số. A4: `con-nguoi-ky.test.tsx`; chỉ có số cả quán. Đo 320, 390 sáng và tối, 1280: không cuộn ngang, điều khiển từ 44 px. Bản mẫu bày giờ và tiền từng vai, khối này không bày (ADR-187 điểm 8).
- **Duyệt 2026-12-28** (phiên riêng `duyet`, Opus, chưa viết dòng nào; đọc đúng nội dung các commit TKY-19, TKY-15, TKY-18, TKY-22, T-580): cả năm commit không có lỗi về tiền, dữ liệu hay quyền. Đã sửa ở TKY-22: ngày đầu tháng, trước giờ hết bán, trang không còn in khoảng ngày ngược; dòng tóm tắt nói *mới tính được* khi còn người chưa có mức mỗi giờ. Quyền chủ quán của `GET /owner-periods/people` khi ấy chưa có test giữ; cửa này nay nằm trong hai danh sách của `TestQC14_CuaTheoKyHinhTruocQuyen` và `TestQC14_DocNhieuLanVanLapKeHoachTheoKhoangNgay`.
- **Phép chấm YC-17 đổi 2026-12-29** (Claude): trước đo gián tiếp bằng *không bảng nào nối người với trạm*, mà `station_skill` là một bảng như vậy. Nay `db/scenario/yc.sql` đo đúng câu của `YC-17`: sổ còn trống thì ngày mẫu vẫn chạy đủ các trạm, không bảng nào trỏ vào sổ, và một người tick được cả canh lẫn dọn bàn.

<a id="tky-23"></a>
## TKY-23 — Khối *Tài chính*

**Đọc:** ADR-187 điểm 1, 2, 5, 9 · ADR-182 · [shop-facts][sf] §8.10 · bản mẫu, hàm `kTaiChinh`, `thuTinh`, `duKien`, `hoaVon`.

**Acceptance** (viết 2026-12-26, trước khi sửa):
- A1 — Hoà vốn, hai khoản nặng nhất, lãi theo nhịp đều lấy từ khoản của TKY-02; test hoà vốn bằng cách thay tiền bán đúng mức ấy thì lãi bằng 0, sai số dưới 1 000 đồng.
- A2 — *Lãi có thành tiền không*: tính hai đường, từ lãi xuống và từ nơi tiền nằm lên, hai kết quả **bằng nhau từng đồng**. Test có đủ: mua dư, nợ mối, khách nợ và trả, tạm ứng, hoá đơn tháng trước, công chủ quán.
- A3 — Cờ công chủ quán trên loại chi, theo ADR-187 điểm 2. Khoản mang cờ không nằm trong *tiền đã chi ra*.
- A4 — *Hết kỳ được bao nhiêu* là ước lượng theo cùng thứ, 28 ngày; chưa đủ thì không hiện. *Thử đổi một thứ*: backend trả hệ số, một hàm có test tính; không ghi gì xuống máy. Ax-1…Ax-3.

**Phiên.** L2 · Opus high (tiền, DB + BE + hợp đồng, rồi FE), sau TKY-22, TKY-19. **Nhận việc.** Claude, 2026-12-28, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-28.** Cờ `expense_category.owner_wage` với cửa `PUT /expense-categories/{expense_category_id}/owner-wage`, cửa đọc `GET /owner-periods/finance`, hợp đồng 0.157.0. A1, A2, A3: `TestI054_TaiChinhKyHoaVonVaTienThat` thay tiền bán bằng mức hoà vốn thì lãi về 0 trong 1 000 đồng, và tính tiền tăng thật hai đường cùng ra 4 000 000 đồng với đủ mua dư, nợ mối, khách nợ và trả, tạm ứng, hoá đơn tháng trước, công chủ quán; `tky23_test.go`, `db/tests/tky23_owner_wage.sql`. A4: `thu-doi-mot-thu.test.ts`, `tai-chinh-ky.test.tsx`. Phép thử tính ở màn nên `check-fe-rules.sh` nhận thêm dòng miễn `cong-tien:` cho đúng một file, có test. Đo 320, 390 sáng và tối, 1280: không cuộn ngang, điều khiển từ 44 px.
- **Duyệt 2026-12-28** (phiên riêng `duyet`, Opus, chưa viết dòng nào; đọc đúng nội dung các commit TKY-23, TKY-24, TKY-25 và bản sửa TKY-21): phép lãi thành tiền bằng nhau từng đồng ở hai đường, cả trên 60 bước dữ liệu ngẫu nhiên. Đã sửa: loại còn khoản mua nợ thì không bật được cờ công chủ quán; kỳ chỉ còn ngày quán nghỉ thì *finished*, không phải *thiếu số*; thêm khoản đã xoá vào dữ liệu mẫu và ca món lẻ không phải một suất. Bản sửa đi cùng commit sửa của TKY-25.

<a id="tky-24"></a>
## TKY-24 — Khối *Kế toán*

**Đọc:** ADR-187 điểm 3, 5, 9 · I-021 · [shop-facts][sf] §8.10 (`E50`), §6.10 · bản mẫu, hàm `kKeToan` · Thông tư 152/2025/TT-BTC, bản Công báo.

**Acceptance** (viết 2026-12-26, trước khi sửa):
- A1 — Tiền mặt, chuyển khoản, khách nợ cộng lại đúng tiền bán trước hoàn. Ngày *không đếm két* đứng riêng, không cộng vào khớp hay lệch.
- A2 — Tiền đã chi ra tách từ két và tiền riêng; phần từ két khớp sổ két của kỳ. Còn phải thu, phải trả gồm khách nợ, trả trước chưa giao, tạm ứng, nợ mối.
- A3 — Doanh thu theo quý bằng tổng các tháng. Tải được một tệp có từng ngày. Không thuế suất, không số thuế, không câu nào nói quán phải mở sổ nào; tên mẫu sổ đối chiếu lại văn bản lúc làm. Ax-1…Ax-3.

**Phiên.** L2 · Opus high (tiền, BE + hợp đồng, rồi FE), sau TKY-23, TKY-18. **Nhận việc.** Claude, 2026-12-28, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-28.** Cửa đọc `GET /owner-periods/accounting`, hợp đồng 0.158.0. A1, A2, A3: `TestI021_KeToanKyKhopSoKet` có số tính tay: ba cách trả cộng đúng tiền bán trước hoàn, ngày đóng không đếm đứng riêng, phần chi từ két bằng hạng tử chi của I-021 và bằng tổng từng ngày, phần tiền riêng bằng đường thứ hai của phép lãi thành tiền, quý bằng tổng các tháng, JSON không có tên người. Màn: `ke-toan-ky.test.tsx`. Tên bốn mẫu sổ đối chiếu với bản Công báo số 51 ngày 23/01/2026, Điều 6. Đo 320, 390 sáng và tối, 1280: không cuộn ngang, điều khiển từ 44 px. Thêm luôn cửa `people` và `finance` vào test chung của các cửa theo kỳ, trước đó còn sót.
- **Duyệt 2026-12-28:** cùng lượt với TKY-23. Đã sửa: ngày đóng mà không đếm két nay là một chỗ chưa chắc của lãi, trang không còn nói *Két đã đối soát* khi có ngày như vậy (ADR-187 điểm 3); cột tiền riêng từng ngày của tệp có test giữ rằng không lẫn công của chủ quán.

<a id="tky-25"></a>
## TKY-25 — *Quán nhìn từ sáu góc*, *Bán qua đâu*, *Chỗ quán dễ khựng lại*

**Đọc:** ADR-187 điểm 7 · [shop-facts][sf] §8.6 điểm 27 · bản mẫu, hàm `kGoc`, `ruiRo`, phần `nhin-kenh`.

**Acceptance** (viết 2026-12-26, trước khi sửa):
- A1 — Mỗi góc một câu có số và một nhãn trong ba: *Ổn*, *Để ý*, *Chưa đủ số*. Chạm thì tới đúng phần, phần ấy mở, tiêu điểm tới tiêu đề. Test từng mốc ở đúng ngưỡng và lệch một đơn vị.
- A2 — Một cửa nguồn lỗi thì chỉ góc của nó báo. Mốc lãi dùng chung hằng số với TKY-15.
- A3 — *Chỗ dễ khựng lại* chỉ nêu điều có số; câu khuyên theo mã, không nêu tên người. Ax-1…Ax-3.

**Phiên.** L2 · Opus high (BE + hợp đồng, rồi FE), sau TKY-24, TKY-09, TKY-14. **Nhận việc.** Claude, 2026-12-28, worktree `../lean_wt/TKY`.

**Đã làm 2026-12-28.** Không cửa mới; hợp đồng 0.160.0 thêm `angle` vào sáu cửa, `channels`, `staffing`, `risks`. A1: `TestQC14_MocCuaSauGoc` kiểm mốc ở đúng ngưỡng và lệch một đơn vị; sáu ca *TKY-25 A1* chạm góc thì mở đúng phần, tiêu điểm tới tiêu đề. A2: mỗi cửa tự xét góc của mình; ca *năm cửa kia lỗi*; mốc lãi là `MocLai` của TKY-15. A3: `TestI054_ChoDeKhungLaiVaKenhCuaKy` có số tính tay, `bai-hoc.test.tsx`. Đo 320, 390 sáng và tối, 1280: không cuộn ngang, điều khiển từ 44 px. Suy của Claude, lời chủ quán chưa nói: dưới 5 lượt chấm sao (theo bản mẫu) hay còn ngày đóng không đếm két thì là *Chưa đủ số*; còn khoản chưa trừ mà lãi từ 20% cũng vậy, vì lãi thật thấp hơn. Khác bản mẫu: câu góc Bán hàng không nêu món bán nhiều nhất, để góc ấy chỉ dựa một cửa.
- **Duyệt 2026-12-28:** cùng lượt với TKY-23. Đã sửa: hôm nay còn đang bán thì góc Bán hàng và Tài chính xét các ngày đã xong (`angle_basis`, hợp đồng 0.162.0; trước đó sáng nào cũng *Để ý*); chạm góc Bán hàng khi cửa món lỗi thì tới khối Món; mỗi cửa có test giữ nhãn góc của nó (`TestI054_SauCuaTraDungNhanGoc`, `TestI054_GocKhongXetNgayDangBan`). Người duyệt đọc lại bản sửa: nhập được, thêm ba điểm nhẹ, đã sửa cả ba (lời từ chối nói đúng khoản mua nợ; góc Tài chính buổi sáng vẫn nói *còn khoản chưa trừ*; năm chỗ test chưa giữ). Cài lại 28 lỗi vào mã, cả 28 làm test đỏ. Lượt đọc thứ ba (2026-12-29, cùng phiên `duyet`, sau khi dựng nhánh lên T-583 và VDB-03): nhập được; đã thêm test giữ `missing_costs` và sửa bốn tham chiếu cũ. *Xét ngày đã xong* là suy của Claude theo cách ba góc kia đang làm; chủ quán chưa nói.

[mau]: ../../docs/product/4-fe/thiet_ke/styke/tong-ket-tuan-thang-nam.html
[ngay]: ../../docs/product/4-fe/thiet_ke/styke/tong-ket-v2.html
[sf]: ../../master_plan/shop-facts.md
[adr]: ../../docs/decisions.md
[khung]: ../../docs/product/4-fe/01-khung-fe.md
[api]: ../../docs/product/3-be/openapi.yaml
