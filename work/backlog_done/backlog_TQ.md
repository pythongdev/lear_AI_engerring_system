<a id="top"></a>
# Sổ mô tả — trang Tổng quan tổng kết theo kỳ (`TQ-01`…`TQ-14`)

Trạng thái chỉ ở `work/backlog.md`, do Claude giữ; sổ này không giữ trạng thái. Mở **2026-12-01 bởi T-389**.
Lane **TQ**. Mỗi entry là mô tả để giao bước, không phải lời cho phép làm ngay; **Nhận việc** để trống tới lúc nhận.

**Lời chủ repo 2026-12-01 (nguyên văn):** *"hãy lam backlog để chuyển file trên thành hệ thống trong fe làm db, be làm
code"* — "file trên" là bản mẫu [tong-quan.html][html] sau T-388.

## Lời đã có và cách đọc

Bốn lời chọn của chủ repo cùng ngày ở [shop-facts §8.6 *Lượt 2026-12-01*][facts]: kỳ *Hôm nay · Tuần này · Tháng
này* (tuần từ thứ Hai, tháng từ mùng 1, so kỳ trước cùng độ dài); người làm đếm **ngày công**, không giờ công; máy
**gợi ý lượng mua** (chủ quán quyết, số ngày muốn đủ chủ quán đặt); đề xuất cải thiện do máy viết theo **luật cố định**
chủ quán duyệt. Hai chỗ còn hở: [U-127][unk] (số ngày muốn đủ — một số hay từng thứ, mặc định) và [U-128][unk] (danh
sách luật đề xuất).

Cách đọc của Claude, chưa phải lời (F-004):

1. Trang thật là route `/chu-quan` hiện có ([page][fe-page], `TrangTongQuan`), **không** phải route mới. Phần ảnh hiện
   tại (`getOwnerOverview`: bàn đang phục vụ, đã ra / còn thiếu, tiến độ, tiền tạm tính, người đang làm, ba đường
   thiếu) giữ nguyên ở đầu trang; phần tổng kết theo kỳ là thêm vào. Bản mẫu T-388 bày đúng thứ tự ấy nhưng đảo
   trên/dưới — TQ-02 sửa lại.
2. Ngày trong kỳ là **ngày bán** của [02-thoi-gian-ngay-ban.md][ngay-ban]. Doanh thu của kỳ là cùng phép của
   `getSaleDaySummary` (bill theo ngày bill, trừ hoàn theo ngày hoàn) cộng trên khoảng — **không** phải tiền tạm tính
   (§8.6 hàng 5), và không bày như đã đối soát khi có ngày chưa đối soát.
3. Doanh thu theo kênh: phiên bàn có một bill cho cả `qr_table` lẫn `staff_pos`, nên **không chia** bill phiên theo
   kênh; đề xuất bày *Tại bàn* (gộp hai kênh) cùng ba kênh mang đi. Thiết kế chốt ở TQ-01.
4. Bản mẫu có *thời gian ra món trung bình* và *hao hụt*: sổ nguyên liệu chỉ có `purchased`/`used`, không có hao hụt;
   thời gian ra món không có trong lời nào. Cả hai **ra khỏi lane** tới khi chủ repo hỏi lại.
5. Trang *Tổng kết* (`/chu-quan/tong-ket`, đọc `getSaleDaySummary` một ngày) chồng nghĩa với phần mới. Giữ nguyên tới
   TQ-13; gộp hay bỏ là câu hỏi cho chủ repo lúc ấy, không tự bỏ.

**Chung cho mọi bước.** Đọc `CLAUDE.md`, chạy `./scripts/brief.sh`, đọc entry và owner liên quan trước khi nhận. Đụng
tiền, dữ liệu lưu hay hợp đồng là ít nhất L2: Claude viết test hồi quy **trước**, Codex làm cho xanh trong worktree
riêng, Claude đọc diff thật và tự chạy `be-check` · `db-check` (sandbox Codex không tới Docker). Không gộp DB · BE ·
FE trong một bước. Hợp đồng, code và test của một cửa đi **cùng** bước (Gate 1g so hợp đồng với code). Phạm vi trong
từng entry là dự kiến để Claude lập phiếu, không phải scope của T-389.

## Bảng đối chiếu

Đối chiếu ngày **2026-12-01** trên cây chính (nền `160261c` cộng thay đổi chưa commit), đọc migration, [hợp đồng][api]
0.82.0 và `fe/`; **chưa** chạy database hay trình duyệt.

| Khối của bản mẫu | DB | API | FE thật | Thiếu gì → bước |
|---|---|---|---|---|
| Bộ chọn kỳ, tiêu đề kỳ, so kỳ trước | Không cần bảng mới | Không có cửa nhận khoảng ngày cho tổng kết; `getSaleDaySummary` chỉ một `sale_date` | `TrangTongQuan` chỉ có ảnh hiện tại | Phép tính khoảng ngày bán và kỳ trước ở backend → TQ-04; nút và URL `?ky=` → TQ-09 |
| Doanh thu: tổng, số đơn, theo kênh, so kỳ trước | Có: `bill.due_vnd`, `refund`, `sales_order.channel_code` (5 kênh) | Một phần: `SummaryRevenue` một ngày (phiên bàn / đơn lẻ / hoàn), không số đơn, không theo kênh | Trang Tổng kết hiện một ngày | Cộng trên khoảng, đếm đơn, gom kênh theo cách đọc 3 → TQ-04; khối → TQ-10 |
| Món bán chạy | Có (`order_line`, combo) | Một phần: `SummaryBestSellers` một ngày | Trang Tổng kết | Cộng trên khoảng → TQ-04; khối → TQ-10 |
| Nguyên liệu đã dùng / đã nhập trong kỳ | Có: `supply_day_entry` (`kind_code` `purchased`/`used`, `entry_date`) | Một phần: `getSupplyStock` cho tổng mọi lúc (`purchased_total`, `used_total`, `balance`), không theo khoảng | Trang Khoản chi (KC) bày sổ từng thứ | Tổng theo khoảng theo từng thứ → TQ-05; khối → TQ-11 |
| Nguyên liệu còn thiếu | Có tỉ lệ nhắc (`reminder_ratio`) | Có: `/supply-check-reminders`, `usage_estimate` (`usage_days`, `days_left`, KC-07) | Có ở Khoản chi | Gom vào phản hồi kỳ, không thêm kết luận mới (I-025) → TQ-05; khối → TQ-11 |
| Cần mua thêm: lượng, ước tiền | Chưa có chỗ lưu *số ngày muốn đủ*; giá mua có ở `expense` nối `expense_item.supply_item_id` (ADR-147) | Chưa có | Chưa có | Chỗ lưu theo U-127 → TQ-03; tính gợi ý lúc đọc → TQ-05; cửa ghi → TQ-07; khối + ô đặt → TQ-11 |
| Người làm: số người, ngày công | Có: `attendance_day` (một dòng sống mỗi người mỗi ngày, không giờ) | Một phần: `SummaryStaff` một ngày (`worked`, `counter_orders`, `deliveries`, `cancellations`, `refunds`) | Trang Tổng kết | Cộng trên khoảng, đếm ngày công → TQ-06; khối → TQ-10 |
| Hiệu quả: doanh thu / ngày công, đơn / người | Không cần bảng mới | Chưa có | Chưa có | Phép chia lúc đọc, không xếp hạng → TQ-06; khối → TQ-10 |
| Đề xuất cải thiện | Chỉ cần bảng nếu U-128 cho chủ quán sửa ngưỡng trên app | Chưa có | Chưa có | Hàm luật thuần → TQ-08; khối → TQ-12 |
| Tóm tắt kỳ (2–3 câu) | — | Dùng số của các phần trên | Chưa có | FE ghép câu từ số, không thêm kết luận → TQ-12 |
| Ảnh hiện tại (bàn, đã ra / còn thiếu, tiến độ, tạm tính, người đang làm, số tối thiểu) | Có | Có: `getOwnerOverview`, `putDailyMinimum` | Có | Giữ nguyên; chỉ xếp lại chỗ → TQ-09 |

## Thứ tự

`TQ-01` → (`TQ-02` song song) → `TQ-03` → `TQ-04` → `TQ-05` ‖ `TQ-06` → `TQ-07` → `TQ-08` → `TQ-09` → `TQ-10` ‖
`TQ-11` ‖ `TQ-12` → `TQ-13` → `TQ-14`. TQ-03 và TQ-07 bỏ nếu U-127 chọn một hằng số không sửa trên app.

## Các bước

<a id="tq-01"></a>
### TQ-01 — Thiết kế tổng kết theo kỳ và bản nháp luật đề xuất

**Mức** L3 (tiền, hợp đồng, sửa I-025). **Ai** Claude; chủ repo duyệt. **Chờ** U-127, U-128.
**Làm** ADR-149: tên và hình cửa đọc (đề xuất `GET /owner-period-summary?period=day|week|month`), phép tính khoảng
ngày bán và kỳ trước, cách gom kênh, nguồn từng khối theo bảng trên, công thức gợi ý mua (trung bình 7 ngày có ghi
dùng như KC-07; giá mua gần nhất của khoản chi nối thứ ấy; thứ không có giá thì không có ước tiền), chỗ lưu số ngày
muốn đủ, bản nháp 4–6 luật đề xuất có ngưỡng để chủ quán duyệt (U-128). Câu sửa I-025 đã có (T-389); ADR ghi cơ chế.
**Acceptance** ADR có đủ các mục trên; mỗi khối của bảng đối chiếu có nguồn; chủ repo duyệt; U-127, U-128 đóng.
**Nhận việc 2026-12-01:** Claude. Chủ repo chọn *"Mỗi thứ một số, mặc định 3"* (U-127) và *"Duyệt R1–R6, ngưỡng cố định"*
(U-128); lời vào shop-facts §8.6, hai câu đóng, thiết kế là **ADR-149**. Hệ quả cho các bước sau: TQ-03 chỉ thêm cột
`supply_item.target_days` (không chỗ lưu ngưỡng); TQ-07 giữ; TQ-08 không còn chờ câu hỏi nào.

<a id="tq-02"></a>
### TQ-02 — Sửa bản mẫu theo lời 2026-12-01

**Mức** L1 (HTML tĩnh). **Ai** Codex, Claude duyệt. **Chờ** TQ-01 cho bản nháp luật (phần còn lại làm trước được).
**Làm** trên [tong-quan.html][html]: nút về *Tuần này · Tháng này* (tuần thứ Hai → hôm nay; T-388 đã đổi thành *trước*);
*giờ công* → *ngày công*; bỏ *thời gian ra món* và *hao hụt*; *Còn thiếu* dùng nhắc tỉ lệ và *còn dùng N ngày*; *Cần
mua* theo công thức TQ-01; đề xuất theo bản nháp luật; ảnh hiện tại lên đầu trang. Cập nhật `component.md`.
**Acceptance** ba kỳ đổi số; không chữ *giờ công* / *hao hụt*; gate xanh; Claude chụp 1440px và 390px.
**Nhận việc 2026-12-01:** thực hiện Codex (phiên log `../lean_wt/_claude_logs/TQ-02/codex.log`, báo cáo `bao-cao.md` cùng thư
mục), worktree `../lean_wt/TQ-02` nhánh `codex/TQ-02` trên nền T-388 chưa commit; duyệt Claude. Ngày minh hoạ đổi sang Thứ Năm
17/12/2026 để *Tháng này* khác *Hôm nay*; phần *Lúc này* lên đầu; bỏ giờ công, hao hụt, thời gian ra món; *Nguyên liệu cần để ý*
thay *còn thiếu*; luật đề xuất R1–R6 là bản nháp của Claude chờ U-128. Claude kiểm: gate trong worktree xanh; chụp Chrome headless
1440px ba kỳ, không lỗi JS; iframe 390px `scrollWidth=390` ba kỳ. Claude sửa một chỗ: lượng gợi ý mua **làm tròn lên** theo đơn vị
(quả số nguyên, kg 0,1) trước khi nhân giá — bản Codex ra 240,29 quả trứng; sau sửa 241 quả, tổng có giá 3.201.000 đ.

<a id="tq-03"></a>
### TQ-03 — Chỗ lưu số ngày muốn đủ

**Mức** L2 (dữ liệu lưu). **Ai** Claude viết test trước, Codex migration, Claude chạy `db-check`. **Chờ** TQ-01.
**Làm** theo U-127: cột trên `supply_item` (nếu từng thứ) hoặc bảng cài đặt một dòng (nếu cả quán); số nguyên dương,
sửa có vết (I-018); tài liệu lát mới `docs/product/2-db/31-…` và `07-thu-tu-migration.md`. Theo ADR-149 điểm 7: cột
`supply_item.target_days` cho phép `NULL` (mặc định 3 ở backend); ngưỡng luật cố định nên không có chỗ lưu ngưỡng.
**Acceptance** migration xuôi · lùi · xuôi lại xanh; ràng buộc từ chối 0 và âm; Gate 1e xanh.
**Nhận việc 2026-12-01:** thực hiện Codex (`../lean_wt/TQ-03`, nhánh `codex/TQ-03` nền `9af04c3`, log và báo cáo
`../lean_wt/_claude_logs/TQ-03/`), duyệt Claude. Claude viết trước `db/tests/tq03_supply_target_days.sql` và thêm `target_days`
vào danh sách cột của test I-025. Codex viết migration `20261201120000_so_ngay_muon_du`, tài liệu lát 31, dòng bước 54; dừng
đúng luật khi gate đòi file ngoài phiếu. Phiếu thiếu, Claude làm nốt: danh sách cột YC-26 trong `db/scenario/yc.sql`, ánh xạ
`supply_item_target_days_positive_check → invalid_request` ở hợp đồng (0.82.1) và `apierr.go`, sinh lại 28 `models.go`, dòng
§2 của `CLAUDE.md`. Claude chạy gate trong worktree: xanh, `db-check` 54 bước xuôi · lùi · xuôi lại, `be-check` 33/33.

<a id="tq-04"></a>
### TQ-04 — Cửa đọc tổng kết theo kỳ: kỳ, doanh thu, món bán chạy

**Mức** L2 (tiền, hợp đồng). **Ai** Claude viết test trước, Codex làm, Claude chạy `be-check`. **Chờ** TQ-01.
**Làm** hợp đồng + vai (`chu_quan`) + code của cửa đọc, phần kỳ và doanh thu: khoảng ngày bán theo múi giờ quán, kỳ
trước cùng độ dài; doanh thu, hoàn, số đơn, theo kênh, so kỳ trước, món bán chạy — dùng lại truy vấn của
`getSaleDaySummary`, không viết phép tiền thứ hai. Cờ cho biết kỳ có ngày chưa đối soát.
**Acceptance** tổng kỳ = tổng `getSaleDaySummary` từng ngày (test so); tuần bắt đầu thứ Hai, tháng mùng 1; kỳ rỗng trả
0 và `[]`; Gate 1g xanh, version hợp đồng tăng.
**Nhận việc 2026-12-01:** thực hiện Codex (`../lean_wt/TQ-04`, nhánh `codex/TQ-04` nền `9af04c3`, song song TQ-03; log và
báo cáo `../lean_wt/_claude_logs/TQ-04/`), duyệt Claude. Claude viết trước `be/internal/tongket/tq04_test.go`. Codex đổi
`DocTongKet` sang khoảng `[from, to]` (cửa một ngày gọi from = to), thêm `order_count`, `by_channel`, cửa
`GET /owner-period-summary`, `ky.go`, test HTTP, hợp đồng 0.83.0, dòng ma trận vai, `schema.ts`; dừng đúng luật ở hai lỗi
của Claude. Claude sửa: tên test theo QC-17 (`TestI014_*`, `TestQC14_*`), test T-347 gọi truy vấn với hai đầu bằng nhau và
bỏ hai trường mới trước khi so. Claude chạy gate trong worktree: `be-check` 33/33 (gói `tongket` đạt), vitest 1004/1004;
`next build` đỏ chỉ vì `fe/node_modules` là liên kết tạm của worktree — build chạy lại ở repo chính.

<a id="tq-05"></a>
### TQ-05 — Phần nguyên liệu và gợi ý mua

**Mức** L2 (I-025). **Ai** Claude viết test trước, Codex làm. **Chờ** TQ-03, TQ-04.
**Làm** thêm vào phản hồi: theo từng thứ đang dùng — đã nhập, đã dùng trong kỳ, số còn, nhắc tỉ lệ hiện tại, ước tính
còn dùng (gọi lại phép KC-07), gợi ý lượng mua và ước tiền theo TQ-01. Tính lúc đọc, không cất.
**Acceptance** test I-025: đọc cửa không sinh dòng `supply_day_entry`; gợi ý = công thức trên dữ liệu mồi; thứ thiếu
mức dùng hay giá thì trả `null`, không đoán.
**Nhận việc 2026-12-03:** thực hiện Codex (`../lean_wt/TQ-05`, nhánh `codex/TQ-05` nền `da6e424` + TQ-03/04/06/07 chưa
commit; log và báo cáo `../lean_wt/_claude_logs/TQ-05/`), duyệt Claude. Claude viết trước `be/internal/tongket/tq05_test.go`.
Codex thêm hàm thuần `goiYMua` (`big.Rat`/`big.Int`, làm tròn lên một chữ số, tiền nửa lên), truy vấn `nguyen_lieu.sql`
(tổng trong khoảng, giá mua gần nhất), mảng `supply` ở cửa `/owner-period-summary` lấy nguyên `usage_estimate`, `balance`,
`target_days` từ `nguyenlieu.Doc` sau khi giao dịch tổng kết đóng, hợp đồng 0.86.0, test HTTP `nguyen_lieu_http_test.go`.
Claude sửa `gofmt` file test của mình và thêm `supply` vào danh sách trường cấp trên ở `tq04_http_test.go`; `be-check` 33/33
trong worktree. Còn để ý: hai lần đọc tách nhau nên một thứ bị ngừng đúng lúc giữa hai lần đọc làm cửa trả 500 — đọc lại là qua.
**Áp vào repo chính 2026-12-03 (Claude):** `./scripts/gate.sh` ở repo chính xanh toàn bộ — be-check 33/33 gói, db-check
đủ, Gate 1g hợp đồng 0.86.0 (log `../lean_wt/_claude_logs/main/gate-tq05-b.log`); tick TQ-05.

<a id="tq-06"></a>
### TQ-06 — Phần người làm và hiệu quả

**Mức** L2 (đọc tiền). **Ai** Claude viết test trước, Codex làm. **Chờ** TQ-04.
**Làm** số người khác nhau, ngày công (`attendance_day` chưa huỷ trong khoảng), số đếm từng người như `SummaryStaff`
cộng trên khoảng; doanh thu / ngày công, đơn / người. Xếp theo `person_id`, không điểm, không hạng (§8.6 T-182).
**Acceptance** ngày công huỷ không tính; 0 ngày công trả `null` cho phép chia; không trường nào là điểm hay hạng.
**Nhận việc 2026-12-02 → 2026-12-03:** thực hiện Codex (`../lean_wt/TQ-06`, nhánh `codex/TQ-06` nền `11a842f` + TQ-03/TQ-04
chưa commit; log và báo cáo `../lean_wt/_claude_logs/TQ-06/`), duyệt Claude. Claude viết trước
`be/internal/tongket/tq06_test.go`. Codex đổi CTE `work` thành đếm ngày công trong `DocTongKet`, thêm `NguoiKy`, `people`,
`work_days`, `revenue_per_work_day_vnd`, `orders_per_person` (chia nguyên, `null` khi mẫu 0), hợp đồng 0.84.0, `schema.ts`;
sửa T-347 bỏ `work_days` và danh sách trường ở `tq04_http_test.go`. Lần chạy đầu bị Codex hết hạn mức. Claude sửa fixture
của mình (thêm `SET CONSTRAINTS ALL DEFERRED` vì fixture doanh thu chạy trước đã bật IMMEDIATE); `be-check` 33/33.

<a id="tq-07"></a>
### TQ-07 — Cửa ghi số ngày muốn đủ

**Mức** L2 (cửa ghi). **Ai** Codex, Claude duyệt. **Chờ** TQ-03.
**Làm** một cửa ghi (Gate 1f một cửa mỗi ô), quyền `chu_quan`, sửa có lý do và vết, dòng ma trận vai.
**Acceptance** POS và người làm bị từ chối; sửa để lại bản trước / sau; Gate 1f, 1g xanh.
**Nhận việc 2026-12-02 → 2026-12-03:** thực hiện Codex (`../lean_wt/TQ-07`, nhánh `codex/TQ-07` nền `11a842f` + TQ-03
chưa commit; log và báo cáo `../lean_wt/_claude_logs/TQ-07/`), duyệt Claude. Claude viết trước
`be/internal/nguyenlieu/tq07_test.go`. Codex thêm cửa `nguyenlieu/dat_so_ngay` (`PUT /supply-items/{supply_item_id}/target-days`,
`null` = về mặc định, lý do bắt buộc, vết qua `vongdoi.CoVet`), hằng `SoNgayMuonDuMacDinh = 3`, hai trường `target_days`,
`target_days_is_default` ở nguyên liệu, `be/sqlc.yaml`, dòng ma trận vai. Claude thêm ca vết ở `be/internal/don/vet_cua_test.go`,
danh sách trường ở `be/internal/tongquan/handler_test.go`, và hai trường mới vào mẫu của năm test Khoản chi (`kc11`, `kc14`–`kc17`;
`kc17.test.tsx` là file chưa commit của KC-17 — commit KC-17 trước TQ-07 thì typecheck lệch ở commit giữa). Khi đưa về repo
chính hợp đồng thành 0.85.0 (TQ-06 đã lấy 0.84.0). `./scripts/gate.sh` repo chính xanh 2026-12-03 (be-check 33/33, db-check, fe-check).

<a id="tq-08"></a>
### TQ-08 — Đề xuất cải thiện theo luật

**Mức** L2 (hợp đồng). **Ai** Claude viết bảng ca test trước, Codex làm. **Chờ** TQ-05, TQ-06, U-128.
**Làm** hàm thuần nhận số của kỳ, trả danh sách đề xuất: mã luật, câu, khoá con số căn cứ. Đúng danh sách luật chủ
quán duyệt; không luật nào nhắc tên người để so người với người.
**Acceptance** mỗi luật một ca bật, một ca không bật; thứ tự ổn định.

**Nhận việc 2026-12-03:** thực hiện Codex (`../lean_wt/TQ-08`, nhánh `codex/TQ-08` nền `da6e424` + TQ-03…TQ-07 chưa commit;
log, phiếu, báo cáo `../lean_wt/_claude_logs/TQ-08/`), duyệt Claude. Claude viết trước `tq08_test.go` và sửa đổi ADR-149
2026-12-03; Codex thêm `de_xuat.go` (hằng ngưỡng có tên, `big.Int` cho R1/R2, `big.Rat` cho R3, không float, ba mảng `params`
không nil), truy vấn chỉ đọc `sql/nguoi_lam.sql` (`generate_series`, khai gần nhất theo `created_at`, `id`) gọi trong giao dịch
đọc sẵn có, `proposals` ở `/owner-period-summary`, schema `PeriodProposal`, hợp đồng 0.87.0, test `de_xuat_test.go` và
`de_xuat_http_test.go` (bật R4/R5/R6, đếm `daily_minimum`, `workers_present_declaration` trước–sau). Claude sửa test của mình
(helper `kenh` trùng `tq04_test.go` → `kenhSo`, `gofmt`). Áp vào repo chính: gate xanh mọi cổng, be-check 33/33, Gate 1g 0.87.0;
db-check đỏ một lần ở CHAT-35 vì F-085 (phép chấm dấu xanh, không do TQ-08), chạy lại `./scripts/db-check.sh` xanh (log
`../lean_wt/_claude_logs/main/gate-tq08.log`, `db-check-tq08.log`).

<a id="tq-09"></a>
### TQ-09 — FE: lớp gọi API, bộ chọn kỳ, khung trang

**Mức** L1. **Ai** Codex, Claude duyệt. **Chờ** TQ-04.
**Làm** type sinh từ hợp đồng, hook đọc, bộ chọn kỳ trên `/chu-quan` (URL `?ky=ngay|tuan|thang`), khung khối theo
bản mẫu TQ-02, giữ phần ảnh hiện tại; cập nhật [01-khung-fe.md][khung-fe].
**Acceptance** đổi kỳ gọi đúng tham số; tải / lỗi / rỗng có chữ; `fe-check` xanh.

**Nhận việc 2026-12-03:** thực hiện Codex (`../lean_wt/TQ-09`, nhánh `codex/TQ-09` nền `da6e424` + TQ-03…TQ-08 và FE chưa
commit; phiếu, báo cáo `../lean_wt/_claude_logs/TQ-09/`), duyệt Claude. Codex thêm `du-lieu-tong-ket-ky.ts` (khoá
`["owner-period-summary", period]`, chỉ đọc, không kéo chu kỳ), `tong-ket-ky.tsx` (`BoChonKy` ba `Button` theo `?ky=`,
`router.replace`, `aria-pressed`; kỳ chỉ lấy từ `period` backend; tải · lỗi có/không bản cũ · rỗng có chữ), tách phần cũ thành
*Lúc này* trong `tong-quan.tsx`, test `tong-ket-ky.test.tsx` (14 ca), dòng §2 và §4 ở `01-khung-fe.md`. Claude giả
`TongKetKy` trong `tong-quan.test.tsx` và `chu-quan.test.tsx` (ca cũ chỉ kiểm phần Lúc này / khung). Repo chính: vitest 73 file
1068 ca xanh; `./scripts/gate.sh` xanh mọi cổng (log `../lean_wt/_claude_logs/main/gate-tq09-b.log`).

<a id="tq-10"></a>
### TQ-10 — FE: doanh thu, món bán chạy, người làm, hiệu quả

**Mức** L1 (chỉ bày số backend trả). **Ai** Codex. **Chờ** TQ-06, TQ-09.
**Acceptance** không phép tiền nào ở trình duyệt; chữ *đã đối soát* chỉ hiện khi cờ cho phép; test component.

**Nhận việc 2026-12-03:** Codex hết hạn mức ngay lúc nhận phiếu (`../lean_wt/_claude_logs/TQ-10/phieu.md`), chủ repo chọn
*"Claude tự làm TQ-10…12"*; Claude làm ở repo chính theo đúng phiếu, chưa có người duyệt độc lập. Thêm `phan-tram-doi.ts`
(phép duy nhất trên tiền ở trình duyệt, ADR-149 điểm 3, kỳ trước ≤ 0 không so, nửa xa 0), `khoi-doanh-thu-ky.tsx` (doanh thu,
kênh ghép theo `group_code`, đối soát, món bán chạy), `khoi-nguoi-lam-ky.tsx` (người làm theo thứ tự backend, hiệu quả `null` ⇒
*Chưa tính được*), sáu id khối cố định; test `tong-ket-ky-doanh-thu.test.tsx` (6 ca); dòng §2, §4 ở `01-khung-fe.md`.
`check-fe-rules` PASS, `fe-check` PASS 74 file 1074 ca (log `../lean_wt/_claude_logs/main/fe-check-tq10.log`).

<a id="tq-11"></a>
### TQ-11 — FE: nguyên liệu, còn thiếu, cần mua, ô số ngày muốn đủ

**Mức** L1. **Ai** Codex. **Chờ** TQ-05, TQ-07, TQ-09.
**Acceptance** nhãn *gợi ý, chủ quán quyết* luôn hiện cạnh lượng mua; `null` hiện *chưa tính được*; ô chỉ chủ quán thấy.

**Nhận việc 2026-12-03:** Claude làm ở repo chính (Codex hết hạn mức, chủ repo chọn *"Claude tự làm TQ-10…12"*), chưa có người
duyệt độc lập. Thêm `khoi-nguyen-lieu-ky.tsx` (bảng nguyên liệu trong kỳ, khối cần mua bày nguyên số backend, `null` ⇒ *Chưa tính
được* / *Chưa có giá*, nhãn *gợi ý, chủ quán quyết* cạnh mỗi lượng, không cộng tiền các dòng; hộp thoại số ngày muốn đủ theo khuôn
P4-05 với nút *Về mặc định* gửi `null`), `useDatSoNgay` + `loiDatSoNgay` ở `du-lieu-tong-ket-ky.ts` (làm mất hiệu lực
`owner-period-summary`, `supply-items`, `supply-stock`); test `tong-ket-ky-nguyen-lieu.test.tsx` (7 ca; cài lỗi bỏ đọc lại làm 2
ca đỏ); dòng §2, §4 ở `01-khung-fe.md`. Ô chỉ chủ quán thấy vì cả `/chu-quan` sau `KhungTheoVai` và cửa là `owner_only`.
`fe-check` PASS 75 file 1081 ca (log `../lean_wt/_claude_logs/main/fe-check-tq11.log`).

<a id="tq-12"></a>
### TQ-12 — FE: tóm tắt kỳ và đề xuất

**Mức** L1. **Ai** Codex. **Chờ** TQ-08, TQ-09.
**Acceptance** tóm tắt chỉ ghép số đã có; mỗi đề xuất bấm được tới khối chứa con số căn cứ.

**Nhận việc 2026-12-03:** Claude làm ở repo chính (Codex hết hạn mức, chủ repo chọn *"Claude tự làm TQ-10…12"*), chưa có người
duyệt độc lập. Thêm `khoi-de-xuat-ky.tsx`: `TomTatKy` (ghép tổng, phần trăm qua `chuPhanTram`, số đơn, người, ngày công, số ngày
chưa đối soát — không kết luận thêm) và `KhoiDeXuatKy` (câu theo `rule_code` + `params`, thứ tự backend, nhãn *Gợi ý, chủ quán
quyết.*, liên kết tới id khối căn cứ, không nhắc người); test `tong-ket-ky-de-xuat.test.tsx` (3 ca, kiểm mọi `href` trỏ tới
phần tử có thật); dòng §2, §4 ở `01-khung-fe.md`. **Còn hở:** R4 · R5 chỉ có ngày trong `params`, phản hồi không có số người POS
khai và số tối thiểu từng ngày, nên khối *Người làm* không bày được con số căn cứ của hai luật này — câu đề xuất tự liệt kê các
ngày. `fe-check` PASS 76 file 1084 ca (log `../lean_wt/_claude_logs/main/fe-check-tq12.log`).

<a id="tq-13"></a>
### TQ-13 — Nghiệm thu và số phận trang Tổng kết

**Mức** L1. **Ai** Claude. **Chờ** TQ-10…TQ-12.
**Làm** chạy dev với dữ liệu mồi, chụp ba kỳ ở 1440px và 390px, so với bản mẫu; hỏi chủ repo giữ hay gộp
`/chu-quan/tong-ket`.
**Acceptance** ảnh chụp và đối chiếu từng khối; câu trả lời của chủ repo vào owner.

**Nhận việc 2026-12-03…04:** Claude làm ở repo chính. Chụp ba kỳ ở 1440px và 390px (`../lean_wt/_claude_logs/TQ-13/`), sửa
những gì ảnh lộ ra: `phanTramDoi` tính bằng `BigInt` (số lớn không lệch, thêm ca), hộp thoại số ngày nhận tới 2147483647 (int32),
bảng ở 390px cuộn ngang trong khối thay vì đẩy trang, câu tóm tắt không lặp *so so* khi kỳ trước bằng 0; ghi F-086 (bảng tự dựng
lệch ADR-100). **Lời chủ repo 2026-12-04**, ba câu hỏi khi nghiệm thu:
1. Trang `/chu-quan/tong-ket`: *"Giữ cả hai"* — trang Tổng kết một ngày ở lại song song với phần kỳ trên `/chu-quan`, không gộp,
   không bỏ (ghi ở dòng §2 `/chu-quan` của [01-khung-fe.md][khung-fe]).
2. R4 · R5 không có con số căn cứ: *"Thêm bảng từng ngày"* — mở [TQ-14](#tq-14).
3. Khối *Cần mua thêm* (`ky-can-mua`): *"Chỉ hiện thứ cần mua"*. Cách đọc của Claude (F-004): thứ có `suggested_quantity` khác
   `"0"` hiện thẳng, kể cả `null` (*chưa tính được* — chưa biết là đủ); thứ có gợi ý `"0"` gom vào mục mở/đóng *Xem các thứ đã
   đủ*, đóng sẵn; thứ R3 nhắc luôn nằm trong phần hiện thẳng. Làm trong TQ-13.

Đã làm câu 3 (2026-12-04, Claude): `khoi-nguyen-lieu-ky.tsx` chia *Thứ cần mua* / *Thứ đã đủ* (`<details>` đóng sẵn như trang
*Sản phẩm*), câu *Chưa cần mua thêm thứ nào.* khi mọi thứ đã đủ; test `tong-ket-ky-nguyen-lieu.test.tsx` thêm 3 ca (12 ca; cài
lỗi bỏ ngoại lệ R3 làm 1 ca đỏ). `./scripts/gate.sh` xanh mọi cổng — be-check 33/33, db-check 55 bước, fe-check (log
`../lean_wt/_claude_logs/main/gate-tq13.log`). Chưa có người duyệt độc lập.

<a id="tq-14"></a>
### TQ-14 — Bảng từng ngày cho đề xuất R4 · R5 ở khối Người làm

**Mức** L2 (hợp đồng). **Ai** Codex, Claude viết test trước và duyệt. **Chờ** TQ-08, TQ-10. Mở 2026-12-04 theo lời chủ repo
*"Thêm bảng từng ngày"* ở TQ-13.
**Vì sao** R4 (số người POS khai gần nhất ít hơn số tối thiểu) và R5 (ngày chưa đặt số tối thiểu) chỉ trả ngày trong `params`; phản hồi kỳ không có số người POS khai
và số tối thiểu của từng ngày, nên khối `ky-nguoi-lam` không bày được căn cứ — câu đề xuất phải tự liệt kê ngày.
**Làm** hai bước, không gộp:
1. **BE** — `GET /owner-period-summary` trả thêm mảng theo từng ngày bán của kỳ: ngày, `minimum_workers` (số tối thiểu đặt cho
   ngày ấy, `null` nếu không đặt) và số người POS khai gần nhất trong ngày (`null` nếu không khai) — cùng nguồn và cùng phép
   chọn *khai gần nhất* với truy vấn R4/R5 đang có (`docNgayNguoiLam` ở `be/internal/tongket`), để bảng và luật không lệch
   nhau. Hợp đồng bump bản phụ; sửa đổi ADR-149 nếu cần ghi hình mảng mới. Test viết trước: số trong mảng khớp ngày R4/R5
   nêu, ngày không khai và không đặt ra `null`, đủ số ngày của kỳ, thứ tự ngày tăng.
2. **FE** — khối `ky-nguoi-lam` bày bảng từng ngày (ngày, số tối thiểu, số người khai), đánh dấu ngày R4/R5 nêu; bày nguyên số
   backend, `null` có chữ; cập nhật dòng §2/§4 [01-khung-fe.md][khung-fe].
**Acceptance** mọi ngày trong `params` của R4/R5 có dòng trong bảng với hai con số căn cứ; Gate 1g xanh với bản hợp đồng mới;
`be-check` và `fe-check` xanh.

**Nhận việc 2026-12-04:** Claude viết trước `be/internal/tongket/tq14_test.go` (`TestQC14_BangNgayNguoiLamKhopLuatR4R5`: đủ
`period.days` dòng tăng dần, đúng ba trường, `null` viết ra, khai gần nhất theo `created_at` rồi `id`, mọi ngày R4 · R5 nêu có căn
cứ) và *Sửa đổi 2026-12-04* của ADR-149, lập phiếu (`../lean_wt/_claude_logs/TQ-14/phieu.md`) trong `../lean_wt/TQ-14` (nhánh
`codex/TQ-14`, nền là mọi thay đổi chưa commit đã stage). Codex hết hạn mức ngay khi nhận nên chủ repo chọn *"Claude tự làm"*;
Claude làm theo phiếu, chưa có người duyệt độc lập. **BE:** `NgayNguoiLam` thêm thẻ JSON, `PeriodSummary.StaffingDays` gán đúng
slice `deXuat` dùng — không truy vấn mới, không phép tính; ba test HTTP cũ thêm `staffing_days` vào danh sách trường; hợp đồng
0.88.0 với schema `PeriodStaffingDay`; `schema.ts` sinh lại (patch `../lean_wt/_claude_logs/TQ-14/tq14-be.patch`, chép về repo
chính). **FE:** khối `ky-nguoi-lam` bày bảng *Số người từng ngày*; cột *Đề xuất* chỉ đọc ngày trong `params.dates` của R4 · R5;
test `tong-ket-ky-doanh-thu.test.tsx` thêm 2 ca (một ca cố ý có khai < tối thiểu mà R4 không nêu ⇒ không đánh dấu), bốn bản mẫu
test thêm `staffing_days: []`; vitest `chu-quan` 28 file 474 ca xanh. `./scripts/gate.sh` xanh mọi cổng — Gate 1g 0.88.0, be-check 33/33 gồm
`TestQC14_BangNgayNguoiLamKhopLuatR4R5`, db-check 55 bước, fe-check (log `../lean_wt/_claude_logs/main/gate-tq14.log`).

[↑ đầu file](#top)

[html]: ../../docs/product/4-fe/thiet_ke/chu_quan/tong_quan/tong-quan.html
[facts]: ../../master_plan/shop-facts.md
[unk]: ../../docs/product/99-unknowns.md
[ngay-ban]: ../../docs/product/1-system-design/02-thoi-gian-ngay-ban.md
[api]: ../../docs/product/3-be/openapi.yaml
[fe-page]: ../../fe/src/app/chu-quan/page.tsx
[khung-fe]: ../../docs/product/4-fe/01-khung-fe.md
